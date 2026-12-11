import { DEFAULT_PARALLAX } from "@aw/scene/core/quality";
import { WeatherSceneContainer } from "@aw/scene/WeatherSceneContainer";
import { DebugMenu } from "@aw/ui/debug-menu";
import { useSceneDebug } from "@aw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@aw/ui/hooks/useGlassSpotlight";
import { useReducedMotion } from "@aw/ui/hooks/useReducedMotion";
import { rememberSky, startTone } from "@aw/ui/last-sky";
import { LoaderPanel, LoaderPill } from "@aw/ui/loader";
import { LangProvider } from "@aw/ui/text";
import { formatCoords, tempSymbol } from "@aw/weather/format";
import { browserLang, LANGS, type Lang } from "@aw/weather/lang";
import { DEFAULT_LOCATION } from "@aw/weather/place";
import type { Units } from "@aw/weather/types";
import { Analytics } from "@vercel/analytics/react";
import type React from "react";
import { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import { Footer } from "./components/footer/Footer";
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

const App = (): React.ReactElement => {
  useGlassSpotlight();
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
  const initialLoading = loading && !weather;
  const refreshing = loading && !!weather;
  const label = loadingLabel(loadSource, query, units, t.loading);

  return (
    <LangProvider value={lang}>
      <div className="App">
        <WeatherSceneContainer
          {...debug.scene}
          frameRate={reducedMotion ? "still" : "auto"}
          onSkySample={(colors) => rememberSky(colors)}
        />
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
              {initialLoading && (
                <div className="loading" data-backdrop="loading" data-tone={startTone("loading")}>
                  <LoaderPanel label={t.loading.first} detail={describeQuery(query)} />
                </div>
              )}
              {error && (
                <p className="error" data-backdrop="error" data-tone={startTone("error")}>
                  {t.errors[error]}
                </p>
              )}
              {weather && (
                <>
                  <CurrentWeather weather={weather} units={weatherUnits} countryCode={place?.countryCode} />
                  <HourlyChart hourly={weather.hourly} timezone={weather.timezone} units={weatherUnits} />
                  <WeeklyForecast items={weather.daily} timezone={weather.timezone} units={weatherUnits} />
                  <Footer
                    weather={weather}
                    fetchedAt={fetchedAt}
                    updating={updating}
                    onRefresh={refresh}
                    onStatusTap={debug.onTap}
                  />
                </>
              )}
            </div>
          </main>
        </div>
        <div className="refresh-indicator" data-backdrop="refresh" data-tone={startTone("refresh")}>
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
