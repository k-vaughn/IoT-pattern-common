# SMART standards mapping (Level 2 / Level 3)

This repository’s XML schemas target the ISO/IEC SMART maturity model
(IDiS / Machine Readable Standards):

| Level | Meaning | Platform approach |
|-------|---------|-------------------|
| **2** | Machine-readable *document* | Authoritative bodies are XSD-validated XML. Human HTML is generated (see `tools/pattern-pages`). Content is separated from presentation. |
| **3** | Machine-readable *content* | Addressable units carry required `@id`. Relationships are explicit (`ConcernRef`, `StakeholderRef`, `Correspondence`, `conforms_to` / `specializes` in TOML). Optional `Provision` and `Definition` elements expose granular stipulations and terms. |

## Addressable units (required `@id`)

- Stakeholder, Concern, Perspective, Aspect
- ModelKind, Legend
- Correspondence, CorrespondenceRule, ArchitectureRationale
- ViewComponent

## Optional Level 3 hooks

- `Provision` (`@id`, `@kind` ∈ requirement | recommendation | permission | …)
- `Definition` (`@id`, Term, DefinitionText) — TBX-friendly

## Toward NISO STS

Full STS packaging is out of scope for the prototype. Suggested mapping:

| Pattern XML | STS-oriented concept |
|-------------|----------------------|
| `Definition` | `term-sec` / TBX term entry |
| `Provision[@kind='requirement']` | requirement / normative statement |
| `Provision[@kind='recommendation']` | recommendation |
| Sectional XML (Identification, Status, …) | front-matter / body sections |
| `@id` | persistent fragment identifiers |

IEC migration can wrap these units in STS without rewriting pattern semantics.
