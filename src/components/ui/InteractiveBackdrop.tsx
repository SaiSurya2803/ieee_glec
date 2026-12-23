'use client';

import { useEffect, useRef } from 'react';
import { useLenisScroll } from '@/components/providers/LenisProvider';

export type BackdropVariant = 'network' | 'orbit' | 'waves';

interface InteractiveBackdropProps {
  variant: BackdropVariant;
  className?: string;
}

interface Palette {
  isLight: boolean;
  primary: string;
  cyan: string;
  navy: string;
  magenta: string;
  ink: string;
  glow: string;
}

function getPalette(): Palette {
  const isLight =
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light';
  return isLight
    ? {
        isLight: true,
        primary: '#00629B',
        cyan: '#0284c7',
        navy: '#012452',
        magenta: '#be185d',
        ink: '#0c0c0d',
        glow: 'rgba(0, 98, 155, 0.14)',
      }
    : {
        isLight: false,
        primary: '#238fd1',
        cyan: '#4fc0f2',
        navy: '#1e5aa8',
        magenta: '#f0437f',
        ink: '#ece9e3',
        glow: 'rgba(79, 192, 242, 0.18)',
      };
}

function hexAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  colorKey: 'primary' | 'cyan' | 'navy' | 'magenta';
}

interface OrbitSpark {
  ring: number;
  angle: number;
  speed: number;
  size: number;
  colorKey: 'primary' | 'cyan' | 'magenta';
}

interface WaveDot {
  u: number;
  lane: number;
  speed: number;
  size: number;
  colorKey: 'cyan' | 'primary' | 'magenta';
}

/**
 * Smooth, cursor-reactive canvas backdrop with video-like motion scoped to a hero section.
 * Pauses automatically off-screen and stays static under prefers-reduced-motion.
 */
