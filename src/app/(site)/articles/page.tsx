import type { Metadata } from 'next';
import { getArticles } from '@/lib/content';
import { ArticlesExplorer } from '@/components/articles/ArticlesExplorer';

export const metadata: Metadata = {
  title: 'Articles',
  description:
    'Technical write-ups, lab logs, and engineering guides from IEEE x GLEC Student Branch.',
};

export default function ArticlesPage() {
  const articles = getArticles();
  return <ArticlesExplorer articles={articles} />;
}
