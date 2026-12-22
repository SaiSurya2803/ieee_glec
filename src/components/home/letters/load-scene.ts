import { warmUpGraphics } from './warm-up';

/** Lets the page answer the visitor before the next step. */
const pause = () => new Promise<void>((resolve) => window.setTimeout(resolve, 60));

/** Loads the 3D letters in small steps, because starting everything at once freezes a phone. */
export async function loadScene() {
  await warmUpGraphics();
  await import('three');
  await pause();
  await import('@react-three/fiber');
  await pause();
  await import('@react-three/rapier');
  await pause();
  const scene = await import('./LettersScene');
  await pause();
  return scene;
}
