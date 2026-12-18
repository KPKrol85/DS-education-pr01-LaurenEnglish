# LaurenEnglish — Workflow Improvements

**Analysis date:** 2026-12-18
**Project type:** Static multi-page educational website and PWA (HTML, CSS, Vanilla JavaScript) with Node.js assembly and validation scripts, a Vite production build, and Playwright browser tests
**Analysis mode:** Evidence-based workflow improvement review
**Focus:** Project-wide workflow

## Improvement overview

The development workflow is mature and explicitly documented: a pinned Node.js 22 / npm 10.9.2 toolchain, `npm ci` setup, `npm run dev` and `npm run build` as the single development and production entrypoints, a non-writing `check:release` gate, Playwright verification against `dist/`, a GitHub Actions job that runs these steps in sequence, and a manual Netlify deployment of `dist/`. No active plan, audit, review, or improvement report exists; completed cycles are archived under `docs/archive/`.

The remaining opportunities concern friction and drift rather than missing tooling: an unpublished generated file that must be regenerated and committed after most source edits, repository-wide lint and format commands whose scope extends beyond canonical sources, an existing test that no automated path runs, a runtime checklist that restates contracts owned elsewhere and has drifted from them, and a missing archive location for improvement and review reports.

## Proposed improvements

### IMP-WORKFLOW-01 — Retire the unpublished root Service Worker output

- **Affected workflow:** Generated asset management, the static release gate, and routine source editing.
- **Evidence:** `package.json:19,38`; `scripts/build-service-worker.mjs:22,185-214`; `scripts/check-pwa.mjs:60-76,463-482,1037-1089`; `scripts/pwa-config.mjs:29-79,183-189`; `README.md:77,136,314,373`; `docs/pakiety.md:25-31`; `docs/archive/plans/PLAN-2026-08-03.md` (PH3-06); Git history of `service-worker.js` (31 commits).
- **Current workflow:** `npm run build:sw` writes the tracked root `service-worker.js`, whose precache lists the indexable documents, `offline.html`, every direct `/css/` and `/js/` source file, fonts, icons, and images; its cache revision hashes the content of all those files. `npm run check:pwa`, part of `check:release` and CI, rebuilds the worker in memory and fails with "stale; run npm run build:sw" unless the tracked file matches. Neither `npm run dev` nor `npm run build` regenerates it, it is not published, and no runtime, test, or deployment path consumes it; README describes it as the compatibility output of the older workflow, whose direct-source and root-publish contracts PH3-06 recorded as retired. Edits to canonical CSS, JavaScript, HTML, or precached assets therefore require a separate regeneration and commit of an unpublished file; the package-editing procedure in `docs/pakiety.md` omits this step although `js/data/packages.js` and the regenerated pages are revision inputs.
- **Proposed improvement:** Stop generating and tracking the root `service-worker.js`, and keep the root `check:pwa` source-contract validations by checking the in-memory build instead of comparing it with a tracked file.
- **Expected practical value:** Removes a recurring manual regeneration-and-commit step that blocks `check:release` and CI after ordinary source edits, and leaves `dist/service-worker.js` as the only generated worker.
- **Implementation scope:** Remove the tracked root output, the `build:sw` script, the tracked-file staleness comparison, and the obsolete ESLint ignore entry; update both README languages and `docs/runtime-checklist.md`. Preserve the in-memory determinism, placeholder, precache-coverage, manifest, hero, font, license, and runtime-graph checks, together with `service-worker.template.js`, the `scripts/pwa-config.mjs` registries, `build:sw:vite`, `check:pwa:vite`, and all production PWA behavior.
- **Acceptance criteria:** The repository tracks no root `service-worker.js` and no command writes one; after a canonical CSS or JavaScript edit, `npm run check:release` passes without any Service Worker regeneration; `check:pwa` still fails for an invalid template, incomplete precache coverage, or a broken manifest, hero, or font contract; `npm run build`, `check:pwa:vite`, and the PWA Playwright suites keep their current results; documentation no longer describes the root worker.
- **Impact:** High
- **Effort:** Medium

### IMP-WORKFLOW-02 — Limit lint and format traversal to canonical sources

