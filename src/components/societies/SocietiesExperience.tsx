'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import type { Society } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { StatValue } from '@/components/ui/StatValue';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';
import { ChapterMotif } from './ChapterMotif';
import { ChapterTexture } from './ChapterTexture';
import { ChapterLiveCanvas } from './ChapterLiveCanvas';

const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

const CHAPTER_TAGS: Record<string, string> = {
  cs: 'Computing · Software · Systems',
  cis: 'AI · Neural Nets · Intelligence',
  ras: 'Robotics · Control · Automation',
  wie: 'Women in STEM · Leadership',
};

const chapterClass = (id: string) =>
  id === 'cs' || id === 'cis' || id === 'ras' || id === 'wie' ? `ch-${id}` : 'ch-ras';

function parseHashChapter(hash: string, societies: Society[]): string | null {
  const clean = hash.replace(/^#/, '').trim();
  if (!clean) return null;
  const candidate = clean.startsWith('society-') ? clean.slice('society-'.length) : clean;
  return societies.some((s) => s.id === candidate) ? candidate : null;
}

export function SocietiesExperience({ societies }: { societies: Society[] }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { scrollTo, reducedMotion } = useLenisScroll();
  const [activeId, setActiveId] = useState<string | null>(null);

  const technicalSocieties = useMemo(
    () => societies.filter((s) => s.category === 'Technical Society'),
    [societies],
  );
  const affinityGroups = useMemo(
    () => societies.filter((s) => s.category === 'Affinity Group'),
    [societies],
  );

  // Sync inbuilt chapter view with URL hash (e.g. /societies#society-cs) & browser back/forward.
  useEffect(() => {
    const syncFromHash = () => {
      setActiveId(parseHashChapter(window.location.hash, societies));
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [societies]);

  const openChapter = useCallback(
    (id: string | null) => {
      setActiveId(id);
      const nextUrl = id ? `${window.location.pathname}#society-${id}` : window.location.pathname;
      if (window.location.pathname + window.location.hash !== nextUrl) {
        window.history.pushState({ chapter: id }, '', nextUrl);
      }
      if (reducedMotion) {
        window.scrollTo({ top: 0 });
      } else {
        scrollTo(0, { duration: 0.45 });
      }
    },
    [reducedMotion, scrollTo],
  );

  const activeIndex = activeId ? societies.findIndex((s) => s.id === activeId) : -1;
  const activeSociety = activeIndex >= 0 ? societies[activeIndex] : null;
  const prevSociety =
    activeIndex >= 0 ? societies[(activeIndex - 1 + societies.length) % societies.length] : null;
  const nextSociety =
    activeIndex >= 0 ? societies[(activeIndex + 1) % societies.length] : null;

  const railItems = useMemo<RailItem[]>(() => {
    if (activeSociety) {
      return [
        { id: 'chapter-hero', label: activeSociety.acronym, sublabel: 'Overview' },
        { id: 'chapter-activities', label: 'Activities', sublabel: `${activeSociety.activities.length} Tracks` },
        { id: 'chapter-leadership', label: 'Leadership', sublabel: 'Roster' },
        { id: 'chapter-pager', label: 'Switch', sublabel: 'Chapters' },
      ];
    }
    return [
      { id: 'societies-intro', label: 'Overview', sublabel: 'Hub' },
      { id: 'chapter-portals', label: 'Chapters', sublabel: `${societies.length} Portals` },
    ];
  }, [activeSociety, societies.length]);

  const handlePortalMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  // Inbuilt single-chapter page view inside /societies
  if (activeSociety) {
    const chClass = chapterClass(activeSociety.id);
    const chTag = CHAPTER_TAGS[activeSociety.id] ?? 'IEEE Chapter';

    return (
      <div ref={rootRef} className={`relative pt-[var(--header-h)] ${chClass}`}>
        <ProgressRail items={railItems} ariaLabel={`${activeSociety.acronym} chapter sections`} />

        <div key={activeSociety.id} className="chapter-enter">
          {/* Inbuilt Chapter Switcher Bar */}
          <div className="border-b border-[var(--line)] bg-[var(--bg)]/85 backdrop-blur-md">
            <div className="container-page has-side-rail flex flex-wrap items-center justify-between gap-3 py-3.5">
              <button
                type="button"
                onClick={() => openChapter(null)}
                className="inline-flex items-center gap-2 font-meta text-[11px] uppercase text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All societies</span>
              </button>

              <nav aria-label="Switch chapter" className="flex flex-wrap items-center gap-1.5">
                {societies.map((soc) => {
                  const isCurrent = soc.id === activeSociety.id;
                  return (
                    <button
                      key={soc.id}
                      type="button"
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => openChapter(soc.id)}
                      className={`${chapterClass(soc.id)} rounded-full border px-3.5 py-1.5 font-meta text-[11px] uppercase transition-colors ${
                        isCurrent
                          ? 'border-[var(--ch)] bg-[var(--ch)] text-white'
                          : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--ink)]/40 hover:text-[var(--ink)]'
                      }`}
                    >
                      {soc.acronym}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Dedicated Chapter Hero — living chapter-specific interactive simulation */}
          <section
            id="chapter-hero"
            className="relative overflow-hidden py-14 md:py-20"
          >
            <ChapterLiveCanvas
              variant={
                activeSociety.id === 'cs' ||
                activeSociety.id === 'cis' ||
                activeSociety.id === 'ras' ||
                activeSociety.id === 'wie'
                  ? activeSociety.id
                  : 'hub'
              }
            />

            <div className="container-page has-side-rail relative z-10">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2.5 font-meta text-[11px] uppercase">
                  <span className="tabular-nums text-[var(--ch)]">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(societies.length).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--faint)]">·</span>
                  <span className="text-[var(--dim)]">{activeSociety.category}</span>
                  {activeSociety.acronym === 'WIE' && (
                    <span className="rounded-full bg-[var(--ch)] px-2.5 py-0.5 text-[10px] text-white">
                      Free for students
                    </span>
                  )}
                </div>

                <p className="font-display mt-5 text-[clamp(3.2rem,7vw,5.6rem)] leading-[0.88] text-[var(--ch)]">
                  {activeSociety.acronym}
                </p>

                <PageTitle className="font-display mt-3 text-[clamp(2rem,4vw,3.3rem)] leading-[1.05] text-[var(--ink)]">
                  {activeSociety.name}
                </PageTitle>

                <p className="mt-4 text-base font-medium leading-relaxed text-[var(--ink)]/90 md:text-lg">
                  {activeSociety.tagline}
                </p>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
                  {activeSociety.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={activeSociety.joinUrl ?? activeSociety.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--ch)] px-6 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(0,0,0,0.2)] transition-transform hover:scale-[1.02]"
                  >
                    <span>Join {activeSociety.acronym}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={activeSociety.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)]/70 px-5 text-sm font-medium text-[var(--ink)] backdrop-blur-sm transition-colors hover:border-[var(--ch)] hover:text-[var(--ch)]"
                  >
                    <span>Global {activeSociety.acronym} site</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  {activeSociety.contactEmail && (
                    <a
                      href={`mailto:${activeSociety.contactEmail}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)]/70 px-5 text-sm text-[var(--ink)] transition-colors hover:border-[var(--ch)] hover:text-[var(--ch)]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{activeSociety.contactEmail}</span>
                    </a>
                  )}
                </div>

                {/* Key facts strip */}
                <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[var(--line)] pt-7 sm:max-w-lg">
                  <div>
                    <p className="font-display text-2xl text-[var(--ink)]">
                      <StatValue value={activeSociety.stats.members} />
                    </p>
                    <p className="font-meta mt-1 text-[10px] uppercase text-[var(--faint)]">
                      Members
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl text-[var(--ink)]">
                      <StatValue value={activeSociety.stats.eventsPerYear} />
                    </p>
                    <p className="font-meta mt-1 text-[10px] uppercase text-[var(--faint)]">
                      Events / year
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">
                      {activeSociety.meetingCadence}
                    </p>
                    <p className="font-meta mt-1 text-[10px] uppercase text-[var(--faint)]">
                      Cadence
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Activities & Leadership */}
          <section className="dotted-stage border-t border-[var(--line)] py-14 md:py-20">
            <div className="container-page has-side-rail grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Key Activities */}
              <div
                id="chapter-activities"
                className="rounded-3xl border border-[var(--line)] bg-[var(--surface)]/80 p-7 backdrop-blur-sm md:p-9 lg:col-span-7"
              >
                <p className="font-meta text-[11px] uppercase text-[var(--ch)]">
                  Focus &amp; Activities
                </p>
                <h2 className="font-display mt-2.5 text-[clamp(1.55rem,2.6vw,2.15rem)] text-[var(--ink)]">
                  What {activeSociety.acronym} runs at GLEC
                </h2>
                <ol className="mt-6 divide-y divide-[var(--line)]">
                  {activeSociety.activities.map((activity, idx) => (
                    <li key={activity} className="flex items-start gap-4 py-4">
                      <span className="font-meta mt-0.5 shrink-0 tabular-nums text-[11px] text-[var(--ch)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] leading-relaxed text-[var(--dim)]">
                        {activity}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Leadership */}
              <div
                id="chapter-leadership"
                className="flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--surface)]/80 p-7 backdrop-blur-sm md:p-9 lg:col-span-5"
              >
                <div>
                  <p className="font-meta text-[11px] uppercase text-[var(--ch)]">
                    Leadership
                  </p>
                  <h2 className="font-display mt-2.5 text-[clamp(1.55rem,2.6vw,2.15rem)] text-[var(--ink)]">
                    Chapter officers
                  </h2>

                  {activeSociety.chair.name || activeSociety.coordinators.length > 0 ? (
                    <div className="mt-6 space-y-3">
                      {activeSociety.chair.name && (
                        <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/85 p-5">
                          <p className="font-meta text-[10px] uppercase text-[var(--ch)]">
                            {activeSociety.chair.role}
                          </p>
                          <p className="mt-1 text-base font-semibold text-[var(--ink)]">
                            {activeSociety.chair.name}
                          </p>
                        </div>
                      )}
                      {activeSociety.coordinators.length > 0 && (
                        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                          {activeSociety.coordinators.map((coord) => (
                            <li
                              key={coord.name}
                              className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/85 p-4"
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
                      )}
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--bg)]/50 p-6">
                      <p className="font-meta text-[11px] text-[var(--dim)]">
                        Chapter leadership roster to be announced.
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--faint)]">
                        Branch-level officers and leads are listed on the About page while chapter
                        officer assignments are finalized.
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-[var(--line)] pt-5">
                  <p className="font-meta text-[10px] uppercase text-[var(--faint)]">
                    Chapter Track
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--ink)]">{chTag}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Previous / Next Inbuilt Chapter Navigation */}
          <section id="chapter-pager" className="border-t border-[var(--line)] py-10 md:py-14">
            <div className="container-page has-side-rail grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
              {prevSociety ? (
                <button
                  type="button"
                  onClick={() => openChapter(prevSociety.id)}
                  className="group flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/65 p-5 text-left transition-colors hover:border-[var(--accent-text)]/50"
                >
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 text-[var(--faint)] transition-transform group-hover:-translate-x-1 group-hover:text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="font-meta block text-[10px] uppercase text-[var(--faint)]">
                      Previous chapter
                    </span>
                    <span className="font-display mt-0.5 block truncate text-lg text-[var(--ink)]">
                      {prevSociety.acronym} · {prevSociety.name}
                    </span>
                  </div>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={() => openChapter(null)}
                className="justify-self-center rounded-full border border-[var(--line)] px-5 py-2.5 font-meta text-[11px] uppercase text-[var(--dim)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--ink)]"
              >
                All societies
              </button>

              {nextSociety ? (
                <button
                  type="button"
                  onClick={() => openChapter(nextSociety.id)}
                  className="group flex items-center justify-end gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/65 p-5 text-right transition-colors hover:border-[var(--accent-text)]/50"
                >
                  <div className="min-w-0">
                    <span className="font-meta block text-[10px] uppercase text-[var(--faint)]">
                      Next chapter
                    </span>
                    <span className="font-display mt-0.5 block truncate text-lg text-[var(--ink)]">
                      {nextSociety.acronym} · {nextSociety.name}
                    </span>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--faint)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <div />
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // Creative Interactive Societies Hub View (landing state inside /societies — all 4 visible on one screen, no floating rail covering WIE)
  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <section
        id="societies-intro"
        className="chapter-enter relative flex min-h-[calc(100svh-var(--header-h))] items-center overflow-hidden py-5 md:py-6"
      >
        <ChapterLiveCanvas variant="hub" />
        <div className="container-page has-side-rail relative z-10 w-full">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
            <div>
              <p className="font-meta text-[var(--accent-text)] uppercase">
                {`01 / ${
                  affinityGroups.length > 0
                    ? `Societies & ${affinityGroups.length === 1 ? 'Affinity Group' : 'Affinity Groups'}`
                    : 'Technical Societies'
                }`}
              </p>
              <PageTitle className="font-display mt-1.5 max-w-5xl text-[clamp(1.75rem,2.8vw,2.45rem)] leading-[1.04] text-[var(--ink)]">
                {technicalSocieties.length > 0 && affinityGroups.length > 0
                  ? `${countWord(technicalSocieties.length)} ${
                      technicalSocieties.length === 1 ? 'society' : 'societies'
                    }, ${countWord(affinityGroups.length).toLowerCase()} ${
                      affinityGroups.length === 1 ? 'affinity group' : 'affinity groups'
                    }.`
                  : `${countWord(societies.length)} ${
                      societies.length === 1 ? 'chapter' : 'chapters'
                    }, one branch.`}
              </PageTitle>
              <p className="mt-1.5 max-w-2xl text-[13.5px] leading-snug text-[var(--dim)] md:text-sm">
                Select any chapter below to open its dedicated page right here.
              </p>
            </div>

            <p className="font-meta shrink-0 text-[11px] uppercase text-[var(--faint)]">
              Click a chapter to enter →
            </p>
          </div>

          {/* Creative 2x2 Interactive Chapter Portal Deck — sized so all 4 fit cleanly above the fold */}
          <div
            id="chapter-portals"
            className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {societies.map((soc, idx) => {
              const chClass = chapterClass(soc.id);
              const chTag = CHAPTER_TAGS[soc.id] ?? 'IEEE Chapter';
              return (
                <button
                  key={soc.id}
                  type="button"
                  onClick={() => openChapter(soc.id)}
                  onPointerMove={handlePortalMove}
                  style={
                    {
                      '--portal-glow': 'var(--ch-glow)',
                    } as React.CSSProperties
                  }
                  className={`${chClass} chapter-portal group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]/84 p-5 text-left backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--ch)]/55`}
                >
                  {/* Unique seamless texture inside each chapter portal */}
                  <ChapterTexture
                    variant={
                      soc.id === 'cs' || soc.id === 'cis' || soc.id === 'ras' || soc.id === 'wie'
                        ? soc.id
                        : 'hub'
                    }
                    subtle
                  />

                  {/* Signature Lotus-Petal Geometric Motif Watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-6 -right-4 h-40 w-40 text-[var(--ch)] opacity-[0.14] transition-all duration-500 group-hover:scale-105 group-hover:opacity-[0.26]"
                  >
                    <ChapterMotif id={soc.id} className="h-full w-full" />
                  </div>

                  {/* Subtle colored top accent bar on hover */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[var(--ch)] transition-transform duration-500 group-hover:scale-x-100"
                  />

                  {/* Top Row: Index + Category */}
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-meta text-[10.5px] uppercase">
                      <span
                        className="h-2 w-2 rounded-full bg-[var(--ch)]"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums text-[var(--faint)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[var(--dim)]">{soc.category}</span>
                    </div>
                  </div>

                  {/* Middle: Iconic Acronym, Name & Tagline */}
                  <div className="relative z-10 mt-2.5">
                    <p className="font-display text-[clamp(2rem,3vw,2.6rem)] leading-[0.92] text-[var(--ch)] transition-transform duration-300 group-hover:translate-x-1">
                      {soc.acronym}
                    </p>
                    <h2 className="font-display mt-1 text-base text-[var(--ink)] md:text-lg">
                      {soc.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 max-w-md text-[13px] leading-snug text-[var(--dim)]">
                      {soc.tagline}
                    </p>
                  </div>

                  {/* Bottom Row: Track & Open Button */}
                  <div className="relative z-10 mt-3.5 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-3">
                    <span className="font-meta text-[10px] uppercase text-[var(--faint)]">
                      {chTag}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2.5 font-meta text-[10.5px] uppercase text-[var(--ink)] transition-colors group-hover:text-[var(--ch)]">
                      <span>Open page</span>
                      <span className="grid size-7 place-items-center rounded-full border border-[var(--line)] transition-all duration-300 group-hover:scale-105 group-hover:border-transparent group-hover:bg-[var(--ch)] group-hover:text-white">
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
