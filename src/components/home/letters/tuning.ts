/**
 * How the 3D letters look and feel. Distances are in scene units: a letter is 1.6 tall.
 */

export const WORD = 'IEEE X GLEC';

export const LETTER_HEIGHT = 1.62;
export const LETTER_DEPTH = 0.58;
export const LETTER_GAP = 0.28;
export const WORD_GAP = 0.8;
/** A wide font is made smaller so that the word still fits along the front of the disc. */
export const MAX_WORD_WIDTH = 13.15;
export const BEVEL_THICKNESS = 0.032;
export const BEVEL_SIZE = 0.026;

export const PLATFORM_RADIUS = 9.4;
export const PLATFORM_THICKNESS = 0.7;
export const RING_RADII = [3.4, 6.8];
/** Concentric radius hugging the front lip of the circular disc cleanly like monument lettering. */
export const WORD_RADIUS = 8.7;
/** How far forward the centre of the word stands on the disc (matches WORD_RADIUS to stay concentric). */
export const WORD_Z = 8.7;
/** Angle share matching the sweeping front rim while keeping outer letters crisp and thick. */
export const TURN_SHARE = 0.78;

/** The 3D lotus emblem standing behind the letters. */
export const LOTUS_Z = -1.7;
export const LOTUS_BASE_Y = 0.04;
export const LOTUS_HEIGHT = 5.4;
export const LOTUS_TOP_Y = LOTUS_BASE_Y + LOTUS_HEIGHT;
/** Slow continuous rotation speed in radians/second (~28.6s per full revolution). */
export const LOTUS_SPIN_SPEED = 0.22;

/** The camera's angle of view in degrees. */
export const FIELD_OF_VIEW = 35;
/** How far the camera looks down, in radians. A small angle shows little of the disc's top. */
export const CAMERA_TILT = 0.165;

export const GRAVITY = -22;
export const FRICTION = 0.85;
export const BOUNCE = 0;
export const LINEAR_DAMPING = 0.45;
/** Settles letters firmly so they stay still at rest and under drag. */
export const SPIN_DAMPING = 0.75;
export const SPIN_DAMPING_HELD = 1.2;

/** A finger has to rest on a letter this long to lift it. Moving sooner scrolls the page. */
export const HOLD_MS = 180;
export const HOLD_PIXELS = 8;

/** The fastest a letter leaves the hand, so that it drops instead of flying away. */
export const RELEASE_SPEED = 2.0;
export const MAX_SPEED = 12;
export const MAX_SPIN = 7;
/** How fast a held letter can chase the pointer. */
export const HAND_SPEED = 18;

/** The keyboard's button tips a letter over with this much force. */
export const TIP_FORCE = 4;

/** The demonstration: one letter lifts by itself, to show that they can be moved. */
export const DEMO_LETTER = 4;
export const DEMO_SECONDS = 3.2;
export const DEMO_FIRST_MS = 1400;
export const DEMO_EVERY_MS = 12_000;
export const DEMO_TIMES = 3;

export const PARTICLES_DESKTOP = 9000;
export const PARTICLES_MOBILE = 4000;

export const COLORS = {
  dark: {
    background: '#0d0f12',
    letter: '#eef1f4',
    platform: '#15171b',
    side: '#2c3036',
    ring: '#4a515a',
    rim: '#aab3bd',
    particle: '#ffffff',
    particleOpacity: 0.85,
    ground: '#222428',
    lotus: {
      petalTL: '#1e5aa8',
      petalBL: '#1a81c4',
      petalTR: '#22bdf0',
      petalBR: '#ee3b7c',
      arrow: '#2fa3e3',
    },
  },
  light: {
    background: '#eef1f4',
    letter: '#ccd2d9',
    platform: '#cfd8e0',
    side: '#aab6c2',
    ring: '#8b98a6',
    rim: '#ffffff',
    particle: '#00629b',
    particleOpacity: 0.6,
    ground: '#9aa4ae',
    lotus: {
      petalTL: '#012452',
      petalBL: '#00629b',
      petalTR: '#029fdc',
      petalBR: '#d71760',
      arrow: '#00629b',
    },
  },
} as const;
