import { ClubLogo } from './ClubLogo';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';

/** Navigation for desktop screens, 1800px and wider. Laptops use Sidebar, phones MobileNav. */
export function TopBar() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 hidden h-[var(--header-h)] border-b border-[var(--line)] bg-[var(--bg)]/92 backdrop-blur-md desk:block">
      <div className="container-page grid h-full grid-cols-[1fr_auto_1fr] items-center gap-8">
        <ClubLogo />
        <nav aria-label="Primary">
          <NavLinks row />
        </nav>
        <ThemeToggle className="justify-self-end" />
      </div>
    </header>
  );
}
