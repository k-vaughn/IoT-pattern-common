#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseToml } from "smol-toml";
import { resolveCatalogEntry } from "./resolve-entry.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const registryRoot = path.resolve(__dirname, "..");
const monorepoRoot = path.resolve(registryRoot, "..");
const catalogRoot = path.join(registryRoot, "catalog");
const outDir = path.join(registryRoot, "src", "data");
const outFile = path.join(outDir, "catalog.json");

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) return walk(p);
    if (name.endsWith(".toml")) return [p];
    return [];
  });
}

const files = [...walk(path.join(catalogRoot, "patterns")), ...walk(path.join(catalogRoot, "schemas"))];

const entries = [];
for (const file of files) {
  const pointer = parseToml(fs.readFileSync(file, "utf8"));
  const rel = path.relative(catalogRoot, file).replaceAll("\\", "/");
  const data = await resolveCatalogEntry(pointer, {
    monorepoRoot,
    catalogFile: rel,
  });
  entries.push({
    ...data,
    last_updated: data.last_updated != null ? String(data.last_updated) : undefined,
    _catalog_path: rel,
  });
}

const ids = new Map();
const purls = new Map();
const errors = [];
for (const e of entries) {
  const key = `${e.id}@${e.version}`;
  if (ids.has(key)) errors.push(`Duplicate id+version: ${key}`);
  ids.set(key, e);
  if (e.purl) {
    if (purls.has(e.purl)) errors.push(`Duplicate purl: ${e.purl}`);
    purls.set(e.purl, e);
  }
  try {
    // eslint-disable-next-line no-new
    new URL(e.purl);
  } catch {
    errors.push(`Invalid purl (not absolute URI): ${e.id} → ${e.purl}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const byPurl = Object.fromEntries([...purls.entries()].map(([k, v]) => [k, `${v.id}@${v.version}`]));

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  outFile,
  JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      count: entries.length,
      entries: entries.sort((a, b) => a.name.localeCompare(b.name)),
      by_purl: byPurl,
    },
    null,
    2
  )
);
console.log(`Wrote ${entries.length} catalog entries to ${outFile}`);
