'use client';

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { COBEOptions, Globe } from 'cobe';
import { useTheme } from '@/components/providers/ThemeProvider';
import { timeFirstFrames } from '../scene-support';
import { watchScene } from '../scene-turn';
import { buildGlobe } from './build-globe';
import {
  JOURNEY_START,
  START_VIEW,
  markersAt,
  pinsAt,
  stillPins,
  toAngles,
  viewAt,
  type GeoPoint,
  type PinId,
} from './journey';
import { GLOBE_PALETTE } from './palette';
import { warmUpGraphics } from './warm-up';

export interface GlobeStageHandle {
  setProgress: (progress: number) => void;
}

interface GlobeStageProps {
  ref?: Ref<GlobeStageHandle>;
  campus: GeoPoint;
  /** Show the still image only, for reduced motion, slow devices or when WebGL is missing. */
  still: boolean;
  onUnsupported: () => void;
  /** The device drew the first frames too slowly. */
  onSlow: () => void;
}

const PINS: Array<{ id: PinId; label: string }> = [
  { id: 'newYork', label: 'New York' },
  { id: 'india', label: 'India' },
  { id: 'campus', label: 'GLEC' },
];

const MAX_PIXEL_RATIO = 2;
const IDLE_DEGREES_PER_SECOND = 4;
/** The idle spin is slow enough to look smooth at 30 frames a second. */
const IDLE_FRAME_MS = 32;
/** Average frame time over which the globe drops to a lower resolution. */
const SLOW_FRAME_MS = 24;
const FRAMES_PER_CHECK = 24;
/** Frames to keep watching after the last change, before the loop goes to sleep. */
const FRAMES_BEFORE_SLEEP = 12;
/** How many times to rebuild the globe if the browser takes its graphics context away. */
const MAX_REBUILDS = 2;

/** Runs once the browser has painted and is idle. Returns a function that cancels it. */
function afterFirstPaint(run: () => void): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = window.setTimeout(run, 200);
    return () => window.clearTimeout(timer);
  }
  const id = window.requestIdleCallback(run, { timeout: 1500 });
  return () => window.cancelIdleCallback(id);
}

