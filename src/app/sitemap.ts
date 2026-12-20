import type { MetadataRoute } from 'next';
import { getAllArticleSlugs } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://ieee-glec.example.edu';
  const staticRoutes = [
    '',
    '/about',
    '/events',
    '/societies',
    '/membership',
    '/articles',
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));

  const articleRoutes = getAllArticleSlugs().map((slug) => ({
    url: `${base}/articles/${slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...articleRoutes];
}
