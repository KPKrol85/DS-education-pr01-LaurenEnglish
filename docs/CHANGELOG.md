# Changelog

All significant changes to LaurenEnglish are documented in this file.

## Entry policy

A change is significant when a future maintainer or the project owner would reasonably need to know that one of the following changed:

- user-visible behavior, including meaningful UI, UX, or public content changes;
- accessibility behavior or accessibility contracts;
- build behavior, build guards, or npm scripts;
- test infrastructure or verification tooling;
- the dependency set;
- deployment or hosting workflow;
- PWA, service-worker, cache, or offline behavior;
- architecture, sources of truth, or important project maintenance contracts.

Judge by impact, not by file count. A small visual change is recorded when it affects behavior, accessibility, or a shared component contract. Editing a file alone does not justify an entry.

Not recorded: improvement-report status updates and archiving, commit-only or tracking-document changes, temporary verification probes, minor internal documentation corrections, and isolated cosmetic adjustments without broader impact.

For each implementation task, determine `Changelog: yes` or `Changelog: no`. Add entries only when authorized within the approved task scope.

## [Unreleased]

### Changed

- Closed the open mobile navigation menu on the first tap or click outside it, without activating the link or control underneath.
- Added a persistent, announced warning to the progress journal when changes cannot be saved in the browser, shown until a later save or reset succeeds, and stopped a reset that cannot remove the stored data from being confirmed as a removal.
- Displayed the progress journal's export and reset confirmations below their buttons until the next journal action, with one live-region update per result.
- Kept the progress journal's learning streak visible before today's first session, counting the consecutive days that ended yesterday and explaining how to continue them.
- Added result counts to every materials catalogue filter option, showing how many materials it returns with the other two filters unchanged.
- Gave messages from the project author one visual identity, presenting demonstration notes, the portrait caption, and FAQ introductions as labelled margin notes beside a double rule and the closing contact panels as signed studio letters distinct from the journal data controls, and extended content validation to the approved label and signature.
- Rebuilt the progress journal's goals as an open list with one row per learning area and its weekly summary around the learning streak, showing goal results and progress meters only in the summary and shortening the two sections by about 41% and 44% at 375px.
- Rebuilt the progress journal's weekly table as a planner sheet with its date range, solid check marks for completed sessions, and a labelled current day, showing weekdays as rows on narrow screens so the whole week is visible at 375px without horizontal scrolling.
- Rebuilt the materials catalogue cards and homepage previews as one study-card family that leads with the language level, followed by the category and one quiet line for format and duration, using one metadata definition for build-time and browser rendering and shortening the catalogue section by about 9% at 375px.
- Rebuilt the Progress page hero card as an open weekly planner of seven identical day blocks, with one line style for each learning area generated from the journal definitions and the journal guidance as quieter notes in place of icons.
- Rebuilt the Materials page hero card around a stepped scale of levels A1–C1 generated from the catalogue data, with general materials as a base layer under all levels and the catalogue guidance as quieter notes in place of icons.
- Rebuilt the Packages page hero card around three decorative rhythm patterns of increasing density for Start, Regular, and Intensive, with names and labels generated from the canonical package data and the comparison guidance as quieter notes in place of icons.
- Rebuilt the Services page hero summary as a connected three-step learning path, using an ordered list with numbered marks in place of identical checkmarks.
- Rebuilt the homepage "O mnie" section around the opening statement and Lauren's portrait, side by side from 780px, with the learning highlights and working principles as quieter notes below and the portrait directly after the introduction on narrow screens.
- Rebuilt the homepage materials section as a shelf led by one larger sheet beside three compact horizontal sheets, removing the isolated fourth card and shortening the section by about a quarter on wide screens.
- Rebuilt the homepage offer as an open, numbered service index in place of four equal cards and an asymmetric pricing section led by the Regular package sheet, with quieter supporting notes beside it from 780px.
- Rebuilt the homepage "Jak uczę" section around one connected four-step learning path, horizontal from 1024px and vertical below, with the method and values as two quieter margin notes in place of three equally weighted columns.
- Replaced the remaining flag and telephone-box imagery with matching lesson-themed artwork for Lauren's portrait, the contact page, and the shared-link preview, reducing contact hero-image transfers by more than half.
- Rebuilt the homepage hero around one learning sheet that combines the three-step plan, the journal link, and a new lesson photograph in place of the British flag, making the plan the leading element at every width in both themes.
- Established a responsive editorial type scale with separate homepage, page-title, key-section, and supporting-section levels, one Literata lead per primary page, a uniform margin label, and a homepage title that keeps the brand name on one line.
- Established three shared surface roles in both themes, moving explanatory content from cards onto the open page, reserving raised surfaces for packages, materials, forms, and the journal, and limiting the amber accent to learning steps, key points, and the current journal day.

### Fixed

