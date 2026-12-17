# IoT-pattern-common

SC 41–controlled common assets for the IoT pattern registry prototype: **schemas** (XSD + JSON Schema), **registry site**, **authoring template**, **sample patterns**, and tooling (**Pages**, **sync**, **export**).

External / independently owned patterns (for example [IoT-pattern-arc-it](../IoT-pattern-arc-it)) stay in their own repositories and are **indexed** here via catalog TOML + publisher PURLs.

## Layout

```
IoT-pattern-common/
  schemas/                 # XSD projections + schemas/json/ canonical contracts
  docs/                    # SMART, metadata ownership, relationships
  tools/pattern-pages/     # pattern.json (+ legacy XML) → GitHub Pages
  tools/pattern-export/    # validate JSON; emit XML + ReqIF projections
  tools/sync-pattern-meta/ # pattern.json + registry.toml → pattern.toml
  registry/                # Catalog + Astro browse/search site
  templates/architecture-pattern/
  samples/
    iot-reference-architecture/
    iot-ra-business-viewpoint/
```

## Quick start — registry site

```bash
cd registry
npm install
npm run dev
```

Build (GitHub Pages base path configurable):

```bash
cd registry
REGISTRY_BASE_URL=https://k-vaughn.github.io/IoT-pattern-common/ npm run build
```

### GitHub Pages (Actions)

1. **Settings → Pages → Source: GitHub Actions**
2. Optional repo variable `REGISTRY_BASE_URL` = `https://k-vaughn.github.io/IoT-pattern-common/`
3. Push to `main` (workflow `.github/workflows/pages.yml` builds `registry/` and deploys)

External patterns (e.g. ARC-IT) run their own Pages workflow, which checks out this repo for `tools/pattern-pages` and `tools/pattern-export`.

## Quick start — generate a pattern Pages site

```bash
cd tools/pattern-pages && npm install
node src/cli.js --root ../../samples/iot-ra-business-viewpoint --out site
```

## Canonical format

Pattern body SoT is **`pattern.json`**, validated by `schemas/json/`. XML and ReqIF are projections from `tools/pattern-export`. See [docs/METADATA.md](docs/METADATA.md) and [docs/SMART-MAPPING.md](docs/SMART-MAPPING.md).

## Authoring a new pattern

1. Copy `templates/architecture-pattern/` (or start a separate repo). Prefer authoring `pattern.json` against `schemas/json/architecture-pattern.schema.json`.
2. Add `registry.toml` with `content_ref = "pattern.json"`, then run `sync-pattern-meta`.
3. Register by adding `registry/catalog/patterns/<id>.toml` (pointer only).

## Relationship to ARC-IT

ARC-IT remains external. Authors edit `pattern.json` + `registry.toml`, then generate `pattern.toml` (and optionally SMART XML). The catalog entry is only a **pointer** (see `docs/METADATA.md`).

## Metadata ownership

See [docs/METADATA.md](docs/METADATA.md).
