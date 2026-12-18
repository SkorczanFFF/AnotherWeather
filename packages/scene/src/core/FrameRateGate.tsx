import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useSceneSignals } from "./sceneSignals";

interface FrameRateGateProps {
  /** Target fps cap. */
  fps: number;
}

/** Ignore rAF gaps longer than this when measuring the display (tab switches, hitches). */
const MAX_SAMPLE_MS = 100;

/**
 * Caps the render rate; pairs with `frameloop="demand"` (without it the scene renders at monitor rate). Draws on the
 * first display frame within half a frame of each of the cap's slots, kept on one timeline, so the cap holds on a
 * display whose rate isn't a multiple of it (60 at 75 or 144 Hz, where every N-th frame gave 75 or 72). Never gate on
 * elapsed ≥ 1000/fps: rAF jitter drops random frames and PerformanceMonitor then lowers the tier.
 */
export function FrameRateGate({ fps }: FrameRateGateProps) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const interval = 1000 / fps;
    let raf = 0;
    let prev = 0;
    // Start from the common 60 Hz assumption; converges within a few frames.
    let frameMs = 1000 / 60;
    let next = 0;
    const tick = (t: number) => {
      if (prev !== 0) {
        const dt = t - prev;
        if (dt > 0 && dt < MAX_SAMPLE_MS) frameMs += (dt - frameMs) * 0.05;
      }
      prev = t;
      const slack = frameMs / 2;
      if (t >= next - slack) {
        invalidate();
        // A draw over ¾ of a frame past its slot came after a lost frame or a stall: the timeline starts again from
        // it, on the display's frames, with no burst to catch up. Timestamp jitter, under that, keeps the timeline.
        next = t > next + frameMs * 0.75 ? t + interval : next + interval;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fps, invalidate]);

  return null;
}

/** Frames a still scene draws after a change: the clouds' history converges, and at MAX_DT a step every ease ends. */
const SETTLE_FRAMES = 48;
/** A still scene settles again this often, for the sun and the moon, ms. */
const STILL_REFRESH_MS = 60_000;

/**
 * The gate of a still scene (FrameRate "still"): it draws SETTLE_FRAMES frames, one per display frame, whenever one
 * of `inputs` changes, as the canvas starts, every STILL_REFRESH_MS, and after any frame it didn't ask for (a texture
 * or noise come in, React changed the scene); then none. The last frame of each settle is marked `signals.settled`.
 * A settle whose median frame rate is under `minFps` calls `onSlow`.
 */
export function StillGate({
  inputs,
  minFps,
  onSlow,
}: {
  inputs: readonly unknown[];
  minFps: number;
  onSlow: () => void;
}) {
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
    if (sorted[sorted.length >> 1] > 1 / minFps) slow.current();
  });

  return null;
}
