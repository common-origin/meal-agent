import { defineConfig, globalIgnores } from "eslint/config";
import commonOrigin from "@common-origin/eslint-plugin";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const designSystemRulesOff = Object.fromEntries(
  Object.keys(commonOrigin.rules).map((rule) => [`@common-origin/${rule}`, "off"]),
);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The design system's rules: tokens rather than raw values, components rather
  // than hand-built lookalikes.
  commonOrigin.configs.recommended,
  commonOrigin.configs.css,
  {
    // Emails need inline values: mail clients don't support CSS variables or the
    // design system's styles.
    files: ["src/emails/**"],
    rules: designSystemRulesOff,
  },
  {
    // Owner-only diagnostic pages, not product UI.
    files: ["src/app/debug/**", "src/app/admin/debug/**"],
    rules: designSystemRulesOff,
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
