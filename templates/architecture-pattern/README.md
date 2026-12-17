# Architecture pattern template

Starter stub for a new SC 41 architecture pattern.

Schemas live in the monorepo at `../../schemas/` (do not vendor copies here).

```bash
# validate
xmllint --noout --schema ../../schemas/architecture-pattern.xsd pattern.xml

# generate Pages
cd ../../tools/pattern-pages && npm install
node src/cli.js --root ../../templates/architecture-pattern --out site
```

Then register by adding an entry under `registry/catalog/patterns/`.
