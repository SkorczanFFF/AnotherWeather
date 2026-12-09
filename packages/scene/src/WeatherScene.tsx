import { PerformanceMonitor, Stats } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { setConsoleFunction } from "three";
import { CameraRig } from "./core/CameraRig";
import { TONE_EXPOSURE } from "./core/constants";
import { FrameRateGate } from "./core/FrameRateGate";
import { initialTier, lowerTier, QUALITY, type QualityBudget, type QualityTier } from "./core/quality";
import { SceneDriver } from "./core/SceneDriver";
import { SkySample } from "./core/SkySample";
import { createSceneSignals, SceneSignalsProvider } from "./core/sceneSignals";
import { UiBacklight } from "./core/UiBacklight";
import { useCoverColumn } from "./core/useCoverColumn";
import { useIsMobile } from "./core/useIsMobile";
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
import type { SceneParams } from "./params/sceneParams";

// R3F 9 makes a THREE.Clock for each canvas, which three (r183+) reports as deprecated in every page's console and
// an extension's list of errors; everything else three says still gets through.
setConsoleFunction((type, message, ...params) => {
  if (!message.startsWith("THREE.Clock:")) console[type](message, ...params);
});

/** Frames drawn before the scene is shown: a cold start can still stall on the first ones. */
const DRAWN_FRAMES = 3;

/** How the scene is viewed (not the weather): tier, parallax, debug tools. */
export interface WeatherSceneViewProps {
  /** Pinned quality tier; null = auto (device + PerformanceMonitor decide). */
  quality: QualityTier | null;
  /** Camera parallax amount, 0..1. */
  parallax: number;
  /** fps graph + renderer.info probe. */
  showPerf: boolean;
  /** Increment to force a lightning strike. */
  lightningNonce: number;
  /** Given the drawn sky every few seconds (core/SkySample), for the page to start the next visit in it. */
  onSkySample?: (colors: string[]) => void;
}

interface WeatherSceneProps extends WeatherSceneViewProps {
  params: SceneParams;
  /** Once the first frames are drawn: the page shows the scene then, not as it mounts. */
  onDrawn: () => void;
}

interface SceneRootProps extends Omit<WeatherSceneProps, "quality"> {
  budget: QualityBudget;
  isMobile: boolean;
}

function Drawn({ onDrawn }: { onDrawn: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === DRAWN_FRAMES) onDrawn();
  });
  return null;
}

/**
 * Mount order is load-bearing: R3F runs useFrame callbacks in subscription
 * order, so the camera moves first, then SceneDriver computes this frame's
 * signals, then every layer reads them.
 */
function SceneRoot({
  params,
  budget,
  isMobile,
  parallax,
  showPerf,
  lightningNonce,
  onSkySample,
  onDrawn,
}: SceneRootProps) {
  const signals = useMemo(createSceneSignals, []);
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const coverHalf = useCoverColumn(size.width);
  const frame = useMemo(() => createViewFrame(aspect, parallax, coverHalf), [aspect, parallax, coverHalf]);

  return (
    <SceneSignalsProvider value={signals}>
      <FrameRateGate fps={budget.fps} />
      <CameraRig parallaxAmount={parallax} />
      <SceneDriver params={params} frame={frame} />
      <UiBacklight thunder={params.thunder} />

      <SkyLayer />
      <SkyGrade />
      <SunGlow />
      <StarField frame={frame} count={budget.stars} />
      <Suspense fallback={null}>
        <Moon />
      </Suspense>
      <VolumetricClouds params={params} budget={budget.volumetric} />

      <Precipitation params={params} frame={frame} budget={budget} />
      <Thunder
        enabled={params.thunder}
        cloudBaseM={params.cloudPhysics.baseM}
        nonce={lightningNonce}
        frame={frame}
        isMobile={isMobile}
      />
      <DiamondDust params={params} frame={frame} count={budget.sparkles} />
      <LensFlare source="sun" />
      <LensFlare source="moon" />
      <FrostGlass params={params} />
      {onSkySample && <SkySample onSample={onSkySample} />}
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

export function WeatherScene({ params, quality, ...view }: WeatherSceneProps) {
  const isMobile = useIsMobile();
  const [autoTier, setAutoTier] = useState<QualityTier>(() => initialTier(isMobile));
  const tier = quality ?? autoTier;
  const budget = QUALITY[tier];
  useEffect(() => {
    perfStats.tier = tier;
  }, [tier]);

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
        frameloop="demand"
        camera={{
          position: [0, 0, 0],
          fov: CAMERA_FOV,
          near: CAMERA_NEAR,
          far: CAMERA_FAR,
        }}
        dpr={[Math.min(1, budget.dprMax), budget.dprMax]}
        gl={{ alpha: false, antialias: !isMobile }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = TONE_EXPOSURE;
        }}
        eventSource={document.body}
        eventPrefix="client"
        style={{ display: "block" }}
      >
        <PerformanceMonitor
          bounds={() => [budget.fps * 0.75, 10_000]}
          flipflops={3}
          onDecline={() => {
            // A pinned tier's fps says nothing about the auto one.
            if (!quality) setAutoTier(lowerTier);
          }}
        />
        <SceneRoot params={params} budget={budget} isMobile={isMobile} {...view} />
      </Canvas>
    </div>
  );
}
