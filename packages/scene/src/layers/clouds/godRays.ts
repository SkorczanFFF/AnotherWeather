import {
  type Camera,
  type Color,
  MathUtils,
  type ShaderMaterial,
  type Texture,
  type Vector2,
  Vector3,
  type WebGLRenderer,
} from "three";
import { projectToScreen, type ScreenPoint } from "../../core/celestial";
import type { SceneSignals } from "../../core/sceneSignals";
import type { CloudTargets } from "./cloudPasses";
import type { FullscreenPass } from "./fullscreenPass";

/** God-ray brightness at full strength, display space (tuned by eye). */
const RAY_GAIN = 2.6;
/** How deep the clouds' shadow lanes cut into the bright air round the sun (tuned by eye). */
const RAY_SHADOW_GAIN = 1.6;
const HORIZON_DIR = new Vector3(0, 0, -1);

const sun: ScreenPoint = { u: 0, v: 0, w: 0, offFrame: 0 };
const horizon: ScreenPoint = { u: 0, v: 0, w: 0, offFrame: 0 };

interface RayPasses {
  rays: FullscreenPass;
  composite: ShaderMaterial;
  targets: CloudTargets;
}

export function drawRays(
  gl: WebGLRenderer,
  camera: Camera,
  s: SceneSignals,
  clouds: Texture,
  samples: number,
  { rays, composite, targets }: RayPasses,
): void {
  projectToScreen(s.sunDir, camera, sun);
  const strength = sun.w > 0 ? s.shafts * (1 - MathUtils.smoothstep(sun.offFrame, 0, 0.4)) : 0;
  const rayColor = composite.uniforms.uRayColor.value as Color;
  composite.uniforms.uRays.value = targets.rays.texture;
  (composite.uniforms.uRayTexel.value as Vector2).set(1 / targets.rays.width, 1 / targets.rays.height);
  if (strength <= 0.002) {
    rayColor.setRGB(0, 0, 0);
    composite.uniforms.uRayShadow.value = 0;
    return;
  }
  const ru = rays.material.uniforms;
  ru.uClouds.value = clouds;
  (ru.uSunUv.value as Vector2).set(sun.u, sun.v);
  ru.uAspect.value = targets.rays.width / targets.rays.height;
  ru.uHorizonV.value = projectToScreen(HORIZON_DIR, camera, horizon).v;
  ru.uSamples.value = samples;
  const previous = gl.getRenderTarget();
  gl.setRenderTarget(targets.rays);
  gl.render(rays.scene, rays.camera);
  gl.setRenderTarget(previous);
  rayColor.copy(s.sunColorDisplay).multiplyScalar(strength * RAY_GAIN);
  composite.uniforms.uRayShadow.value = strength * RAY_SHADOW_GAIN;
}
