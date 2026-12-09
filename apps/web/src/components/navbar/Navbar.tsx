import { useThumb } from "@yaw/ui/hooks/useThumb";
import { LineIcon, PinIcon } from "@yaw/ui/icons";
import { Spinner } from "@yaw/ui/loader";
import { tempSymbol } from "@yaw/weather/format";
import { LANG_NAMES, LANGS, type Lang } from "@yaw/weather/lang";
import type { Units } from "@yaw/weather/types";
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
}) => {
  const text = useText();
  const t = text.navbar;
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

  const handleLocation = (): void => {
    if (!navigator.geolocation) {
      toast.error(text.toasts.noGeolocation);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setQuery({ lat: pos.coords.latitude, lon: pos.coords.longitude }, "location");
      },
      (err) => {
        setLocating(false);
        const messages: Record<number, string> = {
          1: text.toasts.denied,
          2: text.toasts.unavailable,
          3: text.toasts.timedOut,
        };
        toast.error(messages[err.code] || text.toasts.failed);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  return (
    <header className="topbar">
      <a className="brand" href="https://skoftware.pl/" aria-label="Yet Another Weather App">
        <span className="logo-mark" aria-hidden="true">
          <LineIcon strokeWidth={1.6}>
            <circle cx="12" cy="12" r="3.6" fill="currentColor" stroke="none" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
          </LineIcon>
        </span>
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
          aria-label={locBusy ? t.locating : t.useLocation}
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
            {searchBusy ? (
              <Spinner />
            ) : (
              <LineIcon strokeWidth={2}>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </LineIcon>
            )}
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
            <button
              key={u}
              type="button"
              className={units === u ? "on" : ""}
              aria-pressed={units === u}
              onClick={() => setUnits(u)}
            >
              {tempSymbol(u)}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
