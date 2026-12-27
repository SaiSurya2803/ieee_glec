'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import type { BranchEvent, EventStatus, EventType, Society } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { societyLabel } from './event-labels';
import { PageTitle } from '@/components/ui/PageTitle';

gsap.registerPlugin(ScrollTrigger);

const EVENT_TYPES: EventType[] = ['workshop', 'hackathon', 'talk', 'competition'];

/** Live crossfading backgrounds shown only inside the Events page hero. */
const HERO_SCENES = [
  { src: '/images/events-hero/workshops.webp', label: 'Workshops' },
  { src: '/images/events-hero/hackathon.webp', label: 'Hackathons' },
  { src: '/images/events-hero/robotics.webp', label: 'Robotics' },
  { src: '/images/events-hero/keynote.webp', label: 'Keynotes' },
] as const;

const HERO_INTERVAL_MS = 5500;

const EVENTS_RAIL: RailItem[] = [
  { id: 'events-overview', label: 'Overview', sublabel: 'Filters' },
  { id: 'events-upcoming', label: 'Upcoming', sublabel: 'Open' },
  { id: 'events-past', label: 'Past', sublabel: 'Archive' },
];

interface FilterGroupProps<T extends string | number> {
  label: string;
  options: T[];
  /** `null` means no filter. */
  selected: T | null;
  onSelect: (value: T | null) => void;
}

function FilterGroup<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
}: FilterGroupProps<T>) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={`Filter by ${label.toLowerCase()}`}
    >
      <span className="w-16 font-meta text-[11px] uppercase text-[var(--dim)]">{label}</span>
      {[null, ...options].map((option) => {
        const active = option === selected;
        return (
          <button
            key={option ?? 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option)}
            className={`min-h-11 rounded-full border px-3.5 font-meta text-[11px] uppercase tabular-nums backdrop-blur-sm transition-colors ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)]/55 text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
            }`}
          >
            {option ?? 'All'}
          </button>
        );
      })}
    </div>
  );
}

interface SocietyFilterOption {
  acronym: string;
  category: Society['category'];
}

interface EventsExperienceProps {
  events: BranchEvent[];
  /** Societies and affinity groups, for the filter. */
  societies: SocietyFilterOption[];
}

