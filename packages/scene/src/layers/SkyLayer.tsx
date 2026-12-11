import { Sky } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ComponentRef, useEffect, useRef } from "react";
import { MathUtils, type ShaderMaterial, type Vector3 } from "three";
import { RENDER_ORDER, SUN_DISC_DEG } from "../core/constants";
import { useSceneSignals } from "../core/sceneSignals";

const SUN_RADIUS = SUN_DISC_DEG * MathUtils.DEG2RAD;
const SUN_COS = Math.cos(SUN_RADIUS);
/** Soft rim, the same share of the radius as Preetham's (+0.00002 on 1 − 0.9999567). */
const SUN_EDGE = (1 - SUN_COS) * 0.46;
/**
 * Preetham's sky dims with its sun all afternoon; the eye adapted to the day doesn't. Under a lower sun the sky keeps
 * the light of one drawn this high, degrees, while signals.day lasts (the disc keeps its own).
 */
const HELD_SUN_DEG = 6;
const HELD_SUN_COS = Math.sin(HELD_SUN_DEG * MathUtils.DEG2RAD).toFixed(6);
const HELD_SUN_GLSL = `max( sunIntensity( dot( vSunDirection, up ) ), uSunHeld * sunIntensity( ${HELD_SUN_COS} ) )`;

/**
 * drei <Sky> (Preetham) at the displayed sun; haze/overcast raise turbidity, warmth rayleigh.
 * Hidden at full night and in dense fog (haze 1), where SkyGrade covers it anyway.
 */
export function SkyLayer() {
  const s = useSceneSignals();
  const ref = useRef<ComponentRef<typeof Sky>>(null);

  // drei <Sky> has no renderOrder prop in its types, and its disc size and the sky's held light are in its shader;
  // set them once (the replaces are idempotent for StrictMode).
  useEffect(() => {
    const sky = ref.current;
    if (!sky) return;
    sky.renderOrder = RENDER_ORDER.sky;
    const mat = sky.material as ShaderMaterial;
    if (!mat.vertexShader.includes("uSunHeld")) {
      mat.vertexShader = `uniform float uSunHeld;\nvarying float vDiscE;\n${mat.vertexShader.replace(
        "vSunE = sunIntensity( dot( vSunDirection, up ) );",
        `vDiscE = sunIntensity( dot( vSunDirection, up ) );\nvSunE = ${HELD_SUN_GLSL};`,
      )}`;
      if (!mat.vertexShader.includes("vDiscE ="))
        console.warn("SkyLayer: Preetham's shader changed, its light isn't held");
    }
    if (!mat.fragmentShader.includes("uDiscVisible")) {
      mat.fragmentShader =
        "uniform float uDiscVisible;\nvarying float vDiscE;\n" +
        mat.fragmentShader
          .replace("( vSunE * 19000.0 * Fex )", "( vDiscE * 19000.0 * Fex )")
          .replace(/sunAngularDiameterCos = [\d.]+;/, `sunAngularDiameterCos = ${SUN_COS.toFixed(10)};`)
          .replace("sunAngularDiameterCos + 0.00002", `sunAngularDiameterCos + ${SUN_EDGE.toFixed(10)}`)
          .replace("* sundisk;", "* sundisk * uDiscVisible;");
    }
    mat.uniforms.uDiscVisible = { value: 1 };
    mat.uniforms.uSunHeld = { value: 0 };
    mat.needsUpdate = true;
  }, []);

  useFrame(() => {
    const sky = ref.current;
    if (!sky) return;
    sky.visible = s.night < 0.995 && s.haze < 1;
    if (!sky.visible) return;
    const u = (sky.material as ShaderMaterial).uniforms;
    (u.sunPosition.value as Vector3).copy(s.sunDir).multiplyScalar(100);
    u.turbidity.value = 1.6 + 6 * s.haze + 4 * s.overcast;
    u.rayleigh.value = MathUtils.lerp(1.6, 3.0, s.warmth);
    u.mieCoefficient.value = 0.0025 + 0.02 * s.haze;
    // The disc follows the REAL sun: its squeezed display position sits in the
    // ground haze's soft edge for a while after sunset.
    if (u.uDiscVisible) u.uDiscVisible.value = s.sunDisc;
    if (u.uSunHeld) u.uSunHeld.value = s.day;
  });

  return <Sky ref={ref} distance={3000} mieDirectionalG={0.86} />;
}
