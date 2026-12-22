import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { isAdminReady } from '@/lib/admin-access';
import { SITE_ICONS } from '@/lib/site-icons';
import AdminApp from './AdminApp';

export const metadata: Metadata = {
  title: 'IEEE GLEC admin',
  icons: SITE_ICONS,
  robots: { index: false, follow: false },
};

/**
 * The admin panel, opened from /admin (see next.config.ts). It has its own <html>, so that the
 * site's menu and styles stay out of it. Keystatic draws every page itself, from the address.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {isAdminReady ? <AdminApp /> : <NotSetUp />}
        {children}
      </body>
    </html>
  );
}

function NotSetUp() {
  return (
    <main
      style={{
        maxWidth: '36rem',
        margin: '20vh auto',
        padding: '0 1.5rem',
        fontFamily: 'system-ui, sans-serif',
        lineHeight: 1.6,
      }}
    >
      <h1>The admin panel is not set up yet</h1>
      <p>
        The person who looks after the website needs to connect it to GitHub first. The steps are
        in the README, under “Admin Panel”.
      </p>
      <a href="/">Back to the website</a>
    </main>
  );
}
