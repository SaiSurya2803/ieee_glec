import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { getContactSettings } from '@/lib/contact-settings';
import { getSiteConfig } from '@/lib/content';
import { ContactForm } from '@/components/contact/ContactForm';
import { PageTitle } from '@/components/ui/PageTitle';
import { SocialGlyph } from '@/components/ui/SocialGlyph';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Send a message to the IEEE x GLEC Student Branch about events, membership or working together.',
};

export default function ContactPage() {
  const site = getSiteConfig();
  const settings = getContactSettings();
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.location)}`;

  return (
    <section className="relative pt-[var(--header-h)]">
      <div className="container-page grid grid-cols-1 gap-12 py-16 md:py-24 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <PageTitle className="font-display text-[clamp(2.3rem,4.5vw,3.9rem)] leading-[1.03] text-[var(--ink)]">
            Get in touch.
          </PageTitle>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
            Ask about an event, membership, or working with us.
          </p>

          <ul className="mt-8 space-y-4 text-sm md:text-[15px]">
            <li>
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                <span className="leading-relaxed">
                  {site.location}
                  <ArrowUpRight className="ml-1 inline-block h-3.5 w-3.5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            </li>
            {site.email && (
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>{site.email}</span>
                </a>
              </li>
            )}
            {site.phone && (
              <li>
                <a
                  href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center gap-3 text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>{site.phone}</span>
                </a>
              </li>
            )}
          </ul>

          {site.socials.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-3">
              {site.socials.map((s) => (
                <a
                  key={s.platform}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--surface)]/70 px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                >
                  <SocialGlyph platform={s.platform} className="h-4 w-4 shrink-0" />
                  <span>{s.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-6">
          {settings ? (
            <ContactForm siteKey={settings.turnstileSiteKey} email={site.email} />
          ) : site.email ? (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-7 md:p-9">
              <h2 className="font-display text-2xl text-[var(--ink)]">Email us</h2>
              <a
                href={`mailto:${site.email}`}
                className="tap-area mt-4 inline-block break-all text-lg text-[var(--accent-text)] underline underline-offset-4"
              >
                {site.email}
              </a>
              <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
                Reach out directly via email{site.phone ? `, call ${site.phone},` : ''} or connect
                with us on LinkedIn and Instagram.
              </p>
              <Link
                href="/membership"
                className="mt-6 inline-flex items-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
              >
                Go to Membership
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-7 md:p-9">
              <h2 className="font-display text-2xl text-[var(--ink)]">Reach the branch</h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--dim)]">
                Our official Student Branch contact email will be published shortly. To join IEEE
                or explore our Technical Societies (CS, CIS, RAS) and WIE Affinity Group, visit the
                Membership page.
              </p>
              <Link
                href="/membership"
                className="mt-6 inline-flex items-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
              >
                Go to Membership
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
