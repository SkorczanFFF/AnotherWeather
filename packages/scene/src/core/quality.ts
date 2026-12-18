/** Quality tiers, lowest first. */
export const QUALITY_TIERS = ["potato", "lite", "low", "medium", "high"] as const;
export type QualityTier = (typeof QUALITY_TIERS)[number];

/**
 * The default parallax amount (0..1): with the tier, the scene's other view setting. Here, not in
 * worldFrame, so a page can read it without three.js (the tab loads the scene later, in its own chunk).
 */
export const DEFAULT_PARALLAX = 0.15;

/**
 * How often the scene draws: "auto" at CALM_FPS, or its tier's rate while rain or snow falls, a cap in fps, or
 * "still": nothing moves, and it draws only to settle after a change and once a minute for the sun and moon.
 */
export type FrameRate = "auto" | "still" | number;

/** Auto's rate under a calm sky: clouds drift too slowly to show more, and the graphics card does half the work. */
export const CALM_FPS = 30;

// Every tier draws the same sky: the lowest two render under the CSS pixel size, as a frame costs ∝ its pixels.
// Particle counts are simultaneous maxima at full intensity: emission rate = count × intensity / mean life.

export interface VolumetricBudget {
  /** Cloud render-target size relative to the canvas (per axis). */
  scale: number;
  /** Lit (expensive) samples per ray — the adaptive march's cap; empty air is crossed cheaply. */
  steps: number;
  /** Steps towards the light per sample. */
  lightSteps: number;
  /** Edge length of the 3D noise texture. */
  noiseSize: number;
  /** Rays stop here (m); beyond it clouds have faded into the haze. */
  maxDistance: number;
  /** Samples per pixel of the god-ray pass (radial march towards the sun). */
  raySamples: number;
}

export interface QualityBudget {
  /** Canvas pixels per CSS pixel, at most; under 1 the browser scales the canvas up. */
  dprMax: number;
  /** Auto's rate while rain or snow falls, and what PerformanceMonitor judges a higher cap by. */
  fps: number;
  volumetric: VolumetricBudget;
  rain: number;
  snow: number;
  hail: number;
  stars: number;
  /** Diamond dust crystals: each shows only in its glints, a few % of the time. */
  sparkles: number;
}

/** Low's clouds, which lite keeps at its smaller canvas (the target is a share of it). */
const LOW_CLOUDS: VolumetricBudget = {
  scale: 0.33,
  steps: 32,
  lightSteps: 4,
  noiseSize: 64,
  maxDistance: 40000,
  raySamples: 16,
};

export const QUALITY: Record<QualityTier, QualityBudget> = {
  high: {
    dprMax: 1.5,
    fps: 60,
    volumetric: { scale: 0.5, steps: 64, lightSteps: 6, noiseSize: 128, maxDistance: 60000, raySamples: 32 },
    rain: 1800,
    snow: 1100,
    hail: 260,
    stars: 1600,
    sparkles: 8000,
  },
  medium: {
    dprMax: 1.25,
    fps: 30,
    volumetric: { scale: 0.4, steps: 48, lightSteps: 5, noiseSize: 96, maxDistance: 50000, raySamples: 24 },
    rain: 1000,
    snow: 650,
    hail: 150,
    stars: 1000,
    sparkles: 6000,
  },
  low: {
    dprMax: 1,
    fps: 30,
    volumetric: LOW_CLOUDS,
    rain: 450,
    snow: 300,
    hail: 80,
    stars: 500,
    sparkles: 4000,
  },
  lite: {
    dprMax: 0.75,
    fps: 30,
    volumetric: LOW_CLOUDS,
    rain: 380,
    snow: 250,
    hail: 70,
    stars: 450,
    sparkles: 3000,
  },
  potato: {
    dprMax: 0.5,
    fps: 30,
    volumetric: { scale: 0.33, steps: 24, lightSteps: 2, noiseSize: 64, maxDistance: 30000, raySamples: 8 },
    rain: 300,
    snow: 200,
    hail: 60,
    stars: 400,
    sparkles: 1500,
  },
};

/** GLSL loop bound for the light march (loops need a constant bound). */
export const MAX_LIGHT_STEPS = Math.max(...Object.values(QUALITY).map((b) => b.volumetric.lightSteps));

export function initialTier(isMobile: boolean): QualityTier {
  return isMobile ? "low" : "high";
}

export function lowerTier(tier: QualityTier): QualityTier {
  return QUALITY_TIERS[Math.max(0, QUALITY_TIERS.indexOf(tier) - 1)];
}

/** GLSL loop bound for the god-ray march. */
export const MAX_RAY_SAMPLES = Math.max(...Object.values(QUALITY).map((b) => b.volumetric.raySamples));
