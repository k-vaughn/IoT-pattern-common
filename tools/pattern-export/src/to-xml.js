/**
 * Canonical pattern JSON → XSD-shaped XML projection (SMART).
 */

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function indent(level) {
  return "  ".repeat(level);
}

function textEl(name, value, level, attrs = "") {
  if (value == null || value === "") return "";
  return `${indent(level)}<${name}${attrs}>${esc(value)}</${name}>\n`;
}

function cdataEl(name, value, level) {
  if (value == null || value === "") return "";
  const body = String(value).replace(/]]>/g, "]]]]><![CDATA[>");
  return `${indent(level)}<${name}><![CDATA[${body}]]></${name}>\n`;
}

function attrId(obj) {
  return obj?.id ? ` id="${esc(obj.id)}"` : "";
}

function attrKind(obj) {
  return obj?.kind ? ` kind="${esc(obj.kind)}"` : "";
}

function refs(tag, values, level) {
  return (values || []).map((v) => textEl(tag, v, level)).join("");
}

function emitStakeholder(s, level) {
  let out = `${indent(level)}<Stakeholder${attrId(s)}>\n`;
  out += textEl("Name", s.name, level + 1);
  out += textEl("Role", s.role, level + 1);
  out += textEl("Description", s.description, level + 1);
  out += refs("ConcernRef", s.concernRefs, level + 1);
  out += `${indent(level)}</Stakeholder>\n`;
  return out;
}

function emitConcern(c, level) {
  let out = `${indent(level)}<Concern${attrId(c)}>\n`;
  out += textEl("Name", c.name, level + 1);
  out += textEl("Description", c.description, level + 1);
  out += refs("StakeholderRef", c.stakeholderRefs, level + 1);
  out += `${indent(level)}</Concern>\n`;
  return out;
}

function emitAspect(a, level) {
  let out = `${indent(level)}<Aspect${attrId(a)}>\n`;
  out += textEl("Name", a.name, level + 1);
  out += textEl("Description", a.description, level + 1);
  out += refs("ConcernRef", a.concernRefs, level + 1);
  out += `${indent(level)}</Aspect>\n`;
  return out;
}

function emitPerspective(p, level) {
  let out = `${indent(level)}<Perspective${attrId(p)}>\n`;
  out += textEl("Name", p.name, level + 1);
  out += textEl("Description", p.description, level + 1);
  out += refs("ConcernRef", p.concernRefs, level + 1);
  out += `${indent(level)}</Perspective>\n`;
  return out;
}

function emitProvision(p, level) {
  let out = `${indent(level)}<Provision${attrId(p)}${attrKind(p)}>\n`;
  out += textEl("Statement", p.statement, level + 1);
  out += textEl("Note", p.note, level + 1);
  out += `${indent(level)}</Provision>\n`;
  return out;
}

function emitDefinition(d, level) {
  let out = `${indent(level)}<Definition${attrId(d)}>\n`;
  out += textEl("Term", d.term, level + 1);
  out += textEl("DefinitionText", d.definitionText, level + 1);
  out += textEl("Source", d.source, level + 1);
  out += `${indent(level)}</Definition>\n`;
  return out;
}

function emitViewpointLink(v, level, tag = "Viewpoint") {
  let out = `${indent(level)}<${tag}>\n`;
  out += textEl("Name", v.name, level + 1);
  out += textEl("Href", v.href, level + 1);
  out += `${indent(level)}</${tag}>\n`;
  return out;
}

function emitViewLink(v, level) {
  let out = `${indent(level)}<View>\n`;
  out += textEl("Name", v.name, level + 1);
  out += textEl("Href", v.href, level + 1);
  if (v.governingViewpoint) {
    out += emitViewpointLink(v.governingViewpoint, level + 1, "GoverningViewpoint");
  }
  out += `${indent(level)}</View>\n`;
  return out;
}

function emitCorrespondence(c, level) {
  let out = `${indent(level)}<Correspondence${attrId(c)}>\n`;
  out += textEl("Name", c.name, level + 1);
  out += textEl("Relationship", c.relationship, level + 1);
  out += refs("From", c.from, level + 1);
  out += refs("To", c.to, level + 1);
  out += textEl("RuleRef", c.ruleRef, level + 1);
  out += textEl("Note", c.note, level + 1);
  out += `${indent(level)}</Correspondence>\n`;
  return out;
}

function emitRationale(r, level) {
  let out = `${indent(level)}<ArchitectureRationale${attrId(r)}>\n`;
  out += textEl("Decision", r.decision, level + 1);
  out += textEl("Rationale", r.rationale, level + 1);
  out += textEl("Alternatives", r.alternatives, level + 1);
  out += refs("ConcernRef", r.concernRefs, level + 1);
  out += refs("Affects", r.affects, level + 1);
  out += `${indent(level)}</ArchitectureRationale>\n`;
  return out;
}

