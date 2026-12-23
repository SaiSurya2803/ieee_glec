import { NavLink } from './NavLink';

const LOGO_ALT = 'IEEE Student Branch, Gokaraju Lailavathi Engineering College — home';

/** The files in public/brand, each with a `-dark` and a `-light` version, and their size here. */
const VARIANTS = {
  /** Flower, IEEE SB and the college name. */
  full: { file: 'club-logo', width: 214, height: 60 },
  /** Flower and IEEE SB, for the phone header. */
  compact: { file: 'club-logo-compact', width: 122, height: 36 },
  /** The flower alone. */
  mark: { file: 'club-icon', width: 40, height: 40 },
};

interface ClubLogoProps {
  variant?: keyof typeof VARIANTS;
  onNavigate?: () => void;
}

/** Both logos are rendered and CSS shows the one for the current theme, so it never flashes. */
export function ClubLogo({ variant = 'full', onNavigate }: ClubLogoProps) {
  const { file, width, height } = VARIANTS[variant];
  return (
    <NavLink href="/" onNavigate={onNavigate} className="tap-area inline-block shrink-0">
      {(['dark', 'light'] as const).map((theme) => (
        <img
          key={theme}
          src={`/brand/${file}-${theme}.svg`}
          alt={LOGO_ALT}
          width={width}
          height={height}
          className={theme === 'dark' ? 'theme-dark-only' : 'theme-light-only'}
        />
      ))}
    </NavLink>
  );
}
