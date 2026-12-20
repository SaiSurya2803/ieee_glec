import type { Metadata } from 'next';
import { getSiteConfig } from '@/lib/content';
import { HomeExperience } from '@/components/home/HomeExperience';

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  return {
    title: `${site.name} — IEEE Student Branch`,
    description: site.tagline,
  };
}

export default function HomePage() {
  const site = getSiteConfig();
  return <HomeExperience site={site} />;
}
