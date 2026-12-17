# Registration workflow

1. Publish a tagged release of your pattern/schema repo containing:
   - SMART XML (and XSD if a schema)
   - `pattern.toml` or `schema.toml`
   - optional Pages site URL
2. Copy the TOML into this registry under `catalog/patterns/` or `catalog/schemas/`.
3. Open a pull request. CI runs `npm run validate` and `npm run build`.
4. Maintainers set or confirm `[approval]` and merge.
5. GitHub Pages (or later IEC hosting) republishes the catalog site.

## PURL policy

Provide your own absolute `purl` (IEC, purl.org, w3id.org, DOI, publisher URL, …).
Registry `/item/<id>/` routes are convenience aliases only.
