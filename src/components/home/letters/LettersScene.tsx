'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type Ref, type RefObject } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor, useFont } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import type { Theme } from '@/components/providers/ThemeProvider';
import { layoutWord } from './layout';
import { Letters, type LettersHandle } from './Letters';
import { Particles } from './Particles';
import { Platform } from './Platform';
import { makeReflections } from './silver';
import { timeFirstFrames } from '../scene-support';
import { COLORS, GRAVITY, PARTICLES_DESKTOP, PARTICLES_MOBILE } from './tuning';

export interface LettersSceneProps {
  lettersRef: Ref<LettersHandle>;
  /** Hears the pointer for the letters. */
  areaRef: RefObject<HTMLElement | null>;
  /** A ring that stands in for the pointer when a letter moves by itself. */
  ghostRef: RefObject<HTMLElement | null>;
  fontUrl: string;
  theme: Theme;
  /** Width of the section list, which covers the right edge of wide screens. */
  railWidth: number;
  /** Runs the physics and renders every frame. Otherwise it holds the last picture. */
  active: boolean;
  onReady: () => void;
  /** The device drew the first frames too slowly. */
  onSlow: () => void;
}

const FIELD_OF_VIEW = 35;
const LOOK_AT = new Vector3(0, 1.1, 0);
const LOOK_FROM = new Vector3(0, 0.34, 1).normalize();
const NEAREST_CAMERA = 13;

type StageProps = Omit<LettersSceneProps, 'onSlow'> & { small: boolean };

function Stage({ lettersRef, areaRef, ghostRef, fontUrl, theme, railWidth, active, small, onReady }: StageProps) {
  const font = useFont(fontUrl);
  const word = useMemo(() => layoutWord(font), [font]);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const renderer = useThree((state) => state.gl);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const colors = COLORS[theme];

  // Step back until the whole word, in the middle of the screen, fits beside the section list.
  const half = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
  const distance = Math.max(NEAREST_CAMERA, ((word.width / 2) * 1.18) / (half * ((width - railWidth * 1.7) / height)));

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.position.copy(LOOK_AT).addScaledVector(LOOK_FROM, distance);
    camera.lookAt(LOOK_AT);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, distance, width, height, invalidate]);

  useLayoutEffect(() => {
    const { texture, dispose } = makeReflections(renderer);
    scene.environment = texture;
    invalidate();
    return () => {
      scene.environment = null;
      dispose();
    };
  }, [renderer, scene, invalidate]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(onReady);
    return () => window.cancelAnimationFrame(frame);
  }, [onReady]);

  const shadowSize = small ? 1024 : 2048;

  return (
    <>
      <color attach="background" args={[colors.background]} />
      {/* The fog moves back with the camera, or it would hide the letters on a phone. */}
      <fog attach="fog" args={[colors.background, distance + 7, distance + 31]} />
      <hemisphereLight args={['#ffffff', colors.ground, 0.9]} />
      <directionalLight
        position={[-5, 11, 8]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-13, 13, 13, -13, 1, 40]} />
      </directionalLight>
      <directionalLight position={[6, 5, -7]} intensity={0.6} />

      <Platform color={colors.platform} ringColor={colors.ring} />
      <Letters
        ref={lettersRef}
        areaRef={areaRef}
        ghostRef={ghostRef}
        fontUrl={fontUrl}
        word={word}
        color={colors.letter}
        active={active}
        demo={active}
      />
      <Particles
        count={small ? PARTICLES_MOBILE : PARTICLES_DESKTOP}
        color={colors.particle}
        opacity={colors.particleOpacity}
        size={0.045 * Math.sqrt(distance / NEAREST_CAMERA)}
      />
    </>
  );
}

export default function LettersScene({ onSlow, ...stage }: LettersSceneProps) {
  const { active } = stage;
  const timed = useRef(false);
  const [small] = useState(
    () => window.matchMedia('(max-width: 767px), (hover: none)').matches,
  );
  const [maxPixelRatio, setMaxPixelRatio] = useState(2);

  useEffect(() => {
    if (!active || timed.current) return;
    return timeFirstFrames((slow) => {
      timed.current = true;
      if (slow) onSlow();
    });
  }, [active, onSlow]);

  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, maxPixelRatio]}
      frameloop={active ? 'always' : 'demand'}
      camera={{ fov: FIELD_OF_VIEW, near: 0.1, far: 120 }}
      resize={{ scroll: false }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
      }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      {active && (
        <PerformanceMonitor
          onDecline={() => setMaxPixelRatio((ratio) => Math.max(1, ratio * 0.75))}
        />
      )}
      <Suspense fallback={null}>
        <Physics gravity={[0, GRAVITY, 0]} paused={!active}>
          <Stage {...stage} small={small} />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
