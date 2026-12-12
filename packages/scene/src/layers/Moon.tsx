import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, MathUtils, type Mesh, ShaderMaterial, SRGBColorSpace, Vector2 } from "three";
import moonMap from "../assets/moon.jpg";
import { placeBillboard } from "../core/celestial";
import { CELESTIAL_DISTANCE, RENDER_ORDER } from "../core/constants";
import { MOON_DISC } from "../core/palette";
import { useSceneSignals } from "../core/sceneSignals";
import { BILLBOARD_VERT } from "../shaders/chunks.glsl";
import { MOON_FRAG } from "../shaders/moon.glsl";

/** Drawn ~4× the real 0.5° so it reads at phone sizes. */
const ANGULAR_DIAMETER = MathUtils.degToRad(2.2);
const SIZE = 2 * CELESTIAL_DISTANCE * Math.tan(ANGULAR_DIAMETER / 2);
/** A daytime moon's opacity at its fullest (≥ 35 % lit, 12° up), in display space: pale against the blue. */
const DAY_OPACITY = 0.7;

/** Textured moon with the real phase, its lit limb tilted as outside. */
export function Moon() {
  const s = useSceneSignals();
  const ref = useRef<Mesh>(null);
  const map = useTexture(moonMap);

  const material = useMemo(() => {
    map.colorSpace = SRGBColorSpace;
    return new ShaderMaterial({
      uniforms: {
        uMap: { value: map },
        uSunDir2D: { value: new Vector2(1, 0) },
        uPhaseAngle: { value: Math.PI },
        uOpacity: { value: 0 },
        uTint: { value: MOON_DISC },
      },
      vertexShader: BILLBOARD_VERT,
      fragmentShader: MOON_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
  }, [map]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    // Daytime moon is pale and only shows when enough of it is lit (a thin
    // crescent next to the sun is lost in the glare); clouds and haze hide it.
    // Low over the horizon a daytime moon is lost in the haze altogether.
    const dayVisibility =
      DAY_OPACITY * MathUtils.smoothstep(s.moonFraction, 0.05, 0.35) * MathUtils.smoothstep(s.moonAltDeg, 2, 12);
    const opacity = s.moonDisc * MathUtils.lerp(dayVisibility, 1, s.night) * (1 - s.overcast) * (1 - s.haze * 0.85);
    mesh.visible = opacity > 0.01;
    if (!mesh.visible) return;

    const camera = state.camera;
    placeBillboard(mesh, camera, s.moonDir);

    // The real limb from straight up, as seen facing the moon: the sun shown sits where the squeeze puts it, not where
    // the limb points.
    const limb = s.moonLimbDeg * MathUtils.DEG2RAD;
    (material.uniforms.uSunDir2D.value as Vector2).set(-Math.sin(limb), Math.cos(limb));
    material.uniforms.uPhaseAngle.value = s.moonPhase * Math.PI * 2;
    material.uniforms.uOpacity.value = opacity;
  });

  return (
    <mesh ref={ref} material={material} renderOrder={RENDER_ORDER.moon} frustumCulled={false}>
      <planeGeometry args={[SIZE, SIZE]} />
    </mesh>
  );
}
