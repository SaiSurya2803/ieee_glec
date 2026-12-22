import type { WordLayout } from './layout';
import { CAMERA_TILT, FIELD_OF_VIEW, LETTER_HEIGHT, PLATFORM_RADIUS, PLATFORM_THICKNESS } from './tuning';

/** The part of the screen that the disc and the letters can use, in pixels. */
export interface Room {
  width: number;
  top: number;
  bottom: number;
}

export interface CameraFit {
  /** From the middle of the disc to the camera, in scene units. */
  distance: number;
  /** Where the middle of the disc is, in pixels from the top of the screen. */
  middle: number;
}

/** How much of the room's width the word fills. */
const WORD_SHARE = 0.93;
/** How much of the height left over goes below the disc. The rest goes above the letters. */
const SHARE_BELOW = { wide: 0.12, tall: 0.3 };

const SIN = Math.sin(CAMERA_TILT);
const COS = Math.cos(CAMERA_TILT);

/** Steps back until the word fits the room's width, and the disc's front and the letters its height. */
export function fitCamera(word: WordLayout, height: number, room: Room): CameraFit {
  // Pixels per scene unit, at one unit from the camera
  const focus = height / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));
  /** Pixels above the middle of the disc */
  const rise = (y: number, z: number, distance: number) =>
    (focus * (y * COS - z * SIN)) / (distance - y * SIN - z * COS);

  let distance = PLATFORM_RADIUS + 4;
  for (const { position, turn, half } of word.letters) {
    const x = Math.abs(position[0]) + half[0] * Math.cos(turn) + half[2] * Math.sin(Math.abs(turn));
    const z = position[2] + half[2];
    distance = Math.max(distance, (focus * x) / ((room.width * WORD_SHARE) / 2) + z * COS);
  }

  const spare = () => {
    const top = Math.max(rise(LETTER_HEIGHT, word.radius, distance), rise(0, -PLATFORM_RADIUS, distance));
    return room.bottom - room.top - (top - rise(-PLATFORM_THICKNESS, PLATFORM_RADIUS, distance));
  };
  while (spare() < 0 && distance < 100) distance *= 1.02;

  const share = height > room.width * 1.2 ? SHARE_BELOW.tall : SHARE_BELOW.wide;
  const front = room.bottom - Math.max(0, spare()) * share;
  return { distance, middle: front + rise(-PLATFORM_THICKNESS, PLATFORM_RADIUS, distance) };
}
