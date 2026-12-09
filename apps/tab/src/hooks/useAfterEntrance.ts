import { useEffect, useState } from "react";

/** Longest the scene waits for the entrance, ms: a paused animation never ends. */
const MAX_WAIT = 2_000;

/**
 * True once the animations running when `start` turned true have ended and the page has painted after them; a frame
 * later when there are none (reduced motion). Endless ones (the clock's pulse) don't count.
 */
export const useAfterEntrance = (start: boolean): boolean => {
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
