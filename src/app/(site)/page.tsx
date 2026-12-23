import type { Metadata } from 'next';
import { preload } from 'react-dom';
import { getEvents, getSiteConfig } from '@/lib/content';
import { HomeExperience } from '@/components/home/HomeExperience';

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  return {
    title: `${site.shortName} — IEEE Student Branch`,
    description: site.tagline,
  };
}

export default function HomePage() {
  // The first thing the globe needs, so the browser can fetch it before the code has loaded.
  preload('/maps/world.json', { as: 'fetch', crossOrigin: 'anonymous' });
  const site = getSiteConfig();
  const nextEvents = getEvents()
    .filter((event) => event.status === 'upcoming')
    .slice(0, 3);
  return <HomeExperience site={site} nextEvents={nextEvents} />;
}
