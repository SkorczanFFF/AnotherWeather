import { fetchWeather, REFRESH_MS } from "@yaw/weather/services/weatherService";
import type { Place, Units, WeatherData } from "@yaw/weather/types";
import { useEffect, useRef, useState } from "react";
import { read, subscribe, write } from "../platform/storage";

/** Hash of WeatherData's source (packages/weather/shape.ts): same sources, same tag, so builds stay reproducible. */
declare const __WEATHER_SHAPE__: string;

/** With nothing fetched for this place yet (just picked), the scene shows another place's sky: retry sooner. */
const RETRY_MS = 60_000;
const CACHE_KEY = "weather";

/** The last forecast, in storage.local: a new tab shows it at once, and one refetch serves every tab. */
interface CachedWeather {
  /** A cache written by another version may hold an older WeatherData shape. */
  shape: string;
  /** The place and units it was fetched for. */
  target: string;
  fetchedAt: number;
  data: WeatherData;
}

interface WeatherCacheState {
  /** The place's forecast; null while there is only the place before's. */
  weather: WeatherData | null;
  /** The latest forecast, the place before's until this one's is in: the scene keeps its sky meanwhile. */
  sceneWeather: WeatherData | null;
  /** Units the shown data was fetched in (Open-Meteo returns °F/mph in imperial mode). */
  weatherUnits: Units;
  /** When `weather` was fetched, here or in another tab, ms; 0 before any. */
  fetchedAt: number;
  /** This tab is fetching (the timed refetch or `refresh`). */
  refreshing: boolean;
  /** Fetches the forecast again now, whatever its age. */
  refresh: () => void;
  /** The cache has been read: the scene can start on the cached weather instead of easing into it. */
  ready: boolean;
  /** The last fetch failed. */
  failed: boolean;
}

/**
 * The cached weather first, refetched once it is `REFRESH_MS` old, and only while the tab
 * is visible; coming back to the tab or online again retries a stale or failed one.
 */
export function useWeatherCache(place: Place | null, units: Units | null): WeatherCacheState {
  const [shown, setShown] = useState<{
    data: WeatherData;
    units: Units;
    fetchedAt: number;
    /** The place's coordinates it was asked for (Open-Meteo's own are its grid's). */
    lat: number;
    lon: number;
  } | null>(null);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const refreshNow = useRef(() => {});
  // Primitives, so a re-read of the same settings doesn't restart the effect.
  const { lat, lon, name, countryCode } = place ?? {};

  useEffect(() => {
    if (lat == null || lon == null || name == null || units == null) return;
    const target = `${lat},${lon},${units},${name},${countryCode ?? ""}`;
    let cancelled = false;
    let fetchedAt = 0;
    let attemptedAt = 0;
    let fetching = false;
    let timer: number | undefined;

    const visible = () => document.visibilityState === "visible";

    // Own fetches always win: a clock set back would otherwise leave a "future" entry in charge.
    const take = (value: unknown, own = false) => {
      const entry = value as CachedWeather | undefined;
      if (cancelled || entry?.shape !== __WEATHER_SHAPE__ || entry.target !== target) return;
      if (!own && entry.fetchedAt <= fetchedAt) return;
      fetchedAt = entry.fetchedAt;
      setShown({ data: entry.data, units, fetchedAt: entry.fetchedAt, lat, lon });
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (cancelled || !visible()) return;
      const due = (fetchedAt ? Math.max(fetchedAt, attemptedAt) + REFRESH_MS : attemptedAt + RETRY_MS) - Date.now();
      timer = window.setTimeout(refresh, Math.min(Math.max(due, 0), REFRESH_MS));
    };

    const refresh = async () => {
      if (cancelled || fetching || !visible()) return;
      fetching = true;
      setRefreshing(true);
      attemptedAt = Date.now();
      try {
        const data = await fetchWeather({ name, lat, lon, countryCode }, units);
        if (cancelled) return;
        const entry: CachedWeather = { shape: __WEATHER_SHAPE__, target, fetchedAt: Date.now(), data };
        take(entry, true);
        setFailed(false);
        write("local", { [CACHE_KEY]: entry }).catch((err) => console.warn("Weather cache not saved:", err));
      } catch (err) {
        console.warn("Weather refresh failed:", err);
        if (!cancelled) setFailed(true);
      } finally {
        fetching = false;
        if (!cancelled) setRefreshing(false);
        schedule();
      }
    };
    refreshNow.current = refresh;

    const refreshIfStale = () => {
      const age = Date.now() - fetchedAt;
      if (age >= REFRESH_MS || age < 0) refresh();
      else schedule();
    };
    const onVisibility = () => (visible() ? refreshIfStale() : window.clearTimeout(timer));

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", refreshIfStale);
    // Another tab's refetch lands here too.
    const unsubscribe = subscribe((area, changes) => {
      if (area !== "local" || !(CACHE_KEY in changes)) return;
      take(changes[CACHE_KEY]);
      schedule();
    });
    read("local", [CACHE_KEY])
      .then(
        (items) => take(items[CACHE_KEY]),
        (err) => console.warn("Weather cache unreadable:", err),
      )
      .finally(() => {
        if (cancelled) return;
        setReady(true);
        refreshIfStale();
      });

    return () => {
      cancelled = true;
      // A fetch dropped midway would otherwise leave the next place refreshing.
      setRefreshing(false);
      setFailed(false);
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", refreshIfStale);
      unsubscribe();
    };
  }, [lat, lon, name, countryCode, units]);

  // A new unit or name keeps the place's forecast on until the refetch; another place's never reads as this one's.
  const here = shown && shown.lat === lat && shown.lon === lon ? shown : null;
  return {
    weather: here?.data ?? null,
    sceneWeather: shown?.data ?? null,
    weatherUnits: shown?.units ?? "metric",
    fetchedAt: here?.fetchedAt ?? 0,
    ready,
    failed,
    refreshing,
    refresh: () => refreshNow.current(),
  };
}
