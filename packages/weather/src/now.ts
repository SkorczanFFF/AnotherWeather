import type { DailyWeather, HourlyForecast, WeatherData } from "./types";

/** Seconds: a quarter hour (each of `quarters`) and half an hour (an hour's span either side of its point). */
export const QUARTER_S = 900;
export const HALF_HOUR_S = 1800;

/** The last day's length, with no next day to end it (one with a clock change has its own), s. */
const DAY_S = 86_400;

/** Today and the days after it: a forecast from days before (a laptop waking offline) starts with days gone by. */
export const daysFrom = (weather: WeatherData, nowSeconds: number): DailyWeather[] => {
  const days = weather.today ? [weather.today, ...weather.daily] : weather.daily;
  const first = days.findIndex((d, i) => (days[i + 1]?.time ?? d.time + DAY_S) > nowSeconds);
  return first < 0 ? [] : days.slice(first);
};

/** Older than this, a forecast's own reading is an hour gone: now comes from its hours, ms. */
const READING_MS = 3_600_000;

/** The weather now, as the page shows it. */
export interface Reading {
  temp: number;
  code: number;
  isDay: boolean;
  /** The fetch's own reading: its feels like, wind and humidity hold (the hours carry none). */
  fresh: boolean;
}

/**
 * The first hour whose span (its point ± half an hour, as the strip's columns) hasn't ended: the hour now, or the next
 * one there is past a gap; −1 once the hours have run out.
 */
export const hourFrom = (hourly: HourlyForecast[], nowSeconds: number): number =>
  hourly.findIndex((h) => h.time + HALF_HOUR_S > nowSeconds);

/**
 * Now: the fetch's own reading while it is fresh (or the forecast has no hours), else the hour now with the quarter
 * hour under way while the quarters reach (the code `outlook` reads as now); null once the hours have run out (a
 * laptop waking offline days later).
 */
export function readingAt(weather: WeatherData, fetchedAt: number, nowMs: number): Reading | null {
  // A clock set back since the fetch leaves its reading as old as any.
  const fresh = Math.abs(nowMs - fetchedAt) < READING_MS;
  if (fresh || !weather.hourly.length) {
    return { temp: weather.temp, code: weather.weather_code, isDay: weather.is_day !== 0, fresh };
  }
  const now = nowMs / 1000;
  const hour = weather.hourly[hourFrom(weather.hourly, now)];
  if (!hour) return null;
  const quarter = weather.quarters.find((q) => q.time > now && q.time - QUARTER_S <= now);
  const code = quarter?.code ?? hour.code;
  // A cloud code alone is the model's, the fetch's the measured cover's (codeForCover), as the scene draws it.
  const cloudOnly = (c: number) => c >= 0 && c <= 3;
  return {
    temp: hour.temp,
    code: cloudOnly(code) && cloudOnly(weather.weather_code) ? weather.weather_code : code,
    isDay: hour.is_day !== 0,
    fresh: false,
  };
}
