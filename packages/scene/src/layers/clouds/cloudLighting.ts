import { Color, MathUtils, Matrix3, Vector3 } from "three";
import { luminance } from "../../core/backdrop";
import { TONE_EXPOSURE } from "../../core/constants";
import { CLOUD_MOON, CLOUD_NIGHT_GLOW, CLOUD_SUN_HIGH, CLOUD_SUN_LOW, CLOUD_TWILIGHT } from "../../core/palette";
import type { SceneSignals } from "../../core/sceneSignals";
import { deckClosing, TWO_STREAM_K } from "../../params/cloudPhysics";
import type { ShellTargets } from "./shellTargets";

// The clouds' light for this frame: key light (sun ↔ moon crossfade), its
// march and phase directions, ambient, adaptation and aerial-perspective haze.
// Pure: reads the signals and the eased shell, writes into `out`.

/** The march's lighting inputs; the march material's uniforms hold these same objects. */
export interface CloudLight {
  lightColor: Color;
  /** Light march: display azimuth, real altitude. */
  lightDir: Vector3;
  /** Phase (silver lining, forward glow): the full display direction. */
  phaseDir: Vector3;
  ambientTop: Color;
  ambientBottom: Color;
  hazeColor: Color;
}

export function createCloudLight(): CloudLight {
  return {
    lightColor: new Color(),
    lightDir: new Vector3(0, 1, 0),
    phaseDir: new Vector3(0, 0, -1),
    ambientTop: new Color(),
    ambientBottom: new Color(),
    hazeColor: new Color(),
  };
}

/**
 * Under a closed deck the eye adapts: by day the cloud light is raised by
 * (1 + TWO_STREAM_K·τ)^ADAPT_POWER, at most ADAPT_MAX — thick decks stay darker
 * than thin ones, but grey, not black. The horizon haze isn't raised, so the
 * deck overhead ends up brighter than at the horizon, as a real overcast sky.
 */
const ADAPT_POWER = 0.35;
const ADAPT_MAX = 2.2;
const moonColor = new Color();
const UP = new Vector3(0, 1, 0);

// three's ACES filmic tone mapping (the renderer's; tonemapping_pars_fragment), as row-major matrices.
const ACES_IN = new Matrix3().set(0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777);
const ACES_OUT = new Matrix3().set(
  1.60475,
  -0.53108,
  -0.07367,
  -0.10208,
  1.10813,
  -0.00605,
  -0.00327,
  -0.07276,
  1.07602,
);
const ACES_IN_INV = ACES_IN.clone().invert();
const ACES_OUT_INV = ACES_OUT.clone().invert();
const toned = new Vector3();

