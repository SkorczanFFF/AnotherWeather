import { PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { FPS, fpsToKeep, MIN_FPS } from "./frameRate";
import { useSceneSignals } from "./sceneSignals";

const FRAME_MS = 1000 / FPS;
/** Ignore rAF gaps longer than this when measuring the display (tab switches, hitches). */
const MAX_SAMPLE_MS = 100;
/** Their median is the display's frame: an average grows with the GPU's load, and the gate would let go under it. */
const SAMPLES = 15;

/** How far, in display frames, the display's rate moves before frames go further apart: a ratio near a half would flip it. */
const HYSTERESIS = 0.6;
/** Nothing tells when the browser stops holding pages at 30 fps, so it is asked again; seldom, as the sky stops for it. */
const ASK_AGAIN_MS = 300_000;

/**
 * Pairs with `frameloop="demand"` (without it the scene renders at monitor rate). Frames are a whole number of display
 * frames apart, FPS only the rate aimed at (66.7 at 200 Hz, 72 at 144): exactly 60 there would space them 3, 3, 4,
 * which shows as stutter. Timed, not counted: a 60 Hz display beside a faster one gets rAFs 5 to 20 ms apart. Never gate
 * on elapsed ≥ the spacing without the slack: rAF jitter drops random frames and PerformanceMonitor then lowers the tier.
 * Without `onSlow` the rate isn't judged.
 */
export function FrameRateGate({ onSlow }: { onSlow: (() => void) | null }) {
  const advance = useThree((s) => s.advance);
  const frameloop = useThree((s) => s.frameloop);
  const slow = useRef(onSlow);
  slow.current = onSlow;
  const keep = useRef(MIN_FPS);
  const probing = useRef(false);
  const judge = async (fps: number) => {
    probing.current = true;
    keep.current = await fpsToKeep();
    probing.current = false;
    if (keep.current < MIN_FPS)
      setTimeout(() => {
        keep.current = MIN_FPS;
      }, ASK_AGAIN_MS);
    if (keep.current === MIN_FPS || fps < keep.current) slow.current?.();
  };

  useEffect(() => {
    // The scene's programs are still linking.
    if (frameloop === "never") return;
    let raf = 0;
    let prev = Number.NEGATIVE_INFINITY;
    let drawn = prev;
    let frameMs = 0;
    let every = 1;
    const gaps = new Float32Array(SAMPLES);
    let sampled = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (probing.current) return;
      const gap = t - prev;
      // Only after a drawn frame: beside a faster display, rAFs with nothing drawn come at that one's rate.
      if (prev === drawn && gap > 0 && gap < MAX_SAMPLE_MS) gaps[sampled++] = gap;
      if (sampled === SAMPLES) {
        sampled = 0;
        frameMs = gaps.sort()[SAMPLES >> 1];
        const wanted = FRAME_MS / frameMs;
        // A tie, or a hair past it, goes to the faster rate, whatever the rate before: 90 at 90 Hz, not 45.
        const nearest = Math.max(1, Math.ceil(wanted - 0.53));
        if (nearest < every || wanted - every > HYSTERESIS) every = nearest;
      }
      prev = t;
      // The rAF nearest the spacing, by this gap, not frameMs: beside a faster display they turn from its rate to this one's
      // whenever the page itself animates (the clock's separator, each second).
      if (every === 1 || t - drawn >= every * frameMs - gap / 2) {
        drawn = t;
        // Not invalidate(): it draws a rAF later, 5 or 20 ms after the one chosen.
        advance(t);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [advance, frameloop]);

  return (
    onSlow && (
      <PerformanceMonitor bounds={() => [keep.current, Number.POSITIVE_INFINITY]} onDecline={({ fps }) => judge(fps)} />
    )
  );
}

/** Frames a still scene draws after a change: the clouds' history converges, and at MAX_DT a step every ease ends. */
const SETTLE_FRAMES = 48;
/** A still scene settles again this often, for the sun and the moon, ms. */
const STILL_REFRESH_MS = 60_000;

/**
 * Draws SETTLE_FRAMES frames, one per display frame, whenever one of `inputs` changes, as the canvas starts, every
 * STILL_REFRESH_MS, and after any frame it didn't ask for (a texture or noise come in, React changed the scene).
 */
export function StillGate({ inputs, onSlow }: { inputs: readonly unknown[]; onSlow: (() => void) | null }) {
  const s = useSceneSignals();
  const invalidate = useThree((state) => state.invalidate);
  const frameloop = useThree((state) => state.frameloop);
  const [refresh, setRefresh] = useState(0);
  const left = useRef(0);
  const seen = useRef<readonly unknown[]>([]);
  const deltas = useRef(new Float32Array(SETTLE_FRAMES));
  const slow = useRef(onSlow);
  slow.current = onSlow;

  useEffect(() => {
    const timer = window.setInterval(() => setRefresh((n) => n + 1), STILL_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, []);
  // Every render: any of the inputs may have changed.
  useEffect(() => {
    const now = [...inputs, frameloop, refresh];
    if (now.length === seen.current.length && now.every((v, i) => v === seen.current[i])) return;
    seen.current = now;
    left.current = SETTLE_FRAMES;
    invalidate();
  });
  useEffect(
    () => () => {
      s.settled = false;
    },
    [s],
  );
  useFrame((_, delta) => {
    if (left.current === 0) left.current = SETTLE_FRAMES;
    deltas.current[SETTLE_FRAMES - left.current] = delta;
    s.settled = left.current === 1;
    if (--left.current > 0) {
      invalidate();
      return;
    }
    // The median: a frame after the page was hidden, or one linking a program, says nothing of the GPU.
    const sorted = deltas.current.subarray(1).sort();
    const fps = 1 / sorted[sorted.length >> 1];
    void fpsToKeep().then((keep) => {
      if (fps < keep) slow.current?.();
    });
  });

  return null;
}
