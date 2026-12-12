import type { Lang } from "@aw/weather/lang";
import { type CityMatch, MIN_QUERY, searchCities } from "@aw/weather/services/geocoder";
import { useEffect, useRef, useState } from "react";

/** Quiet time after the last keystroke before a search goes out. */
const SEARCH_DELAY_MS = 300;

/** A city search as the user types: what it found, and Enter's pick. */
export interface CitySearch {
  /** null: nothing searched for (yet). */
  matches: CityMatch[] | null;
  searching: boolean;
  failed: boolean;
  /** Enter: the first match, now or once the search on its way answers; null when there is none. */
  takeFirst: (pick: (match: CityMatch | null) => void) => void;
  /** A match picked meanwhile: Enter's pick, if still waiting, doesn't follow it. */
  dropFirst: () => void;
}

/** Searches `query` once typing rests; the last matches stay until the next ones are in, so the list doesn't blink. */
export function useCitySearch(query: string, lang: Lang): CitySearch {
  const [matches, setMatches] = useState<CityMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  /** Enter pressed before the matches came. */
  const pending = useRef<((match: CityMatch | null) => void) | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    pending.current = null;
    setFailed(false);
    if (trimmed.length < MIN_QUERY) {
      setMatches(null);
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    const answer = (match: CityMatch | null) => {
      pending.current?.(match);
      pending.current = null;
    };
    setSearching(true);
    const timer = window.setTimeout(() => {
      searchCities(trimmed, lang, controller.signal).then(
        (found) => {
          setMatches(found);
          setSearching(false);
          answer(found[0] ?? null);
        },
        (err) => {
          if (controller.signal.aborted) return;
          console.warn("City search failed:", err);
          setFailed(true);
          setMatches(null);
          setSearching(false);
          answer(null);
        },
      );
    }, SEARCH_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, lang]);

  const takeFirst = (pick: (match: CityMatch | null) => void) => {
    if (searching) pending.current = pick;
    else pick(matches?.[0] ?? null);
  };

  const dropFirst = () => {
    pending.current = null;
  };

  return { matches, searching, failed, takeFirst, dropFirst };
}