/** The RRT + ODT fit solved for its input (a quadratic); kept under 0.95, where the input is ~5 and climbs steeply. */
function untoneFit(y: number): number {
  if (y <= 0) return 0;
  const out = Math.min(y, 0.95);
  const a = 1 - 0.983729 * out;
  const b = 0.0245786 - 0.432951 * out;
  const c = -(0.000090537 + 0.238081 * out);
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

/**
 * The haze in the cloud composite's units: the horizon's colour (`<SkyGrade>` draws it untone-mapped) scaled to the
 * luminance three's ACES at TONE_EXPOSURE (WeatherScene) maps back to it. A plain scale: the exact inverse per
 * channel would match a fully hazed cloud's hue too, but tint partly hazed ones past the horizon's (bluer by day).
 */
function hazeRadiance(out: Color, horizon: Color): Color {
  const y = luminance(horizon.r, horizon.g, horizon.b);
  if (y <= 0) return out.setRGB(0, 0, 0);
  const v = toned.set(horizon.r, horizon.g, horizon.b).applyMatrix3(ACES_OUT_INV);
  v.set(untoneFit(v.x), untoneFit(v.y), untoneFit(v.z)).applyMatrix3(ACES_IN_INV);
  const exact = luminance(Math.max(0, v.x), Math.max(0, v.y), Math.max(0, v.z));
  return out.copy(horizon).multiplyScalar(((exact / y) * 0.6) / TONE_EXPOSURE);
}

export function cloudLighting(
  s: SceneSignals,
  shell: Pick<ShellTargets, "coverage" | "opticalDepth" | "gloom">,
  out: CloudLight,
): CloudLight {
  // Key light: the low sun lights the deck's base (red) until Earth's shadow reaches it; light through a deck fades
  // with the daylight (the twilight sky's blue in that shadow), light through mist with the sun.
  const under = s.underLit * s.sunOnDeck;
  const sunVis = under + (1 - s.underDeck) * s.daylight + s.underDeck * (1 - s.air) * s.day;
  const red = (1 - MathUtils.smoothstep(s.sunAltDeg, -3, 22)) * (under / Math.max(sunVis, 1e-4));
  // Sun and moon crossfade: a switch would jump ~6× in brightness at dusk.
  // The light march uses the real altitude (signals.sunLightDir); the phase
  // (silver lining, forward glow) the full display direction, so it sits
  // around the visible disc, not off-frame above it.
  const sunEnergy = 1.3 * sunVis;
  const moonEnergy = 1.4 * s.moonIntensity * (1 - sunVis);
  const lightColor = out.lightColor
    .copy(CLOUD_TWILIGHT)
    .lerp(CLOUD_SUN_HIGH, s.sunOnDeck)
    .lerp(CLOUD_SUN_LOW, red)
    .multiplyScalar(sunEnergy);
  lightColor.add(moonColor.copy(CLOUD_MOON).multiplyScalar(moonEnergy));
  // A low sun that can't get under the deck lights it through the top: from above,
  // with no silver lining or forward glow round the hidden disc (mist only dims it).
  // A thick one scatters any sun's light past all direction: from above at noon too.
  const through = (1 - s.underDeck) * Math.max(s.lowSun, MathUtils.smoothstep(shell.opticalDepth, 10, 30));
  const lightDir = out.lightDir
    .copy(s.sunLightDir)
    .lerp(UP, through)
    .multiplyScalar(sunEnergy)
    .addScaledVector(s.moonLightDir, moonEnergy);
  if (lightDir.lengthSq() < 1e-8) lightDir.copy(s.sunLightDir);
  lightDir.normalize();
  const phaseDir = out.phaseDir
    .copy(s.sunDir)
    .lerp(UP, through)
    .multiplyScalar(sunEnergy)
    .addScaledVector(s.moonDir, moonEnergy);
  if (phaseDir.lengthSq() < 1e-8) phaseDir.copy(s.sunDir);
  phaseDir.normalize();
  // Daylight adaptation under a closed deck (see ADAPT_POWER).
  const closed = deckClosing(shell.coverage);
  const adapt =
    1 + closed * s.daylight * (Math.min(ADAPT_MAX, (1 + TWO_STREAM_K * shell.opticalDepth) ** ADAPT_POWER) - 1);
  lightColor.multiplyScalar(adapt);
  // Thick storm and rain clouds starve their own bases of light.
  const gloom = shell.gloom;
  out.ambientTop.copy(s.hemiSky).multiplyScalar(1.35 * (1 - gloom) * adapt);
  const ambientBottom = out.ambientBottom
    .copy(s.hemiGround)
    .multiplyScalar(0.45)
    .lerp(s.hemiSky, 0.4)
    .multiplyScalar((1 - gloom) * adapt);
  // Night: undersides pick up a faint warm glow from towns below.
  ambientBottom.r += CLOUD_NIGHT_GLOW.r * s.night;
  ambientBottom.g += CLOUD_NIGHT_GLOW.g * s.night;
  ambientBottom.b += CLOUD_NIGHT_GLOW.b * s.night;
  // Fully hazed, a cloud shows as the haze band behind it at any light: far clouds and a low deck's far base meet
  // the horizon without an edge.
  hazeRadiance(out.hazeColor, s.horizonColor);
  return out;
}
