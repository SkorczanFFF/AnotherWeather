import { type Sky, skyTime } from "@yaw/scene/weather/sky";
import { useEffect, useState } from "react";

/** How often a held sky checks for a new day (a hidden tab catches up on return). */
const RECHECK_MS = 60 * 60_000;

/**
 * The scene's held instant for the sky setting, null for "live". It moves to the new day by
 * itself, refetch or not; an unchanged value doesn't re-render.
 */
export function useSkyTime(sky: Sky, lat: number, lon: number, timezone: string): number | null {
  const compute = () => (sky === "live" ? null : skyTime(sky, lat, lon, timezone));
  const [held, setHeld] = useState(compute);

  useEffect(() => {
    const update = () => setHeld(compute());
    update();
    const timer = window.setInterval(update, RECHECK_MS);
    const onVisible = () => document.visibilityState === "visible" && update();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sky, lat, lon, timezone]);

  return held;
}
