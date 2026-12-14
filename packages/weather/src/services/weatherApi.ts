import { WeatherError } from "./errors";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
/** A stalled socket must not hold back every later refresh. */
const FETCH_TIMEOUT_MS = 30_000;

interface OpenMeteoCurrentData {
  /** Seconds its sums (precipitation, rain, showers, snowfall) cover: 900. */
  interval: number;
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  pressure_msl: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  is_day: number;
  cloud_cover: number;
  cloud_cover_low?: number;
  cloud_cover_mid?: number;
  cloud_cover_high?: number;
  wind_gusts_10m?: number;
  rain?: number;
  showers?: number;
  snowfall?: number;
  visibility: number;
  uv_index: number;
  dew_point_2m: number;
  precipitation: number;
  boundary_layer_height?: number;
  cape?: number;
  lifted_index?: number;
  freezing_level_height?: number;
  shortwave_radiation?: number;
  direct_radiation?: number;
  terrestrial_radiation?: number;
  wind_speed_850hPa?: number;
  wind_direction_850hPa?: number;
  wind_speed_300hPa?: number;
  wind_direction_300hPa?: number;
  /** cloud_cover_{p}hPa / geopotential_height_{p}hPa for every p in PRESSURE_LEVELS. */
  [pressureLevelField: `${"cloud_cover" | "geopotential_height"}_${number}hPa`]: number | undefined;
}

/** Pressure levels requested for the cloud column, hPa (surface → upper troposphere). */
export const PRESSURE_LEVELS = [1000, 925, 850, 700, 600, 500, 400, 300, 250] as const;

/** Requested `current` fields; `satisfies` keeps them inside OpenMeteoCurrentData. */
export const CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "pressure_msl",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
  "is_day",
  "cloud_cover",
  "visibility",
  "uv_index",
  "dew_point_2m",
  "precipitation",
  "rain",
  "showers",
  "snowfall",
  "cloud_cover_low",
  "cloud_cover_mid",
  "cloud_cover_high",
  "wind_gusts_10m",
  "boundary_layer_height",
  "cape",
  "lifted_index",
  "freezing_level_height",
  "shortwave_radiation",
  "direct_radiation",
  "terrestrial_radiation",
  "wind_speed_850hPa",
  "wind_direction_850hPa",
  "wind_speed_300hPa",
  "wind_direction_300hPa",
  ...PRESSURE_LEVELS.flatMap((p) => [`cloud_cover_${p}hPa`, `geopotential_height_${p}hPa`] as const),
] satisfies (keyof OpenMeteoCurrentData)[];

interface OpenMeteoHourlyData {
  time: string[];
  // Optional: a series the response leaves out drops the hourly forecast, not the whole one.
  temperature_2m?: (number | null)[];
  weather_code?: number[];
  /** null where the model gives none. */
  precipitation_probability?: (number | null)[];
  is_day?: number[];
  precipitation?: (number | null)[];
  wind_speed_10m?: (number | null)[];
  wind_direction_10m?: (number | null)[];
}

interface OpenMeteoQuarterData {
  time: string[];
  weather_code?: (number | null)[];
}

interface OpenMeteoDailyData {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weather_code: number[];
  sunrise: string[];
  sunset: string[];
  precipitation_probability_max: number[];
  precipitation_sum: number[];
  wind_speed_10m_max: number[];
  wind_direction_10m_dominant: number[];
  uv_index_max: number[];
}

export const HOURLY_FIELDS = [
  "temperature_2m",
  "weather_code",
  "precipitation_probability",
  "is_day",
] satisfies (keyof OpenMeteoHourlyData)[];

/** The web app's hours only (weatherService's `week`). */
export const WEEK_HOURLY_FIELDS = [
  "precipitation",
  "wind_speed_10m",
  "wind_direction_10m",
] satisfies (keyof OpenMeteoHourlyData)[];

export const QUARTER_FIELDS = ["weather_code"] satisfies (keyof OpenMeteoQuarterData)[];

export const DAILY_FIELDS = [
  "temperature_2m_max",
  "temperature_2m_min",
  "weather_code",
  "sunrise",
  "sunset",
  "precipitation_probability_max",
  "precipitation_sum",
  "wind_speed_10m_max",
  "wind_direction_10m_dominant",
  "uv_index_max",
] satisfies (keyof OpenMeteoDailyData)[];

export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current: OpenMeteoCurrentData;
  hourly: OpenMeteoHourlyData;
  minutely_15?: OpenMeteoQuarterData;
  daily: OpenMeteoDailyData;
}

interface OpenMeteoQueryParams {
  latitude: number;
  longitude: number;
  timezone: string;
  temperature_unit: string;
  wind_speed_unit: string;
  current: string;
  hourly: string;
  minutely_15: string;
  daily: string;
  past_hours?: number;
  forecast_hours?: number;
  forecast_minutely_15: number;
  forecast_days: number;
}

export const getForecast = async (searchParams: OpenMeteoQueryParams): Promise<OpenMeteoResponse> => {
  const url = new URL(FORECAST_URL);
  for (const [key, value] of Object.entries(searchParams)) url.searchParams.append(key, String(value));

  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  // Open-Meteo reports bad requests as HTTP 400 with { error: true, reason }.
  // A body that isn't JSON is the server's fault; a read cut short (the timeout) is the network's.
  const data = await response.json().catch((err) => {
    if (!(err instanceof SyntaxError)) throw err;
    return null;
  });
  if (!response.ok || !data || data.error) {
    const reason = data?.reason ?? `${response.status} ${response.statusText}`;
    throw new WeatherError(`API error: ${reason}`, "API_ERROR");
  }

  return data;
};
