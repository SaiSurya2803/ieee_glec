import type { Metadata } from 'next';
import { getFaqs, getMembershipContent, getSiteConfig, getSocieties } from '@/lib/content';
import { MembershipExperience } from '@/components/membership/MembershipExperience';

export const metadata: Metadata = {
  title: 'Membership',
  description:
    'Official IEEE Student Membership benefits, enrollment steps, and join links for the IEEE GLEC Student Branch, CS, CIS, RAS, and WIE.',
};

export default function MembershipPage() {
  const data = getMembershipContent();
  const faqs = getFaqs();
  const societies = getSocieties();
  const { joinFormUrl } = getSiteConfig();
  return (
    <MembershipExperience
      data={data}
      faqs={faqs}
      societies={societies}
      joinFormUrl={joinFormUrl}
    />
  );
}
