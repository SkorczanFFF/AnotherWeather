import type { Lang } from "@aw/weather/lang";
import { placeNameIn } from "@aw/weather/services/geocoder";
import { useEffect } from "react";
import { namePlace, placeName, type SavedPlace } from "./useSettings";

/**
 * A language the place has no name in yet is looked up once and kept with the place, so every tab and computer has it
 * from then on.
 */
export function usePlaceName(place: SavedPlace | null, lang: Lang): string | null {
  const known = place?.names?.[lang] !== undefined;
  // One lookup per place and language, not per settings read (each brings a new object).
  const key = place ? `${place.id ?? ""} ${place.lat} ${place.lon}` : null;
  useEffect(() => {
    if (!place || known) return;
    let current = true;
    placeNameIn(place, lang)
      .then((name) => (current && name ? namePlace(place, lang, name) : undefined))
      .catch((err) => console.warn("Place name not saved:", err));
    return () => {
      current = false;
    };
  }, [key, lang, known]);
  return place && placeName(place, lang);
}
