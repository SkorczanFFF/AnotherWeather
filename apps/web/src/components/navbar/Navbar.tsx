import appIcon from "@aw/ui/assets/icon.svg";
import { useThumb } from "@aw/ui/hooks/useThumb";
import { LineIcon, PinIcon, SearchIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { Spinner } from "@aw/ui/loader";
import { locateError } from "@aw/ui/place-picker";
import { useUiText } from "@aw/ui/text";
import { tempSymbol } from "@aw/weather/format";
import { LANG_NAMES, LANGS, type Lang } from "@aw/weather/lang";
import { locateCoords } from "@aw/weather/services/locate";
import type { Units } from "@aw/weather/types";
import type React from "react";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import type { WeatherQuery } from "../../services/place";
import { useText } from "../../text";
import "./Navbar.scss";

/** What started the current weather fetch — picks the loader, its label and which control spins. */
export type LoadSource = "initial" | "search" | "location" | "map" | "units" | "language";

interface NavbarProps {
  setQuery: (query: WeatherQuery, source: LoadSource) => void;
  onOpenMapPicker: () => void;
  units: Units;
  setUnits: (units: Units) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Source of the weather fetch in flight, if any. */
  pending: LoadSource | null;
  onOpenSettings: () => void;
  settingsOpen: boolean;
}

const UNIT_OPTIONS: Units[] = ["metric", "imperial"];

/** Letters, spaces, hyphens, apostrophes and dots; 2–100 characters (already trimmed). */
const isValidCityName = (name: string): boolean =>
  name.length >= 2 && name.length <= 100 && /^[\p{L}\s\-'.]+$/u.test(name);

export const Navbar: React.FC<NavbarProps> = ({
  setQuery,
  onOpenMapPicker,
  units,
  setUnits,
  lang,
  setLang,
  pending,
  onOpenSettings,
  settingsOpen,
}) => {
  const text = useText();
  const t = text.navbar;
  const ui = useUiText();
  const [city, setCity] = useState<string>("");
  const [locating, setLocating] = useState(false);
  const unitToggle = useRef<HTMLDivElement>(null);
  useThumb(unitToggle, '[aria-pressed="true"]', units);
  const locBusy = locating || pending === "location";
  const searchBusy = pending === "search";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const trimmedCity = city.trim();
    if (!trimmedCity) return;
    if (!isValidCityName(trimmedCity)) {
      toast.error(text.toasts.invalidCity);
      return;
    }
    setQuery({ q: trimmedCity }, "search");
  };

  const handleLocation = async (): Promise<void> => {
    setLocating(true);
    try {
      // A phone on the move asks where it is now, not where it was an hour ago.
      setQuery(await locateCoords(5 * 60_000), "location");
    } catch (err) {
      toast.error(locateError(err, ui.place));
    } finally {
      setLocating(false);
    }
  };

  return (
    <header className="topbar" data-backdrop="top" data-tone={startTone("top")}>
      <a className="brand" href="https://skoftware.pl/" aria-label="Yet Another Weather App">
        <img className="logo-mark" src={appIcon} alt="" />
        <span className="brand-text">
          <span className="brand-line brand-line--top">YET ANOTHER</span>
          <span className="brand-line">WEATHER APP</span>
        </span>
      </a>

      <form className="search-group" role="search" onSubmit={handleSubmit}>
        <button
          type="button"
          className="icon-btn loc-btn"
          onClick={handleLocation}
          disabled={locBusy}
          aria-busy={locBusy}
          aria-label={locBusy ? ui.place.locating : ui.place.useLocation}
        >
          {locBusy ? <Spinner /> : <PinIcon strokeWidth={1.8} />}
        </button>
        <div className="search">
          <input
            value={city}
            onChange={(e) => setCity(e.currentTarget.value)}
            type="text"
            placeholder={t.search}
            aria-label={t.searchLabel}
          />
          <button
            type="submit"
            className="search-submit"
            aria-label={searchBusy ? t.searching : t.submit}
            aria-busy={searchBusy}
          >
            {searchBusy ? <Spinner /> : <SearchIcon />}
          </button>
        </div>
        <button type="button" className="icon-btn map-btn" onClick={onOpenMapPicker} aria-label={t.map}>
          <LineIcon strokeWidth={1.6}>
            <path d="M9 3 3 5.5v15.5L9 18l6 3 6-2.5V3l-6 2.5L9 3Z" />
            <path d="M9 3v15" />
            <path d="M15 5.5V21" />
          </LineIcon>
        </button>
      </form>

      <div className="tools">
        {/* The code shows; the native select over it lists every language in itself. */}
        <label className="lang-select" aria-busy={pending === "language"}>
          <span aria-hidden="true">{lang.split("-")[0]}</span>
          <select aria-label={t.language} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {LANGS.map((option) => (
              <option key={option} value={option}>
                {LANG_NAMES[option]}
              </option>
            ))}
          </select>
        </label>
        <div ref={unitToggle} className="unit-toggle" role="group" aria-label={t.units} aria-busy={pending === "units"}>
          {UNIT_OPTIONS.map((u) => (
            <button key={u} type="button" aria-pressed={units === u} onClick={() => setUnits(u)}>
              {tempSymbol(u)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="settings-btn"
          aria-label={ui.settings.title}
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
          onClick={onOpenSettings}
        >
          <LineIcon strokeWidth={1.6}>
            <path d="M10.38 4.98L10.5 2.52L13.5 2.52L13.62 4.98A7.2 7.2 0 0 1 15.82 5.89L17.64 4.23L19.77 6.36L18.11 8.18A7.2 7.2 0 0 1 19.02 10.38L21.48 10.5L21.48 13.5L19.02 13.62A7.2 7.2 0 0 1 18.11 15.82L19.77 17.64L17.64 19.77L15.82 18.11A7.2 7.2 0 0 1 13.62 19.02L13.5 21.48L10.5 21.48L10.38 19.02A7.2 7.2 0 0 1 8.18 18.11L6.36 19.77L4.23 17.64L5.89 15.82A7.2 7.2 0 0 1 4.98 13.62L2.52 13.5L2.52 10.5L4.98 10.38A7.2 7.2 0 0 1 5.89 8.18L4.23 6.36L6.36 4.23L8.18 5.89A7.2 7.2 0 0 1 10.38 4.98Z" />
            <circle cx="12" cy="12" r="2.8" />
          </LineIcon>
        </button>
      </div>
    </header>
  );
};
