import type { Plugin } from "vite";

/** Leaves the fonts' WOFF copies out of the build: every browser the apps support reads WOFF2, listed first. */
export function woff2Only(): Plugin {
  return {
    name: "aw-woff2-only",
    enforce: "pre",
    transform: {
      filter: { id: /@fontsource.+\.css$/ },
      handler: (css) => ({ code: css.replace(/, url\([^)]+\.woff\) format\('woff'\)/g, ""), map: null }),
    },
  };
}
