// Lens flare: what a camera lens adds around a bright source — ghosts of the
// aperture strung along the line from the source through the frame's centre,
// a faint rainbow ring and diffraction spikes at the source. Additive in
// display space. One quad per ghost and one round the source for the ring and spikes,
// placed by the vertex shader: a full-screen pass paid for every pixel of a
// frame the flare barely touches. Clouds over the source put it out: the vertex
// shader reads the cloud cover around the source.

import { FLARE_GHOST_TINTS, FLARE_RING_INNER, FLARE_RING_OUTER, FLARE_SPIKES } from "../core/palette";
import { glslColor } from "./chunks.glsl";

/** Quads: one per ghost, then the source's (ring and spikes). */
export const FLARE_GHOSTS = FLARE_GHOST_TINTS.length;

export const LENS_FLARE_VERT = /* glsl */ `
uniform sampler2D uClouds;  // the resolved cloud target (transparent 1×1 without one)
uniform vec2 uSource;    // source uv; may lie off the frame
uniform vec2 uTap;       // cloud-cover tap spacing, uv
uniform float uAspect;   // width / height

varying vec2 vUv;
varying float vClear;
// The quad's element, the same at its four corners: centre and radius (frame
// heights, x × aspect), tint × gain, 1 a hexagon, 0 a disc, −1 the source's quad.
varying vec2 vCentre;
varying float vRadius;
varying vec3 vTint;
varying float vHex;

// Ghost centres along the axis, as a share of the source's offset from the
// centre (1 = the source, −1 = mirrored through the centre), radius, tint.
const float AT[${FLARE_GHOSTS}] = float[](0.55, 0.22, -0.18, -0.42, -0.7, -1.05);
const float RADIUS[${FLARE_GHOSTS}] = float[](0.028, 0.05, 0.022, 0.075, 0.04, 0.12);
const vec3 TINT[${FLARE_GHOSTS}] = vec3[](${FLARE_GHOST_TINTS.map(glslColor).join(", ")});
const float GAIN[${FLARE_GHOSTS}] = float[](0.6, 0.35, 0.7, 0.3, 0.45, 0.22);
// The source's quad: the ring's outer fade (0.42 + 3.5 × 0.035) and the spikes (0.5).
const float SOURCE_REACH = 0.55;

float cover(vec2 uv) {
  return textureLod(uClouds, clamp(uv, 0.0, 1.0), 0.0).a;
}

void main() {
  float c = (cover(uSource) * 2.0
    + cover(uSource + vec2(uTap.x, 0.0)) + cover(uSource - vec2(uTap.x, 0.0))
    + cover(uSource + vec2(0.0, uTap.y)) + cover(uSource - vec2(0.0, uTap.y))) / 6.0;
  // A thin veil still lets a flare through; a cloud's body doesn't.
  vClear = 1.0 - smoothstep(0.15, 0.75, c);

  vec2 aspect = vec2(uAspect, 1.0);
  vec2 s = (uSource - 0.5) * aspect;
  int e = int(position.z + 0.5);
  float half_;
  if (e < ${FLARE_GHOSTS}) {
    vCentre = s * AT[e];
    vRadius = RADIUS[e];
    // Ghosts dim as the source nears the centre (the axis collapses) — as in a lens.
    vTint = TINT[e] * GAIN[e] * smoothstep(0.0, 0.2, length(s));
    vHex = float(e % 2);
    // A flat-top hexagon reaches 1 / cos 30° along x.
    half_ = vRadius * 1.16;
  } else {
    vCentre = s;
    vRadius = SOURCE_REACH;
    vTint = vec3(0.0);
    vHex = -1.0;
    half_ = SOURCE_REACH;
  }
  vec2 p = vCentre + position.xy * half_;
  vUv = p / aspect + 0.5;
  gl_Position = vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
}
`;

export const LENS_FLARE_FRAG = /* glsl */ `
uniform vec2 uSource;
uniform float uAspect;
uniform vec3 uColor;     // display space, × strength
uniform float uSpikes;   // diffraction spikes gain (1 for the sun, faint for the moon)

varying vec2 vUv;
varying float vClear;
varying vec2 vCentre;
varying float vRadius;
varying vec3 vTint;
varying float vHex;

// Hexagonal aperture distance (flat-top), 1 at the edge.
float hexDist(vec2 p) {
  p = abs(p);
  return max(p.x * 0.866025 + p.y * 0.5, p.y);
}

void main() {
  // Cloud over the source puts out the whole flare (vClear is the same at every vertex).
  if (vClear < 0.002) discard;
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  vec3 col = vec3(0.0);
  if (vHex >= 0.0) {
    // A ghost: odd ones carry the aperture's hexagon; a bright rim, a softer fill.
    vec2 d = (p - vCentre) / vRadius;
    float r = vHex > 0.5 ? hexDist(d) : length(d);
    if (r >= 1.0) discard;
    col = vTint * (1.0 - smoothstep(0.82, 1.0, r)) * (0.45 + 0.55 * smoothstep(0.55, 0.98, r));
  } else {
    // Faint rainbow ring round the source. The ring and the spikes are skipped
    // where they'd add under a twentieth of a display step.
    float ds = length(p - vCentre);
    float dr = (ds - 0.42) / 0.035;
    if (abs(dr) < 3.5) {
      col += mix(${glslColor(FLARE_RING_INNER)}, ${glslColor(FLARE_RING_OUTER)}, smoothstep(0.38, 0.46, ds)) * exp(-dr * dr) * 0.16;
    }
    // Diffraction spikes: six thin rays from the source, fading fast.
    if (ds < 0.5) {
      float ang = atan(p.y - vCentre.y, p.x - vCentre.x);
      float spikes = pow(abs(cos(ang * 3.0)), 60.0) * exp(-ds * 12.0) * uSpikes;
      col += ${glslColor(FLARE_SPIKES)} * spikes * 0.75;
    }
    if (col == vec3(0.0)) discard;
  }
  gl_FragColor = vec4(col * uColor * vClear, 1.0);
}
`;
