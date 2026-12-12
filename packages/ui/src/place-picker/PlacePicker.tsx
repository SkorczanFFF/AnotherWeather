import { placeOf } from "@aw/weather/services/geocoder";
import { locate } from "@aw/weather/services/locate";
import type { Place } from "@aw/weather/types";
import type React from "react";
import { type RefObject, useEffect, useRef, useState } from "react";
import { PinIcon } from "../icons";
import { Spinner } from "../loader/Loader";
import type { UiText } from "../locales/en";
import { useLang, useUiText } from "../text";
import { CityMatches, enterMatches } from "./CityMatches";
import { useCitySearch } from "./useCitySearch";
import "./PlacePicker.scss";

export const locateError = (err: unknown, t: UiText["place"]): string => {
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
  const search = useCitySearch(query, lang);
  const ownInput = useRef<HTMLInputElement>(null);
  const field = inputRef ?? ownInput;
  const matches = useRef<HTMLDivElement>(null);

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
      await onPick(placeOf(place));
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

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    search.takeFirst((match) => match && choose(match));
  };

  return (
    <div className="place-picker">
      <button type="button" className="place-picker-gps" onClick={locateMe} disabled={locating}>
        {locating ? <Spinner /> : <PinIcon />}
        <span>{locating ? t.locating : t.useLocation}</span>
      </button>
      {notice && (
        <p className="place-notice" role="status">
          {notice}
        </p>
      )}

      <div className="or-rule" aria-hidden="true">
        {ui.or}
      </div>

      <form className="place-picker-search" role="search" onSubmit={onSubmit}>
        <input
          ref={field}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => enterMatches(e, matches)}
          placeholder={t.search}
          aria-label={t.search}
          autoComplete="off"
          spellCheck={false}
        />
        {search.searching && <Spinner />}
      </form>

      <CityMatches search={search} onPick={choose} field={field} ref={matches} />
    </div>
  );
};
