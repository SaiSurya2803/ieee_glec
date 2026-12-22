/**
 * The home page has two WebGL scenes, and only one may render at a time. The turn goes to
 * whichever takes up more of the screen, and to neither when both are out of view.
 */

export type SceneName = 'globe' | 'letters';

interface Watched {
  visibleHeight: number;
  active: boolean;
  onTurn: (active: boolean) => void;
}

const scenes = new Map<SceneName, Watched>();
const THRESHOLDS = Array.from({ length: 21 }, (_, index) => index / 20);

function shareTurns() {
  let winner: Watched | null = null;
  for (const scene of scenes.values()) {
    if (scene.visibleHeight > (winner?.visibleHeight ?? 0)) winner = scene;
  }
  const changed = [...scenes.values()].filter((scene) => scene.active !== (scene === winner));
  // Stop the old scene before starting the new one.
  changed.sort((a, b) => Number(b.active) - Number(a.active));
  for (const scene of changed) {
    scene.active = scene === winner;
    scene.onTurn(scene.active);
  }
}

/** Calls `onTurn` whenever the scene should start or stop. It starts out stopped. */
export function watchScene(
  name: SceneName,
  element: Element,
  onTurn: (active: boolean) => void,
): () => void {
  const scene: Watched = { visibleHeight: 0, active: false, onTurn };
  scenes.set(name, scene);
  const observer = new IntersectionObserver(
    (entries) => {
      scene.visibleHeight = entries[entries.length - 1].intersectionRect.height;
      shareTurns();
    },
    { threshold: THRESHOLDS },
  );
  observer.observe(element);
  return () => {
    observer.disconnect();
    if (scenes.get(name) === scene) scenes.delete(name);
    shareTurns();
  };
}
