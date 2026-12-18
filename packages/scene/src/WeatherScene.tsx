import { PerformanceMonitor, Stats } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { setConsoleFunction } from "three";
import { CameraRig } from "./core/CameraRig";
import { TONE_EXPOSURE } from "./core/constants";
import { FrameRateGate, StillGate } from "./core/FrameRateGate";
import {
  CALM_FPS,
  type FrameRate,
  initialTier,
  lowerTier,
  QUALITY,
  type QualityBudget,
  type QualityTier,
} from "./core/quality";
import { SceneDriver } from "./core/SceneDriver";
import { createSceneSignals, SceneSignalsProvider } from "./core/sceneSignals";
import { UiBacklight } from "./core/UiBacklight";
import { useCoverColumn } from "./core/useCoverColumn";
import { useIsMobile } from "./core/useIsMobile";
import { useUnattended } from "./core/useUnattended";
import { createViewFrame } from "./core/viewVolume";
import { CAMERA_FAR, CAMERA_FOV, CAMERA_NEAR } from "./core/worldFrame";
import { PerfProbe } from "./debug/PerfProbe";
import { perfStats } from "./debug/perfStats";
import { VolumetricClouds } from "./layers/clouds/VolumetricClouds";
import { DiamondDust } from "./layers/DiamondDust";
import { FrostGlass } from "./layers/FrostGlass";
import { LensFlare } from "./layers/LensFlare";
import { Moon } from "./layers/Moon";
import { Precipitation } from "./layers/precip/Precipitation";
import { SkyGrade } from "./layers/SkyGrade";
import { SkyLayer } from "./layers/SkyLayer";
import { StarField } from "./layers/StarField";
import { SunGlow } from "./layers/SunGlow";
import { Thunder } from "./layers/Thunder";
import { falls } from "./params/precip";
import type { SceneParams } from "./params/sceneParams";

// R3F 9 makes a THREE.Clock for each canvas, which three (r183+) reports as deprecated in every page's console and
// an extension's list of errors; everything else three says still gets through.
setConsoleFunction((type, message, ...params) => {
  if (!message.startsWith("THREE.Clock:")) console[type](message, ...params);
});

/** Frames drawn before the scene is shown: the clouds' history builds over the first ones. */
const DRAWN_FRAMES = 3;
/** A tier steps down when it holds less than this share of its frame rate. */
const DECLINE_SHARE = 0.75;
/** A page left this long without focus or the pointer over it draws as a still scene, ms. */
const UNATTENDED_MS = 30_000;

/** How the scene is viewed (not the weather): tier, parallax, debug tools. */
export interface WeatherSceneViewProps {
  /** Pinned quality tier; null = auto (device + PerformanceMonitor decide). */
  quality: QualityTier | null;
  /** The auto tier to start at, read at mount (a page that remembers its measured one); default by device. */
  startTier?: QualityTier;
  /** The auto tier stepped down to `tier`: frames dropped under 75 % of the rate it draws at. */
  onTierDecline?: (tier: QualityTier) => void;
  /** The rate the scene draws at, on every change; null: still, or gone. */
  onFrameRate?: (fps: number | null) => void;
  /** Camera parallax amount, 0..1 (none when still). */
  parallax: number;
  /** Default "auto": CALM_FPS, or the tier's rate while rain or snow falls. */
  frameRate?: FrameRate;
  /** fps graph + renderer.info probe. */
  showPerf: boolean;
  /** Increment to force a lightning strike. */
  lightningNonce: number;
  /** Given the drawn sky every few seconds (core/UiBacklight), for the page to start the next visit in it. */
  onSkySample?: (colors: string[]) => void;
}

interface WeatherSceneProps extends WeatherSceneViewProps {
  params: SceneParams;
  /** Once the first frames are drawn: the page shows the scene then, not as it mounts. */
  onDrawn: () => void;
}

interface SceneRootProps extends Omit<WeatherSceneProps, "quality" | "frameRate"> {
  budget: QualityBudget;
  /** The fps cap; null: still. */
  fps: number | null;
  /** The frame rate under which the tier steps down. */
  minFps: number;
  isMobile: boolean;
  /** Once every program has linked and the clouds have their noise: no frame is drawn before. */
  onReady: () => void;
  /** A still scene's settle ran under `minFps`. */
  onSlow: () => void;
}

function Drawn({ onDrawn }: { onDrawn: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current < 0) return;
    if (++frames.current === DRAWN_FRAMES) {
      frames.current = -1;
      onDrawn();
    }
  });
  return null;
}

/**
 * Mount order is load-bearing: R3F runs useFrame callbacks in subscription
 * order, so the camera moves first, then SceneDriver computes this frame's
 * signals and Thunder its flash (it draws over the clouds, but the sky and
 * the clouds light up with it in the same frame), then every layer reads them.
 */
