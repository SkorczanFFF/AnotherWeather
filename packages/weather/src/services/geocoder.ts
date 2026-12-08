/** City search via Open-Meteo Geocoding; coordinates → place name via Nominatim. */

import type { Lang } from "../lang";
import type { Place } from "../types";
import { WeatherError } from "./errors";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const GEOCODING_GET_URL = "https://geocoding-api.open-meteo.com/v1/get";
const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const MAX_MATCHES = 5;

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

/** Up to 5 places matching `query`, named in `lang` (in English when it knows none). */
export const searchCities = async (query: string, lang: Lang, signal?: AbortSignal): Promise<CityMatch[]> => {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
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

  let results = await search(apiLanguage(lang));
  if (results.length === 0 && lang !== "en") results = await search("en");

  return results
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, MAX_MATCHES)
    .map((r) => ({
      name: r.name,
      lat: r.latitude,
      lon: r.longitude,
      countryCode: r.country_code?.toUpperCase() || undefined,
      id: r.id,
      region: r.admin1 && r.admin1 !== r.name ? r.admin1 : undefined,
      country: r.country,
    }));
};

/** Nominatim reverse geocode: (lat, lon) → place name, in `lang`, and country. */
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

  // A stalled lookup must not hold the place back: without a name the coordinates stand in.
  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS) });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    address?: {
      city?: string;
      town?: string;
      village?: string;
      municipality?: string;
      state?: string;
      country?: string;
      country_code?: string;
    };
  };
  const addr = data?.address;
  if (!addr) return null;

  const name = addr.city ?? addr.town ?? addr.village ?? addr.municipality ?? addr.state ?? addr.country;
  if (!name) return null;
  // Where a place has more than one name in a language ("纽约;紐約"), the first.
  return { name: name.split(";")[0], countryCode: addr.country_code?.toUpperCase() || undefined };
};

/** A chosen place's name in `lang`: a searched one by its id, any other by its coordinates; null if none is found. */
export const placeNameIn = async (place: Place, lang: Lang): Promise<string | null> => {
  if (place.id == null) return (await reverseGeocode(place.lat, place.lon, lang))?.name ?? null;
  const url = new URL(GEOCODING_GET_URL);
  url.searchParams.set("id", String(place.id));
  url.searchParams.set("language", apiLanguage(lang));
  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS) });
  if (!response.ok) return null;
  return ((await response.json()) as { name?: string }).name ?? null;
};
