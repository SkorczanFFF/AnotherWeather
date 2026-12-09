/// <reference types="chrome" />
/** The extension's name and version (public/manifest.json); none under `pnpm dev`, a plain page. */
export const extension: { name: string; version: string } | undefined =
  typeof chrome !== "undefined" ? chrome.runtime?.getManifest?.() : undefined;