- **Affected workflow:** Code-quality commands (`lint:js`, `format`) and the static release gate.
- **Evidence:** `eslint.config.js:7-16`; `package.json:44-45`; `.gitignore` (no `.claude/` entry); no `.prettierignore`; `README.md:45,282`; `scripts/build-html.mjs:609,694-714`; read-only ESLint run in the main checkout (2026-12-18).
- **Current workflow:** `npm run lint:js` runs `eslint .`; the flat configuration ignores `node_modules`, the retired `assets/build/`, the root `service-worker.js`, and test reports, but not `dist/`, `.vite-public/`, or `.claude/worktrees/`. A read-only `eslint . -f json` run in the main checkout linted 410 files: 58 canonical sources and 352 others, consisting of 2 generated `dist/` files and 350 files from six local agent worktrees, including their own `dist/` output. All passed, but `lint:js` and `check:release` results therefore depend on unrelated worktrees and local build output. `npm run format` runs `prettier --write` over `**/*.{html,css,js,mjs,md,json,webmanifest,xml}` without a `.prettierignore`. Prettier skips `.gitignore` entries, but the worktrees are excluded only through the local `.git/info/exclude`, which neither tool reads. The pattern also matches the fully generated `sitemap.xml`, which Prettier core has no parser for, and root HTML files whose generated regions `check:html` compares byte for byte.
- **Proposed improvement:** Declare generated output and local agent workspaces as excluded paths for ESLint and Prettier so that repository-wide quality commands operate only on canonical sources.
- **Expected practical value:** Makes `lint:js` and `check:release` results attributable to the checked-out branch, prevents `npm run format` from modifying other worktrees or fully generated files, and reduces unnecessary lint work.
- **Implementation scope:** Extend the ESLint ignore list with `dist/`, `.vite-public/`, and `.claude/worktrees/`; add a minimal `.prettierignore` covering the same local paths and fully generated tracked files. Do not reformat existing files, change lint rules, add dependencies, or change the purpose of the `format` command.
- **Acceptance criteria:** In a checkout containing `dist/` and `.claude/worktrees/`, ESLint JSON output from `npm run lint:js` contains no paths under `dist/`, `.vite-public/`, or `.claude/`; a non-writing `prettier --list-different` run with the `format` pattern reports no paths under those directories and no fully generated files; `npm run check:release` passes unchanged.
- **Impact:** Medium
- **Effort:** Small

### IMP-WORKFLOW-03 — Run the image-pipeline test in CI

- **Affected workflow:** Verification workflow and CI.
- **Evidence:** `package.json:20,42-43`; `tests/image-pipeline.test.mjs:1-80`; `.github/workflows/ci.yml:48-71`; `README.md:106-124,163-169,343-361,400-406`; `docs/archive/audits/AUDIT-2026-08-08.md` (section 3).
- **Current workflow:** `npm run test:images` runs a Node.js test that exercises canonical-source preflight, output generation, and read-only parity behavior of `scripts/optimize-images.mjs` in an OS temporary directory. It is the only automated test outside Playwright, yet it is not part of `check:release`, not run by the CI `verify` job, and absent from both README script lists; the archived audit records it only as a manually executed check. `check:images` validates the current outputs but not the pipeline's failure behavior.
- **Proposed improvement:** Run `npm run test:images` as a dedicated step of the existing CI job and document the command in the README script and CI descriptions.
- **Expected practical value:** Regressions in image preflight or parity behavior are detected on every push and pull request instead of depending on an undocumented manual command.
- **Implementation scope:** Add one CI step after the static release gate and before the Playwright installation, plus matching Polish and English README updates. Keep the `check:release` composition and its non-writing definition unchanged; add no tests or dependencies.
- **Acceptance criteria:** The CI job runs `npm run test:images` and fails when the test fails; both README language sections list the command and name it in the CI description; the command leaves the working tree unchanged; `check:release` is unchanged.
- **Impact:** Medium
- **Effort:** Small

### IMP-WORKFLOW-04 — Reference owned contracts from the runtime checklist

