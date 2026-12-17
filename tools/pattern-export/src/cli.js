#!/usr/bin/env node
/**
 * pattern-export — validate / project canonical pattern JSON.
 *
 * Usage:
 *   node src/cli.js validate --in pattern.json
 *   node src/cli.js xml --in pattern.json [--out pattern.xml]
 *   node src/cli.js reqif --in pattern.json [--out pattern.reqif]
 */
import fs from "node:fs";
import path from "node:path";
import { loadAndValidate, createValidator } from "./validate.js";
import { toXml } from "./to-xml.js";
import { toReqif } from "./to-reqif.js";

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const cmd = process.argv[2];
const inPath = path.resolve(arg("--in", "pattern.json"));
const schemaLocation = arg("--schema-location", undefined);

if (!cmd || !["validate", "xml", "reqif"].includes(cmd)) {
  console.error(`Usage: pattern-export <validate|xml|reqif> --in <file.json> [--out <file>]`);
  process.exit(1);
}

if (!fs.existsSync(inPath)) {
  console.error(`Missing ${inPath}`);
  process.exit(1);
}

const ajv = createValidator();
const { doc, ok, errors } = loadAndValidate(inPath, ajv);

if (!ok) {
  console.error(`JSON Schema validation failed for ${inPath}`);
  for (const e of errors) {
    console.error(`  ${e.instancePath || "/"} ${e.message}`);
  }
  process.exit(1);
}

if (cmd === "validate") {
  console.log(`OK ${inPath} (${doc.documentType})`);
  process.exit(0);
}

if (cmd === "xml") {
  const defaultOut =
    doc.documentType === "Viewpoint"
      ? "viewpoint.xml"
      : doc.documentType === "View"
        ? "view.xml"
        : "pattern.xml";
  const outPath = path.resolve(arg("--out", defaultOut));
  const xml = toXml(doc, schemaLocation ? { schemaLocation } : {});
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, xml, "utf8");
  console.log(`Wrote ${outPath}`);
  process.exit(0);
}

if (cmd === "reqif") {
  const outPath = path.resolve(arg("--out", "pattern.reqif"));
  const reqif = toReqif(doc);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, reqif, "utf8");
  console.log(`Wrote ${outPath}`);
  process.exit(0);
}
