import { defineConfig } from "astro/config";

const base = process.env.REGISTRY_BASE_URL
  ? new URL(process.env.REGISTRY_BASE_URL).pathname.replace(/\/$/, "") || "/"
  : "/IoT-pattern-common";

export default defineConfig({
  site: process.env.REGISTRY_BASE_URL || "https://k-vaughn.github.io/IoT-pattern-common/",
  base: base === "/" ? "/" : base,
  trailingSlash: "always",
});
