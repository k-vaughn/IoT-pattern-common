# Registration workflow

1. In the pattern repo, maintain **`pattern.json`** (canonical content) and **`registry.toml`** (URLs, keywords, related, approval).
2. Generate the published sidecar (do not hand-edit):
   ```bash
   node ../IoT-pattern-common/tools/sync-pattern-meta/sync.mjs --root .
   ```
3. Open a PR on this registry adding a **pointer** under `catalog/patterns/<id>.toml`:
   ```toml
   id = "my-pattern"
   kind = "pattern"
   entry_source = "sidecar"
   source_local = "../my-pattern-repo/pattern.toml"
   source_url = "https://raw.githubusercontent.com/org/my-pattern/main/pattern.toml"
   [approval]
   status = "registered"
   body = "IEC"
   ```
4. CI resolves the sidecar, validates, and builds the site. Maintainers may override `[approval]` on the pointer only.
5. GitHub Pages republishes the catalog.

**Not required for registration:** ReqIF, SMART XML, or a Pages `site/` directory. Those are optional projections.

See `docs/METADATA.md` in the monorepo root.

## PURL policy

Provide your own absolute `purl` (IEC, purl.org, w3id.org, DOI, publisher URL, …).
Registry `/item/<id>/` routes are convenience aliases only.
