import { marked } from "marked";

marked.setOptions({
  gfm: true,
  breaks: false,
});

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Render MarkdownString fields (Content/Description) to HTML. */
function md(source) {
  const raw = String(source ?? "").trim();
  if (!raw) return "";
  return `<div class="prose">${marked.parse(raw)}</div>`;
}

function text(node) {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (typeof node === "object") {
    if (node["#text"] != null) return String(node["#text"]);
    return "";
  }
  return "";
}

function asArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

function layout({ title, meta, body, nav }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="styles.css"/>
</head>
<body>
  <header class="site-header">
    <p class="eyebrow">SC 41 pattern · SMART L2/L3 XML</p>
    <h1>${esc(meta.name || title)}</h1>
    <p class="lede">${esc((meta.description || "").split("\n")[0] || "")}</p>
    <nav class="meta-bar">
      ${nav}
    </nav>
  </header>
  <main>
    ${body}
  </main>
  <footer class="site-footer">
    <p>Generated from <code>${esc(meta.content_ref || "")}</code> · presentation derived from machine-readable XML</p>
  </footer>
</body>
</html>`;
}

function metaLinks(meta) {
  const bits = [];
  if (meta.purl) bits.push(`<a href="${esc(meta.purl)}">PURL</a>`);
  if (meta.homepage) bits.push(`<a href="${esc(meta.homepage)}">Homepage</a>`);
  if (meta.content_ref) bits.push(`<a href="../${esc(meta.content_ref)}">Raw XML</a>`);
  if (meta.version) bits.push(`<span>v${esc(meta.version)}</span>`);
  if (meta.maturity) bits.push(`<span>${esc(meta.maturity)}</span>`);
  return bits.join(" · ");
}

function section(title, inner) {
  if (!inner || !String(inner).trim()) return "";
  return `<section><h2>${esc(title)}</h2>${inner}</section>`;
}

function dl(entries) {
  const rows = entries
    .filter(([, v]) => v != null && String(v).trim() !== "")
    .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
    .join("\n");
  return rows ? `<dl class="kv">${rows}</dl>` : "";
}

function listItems(items, mapFn) {
  const arr = asArray(items).map(mapFn).filter(Boolean);
  if (!arr.length) return "";
  return `<ul>${arr.join("")}</ul>`;
}

function idAttr(node) {
  const id = node?.["@_id"];
  return id ? ` id="${esc(id)}"` : "";
}

function findRoot(xmlObj) {
  for (const key of Object.keys(xmlObj)) {
    if (key === "?xml") continue;
    return { name: key, node: xmlObj[key] };
  }
  return { name: "Document", node: xmlObj };
}

function renderNamedUnits(label, nodes) {
  return listItems(nodes, (n) => {
    const name = text(n.Name) || text(n.Term) || text(n.Decision) || "(unnamed)";
    const desc =
      text(n.Description) ||
      text(n.DefinitionText) ||
      text(n.Statement) ||
      text(n.Rationale) ||
      "";
    return `<li${idAttr(n)}><strong>${esc(name)}</strong>${
      desc ? `<p>${esc(desc)}</p>` : ""
    }</li>`;
  });
}

function renderPatternBody(root) {
  const idn = root.Identification || {};
  const status = root.Status || {};
  const ctx = root.Context || {};
  const content = root.Content || {};

  let html = "";
  html += section(
    "Identification",
    dl([
      ["Name", text(idn.Name)],
      ["PURL", text(idn.PURL)],
      ["Version", text(idn.Version)],
    ])
  );
  html += section(
    "Status",
    dl([
      ["Last updated", text(status.LastUpdated)],
      ["Maturity", text(status.Maturity)],
    ])
  );
  html += section(
    "Context",
    dl([
      ["Originating domain", text(ctx.OriginatingDomain)],
      ["General purpose", text(ctx.GeneralPurpose)],
      ["Entity of interest", text(ctx.EntityOfInterest)],
      ["Environment", text(ctx.Environment)],
    ])
  );

  const desc = text(content.Description);
  html += section(
    "Content",
    `<p><strong>Pattern type:</strong> ${esc(text(content.PatternType))}</p>` +
      (desc ? `<h3>Description</h3>${md(desc)}` : "")
  );

  const vps = content.Viewpoints?.Viewpoint;
  html += section(
    "Viewpoints",
    listItems(vps, (v) => {
      const name = text(v.Name) || text(v.Href);
      return `<li><a href="${esc(text(v.Href))}">${esc(name)}</a></li>`;
    })
  );

  const views = content.Views?.View;
  html += section(
    "Views",
    listItems(views, (v) => {
      const name = text(v.Name) || text(v.Href);
      const gv = v.GoverningViewpoint;
      const gvNote = gv
        ? ` <span class="muted">(governed by ${esc(text(gv.Name) || text(gv.Href))})</span>`
        : "";
      return `<li><a href="${esc(text(v.Href))}">${esc(name)}</a>${gvNote}</li>`;
    })
  );

  html += section("Stakeholders", renderNamedUnits("Stakeholder", root.Stakeholders?.Stakeholder));
  html += section("Concerns", renderNamedUnits("Concern", root.Concerns?.Concern));
  html += section("Aspects", renderNamedUnits("Aspect", root.Aspects?.Aspect));
  html += section(
    "Correspondences",
    listItems(root.Correspondences?.Correspondence, (c) => {
      const name = text(c.Name) || text(c.Relationship);
      return `<li${idAttr(c)}><strong>${esc(name)}</strong> — ${esc(
        text(c.Relationship)
      )}: ${esc(asArray(c.From).map(text).join(", "))} → ${esc(
        asArray(c.To).map(text).join(", ")
      )}${text(c.Note) ? `<p>${esc(text(c.Note))}</p>` : ""}</li>`;
    })
  );
  html += section(
    "Architecture rationales",
    renderNamedUnits("Rationale", root.ArchitectureRationales?.ArchitectureRationale)
  );

  // Viewpoint document shape
  if (root.Concerns && !root.Content) {
    html = "";
    html += section(
      "Identification",
      dl([
        ["Name", text(idn.Name)],
        ["PURL", text(idn.PURL)],
        ["Version", text(idn.Version)],
      ])
    );
    html += section("Overview", text(root.Overview) ? `<p>${esc(text(root.Overview))}</p>` : "");
    html += section("Concerns", renderNamedUnits("Concern", root.Concerns?.Concern));
    html += section("Aspects", renderNamedUnits("Aspect", root.Aspects?.Aspect));
    html += section(
      "Typical stakeholders",
      renderNamedUnits("Stakeholder", root.TypicalStakeholders?.Stakeholder)
    );
    html += section("Model kinds", renderNamedUnits("ModelKind", root.ModelKinds?.ModelKind));
    html += section(
      "Sources",
      listItems(root.Sources?.Source, (s) => {
        return `<li><a href="${esc(text(s.Href))}">${esc(text(s.Name) || text(s.Href))}</a></li>`;
      })
    );
  }

  // View document shape
  if (root.GoverningViewpoint && root.ViewComponents) {
    html = "";
    html += section(
      "Identification",
      dl([
        ["Name", text(idn.Name)],
        ["PURL", text(idn.PURL)],
        ["Version", text(idn.Version)],
      ])
    );
    html += section("Overview", text(root.Overview) ? `<p>${esc(text(root.Overview))}</p>` : "");
    const gv = root.GoverningViewpoint;
    html += section(
      "Governing viewpoint",
      `<p><a href="${esc(text(gv.Href))}">${esc(text(gv.Name) || text(gv.Href))}</a></p>`
    );
    html += section(
      "View components",
      listItems(root.ViewComponents?.ViewComponent, (vc) => {
        return `<li${idAttr(vc)}><strong>${esc(text(vc.Name))}</strong>
          <p>Model kind: ${esc(text(vc.ModelKindRef))}</p>
          ${text(vc.Description) ? `<p>${esc(text(vc.Description))}</p>` : ""}
          ${text(vc.Href) ? `<p><a href="${esc(text(vc.Href))}">${esc(text(vc.Href))}</a></p>` : ""}
        </li>`;
      })
    );
  }

  return html;
}

function lineage(meta) {
  const conforms = asArray(meta.conforms_to);
  const related = asArray(meta.related);
  let html = "";
  if (conforms.length) {
    html += `<h3>Conforms to</h3><ul>${conforms
      .map((c) => `<li><a href="${esc(c.purl || c.href)}">${esc(c.purl || c.href)}</a></li>`)
      .join("")}</ul>`;
  }
  if (related.length) {
    html += `<h3>Related</h3><ul>${related
      .map((c) => {
        const rel = c.relationship ? `<em>${esc(c.relationship)}</em> · ` : "";
        const note = c.note ? `<p class="muted">${esc(c.note)}</p>` : "";
        return `<li>${rel}<a href="${esc(c.purl)}">${esc(c.purl)}</a>${note}</li>`;
      })
      .join("")}</ul>`;
  }
  return section("Lineage & relationships", html);
}

export function renderSite(meta, xmlObj) {
  const { node } = findRoot(xmlObj);
  const body = renderPatternBody(node) + lineage(meta);
  const index = layout({
    title: meta.name || "Pattern",
    meta,
    nav: metaLinks(meta),
    body,
  });

  const css = `/* pattern-pages generated theme */
:root {
  --ink: #14213d;
  --muted: #4a5568;
  --bg: #f7f4ef;
  --card: #fffdf8;
  --accent: #0f6e56;
  --line: #d9d2c5;
  --font: "Source Serif 4", "Iowan Old Style", "Palatino Linotype", Palatino, serif;
  --sans: "IBM Plex Sans", "Segoe UI", sans-serif;
}
@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap");
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: var(--font);
  color: var(--ink);
  background:
    radial-gradient(circle at 10% 0%, #e8f2ee 0%, transparent 40%),
    linear-gradient(180deg, #fbf8f2 0%, var(--bg) 100%);
  line-height: 1.55;
}
.site-header, main, .site-footer { max-width: 52rem; margin: 0 auto; padding: 1.5rem; }
.site-header { padding-top: 3rem; }
.eyebrow { font-family: var(--sans); text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.75rem; color: var(--accent); margin: 0 0 0.5rem; }
h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); line-height: 1.15; margin: 0 0 0.75rem; }
.lede { color: var(--muted); font-size: 1.1rem; }
.meta-bar { font-family: var(--sans); font-size: 0.9rem; margin-top: 1.25rem; }
.meta-bar a { color: var(--accent); }
section { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 1.25rem 1.4rem; margin: 1rem 0; }
h2 { font-size: 1.2rem; margin: 0 0 0.75rem; }
h3 { font-size: 1rem; margin: 1rem 0 0.5rem; font-family: var(--sans); }
.kv { display: grid; grid-template-columns: 10rem 1fr; gap: 0.35rem 1rem; margin: 0; font-family: var(--sans); font-size: 0.95rem; }
.kv dt { color: var(--muted); }
.kv dd { margin: 0; }
.prose {
  font-family: var(--font);
  background: #f3efe7;
  padding: 1rem 1.15rem;
  border-radius: 8px;
  overflow: auto;
}
.prose > *:first-child { margin-top: 0; }
.prose > *:last-child { margin-bottom: 0; }
.prose h1, .prose h2, .prose h3, .prose h4 {
  font-family: var(--sans);
  line-height: 1.25;
  margin: 1.25rem 0 0.5rem;
}
.prose h1 { font-size: 1.35rem; }
.prose h2 { font-size: 1.2rem; }
.prose h3 { font-size: 1.05rem; color: var(--accent); }
.prose p { margin: 0.65rem 0; }
.prose ul, .prose ol { padding-left: 1.35rem; margin: 0.65rem 0; }
.prose li { margin: 0.25rem 0; }
.prose code {
  font-family: ui-monospace, monospace;
  font-size: 0.9em;
  background: rgba(20, 33, 61, 0.06);
  padding: 0.1em 0.35em;
  border-radius: 4px;
}
.prose pre {
  background: #ebe6dc;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  overflow: auto;
}
.prose pre code { background: none; padding: 0; }
.prose a { color: var(--accent); }
.prose blockquote {
  margin: 0.75rem 0;
  padding-left: 1rem;
  border-left: 3px solid var(--line);
  color: var(--muted);
}
.muted { color: var(--muted); font-size: 0.9rem; }
ul { padding-left: 1.2rem; }
.site-footer { color: var(--muted); font-family: var(--sans); font-size: 0.85rem; }
code { font-family: ui-monospace, monospace; }
@media (max-width: 640px) { .kv { grid-template-columns: 1fr; } }
`;

  return {
    "index.html": index,
    "styles.css": css,
  };
}
