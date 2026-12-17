# IoT-pattern-common

SC 41–controlled common assets for the IoT pattern registry prototype: **schemas**, **registry site**, **authoring template**, **sample patterns**, and the **Pages generator**.

External / independently owned patterns (for example [IoT-pattern-arc-it](../IoT-pattern-arc-it)) stay in their own repositories and are **indexed** here via catalog TOML + publisher PURLs.

## Layout

```
IoT-pattern-common/
  schemas/                 # Core XSDs + schema meta TOML
  docs/                    # SMART, relationships, specialization notes
  tools/pattern-pages/     # XML+TOML → GitHub Pages generator
  registry/                # Catalog + Astro browse/search site
  templates/architecture-pattern/   # Starter pattern stub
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

External patterns (e.g. ARC-IT) run their own Pages workflow, which checks out this repo for `tools/pattern-pages`.

## Quick start — generate a pattern Pages site

```bash
cd tools/pattern-pages && npm install
node src/cli.js --root ../../samples/iot-ra-business-viewpoint --out site
```

## Authoring a new pattern

1. Copy `templates/architecture-pattern/` (or start a separate repo and reference `schemas/` by URL once published).
2. Edit `pattern.toml` + XML; validate against `schemas/architecture-pattern.xsd`.
3. Register by adding `registry/catalog/patterns/<id>.toml`.

## Relationship to ARC-IT

ARC-IT remains external. It should `conforms_to` schemas in this repo (local sibling path or tagged GitHub raw URL) and appear in `registry/catalog/patterns/arc-it.toml`.
