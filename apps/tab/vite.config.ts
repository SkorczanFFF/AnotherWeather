import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { thirdPartyLicences } from "../../packages/ui/licences.ts";
import { skyScript } from "../../packages/ui/skyScript.ts";
import { woff2Only } from "../../packages/ui/woff2Only.ts";
import { weatherShape } from "../../packages/weather/shape.ts";

// Name and version from the manifest: under `pnpm dev` there is no extension to ask.
const { name, version } = JSON.parse(readFileSync(new URL("./public/manifest.json", import.meta.url), "utf8"));

/** Firefox's keys: the add-on's id, fixed for good, and the data it sends, which AMO asks of new add-ons (Firefox 140). */
const GECKO = {
  id: "not-another-weather-tab@skorczanfff",
  strict_min_version: "140.0",
  data_collection_permissions: { required: ["locationInfo"], optional: ["searchTerms"] },
};

/** build/firefox: Chrome's build with Firefox's manifest, as each browser warns of the other's keys. */
function firefoxBuild(): Plugin {
  let root = "";
  return {
    name: "aw-firefox-build",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    closeBundle() {
      const chrome = resolve(root, "build/chrome");
      const firefox = resolve(root, "build/firefox");
      rmSync(firefox, { recursive: true, force: true });
      // Chrome's logo, the tab's icon in Chrome alone (platform/favicon.ts).
      cpSync(chrome, firefox, { recursive: true, filter: (path) => basename(path) !== "favicon.svg" });
      const manifest = JSON.parse(readFileSync(join(chrome, "manifest.json"), "utf8"));
      delete manifest.minimum_chrome_version;
      manifest.browser_specific_settings = { gecko: GECKO };
      writeFileSync(join(firefox, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    },
  };
}

export default defineConfig({
  // Relative URLs: the extension serves the build from chrome-extension://<id>/ (moz-extension:// in Firefox).
  base: "./",
  plugins: [
    react(),
    skyScript(),
    woff2Only(),
    thirdPartyLicences([{ name: "Tabler Icons: the coffee cup", identifier: "MIT", file: "tabler-icons.txt" }]),
    firefoxBuild(),
  ],
  define: { __WEATHER_SHAPE__: weatherShape(), __EXTENSION__: JSON.stringify({ name, version }) },
  server: {
    port: 5174,
    strictPort: true,
    open: true,
  },
  build: {
    outDir: "build/chrome",
    sourcemap: true,
  },
});
