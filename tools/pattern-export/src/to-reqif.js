/**
 * Canonical pattern JSON → ReqIF 1.2 projection for RM tool import.
 *
 * Mapping (prototype):
 *   Provision → SpecObject (requirement / recommendation by kind)
 *   Definition → SpecObject (definition)
 *   Concern / Stakeholder → SpecObjects with SpecRelations
 *   Pattern Identification → SpecDocument metadata
 *   Stable id → IDENTIFIER / LONG-NAME
 */

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nowIso() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

function objectId(prefix, id) {
  const safe = String(id || "anon").replace(/[^A-Za-z0-9_.-]/g, "_");
  return `${prefix}.${safe}`;
}

function attrDef(id, longName, datatypeRef, level = 2) {
  const pad = "  ".repeat(level);
  return `${pad}<ATTRIBUTE-DEFINITION-STRING IDENTIFIER="${esc(id)}" LONG-NAME="${esc(longName)}">
${pad}  <TYPE>
${pad}    <DATATYPE-DEFINITION-STRING-REF>${esc(datatypeRef)}</DATATYPE-DEFINITION-STRING-REF>
${pad}  </TYPE>
${pad}</ATTRIBUTE-DEFINITION-STRING>
`;
}

function attrValue(defRef, value, level = 4) {
  const pad = "  ".repeat(level);
  return `${pad}<ATTRIBUTE-VALUE-STRING THE-VALUE="${esc(value)}">
${pad}  <DEFINITION>
${pad}    <ATTRIBUTE-DEFINITION-STRING-REF>${esc(defRef)}</ATTRIBUTE-DEFINITION-STRING-REF>
${pad}  </DEFINITION>
${pad}</ATTRIBUTE-VALUE-STRING>
`;
}

function specObject(id, longName, typeRef, valuesXml, level = 3) {
  const pad = "  ".repeat(level);
  return `${pad}<SPEC-OBJECT IDENTIFIER="${esc(id)}" LONG-NAME="${esc(longName)}">
${pad}  <TYPE>
${pad}    <SPEC-OBJECT-TYPE-REF>${esc(typeRef)}</SPEC-OBJECT-TYPE-REF>
${pad}  </TYPE>
${pad}  <VALUES>
${valuesXml}${pad}  </VALUES>
${pad}</SPEC-OBJECT>
`;
}

function specRelation(id, longName, typeRef, sourceId, targetId, level = 3) {
  const pad = "  ".repeat(level);
  return `${pad}<SPEC-RELATION IDENTIFIER="${esc(id)}" LONG-NAME="${esc(longName)}">
${pad}  <TYPE>
${pad}    <SPEC-RELATION-TYPE-REF>${esc(typeRef)}</SPEC-RELATION-TYPE-REF>
${pad}  </TYPE>
${pad}  <SOURCE>
${pad}    <SPEC-OBJECT-REF>${esc(sourceId)}</SPEC-OBJECT-REF>
${pad}  </SOURCE>
${pad}  <TARGET>
${pad}    <SPEC-OBJECT-REF>${esc(targetId)}</SPEC-OBJECT-REF>
${pad}  </TARGET>
${pad}</SPEC-RELATION>
`;
}

function hierarchy(specId, objectIds, level = 3) {
  const pad = "  ".repeat(level);
  let out = `${pad}<SPECIFICATION IDENTIFIER="${esc(specId)}" LONG-NAME="Pattern content">
${pad}  <TYPE>
${pad}    <SPECIFICATION-TYPE-REF>stype.Pattern</SPECIFICATION-TYPE-REF>
${pad}  </TYPE>
${pad}  <CHILDREN>
`;
  for (const oid of objectIds) {
    out += `${pad}    <SPEC-HIERARCHY IDENTIFIER="hier.${esc(oid)}">
${pad}      <OBJECT>
${pad}        <SPEC-OBJECT-REF>${esc(oid)}</SPEC-OBJECT-REF>
${pad}      </OBJECT>
${pad}    </SPEC-HIERARCHY>
`;
  }
  out += `${pad}  </CHILDREN>
${pad}</SPECIFICATION>
`;
  return out;
}

