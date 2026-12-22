import type { CSSProperties } from 'react';

interface PageTitleProps {
  id?: string;
  className?: string;
  children: string;
}

const STEP_MS = 28;
/** Long titles use shorter steps, so that the last letter never keeps the reader waiting. */
const LONGEST_WAIT_MS = 520;

/** A page's <h1>. Its letters rise into place one by one (see .title-letter in globals.css). */
export function PageTitle({ id, className, children }: PageTitleProps) {
  const words = children.split(/\s+/).filter(Boolean);
  const step = Math.min(STEP_MS, LONGEST_WAIT_MS / Math.max(1, children.length));
  let count = 0;

  return (
    <h1 id={id} aria-label={children} className={className}>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} aria-hidden="true">
          {wordIndex > 0 && ' '}
          <span className="title-word">
            {Array.from(word).map((letter, letterIndex) => {
              const delay = Math.round(count * step);
              count += 1;
              return (
                <span
                  key={letterIndex}
                  className="title-letter"
                  style={{ '--letter-delay': `${delay}ms` } as CSSProperties}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        </span>
      ))}
    </h1>
  );
}
