import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { thirdPartyLicences } from "../../packages/ui/licences.ts";
import { skyScript } from "../../packages/ui/skyScript.ts";
import { weatherShape } from "../../packages/weather/shape.ts";

// The About tab's name and version, from the manifest: under `pnpm dev` there is no extension to ask.
const { name, version } = JSON.parse(readFileSync(new URL("./public/manifest.json", import.meta.url), "utf8"));

export default defineConfig({
  // Relative URLs: the extension serves the build from chrome-extension://<id>/.
  base: "./",
  plugins: [react(), skyScript(), thirdPartyLicences()],
  define: { __WEATHER_SHAPE__: weatherShape(), __EXTENSION__: JSON.stringify({ name, version }) },
  server: {
    port: 5174,
    strictPort: true,
    open: true,
  },
  build: {
    outDir: "build",
    sourcemap: true,
  },
});
