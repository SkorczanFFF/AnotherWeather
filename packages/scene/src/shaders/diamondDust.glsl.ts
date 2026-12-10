// Diamond dust (layers/DiamondDust.tsx): crystals through the frame's whole depth, each seen only in its glints.

import { DIAMOND_DUST } from "../core/palette";
import { CAMERA_PITCH, PARALLAX_RANGE } from "../core/worldFrame";
import { glslColor, glslFloat } from "./chunks.glsl";

/** A glint's 1/e half-width, s, seen for about a tenth of a second: the real one lasts milliseconds (a turning face
 * sweeps the sun's half-degree image past the eye at twice its turn), which the eye takes in as such a blink. */
const GLINT_WIDTH = 0.04;
/** A glint's size 1 unit away, px, shrinking with distance down to MIN_PX. */
const GLINT_PX = 30;
const MIN_PX = 2;
/** Units: nearer, a glint is brighter than the screen's white; further, it dims as a point of light does, with the
 * square of its distance. */
const FULL_TO = 25;

export const DUST_VERT = /* glsl */ `
attribute vec3 aGlint;   // seconds between its glints, its cycles' offset, how fast it sinks (its size)
uniform vec3 uDrift;     // wind and fall so far, units
uniform vec3 uFrame;     // tan of the frame's bottom and top elevations, tan of its horizontal half-angle (padded)
uniform float uTime;
uniform float uPixelRatio;
varying float vAlpha;
varying float vSize;

// lowbias32 (Chris Wellons): exact for any cycle number, and cheaper than sin() on a weak GPU's CPU-run vertices.
uint dustHash(uint x) {
  x ^= x >> 16;
  x *= 0x7feb352du;
  x ^= x >> 15;
  x *= 0x846ca68bu;
  x ^= x >> 16;
  return x;
}

// A crystal shows only while a face turns the sun to the eye: one glint at a random moment of each of its cycles,
// as bright as the face is well turned.
float glint() {
  float cycle = uTime / aGlint.x + aGlint.y;
  uint h = dustHash(uint(gl_VertexID) ^ dustHash(uint(cycle)));
  float dt = (fract(cycle) - mix(0.15, 0.85, float(h & 0xffffu) / 65535.0)) * aGlint.x;
  return exp(-dt * dt / ${glslFloat(GLINT_WIDTH * GLINT_WIDTH)}) * mix(0.6, 1.0, float(h >> 16) / 65535.0);
}

float halfWidth(float d, float y) {
  float depth = d * ${glslFloat(Math.cos(CAMERA_PITCH))} + y * ${glslFloat(Math.sin(CAMERA_PITCH))};
  return depth * uFrame.z + ${glslFloat(PARALLAX_RANGE)};
}

void main() {
  float flash = glint();
  // Between its glints outside the frame (a point size of 0 still draws a pixel), and nothing more to work out.
  if (flash < 0.01) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 1.0;
    return;
  }
  // position: where in the frame (0..1 across, 0..1 up) at its horizontal distance (z). The drift wraps within the
  // frame at that distance, so a far crystal crosses the screen slowly; along the view it would only change the
  // distance a little. Widened by the parallax's reach, which near the eye is much of the frame.
  float d = position.z;
  float bottom = d * uFrame.x - ${glslFloat(PARALLAX_RANGE)};
  float top = d * uFrame.y + ${glslFloat(PARALLAX_RANGE)};
  float y = mix(bottom, top, fract(position.y + uDrift.y * aGlint.z / (top - bottom)));
  // The wind wraps across the width at the crystal's own height: one its fall changes would slide it sideways.
  float hw0 = halfWidth(d, mix(bottom, top, position.y));
  float x = (fract(position.x + uDrift.x / (2.0 * hw0)) * 2.0 - 1.0) * halfWidth(d, y);
  vec4 mv = modelViewMatrix * vec4(x, y, -d, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(${glslFloat(GLINT_PX)} / -mv.z, ${glslFloat(MIN_PX)}) * uPixelRatio;
  vSize = gl_PointSize;
  vAlpha = flash * min(1.0, ${glslFloat(FULL_TO * FULL_TO)} / (d * d));
}
`;

export const DUST_FRAG = /* glsl */ `
uniform float uGlitter;
varying float vAlpha;
varying float vSize;

void main() {
  // A core a pixel wide whatever the point's size, in a glow falling as 1/r to its edge.
  float r = distance(gl_PointCoord, vec2(0.5));
  float strength = max(clamp(1.8 - r * vSize, 0.0, 1.0), clamp(0.05 / r - 0.1, 0.0, 1.0));
  gl_FragColor = vec4(${glslColor(DIAMOND_DUST)}, strength * vAlpha * uGlitter);
  #include <colorspace_fragment>
}
`;
