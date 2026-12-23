const GLEC_ALT = 'Gokaraju Lailavathi Engineering College — official website';

const VARIANTS = {
  /** Circular gold gear & laurel GLEC crest seal, crisp for compact mobile headers. */
  seal: { file: 'glec-seal', width: 52, height: 48 },
  /** Full crest + Gokaraju Lailavathi Engineering College wordmark, bold and clear for the desktop bar. */
  full: { file: 'glec-logo', width: 224, height: 47 },
};

interface GlecLogoProps {
  variant?: keyof typeof VARIANTS;
  className?: string;
}

/** Theme-aware official GLEC logo linking to glec.ac.in (renders both themes so it never flashes). */
export function GlecLogo({ variant = 'seal', className = '' }: GlecLogoProps) {
  const { file, width, height } = VARIANTS[variant];
  return (
    <a
      href="https://glec.ac.in/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={GLEC_ALT}
      title="Gokaraju Lailavathi Engineering College (glec.ac.in)"
      className={`tap-area inline-flex shrink-0 items-center transition-opacity hover:opacity-85 ${className}`}
    >
      {(['dark', 'light'] as const).map((theme) => (
        <img
          key={theme}
          src={`/brand/${file}-${theme}.png`}
          alt="GLEC"
          width={width}
          height={height}
          className={`${theme === 'dark' ? 'theme-dark-only' : 'theme-light-only'} h-auto`}
          style={{ width, height }}
        />
      ))}
    </a>
  );
}
