import { useReducedMotion } from "@aw/ui/hooks/useReducedMotion";
import { type LookSettings, type SceneSettings, VALID_LOOK, VALID_SCENE, validTimeFormat } from "@aw/ui/settings/model";
import { localeTimeFormat, type TimeFormat } from "@aw/weather/format";
import type { Lang } from "@aw/weather/lang";
import { useEffect, useState } from "react";

export type WebSettings = LookSettings & SceneSettings & { timeFormat: TimeFormat };

const KEY = "settings";
const VALID: Record<keyof WebSettings, (value: unknown) => boolean> = {
  ...VALID_LOOK,
  ...VALID_SCENE,
  timeFormat: validTimeFormat,
};

/** What this browser keeps: each chosen value still valid, key by key; broken or blocked storage keeps none. */
function readChosen(): Partial<WebSettings> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, unknown> | null;
    return Object.fromEntries(
      Object.entries(VALID)
        .filter(([key, valid]) => valid(raw?.[key]))
        .map(([key]) => [key, raw?.[key]]),
    );
  } catch {
    return {};
  }
}

/**
 * The settings: each chosen value over its default (amber, the language's clock, a still scene while the system
 * reduces motion). Kept in this browser; another tab's change follows (the `storage` event).
 */
export function useSettings(lang: Lang): { settings: WebSettings; save: (patch: Partial<WebSettings>) => void } {
  const reducedMotion = useReducedMotion();
  const [chosen, setChosen] = useState(readChosen);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => (e.key === KEY || e.key === null) && setChosen(readChosen());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  // Through the latest state, so two changes in one tick both land.
  const save = (patch: Partial<WebSettings>) =>
    setChosen((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Storage blocked: the change holds for this visit.
      }
      return next;
    });
  return {
    settings: {
      accent: "amber",
      glass: "default",
      sky: "live",
      quality: "auto",
      frameRate: reducedMotion ? "still" : "auto",
      parallax: true,
      timeFormat: localeTimeFormat(lang),
      ...chosen,
    },
    save,
  };
}
