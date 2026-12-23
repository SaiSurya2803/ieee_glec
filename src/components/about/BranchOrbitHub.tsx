'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Society } from '@/lib/types';

interface BranchOrbitHubProps {
  societies: Society[];
  excomCount: number;
  leadsCount: number;
}

interface NodeSlot {
  xPct: number;
  yPct: number;
  svgX: number;
  svgY: number;
  accentDark: string;
  accentLight: string;
  shortLabel: string;
}

const SLOTS: Record<string, NodeSlot> = {
  cs: {
    xPct: 17,
    yPct: 21,
    svgX: 82,
    svgY: 78,
    accentDark: '#5b9cf6',
    accentLight: '#012452',
    shortLabel: 'Society',
  },
  cis: {
    xPct: 83,
    yPct: 21,
    svgX: 398,
    svgY: 78,
    accentDark: '#22bdf0',
    accentLight: '#0284c7',
    shortLabel: 'Society',
  },
  ras: {
    xPct: 17,
    yPct: 73,
    svgX: 82,
    svgY: 278,
    accentDark: '#4ea5db',
    accentLight: '#00629b',
    shortLabel: 'Society',
  },
  wie: {
    xPct: 83,
    yPct: 73,
    svgX: 398,
    svgY: 278,
    accentDark: '#f04e8a',
    accentLight: '#d71760',
    shortLabel: 'Affinity',
  },
};

const FALLBACK_ORDER = ['cs', 'cis', 'ras', 'wie'];

