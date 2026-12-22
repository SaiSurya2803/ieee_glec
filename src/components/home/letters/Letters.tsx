'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text3D } from '@react-three/drei';
import {
  CuboidCollider,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  useRapier,
  type RapierRigidBody,
} from '@react-three/rapier';
import { Plane, Quaternion, Raycaster, Vector2, Vector3, type Intersection, type Mesh } from 'three';
import type { WordLayout } from './layout';
import {
  BEVEL_SIZE,
  BEVEL_THICKNESS,
  BOUNCE,
  FRICTION,
  HAND_SPEED,
  KNOCK_COOLDOWN_MS,
  KNOCK_MAX_POWER,
  KNOCK_MIN_POWER,
  KNOCK_MIN_SPEED,
  KNOCK_NORMAL_SPEED,
  LETTER_DEPTH,
  LETTER_GLOW,
  MAX_SPEED,
  MAX_SPIN,
  PLATFORM_RADIUS,
  SPIN_DAMPING,
  SPIN_DAMPING_HELD,
  TAP_MS,
  TAP_PIXELS,
} from './tuning';

export interface LettersHandle {
  /** Knocks the letters one after another, for visitors without a pointer. */
  knockNext: () => void;
}

interface LettersProps {
  ref?: Ref<LettersHandle>;
  fontUrl: string;
  word: WordLayout;
  color: string;
  /** False while the scene is paused, when it must ignore the pointer. */
  active: boolean;
}

interface Drag {
  index: number;
  pointerId: number;
  /** An invisible body that follows the pointer. The letter hangs from it. */
  hand: RapierRigidBody;
  target: Vector3;
  startX: number;
  startY: number;
  startedAt: number;
}