function SceneRoot({
  params,
  budget,
  fps,
  minFps,
  isMobile,
  parallax,
  showPerf,
  lightningNonce,
  onSkySample,
  onDrawn,
  onReady,
  onSlow,
}: SceneRootProps) {
  const signals = useMemo(createSceneSignals, []);
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const coverHalf = useCoverColumn(size.width);
  const frame = useMemo(() => createViewFrame(aspect, parallax), [aspect, parallax]);
  // Only the sun and moon keep to the gutters beside the column: its measure rebuilds no particles or stars.
  const celestialFrame = useMemo(() => ({ ...frame, coverHalf }), [frame, coverHalf]);

  // The canvas draws nothing until the programs of the layers shown have linked in the background and the clouds
  // have theirs and their noise: a frame would wait for them on the main thread. A layer hidden or mounting later
  // (the first bolt, the moon once its texture is in) still links on its first draw.
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const [linked, setLinked] = useState(false);
  useEffect(() => {
    let live = true;
    void gl.compileAsync(scene, camera).then(() => live && setLinked(true));
    return () => {
      live = false;
    };
  }, [gl, scene, camera]);
  const [cloudsReady, setCloudsReady] = useState(false);
  const cloudsAreReady = useCallback(() => setCloudsReady(true), []);
  useEffect(() => {
    if (linked && cloudsReady) onReady();
  }, [linked, cloudsReady, onReady]);

  return (
    <SceneSignalsProvider value={signals}>
      {fps === null ? (
        <StillGate inputs={[params, budget, size, celestialFrame]} minFps={minFps} onSlow={onSlow} />
      ) : (
        <FrameRateGate fps={fps} />
      )}
      <CameraRig parallaxAmount={fps === null ? 0 : parallax} />
      <SceneDriver params={params} frame={celestialFrame} still={fps === null} />
      <Thunder
        enabled={params.thunder}
        cloudBaseM={params.cloudPhysics.baseM}
        nonce={lightningNonce}
        frame={frame}
        isMobile={isMobile}
      />
      <UiBacklight onSkySample={onSkySample} />

      <SkyLayer />
      <SkyGrade />
      <SunGlow />
      <StarField frame={frame} count={budget.stars} />
      <Suspense fallback={null}>
        <Moon />
      </Suspense>
      <VolumetricClouds params={params} budget={budget.volumetric} onReady={cloudsAreReady} />

      <Precipitation params={params} frame={frame} budget={budget} still={fps === null} />
      <DiamondDust params={params} frame={frame} count={budget.sparkles} />
      <LensFlare source="sun" />
      <LensFlare source="moon" />
      <FrostGlass params={params} />
      <Drawn onDrawn={onDrawn} />

      {showPerf && (
        <>
          <PerfProbe />
          <Stats className="debug-stats debug-stats--fps" showPanel={0} />
          <Stats className="debug-stats debug-stats--ms" showPanel={1} />
          <Stats className="debug-stats debug-stats--mb" showPanel={2} />
        </>
      )}
    </SceneSignalsProvider>
  );
}

export function WeatherScene({
  params,
  quality,
  startTier,
  onTierDecline,
  frameRate = "auto",
  onFrameRate,
  ...view
}: WeatherSceneProps) {
  const isMobile = useIsMobile();
  const [autoTier, setAutoTier] = useState<QualityTier>(() => startTier ?? initialTier(isMobile));
  const tier = quality ?? autoTier;
  const budget = QUALITY[tier];
  const unattended = useUnattended(UNATTENDED_MS);
  const autoFps = falls(params.precip) ? budget.fps : CALM_FPS;
  const rate = frameRate === "auto" ? autoFps : frameRate;
  const fps = rate === "still" || unattended ? null : rate;
  useEffect(() => {
    onFrameRate?.(fps);
    return () => onFrameRate?.(null);
  }, [fps, onFrameRate]);
  // A tier is judged at its own rate or the lower one asked for (a rate it doesn't draw says nothing); a page left
  // unattended at the rate it draws at while someone is there.
  const minFps = Math.min(rate === "still" ? budget.fps : rate, budget.fps) * DECLINE_SHARE;
  const decline = () => {
    // A pinned tier's fps says nothing about the auto one.
    const lower = lowerTier(autoTier);
    if (quality || lower === autoTier) return;
    setAutoTier(lower);
    onTierDecline?.(lower);
  };
  const [ready, setReady] = useState(false);
  const isReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    perfStats.tier = tier;
    // For the page's CSS: the lowest tiers' glass goes without its backdrop filter.
    document.documentElement.dataset.sceneTier = tier;
  }, [tier]);
  useEffect(
    () => () => {
      delete document.documentElement.dataset.sceneTier;
    },
    [],
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <Canvas
        frameloop={ready ? "demand" : "never"}
        camera={{
          position: [0, 0, 0],
          fov: CAMERA_FOV,
          near: CAMERA_NEAR,
          far: CAMERA_FAR,
        }}
        dpr={[Math.min(1, budget.dprMax), budget.dprMax]}
        // R3F asks for MSAA and the high-performance GPU. Nothing here has an edge MSAA smooths (the moon's rim is cut in
        // its shader, unsmoothed either way, and a bolt's glow hides its steps), and on a GPU that draws a frame at a time
        // it costs 10–40 %. With two GPUs the integrated one keeps a laptop quiet; a tier steps down if it can't keep up.
        gl={{ alpha: false, antialias: false, powerPreference: "default" }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = TONE_EXPOSURE;
        }}
        eventSource={document.body}
        eventPrefix="client"
        style={{ display: "block" }}
      >
        {/* A still scene draws in bursts (StillGate measures them); a new rate starts the judging anew. */}
        {fps !== null && (
          <PerformanceMonitor key={fps} bounds={() => [minFps, 10_000]} flipflops={3} onDecline={decline} />
        )}
        <SceneRoot
          params={params}
          budget={budget}
          fps={fps}
          minFps={minFps}
          isMobile={isMobile}
          onReady={isReady}
          onSlow={decline}
          {...view}
        />
      </Canvas>
    </div>
  );
}
