'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import { BufferGeometry, Vector3, type LineLoop } from 'three';
import { BOUNCE, FRICTION, PLATFORM_RADIUS, PLATFORM_THICKNESS, RING_RADII } from './tuning';

function Ring({ radius, color, dashed }: { radius: number; color: string; dashed?: boolean }) {
  const ref = useRef<LineLoop | null>(null);
  const geometry = useMemo(() => {
    const points = Array.from({ length: 240 }, (_, index) => {
      const angle = (index / 240) * Math.PI * 2;
      return new Vector3(Math.cos(angle) * radius, 0.008, Math.sin(angle) * radius);
    });
    return new BufferGeometry().setFromPoints(points);
  }, [radius]);

  // Dashes need to know how far along the line each point is.
  useLayoutEffect(() => {
    ref.current?.computeLineDistances();
  }, [geometry]);

  return (
    <lineLoop ref={ref} geometry={geometry}>
      {dashed ? (
        <lineDashedMaterial color={color} dashSize={0.06} gapSize={0.2} transparent opacity={0.8} />
      ) : (
        <lineBasicMaterial color={color} />
      )}
    </lineLoop>
  );
}

interface PlatformProps {
  color: string;
  sideColor: string;
  ringColor: string;
  rimColor: string;
}

/** The round disc that the letters stand on, with a bright line around its edge. */
export function Platform({ color, sideColor, ringColor, rimColor }: PlatformProps) {
  return (
    <>
      {/* Lambert ignores the lamps that the silver reflects, which would turn the disc grey. */}
      <mesh position={[0, -PLATFORM_THICKNESS / 2, 0]} receiveShadow>
        <cylinderGeometry args={[PLATFORM_RADIUS, PLATFORM_RADIUS, PLATFORM_THICKNESS, 160]} />
        <meshLambertMaterial attach="material-0" color={sideColor} />
        <meshLambertMaterial attach="material-1" color={color} />
        <meshLambertMaterial attach="material-2" color={sideColor} />
      </mesh>
      {RING_RADII.map((radius) => (
        <Ring key={radius} radius={radius} color={ringColor} dashed />
      ))}
      <Ring radius={PLATFORM_RADIUS} color={rimColor} />

      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider
          args={[PLATFORM_THICKNESS / 2, PLATFORM_RADIUS]}
          position={[0, -PLATFORM_THICKNESS / 2, 0]}
          friction={FRICTION}
          restitution={BOUNCE}
        />
      </RigidBody>
    </>
  );
}
