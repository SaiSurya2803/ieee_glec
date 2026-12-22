/** How the 3D letters look and feel. Distances are in scene units: a letter is 1.6 tall. */

export const WORD = 'IEEE GLEC';

export const LETTER_HEIGHT = 1.6;
export const LETTER_DEPTH = 0.62;
export const LETTER_GAP = 0.22;
export const WORD_GAP = 0.7;
/** A wide font is made smaller so that the word still fits on the table. */
export const MAX_WORD_WIDTH = 11;
export const BEVEL_THICKNESS = 0.045;
export const BEVEL_SIZE = 0.032;

/** The word stands in a curve. This is the angle from its middle to either end, in radians. */
export const CURVE = 0.55;
/** How far in front of the middle of the table the word stands. */
export const WORD_FORWARD = 6.3;
/** Behind this the globe stands, and an invisible wall keeps the letters away from it. */
export const LETTERS_FROM_Z = 2.4;

export const PLATFORM_RADIUS = 8.6;
export const PLATFORM_THICKNESS = 0.55;
export const RING_RADII = [2.6, 4.6, 7.9];

/** The camera's angle of view in degrees, and how far it looks down in radians. */
export const FIELD_OF_VIEW = 35;
export const CAMERA_TILT = 0.24;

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

export const COLORS = {
  dark: { letter: '#eef1f4', ground: '#2a4a66', light: 1.6, shadow: 0.5 },
  light: { letter: '#e2e7ec', ground: '#5f8fb3', light: 1.7, shadow: 0.35 },
} as const;
