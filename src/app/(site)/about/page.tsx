import type { Metadata } from 'next';
import { getCurrentTeam, getSiteConfig, getSocieties } from '@/lib/content';
import { AboutExperience } from '@/components/about/AboutExperience';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Mission, branch overview, Executive Committee (ExCom), and Leads of the IEEE GLEC Student Branch.',
};

export default function AboutPage() {
  const site = getSiteConfig();
  const members = getCurrentTeam();
  const societies = getSocieties();
  return <AboutExperience site={site} members={members} societies={societies} />;
}
