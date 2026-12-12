import type { Lang } from "@aw/weather/lang";
import { WeatherError } from "@aw/weather/services/errors";
import { fetchWeather, REFRESH_MS, WEATHER_SHAPE } from "@aw/weather/services/weatherService";
import type { Place, Units, WeatherData } from "@aw/weather/types";
import { useEffect, useRef, useState } from "react";
import type { WebText } from "../locales/en";
import { resolvePlace, type WeatherQuery } from "../services/place";

/** Loaders stay up at least this long, so a fast fetch doesn't flash them. */
const MIN_LOADING_MS = 500;
/** The last forecast: a reload within REFRESH_MS shows it at once, and the page opens on its place. */
const CACHE_KEY = "weather";

/** What went wrong, as the page says it (`errors` in its texts). */
type WeatherProblem = keyof WebText["errors"];

const problem = (err: unknown): WeatherProblem => {
  const code = err instanceof WeatherError ? err.code : null;
  if (code === "GEOCODE_FAILED") return "notFound";
  if (code === "API_ERROR") return "unavailable";
  return "network";
};

/** What a forecast answers. */
interface WeatherView {
  query: WeatherQuery;
  units: Units;
  lang: Lang;
}

interface Cached {
  shape: string;
  view: WeatherView;
  fetchedAt: number;
  place: Place;
  data: WeatherData;
}

// Blocked or full site storage only costs the cache.
const readEntry = (): Partial<Cached> | null => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
  } catch {
    return null;
  }
};
const readCache = (view: WeatherView): Cached | null => {
  const entry = readEntry();
  return entry?.shape === WEATHER_SHAPE && JSON.stringify(entry.view) === JSON.stringify(view)
    ? (entry as Cached)
    : null;
};
const writeCache = (entry: Cached): void => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {}
};

/** The place the stored forecast answers, for the page to open on; null when there is none. */
export const lastQuery = (): WeatherQuery | null => {
  const query = readEntry()?.view?.query;
  const { q, lat, lon, place: picked } = query ?? {};
  const place =
    typeof q === "string" ||
    (Number.isFinite(lat) && Number.isFinite(lon)) ||
    (typeof picked?.name === "string" && Number.isFinite(picked.lat) && Number.isFinite(picked.lon));
  return query && place ? query : null;
};

/** °F in the stored forecast, picked before the units were a setting: the page started in °C for everyone. */
export const pickedFahrenheit = (): boolean => readEntry()?.view?.units === "imperial";

interface WeatherState {
  weather: WeatherData | null;
  /** The place the shown data is for. */
  place: Place | null;
  /**
   * Units the shown data was fetched in — the toggle flips `units` before the
   * new data arrives, and Open-Meteo returns °F/mph in imperial mode.
   */
  weatherUnits: Units;
  /** When the shown data was fetched, ms; 0 before any. */
  fetchedAt: number;
  loading: boolean;
  /** A silent refetch of the shown forecast is running (the timed one or `refresh`). */
  refreshing: boolean;
  error: WeatherProblem | null;
  /** Fetches the shown forecast again now, silently. */
  refresh: () => void;
}

/**
 * Fetches on every query, units or language change (a superseded request's result is dropped), unless the cache
 * answers it, and refetches the shown forecast silently once it is REFRESH_MS old.
 */
export function useWeather(query: WeatherQuery, units: Units, lang: Lang): WeatherState {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [weatherUnits, setWeatherUnits] = useState<Units>(units);
  const [fetchedAt, setFetchedAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<WeatherProblem | null>(null);
  const refreshNow = useRef(() => {});
  // What the shown data answers: a refresh fetches that, not a query that has failed since.
  const shown = useRef<{ view: WeatherView; at: number } | null>(null);

  useEffect(() => {
    // A superseded request's late result and loading-finished must not touch the state.
    let cancelled = false;
    let timer: number | undefined;
    let busy = false;
    let failed: WeatherProblem | null = null;
    const asked: WeatherView = { query, units, lang };

    const later = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, Math.max(ms, 0));
    };
    const show = (view: WeatherView, place: Place, data: WeatherData, at: number) => {
      shown.current = { view, at };
      setPlace(place);
      setWeather(data);
      setWeatherUnits(view.units);
      setFetchedAt(at);
      // Another view's data leaves the asked one's error up: the controls still show what failed.
      if (view === asked) setError(null);
      later(at + REFRESH_MS - Date.now());
    };
    const fetchView = async (view: WeatherView) => {
      const place = await resolvePlace(view.query, view.lang);
      const data = await fetchWeather(place, view.units, { week: true });
      const at = Date.now();
      if (!cancelled) writeCache({ shape: WEATHER_SHAPE, view, fetchedAt: at, place, data });
      return { place, data, at };
    };

    // Silent: no loader, and a failure keeps the shown data and tries again later.
    async function refresh() {
      if (cancelled || busy) return;
      // A place that wasn't found isn't asked again; a network or server failure is.
      const view = (failed !== "notFound" && failed) || !shown.current ? asked : shown.current.view;
      busy = true;
      setRefreshing(true);
      try {
        const { place, data, at } = await fetchView(view);
        if (!cancelled) show(view, place, data, at);
      } catch (err) {
        console.warn(err);
        if (!cancelled) later(REFRESH_MS);
      } finally {
        busy = false;
        if (!cancelled) setRefreshing(false);
      }
    }
    refreshNow.current = refresh;

    const load = async () => {
      busy = true;
      setLoading(true);
      setError(null);
      const startedAt = Date.now();
      try {
        const { place, data, at } = await fetchView(asked);
        if (!cancelled) show(asked, place, data, at);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        failed = problem(err);
        setError(failed);
        // A place not found leaves the forecast on screen to its own refresh time; anything else is retried.
        later(failed === "notFound" && shown.current ? shown.current.at + REFRESH_MS - Date.now() : REFRESH_MS);
      } finally {
        busy = false;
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

    const cached = readCache(asked);
    const age = cached ? Date.now() - cached.fetchedAt : -1;
    // A clock set back makes an entry look new: it is refetched like an old one.
    if (cached && age >= 0 && age < REFRESH_MS) {
      show(asked, cached.place, cached.data, cached.fetchedAt);
      setLoading(false);
    } else {
      load();
    }

    return () => {
      cancelled = true;
      // A fetch dropped midway would otherwise leave the next query refreshing.
      setRefreshing(false);
      window.clearTimeout(timer);
    };
  }, [query, units, lang]);

  return { weather, place, weatherUnits, fetchedAt, loading, refreshing, error, refresh: () => refreshNow.current() };
}
