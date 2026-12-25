// Packs PostgreSQL (PGlite) for the engineering lab. GitHub Pages doesn't compress these
// files itself, so they are compressed here and unpacked by the lab's worker thread.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const from = "node_modules/@electric-sql/pglite";
const { version } = JSON.parse(readFileSync(`${from}/package.json`, "utf8"));
const to = `public/postgres/${version}`;
const files = ["pglite.wasm", "initdb.wasm", "pglite.data"];

if (!files.every((file) => existsSync(`${to}/${file}.bin`))) {
  mkdirSync(to, { recursive: true });
  const sizes = files.map((file) => {
    const packed = gzipSync(readFileSync(`${from}/dist/${file}`), { level: 9 });
    writeFileSync(`${to}/${file}.bin`, packed);
    return packed.length;
  });
  const total = sizes.reduce((a, b) => a + b);
  writeFileSync("src/lab/browser/postgres.json", JSON.stringify({ version, bytes: total }) + "\n");
  console.log(`Packed PostgreSQL ${version}: ${(total / 1e6).toFixed(1)} MB`);
}
