/// <reference types="chrome" />
import { ENGINES_BY_REGION, FALLBACK_REGION, SUGGEST_ENGINES, type SuggestEngine } from "./suggestEngines";

/**
 * Search suggestions as on Chrome's new tab, from one of the engines Chrome offers in the user's country (the search
 * itself still goes to the browser's own engine, search.ts). Each engine is reached only once the user has let the
 * page reach it: an optional host permission, asked when it is chosen.
 */

/** As many as Chrome's new tab shows. */
const MAX_SUGGESTIONS = 8;

export const isSuggestEngine = (value: unknown): value is SuggestEngine =>
  typeof value === "string" && Object.hasOwn(SUGGEST_ENGINES, value);

/** Chrome's engines for a country (ISO 3166 code), or its list for countries it has none for. */
export const enginesFor = (region: string | undefined): SuggestEngine[] =>
  ENGINES_BY_REGION[region?.toUpperCase() ?? ""] ?? ENGINES_BY_REGION[FALLBACK_REGION];

const origins = (engine: SuggestEngine) => [SUGGEST_ENGINES[engine].permission];

const extension = typeof chrome !== "undefined" ? chrome.permissions : undefined;

/** Under `pnpm dev` (a plain page) no engine can be reached: its answers carry no CORS headers. */
export const canSuggest = extension !== undefined;

/** Whether the page may reach the engine. */
export const suggestAllowed = (engine: SuggestEngine): Promise<boolean> =>
  extension ? extension.contains({ origins: origins(engine) }) : Promise.resolve(false);

/** Asks the user to let the page reach the engine. The browser asks only from a click or a key: call it from one. */
export const allowSuggest = (engine: SuggestEngine): Promise<boolean> =>
  extension ? extension.request({ origins: origins(engine) }) : Promise.resolve(false);

const host = (pattern: string) => new URL(pattern.replaceAll("*", "")).host;

/** Gives back every engine's permission but `engine`'s: the setting is synced, a permission stays on its computer. */
export async function keepOnly(engine: SuggestEngine | null): Promise<void> {
  if (!extension) return;
  const ours = new Set(Object.values(SUGGEST_ENGINES).map(({ permission }) => host(permission)));
  const keep = engine && host(SUGGEST_ENGINES[engine].permission);
  const { origins: granted = [] } = await extension.getAll();
  const stale = granted.filter((pattern) => ours.has(host(pattern)) && host(pattern) !== keep);
  if (stale.length) await extension.remove({ origins: stale });
}

/** Calls `onChange` whenever the user grants or takes back a permission, here or in the browser's settings. */
export function onSuggestPermissions(onChange: () => void): () => void {
  if (!extension) return () => {};
  extension.onAdded.addListener(onChange);
  extension.onRemoved.addListener(onChange);
  return () => {
    extension.onAdded.removeListener(onChange);
    extension.onRemoved.removeListener(onChange);
  };
}

/** The engine's suggestions for `text` in `lang`, at most MAX_SUGGESTIONS, the typed text itself left out. */
export async function fetchSuggestions(
  engine: SuggestEngine,
  text: string,
  lang: string,
  signal: AbortSignal,
): Promise<string[]> {
  const url = SUGGEST_ENGINES[engine].url.replace("{q}", encodeURIComponent(text)).replaceAll("{lang}", lang);
  // Without cookies: an engine the user is signed in to doesn't learn who typed it.
  const response = await fetch(url, { signal, credentials: "omit" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  // Some engines answer in their country's older encoding (its Content-Type says which); text() would read UTF-8.
  const charset = /charset=([^;]+)/i.exec(response.headers.get("content-type") ?? "")?.[1]?.trim();
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset || "utf-8");
  } catch {
    decoder = new TextDecoder();
  }
  const body = decoder.decode(await response.arrayBuffer());
  // Bing answers a request it takes for a bot's with nothing (204).
  if (!body.trim()) return [];
  const data: unknown = JSON.parse(body);
  if (!Array.isArray(data) || !Array.isArray(data[1])) return [];
  // Google's also lists addresses (NAVIGATION): this is a search box.
  const types = (data[4] as { "google:suggesttype"?: string[] } | undefined)?.["google:suggesttype"];
  const typed = text.trim().toLowerCase();
  const seen = new Set<string>();
  const found: string[] = [];
  for (const [i, item] of (data[1] as unknown[]).entries()) {
    if (found.length === MAX_SUGGESTIONS) break;
    if (typeof item !== "string" || types?.[i] === "NAVIGATION") continue;
    const key = item.trim().toLowerCase();
    if (!key || key === typed || seen.has(key)) continue;
    seen.add(key);
    found.push(item.trim());
  }
  return found;
}