export function toReqif(doc, opts = {}) {
  if (doc.documentType !== "PatternDescription") {
    throw new Error(
      `ReqIF export currently supports PatternDescription only (got ${doc.documentType})`
    );
  }

  const idn = doc.identification || {};
  const content = doc.content || {};
  const created = opts.created || nowIso();
  const toolId = opts.toolId || "sc41-pattern-export";
  const docId = objectId("doc", idn.purl || idn.name || "pattern");

  const objects = [];
  const relations = [];
  const objectIds = [];

  // Root pattern object
  const patternOid = objectId("pattern", "root");
  objectIds.push(patternOid);
  objects.push(
    specObject(
      patternOid,
      idn.name || "Pattern",
      "otype.Pattern",
      attrValue("adef.Text", content.description || "") +
        attrValue("adef.Kind", content.patternType || "pattern") +
        attrValue("adef.PURL", idn.purl || "") +
        attrValue("adef.Version", idn.version || "")
    )
  );

  for (const p of content.provisions || []) {
    const oid = objectId("provision", p.id);
    objectIds.push(oid);
    objects.push(
      specObject(
        oid,
        p.id,
        "otype.Provision",
        attrValue("adef.Text", p.statement || "") +
          attrValue("adef.Kind", p.kind || "") +
          (p.note ? attrValue("adef.Note", p.note) : "")
      )
    );
  }

  for (const d of content.definitions || []) {
    const oid = objectId("definition", d.id);
    objectIds.push(oid);
    objects.push(
      specObject(
        oid,
        d.term || d.id,
        "otype.Definition",
        attrValue("adef.Text", d.definitionText || "") +
          attrValue("adef.Term", d.term || "") +
          (d.source ? attrValue("adef.Source", d.source) : "")
      )
    );
  }

  const stakeholderOid = new Map();
  for (const s of doc.stakeholders || []) {
    const oid = objectId("stakeholder", s.id);
    stakeholderOid.set(s.id, oid);
    objectIds.push(oid);
    objects.push(
      specObject(
        oid,
        s.name || s.id,
        "otype.Stakeholder",
        attrValue("adef.Text", s.description || "") +
          (s.role ? attrValue("adef.Role", s.role) : "")
      )
    );
  }

  const concernOid = new Map();
  for (const c of doc.concerns || []) {
    const oid = objectId("concern", c.id);
    concernOid.set(c.id, oid);
    objectIds.push(oid);
    objects.push(
      specObject(
        oid,
        c.name || c.id,
        "otype.Concern",
        attrValue("adef.Text", c.description || "")
      )
    );
    for (const ref of c.stakeholderRefs || []) {
      const src = stakeholderOid.get(ref);
      if (src) {
        relations.push(
          specRelation(
            objectId("rel", `${ref}-${c.id}`),
            "holds-concern",
            "rtype.HoldsConcern",
            src,
            oid
          )
        );
      }
    }
  }

  for (const s of doc.stakeholders || []) {
    for (const ref of s.concernRefs || []) {
      const tgt = concernOid.get(ref);
      const src = stakeholderOid.get(s.id);
      if (src && tgt) {
        const rid = objectId("rel", `${s.id}-${ref}`);
        if (!relations.some((r) => r.includes(`IDENTIFIER="${rid}"`))) {
          relations.push(
            specRelation(rid, "holds-concern", "rtype.HoldsConcern", src, tgt)
          );
        }
      }
    }
  }

  for (const a of doc.aspects || []) {
    const oid = objectId("aspect", a.id);
    objectIds.push(oid);
    objects.push(
      specObject(
        oid,
        a.name || a.id,
        "otype.Aspect",
        attrValue("adef.Text", a.description || "")
      )
    );
  }

  for (const r of doc.architectureRationales || []) {
    const oid = objectId("rationale", r.id);
    objectIds.push(oid);
    objects.push(
      specObject(
        oid,
        r.id,
        "otype.Rationale",
        attrValue("adef.Text", r.rationale || "") +
          attrValue("adef.Decision", r.decision || "")
      )
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- GENERATED from pattern.json — ReqIF projection for RM import -->
<REQ-IF xmlns="http://www.omg.org/spec/ReqIF/20110401/reqif.xsd"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <THE-HEADER>
    <REQ-IF-HEADER IDENTIFIER="${esc(docId)}">
      <CREATION-TIME>${esc(created)}</CREATION-TIME>
      <REPOSITORY-ID>${esc(idn.purl || "")}</REPOSITORY-ID>
      <REQ-IF-TOOL-ID>${esc(toolId)}</REQ-IF-TOOL-ID>
      <REQ-IF-VERSION>1.0</REQ-IF-VERSION>
      <SOURCE-TOOL-ID>${esc(toolId)}</SOURCE-TOOL-ID>
      <TITLE>${esc(idn.name || "Pattern")}</TITLE>
    </REQ-IF-HEADER>
  </THE-HEADER>
  <CORE-CONTENT>
    <REQ-IF-CONTENT>
      <DATATYPES>
        <DATATYPE-DEFINITION-STRING IDENTIFIER="dtype.String" LONG-NAME="String" MAX-LENGTH="2147483647"/>
      </DATATYPES>
      <SPEC-TYPES>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Pattern" LONG-NAME="Pattern">
          <SPEC-ATTRIBUTES>
${attrDef("adef.Text", "Text", "dtype.String", 3)}${attrDef("adef.Kind", "Kind", "dtype.String", 3)}${attrDef("adef.PURL", "PURL", "dtype.String", 3)}${attrDef("adef.Version", "Version", "dtype.String", 3)}${attrDef("adef.Note", "Note", "dtype.String", 3)}${attrDef("adef.Term", "Term", "dtype.String", 3)}${attrDef("adef.Source", "Source", "dtype.String", 3)}${attrDef("adef.Role", "Role", "dtype.String", 3)}${attrDef("adef.Decision", "Decision", "dtype.String", 3)}          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Provision" LONG-NAME="Provision">
          <SPEC-ATTRIBUTES>
            <ATTRIBUTE-DEFINITION-STRING-REF>adef.Text</ATTRIBUTE-DEFINITION-STRING-REF>
          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Definition" LONG-NAME="Definition">
          <SPEC-ATTRIBUTES>
            <ATTRIBUTE-DEFINITION-STRING-REF>adef.Text</ATTRIBUTE-DEFINITION-STRING-REF>
          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Stakeholder" LONG-NAME="Stakeholder">
          <SPEC-ATTRIBUTES>
            <ATTRIBUTE-DEFINITION-STRING-REF>adef.Text</ATTRIBUTE-DEFINITION-STRING-REF>
          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Concern" LONG-NAME="Concern">
          <SPEC-ATTRIBUTES>
            <ATTRIBUTE-DEFINITION-STRING-REF>adef.Text</ATTRIBUTE-DEFINITION-STRING-REF>
          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Aspect" LONG-NAME="Aspect">
          <SPEC-ATTRIBUTES>
            <ATTRIBUTE-DEFINITION-STRING-REF>adef.Text</ATTRIBUTE-DEFINITION-STRING-REF>
          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-OBJECT-TYPE IDENTIFIER="otype.Rationale" LONG-NAME="ArchitectureRationale">
          <SPEC-ATTRIBUTES>
            <ATTRIBUTE-DEFINITION-STRING-REF>adef.Text</ATTRIBUTE-DEFINITION-STRING-REF>
          </SPEC-ATTRIBUTES>
        </SPEC-OBJECT-TYPE>
        <SPEC-RELATION-TYPE IDENTIFIER="rtype.HoldsConcern" LONG-NAME="holds-concern"/>
        <SPECIFICATION-TYPE IDENTIFIER="stype.Pattern" LONG-NAME="PatternSpecification"/>
      </SPEC-TYPES>
      <SPEC-OBJECTS>
${objects.join("")}      </SPEC-OBJECTS>
      <SPEC-RELATIONS>
${relations.join("")}      </SPEC-RELATIONS>
      <SPECIFICATIONS>
${hierarchy("spec.main", objectIds, 3)}      </SPECIFICATIONS>
    </REQ-IF-CONTENT>
  </CORE-CONTENT>
</REQ-IF>
`;
}
