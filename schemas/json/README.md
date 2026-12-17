# Canonical JSON schemas

These JSON Schema (draft 2020-12) documents are the **validation contract** for pattern body source of truth (`.json` files in pattern repositories).

| File | Document root | Mirrors |
|------|---------------|---------|
| `defs.schema.json` | Shared `$defs` | `pattern-common.xsd`, `iso42010-common.xsd` |
| `architecture-pattern.schema.json` | `PatternDescription` | `architecture-pattern.xsd` |
| `viewpoint.schema.json` | `Viewpoint` | `viewpoint.xsd` |
| `view.schema.json` | `View` | `view.xsd` |

XSD-validated XML and ReqIF are **projections** produced by `tools/pattern-export`. Do not treat XML as the authoring SoT.
