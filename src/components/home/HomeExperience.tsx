'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { BranchEvent, SiteConfig } from '@/lib/types';
import { DotLogoCanvas } from '@/components/canvas/DotLogoCanvas';
import { societyLabel } from '@/components/events/event-labels';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { StatValue } from '@/components/ui/StatValue';
import { useLenisScroll } from '@/components/providers/LenisProvider';

gsap.registerPlugin(ScrollTrigger);

const HOME_RAIL: RailItem[] = [
  { id: 'hero', label: 'Hero', sublabel: 'IEEE x GLEC' },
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

export function HomeExperience({ site, nextEvents }: HomeExperienceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroPinRef = useRef<HTMLElement | null>(null);
  const disperseRef = useRef<number>(0);
  const { reducedMotion, scrollTo } = useLenisScroll();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const letters = root.querySelectorAll<HTMLElement>('.hero-letter');
      const reveals = root.querySelectorAll<HTMLElement>('.home-reveal');

      if (reducedMotion) {
        gsap.set(letters, { yPercent: 0, opacity: 1 });
        gsap.set(reveals, { opacity: 1, y: 0 });
        disperseRef.current = 0;
        return;
      }

      gsap.fromTo(
        letters,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          stagger: 0.042,
          delay: 0.16,
        },
      );

      gsap.fromTo(
        root.querySelectorAll('.hero-meta-in'),
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out',
          stagger: 0.08,
          delay: 0.42,
        },
      );

      // Drive dot dispersal smoothly from hero scroll progress
      if (heroPinRef.current) {
        ScrollTrigger.create({
          trigger: heroPinRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            disperseRef.current = Math.min(1, Math.max(0, self.progress * 1.15));
          },
        });

        gsap.to(root.querySelector('.hero-lockup'), {
          y: -48,
          opacity: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroPinRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          },
        );
      });

      // Count up branch stats
      root.querySelectorAll<HTMLElement>('.home-stat-value').forEach((el) => {
        const target = Number(el.dataset.target || '0');
        const obj = { val: 0 };
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(obj, {
              val: target,
              duration: 1.15,
              ease: 'power3.out',
              onUpdate: () => {
                el.textContent = String(Math.round(obj.val));
              },
            });
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  const titleChars = Array.from(site.name);

  return (
    <div ref={rootRef} className="relative">
      <ProgressRail items={HOME_RAIL} ariaLabel="Home sections" />

      {/* SCENE 01 — Full-screen Hero with Dotted IEEE Logo */}
      <section
        id="hero"
        ref={heroPinRef}
        aria-label="Hero"
        className="relative flex min-h-svh flex-col justify-between overflow-x-clip pb-8 pt-[var(--header-h)] md:pb-12"
      >
        {/* Subtle flat architectural wireframe perspective lines echoing andreysol.in */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full text-[var(--grid-line)]"
        >
          <g stroke="currentColor" strokeWidth="1" fill="none">
            <rect x="240" y="130" width="960" height="540" />
            <line x1="0" y1="0" x2="240" y2="130" />
            <line x1="1440" y1="0" x2="1200" y2="130" />
            <line x1="0" y1="900" x2="240" y2="670" />
            <line x1="1440" y1="900" x2="1200" y2="670" />
            <line x1="720" y1="130" x2="720" y2="670" strokeOpacity="0.45" />
            <line x1="240" y1="400" x2="1200" y2="400" strokeOpacity="0.45" />
            <line x1="120" y1="65" x2="120" y2="785" strokeOpacity="0.5" />
            <line x1="1320" y1="65" x2="1320" y2="785" strokeOpacity="0.5" />
          </g>
        </svg>

        <div className="container-page relative z-10 flex flex-1 flex-col items-center justify-center gap-4 py-4 md:gap-6">
          {/* Interactive Dot-Logo Stage */}
          <div className="relative flex w-full max-w-[720px] flex-col items-center">
            <div className="relative h-[clamp(180px,35svh,360px)] w-full">
              <DotLogoCanvas
                src="/brand/ieee-logo.svg"
                alt="Official IEEE logo rendered as an interactive field of dots"
                disperseRef={disperseRef}
              />
            </div>

            {/* Minimal hairline circular pedestal echo */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 54"
              className="-mt-3 w-[82%] max-w-[560px] text-[var(--line)]"
            >
              <ellipse
                cx="400"
                cy="27"
                rx="388"
                ry="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
              <ellipse
                cx="400"
                cy="27"
                rx="260"
                ry="12"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Large Letter-by-Letter Display Name + Tagline */}
          <div className="hero-lockup flex w-full max-w-5xl flex-col items-center text-center">
            <p className="hero-meta-in font-meta mb-3 text-[var(--accent-text)] uppercase tracking-[0.14em]">
              IEEE Student Branch · Est. {site.foundedYear}
            </p>
            <h1
              aria-label={site.name}
              className="font-display flex flex-wrap items-center justify-center text-[clamp(3.3rem,12.5vw,10.5rem)] uppercase leading-[0.86] tracking-[-0.03em] text-[var(--ink)]"
            >
              {titleChars.map((ch, idx) => (
                <span key={`${ch}-${idx}`} className="inline-block overflow-hidden py-[0.04em]">
                  <span className="hero-letter inline-block will-change-transform">
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                </span>
              ))}
            </h1>
            <p className="hero-meta-in mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--dim)] md:text-lg">
              {site.tagline}
            </p>

            {/* Primary Pill CTA + Scroll Hint */}
            <div className="hero-meta-in mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollTo('#branch', { duration: 1.0 })}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--pill-bg)] px-6 py-3 text-sm font-semibold text-[var(--pill-ink)] transition-transform duration-300 hover:scale-[1.03]"
              >
                <span>Start exploring</span>
                <ArrowDown className="animate-arrow-nudge h-4 w-4" aria-hidden="true" />
              </button>
              <span className="font-meta text-[var(--dim)]">{site.heroHint}</span>
            </div>
          </div>
        </div>

        {/* Quiet bottom metadata strip */}
        <div className="container-page relative z-10 flex items-center justify-between gap-4 font-meta text-[11px] text-[var(--faint)]">
          <span>01 / HERO</span>
          <span className="hidden sm:inline">{site.location}</span>
          <span>PART OF IEEE</span>
        </div>
      </section>

      {/* SCENE 02 — Branch Overview & Chapter Index */}
      <section
        id="branch"
        aria-labelledby="branch-heading"
        className="relative flex min-h-[90svh] items-center border-t border-[var(--line)] py-24 md:py-32"
      >
        <div className="container-page has-side-rail">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="home-reveal lg:col-span-5">
              <p className="font-meta text-[var(--accent-text)] uppercase">02 / Student Branch</p>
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

      {/* SCENE 03 — Next upcoming events */}
      <section
        id="next-events"
        aria-labelledby="next-events-heading"
        className="border-t border-[var(--line)] py-24 md:py-32"
      >
        <div className="container-page has-side-rail">
          <div className="home-reveal flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-meta text-[var(--accent-text)] uppercase">03 / Coming up</p>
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
                    <img
                      src={event.cover}
                      alt=""
                      loading="lazy"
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

      {/* SCENE 04 — Smooth Handoff into About */}
      <section
        id="enter"
        aria-labelledby="enter-heading"
        className="dotted-stage relative flex min-h-[70svh] items-center border-t border-[var(--line)] py-24"
      >
        <div className="container-page has-side-rail">
          <div className="home-reveal flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="font-meta text-[var(--accent-text)] uppercase">04 / Continue</p>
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
