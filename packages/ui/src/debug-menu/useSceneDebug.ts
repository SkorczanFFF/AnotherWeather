import type { QualityTier } from "@aw/scene/core/quality";
import { pinned, type SceneOverrides } from "@aw/scene/params/overrides";
import { mapToSceneParams } from "@aw/scene/params/sceneParams";
import type { Units, WeatherData } from "@aw/weather/types";
import { useMemo, useState } from "react";
import { useDebugToggle } from "./useDebugToggle";

interface View {
  /** The app's own quality (null = auto) and parallax; the menu's pins beat them. */
  quality: QualityTier | null;
  parallax: number;
}

/** The F7 debug menu wired to the scene: props for <WeatherSceneContainer> and for <DebugMenu>. */
export function useSceneDebug(weather: WeatherData | null, units: Units, view: View, heldTime: number | null = null) {
  const { open, setOpen, onTap } = useDebugToggle();
  const [overrides, setOverrides] = useState<SceneOverrides | null>(null);
  const [showPerf, setShowPerf] = useState(true);
  const [lightningNonce, setLightningNonce] = useState(0);
  const currentParams = useMemo(() => mapToSceneParams(weather, units, null, heldTime), [weather, units, heldTime]);
  const params = useMemo(
    () => (overrides ? mapToSceneParams(weather, units, overrides, heldTime) : currentParams),
    [weather, units, overrides, heldTime, currentParams],
  );

  return {
    onTap,
    scene: {
      params,
      quality: pinned(overrides?.quality) ?? view.quality,
      parallax: pinned(overrides?.parallax) ?? view.parallax,
      showPerf: open && showPerf,
      lightningNonce,
    },
    menu: {
      open,
      onClose: () => setOpen(false),
      overrides,
      onOverridesChange: setOverrides,
      currentParams,
      effectiveParams: params,
      showPerf,
      onShowPerfChange: setShowPerf,
      onForceLightning: () => setLightningNonce((n) => n + 1),
    },
  };
}
