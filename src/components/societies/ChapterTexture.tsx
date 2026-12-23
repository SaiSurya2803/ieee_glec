'use client';

import { useEffect, useRef } from 'react';
import { ChapterMotif } from './ChapterMotif';

type TextureVariant = 'cs' | 'cis' | 'ras' | 'wie' | 'hub';

function TexturePatternDefs({ variant, id }: { variant: TextureVariant; id: string }) {
  return (
    <defs>
      {variant === 'cs' && (
        <pattern id={id} width="128" height="128" patternUnits="userSpaceOnUse">
          <path
            d="M0 24h28l12 12h32M128 24H98L82 40H72M16 0v24M56 0v18l10 10M96 0v42l14 14h18M0 80h18l14-14h24l12 12h28l16-16h16M40 128V98L24 82M88 128V96l14-14M116 128v-20l12-12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path d="M0 54h18M0 110h22l8-8" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
          <circle cx="72" cy="36" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="32" cy="66" r="2.5" fill="currentColor" opacity="0.75" />
          <circle cx="96" cy="42" r="2.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="68" cy="78" r="2.2" fill="currentColor" opacity="0.65" />
          <circle cx="102" cy="82" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="40" cy="98" r="2" fill="currentColor" opacity="0.7" />
          <rect x="11" y="51" width="6" height="6" rx="1" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
      )}

      {variant === 'cis' && (
        <pattern id={id} width="136" height="136" patternUnits="userSpaceOnUse">
          <circle cx="68" cy="68" r="44" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 5" />
          <circle cx="68" cy="68" r="28" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="68" cy="68" r="10" fill="none" stroke="currentColor" strokeWidth="0.9" />
          <path
            d="M68 16v10M68 110v10M16 68h10M110 68h10M31 31l7 7M98 98l7 7M105 31l-7 7M38 98l-7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="24" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
          <circle cx="136" cy="0" r="24" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
          <circle cx="0" cy="136" r="24" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
          <circle cx="136" cy="136" r="24" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
          <path d="M24 0 50 40M112 0 86 40M24 136 50 96M112 136 86 96" fill="none" stroke="currentColor" strokeWidth="0.65" opacity="0.5" />
          <circle cx="68" cy="68" r="2.2" fill="currentColor" />
        </pattern>
      )}

      {variant === 'ras' && (
        <pattern id={id} width="120" height="104" patternUnits="userSpaceOnUse">
          <path
            d="M0 52 30 0h60l30 52-30 52H30Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M0 52h120M30 0l60 104M90 0 30 104"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.7"
          />
          <path d="M56 52h8M60 48v8" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="30" cy="0" r="2.2" fill="currentColor" opacity="0.8" />
          <circle cx="90" cy="0" r="2.2" fill="currentColor" opacity="0.8" />
          <circle cx="0" cy="52" r="2.2" fill="currentColor" opacity="0.8" />
          <circle cx="120" cy="52" r="2.2" fill="currentColor" opacity="0.8" />
          <circle cx="60" cy="52" r="3" fill="none" stroke="currentColor" strokeWidth="0.95" />
        </pattern>
      )}

      {variant === 'wie' && (
        <pattern id={id} width="120" height="96" patternUnits="userSpaceOnUse">
          <path
            d="M0 48C20 12 40 12 60 48C80 84 100 84 120 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M0 48C20 84 40 84 60 48C80 12 100 12 120 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.6"
          />
          <path
            d="M60 96C40 72 40 44 60 22C80 44 80 72 60 96Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.75"
          />
          <path
            d="M0 0C20 24 20 52 0 74M120 0C100 24 100 52 120 74"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.55"
          />
          <circle cx="60" cy="48" r="2" fill="currentColor" opacity="0.7" />
        </pattern>
      )}

      {variant === 'hub' && (
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M64 0H0V64" fill="none" stroke="currentColor" strokeWidth="0.65" opacity="0.55" />
          <path d="M29 32h6M32 29v6" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.7" />
        </pattern>
      )}
    </defs>
  );
}

