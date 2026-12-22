import { ClubLogo } from './ClubLogo';
import { MenuToggle } from './MenuToggle';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';

/** Laptop navigation, from 1024px. Smaller screens use MobileNav, and desktops TopBar. */
export function Sidebar() {
  return (
    <>
      <header className="site-sidebar fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-w)] overflow-hidden lg:block desk:hidden">
        <div className="sidebar-mark absolute left-0 top-6 w-16 text-center">
          <ClubLogo variant="mark" />
        </div>
        <div
          id="site-menu"
          className="sidebar-full flex h-full w-[var(--sidebar-open-w)] flex-col gap-10 overflow-y-auto border-r border-[var(--line)] bg-[var(--bg)] py-6"
        >
          <div className="px-4">
            <ClubLogo />
          </div>
          <nav aria-label="Primary">
            <NavLinks />
          </nav>
          <div className="mx-4 border-t border-[var(--line)] pt-6">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <MenuToggle />
    </>
  );
}
