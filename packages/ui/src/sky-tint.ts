import { clamp, smoothstep } from "@aw/weather/math";

/** The sky at a sun's altitude (degrees) as a band under the hours: lighter by day than at night (in light ink the day
 * is tinted, in dark ink the night: `--ink`), warm while the sun is near the horizon. Mixed in oklab: in oklch the warm
 * hue would swing through red to dark ink's blue. */
export const skyTint = (altitude: number): string => {
  const day = smoothstep(altitude, -6, 6);
  const glow = clamp(1 - Math.abs(altitude + 1) / 7, 0, 1);
  const tint = `calc(5% + (${day.toFixed(2)} + var(--ink) * ${(1 - 2 * day).toFixed(2)}) * 20%)`;
  const warm = `${Math.round(glow * 75)}%`;
  return `color-mix(in oklab, var(--sun) ${warm}, color-mix(in oklab, var(--fg) ${tint}, transparent))`;
};
