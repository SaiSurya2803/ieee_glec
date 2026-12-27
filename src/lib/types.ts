export interface SocialLink {
  label: string;
  href: string;
  platform: 'linkedin' | 'github' | 'instagram' | 'email' | 'website' | 'x';
}

/** A number, or the literal marker while the real figure is unknown. */
export type StatNumber = number | '[PLACEHOLDER]';

export interface SiteStat {
  id: 'members' | 'events' | 'years';
  label: string;
  value: StatNumber;
  suffix: string;
}

/** The words on the home page globe. The seven stops always come in this order. */
export interface JourneyContent {
  prompt: string;
  stops: Array<{
    place: string;
    /** The large line. When empty, the place takes its position. */
    caption: string;
  }>;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  journey: JourneyContent;
  missionHeadline: string;
  missionBody: string;
  foundedYear: number;
  location: string;
  campusLat: number;
  campusLng: number;
  email: string;
  phone?: string;
  officialJoinUrl: string;
  /** The club's Google Form for joining. Missing until there is one. */
  joinFormUrl?: string;
  stats: SiteStat[];
  socials: SocialLink[];
}

export interface Member {
  id: string;
  order: number;
  /** Academic year served, e.g. "2025–26". */
  tenure: string;
  name: string;
  role: string;
  department: string;
  year: string;
  photo: string;
  bio: string;
  focus: string[];
  ieeeMemberId?: string;
  email?: string;
  linkedin?: string;
  links: SocialLink[];
}

export interface TeamByTenure {
  tenure: string;
  members: Member[];
}

/** A society's acronym, or 'All' when every society runs the event together. */
export type EventSociety = string;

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

export interface EventJuror extends EventSpeaker {
  about?: string;
}

export interface GalleryPhoto {
  src: string;
  alt: string;
}

export interface GalleryImage extends GalleryPhoto {
  width: number;
  height: number;
}

export interface BranchEvent {
  id: string;
  title: string;
  /** YYYY-MM-DD. The next three are worked out from it. */
  date: string;
  year: number;
  displayDate: string;
  status: EventStatus;
  time: string;
  venue: string;
  type: EventType;
  society: EventSociety;
  /** Poster. Every page also works without one. */
  cover?: string;
  coverAlt?: string;
  summary: string;
  description: string[];
  schedule: EventScheduleItem[];
  speakers: EventSpeaker[];
  jury?: EventJuror[];
  gallery: GalleryPhoto[];
  registerUrl?: string;
  seats?: string;
}

export interface SocietyCoordinator {
  name: string;
  role: string;
}

export interface Society {
  id: string;
  order: number;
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
  joinUrl?: string;
  stats: {
    members: StatNumber;
    eventsPerYear: StatNumber;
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
  /** Drafts show in development only. */
  draft?: boolean;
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
