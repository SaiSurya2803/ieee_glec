/**
 * How the 3D letters look and feel. Distances are in scene units: a letter is 1.6 tall.
 * The values come from reference/falling-letters-demo.html.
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
export const FRICTION = 0.5;
export const BOUNCE = 0.05;
/** Lets a letter tumble freely, but settles it while it hangs from the pointer. */
export const SPIN_DAMPING = 0.08;
export const SPIN_DAMPING_HELD = 0.5;

/** Pointer speeds are in pixels per millisecond. Anything slower does not knock. */
export const KNOCK_MIN_SPEED = 0.36;
/** The speed that counts as a normal push. */
export const KNOCK_NORMAL_SPEED = 0.84;
export const KNOCK_MIN_POWER = 0.7;
export const KNOCK_MAX_POWER = 1.6;
/** One swipe knocks a letter once, not on every frame it spends crossing it. */
export const KNOCK_COOLDOWN_MS = 350;

/** A press shorter and stiller than this is a tap, which knocks. */
export const TAP_MS = 250;
export const TAP_PIXELS = 6;

/** Fast enough to throw, slow enough that the rim always stops it. */
export const MAX_SPEED = 16;
export const MAX_SPIN = 16;
/** How fast a held letter can chase the pointer. */
export const HAND_SPEED = 26;

export const PARTICLES_DESKTOP = 4000;
export const PARTICLES_MOBILE = 1800;

/** Light the letters give off themselves, so that their faces match the colours below. */
export const LETTER_GLOW = 0.4;

export const COLORS = {
  dark: {
    background: '#0d0f12',
    letter: '#ffffff',
    platform: '#17191d',
    ring: '#3d434b',
    particle: '#ffffff',
    particleOpacity: 0.85,
    ground: '#222428',
  },
  light: {
    background: '#eef1f4',
    letter: '#00629b',
    platform: '#dde3e9',
    ring: '#9eaab7',
    particle: '#00629b',
    particleOpacity: 0.6,
    ground: '#9aa4ae',
  },
} as const;
