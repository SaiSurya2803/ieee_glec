'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody, useRapier } from '@react-three/rapier';
import { BufferGeometry, Vector3, type LineLoop } from 'three';
import { BOUNCE, FRICTION, PLATFORM_RADIUS, PLATFORM_THICKNESS, RING_RADII } from './tuning';

const RIM_PARTS = 32;
/** Higher than any throw can reach. */
const RIM_HEIGHT = 40;
const RIM_THICKNESS = 2;

function Ring({ radius, color, solid }: { radius: number; color: string; solid?: boolean }) {
  const ref = useRef<LineLoop | null>(null);
  const geometry = useMemo(() => {
    const points = Array.from({ length: 200 }, (_, index) => {
      const angle = (index / 200) * Math.PI * 2;
      return new Vector3(Math.cos(angle) * radius, 0.006, Math.sin(angle) * radius);
    });
    return new BufferGeometry().setFromPoints(points);
  }, [radius]);

  // Dashes need to know how far along the line each point is.
  useLayoutEffect(() => {
    ref.current?.computeLineDistances();
  }, [geometry]);

  return (
    <lineLoop ref={ref} geometry={geometry}>
      {solid ? (
        <lineBasicMaterial color={color} />
      ) : (
        <lineDashedMaterial color={color} dashSize={0.05} gapSize={0.14} transparent opacity={0.8} />
      )}
    </lineLoop>
  );
}

interface PlatformProps {
  color: string;
  sideColor: string;
  rimColor: string;
  ringColor: string;
}

/** The round stage with its rings, and the invisible rim that keeps the letters on it. */
export function Platform({ color, sideColor, rimColor, ringColor }: PlatformProps) {
  const { rapier } = useRapier();
  const rimDistance = PLATFORM_RADIUS + RIM_THICKNESS / 2;
  const rimHalfWidth = Math.tan(Math.PI / RIM_PARTS) * (PLATFORM_RADIUS + RIM_THICKNESS);

  return (
    <>
      <mesh position={[0, -PLATFORM_THICKNESS / 2, 0]} receiveShadow>
        <cylinderGeometry args={[PLATFORM_RADIUS, PLATFORM_RADIUS, PLATFORM_THICKNESS, 160]} />
        <meshStandardMaterial attach="material-0" color={sideColor} roughness={0.55} metalness={0.4} />
        <meshLambertMaterial attach="material-1" color={color} />
        <meshStandardMaterial attach="material-2" color={sideColor} />
      </mesh>
      <Ring radius={PLATFORM_RADIUS} color={rimColor} solid />
      {RING_RADII.map((radius) => (
        <Ring key={radius} radius={radius} color={ringColor} />
      ))}

      <RigidBody type="fixed" colliders={false}>
        {/* Thicker than it looks, so that a letter pushed down hard cannot pass through. */}
        <CylinderCollider
          args={[1, PLATFORM_RADIUS + RIM_THICKNESS]}
          position={[0, -1, 0]}
          friction={FRICTION}
          restitution={BOUNCE}
        />
        {Array.from({ length: RIM_PARTS }, (_, index) => {
          const angle = (index / RIM_PARTS) * Math.PI * 2;
          return (
            <CuboidCollider
              key={index}
              args={[rimHalfWidth, RIM_HEIGHT / 2, RIM_THICKNESS / 2]}
              position={[
                Math.sin(angle) * rimDistance,
                RIM_HEIGHT / 2,
                Math.cos(angle) * rimDistance,
              ]}
              rotation={[0, angle, 0]}
              // Slippery, so that letters slide down it instead of hanging in the air.
              friction={0}
              frictionCombineRule={rapier.CoefficientCombineRule.Min}
              restitution={0.2}
            />
          );
        })}
      </RigidBody>
    </>
  );
}
