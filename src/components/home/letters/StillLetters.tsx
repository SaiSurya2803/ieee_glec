'use client';

import { useId } from 'react';
import { project } from './stage-box';
import { CURVE, LETTER_HEIGHT, WORD, WORD_FORWARD } from './tuning';
import { useStageBox } from './use-stage-box';

/** Every letter with the place of its middle along the word, from 0 to 1. */
const LETTERS = placeLetters();
/** About the 3D word's own width, bent around the same curve. */
const RADIUS = (LETTER_HEIGHT * 5.9) / 2 / CURVE;

function placeLetters() {
  // Close enough for a drawing: an I and a space are half as wide as the other capitals.
  const widths = Array.from(WORD, (letter) => (letter === 'I' || letter === ' ' ? 0.5 : 1));
  const total = widths.reduce((sum, width) => sum + width, 0);
  let end = 0;
  return Array.from(WORD, (letter, index) => {
    end += widths[index];
    return { letter, at: (end - widths[index] / 2) / total };
  });
}

/** A drawing of the letters, for devices and visitors that skip the 3D ones. */
export function StillLetters({ below }: { below: (width: number, height: number) => number }) {
  const { ref, width, height, box } = useStageBox(below);
  const id = useId();

  return (
    <div ref={ref} className="still-letters pointer-events-none absolute inset-0">
      <h2 className="sr-only">{WORD}</h2>
      {box && (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="still-letters-bright" />
              <stop offset="0.42" className="still-letters-mid" />
              <stop offset="0.62" className="still-letters-dark" />
              <stop offset="1" className="still-letters-bright" />
            </linearGradient>
          </defs>
          <g transform={`translate(${width / 2} 0)`}>
            {LETTERS.map(({ letter, at }, index) => {
              const angle = (at * 2 - 1) * CURVE;
              const foot = project(
                box,
                Math.sin(angle) * RADIUS,
                0,
                WORD_FORWARD - (1 - Math.cos(angle)) * RADIUS,
              );
              return (
                <text
                  key={index}
                  x={foot.x}
                  y={foot.y}
                  // Capitals are about 0.72 of the font's size
                  fontSize={(LETTER_HEIGHT * foot.scale) / 0.72}
                  textAnchor="middle"
                  fill={`url(#${id})`}
                  className="font-display"
                >
                  {letter}
                </text>
              );
            })}
          </g>
        </svg>
      )}
    </div>
  );
}
