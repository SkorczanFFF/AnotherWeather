/** The device's position as a named place. */

import { formatCoords } from "../format";
import type { Lang } from "../lang";
import type { Place } from "../types";
import { reverseGeocode } from "./geocoder";

/** Rounded to ~1 km: finer than the forecast grid needs, and less of it leaves the browser or syncs. */
const round = (deg: number): number => Math.round(deg * 100) / 100;

/** Rejects with the GeolocationPositionError (or an Error without the API). The wait for the user's answer has no timeout. */
export async function locate(lang: Lang): Promise<Place> {
  if (!("geolocation" in navigator)) throw new Error("Geolocation unavailable");
  const position = await new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      // Measured after the permission is given; a desktop's Wi-Fi fix takes a few seconds.
      timeout: 15_000,
      maximumAge: 60 * 60_000,
    }),
  );
  const lat = round(position.coords.latitude);
  const lon = round(position.coords.longitude);
  // The name is fetched once here, then kept with the place.
  const named = await reverseGeocode(lat, lon, lang).catch(() => null);
  return { name: named?.name ?? formatCoords(lat, lon), lat, lon, countryCode: named?.countryCode };
}
