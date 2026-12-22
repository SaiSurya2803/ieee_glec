import {
  CAMERA_TILT,
  FIELD_OF_VIEW,
  LETTER_DEPTH,
  LETTER_HEIGHT,
  PLATFORM_RADIUS,
  PLATFORM_THICKNESS,
  WORD_FORWARD,
} from './tuning';

/** Between the bottom of the globe and the top of the letters, in pixels. */
const GLOBE_GAP = 8;

/** Where the round table stands on the screen. The table, the letters and the map share it. */
export interface StageBox {
  /** Its width in pixels. */
  width: number;
  /** Its middle, in pixels from the top. */
  middle: number;
  /** How far away the camera is, in scene units. */
  distance: number;
  /** Pixels per scene unit, at one unit from the camera. */
  focus: number;
}

/** A phone held sideways. */
export const isSideways = (width: number, height: number) => height <= 520 && width > height;

/** The room below the table for the hint and the button. It matches .hero-controls in globals.css. */
export function controlsHeight(width: number, height: number): number {
  if (isSideways(width, height)) return 62;
  return window.innerWidth < 1280 ? 142 : 114;
}

export function stageBox(width: number, height: number, below: number): StageBox {
  let stage = height > width ? Math.min(width * 1.29, height * 0.95) : Math.min(width * 0.86, height * 1.15);
  if (isSideways(width, height)) stage = height * 1.05;
  const focus = height / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));
  const reach = PLATFORM_RADIUS * Math.cos(CAMERA_TILT);
  const rise = PLATFORM_RADIUS * Math.sin(CAMERA_TILT);
  const distance = Math.hypot((2 * focus * PLATFORM_RADIUS) / stage, reach);
  const front = (focus * (rise + PLATFORM_THICKNESS)) / (distance - reach);
  return { width: stage, middle: height - below - front, distance, focus };
}

/** Where a point of the scene is, in pixels from the middle of the screen and from its top. */
export function project({ middle, distance, focus }: StageBox, x: number, y: number, z: number) {
  const depth = distance - y * Math.sin(CAMERA_TILT) - z * Math.cos(CAMERA_TILT);
  const scale = focus / depth;
  return { x: x * scale, y: middle - (y * Math.cos(CAMERA_TILT) - z * Math.sin(CAMERA_TILT)) * scale, scale };
}

/** A circle that lies on the table, around its middle. On the screen it is an ellipse. */
export function discOnScreen(box: StageBox, radius: number) {
  const back = project(box, 0, 0, -radius).y;
  const front = project(box, 0, 0, radius).y;
  const away = Math.sqrt(box.distance ** 2 - (radius * Math.cos(CAMERA_TILT)) ** 2);
  return { cy: (back + front) / 2, rx: (box.focus * radius) / away, ry: (front - back) / 2 };
}

/** The room for the map: from below the words to where the globe stands, just above the letters. */
export function mapRoom(width: number, height: number, below: number) {
  const box = stageBox(width, height, below);
  const letters = project(box, 0, LETTER_HEIGHT, WORD_FORWARD - LETTER_DEPTH / 2).y;
  const header = window.innerWidth < 1024 ? 60 : 0;
  const top = header + (isSideways(width, height) ? 6 : Math.min(120, height * 0.13));
  const bottom = letters - GLOBE_GAP;
  return { top: Math.min(top, bottom - 80), bottom };
}
