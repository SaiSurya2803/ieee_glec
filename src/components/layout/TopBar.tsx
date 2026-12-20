'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import type { SiteConfig } from '@/lib/types';
import { SocialGlyph } from '@/components/ui/SocialGlyph';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { href: '/about', label: 'About' },
  { href: '/events', label: 'Events' },
  { href: '/societies', label: 'Societies' },
  { href: '/membership', label: 'Membership' },
  { href: '/articles', label: 'Articles' },
];

export function TopBar({ site }: { site: SiteConfig }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const iconSocials = site.socials.filter((s) => s.platform !== 'email').slice(0, 3);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 h-[var(--header-h)] transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="container-page flex h-full items-center justify-between gap-4">
          <Link
            href="/"
            className="font-meta group inline-flex items-center gap-2.5 text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
          >
            <span
              className="h-2 w-2 rounded-full bg-[var(--accent)] transition-transform duration-300 group-hover:scale-125"
              aria-hidden="true"
            />
            <span className="font-medium tracking-[0.04em]">{site.shortName}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
            <ul className="flex items-center gap-5">
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`font-meta editorial-link transition-colors ${
                        active
                          ? 'text-[var(--accent-text)] font-semibold'
                          : 'text-[var(--dim)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <span className="h-3.5 w-px bg-[var(--line)]" aria-hidden="true" />

            <div className="flex items-center gap-3">
              <a
                href={`mailto:${site.email}`}
                className="font-meta editorial-link text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
              >
                Email
              </a>
              <div className="flex items-center gap-2.5">
                {iconSocials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
                  >
                    <SocialGlyph platform={s.platform} className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
              <ThemeToggle />
            </div>
          </nav>

          {/* Mobile controls */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--line)] px-3 font-meta text-[var(--ink)] transition-colors hover:border-[var(--accent-text)]"
            >
              {menuOpen ? (
                <>
                  <span>Close</span>
                  <X className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <span>Menu</span>
                  <Menu className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          data-lenis-prevent
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[var(--bg)] p-6 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="font-meta inline-flex items-center gap-2 text-[var(--ink)]"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span>{site.shortName}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="font-meta inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[var(--ink)] hover:border-[var(--accent-text)]"
            >
              <span>Close</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav aria-label="Mobile" className="my-auto py-8">
            <ul className="space-y-4">
              {[{ href: '/', label: 'Home' }, ...NAV_ITEMS].map((item, idx) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href} className="border-b border-[var(--line)] pb-3">
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-baseline justify-between gap-4 ${
                        active ? 'text-[var(--accent-text)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      <span className="font-display text-4xl uppercase tracking-tight">
                        {item.label}
                      </span>
                      <span className="font-meta text-[var(--dim)] tabular-nums">
                        0{idx + 1}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-4">
            <a
              href={`mailto:${site.email}`}
              className="font-meta text-[var(--ink)] underline underline-offset-4"
            >
              {site.email}
            </a>
            <div className="flex items-center gap-4">
              {iconSocials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="text-[var(--dim)] hover:text-[var(--ink)]"
                >
                  <SocialGlyph platform={s.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
