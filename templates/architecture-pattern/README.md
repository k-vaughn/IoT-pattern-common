# Architecture pattern template

Starter stub for a new SC 41 architecture pattern.

**Canonical SoT:** `pattern.json` (JSON Schema in `../../schemas/json/`).  
**Registry facts:** `registry.toml` → sync to `pattern.toml`.  
**SMART XML:** optional projection via `tools/pattern-export` (do not hand-edit as SoT).

```bash
# validate canonical JSON
cd ../../tools/pattern-export && npm install
node src/cli.js validate --in ../../templates/architecture-pattern/pattern.json

# sync registry sidecar
node ../../tools/sync-pattern-meta/sync.mjs --root ../../templates/architecture-pattern

# optional SMART XML projection
node src/cli.js xml --in ../../templates/architecture-pattern/pattern.json --out ../../templates/architecture-pattern/pattern.xml

# generate Pages
cd ../../tools/pattern-pages && npm install
node src/cli.js --root ../../templates/architecture-pattern --out site
```

Then register by adding a catalog **pointer** under `registry/catalog/patterns/` (see `docs/METADATA.md`).
