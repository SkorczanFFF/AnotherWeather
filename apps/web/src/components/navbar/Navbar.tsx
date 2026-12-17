import { CloseIcon, LineIcon, PinIcon, SearchIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { Spinner } from "@aw/ui/loader";
import { locateError } from "@aw/ui/place-picker";
import { CityMatches, enterMatches } from "@aw/ui/place-picker/city-matches";
import { useCitySearch } from "@aw/ui/place-picker/city-search";
import { Presence, useLeaving } from "@aw/ui/presence";
import { TAB_STORE_URL } from "@aw/ui/source";
import { useLang, useUiText } from "@aw/ui/text";
import { type CityMatch, MIN_QUERY, placeOf } from "@aw/weather/services/geocoder";
import { locateCoords } from "@aw/weather/services/locate";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import type { WeatherQuery } from "../../services/place";
import { useText } from "../../text";
import { Brand } from "../brand/Brand";
import "./Navbar.scss";

/** What started the current weather fetch — picks the loader, its label and which control spins. */
export type LoadSource = "initial" | "search" | "location" | "map" | "units" | "language";

interface NavbarProps {
  setQuery: (query: WeatherQuery, source: LoadSource) => void;
  onOpenMapPicker: () => void;
  /** Source of the weather fetch in flight, if any. */
  pending: LoadSource | null;
  onOpenSettings: () => void;
  settingsOpen: boolean;
}

/** Under the field, over the cards; it fades as it goes. */
const MatchesPanel = ({ children }: { children: React.ReactNode }): React.ReactElement => {
  const box = useRef<HTMLDivElement>(null);
  const leaving = useLeaving(box);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a press in the list keeps the focus in the field: Safari focuses no button on a press, so the blur would close the list before the click
    <div
      ref={box}
      className="search-matches"
      data-leaving={leaving || undefined}
      inert={leaving}
      onMouseDown={(e) => e.preventDefault()}
    >
      {children}
    </div>
  );
};

/** Only Chromium on a computer installs from the Chrome Web Store: Firefox and Safari have no `userAgentData`. */
const CAN_INSTALL_TAB = ((): boolean => {
  const ua = (navigator as Navigator & { userAgentData?: { mobile: boolean; platform: string } }).userAgentData;
  return !!ua && !ua.mobile && ua.platform !== "Android";
})();

/** The same sky as a new tab page: the extension in the Chrome Web Store. */
const TabLink = ({ label }: { label: string }): React.ReactElement => (
  <a
    className="tab-link"
    href={TAB_STORE_URL}
    target="_blank"
    rel="noreferrer"
    title="Not Another Weather Tab, Chrome Web Store"
  >
    <LineIcon strokeWidth={1.6}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18" />
      <circle cx="12" cy="14.5" r="2.5" />
    </LineIcon>
    <span className="tab-link-text">{label}</span>
  </a>
);

