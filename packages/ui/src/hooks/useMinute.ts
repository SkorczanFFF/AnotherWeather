import { useEffect, useState } from "react";

/** The computer's time, updated on each minute boundary and on coming back to the tab. */
export function useMinute(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: number | undefined;
    const tick = () => {
      const date = new Date();
      setNow(date);
      window.clearTimeout(timer);
      timer = window.setTimeout(tick, 60_000 - (date.getTime() % 60_000) + 50);
    };
    // A hidden tab's timers are throttled: catch up at once on return.
    const onVisible = () => document.visibilityState === "visible" && tick();
    tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return now;
}