- Synchronized the materials catalogue with filter values restored by browser history navigation, so the cards, result count, empty state, and reset control match the selected filters.
- Restored the mobile navigation drawer's fade on user opening and closing, keeping page load and breakpoint changes instant, by replacing an invalid CSS transition declaration.
- Prevented the expanded mobile header from covering anchor destinations when navigation is not enhanced by JavaScript, by letting it scroll away with the page.
- Prevented keyboard focus from being lost when the navigation switches between desktop and mobile layouts, regardless of when the browser drops focus from a hidden control.
- Prevented anchor navigation in reduced-motion mode from intermittently scrolling past targets such as the homepage FAQ, by disabling CSS transitions instead of shortening them to a near-zero duration.
- Aligned content across card rows in the materials catalogue, Services page, and homepage services by sizing title areas to the longest title in each row instead of fixed heights, with natural-height cards in browsers without CSS subgrid.
- Aligned section headings with the content below them across the six primary pages by removing the inline offset from the shared section header.
- Unified the 404, offline, and form confirmation pages in one branded, responsive layout and applied the stored theme on pages without a theme toggle.
- Restored the prominence of the brand mark in the dark theme by presenting it in light tones in the shared header and footer.
- Clarified the collapsed and expanded states of FAQ items with a disclosure indicator and an emphasized open item, and unified answer typography, measure, and alignment across the homepage and Packages page.
- Prevented the contact form's enquiry topic selector from widening the page beyond 320px viewports by constraining shared form fields to their container.
- Aligned the homepage contact FAQ and CTA with the broader enquiry scope, corrected the homepage hero alternative text, and removed a package availability claim from the web app manifest.
- Unified materials catalogue filter and card labels in Polish, aligned the Services page metadata with the displayed service name, and removed a reference to nonexistent prices from the homepage FAQ.
- Refreshed the PWA install screenshots to show the current homepage and prevented the first-visit project disclosure from obstructing their automated capture.
- Corrected the canonical production origin across SEO metadata, structured data, the sitemap, and robots.txt, and aligned the terms, license, and documentation with the current site and repository addresses.
- Aligned the legal notices with pre-contractual enquiries, Netlify data transfers and spam filtering, the journal's 14-day history, and third-party asset attribution, including an Icons8 link in the shared footer.
- Broadened the contact page, enquiry topics, submission confirmation, and legal notices to cover other KP_Code Digital Studio projects and cooperation, and extended content validation to the approved copy.
- Identified the progress journal as a working feature of the demonstration project, disclosed its 14-day activity history, and extended content validation to the approved copy.
- Clarified the sample status of the materials catalogue, unified its availability label with the homepage through canonical material data, refocused its contact CTA on the project author, and extended content validation to the approved copy.
- Clarified the sample status of educational packages on the Packages page, refocused its FAQ and contact CTA on the project, and extended content validation to the approved copy.
- Distinguished the sample educational offer on the Services page from cooperation enquiries to KP_Code Digital Studio and extended content validation to the approved copy.
- Refocused the homepage FAQ on the demonstration project, its actual functionality, its author, and cooperation enquiries, and extended content validation to the complete approved copy.
- Clarified the sample status of homepage materials and the fictional Lauren persona with a relabelled availability status and two inline notices.
- Aligned legal notices and page metadata with the fictional brand, author contact, and browser-local disclosure acknowledgment.
- Clarified contact with the project author across calls to action and the enquiry form and updated the studio email address.
- Added a permanent disclosure to the shared footer and aligned the existing dialog with it.
- Resolved npm dependency vulnerabilities by updating affected build tools and moving CSS minification from cssnano to esbuild in Vite.

- Reduced homepage and contact hero-image transfers with measured 540w, 720w, and 1080w AVIF, WebP, and JPEG candidates selected by viewport density.
- Prevented oversized reveal targets from leaving the materials catalogue hidden on narrow viewports.
- Enforced canonical image-source preflight and added read-only generated-output parity checking without public-fallback promotion or codec-driven binary churn.
- Made AVIF generation and parity checking independent of host thread count, restoring the image gate on Ubuntu CI.
- Regenerated the tracked auxiliary JavaScript bundle from the current canonical source graph.
- Defined the canonical relaxed line-height contract and added unresolved custom-property validation with focused light and dark theme coverage.
- Retained exactly fourteen valid local progress-journal days and rejected impossible or future stored dates.
- Stabilized progress-journal reload and focus fixtures and synchronized mobile keyboard anchor navigation with cross-document routing.
- Preserved compliant footer text and icon contrast throughout theme changes.
- Completed development dependency remediation with a clean install, zero-advisory audits, passed image and static validation, focused PWA and theme verification, and complete browser verification with 67 passed, 9 skipped, 0 failed, and 0 flaky.

### Removed

- Retired the transitional Python development server, its Windows launcher, and its dedicated workflow validator, leaving Vite as the single local development architecture.
- Removed retired contact-form and progress-tracker branches from canonical JavaScript and the PWA precache graph.

### Documentation

