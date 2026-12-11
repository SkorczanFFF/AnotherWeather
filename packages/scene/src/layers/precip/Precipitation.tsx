import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type Material, MathUtils, MeshBasicMaterial, NormalBlending } from "three";
import {
  BatchedRenderer,
  ConstantColor,
  ConstantValue,
  IntervalValue,
  Noise,
  ParticleSystem,
  RenderMode,
  Vector4,
} from "three.quarks";
import { RENDER_ORDER } from "../../core/constants";
import type { QualityBudget } from "../../core/quality";
import { useSceneSignals } from "../../core/sceneSignals";
import type { ViewFrame } from "../../core/viewVolume";
import type { SceneParams } from "../../params/sceneParams";
import { buildSpecs, initialMeanLife, KINDS, type Kind } from "./kinds";
import { ViewVolumeEmitter } from "./ViewVolumeEmitter";

/** The measured light (`measuredLight`) over which dark rain reads better than light: the sky past ~66 % sRGB. */
const DARK_RAIN_FROM = 0.82;
const DARK_RAIN_FULL = 0.92;
const dayColor = new Vector4();

interface PrecipitationProps {
  params: SceneParams;
  frame: ViewFrame;
  budget: QualityBudget;
  /** Frozen particles never follow a new rate or frame: a still scene rebuilds for them. */
  still: boolean;
}

interface LiveSystem {
  system: ParticleSystem;
  emitter: ViewVolumeEmitter;
  rate: ConstantValue;
  color: Vector4;
  sway: ConstantValue | null;
  material: MeshBasicMaterial;
}

/** Particles a second that keep `max × intensity` on screen (count = rate × mean life). */
const rateOf = (spec: { max: number; intensity: number }, meanLife: number, pulse = 1): number =>
  (spec.max * spec.intensity * pulse) / Math.max(0.2, meanLife);

/**
 * All precipitation kinds on one quarks BatchedRenderer, a ViewVolumeEmitter system each. Systems rebuild when the set
 * of kinds changes (a rebuild simulates 10 s ahead), in a still scene also when a rate, budget, frame or the wind does
 * (its particles keep their velocities); otherwise the frame, rate, fall speed, colour and sway update live, so a
 * resize or a changing rate never pops.
 */
export function Precipitation({ params, frame, budget, still }: PrecipitationProps) {
  const s = useSceneSignals();
  const specs = useMemo(() => buildSpecs(params, budget), [params, budget]);
  const live = useRef(new Map<Kind, LiveSystem>());
  const specsRef = useRef(specs);
  specsRef.current = specs;
  const frameRef = useRef(frame);
  frameRef.current = frame;

  const { speedMs, gustMs, fromDeg } = params.wind;
  const kinds = still
    ? `${specs.map((sp) => `${sp.kind}:${sp.intensity}:${sp.max}`).join("|")}@${speedMs}:${gustMs}:${fromDeg}`
    : specs.map((sp) => sp.kind).join("|");
  const stillFrame = still ? frame : null;
  // A fresh renderer per rebuild: quarks never drops a batch whose systems are
  // gone, so reusing one would pile up a geometry + material per rebuild.
  const renderer = useMemo(() => new BatchedRenderer(), [kinds, stillFrame]);

  useEffect(() => {
    const frame = frameRef.current;
    const created: LiveSystem[] = [];
    for (const spec of specsRef.current) {
      const def = KINDS[spec.kind];
      const material = new MeshBasicMaterial({
        map: def.texture(),
        transparent: true,
        depthWrite: false,
        blending: NormalBlending,
        toneMapped: false,
        // Near-field particles: fogging them only greys them out.
        fog: false,
      });
      const rate = new ConstantValue(0);
      const color = new Vector4(...spec.color);
      const sway = spec.sway != null ? new ConstantValue(spec.sway) : null;
      const behaviors = sway ? [new Noise(new ConstantValue(0.5), sway, new ConstantValue(1))] : [];
      const emitter = new ViewVolumeEmitter(
        {
          frame,
          volume: def.volume,
          fallMin: spec.fallMin,
          fallMax: spec.fallMax,
          signals: s,
          windFactor: def.windFactor,
          tiles: def.tiles,
        },
        initialMeanLife(frame, spec),
      );
      const system = new ParticleSystem({
        looping: true,
        duration: 10,
        prewarm: true,
        worldSpace: true,
        shape: emitter,
        startLife: new ConstantValue(1), // overridden per particle by the emitter
        startSpeed: new ConstantValue(0),
        startSize: new IntervalValue(def.sizeMin, def.sizeMax),
        startRotation: new IntervalValue(0, Math.PI * 2),
        startColor: new ConstantColor(color),
        emissionOverTime: rate,
        behaviors,
        material,
        renderMode: def.mode,
        rendererEmitterSettings:
          def.mode === RenderMode.StretchedBillBoard ? { speedFactor: def.stretch ?? 1, lengthFactor: 0 } : {},
        uTileCount: def.tiles ?? 1,
        vTileCount: 1,
        renderOrder: RENDER_ORDER.precipitation,
      });
      const entry: LiveSystem = { system, emitter, rate, color, sway, material };
      rate.value = rateOf(spec, emitter.meanLife);
      renderer.addSystem(system);
      renderer.add(system.emitter);
      live.current.set(spec.kind, entry);
      created.push(entry);
    }
    return () => {
      for (const entry of created) {
        entry.system.dispose();
        entry.material.dispose();
      }
      for (const batch of renderer.batches) {
        batch.dispose();
        (batch.material as Material).dispose();
      }
      live.current.clear();
    };
    // `kinds` is the only spec-related input that needs a rebuild.
  }, [kinds, renderer, s]);

  useEffect(() => {
    for (const spec of specsRef.current) {
      const entry = live.current.get(spec.kind);
      if (!entry) continue;
      entry.emitter.options.frame = frame;
      // The running mean would take ~100 spawns to follow, the rate meanwhile off.
      entry.emitter.meanLife = initialMeanLife(frame, spec);
    }
  }, [frame]);

  useFrame(() => {
    const t = s.motionTime;
    const pulse = params.precip.showers
      ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.077 + 1.3))
      : 1;
    // Unmeasured (the first frames, or no worker to read them in): light streaks, which show on all but a bright sky.
    const dark = s.measuredLight < 0 ? 0 : MathUtils.smoothstep(s.measuredLight, DARK_RAIN_FROM, DARK_RAIN_FULL);
    for (const spec of specsRef.current) {
      const entry = live.current.get(spec.kind);
      if (!entry) continue;
      entry.rate.value = rateOf(spec, entry.emitter.meanLife, pulse);
      entry.emitter.options.fallMin = spec.fallMin;
      entry.emitter.options.fallMax = spec.fallMax;
      entry.color.set(...spec.color);
      if (spec.dayColor) entry.color.lerp(dayColor.set(...spec.dayColor), dark);
      if (entry.sway && spec.sway != null) entry.sway.value = spec.sway;
    }
    renderer.update(s.motionDt);
    // quarks rebuilds batch materials without toneMapped; at exposure 0.5 particles render grey.
    for (const batch of renderer.batches) {
      const m = batch.material as Material;
      if (m.toneMapped) {
        m.toneMapped = false;
        m.needsUpdate = true;
      }
    }
  });

  return <primitive object={renderer} />;
}
