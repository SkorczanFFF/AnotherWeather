import { formatPlaceDetail } from "@yaw/weather/format";
import { type CityMatch, searchCities } from "@yaw/weather/services/geocoder";
import { locate } from "@yaw/weather/services/locate";
import type { Place } from "@yaw/weather/types";
import React, { type RefObject, useEffect, useRef, useState } from "react";
import { PinIcon } from "../icons";
import { Spinner } from "../loader/Loader";
import type { UiText } from "../locales/en";
import { useLang, useUiText } from "../text";
import "./PlacePicker.scss";

/** Quiet time after the last keystroke before a search goes out. */
const SEARCH_DELAY_MS = 300;

const locateError = (err: unknown, t: UiText["place"]): string => {
  const code = (err as GeolocationPositionError | null)?.code;
  if (code === 1) return t.blocked;
  if (code === 3) return t.timedOut;
  return t.notFound;
};

interface PlacePickerProps {
  /** Saves the place; the picker accepts no other pick unless saving fails. */
  onPick: (place: Place) => Promise<void>;
  /** Ask for the device's location as soon as the picker opens (the first run). */
  locateOnOpen?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
}

/** The device's location, or a city search that works without it. */
export const PlacePicker = ({ onPick, locateOnOpen = false, inputRef }: PlacePickerProps): React.ReactElement => {
  const lang = useLang();
  const ui = useUiText();
  const t = ui.place;
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  /** null: nothing searched for (yet). */
  const [matches, setMatches] = useState<CityMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);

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
      await onPick({ name: place.name, lat: place.lat, lon: place.lon, countryCode: place.countryCode, id: place.id });
    } catch (err) {
      console.error("Place not saved:", err);
      closed.current = false;
      setNotice(t.notSaved);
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
      await choose(await locate(lang));
    } catch (err) {
      // A refusal, no fix or a timeout is the user's or the device's answer, and the notice says it.
      if (!(err instanceof GeolocationPositionError)) console.warn("Location unavailable:", err);
      if (!closed.current) setNotice(locateError(err, t));
    } finally {
      busy.current = false;
      setLocating(false);
    }
  };

  // A denied permission answers at once, without a prompt.
  useEffect(() => {
    if (locateOnOpen) locateMe();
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
      searchCities(trimmed, lang, controller.signal).then(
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
  }, [query, lang]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (searching) pendingSubmit.current = true;
    else if (matches?.length) choose(matches[0]);
  };

  return (
    <div className="place-picker">
      <button type="button" className="place-picker-gps" onClick={locateMe} disabled={locating}>
        {locating ? <Spinner /> : <PinIcon />}
        <span>{locating ? t.locating : t.useLocation}</span>
      </button>
      {notice && (
        <p className="place-picker-notice" role="status">
          {notice}
        </p>
      )}

      <div className="or-rule" aria-hidden="true">
        {ui.or}
      </div>

      <form className="place-picker-search" role="search" onSubmit={onSubmit}>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search}
          aria-label={t.search}
          autoComplete="off"
          spellCheck={false}
        />
        {searching && <Spinner />}
      </form>

      <div className="place-picker-results" aria-live="polite">
        {searchFailed && <p className="place-picker-notice">{t.searchFailed}</p>}
        {!searchFailed && !searching && matches?.length === 0 && <p className="place-picker-notice">{t.noMatches}</p>}
        {!!matches?.length && (
          <ul>
            {matches.map((match, i) => (
              // A match that stays as the search goes on stays put; a new one comes in.
              <li key={match.id ?? i}>
                <button type="button" onClick={() => choose(match)}>
                  <span className="place-picker-name">{match.name}</span>
                  <span className="place-picker-detail">{formatPlaceDetail(match)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
