'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import type { BranchEvent, SiteConfig } from '@/lib/types';
import { societyLabel } from '@/components/events/event-labels';
import { GlobeHero } from '@/components/home/globe/GlobeHero';
import { LettersSection } from '@/components/home/letters/LettersSection';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { StatValue } from '@/components/ui/StatValue';
import { useLenisScroll } from '@/components/providers/LenisProvider';

const HOME_RAIL: RailItem[] = [
  { id: 'hero', label: 'Journey', sublabel: 'New York → GLEC' },
  { id: 'letters', label: 'Letters', sublabel: 'IEEE GLEC' },
  { id: 'branch', label: 'Branch', sublabel: 'Mission' },
  { id: 'next-events', label: 'Events', sublabel: 'Coming up' },
  { id: 'enter', label: 'Enter', sublabel: 'About →' },
];

const QUICK_LINKS = [
  { href: '/about', num: '01', title: 'About', desc: 'Mission, metrics & executive committee' },
  { href: '/events', num: '02', title: 'Events', desc: 'Upcoming & archived workshops, talks, hackathons' },
  { href: '/societies', num: '03', title: 'Societies', desc: 'CS, CIS, RAS & Women in Engineering' },
  { href: '/membership', num: '04', title: 'Membership', desc: 'Benefits, tiers, onboarding steps & FAQ' },
  { href: '/articles', num: '05', title: 'Articles', desc: 'Technical write-ups, lab logs & guides' },
];

interface HomeExperienceProps {
  site: SiteConfig;
  /** The next few upcoming events, soonest first. */
  nextEvents: BranchEvent[];
}

