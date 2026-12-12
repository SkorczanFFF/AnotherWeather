/** Cold-air effects from the scene's weather: frosted-glass strength and diamond dust. */

import { clamp01 } from "@aw/weather/math";
import { falls } from "./precip";
import type { SceneParams } from "./sceneParams";

/** The frost's curve runs from nothing at FROST_NONE_AT_C to full at FROST_FULL_AT_C, °C, but frosts only below 0 °C:
 * it starts at a thin rim, and −1 °C already shows. */
const FROST_NONE_AT_C = 2;
const FROST_FULL_AT_C = -18;

/**
 * Frosted-glass strength, 0..1: eased along the curve above, scaled by humidity; freezing rain or drizzle and rime
 * glaze the glass even near 0 °C.
 */
export function getFrostAmount(params: SceneParams): number {
  const t = params.temperatureC;
  const cold = t < 0 ? clamp01((FROST_NONE_AT_C - t) / (FROST_NONE_AT_C - FROST_FULL_AT_C)) ** 1.6 : 0;
  const moisture = 0.55 + 0.45 * params.humidity;
  const glaze = params.precip.freezing || params.fog.rime ? 0.35 : 0;
  return clamp01(Math.max(cold * moisture, glaze));
}

/** Ice crystals glitter in very cold, clear, humid air (diamond dust). */
export function hasDiamondDust(params: SceneParams): boolean {
  return params.temperatureC <= -10 && params.clouds.total < 0.5 && params.humidity >= 0.7 && !falls(params.precip);
}
