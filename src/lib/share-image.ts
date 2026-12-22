import path from 'node:path';
import sharp from 'sharp';

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/**
 * The whole picture as a PNG, because social sites do not show SVG previews.
 * Uses sharp rather than ImageResponse, which drops SVG text and leaves WebP pictures blank.
 */
export async function shareImageResponse(src: string): Promise<Response> {
  const png = await sharp(path.join(process.cwd(), 'public', src))
    .rotate() // Follow the photo's own orientation tag.
    .resize({ ...SHARE_IMAGE_SIZE, fit: 'contain', background: '#0c0c0d' })
    .flatten({ background: '#0c0c0d' })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
