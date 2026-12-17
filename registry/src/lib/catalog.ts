import catalog from "../data/catalog.json";

export type CatalogEntry = {
  id: string;
  kind: "pattern" | "schema";
  pattern_type?: string;
  name: string;
  purl: string;
  purl_engine?: string;
  version: string;
  maturity?: string;
  originating_domain?: string;
  general_purpose?: string;
  description?: string;
  content_ref?: string;
  content_url?: string;
  homepage?: string;
  pages_url?: string;
  repository?: string;
  keywords?: string[];
  conforms_to?: { purl?: string; href?: string }[];
  related?: { purl: string; relationship: string; note?: string }[];
  specializes?: { purl: string }[];
  approval?: { status?: string; body?: string };
  _catalog_path?: string;
};

export function allEntries(): CatalogEntry[] {
  return catalog.entries as CatalogEntry[];
}

export function patterns(): CatalogEntry[] {
  return allEntries().filter((e) => e.kind === "pattern");
}

export function schemas(): CatalogEntry[] {
  return allEntries().filter((e) => e.kind === "schema");
}

export function findByIdVersion(id: string, version?: string): CatalogEntry | undefined {
  const list = allEntries().filter((e) => e.id === id);
  if (!list.length) return undefined;
  if (!version) {
    return [...list].sort((a, b) => String(b.version).localeCompare(String(a.version), undefined, { numeric: true }))[0];
  }
  return list.find((e) => e.version === version);
}

export function findByPurl(purl: string): CatalogEntry | undefined {
  return allEntries().find((e) => e.purl === purl);
}

export function itemPath(entry: CatalogEntry, base: string): string {
  return `${base}item/${entry.id}/`;
}

export function itemVersionPath(entry: CatalogEntry, base: string): string {
  return `${base}item/${entry.id}@${entry.version}/`;
}
