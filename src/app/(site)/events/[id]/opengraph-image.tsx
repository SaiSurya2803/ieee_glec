import { getEventById, getEvents } from '@/lib/content';
import { SHARE_IMAGE_SIZE, shareImageResponse } from '@/lib/share-image';
import siteShareImage from '../../opengraph-image';

export const alt = 'IEEE x GLEC event';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

// Every image is made at build time, so the poster files are not needed on the server.
export const dynamicParams = false;

export function generateStaticParams() {
  return getEvents().map(({ id }) => ({ id }));
}

export default async function EventShareImage({ params }: { params: Promise<{ id: string }> }) {
  const event = getEventById((await params).id);
  if (!event) return new Response('Not found', { status: 404 });
  return event.cover ? shareImageResponse(event.cover) : siteShareImage();
}
