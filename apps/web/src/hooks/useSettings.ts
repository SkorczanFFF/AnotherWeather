import { useReducedMotion } from "@aw/ui/hooks/useReducedMotion";
import {
  type LocaleSettings,
  type LookSettings,
  type SceneSettings,
  storedLang,
  VALID_LOCALE,
  VALID_LOOK,
  VALID_SCENE,
  validTimeFormat,
} from "@aw/ui/settings/model";
import { localeTimeFormat, type TimeFormat } from "@aw/weather/format";
import { chosenLang } from "@aw/weather/lang";
import { browserTimezone } from "@aw/weather/place";
import { browserUnits, browserWindUnit, windOfUnits } from "@aw/weather/units";
import { useEffect, useState } from "react";
import { pickedFahrenheit } from "./useWeather";

export type WebSettings = LocaleSettings & LookSettings & SceneSettings & { timeFormat: TimeFormat };

const KEY = "settings";
/** The language picked before it was a setting, kept under its own key: it stands until another is picked. */
const OLD_LANG_KEY = "lang";
const VALID: Record<keyof WebSettings, (value: unknown) => boolean> = {
  ...VALID_LOCALE,
  ...VALID_LOOK,
  ...VALID_SCENE,
  timeFormat: validTimeFormat,
};

/** What this browser keeps: each chosen value still valid, key by key; broken or blocked storage keeps none. */
function readChosen(): Partial<WebSettings> {
  try {
    const stored: Record<string, unknown> = {
      lang: localStorage.getItem(OLD_LANG_KEY),
      units: pickedFahrenheit() ? "imperial" : undefined,
      ...JSON.parse(localStorage.getItem(KEY) ?? "{}"),
    };
    stored.lang = storedLang(stored.lang);
    return Object.fromEntries(
      Object.entries(VALID)
        .filter(([key, valid]) => valid(stored[key]))
        .map(([key]) => [key, stored[key]]),
    );
  } catch {
    return {};
  }
}

/**
 * The settings: each chosen value over its default (the units where the computer is, never the place's, the browser's
 * language, amber, the language's clock, a still scene while the system reduces motion). Kept in this browser; another
 * tab's change follows (the `storage` event).
 */
export function useSettings(): { settings: WebSettings; save: (patch: Partial<WebSettings>) => void } {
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
      units: browserUnits(browserTimezone()),
      wind: chosen.units ? windOfUnits(chosen.units) : browserWindUnit(browserTimezone()),
      lang: "auto",
      accent: "amber",
      glass: "default",
      sky: "live",
      quality: "auto",
      frameRate: reducedMotion ? "still" : "auto",
      parallax: true,
      timeFormat: localeTimeFormat(chosenLang(chosen.lang ?? "auto")),
      ...chosen,
    },
    save,
  };
}
