'use client';

import { useEffect, useRef } from 'react';
import { useLenisScroll } from '@/components/providers/LenisProvider';

export type ChapterCanvasVariant = 'cs' | 'cis' | 'ras' | 'wie' | 'hub';

interface PcbPath {
  pts: Array<[number, number]>;
  segLen: number[];
  total: number;
  baseAlpha: number;
}

interface SignalPulse {
  pathIdx: number;
  dist: number;
  speed: number;
  dir: 1 | -1;
  life: number;
  maxLife: number;
  boost: boolean;
}

function drawGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  teeth: number,
  angle: number,
  stroke: string,
  fill: string,
  lineW: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const outer = r * 1.1;
  const inner = r * 0.94;
  const step = (Math.PI * 2) / teeth;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.72;
    if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    ctx.lineTo(Math.cos(a4) * inner, Math.sin(a4) * inner);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineW;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // Concentric internal rings & spokes
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.stroke();

  const spokes = Math.max(4, Math.min(8, Math.round(teeth / 3)));
  for (let s = 0; s < spokes; s++) {
    const sa = (s * Math.PI * 2) / spokes;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * r * 0.28, Math.sin(sa) * r * 0.28);
    ctx.lineTo(Math.cos(sa) * r * 0.72, Math.sin(sa) * r * 0.72);
    ctx.stroke();
  }
  ctx.restore();
}

function pointOnPath(path: PcbPath, d: number): { x: number; y: number } {
  let rem = Math.max(0, Math.min(path.total, d));
  for (let i = 0; i < path.segLen.length; i++) {
    const len = path.segLen[i];
    if (rem <= len || i === path.segLen.length - 1) {
      const t = len > 0 ? rem / len : 0;
      const [x1, y1] = path.pts[i];
      const [x2, y2] = path.pts[i + 1];
      return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
    }
    rem -= len;
  }
  return { x: path.pts[0][0], y: path.pts[0][1] };
}

function solveTwoBoneIK(
  bx: number,
  by: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  bend: 1 | -1,
): { ex: number; ey: number; hx: number; hy: number } {
  const dx = tx - bx;
  const dy = ty - by;
  const rawDist = Math.hypot(dx, dy);
  const maxReach = (l1 + l2) * 0.99;
  const minReach = Math.abs(l1 - l2) + 8;
  const dist = Math.max(minReach, Math.min(maxReach, rawDist));
  const baseAngle = Math.atan2(dy, dx);
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const shoulder = baseAngle + bend * a;
  const ex = bx + Math.cos(shoulder) * l1;
  const ey = by + Math.sin(shoulder) * l1;
  const hx = bx + (dx / Math.max(1, rawDist)) * dist;
  const hy = by + (dy / Math.max(1, rawDist)) * dist;
  return { ex, ey, hx, hy };
}

/**
 * Living, physics-driven interactive canvas unique to each IEEE x GLEC chapter:
 * - CS: live PCB traces where electric pulses surge from the cursor
 * - CIS: real interlocking gears that physically rev & spin with cursor motion + neural arcs
 * - RAS: live articulated robotic arms solving inverse kinematics to track the cursor
 * - WIE: layered flowing lotus silk ribbons that ripple and part beneath the cursor
 * - hub: minimalist architectural crosshair field that magnetically aligns to the cursor
 */
