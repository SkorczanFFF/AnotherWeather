// Precipitation kinds: what each particle system is built from (fixed) and
// what the weather sets on it (rates, fall speeds, colour, sway). Pure.

import { clamp01 } from "@aw/weather/math";
import type { Color, Texture } from "three";
import { RenderMode } from "three.quarks";
import { FREEZING_RAIN, HAIL, RAIN, RAIN_DAY, SNOW, SNOW_GRAINS } from "../../core/palette";
import type { QualityBudget } from "../../core/quality";
import type { PrecipVolume, ViewFrame } from "../../core/viewVolume";
import type { SceneParams } from "../../params/sceneParams";
import { getDotTexture, getSnowAtlas, SNOW_TILES } from "./textures";

export type Kind = "drizzle" | "rain" | "grains" | "snow" | "wet-snow" | "hail";

/** What a particle system is built from — fixed per kind. */
interface KindDef {
  mode: RenderMode;
  texture: () => Texture;
  volume: PrecipVolume;
  windFactor: number;
  sizeMin: number;
  sizeMax: number;
  /** Fall speed range, scene units/s (rain raises it with the rate). */
  fall: [number, number];
  /** Stretched billboards: streak length = |velocity| × stretch × size. */
  stretch?: number;
  tiles?: number;
  /** A flake's spin in its own plane, rad/s: each its own rate in this range, either way; it wobbles too (Flutter). */
  spin?: readonly [number, number];
}

// Streaks start further out than flakes: a drop 1.5 units away would stretch
// across ~30° of the frame.
const RAIN_VOLUME: PrecipVolume = { dNear: 3, dFar: 40, pad: 1.5 };
const SNOW_VOLUME: PrecipVolume = { dNear: 1.5, dFar: 30, pad: 1 };
const HAIL_VOLUME: PrecipVolume = { dNear: 3, dFar: 30, pad: 1 };
// Most snowflakes turn as they fall (Kajikawa 1982: ~80 % spiral or rotate). Each here turns visibly, 115–285°/s:
// one under ~30°/s reads as still on screen.
const SNOW_SPIN = [2, 5] as const;

// biome-ignore format: a table, two lines per kind so the kinds compare at a glance
export const KINDS: Record<Kind, KindDef> = {
  drizzle: {
    mode: RenderMode.StretchedBillBoard, texture: getDotTexture, volume: RAIN_VOLUME,
    windFactor: 0.9, sizeMin: 0.022, sizeMax: 0.032, fall: [6.5, 9], stretch: 0.9,
  },
  rain: {
    mode: RenderMode.StretchedBillBoard, texture: getDotTexture, volume: RAIN_VOLUME,
    windFactor: 0.7, sizeMin: 0.03, sizeMax: 0.045, fall: [14, 20], stretch: 1.1,
  },
  grains: {
    mode: RenderMode.BillBoard, texture: getDotTexture, volume: SNOW_VOLUME,
    windFactor: 0.5, sizeMin: 0.05, sizeMax: 0.08, fall: [3.5, 5],
  },
  snow: {
    mode: RenderMode.Mesh, texture: getSnowAtlas, volume: SNOW_VOLUME,
    windFactor: 0.55, sizeMin: 0.16, sizeMax: 0.3, fall: [1.1, 2], tiles: SNOW_TILES, spin: SNOW_SPIN,
  },
  // Wet flakes: smaller and faster.
  "wet-snow": {
    mode: RenderMode.Mesh, texture: getSnowAtlas, volume: SNOW_VOLUME,
    windFactor: 0.55, sizeMin: 0.12, sizeMax: 0.2, fall: [2.6, 3.6], tiles: SNOW_TILES, spin: SNOW_SPIN,
  },
  // Short streaks — hail is fast enough to blur.
  hail: {
    mode: RenderMode.StretchedBillBoard, texture: getDotTexture, volume: HAIL_VOLUME,
    windFactor: 0.4, sizeMin: 0.07, sizeMax: 0.12, fall: [22, 28], stretch: 0.3,
  },
};

/** What changes with the weather — applied to the live system every frame. */
interface SystemSpec {
  kind: Kind;
  /** Simultaneous particles at full intensity. */
  max: number;
  /** 0..1 — scales emission. */
  intensity: number;
  fallMin: number;
  fallMax: number;
  color: [number, number, number, number];
  /** Rain's colour against a bright sky, where `color` wouldn't show. */
  dayColor?: [number, number, number, number];
  /** Sway amplitude (scene units) for snow. */
  sway?: number;
}

const rgba = (color: Color, alpha: number): SystemSpec["color"] => [color.r, color.g, color.b, alpha];

export function buildSpecs(params: SceneParams, budget: QualityBudget): SystemSpec[] {
  const { precip, wind } = params;
  const specs: SystemSpec[] = [];
  const sleet = precip.rainMmH > 0 && precip.snowCmH > 0;
  const fall = (kind: Kind) => ({ fallMin: KINDS[kind].fall[0], fallMax: KINDS[kind].fall[1] });

  if (precip.rainMmH > 0) {
    const r = precip.rainMmH;
    const color = precip.freezing ? rgba(FREEZING_RAIN, 0.6) : rgba(RAIN, precip.drizzle ? 0.4 : 0.5);
    const dayColor = rgba(RAIN_DAY, precip.drizzle ? 0.5 : 0.55);
    specs.push(
      precip.drizzle
        ? {
            kind: "drizzle",
            max: budget.rain,
            intensity: clamp01(0.35 + (r / 1.5) * 0.65) * (sleet ? 0.6 : 1),
            ...fall("drizzle"),
            color,
            dayColor,
          }
        : {
            kind: "rain",
            max: budget.rain,
            intensity: clamp01((r / 10) ** 0.6 + 0.06) * (sleet ? 0.6 : 1),
            // Heavier rain, bigger and faster drops.
            fallMin: KINDS.rain.fall[0] + Math.min(r, 20) * 0.2,
            fallMax: KINDS.rain.fall[1] + Math.min(r, 20) * 0.25,
            color,
            dayColor,
          },
    );
  }

  if (precip.snowCmH > 0) {
    const intensity = clamp01((precip.snowCmH / 3) ** 0.6 + 0.06);
    if (precip.grains) {
      specs.push({ kind: "grains", max: budget.snow, intensity, ...fall("grains"), color: rgba(SNOW_GRAINS, 0.85) });
    } else {
      const kind = sleet ? "wet-snow" : "snow";
      specs.push({
        kind,
        max: budget.snow,
        intensity: sleet ? intensity * 0.7 : intensity,
        ...fall(kind),
        color: rgba(SNOW, 0.95),
        sway: 0.3 + Math.min(wind.speedMs, 20) * 0.03,
      });
    }
  }

  if (precip.hail) {
    specs.push({ kind: "hail", max: budget.hail, intensity: 0.6, ...fall("hail"), color: rgba(HAIL, 1) });
  }
  return specs;
}

/** Initial guess for the mean particle life (calm air) — the emitter refines it as it spawns. */
export function initialMeanLife(frame: ViewFrame, spec: SystemSpec): number {
  const { dNear, dFar, pad } = KINDS[spec.kind].volume;
  // Mean distance of points uniform in the trapezoid (density ∝ d).
  const dMean = ((2 / 3) * (dFar ** 3 - dNear ** 3)) / (dFar ** 2 - dNear ** 2);
  const span = (frame.tanTop - frame.tanBottom) * dMean + 2 * pad;
  return span / ((spec.fallMin + spec.fallMax) / 2);
}
