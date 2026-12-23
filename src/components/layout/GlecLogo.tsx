const GLEC_ALT = 'Gokaraju Lailavathi Engineering College — official website';

interface GlecLogoProps {
  variant?: 'seal' | 'full';
  className?: string;
}

/** Theme-aware official GLEC logo linking to glec.ac.in — crisp enlarged seal paired with bold vector typography. */
export function GlecLogo({ variant = 'seal', className = '' }: GlecLogoProps) {
  const sealW = variant === 'full' ? 60 : 52;
  const sealH = variant === 'full' ? 56 : 48;

  return (
    <a
      href="https://glec.ac.in/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={GLEC_ALT}
      title="Gokaraju Lailavathi Engineering College (glec.ac.in)"
      className={`tap-area inline-flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-85 ${className}`}
    >
      {(['dark', 'light'] as const).map((theme) => (
        <img
          key={theme}
          src={`/brand/glec-seal-${theme}.png`}
          alt="GLEC"
          width={sealW}
          height={sealH}
          className={`${theme === 'dark' ? 'theme-dark-only' : 'theme-light-only'} shrink-0 object-contain`}
          style={{ width: sealW, height: sealH }}
        />
      ))}
      {variant === 'full' && (
        <span className="glec-wordmark flex flex-col text-left leading-none">
          <span className="whitespace-nowrap text-[19.5px] font-black leading-[1.06] tracking-[-0.02em]">
            Gokaraju Lailavathi
          </span>
          <span className="mt-0.5 whitespace-nowrap text-[15.5px] font-extrabold leading-[1.08] tracking-[-0.01em]">
            Engineering College
          </span>
        </span>
      )}
    </a>
  );
}
