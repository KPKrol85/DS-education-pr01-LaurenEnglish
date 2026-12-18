# LaurenEnglish — Workflow Improvements

**Analysis date:** 2026-12-18
**Completion date:** 2026-12-18
**Status:** CLOSED
**Project type:** Static multi-page educational website and PWA
**Focus:** Project-wide workflow

## Improvement overview

The review focused on reducing workflow friction, eliminating redundant maintenance, improving automated verification, and keeping documentation aligned with canonical project contracts.

## Improvement records

### IMP-WORKFLOW-01 — Retire the unpublished root Service Worker output

- **Status:** COMPLETED — implemented and verified.
- **Result:** Removed the unpublished root Service Worker and its build command. Source-level PWA validation now runs in memory, leaving `dist/service-worker.js` as the only generated worker.
- **Verification:** Static release, production build, Vite, and PWA checks passed. PWA browser tests passed (11 tests), and negative checks confirmed contract enforcement. CI verification was initially blocked by an AVIF parity mismatch, which was subsequently resolved.
- **Impact:** High
- **Effort:** Medium

### IMP-WORKFLOW-02 — Limit lint and format traversal to canonical sources

- **Status:** COMPLETED — implemented and verified.
- **Result:** Excluded generated output, Vite staging, and local agent worktrees from ESLint and Prettier traversal. Prettier also excludes fully generated tracked files.
- **Verification:** ESLint passed across 58 canonical files with no errors. Prettier excluded the intended paths without parser errors, and `check:release` passed without modifying the working tree.
- **Impact:** Medium
- **Effort:** Small

### IMP-WORKFLOW-03 — Run the image-pipeline test in CI

- **Status:** COMPLETED — implemented and verified.
- **Result:** Added `test:images` to CI after the static release gate and before browser setup. Updated both README languages without changing the static release gate.
- **Verification:** Both image-pipeline tests and `check:release` passed locally without modifying generated assets. Failure propagation was confirmed; Ubuntu CI execution was not verified during implementation.
- **Impact:** Medium
- **Effort:** Small

### IMP-WORKFLOW-04 — Reference owned contracts from the runtime checklist

- **Status:** COMPLETED — implemented and verified.
- **Result:** Replaced duplicated CI, deployment, and asset contracts with references to their canonical sources. Removed obsolete requirements while preserving manual verification steps.
- **Verification:** All 17 documentation links and referenced registry exports were validated. Prettier and `check:pwa` passed; manual browser checks were not executed.
- **Impact:** Medium
- **Effort:** Small

### IMP-WORKFLOW-05 — Define archive locations for improvement and review reports

- **Status:** REJECTED — not approved for implementation.
- **Decision:** Preserve `AGENTS.md` as a shared global KP_Code standard. Project-specific archival rules would introduce unnecessary divergence between repositories.
- **Impact:** Low
- **Effort:** Small

## Completion

- **Total improvements:** 5
- **Implemented and verified:** 4
- **Rejected:** 1
- **Pending:** 0

The workflow improvement cycle is closed. All approved improvements were implemented and verified within their respective scopes.

The existing project architecture, dependency set, manual Netlify deployment model, and global agent standards remain unchanged.

## Remaining observations

The following findings remain outside the completed improvement scope:

- Prettier can modify generated HTML regions and invalidate `check:html` until `build:html` restores them.
- Documentation describing the removal of the Project Disclosure dialog conflicts with its current implementation.

These findings require separate assessment and approval before implementation.
