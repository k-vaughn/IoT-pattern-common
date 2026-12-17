#!/usr/bin/env node
/**
 * pattern-pages — pattern.json (or legacy XML) + pattern.toml → static HTML site.
 *
 * Usage:
 *   node cli.js --root <pattern-repo> [--out site] [--toml pattern.toml]
 */
import fs from "node:fs";
import path from "node:path";
import { parse as parseToml } from "smol-toml";
import { loadContent } from "./load-content.js";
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

const contentPath = path.join(root, contentRef);
if (!fs.existsSync(contentPath)) {
  console.error(`Missing content file: ${contentPath}`);
  process.exit(1);
}

const { sourceKind, xmlObj } = loadContent(contentPath);
const htmlFiles = renderSite(meta, xmlObj, { contentRef, sourceKind });

fs.mkdirSync(outDir, { recursive: true });
for (const [rel, html] of Object.entries(htmlFiles)) {
  const dest = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html, "utf8");
}

console.log(
  `Wrote ${Object.keys(htmlFiles).length} file(s) to ${outDir} (from ${sourceKind})`
);
