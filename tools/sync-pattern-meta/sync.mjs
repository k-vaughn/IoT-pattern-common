#!/usr/bin/env node
/**
 * Generate pattern.toml from:
 *   - authoritative pattern.json (or legacy XML) — Identification / Status / Context / Content
 *   - registry.toml (URLs, keywords, related, approval, conforms_to, …)
 *
 * Usage:
 *   node sync.mjs --root <pattern-repo>
 *   node sync.mjs --root <pattern-repo> --check   # exit 1 if pattern.toml would change
 */
import fs from "node:fs";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";
import { parse as parseToml } from "smol-toml";

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const root = path.resolve(arg("--root", process.cwd()));
const checkOnly = process.argv.includes("--check");
const registryPath = path.join(root, arg("--registry", "registry.toml"));
const outPath = path.join(root, arg("--out", "pattern.toml"));

if (!fs.existsSync(registryPath)) {
  console.error(`Missing ${registryPath}`);
  process.exit(1);
}

const registry = parseToml(fs.readFileSync(registryPath, "utf8"));
const contentRef = registry.content_ref || "pattern.json";
const contentPath = path.join(root, contentRef);
if (!fs.existsSync(contentPath)) {
  console.error(`Missing content file: ${contentPath}`);
  process.exit(1);
}

function text(node) {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (typeof node === "object" && node["#text"] != null) return String(node["#text"]);
  return "";
}

function loadFromJson(filePath) {
  const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const idn = doc.identification || {};
  const status = doc.status || {};
  const ctx = doc.context || {};
  const content = doc.content || {};
  return {
    name: idn.name || "",
    purl: idn.purl || "",
    version: idn.version || "",
    maturity: status.maturity || "",
    lastUpdated: status.lastUpdated || "",
    originatingDomain: ctx.originatingDomain || "",
    generalPurpose: ctx.generalPurpose || "",
    entityOfInterest: ctx.entityOfInterest || "",
    environment: ctx.environment || "",
    patternType: content.patternType || "",
    description: content.description || doc.overview || "",
  };
}

function loadFromXml(filePath) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    textNodeName: "#text",
    trimValues: true,
  });
  const doc = parser.parse(fs.readFileSync(filePath, "utf8"));
  const rootEl = Object.entries(doc).find(([k]) => k !== "?xml")?.[1] || {};
  const idn = rootEl.Identification || {};
  const status = rootEl.Status || {};
  const ctx = rootEl.Context || {};
  const content = rootEl.Content || {};
  return {
    name: text(idn.Name),
    purl: text(idn.PURL),
    version: text(idn.Version),
    maturity: text(status.Maturity),
    lastUpdated: text(status.LastUpdated),
    originatingDomain: text(ctx.OriginatingDomain),
    generalPurpose: text(ctx.GeneralPurpose),
    entityOfInterest: text(ctx.EntityOfInterest),
    environment: text(ctx.Environment),
    patternType: text(content.PatternType),
    description: text(content.Description) || text(rootEl.Overview),
  };
}

const isJson = contentRef.toLowerCase().endsWith(".json");
const body = isJson ? loadFromJson(contentPath) : loadFromXml(contentPath);

function tomlString(s) {
  const v = String(s ?? "");
  if (v.includes("\n") || v.includes('"')) {
    return `"""\n${v.replace(/"""/g, '\\"""')}\n"""`;
  }
  return JSON.stringify(v);
}

function tomlArray(arr) {
  return `[${arr.map((x) => JSON.stringify(x)).join(", ")}]`;
}

const name = body.name || registry.name || "";
const purl = body.purl || registry.purl || "";
const version = body.version || registry.version || "";
const maturity = body.maturity || registry.maturity || "";
const lastUpdated = body.lastUpdated || registry.last_updated || "";
const originatingDomain = body.originatingDomain || registry.originating_domain || "";
const generalPurpose = body.generalPurpose || registry.general_purpose || "";
const entityOfInterest = body.entityOfInterest || registry.entity_of_interest || "";
const environment = body.environment;
const patternType = body.patternType || registry.pattern_type || "";
const description = body.description || registry.description || "";

