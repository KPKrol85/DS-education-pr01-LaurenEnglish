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

- **Status:** Proposed
- **Priority:** P1
- **Affected area:** Shared surfaces, borders, shadows, and accent use in both themes.
- **Evidence:** Source: `css/tokens/tokens.css`, `.card`, `.card--soft`, `.timeline`, `.cta-panel`, `.badge`, and `.pill`; `--color-accent` is used only in `css/components/lists.css` and `css/sections/about.css`. Runtime: 22 bordered containers on the homepage. Visual: in the light theme, the hero labels blend into the background.
- **Current state:** Information, choices, process steps, and closing panels use closely related rounded containers. In the light theme, the soft surface and page background have a contrast ratio of 1.02:1.
- **Design judgment:** Because nearly everything is a card, cards no longer convey meaning. The mint surface is pleasant but does not separate roles.
- **Proposed improvement:** Apply the Page, Sheet, and Mark roles from section 6. Move explanatory content onto the open page, reserve raised sheets for objects people choose or use, and give amber one clear job as the teacher's mark.
- **Expected value:** A recognizable material identity, less visual repetition, and a clearer difference between reading and choosing.
- **Implementation scope:** Tokens and shared component styles first, then the sections that use them. Keep both themes, focus styles, access badge meanings, and the rule that raw colors exist only as tokens. The "Dostęp i statusy" section is a useful existing model for the Page role.
- **Dependencies:** None; the direction is approved.
- **Acceptance criteria:**
  - Each surface on the primary pages maps to one of the three roles.
  - Explanatory lists and process descriptions no longer use raised cards.
  - Amber is not used for text on light surfaces, where its contrast with the page is 1.72:1, and never carries meaning alone.
  - Both themes express the same roles and pass the project's contrast check, with new color pairs added to it.
- **Impact:** High
- **Effort:** Medium

### IMP-DESIGN-02 — Build an editorial type hierarchy from the existing fonts

- **Status:** Proposed
- **Priority:** P1
- **Affected area:** Page titles, section headings, lead paragraphs, labels, and notes on all primary pages.
- **Evidence:** Source: `.section__title`, `.hero__title`, and `--text-4xl`, which is declared at three sizes but never used. Runtime: seven equal section headings on the homepage; at 1440px, 33 of its 117 text elements are 12px. Visual: at 800px, the hero title breaks between "Lauren –" and "English."
- **Current state:** The scale moves from a 56px page title to uniform 32px section headings, then to 18px card titles and 15px text.
- **Design judgment:** The type is well chosen but speaks at one volume. Literata is limited to headings and never carries an important statement.
- **Proposed improvement:** Define three heading levels: homepage statement, key section, and supporting section. Add a Literata lead style for one important sentence per page, and give margin labels one consistent form.
- **Expected value:** Clearer editorial emphasis, a stronger brand voice, and more deliberate pacing without additional fonts.
- **Implementation scope:** Typography tokens, `css/base/typography.css`, and shared heading and label styles. Keep semantic heading levels, copy, and the two font families. Literata is available only in bold, so contrast must come from size, line length, and placement.
- **Dependencies:** None; best delivered alongside IMP-DESIGN-01.
- **Acceptance criteria:**
  - The homepage shows at least two distinct section-heading levels, matching section importance.
  - The brand name in the hero title does not split across lines from 320px to 1440px.
  - Polish headings wrap without clipping or horizontal overflow at 320px and at 200% zoom.
  - Heading order in the markup is unchanged, and total font size stays within the current budget.
- **Impact:** High
- **Effort:** Medium

### IMP-DESIGN-03 — Make the learning plan the visual anchor of the homepage hero

