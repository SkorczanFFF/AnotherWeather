import { MathUtils, Vector3 } from "three";

// The single place compass bearings and sky angles turn into scene vectors. +Y up, the camera at the origin looking
// down -Z, the `facing` direction: south on the northern hemisphere, north on the southern one, so the sun's daily arc
// always crosses the frame. +X is to the viewer's right. Azimuths are radians from SOUTH, positive towards WEST.

export type Facing = "south" | "north";

export const CAMERA_FOV = 50;
export const CAMERA_NEAR = 0.5;
export const CAMERA_FAR = 4000;
export const CAMERA_PITCH = MathUtils.degToRad(22);
/** Parallax rig looks at a point this far ahead, so translation also tilts the view a hair. */
export const LOOK_DISTANCE = 30;
/** Camera translation (scene units) at parallaxAmount = 1. */
export const PARALLAX_RANGE = 1.5;

export const METRES_PER_UNIT = 20;

export const heatShimmer = (temperatureC: number) => MathUtils.smoothstep(temperatureC, 28, 38);

export const effectiveVisibilityM = (visibilityM: number, temperatureC: number) =>
  Math.max(50, visibilityM * (1 - heatShimmer(temperatureC) * 0.5));

export const EARTH_RADIUS_M = 6371000;
export const CAMERA_ALTITUDE_M = 2;

/** Metres of cloud drift per metre of air — a pure speed-up of the measured wind. */
export const CLOUD_TIMELAPSE = 4;
/** Clouds never stop completely — dead calm still reads as a frozen frame. */
export const MIN_DRIFT_MS = 0.6;

const FACING_AZIMUTH: Record<Facing, number> = { south: 0, north: Math.PI };

export function facingFor(lat: number): Facing {
  return lat >= 0 ? "south" : "north";
}

function wrapPi(a: number): number {
  return a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
}

/** Degrees clockwise from north (suncalc) → radians from south, + towards west. */
export function azimuthFromCompassDeg(deg: number): number {
  return wrapPi((deg - 180) * MathUtils.DEG2RAD);
}

/** 0 = straight ahead, + = right. */
export function relativeAzimuth(azimuth: number, facing: Facing): number {
  return wrapPi(azimuth - FACING_AZIMUTH[facing]);
}

/** Unit vector for a relative azimuth + altitude (radians). */
export function directionFromRelative(relAz: number, alt: number, target = new Vector3()): Vector3 {
  const c = Math.cos(alt);
  return target.set(Math.sin(relAz) * c, Math.sin(alt), -Math.cos(relAz) * c);
}

/** m/s, world space, y = 0. `fromDeg` is where the wind blows FROM, so the air moves the opposite way. */
export function windVelocity(fromDeg: number, speedMs: number, facing: Facing, target = new Vector3()): Vector3 {
  return directionFromRelative(relativeAzimuth(azimuthFromCompassDeg(fromDeg), facing), 0, target).multiplyScalar(
    -speedMs,
  );
}
