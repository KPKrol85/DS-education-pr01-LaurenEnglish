# Lauren English — Design Improvements

**Analysis date:** 2026-12-25
**Project type:** Static multi-page educational website for a fictional English-teaching brand, built with vanilla JavaScript, token-first CSS, and Vite-built PWA assets
**Status:** Direction approved by the owner on 2026-12-25; proposals not yet approved individually; no implementation authorized
**Analysis mode:** Evidence-based creative design review
**Focus:** Project-wide design

## 1. Methodology and evidence

**Direct visual inspection occurred.** The canonical sources were rendered in headless Chromium through a temporary local server and reviewed from screenshots and layout measurements.

- **Pages rendered:** homepage, services, packages, materials, progress journal, contact, privacy policy, and 404.
- **Documentation reviewed:** `README.md`, `AGENTS.md`, `THIRD-PARTY-NOTICES.md`, `docs/CHANGELOG.md`, `docs/css-architecture.md`, `docs/icon-library.md`, and `docs/packages.md`.
- **Archives reviewed:** the UI improvement report of 2026-12-25 in full; the plans, audits, and remaining improvement reports for design-related history. No earlier design report, active plan, or recorded rejection of a design direction was found.
- **Sources reviewed:** page markup, design tokens, component, section, and page styles, content data, HTML renderers, image configuration, image masters, the logo, the Open Graph graphic, and the validators and tests that constrain design changes.

Evidence is labelled **Source**, **Runtime** (measured in the browser), **Visual** (seen in rendered output or image files), and **Historical**. **Design judgment** marks professional interpretation, not fact.

Important limits: final imagery does not exist yet, so crop quality and final visual balance cannot be approved here. Section 9 lists what was not checked.

## 2. Executive design assessment

Lauren English has a calm, well-ordered foundation: Literata headings, a restrained teal palette, generous spacing, and two consistent themes. Its copy is equally clear. It promises a plan, a steady rhythm, and visible progress.

The principal limitation is that the design does not show that promise. The most prominent image is a distressed Union Jack, and the plan itself appears as a small card beneath it. After the hero, most content sits in similar rounded cards on one background, so sections with different purposes look alike.

The opportunity is already in the project. The progress journal is its one working learning tool, and its week grid is its most specific visual. The recommended direction, **Zeszyt lekcyjny** (The Lesson Notebook), makes the plan and the learning week the visual identity of the whole site.

## 3. Current design identity

### Brand and first impression

- **Source:** the hero heading promises "Jasny plan", and a hero label reads "Spokojne tempo".
- **Visual:** the adjacent image is a high-contrast red, white, and navy flag with a paint-splatter texture.
- **Design judgment:** words and image pull in opposite directions. Without the logo, the first screen could belong to any English course.

### Typography and editorial hierarchy

- **Strength:** Literata gives headings a bookish character suited to teaching, and its font file covers all Polish letters.
- **Runtime:** all seven section headings on the homepage are 32px at 1440px and 24px at 375px. The largest heading is 56px on all six primary pages at 1440px.
- **Design judgment:** there is no level between the page title and a uniform section title, so nothing signals which section matters most.

### Composition and rhythm

- **Strengths:** the connected five-step process on the Services page, the open two-column "Dostęp i statusy" section on the Materials page, and the asymmetric "O mnie" section show that the system can support varied layouts.
- **Runtime:** the homepage contains 22 bordered containers in eight sections. Every section after the hero uses the same page background.
- **Visual:** the usual sequence is heading, short introduction, row of cards, outlined button.

### Color and material language

- **Source:** the light soft surface (`#eef7f4`) is used for information cards, badges, closing panels, journal cards, and open FAQ items. It is also the end color of the hero gradient.
- **Source:** the amber accent is used only for bullet dots in two components.
- **Design judgment:** one mint tone covers too many roles, while the warmest brand color has almost none.

### Imagery and visual storytelling

- **Visual:** three photographs carry the site: a flag, Lauren in front of a flag, and a telephone box. None shows a lesson, notes, or conversation.
- **Visual:** the Open Graph graphic uses graffiti-style lettering, a painted flag, and a pink gradient. None of these appear on the site.

### Components and interface expression

- **Strength:** buttons, forms, FAQ items, and access badges are consistent and were recently refined.
- **Design judgment:** package choices, static information, and process steps share almost the same container, so the card no longer indicates something to choose or use.

### Motion

Reveal, hover, and state transitions are short, purposeful, and disabled under reduced motion. No motion proposal is justified.

