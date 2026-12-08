import type { Place } from "./types";

/** The app's initial location; the scene uses it before the first fetch lands, not (0, 0). */
export const DEFAULT_LOCATION: Place = { name: "Katowice", lat: 50.26, lon: 19.02, countryCode: "PL" };

export function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
