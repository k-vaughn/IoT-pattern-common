# pattern-pages

Generate a human-readable static site from a pattern repository’s canonical JSON (or legacy XML) and `pattern.toml`.

**Preferred input:** `content_ref` pointing at `pattern.json`.

```bash
cd tools/pattern-pages && npm install
node src/cli.js --root /path/to/pattern-repo --out site
```

Output: `site/index.html` + `site/styles.css` suitable for GitHub Pages.

SMART XML / ReqIF projections are produced separately by `tools/pattern-export`.
