'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type Ref, type RefObject } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor, useFont } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { PerspectiveCamera, Vector3 } from 'three';
import type { Theme } from '@/components/providers/ThemeProvider';
import { fitCamera, type Room } from './camera-fit';
import { layoutWord } from './layout';
import { Letters, type LettersHandle } from './Letters';
import { LotusEmblem } from './LotusEmblem';
import { Particles } from './Particles';
import { Platform } from './Platform';
import { makeReflections } from './silver';
import { timeFirstFrames } from '../scene-support';
import { CAMERA_TILT, COLORS, FIELD_OF_VIEW, GRAVITY, PARTICLES_DESKTOP, PARTICLES_MOBILE } from './tuning';

export interface LettersSceneProps {
  lettersRef: Ref<LettersHandle>;
  /** Hears the pointer for the letters. */
  areaRef: RefObject<HTMLElement | null>;
  /** A ring that stands in for the pointer when a letter moves by itself. */
  ghostRef: RefObject<HTMLElement | null>;
  fontUrl: string;
  theme: Theme;
  /** The part of the screen between the header, the hint and the section list. */
  room: Room;
  /** Runs the physics and renders every frame. Otherwise it holds the last picture. */
  active: boolean;
  onReady: () => void;
  /** The device drew the first frames too slowly. */
  onSlow: () => void;
}

const LOOK_FROM = new Vector3(0, Math.sin(CAMERA_TILT), Math.cos(CAMERA_TILT));
/** The distance at which the particles have their normal size. */
const USUAL_DISTANCE = 20;

type StageProps = Omit<LettersSceneProps, 'onSlow'> & { small: boolean };

function Stage({ lettersRef, areaRef, ghostRef, fontUrl, theme, room, active, small, onReady }: StageProps) {
  const font = useFont(fontUrl);
  const word = useMemo(() => layoutWord(font), [font]);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const renderer = useThree((state) => state.gl);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const colors = COLORS[theme];

  const { distance, middle, waveShift } = useMemo(() => fitCamera(word, height, room), [word, height, room]);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.position.copy(LOOK_FROM).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    // The camera looks at the middle of the disc. This moves it up or down the screen, and
    // updates the projection too.
    camera.setViewOffset(width, height, 0, height / 2 - middle, width, height);
    invalidate();
  }, [camera, distance, middle, width, height, invalidate]);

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
        <orthographicCamera attach="shadow-camera" args={[-13, 13, 14, -13, 1, 42]} />
      </directionalLight>
      <directionalLight position={[6, 5, -7]} intensity={0.6} />

      <Platform
        color={colors.platform}
        sideColor={colors.side}
        ringColor={colors.ring}
        rimColor={colors.rim}
      />
      <LotusEmblem colors={colors.lotus} active={active} />
      <Letters
        ref={lettersRef}
        areaRef={areaRef}
        ghostRef={ghostRef}
        fontUrl={fontUrl}
        word={word}
        color={colors.letter}
        active={active}
        demo={false}
      />
      <Particles
        shift={waveShift}
        count={small ? PARTICLES_MOBILE : PARTICLES_DESKTOP}
        color={colors.particle}
        opacity={colors.particleOpacity}
        size={0.062 * Math.sqrt(distance / USUAL_DISTANCE)}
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
        <Physics
          gravity={[0, GRAVITY, 0]}
          paused={!active}
          timeStep={1 / 60}
          numSolverIterations={12}
          numInternalPgsIterations={4}
          allowedLinearError={0.002}
          contactNaturalFrequency={20}
        >
          <Stage {...stage} small={small} />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
