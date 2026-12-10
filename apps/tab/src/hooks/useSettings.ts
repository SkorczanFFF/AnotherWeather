import { QUALITY_TIERS, type QualityTier } from "@yaw/scene/core/quality";
import { SKIES, type Sky } from "@yaw/scene/params/sky";
import { localeTimeFormat, type TimeFormat } from "@yaw/weather/format";
import { browserLang, LANGS, type Lang } from "@yaw/weather/lang";
import type { Place, Units } from "@yaw/weather/types";
import { useEffect, useState } from "react";
import { type Area, read, subscribe, write } from "../platform/storage";
import { isSuggestEngine } from "../platform/suggest";
import type { SuggestEngine } from "../platform/suggestEngines";

/** A chosen place, with its name in each language the page has shown it in. */
export type SavedPlace = Place & { names?: Partial<Record<Lang, string>> };

/** The accent's hue (OKLCH) for each choice: a few, each as legible as the next (equal OKLCH lightness), none red,
 * which means an error. Amber is the sun's (`--sun-h`, `@yaw/ui`'s _base.scss). */
export const ACCENT_HUES = {
  amber: "var(--sun-h)",
  green: "150",
  teal: "190",
  blue: "255",
  violet: "295",
  pink: "350",
} as const;
/** none: black and white, the default. */
export type Accent = "none" | keyof typeof ACCENT_HUES;

/** What the page's column holds: the weather over the search, a large clock over both, or the search alone. */
const LAYOUTS = ["center", "clock", "minimum"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** How much of the sky shows through the glass: its blur and tint (`data-glass` on <html>, index.scss). */
const GLASSES = ["clear", "default", "frosted"] as const;
export type Glass = (typeof GLASSES)[number];

/** The scene's frame rate (`@yaw/scene`'s FrameRate) for each choice. */
export const FRAME_RATES = {
  auto: "auto",
  "30fps": 30,
  "60fps": 60,
  max: Number.POSITIVE_INFINITY,
  still: "still",
} as const;
export type FrameRateChoice = keyof typeof FRAME_RATES;

/** The place's name in `lang`, until it is looked up the one it was chosen with. */
export const placeName = (place: SavedPlace, lang: Lang): string => place.names?.[lang] ?? place.name;

/**
 * A setting joins when code reads it. A missing or invalid stored value falls back to
 * its default, so adding one needs no migration.
 */
export interface Settings {
  /** null until a place is chosen; the page shows DEFAULT_LOCATION meanwhile. */
  location: SavedPlace | null;
  /** Unless chosen: from the place's country, or the browser's region before there is a place. */
  units: Units;
  /** Every text, date and place name on the page; "auto": the browser's first language that is one of ours. */
  lang: Lang | "auto";
  /** Every time on the page; unless chosen, the language's. */
  timeFormat: TimeFormat;
  layout: Layout;
  /** The forecast strip along the bottom, whatever the layout. */
  strip: boolean;
  /** The clock beside the weather (the clock layout always has one). */
  clock: boolean;
  /** Feels like, wind and humidity under the weather. */
  details: boolean;
  /** Gmail, Images, the app launcher and the account in the top corner, as on Chrome's own new tab. */
  googleLinks: boolean;
  /** Where the search box's suggestions come from; null until the user takes or turns down its offer. */
  suggest: SuggestEngine | "off" | null;
  /** The colour of what the page does: a switch on, the place pin, the listening mic. */
  accent: Accent;
  glass: Glass;
  /** The moment the scene shows, with the live weather. */
  sky: Sky;
  /** "auto": the device and the PerformanceMonitor decide. */
  quality: QualityTier | "auto";
  /** Unless chosen: still when the system asks for less motion. */
  frameRate: FrameRateChoice;
  parallax: boolean;
}

/** sync follows the user to every computer; local stays on this one (a desktop's tier would stall a laptop). */
const AREA: Record<keyof Settings, Area> = {
  location: "sync",
  units: "sync",
  lang: "sync",
  timeFormat: "sync",
  layout: "sync",
  strip: "sync",
  clock: "sync",
  details: "sync",
  googleLinks: "sync",
  suggest: "sync",
  accent: "sync",
  glass: "sync",
  sky: "sync",
  quality: "local",
  frameRate: "local",
  parallax: "local",
};
const KEYS = Object.keys(AREA) as (keyof Settings)[];

/** Countries whose weather reports use °F (US with its territories, and a few others). */
const FAHRENHEIT = new Set(["US", "PR", "GU", "VI", "AS", "MP", "UM", "BS", "BZ", "KY", "PW", "FM", "MH", "LR"]);

/** A tag Intl can't parse (Firefox takes any string) has no region. */
function browserRegion(): string | undefined {
  try {
    return new Intl.Locale(navigator.language).region;
  } catch {
    return undefined;
  }
}

export const pageLang = (lang: Settings["lang"]): Lang => (lang === "auto" ? browserLang() : lang);

/** The page's country: the place's, or the browser's region before there is a place. */
export const pageRegion = (location: SavedPlace | null): string | undefined => location?.countryCode ?? browserRegion();

const defaults = (location: SavedPlace | null, lang: Settings["lang"]): Settings => ({
  location,
  units: FAHRENHEIT.has(pageRegion(location) ?? "") ? "imperial" : "metric",
  lang,
  timeFormat: localeTimeFormat(pageLang(lang)),
  layout: "center",
  strip: true,
  clock: true,
  details: false,
  googleLinks: true,
  suggest: null,
  accent: "none",
  glass: "default",
  sky: "live",
  quality: "auto",
  frameRate: matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "auto",
  parallax: true,
});

const isPlace = (value: unknown): boolean => {
  const place = value as Partial<SavedPlace> | null;
  const { lat, lon, countryCode, id, names } = place ?? {};
  return (
    typeof place?.name === "string" &&
    typeof lat === "number" &&
    Math.abs(lat) <= 90 &&
    typeof lon === "number" &&
    Math.abs(lon) <= 180 &&
    (countryCode === undefined || typeof countryCode === "string") &&
    (id === undefined || typeof id === "number") &&
    (names === undefined ||
      (typeof names === "object" && names !== null && Object.values(names).every((n) => typeof n === "string")))
  );
};

/** Synced values may come from another version of the extension. */
const VALID: Record<keyof Settings, (value: unknown) => boolean> = {
  location: (v) => v === null || isPlace(v),
  units: (v) => v === "metric" || v === "imperial",
  lang: (v) => v === "auto" || LANGS.includes(v as Lang),
  timeFormat: (v) => v === "24h" || v === "12h",
  layout: (v) => LAYOUTS.includes(v as Layout),
  strip: (v) => typeof v === "boolean",
  clock: (v) => typeof v === "boolean",
  details: (v) => typeof v === "boolean",
  googleLinks: (v) => typeof v === "boolean",
  suggest: (v) => v === "off" || isSuggestEngine(v),
  accent: (v) => v === "none" || (typeof v === "string" && Object.hasOwn(ACCENT_HUES, v)),
  glass: (v) => GLASSES.includes(v as Glass),
  sky: (v) => SKIES.includes(v as Sky),
  quality: (v) => v === "auto" || QUALITY_TIERS.includes(v as QualityTier),
  frameRate: (v) => typeof v === "string" && Object.hasOwn(FRAME_RATES, v),
  parallax: (v) => typeof v === "boolean",
};

async function load(): Promise<Settings> {
  const keysIn = (area: Area) => KEYS.filter((key) => AREA[key] === area);
  const [sync, local] = await Promise.all([read("sync", keysIn("sync")), read("local", keysIn("local"))]);
  const stored: Record<string, unknown> = { ...sync, ...local };
  const valid = Object.fromEntries(
    KEYS.filter((key) => VALID[key](stored[key])).map((key) => [key, stored[key]]),
  ) as Partial<Settings>;
  return { ...defaults(valid.location ?? null, valid.lang ?? "auto"), ...valid };
}

/** Stores each setting in its area; every open tab picks the change up through useSettings. */
export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  const byArea: Record<Area, Record<string, unknown>> = { sync: {}, local: {} };
  for (const [key, value] of Object.entries(patch)) byArea[AREA[key as keyof Settings]][key] = value;
  await Promise.all(
    (Object.keys(byArea) as Area[])
      .filter((area) => Object.keys(byArea[area]).length > 0)
      .map((area) => write(area, byArea[area])),
  );
}

