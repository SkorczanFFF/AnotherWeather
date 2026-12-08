import { useEffect, useState } from "react";
import { read, subscribe, write } from "../platform/storage";
import { fetchWeather } from "../services/weatherService";
import type { Units, WeatherData } from "../weather/types";
import type { SavedPlace } from "./useSettings";

/** Hash of WeatherData's source (vite.config.ts): same sources, same tag, so builds stay reproducible. */
declare const __WEATHER_SHAPE__: string;

/** Current conditions and the hourly chart's "now" go stale without a refetch. */
const REFRESH_MS = 15 * 60_000;
const CACHE_KEY = "weather";
/** A stalled socket must not hold back every later refresh. */
const FETCH_TIMEOUT_MS = 30_000;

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
  weather: WeatherData | null;
  /** Units the shown data was fetched in (Open-Meteo returns °F/mph in imperial mode). */
  weatherUnits: Units;
  /** The cache has been read: the scene can start on the cached weather instead of easing into it. */
  ready: boolean;
}

/**
 * The cached weather first, refetched once it is 15 minutes old, and only while the tab
 * is visible; coming back to the tab or online again retries a stale or failed one.
 */
export function useWeatherCache(place: SavedPlace | null, units: Units | null): WeatherCacheState {
  const [shown, setShown] = useState<{ data: WeatherData; units: Units } | null>(null);
  const [ready, setReady] = useState(false);
  const lat = place?.lat;
  const lon = place?.lon;

  useEffect(() => {
    if (lat == null || lon == null || units == null) return;
    const target = `${lat},${lon},${units}`;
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
      setShown({ data: entry.data, units });
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (cancelled || !visible()) return;
      const due = Math.max(fetchedAt, attemptedAt) + REFRESH_MS - Date.now();
      timer = window.setTimeout(refresh, Math.min(Math.max(due, 0), REFRESH_MS));
    };

    const refresh = async () => {
      if (cancelled || fetching || !visible()) return;
      fetching = true;
      attemptedAt = Date.now();
      try {
        const data = await Promise.race([
          fetchWeather({ lat, lon, units }),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error("Weather fetch timed out")), FETCH_TIMEOUT_MS),
          ),
        ]);
        if (cancelled) return;
        const entry: CachedWeather = { shape: __WEATHER_SHAPE__, target, fetchedAt: Date.now(), data };
        take(entry, true);
        write("local", { [CACHE_KEY]: entry }).catch((err) => console.warn("Weather cache not saved:", err));
      } catch (err) {
        console.warn("Weather refresh failed:", err);
      } finally {
        fetching = false;
        schedule();
      }
    };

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
      .then((items) => take(items[CACHE_KEY]), (err) => console.warn("Weather cache unreadable:", err))
      .finally(() => {
        if (cancelled) return;
        setReady(true);
        refreshIfStale();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", refreshIfStale);
      unsubscribe();
    };
  }, [lat, lon, units]);

  return { weather: shown?.data ?? null, weatherUnits: shown?.units ?? "metric", ready };
}
