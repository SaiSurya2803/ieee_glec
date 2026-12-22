import type { SiteConfig } from '@/lib/types';
import { SocialGlyph } from '@/components/ui/SocialGlyph';
import { NavLink } from './NavLink';
import { NAV_ITEMS } from './nav-items';

export function Footer({ site }: { site: SiteConfig }) {
  return (
    <footer className="relative z-10 border-t border-[var(--line)] bg-[var(--bg)]">
      <div className="site-footer container-page py-5">
        <div className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-4 sm:gap-x-12 lg:grid-cols-[minmax(0,26rem)_1fr_auto]">
          <div className="col-span-2 lg:col-span-1">
            <h2 className="font-meta mb-1.5 uppercase text-[var(--faint)]">Navigate</h2>
            <ul className="grid grid-cols-3 gap-x-4 text-sm">
              {NAV_ITEMS.map((link) => (
                <li key={link.href} className="flex min-h-7 items-center pointer-coarse:min-h-11">
                  <NavLink
                    href={link.href}
                    className="editorial-link text-[var(--dim)] transition-colors hover:text-[var(--ink)] pointer-coarse:py-3"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-meta mb-1.5 uppercase text-[var(--faint)]">Contact</h2>
            <p className="text-balance text-sm leading-6 text-[var(--dim)]">{site.location}</p>
            <a
              href={`mailto:${site.email}`}
              className="editorial-link text-sm font-medium leading-7 text-[var(--ink)] pointer-coarse:leading-[2.75rem]"
            >
              {site.email}
            </a>
          </div>

          <div>
            <h2 className="font-meta mb-1.5 uppercase text-[var(--faint)]">Follow us</h2>
            <ul className="-ml-2.5 flex">
              {site.socials.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="grid size-10 place-items-center text-[var(--dim)] transition-colors hover:text-[var(--accent-text)] pointer-coarse:size-11"
                  >
                    <SocialGlyph platform={s.platform} className="h-5 w-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Below 1280px the section label floats over the bottom right corner */}
        <div className="mt-4 flex flex-col justify-between gap-x-6 gap-y-1 border-t border-[var(--line)] pr-32 pt-3 font-meta text-[11px] text-[var(--faint)] xl:flex-row xl:pr-0">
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
