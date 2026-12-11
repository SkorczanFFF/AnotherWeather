import { Color, MathUtils } from "three";
import { deckClosing, skyClosure, stormDim, TWO_STREAM_K } from "../params/cloudPhysics";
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
  HEMI_OVERCAST_DAY,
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
/** Eases from the first frame's value (signals start at −1). */
const ease = (current: number, target: number, dt: number): number =>
  current < 0 ? target : MathUtils.damp(current, target, WEATHER_EASE, dt);
/** A tuned allowance, degrees: sunlight bent round the horizon on its way to the deck, and the deck's reach in the frame. */
const SHADOW_SLACK_DEG = 1;
/** suncalc's altitude carries the horizon's refraction below it; twilight is reckoned by the true depression. */
const HORIZON_REFRACTION_DEG = 0.48;
/**
 * An eye adapted through the day takes ~250 lx and more for daylight, whatever the sky. By ~2 lx, a clear sky's a few
 * minutes after civil dusk (3 lx at −6°, when outdoor work needs lamps), it is night: in Poland 35–40 minutes after a
 * December sunset (seen 11.12). log10 lux.
 */
const DAYLIGHT_LOG_LUX = 2.4;
const NIGHT_LOG_LUX = Math.log10(2);
/** Night comes in as the clear sky's light falls under this share: the stars, the moon's light, night's colours. */
const NIGHT_FROM_DAY = 0.5;
/** The overcast's tint is `dim` at this daylight and turns to night's under it. */
const NIGHT_TINT_LIGHT = 0.3;
/** A closed deck's far gap lets the sun under it only this low, degrees. */
const GAP_SUN_DEG = 2;
/**
 * Sunset's colours build from this sun (degrees) to just after the given sunset, then fade with the light. The sky
 * where the sun sets shows no pink with it 3° up, half an hour before (seen in Poland, 11.12).
 */
const GLOW_FROM_DEG = 2;
const GLOW_FULL_DEG = -0.5;
/** Clear air's optical depth above red's for sRGB green and blue (Rayleigh, aerosol, ozone; fitted to the spectra). */
const SUN_TAU_G = 0.055;
const SUN_TAU_B = 0.2;
/** An eye adapted through the day takes the sun for white this high, degrees, and higher. */
const SUN_WHITE_DEG = 25;

/** The air mass towards a sun `altDeg` up (Kasten & Young 1989): 1 at the zenith, ~38 at the horizon. */
function airMass(altDeg: number): number {
  const a = Math.max(altDeg, 0);
  return 1 / (Math.sin(a * MathUtils.DEG2RAD) + 0.50572 * (a + 6.07995) ** -1.6364);
}
const WHITE_AIR_MASS = airMass(SUN_WHITE_DEG);

/** `white` in `sunlight` (signals.sunlight), never deeper than `deepest`: the sun low or set, a cloud base at dusk. */
export function inSunlight(out: Color, white: Color, deepest: Color, sunlight: Color): Color {
  out.copy(white).multiply(sunlight);
  return out.setRGB(Math.max(out.r, deepest.r), Math.max(out.g, deepest.g), Math.max(out.b, deepest.b));
}

/** The sky's light signals, from this frame's sunAltDeg, moonAltDeg and moonFraction: SceneDriver writes those first. */
export function updateSkyLight(s: SceneSignals, params: SceneParams, dt: number): void {
  const a = s.sunAltDeg;
  const clearLux = clearSkyLux(a - HORIZON_REFRACTION_DEG * (1 - smoothstep(a, -1, 1)));
  sunFactors(s, a, clearLux);
  // Only a closing low/mid deck greys the sky — the gaps of a broken one show clear blue; cirrus only veils it.
  s.overcast = Math.max(deckClosing(params.clouds.low), smoothstep(skyClosure(params.clouds), 0.85, 1) * 0.8);
  adaptedDaylight(s, params, clearLux, dt);
  cloudShadow(s, params, dt);
  hazeAndHorizon(s, params, a, dt);
  lightColours(s, params);
}

/** How light the world looks, 0..1: the light under the sky, lux, to an eye adapted to the day. */
const adapted = (lux: number) => smoothstep(Math.log10(Math.max(lux, 1e-6)), NIGHT_LOG_LUX, DAYLIGHT_LOG_LUX);

/** Day / night factors and the sun's light from the real sun altitude (degrees) and the clear sky's light (lux). */
function sunFactors(s: SceneSignals, a: number, clearLux: number): void {
  s.day = adapted(clearLux);
  s.night = 1 - smoothstep(s.day, 0, NIGHT_FROM_DAY);
  s.warmth = (1 - smoothstep(a, GLOW_FULL_DEG, GLOW_FROM_DEG)) * s.day;
  s.lowSun = 1 - smoothstep(a, 0, 10);
  // Blue goes first, then green: white, golden at 6°, orange within a degree of the horizon, never pink.
  const mass = Math.max(0, airMass(a) - WHITE_AIR_MASS);
  s.sunlight.setRGB(1, Math.exp(-SUN_TAU_G * mass), Math.exp(-SUN_TAU_B * mass));
  s.sunDisc = smoothstep(a, -1, 0.5);
  // The moon's display position sits low in the horizon haze for longer.
  s.moonDisc = smoothstep(s.moonAltDeg, -1, 2);
}

/**
 * Ground illuminance under a clear sky, lux, by the sun's altitude in degrees, twilight included (USNO Circular 171,
 * Janiczek & DeYoung 1987): 757 lx at 0°, 3 lx at −6°, 0.004 lx at −12°.
 */