const UP = new Vector3(0, 1, 0);
/** How far apart to look for letters along a fast swipe, so that it cannot skip one. */
const SWIPE_STEP_PIXELS = 10;
const MAX_SWIPE_STEPS = 30;
/** The hand stays this far inside the rim, or it would pull a held letter through. */
const HAND_RADIUS = PLATFORM_RADIUS - 0.8;
const HAND_MIN_HEIGHT = 0.2;
const HAND_MAX_HEIGHT = 7;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function Letters({ ref, fontUrl, word, color, active }: LettersProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const renderer = useThree((state) => state.gl);
  const { world, rapier } = useRapier();
  const bodies = useRef<Array<RapierRigidBody | null>>([]);
  const meshes = useRef<Array<Mesh | null>>([]);
  const dragRef = useRef<Drag | null>(null);
  const activeRef = useRef(active);
  const pushRef = useRef<(index: number, point: Vector3, direction: Vector3, power: number) => void>(
    () => {},
  );
  const nextRef = useRef(0);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const lastKnock: number[] = [];
    const plane = new Plane();
    const planeHit = new Vector3();
    let previous: { x: number; y: number; time: number } | null = null;

    const aim = (clientX: number, clientY: number) => {
      const box = canvas.getBoundingClientRect();
      pointer.set(
        ((clientX - box.left) / box.width) * 2 - 1,
        -((clientY - box.top) / box.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
    };

    const pick = (clientX: number, clientY: number): Intersection | null => {
      aim(clientX, clientY);
      const targets = meshes.current.filter((mesh): mesh is Mesh => mesh !== null);
      return raycaster.intersectObjects(targets, false)[0] ?? null;
    };

    const push = (index: number, point: Vector3, direction: Vector3, power: number) => {
      const body = bodies.current[index];
      const now = performance.now();
      if (!body || now - (lastKnock[index] ?? -Infinity) < KNOCK_COOLDOWN_MS) return;
      lastKnock[index] = now;
      const strength = (4.5 + Math.random() * 1.5) * power;
      body.applyImpulseAtPoint(
        { x: direction.x * strength, y: 1.2 * power, z: direction.z * strength },
        point,
        true,
      );
    };
    pushRef.current = push;

    /** `sideways` runs from -1 (left) to 1 (right) as seen on screen. */
    const knock = (hit: Intersection, sideways: number, power: number) => {
      const forward = raycaster.ray.direction.clone().setY(0);
      if (forward.lengthSq() < 1e-4) forward.set(0, 0, -1);
      forward.normalize();
      const right = new Vector3().crossVectors(forward, UP).normalize();
      forward.addScaledVector(right, sideways * 1.3).normalize();
      push(hit.object.userData.index as number, hit.point, forward, power);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (dragRef.current || !activeRef.current || event.button !== 0) return;
      const hit = pick(event.clientX, event.clientY);
      if (!hit) return;
      const index = hit.object.userData.index as number;
      const body = bodies.current[index];
      if (!body) return;

      const { x, y, z } = body.translation();
      const turn = body.rotation();
      const grip = hit.point
        .clone()
        .sub(new Vector3(x, y, z))
        .applyQuaternion(new Quaternion(turn.x, turn.y, turn.z, turn.w).invert());
      const hand = world.createRigidBody(
        rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(
          hit.point.x,
          hit.point.y,
          hit.point.z,
        ),
      );
      world.createImpulseJoint(
        rapier.JointData.spherical({ x: 0, y: 0, z: 0 }, grip),
        hand,
        body,
        true,
      );
      body.setAngularDamping(SPIN_DAMPING_HELD);
      plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new Vector3()).negate(), hit.point);

      dragRef.current = {
        index,
        pointerId: event.pointerId,
        hand,
        target: hit.point.clone(),
        startX: event.clientX,
        startY: event.clientY,
        startedAt: performance.now(),
      };
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // The pointer has already gone. Its pointerup or pointercancel still arrives.
      }
      canvas.style.cursor = 'grabbing';
    };

    const moveHand = (drag: Drag, event: PointerEvent) => {
      aim(event.clientX, event.clientY);
      if (!raycaster.ray.intersectPlane(plane, planeHit)) return;
      const reach = Math.hypot(planeHit.x, planeHit.z);
      const pull = reach > HAND_RADIUS ? HAND_RADIUS / reach : 1;
      drag.target.set(
        planeHit.x * pull,
        clamp(planeHit.y, HAND_MIN_HEIGHT, HAND_MAX_HEIGHT),
        planeHit.z * pull,
      );
    };

    /** Knocks every letter the pointer crossed since its last position, if it was fast. */
    const swipe = (event: PointerEvent) => {
      const from = previous;
      previous = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      if (!from) return;
      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;
      const elapsed = Math.max(1, event.timeStamp - from.time);
      const distance = Math.hypot(dx, dy);
      const speed = distance / elapsed;
      if (speed < KNOCK_MIN_SPEED) return;
      // An upward or downward swipe on a touchscreen is the visitor scrolling the page.
      if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return;

      const power = clamp(speed / KNOCK_NORMAL_SPEED, KNOCK_MIN_POWER, KNOCK_MAX_POWER);
      const sideways = clamp(dx / elapsed / KNOCK_NORMAL_SPEED, -1, 1);
      const steps = clamp(Math.ceil(distance / SWIPE_STEP_PIXELS), 1, MAX_SWIPE_STEPS);
      for (let step = 1; step <= steps; step += 1) {
        const hit = pick(from.x + (dx * step) / steps, from.y + (dy * step) / steps);
        if (hit) knock(hit, sideways, power);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (drag) {
        if (event.pointerId === drag.pointerId) moveHand(drag, event);
        return;
      }
      if (!activeRef.current) return;
      swipe(event);
      if (event.pointerType !== 'touch') {
        canvas.style.cursor = pick(event.clientX, event.clientY) ? 'grab' : '';
      }
    };

    const onRelease = (event: PointerEvent) => {
      previous = null;
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      // Removing the hand removes its joint too. The letter keeps the speed it had.
      world.removeRigidBody(drag.hand);
      bodies.current[drag.index]?.setAngularDamping(SPIN_DAMPING);
      canvas.style.cursor = '';
      const moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      const tapped = performance.now() - drag.startedAt < TAP_MS && moved < TAP_PIXELS;
      if (event.type !== 'pointerup' || !tapped) return;
      const hit = pick(event.clientX, event.clientY);
      if (hit) knock(hit, 0, 1);
    };

    const onPointerLeave = () => {
      previous = null;
      if (!dragRef.current) canvas.style.cursor = '';
    };

    // pointerdown fires first, so a letter under the finger is already held here. Only then is
    // scrolling blocked; a touch on empty space still scrolls the page.
    const onTouch = (event: TouchEvent) => {
      if (dragRef.current && event.cancelable) event.preventDefault();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onRelease);
    canvas.addEventListener('pointercancel', onRelease);
    canvas.addEventListener('lostpointercapture', onRelease);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('touchstart', onTouch, { passive: false });
    canvas.addEventListener('touchmove', onTouch, { passive: false });
    return () => {
      // The physics world may already be gone, and it takes the hand with it.
      dragRef.current = null;
      pushRef.current = () => {};
      canvas.style.cursor = '';
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onRelease);
      canvas.removeEventListener('pointercancel', onRelease);
      canvas.removeEventListener('lostpointercapture', onRelease);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('touchstart', onTouch);
      canvas.removeEventListener('touchmove', onTouch);
    };
  }, [camera, canvas, rapier, world]);

  useImperativeHandle(
    ref,
    () => ({
      knockNext: () => {
        const index = nextRef.current % word.letters.length;
        nextRef.current = index + 1;
        const body = bodies.current[index];
        if (!body) return;
        const { x, y, z } = body.translation();
        pushRef.current(index, new Vector3(x, y + 0.5, z), new Vector3(0, 0, -1), 1);
      },
    }),
    [word],
  );

  useBeforePhysicsStep((stepWorld) => {
    const drag = dragRef.current;
    if (drag) {
      const at = drag.hand.translation();
      const next = new Vector3(at.x, at.y, at.z);
      const gap = drag.target.clone().sub(next);
      next.add(gap.clampLength(0, HAND_SPEED * stepWorld.timestep));
      drag.hand.setNextKinematicTranslation(next);
      bodies.current[drag.index]?.wakeUp();
    }
  });

  useAfterPhysicsStep(() => {
    for (const body of bodies.current) {
      if (!body || body.isSleeping()) continue;

      const speed = body.linvel();
      const pace = Math.hypot(speed.x, speed.y, speed.z);
      if (pace > MAX_SPEED) {
        const slow = MAX_SPEED / pace;
        body.setLinvel({ x: speed.x * slow, y: speed.y * slow, z: speed.z * slow }, true);
      }
      const spin = body.angvel();
      const turning = Math.hypot(spin.x, spin.y, spin.z);
      if (turning > MAX_SPIN) {
        const slow = MAX_SPIN / turning;
        body.setAngvel({ x: spin.x * slow, y: spin.y * slow, z: spin.z * slow }, true);
      }

      // The rim stops every letter. This is the safety net if one is ever squeezed past it.
      const at = body.translation();
      const reach = Math.hypot(at.x, at.z);
      if (reach > PLATFORM_RADIUS || at.y < -0.5) {
        const pull = Math.min(1, (PLATFORM_RADIUS - 1.5) / Math.max(reach, 0.001));
        body.setTranslation({ x: at.x * pull, y: Math.max(1.2, at.y), z: at.z * pull }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
    }
  });

  // Shadows only change while a letter moves, so do not redraw them for the particles alone.
  const stillFrames = useRef(0);
  useFrame(() => {
    const moving = bodies.current.some((body) => body && !body.isSleeping());
    stillFrames.current = moving || !active ? 0 : stillFrames.current + 1;
    if (stillFrames.current < 3) renderer.shadowMap.needsUpdate = true;
  });

  return word.letters.map(({ character, position, half, offset }, index) => (
    <RigidBody
      key={index}
      ref={(body) => {
        bodies.current[index] = body;
      }}
      colliders={false}
      position={position}
      angularDamping={SPIN_DAMPING}
      ccd
    >
      <CuboidCollider args={half} mass={1} friction={FRICTION} restitution={BOUNCE} />
      <Text3D
        ref={(mesh) => {
          meshes.current[index] = mesh;
        }}
        font={fontUrl}
        size={word.fontSize}
        height={LETTER_DEPTH}
        bevelEnabled
        bevelThickness={BEVEL_THICKNESS}
        bevelSize={BEVEL_SIZE}
        bevelSegments={2}
        curveSegments={12}
        position={offset}
        userData={{ index }}
        castShadow
        receiveShadow
      >
        {character}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={LETTER_GLOW}
          roughness={0.5}
          metalness={0.05}
        />
      </Text3D>
    </RigidBody>
  ));
}
