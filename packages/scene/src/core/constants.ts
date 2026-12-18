import { AdditiveBlending } from "three";

export const RENDER_ORDER = {
  sky: -2,
  skyGrade: -1,
  sunGlow: -0.5,
  stars: 0,
  moon: 1,
  clouds: 2,
  precipitation: 4,
  thunder: 5,
  diamondDust: 6,
  lensFlare: 7,
  frost: 30,
} as const;

/** ACES exposure, tuned for drei <Sky>; cloud radiance and particles are tuned against it. */
export const TONE_EXPOSURE = 0.5;

/** Frame delta cap, s — a tab switch or hitch must not jump the simulation. */
export const MAX_DT = 0.1;

/** 1/s (MathUtils.damp): ~95 % of the way in a second, so a refetch snaps neither the cloud shell nor the dusk light. */
export const WEATHER_EASE = 3;

/** Billboards sit this far out along their display direction, inside the sky box. */
export const CELESTIAL_DISTANCE = 1400;

/** Radius, degrees (drei <Sky> is patched to it). Preetham's real ~0.53° is a dot at FOV 50 on a phone. */
export const SUN_DISC_DEG = 1.4;

/** Light added in display space, never tone-mapped or encoded: sRGB's toe would lift its faint falloff into a blob. */
export const DISPLAY_OVERLAY = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
  blending: AdditiveBlending,
} as const;