export function GlobeStage({ ref, campus, still, onUnsupported, onSlow }: GlobeStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Partial<Record<PinId, HTMLDivElement | null>>>({});
  const progressRef = useRef(0);
  const requestDrawRef = useRef<() => void>(() => {});
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const [ready, setReady] = useState(false);
  const [rebuilds, setRebuilds] = useState(0);
  const { lat, lng } = campus;

  useImperativeHandle(
    ref,
    () => ({
      setProgress: (progress) => {
        progressRef.current = progress;
        requestDrawRef.current();
      },
    }),
    [],
  );

  useEffect(() => {
    themeRef.current = theme;
    requestDrawRef.current();
  }, [theme]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || still) return;

    // cobe moves its canvas into a wrapper of its own, so React must not own the canvas.
    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full';
    host.append(canvas);
    let gl: WebGLRenderingContext | null = null;
    const place: GeoPoint = { lat, lng };
    const fewerMarkers = window.matchMedia('(max-width: 767px)').matches;
    let globe: Globe | null = null;
    let cancelled = false;
    /** False when off-screen, or when the 3D letters below are the ones rendering. */
    let hasTurn = false;
    let frame = 0;
    let lastFrame = 0;
    let awake = false;
    let needsDraw = true;
    let quietFrames = 0;
    let startLng = START_VIEW.lng;
    let size = host.clientWidth;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    let resized = false;
    let frameTimes: number[] = [];
    let speedCheck: 'waiting' | 'running' | 'done' = 'waiting';
    let cancelSpeedCheck = () => {};

    const state = () => {
      const progress = progressRef.current;
      const view = viewAt(progress, place, startLng);
      const options: Partial<COBEOptions> = {
        ...GLOBE_PALETTE[themeRef.current],
        ...toAngles(view),
        scale: view.scale,
        markers: markersAt(progress, place, fewerMarkers).map((marker) => ({
          location: [marker.lat, marker.lng],
          size: marker.size,
        })),
      };
      return { progress, view, options };
    };

    /** Lowers the resolution, never below 1, when a slow device cannot keep up. */
    const checkSpeed = (elapsed: number) => {
      if (pixelRatio <= 1) return;
      frameTimes.push(elapsed);
      if (frameTimes.length < FRAMES_PER_CHECK) return;
      const average = frameTimes.reduce((sum, time) => sum + time, 0) / frameTimes.length;
      frameTimes = [];
      if (average > SLOW_FRAME_MS) {
        pixelRatio = Math.max(1, pixelRatio * 0.75);
        resized = true;
        needsDraw = true;
      }
    };

    /** Times the first frames once the globe is both built and on screen. */
    const checkFirstFrames = () => {
      if (!globe || !hasTurn || speedCheck !== 'waiting') return;
      speedCheck = 'running';
      cancelSpeedCheck = timeFirstFrames((slow) => {
        speedCheck = 'done';
        if (slow) onSlow();
      });
    };

    const draw = (now: number) => {
      frame = 0;
      if (!globe || !hasTurn || document.hidden || size === 0) {
        awake = false;
        return;
      }

      const idle = progressRef.current <= JOURNEY_START;
      const elapsed = now - lastFrame;
      if (idle) {
        // Draw every frame during the speed check, or it would time empty ones.
        if (elapsed < IDLE_FRAME_MS && !needsDraw && speedCheck !== 'running') {
          schedule();
          return;
        }
        startLng -= (Math.min(elapsed, 100) / 1000) * IDLE_DEGREES_PER_SECOND;
        // Idle frames are spaced out on purpose, so they say nothing about speed.
        awake = false;
      } else {
        if (awake) checkSpeed(elapsed);
        awake = true;
      }
      lastFrame = now;

      if (!idle && !needsDraw) {
        quietFrames += 1;
        if (quietFrames < FRAMES_BEFORE_SLEEP) schedule();
        else awake = false;
        return;
      }
      needsDraw = false;
      quietFrames = 0;

      const { progress, view, options } = state();
      if (resized) {
        options.width = options.height = Math.round(size * pixelRatio);
        resized = false;
      }
      globe.update(options);

      const pins = pinsAt(progress, place, view, size);
      for (const { id } of PINS) {
        const pin = pinRefs.current[id];
        if (!pin) continue;
        pin.style.transform = `translate3d(${pins[id].x.toFixed(1)}px, ${pins[id].y.toFixed(1)}px, 0)`;
        pin.style.opacity = pins[id].opacity.toFixed(2);
      }

      schedule();
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    const requestDraw = () => {
      needsDraw = true;
      schedule();
    };
    requestDrawRef.current = requestDraw;

    const onVisibilityChange = () => {
      if (!document.hidden) requestDraw();
    };
    const onContextLost = () => {
      setReady(false);
      if (rebuilds < MAX_REBUILDS) setRebuilds(rebuilds + 1);
    };
    const stopWatching = watchScene('globe', host, (active) => {
      hasTurn = active;
      if (active) {
        requestDraw();
        checkFirstFrames();
      } else if (speedCheck === 'running') {
        cancelSpeedCheck();
        speedCheck = 'waiting';
      }
    });
    const sizeObserver = new ResizeObserver(() => {
      size = host.clientWidth;
      resized = true;
      requestDraw();
    });
    sizeObserver.observe(host);
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost);

    const cancelLoad = afterFirstPaint(async () => {
      await warmUpGraphics();
      if (cancelled) return;
      const attributes = { alpha: true, antialias: false, depth: false, stencil: false };
      gl = (canvas.getContext('webgl2', attributes) ??
        canvas.getContext('webgl', attributes)) as WebGLRenderingContext | null;
      if (!gl) {
        onUnsupported();
        return;
      }
      try {
        const { default: createGlobe } = await import('cobe');
        if (cancelled) return;
        const getOptions = () => {
          const pixels = Math.max(1, Math.round(size * pixelRatio));
          return {
            ...state().options,
            width: pixels,
            height: pixels,
            // The pixel ratio is already in the width, so it can change while running.
            devicePixelRatio: 1,
            mapSamples: 9000,
            markerElevation: 0,
          } as COBEOptions;
        };
        const created = await buildGlobe(createGlobe, canvas, gl, getOptions, () => cancelled);
        // cobe reports no errors. It only wraps the canvas when its shaders compiled.
        if (cancelled || !created || canvas.parentElement === host) return;
        globe = created;
        requestDraw();
        checkFirstFrames();
        setReady(true);
      } catch {
        // The still image stays in place, and the captions still follow the scroll.
      }
    });

    return () => {
      cancelled = true;
      cancelLoad();
      cancelSpeedCheck();
      if (frame) window.cancelAnimationFrame(frame);
      requestDrawRef.current = () => {};
      stopWatching();
      sizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      globe?.destroy();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      host.replaceChildren();
      setReady(false);
    };
  }, [lat, lng, still, rebuilds, onUnsupported, onSlow]);

  const marked = stillPins(campus);

  return (
    <div
      role="img"
      aria-label="Globe made of dots, with the Atlantic, Africa, Europe and western Asia in view"
      className="pointer-events-none relative h-full w-full select-none"
    >
      <div
        className={`globe-still absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`}
      />
      <div
        ref={hostRef}
        className={`absolute inset-0 transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
      />
      {still
        ? [
            { number: 1, ...marked.newYork },
            { number: 4, ...marked.campus },
          ].map(({ number, x, y }) => (
            <span
              key={number}
              className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--ink)] font-meta text-[11px] font-semibold text-[var(--bg)]"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              {number}
            </span>
          ))
        : PINS.map(({ id, label }) => (
            <div
              key={id}
              ref={(element) => {
                pinRefs.current[id] = element;
              }}
              className="absolute left-0 top-0 opacity-0 will-change-transform"
            >
              <div className="absolute bottom-1.5 left-0 flex -translate-x-1/2 flex-col items-center">
                <span className="whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 font-meta text-[11px] text-[var(--ink)]">
                  {label}
                </span>
                <span className="h-7 w-px bg-[var(--ink)]" />
              </div>
            </div>
          ))}
    </div>
  );
}
