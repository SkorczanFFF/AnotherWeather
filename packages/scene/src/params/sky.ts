import { DateTime } from "luxon";
import * as SunCalc from "suncalc";

/** The moment the scene shows: the real clock, or one held today, always with the live weather. */
export const SKIES = ["live", "day", "sunset", "night"] as const;
export type Sky = (typeof SKIES)[number];

/** The sun's altitude at suncalc's own sunrise and sunset, degrees: its altitude already counts refraction. */
export const HORIZON_DEG = -0.35;

/** The sun's altitude at `ms` (unix), degrees (suncalc 2's unit). */
export const sunAltitudeDeg = (ms: number, lat: number, lon: number): number =>
  SunCalc.getPosition(new Date(ms), lat, lon).altitude;

/**
 * The held instant (unix ms) on the place's calendar day, from the sun the scene itself
 * follows (suncalc): noon, the given sunset (its colours at their fullest), the sun at its lowest.
 */
export function skyTime(sky: Exclude<Sky, "live">, lat: number, lon: number, timezone: string): number {
  const offset = DateTime.now().setZone(timezone).offset;
  const times = SunCalc.getTimes(new Date(), lat, lon, 0, Number.isFinite(offset) ? offset : undefined);
  if (sky === "day") return times.solarNoon.getTime();
  if (sky === "night") return times.nadir.getTime();
  if (times.sunset) return times.sunset.getTime();
  // No sunset in a polar day or night: whichever of the lowest and highest sun is nearer the horizon.
  const altitude = (date: Date) => Math.abs(sunAltitudeDeg(date.getTime(), lat, lon));
  return (altitude(times.nadir) < altitude(times.solarNoon) ? times.nadir : times.solarNoon).getTime();
}
