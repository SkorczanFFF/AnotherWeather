import { DEFAULT_PARALLAX } from "@yaw/scene/core/quality";
import type { WeatherSceneContainer } from "@yaw/scene/WeatherSceneContainer";
import { useSceneDebug } from "@yaw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@yaw/ui/hooks/useGlassSpotlight";
import { LangProvider } from "@yaw/ui/text";
import { browserTimezone, DEFAULT_LOCATION } from "@yaw/weather/place";
import type React from "react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Corner } from "./components/corner/Corner";
import { ForecastStrip } from "./components/forecast-strip/ForecastStrip";
import { Isolated } from "./components/Isolated";
import { LocationPrompt } from "./components/location-prompt/LocationPrompt";
import { SearchBox } from "./components/search/SearchBox";
import { WeatherNow } from "./components/weather-now/WeatherNow";
import { useAdaptiveTier } from "./hooks/useAdaptiveTier";
import { useAfterEntrance } from "./hooks/useAfterEntrance";
import { useHiddenFor } from "./hooks/useHiddenFor";
import { usePlaceName } from "./hooks/usePlaceName";
import {
  ACCENT_HUES,
  FRAME_RATES,
  pageLang,
  pageRegion,
  savePlace,
  saveSettings,
  useSettings,
} from "./hooks/useSettings";
import { useSkyTime } from "./hooks/useSkyTime";
import { useWeatherCache } from "./hooks/useWeatherCache";
import { rememberLook, rememberSky, startTone } from "./platform/lastSky";
import { FORECAST_SOURCE, PLACE_NAMES_SOURCE } from "./sources";
import { TAB_TEXT } from "./text";

// The debug menu (F7) in its own chunk: it draws the wind with three.js, which the page loads only with the scene.
const DebugMenu = lazy(() => import("@yaw/ui/debug-menu").then((m) => ({ default: m.DebugMenu })));

/** A tab hidden this long lets its scene go (its WebGL context and GPU memory), and starts it again when shown. */
const PARK_AFTER_MS = 5 * 60_000;

/** The new tab page: the live weather scene, weather and search over it, and the debug menu on F7. */
const App = (): React.ReactElement => {
  useGlassSpotlight();
  // three.js and the scene in their own chunk, so the search and the weather don't wait for them; it loads while the
  // page comes in. Not React.lazy: a Suspense boundary shows what it held back 300 ms late at the soonest.
  const [WeatherScene, setWeatherScene] = useState<typeof WeatherSceneContainer>();
  useEffect(() => {
    import("@yaw/scene/WeatherSceneContainer").then(
      (m) => setWeatherScene(() => m.WeatherSceneContainer),
      (err) => console.warn("Scene not loaded:", err),
    );
  }, []);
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
    rememberLook("accent", accent === "none" ? "none" : ACCENT_HUES[accent]);
  }, [accent]);
  const glass = settings?.glass;
  useEffect(() => {
    if (!glass) return;
    if (glass === "default") delete document.documentElement.dataset.glass;
    else document.documentElement.dataset.glass = glass;
    rememberLook("glass", glass);
  }, [glass]);
  const placeName = usePlaceName(settings?.location ?? null, lang);
  const place = settings?.location ?? DEFAULT_LOCATION;
  const { weather, sceneWeather, weatherUnits, fetchedAt, ready, failed, refreshing, refresh } = useWeatherCache(
    settings && place,
    settings?.units ?? null,
  );
  // Another place's weather comes in as the page does on opening; a refresh or a new language doesn't.
  const forecastFor = weather ? `${weather.lat} ${weather.lon}` : undefined;
  const pinnedQuality = settings && settings.quality !== "auto" ? settings.quality : undefined;
  const autoTier = useAdaptiveTier(settings && (pinnedQuality !== undefined || settings.frameRate !== "auto"));
  // For the place the scene shows: the one before, until the new place's forecast is in.
  const heldTime = useSkyTime(
    settings?.sky ?? "live",
    sceneWeather?.lat ?? place.lat,
    sceneWeather?.lon ?? place.lon,
    sceneWeather?.timezone || browserTimezone(),
  );
  const debug = useSceneDebug(
    sceneWeather,
    weatherUnits,
    {
      quality: pinnedQuality ?? null,
      parallax: settings?.parallax ? DEFAULT_PARALLAX : 0,
    },
    heldTime,
  );
  // Once the page has come in with the settings and some weather: the scene's start (WebGL, shaders) holds the main
  // thread for up to a second when cold, and without weather it would draw a sky made up (the page's background instead).
  const sceneMayStart = useAfterEntrance(
    settings !== null && ready && sceneWeather !== null && (pinnedQuality !== undefined || autoTier.tier !== null),
  );
  const parked = useHiddenFor(PARK_AFTER_MS);

  return (
    <LangProvider value={lang}>
      <div className="App">
        {WeatherScene && sceneMayStart && !parked && (
          <WeatherScene
            {...debug.scene}
            frameRate={FRAME_RATES[settings?.frameRate ?? "auto"]}
            startTier={autoTier.tier ?? undefined}
            onTierDecline={autoTier.onDecline}
            onSkySample={(colors) => rememberSky(colors, pinnedQuality ?? autoTier.remembered() ?? undefined)}
          />
        )}
        <main className="page">
          {/* The sun and moon keep to the sides of this column (useCoverColumn). */}
          <div className="page-center" data-scene-cover data-backdrop="center" data-tone={startTone("center")}>
            {settings &&
              (settings.location ? (
                settings.layout !== "minimum" && (
                  <Isolated key={forecastFor}>
                    <WeatherNow
                      weather={weather}
                      fetchedAt={fetchedAt}
                      ready={ready}
                      failed={failed}
                      place={placeName ?? ""}
                      units={weatherUnits}
                      timeFormat={settings.timeFormat}
                      clock={settings.layout === "clock" ? "large" : settings.clock}
                      details={settings.details}
                    />
                  </Isolated>
                )
              ) : (
                // Until a place is chosen the scene shows DEFAULT_LOCATION's live weather behind it.
                <LocationPrompt onPick={(place) => savePlace(place, lang)} />
              ))}
            {/* Waits for nothing: the page is for searching first. */}
            <SearchBox
              suggest={settings?.suggest}
              region={settings ? pageRegion(settings.location) : undefined}
              onSuggestChange={(suggest) =>
                saveSettings({ suggest }).catch((err) => console.error("Settings not saved:", err))
              }
            />
          </div>
          <footer className="page-bottom" data-backdrop="bottom" data-tone={startTone("bottom")}>
            {/* Kept while a new place's forecast comes in, its columns gone: the chosen view and the refresh stay. */}
            {settings?.location && settings.strip && sceneWeather && (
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
            <a href={FORECAST_SOURCE.href}>{t.credits.weather}</a>
            <a href={PLACE_NAMES_SOURCE.href}>{t.credits.places}</a>
          </p>
          {settings && <Corner settings={settings} autoTier={autoTier.tier} />}
        </main>
        {debug.menu.open && (
          <Isolated>
            <Suspense>
              <DebugMenu {...debug.menu} />
            </Suspense>
          </Isolated>
        )}
      </div>
    </LangProvider>
  );
};

export default App;