function clearSkyLux(altDeg: number): number {
  const x = 753.66156;
  const u = Math.sin(altDeg * MathUtils.DEG2RAD);
  const cosS = Math.cos(Math.asin((x * Math.cos(altDeg * MathUtils.DEG2RAD)) / (x + 1)));
  const m = x * (cosS - u) + cosS;
  return (
    133775 * (Math.exp(-0.21 * m) * u + 0.0289 * Math.exp(-0.042 * m) * (1 + (altDeg + 90) * MathUtils.DEG2RAD * u))
  );
}

/** How light the world looks under this sky: the clear sky's light through the deck's two-stream transmission. */
function adaptedDaylight(s: SceneSignals, params: SceneParams, clearLux: number, dt: number): void {
  const deckT = 1 / (1 + TWO_STREAM_K * params.cloudPhysics.opticalDepth);
  s.daylight = ease(s.daylight, adapted(clearLux * MathUtils.lerp(1, deckT, s.overcast)), dt);
}

/**
 * Earth's shadow climbs as the sun sinks: a deck h metres up leaves it at √(2h/R) of solar depression. One key light
 * lights every layer, so cirrus over a low deck goes dark with the deck.
 */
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
  s.sunOnDeck = smoothstep(s.sunAltDeg, -s.cloudShadowDeg, 1.5 - s.cloudShadowDeg);
}

function hazeAndHorizon(s: SceneSignals, params: SceneParams, a: number, dt: number): void {
  const { fog, temperatureC } = params;
  const heat = heatShimmer(temperatureC);
  const visibility = effectiveVisibilityM(fog.visibilityM, temperatureC);
  s.haze = MathUtils.clamp(1 - (Math.log10(visibility) - 2.5) / 1.9, 0, 1);
  // The low sun's light crosses ~100 km of the lowest air: none arrives below ~3 km visibility, all from ~15 km;
  // a closed deck's far gap lets in none below ~7 km, a third above ~20 km.
  s.air = ease(s.air, 1 - smoothstep(s.haze, 0.12, 0.5), dt);
  const clearAir = 1 - smoothstep(s.haze, 0.05, 0.3);
  const gapSun = 1 - smoothstep(a, 0, GAP_SUN_DEG);
  s.underDeck = ease(s.underDeck, 1 - s.overcast * (1 - 0.3 * clearAir * gapSun), dt);
  s.underLit = s.underDeck * s.air;
  s.hiddenDusk = s.warmth * (1 - s.underLit);

  // Warm with sunset's glow, dimming with the light until night takes over.
  const horizon = s.horizonColor
    .copy(DAY_HAZE)
    .lerp(TWILIGHT, s.warmth * (0.3 + 0.7 * s.air))
    .multiplyScalar(0.45 + 0.55 * s.day);
  horizon.lerp(NIGHT_HAZE, s.night);
  if (heat > 0) horizon.lerp(HEAT_HAZE, heat * 0.5 * s.sunDisc);
  const tint = overcastTint(scratch, s, HAZE_OVERCAST_DAY, HAZE_OVERCAST_DIM, HAZE_OVERCAST_DUSK, HAZE_OVERCAST_NIGHT);
  // At dusk the clear-sky glow left in the remaining 15 % needs the sun under the deck too.
  horizon.lerp(tint, s.overcast * (0.85 + 0.15 * s.hiddenDusk));
  if (fog.rime) horizon.lerp(RIME_FOG, 0.6 * (1 - s.night * 0.85));
  // Under a storm the light at the horizon is dim too.
  if (params.thunder) horizon.multiplyScalar(0.72);
}

/**
 * An overcast's tint: by day; `dim` as the daylight fails after sunset, then night's; `dusk` where the low sun
 * lights the deck's base from under it, until Earth's shadow reaches it.
 */
function overcastTint(out: Color, s: SceneSignals, day: Color, dim: Color, dusk: Color, night: Color): Color {
  const toNight = Math.max(s.night, 1 - smoothstep(s.daylight, 0, NIGHT_TINT_LIGHT));
  return out
    .copy(day)
    .lerp(dim, 1 - smoothstep(s.daylight, NIGHT_TINT_LIGHT, 1))
    .lerp(dusk, s.underLit * s.warmth * s.sunOnDeck)
    .lerp(night, toNight);
}

/** Light colours for the clouds, and the overcast's grey. */
function lightColours(s: SceneSignals, params: SceneParams): void {
  overcastTint(s.overcastColor, s, SKY_OVERCAST_DAY, SKY_OVERCAST_DIM, SKY_OVERCAST_DUSK, SKY_OVERCAST_NIGHT);
  inSunlight(s.sunColorDisplay, SUN_HIGH, SUN_LOW, s.sunlight).convertLinearToSRGB();
  s.moonIntensity =
    s.night * smoothstep(s.moonAltDeg, -1, 5) * (0.25 + 0.75 * s.moonFraction) * 0.45 * (1 - 0.7 * s.overcast);
  // The twilight sky still lights clouds in Earth's shadow, fading with its light.
  s.hemiSky.copy(HEMI_NIGHT).lerp(HEMI_DAY, s.day);
  const deckLight = scratch.copy(HEMI_OVERCAST).lerp(HEMI_OVERCAST_DAY, s.daylight * (1 - stormDim(params)));
  s.hemiSky.lerp(deckLight.multiplyScalar(0.25 + 0.75 * s.daylight), s.overcast * 0.7);
  s.hemiGround.copy(GROUND_NIGHT).lerp(GROUND_DAY, MathUtils.lerp(s.day, s.daylight, s.overcast));
}
