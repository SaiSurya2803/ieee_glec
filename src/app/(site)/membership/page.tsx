import type { Metadata } from 'next';
import { getFaqs, getMembershipContent, getSiteConfig } from '@/lib/content';
import { MembershipExperience } from '@/components/membership/MembershipExperience';

export const metadata: Metadata = {
  title: 'Membership',
  description:
    'Benefits, membership tiers, onboarding timeline, and FAQ for joining IEEE and the IEEE x GLEC Student Branch.',
};

export default function MembershipPage() {
  const data = getMembershipContent();
  const faqs = getFaqs();
  const { joinFormUrl } = getSiteConfig();
  return <MembershipExperience data={data} faqs={faqs} joinFormUrl={joinFormUrl} />;
}
