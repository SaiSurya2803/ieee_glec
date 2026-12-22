import type { Metadata } from 'next';
import { NotFoundMessage } from '@/components/layout/NotFoundMessage';
import { SiteDocument } from '@/components/layout/SiteDocument';
import { getSiteConfig } from '@/lib/content';
import { SITE_ICONS } from '@/lib/site-icons';
import { SITE_URL } from '@/lib/site-url';

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    icons: SITE_ICONS,
    title: `Page not found · ${getSiteConfig().name}`,
    description: 'This page does not exist or has moved.',
  };
}

/**
 * For addresses that match no page. The site and the admin panel have separate layouts, so
 * Next.js needs a whole page here.
 */
export default function GlobalNotFound() {
  return (
    <SiteDocument>
      <NotFoundMessage />
    </SiteDocument>
  );
}
