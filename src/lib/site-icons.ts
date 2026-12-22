import type { Metadata } from 'next';

/** The tab icon for light and dark browsers, from public/brand. */
export const SITE_ICONS: Metadata['icons'] = {
  icon: [
    // For browsers that cannot show the SVG ones, such as older Safari.
    { url: '/brand/club-icon.png', type: 'image/png', sizes: '48x48' },
    {
      url: '/brand/club-icon-light.svg',
      type: 'image/svg+xml',
      media: '(prefers-color-scheme: light)',
    },
    {
      url: '/brand/club-icon-dark.svg',
      type: 'image/svg+xml',
      media: '(prefers-color-scheme: dark)',
    },
  ],
  apple: '/brand/club-icon-apple.png',
};
