import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type {
  ArticleDetail,
  ArticleFrontmatter,
  ArticleHeading,
  ArticleSummary,
  BranchEvent,
  Member,
  MembershipContent,
  SiteConfig,
  Society,
} from './types';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const ARTICLES_DIR = path.join(CONTENT_DIR, 'articles');

function readJson<T>(filename: string): T {
  const fullPath = path.join(CONTENT_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

export function getSiteConfig(): SiteConfig {
  return readJson<SiteConfig>('site.json');
}

export function getMembers(): Member[] {
  return readJson<Member[]>('members.json').sort((a, b) => a.order - b.order);
}

export function getEvents(): BranchEvent[] {
  return readJson<BranchEvent[]>('events.json').sort((a, b) =>
    a.status === b.status
      ? a.status === 'upcoming'
        ? a.date.localeCompare(b.date)
        : b.date.localeCompare(a.date)
      : a.status === 'upcoming'
        ? -1
        : 1,
  );
}

export function getSocieties(): Society[] {
  return readJson<Society[]>('societies.json');
}

export function getMembershipContent(): MembershipContent {
  return readJson<MembershipContent>('membership.json');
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

export function getAllArticleSlugs(): string[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => file.replace(/\.mdx$/, ''));
}

export function getArticles(): ArticleSummary[] {
  const slugs = getAllArticleSlugs();
  return slugs
    .map((slug) => {
      const raw = fs.readFileSync(path.join(ARTICLES_DIR, `${slug}.mdx`), 'utf8');
      const { data, content } = matter(raw);
      const fm = data as ArticleFrontmatter;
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
        readingTime: estimateReadingTime(content),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getArticleBySlug(slug: string): ArticleDetail | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);
  const fm = data as ArticleFrontmatter;
  const all = getArticles();
  const idx = all.findIndex((item) => item.slug === slug);
  const next = idx >= 0 && all.length > 1 ? all[(idx + 1) % all.length] : null;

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
    readingTime: estimateReadingTime(content),
    content,
    headings: extractH2Headings(content),
    nextArticle: next
      ? {
          slug: next.slug,
          title: next.title,
          date: next.date,
        }
      : null,
  };
}
