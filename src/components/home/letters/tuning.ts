/**
 * How the 3D letters look and feel. Distances are in scene units: a letter is 1.6 tall.
 * The sizes come from reference/falling-letters-demo.html.
 */

export const WORD = 'IEEE GLEC';

export const LETTER_HEIGHT = 1.6;
export const LETTER_DEPTH = 0.544;
export const LETTER_GAP = 0.256;
export const WORD_GAP = 0.8;
/** A wide font is made smaller so that the word still fits on the platform. */
export const MAX_WORD_WIDTH = 13;
export const BEVEL_THICKNESS = 0.04;
export const BEVEL_SIZE = 0.029;

export const PLATFORM_RADIUS = 9.5;
export const RING_RADII = [3.4, 6.2, 8.8];

export const GRAVITY = -22;
export const FRICTION = 0.6;
export const BOUNCE = 0.05;
/** Lets a letter tumble freely, but settles it while it hangs from the pointer. */
export const SPIN_DAMPING = 0.35;
export const SPIN_DAMPING_HELD = 0.8;

/** A finger has to rest on a letter this long to lift it. Moving sooner scrolls the page. */
export const HOLD_MS = 180;
export const HOLD_PIXELS = 8;

/** The fastest a letter leaves the hand, so that it drops instead of flying away. */
export const RELEASE_SPEED = 2.5;
export const MAX_SPEED = 14;
export const MAX_SPIN = 9;
/** How fast a held letter can chase the pointer. */
export const HAND_SPEED = 26;

/** The keyboard's button tips a letter over with this much force. */
export const TIP_FORCE = 4;

/** The demonstration: one letter lifts by itself, to show that they can be moved. */
export const DEMO_LETTER = 4;
export const DEMO_SECONDS = 3.2;
export const DEMO_FIRST_MS = 1400;
export const DEMO_EVERY_MS = 12_000;
export const DEMO_TIMES = 3;

export const PARTICLES_DESKTOP = 4000;
export const PARTICLES_MOBILE = 1800;

export const COLORS = {
  dark: {
    background: '#0d0f12',
    letter: '#eef1f4',
    platform: '#17191d',
    ring: '#3d434b',
    particle: '#ffffff',
    particleOpacity: 0.85,
    ground: '#222428',
  },
  light: {
    background: '#eef1f4',
    letter: '#ccd2d9',
    platform: '#dde3e9',
    ring: '#9eaab7',
    particle: '#00629b',
    particleOpacity: 0.6,
    ground: '#9aa4ae',
  },
} as const;