const descOut =
  registry.description_override ||
  description.split(/\n\n+/)[0]?.replace(/^#+\s.*/m, "").trim() ||
  description.slice(0, 400);

const id = registry.id;
if (!id) {
  console.error("registry.toml must set id");
  process.exit(1);
}

const sourceLabel = isJson ? "pattern JSON" : "pattern XML (legacy)";
const lines = [];
lines.push("# GENERATED FILE — do not edit by hand.");
lines.push(`# Source of truth: ${sourceLabel} + registry.toml`);
lines.push(`# Regenerate: node ../IoT-pattern-common/tools/sync-pattern-meta/sync.mjs --root .`);
lines.push("");
lines.push(`id = ${tomlString(id)}`);
lines.push(`kind = ${tomlString(registry.kind || "pattern")}`);
if (patternType) lines.push(`pattern_type = ${tomlString(patternType)}`);
lines.push(`name = ${tomlString(name)}`);
lines.push(`purl = ${tomlString(purl)}`);
if (registry.purl_engine) lines.push(`purl_engine = ${tomlString(registry.purl_engine)}`);
lines.push(`version = ${tomlString(version)}`);
if (registry.git_tag) lines.push(`git_tag = ${tomlString(registry.git_tag)}`);
if (maturity) lines.push(`maturity = ${tomlString(maturity)}`);
if (lastUpdated) lines.push(`last_updated = ${tomlString(lastUpdated)}`);
if (originatingDomain) lines.push(`originating_domain = ${tomlString(originatingDomain)}`);
if (generalPurpose) lines.push(`general_purpose = ${tomlString(generalPurpose)}`);
if (entityOfInterest) lines.push(`entity_of_interest = ${tomlString(entityOfInterest)}`);
if (environment && registry.include_environment) {
  lines.push(`environment = ${tomlString(environment)}`);
}
lines.push(`description = ${tomlString(descOut)}`);
lines.push(`content_ref = ${tomlString(contentRef)}`);
if (registry.repository) lines.push(`repository = ${tomlString(registry.repository)}`);
if (registry.pages_url) lines.push(`pages_url = ${tomlString(registry.pages_url)}`);
if (registry.homepage) lines.push(`homepage = ${tomlString(registry.homepage)}`);
if (registry.keywords?.length) lines.push(`keywords = ${tomlArray(registry.keywords)}`);

for (const c of registry.conforms_to || []) {
  lines.push("");
  lines.push("[[conforms_to]]");
  if (c.purl) lines.push(`purl = ${tomlString(c.purl)}`);
  if (c.href) lines.push(`href = ${tomlString(c.href)}`);
}

for (const r of registry.related || []) {
  lines.push("");
  lines.push("[[related]]");
  lines.push(`purl = ${tomlString(r.purl)}`);
  lines.push(`relationship = ${tomlString(r.relationship)}`);
  if (r.note) lines.push(`note = ${tomlString(r.note)}`);
}

if (registry.approval) {
  lines.push("");
  lines.push("[approval]");
  if (registry.approval.status) lines.push(`status = ${tomlString(registry.approval.status)}`);
  if (registry.approval.body) lines.push(`body = ${tomlString(registry.approval.body)}`);
}

lines.push("");
const next = lines.join("\n");

if (checkOnly) {
  const prev = fs.existsSync(outPath) ? fs.readFileSync(outPath, "utf8") : "";
  if (prev !== next) {
    console.error(`${outPath} is out of date. Run sync-pattern-meta without --check.`);
    process.exit(1);
  }
  console.log(`${outPath} is up to date.`);
  process.exit(0);
}

fs.writeFileSync(outPath, next, "utf8");
console.log(`Wrote ${outPath}`);
