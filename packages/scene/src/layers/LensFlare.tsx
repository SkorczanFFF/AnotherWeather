import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, Color, MathUtils, type Mesh, ShaderMaterial, Vector2 } from "three";
import { projectToScreen, type ScreenPoint } from "../core/celestial";
import { DISPLAY_OVERLAY, RENDER_ORDER } from "../core/constants";
import { MOON_FLARE } from "../core/palette";
import { useSceneSignals } from "../core/sceneSignals";
import { FLARE_GHOSTS, LENS_FLARE_FRAG, LENS_FLARE_VERT } from "../shaders/lensFlare.glsl";

/** Display brightness of the sun's flare at full strength (tuned by eye). */
const SUN_GAIN = 0.11;
/** …and of a full moon's at night. */
const MOON_GAIN = 0.0225;
/** Cloud-cover taps around the source, frame heights. */
const TAP = 0.012;

const onScreen: ScreenPoint = { u: 0, v: 0, w: 0, offFrame: 0 };

/** A quad per flare element (position.xy its corner, z the element), placed by the vertex shader. */
function flareQuads(): BufferGeometry {
  const quads = FLARE_GHOSTS + 1;
  const position = new Float32Array(quads * 12);
  const index = new Uint16Array(quads * 6);
  for (let q = 0; q < quads; q++) {
    position.set([-1, -1, q, 1, -1, q, 1, 1, q, -1, 1, q], q * 12);
    index.set(
      [0, 1, 2, 0, 2, 3].map((i) => q * 4 + i),
      q * 6,
    );
  }
  return new BufferGeometry()
    .setAttribute("position", new BufferAttribute(position, 3))
    .setIndex(new BufferAttribute(index, 1));
}

interface LensFlareProps {
  source: "sun" | "moon";
}

/** Lens flare of the sun (by day) or the moon (by night); clouds over the source put it out. */
export function LensFlare({ source }: LensFlareProps) {
  const s = useSceneSignals();
  const ref = useRef<Mesh>(null);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uClouds: { value: null },
          uSource: { value: new Vector2() },
          uTap: { value: new Vector2() },
          uAspect: { value: 1 },
          uColor: { value: new Color() },
          uSpikes: { value: 0 },
        },
        vertexShader: LENS_FLARE_VERT,
        fragmentShader: LENS_FLARE_FRAG,
        ...DISPLAY_OVERLAY,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  const geometry = useMemo(flareQuads, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const sun = source === "sun";
    const dir = sun ? s.sunDir : s.moonDir;
    const { u, v, w, offFrame } = projectToScreen(dir, state.camera, onScreen);
    const weather = (1 - s.overcast) * (1 - MathUtils.smoothstep(s.haze, 0.35, 0.85));
    // Night, altitude and phase once each; clouds and haze come in through `weather`
    // (moonIntensity, the clouds' moonlight, already holds night and overcast).
    const body = sun ? s.sunDisc : s.night * MathUtils.smoothstep(s.moonFraction, 0.4, 1) * s.moonDisc;
    const strength =
      w > 0 ? body * weather * (1 - MathUtils.smoothstep(offFrame, 0, 0.15)) * (sun ? SUN_GAIN : MOON_GAIN) : 0;
    mesh.visible = strength > 0.002;
    if (!mesh.visible) return;

    const aspect = state.size.width / state.size.height;
    const uniforms = material.uniforms;
    (uniforms.uSource.value as Vector2).set(u, v);
    (uniforms.uTap.value as Vector2).set(TAP / aspect, TAP);
    uniforms.uAspect.value = aspect;
    uniforms.uClouds.value = s.cloudCover;
    uniforms.uSpikes.value = sun ? 1 : 0.15;
    (uniforms.uColor.value as Color).copy(sun ? s.sunColorDisplay : MOON_FLARE).multiplyScalar(strength);
  });

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={material}
      renderOrder={RENDER_ORDER.lensFlare}
      frustumCulled={false}
    />
  );
}
