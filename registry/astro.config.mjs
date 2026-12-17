import { defineConfig } from "astro/config";

const base = process.env.REGISTRY_BASE_URL
  ? new URL(process.env.REGISTRY_BASE_URL).pathname.replace(/\/$/, "") || "/"
  : "/IoT-pattern-common";

export default defineConfig({
  site: process.env.REGISTRY_BASE_URL || "https://example.github.io",
  base: base === "/" ? "/" : base,
  trailingSlash: "always",
});
