export interface SocialLink {
  label: string;
  href: string;
  platform: 'linkedin' | 'github' | 'instagram' | 'email' | 'website' | 'x';
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  heroHint: string;
  missionHeadline: string;
  missionBody: string;
  foundedYear: number;
  location: string;
  email: string;
  parentOrg: string;
  parentOrgUrl: string;
  officialJoinUrl: string;
  stats: Array<{
    label: string;
    value: number;
    suffix: string;
  }>;
  socials: SocialLink[];
  footerNote: string;
}

export interface Member {
  id: string;
  order: number;
  name: string;
  role: string;
  department: string;
  year: string;
  photo: string;
  bio: string;
  focus: string[];
  links: SocialLink[];
}

export type EventType = 'workshop' | 'hackathon' | 'talk' | 'competition';
export type EventStatus = 'upcoming' | 'past';

export interface EventScheduleItem {
  time: string;
  title: string;
  detail?: string;
}

export interface EventSpeaker {
  name: string;
  role: string;
}

export interface BranchEvent {
  id: string;
  title: string;
  status: EventStatus;
  year: number;
  date: string;
  displayDate: string;
  time: string;
  venue: string;
  type: EventType;
  society: string;
  cover: string;
  summary: string;
  description: string[];
  schedule: EventScheduleItem[];
  speakers: EventSpeaker[];
  gallery: string[];
  registerUrl: string;
  seats?: string;
}

export interface SocietyCoordinator {
  name: string;
  role: string;
}

export interface Society {
  id: string;
  acronym: string;
  name: string;
  category: 'Technical Society' | 'Affinity Group';
  tagline: string;
  description: string;
  chair: SocietyCoordinator;
  coordinators: SocietyCoordinator[];
  activities: string[];
  meetingCadence: string;
  contactEmail: string;
  url: string;
  stats: {
    members: number;
    eventsPerYear: number;
  };
}

export interface MembershipBenefit {
  number: string;
  title: string;
  detail: string;
}

export interface MembershipTier {
  id: string;
  name: string;
  audience: string;
  priceNote: string;
  highlight: boolean;
  features: string[];
  ctaLabel: string;
  ctaUrl: string;
}

export interface JoinStep {
  step: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface MembershipContent {
  headline: string;
  intro: string;
  benefits: MembershipBenefit[];
  tiers: MembershipTier[];
  steps: JoinStep[];
  faqs: FaqItem[];
  officialJoinUrl: string;
  branchFormNote: string;
}

export interface ArticleFrontmatter {
  title: string;
  date: string;
  author: string;
  authorRole: string;
  cover: string;
  tags: string[];
  excerpt: string;
  featured?: boolean;
}

export interface ArticleSummary extends ArticleFrontmatter {
  slug: string;
  readingTime: string;
}

export interface ArticleHeading {
  id: string;
  text: string;
}

export interface ArticleDetail extends ArticleSummary {
  content: string;
  headings: ArticleHeading[];
  nextArticle: {
    slug: string;
    title: string;
    date: string;
  } | null;
}
