# pattern-pages

Generate a human-readable static site from a pattern repository’s SMART XML and `pattern.toml`.

```bash
cd tools/pattern-pages && npm install
node src/cli.js --root /path/to/pattern-repo --out site
```

Output: `site/index.html` + `site/styles.css` suitable for GitHub Pages.
