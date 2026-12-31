# Lauren English — UX Improvements

**Analysis date:** 2026-12-31
**Project type:** Static multi-page educational demonstration website and PWA, built with vanilla JavaScript, token-first CSS, and Vite
**Analysis mode:** Evidence-based UX improvement review
**Focus:** Project-wide UX

## Improvement overview

The main journeys are complete and usable: visitors can browse the sample offer, compare packages, filter materials, keep a local progress journal, and contact the project author. Navigation, disclosures, form labels, and no-JavaScript fallbacks are consistent across pages.

The main opportunities concern feedback. The catalogue does not show which filter choices lead to results, and the journal does not always show what happened to the user's data or progress. The mobile menu also has a limited way out for touch users.

The review identified five improvements. All of them refine existing interactions and need no new dependencies, routes, or stored data.

## Proposed improvements

### IMP-UX-01 — Show how many materials each filter option returns

- **Status:** COMPLETED — implemented and verified.
- **Result:** Every option in the three catalogue filters shows how many materials it returns with the other two filters unchanged, derived from `filterMaterials`. Filter values restored by browser history now also update the cards, counts, empty state, and reset control.
- **Verification:** One focused Playwright test passed in the desktop and mobile Chromium projects, covering the acceptance criteria, every filter combination, and history restoration. JavaScript lint and the HTML, content, data, and production-build validators passed; Firefox, Safari, and screen readers were not checked.
- **Impact:** High
- **Effort:** Medium

### IMP-UX-02 — Keep the learning streak visible before today's session

- **Status:** COMPLETED — implemented and verified.
- **Result:** While today has no completed session, the summary shows the streak that ended yesterday and a note that marking today's session continues it. Stored data, goals, and weekly totals are unchanged, and the 14-day history still limits the longest visible streak.
- **Verification:** One focused Playwright test passed in the desktop Chromium project, covering the acceptance criteria, repeated and undone sessions, reload, reset, stored history, and the note's fit at 320, 768, and 1440px. JavaScript lint and the HTML, content, data, and PWA source validators passed; the four updated existing streak expectations, the mobile project, Firefox, Safari, and screen readers were not checked.
- **Impact:** Medium
- **Effort:** Small

### IMP-UX-03 — Confirm journal export and reset next to their buttons

- **Status:** COMPLETED — implemented and verified.
- **Result:** The existing export and reset messages are shown below their buttons until the next journal action or a page reload, and cancelling a reset clears them. The same live region receives one update per result and keeps goal and session messages visually hidden and temporary.
- **Verification:** One focused Playwright test passed in the desktop Chromium project, covering the acceptance criteria at 375 and 1440px, repeated exports, and message timing. JavaScript lint and the HTML, content, CSS, data, and PWA source validators passed; the rest of the journal suite, the mobile project, Firefox, Safari, and screen readers were not checked.
- **Impact:** Medium
- **Effort:** Small

### IMP-UX-04 — Tell users when journal entries will not be kept

- **Status:** COMPLETED — implemented and verified.
- **Result:** When a goal, session, or reset change cannot be saved in the browser, one persistent alert above the journal controls says that changes last only until the page is reloaded or closed and refers to the JSON export. It clears after a later successful save or reset, and a reset that cannot remove the stored data says beside its button that the data may return after a reload. The in-memory fallback, stored data, and export format are unchanged.
- **Verification:** One focused Playwright test passed in the desktop Chromium project, covering the acceptance criteria at 375 and 1440px with rejected writes, failed removal, and unavailable storage. JavaScript lint and the HTML, content, CSS, data, and PWA source validators passed; the rest of the journal suite, the mobile project, Firefox, Safari, and screen readers were not checked.
- **Impact:** Medium
- **Effort:** Small

### IMP-UX-05 — Close the mobile menu by tapping outside it

- **Status:** COMPLETED — implemented and verified.
- **Result:** Below 1280px, the first tap or click outside the open menu closes it, returns focus to the menu button, and restores page scrolling without following a link or activating a control underneath. The next interaction works normally, and the menu's appearance, existing ways to close it, and desktop navigation are unchanged.
- **Verification:** One focused Playwright test passed against the production build with touch in the mobile and mouse input in the desktop Chromium project, covering the acceptance criteria, keyboard behavior, the 1279/1280px breakpoint, and an unchanged scroll position when the menu is opened and closed on a scrolled page at 375 × 812px. JavaScript lint and the HTML, content, and PWA source validators passed. The rest of the interaction suite, Firefox, Safari (including iOS), physical devices, and screen readers were not checked.
- **Impact:** Medium
- **Effort:** Small

## Selection summary

The selected improvements cover the project's two interactive tools and the navigation shared by most pages. Each one builds on behavior or data that already exists in the canonical sources.

All five can be implemented independently. IMP-UX-03 and IMP-UX-04 both add visible messages to the journal, so implementing them in that order allows a shared presentation. IMP-UX-02 requires an owner decision on how the streak is defined before work begins.

Four proposals are small and one is medium, which makes the set a reasonable candidate backlog for a focused development day. Completion within one day is not guaranteed.

## Analysis limitations

- Browser checks used canonical sources served locally in headless Chromium, mainly at 375 × 812px and 1440 × 900px. The production build, live site, Firefox, Safari, physical devices, and screen readers were not checked.
- No user research or analytics were available. Expected user value is a reasoned assessment, not a measured result.
- In Chromium, returning to the catalogue with the Back button can restore a selected filter while the list shows all 15 materials. This appears to be a defect and is not included as a proposal, but it should be resolved before or together with IMP-UX-01, because option counts depend on the active filters.
- Project validators and automated test suites were not run, because the review changed no implementation files.
