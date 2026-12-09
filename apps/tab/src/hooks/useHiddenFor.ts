import { useEffect, useState } from "react";

/**
 * True once the page has been hidden for `ms` on end; false again once it is shown and the main thread is first idle
 * (2 s at most): what restarts on it waits for the page to take its first input.
 */
export const useHiddenFor = (ms: number): boolean => {
  const [long, setLong] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    let idle: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      if (idle !== undefined) cancelIdleCallback(idle);
      if (document.hidden) timer = window.setTimeout(() => setLong(true), ms);
      else idle = requestIdleCallback(() => setLong(false), { timeout: 2_000 });
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      if (idle !== undefined) cancelIdleCallback(idle);
      document.removeEventListener("visibilitychange", update);
    };
  }, [ms]);
  return long;
};
