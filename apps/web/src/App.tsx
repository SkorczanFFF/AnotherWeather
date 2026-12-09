import { Analytics } from "@vercel/analytics/react";
import { DEFAULT_PARALLAX } from "@yaw/scene/core/quality";
import { WeatherSceneContainer } from "@yaw/scene/WeatherSceneContainer";
import { DebugMenu } from "@yaw/ui/debug-menu";
import { useSceneDebug } from "@yaw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@yaw/ui/hooks/useGlassSpotlight";
import { useMinute } from "@yaw/ui/hooks/useMinute";
import { useReducedMotion } from "@yaw/ui/hooks/useReducedMotion";
import { RefreshIcon } from "@yaw/ui/icons";
import { LoaderPanel, LoaderPill } from "@yaw/ui/loader";
import { LangProvider } from "@yaw/ui/text";
import { Ticker } from "@yaw/ui/ticker";
import {
  formatCoords,
  formatDecimal,
  formatFetchTime,
  formatGmtOffset,
  localeTimeFormat,
  tempSymbol,
} from "@yaw/weather/format";
import { browserLang, LANGS, type Lang } from "@yaw/weather/lang";
import { DEFAULT_LOCATION } from "@yaw/weather/place";
import type { Units } from "@yaw/weather/types";
import type React from "react";
import { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import { MapPicker } from "./components/map-picker/MapPicker";
import { type LoadSource, Navbar } from "./components/navbar/Navbar";
import { CurrentWeather } from "./components/weather/current/CurrentWeather";
import { HourlyChart } from "./components/weather/hourly/HourlyChart";
import { WeeklyForecast } from "./components/weather/weekly/WeeklyForecast";
import { lastView, useWeather } from "./hooks/useWeather";
import type { WebText } from "./locales/en";
import type { WeatherQuery } from "./services/place";
import { WEB_TEXT } from "./text";

const describeQuery = (query: WeatherQuery): string =>
  query.q ? query.q.charAt(0).toUpperCase() + query.q.slice(1) : formatCoords(query.lat ?? 0, query.lon ?? 0);

const loadingLabel = (source: LoadSource, query: WeatherQuery, units: Units, t: WebText["loading"]): string => {
  switch (source) {
    case "units":
      return t.units(tempSymbol(units));
    case "location":
      return t.location;
    case "language":
      return t.language;
    default:
      return t.place(describeQuery(query));
  }
};

/** Chosen here before, else the browser's; with site storage blocked (it throws then) for this visit only. */
const LANG_KEY = "lang";
const initialLang = (): Lang => {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    return LANGS.find((lang) => lang === stored) ?? browserLang();
  } catch {
    return browserLang();
  }
};

/** On its own minute, so a forecast left from yesterday gets its date after midnight without redrawing the page. */
const FetchTime = ({ at, lang }: { at: number; lang: Lang }): React.ReactElement => {
  const now = useMinute();
  return (
    <Ticker text={WEB_TEXT[lang].footer.updated(formatFetchTime(new Date(at), now, localeTimeFormat(lang), lang))} />
  );
};