function emitKnownIssue(k, level) {
  let out = `${indent(level)}<KnownIssue${attrId(k)}>\n`;
  out += textEl("Description", k.description, level + 1);
  out += textEl("Severity", k.severity, level + 1);
  out += textEl("Status", k.status, level + 1);
  out += `${indent(level)}</KnownIssue>\n`;
  return out;
}

function emitModelKind(m, level) {
  let out = `${indent(level)}<ModelKind${attrId(m)}>\n`;
  out += textEl("Name", m.name, level + 1);
  out += textEl("Description", m.description, level + 1);
  out += refs("ConcernRef", m.concernRefs, level + 1);
  out += refs("PerspectiveRef", m.perspectiveRefs, level + 1);
  out += refs("AspectRef", m.aspectRefs, level + 1);
  out += textEl("LanguageOrNotation", m.languageOrNotation, level + 1);
  out += textEl("Conventions", m.conventions, level + 1);
  out += textEl("MetamodelRef", m.metamodelRef, level + 1);
  for (const vm of m.viewMethods || []) {
    out += `${indent(level + 1)}<ViewMethod${attrId(vm)}>\n`;
    out += textEl("Name", vm.name, level + 2);
    out += textEl("Description", vm.description, level + 2);
    out += `${indent(level + 1)}</ViewMethod>\n`;
  }
  for (const s of m.sources || []) {
    out += `${indent(level + 1)}<Source${attrId(s)}>\n`;
    out += textEl("Name", s.name, level + 2);
    out += textEl("Href", s.href, level + 2);
    out += `${indent(level + 1)}</Source>\n`;
  }
  out += `${indent(level)}</ModelKind>\n`;
  return out;
}

function emitContentBase(content, level) {
  let out = "";
  out += textEl("PatternType", content.patternType, level);
  out += cdataEl("Description", content.description, level);
  if (content.provisions?.length) {
    out += `${indent(level)}<Provisions>\n`;
    out += content.provisions.map((p) => emitProvision(p, level + 1)).join("");
    out += `${indent(level)}</Provisions>\n`;
  }
  if (content.definitions?.length) {
    out += `${indent(level)}<Definitions>\n`;
    out += content.definitions.map((d) => emitDefinition(d, level + 1)).join("");
    out += `${indent(level)}</Definitions>\n`;
  }
  return out;
}

