// Linter: fixed rules that catch sloppy code before a person reads it.
// Kept small on purpose: the recommended sets plus a few anti-slop rules.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["node_modules/**", "snapshot/**", "dist/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Plain Node scripts (.mjs) run outside TypeScript.
    files: ["**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
  {
    rules: {
      // Dead code and leftovers an agent forgot to remove.
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-unreachable": "error",
      // Copy-paste duplicates in one file.
      "no-dupe-else-if": "error",
      "no-duplicate-imports": "error",
      // Functions that grew too tangled to review (Dex's "cyclomatic complexity").
      complexity: ["warn", 15],
      "max-depth": ["warn", 4],
    },
  },
);
