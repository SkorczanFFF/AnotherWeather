/// <reference types="chrome" />
/** The extension's version (public/manifest.json); none under `pnpm dev`, a plain page. */
export const extensionVersion: string | undefined =
  typeof chrome !== "undefined" ? chrome.runtime?.getManifest?.().version : undefined;
