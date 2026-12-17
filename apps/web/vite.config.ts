import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { thirdPartyLicences } from "../../packages/ui/licences.ts";
import { skyScript } from "../../packages/ui/skyScript.ts";
import { weatherShape } from "../../packages/weather/shape.ts";

export default defineConfig({
  plugins: [
    react(),
    skyScript(),
    thirdPartyLicences([{ name: "Tabler Icons: the coffee cup", identifier: "MIT", file: "tabler-icons.txt" }]),
  ],
  define: { __WEATHER_SHAPE__: weatherShape() },
  server: {
    port: 5173,
    strictPort: true,
    open: true,
  },
  build: {
    outDir: "build",
    sourcemap: true,
    // The app and its privacy page (/privacy/), one build.
    rolldownOptions: {
      input: {
        app: fileURLToPath(new URL("./index.html", import.meta.url)),
        privacy: fileURLToPath(new URL("./privacy/index.html", import.meta.url)),
      },
    },
  },
});
