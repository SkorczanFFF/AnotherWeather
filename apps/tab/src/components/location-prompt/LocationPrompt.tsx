import React, { useEffect, useId, useRef, useState } from "react";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import { searchCities, type CityMatch } from "../../services/geocoder";
import { locate } from "../../services/locate";
import { formatPlaceDetail } from "../../utils/format";
import type { Place } from "../../weather/types";
import { PinIcon } from "../icons";
import { Spinner } from "../loader/Loader";
import "./LocationPrompt.scss";

/** Quiet time after the last keystroke before a search goes out. */
const SEARCH_DELAY_MS = 300;

const locateError = (err: unknown): string => {
  const code = (err as GeolocationPositionError | null)?.code;
  if (code === 1) return "Location access is blocked. Search for your city instead.";
  if (code === 3) return "Finding your location took too long. Try again, or search for your city.";
  return "Your location couldn't be found. Search for your city instead.";
};

interface LocationPromptProps {
  /** Saves the place; the prompt closes once settings hold it. */
  onPick: (place: Place) => Promise<void>;
}

/**
 * Shown while no place is chosen: asks for the device's location once on opening, and
 * offers a city search that works without it. Can't be dismissed: the page needs a place.
 */
export const LocationPrompt = ({ onPick }: LocationPromptProps): React.ReactElement => {
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  /** null: nothing searched for (yet). */
  const [matches, setMatches] = useState<CityMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);

  useDialogFocus(true, panel, () => {}, input);

  // The first pick wins: a late GPS fix must not replace a city picked meanwhile, here or in another tab.
  const closed = useRef(false);
  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
    };
  }, []);
  const choose = async (place: Place) => {
    if (closed.current) return;
    closed.current = true;
    try {
      // Only the place itself is kept, not a match's region and country names.
      await onPick({ name: place.name, lat: place.lat, lon: place.lon, countryCode: place.countryCode });
    } catch (err) {
      console.error("Place not saved:", err);
      closed.current = false;
      setNotice("Your place couldn't be saved. Try again.");
    }
  };

  // One request at a time (StrictMode mounts twice under dev).
  const busy = useRef(false);
  const locateMe = async () => {
    if (busy.current) return;
    busy.current = true;
    setLocating(true);
    setNotice(null);
    try {
      await choose(await locate());
    } catch (err) {
      console.warn("Location unavailable:", err);
      if (!closed.current) setNotice(locateError(err));
    } finally {
      busy.current = false;
      setLocating(false);
    }
  };

  // Asked once on opening; a denied permission answers at once, without a prompt.
  useEffect(() => {
    locateMe();
  }, []);

  /** Enter pressed before the results came: take the first one when they do. */
  const pendingSubmit = useRef(false);
  useEffect(() => {
    const trimmed = query.trim();
    pendingSubmit.current = false;
    setSearchFailed(false);
    if (trimmed.length < 2) {
      setMatches(null);
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    setSearching(true);
    const timer = window.setTimeout(() => {
      searchCities(trimmed, controller.signal).then(
        (found) => {
          setMatches(found);
          setSearching(false);
          if (pendingSubmit.current && found.length) choose(found[0]);
        },
        (err) => {
          if (controller.signal.aborted) return;
          console.warn("City search failed:", err);
          setSearchFailed(true);
          setMatches(null);
          setSearching(false);
        },
      );
    }, SEARCH_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (searching) pendingSubmit.current = true;
    else if (matches?.length) choose(matches[0]);
  };

  return (
    <div className="location-prompt">
      <div ref={panel} className="location-prompt-panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header>
          <h1 id={titleId} className="location-prompt-title">Where's your weather?</h1>
          <p className="location-prompt-lead">The scene shows the live sky over the place you choose.</p>
        </header>

        <button type="button" className="location-prompt-gps" onClick={locateMe} disabled={locating}>
          {locating ? <Spinner /> : <PinIcon />}
          <span>{locating ? "Locating…" : "Use my location"}</span>
        </button>
        {notice && (
          <p className="location-prompt-notice" role="status">
            {notice}
          </p>
        )}

        <div className="location-prompt-or" aria-hidden="true">
          or
        </div>

        <form className="location-prompt-search" role="search" onSubmit={onSubmit}>
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a city"
            aria-label="Search for a city"
            autoComplete="off"
            spellCheck={false}
          />
          {searching && <Spinner />}
        </form>

        <div className="location-prompt-results" aria-live="polite">
          {searchFailed && <p className="location-prompt-notice">Search is unavailable. Check your connection.</p>}
          {!searchFailed && !searching && matches?.length === 0 && (
            <p className="location-prompt-notice">No matching places.</p>
          )}
          {!!matches?.length && (
            <ul>
              {matches.map((match, i) => (
                <li key={i}>
                  <button type="button" onClick={() => choose(match)}>
                    <span className="location-prompt-name">{match.name}</span>
                    <span className="location-prompt-detail">{formatPlaceDetail(match)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="location-prompt-privacy">
          Searches go only to Open-Meteo and OpenStreetMap. Your place is saved in your browser and syncs
          with your profile.
        </p>
      </div>
    </div>
  );
};
