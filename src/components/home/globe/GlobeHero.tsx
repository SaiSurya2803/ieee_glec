'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Pause } from 'lucide-react';
import type { SiteConfig } from '@/lib/types';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';
import { LettersStage, StillWord } from '../letters/LettersStage';
import { GlobeStage, type GlobeStageHandle } from './GlobeStage';
import {
  JOURNEY_START,
  LETTERS_FROM,
  LOAD_LETTERS_FROM,
  lettersShown,
  stopAt,
} from './journey';

gsap.registerPlugin(ScrollTrigger);

/** How far the page scrolls during the journey, in screen heights. */
const JOURNEY_SCREENS = 9;
/** How long the button takes to play the whole journey. */
const PLAY_SECONDS = 26;
/** Pause after opening the site before the globe journey auto-starts. */
const AUTO_START_MS = 2000;
/** Scroll past several stops quickly and only the one you settle on is announced. */
const ANNOUNCE_DELAY_MS = 350;
/** The 3D letters load once the page has stood still this long, so that nobody sees it stutter. */
const QUIET_MS = 3000;
/** The map is on the screen, close enough to show roads, between these. */
const ROADS = [0.72, 0.95] as const;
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

/** Nearly constant speed, with a soft start and finish. */
const playEasing = (t: number) => 0.7 * t + 0.3 * t * t * (3 - 2 * t);

const within = (progress: number, [from, to]: readonly [number, number]) =>
  progress > from && progress < to;

export function GlobeHero({ site }: { site: SiteConfig }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lettersRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<GlobeStageHandle | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const autoStartTimerRef = useRef<number | undefined>(undefined);
  const { reducedMotion: still, scrollTo, stopScroll } = useLenisScroll();

  const [started, setStarted] = useState(false);
  const [stop, setStop] = useState(-1);
  const [arrived, setArrived] = useState(false);
  const [loadLetters, setLoadLetters] = useState(false);
  const [showLetters, setShowLetters] = useState(false);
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
      setArrived(progress >= LETTERS_FROM);
      if (progress > LOAD_LETTERS_FROM) setLoadLetters(true);
      setZone(within(progress, WORLD) ? 'world' : within(progress, ROADS) ? 'roads' : '');
      const shown = lettersShown(progress);
      setShowLetters(shown > 0);
      const letters = lettersRef.current;
      if (letters) {
        letters.style.opacity = String(shown);
        letters.style.transform = `translate3d(0, ${((1 - shown) * 9).toFixed(2)}%, 0)`;
        letters.style.visibility = shown > 0 ? 'visible' : 'hidden';
      }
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

  // Whoever never pauses gets the letters during the journey, at LOAD_LETTERS_FROM.
  useEffect(() => {
    if (still || loadLetters) return;
    let timer = 0;
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLoadLetters(true), QUIET_MS);
    };
    if (document.readyState === 'complete') wait();
    window.addEventListener('load', wait);
    window.addEventListener('scroll', wait, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', wait);
      window.removeEventListener('scroll', wait);
    };
  }, [still, loadLetters]);

  const cancelAutoStart = useCallback(() => {
    if (autoStartTimerRef.current !== undefined) {
      window.clearTimeout(autoStartTimerRef.current);
      autoStartTimerRef.current = undefined;
    }
  }, []);

  // Start the journey automatically 2 seconds after opening the home page.
  // Any manual scroll, touch, key press, or click hands control straight to the visitor from that point.
  useEffect(() => {
    if (still || window.location.hash || window.scrollY > 4) return;

    const cancel = () => cancelAutoStart();
    const onKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) cancel();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) cancel();
    };

    autoStartTimerRef.current = window.setTimeout(() => {
      autoStartTimerRef.current = undefined;
      if (document.hidden) return;
      const trigger = triggerRef.current;
      if (!trigger || trigger.progress >= LETTERS_FROM) return;
      setPlaying(true);
      scrollTo(trigger.end, {
        duration: Math.max(1.5, PLAY_SECONDS * (1 - trigger.progress)),
        easing: playEasing,
        onComplete: () => setPlaying(false),
      });
    }, AUTO_START_MS);

    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAutoStart();
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [still, scrollTo, cancelAutoStart]);

  // Anything the visitor does to scroll takes over from the automatic journey right from that point.
  useEffect(() => {
    if (!playing) return;
    const cancel = () => {
      stopScroll();
      setPlaying(false);
    };
    // Lenis already continues smoothly from the current position when the wheel turns.
    const onWheel = () => setPlaying(false);
    const onTouchStart = (event: TouchEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) cancel();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) cancel();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) cancel();
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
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
    cancelAutoStart();
    setPlaying(false);
    scrollTo('#branch', { duration: 1.2 });
  }, [cancelAutoStart, scrollTo]);

  const skip = () => {
    cancelAutoStart();
    const trigger = triggerRef.current;
    setPlaying(false);
    setLoadLetters(true);
    if (trigger) scrollTo(trigger.end, { duration: 1.6 });
  };

  const handlePrimary = () => {
    cancelAutoStart();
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

  const intro = (
    <>
      <p className="font-meta mb-3 uppercase tracking-[0.14em] text-[var(--accent-text)]">
        IEEE Student Branch · Est. {site.foundedYear}
      </p>
      <PageTitle className="font-display whitespace-nowrap text-[length:var(--globe-title)] uppercase leading-[0.86] tracking-[-0.03em] text-[var(--ink)]">
        {site.shortName}
      </PageTitle>
      <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--dim)] md:text-lg">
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
        <div className="container-page pt-14 text-center">{intro}</div>
        <div className="relative mt-8 h-[min(78svh,760px)]">{stage}</div>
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
        </div>
        <div className="container-page">
          <div className="px-[var(--rail-space)] text-center">
            <StillWord />
            {primaryButton}
          </div>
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
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Below the top bar, or it would hide the top of the world */}
        <div className="absolute inset-0 xl:top-[var(--header-h)]">{stage}</div>

        {/* Keeps the section list readable over the map */}
        <div className="rail-scrim absolute inset-y-0 right-0 w-[calc(var(--rail-space)*1.6)]" />

        <div ref={lettersRef} className="absolute inset-0" style={{ visibility: 'hidden' }}>
          <LettersStage load={loadLetters} shown={showLetters} active={arrived} />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div
            data-off={arrived || undefined}
            className="hero-scrim absolute inset-x-0 -top-16 bottom-0"
          />
          <div className="hero-text container-page relative flex flex-col items-center text-center">
            <div className="grid w-full place-items-center items-end">
              <div
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ${
                  started ? '-translate-y-6 opacity-0' : ''
                }`}
              >
                {intro}
              </div>
              <ol
                aria-label="The journey"
                className="col-start-1 row-start-1 grid place-items-center"
              >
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
                    <p className="font-display mt-1.5 text-[clamp(1.85rem,min(4.8vw,7.5svh),3.5rem)] uppercase text-[var(--ink)]">
                      {caption || place}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div
              ref={controlsRef}
              className="pointer-events-auto mt-5 flex min-h-12 flex-wrap items-center justify-center gap-4"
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
            <p
              aria-hidden={zone !== 'world'}
              className={`mt-2 h-5 text-sm text-[var(--dim)] transition-opacity duration-300 ${
                zone === 'world' ? '' : 'opacity-0'
              }`}
            >
              <span className="[@media(hover:none)]:hidden">Drag to turn the globe, or point at a dot</span>
              <span className="hidden [@media(hover:none)]:inline">Swipe sideways to turn it, or tap a dot</span>
            </p>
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
