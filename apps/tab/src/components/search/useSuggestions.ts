import type { Lang } from "@yaw/weather/lang";
import { useEffect, useRef, useState } from "react";
import { fetchSuggestions, onSuggestPermissions, suggestAllowed } from "../../platform/suggest";
import type { SuggestEngine } from "../../platform/suggestEngines";

/** No suggestions, one array: SearchBox tells a new list by its identity. */
const NONE: string[] = [];

/** A key's wait before asking: the next key of a fast typist cancels it. */
const DEBOUNCE_MS = 60;

/**
 * Suggestions for what is typed, from `engine` while the page may reach it (`allowed`; null before it is known): each
 * text asked once per engine and language, the newest text's only. The last list stays until the next one is in, so
 * it doesn't blink between keys.
 */
export function useSuggestions(
  text: string,
  engine: SuggestEngine | null,
  lang: Lang,
): { allowed: boolean | null; suggestions: string[] } {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [suggestions, setSuggestions] = useState(NONE);
  const cache = useRef(new Map<string, string[]>());

  useEffect(() => {
    cache.current = new Map();
    setSuggestions(NONE);
    setAllowed(null);
    if (!engine) return;
    let cancelled = false;
    const check = () => suggestAllowed(engine).then((ok) => !cancelled && setAllowed(ok));
    check();
    const stop = onSuggestPermissions(check);
    return () => {
      cancelled = true;
      stop();
    };
  }, [engine, lang]);

  const query = text.trim();
  useEffect(() => {
    // Cleared: the next text's list mustn't open with this one's.
    if (!query) setSuggestions(NONE);
    if (!engine || !allowed || !query) return;
    const known = cache.current.get(query);
    if (known) {
      setSuggestions(known);
      return;
    }
    const abort = new AbortController();
    const timer = window.setTimeout(() => {
      fetchSuggestions(engine, query, lang, abort.signal).then(
        (found) => {
          cache.current.set(query, found);
          setSuggestions(found);
        },
        (err) => {
          if (abort.signal.aborted) return;
          // The last text's list would read as this one's.
          setSuggestions(NONE);
          console.warn("Suggestions unavailable:", err);
        },
      );
    }, DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      abort.abort();
    };
  }, [engine, allowed, query, lang]);

  return { allowed, suggestions: query && allowed ? suggestions : NONE };
}
