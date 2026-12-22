import type { Metadata } from 'next';
import { getContactSettings } from '@/lib/contact-settings';
import { getSiteConfig } from '@/lib/content';
import { ContactForm } from '@/components/contact/ContactForm';
import { PageTitle } from '@/components/ui/PageTitle';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Send a message to the IEEE x GLEC Student Branch about events, membership or working together.',
};

export default function ContactPage() {
  const site = getSiteConfig();
  const settings = getContactSettings();

  return (
    <section className="relative pt-[var(--header-h)]">
      <div className="container-page grid grid-cols-1 gap-12 py-16 md:py-24 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <PageTitle className="font-display text-[clamp(3rem,7vw,6.4rem)] uppercase text-[var(--ink)]">
            Get in touch.
          </PageTitle>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-[var(--dim)] md:text-lg">
            Ask about an event, membership, or working with us.
          </p>
          <address className="mt-8 text-base not-italic leading-relaxed text-[var(--ink)]">
            {site.location}
          </address>
        </div>

        <div className="xl:col-span-6">
          {settings ? (
            <ContactForm siteKey={settings.turnstileSiteKey} email={site.email} />
          ) : (
            <div className="border border-[var(--line)] bg-[var(--surface)] p-6 md:p-8">
              <h2 className="font-display text-3xl uppercase text-[var(--ink)]">Email us</h2>
              <a
                href={`mailto:${site.email}`}
                className="tap-area mt-4 inline-block break-all text-lg text-[var(--accent-text)] underline underline-offset-4"
              >
                {site.email}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
