import type { Metadata } from 'next';
import { NotFoundMessage } from '@/components/layout/NotFoundMessage';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page does not exist or has moved.',
};

export default function NotFound() {
  return <NotFoundMessage />;
}
