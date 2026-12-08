import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

/**
 * The apps' `__WEATHER_SHAPE__` (vite `define`): a hash of WeatherData's source that tags a stored forecast, so a
 * changed shape drops it. LF-normalised, so a CRLF checkout (Windows autocrlf) hashes like a Linux one and the same
 * sources build the same bundle (AMO rebuilds the tab from them); resolved from this file, not the cwd.
 */
export const weatherShape = (): string =>
  JSON.stringify(
    createHash("sha256")
      .update(readFileSync(new URL("./src/types.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n"))
      .digest("hex")
      .slice(0, 12),
  );
