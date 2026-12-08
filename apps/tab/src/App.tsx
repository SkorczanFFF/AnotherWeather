import { pinned, type SceneOverrides } from "@yaw/scene/weather/overrides";
import { browserTimezone, DEFAULT_LOCATION, mapToSceneParams } from "@yaw/scene/weather/sceneParams";
import { DEFAULT_PARALLAX } from "@yaw/scene/weather-scene/core/worldFrame";
import { WeatherSceneContainer } from "@yaw/scene/weather-scene/WeatherSceneContainer";
import { useDebugToggle } from "@yaw/ui/hooks/useDebugToggle";
import { useGlassSpotlight } from "@yaw/ui/hooks/useGlassSpotlight";
import type React from "react";
import { useMemo, useState } from "react";
import { BookmarksBar } from "./components/bookmarks-bar/BookmarksBar";
import { Corner } from "./components/corner/Corner";
import { DebugMenu } from "./components/debug-menu/DebugMenu";
import { ForecastStrip } from "./components/forecast-strip/ForecastStrip";
import { LocationPrompt } from "./components/location-prompt/LocationPrompt";
import { SearchBox } from "./components/search/SearchBox";
import { WeatherNow } from "./components/weather-now/WeatherNow";
import { saveSettings, useSettings } from "./hooks/useSettings";
import { useSkyTime } from "./hooks/useSkyTime";
import { useWeatherCache } from "./hooks/useWeatherCache";

/** The new tab page: the live weather scene, weather and search over it, and the debug menu on F7. */
const App = (): React.ReactElement => {
  useGlassSpotlight();
  const settings = useSettings();
  const { weather, weatherUnits, ready } = useWeatherCache(
    settings && (settings.location ?? DEFAULT_LOCATION),
    settings?.units ?? null,
  );
  const { open: debugOpen, setOpen: setDebugOpen } = useDebugToggle();
  const [debugOverrides, setDebugOverrides] = useState<SceneOverrides | null>(null);
  const [showPerf, setShowPerf] = useState(true);
  const [lightningNonce, setLightningNonce] = useState(0);
  const place = settings?.location ?? DEFAULT_LOCATION;
  const heldTime = useSkyTime(settings?.sky ?? "live", place.lat, place.lon, weather?.timezone || browserTimezone());
  const currentParams = useMemo(
    () => mapToSceneParams(weather, weatherUnits, null, heldTime),
    [weather, weatherUnits, heldTime],
  );
  const effectiveParams = useMemo(
    () => mapToSceneParams(weather, weatherUnits, debugOverrides, heldTime),
    [weather, weatherUnits, debugOverrides, heldTime],
  );

  return (
    <div className="App">
      {/* Mounted once the settings and the cached weather are in: a tier switch or an
          eased-in weather change right after the start would cost more than the wait. */}
      {settings && ready && (
        <WeatherSceneContainer
          params={effectiveParams}
          quality={pinned(debugOverrides?.quality) ?? (settings.quality === "auto" ? null : settings.quality)}
          parallax={pinned(debugOverrides?.parallax) ?? (settings.parallax ? DEFAULT_PARALLAX : 0)}
          showPerf={debugOpen && showPerf}
          lightningNonce={lightningNonce}
        />
      )}
      {settings?.location && (
        <main className="page">
          {settings.bookmarksBar && <BookmarksBar />}
          {/* The sun and moon keep to the sides of this column (useCoverColumn). */}
          <div className="page-center" data-scene-cover>
            <WeatherNow
              weather={weather}
              units={weatherUnits}
              timeFormat={settings.timeFormat}
              showClock={settings.clock}
            />
            <SearchBox />
          </div>
          <footer className="page-bottom">
            {weather && <ForecastStrip weather={weather} timeFormat={settings.timeFormat} />}
          </footer>
          {/* Out to the page's right edge, under the corner's icons. */}
          <p className="page-credits">
            <a href="https://open-meteo.com/">Weather data by Open-Meteo</a>
            <a href="https://www.openstreetmap.org/copyright">Place names © OpenStreetMap</a>
          </p>
          <Corner settings={settings} />
        </main>
      )}
      {/* Until a place is chosen the scene shows DEFAULT_LOCATION's live weather behind the card. */}
      {settings && !settings.location && <LocationPrompt onPick={(location) => saveSettings({ location })} />}
      <DebugMenu
        open={debugOpen}
        onClose={() => setDebugOpen(false)}
        overrides={debugOverrides}
        onOverridesChange={setDebugOverrides}
        currentParams={currentParams}
        effectiveParams={effectiveParams}
        showPerf={showPerf}
        onShowPerfChange={setShowPerf}
        onForceLightning={() => setLightningNonce((n) => n + 1)}
      />
    </div>
  );
};

export default App;