### Responsive art direction

- **Runtime:** at 375px, the homepage is 9,953px tall. The flag starts 586px from the top; the plan card starts at 868px, below the first 812px screen.
- **Design judgment:** the mobile layout is sound but mostly stacks the desktop columns. It gives early space to the least specific element.

### Closing composition

Services, packages, materials, and the homepage end with the same soft panel, in which KP_Code Digital Studio speaks. It looks the same as the panels in which Lauren speaks.

### Supporting-page consistency

Legal and status pages share the typography, surfaces, and brand mark in proportion to their purpose. They should inherit foundation changes and need no proposal of their own.

## 4. Design prerequisites

No rendering defect blocks design work. The following decisions and constraints do affect it.

| Prerequisite | Evidence | Follow-up boundary |
| --- | --- | --- |
| Image rights | `THIRD-PARTY-NOTICES.md` lists open Canva license questions for the hero photographs and logo, and unverified sources for the Open Graph lettering and flag. | The owner confirms rights before any image is replaced, enlarged, or reused. This report makes no licensing claim. |
| Final photography | Current masters are a flag, a telephone box, and a 420 × 480px portrait. | Structure can be designed first. Final crops and balance need approved images. |
| Approved copy | `scripts/check-public-content.mjs` protects exact text and note positions on several pages, including the homepage FAQ. | Proposals keep existing copy. Any merged or removed text needs owner approval and a deliberate validator update. |
| Font budget | The five loaded font files total 263,540 bytes against a 270,000-byte limit in `scripts/pwa-config.mjs`. | The direction uses only the existing Literata and Inter files. |

## 5. Creative design directions

| Dimension | Zeszyt lekcyjny (The Lesson Notebook) | Przy stole z Lauren (At the Table with Lauren) | Pocztówka z Wysp (Postcard from the Isles) |
| --- | --- | --- | --- |
| Philosophy | Learning is a visible plan, filled in week by week. | Learning is a relationship with one teacher. | Learning is an invitation to British culture. |
| Typography | Literata as the notebook voice; Inter for labels and details. | Large first-person statements in Literata. | Poster-like headings and place names. |
| Color and material | Quiet page, thin rules, few raised sheets, amber as the teacher's mark. | Warm neutral surfaces led by photography. | Red and navy join or replace teal. |
| Composition | Margin and main column, one continuous plan, clear emphasis. | Portrait-led sections and conversational pacing. | Framed images and collage-like groupings. |
| Imagery | Lesson details: notes, planner, hands, table. | A consistent portrait series of one person. | Streets, objects, and landmarks. |
| Motion | Existing short transitions only. | Existing short transitions only. | Existing short transitions only. |
| Mobile | The plan comes first and reads as one vertical line. | The portrait comes first, followed by short statements. | Image bands separate sections. |
| Advantages | Matches the copy and the working journal; mostly independent of photography. | Warm and personal. | Immediately recognizable subject. |
| Trade-offs | Needs restraint to avoid imitating paper literally. | Lauren is fictional, and a consistent series of the same model may not be available. | Relies on familiar symbols and conflicts with the calm teal identity. |
| Technical implications | Token, layout, and markup work within the current stack. | High dependence on new assets and image budgets. | Palette, contrast, logo, and asset changes throughout. |

## 6. Recommended direction

**Zeszyt lekcyjny (The Lesson Notebook)** is recommended. The owner approved this direction on 2026-12-25.

**Rationale.** It is the only direction based on something the project already does. The copy speaks of a plan, rhythm, and next steps, and the journal lets visitors record exactly that.

**Strengths preserved.** Literata and Inter, the teal palette, both themes, the accessible components, the semantic structure, and the honest demonstration notices.

**Primary design objective.** Make the plan visible: first in the hero, then as the thread of the homepage, and finally as the working week in the journal.

**Guiding hierarchy.** plan → lesson → offer → next step, with the author's notes in the margin.

**Three material roles**

| Role | Used for | Expression |
| --- | --- | --- |
| Page | Explanations, methods, lists, FAQ | Open layout, thin rules, and margin labels; no container |
| Sheet | Things to choose, fill in, or keep: packages, materials, forms, the journal week | A bordered, slightly raised surface |
| Mark | The current step, key emphasis, or completed work | Small, sparing amber or teal accents, never the only carrier of meaning |

**Intentional boundaries**

- No paper textures, handwriting fonts, torn edges, tape, or other literal stationery effects.
- No new fonts, libraries, frameworks, or animation.
- No changes to routes, section IDs, form behavior, journal data, or the logo.
- No new claims, prices, testimonials, or lesson frequencies.

