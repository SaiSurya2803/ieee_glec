import type { Metadata } from 'next';
import { isValidElement, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import rehypeSanitize from 'rehype-sanitize';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { rehypeJsxToHtml } from '@/lib/article-html';
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getSiteConfig,
  slugifyHeading,
} from '@/lib/content';
import { ProgressRail, type RailItem } from '@/components/layout/ProgressRail';
import { ShareLinks } from '@/components/articles/ShareLinks';
import { PageTitle } from '@/components/ui/PageTitle';
import { getPhotoSize } from '../../../../../scripts/photo-sizes.mjs';

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: 'Article not found' };
  // The preview image comes from opengraph-image.tsx beside this file.
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      url: `/articles/${slug}`,
      siteName: getSiteConfig().name,
    },
  };
}

/** The words of a heading, also when some of them are bold, code or a link. */
function plainText(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(plainText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return plainText(node.props.children);
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
}

async function ArticleImage({ src, alt = '' }: React.ImgHTMLAttributes<HTMLImageElement>) {
  const size = typeof src === 'string' ? await getPhotoSize(src) : null;
  // Only pictures in this website's own folders have a size.
  if (typeof src !== 'string' || !size) return <img src={src} alt={alt} />;
  return <Image src={src} alt={alt} {...size} sizes="(min-width: 768px) 768px, 100vw" />;
}

function createMdxComponents() {
  return {
    h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
      const id = slugifyHeading(plainText(children));
      return (
        <h2 id={id} {...props}>
          {children}
        </h2>
      );
    },
    img: ArticleImage,
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const railItems: RailItem[] = [
    { id: 'article-header', label: 'Top', sublabel: 'Overview' },
    ...article.headings.map((h) => ({
      id: h.id,
      label: h.text,
    })),
  ];

  return (
    <article className="relative pt-[var(--header-h)]">
      <ProgressRail items={railItems} ariaLabel="Article sections" />

      <header id="article-header" className="border-b border-[var(--line)] py-14 md:py-20">
        <div className="container-page has-side-rail">
          <div className="max-w-3xl">
            <Link
              href="/articles"
              className="tap-area font-meta inline-flex items-center gap-2 text-[var(--dim)] transition-colors hover:text-[var(--accent-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Articles</span>
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-3 font-meta text-[11px] uppercase text-[var(--accent-text)]">
              <time dateTime={article.date}>{article.date}</time>
              <span className="text-[var(--faint)]">·</span>
              <span>{article.readingTime}</span>
            </div>

            <PageTitle className="font-display mt-4 text-[clamp(2.1rem,4.2vw,3.6rem)] leading-[1.03] text-[var(--ink)]">
              {article.title}
            </PageTitle>

            <p className="mt-4 text-base leading-relaxed text-[var(--dim)] md:text-lg">{article.excerpt}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-[var(--line)] px-2.5 py-1 font-meta text-[11px] text-[var(--dim)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 max-w-4xl overflow-hidden border border-[var(--line)] bg-[var(--surface)]">
            <Image
              src={article.cover}
              alt={`Cover visual for ${article.title}`}
              width={1200}
              height={675}
              sizes="(min-width: 960px) 896px, 100vw"
              preload
              className="aspect-video w-full object-cover"
            />
          </div>
        </div>
      </header>

      <div className="container-page has-side-rail py-14 md:py-20">
        <div className="max-w-3xl">
          <div className="mdx-body">
            <MDXRemote
              source={article.content}
              components={createMdxComponents()}
              options={{ mdxOptions: { rehypePlugins: [rehypeJsxToHtml, rehypeSanitize] } }}
            />
          </div>

          {/* Author Card & Share Links */}
          <div className="mt-14 flex flex-col justify-between gap-6 border-y border-[var(--line)] py-8 sm:flex-row sm:items-center">
            <div>
              <p className="font-meta text-[10px] uppercase text-[var(--faint)]">Author</p>
              <p className="mt-1 text-base font-semibold text-[var(--ink)]">{article.author}</p>
              <p className="font-meta text-[11px] text-[var(--dim)]">{article.authorRole}</p>
            </div>
            <ShareLinks title={article.title} />
          </div>

          {/* Next Article */}
          {article.nextArticle && (
            <Link
              href={`/articles/${article.nextArticle.slug}`}
              className="group mt-10 flex items-center justify-between gap-6 border border-[var(--line)] bg-[var(--surface)] p-7 transition-colors hover:border-[var(--accent-text)]"
            >
              <div>
                <p className="font-meta text-[11px] uppercase text-[var(--accent-text)]">
                  Next article · {article.nextArticle.date}
                </p>
                <p className="font-display mt-2 text-2xl uppercase text-[var(--ink)] md:text-3xl">
                  {article.nextArticle.title}
                </p>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-[var(--dim)] transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
