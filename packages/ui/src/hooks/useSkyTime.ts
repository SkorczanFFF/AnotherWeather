import { type Sky, skyTime } from "@aw/scene/params/sky";
import { useEffect, useState } from "react";

const RECHECK_MS = 60 * 60_000;

/** Moves to the new day by itself, refetch or not. */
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
