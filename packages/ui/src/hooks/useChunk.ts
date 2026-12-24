import { useEffect, useState } from "react";

/**
 * A component from its own chunk, loaded once `wanted`; null until then, or if it can't be loaded. Not React.lazy: a
 * Suspense boundary shows what it held back 300 ms late at the soonest, and a chunk that fails takes the page with it.
 */
export function useChunk<T>(load: () => Promise<T>, wanted = true): T | null {
  const [chunk, setChunk] = useState<T | null>(null);
  useEffect(() => {
    if (!wanted) return;
    load().then(
      (loaded) => setChunk(() => loaded),
      (err) => console.warn("Not loaded:", err),
    );
  }, [load, wanted]);
  return chunk;
}
