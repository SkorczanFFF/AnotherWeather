/** The scene's frame rate, as near as whole frames of the display come to it (FrameRateGate). No three.js here: the tab
 * asks before the scene loads. */
export const FPS = 60;
/** Slower than this, the auto tier steps down. */
export const MIN_FPS = 0.75 * FPS;
const PROBE_FRAMES = 8;

/**
 * The fps a tier is kept at: MIN_FPS, or its share of what the browser gives (Energy Saver and a phone's low power hold
 * every page at 30, however fast the GPU). Asked with nothing drawn: a busy GPU holds rAFs back too.
 */
export const fpsToKeep = (): Promise<number> =>
  new Promise((resolve) => {
    let prev = Number.NEGATIVE_INFINITY;
    let shortest = Number.POSITIVE_INFINITY;
    let left = PROBE_FRAMES;
    const tick = (t: number) => {
      shortest = Math.min(shortest, t - prev);
      prev = t;
      if (shortest < 1000 / MIN_FPS) resolve(MIN_FPS);
      else if (left-- === 0) resolve(((MIN_FPS / FPS) * 1000) / shortest);
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