- **Affected workflow:** Documentation maintenance across README, `docs/runtime-checklist.md`, and the changelog.
- **Evidence:** `docs/runtime-checklist.md:83,89`; `.github/workflows/ci.yml`; `README.md:163-169,400-406`; `index.html:162-174`; `scripts/image-config.mjs:49-54`; commits `e5cc592` and `ddfe86d`; `docs/archive/plans/PLAN-2026-07-26.md` (PH2-01).
- **Current workflow:** The runtime checklist mixes manual verification steps with restated policy and literal contract values. The commit that added the GitHub Actions workflow (`e5cc592`) updated README and the changelog, but the checklist still states that the repository configures no GitHub Actions workflow (line 89). The commit that added responsive hero candidates (`ddfe86d`) updated only the changelog; the checklist still requires a single 1600 × 1200 download with the `/assets/img/hero/hero-01.jpg` fallback (line 83), a path that is no longer tracked, while the registry and markup use 540w, 720w, and 1080w candidates with `hero-01-1080.jpg` as fallback. PH2-01 already moved part of the checklist to registry references; the remaining literals and policy restatements are maintained independently of their owners.
- **Proposed improvement:** Limit the checklist to manual verification steps and replace the remaining restated CI and deployment policy and literal asset contracts with references to the owning README sections, registries, and validators.
- **Expected practical value:** A future CI, deployment, or image change updates one owning source instead of several documents, reducing the drift observed after recent changes.
- **Implementation scope:** Edit `docs/runtime-checklist.md` only, in Polish, which also resolves the two stale statements. Do not restructure README, change validators or registries, or remove manual post-deployment checks.
- **Acceptance criteria:** No checklist statement contradicts `.github/workflows/ci.yml`, `netlify.toml`, `scripts/image-config.mjs`, or the hero markup; CI and deployment-model policy is described in README and only referenced by the checklist; hero delivery is described through the image registry and `check:pwa` rather than fixed file names and dimensions; all manual verification steps remain.
- **Impact:** Medium
- **Effort:** Small

### IMP-WORKFLOW-05 — Define archive locations for improvement and review reports

- **Affected workflow:** Report lifecycle and archiving.
- **Evidence:** `AGENTS.md:54,67,71-95,133-143,154`; `docs/archive/` (contains only `audits/` and `plans/`).
- **Current workflow:** `AGENTS.md` names `docs/archive/plans/` for completed plans, and completed audits are stored in `docs/archive/audits/`. For `IMPROVEMENTS-*.md` and `REVIEW.md`, it defines completion and archive record formats and requires archiving "using dated filenames and the project's established directories", but no established directory exists for either report type. Closing this report, or any later review, would require inventing a path.
- **Proposed improvement:** Record in `AGENTS.md` the archive directories and dated filename convention for completed improvement and review reports, consistent with the existing `docs/archive/<type>/` structure.
- **Expected practical value:** Improvement and review cycles can be closed consistently without ad hoc decisions about archive paths.
- **Implementation scope:** A short addition to the existing lifecycle sections of `AGENTS.md`. Do not create placeholder directories, move existing archives, or change record formats.
- **Acceptance criteria:** `AGENTS.md` names an archive directory and filename pattern for completed `IMPROVEMENTS-*.md` and `REVIEW.md` reports that follows the existing `docs/archive/` structure; existing plan and audit archive rules are unchanged.
- **Impact:** Low
- **Effort:** Small

## Selection summary

The proposals target the processes a maintainer repeats most often: editing sources and passing the release gate (01), running repository-wide quality commands (02), keeping CI aligned with existing tests (03), and keeping documentation and report archives consistent (04, 05). Each was selected because current configuration or history shows concrete friction or drift, and none requires new tools, dependencies, or a change to the Vite build, the CI provider, or the manual Netlify deployment.

All proposals can be implemented independently. Proposal 01 removes the ESLint ignore entry for the root worker, so it should be coordinated with 02 when both are approved; proposals 01, 03, and 04 each touch README or the runtime checklist in separate sections. The set consists of one Medium and four Small proposals and is suitable as a candidate backlog for a focused development session.

## Analysis limitations

- The analysis was static, apart from one read-only ESLint run in the main checkout on `main` at commit `e5cc592`, the same commit as the analyzed worktree; the 410-file count reflects the local worktrees present at that time.
- `npm run format`, `npm run check:release`, `npm run test:images`, the build, and Playwright were not executed. The effect of Prettier on generated HTML regions and on `sitemap.xml` is inferred from configuration, not observed.
- The claim that ordinary source edits make the root worker stale follows from the revision logic in `scripts/build-service-worker.mjs`; no source file was edited to demonstrate it.
- CI configuration was inspected, but no GitHub Actions run results were reviewed.
- A confirmed documentation inconsistency was excluded as a defect rather than an improvement: the first-visit project disclosure dialog is enabled in `scripts/site-config.mjs:111-118` and rendered on public pages, while `README.md:217,454`, `docs/runtime-checklist.md:47`, and the `[Unreleased]` changelog entry at `docs/CHANGELOG.md:41` describe it as removed or absent. It should be resolved through an audit or a focused fix.