function patternToXml(doc, opts = {}) {
  const ns = opts.namespace || "http://iso-iec.example.org/30141-pattern";
  const schemaLoc =
    opts.schemaLocation ||
    "http://iso-iec.example.org/30141-pattern ../IoT-pattern-common/schemas/architecture-pattern.xsd";

  let out = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  out += `<!-- GENERATED from pattern.json — do not edit by hand -->\n`;
  out += `<PatternDescription xmlns="${ns}"\n`;
  out += `                    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n`;
  out += `                    xsi:schemaLocation="${esc(schemaLoc)}">\n\n`;

  const idn = doc.identification || {};
  out += `${indent(1)}<Identification>\n`;
  out += textEl("Name", idn.name, 2);
  out += textEl("PURL", idn.purl, 2);
  out += textEl("Version", idn.version, 2);
  out += `${indent(1)}</Identification>\n\n`;

  const status = doc.status || {};
  out += `${indent(1)}<Status>\n`;
  out += textEl("LastUpdated", status.lastUpdated, 2);
  out += textEl("Maturity", status.maturity, 2);
  out += `${indent(1)}</Status>\n\n`;

  const ctx = doc.context || {};
  out += `${indent(1)}<Context>\n`;
  out += textEl("OriginatingDomain", ctx.originatingDomain, 2);
  out += textEl("GeneralPurpose", ctx.generalPurpose, 2);
  out += textEl("EntityOfInterest", ctx.entityOfInterest, 2);
  out += textEl("Environment", ctx.environment, 2);
  out += `${indent(1)}</Context>\n\n`;

  const content = doc.content || {};
  out += `${indent(1)}<Content>\n`;
  out += emitContentBase(content, 2);
  if (content.indirectLink) {
    out += textEl("IndirectLink", content.indirectLink, 2);
  } else if (content.viewpoints?.length) {
    out += `${indent(2)}<Viewpoints>\n`;
    out += content.viewpoints.map((v) => emitViewpointLink(v, 3)).join("");
    out += `${indent(2)}</Viewpoints>\n`;
    out += `${indent(2)}<Views>\n`;
    out += (content.views || []).map((v) => emitViewLink(v, 3)).join("");
    out += `${indent(2)}</Views>\n`;
  }
  out += `${indent(1)}</Content>\n\n`;

  if (doc.stakeholders?.length) {
    out += `${indent(1)}<Stakeholders>\n`;
    out += doc.stakeholders.map((s) => emitStakeholder(s, 2)).join("");
    out += `${indent(1)}</Stakeholders>\n\n`;
  }
  if (doc.concerns?.length) {
    out += `${indent(1)}<Concerns>\n`;
    out += doc.concerns.map((c) => emitConcern(c, 2)).join("");
    out += `${indent(1)}</Concerns>\n\n`;
  }
  if (doc.perspectives?.length) {
    out += `${indent(1)}<Perspectives>\n`;
    out += doc.perspectives.map((p) => emitPerspective(p, 2)).join("");
    out += `${indent(1)}</Perspectives>\n\n`;
  }
  if (doc.aspects?.length) {
    out += `${indent(1)}<Aspects>\n`;
    out += doc.aspects.map((a) => emitAspect(a, 2)).join("");
    out += `${indent(1)}</Aspects>\n\n`;
  }
  if (doc.correspondences?.length) {
    out += `${indent(1)}<Correspondences>\n`;
    out += doc.correspondences.map((c) => emitCorrespondence(c, 2)).join("");
    out += `${indent(1)}</Correspondences>\n\n`;
  }
  if (doc.architectureRationales?.length) {
    out += `${indent(1)}<ArchitectureRationales>\n`;
    out += doc.architectureRationales.map((r) => emitRationale(r, 2)).join("");
    out += `${indent(1)}</ArchitectureRationales>\n\n`;
  }
  if (doc.knownInconsistencies?.length) {
    out += `${indent(1)}<KnownInconsistencies>\n`;
    out += doc.knownInconsistencies.map((k) => emitKnownIssue(k, 2)).join("");
    out += `${indent(1)}</KnownInconsistencies>\n\n`;
  }
  if (doc.relatedPatterns?.length) {
    out += `${indent(1)}<RelatedPatterns>\n`;
    for (const r of doc.relatedPatterns) {
      out += `${indent(2)}<RelatedPattern>\n`;
      out += textEl("TargetId", r.targetId, 3);
      out += textEl("TargetType", r.targetType, 3);
      out += textEl("Relationship", r.relationship, 3);
      out += textEl("Note", r.note, 3);
      out += `${indent(2)}</RelatedPattern>\n`;
    }
    out += `${indent(1)}</RelatedPatterns>\n\n`;
  }

  out += `</PatternDescription>\n`;
  return out;
}

function viewpointToXml(doc, opts = {}) {
  const ns = opts.namespace || "http://iso-iec.example.org/sc41-viewpoint";
  const schemaLoc =
    opts.schemaLocation ||
    "http://iso-iec.example.org/sc41-viewpoint ../IoT-pattern-common/schemas/viewpoint.xsd";

  let out = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  out += `<!-- GENERATED from viewpoint.json — do not edit by hand -->\n`;
  out += `<Viewpoint xmlns="${ns}"\n`;
  out += `           xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n`;
  out += `           xsi:schemaLocation="${esc(schemaLoc)}">\n`;

  const idn = doc.identification || {};
  out += `${indent(1)}<Identification>\n`;
  out += textEl("Name", idn.name, 2);
  out += textEl("PURL", idn.purl, 2);
  out += textEl("Version", idn.version, 2);
  out += `${indent(1)}</Identification>\n`;
  out += textEl("Overview", doc.overview, 1);

  out += `${indent(1)}<Concerns>\n`;
  out += (doc.concerns || []).map((c) => emitConcern(c, 2)).join("");
  out += `${indent(1)}</Concerns>\n`;

  if (doc.perspectives?.length) {
    out += `${indent(1)}<Perspectives>\n`;
    out += doc.perspectives.map((p) => emitPerspective(p, 2)).join("");
    out += `${indent(1)}</Perspectives>\n`;
  }

  out += `${indent(1)}<Aspects>\n`;
  out += (doc.aspects || []).map((a) => emitAspect(a, 2)).join("");
  out += `${indent(1)}</Aspects>\n`;

  out += `${indent(1)}<TypicalStakeholders>\n`;
  out += (doc.typicalStakeholders || []).map((s) => emitStakeholder(s, 2)).join("");
  out += `${indent(1)}</TypicalStakeholders>\n`;

  out += `${indent(1)}<ModelKinds>\n`;
  out += (doc.modelKinds || []).map((m) => emitModelKind(m, 2)).join("");
  out += `${indent(1)}</ModelKinds>\n`;

  if (doc.legends?.length) {
    out += `${indent(1)}<Legends>\n`;
    for (const l of doc.legends) {
      out += `${indent(2)}<Legend${attrId(l)}>\n`;
      out += textEl("Name", l.name, 3);
      out += textEl("Description", l.description, 3);
      out += textEl("Conventions", l.conventions, 3);
      out += `${indent(2)}</Legend>\n`;
    }
    out += `${indent(1)}</Legends>\n`;
  }

  if (doc.sources?.length) {
    out += `${indent(1)}<Sources>\n`;
    for (const s of doc.sources) {
      out += `${indent(2)}<Source${attrId(s)}>\n`;
      out += textEl("Name", s.name, 3);
      out += textEl("Href", s.href, 3);
      out += `${indent(2)}</Source>\n`;
    }
    out += `${indent(1)}</Sources>\n`;
  }

  if (doc.viewMethods?.length) {
    out += `${indent(1)}<ViewMethods>\n`;
    for (const vm of doc.viewMethods) {
      out += `${indent(2)}<ViewMethod${attrId(vm)}>\n`;
      out += textEl("Name", vm.name, 3);
      out += textEl("Description", vm.description, 3);
      out += `${indent(2)}</ViewMethod>\n`;
    }
    out += `${indent(1)}</ViewMethods>\n`;
  }

  if (doc.correspondenceRules?.length) {
    out += `${indent(1)}<CorrespondenceRules>\n`;
    for (const r of doc.correspondenceRules) {
      out += `${indent(2)}<CorrespondenceRule${attrId(r)}>\n`;
      out += textEl("Name", r.name, 3);
      out += textEl("Description", r.description, 3);
      out += textEl("Method", r.method, 3);
      out += `${indent(2)}</CorrespondenceRule>\n`;
    }
    out += `${indent(1)}</CorrespondenceRules>\n`;
  }

  out += textEl("Guidance", doc.guidance, 1);
  out += `</Viewpoint>\n`;
  return out;
}

