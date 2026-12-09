import { Color, MathUtils } from "three";
import { skyClosure } from "../params/cloudPhysics";
import type { SceneParams } from "../params/sceneParams";
import { WEATHER_EASE } from "./constants";
import {
  DAY_HAZE,
  GROUND_DAY,
  GROUND_NIGHT,
  HAZE_OVERCAST_DAY,
  HAZE_OVERCAST_DIM,
  HAZE_OVERCAST_DUSK,
  HAZE_OVERCAST_NIGHT,
  HEAT_HAZE,
  HEMI_DAY,
  HEMI_NIGHT,
  HEMI_OVERCAST,
  NIGHT_HAZE,
  RIME_FOG,
  SKY_OVERCAST_DAY,
  SKY_OVERCAST_DIM,
  SKY_OVERCAST_DUSK,
  SKY_OVERCAST_NIGHT,
  SUN_HIGH,
  SUN_LOW,
  TWILIGHT,
} from "./palette";
import type { SceneSignals } from "./sceneSignals";
import { EARTH_RADIUS_M, effectiveVisibilityM, heatShimmer } from "./worldFrame";

// Light and colour of the sky from the REAL sun altitude and the weather:
// day/night factors, how far the deck greys the sky, haze, the horizon colour
// and the light colours the clouds use. Pure: writes only into the signals.

const smoothstep = MathUtils.smoothstep;
const scratch = new Color();
const scratchDusk = new Color();
/** Eases from the first frame's value (signals start at −1). */
const ease = (current: number, target: number, dt: number): number =>
  current < 0 ? target : MathUtils.damp(current, target, WEATHER_EASE, dt);
/** Refraction at the horizon (~0.6°) plus the deck's reach towards the sun in the frame, degrees. */
const SHADOW_SLACK_DEG = 1;

/**
 * Writes day, night, warmth, lowSun, underLit, underDeck, air, hiddenDusk, cloudShadowDeg, sunDisc, moonDisc, overcast,
 * cloudFill, haze, horizonColor, overcastColor, sunColorDisplay, moonIntensity, hemiSky and hemiGround. Needs this
 * frame's sunAltDeg, moonAltDeg and moonFraction.
 */
export function updateSkyLight(s: SceneSignals, params: SceneParams, dt: number): void {
  const a = s.sunAltDeg;
  daylight(s, a);
  deckShading(s, params.clouds);
  cloudShadow(s, params, dt);
  hazeAndHorizon(s, params, a, dt);
  lightColours(s, a);
}

/** Day / night factors from the real sun altitude (degrees). */
function daylight(s: SceneSignals, a: number): void {
  s.day = smoothstep(a, -2, 8);
  s.night = 1 - smoothstep(a, -12, -3);
  s.warmth = (1 - smoothstep(a, 2, 18)) * smoothstep(a, -8, 0);
  s.lowSun = 1 - smoothstep(a, 0, 10);
  s.sunDisc = smoothstep(a, -1, 0.5);
  // The moon's display position sits low in the horizon haze for longer.
  s.moonDisc = smoothstep(s.moonAltDeg, -1, 2);
}

/** The low cover closing from `lowFrom`, or (× 0.8) the low/mid sky closing from `skyFrom`. */
function deckRamp(clouds: SceneParams["clouds"], lowFrom: number, skyFrom: number): number {
  return Math.max(smoothstep(clouds.low, lowFrom, 1.0), smoothstep(skyClosure(clouds), skyFrom, 1.0) * 0.8);
}

function deckShading(s: SceneSignals, clouds: SceneParams["clouds"]): void {
  // Only a closing low/mid deck greys the sky — the gaps of a broken one
  // show clear blue; cirrus (in the total) only veils it.
  s.overcast = deckRamp(clouds, 0.8, 0.85);
  // The frame never shows the zenith, so a broken deck already fills most
  // of it with bright cloud (what the UI glass sits over).
  s.cloudFill = deckRamp(clouds, 0.55, 0.7);
}

/** Earth's shadow climbs as the sun sinks: a deck h metres up leaves it at √(2h/R) of solar depression. */
// One key light lights every layer, so cirrus over a low deck goes dark with the deck.
function cloudShadow(s: SceneSignals, params: SceneParams, dt: number): void {
  const { clouds, cloudPhysics } = params;
  // Blended, not switched: a deck thinning past ~10 % doesn't jump the cutoff.
  const deckM = MathUtils.lerp(
    cloudPhysics.highAltM,
    cloudPhysics.deckBaseM,
    smoothstep(clouds.low + clouds.mid, 0.05, 0.2),
  );
  const shadowDeg = MathUtils.RAD2DEG * Math.sqrt((2 * deckM) / EARTH_RADIUS_M) + SHADOW_SLACK_DEG;
  s.cloudShadowDeg = ease(s.cloudShadowDeg, shadowDeg, dt);
}

