import { createContext, useContext } from "react";
import { Color, DataTexture, type Texture, Vector3 } from "three";

// Per-frame shared state. Written once per frame by <SceneDriver> (mounted
// right after the camera rig) — except `flash` / `flashPosition`, written by
// <Thunder>, `cloudCover`, written by <VolumetricClouds>, `settled`, by
// <StillGate>, and `measuredLight`, by <UiBacklight> — and read by every
// layer inside its own useFrame.
// Plain mutable objects — never React state — so nothing re-renders at 60 fps.

export interface SceneSignals {
  /** Display directions (compressed into the frame), unit vectors. */
  sunDir: Vector3;
  moonDir: Vector3;
  /** Light directions for the cloud march: display azimuth, REAL altitude, unit vectors. */
  sunLightDir: Vector3;
  moonLightDir: Vector3;
  /** Real altitudes, degrees. */
  sunAltDeg: number;
  moonAltDeg: number;
  /** suncalc: 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter. */
  moonPhase: number;
  moonFraction: number;
  /** The real bright limb's direction from the moon's zenith side, degrees counter-clockwise as seen (towards the east). */
  moonLimbDeg: number;
  /** 0..1 how light a clear sky looks to an eye adapted to the day: 1 until sunset, 0 just after civil dusk (~2 lx). */
  day: number;
  /**
   * 0..1 how light the world looks to an eye adapted through the day: 1 while there is daylight, falling through
   * twilight after sunset (sooner under a thick deck), 0 at night. Eased (−1 before the first frame).
   */
  daylight: number;
  /** 0..1, 1 = full night: from the clear sky's light, all of it just after civil dusk. */
  night: number;
  /** 0..1 sunset's colours: none with the sun 2° up, all just after sunset, fading with the light (`day`). */
  warmth: number;
  /** 0..1 how much the cloud deck hides the sky. */
  overcast: number;
  /** 0 with the sun ≥ 10° … 1 at or below the horizon: a low sun behind a deck lights it from above. */
  lowSun: number;
  /** The sun's light through the air (linear, red 1): white high up, golden, then orange at the horizon. */
  sunlight: Color;
  /**
   * 0..1 how much of a low sun's light reaches the clouds: the red base at dusk.
   * underDeck × air.
   */
  underLit: number;
  /**
   * 0..1 the deck's share: a closed deck leaves the low sun only a far gap at the horizon, with the sun within ~2° of
   * it. Eased (−1 before the first frame).
   */
  underDeck: number;
  /** 0..1 the air's share: mist swallows the low sun's long path to the clouds. Eased (−1 before the first frame). */
  air: number;
  /** 0..1 sunset's glow, before night, from a sun that can't get under the deck: beside an overcast it's hidden too. */
  hiddenDusk: number;
  /** Solar depression, degrees, from which Earth's shadow covers the main cloud deck (low decks go dark first). Eased (−1 before the first frame). */
  cloudShadowDeg: number;
  /** 0..1 the sun still reaches the main deck: gone once Earth's shadow covers it. */
  sunOnDeck: number;
  /** 0..1 the REAL sun's / moon's disc above the horizon — the disc, its glow and its flare fade on it. */
  sunDisc: number;
  moonDisc: number;
  /** 0..1 horizon haze / fog strength (sky overlay). */
  haze: number;
  horizonColor: Color;
  /** The overcast's own grey, by day, dusk and night: the sky's veil. */
  overcastColor: Color;
  /** The sun's colour sRGB-encoded, for layers that draw in display space (glow, flare, god rays). */
  sunColorDisplay: Color;
  moonIntensity: number;
  /** Sky / ground ambient colours (cloud ambient). */
  hemiSky: Color;
  hemiGround: Color;
  /** Gust-modulated surface wind, m/s, world space (y = 0). */
  windVelocity: Vector3;
  /** Wind at low/mid cloud level (850 hPa) and at cirrus level (300 hPa), m/s, world. */
  windVelocityLow: Vector3;
  windVelocityHigh: Vector3;
  /** Accumulated displacement of the 300 hPa air mass (the cirrus), metres. */
  windOffsetHigh: Vector3;
  /** 0..~0.8 lightning flash envelope (Thunder: double-flash envelope × distance peak ≤ 1). */
  flash: number;
  /** World position of the current bolt (for lighting the right cloud), valid while flash > 0. */
  flashPosition: Vector3;
  /** This frame's resolved cloud target (a = cover over the screen); NO_CLOUD_COVER with a clear sky. */
  cloudCover: Texture;
  /** Nothing moves (FrameRate "still"): drifts, falling particles, twinkling and lightning stand, eases end at once. */
  still: boolean;
  /** This frame's step for what eases (weather, light), s: MAX_DT when still, so a settle ends every ease. */
  dt: number;
  /** This frame's step for what moves (drifts, particles), s, and their clock: 0 and stopped when still. */
  motionDt: number;
  motionTime: number;
  /** A still scene's frame that ends a settle: the page reads it (UiBacklight), and the scene is shown after the first. */
  settled: boolean;
  /** The drawn frame's light behind the page (`--scene-light`, eased), 0..1; before the first read the page's own, else −1. */
  measuredLight: number;
}

/** Transparent 1×1 stand-in for the cloud target: nothing covers the screen. */
export const NO_CLOUD_COVER = new DataTexture(new Uint8Array(4), 1, 1);
NO_CLOUD_COVER.needsUpdate = true;

/** Placeholder values: <SceneDriver> overwrites them before any layer reads them. */
export function createSceneSignals(): SceneSignals {
  return {
    sunDir: new Vector3(0, 0, -1),
    moonDir: new Vector3(0, 0, -1),
    sunLightDir: new Vector3(0, 1, 0),
    moonLightDir: new Vector3(0, 1, 0),
    sunAltDeg: 0,
    moonAltDeg: 0,
    moonPhase: 0,
    moonFraction: 0,
    moonLimbDeg: 0,
    day: 0,
    daylight: -1,
    night: 0,
    sunDisc: 0,
    moonDisc: 0,
    warmth: 0,
    overcast: 0,
    lowSun: 0,
    sunlight: new Color(1, 1, 1),
    underLit: 1,
    underDeck: -1,
    air: -1,
    hiddenDusk: 0,
    cloudShadowDeg: -1,
    sunOnDeck: 0,
    haze: 0,
    horizonColor: new Color(),
    overcastColor: new Color(),
    sunColorDisplay: new Color(),
    moonIntensity: 0,
    hemiSky: new Color(),
    hemiGround: new Color(),
    windVelocity: new Vector3(),
    windVelocityLow: new Vector3(),
    windVelocityHigh: new Vector3(),
    windOffsetHigh: new Vector3(),
    flash: 0,
    flashPosition: new Vector3(),
    cloudCover: NO_CLOUD_COVER,
    still: false,
    dt: 0,
    motionDt: 0,
    motionTime: 0,
    settled: false,
    measuredLight: -1,
  };
}

const SignalsContext = createContext<SceneSignals | null>(null);

export const SceneSignalsProvider = SignalsContext.Provider;

export function useSceneSignals(): SceneSignals {
  const signals = useContext(SignalsContext);
  if (!signals) throw new Error("useSceneSignals must be used inside <SceneSignalsProvider>");
  return signals;
}
