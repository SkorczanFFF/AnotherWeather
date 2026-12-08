/** What the app asks the weather for (a searched name or a point on the map) → a named place. */

import { WeatherError } from "@yaw/scene/services/errors";
import { reverseGeocode, searchCities } from "@yaw/scene/services/geocoder";
import type { Place } from "@yaw/scene/weather/types";

export interface WeatherQuery {
  q?: string;
  lat?: number;
  lon?: number;
}

/**
 * Resolved places per query: a name's coordinates and a point's name don't
 * change, so the silent refresh and a units switch go straight to the forecast.
 * Only named places are kept — a failed reverse lookup is retried next time.
 */
const places = new Map<string, Place>();

const placeKey = ({ q, lat, lon }: WeatherQuery): string =>
  q && (lat == null || lon == null) ? `q:${q.trim().toLowerCase()}` : `${lat},${lon}`;

export async function resolvePlace(query: WeatherQuery): Promise<Place> {
  const key = placeKey(query);
  const cached = places.get(key);
  if (cached) return cached;

  let place: Place;
  if (query.q && (query.lat == null || query.lon == null)) {
    const [found] = await searchCities(query.q);
    if (!found) {
      throw new WeatherError(`Could not find coordinates for city: ${query.q}`, "GEOCODE_FAILED");
    }
    place = { name: found.name, lat: found.lat, lon: found.lon, countryCode: found.countryCode };
  } else if (query.lat != null && query.lon != null) {
    // Unnamed, the forecast takes its timezone's city as the name.
    place = { name: "", lat: query.lat, lon: query.lon };
    try {
      const reverse = await reverseGeocode(query.lat, query.lon);
      if (reverse) place = { ...place, name: reverse.name, countryCode: reverse.countryCode };
    } catch {
      // Optional: the timezone's city stands in.
    }
  } else {
    throw new WeatherError("Latitude and longitude are required", "GEOCODE_FAILED");
  }

  if (place.name) places.set(key, place);
  return place;
}