function viewToXml(doc, opts = {}) {
  const ns = opts.namespace || "http://iso-iec.example.org/sc41-view";
  const schemaLoc =
    opts.schemaLocation ||
    "http://iso-iec.example.org/sc41-view ../IoT-pattern-common/schemas/view.xsd";

  let out = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  out += `<!-- GENERATED from view.json — do not edit by hand -->\n`;
  out += `<View xmlns="${ns}"\n`;
  out += `      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n`;
  out += `      xsi:schemaLocation="${esc(schemaLoc)}">\n`;

  const idn = doc.identification || {};
  out += `${indent(1)}<Identification>\n`;
  out += textEl("Name", idn.name, 2);
  out += textEl("PURL", idn.purl, 2);
  out += textEl("Version", idn.version, 2);
  out += `${indent(1)}</Identification>\n`;
  out += textEl("Overview", doc.overview, 1);
  out += textEl("SupplementaryInfo", doc.supplementaryInfo, 1);

  const gv = doc.governingViewpoint || {};
  out += `${indent(1)}<GoverningViewpoint>\n`;
  out += textEl("Name", gv.name, 2);
  out += textEl("Href", gv.href, 2);
  out += `${indent(1)}</GoverningViewpoint>\n`;

  out += `${indent(1)}<ViewComponents>\n`;
  for (const vc of doc.viewComponents || []) {
    out += `${indent(2)}<ViewComponent${attrId(vc)}>\n`;
    out += textEl("Name", vc.name, 3);
    out += textEl("Version", vc.version, 3);
    out += textEl("ModelKindRef", vc.modelKindRef, 3);
    out += textEl("Description", vc.description, 3);
    if (vc.content != null) out += textEl("Content", vc.content, 3);
    if (vc.href != null) out += textEl("Href", vc.href, 3);
    out += `${indent(2)}</ViewComponent>\n`;
  }
  out += `${indent(1)}</ViewComponents>\n`;

  if (doc.knownIssues?.length) {
    out += `${indent(1)}<KnownIssues>\n`;
    out += doc.knownIssues.map((k) => emitKnownIssue(k, 2)).join("");
    out += `${indent(1)}</KnownIssues>\n`;
  }
  if (doc.correspondences?.length) {
    out += `${indent(1)}<Correspondences>\n`;
    out += doc.correspondences.map((c) => emitCorrespondence(c, 2)).join("");
    out += `${indent(1)}</Correspondences>\n`;
  }

  out += `</View>\n`;
  return out;
}

export function toXml(doc, opts = {}) {
  switch (doc.documentType) {
    case "PatternDescription":
      return patternToXml(doc, opts);
    case "Viewpoint":
      return viewpointToXml(doc, opts);
    case "View":
      return viewToXml(doc, opts);
    default:
      throw new Error(`Cannot export documentType=${doc.documentType} to XML`);
  }
}
