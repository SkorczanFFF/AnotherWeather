import { clamp, lerp, smoothstep } from "@aw/weather/math";
import { type Camera, MathUtils, type Object3D, type Vector3, Vector4 } from "three";
import { CELESTIAL_DISTANCE } from "./constants";
import type { ViewFrame } from "./viewVolume";
import { CAMERA_PITCH, directionFromRelative } from "./worldFrame";

// Sun and moon on screen: real altitude/azimuth → the display direction
// squeezed into the frame, and the screen position of a direction.

/** Any azimuth up to ±135° from straight ahead is squeezed into 80 % of the half-frame. */
const AZ_SQUEEZE_RANGE = 135 * MathUtils.DEG2RAD;
/** The zenith maps this far under the frame's top edge, and no body comes nearer it where it is (lower to the sides). */
const ZENITH_MARGIN = 5 * MathUtils.DEG2RAD;
/**
 * A body behind the camera is folded over the zenith to the front as it climbs from 35° (at 50° N the summer sun is
 * behind only below 30°) to 55°: every upper culmination behind the camera is over 60° up, so it crosses the middle.
 */
const FOLD_FROM_DEG = 35;
const FOLD_FULL_DEG = 55;

/** Relative azimuth past ±90° (behind the camera) → its mirror in front, eased in by altitude (rad). */
function foldedAzimuth(rel: number, alt: number): number {
  if (Math.abs(rel) <= Math.PI / 2) return rel;
  const mirrored = Math.sign(rel) * (Math.PI - Math.abs(rel));
  return lerp(rel, mirrored, smoothstep(alt * MathUtils.RAD2DEG, FOLD_FROM_DEG, FOLD_FULL_DEG));
}

/**
 * Real altitude → on-screen altitude, zenith at `top`. sin() lifts the mid-sky
 * body towards the frame's centre (45° → ~30°, not ~21° as a linear squeeze
 * would). Below the horizon it stays linear: Preetham's sky dies at −2.3°
 * display, and a steeper slope would end dusk early.
 */
function displayAltitude(alt: number, top: number): number {
  return alt >= 0 ? top * Math.sin(alt) : alt * (top / (Math.PI / 2));
}

/** On-screen sun/moon keep this far (NDC) outside the page's content column… */
const COVER_MARGIN = 0.07;
/** …and inside this, short of the frame edge. */
const EDGE_NDC = 0.92;
/** A narrower gutter (NDC) isn't worth it: the body keeps the plain squeeze. */
const MIN_GUTTER_NDC = 0.1;
/** The sun crosses behind the column within this share of ±135° (~±16°, about an hour around noon)… */
const CROSS_SHARE = 0.12;
/**
 * …the moon within ±2.7° (a quarter of an hour or so): it transits due south
 * (north) in the middle of the night, its best hours, which the cards would hide.
 */
const MOON_CROSS_SHARE = 0.02;

/** Elevation of the frame's top edge at NDC `x` in the pitched base camera (rad). */
function topElevationAt(x: number, frame: ViewFrame): number {
  const tanV = Math.tan(frame.topElevRaw - CAMERA_PITCH);
  const y = tanV * Math.cos(CAMERA_PITCH) + Math.sin(CAMERA_PITCH);
  const z = tanV * Math.sin(CAMERA_PITCH) - Math.cos(CAMERA_PITCH);
  return Math.atan2(y, Math.hypot(x * Math.tan(frame.hHalfRaw), z));
}

/** NDC x of relative azimuth `az` at elevation `e` in the pitched base camera. */
function ndcX(az: number, e: number, frame: ViewFrame): number {
  const depth = Math.cos(az) * Math.cos(e) * Math.cos(CAMERA_PITCH) + Math.sin(e) * Math.sin(CAMERA_PITCH);
  return (Math.sin(az) * Math.cos(e)) / (Math.tan(frame.hHalfRaw) * depth);
}

/** Where a body is shown: azimuth relative to the facing direction and altitude (rad). */
interface Placement {
  az: number;
  alt: number;
}
const sunPlace: Placement = { az: 0, alt: 0 };
const moonPlace: Placement = { az: 0, alt: 0 };

/**
 * Relative azimuth and real altitude → on screen. With side gutters next to the content column the body runs in them
 * (morning left, afternoon right, a quick crossing around noon) instead of behind the cards; the azimuth is solved for
 * the pitched base camera so a high body lands on the same screen x as a low one. No gutters: ±135° → 80 % of the
 * half-frame.
 */