/** Letters, spaces, hyphens, apostrophes and dots; 2–100 characters (already trimmed). */
const isValidCityName = (name: string): boolean =>
  name.length >= 2 && name.length <= 100 && /^[\p{L}\s\-'.]+$/u.test(name);

export const Navbar: React.FC<NavbarProps> = ({ setQuery, onOpenMapPicker, pending, onOpenSettings, settingsOpen }) => {
  const text = useText();
  const t = text.navbar;
  const ui = useUiText();
  const [city, setCity] = useState<string>("");
  const search = useCitySearch(city, useLang());
  /** Put away by Escape, a pick or the focus leaving; brought back by the field's focus or a key. */
  const [listOpen, setListOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  /** The match whose name the field shows: searched again by name, Enter could find another place of that name. */
  const picked = useRef<CityMatch | null>(null);
  const matches = useRef<HTMLDivElement>(null);
  const showMatches = listOpen && city.trim().length >= MIN_QUERY && (search.matches !== null || search.failed);
  const [locating, setLocating] = useState(false);
  const locBusy = locating || pending === "location";
  const bar = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // Sticky: its controls lifted once the page scrolls, and where it ends when stuck for the page's scroll padding.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const onScroll = (): void => setScrolled(window.scrollY > 0);
    const sized = new ResizeObserver(() => {
      const bottom = el.offsetHeight + Number.parseFloat(getComputedStyle(el).top);
      document.documentElement.style.setProperty("--topbar-bottom", `${bottom}px`);
    });
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    sized.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      sized.disconnect();
    };
  }, []);
  const searchBusy = pending === "search";
  // A point from the map is no city the field could name.
  useEffect(() => {
    if (pending === "map") setCity("");
  }, [pending]);

  const pick = (match: CityMatch, byKey = false): void => {
    // A key's pick goes back to the field as the list goes; a press's leaves it, closing a phone's keyboard.
    if (byKey) field.current?.focus();
    else field.current?.blur();
    setListOpen(false);
    picked.current = match;
    setCity(match.name);
    setQuery({ place: placeOf(match) }, "search");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const trimmedCity = city.trim();
    if (!trimmedCity) return;
    if (picked.current?.name === trimmedCity) {
      pick(picked.current, true);
      return;
    }
    if (!isValidCityName(trimmedCity)) {
      toast.error(text.toasts.invalidCity);
      return;
    }
    // The first match, as the list shows it; none found (or the search down), the name as typed, which says why.
    search.takeFirst((match) => (match ? pick(match) : setQuery({ q: trimmedCity }, "search")));
  };

  const handleLocation = async (): Promise<void> => {
    setLocating(true);
    try {
      // A phone on the move asks where it is now, not where it was an hour ago.
      setQuery(await locateCoords(5 * 60_000), "location");
      setCity("");
    } catch (err) {
      toast.error(locateError(err, ui.place));
    } finally {
      setLocating(false);
    }
  };

  return (
    <header
      ref={bar}
      className={`topbar${scrolled ? " is-scrolled" : ""}`}
      data-backdrop="top"
      data-tone={startTone("top")}
    >
      <Brand />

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
        {/* biome-ignore lint/a11y/noStaticElementInteractions: closes the list when the focus leaves the field and its matches, or on Escape from either */}
        <div
          className="search-field"
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setListOpen(false)}
          onKeyDown={(e) => {
            if (e.key !== "Escape" || !showMatches) return;
            e.preventDefault();
            setListOpen(false);
            field.current?.focus();
          }}
        >
          <div className="search">
            <input
              ref={field}
              value={city}
              onChange={(e) => {
                picked.current = null;
                setCity(e.currentTarget.value);
                setListOpen(true);
              }}
              onFocus={(e) => !e.currentTarget.closest(".search-field")?.contains(e.relatedTarget) && setListOpen(true)}
              onKeyDown={(e) => enterMatches(e, matches)}
              type="text"
              placeholder={t.search}
              aria-label={t.searchLabel}
              autoComplete="off"
              spellCheck={false}
            />
            {city && (
              <button
                type="button"
                className="search-clear"
                aria-label={t.clear}
                onClick={() => {
                  picked.current = null;
                  setCity("");
                  setListOpen(false);
                  field.current?.focus();
                }}
              >
                <CloseIcon />
              </button>
            )}
            <button
              type="submit"
              className="search-submit"
              aria-label={searchBusy ? t.searching : t.submit}
              aria-busy={searchBusy}
            >
              {searchBusy ? <Spinner /> : <SearchIcon />}
            </button>
          </div>
          <Presence>
            {showMatches && (
              <MatchesPanel>
                <CityMatches search={search} onPick={pick} field={field} ref={matches} />
              </MatchesPanel>
            )}
          </Presence>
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
        {CAN_INSTALL_TAB && <TabLink label={t.tab} />}
        <button
          type="button"
          className="icon-btn"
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
