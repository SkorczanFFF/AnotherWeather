import { DEFAULT_PARALLAX } from "@yaw/scene/core/worldFrame";
import { WeatherSceneContainer } from "@yaw/scene/WeatherSceneContainer";
import { DebugMenu } from "@yaw/ui/debug-menu";
import { useSceneDebug } from "@yaw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@yaw/ui/hooks/useGlassSpotlight";
import { LangProvider } from "@yaw/ui/text";
import { browserTimezone, DEFAULT_LOCATION } from "@yaw/weather/place";
import type React from "react";
import { useEffect } from "react";
import { Corner } from "./components/corner/Corner";
import { ForecastStrip } from "./components/forecast-strip/ForecastStrip";
import { Isolated } from "./components/Isolated";
import { LocationPrompt } from "./components/location-prompt/LocationPrompt";
import { SearchBox } from "./components/search/SearchBox";
import { WeatherNow } from "./components/weather-now/WeatherNow";
import { useAfterEntrance } from "./hooks/useAfterEntrance";
import { usePlaceName } from "./hooks/usePlaceName";
import { ACCENT_HUES, pageLang, savePlace, useSettings } from "./hooks/useSettings";
import { useSkyTime } from "./hooks/useSkyTime";
import { useWeatherCache } from "./hooks/useWeatherCache";
import { rememberAccent, rememberSky, startTone } from "./platform/lastSky";
import { TAB_TEXT } from "./text";

/** The new tab page: the live weather scene, weather and search over it, and the debug menu on F7. */
const App = (): React.ReactElement => {
  useGlassSpotlight();
  const settings = useSettings();
  const lang = pageLang(settings?.lang ?? "auto");
  const t = TAB_TEXT[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
  }, [lang, t]);
  const accent = settings?.accent;
  useEffect(() => {
    if (!accent) return;
    const root = document.documentElement;
    if (accent === "none") {
      root.dataset.accent = "none";
      root.style.removeProperty("--accent-h");
    } else {
      delete root.dataset.accent;
      root.style.setProperty("--accent-h", ACCENT_HUES[accent]);
    }
    rememberAccent(accent === "none" ? "none" : ACCENT_HUES[accent]);
  }, [accent]);
  const placeName = usePlaceName(settings?.location ?? null, lang);
  const { weather, weatherUnits, fetchedAt, ready, refreshing, refresh } = useWeatherCache(
    settings && (settings.location ?? DEFAULT_LOCATION),
    settings?.units ?? null,
  );
  // Another place's weather comes in as the page does on opening; a refresh or a new language doesn't.
  const forecastFor = weather ? `${weather.lat} ${weather.lon}` : undefined;
  const place = settings?.location ?? DEFAULT_LOCATION;
  const pinnedQuality = settings && settings.quality !== "auto" ? settings.quality : undefined;
  const heldTime = useSkyTime(settings?.sky ?? "live", place.lat, place.lon, weather?.timezone || browserTimezone());
  const debug = useSceneDebug(
    weather,
    weatherUnits,
    {
      quality: pinnedQuality ?? null,
      parallax: settings?.parallax ? DEFAULT_PARALLAX : 0,
    },
    heldTime,
  );
  // Once the page has come in with the settings and the cached weather: the scene's start (WebGL, shaders) holds the
  // main thread for up to a second when cold, and a weather change eased in just after it would cost more than the wait.
  const sceneMayStart = useAfterEntrance(settings !== null && ready);

  return (
    <LangProvider value={lang}>
      <div className="App">
        {sceneMayStart && (
          <WeatherSceneContainer {...debug.scene} onSkySample={(colors) => rememberSky(colors, pinnedQuality)} />
        )}
        <main className="page">
          {/* The sun and moon keep to the sides of this column (useCoverColumn). */}
          <div className="page-center" data-scene-cover data-backdrop="center" data-tone={startTone("center")}>
            {settings &&
              (settings.location ? (
                <Isolated key={forecastFor}>
                  <WeatherNow
                    weather={weather}
                    place={placeName ?? ""}
                    units={weatherUnits}
                    timeFormat={settings.timeFormat}
                    showClock={settings.clock}
                  />
                </Isolated>
              ) : (
                // Until a place is chosen the scene shows DEFAULT_LOCATION's live weather behind it.
                <LocationPrompt onPick={(place) => savePlace(place, lang)} />
              ))}
            {/* Waits for nothing: the page is for searching first. */}
            <SearchBox />
          </div>
          <footer className="page-bottom" data-backdrop="bottom" data-tone={startTone("bottom")}>
            {settings?.location && weather && (
              <Isolated>
                <ForecastStrip
                  weather={weather}
                  units={weatherUnits}
                  timeFormat={settings.timeFormat}
                  fetchedAt={fetchedAt}
                  refreshing={refreshing}
                  onRefresh={refresh}
                />
              </Isolated>
            )}
          </footer>
          {/* Out to the page's right edge, under the corner's icons. */}
          <p className="page-credits" data-backdrop="credits" data-tone={startTone("credits")}>
            <a href="https://open-meteo.com/">{t.credits.weather}</a>
            <a href="https://www.openstreetmap.org/copyright">{t.credits.places}</a>
          </p>
          {settings && <Corner settings={settings} />}
        </main>
        <DebugMenu {...debug.menu} />
      </div>
    </LangProvider>
  );
};

export default App;
