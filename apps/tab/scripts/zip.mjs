// The stores' packages, built from HEAD in a checkout of its own: this one's CRLF would reach the files Vite copies
// (the manifest, _locales, index.html, sky.js), and AMO's reviewers rebuild from the repository's LF. Beside this app:
// not-another-weather-tab-<version>-chrome.zip (the Chrome Web Store, Edge Add-ons), -firefox.zip (AMO), each without
// its source maps, and -source.zip (HEAD's sources, which AMO asks for with a bundled add-on).
import { execFileSync, execSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const app = dirname(dirname(fileURLToPath(import.meta.url)));
// From the repository's root: run in a folder, git archive packs that folder alone.
const git = (...args) =>
  execFileSync("git", ["-c", "safe.directory=*", ...args], { cwd: join(app, "../.."), encoding: "utf8" });

// tsc -b rewrites the tracked tsbuildinfo files on every build.
const changed = git("status", "--porcelain", "--untracked-files=no")
  .split("\n")
  .filter((line) => line && !line.endsWith(".tsbuildinfo"));
if (changed.length) {
  console.error(`Commit first: the packages are built from HEAD.\n${changed.join("\n")}`);
  process.exit(1);
}

/** dir without its source maps as a zip: the same files pack the same bytes. */
function pack(dir, out) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !f.name.endsWith(".map"))
    .map((f) => relative(dir, join(f.parentPath, f.name)).replaceAll("\\", "/"))
    .sort();

  const local = [];
  const central = [];
  let offset = 0;
  for (const name of files) {
    const data = readFileSync(join(dir, name));
    const packed = deflateRawSync(data, { level: 9 });
    const path = Buffer.from(name);
    // Zip 2.0, UTF-8 names, deflate, and one fixed date (1980-01-01).
    const fields = (b, at) => {
      b.writeUInt16LE(20, at);
      b.writeUInt16LE(0x800, at + 2);
      b.writeUInt16LE(8, at + 4);
      b.writeUInt16LE(0x21, at + 8);
      b.writeUInt32LE(crc32(data), at + 10);
      b.writeUInt32LE(packed.length, at + 14);
      b.writeUInt32LE(data.length, at + 18);
      b.writeUInt16LE(path.length, at + 22);
    };
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    fields(head, 4);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    fields(entry, 6);
    entry.writeUInt32LE(offset, 42);
    local.push(head, path, packed);
    central.push(entry, path);
    offset += head.length + path.length + packed.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);

  const zip = Buffer.concat([...local, directory, end]);
  writeFileSync(out, zip);
  console.log(`${relative(process.cwd(), out)}: ${files.length} files, ${Math.round(zip.length / 1024)} kB`);
}

// The repository's LF: core.autocrlf writes CRLF into a checkout and into an archive alike.
const lf = ["-c", "core.autocrlf=false"];
const tree = mkdtempSync(join(tmpdir(), "not-another-weather-tab-"));
try {
  git(...lf, "worktree", "add", "--detach", "--quiet", tree, "HEAD");
  for (const command of ["pnpm install --frozen-lockfile", "pnpm build:tab"]) {
    execSync(command, { cwd: tree, stdio: "inherit" });
  }
  const build = join(tree, "apps/tab/build");
  const { version } = JSON.parse(readFileSync(join(build, "chrome/manifest.json"), "utf8"));
  const name = `not-another-weather-tab-${version}`;
  console.log(`\nFrom ${git("rev-parse", "--short", "HEAD").trim()}:`);
  for (const browser of ["chrome", "firefox"]) pack(join(build, browser), join(app, `${name}-${browser}.zip`));
  const source = join(app, `${name}-source.zip`);
  git(...lf, "archive", "--format=zip", "--output", source, "HEAD");
  console.log(relative(process.cwd(), source));
} finally {
  // Node unlinks pnpm's junctions without following them.
  rmSync(tree, { recursive: true, force: true, maxRetries: 3 });
  git("worktree", "prune");
}
