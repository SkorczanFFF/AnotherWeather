// Writes src/platform/suggestEngines.ts and the manifest's optional_host_permissions from Chromium's search engine data:
// the engines Chrome offers in each country, keeping those whose suggestions answer in a format we read (OpenSearch, Qwant's).
// `pnpm suggest-engines` in apps/tab, then `pnpm fix`.
import { readFileSync, writeFileSync } from "node:fs";

const DATA = "https://chromium.googlesource.com/external/search_engines_data/+/refs/heads/main/definitions/";
const OUT = new URL("../src/platform/suggestEngines.ts", import.meta.url);
const MANIFEST = new URL("../public/manifest.json", import.meta.url);
/** A query every engine has suggestions for. */
const PROBE = "weather";
const FALLBACK_REGION = "US";

const json = async (file) => {
  const response = await fetch(`${DATA}${file}?format=TEXT`);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  const text = Buffer.from(await response.text(), "base64").toString("utf8");
  return JSON.parse(text.replace(/^\s*\/\/.*$/gm, ""));
};

/** Chrome's template with its own placeholders resolved: the query as {q}, the page's language as {lang} (or as a
 * locale, {locale}: "pl_PL"). */
function template(id, url) {
  // Google's is all of Chrome's own parameters; its plain form is the one Chrome answers with.
  if (id === "google") return "https://www.google.com/complete/search?client=chrome&hl={lang}&q={q}";
  // Chrome's asks without a locale, and Qwant then suggests in English.
  if (id === "qwant") return "https://api.qwant.com/api/suggest/?q={q}&locale={locale}";
  const parsed = new URL(url.replace("{searchTerms}", "QUERY"));
  const params = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(parsed.search.replace(/&?\{google:[^}]+\}/g, ""))) {
    if (value.startsWith("{google:")) continue;
    // Brave's rich answers are objects, not strings.
    if (key.startsWith("rich")) continue;
    params.set(key, value);
  }
  const query = [...params]
    .map(
      ([k, v]) =>
        `${k}=${v === "QUERY" ? "{q}" : v === "{language}" ? "{lang}" : /^\{(in|out)putEncoding\}$/.test(v) ? "UTF-8" : v}`,
    )
    .join("&");
  return `${parsed.origin}${parsed.pathname}${query ? `?${query}` : ""}`;
}

/** The suggestions in an answer, and its format: OpenSearch ([query, [suggestion, …], …]) or Qwant's
 * ({ data: { items: [{ value }, …] } }). */
const suggestions = (body) => {
  const data = JSON.parse(body);
  if (Array.isArray(data) && Array.isArray(data[1]) && data[1].every((s) => typeof s === "string"))
    return { format: "opensearch", list: data[1] };
  const items = data?.data?.items;
  if (Array.isArray(items) && items.every((item) => typeof item?.value === "string"))
    return { format: "qwant", list: items.map((item) => item.value) };
  throw new Error("neither OpenSearch nor Qwant JSON");
};

/** Asked as a browser would; a rate limit is waited out a few times. */
async function probe(url) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36",
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status !== 429 || attempt === 3) return response;
    await new Promise((r) => setTimeout(r, 5_000 * (attempt + 1)));
  }
}

const engines = (await json("prepopulated_engines.json")).elements;
const regions = (await json("regional_settings.json")).elements;
const used = new Set(Object.values(regions).flatMap((r) => r.search_engines.map((id) => id.replace(/^&/, ""))));

const kept = {};
for (const id of [...used].sort()) {
  const engine = engines[id];
  if (!engine?.suggest_url) {
    console.log(`- ${id}: no suggestions`);
    continue;
  }
  let url = engine.suggest_url;
  try {
    url = template(id, engine.suggest_url);
    const response = await probe(
      url
        .replace("{q}", PROBE)
        .replace(/\{lang\}/g, "en")
        .replace(/\{locale\}/g, "en_US"),
    );
    const body = response.ok ? await response.text() : "";
    // A limit on this script's requests, or nothing for what looks like a bot (Bing's 204): kept, unread, as OpenSearch.
    let format = "opensearch";
    if (response.status === 429 || (response.ok && !body.trim()))
      console.log(`? ${id}: no answer here, kept unverified`);
    else if (!response.ok) throw new Error(`HTTP ${response.status}`);
    else {
      const found = suggestions(body);
      format = found.format;
      console.log(`+ ${id}: ${found.list.length} for "${PROBE}" (${format})`);
    }
    // The address alone, asked for once the engine is chosen (the manifest's optional_host_permissions).
    kept[id] = {
      name: engine.name,
      url,
      permission: `${url.split("?")[0]}*`,
      ...(format !== "opensearch" && { format }),
    };
  } catch (err) {
    console.log(`- ${id}: ${err.message} (${url})`);
  }
}

const byRegion = {};
for (const [region, { search_engines }] of Object.entries(regions).sort(([a], [b]) => a.localeCompare(b))) {
  const ids = search_engines.map((id) => id.replace(/^&/, "")).filter((id) => kept[id]);
  if (ids.length) byRegion[region] = ids;
}

const ts = `// Generated by scripts/suggest-engines.mjs from Chromium's search engine data; run it again to update.

/** The search engines Chrome offers whose suggestions we read: {q} the query, {lang} the page's language, {locale} it as
 * a locale ("pl_PL"); OpenSearch JSON unless \`format\` names another. */
export const SUGGEST_ENGINES = ${JSON.stringify(kept, null, 2)} as const satisfies Record<string, SuggestEngineInfo>;

export interface SuggestEngineInfo {
  name: string;
  url: string;
  permission: string;
  format?: "qwant";
}

export type SuggestEngine = keyof typeof SUGGEST_ENGINES;

/** Chrome's engines for each country, in Chrome's order. */
export const ENGINES_BY_REGION: Record<string, SuggestEngine[]> = ${JSON.stringify(byRegion)};

/** For a country Chrome has no list for. */
export const FALLBACK_REGION = ${JSON.stringify(FALLBACK_REGION)};
`;
// A chosen engine that goes is no longer a valid setting: its users are offered suggestions again.
const before = readFileSync(OUT, "utf8");
const gone = [...before.matchAll(/^ {2}"?([a-z0-9_]+)"?: \{$/gm)].map(([, id]) => id).filter((id) => !kept[id]);
if (gone.length)
  console.warn(`\n!!! Dropped since the last run: ${gone.join(", ")}. Run again, or check them by hand.\n`);
writeFileSync(OUT, ts);

const patterns = [...new Set(Object.values(kept).map(({ permission }) => permission))].sort();
const entry = `"optional_host_permissions": ${JSON.stringify(patterns)}`;
const manifest = readFileSync(MANIFEST, "utf8");
writeFileSync(
  MANIFEST,
  manifest.includes('"optional_host_permissions"')
    ? manifest.replace(/"optional_host_permissions": \[[^\]]*\]/, entry)
    : manifest.replace(/("permissions": \[[^\]]*\],)/, `$1\n  ${entry},`),
);
console.log(`${Object.keys(kept).length} engines, ${Object.keys(byRegion).length} regions`);