/** Fades a block in from below and counts up the branch numbers inside it. */
function reveal(element: HTMLElement) {
  element.style.opacity = '';
  element.animate(
    [
      { opacity: 0, transform: 'translateY(26px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
  for (const stat of element.querySelectorAll<HTMLElement>('.home-stat-value')) {
    const count = { value: 0 };
    gsap.to(count, {
      value: Number(stat.dataset.target || '0'),
      duration: 1.15,
      ease: 'power3.out',
      onUpdate: () => {
        stat.textContent = String(Math.round(count.value));
      },
    });
  }
}

export function HomeExperience({ site, nextEvents }: HomeExperienceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  // A layout effect, so that nothing shows for a moment before its reveal hides it.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    const reveals = Array.from(root.querySelectorAll<HTMLElement>('.home-reveal'));
    for (const element of reveals) element.style.opacity = '0';

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          reveal(target as HTMLElement);
        }
      },
      // The huge margin at the top includes everything the visitor has already jumped past.
      { rootMargin: '100000px 0px -16% 0px' },
    );
    for (const element of reveals) observer.observe(element);

    return () => {
      observer.disconnect();
      for (const element of reveals) element.style.opacity = '';
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="relative">
      <ProgressRail items={HOME_RAIL} ariaLabel="Home sections" />

      {/* SCENE 01 — Globe journey from New York to GLEC */}
      <GlobeHero site={site} />

      {/* SCENE 02 — 3D letters to knock over and throw */}
      <LettersSection />

      {/* SCENE 03 — Branch Overview & Chapter Index */}
      <section
        id="branch"
        aria-labelledby="branch-heading"
        className="relative flex min-h-[90svh] items-center border-t border-[var(--line)] py-24 md:py-32"
      >
        <div className="container-page has-side-rail">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="home-reveal lg:col-span-5">
              <p className="font-meta text-[var(--accent-text)] uppercase">03 / Student Branch</p>
              <h2
                id="branch-heading"
                className="font-display mt-4 text-[clamp(2.4rem,5.4vw,4.75rem)] text-[var(--ink)]"
              >
                {site.missionHeadline}
              </h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--dim)]">
                {site.missionBody}
              </p>

              {/* Official unaltered IEEE Logo mark displayed with generous clear space on light backing */}
              <div className="mt-10 inline-flex flex-wrap items-center gap-4 border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                <span className="inline-flex items-center bg-[#ffffff] px-4 py-2.5">
                  <img
                    src="/brand/ieee-logo.svg"
                    alt="Official IEEE Logo"
                    width={116}
                    height={65}
                    className="h-9 w-auto"
                  />
                </span>
                <span className="font-meta pr-2 text-[11px] text-[var(--dim)]">
                  Official mark · Clear space preserved
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 lg:pl-10">
              {/* Count-up stats strip */}
              <div className="home-reveal grid grid-cols-3 gap-4 border-b border-[var(--line)] pb-8">
                {site.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-[clamp(2.2rem,4.5vw,3.8rem)] text-[var(--ink)]">
                      <StatValue
                        value={stat.value}
                        suffix={stat.suffix}
                        countUpClassName="home-stat-value"
                      />
                    </p>
                    <p className="font-meta mt-2 text-[11px] text-[var(--dim)]">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Editorial Directory Index */}
              <div className="mt-6 divide-y divide-[var(--line)]">
                {QUICK_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="home-reveal group flex items-center justify-between gap-4 py-5 transition-colors hover:text-[var(--accent-text)]"
                  >
                    <div className="flex items-baseline gap-4 md:gap-6">
                      <span className="font-meta text-[var(--faint)] tabular-nums">{item.num}</span>
                      <div>
                        <span className="font-display block text-2xl uppercase tracking-tight md:text-3xl">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-sm text-[var(--dim)]">
                          {item.desc}
                        </span>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-[var(--dim)] transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 04 — Next upcoming events */}
      <section
        id="next-events"
        aria-labelledby="next-events-heading"
        className="border-t border-[var(--line)] py-24 md:py-32"
      >
        <div className="container-page has-side-rail">
          <div className="home-reveal flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-meta text-[var(--accent-text)] uppercase">04 / Coming up</p>
              <h2
                id="next-events-heading"
                className="font-display mt-3 text-[clamp(2.4rem,5.4vw,4.75rem)] uppercase text-[var(--ink)]"
              >
                Next events
              </h2>
            </div>
            <Link
              href="/events"
              className="editorial-link font-meta text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
            >
              <span>All events</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {nextEvents.length === 0 ? (
            <p className="home-reveal mt-10 border border-dashed border-[var(--line)] p-10 text-center font-meta text-[var(--dim)]">
              No upcoming events, stay tuned
            </p>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {nextEvents.map((event) => (
                <li key={event.id} className="home-reveal">
                  <Link
                    href={`/events/${event.id}`}
                    className="group flex h-full flex-col border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[var(--accent-text)]"
                  >
                    <Image
                      src={event.cover}
                      alt=""
                      width={1200}
                      height={675}
                      sizes="(min-width: 768px) 30vw, 100vw"
                      className="aspect-video w-full border-b border-[var(--line)] object-cover"
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-meta tabular-nums text-[var(--accent-text)]">
                        <time dateTime={event.date}>{event.displayDate}</time>
                      </p>
                      <h3 className="font-display mt-2.5 text-2xl uppercase leading-[0.95] text-[var(--ink)] [overflow-wrap:anywhere]">
                        {event.title}
                      </h3>
                      <p className="mt-auto pt-4 font-meta text-[11px] text-[var(--dim)]">
                        <span className="uppercase">{event.type}</span> ·{' '}
                        {societyLabel(event.society)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* SCENE 05 — Smooth Handoff into About */}
      <section
        id="enter"
        aria-labelledby="enter-heading"
        className="dotted-stage relative flex min-h-[70svh] items-center border-t border-[var(--line)] py-24"
      >
        <div className="container-page has-side-rail">
          <div className="home-reveal flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="font-meta text-[var(--accent-text)] uppercase">05 / Continue</p>
              <h2
                id="enter-heading"
                className="font-display mt-3 text-[clamp(2.8rem,7vw,6.2rem)] uppercase text-[var(--ink)]"
              >
                Meet the branch
              </h2>
              <p className="mt-4 max-w-lg text-base text-[var(--dim)]">
                Scroll through our mission and executive committee member by member on the About page.
              </p>
            </div>
            <Link
              href="/about"
              className="group inline-flex items-center gap-3 rounded-full bg-[var(--accent)] px-7 py-4 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.03]"
            >
              <span>Enter About</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
