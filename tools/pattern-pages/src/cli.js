#!/usr/bin/env node
/**
 * pattern-pages — XML + pattern.toml → static HTML site for GitHub Pages.
 *
 * Usage:
 *   node cli.js --root <pattern-repo> [--out site] [--toml pattern.toml]
 */
import fs from "node:fs";
import path from "node:path";
import { parse as parseToml } from "smol-toml";
import { XMLParser } from "fast-xml-parser";
import { renderSite } from "./render.js";

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const root = path.resolve(arg("--root", process.cwd()));
const outDir = path.resolve(root, arg("--out", "site"));
const tomlName = arg("--toml", "pattern.toml");
const tomlPath = path.join(root, tomlName);

if (!fs.existsSync(tomlPath)) {
  console.error(`Missing ${tomlPath}`);
  process.exit(1);
}

const meta = parseToml(fs.readFileSync(tomlPath, "utf8"));
const contentRef = meta.content_ref || meta.contentRef;
if (!contentRef) {
  console.error("pattern.toml must set content_ref");
  process.exit(1);
}

const xmlPath = path.join(root, contentRef);
if (!fs.existsSync(xmlPath)) {
  console.error(`Missing content file: ${xmlPath}`);
  process.exit(1);
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  isArray: (name) =>
    [
      "Stakeholder",
      "Concern",
      "Aspect",
      "Perspective",
      "Viewpoint",
      "View",
      "ViewComponent",
      "ModelKind",
      "Correspondence",
      "ArchitectureRationale",
      "RelatedPattern",
      "Provision",
      "Definition",
      "Source",
      "ViewMethod",
      "ConcernRef",
      "StakeholderRef",
      "From",
      "To",
      "Affects",
    ].includes(name),
});

const xmlObj = parser.parse(fs.readFileSync(xmlPath, "utf8"));
const htmlFiles = renderSite(meta, xmlObj, { contentRef });

fs.mkdirSync(outDir, { recursive: true });
for (const [rel, html] of Object.entries(htmlFiles)) {
  const dest = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html, "utf8");
}

console.log(`Wrote ${Object.keys(htmlFiles).length} file(s) to ${outDir}`);
