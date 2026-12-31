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

- **Affected journey:** Filtering the catalogue on `materials.html`.
- **Evidence:** `js/modules/materialsCatalog.js:106-159`, `js/data/materialFilters.js:1-25`, `materials.html:243-324`, `materials.html:588-591`
- **Current experience:** The three filters list every option without indicating whether it returns anything. With the current 15 materials, 18 of 36 category and level pairs return no results, as do 53 of 72 combinations that use all three filters. The user learns this only after choosing, from "Znaleziono 0 materiałów" and a general message to change the filters.
- **Proposed improvement:** Show in each filter option the number of materials it would return with the other two filters unchanged.
- **Expected user value:** Users can choose a productive combination directly instead of finding empty results by trial and error.
- **Implementation scope:** Extend the filter logic in `materialsCatalog.js` and derive every count from the existing `filterMaterials` function. Keep the option values, the rule that includes general materials in levels A1–C1, the result count, the reset control, and the static no-JavaScript catalogue unchanged. Keep options with no results selectable.
- **Acceptance criteria:**
  - With no filters set, option A1 shows 2, which includes the general material.
  - With "Egzaminy" selected, B2 and C1 show 1, and A1, A2, B1, and "Ogólny" show 0.
  - Counts update after every filter change and after a reset, and always match the number of cards displayed when the option is selected.
  - Keyboard focus and the selected values do not change when counts update.
- **Impact:** High
- **Effort:** Medium

### IMP-UX-02 — Keep the learning streak visible before today's session

- **Affected journey:** Checking the learning streak on `progress.html`.
- **Evidence:** `js/pages/progress-page.js:59-70`, `js/pages/progress-page.js:256-262`, `tests/e2e/progress-journal.spec.mjs:302-342`
- **Current experience:** The streak is counted back from today, so it reads "0 dni" until a session is marked on the current day. In a browser check with sessions on the five previous days, the summary showed "0 dni" and changed to "6 dni" after one session was marked.
- **Proposed improvement:** While today has no session, show the streak that ended yesterday and state that marking a session today will continue it.
- **Expected user value:** Returning users see the regularity they have built and the action needed to continue it, instead of an apparent loss of progress.
- **Implementation scope:** Change the streak calculation and its note in `progress-page.js`. Keep stored data, the 14-day history, weekly totals, and goals unchanged. The existing test expects "0 dni" when only the previous day has a session, so this contract and its test must be changed deliberately. The Polish wording requires owner approval.
- **Acceptance criteria:**
  - With sessions on the five previous days and none today, the summary shows "5 dni" and explains that today's session is still to be marked.
  - Marking a session today shows "6 dni" and removes the explanation; undoing it restores the previous state.
  - With no session today or yesterday, the summary shows "0 dni".
- **Impact:** Medium
- **Effort:** Small

### IMP-UX-03 — Confirm journal export and reset next to their buttons

- **Affected journey:** Managing journal data in "Zarządzaj danymi dziennika" on `progress.html`.
- **Evidence:** `progress.html:221-226`, `progress.html:314-331`, `js/pages/progress-page.js:302-309`, `js/pages/progress-page.js:383-406`
- **Current experience:** Both actions write a confirmation to a status element that is available only to screen readers and is cleared after 2.5 seconds. In a browser check at 375 × 812px, the visible page content was identical before and after each action, because the cleared goals and summary are above the visible area.
- **Proposed improvement:** Show the existing confirmation messages visibly beside the export and reset buttons.
- **Expected user value:** All users can see that their data was exported or removed without scrolling back through the journal to check.
- **Implementation scope:** Add a visible message to the data panel and use it for these two actions. Keep the reset confirmation dialog, the exported file, keyboard focus, and the screen reader announcement. Goal and session changes already update visibly and are outside this scope.
- **Acceptance criteria:**
  - After an export or a confirmed reset, the matching message is visible beside the buttons at 375px and 1440px without scrolling.
  - The message stays visible until the next journal action or page reload.
  - Cancelling the reset shows no confirmation.
  - Screen readers announce each result once, and focus stays on the button used.
- **Impact:** Medium
- **Effort:** Small

### IMP-UX-04 — Tell users when journal entries will not be kept

- **Affected journey:** Setting goals and marking sessions on `progress.html` when browser storage is unavailable or full.
- **Evidence:** `js/state/browserStorage.js:32-46`, `js/state/storage.js:127-131`, `js/pages/progress-page.js:354-381`, `progress.html:232-236`, `tests/e2e/progress-journal.spec.mjs:1049-1084`
- **Current experience:** The journal intentionally remains usable through an in-memory fallback. The storage layer reports whether a write succeeded, but the journal does not use this result. In a browser check with rejected writes, the page confirmed "Zaznaczono dzisiejszą sesję." and the session was gone after a reload.
- **Proposed improvement:** When a write fails, show a persistent notice that entries will last only until the page is closed or reloaded, and refer to the existing JSON export.
- **Expected user value:** Users learn about the limitation while they can still export their entries, instead of discovering the loss on their next visit.
- **Implementation scope:** Pass the existing write result from `saveProgressState` to the journal page and render one notice. Keep the in-memory fallback, the stored data format, and all controls unchanged. The Polish wording requires owner approval.
- **Acceptance criteria:**
  - With storage writes rejected, the notice appears after the first goal or session change and is announced to screen readers.
  - The journal remains fully usable, and the export contains the current entries.
  - The notice disappears after a later successful write and never appears when storage works.
- **Impact:** Medium
- **Effort:** Small

### IMP-UX-05 — Close the mobile menu by tapping outside it

- **Affected journey:** Leaving the navigation menu below 1280px on all nine pages with the shared header.
- **Evidence:** `js/modules/mobileNav.js:67-90`, `js/modules/mobileNav.js:132-178`, `css/components/navigation.css:30-32`, `css/components/navigation.css:163-184`
- **Current experience:** The open menu is up to 280px wide and leaves part of the page visible beside it. It closes through the menu button, the Escape key, or a menu link. In a browser check at 375 × 812px, tapping the visible page text left the menu open, while tapping the partly covered "Zobacz pakiety" button opened the Packages page.
- **Proposed improvement:** Treat a tap or click outside the open menu as a request to close it, without activating the content underneath.
- **Expected user value:** Users can return to the page from the area they are looking at and avoid opening a partly hidden link by accident.
- **Implementation scope:** Extend `mobileNav.js` and, if needed, the navigation styles, using the existing close behavior. Keep the menu button, Escape, focus containment, focus return, scroll lock, breakpoint handling, and the no-JavaScript menu unchanged.
- **Acceptance criteria:**
  - With the menu open at 375px and 800px, the first tap outside it closes the menu and does not follow a link or activate a control underneath.
  - Focus returns to the menu button, and page scrolling is restored.
  - Taps on the menu's empty areas and theme button do not close it.
  - Desktop navigation from 1280px is unaffected.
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