const App = (): React.ReactElement => {
  useGlassSpotlight();
  // Where the stored forecast is from, else Katowice in metric.
  const [opened] = useState(lastView);
  const [query, setQuery] = useState<WeatherQuery>(opened?.query ?? { q: DEFAULT_LOCATION.name });
  const [units, setUnits] = useState<Units>(opened?.units ?? "metric");
  const [lang, setLang] = useState(initialLang);
  const t = WEB_TEXT[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const {
    weather,
    place,
    weatherUnits,
    fetchedAt,
    loading,
    refreshing: updating,
    error,
    refresh,
  } = useWeather(query, units, lang);
  const [loadSource, setLoadSource] = useState<LoadSource>("initial");
  const debug = useSceneDebug(weather, weatherUnits, { quality: null, parallax: DEFAULT_PARALLAX });
  const reducedMotion = useReducedMotion();
  const [mapPanelOpen, setMapPanelOpen] = useState(false);

  const gmtOffset = formatGmtOffset(weather?.timezone);
  const requestQuery = (next: WeatherQuery, source: LoadSource): void => {
    setLoadSource(source);
    setQuery(next);
  };
  const changeUnits = (next: Units): void => {
    if (next === units) return;
    setLoadSource("units");
    setUnits(next);
  };
  const changeLang = (next: Lang): void => {
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
    setLoadSource("language");
    setLang(next);
  };
  // First load has nothing to show yet; later loads keep the data on screen.
  const initialLoading = loading && !weather;
  const refreshing = loading && !!weather;
  const label = loadingLabel(loadSource, query, units, t.loading);

  return (
    <LangProvider value={lang}>
      <div className="App">
        <WeatherSceneContainer {...debug.scene} frameRate={reducedMotion ? "still" : "auto"} />
        <div className="shell">
          <Navbar
            setQuery={requestQuery}
            onOpenMapPicker={() => setMapPanelOpen(true)}
            units={units}
            setUnits={changeUnits}
            lang={lang}
            setLang={changeLang}
            pending={loading ? loadSource : null}
          />
          <main className="main">
            <div
              className={`stack${refreshing ? " is-refreshing" : ""}`}
              aria-busy={loading}
              // The scene keeps the sun and moon out from behind this column.
              data-scene-cover
            >
              {initialLoading && <LoaderPanel label={t.loading.first} detail={describeQuery(query)} />}
              {error && <p className="error">{t.errors[error]}</p>}
              {weather && (
                <>
                  <CurrentWeather weather={weather} units={weatherUnits} countryCode={place?.countryCode} />
                  <HourlyChart hourly={weather.hourly} timezone={weather.timezone} units={weatherUnits} />
                  <WeeklyForecast items={weather.daily} timezone={weather.timezone} units={weatherUnits} />
                  <div className="footer">
                    <div className="footer-row">
                      <div className="footer-status">
                        {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: a hidden gesture for phones; keyboards have F7 */}
                        <div className="status" onClick={debug.onTap}>
                          <span className="dot" aria-hidden="true" />
                          <span>
                            <FetchTime at={fetchedAt} lang={lang} />
                          </span>
                        </div>
                        <button
                          type="button"
                          className="refresh-button"
                          aria-label={t.footer.refresh}
                          onClick={refresh}
                        >
                          <RefreshIcon className={updating ? "is-spinning" : undefined} />
                        </button>
                      </div>
                      <div className="attrib">
                        <span>
                          {t.footer.coords(formatDecimal(weather.lat, 2, lang), formatDecimal(weather.lon, 2, lang))}
                        </span>
                        {gmtOffset && <span>{gmtOffset}</span>}
                      </div>
                    </div>
                    <a
                      className="git-link"
                      href="https://github.com/SkorczanFFF/YetAnotherWeatherApp"
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t.footer.source}
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.27-.01-1-.02-1.97-3.2.69-3.87-1.54-3.87-1.54-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.9-.39.99 0 1.98.13 2.9.39 2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.08 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.81-.01 3.19 0 .31.21.67.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5Z" />
                      </svg>
                      <span>SkorczanFFF</span>
                    </a>
                  </div>
                </>
              )}
            </div>
          </main>
        </div>
        <div className="refresh-indicator">
          <LoaderPill label={label} visible={refreshing} large />
        </div>
        <MapPicker
          open={mapPanelOpen}
          onClose={() => setMapPanelOpen(false)}
          onPickLocation={(lat, lon) => requestQuery({ lat, lon }, "map")}
          initialCenter={weather ? [weather.lat, weather.lon] : undefined}
        />
        <DebugMenu {...debug.menu} />
        <Analytics />
        <ToastContainer
          position="bottom-right"
          autoClose={4000}
          hideProgressBar
          newestOnTop
          closeOnClick
          theme="dark"
        />
      </div>
    </LangProvider>
  );
};

export default App;
