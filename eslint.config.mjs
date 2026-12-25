import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["shared/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["@/features/**", "@/app/**"] }],
    },
  },
  {
    files: ["features/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["@/app/**"] }],
    },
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
