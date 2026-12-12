import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { thirdPartyLicences } from "../../packages/ui/licences.ts";
import { skyScript } from "../../packages/ui/skyScript.ts";
import { weatherShape } from "../../packages/weather/shape.ts";

export default defineConfig({
  // Relative URLs: the extension serves the build from chrome-extension://<id>/.
  base: "./",
  plugins: [react(), skyScript(), thirdPartyLicences()],
  define: { __WEATHER_SHAPE__: weatherShape() },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "build",
    sourcemap: true,
  },
});