function hazeAndHorizon(s: SceneSignals, params: SceneParams, a: number, dt: number): void {
  const { fog, temperatureC } = params;
  // Koschmieder — 95 % extinction at the visibility distance.
  const heat = heatShimmer(temperatureC);
  const visibility = effectiveVisibilityM(fog.visibilityM, temperatureC);
  s.haze = MathUtils.clamp(1 - (Math.log10(visibility) - 2.5) / 1.9, 0, 1);
  // The low sun's light crosses ~100 km of the lowest air to reach the clouds: below ~3 km
  // visibility none of it arrives, from ~15 km all of it. Under a closed deck its way in is
  // a gap far off at the horizon besides: below ~7 km none, above ~20 km a third of the glow.
  s.air = ease(s.air, 1 - smoothstep(s.haze, 0.12, 0.5), dt);
  const clearAir = 1 - smoothstep(s.haze, 0.05, 0.3);
  s.underDeck = ease(s.underDeck, 1 - s.overcast * (1 - 0.3 * clearAir), dt);
  s.underLit = s.underDeck * s.air;
  s.hiddenDusk = s.lowSun * (1 - s.night) * (1 - s.underLit);

  // Warm from a low sun down through twilight, dimming until night takes over —
  // not keyed to `warmth`, which is back to 0 by −8° while the horizon still glows.
  // Mist mutes it to a pale glow.
  const horizon = s.horizonColor
    .copy(DAY_HAZE)
    .lerp(TWILIGHT, (1 - smoothstep(a, 2, 18)) * (0.3 + 0.7 * s.air))
    .multiplyScalar(1 - 0.55 * (1 - smoothstep(a, -8, 0)));
  horizon.lerp(NIGHT_HAZE, s.night);
  if (heat > 0) horizon.lerp(HEAT_HAZE, heat * 0.5 * s.day);
  // Under an overcast at dusk the haze goes dark (keyed to lowSun, not warmth): warm where
  // the low sun lights the deck's base from below, grey where it can't get under (underLit).
  const tint = overcastTint(scratch, s, HAZE_OVERCAST_DAY, HAZE_OVERCAST_DIM, HAZE_OVERCAST_DUSK, HAZE_OVERCAST_NIGHT);
  // At dusk the clear-sky glow left in the remaining 15 % needs the sun under the deck too.
  horizon.lerp(tint, s.overcast * (0.85 + 0.15 * s.hiddenDusk));
  if (fog.rime) horizon.lerp(RIME_FOG, 0.6 * (1 - s.night * 0.85));
  // Under a storm the light at the horizon is dim too.
  if (params.thunder) horizon.multiplyScalar(0.72);
}

/** An overcast's tint by day, at dusk (warm where the low sun gets under the deck, `dim` where it can't) and at night. */
function overcastTint(out: Color, s: SceneSignals, day: Color, dim: Color, dusk: Color, night: Color): Color {
  return out.copy(day).lerp(scratchDusk.copy(dim).lerp(dusk, s.underLit), s.lowSun).lerp(night, s.night);
}

/** Light colours for the clouds, and the overcast's grey. */
function lightColours(s: SceneSignals, a: number): void {
  overcastTint(s.overcastColor, s, SKY_OVERCAST_DAY, SKY_OVERCAST_DIM, SKY_OVERCAST_DUSK, SKY_OVERCAST_NIGHT);
  s.sunColorDisplay
    .copy(SUN_LOW)
    .lerp(SUN_HIGH, smoothstep(a, 0, 20))
    .convertLinearToSRGB();
  s.moonIntensity =
    s.night * smoothstep(s.moonAltDeg, -1, 5) * (0.25 + 0.75 * s.moonFraction) * 0.45 * (1 - 0.7 * s.overcast);
  // The twilight sky still lights clouds in Earth's shadow, fading out by −8°.
  s.hemiSky.copy(HEMI_NIGHT).lerp(HEMI_DAY, Math.max(s.day, 0.35 * smoothstep(a, -8, -1)));
  s.hemiSky.lerp(scratch.copy(HEMI_OVERCAST).multiplyScalar(0.25 + 0.75 * s.day), s.overcast * 0.7);
  s.hemiGround.copy(GROUND_NIGHT).lerp(GROUND_DAY, s.day);
}
