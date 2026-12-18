import { useEffect, useState } from "react";

/**
 * True once the page has gone `ms` without focus and without the pointer moving over it: a window left in view beside
 * or behind the one in use. Focus or a move over the page ends it.
 */
export function useUnattended(ms: number): boolean {
  const [unattended, setUnattended] = useState(false);
  useEffect(() => {
    let timer = 0;
    const attend = () => {
      setUnattended(false);
      window.clearTimeout(timer);
      if (!document.hasFocus()) timer = window.setTimeout(() => setUnattended(true), ms);
    };
    attend();
    window.addEventListener("focus", attend);
    window.addEventListener("blur", attend);
    window.addEventListener("pointermove", attend, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", attend);
      window.removeEventListener("blur", attend);
      window.removeEventListener("pointermove", attend);
    };
  }, [ms]);
  return unattended;
}
