'use client';

import { useEffect, useRef } from 'react';
import { useLenisScroll } from '@/components/providers/LenisProvider';

interface Dot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  tone: 0 | 1 | 2 | 3;
}

/**
 * Interactive particle sculpture built directly from the official /brand/ieee-logo.svg.
 * Dots breathe gently at rest, scatter and light up as the cursor passes through,
 * and spring smoothly back into the official IEEE mark.
 */
export function IeeeLogoField() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let visible = true;
    let cancelled = false;
    let isLight = document.documentElement.dataset.theme === 'light';
    let time = 0;
    let lastNow = performance.now();
    let dots: Dot[] = [];
    let logoImg: HTMLImageElement | null = null;

    const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    let prevPtrX = -9999;
    let prevPtrY = -9999;

    const palette = () =>
      isLight
        ? ['#012452', '#00629B', '#0284c7', '#be185d']
        : ['#ece9e3', '#238fd1', '#4fc0f2', '#f0437f'];

    const sampleLogo = () => {
      if (!logoImg || !logoImg.naturalWidth) return;
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fit official IEEE logo cleanly inside the open right hero space.
      const aspect = logoImg.naturalWidth / logoImg.naturalHeight;
      let drawW = width * 0.94;
      let drawH = drawW / aspect;
      if (drawH > height * 0.88) {
        drawH = height * 0.88;
        drawW = drawH * aspect;
      }
      const ox = (width - drawW) / 2;
      const oy = (height - drawH) / 2;

      const off = document.createElement('canvas');
      off.width = Math.round(width);
      off.height = Math.round(height);
      const offCtx = off.getContext('2d');
      if (!offCtx) return;
      offCtx.clearRect(0, 0, off.width, off.height);
      offCtx.drawImage(logoImg, ox, oy, drawW, drawH);

      const data = offCtx.getImageData(0, 0, off.width, off.height).data;
      const step = width < 380 ? 5 : 4.5;
      const tagStep = width < 380 ? 3.6 : 3.1;
      const splitY = oy + drawH * 0.57;
      const next: Dot[] = [];
      let seed = 42197;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      const addSample = (x: number, y: number, isTagline: boolean) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        if (ix < 0 || iy < 0 || ix >= off.width || iy >= off.height) return;
        const alpha = data[(iy * off.width + ix) * 4 + 3];
        if (alpha < (isTagline ? 85 : 110)) return;

        // Subtle artistic zone tinting: diamond emblem cyan/white, IEEE letters crisp blue/cyan, tagline soft slate/magenta sparkles.
        const u = (x - ox) / drawW;
        const v = (y - oy) / drawH;
        let tone: 0 | 1 | 2 | 3 = 1;
        if (v < 0.52 && u < 0.31) tone = rand() < 0.55 ? 2 : 0; // diamond emblem
        else if (!isTagline) tone = rand() < 0.35 ? 2 : 1; // IEEE letters
        else tone = rand() < 0.12 ? 3 : 0; // tagline accent sparkles

        const jitter = isTagline ? 0.45 : 0.9;
        const jitterX = (rand() - 0.5) * jitter;
        const jitterY = (rand() - 0.5) * jitter;
        next.push({
          hx: x + jitterX,
          hy: y + jitterY,
          x: x + jitterX,
          y: y + jitterY,
          vx: 0,
          vy: 0,
          size: isTagline ? 0.95 + rand() * 0.42 : 1.45 + rand() * 0.85,
          phase: rand() * Math.PI * 2,
          tone,
        });
      };

      for (let y = Math.floor(oy); y < Math.min(oy + drawH, splitY); y += step) {
        for (let x = Math.floor(ox); x < ox + drawW; x += step) {
          addSample(x, y, false);
        }
      }
      for (let y = Math.floor(splitY); y < oy + drawH; y += tagStep) {
        for (let x = Math.floor(ox); x < ox + drawW; x += tagStep) {
          addSample(x, y, true);
        }
      }
      dots = next;
    };

    const draw = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      if (!reducedMotion) time += dt;

      // Decay cursor velocity smoothly so fast sweeps fling dots gracefully.
      ptr.vx *= 0.88;
      ptr.vy *= 0.88;

      ctx.clearRect(0, 0, width, height);
      const colors = palette();

      // Soft elliptical IEEE glow bounded strictly inside the canvas so edges never clip.
      const cx = width * 0.5;
      const cy = height * 0.48;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(width * 0.46, height * 0.44);
      const bgGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      bgGlow.addColorStop(0, isLight ? 'rgba(0, 98, 155, 0.08)' : 'rgba(35, 143, 209, 0.16)');
      bgGlow.addColorStop(0.55, isLight ? 'rgba(2, 132, 199, 0.03)' : 'rgba(79, 192, 242, 0.05)');
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (ptr.active && !reducedMotion) {
        const pg = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 120);
        pg.addColorStop(0, isLight ? 'rgba(0, 98, 155, 0.14)' : 'rgba(79, 192, 242, 0.22)');
        pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, 120, 0, Math.PI * 2);
        ctx.fill();
      }

      const repelR = 105;
      const spring = 14;
      const damping = 0.82;
      const displaced: Dot[] = [];

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        // Subtle living wave shimmer even when idle.
        const breathX = reducedMotion ? 0 : Math.sin(time * 1.1 + d.hy * 0.025 + d.phase) * 0.9;
        const breathY = reducedMotion ? 0 : Math.cos(time * 0.9 + d.hx * 0.025 + d.phase) * 0.9;
        const tx = d.hx + breathX;
        const ty = d.hy + breathY;

        if (!reducedMotion) {
          // Spring pull back to official logo coordinates.
          d.vx += (tx - d.x) * spring * dt * 6;
          d.vy += (ty - d.y) * spring * dt * 6;

          // Magnetic cursor scatter + gentle swirl.
          if (ptr.active) {
            const dx = d.x - ptr.x;
            const dy = d.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < repelR && dist > 0.5) {
              const force = ((repelR - dist) / repelR) ** 1.45;
              const push = force * 520 * dt;
              d.vx += (dx / dist) * push + ptr.vx * force * 0.28 - (dy / dist) * push * 0.22;
              d.vy += (dy / dist) * push + ptr.vy * force * 0.28 + (dx / dist) * push * 0.22;
            }
          }

          d.vx *= damping;
          d.vy *= damping;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
        }

        const shift = Math.hypot(d.x - d.hx, d.y - d.hy);
        if (shift > 6 && displaced.length < 160) displaced.push(d);

        const col = colors[d.tone];
        const energy = Math.min(1, shift / 26);
        const radius = d.size * (1 + energy * 0.55);
        ctx.fillStyle = energy > 0.3 ? (isLight ? '#0284c7' : '#7ae0ff') : col;
        ctx.globalAlpha = (isLight ? 0.8 : 0.88) + energy * 0.12;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate constellation links flash between particles stirred by the cursor.
      if (!reducedMotion && displaced.length > 1) {
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = isLight ? 'rgba(0, 98, 155, 0.32)' : 'rgba(79, 192, 242, 0.36)';
        ctx.beginPath();
        for (let i = 0; i < displaced.length; i++) {
          const a = displaced[i];
          for (let j = i + 1; j < Math.min(displaced.length, i + 8); j++) {
            const b = displaced[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 28) {
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
            }
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion && visible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      lastNow = performance.now();
      if (reducedMotion) draw(lastNow);
      else if (visible) rafId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const inside = nx >= -90 && nx <= rect.width + 90 && ny >= -90 && ny <= rect.height + 90;
      ptr.active = inside;
      if (inside) {
        if (prevPtrX > -9000) {
          ptr.vx = (nx - prevPtrX) * 6;
          ptr.vy = (ny - prevPtrY) * 6;
        }
        ptr.x = nx;
        ptr.y = ny;
        prevPtrX = nx;
        prevPtrY = ny;
      } else {
        prevPtrX = -9999;
        prevPtrY = -9999;
      }
    };

    const onPointerLeave = () => {
      ptr.active = false;
      prevPtrX = -9999;
      prevPtrY = -9999;
    };

    const onResize = () => {
      sampleLogo();
      if (reducedMotion) draw(performance.now());
    };

    const themeObserver = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === 'light';
      if (reducedMotion) draw(performance.now());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startLoop();
        else window.cancelAnimationFrame(rafId);
      },
      { threshold: 0.01 },
    );
    viewObserver.observe(wrap);

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      logoImg = img;
      sampleLogo();
      startLoop();
    };
    img.src = '/brand/ieee-logo.svg';

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      className="relative h-[280px] w-full sm:h-[330px] lg:h-[390px]"
      aria-label="Interactive IEEE official logo"
      role="img"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
