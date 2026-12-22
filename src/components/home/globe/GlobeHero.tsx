'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Pause } from 'lucide-react';
import type { SiteConfig } from '@/lib/types';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';
import { LettersStage } from '../letters/LettersStage';
import { StillLetters } from '../letters/StillLetters';
import { Table } from '../letters/Table';
import { controlsHeight } from '../letters/stage-box';
import { GlobeStage, STILL_BELOW, type GlobeStageHandle } from './GlobeStage';
import { ARRIVED_FROM, JOURNEY_START, stopAt } from './journey';

gsap.registerPlugin(ScrollTrigger);

/** How far the page scrolls during the journey, in screen heights. */
const JOURNEY_SCREENS = 9;
/** How long the button takes to play the whole journey. */
const PLAY_SECONDS = 26;
/** Scroll past several stops quickly and only the one you settle on is announced. */
const ANNOUNCE_DELAY_MS = 350;
/** The map is close enough to show roads. */
const ROADS = [0.72, 2] as const;
const WORLD = [0.22, 0.48] as const;

const SCROLL_KEYS = new Set([
  'Escape',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
]);

/** The letters load at the visitor's first move, or this long after the page has finished. */
const LETTERS_WAIT_MS = 3000;
const FIRST_MOVES = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];

/** Nearly constant speed, with a soft start and finish. */
const playEasing = (t: number) => 0.7 * t + 0.3 * t * t * (3 - 2 * t);

const stillBelow = () => STILL_BELOW;

const within = (progress: number, [from, to]: readonly [number, number]) =>
  progress > from && progress < to;

