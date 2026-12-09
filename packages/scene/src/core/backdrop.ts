import { clamp } from "@yaw/weather/math";

/**
 * What the page reads from the drawn frame (a small copy of it, RGBA rows top first): the luminance (WCAG) its text is
 * read against under each of its regions (`[data-backdrop]`), and the sky's colours for its next start. Pure;
 * `UiBacklight` reads the frame and writes the results.
 */

/** The tone of the scene behind a region: `light` takes the page's dark ink (`@yaw/ui`'s `_base.scss`, `--ink`). */
export type Tone = "light" | "dark";

/** Relative luminance of the two inks: oklch(0.985 …) and oklch(0.25 …), as `_base.scss` draws them. */
const LIGHT_INK = 0.956;
const DARK_INK = 0.016;
/** The other ink takes over once it reads this much better: no flicker as a cloud passes behind. */
const SWITCH = 1.25;
/** Contrast the halo makes up to (above WCAG's 7:1, so the dimmer text on the same backdrop keeps 4.5:1) and the
 * contrast at which it is full. */
const HALO_FROM = 9;
const HALO_FULL = 1.5;
/** The column's mean luminance that counts as full daylight for `--scene-light` (a clear or white noon sky). */
const FULL_LIGHT = 0.45;
/** Shares of a region's texels, darkest first: its dark and its bright end. */
const LOW = 0.1;
const HIGH = 0.9;
/** The sky's bands, top first, and the columns read, shares of the width: the middle, clear of the frost (it grows from
 * the edges). The sun or moon crossing behind the page lights one of them at most, and each band keeps the middle one
 * by brightness. */
const BANDS = 3;
const COLUMNS = [0.35, 0.5, 0.65];

const toLinear = new Float32Array(256).map((_, i) => {
  const v = i / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
});

const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Relative luminance of linear Rec. 709 / sRGB components. */
export const luminance = (r: number, g: number, b: number): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** RGBA bytes (sRGB) → relative luminance per texel, same order. */
export function luminances(pixels: Uint8ClampedArray, out: Float32Array): Float32Array {
  const n = pixels.length >> 2;
  const lum = out.length === n ? out : new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i << 2;
    lum[i] = luminance(toLinear[pixels[p]], toLinear[pixels[p + 1]], toLinear[pixels[p + 2]]);
  }
  return lum;
}

/** A rectangle in shares of the frame, from its top left. */
export interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The luminances of the texels whose centres fall in `area` (the nearest one if none does), into `out`. */
export function texelsIn(lum: Float32Array, width: number, height: number, area: Area, out: number[]): number[] {
  out.length = 0;
  const x0 = Math.round(area.left * width);
  const x1 = Math.max(Math.round(area.right * width), x0 + 1);
  const y0 = Math.round(area.top * height);
  const y1 = Math.max(Math.round(area.bottom * height), y0 + 1);
  for (let y = clamp(y0, 0, height - 1); y < clamp(y1, 1, height); y++)
    for (let x = clamp(x0, 0, width - 1); x < clamp(x1, 1, width); x++) out.push(lum[y * width + x]);
  return out;
}

/** Each band of the sky's colour, top first, as CSS colours: what a page can paint before the next scene starts. */
export function skyColors(pixels: Uint8ClampedArray, width: number, height: number): string[] {
  return Array.from({ length: BANDS }, (_, band) => {
    const from = Math.floor((band * height) / BANDS);
    const to = Math.max(Math.floor(((band + 1) * height) / BANDS), from + 1);
    const columns = COLUMNS.map((share) => {
      const x = Math.min(Math.floor(width * share), width - 1);
      const sum = [0, 0, 0];
      for (let y = from; y < to; y++) for (let c = 0; c < 3; c++) sum[c] += pixels[(y * width + x) * 4 + c];
      return sum.map((v) => v / (to - from));
    });
    const middle = columns.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]))[columns.length >> 1];
    return `rgb(${middle.map(Math.round).join(" ")})`;
  });
}

/** `--scene-light`: how bright the scene behind the page's column is, 0 at night … 1 in full daylight. */
export function sceneLight(texels: number[]): number {
  let sum = 0;
  for (const v of texels) sum += v;
  return clamp(sum / Math.max(texels.length, 1) / FULL_LIGHT, 0, 1);
}

interface Backdrop {
  tone: Tone;
  /** 0..1: how much a halo must add to the ink's contrast. */
  halo: number;
}

/** The ink a region's backdrop calls for, keeping `previous` unless the other reads clearly better, and its halo. */
export function backdropFor(texels: number[], previous: Tone | undefined): Backdrop {
  texels.sort((a, b) => a - b);
  const low = texels[Math.floor((texels.length - 1) * LOW)];
  const high = texels[Math.floor((texels.length - 1) * HIGH)];
  // Each ink's worst case: light ink over the region's bright end, dark ink over its dark end.
  const onDark = contrast(LIGHT_INK, high);
  const onLight = contrast(DARK_INK, low);
  const tone =
    previous === "light"
      ? onDark > onLight * SWITCH
        ? "dark"
        : "light"
      : previous === "dark"
        ? onLight > onDark * SWITCH
          ? "light"
          : "dark"
        : onLight > onDark
          ? "light"
          : "dark";
  const reads = tone === "light" ? onLight : onDark;
  return { tone, halo: clamp((HALO_FROM - reads) / (HALO_FROM - HALO_FULL), 0, 1) };
}
