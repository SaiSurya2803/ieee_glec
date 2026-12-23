import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import type { SiteConfig, SocialLink } from '@/lib/types';
import { SocialGlyph } from '@/components/ui/SocialGlyph';
import { ClubLogo } from './ClubLogo';
import { NavLink } from './NavLink';
import { NAV_ITEMS } from './nav-items';

const REQUIRED_SOCIALS: ReadonlyArray<{ platform: SocialLink['platform']; label: string }> = [
  { platform: 'linkedin', label: 'LinkedIn' },
  { platform: 'instagram', label: 'Instagram' },
];

export function Footer({ site }: { site: SiteConfig }) {
  const byPlatform = new Map(site.socials.map((s) => [s.platform, s]));
  const primarySocials = REQUIRED_SOCIALS.map(({ platform, label }) => ({
    platform,
    label: byPlatform.get(platform)?.label ?? label,
    href: byPlatform.get(platform)?.href ?? '',
  }));
  const extraSocials = site.socials.filter(
    (s) => s.platform !== 'linkedin' && s.platform !== 'instagram',
  );
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.location)}`;

  return (
    <footer className="relative z-10 border-t border-[var(--line)] bg-[var(--bg)]">
      <div className="site-footer container-page py-8 md:py-10">
        <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <ClubLogo variant="full" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--dim)]">
              {site.tagline}
            </p>
            <p className="font-meta mt-3 text-[11px] uppercase text-[var(--faint)]">
              IEEE Region 10 · Hyderabad Section
            </p>
          </div>

          {/* Navigate */}
          <div className="lg:col-span-2">
            <h2 className="font-meta mb-3 uppercase text-[var(--faint)]">Navigate</h2>
            <ul className="space-y-1.5 text-sm">
              {NAV_ITEMS.map((link) => (
                <li key={link.href}>
                  <NavLink
                    href={link.href}
                    className="editorial-link inline-flex min-h-6 items-center text-[var(--dim)] transition-colors hover:text-[var(--ink)] pointer-coarse:min-h-10"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h2 className="font-meta mb-3 uppercase text-[var(--faint)]">Contact</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-2.5 text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  <span className="text-balance leading-relaxed">
                    {site.location}
                    <ArrowUpRight
                      className="ml-1 inline-block h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              </li>

              <li>
                {site.email ? (
                  <a
                    href={`mailto:${site.email}`}
                    className="flex items-center gap-2.5 break-all text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>{site.email}</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="flex items-center gap-2.5 text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>Email coming soon · Contact page</span>
                  </Link>
                )}
              </li>

              {site.phone ? (
                <li>
                  <a
                    href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}
                    className="flex items-center gap-2.5 text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>{site.phone}</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Follow us */}
          <div className="lg:col-span-2">
            <h2 className="font-meta mb-3 uppercase text-[var(--faint)]">Follow us</h2>
            <div className="flex flex-col gap-2">
              {primarySocials.map((s) =>
                s.href ? (
                  <a
                    key={s.platform}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow us on ${s.label}`}
                    className="group inline-flex w-fit items-center gap-2.5 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                  >
                    <SocialGlyph platform={s.platform} className="h-4 w-4 shrink-0" />
                    <span>{s.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <span
                    key={s.platform}
                    aria-disabled="true"
                    title={`${s.label} link coming soon`}
                    className="inline-flex w-fit cursor-default items-center gap-2.5 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--faint)]"
                  >
                    <SocialGlyph platform={s.platform} className="h-4 w-4 shrink-0 opacity-70" />
                    <span>{s.label}</span>
                  </span>
                ),
              )}

              {extraSocials.map((s) => (
                <a
                  key={`${s.platform}-${s.href}`}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="group inline-flex w-fit items-center gap-2.5 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                >
                  <SocialGlyph platform={s.platform} className="h-4 w-4 shrink-0" />
                  <span>{s.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Below 1280px the section label floats over the bottom right corner */}
        <div className="mt-8 flex flex-col justify-between gap-x-6 gap-y-1.5 border-t border-[var(--line)] pr-32 pt-4 font-meta text-[11px] text-[var(--faint)] xl:flex-row xl:pr-0">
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
