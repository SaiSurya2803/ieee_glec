// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

/**
 * Photo grids and articles need every photo's size. `npm run build` runs this file first to write them
 * down, because the live server rebuilds pages without having the photos themselves.
 */
const sizesFile = () => path.join(process.cwd(), '.photo-sizes.json');

/** @typedef {{ width: number, height: number }} PhotoSize */

/**
 * @param {string} src An address such as /images/events/my-event/gallery/0/src.jpg
 * @returns {Promise<PhotoSize>}
 */
async function measure(src) {
  const file = path.join(/* turbopackIgnore: true */ process.cwd(), 'public', decodeURI(src));
  // autoOrient follows the rotation that phones store in the photo.
  const { autoOrient } = await sharp(file).metadata();
  return { width: autoOrient.width, height: autoOrient.height };
}

/**
 * The size of a photo in a gallery or article, or null when it is missing or not a picture.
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
  /** @type {Record<string, PhotoSize>} */
  const sizes = {};
  /** @param {string} src @param {string} name */
  const add = async (src, name) => {
    try {
      sizes[src] = await measure(src);
    } catch {
      console.warn(`This photo cannot be read: ${src} (${name})`);
    }
  };
  const eventsDir = path.join(process.cwd(), 'content', 'events');
  for (const name of fs.existsSync(eventsDir) ? fs.readdirSync(eventsDir) : []) {
    if (!name.endsWith('.json')) continue;
    const event = JSON.parse(fs.readFileSync(path.join(eventsDir, name), 'utf8'));
    for (const { src } of event.gallery ?? []) await add(src, name);
  }
  const articlesDir = path.join(process.cwd(), 'content', 'articles');
  for (const name of fs.existsSync(articlesDir) ? fs.readdirSync(articlesDir) : []) {
    if (!name.endsWith('.mdx')) continue;
    const text = fs.readFileSync(path.join(articlesDir, name), 'utf8');
    for (const [src] of text.matchAll(/\/images\/[^\s)>"']+/g)) await add(src, name);
  }
  fs.writeFileSync(sizesFile(), JSON.stringify(sizes));
  console.log(`Measured ${Object.keys(sizes).length} photos.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await writeSizes();
}
