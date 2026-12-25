# Lauren English — UI Improvements

**Analysis date:** 2026-12-24
**Project type:** Static multi-page educational website with vanilla JavaScript, token-first CSS, and Vite-built PWA assets
**Analysis mode:** Evidence-based UI improvement review
**Focus:** Project-wide UI

## Improvement overview

The interface has a consistent visual base: semantic color tokens for both themes, a shared spacing scale, reusable cards and calls to action, and a common header and footer on nine of twelve pages.

The main opportunities concern details that this base does not yet cover: the visible state of the FAQ accordion, the three standalone status pages, the alignment of section headings, the brand mark in the dark theme, and card rows that depend on fixed title heights.

## Proposed improvements

### IMP-UI-01 — Show the expanded and collapsed state of FAQ items

- **Status:** COMPLETED — implemented and verified.
- **Result:** Enabled FAQ triggers show a decorative circular chevron that is outlined when collapsed and filled and reversed when expanded. Expanded items use a primary border and a soft surface. Answers on the homepage and Packages page share 15px text, a 32rem measure, and the inline start edge of their question.
- **Verification:** `check:content`, `check:css`, and the interaction, responsive, theme, and PWA Playwright suites passed (47 passed, 9 project-specific skips). Both FAQ sections were measured in Chromium in light and dark themes at 320px, 800px, and 1440px, including wrapped questions, accessible names, keyboard operation, reduced motion, and the no-JavaScript view. Firefox, WebKit, and real devices were not checked.
- **Impact:** High
- **Effort:** Small

### IMP-UI-02 — Bring the standalone status pages into the shared visual identity

- **Status:** COMPLETED — implemented and verified.
- **Result:** The 404, offline, and confirmation pages share one centered surface with the brand mark and name, token-based heading and text styles, and one action layout: full-width buttons on narrow screens and a centered row from 480px. The stored theme is applied on every page, with or without a theme toggle; light remains the default.
- **Verification:** On the production build, all three pages rendered identically styled surfaces, headings, and marks at 320px, 800px, and 1440px in both themes in Chromium and WebKit, without horizontal overflow. Stored, missing, invalid, and unavailable preferences, keyboard focus, the no-JavaScript view, and the offline fallback with the server stopped passed in Chromium. Static and PWA checks passed; Playwright finished with 107 passed, 10 skipped, and 3 failed under high external CPU load, and all 3 passed when rerun alone. Firefox and real devices were not checked.
- **Impact:** Medium
- **Effort:** Medium

### IMP-UI-03 — Align section headings with the content below them

- **Status:** COMPLETED — implemented and verified.
- **Result:** The shared section header no longer adds inline padding, so all 13 affected headings start on the container edge together with their subtitles, notes, content, and section actions. Text measures, vertical spacing, the wider pricing container, anchor offsets, and panel padding are unchanged.
- **Verification:** On the production build in Chromium, heading offsets changed from 12px to 0px on all six primary pages at 320px, 375px, 800px, 1024px, and 1440px in both themes, without horizontal overflow; focus outlines on headings of offset anchor targets were fully visible at 320px. Static, build, and PWA contract checks passed; Playwright finished with 99 passed, 10 skipped, and 11 failed, of which 10 PWA failures occur identically without this change in the same environment and 1 journal test passed when rerun alone. Firefox, WebKit, and real devices were not checked.
- **Impact:** Medium
- **Effort:** Small

### IMP-UI-04 — Provide a dark-theme presentation of the brand mark

- **Status:** COMPLETED — implemented and verified.
- **Result:** The shared header and footer marks use one theme token, `--brand-logo-filter`, which renders the existing SVG in light tones in the dark theme and leaves the light theme unchanged. No asset, markup, or PWA budget change was required.
- **Verification:** On the production build in Chromium, the main shapes measured 12.58:1 against the dark header (11.41:1 minimum while scrolling) and 11.68:1 against the dark footer on all nine pages; theme switching caused no layout shift, and the mark loaded offline in both themes. Static and PWA checks passed; Playwright finished with 108 passed, 10 skipped, and 2 failed, both from one PWA routing test that fails identically without this change in the same environment. Firefox, WebKit, and real devices were not checked.
- **Impact:** Medium
- **Effort:** Small

### IMP-UI-05 — Align card rows by content instead of reserved title heights

- **Status:** COMPLETED — implemented and verified.
- **Result:** From 780px, the four card groups share row tracks with their parent grids through CSS subgrid, so the longest title in each row sets the title height; Services list items pass the tracks on to their cards. All four fixed title heights are removed, and browsers without subgrid use natural title heights. Column counts, spacing, footer and badge alignment, and layouts below 780px are unchanged.
- **Verification:** On the production build in Chromium, title areas matched the longest title and content below started at one position in all 414 measured rows at 22 widths from 320px to 1920px, with identical geometry in both themes at five widths; the 24.3px offset between audience cards at 1024px is gone. Filtering, reset, incomplete rows, static and no-JavaScript cards, the fallback, keyboard focus, and text spacing passed. Static, build, and PWA contract checks passed; Playwright finished with 99 passed, 10 skipped, and 11 failed, of which 10 PWA failures occur identically without this change and 1 journal test fails intermittently on both builds. Firefox, WebKit, and real devices were not checked.
- **Impact:** Medium
- **Effort:** Medium

## Selection summary

The proposals were selected for their visible effect on shared components, the number of pages they affect, and the availability of direct source and rendering evidence. None requires new content, a dependency, or a change of visual direction.

IMP-UI-01, IMP-UI-03, and IMP-UI-05 are independent. IMP-UI-02 and IMP-UI-04 are related: if both are approved, the dark-theme brand mark should be defined first so that the status pages can reuse it.

## Analysis limitations

- Pages were rendered from canonical sources in headless Chromium through a temporary local server, not from the production build or live site. Firefox, WebKit, and real devices were not checked.
- Measurements were taken at selected widths between 375px and 1440px. Intermediate widths may wrap titles differently.
- Contrast values were calculated from source colors. They describe visual prominence and are not an accessibility conformance assessment.
- Project validators and automated test suites were not run. Impact and effort ratings are estimates.
