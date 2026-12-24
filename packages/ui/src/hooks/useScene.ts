import type { WeatherSceneContainer } from "@aw/scene/WeatherSceneContainer";
import { useEffect, useState } from "react";
import { useChunk } from "./useChunk";

/** Longest the scene waits for the entrance, ms: a paused animation never ends. */
const MAX_WAIT = 2_000;

/**
 * True once the animations running when `start` turned true have ended and the page has painted after them; a frame
 * later when there are none (reduced motion). Endless ones (the clock's pulse) don't count.
 */
const useAfterEntrance = (start: boolean): boolean => {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!start) return;
    let live = true;
    const entering = document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity);
    const waited = new Promise((resolve) => setTimeout(resolve, MAX_WAIT));
    void Promise.race([Promise.allSettled(entering.map((a) => a.finished)), waited]).then(() =>
      requestAnimationFrame(() => setTimeout(() => live && setDone(true))),
    );
    return () => {
      live = false;
    };
  }, [start]);
  return done;
};

const loadScene = () => import("@aw/scene/WeatherSceneContainer").then((m) => m.WeatherSceneContainer);

/**
 * The scene, once the page is `ready` for it (it has some weather: without, it would draw a sky made up) and has come
 * in: its start (WebGL, shaders) holds the main thread for up to a second when cold. It loads while the page comes in,
 * three.js with it.
 */
export const useScene = (ready: boolean): typeof WeatherSceneContainer | null => {
  const Scene = useChunk(loadScene);
  return useAfterEntrance(ready) ? Scene : null;
};
