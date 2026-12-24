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

- **Affected area:** Shared accordion component on the homepage and Packages page.
- **Evidence:** `css/components/accordion.css:6-62`; `js/modules/accordion.js:11-16`; `index.html:518-534`; `packages.html:255-264`; `scripts/check-public-content.mjs:289-290,411,471`
- **Current state:** Triggers contain only the question text. A collapsed item renders as an outlined rounded box without an icon, so it resembles a text field. State is exposed through `aria-expanded`, but the only visual cue is the panel itself. Answers also differ between pages: 15px text limited to 32rem on the homepage, and 16px text across the full panel width on Packages. Answer text starts 8px to the right of the question.
- **Proposed improvement:** Add a decorative indicator at the inline end of each trigger that changes with `aria-expanded`, and apply one answer style and one inline edge to both pages. The CSS chevron used by the catalogue selects is a suitable visual precedent.
- **Expected value:** Items are recognizable as expandable before interaction, and both FAQ sections look like the same component.
- **Implementation scope:** `css/components/accordion.css`. Preserve markup, accessible names, ARIA state, keyboard behavior, corner radii, and the no-JavaScript presentation with disabled triggers. The content validator expects plain text inside Packages panels, so unify the answer style through the panel or update the validator in the same task.
- **Acceptance criteria:**
  - Every enabled trigger shows an indicator whose collapsed and expanded forms differ in both themes.
  - The indicator does not change the trigger's accessible name and does not overlap wrapped questions at 320px.
  - Answers on both pages share the same font size, maximum line length, and inline start edge as their question.
  - Indicator motion is disabled under `prefers-reduced-motion`.
  - `check:content`, `check:css`, and the existing accordion tests pass.
- **Impact:** High
- **Effort:** Small

### IMP-UI-02 — Bring the standalone status pages into the shared visual identity

- **Affected area:** `404.html`, `offline.html`, and `thank-you.html`.
- **Evidence:** `404.html:24-30`; `offline.html:22-28`; `thank-you.html:24-37`; `css/sections/offline.css:1-6`; `css/base/base.css:171-176`; `js/main.js:27-42`; `scripts/pwa-config.mjs:162,174-182`
- **Current state:** The pages contain a heading, one sentence, and buttons on a plain background, without the brand mark or a surface. Headings use the browser default size (32px). The single button on the 404 and offline pages stretches to 420px, while the confirmation page aligns its buttons left under centered text. Theme initialization exits when a page has no theme toggle, so these pages render light even when the dark theme is stored.
- **Proposed improvement:** Define one centered status-page composition with the brand mark, a shared surface, token-based heading and text styles, and one action layout. Apply the stored theme on these pages without adding a toggle.
- **Expected value:** Visitors who submit the form, lose the connection, or follow a wrong address stay within the same visual identity and theme.
- **Implementation scope:** The three documents, `css/sections/offline.css`, and theme initialization in `js/main.js`. Preserve approved copy, destinations, `noindex` metadata, the Netlify confirmation route, and offline availability. The brand mark is already precached, so no new asset is needed.
- **Acceptance criteria:**
  - All three pages show the brand mark and use the same surface, heading size, and action alignment.
  - With the dark theme stored, each page renders with dark-theme tokens; without a stored preference, it remains light.
  - The composition does not overflow at 320px.
  - The offline page renders completely, including the brand mark, without a network connection.
  - `check:content`, `check:seo`, and `check:pwa` pass.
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

- **Affected area:** Shared header and footer on nine pages.
- **Evidence:** `assets/img/logo/logo.svg`; `scripts/shared-shell.mjs:243,290`; `css/components/navigation.css:54-63`; `css/sections/footer.css:32-38`; `css/tokens/tokens.css:99-101`; `scripts/pwa-config.mjs:197`
- **Current state:** Both themes use the same SVG. Its main shapes are filled with `#116254`, which has a calculated contrast of 6.76:1 against the light page background, 2.58:1 against the dark page background, and 2.39:1 against the dark footer surface. In the dark theme the figure and ring recede, while the small light detail becomes the most prominent part of the mark.
- **Proposed improvement:** Add a dark-theme presentation that keeps the geometry of the mark, using either a light-toned variant or a consistent light backing shape.
- **Expected value:** The brand mark keeps comparable prominence in both themes beside the site name.
- **Implementation scope:** Brand asset or its shared styling, generated through `scripts/shared-shell.mjs`. The owner should approve the visual variant. Preserve logo dimensions, header shrink behavior, empty alternative text, favicons, and social images. The PWA budget allows one brand logo request, so a second file requires a deliberate update of the budget and precache contract.
- **Acceptance criteria:**
  - In the dark theme, the main shapes reach at least 3:1 against both the header and footer backgrounds.
  - The light-theme mark is unchanged.
  - Switching themes updates the header and footer marks without layout shift.
  - The mark is available offline in both themes, and `check:html` and `check:pwa` pass.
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
