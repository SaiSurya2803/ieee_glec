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

/** The words on the home page globe. The four stops always come in this order. */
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
  campusCoordsNote?: string;
  email: string;
  parentOrg: string;
  parentOrgUrl: string;
  officialJoinUrl: string;
  stats: SiteStat[];
  socials: SocialLink[];
  footerNote: string;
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
  links: SocialLink[];
}

export interface TeamByTenure {
  tenure: string;
  members: Member[];
}

export type SocietyCode = 'CS' | 'CIS' | 'RAS' | 'WIE';
export type EventSociety = SocietyCode | 'All';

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

export interface GalleryImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** An event as written in content/events.json. */
export interface BranchEventEntry {
  id: string;
  title: string;
  year: number;
  /** YYYY-MM-DD. Decides whether the event is upcoming or past. */
  date: string;
  displayDate: string;
  time: string;
  venue: string;
  type: EventType;
  society: EventSociety;
  cover: string;
  summary: string;
  description: string[];
  schedule: EventScheduleItem[];
  speakers: EventSpeaker[];
  gallery: GalleryImage[];
  registerUrl: string;
  seats?: string;
}

/** An event with its status computed from `date`. */
export interface BranchEvent extends BranchEventEntry {
  status: EventStatus;
}

export interface SocietyCoordinator {
  name: string;
  role: string;
}

export interface Society {
  id: string;
  acronym: SocietyCode;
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
