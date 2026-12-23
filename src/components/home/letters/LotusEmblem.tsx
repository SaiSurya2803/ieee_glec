'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import {
  Box3,
  CanvasTexture,
  ExtrudeGeometry,
  MeshStandardMaterial,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Material,
  type Shape,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { FRICTION, LOTUS_BASE_Y, LOTUS_HEIGHT, LOTUS_SPIN_SPEED, LOTUS_Z } from './tuning';

export interface LotusColors {
  petalTL: string;
  petalBL: string;
  petalTR: string;
  petalBR: string;
  arrow: string;
}

interface LotusEmblemProps {
  colors: LotusColors;
  active?: boolean;
}

type PartKey = keyof LotusColors;

const LOTUS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8.5 15.5 360 360">
  <path fill="#029fdc" d="m253.4 46-2 1-3.2 1.9a145 145 0 0 0-19.4 13.2l-3 2.3-2.6 2.1-2.5 2c-.9.6-2.5 1.8-3.4 2.7l-3.8 3.2a212 212 0 0 0-19.9 19.3c-.5 1-.3 1.4 1.4 3.2l3.2 3.7 3 3.4 2.4 2.8 3.3 3.9 2.6 3.1 4.2 5.1 1.7 2.1 3.1 4a127 127 0 0 1 6.5 8.4l7.8 10.5 1.9 2.6 2 2.9 2.3 3.4 3.2 5.1 3.3 5.3 2 3.6A122 122 0 0 1 255 183l.4 1.6a49 49 0 0 1-.8 31.5 49 49 0 0 1-4.7 10.2 99 99 0 0 1-6 9.2l-1.8 2.3c-.5.7-1.9 2.6-3.2 4.1-5.4 6.5-3.3 5.8 10.5-3.6l9.8-7.4 1.9-1.5c4.2-3.1 13.6-12.6 17.2-17.4l1.6-2a87 87 0 0 0 9.8-16.4l1.2-2.8a63 63 0 0 0 4.8-16.3c.4-1.5.6-2.7.6-4.5l.2-2.6c.7-1.1 1-14.5.4-20.2l-.5-5.9c-.1-1.7-.4-3.7-.6-4.5l-.6-3.3c-.1-1-.3-2.5-.6-3.3l-1.3-5.6-.7-2.7-1-3.7a99 99 0 0 0-4.5-13.3q0-.9-.4-1.5l-1.1-2.8-2.8-6.7-1.7-3.9-1-2-1-1.9c-.6-1.8-5.3-11-7-13.9l-1.5-2.7a102 102 0 0 0-6.1-10.1l-2.5-3.9-1.7-2.5-2.6-3.8q-2.4-3.5-3.3-3.6z"/>
  <path fill="#012452" d="M121.9 46q-.6.3-1.3 1.4l-1.6 2.2a239 239 0 0 0-11.4 18l-2.1 3.8-2.3 4.1-1.5 2.7-4.2 8.2c-.3.9-1 2.4-1.5 3.2l-1.3 2.8-1.1 2.6c-1.4 3.2-2.8 6.8-3.9 9.9l-.8 2.2-2.4 6.9-1.4 4.7a74 74 0 0 0-3.7 16.6l-.5 2.7-.4 3.2a144 144 0 0 0 .3 31.1c.1 1 .4 2.5.7 3.4l.5 2.1c0 1.3 1.5 6.7 2.7 9.9 2.7 6.8 2.4 6.2 5.1 11.5a61 61 0 0 0 5.6 9l2.1 2.8a115 115 0 0 0 14.9 15.7 188 188 0 0 0 24.8 17.9l2 1.2q1.2.8 1.4 0c0-.4-.3-.7-2.4-3.3-3.7-4.4-7.9-10-9-12l-1.9-3.1-1.1-1.9-1.7-3.6c-1-2-1.9-4.2-2.1-4.9l-.8-2.4a48 48 0 0 1-1.5-26l1-3.8c.6-2.7 1.7-5.7 4.1-10.8a38 38 0 0 1 3.2-6.4l1.4-2.5 1.8-3.2 1.7-2.9 11-16.1a256 256 0 0 1 13-17.1l3.6-4.4 3.6-4.5 2.8-3.4 7.7-9.1 3.2-3.8 3.1-3.6c1.7-1.8 2-2.4 1.8-3.2a183 183 0 0 0-16-15.8l-3.5-3.1c-1.3-1.2-3-2.7-7.4-6.2l-3.4-2.8-2.4-1.8-6-4.5-6.4-4.4-6-4-2.5-1.5-3.1-1.9c-2.8-1.7-3.7-2.1-4.5-1.8"/>
  <path fill="#00629b" d="M18.5 125q-.6.7-.7 3.4c0 .7-.1 1.8-.3 2.4s-.4 2.4-.5 4l-.5 5.8a318 318 0 0 0 .3 42.5c.1 1.9.4 4.2.6 5.2l.5 4.8q.2 2.9.5 4.4l.5 3 .6 3.6.5 2.5.5 2.6.8 3.7c.7 3.7 1.5 7.1 2 8.7l.8 2.8.8 2.9.8 3a98 98 0 0 0 2.8 8.5 73 73 0 0 0 5.2 13.4 159 159 0 0 0 30.2 45.2c4.1 4.2 9.6 9.1 13.7 12.2l2.4 1.9a197 197 0 0 0 27.1 16.4 98 98 0 0 0 13.4 5.5c1.9.8 7.3 2.6 9.8 3.3l3.3 1a122 122 0 0 0 12.4 3.1l4 .9 4.2.9 3.4.5 3.8.5c1.2.2 3.6.5 5.5.6s4.4.4 5.6.6a31 31 0 0 0 10.7 0c.6-.6.4-10.8-.4-17l-.5-4.7-.5-2.8-.5-2.2-.6-2.6-1.5-5.5a54 54 0 0 0-3.5-9.7 93 93 0 0 0-30.2-38.9c-5.3-4-6.4-4.8-8.4-6.1l-2.9-2-6.5-4.3c-3.1-2.1-6.7-4.5-7.9-5.5l-3.6-2.4-6.7-5.3-3.3-2.8c-4.5-3.8-11.6-11-15.3-15.6a90 90 0 0 1-10.7-17.1l-1.1-2.3a72 72 0 0 1-4.2-11.2c-1.4-3.8-2.9-11-3.6-17.4l-.6-5.4a120 120 0 0 1 .9-23.1c1.3-5.8.9-6.3-5.6-8l-7.1-2.1a170 170 0 0 0-20.6-4.4l-3.2-.5-5.3-.5c-5.1-.6-10.8-.7-11.3-.4m169.9 11.7c-.4.2-1.1 1.8-3 6.9l-1.4 3.6-.4 1c-.4.8-1.3 2.9-1.7 4.2l-2 5.4-1.8 4.5-1 2.7-1 2.7-.7 1.5c-1.1 2.2-.6 2.6 4.2 2.6 4.9 0 4.5-.5 4.3 5.3l-.4 7.2-.5 8.8-.3 9.4-.2 3.2.6.5c.9.7 9.8.6 10.6-.1l.6-.4-.3-10.7-.4-12.8c-.9-10.7-1-10.4 4.2-10.4 5.4 0 5.4-.1 3-5.6l-.7-1.9-.9-2.3-2.6-6.7-.9-2.1-.5-1.3-.6-1.6-.9-2.5c-.6-1.5-1-2.7-2.1-5.1l-1.1-2.9q-1-3.6-2.1-3.1m-27.3 42.5q-2 .3-5.3 1.7l-2.7 1.1c-2.3.8-2.3.8-6.1 3.3-8.2 5.3-9.9 12.4-4.3 18 2.3 2.3 9.4 6.7 10.9 6.7l5.5 1.7c3 1 8.5 2.3 11.3 2.6l3 .4c5.5.8 20.8.9 27.3.2 5.8-.6 14.5-2.4 15.4-3.1l1.3-.5c17.8-4.6 22.3-17.1 8.9-24.6-2.1-1.2-2.3-1.7-.8-2.3 2.2-.9.1-2.1-4.3-2.5l-2.7-.5-2.5-.5-3.2-.5c-5.9-1.2-6.3-1.2-6.8-1q-.8.5.1 2.1l1.2 2.2c3.4 6.5 4.2 7.4 5.7 6.3 2.8-2 4.8-1.6 9.8 2 5.6 4 2 10.2-7.6 13.4a68 68 0 0 1-9.3 2.4l-3.6.6a92 92 0 0 1-32-1.6c-3.5-.8-5.1-1.4-7.9-2.7-10.9-5-6.7-13.8 8.2-16.9 3.6-.8 3.6-1.8-.1-4.1l-3.2-2c-3.2-2.1-3.7-2.3-6.2-1.9m21.3 39.2c-.5.4-.5.4-.6 5.9l-.5 12-.4 11.5-.1 5.1.6.5.6.6 6.7-.1 6.8-.1.5-.5c.4-.5.4-.7.4-3.6a353 353 0 0 0-1.5-31.3c-.6-.6-11.8-.6-12.5 0"/>
  <path fill="#d71760" d="M351.4 124.9a138 138 0 0 0-21.7 3.1 145 145 0 0 0-21.9 5.7c-3.2 1-3.8 1.6-3.2 3.2.1.3.4 1.7.5 3l.5 3.3c.7 3.5.7 23.1-.1 26.3l-.4 2.5-.6 3.4-.5 2.7-.5 2-.6 2.4a109 109 0 0 1-12.7 28.4 120 120 0 0 1-19.2 21.4c-9 7.8-10.1 8.6-24.4 18l-10 6.9-2.2 1.6c-6.5 4.4-17.6 15-22.1 21.3a82 82 0 0 0-5 7.3l-1.7 2.6a97 97 0 0 0-10.6 28.8l-.5 2.4c-.9 3.7-2.1 21-1.6 23.1.2 1 7.9 1.4 11.4.5 1.3-.3 6.1-.8 6.8-.7.3.1 2-.1 3.6-.4l4.4-.6c1.9-.2 9.8-1.8 11.9-2.4l6.4-1.4 2.5-.6c.7-.3 1.6-.5 1.8-.5l1.2-.3 4.4-1.4 3.1-1 4.2-1.4a37 37 0 0 0 5.9-2.2 155 155 0 0 0 42.1-25l4.3-4 4.4-4.2c1.7-1.4 9.2-9.5 10.1-10.7.1-.3 1.3-1.8 2.5-3.3a60 60 0 0 0 4.9-6.6l1.7-2.7c.5-.9 1.4-2.4 2.1-3.3q1.8-2.4 4.7-8.2l1.2-2.3c.4-.5 3.4-6.6 3.7-7.5l1.4-3.1 1.9-4.3 1.2-3.3.5-1.5.8-1.9 1.1-2.9.6-2 .5-1.6.6-2 .9-2.8 1-3.2.7-2.7a34 34 0 0 1 1.8-7.6l.4-2a90 90 0 0 0 2.1-11.3c.2-.7.4-2.4.5-4 .1-1.5.4-3.1.5-3.7.2-.5.5-3.1.7-5.8l.6-6.5c.7-5.6 1.2-21.2.8-29.7s-.8-16.3-1-18.1l-.5-4.5c-.5-5-1-5.3-7.9-4.7"/>
