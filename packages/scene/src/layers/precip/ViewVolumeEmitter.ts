import { Vector3 } from "three";
import type { EmissionState, EmitterShape, Particle, ShapeJSON } from "three.quarks";
import type { SceneSignals } from "../../core/sceneSignals";
import { bottomAt, halfWidthAt, type PrecipVolume, sampleDistance, topAt, type ViewFrame } from "../../core/viewVolume";
import { localWind } from "../../core/windField";
import { CAMERA_NEAR } from "../../core/worldFrame";

interface ViewVolumeEmitterOptions {
  frame: ViewFrame;
  volume: PrecipVolume;
  /** Fall speed range, scene units/s. */
  fallMin: number;
  fallMax: number;
  /** The frame's wind and motion clock, read at spawn: a particle takes the wind at its depth (core/windField). */
  signals: Pick<SceneSignals, "windVelocity" | "motionTime">;
  /** m/s of wind → scene units/s of drift. */
  windFactor: number;
  /** Number of texture tiles to pick from at random (snow atlas). */
  tiles?: number;
}

const wind = new Vector3();
/** How far beyond the volume's far end a particle drifting along the view comes from or goes to, × that end. */
const FAR_REACH = 1;
/** How far back a fill's spawns reach, × the mean life (lives reach ~2.1 × the mean). */
const FILL_REACH = 3;
// Time in view round the sampled moment: back to where the particle enters, on to where it leaves.
const span = { back: 0, fwd: 0 };
// The sampled point and the velocity through it.
const at = { x: 0, y: 0, d: 0, vx: 0, fall: 0, vz: 0 };

/** An edge whose margin (≥ 0 at the sampled point) changes by `rate` a second bounds the time in view one way. */
function edge(margin: number, rate: number): void {
  if (rate > 0) span.back = Math.min(span.back, margin / rate);
  else if (rate < 0) span.fwd = Math.min(span.fwd, margin / -rate);
}

/**
 * three.quarks emitter that keeps every particle inside the view volume for its whole life:
 * a random visible point is traced back along its velocity to the entry edge (top, far end, or the
 * upwind side in a gale) and lives until the exit edge, so nothing is simulated off-screen.
 * Built-in shapes don't fit: RectangleEmitter emits from the perimeter, GridEmitter along +Z.
 */
export class ViewVolumeEmitter implements EmitterShape {
  type = "view-volume";
  options: ViewVolumeEmitterOptions;
  /** Running mean particle life — turns "particles on screen" into an emission rate. */
  meanLife: number;

  constructor(options: ViewVolumeEmitterOptions, initialMeanLife: number) {
    this.options = options;
    this.meanLife = initialMeanLife;
  }

  initialize(particle: Particle, state: EmissionState): void {
    let age = 0;
    let life: number;
    // The burst that starts a system fills the frame as a long fall would have: each particle a spawn of a random
    // moment before, kept if it is still in view.
    if (state.isBursting) {
      const reach = FILL_REACH * this.meanLife;
      do {
        age = Math.random() * reach;
        life = this.sample(-age);
      } while (age >= life);
    } else {
      life = this.sample(0);
      this.meanLife += (life - this.meanLife) * 0.01;
    }
    const { x, y, d, vx, fall, vz } = at;
    const lead = span.back - age;
    particle.position.set(x - vx * lead, y + fall * lead, -d - vz * lead);
    particle.velocity.set(vx, -fall, vz);
    particle.life = life;
    particle.age = age;
    const { tiles } = this.options;
    if (tiles && tiles > 1) {
      (particle as Particle & { uvTile: number }).uvTile = Math.floor(Math.random() * tiles);
    }
  }

  /** A spawn `born` s from now: a random point in view and its way, into `at` and `span`; returns its time in view. */
  private sample(born: number): number {
    const { frame, volume, fallMin, fallMax, signals, windFactor } = this.options;
    const d = sampleDistance(volume.dNear, volume.dFar);
    const yTop = topAt(frame, volume, d);
    const yBottom = bottomAt(frame, volume, d);
    const hw = halfWidthAt(frame, d, yTop) + volume.pad;

    const fall = fallMin + Math.random() * (fallMax - fallMin);
    const px = (Math.random() * 2 - 1) * hw;
    const py = yBottom + Math.random() * (yTop - yBottom);
    const vz = signals.windVelocity.z * windFactor;
    // The depth moves linearly in time, and with it every edge, so each margin is linear in t.
    span.back = Number.POSITIVE_INFINITY;
    span.fwd = Number.POSITIVE_INFINITY;
    edge(yTop - py, fall - vz * frame.tanTop);
    edge(py - yBottom, vz * frame.tanBottom - fall);
    edge(d - CAMERA_NEAR, -vz);
    edge(FAR_REACH * volume.dFar - d, vz);
    // Its eddy is read where and when it crosses the eye's height: neighbours share that, not their sampled points.
    const toEye = py / fall;
    const scatter = Math.abs(vz) * (1 / fallMin - 1 / fallMax) * (yTop - yBottom);
    localWind(signals.windVelocity, -d + vz * toEye, signals.motionTime + born + span.back + toEye, scatter, wind);
    const vx = wind.x * windFactor;

    const spread = (halfWidthAt(frame, d + 1, topAt(frame, volume, d + 1)) + volume.pad - hw) * -vz;
    edge(hw - px, spread - vx);
    edge(hw + px, spread + vx);
    at.x = px;
    at.y = py;
    at.d = d;
    at.vx = vx;
    at.fall = fall;
    at.vz = vz;
    return span.back + span.fwd;
  }

  update(): void {}

  toJSON(): ShapeJSON {
    return { type: this.type };
  }

  clone(): EmitterShape {
    return new ViewVolumeEmitter({ ...this.options }, this.meanLife);
  }
}