export function GlobeHero({ site }: { site: SiteConfig }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<GlobeStageHandle | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const { reducedMotion: still, scrollTo, stopScroll } = useLenisScroll();

  const [started, setStarted] = useState(false);
  const [stop, setStop] = useState(-1);
  const [arrived, setArrived] = useState(false);
  const [loadLetters, setLoadLetters] = useState(false);
  const [movable, setMovable] = useState(false);
  const [zone, setZone] = useState<'world' | 'roads' | ''>('');
  const [playing, setPlaying] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const campus = useMemo(
    () => ({ lat: site.campusLat, lng: site.campusLng }),
    [site.campusLat, site.campusLng],
  );
  const stops = site.journey.stops;
  const lastStop = stops[stops.length - 1];

  // The section is taller than the screen and its content sticks to the top, so the scroll
  // position drives the journey. Nothing is measured in pixels, so it follows the side bars.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || still) return;

    const sync = ({ progress }: { progress: number }) => {
      stageRef.current?.setProgress(progress);
      setStarted(progress > JOURNEY_START);
      setStop(stopAt(progress));
      setArrived(progress >= ARRIVED_FROM);
      setZone(within(progress, WORLD) ? 'world' : within(progress, ROADS) ? 'roads' : '');
    };
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: sync,
      onRefresh: sync,
    });
    triggerRef.current = trigger;

    return () => {
      trigger.kill();
      triggerRef.current = null;
      setStarted(false);
      setStop(-1);
      setArrived(false);
      setPlaying(false);
    };
  }, [still]);

  // The map comes first. The 3D letters are heavier, so the page finishes opening without them.
  useEffect(() => {
    if (still || loadLetters) return;
    let timer = 0;
    // A moment later, so that the visitor's own click or scroll is answered before it.
    const onMove = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLoadLetters(true), 100);
    };
    const onLoad = () => {
      timer = window.setTimeout(() => setLoadLetters(true), LETTERS_WAIT_MS);
      for (const move of FIRST_MOVES) {
        window.addEventListener(move, onMove, { once: true, passive: true });
      }
    };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', onLoad);
      for (const move of FIRST_MOVES) window.removeEventListener(move, onMove);
    };
  }, [still, loadLetters]);

  // Anything the visitor does to scroll takes over from the automatic journey.
  useEffect(() => {
    if (!playing) return;
    const cancel = () => {
      stopScroll();
      setPlaying(false);
    };
    // Lenis already continues from here when the wheel turns.
    const onWheel = () => setPlaying(false);
    const onPointerDown = (event: PointerEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) cancel();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) cancel();
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [playing, stopScroll]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = stops[stop];
      setAnnouncement(current ? [current.place, current.caption].filter(Boolean).join('. ') : '');
    }, ANNOUNCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [stop, stops]);

  const leave = useCallback(() => {
    setPlaying(false);
    scrollTo('#branch', { duration: 1.2 });
  }, [scrollTo]);

  const skip = () => {
    const trigger = triggerRef.current;
    setPlaying(false);
    if (trigger) scrollTo(trigger.end, { duration: 1.6 });
  };

  const handlePrimary = () => {
    const trigger = triggerRef.current;
    if (still || !trigger || (arrived && !playing)) {
      leave();
      return;
    }
    if (playing) {
      stopScroll();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    scrollTo(trigger.end, {
      duration: Math.max(1.5, PLAY_SECONDS * (1 - trigger.progress)),
      easing: playEasing,
      onComplete: () => setPlaying(false),
    });
  };

  let primaryLabel = site.journey.prompt;
  if (still || (arrived && !playing)) primaryLabel = 'Keep exploring';
  else if (playing) primaryLabel = 'Pause';
  else if (started) primaryLabel = 'Continue the journey';

  const hints = [
    {
      show: movable && (!started || arrived),
      mouse: 'Hold and drag a letter',
      touch: 'Hold and drag a letter',
    },
    {
      show: zone === 'world',
      mouse: 'Drag to turn the globe, or point at a dot',
      touch: 'Swipe sideways to turn it, or tap a dot',
    },
  ];

  const intro = (
    <>
      <p className="font-meta mb-2 uppercase tracking-[0.14em] text-[var(--accent-text)]">
        IEEE Student Branch · Est. {site.foundedYear}
      </p>
      <PageTitle className="font-display text-[length:var(--globe-title)] uppercase leading-none tracking-[-0.02em] text-[var(--ink)]">
        {site.name}
      </PageTitle>
      <p className="mt-2.5 max-w-xl text-balance text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
        {site.tagline}
      </p>
    </>
  );

  const primaryButton = (
    <button
      type="button"
      onClick={handlePrimary}
      className="inline-flex items-center gap-2.5 rounded-full bg-[var(--pill-bg)] px-6 py-3 text-sm font-semibold text-[var(--pill-ink)] transition-transform duration-300 hover:scale-[1.03]"
    >
      <span>{primaryLabel}</span>
      {playing ? (
        <Pause className="h-4 w-4" aria-hidden="true" />
      ) : (
        <ArrowDown className="animate-arrow-nudge h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );

  const stage = (
    <GlobeStage
      ref={stageRef}
      campus={campus}
      college={{ name: lastStop.caption || lastStop.place, place: lastStop.place }}
      still={still}
    />
  );

  if (still) {
    return (
      <section id="hero" aria-label="From New York to GLEC" className="globe-hero relative pb-20 pt-[var(--header-h)]">
        <div className="container-page grid justify-items-center pt-10 text-center">{intro}</div>
        <div className="relative mt-4 h-[min(82svh,820px)]">
          <Table below={stillBelow} />
          {stage}
          <StillLetters below={stillBelow} />
        </div>
        <div className="container-page has-side-rail">
          <ol
            aria-label="The journey"
            className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {stops.map(({ place, caption }) => (
              <li key={place} className="border-t border-[var(--line)] pt-4">
                {caption && <p className="text-sm text-[var(--dim)]">{place}</p>}
                <p className="font-display mt-1 text-2xl uppercase text-[var(--ink)]">
                  {caption || place}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">{primaryButton}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="From New York to GLEC"
      className="globe-hero relative"
      data-live=""
      style={{ height: `${100 + JOURNEY_SCREENS * 100}svh` }}
    >
      <div ref={screenRef} className="letters-area sticky top-0 h-dvh overflow-hidden">
        <Table below={controlsHeight} />
        {stage}

        {/* Keeps the section list readable over the map */}
        <div className="rail-scrim absolute inset-y-0 right-0 w-[calc(var(--rail-space)*1.6)]" />

        <div className="hero-scrim" />

        <LettersStage
          areaRef={screenRef}
          load={loadLetters}
          demo={(!started || arrived) && !playing}
          onMovable={setMovable}
        />

        <div className="hero-words container-page pointer-events-none absolute inset-x-0 grid">
          <div
            className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ${
              started ? '-translate-y-4 opacity-0' : ''
            }`}
          >
            {intro}
          </div>
          <ol aria-label="The journey" className="col-start-1 row-start-1 grid">
            {stops.map(({ place, caption }, index) => (
              <li
                key={place}
                // The pin itself names the last stop, right where it is on the map.
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-300 ${
                  index === stop && index < stops.length - 1 ? '' : 'translate-y-2 opacity-0'
                }`}
              >
                {caption && (
                  <p className="text-[15px] text-[var(--accent-text)] md:text-base">{place}</p>
                )}
                <p className="font-display mt-1 text-[clamp(1.9rem,min(5vw,7svh),3.6rem)] uppercase text-[var(--ink)]">
                  {caption || place}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="hero-controls pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-4 text-center">
          <p className="grid h-5 place-items-center text-[15px] leading-5 text-[var(--dim)]">
            {hints.map(({ show, mouse, touch }) => (
              <span
                key={mouse}
                aria-hidden={!show}
                className={`col-start-1 row-start-1 transition-opacity duration-300 ${show ? '' : 'opacity-0'}`}
              >
                <span className="[@media(hover:none)]:hidden">{mouse}</span>
                <span className="hidden [@media(hover:none)]:inline">{touch}</span>
              </span>
            ))}
          </p>
          <div
            ref={controlsRef}
            className="pointer-events-auto mt-3 flex min-h-12 items-center justify-center gap-4"
          >
            {primaryButton}
            {!started && <span className="font-meta text-[var(--dim)]">or scroll</span>}
            {started && !arrived && (
              <button
                type="button"
                onClick={skip}
                className="editorial-link min-h-11 px-1 font-meta text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
              >
                Skip
              </button>
            )}
          </div>
        </div>

        <p
          className={`map-credit absolute left-[var(--gutter)] max-w-[calc(100%-10rem)] text-[11px] text-[var(--dim)] transition-opacity duration-300 ${
            zone === 'roads' ? '' : 'invisible opacity-0'
          }`}
        >
          Map data ©{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="tap-area underline underline-offset-2"
          >
            OpenStreetMap contributors
          </a>
          , geoBoundaries
        </p>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </section>
  );
}
