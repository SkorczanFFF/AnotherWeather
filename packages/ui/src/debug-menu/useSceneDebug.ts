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

/** Without weather there is neither a scene nor its menu. */
export function useSceneDebug(weather: WeatherData | null, units: Units, view: View, heldTime: number | null = null) {
  const { open, setOpen, onTap } = useDebugToggle();
  const [overrides, setOverrides] = useState<SceneOverrides | null>(null);
  const [showPerf, setShowPerf] = useState(true);
  const [lightningNonce, setLightningNonce] = useState(0);
  const params = useMemo(() => {
    if (!weather) return null;
    const current = mapToSceneParams(weather, units, null, heldTime);
    return { current, effective: overrides ? mapToSceneParams(weather, units, overrides, heldTime) : current };
  }, [weather, units, overrides, heldTime]);

  return {
    onTap,
    scene: params && {
      params: params.effective,
      quality: pinned(overrides?.quality) ?? view.quality,
      parallax: pinned(overrides?.parallax) ?? view.parallax,
      showPerf: open && showPerf,
      lightningNonce,
    },
    menu: params && {
      open,
      onClose: () => setOpen(false),
      overrides,
      onOverridesChange: setOverrides,
      currentParams: params.current,
      effectiveParams: params.effective,
      showPerf,
      onShowPerfChange: setShowPerf,
      onForceLightning: () => setLightningNonce((n) => n + 1),
    },
  };
}
