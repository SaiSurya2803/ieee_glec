import { ClubLogo } from './ClubLogo';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';

/** Desktop navigation, 1024px and wider. Smaller screens use MobileNav. */
export function Sidebar() {
  return (
    <header className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-w)] flex-col gap-8 overflow-y-auto border-r border-[var(--line)] bg-[var(--bg)] py-6 lg:flex">
      <div className="px-4">
        <ClubLogo />
      </div>
      <nav aria-label="Primary">
        <NavLinks />
      </nav>
      <div className="mx-4 border-t border-[var(--line)] pt-6">
        <ThemeToggle />
      </div>
    </header>
  );
}
