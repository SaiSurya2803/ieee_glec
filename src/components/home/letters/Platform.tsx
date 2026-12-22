'use client';

import { CuboidCollider, CylinderCollider, RigidBody, useRapier } from '@react-three/rapier';
import { BOUNCE, FRICTION, LETTERS_FROM_Z, PLATFORM_RADIUS } from './tuning';

const RIM_PARTS = 32;
/** Higher than any throw can reach. */
const RIM_HEIGHT = 40;
const RIM_THICKNESS = 2;

/**
 * What the letters stand on. Table.tsx draws the table itself, behind the globe, so here are only
 * the shadows on it and the invisible walls: the rim, and one that keeps letters off the globe.
 */
export function Platform({ shadow }: { shadow: number }) {
  const { rapier } = useRapier();
  const rimDistance = PLATFORM_RADIUS + RIM_THICKNESS / 2;
  const rimHalfWidth = Math.tan(Math.PI / RIM_PARTS) * (PLATFORM_RADIUS + RIM_THICKNESS);
  const wall = {
    // Slippery, so that letters slide down it instead of hanging in the air.
    friction: 0,
    frictionCombineRule: rapier.CoefficientCombineRule.Min,
    restitution: 0.2,
  };

  return (
    <>
      {/* The front half, because the globe covers the rest */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[PLATFORM_RADIUS, 80, Math.PI, Math.PI]} />
        <shadowMaterial transparent opacity={shadow} />
      </mesh>

      <RigidBody type="fixed" colliders={false}>
        {/* Thicker than it looks, so that a letter pushed down hard cannot pass through. */}
        <CylinderCollider
          args={[1, PLATFORM_RADIUS + RIM_THICKNESS]}
          position={[0, -1, 0]}
          friction={FRICTION}
          restitution={BOUNCE}
        />
        <CuboidCollider
          args={[PLATFORM_RADIUS, RIM_HEIGHT / 2, RIM_THICKNESS / 2]}
          position={[0, RIM_HEIGHT / 2, LETTERS_FROM_Z - RIM_THICKNESS / 2]}
          {...wall}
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
              {...wall}
            />
          );
        })}
      </RigidBody>
    </>
  );
}
