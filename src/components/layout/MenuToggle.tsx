'use client';

import { ChevronLeft } from 'lucide-react';
import { toggleSideBar, useSideBarOpen } from './side-bars';

/** Sits on the edge of the menu on laptops, and under the flower while the menu is hidden. */
export function MenuToggle() {
  const open = useSideBarOpen('menu');
  const label = open ? 'Hide menu' : 'Show menu';

  return (
    <button
      type="button"
      onClick={() => toggleSideBar('menu')}
      aria-label={label}
      title={label}
      aria-expanded={open}
      aria-controls="site-menu"
      className="menu-toggle tap-area fixed z-40 hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] lg:inline-flex desk:hidden"
    >
      <ChevronLeft className="menu-toggle-icon h-4 w-4" aria-hidden="true" />
    </button>
  );
}
