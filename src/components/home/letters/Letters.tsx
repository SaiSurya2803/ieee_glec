'use client';

import { useCallback, useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from 'react';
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
import { Euler, Plane, Quaternion, Raycaster, Vector2, Vector3, type Intersection, type Mesh } from 'three';
import type { WordLayout } from './layout';
import {
  BEVEL_SIZE,
  BEVEL_THICKNESS,
  BOUNCE,
  DEMO_EVERY_MS,
  DEMO_FIRST_MS,
  DEMO_LETTER,
  DEMO_SECONDS,
  DEMO_TIMES,
  FRICTION,
  HAND_SPEED,
  HOLD_MS,
  HOLD_PIXELS,
  LETTER_DEPTH,
  LINEAR_DAMPING,
  MAX_SPEED,
  MAX_SPIN,
  PLATFORM_RADIUS,
  RELEASE_SPEED,
  SPIN_DAMPING,
  SPIN_DAMPING_HELD,
  TIP_FORCE,
} from './tuning';

export interface LettersHandle {
  /** Tips the letters over one after another, for visitors without a pointer. */
  tipNext: () => void;
  /** Puts every letter back in its place. */
  standUp: () => void;
}

interface LettersProps {
  ref?: Ref<LettersHandle>;
  areaRef: RefObject<HTMLElement | null>;
  ghostRef: RefObject<HTMLElement | null>;
  fontUrl: string;
  word: WordLayout;
  color: string;
  active: boolean;
  demo: boolean;
}

interface Drag {
  index: number;
  pointerId: number;
  /** An invisible body that follows the pointer. The letter hangs from it. */
  hand: RapierRigidBody;
  target: Vector3;
}

/** A finger resting on a letter, which may still turn out to be scrolling the page. */
interface Hold {
  pointerId: number;
  x: number;
  y: number;
  timer: number;
}

/** The hand stays above the disc, so that a held letter does too. */
const HAND_RADIUS = PLATFORM_RADIUS - 0.4;
/** A letter that falls off the disc comes back once it is this far down, from this high above its place. */
const LOST_BELOW = -9;
const RETURN_HEIGHT = 1.4;
const HAND_MIN_HEIGHT = 0.2;
const HAND_MAX_HEIGHT = 7;
/** The most the demonstration lifts and tilts its letter. */
const DEMO_LIFT = 1.15;
const DEMO_TILT = -0.42;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

export function Letters({
  ref,
  areaRef,
  ghostRef,
  fontUrl,
  word,
  color,
  active,
  demo,
}: LettersProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const renderer = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const { world, rapier } = useRapier();
  const bodies = useRef<Array<RapierRigidBody | null>>([]);
  const meshes = useRef<Array<Mesh | null>>([]);
  const dragRef = useRef<Drag | null>(null);
  const activeRef = useRef(active);
  const nextRef = useRef(0);
  /** Seconds into the demonstration, or null while there is none. */
  const demoRef = useRef<number | null>(null);
  const demosLeft = useRef(DEMO_TIMES);
  const movedRef = useRef(false);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const putBack = useCallback(
    (index: number, above = 0) => {
      const body = bodies.current[index];
      if (!body) return;
      const { position, turn } = word.letters[index];
      const [x, y, z] = position;
      const upright = new Quaternion().setFromEuler(new Euler(0, turn, 0));
      body.setTranslation({ x, y: y + above, z }, true);
      body.setRotation({ x: upright.x, y: upright.y, z: upright.z, w: upright.w }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      if (above === 0) body.sleep();
    },
    [word],
  );

  // Start every letter asleep so none jitter before the visitor interacts.
  useEffect(() => {
    bodies.current.forEach((body) => body?.sleep());
  }, [word]);

  const endDemo = useCallback(() => {
    if (demoRef.current === null) return;
    demoRef.current = null;
    ghostRef.current?.style.setProperty('opacity', '0');
    bodies.current[DEMO_LETTER]?.setBodyType(rapier.RigidBodyType.Dynamic, true);
  }, [ghostRef, rapier]);

  useEffect(() => {
    if (!demo || !active) return;
    let timer = 0;
    const wait = (time: number) => {
      timer = window.setTimeout(() => {
        // Once a visitor has moved a letter there is nothing left to show.
        if (movedRef.current || demosLeft.current <= 0) return;
        demosLeft.current -= 1;
        bodies.current[DEMO_LETTER]?.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
        demoRef.current = 0;
        wait(DEMO_EVERY_MS);
      }, time);
    };
    wait(DEMO_FIRST_MS);
    return () => {
      window.clearTimeout(timer);
      if (demoRef.current === null) return;
      putBack(DEMO_LETTER);
      endDemo();
    };
  }, [demo, active, rapier, putBack, endDemo]);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const plane = new Plane();
    const planeHit = new Vector3();
    let hold: Hold | null = null;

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

    const onControl = (event: Event) =>
      event.target instanceof Element && event.target.closest('a, button') !== null;

    const setCursor = (cursor: 'grab' | 'grabbing' | '') => {
      area.style.cursor = cursor;
    };

    const lift = (pointerId: number, clientX: number, clientY: number) => {
      const hit = pick(clientX, clientY);
      if (!hit) return;
      const index = hit.object.userData.index as number;
      const body = bodies.current[index];
      if (!body) return;
      endDemo();
      movedRef.current = true;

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
      dragRef.current = { index, pointerId, hand, target: hit.point.clone() };
      try {
        area.setPointerCapture(pointerId);
      } catch {
        // The pointer has already gone. Its pointerup or pointercancel still arrives.
      }
      setCursor('grabbing');
    };

    const letGoOfHold = () => {
      if (hold) window.clearTimeout(hold.timer);
      hold = null;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!activeRef.current || event.button !== 0 || onControl(event)) return;
      if (dragRef.current || hold || !pick(event.clientX, event.clientY)) return;
      const { pointerId, clientX, clientY } = event;
      if (event.pointerType !== 'touch') {
        lift(pointerId, clientX, clientY);
        return;
      }
      const timer = window.setTimeout(() => {
        hold = null;
        lift(pointerId, clientX, clientY);
      }, HOLD_MS);
      hold = { pointerId, x: clientX, y: clientY, timer };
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

    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (drag) {
        if (event.pointerId === drag.pointerId) moveHand(drag, event);
        return;
      }
      if (hold && event.pointerId === hold.pointerId) {
        if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > HOLD_PIXELS) letGoOfHold();
        return;
      }
      if (event.pointerType === 'touch') return;
      const free = activeRef.current && !onControl(event);
      setCursor(free && pick(event.clientX, event.clientY) ? 'grab' : '');
    };

    const onRelease = (event: PointerEvent) => {
      if (hold?.pointerId === event.pointerId) letGoOfHold();
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      // Removing the hand removes its joint too.
      world.removeRigidBody(drag.hand);
      setCursor('');
      const body = bodies.current[drag.index];
      if (body) {
        body.setAngularDamping(SPIN_DAMPING);
        const { x, y, z } = body.linvel();
        const slow = Math.min(1, RELEASE_SPEED / Math.max(0.001, Math.hypot(x, y, z)));
        body.setLinvel({ x: x * slow, y: y * slow, z: z * slow }, true);
      }
    };

    const onPointerLeave = () => {
      if (!dragRef.current) setCursor('');
    };

    // Only a letter that has been lifted keeps the page from scrolling.
    const onTouchMove = (event: TouchEvent) => {
      if (dragRef.current && event.cancelable) event.preventDefault();
    };
    const onContextMenu = (event: Event) => {
      if (dragRef.current || hold) event.preventDefault();
    };

    area.addEventListener('pointerdown', onPointerDown);
    area.addEventListener('pointermove', onPointerMove);
    area.addEventListener('pointerup', onRelease);
    area.addEventListener('pointercancel', onRelease);
    area.addEventListener('lostpointercapture', onRelease);
    area.addEventListener('pointerleave', onPointerLeave);
    area.addEventListener('touchmove', onTouchMove, { passive: false });
    area.addEventListener('contextmenu', onContextMenu);
    return () => {
      // The physics world may already be gone, and it takes the hand with it.
      dragRef.current = null;
      letGoOfHold();
      setCursor('');
      area.removeEventListener('pointerdown', onPointerDown);
      area.removeEventListener('pointermove', onPointerMove);
      area.removeEventListener('pointerup', onRelease);
      area.removeEventListener('pointercancel', onRelease);
      area.removeEventListener('lostpointercapture', onRelease);
      area.removeEventListener('pointerleave', onPointerLeave);
      area.removeEventListener('touchmove', onTouchMove);
      area.removeEventListener('contextmenu', onContextMenu);
    };
  }, [areaRef, camera, canvas, endDemo, rapier, world]);

  useImperativeHandle(
    ref,
    () => ({
      tipNext: () => {
        const index = nextRef.current % word.letters.length;
        nextRef.current = index + 1;
        const body = bodies.current[index];
        if (!body) return;
        endDemo();
        movedRef.current = true;
        const { x, y, z } = body.translation();
        const { turn, half } = word.letters[index];
        body.applyImpulseAtPoint(
          { x: -Math.sin(turn) * TIP_FORCE, y: 0, z: -Math.cos(turn) * TIP_FORCE },
          { x, y: y + half[1] * 0.8, z },
          true,
        );
      },
      standUp: () => {
        endDemo();
        word.letters.forEach((_, index) => putBack(index));
        nextRef.current = 0;
        invalidate();
      },
    }),
    [word, endDemo, invalidate, putBack],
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

    const body = bodies.current[DEMO_LETTER];
    if (demoRef.current !== null && body) {
      demoRef.current += stepWorld.timestep;
      const time = demoRef.current / DEMO_SECONDS;
      // Up, a short sway, and a drop back to exactly where it stood
      const share = smooth((time - 0.12) / 0.28) * (1 - clamp((time - 0.74) / 0.13, 0, 1) ** 2);
      const sway = Math.sin(demoRef.current * 3.4) * 0.1 * share;
      const { position, turn } = word.letters[DEMO_LETTER];
      const [x, y, z] = position;
      const lean = new Quaternion().setFromEuler(new Euler(0, turn, DEMO_TILT * share + sway, 'YXZ'));
      body.setNextKinematicTranslation({ x: x + sway, y: y + DEMO_LIFT * share, z });
      body.setNextKinematicRotation({ x: lean.x, y: lean.y, z: lean.z, w: lean.w });
      if (time >= 1) endDemo();
    }
  });

  useAfterPhysicsStep(() => {
    for (const [index, body] of bodies.current.entries()) {
      if (!body || body.isSleeping() || !body.isDynamic()) continue;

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

      if (body.translation().y < LOST_BELOW) putBack(index, RETURN_HEIGHT);
    }
  });

  // Shadows only change while a letter moves, so do not redraw them for the particles alone.
  const stillFrames = useRef(0);
  useFrame(() => {
    const moving = demoRef.current !== null || bodies.current.some((body) => body && !body.isSleeping());
    stillFrames.current = moving || !active ? 0 : stillFrames.current + 1;
    if (stillFrames.current < 3) renderer.shadowMap.needsUpdate = true;

    const ghost = ghostRef.current;
    const mesh = meshes.current[DEMO_LETTER];
    if (demoRef.current !== null && ghost && mesh) {
      const time = demoRef.current / DEMO_SECONDS;
      const { offset, half } = word.letters[DEMO_LETTER];
      const at = new Vector3(-offset[0], half[1] * 0.55 - offset[1], -offset[2]);
      mesh.localToWorld(at).project(camera);
      const x = ((at.x + 1) / 2) * canvas.clientWidth;
      const y = ((1 - at.y) / 2) * canvas.clientHeight;
      ghost.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      ghost.style.opacity = String(smooth(time / 0.1) * (1 - smooth((time - 0.68) / 0.06)));
    }
  });

  return word.letters.map(({ character, position, turn, half, offset }, index) => (
    <RigidBody
      key={index}
      ref={(body) => {
        bodies.current[index] = body;
      }}
      colliders={false}
      position={position}
      rotation={[0, turn, 0]}
      linearDamping={LINEAR_DAMPING}
      angularDamping={SPIN_DAMPING}
      canSleep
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
        bevelSegments={3}
        curveSegments={14}
        position={offset}
        userData={{ index }}
        castShadow
        receiveShadow
      >
        {character}
        <meshStandardMaterial color={color} roughness={0.26} metalness={0.95} />
      </Text3D>
    </RigidBody>
  ));
}
