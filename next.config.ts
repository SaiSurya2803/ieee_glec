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
  // The admin panel moves from localhost to 127.0.0.1 when it uses GitHub sign-in.
  allowedDevOrigins: ['127.0.0.1'],
  experimental: {
    globalNotFound: true,
  },
  images: {
    unoptimized: true,
  },
  // Written by scripts/photo-sizes.mjs before each build, and read when a page is rebuilt.
  outputFileTracingIncludes: {
    '/events/*': ['./.photo-sizes.json'],
  },
  // Keystatic only works at /keystatic.
  redirects: async () => [
    { source: '/admin/:path*', destination: '/keystatic/:path*', permanent: false },
  ],
  transpilePackages: ['next-mdx-remote'],
};

export default nextConfig;
