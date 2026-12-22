'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type Ref, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useFont } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { PerspectiveCamera, Vector3 } from 'three';
import type { Theme } from '@/components/providers/ThemeProvider';
import { timeFirstFrames } from '../scene-support';
import { layoutWord } from './layout';
import { Letters, type LettersHandle } from './Letters';
import { Platform } from './Platform';
import { makeReflections } from './silver';
import { controlsHeight, stageBox } from './stage-box';
import { CAMERA_TILT, COLORS, FIELD_OF_VIEW, GRAVITY } from './tuning';

export interface LettersSceneProps {
  lettersRef: Ref<LettersHandle>;
  /** Hears the pointer, because the canvas itself lets it through to the map. */
  areaRef: RefObject<HTMLElement | null>;
  /** A ring that stands in for the pointer when a letter moves by itself. */
  ghostRef: RefObject<HTMLElement | null>;
  fontUrl: string;
  theme: Theme;
  /** False while nobody can see the letters. They then stand still and ignore the pointer. */
  active: boolean;
  /** Lets one letter lift by itself now and then, to show that they can be moved. */
  demo: boolean;
  onReady: () => void;
  /** The device drew the first frames too slowly. */
  onSlow: () => void;
}

const LOOK_FROM = new Vector3(0, Math.sin(CAMERA_TILT), Math.cos(CAMERA_TILT));
/** Drawn one after another at the start, to see whether the device can keep up. */
const FIRST_FRAMES = 32;

function Stage({
  lettersRef,
  areaRef,
  ghostRef,
  fontUrl,
  theme,
  active,
  demo,
  onReady,
  onSlow,
  small,
}: LettersSceneProps & { small: boolean }) {
  const font = useFont(fontUrl);
  const word = useMemo(() => layoutWord(font), [font]);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const renderer = useThree((state) => state.gl);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const framesLeft = useRef(FIRST_FRAMES);
  const timed = useRef(false);
  const colors = COLORS[theme];

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const { middle, distance } = stageBox(width, height, controlsHeight(width, height));
    camera.position.copy(LOOK_FROM).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    // The camera looks at the middle of the stage. This moves it down the screen, and updates
    // the projection too.
    camera.setViewOffset(width, height, 0, height / 2 - middle, width, height);
    invalidate();
  }, [camera, width, height, invalidate]);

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

  useEffect(() => invalidate(), [theme, active, invalidate]);

  useEffect(() => {
    if (!active || timed.current) return;
    return timeFirstFrames((slow) => {
      timed.current = true;
      if (slow) onSlow();
    });
  }, [active, onSlow]);

  useFrame(() => {
    if (framesLeft.current <= 0) return;
    framesLeft.current -= 1;
    invalidate();
  });

  const shadowSize = small ? 1024 : 2048;

  return (
    <>
      <hemisphereLight args={['#ffffff', colors.ground, 0.7]} />
      <directionalLight
        position={[-6, 11, 9]}
        intensity={colors.light}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-11, 11, 11, -11, 1, 34]} />
      </directionalLight>

      <Platform
        color={colors.platform}
        sideColor={colors.side}
        rimColor={colors.rim}
        ringColor={colors.ring}
      />
      <Letters
        ref={lettersRef}
        areaRef={areaRef}
        ghostRef={ghostRef}
        fontUrl={fontUrl}
        word={word}
        color={colors.letter}
        active={active}
        demo={demo}
      />
    </>
  );
}

/** Draws only while something moves, so that the letters cost nothing while the map travels. */
export default function LettersScene(props: LettersSceneProps) {
  const [small] = useState(
    () => window.matchMedia('(max-width: 767px), (hover: none)').matches,
  );

  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, small ? 1.75 : 2]}
      frameloop="demand"
      camera={{ fov: FIELD_OF_VIEW, near: 0.5, far: 160 }}
      resize={{ scroll: false }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <Physics gravity={[0, GRAVITY, 0]} paused={!props.active}>
          <Stage {...props} small={small} />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
