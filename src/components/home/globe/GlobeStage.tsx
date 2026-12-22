'use client';

import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { controlsHeight, mapRoom } from '../letters/stage-box';
import { drawMap, routeShare, routeTo } from './draw-map';
import {
  NEW_YORK,
  STILL_PROGRESS,
  during,
  globeRim,
  ramp,
  stillView,
  viewAt,
  type GeoPoint,
  type View,
} from './journey';
import { loadMap, type MapFile, type MapLayers } from './map-data';
import { COUNTRIES, LINES_DESKTOP, LINES_PHONE } from './places';
import { Sphere } from './sphere';

export interface GlobeStageHandle {
  setProgress: (progress: number) => void;
}

interface GlobeStageProps {
  ref?: Ref<GlobeStageHandle>;
  campus: GeoPoint;
  college: { name: string; place: string };
  /** One picture of the whole globe, for reduced motion. */
  still: boolean;
}

/** The room below the table in the still picture, which has no button there. */
export const STILL_BELOW = 16;

type PinId = 'newYork' | 'college' | 'country';

const MAX_PIXEL_RATIO = 2;
/** Average frame time over which the map drops to a lower resolution. */
const SLOW_FRAME_MS = 22;
const FRAMES_PER_CHECK = 24;
/** The lights on the lines look smooth enough at 30 frames a second. */
const IDLE_FRAME_MS = 32;
/** How near a pointer has to be to a country's dot, in pixels. A finger needs more room. */
const PICK_MOUSE = 16;
const PICK_TOUCH = 30;
/** Between these the globe can be turned, and lights run along the lines. */
const WORLD_FROM = 0.2;
const WORLD_TO = 0.52;
/** While the visitor can choose a country. */
const worldShows = (progress: number) => progress >= WORLD_FROM && progress <= 0.5;
/** The fastest the globe spins when it is thrown, in degrees per millisecond. */
const FASTEST = 0.12;
/** The space between a pin's label and the edge of the map, in pixels. */
const LABEL_GAP = 10;

const DEGREES = 180 / Math.PI;

