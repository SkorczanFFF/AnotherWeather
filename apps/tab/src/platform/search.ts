/// <reference types="chrome" />
import { isBrand } from "./brand";
import { searchUrl } from "./google";

/**
 * Web search with the browser's default engine. The Chrome Web Store requires a new-tab
 * search box to go through chrome.search, so no engine is hard-coded; under `pnpm dev`
 * (no extension APIs) a plain Google link stands in.
 */

const extension = typeof chrome !== "undefined" ? chrome.search : undefined;
const tabs = typeof chrome !== "undefined" ? chrome.tabs : undefined;

export function searchWeb(text: string): void {
  if (extension) {
    extension.query({ text, disposition: "CURRENT_TAB" }).catch((err) => console.error("Search failed:", err));
    return;
  }
  window.location.assign(searchUrl(text));
}

/** Whether the browser's own default engine is Google: Edge's is Bing, Brave's Brave Search. */
export const googleByDefault = !isBrand("Microsoft Edge") && !isBrand("Brave");

/** Under `pnpm dev` a plain page can't open the browser's settings. */
export const canOpenEngineSettings = tabs !== undefined;

/** Chrome's search engine settings, in this tab: the engine chosen there is the one the box searches with. A link
 * can't open a chrome:// page. */
export function openEngineSettings(): void {
  tabs?.update({ url: "chrome://settings/search" }).catch((err) => console.error("Settings not opened:", err));
}
