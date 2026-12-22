'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { WebGLProgramParametersWithUniforms } from 'three';

interface ParticlesProps {
  count: number;
  color: string;
  opacity: number;
  size: number;
  /** Off for reduced motion, which leaves the cloud hanging still. */
  drifting: boolean;
}

const spread = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/** Points in six thin wavy layers above and behind the letters. */
function scatter(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const x = (Math.random() * 2 - 1) * 11;
    const z = -3.2 + spread() * 2.6;
    const layer = Math.floor(Math.random() * 6) * 0.17;
    const y = 3.5 + layer + 0.45 * Math.sin(x * 0.5 + z * 0.8) + spread() * 0.06;
    positions.set([x, y, z], index * 3);
  }
  return positions;
}

export function Particles({ count, color, opacity, size, drifting }: ParticlesProps) {
  const positions = useMemo(() => scatter(count), [count]);
  const time = useRef({ value: 0 });

  useFrame((_, delta) => {
    if (drifting) time.current.value += Math.min(delta, 0.05);
  });

  // The graphics chip moves the points, so thousands of them cost the processor nothing.
  const addDrift = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.driftTime = time.current;
    shader.vertexShader = `uniform float driftTime;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `vec3 transformed = position;
      transformed.x += 0.25 * sin(driftTime * 0.15 + position.z);
      transformed.y += 0.16 * sin(driftTime * 0.7 + position.x * 0.5 + position.z * 0.9);`,
    );
  };

  return (
    <points frustumCulled={false}>
      <bufferGeometry key={count}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        opacity={opacity}
        transparent
        depthWrite={false}
        onBeforeCompile={addDrift}
      />
    </points>
  );
}
