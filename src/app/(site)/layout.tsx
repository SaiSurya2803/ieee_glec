import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getSiteConfig } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';
import { SiteDocument } from '@/components/layout/SiteDocument';

// Rebuild every page at most once a day (in seconds) so events move to Past and
// years active stay correct without a deploy. Next.js needs a literal number here.
export const revalidate = 86400;

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${site.name} — Student Branch`,
      template: `%s · ${site.name}`,
    },
    description: site.tagline,
    openGraph: {
      title: `${site.name} — Student Branch`,
      description: site.tagline,
      type: 'website',
      siteName: site.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${site.name} — Student Branch`,
      description: site.tagline,
    },
  };
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
