import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils } from "three";
import { type Area, backdropFor, luminances, sceneLight, skyColors, type Tone, texelsIn } from "./backdrop";
import { useSceneSignals } from "./sceneSignals";
import { COVER_SELECTOR } from "./useCoverColumn";

const VAR = "--scene-light";
/** Approach rate towards the measured light, 1/s — slow enough to never flicker. */
const EASE = 1.2;
/** Only touch the DOM when a value moved this much: each change restyles and repaints the page's text and glass. */
const LIGHT_STEP = 0.05;
const HALO_STEP = 0.1;
/** A read costs a weak GPU a frame now and then, and the sky changes slowly, ms. */
const EVERY_MS = 1_000;
/** The frame's copy, pixels across: each the mean of its block. */
const WIDTH = 160;
/** The clouds' history builds over a few frames before the first sky sample, ms from the first read. */
const SKY_FIRST_MS = 2_000;
const SKY_EVERY_MS = 10_000;

interface Sample {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * The drawn frame, measured for the page's text and glass (`--scene-light`, each region's tone and halo, the sky's
 * colours): copied small after a render and read in a worker, so the page never waits for the GPU. Mount after
 * <SceneDriver>.
 */
export function UiBacklight({ onSkySample }: { onSkySample?: (colors: string[]) => void }) {
  const s = useSceneSignals();
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const skySample = useRef(onSkySample);
  skySample.current = onSkySample;

  useEffect(() => {
    const root = document.documentElement;
    const canvas = gl.domElement;
    const worker = new Worker(new URL("./frameWorker.ts", import.meta.url), { type: "module" });
    const texels: number[] = [];
    const area: Area = { left: 0, top: 0, right: 1, bottom: 1 };
    let lum: Float32Array = new Float32Array(0);
    let width = 0;
    let height = 0;
    let busy = false;
    // A still scene's settled frame came while the worker was busy: another settle is asked for once it answers.
    let missed = false;
    let stopped = false;
    let next = 0;
    let skyNext = -1;
    let last = -1;
    // The value the page started with (its remembered sky's, from sky.js) until the first measure, else none (−1).
    let light = Number.parseFloat(root.style.getPropertyValue(VAR));
    if (!(light >= 0)) light = -1;
    s.measuredLight = light;
    let written = -1;
    /** The light the frame being read was drawn with. */
    let drawnWith = -1;
    /** The still scene is settling again for a new light: that settle's measure doesn't ask once more. */
    let relit = false;

    const areaOf = (el: Element, frame: DOMRect) => {
      const r = el.getBoundingClientRect();
      area.left = (r.left - frame.left) / frame.width;
      area.right = (r.right - frame.left) / frame.width;
      area.top = (r.top - frame.top) / frame.height;
      area.bottom = (r.bottom - frame.top) / frame.height;
      // Wholly off the frame (below the fold): the clamped texels would be the frame's edge, not what is behind it.
      return r.width > 0 && r.height > 0 && area.right > 0 && area.left < 1 && area.bottom > 0 && area.top < 1;
    };

    /** The last frame read, measured where the page's column and regions are now. */
    const apply = (dt: number) => {
      const frame = canvas.getBoundingClientRect();
      const column = document.querySelector(COVER_SELECTOR);
      if (!column || !areaOf(column, frame)) Object.assign(area, { left: 0, top: 0, right: 1, bottom: 1 });
      const target = sceneLight(texelsIn(lum, width, height, area, texels));
      light = light < 0 || s.still ? target : MathUtils.damp(light, target, EASE, dt);
      s.measuredLight = light;
      if (Math.abs(light - written) >= LIGHT_STEP) {
        written = light;
        root.style.setProperty(VAR, light.toFixed(2));
      }

      for (const el of document.querySelectorAll<HTMLElement>("[data-backdrop]")) {
        if (!areaOf(el, frame)) continue;
        const { tone, halo } = backdropFor(texelsIn(lum, width, height, area, texels), el.dataset.tone as Tone);
        if (el.dataset.tone !== tone) {
          el.dataset.tone = tone;
          root.setAttribute(`data-tone-${el.dataset.backdrop}`, tone);
        }
        const shown = Number.parseFloat(el.style.getPropertyValue("--halo"));
        if (!(Math.abs(halo - shown) < HALO_STEP)) el.style.setProperty("--halo", halo.toFixed(2));
      }
    };

    // No 2D canvas in a worker here: the page keeps what it started with.
    const stop = () => {
      stopped = true;
      worker.terminate();
    };
    worker.onerror = stop;
    worker.onmessage = ({ data: sample }: MessageEvent<Sample | null>) => {
      if (!sample) return stop();
      busy = false;
      if (missed) {
        missed = false;
        invalidate();
      }
      const now = performance.now();
      const dt = last < 0 ? 0 : Math.min((now - last) / 1000, 1);
      last = now;
      width = sample.width;
      height = sample.height;
      lum = luminances(sample.data, lum);
      apply(dt);
      // A still scene draws nothing more: what was drawn with the old light (the rain's colour) gets one more settle.
      relit = s.still && !relit && Math.abs(light - drawnWith) >= LIGHT_STEP;
      if (relit) invalidate();

      if (skyNext < 0) skyNext = now + SKY_FIRST_MS;
      if (skySample.current && (now >= skyNext || s.still)) {
        skyNext = now + SKY_EVERY_MS;
        skySample.current(skyColors(sample.data, width, height));
      }
    };

    const remove = addAfterEffect((now) => {
      // A lightning flash would light the page's text for a frame it is already gone from. A still scene is read once
      // per settle, on its last frame, and the page takes that measure as it is, sky sample included.
      if (busy && s.still && s.settled) missed = true;
      if (stopped || busy || (s.still ? !s.settled : now < next) || s.flash > 0.01 || !canvas.width || !canvas.height)
        return;
      next = now + EVERY_MS;
      busy = true;
      drawnWith = s.measuredLight;
      const resizeWidth = Math.min(WIDTH, canvas.width);
      const resizeHeight = Math.max(1, Math.round((resizeWidth * canvas.height) / canvas.width));
      // Now, while the drawing buffer still holds this frame.
      createImageBitmap(canvas, { resizeWidth, resizeHeight, resizeQuality: "medium" }).then(
        (bitmap) => (stopped ? bitmap.close() : worker.postMessage(bitmap, [bitmap])),
        () => {
          busy = false;
        },
      );
    });

    // The page scrolls and adds regions while a still scene reads no new frame: the last one is measured again, at most
    // once a frame. Never a new settle, or each scroll would draw 48 frames; the rain's colour follows at the next.
    let queued = 0;
    const remeasure = () => {
      if (queued || stopped || !lum.length) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        if (!stopped) apply(0);
      });
    };
    window.addEventListener("scroll", remeasure, { passive: true });
    const resized = new ResizeObserver(remeasure);
    const column = document.querySelector(COVER_SELECTOR);
    if (column) resized.observe(column);

    // The page keeps the last measure: the sky it remembers is this scene's.
    return () => {
      remove();
      stop();
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", remeasure);
      resized.disconnect();
    };
  }, [gl, s, invalidate]);

  return null;
}
