import type { MetadataRoute } from 'next';
import { getAllArticleSlugs, getEvents } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/about',
    '/events',
    '/societies',
    '/membership',
    '/articles',
    '/contact',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
  }));

  const eventRoutes = getEvents().map(({ id }) => ({
    url: `${SITE_URL}/events/${id}`,
    lastModified: new Date(),
  }));

  const articleRoutes = getAllArticleSlugs().map((slug) => ({
    url: `${SITE_URL}/articles/${slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...eventRoutes, ...articleRoutes];
}
