import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

/** The first sample waits for the clouds to settle (their history builds over a few frames), ms from the first frame. */
const FIRST_MS = 2_000;
/** Then a new page finds a sky at most this old, ms. */
const EVERY_MS = 10_000;
/** Bands of the frame, top first. */
const BANDS = 3;
/** The columns read, shares of the width: the middle, clear of the frost (it grows from the edges). The sun or moon
 * crossing behind the page lights one of them at most, and each band keeps the middle one by brightness. */
const COLUMNS = [0.35, 0.5, 0.65];

/**
 * Every few seconds, the colour of each band of the drawn frame, top first, as CSS colours:
 * what a page can paint before the next scene starts. Read right after a render (R3F's after effects), as the
 * drawing buffer is gone by the next frame; a few one-pixel-wide readPixels.
 */
export function SkySample({ onSample }: { onSample: (colors: string[]) => void }) {
  const gl = useThree((s) => s.gl);
  const latest = useRef(onSample);
  latest.current = onSample;

  useEffect(() => {
    let next = -1;
    let pixels = new Uint8Array(0);
    return addAfterEffect((now) => {
      if (next < 0) next = now + FIRST_MS;
      if (now < next) return;
      next = now + EVERY_MS;
      const ctx = gl.getContext();
      const height = ctx.drawingBufferHeight;
      if (pixels.length !== height * 4) pixels = new Uint8Array(height * 4);
      const means: number[][][] = Array.from({ length: BANDS }, () => []);
      for (const x of COLUMNS) {
        ctx.readPixels(Math.floor(ctx.drawingBufferWidth * x), 0, 1, height, ctx.RGBA, ctx.UNSIGNED_BYTE, pixels);
        for (let band = 0; band < BANDS; band++) {
          // Rows come bottom first.
          const from = Math.floor(((BANDS - 1 - band) * height) / BANDS);
          const to = Math.floor(((BANDS - band) * height) / BANDS);
          const sum = [0, 0, 0];
          for (let row = from; row < to; row++) for (let c = 0; c < 3; c++) sum[c] += pixels[row * 4 + c];
          means[band].push(sum.map((v) => v / Math.max(to - from, 1)));
        }
      }
      const brightness = ([r, g, b]: number[]) => r + g + b;
      const colors = means.map((columns) => {
        const middle = columns.sort((p, q) => brightness(p) - brightness(q))[columns.length >> 1];
        return `rgb(${middle.map(Math.round).join(" ")})`;
      });
      latest.current(colors);
    });
  }, [gl]);
  return null;
}
