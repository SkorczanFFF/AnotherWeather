/** Named when it was chosen (no geocoding per fetch). */
export interface Place {
  name: string;
  lat: number;
  lon: number;
  /** ISO 3166-1 alpha-2, upper case. */
  countryCode?: string;
  /** A searched place's GeoNames id. */
  id?: number;
}

export type Units = "metric" | "imperial";

export interface DailyWeather {
  /** The day's start at the place, Unix seconds. */
  time: number;
  temp: number;
  temp_min: number;
  /** WMO weather code (most severe of the day). */
  code: number;
  precip_prob: number;
  /** The whole day's, mm (never inches, as `WeatherData.precipitation`). */
  precip_sum: number;
  wind_max: number;
  wind_dir?: number;
  uv_max: number;
  /** Unix seconds; at the day's start or end in a polar night or day. */
  sunrise: number;
  sunset: number;
}

export interface HourlyForecast {
  /** Unix seconds */
  time: number;
  temp: number;
  code: number;
  /** %, 0–100; absent where the model gives none. */
  precip_prob?: number;
  is_day: number;
  /** Only with `fetchWeather`'s `week`: what falls in the hour, mm (never inches), and the wind, in the same unit as
   * `speed`, from (degrees). */
  precip?: number;
  wind?: number;
  wind_dir?: number;
}

/** A quarter hour ahead (Open-Meteo's minutely_15). */
export interface QuarterForecast {
  /** Unix seconds: the quarter hour's end. */
  time: number;
  code: number;
}

export interface WeatherData {
  timezone: string;
  name: string;
  lat: number;
  lon: number;
  temp: number;
  temp_max: number;
  temp_min: number;
  pressure: number;
  feels_like: number;
  sunrise: number;
  sunset: number;
  /** Tomorrow's sunrise, Unix seconds. */
  next_sunrise?: number;
  humidity: number;
  speed: number;
  /** From tomorrow on. */
  daily: DailyWeather[];
  today?: DailyWeather;
  hourly: HourlyForecast[];
  /** The coming two hours or so; empty where the response has none. */
  quarters: QuarterForecast[];
  weather_code: number;
  is_day: number;
  wind_direction?: number;
  /** Cloud cover %, 0–100. */
  cloud_cover?: number;
  /** Metres. */
  visibility?: number;
  uv_index?: number;
  /** In the same unit as `temp`. */
  dew_point?: number;
  /** mm per hour (never inches: only temperature/wind units are requested). */
  precipitation?: number;
  /** %, 0–100. */
  cloud_cover_low?: number;
  cloud_cover_mid?: number;
  cloud_cover_high?: number;
  /** In the same unit as `speed`. */
  wind_gusts?: number;
  /** mm per hour. */
  rain?: number;
  showers?: number;
  /** cm per hour. */
  snowfall?: number;
  atmosphere?: AtmosphereData;
}

export interface AtmosphereLevel {
  /** Geopotential height above sea level, m. */
  heightM: number;
  /** %, 0–100. */
  cover: number;
}

/** Open-Meteo's model values, not observations. */
export interface AtmosphereData {
  /** Grid-cell elevation above sea level, m. */
  elevationM?: number;
  /** Above ground, m. */
  boundaryLayerM?: number;
  /** J/kg. */
  cape?: number;
  /** Negative = unstable. */
  liftedIndex?: number;
  /** Above sea level, m. */
  freezingLevelM?: number;
  /** Global and direct shortwave on a horizontal surface, and top-of-atmosphere, W/m². */
  shortwave?: number;
  direct?: number;
  topOfAtmosphere?: number;
  /** In the same unit as `speed`; direction = from, degrees. */
  wind850?: { speed: number; direction: number };
  wind300?: { speed: number; direction: number };
  levels: AtmosphereLevel[];
}