/** Open, borderless floating lotus constellation linking the 4 branch chapters around the official GLEC emblem. */
export function BranchOrbitHub({ societies, excomCount, leadsCount }: BranchOrbitHubProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const ordered = societies
    .map((soc, idx) => {
      const slotKey = SLOTS[soc.id] ? soc.id : FALLBACK_ORDER[idx % FALLBACK_ORDER.length];
      return { soc, slot: SLOTS[slotKey] };
    })
    .slice(0, 4);

  const activeEntry = ordered.find(({ soc }) => soc.id === hovered) ?? null;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: nx, y: ny });
  };

  const onPointerLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHovered(null);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-label="Branch chapter constellation"
      className="relative mx-auto flex h-[360px] w-full max-w-[500px] flex-col items-center justify-between sm:h-[400px]"
    >
      {/* Interactive constellation stage — completely open, no enclosing box */}
      <div className="relative h-[340px] w-full sm:h-[368px]">
        {/* Ambient radial bloom centered behind the lotus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[47%] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(35,143,209,0.28)_0%,rgba(238,59,124,0.08)_48%,transparent_72%)] blur-2xl"
        />

        {/* Delicate orbital rings and glowing radial beams */}
        <svg
          viewBox="0 0 480 368"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Outer faint dashed orbit */}
          <ellipse
            cx="240"
            cy="178"
            rx="168"
            ry="118"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1"
            strokeDasharray="4 6"
            className="hub-orbit-slow"
            style={{ transformOrigin: '240px 178px' }}
          />
          {/* Inner precision circle */}
          <circle
            cx="240"
            cy="178"
            r="96"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1"
            opacity="0.65"
          />
          {/* Subtle axis hairlines */}
          <line x1="240" y1="36" x2="240" y2="320" stroke="var(--line)" strokeWidth="0.75" opacity="0.4" />
          <line x1="56" y1="178" x2="424" y2="178" stroke="var(--line)" strokeWidth="0.75" opacity="0.4" />

          {/* Energy beams radiating from lotus center to each chapter node */}
          {ordered.map(({ soc, slot }, i) => {
            const isActive = hovered === soc.id;
            const pathD = `M 240 178 Q ${(240 + slot.svgX) / 2} ${178 + (slot.svgY - 178) * 0.28} ${slot.svgX} ${slot.svgY}`;
            return (
              <g key={soc.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isActive ? 'var(--accent-text)' : 'var(--dim)'}
                  strokeWidth={isActive ? 1.9 : 1.15}
                  strokeOpacity={isActive ? 0.95 : 0.34}
                  className="transition-[stroke,stroke-width,stroke-opacity] duration-300"
                />
                {/* Tiny traveling signal dot along each beam */}
                <circle r={isActive ? 3.2 : 2.2} fill="var(--accent-text)" opacity={isActive ? 1 : 0.72}>
                  <animateMotion
                    dur={`${3.4 + i * 0.45}s`}
                    repeatCount="indefinite"
                    path={pathD}
                    begin={`${i * 0.6}s`}
                  />
                </circle>
              </g>
            );
          })}
        </svg>

        {/* Central floating Lotus emblem medallion */}
        <div
          className="pointer-events-none absolute left-1/2 top-[48.4%] z-10 transition-transform duration-300 ease-out"
          style={{
            transform: `translate(calc(-50% + ${tilt.x * 8}px), calc(-50% + ${tilt.y * 8}px))`,
          }}
        >
          <div className="hub-float grid size-[108px] place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)]/88 shadow-[0_18px_50px_rgba(0,98,155,0.2)] backdrop-blur-md sm:size-[122px]">
            <img
              src="/brand/club-icon-dark.svg"
              alt="IEEE GLEC Lotus emblem"
              width={66}
              height={66}
              className="theme-dark-only h-14 w-14 sm:h-[68px] sm:w-[68px]"
            />
            <img
              src="/brand/club-icon-light.svg"
              alt="IEEE GLEC Lotus emblem"
              width={66}
              height={66}
              className="theme-light-only h-14 w-14 sm:h-[68px] sm:w-[68px]"
            />
          </div>
          <span className="font-meta absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap text-center text-[10px] uppercase tracking-[0.14em] text-[var(--faint)]">
            IEEE x GLEC
          </span>
        </div>

        {/* 4 Floating orbital chapter nodes */}
        {ordered.map(({ soc, slot }, i) => {
          const isActive = hovered === soc.id;
          const depth = i % 2 === 0 ? -10 : -13;
          return (
            <Link
              key={soc.id}
              href={`/societies#society-${soc.id}`}
              onMouseEnter={() => setHovered(soc.id)}
              onFocus={() => setHovered(soc.id)}
              onBlur={() => setHovered(null)}
              aria-label={`${soc.acronym} — ${soc.name}`}
              style={{
                left: `${slot.xPct}%`,
                top: `${slot.yPct}%`,
                transform: `translate(calc(-50% + ${tilt.x * depth}px), calc(-50% + ${tilt.y * depth}px)) scale(${isActive ? 1.1 : 1})`,
                borderColor: isActive ? slot.accentDark : undefined,
                boxShadow: isActive ? `0 0 32px ${slot.accentDark}44` : undefined,
              }}
              className="group absolute z-20 flex size-[86px] flex-col items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)]/94 text-center shadow-[0_10px_28px_rgba(0,98,155,0.08)] backdrop-blur-md transition-[transform,border-color,box-shadow] duration-300 ease-out sm:size-[94px]"
            >
              <span
                className="theme-dark-only mb-1 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: slot.accentDark }}
                aria-hidden="true"
              />
              <span
                className="theme-light-only mb-1 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: slot.accentLight }}
                aria-hidden="true"
              />
              <span className="font-display text-lg leading-none text-[var(--ink)] transition-colors group-hover:text-[var(--accent-text)] sm:text-[1.25rem]">
                {soc.acronym}
              </span>
              <span className="font-meta mt-1 text-[9px] uppercase tracking-[0.08em] text-[var(--faint)]">
                {slot.shortLabel}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Whisper-clean borderless status caption underneath */}
      <div className="min-h-6 text-center">
        {activeEntry ? (
          <Link
            href={`/societies#society-${activeEntry.soc.id}`}
            className="font-meta inline-flex items-center gap-1.5 text-[11px] text-[var(--accent-text)] transition-opacity"
          >
            <span>
              {activeEntry.soc.acronym} · {activeEntry.soc.name}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <p className="font-meta text-[11px] text-[var(--dim)]">
            Bachupally, Hyderabad · {excomCount} ExCom · {leadsCount} Leads · 2026–27
          </p>
        )}
      </div>
    </div>
  );
}