export function GlobeStage({ ref, campus, college, still }: GlobeStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Partial<Record<PinId, HTMLDivElement | null>>>({});
  const progressRef = useRef(0);
  const requestDrawRef = useRef<() => void>(() => {});
  const stepCountryRef = useRef<(step: 1 | -1) => void>(() => {});
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const [pickedName, setPickedName] = useState('');
  const { lat, lng } = campus;
  const place = useMemo(() => ({ lat, lng }), [lat, lng]);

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
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!stage || !canvas || !context) return;    const phone = window.matchMedia('(max-width: 767px)').matches;
    const routes = COUNTRIES.slice(0, phone ? LINES_PHONE : LINES_DESKTOP).map(routeTo);
    // India's own line, which is the one the journey follows.
    const home = routeTo({ name: 'India', lat: 22, lng: 79 });
    const countries = [...COUNTRIES.slice(0, routes.length), home.country, ...COUNTRIES.slice(routes.length)];
    routes.push(home);

    const layers: MapLayers = {};
    const requested = new Set<MapFile>();
    const abort = new AbortController();
    let size = { width: 0, height: 0 };
    let frameSize = { width: 0, height: 0, top: 0, bottom: 0 };
    let view: View | null = null;
    let frame = 0;
    let lastFrame = 0;
    let busy = false;
    let visible = false;
    let needsDraw = true;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    let frameTimes: number[] = [];
    /** How far the visitor has turned the globe away from the journey's own view, in degrees. */
    let turn = { lng: 0, lat: 0 };
    let speed = { lng: 0, lat: 0 };
    let turnProgress = 0;
    let turnTo: { lng: number; lat: number } | null = null;
    let picked = -1;

    const need = (file: MapFile) => {
      if (requested.has(file)) return;
      requested.add(file);
      const near = { usa: NEW_YORK, india: { lat: 28, lng: 97 }, state: { lat: 19.9, lng: 78 }, city: { lat: 17.65, lng: 78.45 }, grounds: { lat: 17.523, lng: 78.364 } };
      loadMap(file, place, near, abort.signal)
        .then((loaded) => {
          Object.assign(layers, loaded);
          requestDraw();
        })
        .catch(() => {
          // Try again on the next scroll. Without the file the rest of the map still shows.
          if (!abort.signal.aborted) window.setTimeout(() => requested.delete(file), 3000);
        });
    };

    /** The journey's view, plus however far the visitor has turned it. */
    const currentView = (progress: number): View => {
      if (still) return stillView(frameSize);
      const base = viewAt(progress, place, frameSize);
      // Close up there is only so much map to look at, so turning stops at half a screen.
      const most = progress > WORLD_FROM && progress < WORLD_TO
        ? Infinity
        : ((Math.min(size.width, size.height) * 0.4) / base.radius) * DEGREES;
      turn.lng = Math.min(most, Math.max(-most, turn.lng));
      turn.lat = Math.min(most, Math.max(-most, turn.lat));
      const newLat = Math.min(80, Math.max(-80, base.lat + turn.lat));
      turn.lat = newLat - base.lat;
      return { ...base, lat: newLat, lng: base.lng + turn.lng };
    };

    const setPin = (id: PinId, at: GeoPoint, opacity: number) => {
      const pin = pinRefs.current[id];
      if (!pin || !view) return;
      const { x, y, depth } = new Sphere(view, size.width, size.height).placeAt(at);
      const shown = opacity * Math.min(1, Math.max(0, (depth - 0.05) * 6));
      pin.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      pin.style.opacity = shown.toFixed(2);
      pin.style.visibility = shown > 0.01 ? 'visible' : 'hidden';
      if (shown <= 0.01) return;
      // Slides the label sideways at the edge of the map, but never off its own pin.
      const label = pin.querySelector<HTMLElement>('.map-pin-label');
      const half = (label?.offsetWidth ?? 0) / 2;
      const inside = Math.min(size.width - LABEL_GAP - half, Math.max(LABEL_GAP + half, x));
      const most = Math.max(0, half - 16);
      const shift = Math.min(most, Math.max(-most, inside - x));
      label?.style.setProperty('left', `${shift.toFixed(1)}px`);
    };

    const paint = (now: number) => {
      if (size.width === 0) return;
      const progress = still ? STILL_PROGRESS : progressRef.current;
      view = currentView(progress);
      drawMap({
        context, pixelRatio, progress, view, rim: globeRim(view, frameSize), layers, routes, countries, picked,
        width: size.width,
        height: size.height,
        theme: themeRef.current,
        campus: place,
        time: still ? null : now / 1000,
      });
      setPin('newYork', NEW_YORK, still ? 1 : 1 - ramp(progress, 0.46, 0.5));
      setPin('college', place, still ? 1 : ramp(progress, 0.79, 0.81));
      // The country buttons are only there while the countries are
      if (keysRef.current) keysRef.current.style.visibility = worldShows(progress) ? '' : 'hidden';
      pinRefs.current.college?.toggleAttribute('data-named', still || progress > 0.87);
      if (picked >= 0) setPin('country', countries[picked], during(progress, 0.2, 0.22, 0.49, 0.52));
    };

    /** Lowers the resolution, never below 1, when a slow device cannot keep up. */
    const checkSpeed = (elapsed: number) => {
      if (pixelRatio <= 1 || elapsed > 400) return;
      frameTimes.push(elapsed);
      if (frameTimes.length < FRAMES_PER_CHECK) return;
      const average = frameTimes.reduce((sum, time) => sum + time, 0) / frameTimes.length;
      frameTimes = [];
      if (average > SLOW_FRAME_MS) {
        pixelRatio = Math.max(1, pixelRatio * 0.75);
        fit();
      }
    };

    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) {
        busy = false;
        return;
      }
      const progress = progressRef.current;
      const elapsed = Math.min(64, now - lastFrame);
      const world = !still && progress > WORLD_FROM && progress < WORLD_TO;

      let moving = dragging !== null;
      if (turnTo) {
        const share = 1 - Math.exp(-elapsed / 160);
        turn.lng += (turnTo.lng - turn.lng) * share;
        turn.lat += (turnTo.lat - turn.lat) * share;
        if (Math.abs(turnTo.lng - turn.lng) + Math.abs(turnTo.lat - turn.lat) < 0.05) turnTo = null;
        moving = true;
      } else if (!dragging && Math.abs(speed.lng) + Math.abs(speed.lat) > 0.0005) {
        turn.lng += speed.lng * elapsed;
        turn.lat += speed.lat * elapsed;
        const slow = Math.exp(-elapsed / 420);
        speed = { lng: speed.lng * slow, lat: speed.lat * slow };
        moving = true;
      }
      // Scrolling on puts the globe back on the journey's own course.
      const scrolled = Math.abs(progress - turnProgress);
      if (scrolled > 0 && !dragging) {
        const keep = Math.exp(-scrolled * 45);
        turn = { lng: turn.lng * keep, lat: turn.lat * keep };
        if (scrolled > 0.002) {
          turnTo = null;
          if (picked >= 0 && scrolled > 0.004) pick(-1);
        }
        turnProgress = progress;
      }

      if (needsDraw || moving || (world && now - lastFrame >= IDLE_FRAME_MS)) {
        if (busy && needsDraw) checkSpeed(now - lastFrame);
        busy = needsDraw;
        needsDraw = false;
        lastFrame = now;
        paint(now);
      }
      if (moving || world || busy) schedule();
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    const requestDraw = () => {
      needsDraw = true;
      const progress = progressRef.current;
      if (!still && progress > 0.08) need('india');
      if (!still && progress > 0.5) need('campus');
      schedule();
    };
    requestDrawRef.current = requestDraw;

    const fit = () => {
      size = { width: stage.clientWidth, height: stage.clientHeight };
      const below = still ? STILL_BELOW : controlsHeight(size.width, size.height);
      frameSize = { ...size, ...mapRoom(size.width, size.height, below) };
      canvas.width = Math.round(size.width * pixelRatio);
      canvas.height = Math.round(size.height * pixelRatio);
    };
    // Draws at once, because changing the size of a canvas also clears it.
    const sizeObserver = new ResizeObserver(() => {
      if (stage.clientWidth !== size.width || stage.clientHeight !== size.height) fit();
      paint(performance.now());
    });
    sizeObserver.observe(stage);

    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestDraw();
    });
    viewObserver.observe(stage);
    const onVisibilityChange = () => {
      if (!document.hidden) requestDraw();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Turning the globe, and pointing at a country
    let dragging: { id: number; x: number; y: number; moved: number; time: number } | null = null;

    const pick = (index: number) => {
      if (index === picked) return;
      picked = index;
      setPickedName(index >= 0 ? countries[index].name : '');
      const pin = pinRefs.current.country;
      if (pin && index < 0) pin.style.visibility = 'hidden';
      requestDraw();
    };

    const showing = (index: number, progress: number) =>
      index < routes.length ? routeShare(progress, index, routes.length) > 0.9 : progress > 0.38;

    const countryAt = (x: number, y: number, near: number) => {
      const progress = progressRef.current;
      if (!view || !worldShows(progress)) return -1;
      const sphere = new Sphere(view, size.width, size.height);
      const rim = globeRim(view, frameSize);
      if (Math.hypot(x - rim.x, y - rim.y) > rim.radius + near) return -1;
      let best = -1;
      let shortest = near;
      countries.forEach((country, index) => {
        if (!showing(index, progress)) return;
        const at = sphere.placeAt(country);
        const away = Math.hypot(at.x - x, at.y - y);
        if (at.depth > 0.05 && away < shortest) {
          shortest = away;
          best = index;
        }
      });
      return best;
    };

    const pointerAt = (event: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || dragging) return;
      dragging = { id: event.pointerId, ...pointerAt(event), moved: 0, time: event.timeStamp };
      speed = { lng: 0, lat: 0 };
      turnTo = null;
    };
    const onPointerMove = (event: PointerEvent) => {
      const { x, y } = pointerAt(event);
      if (!dragging) {
        if (event.pointerType === 'mouse') {
          const found = countryAt(x, y, PICK_MOUSE);
          pick(found);
          stage.style.cursor = found >= 0 ? 'pointer' : '';
        }
        return;
      }
      if (event.pointerId !== dragging.id || !view) return;
      const [dx, dy] = [x - dragging.x, y - dragging.y];
      dragging.moved += Math.hypot(dx, dy);
      if (dragging.moved > 4 && !stage.hasPointerCapture(event.pointerId)) {
        stage.setPointerCapture(event.pointerId);
        stage.dataset.dragging = '';
      }
      const change = {
        lng: ((-dx / view.radius) * DEGREES) / Math.max(0.4, Math.cos(view.lat / DEGREES)),
        lat: (dy / view.radius) * DEGREES,
      };
      turn = { lng: turn.lng + change.lng, lat: turn.lat + change.lat };
      const elapsed = Math.max(8, event.timeStamp - dragging.time);
      // An average of the last few moves, because a single one can be far too fast.
      const average = (before: number, now: number) =>
        Math.min(FASTEST, Math.max(-FASTEST, before * 0.6 + (now / elapsed) * 0.4));
      speed = { lng: average(speed.lng, change.lng), lat: average(speed.lat, change.lat) };
      dragging = { ...dragging, x, y, time: event.timeStamp };
      requestDraw();
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== dragging.id) return;
      const tapped = dragging.moved < 8 && event.type === 'pointerup';
      // Holding still before letting go means stop here.
      if (event.timeStamp - dragging.time > 80 || tapped) speed = { lng: 0, lat: 0 };
      const at = pointerAt(event);
      dragging = null;
      delete stage.dataset.dragging;
      if (tapped) pick(countryAt(at.x, at.y, event.pointerType === 'mouse' ? PICK_MOUSE : PICK_TOUCH));
      requestDraw();
    };

    /** For the keyboard: goes to the next country and turns the globe to it. */
    stepCountryRef.current = (step) => {
      if (!view) return;
      const count = countries.length;
      const next = picked < 0 ? (step > 0 ? 0 : count - 1) : (picked + step + count) % count;
      const base = viewAt(progressRef.current, place, frameSize);
      const target = countries[next];
      turnTo = {
        lng: ((((target.lng - base.lng - turn.lng + 180) % 360) + 360) % 360) - 180 + turn.lng,
        lat: Math.min(60, Math.max(-60, target.lat)) - base.lat,
      };
      pick(next);
    };

    if (!still) {
      stage.addEventListener('pointerdown', onPointerDown);
      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerup', onPointerEnd);
      stage.addEventListener('pointercancel', onPointerEnd);
    }

    need('world');

    return () => {
      abort.abort();
      if (frame) window.cancelAnimationFrame(frame);
      requestDrawRef.current = () => {};
      stepCountryRef.current = () => {};
      sizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerEnd);
      stage.removeEventListener('pointercancel', onPointerEnd);
      setPickedName('');
    };
  }, [place, still]);

  const pinRef = (id: PinId) => (element: HTMLDivElement | null) => {
    pinRefs.current[id] = element;
  };

  return (
    <>
      <div
        ref={stageRef}
        role="img"
        aria-label={
          still
            ? `Globe with lines from New York to countries around the world, and a pin at ${college.name}`
            : `Map that travels from New York to ${college.name}`
        }
        className={`globe-stage absolute inset-0 select-none overflow-hidden ${still ? '' : 'globe-stage-live'}`}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div ref={pinRef('newYork')} className="map-pin">
          <span className="map-pin-dot" />
          <span className="map-pin-label">New York City</span>
        </div>
        <div ref={pinRef('country')} className="map-pin">
          <span className="map-pin-label">{pickedName}</span>
        </div>
        <div ref={pinRef('college')} className="map-pin map-pin-college">
          <span className="map-pin-dot" />
          <span className="map-pin-label">
            <strong>{college.name}</strong>
            <span>{college.place}</span>
          </span>
        </div>
      </div>
      {!still && (
        <div ref={keysRef} className="focus-keys">
          <button type="button" onClick={() => stepCountryRef.current(-1)}>
            Previous country
          </button>
          <button type="button" onClick={() => stepCountryRef.current(1)}>
            Next country
          </button>
          <span aria-live="polite" className="sr-only">
            {pickedName}
          </span>
        </div>
      )}
    </>
  );
}
