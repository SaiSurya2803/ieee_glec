'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Mail } from 'lucide-react';
import type { Society } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { StatValue } from '@/components/ui/StatValue';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';

gsap.registerPlugin(ScrollTrigger);

const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

export function SocietiesExperience({ societies }: { societies: Society[] }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  const railItems = useMemo<RailItem[]>(
    () => [
      { id: 'societies-intro', label: 'Overview', sublabel: `${societies.length} Chapters` },
      ...societies.map((s) => ({
        id: `society-${s.id}`,
        label: s.acronym,
        sublabel: s.category === 'Affinity Group' ? 'Affinity' : 'Society',
      })),
    ],
    [societies],
  );

  // A layout effect, so that nothing shows for a moment before its reveal hides it.
  useLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      rootRef.current!.querySelectorAll<HTMLElement>('.society-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 82%',
              once: true,
            },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail items={railItems} ariaLabel="IEEE Societies and Affinity Groups" />

      {/* Overview Scene */}
      <section
        id="societies-intro"
        className="flex min-h-[72svh] items-center py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">01 / Technical Chapters</p>
          <PageTitle className="font-display mt-4 max-w-4xl text-[clamp(3rem,8.2vw,7rem)] uppercase text-[var(--ink)]">
            {`${COUNT_WORDS[societies.length] ?? societies.length} ${
              societies.length === 1 ? 'chapter' : 'chapters'
            }, one branch.`}
          </PageTitle>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--dim)] md:text-lg">
            [PLACEHOLDER] Scroll through each IEEE Technical Society and Affinity Group active at IEEE x GLEC to meet chapter chairs, weekly sessions, and focus areas.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            {societies.map((s) => (
              <span
                key={s.id}
                className="rounded-full border border-[var(--line)] px-4 py-1.5 font-meta text-[11px] uppercase text-[var(--ink)]"
              >
                {s.acronym}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* One Scroll Scene per Society */}
      <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
        {societies.map((soc, idx) => (
          <section
            key={soc.id}
            id={`society-${soc.id}`}
            aria-labelledby={`heading-${soc.id}`}
            className={`relative flex min-h-[88svh] items-center py-20 md:py-28 ${
              idx % 2 === 1 ? 'dotted-stage' : ''
            }`}
          >
            <div className="container-page has-side-rail">
              <div className="society-reveal grid grid-cols-1 gap-12 lg:grid-cols-12">
                {/* Big Acronym & Overview */}
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-3 font-meta text-[11px] uppercase">
                    <span className="text-[var(--accent-text)] tabular-nums">
                      {String(idx + 2).padStart(2, '0')} / {String(societies.length + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[var(--faint)]">·</span>
                    <span className="text-[var(--dim)]">{soc.category}</span>
                  </div>

                  <p className="font-display mt-5 text-[clamp(4.5rem,11vw,9.5rem)] leading-[0.82] text-[var(--accent-text)]">
                    {soc.acronym}
                  </p>

                  <h2
                    id={`heading-${soc.id}`}
                    className="font-display mt-4 text-[clamp(2rem,4vw,3.4rem)] uppercase text-[var(--ink)]"
                  >
                    {soc.name}
                  </h2>

                  <p className="mt-5 text-lg font-medium leading-snug text-[var(--ink)] opacity-90">
                    {soc.tagline}
                  </p>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--dim)]">
                    {soc.description}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[var(--line)] pt-6">
                    <div>
                      <p className="font-display text-3xl text-[var(--ink)]">
                        <StatValue value={soc.stats.members} />
                      </p>
                      <p className="font-meta text-[10px] uppercase text-[var(--faint)]">
                        Members
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-3xl text-[var(--ink)]">
                        <StatValue value={soc.stats.eventsPerYear} />
                      </p>
                      <p className="font-meta text-[10px] uppercase text-[var(--faint)]">
                        Events / year
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--ink)]">{soc.meetingCadence}</p>
                      <p className="font-meta text-[10px] uppercase text-[var(--faint)]">
                        Cadence
                      </p>
                    </div>
                  </div>
                </div>

                {/* Leadership, Activities & Contact */}
                <div className="flex flex-col justify-between gap-8 lg:col-span-6 lg:border-l lg:border-[var(--line)] lg:pl-12">
                  <div>
                    <h3 className="font-meta uppercase text-[var(--faint)]">Leadership</h3>
                    <div className="mt-4 border border-[var(--line)] bg-[var(--surface)] p-5">
                      <p className="font-meta text-[10px] uppercase text-[var(--accent-text)]">
                        {soc.chair.role}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-[var(--ink)]">
                        {soc.chair.name}
                      </p>
                    </div>
                    <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {soc.coordinators.map((coord) => (
                        <li
                          key={coord.name}
                          className="border border-[var(--line)] bg-[var(--bg)] p-4"
                        >
                          <p className="font-meta text-[10px] uppercase text-[var(--faint)]">
                            {coord.role}
                          </p>
                          <p className="mt-1 text-sm font-medium text-[var(--ink)]">
                            {coord.name}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-meta uppercase text-[var(--faint)]">Key Activities</h3>
                    <ul className="mt-4 space-y-2.5">
                      {soc.activities.map((activity) => (
                        <li
                          key={activity}
                          className="flex items-start gap-3 text-sm leading-relaxed text-[var(--dim)]"
                        >
                          <span
                            className="mt-2 h-px w-3 shrink-0 bg-[var(--accent-text)]"
                            aria-hidden="true"
                          />
                          <span>{activity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-6">
                    <a
                      href={`mailto:${soc.contactEmail}`}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 font-meta text-[11px] text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{soc.contactEmail}</span>
                    </a>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-meta editorial-link text-[11px] text-[var(--accent-text)]"
                    >
                      <span>Global {soc.acronym} site</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
