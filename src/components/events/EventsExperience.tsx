'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Calendar, MapPin, Users, X } from 'lucide-react';
import type { BranchEvent, EventSociety, EventType } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { useLenisScroll } from '@/components/providers/LenisProvider';

gsap.registerPlugin(ScrollTrigger);

const EVENT_TYPES: Array<'all' | EventType> = [
  'all',
  'workshop',
  'hackathon',
  'talk',
  'competition',
];

const societyLabel = (society: EventSociety) => (society === 'All' ? 'All societies' : society);

const EVENTS_RAIL: RailItem[] = [
  { id: 'events-overview', label: 'Overview', sublabel: 'Filters' },
  { id: 'events-upcoming', label: 'Upcoming', sublabel: 'Open' },
  { id: 'events-past', label: 'Past', sublabel: 'Archive' },
];

export function EventsExperience({ events }: { events: BranchEvent[] }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  const [selectedYear, setSelectedYear] = useState<'all' | number>('all');
  const [selectedType, setSelectedType] = useState<'all' | EventType>('all');
  const [activeEvent, setActiveEvent] = useState<BranchEvent | null>(null);
  const [hoveredEvent, setHoveredEvent] = useState<{
    event: BranchEvent;
    x: number;
    y: number;
  } | null>(null);

  const years = useMemo(() => {
    const uniq = Array.from(new Set(events.map((e) => e.year))).sort((a, b) => b - a);
    return uniq;
  }, [events]);

  const filtered = useMemo(
    () =>
      events.filter((e) => {
        const yearOk = selectedYear === 'all' || e.year === selectedYear;
        const typeOk = selectedType === 'all' || e.type === selectedType;
        return yearOk && typeOk;
      }),
    [events, selectedType, selectedYear],
  );

  const upcoming = filtered.filter((e) => e.status === 'upcoming');
  const past = filtered.filter((e) => e.status === 'past');

  useEffect(() => {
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

  useEffect(() => {
    if (!activeEvent) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEvent(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      lastTriggerRef.current?.focus();
    };
  }, [activeEvent]);

  const openEvent = (event: BranchEvent, triggerEl: HTMLButtonElement | null) => {
    lastTriggerRef.current = triggerEl;
    setHoveredEvent(null);
    setActiveEvent(event);
  };

  const renderGroup = (
    title: string,
    items: BranchEvent[],
    sectionId: string,
    indexLabel: string,
  ) => (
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
              className="font-display mt-2 text-[clamp(2.2rem,5vw,4.2rem)] uppercase text-[var(--ink)]"
            >
              {title}
            </h2>
          </div>
          <span className="font-meta text-[var(--dim)] tabular-nums">
            {items.length} {items.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="border border-dashed border-[var(--line)] p-10 text-center font-meta text-[var(--dim)]">
            No {title.toLowerCase()} events match the current filter.
          </p>
        ) : (
          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {items.map((ev) => (
              <article key={ev.id} className="event-row-reveal">
                <button
                  type="button"
                  onClick={(e) => openEvent(ev, e.currentTarget)}
                  onMouseMove={(e) =>
                    setHoveredEvent({ event: ev, x: e.clientX, y: e.clientY })
                  }
                  onMouseLeave={() => setHoveredEvent(null)}
                  className="group grid w-full grid-cols-1 items-center gap-6 py-7 text-left transition-colors hover:bg-[var(--surface)]/55 md:grid-cols-12 md:px-3"
                >
                  <div className="md:col-span-3">
                    <p className="font-meta text-[var(--ink)] tabular-nums">{ev.displayDate}</p>
                    <p className="font-meta mt-1 text-[11px] text-[var(--dim)]">{ev.time}</p>
                  </div>

                  <div className="md:col-span-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm border border-[var(--line)] px-1.5 py-0.5 font-meta text-[10px] uppercase text-[var(--accent-text)] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white">
                        {ev.type}
                      </span>
                      <span className="font-meta text-[11px] text-[var(--faint)]">
                        {societyLabel(ev.society)}
                      </span>
                    </div>
                    <h3 className="font-display mt-2.5 text-2xl uppercase leading-[0.95] text-[var(--ink)] md:text-3xl">
                      {ev.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--dim)]">{ev.summary}</p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="font-meta text-[11px] text-[var(--dim)]">{ev.venue}</p>
                  </div>

                  <div className="flex items-center justify-between gap-4 md:col-span-2 md:justify-end">
                    <div className="h-14 w-24 shrink-0 overflow-hidden border border-[var(--line)] bg-[var(--surface)] md:hidden">
                      <img
                        src={ev.cover}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="font-meta inline-flex items-center gap-1.5 text-[var(--ink)] group-hover:text-[var(--accent-text)]">
                      <span>Case</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail items={EVENTS_RAIL} ariaLabel="Events sections" />

      {/* Header & Filters */}
      <section id="events-overview" className="py-16 md:py-24">
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">01 / Events Archive</p>
          <h1 className="font-display mt-4 max-w-4xl text-[clamp(3rem,8.2vw,7.2rem)] uppercase text-[var(--ink)]">
            Workshops, sprints & talks.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-[var(--dim)] md:text-lg">
            [PLACEHOLDER] Select any event to open the full case view with schedule, speakers, gallery, and registration details.
          </p>

          <div className="mt-10 flex flex-col gap-5 border-t border-[var(--line)] pt-7 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by type">
              <span className="mr-2 font-meta text-[11px] uppercase text-[var(--faint)]">Type</span>
              {EVENT_TYPES.map((type) => {
                const active = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedType(type)}
                    className={`rounded-full border px-3.5 py-1.5 font-meta text-[11px] uppercase transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by year">
              <span className="mr-2 font-meta text-[11px] uppercase text-[var(--faint)]">Year</span>
              <button
                type="button"
                aria-pressed={selectedYear === 'all'}
                onClick={() => setSelectedYear('all')}
                className={`rounded-full border px-3.5 py-1.5 font-meta text-[11px] transition-colors ${
                  selectedYear === 'all'
                    ? 'border-[var(--pill-bg)] bg-[var(--pill-bg)] text-[var(--pill-ink)]'
                    : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                All
              </button>
              {years.map((year) => {
                const active = selectedYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedYear(year)}
                    className={`rounded-full border px-3.5 py-1.5 font-meta text-[11px] tabular-nums transition-colors ${
                      active
                        ? 'border-[var(--pill-bg)] bg-[var(--pill-bg)] text-[var(--pill-ink)]'
                        : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {renderGroup('Upcoming', upcoming, 'events-upcoming', '02 / Upcoming')}
      {renderGroup('Past', past, 'events-past', '03 / Archive')}

      {/* Floating Desktop Hover Preview Card */}
      {hoveredEvent && !activeEvent && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 hidden w-[300px] overflow-hidden border border-[var(--line)] bg-[var(--bg)] shadow-2xl lg:block"
          style={{
            left: Math.min(hoveredEvent.x + 24, (typeof window !== 'undefined' ? window.innerWidth : 1440) - 340),
            top: Math.max(80, hoveredEvent.y - 95),
          }}
        >
          <img
            src={hoveredEvent.event.cover}
            alt=""
            className="aspect-video w-full object-cover"
          />
          <div className="flex items-center justify-between px-3 py-2 font-meta text-[10px] text-[var(--dim)]">
            <span className="uppercase">{hoveredEvent.event.type}</span>
            <span>{hoveredEvent.event.displayDate}</span>
          </div>
        </div>
      )}

      {/* Full-Screen / Slide-Over Case Overlay Drawer (matching andreysol.in) */}
      {activeEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-overlay-title"
          className="fixed inset-0 z-[80] flex justify-end"
        >
          <button
            type="button"
            aria-label="Close event overlay"
            onClick={() => setActiveEvent(null)}
            className="absolute inset-0 bg-[var(--backdrop)] backdrop-blur-[2px] transition-opacity"
          />

          <div
            data-lenis-prevent
            className="relative z-10 flex h-full w-full flex-col overflow-y-auto bg-[var(--bg)] text-[var(--ink)] md:w-[min(780px,64vw)] md:border-l md:border-[var(--line)]"
          >
            {/* Top Drawer Bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--line)] bg-[var(--bg)]/95 px-6 py-4 backdrop-blur-md md:px-10">
              <span className="font-meta text-[11px] uppercase text-[var(--dim)] tabular-nums">
                {activeEvent.status} · {activeEvent.year} · {activeEvent.type}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setActiveEvent(null)}
                className="font-meta inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3.5 py-1.5 text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
              >
                <span>Close</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 px-6 py-8 md:px-10 md:py-10">
              <h2
                id="event-overlay-title"
                className="font-display text-[clamp(2.4rem,5vw,4.5rem)] uppercase leading-[0.88] text-[var(--ink)]"
              >
                {activeEvent.title}
              </h2>

              <div className="mt-6 overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--surface)]">
                <img
                  src={activeEvent.cover}
                  alt={`Cover visual for ${activeEvent.title}`}
                  className="aspect-video w-full object-cover"
                />
              </div>

              {/* 3-Column Metadata Grid */}
              <div className="mt-8 grid grid-cols-1 gap-5 border-y border-[var(--line)] py-6 sm:grid-cols-3">
                <div>
                  <p className="font-meta flex items-center gap-1.5 text-[10px] uppercase text-[var(--faint)]">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    <span>Date & Time</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium">{activeEvent.displayDate}</p>
                  <p className="font-meta mt-0.5 text-[11px] text-[var(--dim)]">
                    {activeEvent.time}
                  </p>
                </div>
                <div>
                  <p className="font-meta flex items-center gap-1.5 text-[10px] uppercase text-[var(--faint)]">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>Venue</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium">{activeEvent.venue}</p>
                  <p className="font-meta mt-0.5 text-[11px] text-[var(--dim)]">
                    {societyLabel(activeEvent.society)}
                  </p>
                </div>
                <div>
                  <p className="font-meta flex items-center gap-1.5 text-[10px] uppercase text-[var(--faint)]">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    <span>Capacity</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium">
                    {activeEvent.seats ?? 'Archive event'}
                  </p>
                </div>
              </div>

              {/* Editorial Summary & Body */}
              <p className="mt-8 text-lg font-medium leading-snug text-[var(--ink)] md:text-xl">
                {activeEvent.summary}
              </p>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-[var(--dim)]">
                {activeEvent.description.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {/* Schedule */}
              <div className="mt-10 border-t border-[var(--line)] pt-8">
                <h3 className="font-meta uppercase text-[var(--accent-text)]">Schedule</h3>
                <ol className="mt-4 divide-y divide-[var(--line)]">
                  {activeEvent.schedule.map((item) => (
                    <li
                      key={`${item.time}-${item.title}`}
                      className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4"
                    >
                      <span className="font-meta text-[var(--dim)] tabular-nums sm:col-span-3">
                        {item.time}
                      </span>
                      <div className="sm:col-span-9">
                        <p className="text-sm font-semibold text-[var(--ink)]">{item.title}</p>
                        {item.detail && (
                          <p className="mt-0.5 text-sm text-[var(--dim)]">{item.detail}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Speakers */}
              <div className="mt-10 border-t border-[var(--line)] pt-8">
                <h3 className="font-meta uppercase text-[var(--accent-text)]">Speakers</h3>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeEvent.speakers.map((sp) => (
                    <li
                      key={sp.name}
                      className="border border-[var(--line)] bg-[var(--surface)] p-4"
                    >
                      <p className="text-sm font-semibold text-[var(--ink)]">{sp.name}</p>
                      <p className="font-meta mt-1 text-[11px] text-[var(--dim)]">{sp.role}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Gallery */}
              {activeEvent.gallery.length > 0 && (
                <div className="mt-10 border-t border-[var(--line)] pt-8">
                  <h3 className="font-meta uppercase text-[var(--accent-text)]">Gallery</h3>
                  <div className="dotted-stage mt-4 grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                    {activeEvent.gallery.map((img, i) => (
                      <div
                        key={`${img.src}-${i}`}
                        className="overflow-hidden border border-[var(--line)] bg-[var(--bg)]"
                      >
                        <img
                          src={img.src}
                          alt={img.alt}
                          width={img.width}
                          height={img.height}
                          loading="lazy"
                          className="aspect-video w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Register Action */}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-8">
                <span className="font-meta text-[11px] text-[var(--faint)]">
                  Press Esc or click backdrop to close
                </span>
                {activeEvent.status === 'upcoming' ? (
                  <a
                    href={activeEvent.registerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                  >
                    <span>Register now</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="rounded-full border border-[var(--line)] px-5 py-2.5 font-meta text-[11px] uppercase text-[var(--dim)]">
                    Event concluded
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
