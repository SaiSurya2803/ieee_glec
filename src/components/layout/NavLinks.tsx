'use client';

import { usePathname } from 'next/navigation';
import { NavLink } from './NavLink';
import { NAV_ITEMS } from './nav-items';

const COLUMN = {
  list: 'space-y-1',
  link: 'font-meta flex min-h-11 items-center border-l-2 px-4 transition-colors',
  active: 'border-[var(--accent-text)] bg-[var(--surface)] font-semibold text-[var(--accent-text)]',
  other: 'border-transparent text-[var(--dim)] hover:border-[var(--line)] hover:text-[var(--ink)]',
};

const ROW = {
  list: 'flex h-full items-center gap-0.5',
  link: 'relative flex min-h-11 items-center whitespace-nowrap px-2.5 text-[14.5px] tracking-[-0.005em] transition-colors after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:origin-left after:bg-[var(--accent-text)] after:transition-transform after:duration-300',
  active: 'font-medium text-[var(--accent-text)] after:scale-x-100',
  other: 'text-[var(--ink)]/85 hover:text-[var(--ink)] after:scale-x-0 hover:after:scale-x-100',
};

interface NavLinksProps {
  /** Side by side, for the top bar. Otherwise below each other. */
  row?: boolean;
  onNavigate?: () => void;
}

export function NavLinks({ row = false, onNavigate }: NavLinksProps) {
  const look = row ? ROW : COLUMN;
  const pathname = usePathname();

  return (
    <ul className={look.list}>
      {NAV_ITEMS.map(({ href, label }) => {
        const isPage = pathname === href;
        // A page inside a section, such as /articles/some-post, highlights the section.
        const isSection = href !== '/' && pathname.startsWith(`${href}/`);
        const active = isPage || isSection;
        return (
          <li key={href}>
            <NavLink
              href={href}
              onNavigate={onNavigate}
              aria-current={isPage ? 'page' : isSection ? 'true' : undefined}
              className={`${look.link} ${active ? look.active : look.other}`}
            >
              {label}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}
