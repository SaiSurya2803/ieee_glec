import type { Metadata } from 'next';
import { getSocieties } from '@/lib/content';
import { SocietiesExperience } from '@/components/societies/SocietiesExperience';

export const metadata: Metadata = {
  title: 'Societies',
  description:
    'The three IEEE Technical Societies (CS, CIS, RAS) and the WIE Affinity Group at the IEEE x GLEC Student Branch.',
};

export default function SocietiesPage() {
  const societies = getSocieties();
  return <SocietiesExperience societies={societies} />;
}
