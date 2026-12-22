import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// The 3D letters use the club font as soon as its file exists. Restart or rebuild after adding it.
const CLUB_FONT = 'club-font.typeface.json';
const PLACEHOLDER_FONT = 'placeholder-bold.typeface.json';
const lettersFont = existsSync(path.join(process.cwd(), 'public', 'fonts', CLUB_FONT))
  ? CLUB_FONT
  : PLACEHOLDER_FONT;

const nextConfig: NextConfig = {
  env: {
    LETTERS_FONT_URL: `/fonts/${lettersFont}`,
  },
  images: {
    unoptimized: true,
  },
  transpilePackages: ['next-mdx-remote'],
};

export default nextConfig;
