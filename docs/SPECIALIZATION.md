# Schema extension rules

Structural schema lineage uses `[[related]]` with `relationship = "extends-schema"`.

```
pattern-common.xsd / iso42010-common.xsd
        │
        ├── viewpoint.xsd          (extends-schema)
        ├── view.xsd               (extends-schema)
        └── architecture-pattern.xsd (extends-schema)
```

## Pattern-to-pattern links

Do **not** use `extends-schema` (or casual “specialization”) for domain patterns that
only share concerns. Prefer `aligns-with` or `based-on`. See [RELATIONSHIPS.md](RELATIONSHIPS.md).

1. **Core schemas** live in this repository and are versioned with semver tags.
2. **External specialization schemas** may live anywhere; register with `kind = "schema"` and `related.relationship = "extends-schema"`.
3. **Pattern instances** declare `[[conforms_to]]` and optional typed `[[related]]` entries.
