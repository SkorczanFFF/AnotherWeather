import { DEFAULT_PARALLAX } from "@aw/scene/core/quality";
import type { WeatherSceneContainer } from "@aw/scene/WeatherSceneContainer";
import { useSceneDebug } from "@aw/ui/debug-menu/useSceneDebug";
import { useGlassSpotlight } from "@aw/ui/hooks/useGlassSpotlight";
import { useSkyTime } from "@aw/ui/hooks/useSkyTime";
import { CoffeeIcon } from "@aw/ui/icons";
import { rememberSky, startTone } from "@aw/ui/last-sky";
import { applyLang, applyLook, FRAME_RATES } from "@aw/ui/settings/model";
import { SUPPORT_URL } from "@aw/ui/source";
import { LangProvider, useUiText } from "@aw/ui/text";
import { browserTimezone, DEFAULT_LOCATION } from "@aw/weather/place";
import { FORECAST_SOURCE, PLACE_NAMES_SOURCE } from "@aw/weather/sources";
import { WEATHER_TEXT } from "@aw/weather/text";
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
import { pageLang, pageRegion, savePlace, saveSettings, useSettings } from "./hooks/useSettings";
import { useWeatherCache } from "./hooks/useWeatherCache";
import { useZonePlace } from "./hooks/useZonePlace";
import { TAB_TEXT } from "./text";

// The debug menu (F7) in its own chunk: it draws the wind with three.js, which the page loads only with the scene.
const DebugMenu = lazy(() => import("@aw/ui/debug-menu").then((m) => ({ default: m.DebugMenu })));

/** A tab hidden this long lets its scene go (its WebGL context and GPU memory), and starts it again when shown. */
const PARK_AFTER_MS = 5 * 60_000;

/** The bottom corner on the gear's side: the author's Ko-fi. */
const SupportLink = (): React.ReactElement => (
  <p className="page-support" data-backdrop="support" data-tone={startTone("support")}>
    <a href={SUPPORT_URL}>
      <CoffeeIcon />
      <span className="sr-only">Ko-fi: </span>
      {useUiText().support}
    </a>
  </p>
);

/** The new tab page: the live weather scene, weather and search over it, and the debug menu on F7. */
const App = (): React.ReactElement => {
  useGlassSpotlight();
  // three.js and the scene in their own chunk, so the search and the weather don't wait for them; it loads while the
  // page comes in. Not React.lazy: a Suspense boundary shows what it held back 300 ms late at the soonest.
  const [WeatherScene, setWeatherScene] = useState<typeof WeatherSceneContainer>();
  useEffect(() => {
    import("@aw/scene/WeatherSceneContainer").then(
      (m) => setWeatherScene(() => m.WeatherSceneContainer),
      (err) => console.warn("Scene not loaded:", err),
    );
  }, []);
  const settings = useSettings();
  const lang = pageLang(settings?.lang ?? "auto");
  const t = TAB_TEXT[lang];
  const known = settings !== null;
  useEffect(() => {
    // Not auto's before the settings are read: it would turn a chosen right-to-left page (sky.js) back, then again.
    if (known) applyLang(lang);
    document.title = t.title;
  }, [known, lang, t]);
  const accent = settings?.accent;
  const glass = settings?.glass;
  useEffect(() => {
    if (accent && glass) applyLook({ accent, glass });
  }, [accent, glass]);
  const placeName = usePlaceName(settings?.location ?? null, lang);
  const zonePlace = useZonePlace(settings !== null && settings.location === null);
  const place = settings?.location ?? zonePlace;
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
    sceneWeather?.lat ?? place?.lat ?? DEFAULT_LOCATION.lat,
    sceneWeather?.lon ?? place?.lon ?? DEFAULT_LOCATION.lon,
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
  const [sceneFps, setSceneFps] = useState<number | null>(null);

  return (
    <LangProvider value={lang}>
      <div className="App">
        {WeatherScene && sceneMayStart && !parked && (
          <WeatherScene
            {...debug.scene}
            frameRate={FRAME_RATES[settings?.frameRate ?? "auto"]}
            startTier={autoTier.tier ?? undefined}
            onTierDecline={autoTier.onDecline}
            onFrameRate={setSceneFps}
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
                      countryCode={settings.location.countryCode}
                      units={weatherUnits}
                      wind={settings.wind}
                      timeFormat={settings.timeFormat}
                      clock={settings.layout === "clock" ? "large" : settings.clock}
                      details={settings.details}
                    />
                  </Isolated>
                )
              ) : (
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
          <SupportLink />
          <p className="page-credits" data-backdrop="credits" data-tone={startTone("credits")}>
            <a href={FORECAST_SOURCE.href}>{WEATHER_TEXT[lang].credits.weather}</a>
            <a href={PLACE_NAMES_SOURCE.href}>{WEATHER_TEXT[lang].credits.places}</a>
          </p>
          {settings && <Corner settings={settings} autoTier={autoTier.tier} sceneFps={sceneFps} />}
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