## 7. Prioritized design improvements

Priorities express design value and dependency, not defect severity. The proposals do not authorize implementation. Acceptance criteria describe future verification.

| ID | Improvement | Priority | Impact | Effort |
| --- | --- | --- | --- | --- |
| IMP-DESIGN-01 | Notebook material language | P1 | High | Medium |
| IMP-DESIGN-02 | Editorial type hierarchy | P1 | High | Medium |
| IMP-DESIGN-03 | Plan-led homepage hero | P1 | High | Large |
| IMP-DESIGN-04 | One imagery system based on lessons | P1 | High | Large |
| IMP-DESIGN-05 | Homepage as one continuous plan | P1 | High | Large |
| IMP-DESIGN-06 | Page-specific openings | P2 | Medium | Large |
| IMP-DESIGN-07 | Materials as study cards | P2 | Medium | Medium |
| IMP-DESIGN-08 | The week as the centre of the journal | P2 | Medium | Medium |
| IMP-DESIGN-09 | A distinct voice for the project author | P2 | Medium | Medium |

### IMP-DESIGN-01 — Establish a notebook material language with three clear roles

- **Status:** COMPLETED — implemented and verified.
- **Result:** Explanations, service descriptions, processes, FAQ items, contact details, and closing panels are open Page content under thin rules, while packages, materials, forms, journal content, and hero cards are Sheets with one restrained border, radius, and elevation. Amber marks numbered learning steps, key points, and the current journal day; teal marks selected, open, and completed states.
- **Verification:** `check:release`, `check:vite`, `check:pwa:vite`, and the complete Playwright suite passed; one journal test failed once under parallel load and passed 10 of 10 repeated runs. The contrast check covers four additional color pairs in both themes. At 1440px, fully bordered containers on the homepage fell from 23 to 7, and all 12 pages showed no overflow or row misalignment at eight widths from 320px to 1440px in both themes, including widths equivalent to 200% zoom.
- **Impact:** High
- **Effort:** Medium

### IMP-DESIGN-02 — Build an editorial type hierarchy from the existing fonts

- **Status:** COMPLETED — implemented and verified.
- **Result:** Six fluid type roles define the homepage statement (32–52px), page titles (30–44px), key sections (26–36px), supporting sections (22–28px), one Literata lead per primary page (18–20px), and 13px margin labels and notes. The statement stops at 52px, below the 56px guideline, so the title fits three lines. The brand name forms one unit that wraps only when its column is too narrow.
- **Verification:** `check:release` components, `check:vite`, `check:pwa:vite`, and the Playwright suites passed (110 passed, 10 skipped by project; 1 of 1 PWA). The brand name stayed on one line at every width from 320px to 1440px, and all 12 pages showed no page overflow or row misalignment at 12 widths in both themes. Actual 200% browser zoom in Chromium showed no overflow or clipping on the primary pages; heading order was unchanged, fonts total 263,540 of 270,000 bytes, and Firefox, Safari, and physical devices were not tested.
- **Impact:** High
- **Effort:** Medium

### IMP-DESIGN-03 — Make the learning plan the visual anchor of the homepage hero

- **Status:** COMPLETED — implemented and verified.
- **Result:** One learning sheet now holds the plan heading, the three connected steps, the journal link, and a cropped band of the new study-plan photograph. The plan covers 1.8 to 3.8 times the area of the photograph, depending on width, and narrow screens show the introduction and actions first.
- **Verification:** `check:release`, `test:images`, `check:vite`, `check:pwa:vite`, and the offline PWA suite passed. In the complete Playwright run, 107 tests passed, 10 were skipped by project, and 3 unrelated tests exceeded their time limits on a loaded machine; each passed when run alone, one of them in 5 of 6 attempts. At 375 × 812px the heading, primary action, and first step are visible without scrolling; 19 widths from 320px to 1920px in both themes and actual 200% browser zoom showed no overflow or clipping. Firefox, Safari, and physical devices were not tested.
- **Impact:** High
- **Effort:** Large

### IMP-DESIGN-04 — Replace flag symbolism with one imagery system based on lessons

