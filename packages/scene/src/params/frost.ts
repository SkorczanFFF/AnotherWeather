import { clamp01 } from "@aw/weather/math";
import { falls } from "./precip";
import type { SceneParams } from "./sceneParams";

/** Nothing frosts the glass while the page reads 0 °C: only below FROST_BELOW_C (`formatTempValue` rounds −0.5 °C to 0;
 * 32 °F is −0.28 to 0.28 °C), where it reads −1 °C. */
const FROST_NONE_AT_C = 2;
const FROST_FULL_AT_C = -18;
const FROST_BELOW_C = -0.5;

/** Frosted-glass strength, 0..1. */
export function getFrostAmount(params: SceneParams): number {
  const t = params.temperatureC;
  if (t >= FROST_BELOW_C) return 0;
  const cold = clamp01((FROST_NONE_AT_C - t) / (FROST_NONE_AT_C - FROST_FULL_AT_C)) ** 1.6;
  const moisture = 0.55 + 0.45 * params.humidity;
  const glaze = params.precip.freezing || params.fog.rime ? 0.35 : 0;
  return clamp01(Math.max(cold * moisture, glaze));
}

export function hasDiamondDust(params: SceneParams): boolean {
  return params.temperatureC <= -10 && params.clouds.total < 0.5 && params.humidity >= 0.7 && !falls(params.precip);
}
