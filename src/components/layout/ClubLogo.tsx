import { NavLink } from './NavLink';

const LOGO_ALT = 'IEEE GLEC Student Branch — home';

/** Both logos are rendered and CSS shows the one for the current theme, so it never flashes. */
export function ClubLogo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <NavLink href="/" onNavigate={onNavigate} className="tap-area inline-block shrink-0">
      <img
        src="/brand/club-logo-dark.svg"
        alt={LOGO_ALT}
        width={176}
        height={48}
        className="theme-dark-only h-10 w-auto"
      />
      <img
        src="/brand/club-logo-light.svg"
        alt={LOGO_ALT}
        width={176}
        height={48}
        className="theme-light-only h-10 w-auto"
      />
    </NavLink>
  );
}
