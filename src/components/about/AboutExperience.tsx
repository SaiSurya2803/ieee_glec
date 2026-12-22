'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import type { Member, SiteConfig } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { SocialGlyph } from '@/components/ui/SocialGlyph';
import { StatValue } from '@/components/ui/StatValue';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';

gsap.registerPlugin(ScrollTrigger);

interface AboutExperienceProps {
  site: SiteConfig;
  members: Member[];
}

export function AboutExperience({ site, members }: AboutExperienceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pinnedWrapRef = useRef<HTMLDivElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeRailId, setActiveRailId] = useState<string>('mission');
  const [activeMemberIdx, setActiveMemberIdx] = useState<number>(0);
  const { reducedMotion, scrollTo } = useLenisScroll();
  const [isDesktopPin, setIsDesktopPin] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktopPin(mq.matches && !reducedMotion);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [reducedMotion]);

  const railItems = useMemo<RailItem[]>(() => {
    const memberItems: RailItem[] = members.map((m) => ({
      id: `member-${m.id}`,
      label: m.name.replace('[PLACEHOLDER] ', ''),
      sublabel: m.role,
    }));
    return [
      { id: 'mission', label: 'Mission', sublabel: 'Overview' },
      ...memberItems,
      { id: 'join-us', label: 'Join us', sublabel: 'Membership' },
    ];
  }, [members]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Count up mission stats
      root.querySelectorAll<HTMLElement>('.about-stat-value').forEach((el) => {
        const target = Number(el.dataset.target || '0');
        if (reducedMotion) {
          el.textContent = String(target);
          return;
        }
        const obj = { val: 0 };
        ScrollTrigger.create({
          trigger: el,
          start: 'top 86%',
          once: true,
          onEnter: () => {
            gsap.to(obj, {
              val: target,
              duration: 1.2,
              ease: 'power3.out',
              onUpdate: () => {
                el.textContent = String(Math.round(obj.val));
              },
            });
          },
        });
      });

      // Track Mission and Join-us visibility
      const missionEl = document.getElementById('mission');
      if (missionEl) {
        ScrollTrigger.create({
          trigger: missionEl,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveRailId('mission'),
          onEnterBack: () => setActiveRailId('mission'),
        });
      }

      const joinEl = document.getElementById('join-us');
      if (joinEl) {
        ScrollTrigger.create({
          trigger: joinEl,
          start: 'top 65%',
          onEnter: () => setActiveRailId('join-us'),
          onEnterBack: () => setActiveRailId('join-us'),
        });
      }

      // Pinned ScrollTrigger member reveal sequence on desktop
      if (isDesktopPin && pinnedWrapRef.current && members.length > 0) {
        const total = members.length;
        const trigger = ScrollTrigger.create({
          trigger: pinnedWrapRef.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const rawIdx = Math.max(0, Math.min(total - 1, Math.floor(self.progress * total)));
            setActiveMemberIdx(rawIdx);
            setActiveRailId(`member-${members[rawIdx].id}`);
          },
          onLeave: () => {
            setActiveMemberIdx(total - 1);
            setActiveRailId('join-us');
          },
          onLeaveBack: () => {
            setActiveMemberIdx(0);
            setActiveRailId('mission');
          },
        });
        stRef.current = trigger;
        window.requestAnimationFrame(() => ScrollTrigger.refresh());
      } else {
        stRef.current = null;
        // Normal scroll observer fallback on mobile / reduced motion
        members.forEach((m, idx) => {
          const card = document.getElementById(`member-${m.id}`);
          if (!card) return;
          ScrollTrigger.create({
            trigger: card,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => {
              setActiveMemberIdx(idx);
              setActiveRailId(`member-${m.id}`);
            },
            onEnterBack: () => {
              setActiveMemberIdx(idx);
              setActiveRailId(`member-${m.id}`);
            },
          });
          if (!reducedMotion) {
            gsap.fromTo(
              card,
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                ease: 'power3.out',
                scrollTrigger: { trigger: card, start: 'top 84%', once: true },
              },
            );
          }
        });
      }
    }, root);

    return () => {
      stRef.current = null;
      ctx.revert();
    };
  }, [isDesktopPin, members, reducedMotion]);

  const handleRailSelect = useCallback(
    (id: string) => {
      if (id.startsWith('member-') && isDesktopPin && stRef.current) {
        const idx = members.findIndex((m) => `member-${m.id}` === id);
        if (idx >= 0) {
          const start = stRef.current.start;
          const end = stRef.current.end;
          const frac = members.length > 1 ? (idx + 0.15) / members.length : 0;
          const targetY = start + (end - start) * Math.min(0.98, frac);
          scrollTo(targetY, { duration: 0.9 });
          return;
        }
      }
      const el = document.getElementById(id);
      if (el) {
        scrollTo(el, { duration: 0.9 });
      }
    },
    [isDesktopPin, members, scrollTo],
  );

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail
        items={railItems}
        activeId={activeRailId}
        onSelect={handleRailSelect}
        ariaLabel="About sections and team members"
      />

      {/* SCENE 01 — Mission & Key Metrics */}
      <section
        id="mission"
        aria-labelledby="mission-heading"
        className="relative flex min-h-[88svh] items-center py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">01 / About IEEE x GLEC</p>
          <PageTitle
            id="mission-heading"
            className="font-display mt-4 max-w-4xl text-[clamp(3rem,8vw,7rem)] uppercase text-[var(--ink)]"
          >
            Students building open engineering culture.
          </PageTitle>
          <p className="mt-7 max-w-2xl text-base leading-relaxed text-[var(--dim)] md:text-xl">
            {site.missionBody}
          </p>

          <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[var(--line)] pt-10 sm:grid-cols-3">
            {site.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <p className="font-display text-[clamp(3rem,6vw,5rem)] text-[var(--ink)]">
                  <StatValue
                    value={stat.value}
                    suffix={stat.suffix}
                    countUpClassName="about-stat-value"
                  />
                </p>
                <p className="font-meta mt-2 uppercase text-[var(--dim)]">{stat.label}</p>
              </div>
            ))}
          </div>

          <p className="font-meta mt-14 text-[var(--faint)]">
            Scroll down to meet the executive committee ({members.length} members) ↓
          </p>
        </div>
      </section>

      {/* SCENES 02..N — Desktop Pinned Full-Viewport Member Reveal */}
      {isDesktopPin ? (
        <div
          ref={pinnedWrapRef}
          style={{ height: `${100 + members.length * 85}vh` }}
        >
          <div className="sticky top-0 h-dvh w-full overflow-hidden border-t border-[var(--line)] bg-[var(--bg)]">
            {/* Ambient progress line along top of stage */}
            <div className="absolute inset-x-0 top-[var(--header-h)] h-[2px] bg-[var(--line)]">
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-300"
                style={{
                  width: `${((activeMemberIdx + 1) / Math.max(1, members.length)) * 100}%`,
                }}
              />
            </div>

            <div className="container-page has-side-rail relative flex h-full items-center pt-[var(--header-h)]">
              {members.map((member, idx) => {
                const isActive = idx === activeMemberIdx;
                const isPast = idx < activeMemberIdx;
                return (
                  <article
                    key={member.id}
                    id={`member-${member.id}`}
                    // Hides the other members from the keyboard and screen readers too.
                    inert={!isActive}
                    className="pointer-events-none absolute left-[var(--gutter)] top-[calc(var(--header-h)+28px)] bottom-10 grid grid-cols-12 items-center gap-10 right-[calc(var(--gutter)+var(--rail-space))]"
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive
                        ? 'translate3d(0, 0, 0)'
                        : isPast
                          ? 'translate3d(0, -34px, 0)'
                          : 'translate3d(0, 34px, 0)',
                      transition:
                        'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                      pointerEvents: isActive ? 'auto' : 'none',
                    }}
                  >
                    {/* Member Portrait */}
                    <div className="col-span-5 flex h-full max-h-[68svh] items-center justify-center">
                      <div
                        className="relative aspect-[4/5] w-full max-w-[400px] overflow-hidden border border-[var(--line)] bg-[var(--surface)]"
                        style={{
                          clipPath: isActive ? 'inset(0% 0% 0% 0%)' : 'inset(8% 0% 8% 0%)',
                          transition: 'clip-path 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        <Image
                          src={member.photo}
                          width={800}
                          height={1000}
                          sizes="400px"
                          alt={`Portrait of ${member.name}, ${member.role}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    {/* Member Details */}
                    <div className="col-span-7 flex flex-col justify-center">
                      <div className="flex items-center gap-3 font-meta text-[var(--accent-text)]">
                        <span className="tabular-nums">
                          {String(idx + 2).padStart(2, '0')} / {String(members.length + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[var(--faint)]">·</span>
                        <span className="uppercase">{member.role}</span>
                      </div>

                      <h2 className="font-display mt-4 text-[clamp(2.6rem,5.2vw,5rem)] uppercase text-[var(--ink)]">
                        {member.name}
                      </h2>

                      <p className="font-meta mt-3 text-[var(--dim)]">
                        {member.department} · {member.year}
                      </p>

                      <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--ink)] opacity-90">
                        {member.bio}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {member.focus.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-sm border border-[var(--line)] px-2.5 py-1 font-meta text-[11px] text-[var(--dim)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-7">
                        {member.links.map((link) => (
                          <a
                            key={link.label}
                            href={link.href}
                            target={link.href.startsWith('http') ? '_blank' : undefined}
                            rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                            className="font-meta editorial-link inline-flex items-center gap-2 text-[var(--ink)] hover:text-[var(--accent-text)]"
                          >
                            <SocialGlyph platform={link.platform} className="h-3.5 w-3.5" />
                            <span>{link.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Mobile / Reduced Motion — Clean Normal-Flow Member Stack */
        <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
          {members.map((member, idx) => (
            <article
              key={member.id}
              id={`member-${member.id}`}
              className="container-page has-side-rail py-16 md:py-24"
            >
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-5">
                  <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden border border-[var(--line)] bg-[var(--surface)]">
                    <Image
                      src={member.photo}
                      width={800}
                      height={1000}
                      sizes="400px"
                      alt={`Portrait of ${member.name}, ${member.role}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="md:col-span-7">
                  <p className="font-meta text-[var(--accent-text)] uppercase">
                    {String(idx + 2).padStart(2, '0')} · {member.role}
                  </p>
                  <h2 className="font-display mt-3 text-[clamp(2.2rem,6vw,4rem)] uppercase text-[var(--ink)]">
                    {member.name}
                  </h2>
                  <p className="font-meta mt-2 text-[var(--dim)]">
                    {member.department} · {member.year}
                  </p>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--dim)]">
                    {member.bio}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {member.focus.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-[var(--line)] px-2.5 py-1 font-meta text-[11px] text-[var(--dim)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-x-5 gap-y-7">
                    {member.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target={link.href.startsWith('http') ? '_blank' : undefined}
                        rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                        className="font-meta editorial-link inline-flex items-center gap-2 text-[var(--ink)]"
                      >
                        <SocialGlyph platform={link.platform} className="h-3.5 w-3.5" />
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* FINAL SCENE — Join Us CTA */}
      <section
        id="join-us"
        aria-labelledby="join-heading"
        className="dotted-stage border-t border-[var(--line)] py-24 md:py-32"
      >
        <div className="container-page has-side-rail flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="font-meta text-[var(--accent-text)] uppercase">
              {String(members.length + 2).padStart(2, '0')} / Get Involved
            </p>
            <h2
              id="join-heading"
              className="font-display mt-3 text-[clamp(2.8rem,7vw,6rem)] uppercase text-[var(--ink)]"
            >
              Join us
            </h2>
            <p className="mt-4 max-w-lg text-base text-[var(--dim)]">
              Explore membership benefits, chapter roles, and how to attend your first IEEE x GLEC session.
            </p>
          </div>
          <Link
            href="/membership"
            className="group inline-flex items-center gap-3 rounded-full bg-[var(--accent)] px-7 py-4 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.03]"
          >
            <span>Explore Membership</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
