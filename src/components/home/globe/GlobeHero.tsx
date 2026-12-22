'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Pause } from 'lucide-react';
import type { SiteConfig } from '@/lib/types';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { GlobeStage, type GlobeStageHandle } from './GlobeStage';
import { JOURNEY_END, JOURNEY_START, stopAt } from './journey';

gsap.registerPlugin(ScrollTrigger);

/** How long the page stays pinned, in screen heights. */
const PINNED_SCREENS = 4;
/** How long the button takes to play the whole journey. */
const PLAY_SECONDS = 15;
/** Scroll past several stops quickly and only the one you settle on is announced. */
const ANNOUNCE_DELAY_MS = 350;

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

export function GlobeHero({ site }: { site: SiteConfig }) {
  const pinRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<GlobeStageHandle | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const { reducedMotion, scrollTo, stopScroll } = useLenisScroll();

  const [webglMissing, setWebglMissing] = useState(false);
  const [started, setStarted] = useState(false);
  const [stop, setStop] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const still = reducedMotion || webglMissing;
  const campus = useMemo(
    () => ({ lat: site.campusLat, lng: site.campusLng }),
    [site.campusLat, site.campusLng],
  );
  const stops = site.journey.stops;
  const lastStop = stops.length - 1;
  const handleUnsupported = useCallback(() => setWebglMissing(true), []);

  // The title rises into place once, on load.
  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-letter', {
        yPercent: 112,
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        stagger: 0.042,
        delay: 0.16,
      });
    }, titleRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Pin the section and let the scroll position drive everything in it.
  useEffect(() => {
    const pin = pinRef.current;
    if (!pin || still) return;

    const sync = ({ progress }: ScrollTrigger) => {
      stageRef.current?.setProgress(progress);
      setStarted(progress > JOURNEY_START);
      setStop(stopAt(progress));
      if (titleRef.current) {
        const faded = Math.min(1, progress / 0.08);
        titleRef.current.style.opacity = String(1 - faded);
        titleRef.current.style.transform = `translate3d(0, ${-40 * faded}px, 0)`;
      }
    };
    const title = titleRef.current;
    const trigger = ScrollTrigger.create({
      trigger: pin,
      start: 'top top',
      end: `+=${PINNED_SCREENS * 100}%`,
      pin: true,
      onUpdate: sync,
      onRefresh: sync,
    });
    triggerRef.current = trigger;

    return () => {
      trigger.kill(true);
      triggerRef.current = null;
      title?.removeAttribute('style');
      setStarted(false);
      setStop(-1);
      setPlaying(false);
    };
  }, [still]);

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
      setAnnouncement(
        current
          ? `Stop ${stop + 1} of ${stops.length}: ${[current.place, current.caption].filter(Boolean).join('. ')}`
          : '',
      );
    }, ANNOUNCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [stop, stops]);

  const leave = () => {
    setPlaying(false);
    scrollTo('#branch', { duration: 1.2 });
  };

  const handlePrimary = () => {
    const trigger = triggerRef.current;
    if (still || !trigger || (stop === lastStop && !playing)) {
      leave();
      return;
    }
    if (playing) {
      stopScroll();
      setPlaying(false);
      return;
    }
    const share = Math.max(0, JOURNEY_END - trigger.progress) / JOURNEY_END;
    setPlaying(true);
    scrollTo(trigger.start + (trigger.end - trigger.start) * JOURNEY_END, {
      duration: Math.max(1.5, PLAY_SECONDS * share),
      easing: playEasing,
      onComplete: () => setPlaying(false),
    });
  };

  let primaryLabel = site.journey.prompt;
  if (still || (stop === lastStop && !playing)) primaryLabel = 'Explore the branch';
  else if (playing) primaryLabel = 'Pause';
  else if (started) primaryLabel = 'Continue the journey';

  const eyebrow = (
    <p className="font-meta mb-3 uppercase tracking-[0.14em] text-[var(--accent-text)]">
      IEEE Student Branch · Est. {site.foundedYear}
    </p>
  );

  const title = (
    <div
      ref={titleRef}
      className={
        still
          ? 'pt-10 text-center'
          : 'pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center text-center'
      }
    >
      {still && eyebrow}
      <h1
        aria-label={site.name}
        className="font-display flex whitespace-nowrap text-[length:var(--globe-title)] uppercase leading-[0.86] tracking-[-0.03em] text-[var(--ink)]"
      >
        {Array.from(site.name).map((character, index) => (
          <span
            key={`${character}-${index}`}
            aria-hidden="true"
            className="inline-block overflow-hidden py-[0.04em]"
          >
            <span className="hero-letter inline-block">
              {character === ' ' ? '\u00A0' : character}
            </span>
          </span>
        ))}
      </h1>
    </div>
  );

  return (
    <section id="hero" aria-label="From New York to GLEC" className="relative">
      <div
        ref={pinRef}
        className={`globe-hero relative flex flex-col overflow-x-clip pt-[var(--header-h)] ${
          still ? 'pb-20' : 'h-svh'
        }`}
      >
        <div
          className={`container-page relative flex flex-1 flex-col items-center justify-center gap-2 ${
            still ? '' : 'globe-hero-layout'
          }`}
        >
          {still && title}

          <div className="globe-hero-stage">
            <GlobeStage
              ref={stageRef}
              campus={campus}
              still={still}
              onUnsupported={handleUnsupported}
            />
            {!still && title}
          </div>

          <div className="flex w-full max-w-5xl flex-col items-center text-center">
            {still && (
              <p className="max-w-xl text-[15px] leading-relaxed text-[var(--dim)] md:text-lg">
                {site.tagline}
              </p>
            )}

            <div className={still ? 'w-full' : 'grid w-full place-items-center'}>
              {!still && (
                <div
                  className={`col-start-1 row-start-1 max-w-xl transition-opacity duration-300 ${
                    stop === -1 ? '' : 'opacity-0'
                  }`}
                >
                  {eyebrow}
                  <p className="text-[15px] leading-relaxed text-[var(--dim)] md:text-lg">
                    {site.tagline}
                  </p>
                </div>
              )}
              <ol
                aria-label="The journey"
                className={
                  still
                    ? 'mt-10 grid gap-8 text-left sm:grid-cols-2 lg:grid-cols-4'
                    : 'col-start-1 row-start-1 grid place-items-center'
                }
              >
                {stops.map(({ place, caption }, index) => (
                  <li
                    key={place}
                    className={
                      still
                        ? 'border-t border-[var(--line)] pt-4'
                        : `col-start-1 row-start-1 transition-[opacity,transform] duration-300 ${
                            index === stop ? '' : 'translate-y-2 opacity-0'
                          }`
                    }
                  >
                    <p className="font-meta text-[var(--accent-text)]">
                      <span className="tabular-nums">
                        {index + 1} / {stops.length}
                      </span>
                      {caption && <span> · {place}</span>}
                    </p>
                    <p
                      className={`font-display mt-2 uppercase text-[var(--ink)] ${
                        still ? 'text-3xl' : 'text-[clamp(1.9rem,min(5vw,7svh),3.75rem)]'
                      }`}
                    >
                      {caption || place}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div
              ref={controlsRef}
              className="mt-5 flex min-h-12 flex-wrap items-center justify-center gap-4"
            >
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
              {!still && !started && (
                <span className="font-meta text-[var(--dim)]">or scroll</span>
              )}
              {!still && started && stop !== lastStop && (
                <button
                  type="button"
                  onClick={leave}
                  className="editorial-link min-h-11 px-1 font-meta text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
                >
                  Skip
                </button>
              )}
            </div>
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </section>
  );
}
