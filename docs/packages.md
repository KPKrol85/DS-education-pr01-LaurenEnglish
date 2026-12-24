# Packages and Material Access

## Canonical packages

`js/data/packages.js` is the only source of public package data. The stable keys are:

- `start`
- `regular`
- `intensive`

Each record contains a public label, a packages-page anchor, a learning-pace description, a list of benefits, a target audience, an optional highlight, and a contact CTA. `priceLabel: null` means that the repository contains no approved public price and the renderers do not display a price.

The homepage and `packages.html` use the same records through the build-time renderers in `scripts/content-renderers.mjs`.

## Material access

`js/data/materials.js` remains the only source of material metadata. A premium material must reference one of the supported `packageKey` values. The `action` field defines the intended action:

- `package` – a package link derived from `packageKey`
- `link` – a direct, working material URL
- `contact` – a working contact path
- `unavailable` – a non-interactive availability message

`js/data/materialAccess.js` centrally resolves the label, URL, and interactive state. A missing or hash-only URL is never presented as a working action.

## Verification and generation

```powershell
npm run check:data
npm run build:html
npm run check:html
```

`check:data` validates package keys, material uniqueness, premium relationships, CTA states, and the category, level, format, and access filters.
