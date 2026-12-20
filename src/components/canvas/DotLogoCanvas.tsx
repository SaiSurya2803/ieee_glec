'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { useTheme } from '@/components/providers/ThemeProvider';

interface DotParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  dx: number;
  dy: number;
  radius: number;
  baseAlpha: number;
  isEmblem: boolean;
  delay: number;
  seed: number;
}

interface DotLogoCanvasProps {
  src?: string;
  alt?: string;
  disperseRef: MutableRefObject<number>;
  className?: string;
}

function seededRand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function DotLogoCanvas({
  src = '/brand/ieee-logo.svg',
  alt = 'IEEE official logo rendered as interactive particles',
  disperseRef,
  className = '',
}: DotLogoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

    let particles: DotParticle[] = [];
    let rafId = 0;
    let isVisible = true;
    let isMounted = true;
    let imageLoaded = false;
    let imgEl: HTMLImageElement | null = null;
    let startTime = performance.now();
    let width = 0;
    let height = 0;
    let dpr = 1;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const buildParticles = () => {
      if (!imgEl || width === 0 || height === 0) return;

      const isMobile = width < 640;
      const isTablet = width >= 640 && width < 1024;
      const maxDots = isMobile ? 880 : isTablet ? 1650 : 2850;

      const aspect = (imgEl.naturalWidth || 232.84) / (imgEl.naturalHeight || 131.06);
      // Generous IEEE clear-space padding inside the canvas stage
      const padX = isMobile ? width * 0.08 : width * 0.1;
      const padY = isMobile ? height * 0.08 : height * 0.1;
      let drawW = width - padX * 2;
      let drawH = drawW / aspect;
      if (drawH > height - padY * 2) {
        drawH = height - padY * 2;
        drawW = drawH * aspect;
      }

      const offscreen = document.createElement('canvas');
      const sampleW = Math.max(120, Math.round(drawW));
      const sampleH = Math.max(68, Math.round(drawH));
      offscreen.width = sampleW;
      offscreen.height = sampleH;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      offCtx.clearRect(0, 0, sampleW, sampleH);
      offCtx.drawImage(imgEl, 0, 0, sampleW, sampleH);

      const imageData = offCtx.getImageData(0, 0, sampleW, sampleH).data;
      const offsetX = (width - drawW) / 2;
      const offsetY = (height - drawH) / 2;

      // Measure opaque ratio to pick an optimal sampling step under maxDots
      let step = isMobile ? 4 : 3.5;
      let candidates: Array<{
        tx: number;
        ty: number;
        alpha: number;
        nx: number;
        ny: number;
      }> = [];

      for (let attempt = 0; attempt < 8; attempt++) {
        candidates = [];
        const s = Math.max(2, Math.round(step));
        for (let y = 0; y < sampleH; y += s) {
          for (let x = 0; x < sampleW; x += s) {
            const idx = (y * sampleW + x) * 4;
            const alpha = imageData[idx + 3];
            if (alpha > 42) {
              candidates.push({
                tx: offsetX + x,
                ty: offsetY + y,
                alpha: alpha / 255,
                nx: x / sampleW,
                ny: y / sampleH,
              });
            }
          }
        }
        if (candidates.length <= maxDots) break;
        step *= Math.sqrt(candidates.length / maxDots) * 1.08;
      }

      const dotBase = Math.max(1.1, Math.min(isMobile ? 2.1 : 2.65, step * 0.44));
      const centerX = width / 2;
      const centerY = height / 2;

      particles = candidates.map((pt, i) => {
        const r1 = seededRand(i + 1);
        const r2 = seededRand(i + 101);
        const r3 = seededRand(i + 997);
        const angle = r1 * Math.PI * 2;
        const scatterRadius = Math.max(width, height) * (0.28 + r2 * 0.55);
        const sx = centerX + Math.cos(angle) * scatterRadius;
        const sy = centerY + Math.sin(angle) * scatterRadius * 0.72;
        const disperseRadius = Math.max(width, height) * (0.26 + r3 * 0.62);
        const dx = Math.cos(angle + (r2 - 0.5) * 0.6) * disperseRadius;
        const dy = Math.sin(angle + (r2 - 0.5) * 0.6) * disperseRadius * 0.85 - r3 * 60;

        // Diamond emblem sits in the left ~31% upper region of official IEEE_logo.svg
        const isEmblem = pt.nx < 0.315 && pt.ny < 0.56;

        return {
          x: reducedMotion ? pt.tx : sx,
          y: reducedMotion ? pt.ty : sy,
          vx: 0,
          vy: 0,
          tx: pt.tx,
          ty: pt.ty,
          sx,
          sy,
          dx,
          dy,
          radius: dotBase * (0.78 + pt.alpha * 0.36),
          baseAlpha: Math.min(1, 0.55 + pt.alpha * 0.45),
          isEmblem,
          delay: r2 * 0.38,
          seed: r3,
        };
      });

      startTime = performance.now();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (imageLoaded) {
        buildParticles();
        drawFrame(performance.now());
      }
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      if (particles.length === 0) return;

      const isLight = themeRef.current === 'light';
      const elapsed = Math.max(0, (now - startTime) / 1000);
      const disperse = Math.max(0, Math.min(1, disperseRef.current || 0));
      const easedDisperse = disperse * disperse;
      const globalAlpha = Math.max(0, 1 - Math.pow(disperse, 1.35));
      if (globalAlpha <= 0.01) return;

      const repelRadius = width < 640 ? 0 : 96;
      const repelRadiusSq = repelRadius * repelRadius;

      // Batch by color so canvas draws in 2 fast passes
      const primaryColor = isLight ? '0, 98, 155' : '236, 233, 227';
      const secondaryColor = isLight ? '12, 12, 13' : '78, 165, 219';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (reducedMotion) {
          p.x = p.tx;
          p.y = p.ty;
        } else {
          // Smooth staggered assembly progress on load
          const localT = Math.max(0, Math.min(1, (elapsed - p.delay) / 0.95));
          const easeOut = 1 - Math.pow(1 - localT, 3);

          const baseX = p.sx + (p.tx - p.sx) * easeOut + p.dx * easedDisperse;
          const baseY = p.sy + (p.ty - p.sy) * easeOut + p.dy * easedDisperse;

          // Subtle gentle ambient breathing on settled dots
          const drift =
            localT >= 1 && disperse < 0.05
              ? Math.sin(now * 0.0014 + p.seed * 6.283) * 0.7
              : 0;

          let fx = (baseX + drift - p.x) * 0.14;
          let fy = (baseY + drift - p.y) * 0.14;

          if (finePointer && pointer.active && repelRadius > 0 && disperse < 0.65) {
            const rx = p.x - pointer.x;
            const ry = p.y - pointer.y;
            const distSq = rx * rx + ry * ry;
            if (distSq > 0.01 && distSq < repelRadiusSq) {
              const dist = Math.sqrt(distSq);
              const strength = (1 - dist / repelRadius) * 6.5;
              fx += (rx / dist) * strength;
              fy += (ry / dist) * strength;
            }
          }

          p.vx = (p.vx + fx) * 0.72;
          p.vy = (p.vy + fy) * 0.72;
          p.x += p.vx;
          p.y += p.vy;
        }

        const scale = 1 - easedDisperse * 0.25;
        const alpha = p.baseAlpha * globalAlpha;
        const color = p.isEmblem ? secondaryColor : primaryColor;

        ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.7, p.radius * scale), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (!isMounted || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!isMounted || !isVisible || document.hidden) return;
      if (reducedMotion) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= -20 &&
        pointer.y >= -20 &&
        pointer.x <= rect.width + 20 &&
        pointer.y <= rect.height + 20;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          ensureLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 },
    );

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && isVisible) {
        ensureLoop();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    observer.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!isMounted) return;
      imgEl = img;
      imageLoaded = true;
      resize();
      ensureLoop();
    };
    img.src = src;

    return () => {
      isMounted = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [src, disperseRef]);

  // Redraw immediately when theme changes under reduced motion
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    themeRef.current = theme;
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`block h-full w-full select-none touch-pan-y ${className}`}
    />
  );
}
