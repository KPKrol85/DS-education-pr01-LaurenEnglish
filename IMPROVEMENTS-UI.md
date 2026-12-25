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

- **Affected area:** Shared section header on all six primary pages.
- **Evidence:** `css/utilities/utilities.css:14-18`; `index.html:213,271,322,362,428,511`; `services.html:235,355`; `packages.html:198,250`; `materials.html:256,642`; `progress.html:250,275,293`; `contact.html:184,254`
- **Current state:** `.section__header` adds 12px of inline padding, so 13 headings start 12px to the right of the cards, filters, table, or accordion below them. Four other headings outside panels do not use this padding and start on the container edge: "O mnie", "W czym mogę Ci pomóc?", "Jak interpretować oznaczenia materiałów?", and "Napisz do autora". Both alignments appear on the homepage, Services, Materials, and Contact pages. The offsets are identical at 375px and 1440px.
- **Proposed improvement:** Use the container edge as the single inline start for section headings outside panels.
- **Expected value:** Headings, cards, and section actions share one vertical line, giving long pages a more consistent scanning edge.
- **Implementation scope:** The inline padding of `.section__header`. Preserve text measures, vertical spacing, the wider pricing container, anchor offsets, and the internal padding of `.cta-panel` and `.services-process__surface`.
- **Acceptance criteria:**
  - Every section heading outside a panel starts at the same inline position as its container at 375px, 800px, and 1440px.
  - Heading and subtitle line lengths do not exceed their current measure tokens.
  - The focus outline on anchor-target headings remains fully visible at 320px.
- **Impact:** Medium
- **Effort:** Small

### IMP-UI-04 — Provide a dark-theme presentation of the brand mark

- **Status:** COMPLETED — implemented and verified.
- **Result:** The shared header and footer marks use one theme token, `--brand-logo-filter`, which renders the existing SVG in light tones in the dark theme and leaves the light theme unchanged. No asset, markup, or PWA budget change was required.
- **Verification:** On the production build in Chromium, the main shapes measured 12.58:1 against the dark header (11.41:1 minimum while scrolling) and 11.68:1 against the dark footer on all nine pages; theme switching caused no layout shift, and the mark loaded offline in both themes. Static and PWA checks passed; Playwright finished with 108 passed, 10 skipped, and 2 failed, both from one PWA routing test that fails identically without this change in the same environment. Firefox, WebKit, and real devices were not checked.
- **Impact:** Medium
- **Effort:** Small

### IMP-UI-05 — Align card rows by content instead of reserved title heights

- **Affected area:** Materials catalogue cards, Services audience and service cards, and homepage service cards.
- **Evidence:** `css/sections/resources.css:262-264`; `css/sections/services.css:190-192,198-200`; `css/components/cards.css:31-35`; `js/modules/materialsCatalog.js:25-93`
- **Current state:** From 780px, card titles reserve a fixed two or three lines so that the content below them aligns. At 800px, 1024px, and 1440px, none of the 15 catalogue titles uses its third reserved line, and all four service titles on the Services page occupy one of two reserved lines. The reservation is also too small in one case: at 1024px, one audience title wraps to four lines and pushes its description below the others.
- **Proposed improvement:** Let cards in the same row share title height based on their actual content, for example with CSS subgrid, and remove the fixed reservations.
- **Expected value:** Rows remain aligned when titles or widths change, without unused blank lines and without new height values for each card type.
- **Implementation scope:** Layout rules of the four listed card groups. Preserve card markup, spacing tokens, column counts, footer alignment, and identical results for static and filtered catalogue cards. Service cards are nested in list items, so row sharing must pass through that level. Browsers without subgrid should fall back to natural title height.
- **Acceptance criteria:**
  - Content below the titles starts at the same position within each row at 800px, 1024px, and 1440px, including the audience cards.
  - Title areas are no taller than the longest title in their row.
  - Fixed `min-block-size` values based on title line counts are removed from the listed rules.
  - Catalogue cards keep the same alignment after filtering and reset, including rows with fewer than three cards.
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
