/**
 * Scene palette (sRGB hex → linear via Color). Read-only: copy into a scratch
 * colour before changing it. Look-alike pairs differ on purpose, as noted.
 */
import { Color } from "three";

// Horizon haze and fog → signals.horizonColor (skyLight).
export const DAY_HAZE = new Color("#c8d8e6");
export const TWILIGHT = new Color("#eda476");
export const NIGHT_HAZE = new Color("#141c30");
/** Darker than the sky's overcast veil: the horizon sits under far more cloud. */
export const HAZE_OVERCAST_DAY = new Color("#a3abb5");
/** At night: warm, a touch over the deck its town glow lights (CLOUD_NIGHT_GLOW), a tuned match. */
export const HAZE_OVERCAST_NIGHT = new Color("#2b2729");
/** Under a deck whose base glows at sunset: a dimmed, desaturated cousin of the cloud light. */
export const HAZE_OVERCAST_DUSK = new Color("#6e4038");
/** Under a deck as the daylight fails after sunset: grey, not red. */
export const HAZE_OVERCAST_DIM = new Color("#4b4f58");
export const RIME_FOG = new Color("#e2e8ef");
export const HEAT_HAZE = new Color("#dccdb0");

// The sun's colour high up and the deepest it gets → signals.sunColorDisplay (glow, flare, rays).
export const SUN_LOW = new Color("#ff8f4d");
export const SUN_HIGH = new Color("#fff3df");

// Ambient → signals.hemiSky / hemiGround.
export const HEMI_DAY = new Color("#a9c6e8");
export const HEMI_NIGHT = new Color("#1c2740");
export const HEMI_OVERCAST = new Color("#8f98a3");
/** A plain deck by day: whiter; a storm's (stormDim) keeps HEMI_OVERCAST. */
export const HEMI_OVERCAST_DAY = new Color("#d4d8dc");
export const GROUND_DAY = new Color("#5b5a55");
export const GROUND_NIGHT = new Color("#0d1018");

// Sky overlay (SkyGrade): the blue hour's and the night's gradients, and the overcast veil.
export const SKY_TWILIGHT_ZENITH = new Color("#16305e");
export const SKY_TWILIGHT_HORIZON = new Color("#3f5a8a");
export const SKY_NIGHT_ZENITH = new Color("#05081a");
export const SKY_NIGHT_HORIZON = new Color("#172443");
export const SKY_OVERCAST_DAY = new Color("#b2bac4");
/** The overcast veil at night: the deck as the clouds draw it, warm from the town glow. */
export const SKY_OVERCAST_NIGHT = new Color("#1f1d21");
export const SKY_OVERCAST_DUSK = new Color("#6a3a33");
export const SKY_OVERCAST_DIM = new Color("#474b54");

// Cloud key light (cloudLighting), by signals.sunlight. Redder low end than the sun disc:
// light reaching a cloud base at dusk has crossed far more air.
export const CLOUD_SUN_LOW = new Color("#ff5f2e");
export const CLOUD_SUN_HIGH = new Color("#fff3e4");
/** Light through a deck in Earth's shadow: the twilight sky's blue, about as bright to an adapted eye. */
export const CLOUD_TWILIGHT = new Color("#d6e2ff");
export const CLOUD_MOON = new Color("#a9bedf");
/** Faint warm town glow on cloud undersides at night (linear, added to the ambient). */
export const CLOUD_NIGHT_GLOW = new Color(0.03, 0.022, 0.017);
/** Lightning lighting a cloud from inside (linear, GLSL in the march). */
export const CLOUD_LIGHTNING = new Color(0.8, 0.85, 1.0);

// Sky overlay literals (linear, GLSL in SkyGrade): the ground band under the horizon and the lightning flash.
export const SKY_GROUND = new Color(0.012, 0.014, 0.018);
export const SKY_FLASH = new Color(0.86, 0.9, 1.0);

// Night sky and moon.
/** The stars' white, a display value as written (StarField). */
export const STAR = new Color(0.92, 0.95, 1.0);
/** Moon disc albedo tint (Moon). */
export const MOON_DISC = new Color("#f4f1ea");
/** Moon lens flare, used as display values like the sun's (LensFlare). */
export const MOON_FLARE = new Color("#dfe7ff");

// Lens flare (LensFlare), display values as written: each ghost's tint along the axis from the source, the rainbow
// ring's inner and outer edge, the spikes.
export const FLARE_GHOST_TINTS = [
  new Color(1.0, 0.85, 0.55),
  new Color(0.55, 0.9, 0.75),
  new Color(0.85, 0.6, 1.0),
  new Color(0.5, 0.75, 1.0),
  new Color(1.0, 0.7, 0.5),
  new Color(0.6, 0.85, 1.0),
];
export const FLARE_RING_INNER = new Color(1.0, 0.45, 0.35);
export const FLARE_RING_OUTER = new Color(0.4, 0.6, 1.0);
export const FLARE_SPIKES = new Color(1.0, 0.95, 0.85);

// Precipitation particles (kinds.ts), as three.quarks takes them (no colour space); each kind sets its own alpha.
export const RAIN = new Color(0.84, 0.89, 0.96);
/** Rain and drizzle against a bright sky: darker than it, as each drop shows the ground below it. */
export const RAIN_DAY = new Color(0.16, 0.18, 0.22);
export const FREEZING_RAIN = new Color(0.92, 0.96, 1.0);
export const SNOW = new Color(1.0, 1.0, 1.0);
export const SNOW_GRAINS = new Color(0.94, 0.96, 1.0);
export const HAIL = new Color(0.97, 0.98, 1.0);

// Lightning bolt: glow and core (Thunder).
export const BOLT_GLOW = new Color("#c9d6ff");
export const BOLT_CORE = new Color("#f4f7ff");

// Frost on the pane, by day and dimmed at night (FrostGlass).
export const FROST_DAY = new Color("#e9f2fb");
export const FROST_NIGHT = new Color("#5d6b82");

export const DIAMOND_DUST = new Color("#ffffff");
