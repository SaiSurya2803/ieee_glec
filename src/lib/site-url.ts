/**
 * Public address of the site, without a trailing slash.
 * Set NEXT_PUBLIC_SITE_URL in the hosting environment before building for production.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/+$/,
  '',
);
