import { QUALITY_TIERS, type QualityTier } from "@aw/scene/core/quality";
import { SKIES, type Sky } from "@aw/scene/params/sky";
import type { TimeFormat } from "@aw/weather/format";
import { LANGS, type Lang, type LangChoice } from "@aw/weather/lang";
import type { Units } from "@aw/weather/types";
import { rememberLook } from "../last-sky";

/** The accent's hue (OKLCH) for each choice: a few, each as legible as the next (equal OKLCH lightness), none red,
 * which means an error. Amber is the sun's (`--sun-h`, _base.scss). */
export const ACCENT_HUES = {
  amber: "var(--sun-h)",
  green: "150",
  teal: "190",
  blue: "255",
  violet: "295",
  pink: "350",
} as const;
/** none: black and white. */
export type Accent = "none" | keyof typeof ACCENT_HUES;

/** How much of the sky shows through the glass: its blur and tint (`data-glass` on <html>, _base.scss). */
export const GLASSES = ["clear", "default", "frosted"] as const;
export type Glass = (typeof GLASSES)[number];

/** The scene's frame rate (`@aw/scene`'s FrameRate) for each choice. */
export const FRAME_RATES = {
  auto: "auto",
  "30fps": 30,
  "60fps": 60,
  max: Number.POSITIVE_INFINITY,
  still: "still",
} as const;
export type FrameRateChoice = keyof typeof FRAME_RATES;

export interface LookSettings {
  /** The colour of what the page does. */
  accent: Accent;
  glass: Glass;
}

export interface SceneSettings {
  /** The moment the scene shows, with the live weather. */
  sky: Sky;
  /** "auto": the device and the PerformanceMonitor decide. */
  quality: QualityTier | "auto";
  /** Unless chosen: still when the system asks for less motion. */
  frameRate: FrameRateChoice;
  parallax: boolean;
}

/** Stored values may come from another version: each check passes only a value the page can use. */
export const VALID_LOOK: Record<keyof LookSettings, (value: unknown) => boolean> = {
  accent: (v) => v === "none" || (typeof v === "string" && Object.hasOwn(ACCENT_HUES, v)),
  glass: (v) => GLASSES.includes(v as Glass),
};

export const VALID_SCENE: Record<keyof SceneSettings, (value: unknown) => boolean> = {
  sky: (v) => SKIES.includes(v as Sky),
  quality: (v) => v === "auto" || QUALITY_TIERS.includes(v as QualityTier),
  frameRate: (v) => typeof v === "string" && Object.hasOwn(FRAME_RATES, v),
  parallax: (v) => typeof v === "boolean",
};

/** The units and the language. */
export interface LocaleSettings {
  units: Units;
  lang: LangChoice;
}

export const VALID_LOCALE: Record<keyof LocaleSettings, (value: unknown) => boolean> = {
  units: (v) => v === "metric" || v === "imperial",
  lang: (v) => v === "auto" || LANGS.includes(v as Lang),
};

export const validTimeFormat = (v: unknown): v is TimeFormat => v === "24h" || v === "12h";

/** The look on <html> (`--accent-h` or `data-accent="none"`, `data-glass`), remembered for the next page's start. */
export function applyLook({ accent, glass }: LookSettings): void {
  const root = document.documentElement;
  if (accent === "none") {
    root.dataset.accent = "none";
    root.style.removeProperty("--accent-h");
  } else {
    delete root.dataset.accent;
    root.style.setProperty("--accent-h", ACCENT_HUES[accent]);
  }
  rememberLook("accent", accent === "none" ? "none" : ACCENT_HUES[accent]);
  if (glass === "default") delete root.dataset.glass;
  else root.dataset.glass = glass;
  rememberLook("glass", glass);
}
