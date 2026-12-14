import { browserTimezone, DEFAULT_LOCATION } from "@aw/weather/place";
import { timezoneCity } from "@aw/weather/services/geocoder";
import type { Place } from "@aw/weather/types";
import { useEffect, useState } from "react";
import { read, write } from "../platform/storage";

/** The zone's place in storage.local: a new tab starts from it (its cached forecast offline too), asking again
 * only in another zone. */
const KEY = "zonePlace";
type Stored = { zone: string; place: Place };

/**
 * The place shown before one is chosen, asking no permission: the city the browser's time zone is named after,
 * DEFAULT_LOCATION when there is none or the lookup fails; null while it is looked up, or while `wanted` is false.
 */
export function useZonePlace(wanted: boolean): Place | null {
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    if (!wanted || place) return;
    let cancelled = false;
    const zone = browserTimezone();
    const settle = (found: Place): void => {
      if (!cancelled) setPlace(found);
    };
    (async () => {
      const stored = (await read("local", [KEY]))[KEY] as Stored | undefined;
      if (stored?.zone === zone && stored.place) {
        settle(stored.place);
        return;
      }
      let found: Place;
      try {
        // Its name is never shown (the first-run card is in the weather's place): English will do.
        found = (await timezoneCity(zone, "en")) ?? DEFAULT_LOCATION;
      } catch {
        // Not kept: the next tab asks again.
        settle(DEFAULT_LOCATION);
        return;
      }
      settle(found);
      await write("local", { [KEY]: { zone, place: found } satisfies Stored });
    })();
    return () => {
      cancelled = true;
    };
  }, [wanted, place]);
  return wanted ? place : null;
}
