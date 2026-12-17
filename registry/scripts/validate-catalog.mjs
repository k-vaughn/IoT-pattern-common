#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseToml } from "smol-toml";
import { Ajv2020 } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const schema = JSON.parse(fs.readFileSync(path.join(root, "catalog", "meta.schema.json"), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) return walk(p);
    return name.endsWith(".toml") ? [p] : [];
  });
}

const files = walk(path.join(root, "catalog"));
const entries = [];
let failed = false;

for (const file of files) {
  const data = parseToml(fs.readFileSync(file, "utf8"));
  // Dates from smol-toml may be Date objects
  const normalized = {
    ...data,
    last_updated:
      data.last_updated instanceof Date
        ? data.last_updated.toISOString().slice(0, 10)
        : data.last_updated,
  };
  const ok = validate(normalized);
  if (!ok) {
    failed = true;
    console.error(`Schema errors in ${path.relative(root, file)}:`);
    for (const err of validate.errors || []) {
      console.error(`  ${err.instancePath || "/"} ${err.message}`);
    }
  }
  entries.push(normalized);
}

const purlIndex = new Map(entries.filter((e) => e.purl).map((e) => [e.purl, e]));
for (const e of entries) {
  for (const rel of [
    ...(e.conforms_to || []),
    ...(e.related || []),
    ...(e.specializes || []),
  ]) {
    if (!rel.purl) continue;
    if (!purlIndex.has(rel.purl)) {
      console.warn(`Note: ${e.id} references external/unregistered purl ${rel.purl}`);
    }
  }
}

if (failed) process.exit(1);
console.log(`Validated ${files.length} catalog TOML file(s).`);
