import { browserLang, type Lang } from "../lang";
import { timezoneCityName } from "../place";
import type { Place } from "../types";
import { WeatherError } from "./errors";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const GEOCODING_GET_URL = "https://geocoding-api.open-meteo.com/v1/get";
const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const MAX_MATCHES = 5;
/** Shorter queries aren't searched. */
export const MIN_QUERY = 2;

/** A search match, with what tells same-named places apart. */
export interface CityMatch extends Place {
  /** Region (state, voivodeship), when it differs from the name. */
  region?: string;
  country?: string;
}

interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  population?: number;
  feature_code?: string;
  timezone?: string;
}

// Open-Meteo ignores most regions ("pt-BR" names nothing, "pt" gives Portugal's names), but "zh" alone is
// Traditional script, and it knows Norwegian as "no".
const apiLanguage = (lang: Lang): string => (lang === "zh-CN" ? lang : lang === "nb" ? "no" : lang.split("-")[0]);

/** Capitals, then regional capitals, then by population. */
const rank = (r: GeocodingResult): number => {
  const pop = r.population ?? 0;
  const code = (r.feature_code || "").toUpperCase();
  if (code === "PPLC") return 1e9 + pop;
  if (code === "PPLA") return 1e8 + pop;
  return pop;
};

/** A stalled lookup must not hold back a first load or the place picker. */
const GEOCODE_TIMEOUT_MS = 8_000;

const byId = async (id: number, language: string, signal: AbortSignal): Promise<GeocodingResult | null> => {
  const url = new URL(GEOCODING_GET_URL);
  url.searchParams.set("id", String(id));
  url.searchParams.set("language", language);
  const response = await fetch(url.toString(), { signal });
  return response.ok ? ((await response.json()) as GeocodingResult) : null;
};

/**
 * Up to 5 places matching `query`, named in `lang` (in English when it knows none). Open-Meteo matches names in
 * the asked language and English only, so the browser's language is searched too: a Pole on a Czech page finds
 * "Warszawa" (as Varšava).
 */
export const searchCities = async (query: string, lang: Lang, signal?: AbortSignal): Promise<CityMatch[]> => {
  const trimmed = query.trim();
  if (trimmed.length < MIN_QUERY) return [];
  const timeout = AbortSignal.timeout(GEOCODE_TIMEOUT_MS);
  const signals = signal ? AbortSignal.any([signal, timeout]) : timeout;

  const search = async (language: string): Promise<GeocodingResult[]> => {
    const url = new URL(GEOCODING_URL);
    url.searchParams.append("name", trimmed);
    url.searchParams.append("count", "25");
    url.searchParams.append("language", language);

    const response = await fetch(url.toString(), { signal: signals });
    if (!response.ok) {
      throw new WeatherError(`Geocoding API error: ${response.status} ${response.statusText}`, "API_ERROR");
    }
    const data = (await response.json()) as { results?: GeocodingResult[] };
    return data.results ?? [];
  };

  const own = apiLanguage(lang);
  const browser = apiLanguage(browserLang());
  // The browser's language only adds matches: its failure must not fail the search.
  const [inOwn, inBrowser] = await Promise.all([search(own), browser === own ? [] : search(browser).catch(() => [])]);
  signals.throwIfAborted();
  const ownIds = new Set(inOwn.map((r) => r.id));
  const foreign = inBrowser.filter((r) => !ownIds.has(r.id));
  let results = [...inOwn, ...foreign];
  if (results.length === 0 && own !== "en" && browser !== "en") results = await search("en");

  const top = results.sort((a, b) => rank(b) - rank(a)).slice(0, MAX_MATCHES);
  // Found only by its name in the browser's language: named again in the page's, or kept as found.
  const renamed = await Promise.all(
    top.map((r) =>
      !foreign.includes(r)
        ? r
        : byId(r.id, own, signals).then(
            (found) => found ?? r,
            (error) => {
              if (signals.aborted) throw error;
              return r;
            },
          ),
    ),
  );

  return renamed.map((r) => ({
    name: r.name,
    lat: r.latitude,
    lon: r.longitude,
    countryCode: r.country_code?.toUpperCase() || undefined,
    id: r.id,
    region: r.admin1 && r.admin1 !== r.name ? r.admin1 : undefined,
    country: r.country,
  }));
};

/** A zone as this browser names it, null if it knows none: Chrome says Asia/Calcutta for Asia/Kolkata, Firefox the reverse. */
const browserZone = (zone: string): string | null => {
  try {
    return new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone;
  } catch {
    return null;
  }
};

/**
 * The city the time zone `zone` is named after, named in `lang`: a place to show before one is chosen, asking no
 * permission (every page knows the browser's zone). Only a match in that zone counts, so Warsaw is never Indiana's;
 * null for a zone named after no city or when no match is in it; a failed lookup throws, as a search does.
 */
export const timezoneCity = async (zone: string, lang: Lang): Promise<Place | null> => {
  const city = timezoneCityName(zone);
  const own = browserZone(zone);
  if (!city || !own) return null;
  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", city);
  url.searchParams.set("count", "10");
  url.searchParams.set("language", apiLanguage(lang));
  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS) });
  if (!response.ok) {
    throw new WeatherError(`Geocoding API error: ${response.status} ${response.statusText}`, "API_ERROR");
  }
  const data = (await response.json()) as { results?: GeocodingResult[] };
  const [found] = (data.results ?? [])
    .filter((r) => r.timezone && browserZone(r.timezone) === own)
    .sort((a, b) => rank(b) - rank(a));
  return found
    ? {
        name: found.name,
        lat: found.latitude,
        lon: found.longitude,
        countryCode: found.country_code?.toUpperCase() || undefined,
        id: found.id,
      }
    : null;
};

/** The place itself, without a match's region and country names. */
export const placeOf = ({ name, lat, lon, countryCode, id }: Place): Place => ({ name, lat, lon, countryCode, id });

/** Nominatim reverse geocode: (lat, lon) → place name, in `lang`, and country; null when none is found or it fails. */
export const reverseGeocode = async (
  lat: number,
  lon: number,
  lang: Lang,
): Promise<{ name: string; countryCode?: string } | null> => {
  const url = new URL(NOMINATIM_REVERSE_URL);
  url.searchParams.set("lat", lat.toString());
  url.searchParams.set("lon", lon.toString());
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", lang);

  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS) }).catch(() => null);
  if (!response?.ok) return null;
  const data = (await response.json().catch(() => null)) as {
    address?: {
      city?: string;
      town?: string;
      village?: string;
      municipality?: string;
      state?: string;
      country?: string;
      country_code?: string;
    };
  } | null;
  const addr = data?.address;
  if (!addr) return null;

  const name = addr.city ?? addr.town ?? addr.village ?? addr.municipality ?? addr.state ?? addr.country;
  if (!name) return null;
  // Where a place has more than one name in a language ("纽约;紐約"), the first.
  return { name: name.split(";")[0], countryCode: addr.country_code?.toUpperCase() || undefined };
};

/** A chosen place's name in `lang`: a searched one by its id, any other by its coordinates; null if none is found or
 * the lookup fails. */
export const placeNameIn = async (place: Place, lang: Lang): Promise<string | null> => {
  if (place.id == null) return (await reverseGeocode(place.lat, place.lon, lang))?.name ?? null;
  return (
    (await byId(place.id, apiLanguage(lang), AbortSignal.timeout(GEOCODE_TIMEOUT_MS)).catch(() => null))?.name ?? null
  );
};
