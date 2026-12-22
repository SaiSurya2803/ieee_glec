import { getAllArticleSlugs, getArticleBySlug } from '@/lib/content';
import { SHARE_IMAGE_SIZE, shareImageResponse } from '@/lib/share-image';

export const alt = 'Article cover';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

// Every image is made at build time, so the cover files are not needed on the server.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export default async function ArticleShareImage({ params }: { params: Promise<{ slug: string }> }) {
  const article = getArticleBySlug((await params).slug);
  return article ? shareImageResponse(article.cover) : new Response('Not found', { status: 404 });
}