/** Bespoke seamless vector texture backdrops unique to each IEEE x GLEC chapter with silky mouse-parallax drift & cursor-lit glow. */
export function ChapterTexture({
  variant,
  subtle = false,
  showMotif = false,
}: {
  variant: TextureVariant;
  /** Tighter, quieter static density for embedding inside cards. */
  subtle?: boolean;
  /** Renders the large right-side chapter emblem synced with deep inverse cursor parallax. */
  showMotif?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const baseLayerRef = useRef<HTMLDivElement | null>(null);
  const glowLayerRef = useRef<HTMLDivElement | null>(null);
  const motifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (subtle) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = { nx: 0, ny: 0, px: -400, py: -400, active: 0 };
    const current = { nx: 0, ny: 0, px: -400, py: -400, active: 0 };
    let rafId = 0;

    const apply = () => {
      const base = baseLayerRef.current;
      const glow = glowLayerRef.current;
      const motif = motifRef.current;
      // Gentle multi-layer parallax drift directly on the chapter texture itself.
      const bx = current.nx * -20;
      const by = current.ny * -14;
      if (base) {
        base.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0)`;
      }
      if (glow) {
        glow.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0)`;
        // Compensate for layer shift so the glowing spotlight circle stays locked exactly beneath the cursor.
        const lx = current.px - bx;
        const ly = current.py - by;
        glow.style.setProperty('--tx', `${lx.toFixed(1)}px`);
        glow.style.setProperty('--ty', `${ly.toFixed(1)}px`);
        glow.style.opacity = current.active.toFixed(3);
      }
      if (motif) {
        const mx = current.nx * 28;
        const my = current.ny * 18;
        const rot = current.nx * 4;
        motif.style.transform = `translate3d(${mx.toFixed(2)}px, calc(-50% + ${my.toFixed(2)}px), 0) rotate(${rot.toFixed(2)}deg)`;
      }
    };

    const tick = () => {
      const ease = 0.095;
      current.nx += (target.nx - current.nx) * ease;
      current.ny += (target.ny - current.ny) * ease;
      current.px += (target.px - current.px) * ease;
      current.py += (target.py - current.py) * ease;
      current.active += (target.active - current.active) * 0.1;

      apply();

      const stillMoving =
        Math.abs(target.nx - current.nx) > 0.001 ||
        Math.abs(target.ny - current.ny) > 0.001 ||
        Math.abs(target.px - current.px) > 0.3 ||
        Math.abs(target.py - current.py) > 0.3 ||
        Math.abs(target.active - current.active) > 0.005;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
        target.nx = Math.max(-1, Math.min(1, nx));
        target.ny = Math.max(-1, Math.min(1, ny));
        target.px = e.clientX - rect.left + 32;
        target.py = e.clientY - rect.top + 32;
        if (current.active < 0.02) {
          current.px = target.px;
          current.py = target.py;
        }
        target.active = 1;
      } else {
        target.nx = 0;
        target.ny = 0;
        target.active = 0;
      }
      kick();
    };

    const onPointerLeave = () => {
      target.nx = 0;
      target.ny = 0;
      target.active = 0;
      kick();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [subtle]);

  const baseId = `chapter-tex-${variant}-${subtle ? 'card' : 'hero'}`;
  const glowId = `chapter-tex-${variant}-glow`;
  const opacity = subtle ? 'opacity-[0.14]' : 'opacity-[0.2]';
  const maskStyle = subtle
    ? {
        maskImage: 'radial-gradient(ellipse 90% 90% at 86% 78%, black 12%, transparent 82%)',
        WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at 86% 78%, black 12%, transparent 82%)',
      }
    : {
        maskImage: 'radial-gradient(ellipse 88% 92% at 76% 42%, black 22%, rgba(0,0,0,0.28) 58%, transparent 94%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 88% 92% at 76% 42%, black 22%, rgba(0,0,0,0.28) 58%, transparent 94%)',
      };

  const auraStyle =
    variant === 'hub'
      ? 'radial-gradient(ellipse 68% 60% at 50% 0%, rgba(0,98,155,0.14), transparent 72%)'
      : 'radial-gradient(ellipse 58% 72% at 82% 40%, var(--ch-glow), transparent 72%)';

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Soft atmospheric tint matching the chapter's lotus petal hue */}
      <div className="absolute inset-0" style={{ background: auraStyle }} />

      {/* Oversized (-inset-8) base texture layer so parallax drift never exposes blank edges */}
      <div
        ref={baseLayerRef}
        className={`absolute ${subtle ? 'inset-0' : '-inset-8'} will-change-transform`}
      >
        <svg
          className={`h-full w-full text-[var(--ch,var(--accent-text))] ${opacity}`}
          style={maskStyle}
        >
          <TexturePatternDefs variant={variant} id={baseId} />
          <rect width="100%" height="100%" fill={`url(#${baseId})`} />
        </svg>
      </div>

      {/* Luminous cursor-tracking spotlight that illuminates ONLY the chapter's own texture lines */}
      {!subtle && (
        <div
          ref={glowLayerRef}
          style={
            {
              opacity: 0,
              '--tx': '-400px',
              '--ty': '-400px',
              maskImage: 'radial-gradient(250px circle at var(--tx) var(--ty), black 0%, rgba(0,0,0,0.5) 45%, transparent 74%)',
              WebkitMaskImage:
                'radial-gradient(250px circle at var(--tx) var(--ty), black 0%, rgba(0,0,0,0.5) 45%, transparent 74%)',
            } as React.CSSProperties
          }
          className="absolute -inset-8 will-change-transform"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(280px circle at var(--tx) var(--ty), var(--ch-glow, rgba(78,165,219,0.22)), transparent 70%)',
            }}
          />
          <svg className="h-full w-full text-[var(--ch,var(--accent-text))] opacity-[0.72]">
            <TexturePatternDefs variant={variant} id={glowId} />
            <rect width="100%" height="100%" fill={`url(#${glowId})`} />
          </svg>
        </div>
      )}

      {/* Large right-side chapter emblem synced with deep inverse parallax */}
      {!subtle && showMotif && variant !== 'hub' && (
        <div
          ref={motifRef}
          style={{ transform: 'translate3d(0, -50%, 0)' }}
          className="pointer-events-none absolute right-[-40px] top-1/2 h-[320px] w-[320px] text-[var(--ch)] opacity-[0.22] will-change-transform sm:h-[400px] sm:w-[400px] md:right-[5%]"
        >
          <ChapterMotif id={variant} className="h-full w-full" />
        </div>
      )}

      {/* Gentle bottom fade into section surface */}
      {!subtle && (
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--bg)] to-transparent" />
      )}
    </div>
  );
}