export function ChapterLiveCanvas({ variant }: { variant: ChapterCanvasVariant }) {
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
    let isLight = document.documentElement.dataset.theme === 'light';
    let lastNow = performance.now();
    let time = 0;

    // Smoothed cursor state
    const ptr = { x: -9999, y: -9999, sx: 0.72, sy: 0.45, tx: 0.72, ty: 0.45, vx: 0, vy: 0, speed: 0, active: false };
    let prevX = -9999;
    let prevY = -9999;

    // CS simulation state
    let pcbPaths: PcbPath[] = [];
    let pcbPads: Array<{ x: number; y: number; pathIdx: number; dist: number; charge: number }> = [];
    let pulses: SignalPulse[] = [];
    let pulseCooldown = 0;

    // CIS simulation state
    let gears: Array<{ x: number; y: number; r: number; teeth: number; ratio: number; phase: number; angle: number; spin: number }> = [];
    let spinBoost = 0;

    // RAS simulation state
    let arms: Array<{
      bx: number;
      by: number;
      l1: number;
      l2: number;
      bend: 1 | -1;
      tx: number;
      ty: number;
    }> = [];

    // WIE simulation state (spring-displaced wave ribbon points)
    const ribbonCols = 52;
    const ribbonRows = 6;
    let ribbonOff: Float32Array[] = [];
    let ribbonVel: Float32Array[] = [];

    // Seeded RNG for deterministic crisp layouts
    const makeRng = (seedStart: number) => {
      let s = seedStart >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    const buildScene = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ptr.sx = width * 0.76;
      ptr.sy = height * 0.48;
      ptr.tx = ptr.sx;
      ptr.ty = ptr.sy;

      if (variant === 'cs') {
        const rand = makeRng(104729);
        pcbPaths = [];
        pcbPads = [];
        pulses = [];
        const laneCount = width < 700 ? 12 : 22;
        for (let i = 0; i < laneCount; i++) {
          const fromRight = i % 3 !== 0;
          let x = fromRight ? width * (0.48 + rand() * 0.56) : width * (0.28 + rand() * 0.65);
          let y = rand() < 0.5 ? (rand() < 0.5 ? 0 : height) : rand() * height;
          const pts: Array<[number, number]> = [[x, y]];
          const segs = 3 + Math.floor(rand() * 3);
          for (let s = 0; s < segs; s++) {
            const dir = Math.floor(rand() * 4);
            const len = 55 + rand() * 145;
            if (dir === 0) x += len;
            else if (dir === 1) {
              x += len * 0.7;
              y += (rand() < 0.5 ? 1 : -1) * len * 0.7;
            } else if (dir === 2) y += (rand() < 0.5 ? 1 : -1) * len;
            else x -= len * 0.85;
            x = Math.max(width * 0.16, Math.min(width + 20, x));
            y = Math.max(-10, Math.min(height + 10, y));
            pts.push([x, y]);
          }
          const segLen: number[] = [];
          let total = 0;
          for (let j = 0; j < pts.length - 1; j++) {
            const l = Math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1]);
            segLen.push(l);
            total += l;
          }
          if (total < 60) continue;
          const idx = pcbPaths.length;
          pcbPaths.push({ pts, segLen, total, baseAlpha: 0.45 + rand() * 0.55 });
          // Add solder-pad nodes at intermediate corners
          let acc = 0;
          for (let j = 0; j < pts.length; j++) {
            if (j > 0) acc += segLen[j - 1];
            pcbPads.push({ x: pts[j][0], y: pts[j][1], pathIdx: idx, dist: acc, charge: 0 });
          }
          // Seed subtle living baseline signals
          if (rand() < 0.65) {
            pulses.push({
              pathIdx: idx,
              dist: rand() * total,
              speed: 65 + rand() * 75,
              dir: rand() < 0.5 ? 1 : -1,
              life: 0,
              maxLife: 4 + rand() * 4,
              boost: false,
            });
          }
        }
      } else if (variant === 'cis') {
        const cx = width * 0.79;
        const cy = height * 0.5;
        const unit = Math.min(width, height) * 0.24;
        const rMain = Math.max(76, Math.min(138, unit));
        const r2 = rMain * 0.62;
        const r3 = rMain * 0.48;
        const r4 = rMain * 0.74;
        const dist12 = (rMain + r2) * 1.01;
        const dist13 = (rMain + r3) * 1.01;
        const dist14 = (rMain + r4) * 1.01;
        gears = [
          { x: cx, y: cy, r: rMain, teeth: 18, ratio: 1, phase: 0, angle: 0, spin: 0 },
          {
            x: cx - Math.cos(0.68) * dist12,
            y: cy - Math.sin(0.68) * dist12,
            r: r2,
            teeth: 11,
            ratio: -18 / 11,
            phase: 0.24,
            angle: 0.24,
            spin: 0,
          },
          {
            x: cx - Math.cos(-0.62) * dist13,
            y: cy - Math.sin(-0.62) * dist13,
            r: r3,
            teeth: 9,
            ratio: -18 / 9,
            phase: 0.16,
            angle: 0.16,
            spin: 0,
          },
          {
            x: cx + Math.cos(0.55) * dist14,
            y: cy + Math.sin(0.55) * dist14,
            r: r4,
            teeth: 13,
            ratio: -18 / 13,
            phase: 0.18,
            angle: 0.18,
            spin: 0,
          },
        ];
      } else if (variant === 'ras') {
        const reach = Math.max(95, Math.min(155, Math.min(width, height) * 0.28));
        arms = [
          { bx: width * 0.96, by: height * 0.16, l1: reach * 1.05, l2: reach * 0.95, bend: -1, tx: width * 0.72, ty: height * 0.45 },
          { bx: width * 0.97, by: height * 0.88, l1: reach * 1.15, l2: reach * 1.0, bend: 1, tx: width * 0.74, ty: height * 0.56 },
          { bx: width * 0.62, by: height * 1.02, l1: reach * 0.92, l2: reach * 0.82, bend: -1, tx: width * 0.68, ty: height * 0.58 },
        ];
      } else if (variant === 'wie') {
        ribbonOff = [];
        ribbonVel = [];
        for (let r = 0; r < ribbonRows; r++) {
          ribbonOff.push(new Float32Array(ribbonCols));
          ribbonVel.push(new Float32Array(ribbonCols));
        }
      }
    };

    const draw = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      if (!reducedMotion) time += dt;

      // Smooth cursor spring tracking
      if (ptr.active) {
        ptr.tx = ptr.x;
        ptr.ty = ptr.y;
      } else {
        ptr.tx = width * (0.76 + Math.sin(time * 0.45) * 0.06);
        ptr.ty = height * (0.48 + Math.cos(time * 0.38) * 0.08);
      }
      ptr.sx += (ptr.tx - ptr.sx) * Math.min(1, dt * 8);
      ptr.sy += (ptr.ty - ptr.sy) * Math.min(1, dt * 8);
      ptr.speed *= 0.88;
      ptr.vx *= 0.86;
      ptr.vy *= 0.86;

      ctx.clearRect(0, 0, width, height);

      if (variant === 'cs') {
        const lineRgb = isLight ? '11, 60, 125' : '91, 156, 246';
        const brightHex = isLight ? '#00629B' : '#7ac0ff';

        // Subtle right-side silicon glow
        const aura = ctx.createRadialGradient(width * 0.8, height * 0.45, 0, width * 0.8, height * 0.45, width * 0.42);
        aura.addColorStop(0, `rgba(${lineRgb}, ${isLight ? 0.1 : 0.14})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);

        // Draw PCB lanes
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < pcbPaths.length; i++) {
          const p = pcbPaths[i];
          ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let j = 1; j < p.pts.length; j++) ctx.lineTo(p.pts[j][0], p.pts[j][1]);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = `rgba(${lineRgb}, ${(isLight ? 0.16 : 0.2) * p.baseAlpha})`;
          ctx.stroke();
        }

        // Charge nearby solder pads & fire electric pulses when cursor moves
        pulseCooldown -= dt;
        for (let i = 0; i < pcbPads.length; i++) {
          const pad = pcbPads[i];
          const d = ptr.active ? Math.hypot(pad.x - ptr.x, pad.y - ptr.y) : 9999;
          if (d < 130) {
            pad.charge = Math.min(1, pad.charge + dt * 6);
            if (pulseCooldown <= 0 && ptr.speed > 4 && pulses.length < 44) {
              pulses.push({
                pathIdx: pad.pathIdx,
                dist: pad.dist,
                speed: 220 + Math.random() * 140,
                dir: Math.random() < 0.5 ? 1 : -1,
                life: 0,
                maxLife: 1.5,
                boost: true,
              });
              pulseCooldown = 0.045;
            }
          } else {
            pad.charge *= 0.92;
          }

          const r = 2.6 + pad.charge * 3.8;
          ctx.beginPath();
          ctx.arc(pad.x, pad.y, r, 0, Math.PI * 2);
          ctx.fillStyle =
            pad.charge > 0.1
              ? `rgba(${isLight ? '0, 98, 155' : '122, 192, 255'}, ${0.35 + pad.charge * 0.65})`
              : `rgba(${lineRgb}, ${isLight ? 0.2 : 0.24})`;
          ctx.fill();
          if (pad.charge > 0.2) {
            ctx.beginPath();
            ctx.arc(pad.x, pad.y, r + 4 + pad.charge * 6, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${lineRgb}, ${pad.charge * 0.45})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Update & draw zipping electric signal packets
        for (let i = pulses.length - 1; i >= 0; i--) {
          const s = pulses[i];
          const path = pcbPaths[s.pathIdx];
          if (!path) {
            pulses.splice(i, 1);
            continue;
          }
          if (!reducedMotion) {
            s.dist += s.speed * s.dir * dt;
            s.life += dt;
            if (s.boost && (s.life > s.maxLife || s.dist < 0 || s.dist > path.total)) {
              pulses.splice(i, 1);
              continue;
            }
            if (!s.boost) {
              if (s.dist > path.total) s.dist = 0;
              if (s.dist < 0) s.dist = path.total;
            }
          }
          const head = pointOnPath(path, s.dist);
          const tail = pointOnPath(path, s.dist - s.dir * (s.boost ? 48 : 26));
          const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          grad.addColorStop(0, `rgba(${lineRgb}, 0)`);
          grad.addColorStop(1, s.boost ? brightHex : `rgba(${lineRgb}, ${isLight ? 0.6 : 0.72})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = s.boost ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(head.x, head.y);
          ctx.stroke();

          ctx.fillStyle = s.boost ? brightHex : `rgba(${lineRgb}, ${isLight ? 0.8 : 0.9})`;
          ctx.beginPath();
          ctx.arc(head.x, head.y, s.boost ? 3.2 : 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (variant === 'cis') {
        const rgb = isLight ? '0, 119, 182' : '34, 189, 240';
        const aura = ctx.createRadialGradient(width * 0.79, height * 0.5, 0, width * 0.79, height * 0.5, width * 0.36);
        aura.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.11 : 0.15})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);

        // Moving the cursor physically revs up the interlocking cogwheels!
        if (ptr.active && !reducedMotion) {
          spinBoost = Math.min(2.6, spinBoost + ptr.speed * 0.015);
        }
        spinBoost *= 0.955;

        const baseOmega = 0.22 + spinBoost;
        for (let i = 0; i < gears.length; i++) {
          const g = gears[i];
          if (!reducedMotion) g.angle += baseOmega * g.ratio * dt;
          const distToCursor = ptr.active ? Math.hypot(g.x - ptr.x, g.y - ptr.y) : 999;
          const near = Math.max(0, 1 - distToCursor / (g.r * 2.1));
          const stroke = `rgba(${rgb}, ${(isLight ? 0.28 : 0.34) + near * 0.45})`;
          const fill = `rgba(${rgb}, ${(isLight ? 0.03 : 0.04) + near * 0.08})`;
          drawGear(ctx, g.x, g.y, g.r, g.teeth, g.angle, stroke, fill, 1.3 + near * 0.9);

          // Neural synapsis pulse connecting gear hub to cursor when hovering near
          if (ptr.active && distToCursor < g.r * 2.6) {
            ctx.beginPath();
            ctx.moveTo(g.x, g.y);
            ctx.lineTo(ptr.sx, ptr.sy);
            ctx.setLineDash([4, 6]);
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(${rgb}, ${near * 0.55})`;
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.beginPath();
            ctx.arc(g.x, g.y, 4 + near * 5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${0.5 + near * 0.5})`;
            ctx.fill();
          }
        }
      } else if (variant === 'ras') {
        const rgb = isLight ? '0, 90, 141' : '78, 165, 219';
        const aura = ctx.createRadialGradient(width * 0.82, height * 0.5, 0, width * 0.82, height * 0.5, width * 0.38);
        aura.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.1 : 0.15})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);

        // Faint drafting calibration arc around target
        ctx.beginPath();
        ctx.arc(ptr.sx, ptr.sy, ptr.active ? 26 : 18, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb}, ${ptr.active ? (isLight ? 0.45 : 0.55) : 0.18})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (ptr.active) {
          ctx.beginPath();
          ctx.moveTo(ptr.sx - 10, ptr.sy);
          ctx.lineTo(ptr.sx + 10, ptr.sy);
          ctx.moveTo(ptr.sx, ptr.sy - 10);
          ctx.lineTo(ptr.sx, ptr.sy + 10);
          ctx.strokeStyle = `rgba(${rgb}, ${isLight ? 0.55 : 0.68})`;
          ctx.stroke();
        }

        // Solve live 2-bone Inverse Kinematics for each robotic actuator
        for (let i = 0; i < arms.length; i++) {
          const a = arms[i];
          const ease = 0.08 + i * 0.02;
          const goalX = Math.max(width * 0.42, ptr.sx);
          const goalY = ptr.sy;
          a.tx += (goalX - a.tx) * ease;
          a.ty += (goalY - a.ty) * ease;
          const { ex, ey, hx, hy } = solveTwoBoneIK(a.bx, a.by, a.tx, a.ty, a.l1, a.l2, a.bend);

          // Servo base ring
          ctx.beginPath();
          ctx.arc(a.bx, a.by, 18, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, ${isLight ? 0.28 : 0.34})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Arm link 1 & link 2 (industrial double-strut outline)
          ctx.lineCap = 'round';
          ctx.strokeStyle = `rgba(${rgb}, ${isLight ? 0.22 : 0.28})`;
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(a.bx, a.by);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          ctx.strokeStyle = `rgba(${rgb}, ${isLight ? 0.52 : 0.62})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(a.bx, a.by);
          ctx.lineTo(ex, ey);
          ctx.lineTo(hx, hy);
          ctx.stroke();

          // Glowing joint LEDs
          for (const [jx, jy, jr] of [
            [a.bx, a.by, 5],
            [ex, ey, 4.5],
            [hx, hy, 3.6],
          ] as Array<[number, number, number]>) {
            ctx.beginPath();
            ctx.arc(jx, jy, jr, 0, Math.PI * 2);
            ctx.fillStyle = isLight ? '#00629B' : '#7ae0ff';
            ctx.fill();
          }

          // Laser rangefinder beam to cursor when close
          if (ptr.active) {
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(ptr.sx, ptr.sy);
            ctx.strokeStyle = `rgba(${rgb}, ${isLight ? 0.14 : 0.2})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      } else if (variant === 'wie') {
        const rgb = isLight ? '194, 24, 91' : '240, 78, 138';
        const aura = ctx.createRadialGradient(width * 0.78, height * 0.52, 0, width * 0.78, height * 0.52, width * 0.44);
        aura.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.1 : 0.16})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);

        // Layered silk lotus ribbons bending & rippling smoothly under the cursor
        for (let r = 0; r < ribbonRows; r++) {
          const baseFrac = 0.18 + (r / (ribbonRows - 1)) * 0.68;
          const offs = ribbonOff[r];
          const vels = ribbonVel[r];
          const pts: Array<[number, number]> = [];

          for (let c = 0; c < ribbonCols; c++) {
            const u = c / (ribbonCols - 1);
            const x = u * width;
            const naturalY =
              height * baseFrac +
              Math.sin(u * Math.PI * 2.1 + time * (0.55 + r * 0.08) + r * 0.9) * (20 + r * 4) +
              Math.cos(u * Math.PI * 1.1 - time * 0.35 + r * 0.5) * 14;

            if (!reducedMotion) {
              // Fluid spring push from cursor velocity + radial parting
              if (ptr.active) {
                const dx = x - ptr.x;
                const dy = naturalY + offs[c] - ptr.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 165) {
                  const f = ((165 - dist) / 165) ** 1.6;
                  vels[c] += (dy >= 0 ? 1 : -1) * f * 240 * dt + ptr.vy * f * 0.32;
                }
              }
              vels[c] += -offs[c] * 18 * dt;
              vels[c] *= 0.88;
              offs[c] += vels[c] * dt * 2.4;
              offs[c] = Math.max(-75, Math.min(75, offs[c]));
            }
            pts.push([x, naturalY + offs[c]]);
          }

          // Smooth quadratic silk fill fading toward bottom
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let c = 1; c < pts.length - 1; c++) {
            const mx = (pts[c][0] + pts[c + 1][0]) / 2;
            const my = (pts[c][1] + pts[c + 1][1]) / 2;
            ctx.quadraticCurveTo(pts[c][0], pts[c][1], mx, my);
          }
          ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
          ctx.strokeStyle = `rgba(${rgb}, ${(isLight ? 0.18 : 0.28) + (r % 2) * 0.12})`;
          ctx.lineWidth = 1.4 + (r === 2 || r === 3 ? 0.8 : 0);
          ctx.stroke();

          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();
          ctx.fillStyle = `rgba(${rgb}, ${isLight ? 0.028 : 0.036})`;
          ctx.fill();
        }
      } else {
        // Societies hub: magnetic crosshair drafting field that points directly toward the cursor
        const rgb = isLight ? '0, 98, 155' : '78, 165, 219';
        const gap = 52;
        for (let y = gap / 2; y < height; y += gap) {
          for (let x = gap / 2; x < width; x += gap) {
            const dx = ptr.sx - x;
            const dy = ptr.sy - y;
            const dist = Math.hypot(dx, dy);
            const near = ptr.active ? Math.max(0, 1 - dist / 220) : 0;
            const angle = Math.atan2(dy, dx);
            const arm = 4 + near * 6;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle * near);
            ctx.strokeStyle = `rgba(${rgb}, ${(isLight ? 0.12 : 0.14) + near * 0.55})`;
            ctx.lineWidth = 1 + near * 0.8;
            ctx.beginPath();
            ctx.moveTo(-arm, 0);
            ctx.lineTo(arm, 0);
            ctx.moveTo(0, -arm);
            ctx.lineTo(0, arm);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      if (!reducedMotion && visible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const start = () => {
      window.cancelAnimationFrame(rafId);
      lastNow = performance.now();
      if (reducedMotion) draw(lastNow);
      else if (visible) rafId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const inside = nx >= -40 && nx <= rect.width + 40 && ny >= -40 && ny <= rect.height + 40;
      ptr.active = inside;
      if (inside) {
        if (prevX > -9000) {
          ptr.vx = (nx - prevX) * 6;
          ptr.vy = (ny - prevY) * 6;
          ptr.speed = Math.hypot(ptr.vx, ptr.vy);
        }
        ptr.x = nx;
        ptr.y = ny;
        prevX = nx;
        prevY = ny;
      } else {
        prevX = -9999;
        prevY = -9999;
      }
    };

    const onPointerLeave = () => {
      ptr.active = false;
      prevX = -9999;
      prevY = -9999;
    };

    const onResize = () => {
      buildScene();
      if (reducedMotion) draw(performance.now());
    };

    const themeObs = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === 'light';
      if (reducedMotion) draw(performance.now());
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const viewObs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else window.cancelAnimationFrame(rafId);
      },
      { threshold: 0.01 },
    );
    viewObs.observe(wrap);

    buildScene();
    start();

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObs.disconnect();
      viewObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion, variant]);

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Gentle left-side scrim keeps headlines and body copy crisp in both dark and light themes */}
      <div className="interactive-backdrop-scrim absolute inset-0" />
    </div>
  );
}
