import type { useFont } from '@react-three/drei';
import {
  BEVEL_SIZE,
  BEVEL_THICKNESS,
  CURVE,
  LETTER_DEPTH,
  LETTER_GAP,
  LETTER_HEIGHT,
  MAX_WORD_WIDTH,
  WORD,
  WORD_FORWARD,
  WORD_GAP,
} from './tuning';

type Font = ReturnType<typeof useFont>;

export interface LetterLayout {
  character: string;
  /** Middle of the letter, standing on the stage. */
  position: [x: number, y: number, z: number];
  /** How far it is turned to follow the curve, in radians. */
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

/** Places the letters side by side in a gentle curve, centred, whatever font is loaded. */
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
        position: [x + width / 2, height / 2 + 0.002, 0],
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
    // Bends the line, which so far runs from 0 to x, around a circle.
    const radius = x / 2 / CURVE;
    for (const letter of letters) {
      letter.turn = (letter.position[0] - x / 2) / radius;
      letter.position[0] = Math.sin(letter.turn) * radius;
      letter.position[2] = WORD_FORWARD - (1 - Math.cos(letter.turn)) * radius;
    }
    return { letters, fontSize, width: x };
  };

  const word = place(tallSize);
  return word.width > MAX_WORD_WIDTH
    ? place((tallSize * MAX_WORD_WIDTH) / word.width)
    : word;
}
