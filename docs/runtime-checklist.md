# Runtime checklist (prod)

## Build

- Reproduce the committed dependency graph from `package-lock.json`: `npm ci`.
- Create the complete publish output: `npm run build`.
- Check the twelve pages, hashed bundles, assets, and excluded paths: `npm run check:vite`.
- Check the production manifest, precache, and Service Worker: `npm run check:pwa:vite`.
- Check shared-shell parity and semantics: `npm run check:html`.
- Check the integrity of public content and destinations: `npm run check:content`.
- Check tokens, selectors, and contrast in both themes: `npm run check:css`.
- Check routing, indexing, metadata, JSON-LD, the sitemap, and robots: `npm run check:seo`.
- After an intentional UI change, recreate the current manifest screenshots: `npm run build:pwa-screenshots`.
- Confirm that `dist/` contains:
  - all documents from `ALL_PAGES` in `scripts/site-config.mjs`;
  - exactly one hashed CSS bundle and one hashed JavaScript bundle in `dist/build/`;
  - the generated `dist/service-worker.js`;
  - `site.webmanifest`, `sitemap.xml`, `robots.txt`, `_redirects`, and the required `dist/assets/` directories;
  - the manifest screenshots from the `MANIFEST_SCREENSHOT_PATHS` paths in [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs).
- Check that `dist/service-worker.js` contains no placeholders and that the cache revision has the form `<version from package.json>-<12 fingerprint characters>`.
- Confirm that `dist/` does not contain the canonical `css/`, `js/`, `scripts/`, `.vite-public/`, `assets/image-sources/`, the local `.netlify/`, or test reports.
- `npm run check:pwa` checks the source PWA contract against a worker generated in memory and does not write files; the only physically generated worker is `dist/service-worker.js`, checked by `npm run check:pwa:vite`.

## Runtime assets

- Open every published document from `ALL_PAGES` in `scripts/site-config.mjs` (`index.html`, `services.html`, `packages.html`, `materials.html`, `progress.html`, `contact.html`, `404.html`, `offline.html`, `thank-you.html`, `privacy.html`, `terms.html`, `cookies.html`) from a server that serves `dist/`, and in DevTools → Network make sure that:
  - the document loads exactly one hashed CSS file and one JavaScript module from `/build/`; current paths must be discovered from the Vite output, without hard-coding hashes;
  - there are no requests to the canonical `/css/` or `/js/`, or to the retired `/assets/build/`;
  - the shared logo from `SITE.brandLogo.path` in [`scripts/site-config.mjs`](../scripts/site-config.mjs) returns HTTP 200 with the MIME type `image/svg+xml` and is fetched only once despite being used in both the header and the footer;
  - the fonts from `FONT_PATHS` in [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs) load as `font/woff2`, without 404 responses, duplicates, or external requests; no `/assets/fonts/` file outside `FONT_PATHS` is requested, and the only preload points to `SITE.headingFont.path` from [`scripts/site-config.mjs`](../scripts/site-config.mjs);
  - the manifest, images, icons, and remaining assets from the final graph return the correct statuses and MIME types;
  - the console contains no module errors or asset-loading errors.

## Local development

- Run `npm run dev`; the command assembles HTML, prepares `.vite-public/`, and starts the Vite server only at `http://localhost:5173/`.
- Confirm that the pinned port (`strictPort`) reports an occupied port as an error instead of silently changing the address, and that the server stays in the foreground and stops on `Ctrl+C`.
- Confirm that the canonical project root is served, not `dist/`, and that an unknown path remains a real `404` without an SPA fallback.
- Change a regular CSS/JS source and confirm the update in the browser. Then change an assembler dependency (`scripts/shared-shell.mjs`, the page configuration, a renderer, or canonical data) and confirm that `npm run build:html` finishes before the reload.
- Force an assembler error only in a controlled local trial: the server console must show the error, the previously generated HTML must remain intact, and the next valid change must restore the workflow. Do not leave broken sources behind.
- On port `5173`, confirm that only `/service-worker.js` is unregistered and only `lauren-english-v*` caches are removed; unrelated registrations and caches must remain.

## Responsive smoke test

- Check all published documents from `ALL_PAGES` at desktop and mobile widths.
- Confirm that at widths of 320, 390, 768, 1024, and 1440 px, Literata headings with Polish characters cause no new shifts, content overlap, or horizontal overflow.

## Project Disclosure

