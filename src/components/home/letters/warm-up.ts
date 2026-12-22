const LONGEST_WAIT_MS = 2000;

/**
 * Starts the browser's graphics process from a worker. The first WebGL context has to wait for it,
 * which would freeze the page for up to half a second. Always resolves, because this only saves
 * time: without it the letters still work.
 */
export function warmUpGraphics(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof OffscreenCanvas === 'undefined') {
      resolve();
      return;
    }
    const worker = new Worker(new URL('./warm-up-worker.ts', import.meta.url));
    const finish = () => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve();
    };
    const timer = window.setTimeout(finish, LONGEST_WAIT_MS);
    worker.onmessage = finish;
    worker.onerror = finish;
  });
}
