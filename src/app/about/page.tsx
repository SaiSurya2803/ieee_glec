import type { Metadata } from 'next';
import { getMembers, getSiteConfig } from '@/lib/content';
import { AboutExperience } from '@/components/about/AboutExperience';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Mission, branch metrics, and executive committee of the IEEE x GLEC Student Branch.',
};

export default function AboutPage() {
  const site = getSiteConfig();
  const members = getMembers();
  return <AboutExperience site={site} members={members} />;
}
