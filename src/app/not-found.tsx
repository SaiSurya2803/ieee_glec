import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageTitle } from '@/components/ui/PageTitle';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="dotted-stage flex min-h-svh items-center pt-[var(--header-h)]"
    >
      <div className="container-page py-16 md:py-24">
        <p
          aria-hidden="true"
          className="font-display text-[clamp(7rem,24vw,19rem)] leading-[0.8] text-[var(--accent-text)]"
        >
          404
        </p>
        <PageTitle
          id="not-found-heading"
          className="font-display mt-6 text-[clamp(2.4rem,6vw,4.75rem)] uppercase text-[var(--ink)]"
        >
          Page not found
        </PageTitle>
        <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--dim)]">
          This page doesn&apos;t exist or has moved. Use the menu, or start again from the home page.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </div>
    </section>
  );
}
