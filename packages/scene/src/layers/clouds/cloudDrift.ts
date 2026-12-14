import { MathUtils, type Vector2, type Vector4 } from "three";
import { COVER_OCTAVES, COVER_TILE_M, DETAIL_TILE_M, SHAPE_TILE_M } from "../../shaders/clouds/density.glsl";
import { CIRRUS_TILES_M, MID_CELL_SCALE, MID_CELLS_TILE_M } from "../../shaders/clouds/layers.glsl";

// Drifts grow without bound, and in a float32 uniform a day's drift moves the 520 m detail noise in visible steps. The
// noise repeats every tile, so each drift goes to the GPU wrapped by its lookups' common period (the cirrus, read in
// the wind's frame, as fractions of its tiles).

/** The cover (`COVER_TILE_M` × each of `COVER_OCTAVES`) and shape (`SHAPE_TILE_M`) lookups all repeat after this, m. */
const LOW_PERIOD = 2_000_000;
/** The mid layer's cover (× `MID_CELL_SCALE`) and its `MID_CELLS_TILE_M` cells repeat after this, m (its drift is
 * half the 300 hPa one). */
const MID_PERIOD = 400_000;

function assertPeriod(period: number, scales: number[]): void {
  for (const scale of scales) {
    const tiles = period * scale;
    if (Math.abs(tiles - Math.round(tiles)) > 1e-6) {
      throw new Error(`cloud drift period ${period} m is not a whole number of tiles at 1/${1 / scale} m`);
    }
  }
}

if (import.meta.env.DEV) {
  assertPeriod(LOW_PERIOD, [...COVER_OCTAVES.map((k) => k / COVER_TILE_M), 1 / SHAPE_TILE_M]);
  assertPeriod(MID_PERIOD, [...COVER_OCTAVES.map((k) => (k * MID_CELL_SCALE) / COVER_TILE_M), 1 / MID_CELLS_TILE_M]);
}

const wrap = MathUtils.euclideanModulo;

/** The low/mid shell's drift (noise space, xz) → uWind (cover, shape) and uWindDetail. */
export function lowDrift(windNoise: Vector2, outWind: Vector2, outDetail: Vector2): void {
  outWind.set(wrap(windNoise.x, LOW_PERIOD), wrap(windNoise.y, LOW_PERIOD));
  outDetail.set(wrap(windNoise.x, DETAIL_TILE_M), wrap(windNoise.y, DETAIL_TILE_M));
}

/** The low/mid noise's morph (noise space, m) → uEvolve: (cover and shape, detail). */
export function lowEvolve(evolve: number, out: Vector2): void {
  out.set(wrap(evolve, LOW_PERIOD), wrap(evolve, DETAIL_TILE_M));
}

/** The cirrus's morph (m, its noise's third axis read at the across tile) → uCirrusEvolve, in tiles of each lookup. */
export function cirrusEvolve(evolve: number, out: Vector2): void {
  const [a, b] = CIRRUS_TILES_M;
  out.set(wrap(evolve / a[1], 1), wrap(evolve / b[1], 1));
}

/**
 * The 300 hPa drift (m, xz) → uMidDrift (half of it, wrapped) and uCirrusDrift
 * (along / across `dir`, the unit wind direction, in tiles of each cirrus lookup).
 */
export function highDrift(x: number, z: number, dir: Vector2, outMid: Vector2, outCirrus: Vector4): void {
  outMid.set(wrap(x * 0.5, MID_PERIOD), wrap(z * 0.5, MID_PERIOD));
  const along = x * dir.x + z * dir.y;
  const across = -x * dir.y + z * dir.x;
  const [a, b] = CIRRUS_TILES_M;
  outCirrus.set(wrap(along / a[0], 1), wrap(across / a[1], 1), wrap(along / b[0], 1), wrap(across / b[1], 1));
}
