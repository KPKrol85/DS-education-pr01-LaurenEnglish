import { ALL_PAGES } from "./scripts/site-config.mjs";
import * as generatedHtml from "./scripts/prettier-generated-html.mjs";

export default {
  overrides: [
    {
      files: ALL_PAGES.map(({ file }) => `./${file}`),
      options: { plugins: [generatedHtml] },
    },
  ],
};
