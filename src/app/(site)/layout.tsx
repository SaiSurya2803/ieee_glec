import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getSiteConfig } from '@/lib/content';
import { SITE_ICONS } from '@/lib/site-icons';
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
      default: `${site.shortName} — IEEE Student Branch`,
      template: `%s · ${site.shortName}`,
    },
    description: site.tagline,
    icons: SITE_ICONS,
    // Without a title or description here, each page's own ones are used when it is shared.
    openGraph: {
      type: 'website',
      siteName: site.name,
    },
    twitter: {
      card: 'summary_large_image',
    },
  };
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
