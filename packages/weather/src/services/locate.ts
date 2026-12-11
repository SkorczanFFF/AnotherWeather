import { formatCoords } from "../format";
import type { Lang } from "../lang";
import type { Place } from "../types";
import { reverseGeocode } from "./geocoder";

/** Rounded to ~1 km: finer than the forecast grid needs, and less of it leaves the browser or syncs. */
const round = (deg: number): number => Math.round(deg * 100) / 100;

/** The device's position, rounded; a fix up to `maximumAge` ms old will do (default an hour: the tab, on a desk). Rejects
 * with the GeolocationPositionError (or an Error without the API). The wait for the user's answer has no timeout. */
export async function locateCoords(maximumAge = 60 * 60_000): Promise<{ lat: number; lon: number }> {
  if (!("geolocation" in navigator)) throw new Error("Geolocation unavailable");
  const position = await new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      // Measured after the permission is given; a desktop's Wi-Fi fix takes a few seconds.
      timeout: 15_000,
      maximumAge,
    }),
  );
  return { lat: round(position.coords.latitude), lon: round(position.coords.longitude) };
}

/** The device's position, named in `lang` (Nominatim); rejects as locateCoords. */
export async function locate(lang: Lang): Promise<Place> {
  const { lat, lon } = await locateCoords();
  const named = await reverseGeocode(lat, lon, lang);
  return { name: named?.name ?? formatCoords(lat, lon), lat, lon, countryCode: named?.countryCode };
}
