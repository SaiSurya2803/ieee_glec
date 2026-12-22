import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { getSiteConfig } from '@/lib/content';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { SCENE_SUPPORT_SCRIPT } from '@/components/home/scene-support-script';
import { SIDE_BARS_SCRIPT } from './side-bars-script';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileNav } from './MobileNav';
import { Footer } from './Footer';
import '@/app/globals.css';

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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('ieee-glec-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia('(prefers-color-scheme: light)').matches){document.documentElement.setAttribute('data-theme','light');}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

/** The whole page around the content: fonts, theme, menu and footer. */
export function SiteDocument({ children }: { children: ReactNode }) {
  const site = getSiteConfig();

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT + SIDE_BARS_SCRIPT + SCENE_SUPPORT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col pl-[var(--sidebar-w)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-meta focus:text-white"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <LenisProvider>
            <TopBar />
            <Sidebar />
            <MobileNav />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer site={site} />
          </LenisProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
