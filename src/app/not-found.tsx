import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="dotted-stage flex min-h-[75svh] items-center pt-[var(--header-h)]">
      <div className="container-page py-24">
        <p className="font-meta text-[var(--accent-text)] uppercase">404 / Not found</p>
        <h1 className="font-display mt-4 text-[clamp(3rem,10vw,8rem)] uppercase text-[var(--ink)]">
          Page missing
        </h1>
        <p className="mt-4 max-w-md text-base text-[var(--dim)]">
          The page you requested does not exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return Home</span>
        </Link>
      </div>
    </section>
  );
}
