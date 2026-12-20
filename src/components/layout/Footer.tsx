import Link from 'next/link';
import type { SiteConfig } from '@/lib/types';
import { SocialGlyph } from '@/components/ui/SocialGlyph';

export function Footer({ site }: { site: SiteConfig }) {
  return (
    <footer className="relative z-10 border-t border-[var(--line)] bg-[var(--bg)]">
      <div className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-3xl uppercase tracking-tight text-[var(--ink)] md:text-4xl">
              {site.name}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
              {site.footerNote}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={site.parentOrgUrl}
                target="_blank"
                rel="noreferrer"
                className="font-meta inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1.5 text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
              >
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>{site.parentOrg}</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-meta mb-3 uppercase text-[var(--faint)]">Navigate</h2>
            <ul className="space-y-2 text-sm">
              {[
                { href: '/', label: 'Home' },
                { href: '/about', label: 'About' },
                { href: '/events', label: 'Events' },
                { href: '/societies', label: 'Societies' },
                { href: '/membership', label: 'Membership' },
                { href: '/articles', label: 'Articles' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="editorial-link text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-meta mb-3 uppercase text-[var(--faint)]">Contact</h2>
            <p className="text-sm text-[var(--dim)]">{site.location}</p>
            <a
              href={`mailto:${site.email}`}
              className="editorial-link mt-2 text-sm font-medium text-[var(--ink)]"
            >
              {site.email}
            </a>
            <div className="mt-5 flex items-center gap-4">
              {site.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                  aria-label={s.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--dim)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--ink)]"
                >
                  <SocialGlyph platform={s.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--line)] pt-6 font-meta text-[11px] text-[var(--faint)] sm:flex-row sm:items-center">
          <span>
            © {new Date().getFullYear()} {site.name}. Est. {site.foundedYear}.
          </span>
          <span>
            IEEE and the IEEE logo are trademarks of IEEE. Used under IEEE Student Branch guidelines.
          </span>
        </div>
      </div>
    </footer>
  );
}
