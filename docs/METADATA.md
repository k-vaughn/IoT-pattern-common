# Metadata single source of truth

Avoid editing the same facts in three places. Use this ownership model:

| Concern | Edit here | Produced / consumed |
|---------|-----------|---------------------|
| Pattern body (Identification, Status, Context, Content, AD sections) | **`pattern.json`** (canonical) in the pattern repo | Pages generator; XML/ReqIF exporters; humans |
| Registry-only facts (pages URL, repo URL, keywords, lineage `related`, approval proposal, schema `conforms_to` pins) | **`registry.toml`** in the pattern repo | Input to sync |
| Published registry projection | **`pattern.toml`** (generated) | Do not hand-edit |
| SMART XML projection | **`*.xml`** (generated) | Optional commit; CI may regenerate |
| ReqIF projection | **`*.reqif`** (generated) | Optional; only when using an RM tool |
| Catalog registration | **`registry/catalog/**/*.toml` pointer** | Only `source_*` + optional approval override |

```text
pattern.json  +  registry.toml
      │                 │
      └────────┬────────┘
               ▼
         pattern.toml          ← generated (sync-pattern-meta)
               │
               ▼
catalog/patterns/<id>.toml     ← pointer (source_local / source_url)
               │
               ▼
         catalog.json / site   ← registry build resolves pointer

pattern.json
      │
      ├──► ARC-IT_pattern.xml  ← optional SMART / XSD projection (pattern-export xml)
      └──► pattern.reqif       ← optional RM import (pattern-export reqif)
```

## Required files to register a pattern

**Authors maintain:**

| File | Role |
|------|------|
| `pattern.json` (or `viewpoint.json` / type-specific) | Canonical body SoT (JSON Schema–validated) |
| `registry.toml` | Registry-only facts |

**Generated (commit or CI-produce before register; do not hand-edit):**

| File | Role |
|------|------|
| `pattern.toml` | Registry sidecar resolved by catalog pointers |

**Not required in the pattern repo:**

| File | Role |
|------|------|
| ReqIF | Optional RM export |
| SMART XML | Optional projection (CI or committed artifact) |
| Pages `site/` | Generated for GitHub Pages |
| Schemas | Live in `IoT-pattern-common` |

**On the registry side:** a thin catalog pointer under `registry/catalog/patterns/<id>.toml`.

Minimum: **`pattern.json` + `registry.toml` → sync → `pattern.toml`, plus a catalog pointer.**

## Author workflow (pattern repo)

1. Edit `pattern.json` for content (validate with `tools/pattern-export`).
2. Edit `registry.toml` for URLs, keywords, `[[related]]`, proposed approval; set `content_ref = "pattern.json"`.
3. Run sync (writes `pattern.toml`):
   ```bash
   node ../IoT-pattern-common/tools/sync-pattern-meta/sync.mjs --root .
   ```
4. Optionally regenerate SMART XML / ReqIF:
   ```bash
   node ../IoT-pattern-common/tools/pattern-export/src/cli.js xml --in pattern.json --out pattern.xml
   node ../IoT-pattern-common/tools/pattern-export/src/cli.js reqif --in pattern.json --out build/pattern.reqif
   ```
5. Commit `pattern.json`, `registry.toml`, and generated `pattern.toml` (and XML if you keep the projection in-repo).
6. Registry maintainers keep a thin catalog pointer; they do not copy fields by hand.

Legacy XML `content_ref` is still accepted by sync and Pages during migration.

## Schema entries in this monorepo

- **XSD (XML projection contract):** `schemas/*.xsd`
- **JSON Schema (canonical SoT contract):** `schemas/json/*.schema.json`
- Schema sidecars live once under `schemas/meta/*.toml`. Catalog files under `registry/catalog/schemas/` are pointers to those files.
