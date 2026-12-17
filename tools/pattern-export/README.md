# pattern-export

Validate canonical pattern JSON and emit projections:

- **XML** — SMART / XSD-shaped interchange (`architecture-pattern.xsd`, …)
- **ReqIF** — RM-tool import bridge (provisions, definitions, concerns, stakeholders)

```bash
npm install
node src/cli.js validate --in ../../path/to/pattern.json
node src/cli.js xml --in ../../path/to/pattern.json --out pattern.xml
node src/cli.js reqif --in ../../path/to/pattern.json --out pattern.reqif
```

JSON Schema contracts live in `schemas/json/`.