/** A newly chosen place, named in the language it was found in. */
export const savePlace = (place: Place, lang: Lang): Promise<void> =>
  saveSettings({ location: { ...place, names: { [lang]: place.name } } });

/** Adds `place`'s `name` in `lang` if it is still the stored place: one picked meanwhile is never written over. */
export async function namePlace(place: Place, lang: Lang, name: string): Promise<void> {
  const { location } = await read(AREA.location, ["location"]);
  if (!isPlace(location)) return;
  const stored = location as SavedPlace;
  if (stored.id !== place.id || stored.lat !== place.lat || stored.lon !== place.lon) return;
  await saveSettings({ location: { ...stored, names: { ...stored.names, [lang]: name } } });
}

/** The settings, null until read; a change made in any tab applies at once. */
export function useSettings(): Settings | null {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Only the newest read applies: an older one finishing later would bring back stale values.
    let latest = 0;
    // Re-reading instead of applying the change can't miss one that lands during the first read.
    const reload = () => {
      const n = ++latest;
      load().then(
        (loaded) => !cancelled && n === latest && setSettings(loaded),
        (err) => {
          console.error("Settings unreadable, using the defaults:", err);
          if (!cancelled && n === latest) setSettings((prev) => prev ?? defaults(null, "auto"));
        },
      );
    };
    reload();
    const unsubscribe = subscribe((_area, changes) => {
      if (KEYS.some((key) => key in changes)) reload();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return settings;
}
