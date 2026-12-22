import type { Metadata } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { getSiteConfig } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { SCENE_SUPPORT_SCRIPT } from '@/components/home/scene-support-script';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-archivo',
  display: 'swap',
  axes: ['wdth'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

// Rebuild every page at most once a day (in seconds) so events move to Past and
// years active stay correct without a deploy. Next.js needs a literal number here.
export const revalidate = 86400;

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${site.name} — Student Branch`,
      template: `%s · ${site.name}`,
    },
    description: site.tagline,
    openGraph: {
      title: `${site.name} — Student Branch`,
      description: site.tagline,
      type: 'website',
      siteName: site.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${site.name} — Student Branch`,
      description: site.tagline,
    },
  };
}

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('ieee-glec-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia('(prefers-color-scheme: light)').matches){document.documentElement.setAttribute('data-theme','light');}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = getSiteConfig();

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT + SCENE_SUPPORT_SCRIPT }} />
      </head>
      <body className="flex min-h-svh flex-col pl-[var(--sidebar-w)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-meta focus:text-white"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <LenisProvider>
            <Sidebar />
            <MobileNav />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer site={site} />
          </LenisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
