import { DEFAULT_PARALLAX } from "@yaw/scene/core/worldFrame";
import { WeatherSceneContainer } from "@yaw/scene/WeatherSceneContainer";
import { DebugMenu } from "@yaw/ui/debug-menu";
import { useSceneDebug } from "@yaw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@yaw/ui/hooks/useGlassSpotlight";
import { LangProvider } from "@yaw/ui/text";
import { browserTimezone, DEFAULT_LOCATION } from "@yaw/weather/place";
import type React from "react";
import { useEffect } from "react";
import { BookmarksBar } from "./components/bookmarks-bar/BookmarksBar";
import { Corner } from "./components/corner/Corner";
import { ForecastStrip } from "./components/forecast-strip/ForecastStrip";
import { LocationPrompt } from "./components/location-prompt/LocationPrompt";
import { SearchBox } from "./components/search/SearchBox";
import { WeatherNow } from "./components/weather-now/WeatherNow";
import { usePlaceName } from "./hooks/usePlaceName";
import { pageLang, savePlace, useSettings } from "./hooks/useSettings";
import { useSkyTime } from "./hooks/useSkyTime";
import { useWeatherCache } from "./hooks/useWeatherCache";
import { rememberSky } from "./platform/lastSky";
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
  const placeName = usePlaceName(settings?.location ?? null, lang);
  const { weather, weatherUnits, fetchedAt, ready, refreshing, refresh } = useWeatherCache(
    settings && (settings.location ?? DEFAULT_LOCATION),
    settings?.units ?? null,
  );
  // Another place's weather comes in as the page does on opening; a refresh or a new language doesn't.
  const forecastFor = weather ? `${weather.lat} ${weather.lon}` : undefined;
  const place = settings?.location ?? DEFAULT_LOCATION;
  const heldTime = useSkyTime(settings?.sky ?? "live", place.lat, place.lon, weather?.timezone || browserTimezone());
  const debug = useSceneDebug(
    weather,
    weatherUnits,
    {
      quality: settings && settings.quality !== "auto" ? settings.quality : null,
      parallax: settings?.parallax ? DEFAULT_PARALLAX : 0,
    },
    heldTime,
  );

  return (
    <LangProvider value={lang}>
      <div className="App">
        {/* Mounted once the settings and the cached weather are in: a tier switch or an
          eased-in weather change right after the start would cost more than the wait. */}
        {settings && ready && <WeatherSceneContainer {...debug.scene} onSkySample={rememberSky} />}
        {settings?.location && (
          <main className="page">
            {settings.bookmarksBar && <BookmarksBar />}
            {/* The sun and moon keep to the sides of this column (useCoverColumn). */}
            <div className="page-center" data-scene-cover>
              <WeatherNow
                key={forecastFor}
                weather={weather}
                place={placeName ?? ""}
                units={weatherUnits}
                timeFormat={settings.timeFormat}
                showClock={settings.clock}
              />
              <SearchBox />
            </div>
            <footer className="page-bottom">
              {weather && (
                <ForecastStrip
                  weather={weather}
                  units={weatherUnits}
                  timeFormat={settings.timeFormat}
                  fetchedAt={fetchedAt}
                  refreshing={refreshing}
                  onRefresh={refresh}
                />
              )}
            </footer>
            {/* Out to the page's right edge, under the corner's icons. */}
            <p className="page-credits">
              <a href="https://open-meteo.com/">{t.credits.weather}</a>
              <a href="https://www.openstreetmap.org/copyright">{t.credits.places}</a>
            </p>
            <Corner settings={settings} />
          </main>
        )}
        {/* Until a place is chosen the scene shows DEFAULT_LOCATION's live weather behind the card. */}
        {settings && !settings.location && <LocationPrompt onPick={(place) => savePlace(place, lang)} />}
        <DebugMenu {...debug.menu} />
      </div>
    </LangProvider>
  );
};

export default App;
