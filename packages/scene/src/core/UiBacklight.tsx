import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils } from "three";
import type { SceneParams } from "../params/sceneParams";
import { type Area, backdropFor, luminances, sceneLight, skyColors, type Tone, texelsIn } from "./backdrop";
import { useSceneSignals } from "./sceneSignals";
import { COVER_SELECTOR } from "./useCoverColumn";

const VAR = "--scene-light";
/** 1/s: slow enough to never flicker. */
const EASE = 1.2;
/** Only touch the DOM when a value moved this much: each change restyles and repaints the page's text and glass. */
const LIGHT_STEP = 0.05;
const HALO_STEP = 0.1;
/**
 * Each copy of the canvas, however it is made, costs a 60 Hz display the next frame: seldom, then. The sky changes by
 * itself over minutes (dusk, a cloud passing behind the text), ms.
 */
const EVERY_MS = 60_000;
/**
 * When it is read after a change (the weather, the place, the window's size), ms: as the sky eases into the new one, and
 * once the frost, which takes up to 8 s, has grown.
 */
const READS_MS = [0, 1_000, 2_000, 3_000, 10_000];
/** No frame for this long: the page was hidden, and comes back to another hour. */
const HIDDEN_MS = 3_000;
/** The frame's copy, pixels across. */
const WIDTH = 160;
/** From a change to the first sky sample worth keeping: before it, the sky of before it or clouds still building, ms. */
const SKY_AFTER_MS = 2_000;

interface Sample {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * The drawn frame is copied small after a render and read in a worker, so the page never waits for the GPU. Mount
 * after <SceneDriver>.
 */
export function UiBacklight({
  params,
  onSkySample,
}: {
  params: SceneParams;
  onSkySample?: (colors: string[]) => void;
}) {
  const s = useSceneSignals();
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const size = useThree((state) => state.size);
  const changed = useRef(true);
  useEffect(() => {
    changed.current = true;
  }, [params, size]);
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
    let changedAt = 0;
    let reads = 0;
    let frameAt = 0;
    let readAt = 0;
    let next = 0;
    let last = -1;
    // The value the page started with (its remembered sky's, from sky.js) until the first measure, else none (−1).
    let light = Number.parseFloat(root.style.getPropertyValue(VAR));
    if (!(light >= 0)) light = -1;
    s.measuredLight = light;
    let written = -1;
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
      const dt = last < 0 ? 0 : (now - last) / 1000;
      last = now;
      width = sample.width;
      height = sample.height;
      lum = luminances(sample.data, lum);
      apply(dt);
      // A still scene draws nothing more: what was drawn with the old light (the rain's colour) gets one more settle.
      relit = s.still && !relit && Math.abs(light - drawnWith) >= LIGHT_STEP;
      if (relit) invalidate();

      if (s.still || readAt - changedAt >= SKY_AFTER_MS) skySample.current?.(skyColors(sample.data, width, height));
    };

    const remove = addAfterEffect((now) => {
      if (changed.current || now - frameAt > HIDDEN_MS) {
        changed.current = false;
        changedAt = now;
        reads = 0;
        next = now;
      }
      frameAt = now;
      // A lightning flash would light the page's text for a frame it is already gone from.
      if (busy && s.still && s.settled) missed = true;
      if (stopped || busy || (s.still ? !s.settled : now < next) || s.flash > 0.01 || !canvas.width || !canvas.height)
        return;
      next = ++reads < READS_MS.length ? changedAt + READS_MS[reads] : now + EVERY_MS;
      readAt = now;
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

    // The page scrolls and adds regions between two reads: the last frame read is measured again, at most once a frame.
    // Never a new read (or a still scene's settle: each scroll would draw 48 frames); the rain's colour follows at the next.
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
    const added = new MutationObserver(remeasure);
    added.observe(document.body, { childList: true, subtree: true });

    // The page keeps the last measure: the sky it remembers is this scene's.
    return () => {
      remove();
      stop();
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", remeasure);
      resized.disconnect();
      added.disconnect();
    };
  }, [gl, s, invalidate]);

  return null;
}
