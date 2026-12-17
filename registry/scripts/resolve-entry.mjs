import fs from "node:fs";
import path from "node:path";
import { parse as parseToml } from "smol-toml";

/**
 * If entry has entry_source = "sidecar", load pattern.toml from source_local
 * (relative to monorepo root) or source_url, then apply pointer-level overrides.
 */
export async function resolveCatalogEntry(pointer, { monorepoRoot, catalogFile }) {
  if (pointer.entry_source !== "sidecar") {
    return { ...pointer };
  }

  let sidecarRaw = null;
  let resolvedFrom = null;

  if (pointer.source_local) {
    const localPath = path.resolve(monorepoRoot, pointer.source_local);
    if (fs.existsSync(localPath)) {
      sidecarRaw = fs.readFileSync(localPath, "utf8");
      resolvedFrom = localPath;
    }
  }

  if (!sidecarRaw && pointer.source_url) {
    const res = await fetch(pointer.source_url);
    if (!res.ok) {
      throw new Error(
        `Failed to fetch sidecar for ${pointer.id}: ${pointer.source_url} (${res.status})`
      );
    }
    sidecarRaw = await res.text();
    resolvedFrom = pointer.source_url;
  }

  if (!sidecarRaw) {
    throw new Error(
      `Catalog pointer ${catalogFile} (${pointer.id}) could not resolve source_local or source_url`
    );
  }

  const sidecar = parseToml(sidecarRaw);
  const merged = {
    ...sidecar,
    ...Object.fromEntries(
      Object.entries(pointer).filter(
        ([k]) =>
          ![
            "entry_source",
            "source_local",
            "source_url",
            "approval",
            "name",
            "purl",
            "version",
            "description",
            "pattern_type",
            "maturity",
            "last_updated",
            "originating_domain",
            "general_purpose",
            "entity_of_interest",
            "content_ref",
            "keywords",
            "conforms_to",
            "related",
            "specializes",
            "repository",
            "pages_url",
            "homepage",
            "purl_engine",
            "git_tag",
          ].includes(k)
      )
    ),
    id: pointer.id || sidecar.id,
    kind: pointer.kind || sidecar.kind,
    _resolved_from: resolvedFrom,
  };

  // Pointer approval overrides sidecar when present
  if (pointer.approval) {
    merged.approval = { ...(sidecar.approval || {}), ...pointer.approval };
  }

  return merged;
}
