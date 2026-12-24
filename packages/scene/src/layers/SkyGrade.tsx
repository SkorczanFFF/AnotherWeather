import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BackSide, Color, MathUtils, type Mesh, ShaderMaterial, Vector3 } from "three";
import { RENDER_ORDER } from "../core/constants";
import { useSceneSignals } from "../core/sceneSignals";
import { SKY_GRADE_FRAG, SKY_GRADE_VERT } from "../shaders/skyGrade.glsl";

/** The glare round an open sun, display space (tuned by eye): the bare Preetham disc reads as a flat white dot. */
const GLARE_GAIN = 0.1;

export function SkyGrade() {
  const s = useSceneSignals();
  const ref = useRef<Mesh>(null);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTwilight: { value: 0 },
          uOvercastColor: { value: new Color() },
          uHazeColor: { value: new Color() },
          uNight: { value: 0 },
          uOvercast: { value: 0 },
          uHaze: { value: 0 },
          uFlash: { value: 0 },
          uSunDir: { value: new Vector3() },
          uGlare: { value: new Color() },
        },
        vertexShader: SKY_GRADE_VERT,
        fragmentShader: SKY_GRADE_FRAG,
        side: BackSide,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    ref.current?.position.copy(state.camera.position);
    const u = material.uniforms;
    // Blue hour: the gradient comes in from sunset, blue while the daylight lasts, then the night's; Preetham alone turns
    // a dull dark grey in late twilight.
    const blueHour = 1 - MathUtils.smoothstep(s.sunAltDeg, -6, -0.5);
    u.uNight.value = Math.max(s.night, 0.75 * blueHour);
    u.uTwilight.value = MathUtils.smoothstep(s.daylight, 0, 0.5);
    // At dusk the Preetham glow left under the veil needs the sun under the deck too (as the horizon).
    u.uOvercast.value = s.overcast * (0.9 + 0.1 * s.hiddenDusk);
    u.uHaze.value = s.haze;
    u.uFlash.value = s.flash;
    (u.uOvercastColor.value as Color).copy(s.overcastColor);
    (u.uHazeColor.value as Color).copy(s.horizonColor);
    (u.uSunDir.value as Vector3).copy(s.sunDir);
    (u.uGlare.value as Color).copy(s.sunColorDisplay).multiplyScalar(s.glare * GLARE_GAIN);
  });

  return (
    <mesh ref={ref} material={material} renderOrder={RENDER_ORDER.skyGrade} frustumCulled={false}>
      <sphereGeometry args={[10, 32, 16]} />
    </mesh>
  );
}
