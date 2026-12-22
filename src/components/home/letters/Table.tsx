'use client';

import { useId } from 'react';
import { discOnScreen, project } from './stage-box';
import { PLATFORM_RADIUS, PLATFORM_THICKNESS, RING_RADII } from './tuning';
import { useStageBox } from './use-stage-box';

/** The round blue table. It lies behind the map, so that the globe stands on it. */
export function Table({ below }: { below: (width: number, height: number) => number }) {
  const { ref, width, height, box } = useStageBox(below);
  const id = useId();
  const edge = box && discOnScreen(box, PLATFORM_RADIUS);
  const drop = box ? PLATFORM_THICKNESS * project(box, 0, 0, PLATFORM_RADIUS).scale : 0;

  return (
    <div ref={ref} className="hero-table pointer-events-none absolute inset-0">
      {box && edge && (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <linearGradient id={`${id}side`}>
              <stop offset="0" className="table-side-edge" />
              <stop offset="0.16" className="table-side-mid" />
              <stop offset="0.36" className="table-side-lit" />
              <stop offset="0.64" className="table-side-mid" />
              <stop offset="1" className="table-side-edge" />
            </linearGradient>
            <radialGradient id={`${id}top`} cy="0.75" r="0.75">
              <stop offset="0" className="table-top-lit" />
              <stop offset="1" className="table-top-edge" />
            </radialGradient>
            <radialGradient id={`${id}shade`}>
              <stop offset="0" stopOpacity="0.6" />
              <stop offset="1" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={`translate(${width / 2} 0)`}>
            <path
              fill={`url(#${id}side)`}
              d={`M${-edge.rx} ${edge.cy}v${drop}a${edge.rx} ${edge.ry} 0 0 0 ${2 * edge.rx} 0v${-drop}z`}
            />
            <ellipse
              cy={edge.cy}
              rx={edge.rx}
              ry={edge.ry}
              fill={`url(#${id}top)`}
              className="table-rim"
            />
            {RING_RADII.map((radius) => (
              <ellipse key={radius} {...discOnScreen(box, radius)} className="table-ring" />
            ))}
            {/* The globe's shadow, where it touches the table */}
            <ellipse {...discOnScreen(box, PLATFORM_RADIUS * 0.6)} fill={`url(#${id}shade)`} />
          </g>
        </svg>
      )}
    </div>
  );
}
