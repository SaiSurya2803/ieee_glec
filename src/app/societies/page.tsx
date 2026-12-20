import type { Metadata } from 'next';
import { getSocieties } from '@/lib/content';
import { SocietiesExperience } from '@/components/societies/SocietiesExperience';

export const metadata: Metadata = {
  title: 'Societies',
  description:
    'Active IEEE Technical Societies and Affinity Groups at the IEEE x GLEC Student Branch.',
};

export default function SocietiesPage() {
  const societies = getSocieties();
  return <SocietiesExperience societies={societies} />;
}
