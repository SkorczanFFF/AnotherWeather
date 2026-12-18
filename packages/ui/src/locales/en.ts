import type { QualityTier } from "@aw/scene/core/quality";
import type { Sky } from "@aw/scene/params/sky";
import type { TimeFormat } from "@aw/weather/format";
import type { Accent, FrameRateChoice, Glass } from "../settings/model";

/** The source: every other language has the same keys, or the build fails. */
export const en = {
  close: "Close",
  /** Between two ways to do one thing. */
  or: "or",
  /** The link to both apps' privacy policy. */
  privacy: "Privacy policy",
  /** The link to the author's Ko-fi page: a tip, not help. */
  support: "Buy me a coffee",
  place: {
    useLocation: "Use my location",
    locating: "Locating…",
    search: "Search for a city",
    noMatches: "No matching places.",
    searchFailed: "Search is unavailable. Check your connection.",
    notSaved: "Your place couldn't be saved. Try again.",
    blocked: "Location access is blocked. Search for your city instead.",
    timedOut: "Finding your location took too long. Try again, or search for your city.",
    notFound: "Your location couldn't be found. Search for your city instead.",
  },
  settings: {
    title: "Settings",
    general: "General",
    scene: "Scene",
    units: "Units",
    language: "Language",
    /** The language picker's first choice: the browser's own. */
    languageAuto: "Same as the browser",
    browserLanguages: "Your browser's languages",
    allLanguages: "All languages",
    time: "Time",
    timeFormats: { "24h": "24-hour", "12h": "12-hour" } satisfies Record<TimeFormat, string>,
    accent: "Accent color",
    accents: {
      none: "Black and white",
      amber: "Amber",
      green: "Green",
      teal: "Teal",
      blue: "Blue",
      violet: "Violet",
      pink: "Pink",
    } satisfies Record<Accent, string>,
    glass: "Glass",
    glasses: { clear: "Clear", default: "Default", frosted: "Frosted" } satisfies Record<Glass, string>,
    sky: "Sky",
    skyHint: "Live follows the clock. The others hold today's sky at that moment, with the live weather.",
    skies: { live: "Live", day: "Day", sunset: "Sunset", night: "Night" } satisfies Record<Sky, string>,
    quality: "Scene quality",
    /** The auto tier now, after the app's own hint on the quality. */
    now: (value: string): string => `Now: ${value}.`,
    qualities: {
      auto: "Auto",
      potato: "Potato",
      lite: "Lite",
      low: "Low",
      medium: "Medium",
      high: "High",
    } satisfies Record<QualityTier | "auto", string>,
    frameRate: "Smoothness",
    frameRateHint:
      "Auto: 30 fps, 60 at High quality while rain or snow falls. Still keeps the sky motionless and updates it every minute.",
    frameRates: {
      auto: "Auto",
      "30fps": "30 fps",
      "60fps": "60 fps",
      still: "Still",
    } satisfies Record<FrameRateChoice, string>,
    parallax: "Parallax",
    parallaxHint: "The sky shifts a little with the cursor.",
  },
};

export type UiText = typeof en;
