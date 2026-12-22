import type { Metadata } from 'next';
import { getEvents, getSiteConfig } from '@/lib/content';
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
  const nextEvents = getEvents()
    .filter((event) => event.status === 'upcoming')
    .slice(0, 3);
  return <HomeExperience site={site} nextEvents={nextEvents} />;
}
