# Lauren English — Technical Improvements

**Analysis date:** 2026-12-21  
**Project type:** Static multi-page educational website with Node.js HTML generation, native JavaScript modules and Vite  
**Analysis mode:** Evidence-based technical improvement review  
**Focus:** Project-wide technical implementation

## Improvement overview

The site generates catalogue cards at build time and renders them again in the browser after filtering. The journal stores progress locally and derives several views from the same check-ins. The strongest opportunities are to share presentation decisions across renderers and give journal rules a single owner.

## Proposed improvements

### IMP-TECH-01 — Define catalogue metadata order once

- **Status:** COMPLETED — implemented and verified.
- **Result:** Both catalogue renderers share the ordered metadata labels. The browser resolves each card's presentation once.
- **Verification:** Chromium matched all 15 static cards after initialization and reset, confirmed the grammar subset and verified that missing duration produced no empty badge. HTML, build, Vite, PWA and lint checks passed.
- **Impact:** High
- **Effort:** Small

### IMP-TECH-02 — Derive weekly track totals once per journal render

- **Status:** COMPLETED — implemented and verified.
- **Result:** Activity cards and statistics share weekly goals and session totals calculated once per track per render.
- **Verification:** All eight journal tests passed in desktop and mobile Chromium. Six instrumented renders confirmed one count per track, consistent check-in and goal updates, the zero-goal state and a 100% cap with actual session counts preserved. Build, Vite, PWA and lint checks passed.
- **Impact:** Medium
- **Effort:** Small

### IMP-TECH-03 — Share static material action markup across page variants

- **Status:** COMPLETED — implemented and verified.
- **Result:** Homepage teasers and catalogue cards share static action and access badge helpers. Teaser links retain ghost styling and accessible names based on the teaser title.
- **Verification:** HTML matched the previous renderer for all four teasers and 15 catalogue cards, including a separate test with special characters. HTML, build, Vite, PWA and lint checks passed.
- **Impact:** Medium
- **Effort:** Small

### IMP-TECH-04 — Share the weekly goal range between controls and storage

- **Status:** COMPLETED — implemented and verified.
- **Result:** Journal controls and storage normalization share an immutable list of weekly goals from 0 to 7, preserving numeric conversion and track defaults.
- **Verification:** All eight journal tests and 37 normalization comparisons passed. Chromium confirmed ordered labels and persistence of both endpoints across all three tracks. Build, Vite, PWA and lint checks passed.
- **Impact:** Medium
- **Effort:** Small

### IMP-TECH-05 — Reuse Polish count inflection across features

- **Status:** COMPLETED — implemented and verified.
- **Result:** Catalogue and journal labels share a pure Polish plural selector while retaining feature-specific wording.
- **Verification:** Material, session and day labels matched the previous implementation for counts 0–200. Runtime registration, build, Vite, PWA, Chromium offline and lint checks passed.
- **Impact:** Low
- **Effort:** Small

## Selection summary

All five proposals can be implemented independently in focused sessions. The first three address repeated rendering decisions. The last two consolidate smaller rules, with the shared language helper ranked last because it also touches the runtime asset list. Coordinate edits to the same renderer or page module when working concurrently.

For static card changes, `npm run build:html` owns region generation and `npm run check:html` checks parity. The proposals should preserve the existing output. Production bundles and the service worker remain outputs of `npm run build`.

## Analysis limitations

Static inspection covered canonical sources, configuration and relevant test scenarios. No build or browser tests ran. Output parity and interaction behavior remain acceptance checks for future implementation.
