import type { Lang } from "@yaw/weather/lang";
import { WeatherError } from "@yaw/weather/services/errors";
import { fetchWeather, REFRESH_MS } from "@yaw/weather/services/weatherService";
import type { Units, WeatherData } from "@yaw/weather/types";
import { useEffect, useState } from "react";
import type { WebText } from "../locales/en";
import { resolvePlace, type WeatherQuery } from "../services/place";

/** Loaders stay up at least this long, so a fast fetch doesn't flash them. */
const MIN_LOADING_MS = 500;

/** What went wrong, as the page says it (`errors` in its texts). */
export type WeatherProblem = keyof WebText["errors"];

const problem = (err: unknown): WeatherProblem => {
  const code = err instanceof WeatherError ? err.code : null;
  if (code === "GEOCODE_FAILED") return "notFound";
  if (code === "API_ERROR") return "unavailable";
  return "network";
};

interface WeatherState {
  weather: WeatherData | null;
  /**
   * Units the shown data was fetched in — the toggle flips `units` before the
   * new data arrives, and Open-Meteo returns °F/mph in imperial mode.
   */
  weatherUnits: Units;
  loading: boolean;
  error: WeatherProblem | null;
}

/** Fetches on every query, units or language change (a superseded request's result is dropped) and refreshes silently. */
export function useWeather(query: WeatherQuery, units: Units, lang: Lang): WeatherState {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherUnits, setWeatherUnits] = useState<Units>(units);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<WeatherProblem | null>(null);

  useEffect(() => {
    // A superseded request's late result and loading-finished must not touch the state.
    let cancelled = false;
    const show = (data: WeatherData) => {
      setWeather(data);
      setWeatherUnits(units);
      setError(null);
    };

    const load = async () => {
      setLoading(true);
      setError(null);
      const startedAt = Date.now();
      try {
        const data = await fetchWeather(await resolvePlace(query, lang), units);
        if (!cancelled) show(data);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setError(problem(err));
      } finally {
        const remaining = MIN_LOADING_MS - (Date.now() - startedAt);
        if (remaining > 0) {
          setTimeout(() => {
            if (!cancelled) setLoading(false);
          }, remaining);
        } else if (!cancelled) {
          setLoading(false);
        }
      }
    };
    load();

    // Silent refresh: no loader, and a failure keeps the shown data.
    const refresh = window.setInterval(async () => {
      try {
        const data = await fetchWeather(await resolvePlace(query, lang), units);
        if (!cancelled) show(data);
      } catch (err) {
        console.warn(err);
      }
    }, REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(refresh);
    };
  }, [query, units, lang]);

  return { weather, weatherUnits, loading, error };
}
