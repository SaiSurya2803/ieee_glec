import { CAMERA_TILT, FIELD_OF_VIEW, LETTER_HEIGHT, PLATFORM_RADIUS, PLATFORM_THICKNESS, WORD_FORWARD } from './tuning';

/** Where the round stage stands on the screen. The 3D letters, their still picture and the map share it. */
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

/** The room below the stage for the hint and the button. It matches .hero-controls in globals.css. */
export function controlsHeight(width: number, height: number): number {
  if (isSideways(width, height)) return 62;
  return window.innerWidth < 1280 ? 142 : 114;
}

export function stageBox(width: number, height: number, below: number): StageBox {
  let stage = height > width ? Math.min(width * 1.15, height * 0.9) : Math.min(width * 0.78, height * 1.15);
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

/** The part of the map that neither the words at the top nor the stage cover, from top to bottom. */
export function mapRoom(width: number, height: number): { top: number; bottom: number } {
  const header = window.innerWidth < 1024 ? 60 : 0;
  const box = stageBox(width, height, controlsHeight(width, height));
  const back = project(box, 0, 0, -PLATFORM_RADIUS).y;
  const letters = project(box, 0, LETTER_HEIGHT, WORD_FORWARD).y;
  const top = header + (isSideways(width, height) ? 6 : Math.min(120, height * 0.13));
  return { top, bottom: Math.max(top + 80, Math.min(back, letters)) };
}
