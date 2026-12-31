# CSS Architecture (token-first)

## Layers and responsibilities

- **tokens/** – design tokens (CSS variables), without component selectors.
- **base/** – reset, global element styles, and base typography.
- **utilities/** – short, context-free `.u-*` helper classes.
- **components/** – reusable components (e.g. `button`, `card`, `form`, `tabs`).
- **sections/** – page sections (e.g. `hero`, `services`, `materials`, `footer`).
- **pages/** – exceptions specific to a single page (only when needed).

## Import order in the entry file

`tokens → base → utilities → components → sections → pages`

## Naming conventions

- **BEM for components:** `.component__part`, `.component--variant`.
- **States:** `.is-active`, `.is-open`, `.is-disabled`.
- **Utilities:** `.u-` prefix (e.g. `.u-flow`).
- **Prohibited:** deep nesting such as `.header .nav .button` (keep specificity low).

## Variant rules

- Define variants only through `--variant` modifiers or data attributes (if such a pattern exists).
- Do not duplicate components as separate classes such as `buttonPrimary2`.

## Minimal rules for future changes

- **New sections →** `sections/`.
- **New reusable UI →** `components/`.
- **Short helpers →** `utilities/`.
- **New tokens →** `tokens/` (with a brief rationale in the change description).

## Responsive layout baseline

- Shared container, wide-header, and readable-content measures are defined as `--layout-*` and `--content-measure*` tokens.
- The full eight-item desktop navigation is enabled from `1280px`; below this width, the accessible drawer is used so that header labels and actions are neither compressed nor wrapped.
- Grids use `minmax(0, 1fr)`, and components with wide internal content must constrain their own size instead of expanding the document.

## Practical notes

- The project already has a `.container` class (utilities) – treat it as the current layout helper, without duplicating it as `.u-container`.
- Utilities and components should use tokens (`var(--...)`) instead of hard-coded values.
- The canonical accessibility classes are `.sr-only` and `.skip-link`; do not create parallel utility aliases.
- `base/typography.css` remains a documented extension point for the typographic scale, and `components/tabs.css` describes the shared use of the `.filters` and `.pill--filter` patterns.

## Semantic theme roles

Tokens cover hero and overlay surfaces, the translucent header, text on the primary color, control borders, interactive and disabled surfaces, success status, premium access, and the two-color focus ring. Each of these roles has an explicit light and dark value in `tokens/tokens.css`.

Raw colors outside the token layer are not currently needed. The only remaining local numeric exceptions are values that depend on the geometry of a specific component, including the maximum width of the hero, the mark and control sizes and layout thresholds of the progress journal, the drawer width, and the dimensions of small icons.

`!important` is limited to enforcing the `[hidden]` attribute and globally disabling motion under `prefers-reduced-motion`; these cases intentionally override component rules.

Verification:

```powershell
npm run check:css
```