</svg>`;

const LAYER: Record<PartKey, { depth: number; z: number }> = {
  petalTL: { depth: 0.24, z: -0.05 },
  petalTR: { depth: 0.24, z: -0.05 },
  petalBL: { depth: 0.28, z: 0.04 },
  petalBR: { depth: 0.28, z: 0.04 },
  arrow: { depth: 0.34, z: 0 },
};

const PATTERN_ALPHA: Record<Exclude<PartKey, 'arrow'>, number> = {
  petalTL: 0.64,
  petalTR: 0.58,
  petalBL: 0.58,
  petalBR: 0.56,
};

function makePetalTexture(img: HTMLImageElement, baseColor: string, alpha: number): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, 0, 0);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeBumpTexture(img: HTMLImageElement): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  }
  const tex = new CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function shapeSpan(shape: Shape): number {
  const pts = shape.getPoints(6);
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
}

interface LotusPiece {
  key: string;
  part: PartKey;
  geometry: ExtrudeGeometry;
  z: number;
}

/** Sculpted 3D lotus logo standing behind the letters on the disc, textured from the official emblem and gently rotating. */
export function LotusEmblem({ colors, active = true }: LotusEmblemProps) {
  const spinRef = useRef<Group | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const [patternImg, setPatternImg] = useState<HTMLImageElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setPatternImg(img);
        invalidate();
      }
    };
    img.src = '/brand/lotus-pattern.png';
    return () => {
      cancelled = true;
    };
  }, [invalidate]);

  useFrame((_, delta) => {
    if (!active || reducedMotion || !spinRef.current) return;
    spinRef.current.rotation.y += Math.min(delta, 0.05) * LOTUS_SPIN_SPEED;
  });

  const { pieces, centerX, bottomY, scale, halfWidth, halfHeight } = useMemo(() => {
    const data = new SVGLoader().parse(LOTUS_SVG);
    const entries: Array<{ part: PartKey; shape: Shape }> = [];

    for (const svgPath of data.paths) {
      const fill = ((svgPath.userData?.style as { fill?: string } | undefined)?.fill ?? '').toLowerCase();
      const shapes = SVGLoader.createShapes(svgPath);
      if (fill === '#029fdc') {
        shapes.forEach((shape) => entries.push({ part: 'petalTR', shape }));
      } else if (fill === '#012452') {
        shapes.forEach((shape) => entries.push({ part: 'petalTL', shape }));
      } else if (fill === '#d71760') {
        shapes.forEach((shape) => entries.push({ part: 'petalBR', shape }));
      } else if (fill === '#00629b') {
        // The largest shape is the bottom-left petal; the remaining three form the IEEE arrow.
        let largest = 0;
        let maxArea = -1;
        shapes.forEach((shape, i) => {
          const area = shapeSpan(shape);
          if (area > maxArea) {
            maxArea = area;
            largest = i;
          }
        });
        shapes.forEach((shape, i) =>
          entries.push({ part: i === largest ? 'petalBL' : 'arrow', shape }),
        );
      }
    }

    // Measure SVG bounds with Y flipped up so the bottom sits flush on the disc.
    const roughBox = new Box3();
    const corner = new Vector3();
    for (const { shape } of entries) {
      for (const p of shape.getPoints(10)) {
        roughBox.expandByPoint(corner.set(p.x, -p.y, 0));
      }
    }
    const svgWidth = roughBox.max.x - roughBox.min.x;
    const svgHeight = roughBox.max.y - roughBox.min.y;
    const svgMinX = roughBox.min.x;
    const svgMinY = -roughBox.max.y;
    const s = LOTUS_HEIGHT / svgHeight;

    const built: LotusPiece[] = entries.map(({ part, shape }, index) => {
      const { depth, z } = LAYER[part];
      const geometry = new ExtrudeGeometry(shape, {
        depth: depth / s,
        bevelEnabled: true,
        bevelThickness: 0.032 / s,
        bevelSize: 0.022 / s,
        bevelSegments: 3,
        curveSegments: 12,
      });
      // Map front and back caps 1-to-1 across the full lotus bounding box so the official petal artwork fits cleanly.
      const posAttr = geometry.attributes.position;
      const uvAttr = geometry.attributes.uv;
      if (uvAttr) {
        for (let i = 0; i < posAttr.count; i++) {
          const px = posAttr.getX(i);
          const py = posAttr.getY(i);
          uvAttr.setXY(i, (px - svgMinX) / svgWidth, 1 - (py - svgMinY) / svgHeight);
        }
        uvAttr.needsUpdate = true;
      }
      // Centre thickness around z = 0 before layering each part.
      geometry.translate(0, 0, -depth / (2 * s));
      geometry.computeVertexNormals();
      return { key: `${part}-${index}`, part, geometry, z };
    });

    return {
      pieces: built,
      centerX: (roughBox.min.x + roughBox.max.x) / 2,
      bottomY: roughBox.min.y,
      scale: s,
      halfWidth: (svgWidth * s) / 2,
      halfHeight: LOTUS_HEIGHT / 2,
    };
  }, []);

  const { partMaterials, disposeResources } = useMemo(() => {
    const textures: CanvasTexture[] = [];
    const mats: Material[] = [];
    const bumpTex = patternImg ? makeBumpTexture(patternImg) : null;
    if (bumpTex) textures.push(bumpTex);

    const makePetalPair = (part: Exclude<PartKey, 'arrow'>): Material[] => {
      const sideMat = new MeshStandardMaterial({
        color: colors[part],
        roughness: 0.34,
        metalness: 0.36,
      });
      mats.push(sideMat);

      if (!patternImg || !bumpTex) {
        return [sideMat, sideMat];
      }
      const mapTex = makePetalTexture(patternImg, colors[part], PATTERN_ALPHA[part]);
      textures.push(mapTex);
      const capMat = new MeshStandardMaterial({
        color: '#ffffff',
        map: mapTex,
        bumpMap: bumpTex,
        bumpScale: 0.055,
        roughness: 0.34,
        metalness: 0.3,
      });
      mats.push(capMat);
      return [capMat, sideMat];
    };

    const arrowMat = new MeshStandardMaterial({
      color: colors.arrow,
      roughness: 0.3,
      metalness: 0.42,
    });
    mats.push(arrowMat);

    const map: Record<PartKey, Material | Material[]> = {
      petalTL: makePetalPair('petalTL'),
      petalTR: makePetalPair('petalTR'),
      petalBL: makePetalPair('petalBL'),
      petalBR: makePetalPair('petalBR'),
      arrow: arrowMat,
    };

    return {
      partMaterials: map,
      disposeResources: () => {
        textures.forEach((t) => t.dispose());
        mats.forEach((m) => m.dispose());
      },
    };
  }, [colors, patternImg]);

  useEffect(() => {
    return () => disposeResources();
  }, [disposeResources]);

  useEffect(() => {
    return () => {
      pieces.forEach((piece) => piece.geometry.dispose());
    };
  }, [pieces]);

  return (
    <group position={[0, LOTUS_BASE_Y, LOTUS_Z]}>
      <group ref={spinRef}>
        {pieces.map(({ key, part, geometry, z }) => (
          <mesh
            key={key}
            geometry={geometry}
            material={partMaterials[part]}
            position={[-centerX * scale, -bottomY * scale, z]}
            scale={[scale, -scale, scale]}
            castShadow
            receiveShadow
          />
        ))}
      </group>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider
          args={[halfHeight * 0.95, halfWidth * 0.55]}
          position={[0, halfHeight, 0]}
          friction={FRICTION}
          restitution={0}
        />
      </RigidBody>
    </group>
  );
}
