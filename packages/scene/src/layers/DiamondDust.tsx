import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, type Points, ShaderMaterial, Vector3 } from "three";
import { RENDER_ORDER } from "../core/constants";
import { useSceneSignals } from "../core/sceneSignals";
import type { ViewFrame } from "../core/viewVolume";
import { hasDiamondDust } from "../params/frost";
import type { SceneParams } from "../params/sceneParams";
import { DUST_FRAG, DUST_VERT } from "../shaders/diamondDust.glsl";

interface DiamondDustProps {
  params: SceneParams;
  frame: ViewFrame;
  count: number;
}

/** Horizontal distances the crystals fill, units: from beside the eye to where a glint is lost in a daylit sky. */
const NEAR = 1.5;
const FAR = 40;
/** Seconds between a crystal's glints, at random in this range. */
const GLINT_EVERY = [2, 5] as const;
/** m/s: ice crystals of tens of microns sink a few cm/s (each 0.5–1.5 × this). */
const FALL = 0.05;
/** m/s of wind → units/s of drift, as snow. */
const WIND_FACTOR = 0.55;
/** The drift wraps after this, units, and the glints' clock after GLINT_WRAP_S, so a float32 keeps them: at each wrap
 * the crystals jump to new places or times, seen only in the few glinting then (half an hour apart in a gale). */
const DRIFT_WRAP = 10000;
const GLINT_WRAP_S = 3600;

/** Ice crystals through the frame's whole depth, each seen only in its glints of sunlight. */
export function DiamondDust({ params, frame, count }: DiamondDustProps) {
  return hasDiamondDust(params) ? <DustPoints frame={frame} count={count} /> : null;
}

function DustPoints({ frame, count }: Omit<DiamondDustProps, "params">) {
  const s = useSceneSignals();
  const ref = useRef<Points>(null);
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const glint = new Float32Array(count * 3);
    const near3 = NEAR ** 3;
    const far3 = FAR ** 3;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = Math.random();
      pos[i * 3 + 1] = Math.random();
      // Even through the volume: as many at a distance as the frame's cross-section there holds (∝ d²).
      pos[i * 3 + 2] = Math.cbrt(near3 + (far3 - near3) * Math.random());
      glint[i * 3] = GLINT_EVERY[0] + (GLINT_EVERY[1] - GLINT_EVERY[0]) * Math.random();
      glint[i * 3 + 1] = Math.random();
      glint[i * 3 + 2] = 0.5 + Math.random();
    }
    const geom = new BufferGeometry();
    geom.setAttribute("position", new BufferAttribute(pos, 3));
    geom.setAttribute("aGlint", new BufferAttribute(glint, 3));
    return geom;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uDrift: { value: new Vector3() },
          uFrame: { value: new Vector3() },
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uGlitter: { value: 0 },
        },
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const u = material.uniforms;
    const drift = u.uDrift.value as Vector3;
    drift.addScaledVector(s.windVelocity, WIND_FACTOR * s.motionDt);
    drift.y -= FALL * s.motionDt;
    drift.x %= DRIFT_WRAP;
    drift.y %= DRIFT_WRAP;
    (u.uFrame.value as Vector3).set(frame.tanBottom, frame.tanTop, frame.tanH);
    u.uTime.value = s.motionTime % GLINT_WRAP_S;
    u.uPixelRatio.value = dpr;
    // The crystals glitter only in the sun's own light: in twilight and at night they would read as stars.
    u.uGlitter.value = s.sunDisc;
    if (ref.current) ref.current.visible = s.sunDisc > 0.003;
  });

  return (
    <points
      ref={ref}
      geometry={geometry}
      material={material}
      renderOrder={RENDER_ORDER.diamondDust}
      frustumCulled={false}
    />
  );
}
