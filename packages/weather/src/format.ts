import { intlLocale, type Lang } from "./lang";
import type { Outlook } from "./outlook";
import { WEATHER_TEXT } from "./text";
import type { Units } from "./types";
import { UNITS, type WindUnit, windSpeed } from "./units";

/** "Missouri, United States": the parts of a place under its name that are known. */
export const formatPlaceDetail = (place: { region?: string; country?: string }): string =>
  [place.region, place.country].filter(Boolean).join(", ");

// Isolated left to right: in a right-to-left line "−3°C" would read "C°3−".
const ltr = (text: string): string => `\u2066${text}\u2069`;

export const tempSymbol = (units: Units): string => ltr(UNITS[units].tempSymbol);

/** Rounded, with a true minus sign; `|| 0` turns −0 into 0. */
export const formatTempValue = (value: number): string => {
  const rounded = Math.round(value) || 0;
  return rounded < 0 ? `−${-rounded}` : `${rounded}`;
};

/** Rounded degrees without a unit. */
export const formatDegrees = (value: number): string => ltr(`${formatTempValue(value)}°`);

export const formatTemperature = (value: number, units: Units): string =>
  ltr(`${formatTempValue(value)}${UNITS[units].tempSymbol}`);

// Intl builds a formatter slowly: one per locale and options, kept.
const formatters = new Map<string, Intl.DateTimeFormat>();
const dateFormat = (lang: Lang, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const locale = intlLocale(lang);
  const key = `${locale} ${JSON.stringify(options)}`;
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, format);
  }
  return format;
};

export type TimeFormat = "24h" | "12h";

/** The language's own clock (en-US 12 h, en-GB 24 h). */
export const localeTimeFormat = (lang: Lang): TimeFormat => {
  const cycle = dateFormat(lang, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle === "h11" || cycle === "h12" ? "12h" : "24h";
};

/** The computer's clock, or a place's with `timeZone`. */
export const formatClockTime = (date: Date, format: TimeFormat, lang: Lang, timeZone?: string): string =>
  dateFormat(lang, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: format === "12h" ? "h12" : "h23",
    timeZone,
  }).format(date);

/**
 * The hour alone, for a chart's axis: "09", "3 PM" (the day's half in the language's own words and order); after
 * `previous`, the label before it, the day's half only where it changes: "11 PM", "1 AM", "3".
 */
export const formatClockHour = (
  date: Date,
  format: TimeFormat,
  lang: Lang,
  timeZone?: string,
  previous?: Date,
): string => {
  const hourParts = (at: Date) =>
    dateFormat(lang, {
      hour: format === "12h" ? "numeric" : "2-digit",
      hourCycle: format === "12h" ? "h12" : "h23",
      timeZone,
    })
      .formatToParts(at)
      .filter((part) => part.type === "hour" || part.type === "dayPeriod");
  const parts = hourParts(date);
  const period = (of: Intl.DateTimeFormatPart[]) => of.find((part) => part.type === "dayPeriod")?.value;
  const samePeriod = previous !== undefined && period(hourParts(previous)) === period(parts);
  return parts
    .filter((part) => part.type === "hour" || !samePeriod)
    .map((part) => part.value)
    .join(" ");
};

/** "Tuesday, 8 December", the computer's day. */
export const formatClockDate = (date: Date, lang: Lang): string =>
  dateFormat(lang, { weekday: "long", day: "numeric", month: "long" }).format(date);

/** When data was fetched, on the computer's clock; from another day (a laptop waking offline) with the date. */
export const formatFetchTime = (at: Date, now: Date, format: TimeFormat, lang: Lang): string => {
  const time = formatClockTime(at, format, lang);
  return at.toDateString() === now.toDateString() ? time : `${formatClockDate(at, lang)}, ${time}`;
};

/** A day or date at a place (Unix seconds in its zone), in the language's own order: "Tue", "8 Dec". */
export const formatLocalDate = (
  secs: number,
  timeZone: string,
  lang: Lang,
  options: Intl.DateTimeFormatOptions,
): string => dateFormat(lang, { ...options, timeZone }).format(secs * 1000);

/** "Snow from 18:00", "Rain in 25 minutes", "Rain until 17:00", "Dry for the next 12 hours". */
export const formatOutlook = (outlook: Outlook, format: TimeFormat, lang: Lang): string =>
  WEATHER_TEXT[lang].outlook(
    outlook,
    outlook.change === "none"
      ? ""
      : outlook.change === "soon"
        ? new Intl.RelativeTimeFormat(intlLocale(lang), { numeric: "always" }).format(outlook.minutes, "minute")
        : formatClockTime(new Date(outlook.at * 1000), format, lang),
  );

/** "today", "now": the moment as the language says it, in Intl's own words. */
export const formatRelative = (unit: "day" | "second", lang: Lang): string =>
  new Intl.RelativeTimeFormat(intlLocale(lang), { numeric: "auto" }).format(0, unit);

/** A country code's name; a code Intl doesn't know stays a code. */
export const formatCountry = (code: string, lang: Lang): string => {
  try {
    return new Intl.DisplayNames(intlLocale(lang), { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

/** With the language's decimal separator: "1,5" in Polish. */
export const formatDecimal = (value: number, digits: number, lang: Lang): string =>
  value.toLocaleString(intlLocale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Visibility in km, a decimal under one; "—" when the forecast has none. */
export const formatVisibility = (meters: number | undefined, lang: Lang): string =>
  meters == null ? "—" : formatDecimal(meters / 1000, meters >= 1000 ? 0 : 1, lang);

/** A speed fetched in `units`, shown in the wind's unit. */
export const formatSpeed = (value: number, units: Units, wind: WindUnit, lang: Lang): string =>
  `${windSpeed(value, units, wind).toFixed()} ${WEATHER_TEXT[lang].speed[wind]}`;

/** The speed and, when known, the compass point the wind blows from. */
export const formatWind = (
  speed: number,
  fromDeg: number | undefined,
  units: Units,
  wind: WindUnit,
  lang: Lang,
): string => {
  const point = toCardinal(fromDeg, lang);
  return point ? `${formatSpeed(speed, units, wind, lang)} ${point}` : formatSpeed(speed, units, wind, lang);
};

/** n of 100 as the language writes a percentage: "45 %" in French, "%45" in Turkish. */
export const formatPercent = (n: number, lang: Lang): string =>
  (n / 100).toLocaleString(intlLocale(lang), { style: "percent", maximumFractionDigits: 0 });

/** Precipitation given in mm: mm to one decimal, or inches to two. */
export const formatPrecip = (mm: number, units: Units, lang: Lang): string =>
  `${units === "imperial" ? formatDecimal(mm / 25.4, 2, lang) : formatDecimal(mm, 1, lang)} ${WEATHER_TEXT[lang].precip[units]}`;

/** UV index to one decimal; "—" when unknown. */
export const formatUv = (uv: number | undefined, lang: Lang): string => (uv != null ? formatDecimal(uv, 1, lang) : "—");

/** Degree bearing → the language's compass point. `undefined`/`NaN` yields `""`. */
export const toCardinal = (deg: number | undefined, lang: Lang): string => {
  if (deg == null || Number.isNaN(deg)) return "";
  const points = WEATHER_TEXT[lang].cardinals;
  return points[Math.round((((deg % 360) + 360) % 360) / (360 / points.length)) % points.length];
};

/** "50.26, 19.02" */
export const formatCoords = (lat: number, lon: number, digits = 2): string =>
  `${lat.toFixed(digits)}, ${lon.toFixed(digits)}`;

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
