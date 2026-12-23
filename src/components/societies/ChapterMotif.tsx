'use client';

/** Subtle geometric signature motif for each IEEE x GLEC chapter, inspired by the 4 official lotus petals. */
export function ChapterMotif({
  id,
  className = '',
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case 'cs':
      // PCB circuit traces & nodes
      return (
        <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
          <path d="M40 20v62l28 28v46l24 24" />
          <path d="M84 20v44l40 40v36l32 32v48" />
          <path d="M132 20v38l48 48h40" />
          <path d="M180 20v54l-26 26" />
          <path d="M20 132h42l26 26h32" />
          <path d="M104 220v-44l28-28h54" />
          <circle cx="92" cy="180" r="6" />
          <circle cx="154" cy="100" r="5" />
          <circle cx="120" cy="158" r="5" />
          <circle cx="186" cy="148" r="6" />
          <circle cx="40" cy="20" r="3.5" fill="currentColor" stroke="none" />
          <circle cx="84" cy="20" r="3.5" fill="currentColor" stroke="none" />
          <circle cx="132" cy="20" r="3.5" fill="currentColor" stroke="none" />
          <circle cx="180" cy="20" r="3.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'cis':
      // Precision cogwheel + concentric neural ring
      return (
        <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
          <circle cx="145" cy="115" r="78" strokeDasharray="10 8" />
          <circle cx="145" cy="115" r="56" />
          <circle cx="145" cy="115" r="32" />
          <circle cx="145" cy="115" r="9" />
          <path d="M145 20v18M145 192v18M50 115h18M222 115h18M78 48l13 13M199 169l13 13M212 48l-13 13M91 169l-13 13" />
          <path d="M22 196l46-46M46 218l48-48" opacity="0.65" />
          <circle cx="68" cy="150" r="4" fill="currentColor" stroke="none" />
          <circle cx="94" cy="170" r="4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'ras':
      // Connected robotics / mesh network
      return (
        <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
          <polygon points="48,54 128,36 184,96 140,168 58,150" />
          <polygon points="128,36 196,178 140,168" />
          <path d="M48 54 140 168M128 36 58 150M184 96 58 150M140 168 92 214M58 150 26 206M184 96 226 62" />
          <circle cx="48" cy="54" r="5" fill="currentColor" stroke="none" />
          <circle cx="128" cy="36" r="6" fill="currentColor" stroke="none" />
          <circle cx="184" cy="96" r="6" fill="currentColor" stroke="none" />
          <circle cx="140" cy="168" r="7" fill="currentColor" stroke="none" />
          <circle cx="58" cy="150" r="5.5" fill="currentColor" stroke="none" />
          <circle cx="196" cy="178" r="4.5" fill="currentColor" stroke="none" />
          <circle cx="92" cy="214" r="4" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      // Flowing lotus petal arcs (WIE)
      return (
        <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
          <path d="M120 218c-36-46-42-112 0-172 42 60 36 126 0 172Z" />
          <path d="M120 218c-58-24-92-78-76-138 46 22 72 74 76 138Z" />
          <path d="M120 218c58-24 92-78 76-138-46 22-72 74-76 138Z" />
          <path d="M16 178c48-28 112-30 208 16" opacity="0.6" />
          <path d="M24 206c52-24 114-20 192 14" opacity="0.45" />
          <circle cx="120" cy="46" r="3.5" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}
