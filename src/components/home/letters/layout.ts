import type { useFont } from '@react-three/drei';
import {
  BEVEL_SIZE,
  BEVEL_THICKNESS,
  LETTER_DEPTH,
  LETTER_GAP,
  LETTER_HEIGHT,
  MAX_WORD_WIDTH,
  TURN_SHARE,
  WORD,
  WORD_GAP,
  WORD_RADIUS,
  WORD_Z,
} from './tuning';

type Font = ReturnType<typeof useFont>;

export interface LetterLayout {
  character: string;
  /** Middle of the letter, standing on the disc. */
  position: [x: number, y: number, z: number];
  /** How far it is turned to follow the edge, in radians. */
  turn: number;
  /** Half the letter's size on each axis, for its box collider. */
  half: [x: number, y: number, z: number];
  /** Moves the font's own origin (bottom left, at the back) to the middle of the letter. */
  offset: [x: number, y: number, z: number];
}

export interface WordLayout {
  letters: LetterLayout[];
  fontSize: number;
  width: number;
  /** From the middle of the disc to the letters. */
  radius: number;
}

/** The outline's edges at font size 1. */
function measure(font: Font, character: string) {
  const points = font
    .generateShapes(character, 1)
    .flatMap((shape: { extractPoints: (n: number) => { shape: { x: number; y: number }[] } }) =>
      shape.extractPoints(12).shape,
    );
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    bottom: Math.min(...ys),
    top: Math.max(...ys),
  };
}

/** Places the letters along the front edge of the disc, centred, whatever font is loaded. */
export function layoutWord(font: Font): WordLayout {
  const capital = measure(font, 'I');
  const tallSize = LETTER_HEIGHT / (capital.top - capital.bottom);

  const place = (fontSize: number): WordLayout => {
    const shrink = fontSize / tallSize;
    const letters: LetterLayout[] = [];
    let x = 0;
    let previous = '';
    for (const character of WORD) {
      if (character === ' ') {
        x += WORD_GAP * shrink;
        previous = character;
        continue;
      }
      if (previous && previous !== ' ') x += LETTER_GAP * shrink;
      const box = measure(font, character);
      const width = (box.right - box.left) * fontSize + 2 * BEVEL_SIZE;
      const height = (box.top - box.bottom) * fontSize + 2 * BEVEL_SIZE;
      letters.push({
        character,
        position: [x + width / 2, height / 2 + 0.001, 0],
        turn: 0,
        half: [width / 2, height / 2, LETTER_DEPTH / 2 + BEVEL_THICKNESS],
        offset: [
          (-(box.left + box.right) / 2) * fontSize,
          (-(box.bottom + box.top) / 2) * fontSize,
          -LETTER_DEPTH / 2,
        ],
      });
      x += width;
      previous = character;
    }
    // Centres the line along a gentle front arc using arc length so adjacent letters never crowd.
    for (const letter of letters) {
      const across = letter.position[0] - x / 2;
      const angle = across / WORD_RADIUS;
      letter.turn = angle * TURN_SHARE;
      letter.position[0] = Math.sin(angle) * WORD_RADIUS;
      letter.position[2] = WORD_Z - WORD_RADIUS + Math.cos(angle) * WORD_RADIUS;
    }
    return { letters, fontSize, width: x, radius: WORD_Z };
  };

  const word = place(tallSize);
  return word.width > MAX_WORD_WIDTH
    ? place((tallSize * MAX_WORD_WIDTH) / word.width)
    : word;
}
