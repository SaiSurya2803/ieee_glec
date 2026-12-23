import { ClubLogo } from './ClubLogo';
import { GlecLogo } from './GlecLogo';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';

/** Navigation for laptops and desktops, from 1280px. Smaller windows use Sidebar or MobileNav. */
export function TopBar() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 hidden h-[var(--header-h)] border-b border-[var(--line)] bg-[var(--bg)]/92 backdrop-blur-md xl:block">
      <div className="container-page grid h-full grid-cols-[1fr_auto_1fr] items-center gap-6">
        <ClubLogo />
        <nav aria-label="Primary">
          <NavLinks row />
        </nav>
        <div className="flex items-center justify-self-end gap-3.5">
          <GlecLogo variant="full" />
          <span className="h-7 w-px bg-[var(--line)]" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
