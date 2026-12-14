// The 2D sheets behind the volume: the mid layer over a low deck and the
// cirrus. Each composites itself into the march's (scat, T). Interpolated
// into CLOUD_MARCH_FRAG after CLOUD_DENSITY and CLOUD_LIGHTING.

import { glslFloat } from "../chunks.glsl";

/** A mid or cirrus layer with less cover than this isn't drawn (the march skips it, VolumetricClouds the pass). */
export const LAYER_MIN = 0.01;
/** Mid layer: cover cells ~2.5× smaller than the shell's (noise space ×), broken by a finer field of this tile, m. */
export const MID_CELL_SCALE = 2.5;
export const MID_CELLS_TILE_M = 1600;
/** Cirrus streaks: two lookups, each (along, across) the 300 hPa wind, m per noise tile. */
export const CIRRUS_TILES_M = [
  [90000, 14000],
  [30000, 5000],
] as const;

export const CLOUD_LAYERS = /* glsl */ `
const vec2 CIRRUS_NOISE = vec2(0.490, 0.081);   // mean, σ — see COVER_NOISE
const float MID_CELL_SCALE = ${glslFloat(MID_CELL_SCALE)};
const float MID_ALPHA = 0.8;   // peak opacity
// Farthest the mid sheet and the cirrus are drawn, m; both fade out from SHEET_FADE.
const float MID_REACH = 120000.0;
const float CIRRUS_REACH = 160000.0;
const float SHEET_FADE = 60000.0;

// Mid layer (altocumulus / altostratus) above a low deck: a thin sheet like
// the cirrus, behind the volume. Its cells come from the same calibrated
// cover field at a larger scale; a finer Worley breaks them into the
// cell-and-gap texture, thinner where the cover thins out.
void midLayer(vec3 ro, vec3 rd, float cosTheta, inout vec3 scat, inout float T) {
  float tm = raySphere(ro, rd, EARTH_R + uMidAlt).y;
  if (tm > 0.0 && tm < MID_REACH) {
    vec2 xz = (ro + rd * tm).xz - uMidDrift;
    vec2 ranks = coverRank(xz * MID_CELL_SCALE, 0.5, 0.5).xy;
    float c = uMid;
    float cov = closeGaps(coverMask(ranks, c), c);
    float cells = noise3(vec3(xz / ${glslFloat(MID_CELLS_TILE_M)}, 0.83)).g;
    float a = smoothstep(0.05, 0.95, cov * mix(0.45, 1.25, cells)) * MID_ALPHA
      * (1.0 - smoothstep(SHEET_FADE, MID_REACH, tm));
    // Thicker cores shade themselves; the forward lobe lights the sunward rims.
    vec3 col = (uLightColor * mix(hg(cosTheta, 0.55), 1.0, 0.55) * mix(0.95, 0.55, a)
      + mix(uAmbientBottom, uAmbientTop, 0.6) * 1.15) * mix(0.62, 1.05, cells);
    col = mix(col, uHazeColor, aerial(tm, 2.0, rd));
    scat += T * col * a;
    T *= 1.0 - a;
  }
}

// Cirrus alpha for a noise rank: streaks over the top share (high) of the layer, denser as it fills; a closing high
// deck adds a milky cirrostratus veil.
float cirrusAlpha(float rank, float high) {
  float streaks = smoothstep(1.0 - high - 0.08, 1.0 - high + 0.12, rank) * (0.35 + 0.3 * high);
  float veil = smoothstep(0.55, 1.0, high) * 0.18;
  return min(streaks + veil, 0.7);
}

// Cirrus: thin streaks on a high shell, stretched along the wind, behind the volume.
void cirrusLayer(vec3 ro, vec3 rd, float cosTheta, inout vec3 scat, inout float T) {
  float tc = raySphere(ro, rd, EARTH_R + uCirrusAlt).y;
  if (tc > 0.0 && tc < CIRRUS_REACH) {
    // In the wind's frame; the drift comes in per lookup, already in tiles.
    vec2 q = (ro + rd * tc).xz;
    vec2 qw = vec2(dot(q, uHighWindDir), dot(q, vec2(-uHighWindDir.y, uHighWindDir.x)));
    float n = noise3(vec3(qw / vec2(${glslFloat(CIRRUS_TILES_M[0][0])}, ${glslFloat(CIRRUS_TILES_M[0][1])}) - uCirrusDrift.xy, 0.57 + uCirrusEvolve.x)).g;
    n = n * 0.7 + noise3(vec3(qw / vec2(${glslFloat(CIRRUS_TILES_M[1][0])}, ${glslFloat(CIRRUS_TILES_M[1][1])}) - uCirrusDrift.zw, 0.11 + uCirrusEvolve.y)).b * 0.3;
    float a = cirrusAlpha(noiseRank(n, CIRRUS_NOISE), uHigh) * (1.0 - smoothstep(SHEET_FADE, CIRRUS_REACH, tc));
    vec3 col = uLightColor * mix(hg(cosTheta, 0.6), 1.0, 0.5) * 0.9 + uAmbientTop * 1.2;
    col = mix(col, uHazeColor, aerial(tc, 2.5, rd));
    scat += T * col * a;
    T *= 1.0 - a;
  }
}
`;
