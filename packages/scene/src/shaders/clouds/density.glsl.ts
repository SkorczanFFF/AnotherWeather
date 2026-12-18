// Cloud shape: the shell geometry, the calibrated cover field and the density
// at a point. Interpolated into CLOUD_MARCH_FRAG after its uniforms and the
// shared chunks (remap, noiseRank, FBM_WEIGHTS).

import { glslFloat } from "../chunks.glsl";

/** Noise tiles, m of noise space (the 3D noise repeats every tile) — cloudDrift.ts wraps the drift by them. */
export const SHAPE_TILE_M = 3200;
export const DETAIL_TILE_M = 520;
export const COVER_TILE_M = 10000;
/** The cover field's lookups, × the cover tile's scale: large cells, their mid part, the fine rims. */
export const COVER_OCTAVES = [1, 0.43, 2.3] as const;
/** The shell's cover fades in over 0..this. */
export const COVER_FADE_IN = 0.05;
/** Shell cover under which the shell isn't marched (nor the pass, without sheets): a cell draws next to nothing. */
export const COVER_SKIP = 0.3 * COVER_FADE_IN;

export const CLOUD_DENSITY = /* glsl */ `
const float SHAPE_SCALE = 1.0 / ${glslFloat(SHAPE_TILE_M)};
const float DETAIL_SCALE = 1.0 / ${glslFloat(DETAIL_TILE_M)};
const float WEATHER_SCALE = 1.0 / ${glslFloat(COVER_TILE_M)};

// Every noise lookup is explicit-LOD (no mips, same values): implicit
// derivatives are undefined in the march's data-dependent loops and break
// ANGLE/D3D11.
vec4 noise3(vec3 p) {
  return textureLod(uNoise, p, 0.0);
}

// Ray vs sphere centred at the Earth's centre; returns (near, far) or (-1).
vec2 raySphere(vec3 ro, vec3 rd, float r) {
  vec3 oc = ro + vec3(0.0, EARTH_R, 0.0);
  float b = dot(oc, rd);
  float c = dot(oc, oc) - r * r;
  float h = b * b - c;
  if (h < 0.0) return vec2(-1.0);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}

float heightFraction(vec3 p) {
  return (length(p + vec3(0.0, EARTH_R, 0.0)) - EARTH_R - uBase) / uThickness;
}

// How far the deck's cells tower (0 fair-weather cumulus and flatter … 1 cumulonimbus).
float towering() {
  return smoothstep(0.35, 0.9, uType);
}

// Vertical density profile per cloud type, rising from the point's own base (liftHf); towers keep their density up
// to the dome (density()). A convective base is sharp however deep the cloud: its ramp is metres, not a share.
const float CONVECTIVE_BASE_M = 100.0;
float heightGradient(float hf, float floorHf) {
  float h = hf - floorHf;
  float ramp = CONVECTIVE_BASE_M / uThickness;
  float stratus = smoothstep(0.0, 0.2, h) * (1.0 - smoothstep(0.5, 0.9, hf));
  float cumulus = smoothstep(0.0, min(0.08, ramp), h) * (1.0 - smoothstep(mix(0.25, 0.75, towering()), 0.95, hf));
  float cb = smoothstep(0.0, min(0.05, ramp), h) * (1.0 - smoothstep(0.8, 1.0, hf));
  return uType < 0.5
    ? mix(stratus, cumulus, uType * 2.0)
    : mix(cumulus, cb, uType * 2.0 - 1.0);
}

// Measured stats of the near-normal, very narrow noise mixes, so noiseRank()
// gives an even 0..1 rank and cover c keeps exactly c of the area.
// Re-measure if cloudNoise.glsl changes.
const vec2 COVER_NOISE = vec2(0.624, 0.050);   // mean, standard deviation
const vec2 COVER_NOISE_LOW = vec2(0.659, 0.056);   // its large-scale part alone
const float COVER_EDGE = 0.18;   // half-width of a cell edge, in rank
// How far under the cover threshold (in rank) the large-scale field may sit
// for the fine component to still raise cloud: it shapes the rims of cells
// but spawns no isolated islands (they read as smooth floating balls).
const float ISLAND_REACH = 0.12;
// The share of a convective deck's cover left at the top of its shell is 1 − this.
const float TOWER_NARROW = 0.85;
const float COVER_FADE_IN = ${glslFloat(COVER_FADE_IN)};

// A cell's share of cover c from its ranks. Deliberately wide edge: the cover
// falling off at a cell's rim rounds its top; a sharp mask extrudes into
// vertical walls. Gated by the large-scale rank (ISLAND_REACH).
float coverMask(vec2 ranks, float c) {
  return smoothstep(1.0 - c - COVER_EDGE, 1.0 - c + COVER_EDGE, ranks.x)
    * smoothstep(1.0 - c - ISLAND_REACH - 0.1, 1.0 - c - ISLAND_REACH, ranks.y);
}

// A closing deck fills the gaps between its cells, from DECK_CLOSING cover.
const float DECK_CLOSING = 0.85;
float closeGaps(float cov, float c) {
  return clamp(cov + smoothstep(DECK_CLOSING, 1.0, c), 0.0, 1.0);
}

// Rank (0..1) of the slowly scrolling weather noise (the top uCoverage share is cloud), (y) the rank of its
// large-scale part alone and (z) a field for the base's billows (liftHf).
vec3 coverRank(vec2 xz, float hf, float km) {
  vec2 q = xz * WEATHER_SCALE;
  float e = uEvolve.x * WEATHER_SCALE;
  // Perlin-Worley + Worley at two scales — irregular cells, not round blobs.
  // Drifting through the third axis with height makes rims lean and bulge
  // instead of extruding into vertical curtains; every slice has the same stats.
  // The cells drift by the shell's share, so a tower stays on its base; the rims
  // by the kilometre (km above the base), so a tall one bulges all the way up. The cells morph through that axis.
  vec4 cells = noise3(vec3(q * ${glslFloat(COVER_OCTAVES[0])}, 0.31 + e * ${glslFloat(COVER_OCTAVES[0])} + hf * 0.06));
  float large = cells.r * 0.55
              + noise3(vec3(q * ${glslFloat(COVER_OCTAVES[1])} + 0.29, 0.52 + e * ${glslFloat(COVER_OCTAVES[1])} + hf * 0.12)).g * 0.25;
  float n = large + noise3(vec3(q * ${glslFloat(COVER_OCTAVES[2])} + 0.17, 0.73 + e * ${glslFloat(COVER_OCTAVES[2])} + km * 0.3)).g * 0.2;
  return vec3(noiseRank(n, COVER_NOISE), noiseRank(large / 0.8, COVER_NOISE_LOW), cells.a);
}

// A point's own base, above the shell's: rising towards its cell's rim, where drier air mixes in, and sagging in
// billows underneath. In metres, and small: real bases are nearly flat, at the condensation level. At most a quarter
// of a thin deck; liftHf turns them into hf. The billows come from coverRank's z: Worley fbm at ~600 m, nearly the
// same at every height of the shell, so the base is one surface (a field that changes with height hangs thin fins
// under it); 5–95 % of it in 0.29–0.68. No height of each cell's own: added to the billows it dug narrow wells into
// the base, whose unlit inner walls a low sun showed as dark, straight-edged patches.
const float RIM_LIFT_M = 150.0;
const float BASE_SAG_M = 100.0;
const float BASE_LIFT_SHARE = 0.25;
float liftHf(float m) {
  return m / max(uThickness, (RIM_LIFT_M + BASE_SAG_M) / BASE_LIFT_SHARE);
}

// Density at p (0..1). column: a closing deck's column thickness there,
// relative to its mean (its lumpy-base factor; 1 elsewhere); floorHf: the base there (liftHf).
float density(vec3 p, float hf, bool detail, out float column, out float floorHf) {
  column = 1.0;
  floorHf = 0.0;
  if (hf < 0.0 || hf > 1.0) return 0.0;
  // Noise space is metres ÷ uFeatureScale, so a low deck keeps cumulus-sized cells
  // on screen. uWind is already in noise space: a changing scale zooms around the camera.
  vec2 pn = p.xz / uFeatureScale;
  vec2 xz = pn - uWind;
  float y = p.y / uFeatureScale;
  float c = uCoverage;
  vec3 ranks = coverRank(xz, hf, hf * uThickness * 0.001);
  float rank = ranks.x;
  // Convective cells narrow with height round their strongest part: the cover threshold rises, so a tower is a
  // dome of shrinking contours and only the strongest cells reach the top, not a footprint extruded into a wall.
  float towerCover = c * (1.0 - TOWER_NARROW * towering() * pow(hf, 1.5));
  float cov = coverMask(ranks.xy, towerCover) * smoothstep(0.0, COVER_FADE_IN, c);
  // Cumulonimbus anvil: near the top each cell spreads into a wider halo of
  // its own — not into the clear air between cells.
  if (uType > 0.9) {
    float halo = smoothstep(1.0 - c - COVER_EDGE - 0.25, 1.0 - c, rank) * smoothstep(0.0, COVER_FADE_IN, c);
    cov = max(cov, smoothstep(0.75, 0.95, hf) * 0.85 * halo);
  }
  cov = closeGaps(cov, c);
  if (cov < 0.01) return 0.0;
  floorHf = liftHf(RIM_LIFT_M * (1.0 - cov) * (1.0 - cov) + BASE_SAG_M * (1.0 - smoothstep(0.29, 0.68, ranks.z)));
  // Under its base: no shape lookup.
  if (hf < floorHf) return 0.0;

  // The billows rise through the cloud as it morphs.
  vec3 uvw = vec3(xz.x, y - uEvolve.x, xz.y) * SHAPE_SCALE;
  vec4 n = noise3(uvw);
  float lowFbm = dot(n.gba, FBM_WEIGHTS);
  float base = remap(n.r, lowFbm - 1.0, 1.0, 0.0, 1.0);
  // The column keeps its optical depth (cloudPhysics' τ) over the shorter height.
  base *= heightGradient(hf, floorHf) / (1.0 - floorHf);
  base = remap(base, 1.0 - cov, 1.0, 0.0, 1.0) * cov;
  // A closed deck still has structure: undulating, lumpy base.
  column = mix(1.0, 0.35 + 1.1 * lowFbm, smoothstep(0.75, 1.0, c));
  base *= column;
  if (base <= 0.0) return 0.0;

  if (detail) {
    // Its own drift: the same wind, wrapped by the detail tile instead.
    vec2 dxz = pn - uWindDetail;
    vec3 duvw = vec3(dxz.x, y - uEvolve.y, dxz.y) * DETAIL_SCALE;
    vec4 d = noise3(duvw);
    float hfFbm = dot(d.gba, FBM_WEIGHTS);
    // Wispy bottoms, billowy tops; the cloud glaciates only well above the freezing level
    // (water stays supercooled to about −10 … −20 °C): softer, fibrous edges (anvils, ice tops).
    float altitude = hf * uThickness + uBase;
    float ice = smoothstep(uFreezeAlt + 1500.0, uFreezeAlt + 3000.0, altitude);
    float modifier = mix(hfFbm, 1.0 - hfFbm, clamp((hf - floorHf) * 6.0, 0.0, 1.0) * (1.0 - ice * 0.7));
    base = remap(base, modifier * (0.5 + 0.2 * ice), 1.0, 0.0, 1.0);
  }
  return clamp(base, 0.0, 1.0);
}

float density(vec3 p, float hf, bool detail) {
  float column, floorHf;
  return density(p, hf, detail, column, floorHf);
}
`;
