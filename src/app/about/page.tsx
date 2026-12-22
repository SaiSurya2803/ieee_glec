import type { Metadata } from 'next';
import { getCurrentTeam, getSiteConfig } from '@/lib/content';
import { AboutExperience } from '@/components/about/AboutExperience';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Mission, branch metrics, and executive committee of the IEEE x GLEC Student Branch.',
};

export default function AboutPage() {
  const site = getSiteConfig();
  const members = getCurrentTeam();
  return <AboutExperience site={site} members={members} />;
}
