import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored pdf.js worker, copied from node_modules on install.
    "public/pdf.worker.min.mjs",
    // The landing page and its vendored design kit (built and checked with the design skill).
    "public/site/**",
    ".taste-skill/**",
    "public/site/.taste-skill/**",
  ]),
]);

export default eslintConfig;