function placeOnScreen(rel: number, alt: number, frame: ViewFrame, crossShare: number, out: Placement): Placement {
  const altD = displayAltitude(alt, frame.topElevRaw - ZENITH_MARGIN);
  const g0 = frame.coverHalf + COVER_MARGIN;
  if (frame.coverHalf <= 0 || EDGE_NDC - g0 < MIN_GUTTER_NDC) {
    out.az = rel * Math.min(1, (0.8 * frame.hHalfRaw) / AZ_SQUEEZE_RANGE);
    out.alt = Math.min(altD, topElevationAt(ndcX(out.az, altD, frame), frame) - ZENITH_MARGIN);
    return out;
  }
  const u = clamp(rel / AZ_SQUEEZE_RANGE, -1, 1);
  const a = Math.abs(u);
  const x =
    a < crossShare
      ? (u / crossShare) * g0
      : Math.sign(u) * (g0 + ((EDGE_NDC - g0) * (a - crossShare)) / (1 - crossShare));
  out.alt = Math.min(altD, topElevationAt(x, frame) - ZENITH_MARGIN);
  // x·tanH·(cosφ·cos e·cos p + sin e·sin p) = sinφ·cos e, solved for φ.
  const k = x * Math.tan(frame.hHalfRaw);
  const A = Math.cos(out.alt);
  const B = k * A * Math.cos(CAMERA_PITCH);
  const C = k * Math.sin(out.alt) * Math.sin(CAMERA_PITCH);
  out.az = Math.atan2(B, A) + Math.asin(clamp(C / Math.hypot(A, B), -1, 1));
  return out;
}

/** How much nearer the frame's middle (rad) the moon must be than the sun to switch sides fully. */
const PAIR_INSIDE = 15 * MathUtils.DEG2RAD;

/**
 * The moon's relative azimuth for display: with both up on one side, a moon nearer the middle is mirrored to the other,
 * so the evening crescent and the setting sun don't share a gutter (eased out as either goes down).
 */
function pairedMoonAzimuth(moonRel: number, sunRel: number, moonAlt: number, sunAlt: number): number {
  if (Math.sign(moonRel) !== Math.sign(sunRel)) return moonRel;
  // The sun's side stays lit through civil twilight: keep the pair apart until its glow fades.
  const both = smoothstep(sunAlt * MathUtils.RAD2DEG, -10, -4) * smoothstep(moonAlt * MathUtils.RAD2DEG, -2, 2);
  const inside = smoothstep(Math.abs(sunRel) - Math.abs(moonRel), 0, PAIR_INSIDE);
  return lerp(moonRel, -moonRel, both * inside);
}

interface CelestialDirections {
  sunDir: Vector3;
  moonDir: Vector3;
  sunLightDir: Vector3;
  moonLightDir: Vector3;
}

/**
 * Display directions (unit vectors) of the sun and moon from their real
 * altitudes and azimuths relative to the facing direction (radians), and the
 * clouds' light directions: the same azimuth at the real altitude — the
 * squeezed one would light every cloud almost horizontally and outline it.
 */
export function displayDirections(
  frame: ViewFrame,
  sunAlt: number,
  sunRel: number,
  moonAlt: number,
  moonRel: number,
  out: CelestialDirections,
): void {
  const sunFolded = foldedAzimuth(sunRel, sunAlt);
  const moonFolded = foldedAzimuth(moonRel, moonAlt);
  const sun = placeOnScreen(sunFolded, sunAlt, frame, CROSS_SHARE, sunPlace);
  const moonPaired = pairedMoonAzimuth(moonFolded, sunFolded, moonAlt, sunAlt);
  const moon = placeOnScreen(moonPaired, moonAlt, frame, MOON_CROSS_SHARE, moonPlace);
  directionFromRelative(sun.az, sun.alt, out.sunDir);
  directionFromRelative(moon.az, moon.alt, out.moonDir);
  directionFromRelative(sun.az, sunAlt, out.sunLightDir);
  directionFromRelative(moon.az, moonAlt, out.moonLightDir);
}

export interface ScreenPoint {
  /** Screen position, 0..1 inside the frame (may lie outside it). */
  u: number;
  v: number;
  /** Clip w: > 0 when the direction is in front of the camera. */
  w: number;
  /** How far outside the frame (in screen units), 0 inside it. */
  offFrame: number;
}

/** Puts a camera-facing quad (sun glow, moon) at CELESTIAL_DISTANCE along `dir`. */
export function placeBillboard(mesh: Object3D, camera: Camera, dir: Vector3): void {
  mesh.position.copy(camera.position).addScaledVector(dir, CELESTIAL_DISTANCE);
  mesh.quaternion.copy(camera.quaternion);
}

const clip = new Vector4();

/** Where a direction at infinity (the sun, the moon, the horizon) lands on screen. */
export function projectToScreen(dir: Vector3, camera: Camera, out: ScreenPoint): ScreenPoint {
  clip.set(dir.x, dir.y, dir.z, 0).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
  out.u = (clip.x / clip.w) * 0.5 + 0.5;
  out.v = (clip.y / clip.w) * 0.5 + 0.5;
  out.w = clip.w;
  out.offFrame = Math.max(-out.u, out.u - 1, -out.v, out.v - 1, 0);
  return out;
}
