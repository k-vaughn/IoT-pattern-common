/**
 * Load pattern body for Pages rendering from canonical JSON or legacy XML.
 */
import fs from "node:fs";
import { XMLParser } from "fast-xml-parser";

function asArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

/** Convert canonical JSON into the PascalCase shape render.js expects. */
export function jsonToRenderModel(doc) {
  if (doc.documentType === "Viewpoint") {
    return {
      Viewpoint: {
        Identification: {
          Name: doc.identification?.name,
          PURL: doc.identification?.purl,
          Version: doc.identification?.version,
        },
        Overview: doc.overview,
        Concerns: { Concern: doc.concerns || [] },
        Aspects: { Aspect: doc.aspects || [] },
        TypicalStakeholders: { Stakeholder: doc.typicalStakeholders || [] },
        ModelKinds: { ModelKind: doc.modelKinds || [] },
        Sources: {
          Source: (doc.sources || []).map((s) => ({
            Name: s.name,
            Href: s.href,
            "@_id": s.id,
          })),
        },
      },
    };
  }

  if (doc.documentType === "View") {
    return {
      View: {
        Identification: {
          Name: doc.identification?.name,
          PURL: doc.identification?.purl,
          Version: doc.identification?.version,
        },
        Overview: doc.overview,
        GoverningViewpoint: {
          Name: doc.governingViewpoint?.name,
          Href: doc.governingViewpoint?.href,
        },
        ViewComponents: {
          ViewComponent: (doc.viewComponents || []).map((vc) => ({
            "@_id": vc.id,
            Name: vc.name,
            ModelKindRef: vc.modelKindRef,
            Description: vc.description,
            Href: vc.href,
            Content: vc.content,
          })),
        },
      },
    };
  }

  // PatternDescription
  const content = doc.content || {};
  const mapStakeholder = (s) => ({
    "@_id": s.id,
    Name: s.name,
    Role: s.role,
    Description: s.description,
    ConcernRef: s.concernRefs,
  });
  const mapConcern = (c) => ({
    "@_id": c.id,
    Name: c.name,
    Description: c.description,
    StakeholderRef: c.stakeholderRefs,
  });
  const mapAspect = (a) => ({
    "@_id": a.id,
    Name: a.name,
    Description: a.description,
    ConcernRef: a.concernRefs,
  });

  return {
    PatternDescription: {
      Identification: {
        Name: doc.identification?.name,
        PURL: doc.identification?.purl,
        Version: doc.identification?.version,
      },
      Status: {
        LastUpdated: doc.status?.lastUpdated,
        Maturity: doc.status?.maturity,
      },
      Context: {
        OriginatingDomain: doc.context?.originatingDomain,
        GeneralPurpose: doc.context?.generalPurpose,
        EntityOfInterest: doc.context?.entityOfInterest,
        Environment: doc.context?.environment,
      },
      Content: {
        PatternType: content.patternType,
        Description: content.description,
        IndirectLink: content.indirectLink,
        Viewpoints: content.viewpoints
          ? {
              Viewpoint: content.viewpoints.map((v) => ({
                Name: v.name,
                Href: v.href,
              })),
            }
          : undefined,
        Views: content.views
          ? {
              View: content.views.map((v) => ({
                Name: v.name,
                Href: v.href,
                GoverningViewpoint: v.governingViewpoint
                  ? {
                      Name: v.governingViewpoint.name,
                      Href: v.governingViewpoint.href,
                    }
                  : undefined,
              })),
            }
          : undefined,
        Provisions: content.provisions
          ? {
              Provision: content.provisions.map((p) => ({
                "@_id": p.id,
                "@_kind": p.kind,
                Statement: p.statement,
                Note: p.note,
              })),
            }
          : undefined,
        Definitions: content.definitions
          ? {
              Definition: content.definitions.map((d) => ({
                "@_id": d.id,
                Term: d.term,
                DefinitionText: d.definitionText,
                Source: d.source,
              })),
            }
          : undefined,
      },
      Stakeholders: doc.stakeholders
        ? { Stakeholder: doc.stakeholders.map(mapStakeholder) }
        : undefined,
      Concerns: doc.concerns ? { Concern: doc.concerns.map(mapConcern) } : undefined,
      Perspectives: doc.perspectives
        ? {
            Perspective: doc.perspectives.map((p) => ({
              "@_id": p.id,
              Name: p.name,
              Description: p.description,
              ConcernRef: p.concernRefs,
            })),
          }
        : undefined,
      Aspects: doc.aspects ? { Aspect: doc.aspects.map(mapAspect) } : undefined,
      Correspondences: doc.correspondences
        ? {
            Correspondence: doc.correspondences.map((c) => ({
              "@_id": c.id,
              Name: c.name,
              Relationship: c.relationship,
              From: c.from,
              To: c.to,
              Note: c.note,
            })),
          }
        : undefined,
      ArchitectureRationales: doc.architectureRationales
        ? {
            ArchitectureRationale: doc.architectureRationales.map((r) => ({
              "@_id": r.id,
              Decision: r.decision,
              Rationale: r.rationale,
              Alternatives: r.alternatives,
              ConcernRef: r.concernRefs,
              Affects: r.affects,
            })),
          }
        : undefined,
      RelatedPatterns: doc.relatedPatterns
        ? {
            RelatedPattern: doc.relatedPatterns.map((r) => ({
              TargetId: r.targetId,
              TargetType: r.targetType,
              Relationship: r.relationship,
              Note: r.note,
            })),
          }
        : undefined,
    },
  };
}

export function loadContent(filePath) {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".json")) {
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return { sourceKind: "json", xmlObj: jsonToRenderModel(doc), doc };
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
  const xmlObj = parser.parse(fs.readFileSync(filePath, "utf8"));
  return { sourceKind: "xml", xmlObj, doc: null };
}

export { asArray };