- **Status:** COMPLETED — implemented and verified.
- **Result:** Four owner-approved AI-generated images with one lesson-based art direction replaced the flag, telephone-box, and graffiti imagery on the homepage, in Lauren's portrait, on the contact page, and in the 1200 × 630 Open Graph graphic. `THIRD-PARTY-NOTICES.md` records their sources, terms, and open matters. **Accepted deviation:** the Open Graph lettering is part of the generated artwork and is not set in Literata or Inter; the owner accepted it on 2026-12-26.
- **Verification:** GitHub Actions passed on the implementation commit `c6d594b`, covering the static gate, image tests, Vite and PWA checks, and the complete Playwright suite (110 passed, 10 skipped by project). Both new photographs showed no distortion, clipping, or overflow at 375px, 800px, and 1440px in both themes, and the Open Graph text is readable at 300px. Firefox, Safari, and physical devices were not tested.
- **Impact:** High
- **Effort:** Large

### IMP-DESIGN-05 — Reshape the homepage into one continuous plan

- **Status:** COMPLETED — implemented and verified.
- **Result:** Each homepage section now has one role and form: a connected four-step path in "Jak uczę" (05A), an open service index and a leading Regular package sheet (05B), a shelf with one lead and three compact material sheets (05C), and a personal pause led by Lauren's opening statement and portrait (05D). In "O mnie", the two stand side by side above two quieter notes from a section width of 48.75rem (780px); below it, the portrait directly follows the introduction. All copy, data, images, disclosures, anchors, and links are unchanged.
- **Verification:** The `check:release` components, `test:images`, `check:vite`, `check:pwa:vite`, and the offline PWA suite passed for every slice; the last complete Playwright run passed (110 passed, 10 skipped by project), while the `#faq` anchor test fails intermittently, also on the version before 05D, and other failures in earlier runs did not recur in repeated runs. All four sections showed no overflow or clipping at 320, 375, 800, 1024, and 1440px in both themes, and neither the rest of the homepage nor, in 05B–05D, the other 11 pages showed visual differences; at 1440px the materials section fell from 1,051px to 802px and "O mnie" grew from 832px to 911px. With text at 200%, one word in "O mnie" extends 8px into the page margin at 320px, as before; Firefox, Safari, and physical devices were not tested.
- **Impact:** High
- **Effort:** Large

### IMP-DESIGN-06 — Give each main page an opening that shows its subject

- **Status:** COMPLETED — implemented and verified.
- **Result:** Within one shared structure, each opening now leads with its own subject: a connected three-step path on Services (06A), three decorative rhythm patterns of increasing density on Packages (06B), a stepped A1–C1 scale above a base layer of general materials on Materials (06C), and an open weekly planner on Progress (06D). The planner shows seven identical blank day blocks on two facing pages and names the three learning areas beside their line styles; both come from the journal definitions, and no date, status, or stored activity is shown. Approved copy, links, and the two-column layout from 780px are unchanged on all four pages, and the Packages, Materials, and Progress guidance follows as quieter notes without icons.
- **Verification:**
  - **Slices 06A and 06B (2026-12-27) and 06C (2026-12-30), as recorded at their completion:** The `check:release` components, `check:vite`, `check:pwa:vite`, and the offline PWA suite passed for every slice. Complete Playwright runs on one worker passed for 06B and 06C (118 passed, 16 skipped by project); for 06A, on four workers, 112 passed, 16 were skipped, and 6 exceeded their time limits but passed when rerun on one worker. The heroes showed no overflow or clipping at 9 to 14 widths from 320px, or with text at 200%, in both themes, and the rest of each page and the other 11 pages showed no visual differences at the compared widths.
  - **Slice 06D and closure (2026-12-30):** The same checks and the complete Playwright run on one worker passed (120 passed, 16 skipped by project). The Progress hero showed no overflow or clipping at 17 widths from 280px to 1920px, or at seven widths with text at 200%, in both themes; the journal, empty and with sample data, was pixel-identical when compared at an equal hero height, as were the other 11 pages at 375px and 1440px. All four openings share title size, column alignment, card width, and card padding at 375, 800, and 1440px, expose their meaning as text, and show the title and primary action at 375 × 812px without scrolling.
  - **Limitations:** That each page can be recognized from its visual alone is a design judgment based on reviewed screenshots. Firefox, Safari, screen readers, physical devices, and actual browser zoom were not tested.
- **Impact:** Medium
- **Effort:** Large

### IMP-DESIGN-07 — Present learning materials as a recognizable set of study cards

