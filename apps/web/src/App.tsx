import { DEFAULT_PARALLAX } from "@aw/scene/core/quality";
import { WeatherSceneContainer } from "@aw/scene/WeatherSceneContainer";
import { DebugMenu } from "@aw/ui/debug-menu";
import { useSceneDebug } from "@aw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@aw/ui/hooks/useGlassSpotlight";
import { useSkyTime } from "@aw/ui/hooks/useSkyTime";
import { rememberSky, startTone } from "@aw/ui/last-sky";
import { LoaderPanel, LoaderPill } from "@aw/ui/loader";
import { Presence } from "@aw/ui/presence";
import { applyLang, applyLook, FRAME_RATES } from "@aw/ui/settings/model";
import { LangProvider } from "@aw/ui/text";
import { formatCoords, tempSymbol } from "@aw/weather/format";
import { chosenLang } from "@aw/weather/lang";
import { browserTimezone, DEFAULT_LOCATION, timezoneCityName } from "@aw/weather/place";
import type { Units } from "@aw/weather/types";
import { Analytics } from "@vercel/analytics/react";
import type React from "react";
import { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import { Footer } from "./components/footer/Footer";
import { MapPicker } from "./components/map-picker/MapPicker";
import { type LoadSource, Navbar } from "./components/navbar/Navbar";
import { SettingsPanel } from "./components/settings/SettingsPanel";
import { CurrentWeather } from "./components/weather/current/CurrentWeather";
import { HourlyChart } from "./components/weather/hourly/HourlyChart";
import { WeeklyForecast } from "./components/weather/weekly/WeeklyForecast";
import { useSettings, type WebSettings } from "./hooks/useSettings";
import { lastQuery, useWeather } from "./hooks/useWeather";
import type { WebText } from "./locales/en";
import type { WeatherQuery } from "./services/place";
import { WEB_TEXT } from "./text";

const describeQuery = (query: WeatherQuery): string => {
  if (query.place) return query.place.name;
  if (query.zone) return timezoneCityName(query.zone) ?? DEFAULT_LOCATION.name;
  return query.q ? query.q.charAt(0).toUpperCase() + query.q.slice(1) : formatCoords(query.lat ?? 0, query.lon ?? 0);
};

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

const App = (): React.ReactElement => {
  useGlassSpotlight();
  // A first visit asks for no location: the city of the browser's time zone.
  const [query, setQuery] = useState<WeatherQuery>(() => lastQuery() ?? { zone: browserTimezone() });
  const { settings, save } = useSettings();
  const { units } = settings;
  const lang = chosenLang(settings.lang);
  const t = WEB_TEXT[lang];
  useEffect(() => applyLang(lang), [lang]);
  const { accent, glass } = settings;
  useEffect(() => applyLook({ accent, glass }), [accent, glass]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sceneFps, setSceneFps] = useState<number | null>(null);
  // The day whose hours the hourly card shows, by its start (a refetch or another place keeps no index); null: the
  // coming hours.
  const [pickedDay, setPickedDay] = useState<number | null>(null);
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
  const heldTime = useSkyTime(
    settings.sky,
    weather?.lat ?? DEFAULT_LOCATION.lat,
    weather?.lon ?? DEFAULT_LOCATION.lon,
    weather?.timezone || browserTimezone(),
  );
  const debug = useSceneDebug(
    weather,
    weatherUnits,
    {
      quality: settings.quality === "auto" ? null : settings.quality,
      parallax: settings.parallax ? DEFAULT_PARALLAX : 0,
    },
    heldTime,
  );
  const [mapPanelOpen, setMapPanelOpen] = useState(false);

  const requestQuery = (next: WeatherQuery, source: LoadSource): void => {
    setLoadSource(source);
    setQuery(next);
  };
  // The forecast comes again in the new units or language: the pill says which.
  const changeSettings = (patch: Partial<WebSettings>): void => {
    if (patch.units && patch.units !== units) setLoadSource("units");
    else if (patch.lang && chosenLang(patch.lang) !== lang) setLoadSource("language");
    save(patch);
  };
  const initialLoading = loading && !weather;
  const refreshing = loading && !!weather;
  const label = loadingLabel(loadSource, query, units, t.loading);

  return (
    <LangProvider value={lang}>
      <div className="App">
        <WeatherSceneContainer
          {...debug.scene}
          frameRate={FRAME_RATES[settings.frameRate]}
          onFrameRate={setSceneFps}
          onSkySample={(colors) => rememberSky(colors)}
        />
        <div className="shell">
          <Navbar
            setQuery={requestQuery}
            onOpenMapPicker={() => setMapPanelOpen(true)}
            pending={loading ? loadSource : null}
            onOpenSettings={() => setSettingsOpen(true)}
            settingsOpen={settingsOpen}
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
                  <CurrentWeather
                    weather={weather}
                    units={weatherUnits}
                    wind={settings.wind}
                    countryCode={place?.countryCode}
                    timeFormat={settings.timeFormat}
                  />
                  <HourlyChart
                    weather={weather}
                    picked={pickedDay}
                    units={weatherUnits}
                    wind={settings.wind}
                    timeFormat={settings.timeFormat}
                  />
                  <WeeklyForecast weather={weather} units={weatherUnits} picked={pickedDay} onPick={setPickedDay} />
                  <Footer
                    weather={weather}
                    fetchedAt={fetchedAt}
                    updating={updating}
                    onRefresh={refresh}
                    onStatusTap={debug.onTap}
                    timeFormat={settings.timeFormat}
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
        <Presence>
          {settingsOpen && (
            <SettingsPanel
              settings={settings}
              fps={sceneFps}
              onChange={changeSettings}
              onClose={() => setSettingsOpen(false)}
            />
          )}
        </Presence>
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
