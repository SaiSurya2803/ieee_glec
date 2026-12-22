// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

/**
 * The photo grid needs every photo's size. `npm run build` runs this file first to write them
 * down, because the live server rebuilds pages without having the photos themselves.
 */
const sizesFile = () => path.join(process.cwd(), '.photo-sizes.json');

/** @typedef {{ width: number, height: number }} PhotoSize */

/**
 * @param {string} src An address such as /images/events/my-event/gallery/0/src.jpg
 * @returns {Promise<PhotoSize>}
 */
async function measure(src) {
  const file = path.join(/* turbopackIgnore: true */ process.cwd(), 'public', src);
  // autoOrient follows the rotation that phones store in the photo.
  const { autoOrient } = await sharp(file).metadata();
  return { width: autoOrient.width, height: autoOrient.height };
}

/**
 * The size of a gallery photo, or null when it is missing or not a picture.
 * @param {string} src
 * @returns {Promise<PhotoSize | null>}
 */
export async function getPhotoSize(src) {
  if (process.env.NODE_ENV === 'production' && fs.existsSync(sizesFile())) {
    return JSON.parse(fs.readFileSync(sizesFile(), 'utf8'))[src] ?? null;
  }
  return measure(src).catch(() => null);
}

async function writeSizes() {
  const eventsDir = path.join(process.cwd(), 'content', 'events');
  /** @type {Record<string, PhotoSize>} */
  const sizes = {};
  for (const name of fs.existsSync(eventsDir) ? fs.readdirSync(eventsDir) : []) {
    if (!name.endsWith('.json')) continue;
    const event = JSON.parse(fs.readFileSync(path.join(eventsDir, name), 'utf8'));
    for (const { src } of event.gallery ?? []) {
      try {
        sizes[src] = await measure(src);
      } catch {
        console.warn(`Left out of the gallery, because it cannot be read: ${src} (${name})`);
      }
    }
  }
  fs.writeFileSync(sizesFile(), JSON.stringify(sizes));
  console.log(`Measured ${Object.keys(sizes).length} gallery photos.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await writeSizes();
}
