'use client';

import { usePathname } from 'next/navigation';
import { NavLink } from './NavLink';
import { NAV_ITEMS } from './nav-items';

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <ul className="space-y-1">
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
              className={`font-meta flex min-h-11 items-center border-l-2 px-4 transition-colors ${
                active
                  ? 'border-[var(--accent-text)] bg-[var(--surface)] font-semibold text-[var(--accent-text)]'
                  : 'border-transparent text-[var(--dim)] hover:border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}