- **Status:** Proposed
- **Priority:** P1
- **Affected area:** Homepage hero composition on desktop, tablet, and mobile.
- **Evidence:** Source: `#hero`, `.hero__media`, and `.hero__card--process` in `index.html`. Runtime: at 1440px, the flag is 520 × 391px and the plan card below it is 536 × 312px; at 375px, the plan card begins below the first screen. Visual: the flag is the strongest element in both themes, especially in the dark theme.
- **Current state:** The right column stacks two separate rounded boxes: a flag image and a card titled "Od celu do postępu".
- **Design judgment:** The heading promises a clear plan, but the flag receives the attention. The two boxes compete instead of forming one image.
- **Proposed improvement:** Compose one hero object: a plan sheet built from the existing three steps, supported by a smaller lesson photograph. The plan should dominate at every width and introduce the visual motif used later on the site.
- **Expected value:** A first screen specific to this brand, and direct agreement between message and image.
- **Implementation scope:** Hero markup and styles only. Keep the heading, both main actions, the journal link, the existing step copy, and one eagerly loaded hero image, which `scripts/check-pwa.mjs` requires. Possible slices: desktop composition, mobile sequence, and final image integration.
- **Dependencies:** IMP-DESIGN-01 and IMP-DESIGN-02. Final approval depends on the photograph from IMP-DESIGN-04.
- **Acceptance criteria:**
  - The plan is the single dominant visual element at 375px, 800px, and 1440px in both themes.
  - At 375 × 812px, the heading, primary action, and beginning of the plan are visible without scrolling.
  - Reading and keyboard order follow heading, introduction, actions, plan, and image.
  - The composition remains usable at 320px and 200% zoom, and the image stays within the existing size limits.
- **Impact:** High
- **Effort:** Large

### IMP-DESIGN-04 — Replace flag symbolism with one imagery system based on lessons

- **Status:** Proposed
- **Priority:** P1
- **Affected area:** Homepage hero image, Lauren's portrait, contact image, and Open Graph graphic.
- **Evidence:** Source: `scripts/image-config.mjs` and `SITE.socialImage` in `scripts/site-config.mjs`. Visual: `hero-01.jpg` is a distressed flag, `lauren.jpg` uses a flag backdrop, `hero-08.jpg` shows a red telephone box, and `og.png` combines a painted flag with graffiti lettering. Runtime: the portrait appears 3,879px down a 6,239px homepage at 1440px.
- **Current state:** Four images use different styles and share only British symbols. Their saturated reds and blues sit outside the site's palette.
- **Design judgment:** The images say "English" but not "Lauren", "lesson", or "calm". The shared-link graphic looks like a different brand.
- **Proposed improvement:** Define one art direction and apply it to all four uses:
  - **Subjects:** notes, a planner, books, hands, or a conversation at a table; one portrait of Lauren.
  - **Light and color:** soft daylight, natural materials, and muted colors that sit well with teal and amber.
  - **Crop:** one clear focal point with quiet space around it, tested separately for narrow and wide layouts.
  - **Themes:** images that do not glare against the dark theme.
  - **Shared-link graphic:** the site's own typography, colors, and plan motif.
- **Expected value:** A coherent visual story, a recognizable shared link, and imagery that supports the calm message.
- **Implementation scope:** New image masters processed by the existing pipeline, updated alternative text, and a new Open Graph graphic. Keep the fictional-persona caption. The portrait test in `tests/e2e/about.spec.mjs` fixes the current 420 × 480px format and needs a deliberate update only if that format changes. Possible slices: hero, portrait, contact, and shared-link graphic.
- **Dependencies:** Owner selection and confirmed rights for every image. Sourcing and generation are separate authorized tasks.
- **Acceptance criteria:**
  - All four images follow the approved subject, light, color, and crop rules when viewed side by side.
  - No primary image relies on a flag to communicate the subject.
  - Focal points remain visible at 375px, 800px, and 1440px in both themes.
  - The shared-link graphic uses the site's typefaces and palette and is readable at preview size.
  - Rights and sources for every new asset are recorded in `THIRD-PARTY-NOTICES.md`.
- **Impact:** High
- **Effort:** Large

### IMP-DESIGN-05 — Reshape the homepage into one continuous plan

- **Status:** Proposed
- **Priority:** P1
- **Affected area:** Homepage sections "Jak uczę", "Usługi", "Regularny rytm nauki", "Materiały do nauki", and "O mnie".
- **Evidence:** Source: the hero, "Jak uczę", "W ramach współpracy", and "Jak pracuję" lists repeatedly cover goals, planning, materials, and feedback. Runtime: at 1440px, four material cards in three columns leave a single card in the second row, and that section is 1,045px tall. Visual: consecutive card rows have similar weight.
- **Current state:** Eight lists appear in four homepage sections. The method is described in the hero and in three later sections, each time as a list inside or beside a card.
- **Design judgment:** The method is the brand's strongest idea, but repetition weakens it. Services, packages, and materials then arrive with no change of pace.
- **Proposed improvement:** Give each section one role and a matching form:
  - **Jak uczę:** the signature section, with the four-step process as one connected plan and methods and values as margin notes.
  - **Usługi:** an open, scannable index instead of four equal cards.
  - **Regularny rytm nauki:** one featured package sheet with quieter supporting text.
  - **Materiały do nauki:** a complete shelf with one lead item and three smaller ones, without a stray card.
  - **O mnie:** a quiet, personal pause led by the portrait and Lauren's opening sentence.