- On pages with the shared footer, check that a single paragraph with the same message as the dialog appears below the logo and brand name. Confirm that it is readable on desktop and phone, in the light and dark themes, and after the dialog is closed.
- In a fresh browser context, confirm that the “Informacja o projekcie” (Project Disclosure) dialog opens on the routes from `PROJECT_DISCLOSURE.eligiblePaths` in [`scripts/site-config.mjs`](../scripts/site-config.mjs), including `/` as an alias of `/index.html`. On routes from `UTILITY_PAGES`, the dialog must remain closed even without a stored acknowledgment.
- On desktop and on a mobile device, confirm that the modal has an accessible name and description and links to the privacy policy, terms, and contact page. When the dialog opens, focus must move to “Przejdź do strony” (Continue to site), and `Tab` and `Shift+Tab` must stay within the dialog. Check that background page scrolling is locked and that `Escape` and clicking the backdrop do not close the dialog.
- Select “Przejdź do strony” and confirm that the dialog closes, scrolling is unlocked, and the value `2` is stored under the `laurenEnglishProjectDisclosure` key in `localStorage`. Check that the dialog remains closed after a reload and after navigating to another eligible route on the same origin. Remove the entry or set an older version and confirm that the dialog opens again on an eligible route.
- In a fresh context with `localStorage` unavailable, check that the dialog still opens and that the button closes it and restores page scrolling. After a reload, the dialog may appear again because the acknowledgment was not stored persistently.

## Playwright E2E

- Reproduce the committed dependency graph from `package-lock.json`: `npm ci`.
- Install Chromium: `npx playwright install chromium`.
- Run the complete suite with `npm run test:e2e`; the shared Playwright server runs `npm run build` and serves only `dist/` through Vite preview on port `4173`.
- If needed, run `npm run test:e2e:smoke`, `npm run test:e2e:interactions`, `npm run test:e2e:theme`, or `npm run test:e2e:responsive` separately; the mappings must remain consistent with `package.json`.
- Run the routing and metadata tests with `npm run test:e2e:seo`; routes from `INDEXABLE_PAGES` and required assets must return `200`, and unknown paths must return a real HTTP `404` without an SPA fallback.
- Run the dialog tests with `npm run test:e2e -- tests/e2e/project-disclosure.spec.mjs`. This suite starts with empty state, while the default Playwright configuration stores the acknowledgment of the current version before a test runs.
- Run the lifecycle and offline tests with `npm run test:e2e:pwa`; the isolated Vite PWA contract remains available as `npm run test:e2e:pwa:vite` on port `4274`. Both suites explicitly enable Service Workers.
- The base viewports are Chromium desktop `1440 × 900` and mobile `390 × 844`; the responsive suite additionally checks widths of 320, 768, and 1024 px.
- Open the HTML report with `npm run test:e2e:report`; the local `playwright-report/`, `test-results/`, and `blob-report/` remain outside Git.
- Regular E2E runs use isolated contexts and block Service Workers to avoid using stale caches or stored state; only the PWA scope switches `serviceWorkers` to `allow`.

## SEO and routing

- Confirm the origin `https://ds-education-pr01-laurenenglish.netlify.app` in `scripts/site-config.mjs`.
- Confirm that the canonical link and `og:url` are identical on all six pages from `INDEXABLE_PAGES`: `index.html`, `services.html`, `packages.html`, `materials.html`, `progress.html`, and `contact.html`.
- Confirm the canonical raster image `assets/og/og.png` (`image/png`, `1200 × 630`) and its HTTP `200` response.
- Confirm `noindex, nofollow` and the absence of a canonical link on all documents from `UTILITY_PAGES`: `404.html`, `offline.html`, `thank-you.html`, `privacy.html`, `terms.html`, and `cookies.html`.
- Check that descriptions are consistent with the content of each page, including the sample nature of the offer, the browser-local journal, and contact with the author. Confirm that the title of the confirmation document matches its main heading.
- Confirm that `sitemap.xml` contains only the six routes from `INDEXABLE_PAGES`, without unverified `lastmod` values.
- Confirm a single `Sitemap:` entry in `robots.txt`. In `dist/_redirects`, check the seven HTTP 301 rules for the former Polish URLs, the HTTP 200 rewrite from `/thank-you` to `/thank-you.html`, and the absence of catch-all rules.

## Service Worker and offline

