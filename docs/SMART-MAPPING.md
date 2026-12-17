# SMART standards mapping (Level 2 / Level 3)

This repository targets the ISO/IEC SMART maturity model
(IDiS / Machine Readable Standards):

| Level | Meaning | Platform approach |
|-------|---------|-------------------|
| **2** | Machine-readable *document* | **Canonical SoT is JSON** (`pattern.json`), validated by JSON Schema. A **SMART XML projection** (XSD-validated) is derived for IEC-facing interchange. Human HTML is generated (see `tools/pattern-pages`). Content is separated from presentation. |
| **3** | Machine-readable *content* | Addressable units carry required `id`. Relationships are explicit (`concernRefs`, `stakeholderRefs`, correspondences, `conforms_to` / relationship edges in TOML). Optional `provisions` and `definitions` expose granular stipulations and terms. The same units appear as `@id` in the XML projection. |

XML is a **SMART projection**, not the authoring source of truth. ReqIF is a separate **RM-tool projection** (not required for SMART or registry registration).

## Addressable units (required `id` / `@id`)

- Stakeholder, Concern, Perspective, Aspect
- ModelKind, Legend
- Correspondence, CorrespondenceRule, ArchitectureRationale
- ViewComponent
- Provision, Definition (when present)

## Optional Level 3 hooks

- `Provision` (`id`, `kind` ∈ requirement | recommendation | permission | …)
- `Definition` (`id`, term, definitionText) — TBX-friendly

## Toward NISO STS

Full STS packaging is out of scope for the prototype. Suggested mapping:

| Canonical / XML unit | STS-oriented concept |
|----------------------|----------------------|
| `Definition` | `term-sec` / TBX term entry |
| `Provision` kind `requirement` | requirement / normative statement |
| `Provision` kind `recommendation` | recommendation |
| Sectional content (Identification, Status, …) | front-matter / body sections |
| `id` / `@id` | persistent fragment identifiers |

IEC migration can wrap these units in STS without rewriting pattern semantics.

## Tooling

| Tool | Role |
|------|------|
| `tools/pattern-export` | Validate JSON; emit XML and ReqIF projections |
| `tools/pattern-pages` | JSON (or legacy XML) → human Pages HTML |
| `tools/sync-pattern-meta` | JSON + `registry.toml` → `pattern.toml` |
