// The store's package: build/ without its source maps, as yet-another-weather-tab-<version>.zip beside it.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const app = dirname(dirname(fileURLToPath(import.meta.url)));
const build = join(app, "build");
const { version } = JSON.parse(readFileSync(join(build, "manifest.json"), "utf8"));
const files = readdirSync(build, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && !f.name.endsWith(".map"))
  .map((f) => relative(build, join(f.parentPath, f.name)).replaceAll("\\", "/"))
  .sort();

const local = [];
const central = [];
let offset = 0;
for (const name of files) {
  const data = readFileSync(join(build, name));
  const packed = deflateRawSync(data, { level: 9 });
  const path = Buffer.from(name);
  // Zip 2.0, UTF-8 names, deflate, and one fixed date (1980-01-01): the same build packs the same bytes.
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

const out = join(app, `yet-another-weather-tab-${version}.zip`);
const zip = Buffer.concat([...local, directory, end]);
writeFileSync(out, zip);
console.log(`${relative(process.cwd(), out)}: ${files.length} files, ${Math.round(zip.length / 1024)} kB`);
