'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import type { FaqItem, MembershipContent, Society } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';
import { IeeeLogoField } from './IeeeLogoField';

gsap.registerPlugin(ScrollTrigger);

const MEMBERSHIP_RAIL: RailItem[] = [
  { id: 'why-join', label: 'Why Join', sublabel: 'Benefits' },
  { id: 'tiers', label: 'Tiers', sublabel: 'Compare' },
  { id: 'how-to-join', label: 'How to Join', sublabel: 'Steps' },
  { id: 'societies-join', label: 'Chapters', sublabel: 'CS · CIS · RAS · WIE' },
  { id: 'faq', label: 'FAQ', sublabel: 'Answers' },
  { id: 'branch-form', label: 'Apply', sublabel: 'Branch' },
];

export function MembershipExperience({
  data,
  faqs,
  societies,
  joinFormUrl,
}: {
  data: MembershipContent;
  faqs: FaqItem[];
  societies: Society[];
  /** The club's Google Form, once there is one. */
  joinFormUrl?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenisScroll();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // A layout effect, so that nothing shows for a moment before its reveal hides it.
  useLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      rootRef.current!.querySelectorAll<HTMLElement>('.mem-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%', once: true },
          },
        );
      });

      const line = rootRef.current!.querySelector<HTMLElement>('.timeline-progress-line');
      const wrap = rootRef.current!.querySelector<HTMLElement>('.timeline-steps-wrap');
      if (line && wrap) {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: true,
            },
          },
        );
      }
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail items={MEMBERSHIP_RAIL} ariaLabel="Membership sections" />

      {/* SECTION 01 — Why Join (Hero + Interactive Official IEEE Logo + Benefits) */}
      <section id="why-join">
        <div className="relative overflow-hidden py-10 md:py-14">
          <div className="container-page has-side-rail relative z-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left column: Headline, Intro & CTAs */}
            <div className="lg:col-span-7">
              <p className="font-meta text-[var(--accent-text)] uppercase">01 / Membership</p>
              <PageTitle className="font-display mt-3.5 text-[clamp(2.2rem,4.2vw,3.65rem)] leading-[1.03] text-[var(--ink)]">
                {data.headline}
              </PageTitle>
              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
                {data.intro}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={data.officialJoinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                >
                  <span>Join IEEE (Student Member)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#societies-join"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-6 py-3.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                >
                  <span>Join CS, CIS, RAS &amp; WIE</span>
                </a>
                <a
                  href="https://www.ieee.org/membership/students/index.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-meta editorial-link text-[11px] text-[var(--accent-text)]"
                >
                  <span>IEEE Student Guide</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right column: Open interactive official IEEE logo particle sculpture */}
            <div className="lg:col-span-5">
              <IeeeLogoField />
            </div>
          </div>
          </div>
        </div>

        <div className="container-page has-side-rail pb-14">
          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {data.benefits.map((benefit) => (
              <div
                key={benefit.number}
                className="mem-reveal grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-baseline"
              >
                <span className="font-meta text-[var(--accent-text)] tabular-nums md:col-span-2">
                  {benefit.number}
                </span>
                <h2 className="font-display text-[clamp(1.45rem,2.5vw,2.15rem)] text-[var(--ink)] md:col-span-6">
                  {benefit.title}
                </h2>
                <p className="text-[14.5px] leading-relaxed text-[var(--dim)] md:col-span-4 md:text-[15px]">
                  {benefit.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 02 — Membership Types Comparison */}
      <section
        id="tiers"
        aria-labelledby="tiers-heading"
        className="dotted-stage border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">02 / Comparison</p>
          <h2
            id="tiers-heading"
            className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
          >
            Membership tiers
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {data.tiers.map((tier) => (
              <article
                key={tier.id}
                className={`mem-reveal flex flex-col justify-between rounded-2xl border p-7 transition-colors duration-300 ${
                  tier.highlight
                    ? 'border-[var(--accent)] bg-[var(--bg)] shadow-[0_12px_40px_rgba(0,98,155,0.14)]'
                    : 'border-[var(--line)] bg-[var(--surface)]/80 hover:border-[var(--accent-text)]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-meta text-[11px] uppercase text-[var(--dim)]">
                      {tier.audience}
                    </span>
                    {tier.highlight && (
                      <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-meta text-[10px] uppercase text-white">
                        Recommended
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-4 text-2xl text-[var(--ink)]">
                    {tier.name}
                  </h3>
                  <p className="font-meta mt-2 text-[11px] text-[var(--accent-text)]">
                    {tier.priceNote}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-[var(--line)] pt-6">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[var(--dim)]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={tier.ctaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                    tier.highlight
                      ? 'bg-[var(--accent)] text-white hover:opacity-90'
                      : 'border border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]'
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03 — Step-by-step How to Join Timeline */}
      <section
        id="how-to-join"
        aria-labelledby="steps-heading"
        className="border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">03 / Onboarding</p>
          <h2
            id="steps-heading"
            className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
          >
            How to join
          </h2>

          <div className="timeline-steps-wrap relative mt-12 pl-9 md:pl-14">
            <span
              className="absolute bottom-2 left-[11px] top-2 w-px bg-[var(--line)] md:left-[15px]"
              aria-hidden="true"
            />
            <span
              className="timeline-progress-line absolute bottom-2 left-[11px] top-2 w-px origin-top bg-[var(--accent)] md:left-[15px]"
              aria-hidden="true"
            />

            <ol className="space-y-10">
              {data.steps.map((item) => (
                <li key={item.step} className="mem-reveal relative">
                  <span
                    className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg)] md:-left-[47px]"
                    aria-hidden="true"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  </span>
                  <p className="font-meta text-[var(--accent-text)] tabular-nums">
                    STEP {item.step}
                  </p>
                  <h3 className="font-display mt-1.5 text-xl text-[var(--ink)] md:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* SECTION 04 — Official Links for Societies & WIE */}
      <section
        id="societies-join"
        aria-labelledby="societies-join-heading"
        className="dotted-stage border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">
            04 / Societies &amp; Affinity Group
          </p>
          <h2
            id="societies-join-heading"
            className="font-display mt-3 text-[clamp(1.85rem,3.3vw,2.75rem)] text-[var(--ink)]"
          >
            Join our chapters
          </h2>
          <p className="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
            After selecting your IEEE Student Membership, add any of our three Technical Societies
            at discounted student rates — and add IEEE Women in Engineering (WIE) at no extra cost.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {societies.map((soc) => (
              <article
                key={soc.id}
                className="mem-reveal flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--bg)]/85 p-7 transition-colors duration-300 hover:border-[var(--accent-text)]/45"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-meta text-[11px] uppercase text-[var(--dim)]">
                      {soc.category}
                    </span>
                    {soc.acronym === 'WIE' && (
                      <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-meta text-[10px] uppercase text-white">
                        Free for students
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-3.5 text-xl text-[var(--ink)] md:text-2xl">
                    {soc.acronym} — {soc.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{soc.tagline}</p>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-5">
                  <a
                    href={soc.joinUrl ?? soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                  >
                    <span>Join {soc.acronym}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-meta editorial-link text-[11px] text-[var(--accent-text)]"
                  >
                    <span>Official {soc.acronym} site</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 font-meta text-[11px] text-[var(--dim)]">
            Already an IEEE member? Add or manage societies anytime via the{' '}
            <a
              href="https://www.ieee.org/membership-catalog/index.html"
              target="_blank"
              rel="noreferrer"
              className="editorial-link text-[var(--accent-text)]"
            >
              IEEE Membership Catalog
            </a>
            .
          </p>
        </div>
      </section>

      {/* SECTION 05 — FAQ Accordion */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-meta text-[var(--accent-text)] uppercase">05 / FAQ</p>
              <h2
                id="faq-heading"
                className="font-display mt-3 text-[clamp(1.85rem,3vw,2.5rem)] text-[var(--ink)]"
              >
                Common questions
              </h2>
            </div>

            <div className="divide-y divide-[var(--line)] border-y border-[var(--line)] lg:col-span-8">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 py-6 text-left text-base font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent-text)] md:text-lg"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[var(--dim)] transition-transform duration-300 ${
                            isOpen ? 'rotate-180 text-[var(--accent-text)]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <p className="pb-6 pr-8 text-sm leading-relaxed text-[var(--dim)] md:text-base">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06 — Join Our Branch Form */}
      <section
        id="branch-form"
        aria-labelledby="form-heading"
        className="dotted-stage border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-meta text-[var(--accent-text)] uppercase">06 / Connect</p>
              <h2
                id="form-heading"
                className="font-display mt-3 text-[clamp(1.85rem,3.1vw,2.65rem)] text-[var(--ink)]"
              >
                Join our branch
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--dim)] md:text-base">
                {data.branchFormNote}
              </p>
              <a
                href={data.officialJoinUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 font-meta editorial-link text-[var(--accent-text)]"
              >
                <span>Official IEEE membership portal</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="flex flex-col items-start justify-center gap-5 rounded-2xl border border-[var(--line)] bg-[var(--bg)]/90 p-7 md:p-10 lg:col-span-7">
              {joinFormUrl ? (
                <>
                  <p className="text-base text-[var(--dim)] md:text-lg">
                    The form opens in a new tab.
                  </p>
                  <a
                    href={joinFormUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                  >
                    <span>Open the join form</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </>
              ) : (
                <>
                  <p className="text-base text-[var(--dim)] md:text-lg">
                    Branch sign-up is not open yet. Send us a message and ask when it starts.
                  </p>
                  <Link
                    href="/contact"
                    className="inline-flex items-center rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                  >
                    Contact us
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
