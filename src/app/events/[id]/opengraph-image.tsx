import path from 'node:path';
import sharp from 'sharp';
import { getEventById, getEvents } from '@/lib/content';

export const alt = 'Event poster';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Every image is made at build time, so the poster files are not needed on the server.
export const dynamicParams = false;

export function generateStaticParams() {
  return getEvents().map(({ id }) => ({ id }));
}

/**
 * The whole poster as a PNG, because social sites do not show SVG previews.
 * Uses sharp rather than ImageResponse, which drops SVG text and leaves WebP posters blank.
 */
export default async function EventShareImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = getEventById(id);
  if (!event) return new Response('Not found', { status: 404 });

  const png = await sharp(path.join(process.cwd(), 'public', event.cover))
    .rotate() // Follow the photo's own orientation tag.
    .resize({ ...size, fit: 'contain', background: '#0c0c0d' })
    .flatten({ background: '#0c0c0d' })
    .png()
    .toBuffer();

  return new Response(new Uint8Array(png), { headers: { 'Content-Type': contentType } });
}