- **Expected value:** A clear narrative, a memorable centre, and deliberate alternation between emphasis and quiet.
- **Implementation scope:** Homepage markup and section styles. Keep section order, IDs, navigation targets, focus behavior, and links. Package and material cards are generated by `scripts/content-renderers.mjs`, so changes begin there. Possible slices: method, services and package, materials, and about.
- **Dependencies:** IMP-DESIGN-01 and IMP-DESIGN-02. Shortening repeated copy is an owner decision; the composition must also work with the current text.
- **Acceptance criteria:**
  - The method has one dominant presentation after the hero.
  - No two adjacent sections use the same equal-card layout.
  - The materials section forms a complete composition at 375px, 800px, 1024px, and 1440px.
  - Existing anchors, focus movement, content order, and both themes work as before.
- **Impact:** High
- **Effort:** Large

### IMP-DESIGN-06 — Give each main page an opening that shows its subject

- **Status:** Proposed
- **Priority:** P2
- **Affected area:** Opening sections of the Services, Packages, Materials, and Progress pages.
- **Evidence:** Source: four parallel hero-card patterns in `css/sections/hero.css`. Runtime: all four pages use a 56px title at 1440px, set on three or four lines. Visual: each places text on the left and a white card with three listed points on the right.
- **Current state:** The four openings share one composition and differ mainly in text and icons.
- **Design judgment:** The consistency is useful, but the pages are hard to tell apart at a glance. Most cards explain the page instead of showing it.
- **Proposed improvement:** Keep one shared opening structure and give each page its own visual subject:
  - **Services:** the path from first conversation to regular lessons.
  - **Packages:** three relative learning rhythms side by side.
  - **Materials:** the scale of levels from A1 to C1.
  - **Progress:** a compact view of the learning week.
- **Expected value:** Stronger page identity and an immediate link between title and content.
- **Implementation scope:** Opening-section markup and styles on four pages, with a title size one step below the homepage. Keep approved titles, introductions, links, and useful guidance. The rhythm visual must not imply specific lesson counts because the package data contains none. Deliver one page at a time.
- **Dependencies:** IMP-DESIGN-01, IMP-DESIGN-02, and the motif approved in IMP-DESIGN-03.
- **Acceptance criteria:**
  - Each page can be identified from its opening visual without reading the title.
  - All four openings share alignment, spacing, and title treatment.
  - Decorative visuals are hidden from assistive technology, and their meaning is also available as text.
  - At 375 × 812px, the title and primary action are visible without scrolling.
- **Impact:** Medium
- **Effort:** Large

### IMP-DESIGN-07 — Present learning materials as a recognizable set of study cards

- **Status:** Proposed
- **Priority:** P2
- **Affected area:** Materials catalogue and homepage material previews.
- **Evidence:** Source: `js/data/materials.js`, `scripts/content-renderers.mjs`, and `js/modules/materialsCatalog.js`. Runtime: 15 catalogue cards; the section is 6,273px tall at 375px. Visual: category, level, format, and duration appear as four equal pills on every card.
- **Current state:** Cards are consistent and aligned, but a grammar worksheet, an audio exercise, and a business phrase set look the same.
- **Design judgment:** The catalogue is orderly but has little character. Equal pills hide level, which is a natural way to choose learning material.
- **Proposed improvement:** Create one study-card design in which level is the main visual index, category is a clear label, and format and duration become one quiet line of text. Use the same design in a compact form on the homepage.
- **Expected value:** A distinctive product family, quicker visual scanning, and a direct link between the catalogue and its homepage preview.
- **Implementation scope:** Card markup in both the build-time and browser renderers, plus card styles. Keep data, filters, result count, access badges, demonstration status, links, no-JavaScript output, and aligned rows. Category must not depend on color alone.
- **Dependencies:** IMP-DESIGN-01 and IMP-DESIGN-02.
- **Acceptance criteria:**
  - Level is the first detail noticed after the title, and all four details remain available as text.
  - The material marked as general has an intentional treatment beside A1–C1 items.
  - Static and filtered cards look identical, and rows remain aligned.
  - The mobile catalogue is not taller than it is today at 375px.
- **Impact:** Medium
- **Effort:** Medium

### IMP-DESIGN-08 — Make the learning week the centre of the progress journal

- **Status:** Proposed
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
