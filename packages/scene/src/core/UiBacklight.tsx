import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils } from "three";
import { type Area, backdropFor, luminances, sceneLight, skyColors, type Tone, texelsIn } from "./backdrop";
import { useSceneSignals } from "./sceneSignals";

const VAR = "--scene-light";
/** Approach rate towards the measured light, 1/s — slow enough to never flicker. */
const EASE = 1.2;
/** Only touch the DOM when a value moved this much: each change restyles and repaints the page's text and glass. */
const LIGHT_STEP = 0.05;
const HALO_STEP = 0.1;
/** How often the frame is read, ms (the sky changes slowly, and a read costs a weak GPU a frame now and then), and how
 * many pixels across: each the mean of its block. */
const EVERY_MS = 1_000;
const WIDTH = 160;
/** The first sky sample waits for the clouds to settle (their history builds over a few frames), ms from the first
 * read; then a new page finds a sky at most `SKY_EVERY_MS` old. */
const SKY_FIRST_MS = 2_000;
const SKY_EVERY_MS = 10_000;

interface Sample {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * Reads how bright the drawn scene is behind the page and tells the page, once a second: `--scene-light` on
 * <html> (0 night … 1 full daylight, the mean behind the `[data-scene-cover]` column), which the liquid glass and the
 * secondary text follow; on each `[data-backdrop]` region `data-tone` (`light`: dark ink; also on <html> as
 * `data-tone-<name>`, for a region that mounts later) and `--halo` (how much its halo and glass must make up); and every few seconds the sky's colours to `onSkySample`. The frame is copied small
 * right after a render (`createImageBitmap`) and read back in a worker, so the page never waits for the GPU. Mount
 * after <SceneDriver>.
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
    let busy = false;
    // A still scene's settled frame came while the worker was busy: another settle is asked for once it answers.
    let missed = false;
    let stopped = false;
    let next = 0;
    let skyNext = -1;
    let last = -1;
    let light = -1;
    let written = -1;

    const areaOf = (el: Element, frame: DOMRect) => {
      const r = el.getBoundingClientRect();
      area.left = (r.left - frame.left) / frame.width;
      area.right = (r.right - frame.left) / frame.width;
      area.top = (r.top - frame.top) / frame.height;
      area.bottom = (r.bottom - frame.top) / frame.height;
      return r.width > 0 && r.height > 0;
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
      const { data, width, height } = sample;
      lum = luminances(data, lum);
      const frame = canvas.getBoundingClientRect();

      const column = document.querySelector("[data-scene-cover]");
      if (!column || !areaOf(column, frame)) Object.assign(area, { left: 0, top: 0, right: 1, bottom: 1 });
      const target = sceneLight(texelsIn(lum, width, height, area, texels));
      // Eased from a value the page started with (the tab's remembered sky), else straight to the first measure.
      if (light < 0) light = Number.parseFloat(root.style.getPropertyValue(VAR));
      light = !(light >= 0) || s.still ? target : MathUtils.damp(light, target, EASE, dt);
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

      if (skyNext < 0) skyNext = now + SKY_FIRST_MS;
      if (skySample.current && (now >= skyNext || s.still)) {
        skyNext = now + SKY_EVERY_MS;
        skySample.current(skyColors(data, width, height));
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

    // The page keeps the last measure: the sky it remembers is this scene's.
    return () => {
      remove();
      stop();
    };
  }, [gl, s, invalidate]);

  return null;
}
