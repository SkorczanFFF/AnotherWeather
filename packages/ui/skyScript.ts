import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

/**
 * Both apps' start script (sky.js: the last sky, its light and each region's ink, before the first paint), served and
 * built from this package and put in <head> as a file, never inline: an extension's CSP runs only files.
 */
export function skyScript(): Plugin {
  const read = () => readFileSync(new URL("./sky.js", import.meta.url), "utf8");
  let base = "/";
  return {
    name: "aw-sky-script",
    configResolved(config) {
      base = config.base;
    },
    configureServer(server) {
      server.middlewares.use("/sky.js", (_req, res) => {
        res.setHeader("Content-Type", "text/javascript");
        res.end(read());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sky.js", source: read() });
    },
    // After Vite's own pass over the page, which would try to bundle a classic script.
    transformIndexHtml: {
      order: "post",
      handler: () => [{ tag: "script", attrs: { src: `${base}sky.js` }, injectTo: "head" }],
    },
  };
}
