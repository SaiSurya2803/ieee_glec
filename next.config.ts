import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// The 3D letters use the club font as soon as its file exists. Restart or rebuild after adding it.
const CLUB_FONT = 'club-font.typeface.json';
const PLACEHOLDER_FONT = 'placeholder-bold.typeface.json';
const lettersFont = existsSync(path.join(process.cwd(), 'public', 'fonts', CLUB_FONT))
  ? CLUB_FONT
  : PLACEHOLDER_FONT;

const isDevelopment = process.env.NODE_ENV === 'development';

function contentSecurityPolicy(directives: Record<string, string[]>): string {
  return Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ');
}

const SITE_POLICY: Record<string, string[]> = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    // Next.js puts small scripts inside its pages. The alternative, a code that changes on every
    // visit, would stop pages from being built in advance and make the site slower.
    "'unsafe-inline'",
    // The physics of the 3D letters.
    "'wasm-unsafe-eval'",
    'https://challenges.cloudflare.com',
    ...(isDevelopment ? ["'unsafe-eval'", 'https://va.vercel-scripts.com'] : []),
  ],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'", ...(isDevelopment ? ['ws:'] : [])],
  'frame-src': ['https://challenges.cloudflare.com'],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
};

/** The admin panel also talks to GitHub and uses a Google font. */
const ADMIN_POLICY: Record<string, string[]> = {
  ...SITE_POLICY,
  'script-src': ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : [])],
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  'font-src': ["'self'", 'https://fonts.gstatic.com'],
  'img-src': ["'self'", 'data:', 'blob:', 'https://avatars.githubusercontent.com'],
  'connect-src': [
    ...SITE_POLICY['connect-src'],
    'https://api.github.com',
    'https://raw.githubusercontent.com',
  ],
  'frame-src': ["'none'"],
  'form-action': ["'self'", 'https://github.com'],
};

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
    // Only pictures from this folder may be resized.
    localPatterns: [{ pathname: '/images/**', search: '' }],
  },
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: contentSecurityPolicy(SITE_POLICY) },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
    // Comes last, because the last matching rule wins.
    {
      source: '/keystatic/:path*',
      headers: [{ key: 'Content-Security-Policy', value: contentSecurityPolicy(ADMIN_POLICY) }],
    },
  ],
  // Written by scripts/photo-sizes.mjs before each build, and read when a page is rebuilt.
  outputFileTracingIncludes: {
    '/events/*': ['./.photo-sizes.json'],
    '/articles/*': ['./.photo-sizes.json'],
  },
  // Keystatic only works at /keystatic.
  redirects: async () => [
    { source: '/admin/:path*', destination: '/keystatic/:path*', permanent: false },
  ],
  transpilePackages: ['next-mdx-remote'],
};

export default nextConfig;
