/// <reference types="chrome" />
import {
  ENGINES_BY_REGION,
  FALLBACK_REGION,
  SUGGEST_ENGINES,
  type SuggestEngine,
  type SuggestEngineInfo,
} from "./suggestEngines";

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

/** The language's likeliest locale, as Qwant takes it: "pl" → "pl_PL", "pt-BR" → "pt_BR". */
const localeOf = (lang: string): string => {
  const { language, region } = new Intl.Locale(lang).maximize();
  // A region of countries (Latin America, es-419) isn't a locale Qwant takes: the language's own country instead.
  const country = region && /^\d+$/.test(region) ? new Intl.Locale(language).maximize().region : region;
  return country ? `${language}_${country}` : language;
};

/** The suggestions in an engine's answer, in its order, with Google's addresses (NAVIGATION) left out: a search box. */
const listed = (data: unknown, format: SuggestEngineInfo["format"]): unknown[] => {
  if (format === "qwant") {
    const items = (data as { data?: { items?: { value?: unknown }[] } } | null)?.data?.items;
    return Array.isArray(items) ? items.map((item) => item?.value) : [];
  }
  if (!Array.isArray(data) || !Array.isArray(data[1])) return [];
  const types = (data[4] as { "google:suggesttype"?: string[] } | undefined)?.["google:suggesttype"];
  return (data[1] as unknown[]).filter((_, i) => types?.[i] !== "NAVIGATION");
};

/** The engine's suggestions for `text` in `lang`, at most MAX_SUGGESTIONS, the typed text itself left out. */
export async function fetchSuggestions(
  engine: SuggestEngine,
  text: string,
  lang: string,
  signal: AbortSignal,
): Promise<string[]> {
  const info: SuggestEngineInfo = SUGGEST_ENGINES[engine];
  const url = info.url
    .replace("{q}", encodeURIComponent(text))
    .replaceAll("{lang}", lang)
    .replaceAll("{locale}", localeOf(lang));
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
  const typed = text.trim().toLowerCase();
  const seen = new Set<string>();
  const found: string[] = [];
  for (const item of listed(JSON.parse(body), info.format)) {
    if (found.length === MAX_SUGGESTIONS) break;
    if (typeof item !== "string") continue;
    const key = item.trim().toLowerCase();
    if (!key || key === typed || seen.has(key)) continue;
    seen.add(key);
    found.push(item.trim());
  }
  return found;
}
