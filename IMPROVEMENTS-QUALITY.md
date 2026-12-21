# Lauren English — Quality Improvements

**Analysis date:** 2026-12-21  
**Project type:** Static multi-page educational website with vanilla JavaScript, a browser-local journal and Vite-built PWA assets  
**Analysis mode:** Evidence-based quality improvement review  
**Focus:** Project-wide quality

## Improvement overview

The Playwright suites already check journal persistence, keyboard navigation, catalogue filtering, theme synchronization and offline document delivery. The most useful additions exercise transitions between these states and distinguish successful page rendering from working interactions. All five proposals use existing test infrastructure.

## Proposed improvements

### IMP-QUALITY-01 — Verify journal recovery from unreadable JSON

- **Affected area:** Local journal initialization and subsequent saves.
- **Evidence:** `js/state/storage.js` (`loadProgressState`, `saveProgressState`), `js/data/progress.js` (`STORAGE_KEY`, `DEFAULT_GOALS`), `tests/e2e/progress-journal.spec.mjs:91-125`.
- **Current implementation:** A parse exception restores defaults in memory. The retention test seeds valid JSON containing invalid date keys, which exercises a different recovery path.
- **Proposed improvement:** Exercise the first edit and reload after opening a journal with truncated JSON.
- **Expected quality value:** Detect regressions that leave the journal visible but unable to resume persistent tracking.
- **Implementation scope:** Add one journal case that writes raw text directly to the isolated journal key. Preserve the storage format and existing save timing.
- **Acceptance criteria:** Initial controls show default goals and no active check-ins. Marking vocabulary creates parseable stored data with today's entry. Reload restores the pressed state with clean runtime diagnostics.
- **Impact:** High
- **Effort:** Small

### IMP-QUALITY-02 — Check navigation focus across the desktop breakpoint

- **Affected area:** Responsive keyboard navigation and drawer accessibility.
- **Evidence:** `js/modules/mobileNav.js:3-98`, `js/modules/mobileNav.js:150`, `tests/e2e/interactions.spec.mjs:128-140`, `tests/e2e/interactions.spec.mjs:368-420`.
- **Current implementation:** The media query changes drawer visibility, interactivity and focus at 1280 px. Separate desktop and mobile assertions cover stable layouts and mobile dismissal.
- **Proposed improvement:** Resize an open mobile menu to desktop and back within one document.
- **Expected quality value:** Catch stale navigation state or focus left inside a hidden drawer after resizing.
- **Implementation scope:** Add one viewport transition case in the interaction suite using the existing toggle and shared navigation links.
- **Acceptance criteria:** At 1280 px the drawer has no `aria-hidden`, is interactive and the body loses `has-open-navigation`. With a shared link focused, resizing to 1279 px moves focus to the collapsed toggle and makes the drawer hidden to assistive technology and inert. Reopening focuses the first link.
- **Impact:** High
- **Effort:** Small

### IMP-QUALITY-03 — Separate weekly totals from consecutive activity days

- **Affected area:** Journal calendar and statistics.
- **Evidence:** `js/pages/progress-page.js:22-62`, `js/pages/progress-page.js:148-175`, `js/pages/progress-page.js:209-241`, `tests/e2e/progress-journal.spec.mjs:10-43`, `tests/e2e/progress-journal.spec.mjs:91-149`.
- **Current implementation:** Weekly counts start on local Monday. The streak counts consecutive active days across tracks and weeks. The frozen-date retention case checks stored and exported entries without comparing these displayed statistics.
- **Proposed improvement:** Use a fixed local Monday with Sunday grammar activity and Monday vocabulary activity.
- **Expected quality value:** Detect a previous week's session leaking into current goal totals or a streak incorrectly restarting on Monday.
- **Implementation scope:** Parameterize the journal date helper locally, retaining its current default. Seed only the two dates and use nonzero goals.
- **Acceptance criteria:** Monday alone has `aria-current="date"`. Weekly totals show one vocabulary session and zero grammar sessions, while the streak shows two days. Removing Monday's only check-in reduces both vocabulary and the streak to zero.
- **Impact:** Medium
- **Effort:** Small

### IMP-QUALITY-04 — Exercise catalogue filtering offline

- **Affected area:** Service worker delivery of interactive catalogue assets.
- **Evidence:** `js/modules/materialsCatalog.js:117-136`, `js/modules/materialsCatalog.js:163-184`, `tests/e2e/pwa.spec.mjs:476-507`, `tests/e2e/materials-catalog.spec.mjs:12-36`, `playwright.config.mjs:42-43`.
- **Current implementation:** The offline route loop checks response status, main content and fallback headings. Catalogue filtering runs separately with service workers blocked by default. Static cards can render before enhancement.
- **Proposed improvement:** Verify one filter combination on the first offline visit to the catalogue after service worker control.
- **Expected quality value:** Detect missing offline JavaScript that document-level assertions could overlook.
- **Implementation scope:** Reuse the PWA suite's registration helper and offline context. Keep the existing route loop, cache policy and online filter matrix unchanged.
- **Acceptance criteria:** Go offline before opening `/materials.html`. The filter form becomes visible. Selecting business, B2 and premium leaves only `business-meetings` and announces a count of one. Restore connectivity during cleanup.
- **Impact:** Medium
- **Effort:** Small

### IMP-QUALITY-05 — Verify theme controls after a rejected preference write

- **Affected area:** Theme switching when browser storage is readable but writes fail.
- **Evidence:** `js/main.js:27-52`, `js/state/browserStorage.js` (`writeStoredValue`), `tests/e2e/theme.spec.mjs:38-81`, `tests/e2e/progress-journal.spec.mjs:191-225`.
- **Current implementation:** The toggle updates the document and accessible control state before attempting persistence. The storage helper catches write exceptions. Theme tests check successful persistence and reduced motion, while the journal fallback case blocks storage access entirely.
- **Proposed improvement:** Reject only writes to the theme key and verify both toggle directions in the same document.
- **Expected quality value:** Protect immediate visual and accessible feedback when a preference cannot be saved.
- **Implementation scope:** Add one isolated theme case with a page-local write failure. Preserve reads, unrelated keys and the existing disclosure setup.
- **Acceptance criteria:** Confirm the rejected write occurred. Light-to-dark and dark-to-light transitions synchronize `data-theme`, every toggle's `aria-pressed` and its next-action label without runtime errors. The persisted value stays unchanged.
- **Impact:** Medium
- **Effort:** Small

## Selection summary

Journal recovery and keyboard access take priority because they affect continued use of core features. The remaining cases protect calendar accuracy, offline interaction and preference handling. Each proposal can proceed independently. The two journal cases share a spec and can reuse its setup. Each fits a focused test change without production edits or new dependencies.

## Analysis limitations

This review compared canonical sources, configuration and existing assertions statically. No build or browser tests ran. The scenarios describe proposed regression checks and establish no runtime failures.
