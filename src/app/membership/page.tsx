import type { Metadata } from 'next';
import { getMembershipContent } from '@/lib/content';
import { MembershipExperience } from '@/components/membership/MembershipExperience';

export const metadata: Metadata = {
  title: 'Membership',
  description:
    'Benefits, membership tiers, onboarding timeline, and FAQ for joining IEEE and the IEEE x GLEC Student Branch.',
};

export default function MembershipPage() {
  const data = getMembershipContent();
  return <MembershipExperience data={data} />;
}
