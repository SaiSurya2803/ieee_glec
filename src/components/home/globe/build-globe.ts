import type createGlobe from 'cobe';
import type { COBEOptions, Globe } from 'cobe';

type CreateGlobe = typeof createGlobe;

/** Give up waiting after this long and let cobe wait for the graphics driver itself. */
const LONGEST_WAIT_MS = 5000;

/**
 * Builds the globe without freezing the page. cobe asks for each shader program's result straight
 * after starting it, which blocks everything until the graphics driver has finished: a second or
 * more on a slow phone. So this first starts the programs through cobe without waiting, lets the
 * driver finish them in the background, and then gives cobe the finished programs.
 *
 * `gl` must be the context of `canvas`. Browsers that cannot do this build it the ordinary way.
 * Returns null when `isCancelled` says that the globe is no longer wanted.
 */
export async function buildGlobe(
  create: CreateGlobe,
  canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext,
  getOptions: () => COBEOptions,
  isCancelled: () => boolean,
): Promise<Globe | null> {
  const parallel = gl.getExtension('KHR_parallel_shader_compile') as {
    COMPLETION_STATUS_KHR: number;
  } | null;
  if (!parallel) return create(canvas, getOptions());

  const programs: WebGLProgram[] = [];
  // Told that every program failed, cobe starts them all and then stops without drawing.
  withOverrides(
    gl,
    {
      getShaderParameter: () => true,
      getProgramParameter: (program) => {
        programs.push(program);
        return false;
      },
      deleteProgram: () => {},
    },
    () => create(canvas, getOptions()),
  );

  const started = performance.now();
  while (
    !programs.every((program) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
  ) {
    if (performance.now() - started > LONGEST_WAIT_MS) break;
    await new Promise((resolve) => window.setTimeout(resolve, 30));
    if (isCancelled()) return null;
  }

  return withOverrides(
    gl,
    {
      createProgram: () => programs.shift() as WebGLProgram,
      getShaderParameter: () => true,
      compileShader: () => {},
      attachShader: () => {},
      linkProgram: () => {},
    },
    () => create(canvas, getOptions()),
  );
}

/** Replaces some of the context's functions while `run` runs. */
function withOverrides<Result>(
  gl: WebGLRenderingContext,
  overrides: Partial<WebGLRenderingContext>,
  run: () => Result,
): Result {
  Object.assign(gl, overrides);
  try {
    return run();
  } finally {
    // The real functions are on the prototype, so deleting the replacements brings them back.
    for (const name of Object.keys(overrides)) Reflect.deleteProperty(gl, name);
  }
}
