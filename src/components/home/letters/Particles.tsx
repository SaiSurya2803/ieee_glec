'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { WebGLProgramParametersWithUniforms } from 'three';

interface ParticlesProps {
  /** Up or down, in scene units. */
  shift: number;
  count: number;
  color: string;
  opacity: number;
  size: number;
}

const LAYERS = 8;

const spread = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/** Points in thin wavy layers, like a flag, that fill the space behind and above the letters. */
function scatter(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const x = (Math.random() * 2 - 1) * 17;
    const z = -9 + spread() * 4;
    const layer = Math.floor(Math.random() * LAYERS) * 0.3;
    const y = 3.6 + layer + 1.1 * Math.sin(x * 0.32 + z * 0.3 + layer * 0.3) + spread() * 0.04;
    positions.set([x, y, z], index * 3);
  }
  return positions;
}

export function Particles({ shift, count, color, opacity, size }: ParticlesProps) {
  const positions = useMemo(() => scatter(count), [count]);
  const time = useRef({ value: 0 });

  useFrame((_, delta) => {
    time.current.value += Math.min(delta, 0.05);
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
    <points position-y={shift} frustumCulled={false}>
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
