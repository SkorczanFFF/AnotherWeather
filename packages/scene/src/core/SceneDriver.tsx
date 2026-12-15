import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as SunCalc from "suncalc";
import { MathUtils } from "three";
import type { SceneParams } from "../params/sceneParams";
import { displayDirections } from "./celestial";
import { MAX_DT } from "./constants";
import { useSceneSignals } from "./sceneSignals";
import { updateSkyLight } from "./skyLight";
import type { ViewFrame } from "./viewVolume";
import { azimuthFromCompassDeg, facingFor, MIN_DRIFT_MS, relativeAzimuth, windVelocity } from "./worldFrame";

interface SceneDriverProps {
  params: SceneParams;
  frame: ViewFrame;
  /** Nothing moves: see SceneSignals.still. */
  still: boolean;
}

/** Celestial bodies move slowly — recompute suncalc at most this often (ms). */
const CELESTIAL_INTERVAL = 1000;

/** Smooth pseudo-random gust envelope, 0..1, mostly near 0 with occasional peaks. */
function gustEnvelope(t: number): number {
  const n = (Math.sin(t * 0.37) + Math.sin(t * 0.71 + 1.3) + Math.sin(t * 1.13 + 2.1)) / 3;
  return Math.max(0, n) ** 1.5 * 2.2;
}

/** The envelope's mean over time: a still scene's, so its rain slants as a moving scene's does on average. */
const GUST_MEAN = (() => {
  let sum = 0;
  for (let i = 0; i < 4000; i++) sum += Math.min(1, gustEnvelope(i * 0.5));
  return sum / 4000;
})();

/**
 * Writes the per-frame SceneSignals: clock, sun/moon (real + display
 * direction), light/fog colours, gust-modulated wind. Mount after the camera
 * rig and before every layer — R3F runs useFrame callbacks in mount order.
 */
export function SceneDriver({ params, frame, still }: SceneDriverProps) {
  const s = useSceneSignals();
  const lastCelestial = useRef(-Infinity);
  const lastParams = useRef<SceneParams | null>(null);
  const sunAz = useRef(0);
  const moonAz = useRef(0);

  useFrame((_state, delta) => {
    s.still = still;
    s.dt = still ? MAX_DT : Math.min(delta, MAX_DT);
    s.motionDt = still ? 0 : s.dt;
    s.motionTime += s.motionDt;
    const time = params.time ?? Date.now();
    const facing = facingFor(params.lat);

    if (params !== lastParams.current || time - lastCelestial.current > CELESTIAL_INTERVAL) {
      lastParams.current = params;
      lastCelestial.current = time;
      const date = new Date(time);
      const sun = SunCalc.getPosition(date, params.lat, params.lon);
      const moon = SunCalc.getMoonPosition(date, params.lat, params.lon);
      const illum = SunCalc.getMoonIllumination(date);
      s.sunAltDeg = sun.altitude;
      s.moonAltDeg = moon.altitude;
      sunAz.current = azimuthFromCompassDeg(sun.azimuth);
      moonAz.current = azimuthFromCompassDeg(moon.azimuth);
      s.moonPhase = illum.phase;
      s.moonFraction = illum.fraction;
      s.moonLimbDeg = illum.angle - moon.parallacticAngle;
    }
    displayDirections(
      frame,
      s.sunAltDeg * MathUtils.DEG2RAD,
      relativeAzimuth(sunAz.current, facing),
      s.moonAltDeg * MathUtils.DEG2RAD,
      relativeAzimuth(moonAz.current, facing),
      s,
    );
    updateSkyLight(s, params, s.dt);

    const { speedMs, gustMs, fromDeg } = params.wind;
    // A still scene's stopped clock would hold one moment of the envelope: at 0, a full gust.
    const gust = still ? GUST_MEAN : Math.min(1, gustEnvelope(s.motionTime));
    const speed = Math.max(MIN_DRIFT_MS, speedMs + (gustMs - speedMs) * gust);
    windVelocity(fromDeg, speed, facing, s.windVelocity);

    // Clouds ride the winds aloft, not the surface wind (cloudPhysics.ts).
    const { windLow, windHigh } = params.cloudPhysics;
    windVelocity(windLow.fromDeg, Math.max(MIN_DRIFT_MS, windLow.speedMs), facing, s.windVelocityLow);
    windVelocity(windHigh.fromDeg, Math.max(MIN_DRIFT_MS, windHigh.speedMs), facing, s.windVelocityHigh);
    s.windOffsetHigh.addScaledVector(s.windVelocityHigh, s.motionDt);
  });

  return null;
}
