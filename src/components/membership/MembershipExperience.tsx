'use client';

import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import type { FaqItem, MembershipContent } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { PageTitle } from '@/components/ui/PageTitle';

gsap.registerPlugin(ScrollTrigger);

const MEMBERSHIP_RAIL: RailItem[] = [
  { id: 'why-join', label: 'Why Join', sublabel: 'Benefits' },
  { id: 'tiers', label: 'Tiers', sublabel: 'Compare' },
  { id: 'how-to-join', label: 'How to Join', sublabel: 'Steps' },
  { id: 'faq', label: 'FAQ', sublabel: 'Answers' },
  { id: 'branch-form', label: 'Apply', sublabel: 'Branch' },
];

export function MembershipExperience({
  data,
  faqs,
}: {
  data: MembershipContent;
  faqs: FaqItem[];
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenisScroll();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    department: '',
    interest: 'CS — Computer Society',
    ieeeId: '',
  });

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formState.fullName.trim() || !formState.email.trim()) {
      setFormError('Please enter your full name and email address.');
      return;
    }
    setFormError('');
    setSubmitted(true);
  };

  return (
    <div ref={rootRef} className="relative pt-[var(--header-h)]">
      <ProgressRail items={MEMBERSHIP_RAIL} ariaLabel="Membership sections" />

      {/* SECTION 01 — Why Join (Benefits in large type) */}
      <section id="why-join" className="py-16 md:py-24">
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">01 / Membership</p>
          <PageTitle className="font-display mt-4 max-w-4xl text-[clamp(3rem,8.4vw,7.4rem)] uppercase text-[var(--ink)]">
            {data.headline}
          </PageTitle>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--dim)] md:text-xl">
            {data.intro}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={data.officialJoinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              <span>Join IEEE</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#branch-form"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-6 py-3.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
            >
              <span>Join our branch</span>
            </a>
          </div>

          <div className="mt-20 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {data.benefits.map((benefit) => (
              <div
                key={benefit.number}
                className="mem-reveal grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:items-baseline"
              >
                <span className="font-meta text-[var(--accent-text)] tabular-nums md:col-span-2">
                  {benefit.number}
                </span>
                <h2 className="font-display text-[clamp(2rem,4.5vw,3.8rem)] uppercase text-[var(--ink)] md:col-span-6">
                  {benefit.title}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--dim)] md:col-span-4 md:text-base">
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
            className="font-display mt-3 text-[clamp(2.4rem,5.6vw,4.8rem)] uppercase text-[var(--ink)]"
          >
            Membership tiers
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {data.tiers.map((tier) => (
              <article
                key={tier.id}
                className={`mem-reveal flex flex-col justify-between border p-7 ${
                  tier.highlight
                    ? 'border-[var(--accent)] bg-[var(--bg)]'
                    : 'border-[var(--line)] bg-[var(--surface)]'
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
                  <h3 className="font-display mt-4 text-3xl uppercase text-[var(--ink)]">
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
            className="font-display mt-3 text-[clamp(2.4rem,5.6vw,4.8rem)] uppercase text-[var(--ink)]"
          >
            How to join
          </h2>

          <div className="timeline-steps-wrap relative mt-14 pl-9 md:pl-14">
            <span
              className="absolute bottom-2 left-[11px] top-2 w-px bg-[var(--line)] md:left-[15px]"
              aria-hidden="true"
            />
            <span
              className="timeline-progress-line absolute bottom-2 left-[11px] top-2 w-px origin-top bg-[var(--accent)] md:left-[15px]"
              aria-hidden="true"
            />

            <ol className="space-y-12">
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
                  <h3 className="font-display mt-2 text-3xl uppercase text-[var(--ink)] md:text-4xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--dim)]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* SECTION 04 — FAQ Accordion */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-meta text-[var(--accent-text)] uppercase">04 / FAQ</p>
              <h2
                id="faq-heading"
                className="font-display mt-3 text-[clamp(2.4rem,5vw,4rem)] uppercase text-[var(--ink)]"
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

      {/* SECTION 05 — Join Our Branch Form */}
      <section
        id="branch-form"
        aria-labelledby="form-heading"
        className="dotted-stage border-t border-[var(--line)] py-20 md:py-28"
      >
        <div className="container-page has-side-rail">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-meta text-[var(--accent-text)] uppercase">05 / Connect</p>
              <h2
                id="form-heading"
                className="font-display mt-3 text-[clamp(2.4rem,5.2vw,4.4rem)] uppercase text-[var(--ink)]"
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

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="border border-[var(--accent)] bg-[var(--bg)] p-8">
                  <p className="font-meta uppercase text-[var(--accent-text)]">
                    [PLACEHOLDER] Interest recorded locally
                  </p>
                  <h3 className="font-display mt-3 text-3xl uppercase text-[var(--ink)]">
                    Welcome, {formState.fullName}.
                  </h3>
                  <p className="mt-3 text-sm text-[var(--dim)]">
                    This preview form does not transmit data externally yet. Wire its submit handler to your branch backend or Formspree endpoint before publishing.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormState({
                        fullName: '',
                        email: '',
                        department: '',
                        interest: 'CS — Computer Society',
                        ieeeId: '',
                      });
                    }}
                    className="mt-6 rounded-full border border-[var(--line)] px-5 py-2.5 font-meta text-[11px] uppercase hover:border-[var(--ink)]"
                  >
                    Submit another response
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="grid grid-cols-1 gap-5 border border-[var(--line)] bg-[var(--bg)] p-6 sm:grid-cols-2 md:p-8"
                >
                  <div>
                    <label
                      htmlFor="fullName"
                      className="font-meta mb-2 block text-[11px] uppercase text-[var(--dim)]"
                    >
                      Full name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={formState.fullName}
                      onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                      placeholder="Your name"
                      className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--faint)] focus:border-[var(--accent-text)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="font-meta mb-2 block text-[11px] uppercase text-[var(--dim)]"
                    >
                      Campus email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="name@glec.example.edu"
                      className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--faint)] focus:border-[var(--accent-text)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="department"
                      className="font-meta mb-2 block text-[11px] uppercase text-[var(--dim)]"
                    >
                      Department & year
                    </label>
                    <input
                      id="department"
                      type="text"
                      value={formState.department}
                      onChange={(e) => setFormState({ ...formState, department: e.target.value })}
                      placeholder="e.g. CSE · 2nd Year"
                      className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--faint)] focus:border-[var(--accent-text)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="interest"
                      className="font-meta mb-2 block text-[11px] uppercase text-[var(--dim)]"
                    >
                      Primary chapter interest
                    </label>
                    <select
                      id="interest"
                      value={formState.interest}
                      onChange={(e) => setFormState({ ...formState, interest: e.target.value })}
                      className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent-text)] focus:outline-none"
                    >
                      <option>CS — Computer Society</option>
                      <option>CIS — Computational Intelligence Society</option>
                      <option>RAS — Robotics & Automation Society</option>
                      <option>WIE — Women in Engineering</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="ieeeId"
                      className="font-meta mb-2 block text-[11px] uppercase text-[var(--dim)]"
                    >
                      IEEE Member Number (optional)
                    </label>
                    <input
                      id="ieeeId"
                      type="text"
                      value={formState.ieeeId}
                      onChange={(e) => setFormState({ ...formState, ieeeId: e.target.value })}
                      placeholder="If you have already registered on ieee.org"
                      className="w-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--faint)] focus:border-[var(--accent-text)] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="font-meta text-xs text-red-400 sm:col-span-2">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                    <span className="font-meta text-[11px] text-[var(--faint)]">
                      Client-side preview · No data leaves browser
                    </span>
                    <button
                      type="submit"
                      className="rounded-full bg-[var(--accent)] px-7 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                    >
                      Send branch interest
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
