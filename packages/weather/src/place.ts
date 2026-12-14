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

/** Cities renamed since their zone was: Chrome still names the zones after them (Asia/Calcutta, Europe/Kiev). */
const RENAMED: Record<string, string> = {
  Asmera: "Asmara",
  Ashkhabad: "Ashgabat",
  Calcutta: "Kolkata",
  Chungking: "Chongqing",
  Dacca: "Dhaka",
  Godthab: "Nuuk",
  Katmandu: "Kathmandu",
  Kiev: "Kyiv",
  Macao: "Macau",
  Rangoon: "Yangon",
  Saigon: "Ho Chi Minh",
  Thimbu: "Thimphu",
  "Ulan Bator": "Ulaanbaatar",
};

/** The city a time zone is named after (Europe/Warsaw: Warsaw), in English; null for UTC and the Etc/ zones. */
export function timezoneCityName(zone: string): string | null {
  const parts = zone.split("/");
  if (parts.length < 2 || parts[0] === "Etc") return null;
  const city = parts[parts.length - 1].replaceAll("_", " ");
  return RENAMED[city] ?? city;
}