export function InteractiveBackdrop({ variant, className = '' }: InteractiveBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reducedMotion } = useLenisScroll();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let visible = true;
    let time = 0;
    let lastNow = performance.now();
    let palette = getPalette();

    // Pointer in canvas-local pixels with smoothed lag and velocity.
    const targetPtr = { x: 0.72, y: 0.46, active: false };
    const ptr = { x: 0.72, y: 0.46 };
    const vel = { x: 0, y: 0 };

    // Deterministic seeded PRNG so layouts feel composed on every load.
    let seed = variant === 'network' ? 104729 : variant === 'orbit' ? 33421 : 88193;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const colorKeys = ['primary', 'cyan', 'navy', 'magenta'] as const;
    const nodes: NodePt[] = Array.from({ length: 58 }, (_, i) => ({
      x: rand(),
      y: rand(),
      vx: (rand() - 0.5) * 0.022,
      vy: (rand() - 0.5) * 0.022,
      r: 1.4 + rand() * 2.4,
      phase: rand() * Math.PI * 2,
      colorKey: i % 9 === 0 ? 'magenta' : colorKeys[i % 3],
    }));

    const sparks: OrbitSpark[] = Array.from({ length: 34 }, (_, i) => ({
      ring: i % 5,
      angle: rand() * Math.PI * 2,
      speed: (0.18 + rand() * 0.34) * (i % 2 === 0 ? 1 : -1),
      size: 1.6 + rand() * 2.4,
      colorKey: i % 7 === 0 ? 'magenta' : i % 2 === 0 ? 'cyan' : 'primary',
    }));

    const stars = Array.from({ length: 70 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.7 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
    }));

    const waveDots: WaveDot[] = Array.from({ length: 65 }, (_, i) => ({
      u: rand(),
      lane: i % 6,
      speed: 0.03 + rand() * 0.045,
      size: 1.2 + rand() * 1.8,
      colorKey: i % 10 === 0 ? 'magenta' : i % 2 === 0 ? 'cyan' : 'primary',
    }));

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGlow = (cx: number, cy: number, radius: number, color: string) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderNetwork = (dt: number) => {
      const px = ptr.x * width;
      const py = ptr.y * height;
      const speedBoost = 1 + Math.min(1.6, Math.hypot(vel.x, vel.y) * 18);
      const linkDist = Math.min(200, Math.max(125, width * 0.145));
      const ptrRadius = 230;

      // Ambient fluid glow pools following cursor and right side.
      drawGlow(width * 0.78 + Math.sin(time * 0.4) * 50, height * 0.42 + Math.cos(time * 0.35) * 35, width * 0.34, hexAlpha(palette.primary, palette.isLight ? 0.12 : 0.16));
      drawGlow(px, py, 260, palette.glow);

      for (const n of nodes) {
        if (!reducedMotion) {
          n.x += n.vx * dt * speedBoost;
          n.y += n.vy * dt * speedBoost;
          // Gentle flow drift like slow video.
          n.x += Math.sin(time * 0.32 + n.phase) * 0.008 * dt;
          n.y += Math.cos(time * 0.28 + n.phase) * 0.008 * dt;
          if (n.x < -0.05) n.x = 1.05;
          if (n.x > 1.05) n.x = -0.05;
          if (n.y < -0.05) n.y = 1.05;
          if (n.y > 1.05) n.y = -0.05;
        }
        const nx = n.x * width;
        const ny = n.y * height;
        const dx = px - nx;
        const dy = py - ny;
        const dist = Math.hypot(dx, dy);
        if (!reducedMotion && dist < ptrRadius && dist > 1) {
          // Soft magnetic swirl around cursor.
          const pull = (1 - dist / ptrRadius) * (targetPtr.active ? 0.11 : 0.03) * dt;
          n.x += (dx / dist) * pull * 0.25 - (dy / dist) * pull * 0.38;
          n.y += (dy / dist) * pull * 0.25 + (dx / dist) * pull * 0.38;
        }
      }

      // Edges between nearby nodes.
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x * width;
        const ay = a.y * height;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x * width;
          const by = b.y * height;
          const d = Math.hypot(ax - bx, ay - by);
          if (d >= linkDist) continue;
          const base = 1 - d / linkDist;
          const nearPtr = Math.max(0, 1 - Math.hypot((ax + bx) / 2 - px, (ay + by) / 2 - py) / ptrRadius);
          const alpha = (palette.isLight ? 0.16 : 0.22) * base + nearPtr * (palette.isLight ? 0.28 : 0.38);
          ctx.strokeStyle = hexAlpha(nearPtr > 0.25 ? palette.cyan : palette.primary, Math.min(0.7, alpha));
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
        // Connect highlighted nodes directly to the cursor.
        const pd = Math.hypot(ax - px, ay - py);
        if (pd < ptrRadius * 0.85) {
          const alpha = (1 - pd / (ptrRadius * 0.85)) * (palette.isLight ? 0.32 : 0.45);
          ctx.strokeStyle = hexAlpha(palette[a.colorKey], alpha);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }

      // Glowing nodes.
      for (const n of nodes) {
        const nx = n.x * width;
        const ny = n.y * height;
        const pulse = 1 + Math.sin(time * 2 + n.phase) * 0.22;
        const near = Math.max(0, 1 - Math.hypot(nx - px, ny - py) / ptrRadius);
        const col = palette[n.colorKey];
        if (near > 0.15) {
          drawGlow(nx, ny, 14 + near * 12, hexAlpha(col, (palette.isLight ? 0.2 : 0.34) * near));
        }
        ctx.fillStyle = hexAlpha(col, (palette.isLight ? 0.55 : 0.72) + near * 0.25);
        ctx.beginPath();
        ctx.arc(nx, ny, n.r * pulse * (1 + near * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderOrbit = (dt: number) => {
      const cx = width * 0.73 + (ptr.x - 0.5) * 46;
      const cy = height * 0.5 + (ptr.y - 0.5) * 32;
      const baseR = Math.min(width, height) * 0.44;
      const tiltX = (ptr.y - 0.5) * 0.45 + Math.sin(time * 0.25) * 0.08;
      const tiltY = (ptr.x - 0.5) * 0.55 + time * 0.09;
      const velBoost = 1 + Math.min(2.2, Math.hypot(vel.x, vel.y) * 28);

      drawGlow(cx, cy, baseR * 1.45, hexAlpha(palette.primary, palette.isLight ? 0.12 : 0.2));
      drawGlow(ptr.x * width, ptr.y * height, 210, palette.glow);

      // Drifting background star dust.
      for (const s of stars) {
        const sx = (s.x + (ptr.x - 0.5) * -0.04 * (s.r / 1.5)) * width;
        const sy = (s.y + (ptr.y - 0.5) * -0.04 * (s.r / 1.5)) * height;
        const a = (palette.isLight ? 0.2 : 0.28) * (0.65 + 0.35 * Math.sin(time * 1.6 + s.phase));
        ctx.fillStyle = hexAlpha(palette.cyan, a);
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const ringConfigs = [
        { rx: 1.15, ry: 0.36, rot: -0.35 + tiltX * 0.5, color: palette.primary, dashed: false, alpha: 0.36 },
        { rx: 0.94, ry: 0.34, rot: 0.48 - tiltX * 0.4, color: palette.cyan, dashed: true, alpha: 0.38 },
        { rx: 0.78, ry: 0.62, rot: 0.18 + tiltY * 0.25, color: palette.navy, dashed: false, alpha: 0.34 },
        { rx: 1.34, ry: 0.48, rot: 0.12 + tiltX * 0.3, color: palette.magenta, dashed: true, alpha: 0.24 },
        { rx: 0.56, ry: 0.22, rot: -0.62 + tiltX * 0.6, color: palette.cyan, dashed: false, alpha: 0.44 },
      ];

      for (const rc of ringConfigs) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rc.rot);
        ctx.strokeStyle = hexAlpha(rc.color, palette.isLight ? rc.alpha * 0.85 : rc.alpha);
        ctx.lineWidth = 1.25;
        ctx.setLineDash(rc.dashed ? [6, 9] : []);
        ctx.lineDashOffset = -time * 18;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * rc.rx, baseR * rc.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Travelling light pulses on the orbital rings.
      for (const sp of sparks) {
        if (!reducedMotion) sp.angle += sp.speed * dt * velBoost;
        const rc = ringConfigs[sp.ring];
        const cosR = Math.cos(rc.rot);
        const sinR = Math.sin(rc.rot);
        const ex = Math.cos(sp.angle) * baseR * rc.rx;
        const ey = Math.sin(sp.angle) * baseR * rc.ry;
        const x = cx + ex * cosR - ey * sinR;
        const y = cy + ex * sinR + ey * cosR;
        const col = palette[sp.colorKey];

        // Short trailing arc behind each pulse.
        const tx = Math.cos(sp.angle - Math.sign(sp.speed) * 0.18) * baseR * rc.rx;
        const ty = Math.sin(sp.angle - Math.sign(sp.speed) * 0.18) * baseR * rc.ry;
        const tailX = cx + tx * cosR - ty * sinR;
        const tailY = cy + tx * sinR + ty * cosR;
        const trail = ctx.createLinearGradient(tailX, tailY, x, y);
        trail.addColorStop(0, hexAlpha(col, 0));
        trail.addColorStop(1, hexAlpha(col, palette.isLight ? 0.65 : 0.88));
        ctx.strokeStyle = trail;
        ctx.lineWidth = sp.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(x, y);
        ctx.stroke();

        drawGlow(x, y, 12, hexAlpha(col, palette.isLight ? 0.25 : 0.42));
        ctx.fillStyle = hexAlpha(col, 0.95);
        ctx.beginPath();
        ctx.arc(x, y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderWaves = (dt: number) => {
      const px = ptr.x * width;
      const py = ptr.y * height;

      drawGlow(width * 0.72 + (ptr.x - 0.5) * 90, height * 0.52 + (ptr.y - 0.5) * 50, width * 0.42, hexAlpha(palette.primary, palette.isLight ? 0.1 : 0.15));
      drawGlow(px, py, 240, palette.glow);

      const lanes = [
        { yBase: 0.28, amp: 28, freq: 0.0042, speed: 0.58, color: palette.navy, alpha: 0.45, width: 1.4 },
        { yBase: 0.39, amp: 36, freq: 0.0036, speed: 0.72, color: palette.primary, alpha: 0.52, width: 1.6 },
        { yBase: 0.5, amp: 42, freq: 0.0032, speed: 0.64, color: palette.cyan, alpha: 0.56, width: 1.75 },
        { yBase: 0.61, amp: 34, freq: 0.0039, speed: -0.5, color: palette.primary, alpha: 0.44, width: 1.4 },
        { yBase: 0.72, amp: 26, freq: 0.0048, speed: 0.8, color: palette.magenta, alpha: 0.32, width: 1.25 },
        { yBase: 0.82, amp: 20, freq: 0.0041, speed: -0.44, color: palette.cyan, alpha: 0.28, width: 1.1 },
      ];

      const sampleY = (laneIdx: number, x: number) => {
        const lane = lanes[laneIdx];
        const base =
          height * lane.yBase +
          Math.sin(x * lane.freq + time * lane.speed + laneIdx * 1.1) * lane.amp +
          Math.cos(x * lane.freq * 0.62 - time * 0.45 + laneIdx) * (lane.amp * 0.48);
        // Smooth cursor ripple deflecting the ribbons live as the pointer glides.
        const dx = x - px;
        const dy = base - py;
        const dist = Math.hypot(dx, dy);
        const rippleR = 230;
        if (dist < rippleR) {
          const factor = (1 - dist / rippleR) ** 2;
          const push = Math.sign(dy || 1) * factor * 46 * (targetPtr.active ? 1 : 0.45);
          const wave = Math.sin(dist * 0.055 - time * 5.2) * factor * 12;
          return base + push + wave;
        }
        return base;
      };

      // Layered silky ribbon strokes with subtle translucent fills beneath.
      const step = 18;
      for (let i = 0; i < lanes.length; i++) {
        const lane = lanes[i];
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const y = sampleY(i, x);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexAlpha(lane.color, palette.isLight ? lane.alpha * 0.72 : lane.alpha);
        ctx.lineWidth = lane.width;
        ctx.stroke();

        // Soft glowing fill under the crest.
        ctx.lineTo(width + step, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        const fillG = ctx.createLinearGradient(0, height * lane.yBase - 40, 0, height);
        fillG.addColorStop(0, hexAlpha(lane.color, palette.isLight ? 0.035 : 0.055));
        fillG.addColorStop(0.55, hexAlpha(lane.color, 0));
        ctx.fillStyle = fillG;
        ctx.fill();
      }

      // Luminous energy particles streaming along the live waves.
      for (const dot of waveDots) {
        if (!reducedMotion) {
          dot.u += dot.speed * dt * (1 + Math.min(1.5, Math.abs(vel.x) * 20));
          if (dot.u > 1.04) dot.u = -0.04;
        }
        const x = dot.u * width;
        const y = sampleY(dot.lane, x);
        const col = palette[dot.colorKey];
        const near = Math.max(0, 1 - Math.hypot(x - px, y - py) / 180);
        if (near > 0.1) drawGlow(x, y, 12 + near * 10, hexAlpha(col, 0.35 * near));
        ctx.fillStyle = hexAlpha(col, (palette.isLight ? 0.45 : 0.65) + near * 0.3);
        ctx.beginPath();
        ctx.arc(x, y, dot.size * (1 + near * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      if (!reducedMotion) time += dt;

      // Smooth pointer inertia.
      const prevX = ptr.x;
      const prevY = ptr.y;
      const lerp = 1 - Math.exp(-dt * 5.2);
      ptr.x += (targetPtr.x - ptr.x) * lerp;
      ptr.y += (targetPtr.y - ptr.y) * lerp;
      vel.x = (ptr.x - prevX) / dt;
      vel.y = (ptr.y - prevY) / dt;

      ctx.clearRect(0, 0, width, height);
      if (variant === 'network') renderNetwork(dt);
      else if (variant === 'orbit') renderOrbit(dt);
      else renderWaves(dt);

      if (!reducedMotion && visible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      lastNow = performance.now();
      if (reducedMotion) {
        draw(lastNow);
      } else if (visible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      targetPtr.x = Math.min(1.1, Math.max(-0.1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      targetPtr.y = Math.min(1.1, Math.max(-0.1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      targetPtr.active = true;
    };

    const onPointerLeave = () => {
      targetPtr.active = false;
    };

    const onResize = () => {
      resize();
      if (reducedMotion) draw(performance.now());
    };

    const themeObserver = new MutationObserver(() => {
      palette = getPalette();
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
    viewObserver.observe(parent);

    resize();
    startLoop();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [variant, reducedMotion]);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="interactive-backdrop-scrim absolute inset-0" />
    </div>
  );
}
