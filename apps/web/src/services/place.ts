/**
 * What the app asks the weather for (a searched name, a picked match, a point on the map, or before any of them the
 * browser's time zone) → a named place.
 */

import type { Lang } from "@aw/weather/lang";
import { DEFAULT_LOCATION } from "@aw/weather/place";
import { WeatherError } from "@aw/weather/services/errors";
import { placeNameIn, placeOf, reverseGeocode, searchCities, timezoneCity } from "@aw/weather/services/geocoder";
import type { Place } from "@aw/weather/types";

export interface WeatherQuery {
  q?: string;
  lat?: number;
  lon?: number;
  /** A match picked from the search: that place, not the first one its name finds. */
  place?: Place;
  /** The browser's time zone: the city it is named after, else DEFAULT_LOCATION. */
  zone?: string;
}

/**
 * Resolved places per query, and their names per language: a name's coordinates and a point's name don't
 * change, so the silent refresh and a units switch go straight to the forecast. Only named places are
 * kept — a failed lookup is retried next time.
 */
const places = new Map<string, Place>();
const names = new Map<string, string>();

/** The name searched for, unless the query has a point too. */
const searchedName = ({ q, lat, lon }: WeatherQuery): string | undefined =>
  lat == null || lon == null ? q : undefined;

const placeKey = (query: WeatherQuery): string => {
  if (query.zone) return `zone:${query.zone}`;
  if (query.place) return query.place.id != null ? `id:${query.place.id}` : `${query.place.lat},${query.place.lon}`;
  const name = searchedName(query);
  return name ? `q:${name.trim().toLowerCase()}` : `${query.lat},${query.lon}`;
};

export async function resolvePlace(query: WeatherQuery, lang: Lang): Promise<Place> {
  const key = placeKey(query);
  const nameKey = `${lang} ${key}`;
  const cached = places.get(key);
  // Found in another language: renamed by its id or point, as a search for "Nowy Jork" in English finds nothing.
  if (cached) {
    let name = names.get(nameKey);
    if (name === undefined) {
      name = (await placeNameIn(cached, lang)) ?? undefined;
      if (name) names.set(nameKey, name);
    }
    return { ...cached, name: name ?? cached.name };
  }

  let place: Place;
  const searched = searchedName(query);
  if (query.zone) {
    const found = await timezoneCity(query.zone, lang);
    // A zone named after no city (UTC) asks for the default place by name, as the first visit did before.
    if (!found) return resolvePlace({ q: DEFAULT_LOCATION.name }, lang);
    place = found;
  } else if (query.place) {
    // Its name is in the language it was picked in; a reload may be in another.
    place = placeOf(query.place);
    place = { ...place, name: (await placeNameIn(place, lang)) ?? place.name };
  } else if (searched) {
    const [found] = await searchCities(searched, lang);
    if (!found) {
      throw new WeatherError(`Could not find coordinates for city: ${searched}`, "GEOCODE_FAILED");
    }
    place = placeOf(found);
  } else if (query.lat != null && query.lon != null) {
    // Unnamed, the forecast takes its timezone's city as the name.
    place = { name: "", lat: query.lat, lon: query.lon };
    const reverse = await reverseGeocode(query.lat, query.lon, lang);
    if (reverse) place = { ...place, name: reverse.name, countryCode: reverse.countryCode };
  } else {
    throw new WeatherError("Latitude and longitude are required", "GEOCODE_FAILED");
  }

  if (place.name) {
    places.set(key, place);
    names.set(nameKey, place.name);
  }
  return place;
}