- `npm run build:sw:vite`, called by `npm run build`, generates `dist/service-worker.js` only after the final assets in `dist/build/` have been discovered. The precache must combine exactly `PUBLISHED_DOCUMENT_PATHS`, the discovered hashed runtime assets, and `STATIC_PRECACHE_PATHS`, without source or development paths.
- Expect one current `lauren-english-v<version>-<fingerprint>` cache. Identical inputs do not change the revision; a change to the template, configuration, or precache content changes the fingerprint.
- Installation is atomic from the perspective of the active worker: `skipWaiting` runs only after the precache is complete, and an error removes the incomplete new cache. Activation claims clients and removes only older caches whose names start with `lauren-english-v`; other caches on the origin must remain.
- Online, all routes from `PUBLISHED_DOCUMENT_PATHS`, derived from `ALL_PAGES`, are network-first. Only a complete, non-redirected HTML `200` response for a known route may refresh its entry. An unknown route remains a real `404` online and is not stored.
- Offline, every known published document uses its own precached copy. Any other navigation shows `offline.html`; do not use the homepage as a fallback.
- Static cache-first handling applies to the explicit assets of the final precache: the hashed Vite bundles and `STATIC_PRECACHE_PATHS` from [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs), which include local fonts, installation and shortcut icons, the shared logo, and all content image candidates from `CONTENT_IMAGE_PATHS` in [`scripts/image-config.mjs`](../scripts/image-config.mjs), among others. Manifest screenshots, the canonical `/css/` and `/js/`, `.vite-public/`, `assets/image-sources/`, and the retired `assets/build/` are not precached. Only same-origin HTTP(S) `GET` requests with a complete `200` response are stored; the query string is normalized to a single path. Do not store `206`, 4xx/5xx, redirected, opaque, or cross-origin responses, or responses to any other methods.

## Manifest and critical assets

- `/site.webmanifest` must return `application/manifest+json` and match the source [`site.webmanifest`](../site.webmanifest). The required fields, shortcuts, installation icons, and screenshots are defined by that file and by `MANIFEST_ICON_PATHS`, `SHORTCUT_ICON_PATHS`, and `MANIFEST_SCREENSHOT_PATHS` in [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs); their consistency is checked by `npm run check:pwa` for the sources and by `npm run check:pwa:vite` for `dist/`. All shortcut routes and manifest assets must return `200`, and their dimensions and MIME types must match the declarations.
- Do not declare `maskable` until a separate icon has a verified safe zone.
- The homepage hero contract is defined by the `homepage-hero` entry in `CONTENT_IMAGE_ASSETS` ([`scripts/image-config.mjs`](../scripts/image-config.mjs)): JPEG fallback, candidate widths, `sizes`, and aspect ratio. Without writing files, `npm run check:pwa` checks that the `<picture>` markup matches the registry (source order from `MODERN_IMAGE_FORMATS`, `srcset`, `sizes`, dimensions, `loading="eager"`, `fetchpriority="high"`) and checks the image files and budgets; the image workflow is described in the [Images](../README.md#images) section of the README.
- On a server that serves `dist/`, check the hero at desktop and mobile widths in DevTools → Network: the browser fetches exactly one candidate from the `homepage-hero` set (cf. the image's `currentSrc`), in the first supported format from `<picture>` and at a width matched to the viewport, without fetching the other candidates. The request has high priority and is not deferred, and loading the image causes no layout shift.
- The number of requests and the transfer sizes of the fonts and the selected hero candidate must stay within `CRITICAL_ASSET_BUDGET` in [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs). The production request graph must contain one hashed CSS file and one JavaScript file from `/build/`, without requests to `/css/`, `/js/`, or `assets/build/`, external fonts, or duplicates.

## Netlify

- Confirm that the root [`netlify.toml`](../netlify.toml) defines the build command and publish directory in accordance with the [Deployment](../README.md#deployment) section of the README and does not duplicate rules from `_redirects`.
- Publish only in accordance with the deployment model in the [Deployment](../README.md#deployment) section of the README. The scope of automated verification is described in the [Continuous integration](../README.md#continuous-integration) section, and its steps are defined by [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).
- `.netlify/` remains local and ignored; do not store site identifiers, tokens, credentials, or linking metadata in tracked configuration.
- Before publishing, confirm that `dist/` is complete according to the [Build](#build) section, including passing results from `npm run check:vite` and `npm run check:pwa:vite`.
- Confirm that `dist/contact.html` retains `data-netlify="true"`, the `bot-field` honeypot, the hidden `form-name`, and the `/thank-you.html` action.
- Do not publish root sources, `.vite-public/`, `assets/image-sources/`, local configuration, tests, or browser reports.

## Manual post-deployment check

- In a secure HTTPS context, open DevTools → Application → Service Workers and confirm an active `/service-worker.js`, the correct `/` scope, and control of the page after a reload.
- Click **Update**, reload, and confirm that a single `lauren-english-v*` cache remains after activation; a cache with a different test name must not be removed.
- While online, confirm `200` for all routes from `PUBLISHED_DOCUMENT_PATHS` and a real `404` for an unknown route. Check the seven HTTP 301 redirects and the HTTP 200 rewrite for `/thank-you`. Then enable Offline and check the published documents and the separate fallback for an unknown route.
- In Network, confirm one hashed CSS file and one JavaScript file from `/build/`, the budgets from `CRITICAL_ASSET_BUDGET`, fonts only from `FONT_PATHS`, no requests to `/css/`, `/js/`, or `/assets/build/`, and no console, page, or asset errors.
- Do not claim a verified browser install prompt based on localhost tests alone; the manifest, icons, secure context, registration, activation, control, and cache are confirmed locally.
