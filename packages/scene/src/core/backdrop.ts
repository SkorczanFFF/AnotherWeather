import { clamp } from "@aw/weather/math";

/** The drawn frame is read from a small copy of it, RGBA rows top first. */

/** The scene behind a region: `light` takes the page's dark ink. */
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
/** The column's mean luminance that counts as full daylight (a clear or white noon sky). */
const FULL_LIGHT = 0.45;
const LOW = 0.1;
const HIGH = 0.9;
/** The percentiles are read off a histogram, not a sort, as a scroll measures every region in every frame. Its steps are
 * even in luminance's square root, about as the eye sees them. */
const STEPS = 255;
const histogram = new Uint32Array(STEPS + 1);
/** The columns read, shares of the width: the middle, clear of the frost (it grows from the edges). The sun or moon
 * crossing behind the page lights one of them at most, and each band keeps the middle one by brightness. */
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

/** Luminances behind an area: the mean, and its dark and bright end. */
interface Behind {
  mean: number;
  low: number;
  high: number;
}

/** Of the texels whose centres fall in `area` (the nearest one if none does). */
export function measure(lum: Float32Array, width: number, height: number, area: Area): Behind {
  const x0 = clamp(Math.round(area.left * width), 0, width - 1);
  const x1 = clamp(Math.round(area.right * width), x0 + 1, width);
  const y0 = clamp(Math.round(area.top * height), 0, height - 1);
  const y1 = clamp(Math.round(area.bottom * height), y0 + 1, height);
  histogram.fill(0);
  let sum = 0;
  for (let y = y0; y < y1; y++)
    for (let i = y * width + x0; i < y * width + x1; i++) {
      sum += lum[i];
      histogram[Math.round(Math.sqrt(lum[i]) * STEPS)]++;
    }
  const count = (x1 - x0) * (y1 - y0);
  const percentile = (share: number) => {
    let before = Math.floor((count - 1) * share);
    let step = 0;
    while (before >= histogram[step]) before -= histogram[step++];
    return (step / STEPS) ** 2;
  };
  return { mean: sum / count, low: percentile(LOW), high: percentile(HIGH) };
}

/** Each band of the sky's colour, top first, as CSS colours. */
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

/** 0 at night … 1 in full daylight. */
export const sceneLight = ({ mean }: Behind): number => clamp(mean / FULL_LIGHT, 0, 1);

interface Backdrop {
  tone: Tone;
  /** 0..1: how much a halo must add to the ink's contrast. */
  halo: number;
}

export function backdropFor({ low, high }: Behind, previous: Tone | undefined): Backdrop {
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
