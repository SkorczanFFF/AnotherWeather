import React, { useMemo, useState } from "react";
import { WeatherSceneContainer } from "./weather-scene/WeatherSceneContainer";
import { DebugMenu } from "./components/debug-menu/DebugMenu";
import { useDebugToggle } from "./hooks/useDebugToggle";
import { useGlassSpotlight } from "./hooks/useGlassSpotlight";
import { useWeather } from "./hooks/useWeather";
import { DEFAULT_LOCATION, mapToSceneParams } from "./weather/sceneParams";
import { pinned, type SceneOverrides } from "./weather/overrides";
import { DEFAULT_PARALLAX } from "./weather-scene/core/worldFrame";
import type { WeatherQuery } from "./weather/types";

// Module-level, so useWeather's effect sees the same object every render.
const QUERY: WeatherQuery = { q: DEFAULT_LOCATION.name };

/** The new tab page: the live weather scene, and the debug menu on F7. */
const App = (): React.ReactElement => {
  useGlassSpotlight();
  const { weather, weatherUnits } = useWeather(QUERY, "metric");
  const { open: debugOpen, setOpen: setDebugOpen } = useDebugToggle();
  const [debugOverrides, setDebugOverrides] = useState<SceneOverrides | null>(null);
  const [showPerf, setShowPerf] = useState(true);
  const [lightningNonce, setLightningNonce] = useState(0);
  const currentParams = useMemo(
    () => mapToSceneParams(weather, weatherUnits, null),
    [weather, weatherUnits],
  );
  const effectiveParams = useMemo(
    () => mapToSceneParams(weather, weatherUnits, debugOverrides),
    [weather, weatherUnits, debugOverrides],
  );

  return (
    <div className="App">
      <WeatherSceneContainer
        params={effectiveParams}
        quality={pinned(debugOverrides?.quality)}
        parallax={pinned(debugOverrides?.parallax) ?? DEFAULT_PARALLAX}
        showPerf={debugOpen && showPerf}
        lightningNonce={lightningNonce}
      />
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
