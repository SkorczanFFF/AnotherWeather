/** A place the weather is shown for, named when it was chosen (no geocoding per fetch). */
export interface Place {
  name: string;
  lat: number;
  lon: number;
  /** ISO 3166-1 alpha-2, upper case. */
  countryCode?: string;
  /** A searched place's GeoNames id: its name in another language is looked up by it. */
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
  /** WMO weather code. */
  code: number;
  /** %, 0–100; absent where the model gives none. */
  precip_prob?: number;
  is_day: number;
  /** The web app's alone (`fetchWeather`'s `week`): what falls in the hour, mm (never inches), and the wind, in the
   * same unit as `speed`, from (degrees). */
  precip?: number;
  wind?: number;
  wind_dir?: number;
}

/** A quarter hour ahead (Open-Meteo's minutely_15). */
export interface QuarterForecast {
  /** Unix seconds: the quarter hour's end. */
  time: number;
  /** WMO weather code. */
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
  /** Today as a whole (code: the day's worst). */
  today?: DailyWeather;
  hourly: HourlyForecast[];
  /** The coming two hours or so; empty where the response has none. */
  quarters: QuarterForecast[];
  weather_code: number;
  is_day: number;
  wind_direction?: number;
  /** Cloud cover %, 0–100. */
  cloud_cover?: number;
  /** Visibility in metres. */
  visibility?: number;
  /** UV index (current). */
  uv_index?: number;
  /** Dew point in the same temp unit as `temp`. */
  dew_point?: number;
  /** Current precipitation, mm (never inches: only temperature/wind units are requested). */
  precipitation?: number;
  /** Cloud cover per altitude band, %, 0–100. */
  cloud_cover_low?: number;
  cloud_cover_mid?: number;
  cloud_cover_high?: number;
  /** Wind gusts in the same speed unit as `speed`. */
  wind_gusts?: number;
  /** Liquid precipitation split, mm (preceding hour). */
  rain?: number;
  showers?: number;
  /** Snowfall, cm (preceding hour). */
  snowfall?: number;
  /** Vertical structure of the atmosphere — drives the cloud physics in the scene. */
  atmosphere?: AtmosphereData;
}

/** One pressure level of the model column. */
export interface AtmosphereLevel {
  /** Geopotential height above sea level, m. */
  heightM: number;
  /** Cloud cover at this level, %, 0–100. */
  cover: number;
}

/** Raw upper-air / radiation readings from Open-Meteo (model values, not observations). */
export interface AtmosphereData {
  /** Grid-cell elevation above sea level, m. */
  elevationM?: number;
  /** Boundary layer height above ground, m. */
  boundaryLayerM?: number;
  /** Convective available potential energy, J/kg. */
  cape?: number;
  /** Lifted index (negative = unstable). */
  liftedIndex?: number;
  /** 0 °C level above sea level, m. */
  freezingLevelM?: number;
  /** Global and direct shortwave on a horizontal surface, and top-of-atmosphere, W/m². */
  shortwave?: number;
  direct?: number;
  topOfAtmosphere?: number;
  /** Winds aloft in the same speed unit as `speed`; direction = from, degrees. */
  wind850?: { speed: number; direction: number };
  wind300?: { speed: number; direction: number };
  levels: AtmosphereLevel[];
}