export function EventsExperience({ events, societies }: EventsExperienceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  const [society, setSociety] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [type, setType] = useState<EventType | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [hoveredEvent, setHoveredEvent] = useState<{
    event: BranchEvent;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setSceneIdx((current) => (current + 1) % HERO_SCENES.length);
    }, HERO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const technicalSocieties = useMemo(
    () => societies.filter((s) => s.category === 'Technical Society').map((s) => s.acronym),
    [societies],
  );
  const affinityGroups = useMemo(
    () => societies.filter((s) => s.category === 'Affinity Group').map((s) => s.acronym),
    [societies],
  );

  const years = useMemo(
    () => Array.from(new Set(events.map((e) => e.year))).sort((a, b) => b - a),
    [events],
  );

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          // An event run by all societies belongs to each of them.
          (society === null || e.society === society || e.society === 'All') &&
          (year === null || e.year === year) &&
          (type === null || e.type === type),
      ),
    [events, society, year, type],
  );

  const clearFilters = () => {
    setSociety(null);
    setYear(null);
    setType(null);
  };

  // A layout effect, so that nothing shows for a moment before its reveal hides it.
  useLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      rootRef.current!.querySelectorAll<HTMLElement>('.event-row-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [filtered, reducedMotion]);

  const renderGroup = (
    status: EventStatus,
    title: string,
    indexLabel: string,
    emptyMessage: string,
  ) => {
    const sectionId = `events-${status}`;
    const items = filtered.filter((e) => e.status === status);
    // Tells "the filters hide them" apart from "there are none".
    const hiddenByFilters = items.length === 0 && events.some((e) => e.status === status);

    return (
      <section
        id={sectionId}
        aria-labelledby={`${sectionId}-heading`}
        className="border-t border-[var(--line)] py-16 md:py-24"
      >
        <div className="container-page has-side-rail">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="font-meta text-[var(--accent-text)] uppercase">{indexLabel}</p>
              <h2
                id={`${sectionId}-heading`}
                className="font-display mt-2 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
              >
                {title}
              </h2>
            </div>
            <span className="font-meta text-[var(--dim)] tabular-nums" aria-live="polite">
              {items.length} {items.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)]/45 p-10 text-center font-meta text-[var(--dim)]">
              {hiddenByFilters ? (
                <>
                  <p>No {title.toLowerCase()} events match these filters.</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 min-h-11 rounded-full border border-[var(--line)] px-4 text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                  >
                    Clear filters
                  </button>
                </>
              ) : (
                <p>{emptyMessage}</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {items.map((ev) => (
                <article key={ev.id} className="event-row-reveal">
                  <Link
                    href={`/events/${ev.id}`}
                    onMouseMove={(e) => setHoveredEvent({ event: ev, x: e.clientX, y: e.clientY })}
                    onMouseLeave={() => setHoveredEvent(null)}
                    className="group grid w-full grid-cols-1 items-center gap-6 py-7 text-left transition-colors hover:bg-[var(--surface)]/55 md:grid-cols-12 md:px-3"
                  >
                    <div className="md:col-span-3">
                      <p className="font-meta text-[var(--ink)] tabular-nums">
                        <time dateTime={ev.date}>{ev.displayDate}</time>
                      </p>
                      <p className="font-meta mt-1 text-[11px] text-[var(--dim)]">{ev.time}</p>
                    </div>

                    <div className="md:col-span-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-sm border border-[var(--line)] px-1.5 py-0.5 font-meta text-[10px] uppercase text-[var(--accent-text)] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white">
                          {ev.type}
                        </span>
                        <span className="font-meta text-[11px] text-[var(--dim)]">
                          {societyLabel(ev.society)}
                        </span>
                      </div>
                      <h3 className="font-display mt-2 text-xl leading-snug text-[var(--ink)] md:text-2xl">
                        {ev.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--dim)]">{ev.summary}</p>
                    </div>

                    <div className="md:col-span-2">
                      <p className="font-meta text-[11px] text-[var(--dim)]">{ev.venue}</p>
                    </div>

                    <div className="flex items-center justify-between gap-4 md:col-span-2 md:justify-end">
                      {ev.cover && (
                        <div className="h-14 w-24 shrink-0 overflow-hidden border border-[var(--line)] bg-[var(--surface)] md:hidden">
                          <Image
                            src={ev.cover}
                            alt=""
                            width={96}
                            height={56}
                            sizes="96px"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <span className="font-meta inline-flex items-center gap-1.5 text-[var(--ink)] group-hover:text-[var(--accent-text)]">
                        <span>View event</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  };

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail items={EVENTS_RAIL} ariaLabel="Events sections" />

      {/* Header & Filters with live crossfading event backgrounds (Events page only) */}
      <section
        id="events-overview"
        className="relative overflow-hidden py-12 md:py-16"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {HERO_SCENES.map((scene, idx) => {
            const active = idx === sceneIdx;
            return (
              <img
                key={scene.src}
                src={scene.src}
                alt=""
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1400ms] ease-in-out ${
                  active ? 'events-hero-bg-active opacity-100' : 'opacity-0'
                }`}
              />
            );
          })}
          <div className="events-hero-scrim absolute inset-0" />
        </div>

        <div className="container-page has-side-rail relative z-10">
          <p className="font-meta text-[var(--accent-text)] uppercase">01 / Events Archive</p>
          <PageTitle className="font-display mt-3 max-w-3xl text-[clamp(2.2rem,4.4vw,3.75rem)] leading-[1.03] text-[var(--ink)]">
            Workshops, sprints &amp; talks.
          </PageTitle>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
            Open any event for its schedule, speakers and venue, plus registration beforehand and
            photos afterwards.
          </p>

          <div className="mt-8 flex flex-col gap-5 border-t border-[var(--line)] pt-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3.5">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by society or affinity group"
              >
                <span className="w-16 font-meta text-[11px] uppercase text-[var(--dim)]">
                  Society
                </span>
                {[null, ...technicalSocieties].map((option) => {
                  const active = option === society;
                  return (
                    <button
                      key={option ?? 'all'}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSociety(option)}
                      className={`min-h-11 rounded-full border px-3.5 font-meta text-[11px] uppercase tabular-nums backdrop-blur-sm transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--line)] bg-[var(--bg)]/55 text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {option ?? 'All'}
                    </button>
                  );
                })}
                {affinityGroups.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="hidden h-5 w-px bg-[var(--line)] sm:mx-1 sm:inline-block"
                      aria-hidden="true"
                    />
                    <span className="font-meta text-[11px] uppercase text-[var(--dim)]">
                      {affinityGroups.length === 1 ? 'Affinity' : 'Affinity Groups'}
                    </span>
                    {affinityGroups.map((option) => {
                      const active = option === society;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSociety(option)}
                          className={`min-h-11 rounded-full border px-3.5 font-meta text-[11px] uppercase tabular-nums backdrop-blur-sm transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--line)] bg-[var(--bg)]/55 text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <FilterGroup label="Year" options={years} selected={year} onSelect={setYear} />
              <FilterGroup label="Type" options={EVENT_TYPES} selected={type} onSelect={setType} />
            </div>

            {/* Scene selector for the live background photography */}
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)]/65 p-1 backdrop-blur-md"
              role="group"
              aria-label="Event background scene"
            >
              {HERO_SCENES.map((scene, idx) => {
                const active = idx === sceneIdx;
                return (
                  <button
                    key={scene.src}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSceneIdx(idx)}
                    className={`rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--dim)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="tabular-nums opacity-75">0{idx + 1}</span> {scene.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {renderGroup('upcoming', 'Upcoming', '02 / Upcoming', 'No upcoming events, stay tuned')}
      {renderGroup('past', 'Past', '03 / Archive', 'No past events yet')}

      {/* Floating Desktop Hover Preview Card */}
      {hoveredEvent?.event.cover && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 hidden w-[300px] overflow-hidden border border-[var(--line)] bg-[var(--bg)] shadow-2xl lg:block"
          style={{
            left: Math.min(hoveredEvent.x + 24, window.innerWidth - 340),
            top: Math.max(80, hoveredEvent.y - 95),
          }}
        >
          <Image
            src={hoveredEvent.event.cover}
            alt=""
            width={300}
            height={169}
            sizes="300px"
            loading="eager"
            className="aspect-video w-full object-cover"
          />
          <div className="flex items-center justify-between px-3 py-2 font-meta text-[10px] text-[var(--dim)]">
            <span className="uppercase">{hoveredEvent.event.type}</span>
            <span>{hoveredEvent.event.displayDate}</span>
          </div>
        </div>
      )}
    </div>
  );
}
