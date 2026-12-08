import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative URLs: the extension serves the build from chrome-extension://<id>/.
  base: "./",
  plugins: [react()],
  // Tags the weather cache with WeatherData's source: a changed shape drops the old cache,
  // and the same sources build the same bundle (AMO rebuilds it from them): LF-normalised, so a
  // checkout with CRLF (Windows autocrlf) hashes like a Linux one; resolved from this file, not the cwd.
  define: {
    __WEATHER_SHAPE__: JSON.stringify(
      createHash("sha256")
        .update(
          readFileSync(new URL("../../packages/scene/src/weather/types.ts", import.meta.url), "utf8").replace(
            /\r\n/g,
            "\n",
          ),
        )
        .digest("hex")
        .slice(0, 12),
    ),
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "build",
    sourcemap: true,
  },
});
