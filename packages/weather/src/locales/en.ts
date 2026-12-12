import type { WmoCode } from "../codes";
import type { Outlook, WetKind } from "../outlook";
import type { Units } from "../types";
import type { WindUnit } from "../units";

const WET: Record<WetKind, string> = { drizzle: "Drizzle", rain: "Rain", snow: "Snow", thunder: "Storms" };

/** The source: every other language has the same keys, or the build fails. */
export const en = {
  /** Sentence case: a label starts a line. */
  codes: {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  } satisfies Record<WmoCode, string>,
  unknown: "Unknown",
  /** `at` comes formatted: a time, or for "soon" the minutes as the language says them. */
  outlook: (o: Outlook, at: string): string => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} from ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} until ${at}`;
    return `${o.kind ? WET[o.kind] : "Dry"} for the next ${o.hours} hour${o.hours === 1 ? "" : "s"}`;
  },
  /** Clockwise from north: 16 points, or 8 where a language names no finer ones. */
  cardinals: [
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
  ] as readonly string[],
  /** Labels before a value: "Feels 2°", "Wind 12 km/h SW". */
  measures: { feels: "Feels", wind: "Wind", humidity: "Humidity" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mph" } satisfies Record<WindUnit, string>,
  precip: { metric: "mm", imperial: "in" } as Record<Units, string>,
  /** The data's short credits, which link to their sources (`sources.ts`); OpenStreetMap's own words stay English. */
  credits: {
    weather: "Weather data by Open-Meteo",
    places: "Place names © OpenStreetMap contributors",
    cities: "City search © GeoNames",
  },
};

export type WeatherText = typeof en;
