/**
 * The WMO weather codes Open-Meteo returns (a subset of the 0–99 table):
 * precipitation kind and intensity, flags, cloud-cover fallback; each language labels them in its texts.
 * The one lookup for the scene, the labels and the icons.
 */

export type Intensity = "light" | "moderate" | "heavy";
type CodeKind = "clear" | "fog" | "drizzle" | "rain" | "snow" | "thunder";

export interface CodeInfo {
  kind: CodeKind;
  intensity: Intensity;
  /** Cloud cover to assume when the API sends none, 0..1. */
  cover: number;
  freezing?: boolean;
  showers?: boolean;
  hail?: boolean;
  /** Snow grains (77). */
  grains?: boolean;
  /** Depositing rime fog (48). */
  rime?: boolean;
}

/** Cloud cover assumed under any precipitation code. */
const WET = 0.85;

const CODES = {
  0: { kind: "clear", intensity: "light", cover: 0 },
  1: { kind: "clear", intensity: "light", cover: 0.2 },
  2: { kind: "clear", intensity: "moderate", cover: 0.55 },
  3: { kind: "clear", intensity: "heavy", cover: 0.95 },
  45: { kind: "fog", intensity: "moderate", cover: 0.9 },
  48: { kind: "fog", intensity: "moderate", cover: 0.9, rime: true },
  51: { kind: "drizzle", intensity: "light", cover: WET },
  53: { kind: "drizzle", intensity: "moderate", cover: WET },
  55: { kind: "drizzle", intensity: "heavy", cover: WET },
  56: { kind: "drizzle", intensity: "light", cover: WET, freezing: true },
  57: { kind: "drizzle", intensity: "heavy", cover: WET, freezing: true },
  61: { kind: "rain", intensity: "light", cover: WET },
  63: { kind: "rain", intensity: "moderate", cover: WET },
  65: { kind: "rain", intensity: "heavy", cover: WET },
  66: { kind: "rain", intensity: "light", cover: WET, freezing: true },
  67: { kind: "rain", intensity: "heavy", cover: WET, freezing: true },
  71: { kind: "snow", intensity: "light", cover: WET },
  73: { kind: "snow", intensity: "moderate", cover: WET },
  75: { kind: "snow", intensity: "heavy", cover: WET },
  77: { kind: "snow", intensity: "light", cover: WET, grains: true },
  80: { kind: "rain", intensity: "light", cover: WET, showers: true },
  81: { kind: "rain", intensity: "moderate", cover: WET, showers: true },
  82: { kind: "rain", intensity: "heavy", cover: WET, showers: true },
  85: { kind: "snow", intensity: "light", cover: WET, showers: true },
  86: { kind: "snow", intensity: "heavy", cover: WET, showers: true },
  95: { kind: "thunder", intensity: "light", cover: WET, showers: true },
  96: {
    kind: "thunder",
    intensity: "moderate",
    cover: WET,
    showers: true,
    hail: true,
  },
  99: {
    kind: "thunder",
    intensity: "heavy",
    cover: WET,
    showers: true,
    hail: true,
  },
} satisfies Record<number, CodeInfo>;

/** A code the table knows: each language labels every one. */
export type WmoCode = keyof typeof CODES;

const UNKNOWN: CodeInfo = { kind: "clear", intensity: "light", cover: 0.6 };

export const codeInfo = (code: number): CodeInfo => (CODES as Record<number, CodeInfo>)[Math.floor(code)] ?? UNKNOWN;

/** Rain, drizzle and storms fall as liquid (snow codes as snow, the rest not at all). */
export const fallsLiquid = (info: CodeInfo): boolean =>
  info.kind === "rain" || info.kind === "drizzle" || info.kind === "thunder";

/**
 * The 15-min weather_code is the step of the coming hour while cloud_cover is
 * interpolated, so pure cloud codes 0–3 are re-derived from the shown cover with
 * Open-Meteo's thresholds; fog, precipitation and storm codes stay.
 */
export const codeForCover = (code: number, coverPct: number | undefined): number =>
  code > 3 || typeof coverPct !== "number" ? code : coverPct < 20 ? 0 : coverPct < 50 ? 1 : coverPct < 80 ? 2 : 3;
