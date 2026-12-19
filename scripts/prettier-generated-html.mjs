import { parsers as htmlParsers } from "prettier/plugins/html";

import { CONTENT_MARKERS } from "./content-renderers.mjs";
import { SHELL_MARKERS } from "./shared-shell.mjs";
import { SEO_MARKERS } from "./site-config.mjs";

const generatedRegions = [
  SEO_MARKERS,
  { start: SHELL_MARKERS.headerStart, end: SHELL_MARKERS.headerEnd },
  { start: SHELL_MARKERS.footerStart, end: SHELL_MARKERS.footerEnd },
  ...Object.values(CONTENT_MARKERS),
];

const maskGeneratedRegions = (source) => {
  let masked = source;

  for (const { start, end } of generatedRegions) {
    const openingMarker = start.trimStart();
    const regionStart = masked.indexOf(openingMarker);
    if (regionStart === -1) continue;

    const endMarkerStart = masked.indexOf(
      end,
      regionStart + openingMarker.length,
    );
    if (endMarkerStart === -1) continue;

    // The HTML printer emits comments verbatim from the original source.
    // Parse the region as one comment, keeping all source offsets and line breaks.
    const commentStart = regionStart + "<!--".length;
    const commentEnd = endMarkerStart + end.length - "-->".length;
    const commentBody = masked.slice(commentStart, commentEnd);
    masked =
      masked.slice(0, commentStart) +
      commentBody.replace(/[^\n]/g, " ") +
      masked.slice(commentEnd);
  }

  return masked;
};

export const parsers = {
  html: {
    ...htmlParsers.html,
    parse: (source, options) =>
      htmlParsers.html.parse(maskGeneratedRegions(source), options),
  },
};
