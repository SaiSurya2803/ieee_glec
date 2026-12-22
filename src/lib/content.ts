import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type {
  ArticleDetail,
  ArticleFrontmatter,
  ArticleHeading,
  ArticleSummary,
  BranchEvent,
  BranchEventEntry,
  EventStatus,
  FaqItem,
  Member,
  MembershipContent,
  SiteConfig,
  SiteStat,
  Society,
  TeamByTenure,
} from './types';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const ARTICLES_DIR = path.join(CONTENT_DIR, 'articles');

function readJson<T>(filename: string): T {
  const fullPath = path.join(CONTENT_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

/** Today's date in India as YYYY-MM-DD, whatever timezone the server runs in. */
export function getTodayInIndia(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** An event stays upcoming through its own day and becomes past the day after. */
export function getEventStatus(date: string, now: Date = new Date()): EventStatus {
  return date >= getTodayInIndia(now) ? 'upcoming' : 'past';
}

type SiteConfigEntry = Omit<SiteConfig, 'stats'> & {
  stats: Array<Omit<SiteStat, 'value'> & { value?: SiteStat['value'] }>;
};

export function getSiteConfig(): SiteConfig {
  const site = readJson<SiteConfigEntry>('site.json');
  const currentYear = Number(getTodayInIndia().slice(0, 4));
  return {
    ...site,
    stats: site.stats.map((stat) => ({
      ...stat,
      value:
        stat.id === 'years'
          ? Math.max(0, currentYear - site.foundedYear)
          : (stat.value ?? '[PLACEHOLDER]'),
    })),
  };
}

/** Treats "2025-26" and "2025–26" as the same tenure. */
function normalizeTenure(tenure: string): string {
  return tenure.trim().replace(/\s*[-\u2013\u2014]\s*/, '\u2013');
}

/** Every team, newest tenure first, members in display order. */
function getTeams(): TeamByTenure[] {
  const byTenure = new Map<string, Member[]>();
  for (const entry of readJson<Member[]>('members.json')) {
    const tenure = normalizeTenure(entry.tenure);
    const team = byTenure.get(tenure) ?? [];
    team.push({ ...entry, tenure });
    byTenure.set(tenure, team);
  }
  return Array.from(byTenure, ([tenure, members]) => ({
    tenure,
    members: members.sort((a, b) => a.order - b.order),
  })).sort((a, b) => b.tenure.localeCompare(a.tenure));
}

export function getCurrentTeam(): Member[] {
  return getTeams()[0]?.members ?? [];
}

export function getPastTeams(): TeamByTenure[] {
  return getTeams().slice(1);
}

/** Upcoming events first (soonest first), then past events (most recent first). */
export function getEvents(): BranchEvent[] {
  const now = new Date();
  const events = readJson<BranchEventEntry[]>('events.json').map((event) => ({
    ...event,
    status: getEventStatus(event.date, now),
  }));
  const upcoming = events
    .filter((event) => event.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = events
    .filter((event) => event.status === 'past')
    .sort((a, b) => b.date.localeCompare(a.date));
  return [...upcoming, ...past];
}

export function getEventById(id: string): BranchEvent | null {
  return getEvents().find((event) => event.id === id) ?? null;
}

export function getSocieties(): Society[] {
  return readJson<Society[]>('societies.json');
}

export function getMembershipContent(): MembershipContent {
  return readJson<MembershipContent>('membership.json');
}

export function getFaqs(): FaqItem[] {
  return readJson<FaqItem[]>('faqs.json');
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function estimateReadingTime(markdown: string): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`\-[\]()]/g, ' ');
  const words = plain.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function extractH2Headings(markdown: string): ArticleHeading[] {
  const matches = markdown.matchAll(/^##\s+(.+)$/gm);
  const headings: ArticleHeading[] = [];
  for (const match of matches) {
    const text = match[1].trim();
    headings.push({
      id: slugifyHeading(text),
      text,
    });
  }
  return headings;
}

interface ArticleFile {
  slug: string;
  frontmatter: ArticleFrontmatter;
  content: string;
}

/** Every article on disk, drafts included. */
function readArticleFiles(): ArticleFile[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8'));
      return {
        slug: file.replace(/\.mdx$/, ''),
        frontmatter: data as ArticleFrontmatter,
        content,
      };
    });
}

/** Articles the site may show, newest first. Drafts are left out in production. */
function getVisibleArticleFiles(): ArticleFile[] {
  const hideDrafts = process.env.NODE_ENV === 'production';
  return readArticleFiles()
    .filter(({ frontmatter }) => !(hideDrafts && frontmatter.draft === true))
    .sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));
}

function toArticleSummary({ slug, frontmatter: fm, content }: ArticleFile): ArticleSummary {
  return {
    slug,
    title: fm.title,
    date: fm.date,
    author: fm.author,
    authorRole: fm.authorRole,
    cover: fm.cover,
    tags: fm.tags ?? [],
    excerpt: fm.excerpt,
    featured: Boolean(fm.featured),
    draft: fm.draft === true,
    readingTime: estimateReadingTime(content),
  };
}

export function getAllArticleSlugs(): string[] {
  return getVisibleArticleFiles().map(({ slug }) => slug);
}

export function getArticles(): ArticleSummary[] {
  return getVisibleArticleFiles().map(toArticleSummary);
}

/** True when at least one article is not a draft, in every environment. */
export function hasPublishedArticles(): boolean {
  return readArticleFiles().some(({ frontmatter }) => frontmatter.draft !== true);
}

export function getArticleBySlug(slug: string): ArticleDetail | null {
  const files = getVisibleArticleFiles();
  const idx = files.findIndex((file) => file.slug === slug);
  if (idx < 0) return null;

  const file = files[idx];
  const next = files.length > 1 ? toArticleSummary(files[(idx + 1) % files.length]) : null;

  return {
    ...toArticleSummary(file),
    content: file.content,
    headings: extractH2Headings(file.content),
    nextArticle: next
      ? {
          slug: next.slug,
          title: next.title,
          date: next.date,
        }
      : null,
  };
}
