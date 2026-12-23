'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import type { ArticleSummary } from '@/lib/types';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { PageTitle } from '@/components/ui/PageTitle';

const ARTICLES_RAIL: RailItem[] = [
  { id: 'articles-top', label: 'Index', sublabel: 'Search' },
  { id: 'articles-grid', label: 'Library', sublabel: 'MDX' },
];

export function ArticlesExplorer({ articles }: { articles: ArticleSummary[] }) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('all');

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    articles.forEach((a) => a.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const tagOk = activeTag === 'all' || article.tags.includes(activeTag);
      const qOk =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q));
      return tagOk && qOk;
    });
  }, [activeTag, articles, query]);

  return (
    <div className="relative pt-[var(--header-h)]">
      <ProgressRail items={ARTICLES_RAIL} ariaLabel="Articles sections" />

      <section id="articles-top" className="py-16 md:py-24">
        <div className="container-page has-side-rail">
          <p className="font-meta text-[var(--accent-text)] uppercase">01 / Articles</p>
          <PageTitle className="font-display mt-3.5 max-w-3xl text-[clamp(2.2rem,4.4vw,3.75rem)] leading-[1.03] text-[var(--ink)]">
            Lab notes &amp; write-ups.
          </PageTitle>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)] md:text-base">
            Technical essays, workshop write-ups and lab notes by IEEE x GLEC members.
          </p>

          <div className="mt-10 flex flex-col gap-5 border-t border-[var(--line)] pt-7 md:flex-row md:items-center md:justify-between">
            <label className="relative w-full max-w-sm">
              <span className="sr-only">Search articles</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--faint)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, author, or tag..."
                className="w-full rounded-full border border-[var(--line)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-base text-[var(--ink)] placeholder:text-[var(--faint)] focus:border-[var(--accent-text)] focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent-text)]"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by tag">
              <button
                type="button"
                aria-pressed={activeTag === 'all'}
                onClick={() => setActiveTag('all')}
                className={`min-h-11 rounded-full border px-3.5 font-meta text-[11px] uppercase transition-colors ${
                  activeTag === 'all'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                All
              </button>
              {allTags.map((tag) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTag(tag)}
                    className={`min-h-11 rounded-full border px-3.5 font-meta text-[11px] transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="articles-grid" className="border-t border-[var(--line)] py-16 md:py-24">
        <div className="container-page has-side-rail">
          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)]/45 p-12 text-center font-meta text-[var(--dim)]">
              {articles.length === 0
                ? 'No published articles yet. Technical write-ups and event recaps will appear here.'
                : 'No articles match your search or tag filter.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((article) => (
                <article
                  key={article.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-text)]/60"
                >
                  <Link href={`/articles/${article.slug}`} className="flex h-full flex-col">
                    <div className="overflow-hidden border-b border-[var(--line)] bg-[var(--bg)]">
                      <Image
                        src={article.cover}
                        width={1200}
                        height={675}
                        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw"
                        alt={`Cover visual for ${article.title}`}
                        className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-meta text-[11px] text-[var(--dim)]">
                        <time dateTime={article.date}>{article.date}</time>
                        <span>{article.readingTime}</span>
                      </div>
                      <h2 className="font-display mt-3 text-xl leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent-text)]">
                        {article.title}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--dim)]">
                        {article.excerpt}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {article.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-sm border border-[var(--line)] px-2 py-0.5 font-meta text-[10px] text-[var(--dim)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-auto flex items-center justify-between border-t border-[var(--line)] pt-5">
                        <span className="font-meta text-[11px] text-[var(--ink)]">
                          {article.author}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[var(--dim)] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[var(--accent-text)]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
