/** Display formatting: times in the location zone, temperatures, speeds, bearings, coordinates. */

import { DateTime } from "luxon";
import type { Outlook, WetKind } from "../weather/outlook";
import type { Units } from "../weather/types";
import { UNITS } from "../weather/units";

export const formatToLocalTime = (secs: number, zone: string, format: string): string =>
  DateTime.fromSeconds(secs).setZone(zone).toFormat(format);

/** "Missouri, United States": the parts of a place under its name that are known. */
export const formatPlaceDetail = (place: { region?: string; country?: string }): string =>
  [place.region, place.country].filter(Boolean).join(", ");

export const tempSymbol = (units: Units): string => UNITS[units].tempSymbol;

/** Rounded, with a true minus sign; `|| 0` turns −0 into 0. */
export const formatTempValue = (value: number): string => {
  const rounded = Math.round(value) || 0;
  return rounded < 0 ? `−${-rounded}` : `${rounded}`;
};

/** Rounded degrees without a unit. */
export const formatDegrees = (value: number): string => `${formatTempValue(value)}°`;

export const formatTemperature = (value: number, units: Units): string =>
  `${formatTempValue(value)}${tempSymbol(units)}`;

const WET_NAMES: Record<WetKind, string> = { drizzle: "Drizzle", rain: "Rain", snow: "Snow", thunder: "Storms" };

/** "Snow from 18:00", "Rain until 17:00", "Dry for the next 12 hours". */
export const formatOutlook = (outlook: Outlook, format: TimeFormat): string => {
  if (outlook.change === "none") {
    const what = outlook.kind ? WET_NAMES[outlook.kind] : "Dry";
    return `${what} for the next ${outlook.hours} hour${outlook.hours === 1 ? "" : "s"}`;
  }
  const at = formatClockTime(new Date(outlook.at * 1000), format);
  return `${WET_NAMES[outlook.kind]} ${outlook.change === "start" ? "from" : "until"} ${at}`;
};

// The computer's own clock, in the browser's language: also the forecast's hours, so they read alike.
export type TimeFormat = "24h" | "12h";

/** The browser locale's own clock. */
export const localeTimeFormat = (): TimeFormat => {
  const cycle = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle === "h11" || cycle === "h12" ? "12h" : "24h";
};

const CLOCK_TIME: Record<TimeFormat, Intl.DateTimeFormat> = {
  "24h": new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", hourCycle: "h23" }),
  "12h": new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", hourCycle: "h12" }),
};
const CLOCK_DATE = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });
export const formatClockTime = (date: Date, format: TimeFormat): string => CLOCK_TIME[format].format(date);
export const formatClockDate = (date: Date): string => CLOCK_DATE.format(date);

/** A country code's name in the browser's language; a code Intl doesn't know stays a code. */
export const formatCountry = (code: string): string => {
  try {
    return new Intl.DisplayNames(undefined, { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

export const formatSpeed = (value: number, units: Units): string => `${value.toFixed()} ${UNITS[units].speedLabel}`;

/** UV index to one decimal; "—" when unknown. */
export const formatUv = (uv?: number): string => (uv != null ? uv.toFixed(1) : "—");

const CARDINALS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
] as const;

/** Degree bearing → 16-point compass label. `undefined`/`NaN` yields `""`. */
export const toCardinal = (deg?: number): string => {
  if (deg == null || Number.isNaN(deg)) return "";
  const idx = Math.round((deg % 360) / 22.5) % 16;
  return CARDINALS[idx];
};

/** "50.26, 19.02" */
export const formatCoords = (lat: number, lon: number, digits = 2): string =>
  `${lat.toFixed(digits)}, ${lon.toFixed(digits)}`;

/** "Lat 50.26 · Lon 19.02" */
export const formatLatLon = (lat: number, lon: number, digits = 2): string =>
  `Lat ${lat.toFixed(digits)} · Lon ${lon.toFixed(digits)}`;

/** "GMT+2" for an IANA zone; "" when unknown. */
export const formatGmtOffset = (timezone?: string): string => {
  if (!timezone) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      timeZoneName: "shortOffset",
    }).formatToParts(new Date());
    return parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  } catch {
    return "";
  }
};