- **Status:** COMPLETED — implemented and verified.
- **Result:** All 15 catalogue cards and the four homepage previews share one study-card design: the level is an index block repeating a step of the Materials hero scale, beside the category and one quiet line for format and duration. The general material shows the word "Ogólny" on an amber base line instead of a code under a teal step line. Both renderers take metadata order, roles, and labels from one definition in `js/data/materialAccess.js`, and the lead-and-compact homepage shelf is unchanged.
- **Verification:** The `check:release` components, `check:vite`, `check:pwa:vite`, the offline PWA suite, and the complete Playwright run on one worker passed (123 passed, 17 skipped by project). At 375px the catalogue section fell from 6,340px to 5,757px (−9.2%); static and filtered cards were pixel-identical, and cards showed no overflow, overlap, or row misalignment at 20 widths from 280px to 1920px in both themes, or at four widths with subgrid alignment disabled. **Limitations:** the homepage section grew from 802px to 877px at 1440px and from 1,462px to 1,517px at 375px because previews now show level and duration; with text at 200%, one word in a homepage description extends 16px into the card padding at 320px, as before. Firefox, Safari, screen readers, physical devices, and actual browser zoom were not tested.
- **Impact:** Medium
- **Effort:** Medium

### IMP-DESIGN-08 — Make the learning week the centre of the progress journal

- **Status:** IN PROGRESS — slice 08A (The Weekly Journal) implemented and verified; slice 08B (goals and weekly summary) is pending.
- **Slice 08A — The Weekly Journal (completed 2026-12-31):**
  - **Result:** The weekly table is now a planner sheet with its date range, solid check seals for completed sessions, small open rings for sessions without activity, and a current day marked by an amber "Dzisiaj" label. Weekdays are rows below a sheet width of 40rem and columns from there; both semantic tables come from one week model, and only the fitting one is exposed. Stored data, calculations, controls, and the rest of the page are unchanged.
  - **Verification:** The `check:release` components, `test:images`, `check:vite`, `check:pwa:vite`, the offline PWA suite, and the complete Playwright run on one worker passed (130 passed, 24 skipped by project). At 375px the full week needs no horizontal scrolling (previously 672px of content in a 341px area), and each of the seven possible current weekdays was in view within a 453px sheet. The sheet showed no clipping or overlap at 18 widths from 280px to 1920px in both themes, or with text at 200% from 320px; the rest of the page and the other 11 pages were pixel-identical at 375px and 1440px. **Limitations:** with text at 200%, the sheet scrolls horizontally by 28px at 280px; Firefox, Safari, screen readers, physical devices, and actual browser zoom were not tested.
- **Priority:** P2
- **Affected area:** Goal cards, week grid, and weekly summary on the Progress page.
- **Evidence:** Source: `js/pages/progress-page.js` and the journal styles in `css/pages/pages.css`. Runtime: with sample data at 375px, only two full weekdays were visible and the current day, Friday, was off-screen. Visual: goal progress appears in the goal cards and again in the summary cards; completed days are small, pale circles.
- **Current state:** Goals, week, and summary have equal headings and similar space. The same totals and progress bars appear twice.
- **Design judgment:** The week grid is the project's most original element, yet it looks like a supporting table. Completing a session brings little visual reward.
- **Proposed improvement:** Make the week the dominant sheet, with clear marks for completed sessions and an emphasized current day. Treat goals as its setup and the summary as a brief closing line with the learning streak in focus.
- **Expected value:** A memorable product view, a stronger sense of progress, and a credible source for the motif used across the site.
- **Implementation scope:** Journal markup templates and styles. Keep section order, stored data, calculations, controls, focus restoration, status messages, table semantics, export, and reset. Possible slices: week grid, then goals and summary.
- **Dependencies:** IMP-DESIGN-01 and IMP-DESIGN-02.
- **Acceptance criteria:**
  - The week is the most prominent journal section at 375px and 1440px in both themes.
  - The current day is visible on first view at 375px on every weekday.
  - Completed, open, and current states differ by more than color and keep their text equivalents.
  - Empty, partly completed, and fully completed weeks all look intentional.
- **Impact:** Medium
- **Effort:** Medium

### IMP-DESIGN-09 — Give the project author a distinct visual voice

