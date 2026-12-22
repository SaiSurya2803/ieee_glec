import { useSyncExternalStore } from 'react';
import { SLOW_KEY } from './scene-support-script';

/**
 * Decides when the 3D letters are replaced by plain text, apart from reduced motion, which
 * useLenisScroll() reports.
 */

let off: boolean | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True once the letters should be plain text. */
export function useLettersOff(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => (off ??= document.documentElement.dataset.scenes === 'static'),
    () => false,
  );
}

export function turnOffLetters() {
  off = true;
  for (const listener of listeners) listener();
}

/** Starts with the plain text if this tab loads the site again. */
export function rememberSlowDevice() {
  try {
    window.sessionStorage.setItem(SLOW_KEY, 'slow');
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}

const FRAMES_TO_TIME = 30;
/** A struggling device is judged on fewer frames, so that nobody has to watch it for long. */
const FEWEST_FRAMES = 8;
const LONGEST_CHECK_MS = 1200;
/** Slower than 20 frames a second looks broken rather than smooth. */
const TOO_SLOW_MS = 50;

/**
 * Times a scene's first frames and reports a device that cannot keep up. It uses the middle
 * value, so one long pause while the page loads does not count. Returns a function that cancels it.
 */
export function timeFirstFrames(onResult: (slow: boolean) => void): () => void {
  const times: number[] = [];
  let started = 0;
  let last = 0;
  let frame = window.requestAnimationFrame(function tick(now) {
    if (last) times.push(now - last);
    else started = now;
    last = now;
    const outOfTime = now - started > LONGEST_CHECK_MS && times.length >= FEWEST_FRAMES;
    if (times.length < FRAMES_TO_TIME && !outOfTime) {
      frame = window.requestAnimationFrame(tick);
      return;
    }
    times.sort((a, b) => a - b);
    onResult(times[Math.floor(times.length / 2)] > TOO_SLOW_MS);
  });
  return () => window.cancelAnimationFrame(frame);
}
