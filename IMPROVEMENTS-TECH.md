# Lauren English — Technical Improvements

**Analysis date:** 2026-12-21  
**Project type:** Static multi-page educational website with Node.js HTML generation, native JavaScript modules and Vite  
**Analysis mode:** Evidence-based technical improvement review  
**Focus:** Project-wide technical implementation

## Improvement overview

The site generates catalogue cards at build time and renders them again in the browser after filtering. The journal stores progress locally and derives several views from the same check-ins. The strongest opportunities are to share presentation decisions across renderers and give journal rules a single owner.

## Proposed improvements

### IMP-TECH-01 — Define catalogue metadata order once

- **Affected area:** Static and interactive material cards.
- **Evidence:** `js/data/materialAccess.js:132-145`, `scripts/content-renderers.mjs:148-166`, `js/modules/materialsCatalog.js:19-33` and `js/modules/materialsCatalog.js:46-59`.
- **Current implementation:** Both renderers assemble category, level, format and optional duration independently. The browser also resolves the same card presentation again inside `createMetaItems`.
- **Proposed improvement:** Define the ordered catalogue labels in `materialAccess.js` using the existing presentation and material duration. Pass the resulting list to both renderers.
- **Expected engineering value:** One definition governs which tags appear before and after filtering. The browser resolves each card presentation once.
- **Implementation scope:** Limit changes to label selection and its two consumers. Keep HTML escaping, DOM text insertion, list semantics and homepage tags in their respective renderers.
- **Acceptance criteria:** Both paths consume one label list. For the same material, the no-JavaScript page and the filtered or reset catalogue show identical ordered tags. Missing duration adds no empty badge.
- **Impact:** High
- **Effort:** Small

### IMP-TECH-02 — Derive weekly track totals once per journal render

- **Affected area:** Journal activity cards and statistics.
- **Evidence:** `js/pages/progress-page.js:39-44`, `js/pages/progress-page.js:101-109`, `js/pages/progress-page.js:221-245` and `js/pages/progress-page.js:293-309`.
- **Current implementation:** Both views iterate over tracks, look up each goal and call the same weekly counter against the same dates.
- **Proposed improvement:** Prepare one ordered list of tracks with goals and weekly counts in the page render function and pass it to both views.
- **Expected engineering value:** Each view can format its own output without independently selecting the inputs for the weekly calculation.
- **Implementation scope:** Keep the list local to each render. Preserve the week grid, streak calculation, focus restoration and persisted state shape.
- **Acceptance criteria:** Each track is counted once per render. Adding or removing a check-in updates both views consistently. A zero goal retains its empty state, and exceeding a goal caps the percentage at 100% while retaining the actual count.
- **Impact:** Medium
- **Effort:** Small

### IMP-TECH-03 — Share static material action markup across page variants

- **Affected area:** Homepage teasers and catalogue HTML generation.
- **Evidence:** `scripts/content-renderers.mjs:104-137`, `scripts/content-renderers.mjs:161-176` and `scripts/build-html.mjs:149`, `scripts/build-html.mjs:176`.
- **Current implementation:** The homepage builds its own action and access badge. The catalogue uses helpers. The action helper has an unused summary branch that takes the full title, while the homepage uses the teaser title.
- **Proposed improvement:** Use both existing helpers on the homepage. Replace the unused summary flag with an explicit optional teaser title for the action helper.
- **Expected engineering value:** Link escaping, informational markup and accessible badge text each have one static implementation. The caller supplies the correct title for its context.
- **Implementation scope:** Change only the static card helpers and callers in `scripts/content-renderers.mjs`. Preserve surface-specific action resolution and leave browser rendering untouched.
- **Acceptance criteria:** Both variants use the same helpers. Teaser links retain ghost styling and accessible names based on `homeTeaser.title`. Catalogue links retain their resolved classes. Informational actions remain spans. `npm run check:html` reports no generated HTML drift.
- **Impact:** Medium
- **Effort:** Small

### IMP-TECH-04 — Share the weekly goal range between controls and storage

- **Affected area:** Journal goal options and state normalization.
- **Evidence:** `js/data/progress.js:21-27`, `js/pages/progress-page.js:84-91`, `js/pages/progress-page.js:313-327` and `js/state/storage.js:51-62`.
- **Current implementation:** The selector generates zero plus seven positive options. Storage separately accepts integers from zero through seven and falls back to track defaults.
- **Proposed improvement:** Define the allowed numeric goal values alongside the defaults in `js/data/progress.js`. Use them for option generation and membership checks after the existing numeric conversion.
- **Expected engineering value:** The values offered by the page and accepted on reload stay aligned through one domain definition.
- **Implementation scope:** Limit the change to goal values and their two consumers. Preserve labels, defaults, storage key, calendar calculations and retention rules.
- **Acceptance criteria:** Options remain ordered from 0 through 7. Both endpoints survive save and reload. Numeric strings retain their current conversion, and negative, fractional or above-range values restore the relevant track default.
- **Impact:** Medium
- **Effort:** Small

### IMP-TECH-05 — Reuse Polish count inflection across features

- **Affected area:** Catalogue result counts and journal session and streak labels.
- **Evidence:** `js/modules/materialsCatalog.js:106-125`, `js/modules/materialsCatalog.js:211-217`, `js/pages/progress-page.js:64-79` and `scripts/pwa-config.mjs:61-79`.
- **Current implementation:** Both modules independently select Polish noun forms using the final digit and the 12–14 exception. The journal already accepts the three forms as arguments.
- **Proposed improvement:** Move the journal's pure form selector into a shared JavaScript module and call it from both features. Keep noun forms and sentence construction local.
- **Expected engineering value:** Both features apply one grammatical rule without importing a page controller into the catalogue.
- **Implementation scope:** Preserve the exported `getMaterialCountLabel` interface and register the shared module in `RUNTIME_JAVASCRIPT_PATHS`. Keep the existing Vite and service worker generation process.
- **Acceptance criteria:** Both features import the same selector. Counts 0, 1, 2, 4, 5, 12–14, 21 and 22 retain their existing Polish forms for materials, sessions and days. The runtime source list includes the module once.
- **Impact:** Low
- **Effort:** Small

## Selection summary

All five proposals can be implemented independently in focused sessions. The first three address repeated rendering decisions. The last two consolidate smaller rules, with the shared language helper ranked last because it also touches the runtime asset list. Coordinate edits to the same renderer or page module when working concurrently.

For static card changes, `npm run build:html` owns region generation and `npm run check:html` checks parity. The proposals should preserve the existing output. Production bundles and the service worker remain outputs of `npm run build`.

## Analysis limitations

Static inspection covered canonical sources, configuration and relevant test scenarios. No build or browser tests ran. Output parity and interaction behavior remain acceptance checks for future implementation.