- **Status:** Proposed
- **Priority:** P2
- **Affected area:** Demonstration notes, portrait caption, project FAQ sections, and closing contact panels.
- **Evidence:** Source: six `.section__note` elements on five pages; the shared `.cta-panel` closes four pages and also holds journal data controls. Runtime: notes and the portrait caption are 12px. Visual: author messages use the same headings, colors, and surfaces as Lauren's content.
- **Current state:** The site moves between two speakers. Lauren describes lessons, while KP_Code Digital Studio explains the demonstration and invites business contact. The wording is clear, but the design does not mark the change.
- **Design judgment:** Honest disclosure is a strength that currently looks like small print. The closing panel also interrupts Lauren's story without introduction.
- **Proposed improvement:** Present author messages as margin notes with one consistent label, rule, and position. Turn the closing contact panel into a clearly signed note from the studio, separate from Lauren's content and from journal data controls.
- **Expected value:** A more transparent demonstration, a distinctive use of the notebook idea, and a confident ending.
- **Implementation scope:** Note, FAQ introduction, and closing-panel styles, with small markup additions where needed. Keep approved text, note positions in the markup, contact links, and one primary action. Any new visible label needs owner approval.
- **Dependencies:** IMP-DESIGN-01 and IMP-DESIGN-02.
- **Acceptance criteria:**
  - Author messages are recognizable on all primary pages without relying on color alone.
  - Notes are easier to read than today and remain secondary to the main content.
  - The closing contact panel and the journal data controls no longer look like the same component.
  - Approved copy and its order pass the existing content check.
- **Impact:** Medium
- **Effort:** Medium

## 8. Suggested implementation sequence and dependencies

This sequence is advisory and does not authorize implementation.

1. **Decide:** resolve the remaining owner decisions in section 10.
2. **Build the foundation:** IMP-DESIGN-01 and IMP-DESIGN-02, reviewed together on one representative page in both themes.
3. **Prepare assets in parallel:** agree the IMP-DESIGN-04 image brief, then select images and confirm rights.
4. **Set the motif:** the structure of IMP-DESIGN-03, using the current image only as a temporary stand-in.
5. **Shape the homepage:** IMP-DESIGN-05, one slice at a time.
6. **Extend the system:** IMP-DESIGN-07, IMP-DESIGN-08, and IMP-DESIGN-09 are independent of one another. IMP-DESIGN-06 follows the approved hero motif.
7. **Integrate final images:** complete IMP-DESIGN-04 and give final approval to the hero.
8. **Review as a whole:** compare all primary, legal, and status pages in both themes, then refresh the PWA screenshots.

### Recommended verification

| Area | Focused checks |
| --- | --- |
| Foundation | `npm run check:css`; both themes; focus visibility; 200% zoom |
| Hero and openings | 320, 375, 800, 1024, 1280, and 1440px; short and landscape screens; reading and keyboard order |
| Homepage | Anchor links, focus movement, reduced motion, no-JavaScript view, `npm run check:html` |
| Images | `npm run check:images`, `npm run check:pwa`, crop review with final images, alternative text |
| Materials | Filters, reset, empty result, static and filtered cards, catalogue tests |
| Journal | Empty, partial, and full weeks; each weekday at 375px; keyboard use; journal tests |
| Author voice | `npm run check:content`; reading order; both themes |

## 9. Verification performed and limitations

**Performed**

- Eight pages were rendered at 375px, 800px, and 1440px in light and dark themes, giving 48 page states. No horizontal overflow was measured. Representative screenshots from this set were reviewed visually; not every state was examined.
- The homepage was also measured at 1920px, and its "O mnie" section was viewed at 1024px in the dark theme.
- The journal was viewed with temporary sample data at 375px and 1440px in the light theme.
- Section sizes, element positions, text sizes, backgrounds, and loaded fonts were measured. Font files were checked for Polish characters. Contrast ratios were calculated from token values.

**Not verified**

- The production build, live site, Firefox, Safari, real devices, and assistive technology.
- Interactive states, the mobile menu, dialogs, 200% zoom, and short or landscape screens.
- Page performance and formal accessibility conformance.
- Project validators and automated tests, which were not run for this documentation-only review.

Screenshots used reduced motion with the project notice closed, so entrance animations and the notice were not assessed.

**Observation outside this report's scope:** completed markers in the journal week grid sit 3–4px lower than empty ones. This is a small alignment defect, not a design proposal.

## 10. Owner decisions required

**Decided:** Zeszyt lekcyjny was approved as the design direction on 2026-12-25.

**Still open:**

1. **Imagery:** choose the image source, confirm usage rights, and decide whether Lauren keeps the same face. Lesson details without a visible person avoid the need for a matching portrait series.
2. **British references:** decide whether the telephone box may remain on the contact page as a single accent or should follow the new image system.
3. **Homepage copy:** decide whether repeated descriptions of the method may be shortened. The layout can proceed without this.
4. **Package rhythm:** approve a relative visual comparison that states no lesson counts, or keep the comparison as text only.
5. **Author label:** approve wording for a short visible label on studio notes, if one is wanted.
