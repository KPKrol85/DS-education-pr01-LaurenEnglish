import js from "@eslint/js";
import globals from "globals";

const sourceFiles = ["**/*.{js,mjs,cjs}"];
const nodeFiles = [
  "scripts/**/*.{js,mjs}",
  "playwright.config.mjs",
  "playwright.server.mjs",
  "playwright.vite-pwa.config.mjs",
  "tests/image-pipeline.test.mjs",
  "vite.config.mjs",
];

export default [
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      ".vite-public/**",
      ".claude/worktrees/**",
      "assets/build/**",
      "playwright-report/**",
      "test-results/**",
      "coverage/**",
    ],
  },
  {
    files: sourceFiles,
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["js/**/*.js"],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: nodeFiles,
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ["tests/e2e/**/*.{js,mjs}"],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
  {
    files: ["service-worker.template.js"],
    languageOptions: {
      globals: globals.serviceworker,
    },
  },
  {
    files: ["postcss.config.cjs"],
    languageOptions: {
      globals: globals.node,
      sourceType: "commonjs",
    },
  },
];
