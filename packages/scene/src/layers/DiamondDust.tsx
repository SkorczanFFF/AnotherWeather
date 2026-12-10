import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { Points, ShaderMaterial } from "three";
import { RENDER_ORDER } from "../core/constants";
import { DIAMOND_DUST } from "../core/palette";
import { useSceneSignals } from "../core/sceneSignals";
import { halfWidthAt, type ViewFrame } from "../core/viewVolume";
import { hasDiamondDust } from "../params/frost";
import type { SceneParams } from "../params/sceneParams";

interface DiamondDustProps {
  params: SceneParams;
  frame: ViewFrame;
  count: number;
  /** Nothing moves. */
  still: boolean;
}

const DEPTH = 14;

/** drei <Sparkles> in a near box sized to the frame at that depth — nothing outside the view. */
export function DiamondDust({ params, frame, count, still }: DiamondDustProps) {
  const s = useSceneSignals();
  const box = useMemo(() => {
    const top = DEPTH * frame.tanTop;
    const bottom = DEPTH * frame.tanBottom;
    const hw = halfWidthAt(frame, DEPTH, top);
    return {
      position: [0, (top + bottom) / 2, -DEPTH] as [number, number, number],
      scale: [hw * 2, top - bottom, 16] as [number, number, number],
    };
  }, [frame]);

  const ref = useRef<Points>(null);
  const active = hasDiamondDust(params);
  // Sparkles makes new points for a new box or count and forwards its ref only once: the key remounts it.
  const key = `${count}:${box.scale.join(",")}`;
  useLayoutEffect(() => {
    const m = ref.current?.material as ShaderMaterial | undefined;
    if (!m || m.uniforms.uGlitter) return;
    // Its shader tone-maps; with the scene's 0.5 exposure that turns
    // white glints into grey specks against a bright winter sky.
    m.toneMapped = false;
    m.uniforms.uGlitter = { value: 0 };
    m.fragmentShader = `uniform float uGlitter;\n${m.fragmentShader.replace("strength * vOpacity", "strength * vOpacity * uGlitter")}`;
    m.needsUpdate = true;
  }, [active, key]);
  useFrame(() => {
    const points = ref.current;
    const glitter = (points?.material as ShaderMaterial | undefined)?.uniforms.uGlitter;
    if (!points || !glitter) return;
    // The crystals glitter only in the sun's own light: in twilight and at night they would read as stars.
    glitter.value = s.sunDisc;
    points.visible = s.sunDisc > 0.003;
  });

  if (!active) return null;
  return (
    <Sparkles
      key={key}
      ref={ref}
      position={box.position}
      scale={box.scale}
      count={count}
      size={6}
      speed={still ? 0 : 0.15}
      opacity={1}
      color={DIAMOND_DUST}
      noise={0.6}
      renderOrder={RENDER_ORDER.diamondDust}
    />
  );
}