- Added third-party notices covering fonts, icons, images, bundled code, and unresolved licensing and provenance matters.
- Standardized clean setup, verification, E2E, and deployment preparation on the committed lockfile through `npm ci`, reserving `npm install` for intentional dependency maintenance.
- Added pinned Inter OFL evidence, bilingual attribution, and complete font-license validation coverage.
- Aligned the runtime checklist with canonical asset, route, indexing, published-page, and precache registries.
- Corrected the bilingual image-maintenance contract for canonical originals and generated JPEG, AVIF, and WebP outputs.
- Replaced transient task-specific README verification notes with evergreen bilingual validation guidance.

### Build and Tooling

- Added regression coverage for theme switching and accessible control state when the browser rejects preference writes.
- Added regression coverage for filtering the materials catalogue on its first offline visit after Service Worker activation.
- Added regression coverage for separating weekly journal totals from consecutive activity days across a calendar-week boundary.
- Added regression coverage for navigation state and keyboard focus across desktop breakpoint transitions.
- Published the MIT notices for the Vite `modulepreload` polyfill and extended the Vite build check to require all distributed license files.
- Added regression coverage for journal recovery from malformed JSON and check-in persistence across reloads.
- Migrated seven public routes to English filenames and preserved legacy URLs with permanent HTTP 301 redirects.
- Migrated the twelve-page production workflow to Vite-generated `dist/` output with hashed CSS and JavaScript, a Service Worker generated and validated from the final asset graph, Playwright verification against `dist/`, and the explicit `npm run build`/`dist` contract for manual terminal deployment to Netlify.
- Consolidated the developer interface on `npm run dev` for the Vite development server and `npm run build` for the production pipeline, pinning the development origin to port `5173` and reassembling shared HTML when an assembler source changes.
- Defined the Node.js 22 and npm 10.9.2 toolchain contract with a non-writing static release gate.
- Added a GitHub Actions CI workflow that runs the static release gate, the Playwright suite against the production build, and Vite build and PWA contract validation on Ubuntu for pushes and pull requests targeting `main`.
- Retired the unpublished root Service Worker output and the `build:sw` script, validating the source-level PWA contract against an in-memory worker build so that `dist/service-worker.js` is the only generated worker.
- Restricted ESLint and Prettier traversal to canonical sources, excluding generated build output, Vite staging, local agent worktrees, and fully generated tracked files.
- Preserved generated HTML regions during Prettier formatting so page-specific markup can be formatted without invalidating HTML assembly checks.
- Restored all recommended ESLint rules for canonical JavaScript while preserving the unused-variable warning settings.
- Added the image-pipeline tests to GitHub Actions CI as a dedicated step after the static release gate, failing the job on image preflight or parity regressions.

## [1.0.0] - 2026-07-26

### Added

- Added an accessible first-visit project disclosure dialog on indexable routes with versioned browser-local dismissal and a storage-failure fallback.
- Added the contact, privacy, terms, cookies, confirmation, offline, and not-found flows, including Netlify Forms configuration and shared footer navigation.
- Added a complete web app manifest with local install icons, shortcuts, screenshots, and dedicated offline fallback metadata.
- Added the initial static multi-page educational frontend with services, packages, a materials catalogue, browser-local progress tracking, modular JavaScript, and token-first CSS.

### Changed

- Centralized Polish plural selection for catalogue results and journal session and streak counts.
- Centralized allowed weekly goal values for journal controls and storage normalization.
- Unified static rendering of material actions and access badges across homepage teasers and catalogue cards.
- Shared weekly progress calculations between journal activity cards and statistics.
- Centralized metadata ordering for static and browser-rendered catalogue cards.
- Replaced the homepage progress controls with a static teaser that directs users to the dedicated progress journal.
- Established canonical direct CSS and ES module runtime entrypoints while retaining auxiliary minified bundles only for explicit auxiliary builds.
- Consolidated shared shell, routes, SEO metadata, package content, material content, access rules, and generated HTML regions under canonical build-time sources.

### Fixed

- Synchronized the production origin across canonical metadata, JSON-LD, sitemap, and robots while preserving true 404 routing.
- Fixed progress journal layout and focus-preserving rendering across supported responsive widths.
- Fixed mobile drawer, accordion, anchor focus, reduced-motion, and progressive-enhancement behavior for keyboard and no-JavaScript access.
- Hardened Service Worker installation, scoped cache cleanup, network-first navigation, offline fallback, and response validation for failed, redirected, partial, or cross-origin responses.

### Removed

- Removed the retired homepage resource filter from canonical JavaScript, responsive coverage, and the PWA precache graph.

### Documentation

- Added canonical project context, bilingual repository documentation, runtime and CSS architecture guidance, proprietary licensing, and required attributions.

### Build and Tooling

- Added canonical raster sources and deterministic JPEG, AVIF, and WebP generation for configured content images.
- Migrated JavaScript linting to the ESLint 9 flat configuration model.
- Added static HTML and Service Worker assemblers plus a source-first local development server with live reload and scoped PWA cleanup.

### Testing

- Replaced obsolete interaction assertions for retired tab behavior with stable coverage of the current accessible UI contracts.
- Added project-local Playwright suites and static validators for generated HTML, content data, CSS, SEO, PWA, development workflow, responsive layouts, themes, and interactions.
