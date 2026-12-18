// Additive, not tone-mapped. Preetham's disc tone-maps to a flat white dot that doesn't read as a light source; a
// bright rim hugging the disc plus a wide halo of lit air does.

export const SUN_GLOW_FRAG = /* glsl */ `
uniform vec3 uColor;      // display space, × strength
uniform float uSpread;    // rim + halo gain
uniform float uHalfDeg;   // half-size of the quad, degrees
uniform float uDiscDeg;   // the sky's disc radius, degrees

varying vec2 vUv;

void main() {
  float r = length(vUv - 0.5) * 2.0 * uHalfDeg;   // degrees from the centre
  float core = 1.0 - smoothstep(uDiscDeg * 0.5, uDiscDeg * 1.1, r);
  // Next to the disc the sky is already bright: the rim and halo must stay
  // under white there, or the disc loses its edge in a blob.
  float rim = exp(-max(r - uDiscDeg, 0.0) / 1.1);
  float halo = exp(-r / 5.0) * (1.0 - smoothstep(uHalfDeg * 0.6, uHalfDeg, r));
  gl_FragColor = vec4(uColor * (core * 0.35 + (rim * 0.15 + halo * 0.07) * uSpread), 1.0);
}
`;
