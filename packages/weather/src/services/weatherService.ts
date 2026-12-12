import type { Place, Units, WeatherData } from "../types";
import { UNITS } from "../units";
import { mapCurrent, mapForecast } from "./openMeteoMapper";
import {
  CURRENT_FIELDS,
  DAILY_FIELDS,
  getForecast,
  HOURLY_FIELDS,
  QUARTER_FIELDS,
  WEEK_HOURLY_FIELDS,
} from "./weatherApi";

/** Current conditions and the hourly chart's "now" go stale without a refetch. */
export const REFRESH_MS = 15 * 60_000;

declare const __WEATHER_SHAPE__: string;
/** Tags a stored forecast, so a changed WeatherData drops it: each app's vite `define` (packages/weather/shape.ts: same sources, same
 * tag, so builds stay reproducible). */
export const WEATHER_SHAPE = __WEATHER_SHAPE__;
/** Hours ahead the hourly forecast shows (the tab's strip, the outlook). */
export const FORECAST_HOURS = 12;
/** Days after today. */
const FORECAST_DAYS = 6;

/** `week`: the web app's hours, every day's from today's midnight, with what falls and the wind; the tab's strip takes
 * only the hours it shows. */
export const fetchWeather = async (place: Place, units: Units, { week = false } = {}): Promise<WeatherData> => {
  const { temperatureApi, windApi } = UNITS[units];
  const data = await getForecast({
    latitude: place.lat,
    longitude: place.lon,
    timezone: "auto",
    temperature_unit: temperatureApi,
    wind_speed_unit: windApi,
    current: CURRENT_FIELDS.join(","),
    hourly: (week ? [...HOURLY_FIELDS, ...WEEK_HOURLY_FIELDS] : HOURLY_FIELDS).join(","),
    minutely_15: QUARTER_FIELDS.join(","),
    daily: DAILY_FIELDS.join(","),
    // Without them the hours span the days asked for.
    ...(!week && {
      // The hour before the hours shown: the tab's strip fades it in at its start.
      past_hours: 1,
      // From the current hour: the hours shown, the one the strip fades out after them + slack until the next refresh.
      forecast_hours: FORECAST_HOURS + 3,
    }),
    // From the current quarter hour: the outlook's two hours + slack until the next refresh.
    forecast_minutely_15: 10,
    forecast_days: FORECAST_DAYS + 1,
  });

  return { ...mapCurrent(data, place.name), ...mapForecast(data) };
};
