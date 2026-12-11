import type { Vector3 } from "three";

// Each depth of rain or snow drifts a little its own way, most near the window (layers/precip). A particle keeps its
// birth velocity for life, so the eddies vary only with depth, slowly, and push only across the frame. Pure.

/** An eddy's depth, scene units. */
const EDDY_DEPTH = 6;
/** How long an eddy keeps its way, s: longer than a flake takes through the frame. */
const EDDY_TIME = 60;
/** The eddies' strength, a share of the wind across the frame (a standard deviation): in the open and at the eye. */
const EDDY_OPEN = 0.3;
const EDDY_WALL = 0.6;
/** How far the building's eddies reach from the window, units. */
const WALL_REACH = 6;

const K = (2 * Math.PI) / EDDY_DEPTH;
const W = (2 * Math.PI) / EDDY_TIME;
// Three waves (depth, time, phase), none a multiple of another: no layer repeats within the frame.
const WAVES = [K * 0.42, W * 0.83, 0.4, K * 1.13, W * 1.17, 2.3, -K * 0.78, W * 0.61, 4.9];
/** Scales the waves' sum to a standard deviation of 1. */
const NORM = Math.sqrt(6 / WAVES.length);

/**
 * The wind (m/s, world, y = 0) at depth `z` (scene units, the eye at 0) at motion time `t`. `scatter`: how far apart
 * in depth neighbours read it (drifting along the view at their own fall speeds); the eddies fade with it, or they'd be
 * noise.
 */
export function localWind(wind: Vector3, z: number, t: number, scatter: number, out: Vector3): Vector3 {
  let eddy = 0;
  for (let i = 0; i < WAVES.length; i += 3) eddy += Math.sin(WAVES[i] * z + WAVES[i + 1] * t + WAVES[i + 2]);
  const share =
    (EDDY_OPEN + (EDDY_WALL - EDDY_OPEN) * Math.exp(Math.min(0, z) / WALL_REACH)) / (1 + (K * scatter) ** 2);
  return out.set(wind.x + Math.abs(wind.x) * share * NORM * eddy, 0, wind.z);
}
