import { DEFAULT_PARALLAX } from "@aw/scene/core/quality";
import { DebugMenu } from "@aw/ui/debug-menu";
import { useSceneDebug } from "@aw/ui/debug-menu/useSceneDebug";
import { useChunk } from "@aw/ui/hooks/useChunk";
import { useGlassSpotlight } from "@aw/ui/hooks/useGlassSpotlight";
import { useScene } from "@aw/ui/hooks/useScene";
import { useSkyTime } from "@aw/ui/hooks/useSkyTime";
import { rememberSky, startTone } from "@aw/ui/last-sky";
import { LoaderPanel, LoaderPill } from "@aw/ui/loader";
import { Presence } from "@aw/ui/presence";
import { applyLang, applyLook } from "@aw/ui/settings/model";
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

const loadMapPicker = () => import("./components/map-picker/MapPicker").then((m) => m.MapPicker);

const App = (): React.ReactElement => {
  useGlassSpotlight();
  // A first visit asks for no location.
  const [query, setQuery] = useState<WeatherQuery>(() => lastQuery() ?? { zone: browserTimezone() });
  const { settings, save } = useSettings();
  const { units } = settings;
  const lang = chosenLang(settings.lang);
  const t = WEB_TEXT[lang];
  useEffect(() => applyLang(lang), [lang]);
  const { accent, glass } = settings;
  useEffect(() => applyLook({ accent, glass }), [accent, glass]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // By its start (a refetch or another place keeps no index); null: the coming hours.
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
  const WeatherScene = useScene(weather !== null);
  const [mapPanelOpen, setMapPanelOpen] = useState(false);
  // In the background once the scene starts, so it opens at once, also offline.
  const MapPicker = useChunk(loadMapPicker, WeatherScene !== null || mapPanelOpen);

  const requestQuery = (next: WeatherQuery, source: LoadSource): void => {
    setLoadSource(source);
    setQuery(next);
  };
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
        {WeatherScene && debug.scene && (
          <WeatherScene
            {...debug.scene}
            still={settings.frameRate === "still"}
            onSkySample={(colors) => rememberSky(colors)}
          />
        )}
        <div className="shell">
          <Navbar
            setQuery={requestQuery}
            onOpenMapPicker={() => setMapPanelOpen(true)}
            pending={loading ? loadSource : null}
            onOpenSettings={() => setSettingsOpen(true)}
            settingsOpen={settingsOpen}
          />
          <main className="main">
            {/* Not in the stack: its cards would push it, and it them. */}
            {initialLoading && (
              <div className="loading" data-backdrop="loading" data-tone={startTone("loading")}>
                <LoaderPanel label={t.loading.first} detail={describeQuery(query)} />
              </div>
            )}
            <div className={`stack${refreshing ? " is-refreshing" : ""}`} aria-busy={loading} data-scene-cover>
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
        {MapPicker && (
          <MapPicker
            open={mapPanelOpen}
            onClose={() => setMapPanelOpen(false)}
            onPickLocation={(lat, lon) => requestQuery({ lat, lon }, "map")}
            initialCenter={weather ? [weather.lat, weather.lon] : undefined}
          />
        )}
        <Presence>
          {settingsOpen && (
            <SettingsPanel settings={settings} onChange={changeSettings} onClose={() => setSettingsOpen(false)} />
          )}
        </Presence>
        {debug.menu && <DebugMenu {...debug.menu} />}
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
