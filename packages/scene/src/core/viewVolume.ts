import { MathUtils } from "three";
import { CAMERA_FOV, CAMERA_PITCH, LOOK_DISTANCE, PARALLAX_RANGE } from "./worldFrame";

// Every layer spawns into a volume derived from the BASE camera frustum, padded by a small angular margin that covers
// the parallax rig. The vertical range uses the frame's centre column, which holds the extreme elevations: a superset.

export interface ViewFrame {
  /** Unpadded angles. */
  hHalfRaw: number;
  topElevRaw: number;
  /** Padded angles. */
  topElev: number;
  bottomElev: number;
  tanTop: number;
  tanBottom: number;
  tanH: number;
  /** Half-width of the page's content column ÷ the canvas half-width (0 = none). */
  coverHalf: number;
}

export function createViewFrame(aspect: number, parallaxAmount: number): ViewFrame {
  const vHalf = MathUtils.degToRad(CAMERA_FOV / 2);
  const hHalfRaw = Math.atan(Math.tan(vHalf) * aspect);
  const parallaxAngle = Math.atan((Math.max(0, parallaxAmount) * PARALLAX_RANGE) / LOOK_DISTANCE);
  const margin = MathUtils.degToRad(2) + parallaxAngle;
  const topElev = CAMERA_PITCH + vHalf + margin;
  const bottomElev = CAMERA_PITCH - vHalf - margin;
  const hHalf = Math.min(hHalfRaw + margin, MathUtils.degToRad(85));
  return {
    hHalfRaw,
    topElevRaw: CAMERA_PITCH + vHalf,
    topElev,
    bottomElev,
    tanTop: Math.tan(topElev),
    tanBottom: Math.tan(bottomElev),
    tanH: Math.tan(hHalf),
    coverHalf: 0,
  };
}

/** Visible half-width (x) at horizontal distance `d` and height `y`. */
export function halfWidthAt(f: ViewFrame, d: number, y: number): number {
  const depth = d * Math.cos(CAMERA_PITCH) + y * Math.sin(CAMERA_PITCH);
  return Math.max(0, depth) * f.tanH;
}

export interface PrecipVolume {
  dNear: number;
  dFar: number;
  /** Extra height above the top edge / below the bottom edge. */
  pad: number;
}

export function topAt(f: ViewFrame, v: PrecipVolume, d: number): number {
  return d * f.tanTop + v.pad;
}

export function bottomAt(f: ViewFrame, v: PrecipVolume, d: number): number {
  return d * f.tanBottom - v.pad;
}

/** Samples a horizontal distance in [dNear, dFar] with density ∝ d (uniform per volume). */
export function sampleDistance(dNear: number, dFar: number): number {
  const a = dNear * dNear;
  const b = dFar * dFar;
  return Math.sqrt(a + (b - a) * Math.random());
}

interface SkyPatch {
  relAzMax: number;
  elevMin: number;
  elevMax: number;
}

export function skyPatch(f: ViewFrame): SkyPatch {
  const elevMax = Math.min(f.topElev, MathUtils.degToRad(89));
  // Horizontal angular spread grows ~1/cos(elevation) towards the top edge.
  const relAzMax = Math.min(Math.PI, Math.atan(f.tanH / Math.cos(elevMax)));
  return { relAzMax, elevMin: Math.max(-0.02, f.bottomElev), elevMax };
}
