'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import type { Member, SiteConfig, Society } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { SocialGlyph } from '@/components/ui/SocialGlyph';
import { StatValue } from '@/components/ui/StatValue';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';
import { InteractiveBackdrop } from '@/components/ui/InteractiveBackdrop';
import { BranchOrbitHub } from './BranchOrbitHub';

gsap.registerPlugin(ScrollTrigger);

interface AboutExperienceProps {
  site: SiteConfig;
  members: Member[];
  societies: Society[];
}

function PortraitIconButton({
  href,
  label,
  external,
  children,
}: {
  href?: string;
  label: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  const baseClass =
    'grid size-7 shrink-0 place-items-center rounded-full border transition-colors';
  if (!href) {
    return (
      <span
        aria-disabled="true"
        title={`${label} (coming soon)`}
        className={`${baseClass} cursor-default border-[#ece9e3]/15 text-[#ece9e3]/35`}
      >
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={label}
      title={label}
      className={`${baseClass} border-[#ece9e3]/25 bg-[#0b0d11]/60 text-[#ece9e3]/85 hover:border-[#4ea5db] hover:bg-[#00629B] hover:text-white`}
    >
      {children}
    </a>
  );
}

function MemberCard({ member, index }: { member: Member; index: number }) {
  const email =
    member.email?.trim() ||
    member.links
      .find((l) => l.platform === 'email')
      ?.href.replace(/^mailto:/i, '')
      .trim() ||
    '';
  const emailHref = email ? `mailto:${email}` : undefined;
  const linkedinHref =
    member.linkedin?.trim() ||
    member.links.find((l) => l.platform === 'linkedin')?.href ||
    undefined;
  const memberId = member.ieeeMemberId?.trim() || '—';
  const extraLinks = member.links.filter(
    (l) => l.platform !== 'email' && l.platform !== 'linkedin',
  );

  const shortGroup = member.department === 'Executive Committee' ? 'ExCom' : member.department;

  return (
    <article
      id={`member-${member.id}`}
      className="about-reveal flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition-colors duration-300 hover:border-[var(--accent-text)]/45"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--line)] bg-[#0b0d11]">
        <Image
          src={member.photo}
          width={800}
          height={1000}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 45vw, 100vw"
          alt={`${member.name}, ${member.role}`}
          className="h-full w-full object-cover"
        />

        {/* Bottom portrait strip: role, group & IEEE ID on the left, Email / LinkedIn icons on the right */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0d11] via-[#0b0d11]/92 to-transparent px-3.5 pb-3 pt-6">
          <div className="border-t border-[#ece9e3]/16 pt-2.5">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#ece9e3]/90">
              {member.role}
            </p>
            <div className="mt-0.5 flex items-end justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-[#ece9e3]/50">
                  {shortGroup} · {member.tenure}
                </p>
                <p className="mt-1 truncate font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#4ea5db]">
                  IEEE ID: <span className="tabular-nums text-[#ece9e3]/85">{memberId}</span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <PortraitIconButton href={emailHref} label={`Email ${member.name}`}>
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                </PortraitIconButton>
                <PortraitIconButton
                  href={linkedinHref}
                  label={`${member.name} on LinkedIn`}
                  external
                >
                  <SocialGlyph platform="linkedin" className="h-3.5 w-3.5" />
                </PortraitIconButton>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl leading-tight text-[var(--ink)]">
            {member.name}
          </h3>
          <span className="font-meta shrink-0 tabular-nums text-[10px] text-[var(--faint)]">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--dim)]">{member.bio}</p>

        {member.focus.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {member.focus.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--line)] bg-[var(--bg)]/50 px-2.5 py-0.5 font-meta text-[10px] text-[var(--dim)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {extraLinks.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-5">
            {extraLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                className="font-meta editorial-link inline-flex items-center gap-1.5 text-[11px] text-[var(--ink)] hover:text-[var(--accent-text)]"
              >
                <SocialGlyph platform={link.platform} className="h-3.5 w-3.5" />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function SpotlightCard({
  member,
  primaryBadge,
  secondaryBadge,
  portraitSubtitle,
  footnote,
  useGoldBadge = false,
}: {
  member: Member;
  primaryBadge: string;
  secondaryBadge: string;
  portraitSubtitle: string;
  footnote: string;
  useGoldBadge?: boolean;
}) {
  const email = member.email?.trim() || '';
  const emailHref = email ? `mailto:${email}` : undefined;
  const linkedinHref = member.linkedin?.trim() || undefined;
  const memberId = member.ieeeMemberId?.trim() || '';

  return (
    <article
      id={`member-${member.id}`}
      className="about-reveal overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] transition-colors duration-300 hover:border-[#d4a84f]/60"
    >
      <div className="grid grid-cols-1 md:grid-cols-[270px_1fr]">
        {/* Portrait */}
        <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--line)] bg-[#0b0d11] md:aspect-auto md:min-h-[320px] md:border-b-0 md:border-r">
          <Image
            src={member.photo}
            width={800}
            height={1000}
            sizes="(min-width: 768px) 270px, 100vw"
            alt={`${member.name}, ${member.role}`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0d11] via-[#0b0d11]/92 to-transparent px-4 pb-3.5 pt-8">
            <div className="border-t border-[#d4a84f]/30 pt-2.5">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#e8c67c]">
                {member.role}
              </p>
              <div className="mt-1 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#ece9e3]/65">
                    {portraitSubtitle}
                  </p>
                  {memberId && (
                    <p className="mt-0.5 truncate font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#4ea5db]">
                      IEEE ID: <span className="tabular-nums text-[#ece9e3]/85">{memberId}</span>
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <PortraitIconButton href={emailHref} label={`Email ${member.name}`}>
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  </PortraitIconButton>
                  <PortraitIconButton
                    href={linkedinHref}
                    label={`${member.name} on LinkedIn`}
                    external
                  >
                    <SocialGlyph platform="linkedin" className="h-3.5 w-3.5" />
                  </PortraitIconButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center p-7 md:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                useGoldBadge
                  ? 'senior-badge rounded-full border px-3 py-1 font-meta text-[10.5px] uppercase'
                  : 'rounded-full border border-[var(--accent)]/45 bg-[var(--accent)]/12 px-3 py-1 font-meta text-[10.5px] uppercase text-[var(--accent-text)]'
              }
            >
              {primaryBadge}
            </span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1 font-meta text-[10.5px] uppercase text-[var(--dim)]">
              {secondaryBadge}
            </span>
          </div>

          <h3 className="font-display mt-4 text-[clamp(1.65rem,2.8vw,2.3rem)] leading-tight text-[var(--ink)]">
            {member.name}
          </h3>

          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
            {member.bio}
          </p>

          {member.focus.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {member.focus.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1 font-meta text-[10.5px] text-[var(--dim)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <p className="font-meta mt-6 border-t border-[var(--line)] pt-5 text-[11px] uppercase text-[var(--faint)]">
            {footnote}
          </p>
        </div>
      </div>
    </article>
  );
}

export function AboutExperience({ site, members, societies }: AboutExperienceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  const principal = useMemo(
    () => members.filter((m) => m.department === 'Principal'),
    [members],
  );
  const counselor = useMemo(
    () => members.filter((m) => m.department === 'Faculty Counselor'),
    [members],
  );
  const excom = useMemo(
    () => members.filter((m) => m.department === 'Executive Committee'),
    [members],
  );
  const leads = useMemo(
    () =>
      members.filter(
        (m) =>
          m.department !== 'Executive Committee' &&
          m.department !== 'Faculty Counselor' &&
          m.department !== 'Principal',
      ),
    [members],
  );

  const railItems = useMemo<RailItem[]>(
    () => [
      { id: 'mission', label: 'Mission', sublabel: 'Overview' },
      ...(principal.length > 0
        ? [{ id: 'principal', label: 'Principal', sublabel: 'Head of GLEC' }]
        : []),
      ...(counselor.length > 0
        ? [{ id: 'counselor', label: 'Counselor', sublabel: 'Faculty' }]
        : []),
      { id: 'excom', label: 'ExCom', sublabel: `${excom.length} Officers` },
      { id: 'leads', label: 'Leads', sublabel: `${leads.length} Leads` },
      { id: 'join-us', label: 'Join us', sublabel: 'Membership' },
    ],
    [principal.length, counselor.length, excom.length, leads.length],
  );

  const baseNum = 1 + (principal.length > 0 ? 1 : 0) + (counselor.length > 0 ? 1 : 0);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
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

      if (!reducedMotion) {
        root.querySelectorAll<HTMLElement>('.about-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            },
          );
        });
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail items={railItems} ariaLabel="About sections and leadership" />

      {/* SECTION 01 — Mission, Branch Snapshot & Key Metrics */}
      <section
        id="mission"
        aria-labelledby="mission-heading"
        className="relative overflow-hidden py-12 md:py-16"
      >
        <InteractiveBackdrop variant="waves" />
        <div className="container-page has-side-rail relative z-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left column: Headline & Mission */}
            <div className="lg:col-span-7">
              <p className="font-meta text-[var(--accent-text)] uppercase">01 / About IEEE x GLEC</p>
              <PageTitle
                id="mission-heading"
                className="font-display mt-3.5 text-[clamp(2.2rem,4.2vw,3.65rem)] leading-[1.03] text-[var(--ink)]"
              >
                Students advancing technology together.
              </PageTitle>
              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
                {site.missionBody}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href={
                    principal.length > 0
                      ? '#principal'
                      : counselor.length > 0
                        ? '#counselor'
                        : '#excom'
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(0,98,155,0.25)] transition-transform hover:scale-[1.02]"
                >
                  <span>Meet the Team</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  href="/membership"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)]/60 px-6 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                >
                  <span>Join IEEE</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right column: Open floating lotus constellation hub */}
            <div className="lg:col-span-5">
              <BranchOrbitHub
                societies={societies}
                excomCount={excom.length}
                leadsCount={leads.length}
              />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[var(--line)] pt-8 sm:grid-cols-3">
            {site.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <p className="font-display text-[clamp(2rem,3.4vw,2.9rem)] text-[var(--ink)]">
                  <StatValue
                    value={stat.value}
                    suffix={stat.suffix}
                    countUpClassName="about-stat-value"
                  />
                </p>
                <p className="font-meta mt-1.5 uppercase text-[var(--faint)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 02 — Principal */}
      {principal.length > 0 && (
        <section
          id="principal"
          aria-labelledby="principal-heading"
          className="border-t border-[var(--line)] py-16 md:py-24"
        >
          <div className="container-page has-side-rail">
            <p className="font-meta text-[var(--accent-text)] uppercase">02 / Principal</p>
            <h2
              id="principal-heading"
              className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
            >
              Principal
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
              Head of the institution and chief patron supporting the IEEE GLEC Student Branch.
            </p>

            <div className="mt-10 space-y-6">
              {principal.map((member) => (
                <SpotlightCard
                  key={member.id}
                  member={member}
                  primaryBadge="Principal · GLEC"
                  secondaryBadge="Professor, CSE · IEEE Member"
                  portraitSubtitle="Gokaraju Lailavathi Engg. College"
                  footnote={`Ph.D., Acharya Nagarjuna University · 24+ Years Experience · ${member.tenure} Tenure`}
                  useGoldBadge
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 03 — Faculty Counselor */}
      {counselor.length > 0 && (
        <section
          id="counselor"
          aria-labelledby="counselor-heading"
          className={`${principal.length > 0 ? 'dotted-stage' : ''} border-t border-[var(--line)] py-16 md:py-24`}
        >
          <div className="container-page has-side-rail">
            <p className="font-meta text-[var(--accent-text)] uppercase">
              {String(1 + (principal.length > 0 ? 1 : 0) + 1).padStart(2, '0')} / Faculty Counselor
            </p>
            <h2
              id="counselor-heading"
              className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
            >
              Faculty Counselor
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
              Academic mentor and institutional liaison guiding the IEEE GLEC Student Branch.
            </p>

            <div className="mt-10 space-y-6">
              {counselor.map((member) => (
                <SpotlightCard
                  key={member.id}
                  member={member}
                  primaryBadge="IEEE Senior Member"
                  secondaryBadge="Professor & HOD, CSE/IT"
                  portraitSubtitle="IEEE Senior Member"
                  footnote={`Ph.D., NIT Tiruchirappalli · ${member.tenure} Tenure`}
                  useGoldBadge
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Executive Committee (ExCom) */}
      <section
        id="excom"
        aria-labelledby="excom-heading"
        className={`${principal.length > 0 ? '' : 'dotted-stage'} border-t border-[var(--line)] py-16 md:py-24`}
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">
            {String(baseNum + 1).padStart(2, '0')} / Executive Committee
          </p>
          <h2
            id="excom-heading"
            className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
          >
            Executive Committee (ExCom)
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
            Elected Student Branch officers leading governance, operations, records, and finances
            for the 2026–27 tenure.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {excom.map((member, idx) => (
              <MemberCard key={member.id} member={member} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Branch Leads */}
      <section
        id="leads"
        aria-labelledby="leads-heading"
        className={`${principal.length > 0 ? 'dotted-stage' : ''} border-t border-[var(--line)] py-16 md:py-24`}
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">
            {String(baseNum + 2).padStart(2, '0')} / Branch Leads
          </p>
          <h2
            id="leads-heading"
            className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
          >
            Leads
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
            Core leads driving finance support, web engineering, membership growth, events,
            technical initiatives, marketing, PR, design, and documentation.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leads.map((member, idx) => (
              <MemberCard key={member.id} member={member} index={excom.length + idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Join Us CTA */}
      <section
        id="join-us"
        aria-labelledby="join-heading"
        className={`${principal.length > 0 ? '' : 'dotted-stage'} border-t border-[var(--line)] py-20 md:py-24`}
      >
        <div className="container-page has-side-rail flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="font-meta text-[var(--accent-text)] uppercase">
              {String(baseNum + 3).padStart(2, '0')} / Get Involved
            </p>
            <h2
              id="join-heading"
              className="font-display mt-3 text-[clamp(2rem,4vw,3.2rem)] text-[var(--ink)]"
            >
              Join us
            </h2>
            <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-[var(--dim)]">
              Explore official IEEE Student Membership benefits, enrollment steps, and join links
              for our Technical Societies (CS, CIS, RAS) and WIE Affinity Group.
            </p>
          </div>
          <Link
            href="/membership"
            className="group inline-flex items-center gap-3 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(0,98,155,0.28)] transition-all duration-300 hover:scale-[1.02] hover:opacity-95"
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
