import { existsSync, readFileSync } from "node:fs";
import type { Plugin } from "vite";

/** One package as Vite's build.license writes it in JSON. */
interface Licence {
  name: string;
  version: string;
  identifier?: string;
  text?: string;
}

const JSON_FILE = "third-party-licences.json";

/** Third-party code an app carries copied into its own source, not from a package: its licence is licences/<file>. */
export interface Copied {
  name: string;
  identifier: string;
  file: string;
}

/**
 * The build's third-party licences as third-party-licences.md: MIT, BSD and the fonts' OFL ask for their notice in every
 * copy, and minifying drops it. Vite reads each package's licence file; one that publishes none needs licences/<name>.txt.
 */
export function thirdPartyLicences(copied: Copied[] = []): Plugin {
  return {
    name: "aw-third-party-licences",
    config: () => ({ build: { license: { fileName: JSON_FILE } } }),
    generateBundle: {
      // After Vite's own licence plugin, which emits the JSON.
      order: "post",
      handler(_, bundle) {
        const json = bundle[JSON_FILE];
        if (json?.type !== "asset") return;
        delete bundle[JSON_FILE];
        const sections = (JSON.parse(String(json.source)) as Licence[]).map(({ name, version, identifier, text }) => {
          const file = `${name.replace("/", "+")}.txt`;
          const own = new URL(`./licences/${file}`, import.meta.url);
          if (text && existsSync(own))
            this.warn(`${name} publishes its licence now: delete packages/ui/licences/${file}`);
          // LF throughout: some packages publish CRLF, and a checkout's line endings mustn't change the build's bytes.
          const body = (text ?? (existsSync(own) ? readFileSync(own, "utf8") : "")).replace(/\r\n/g, "\n").trim();
          if (!body) this.error(`${name} ${version} publishes no licence text: add it as packages/ui/licences/${file}`);
          return `## ${name} ${version}${identifier ? ` (${identifier})` : ""}\n\n${body}\n`;
        });
        for (const { name, identifier, file } of copied) {
          const body = readFileSync(new URL(`./licences/${file}`, import.meta.url), "utf8")
            .replace(/\r\n/g, "\n")
            .trim();
          sections.push(`## ${name} (${identifier})\n\n${body}\n`);
        }
        this.emitFile({
          type: "asset",
          fileName: "third-party-licences.md",
          source: `# Third-party licences\n\nThe third-party code in this build and its licences.\n\n${sections.join("\n")}`,
        });
      },
    },
  };
}
