'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { project, stageBox } from './stage-box';
import {
  CURVE,
  LETTER_HEIGHT,
  MAX_WORD_WIDTH,
  PLATFORM_RADIUS,
  PLATFORM_THICKNESS,
  WORD,
  WORD_FORWARD,
} from './tuning';

/** Every letter with the place of its middle along the word, from 0 to 1. */
const LETTERS = placeLetters();
/** The word's own width in the still picture, a little less than the 3D one may use. */
const RADIUS = (MAX_WORD_WIDTH * 0.92) / 2 / CURVE;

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

/** A drawing of the letters on their stage, for devices and visitors that skip the 3D ones. */
export function StillStage({ below }: { below: (width: number, height: number) => number }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const id = useId();

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: frame.clientWidth, height: frame.clientHeight }),
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const box = width > 0 ? stageBox(width, height, below(width, height)) : null;
  const back = box && project(box, 0, 0, -PLATFORM_RADIUS);
  const front = box && project(box, 0, 0, PLATFORM_RADIUS);

  return (
    <div ref={frameRef} className="still-stage pointer-events-none absolute inset-0">
      <h2 className="sr-only">{WORD}</h2>
      {box && back && front && (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="still-stage-bright" />
              <stop offset="0.42" className="still-stage-mid" />
              <stop offset="0.62" className="still-stage-dark" />
              <stop offset="1" className="still-stage-bright" />
            </linearGradient>
          </defs>
          <g transform={`translate(${width / 2} 0)`}>
            <ellipse
              className="still-stage-side"
              cy={(back.y + front.y) / 2 + PLATFORM_THICKNESS * front.scale}
              rx={box.width / 2}
              ry={(front.y - back.y) / 2}
            />
            <ellipse
              className="still-stage-top"
              cy={(back.y + front.y) / 2}
              rx={box.width / 2}
              ry={(front.y - back.y) / 2}
            />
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
