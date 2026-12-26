# Third-Party Notices — Lauren English

This document records attribution, license terms, and provenance evidence for assets used by Lauren English. Sections 3 and 8 of the KP_Code proprietary project license leave third-party materials subject to their own terms. [Project license](LICENSE.md)

## Scope

**Zakres (PL)** — Dokument obejmuje fonty, ikony, zdjęcia, grafiki i narzędzia używane w Lauren English. Rozróżnia dowody zweryfikowane, informacje potwierdzone przez właściciela projektu, otwarte kwestie licencyjne i pochodzenie wymagające wyjaśnienia.

The production build includes the inline SVGs in its HTML and copies fonts, images, and license files to `dist/assets/`. The image masters in `assets/image-sources/` and this document stay in the repository. [Asset staging](scripts/prepare-vite-public.mjs) · [Production check](scripts/check-vite-build.mjs)

## Fonts

Both families are self-hosted WOFF2 files under the SIL Open Font License 1.1. Neither license file declares a Reserved Font Name. [Font declarations](css/base/base.css) · [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/)

| Local files                                                                                                                     | Embedded version      | Upstream comparison                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [inter-400](assets/fonts/inter-400.woff2), [inter-500](assets/fonts/inter-500.woff2), [inter-600](assets/fonts/inter-600.woff2) | `4.001;git-66647c0bb` | Byte-identical to the static Google Fonts v21 Latin files                                                            |
| [inter-700](assets/fonts/inter-700.woff2)                                                                                       | `4.001;git-66647c0bb` | Same version and glyph set as the v21 Latin file, with different outline data; the exact source binary is unverified |
| [inter-latin-ext](assets/fonts/inter-latin-ext.woff2)                                                                           | `4.001;git-66647c0bb` | Byte-identical to the variable Google Fonts v20 Latin Extended file                                                  |
| [literata-700](assets/fonts/literata-700.woff2)                                                                                 | `3.103`               | Same glyph outlines, metrics, and name data as the upstream `Literata-Bold.ttf`                                      |

- **Inter** — Copyright 2016 The Inter Project Authors. The included license is identical to the upstream file at the embedded revision. [Included OFL](assets/fonts/OFL-Inter.txt) · [Upstream license](https://github.com/rsms/inter/blob/66647c0bb/LICENSE.txt)
- **Literata** — Copyright 2017 The Literata Project Authors. The included license is identical to the upstream file. The font metadata states that Literata is a trademark of Google Inc. [Included OFL](assets/fonts/OFL-Literata.txt) · [Upstream license](https://github.com/googlefonts/literata/blob/main/OFL.txt) · [Upstream font](https://github.com/googlefonts/literata/blob/main/fonts/ttf/Literata-Bold.ttf)

## Icons

### Font Awesome Free

Icons by Font Awesome, copyright 2026 Fonticons, Inc., licensed under CC BY 4.0. Each inline SVG keeps its Font Awesome Free v7.3.1 attribution comment in the source and production HTML. The upstream license describes these embedded comments as sufficient attribution. [License](https://github.com/FortAwesome/Font-Awesome/blob/7.3.1/LICENSE.txt) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Local icon reference](docs/icon-library.md)

- **Brands:** `square-github`, `square-facebook`, `square-x-twitter`, `square-linkedin`, `square-instagram`.
- **Solid:** `phone`, `envelope`, `tags`, `signal`, `lock-open`, `calendar-days`, `book-open`, `book-open-reader`, `comments`, `briefcase`, `file-circle-check`.

The paths match the 7.3.1 release, with one exception. The `calendar-days` icon in [progress.html](progress.html) has one altered curve and omits the final curve; an adjacent comment records the modification. Project markup adds classes, accessibility attributes, and `currentColor` fills.

The brand icons are trademarks of their respective owners. CC BY 4.0 covers the artwork and grants no trademark rights. The project uses the marks only to link to the corresponding KP_Code profiles.

### Icons8

The project owner confirms that the theme icons [sun.svg](assets/icons/sun.svg) and [moon.svg](assets/icons/moon.svg) were obtained through the Icons8 free plan. Both files are Figma-style SVG exports that wrap 90 × 90 PNG images. The embedded images are byte-identical to the Icons8 iOS Glyphs files `smiling-sun` (`#434343`) and `bright-moon` (`#cccccc`). [Icons8 sun](https://img.icons8.com/ios-glyphs/90/434343/smiling-sun.png) · [Icons8 moon](https://img.icons8.com/ios-glyphs/90/cccccc/bright-moon.png)

- **Attribution.** The free plan requires a visible, clickable link to Icons8, and Icons8 accepts a footer link on websites. The shared footer carries the link on all nine pages that show the icons. Section 5 of [terms.html](terms.html) repeats it. [Icons8 link placement](https://intercom.help/icons8-7fb7577e8170/en/articles/4725508-where-do-i-add-the-link) · [Shared footer](scripts/shared-shell.mjs)
- **Format.** The free plan covers PNG files up to 100 × 100 pixels, and the embedded images are within that limit. The local SVG files are containers for these PNG images, not Icons8 vector downloads. [Icons8 free formats](https://intercom.help/icons8-7fb7577e8170/en/articles/4732904-how-and-where-can-i-use-your-icons)
- **Use and redistribution.** The agreement permits use in website interfaces. It restricts derivative copies on the free plan and distribution that exposes the icons as standalone files. Parties who receive the final product must accept the agreement. [Icons8 license agreement](https://intercom.help/icons8-7fb7577e8170/en/articles/5534926-universal-multimedia-license-agreement-for-icons8)

### Other inline icons

The check mark in [services.html](services.html) is a single three-point stroke introduced in commit `560cc9b`. No source is recorded for it.

## Images and Graphics

### AI-generated imagery

The project owner confirms that the four images below were generated with OpenAI ImageGen. This confirmation is consistent with the C2PA Content Credentials embedded in all four originals, which name ChatGPT with `gpt-image` as the generator and record creation on 2026-12-26. The credentials were read, but their signatures were not validated.

| Image               | Canonical file                                                 | Dimensions  | Published files                                                                   |
| ------------------- | -------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| Homepage photograph | [hero.png](assets/image-sources/hero/hero.png)                 | 1448 × 1086 | `hero-540`, `hero-720`, `hero-1080` in `assets/img/hero/`                         |
| Contact photograph  | [hero-contact.png](assets/image-sources/hero/hero-contact.png) | 1448 × 1086 | `hero-contact-540`, `hero-contact-720`, `hero-contact-1080` in `assets/img/hero/` |
| Lauren portrait     | [lauren.png](assets/image-sources/about/lauren.png)            | 1173 × 1341 | `lauren` (420 × 480) in `assets/img/about/`                                       |
| Open Graph graphic  | [og.png](assets/og/og.png)                                     | 1200 × 630  | The canonical file itself                                                         |

- **Image variants.** The AVIF, WebP, and JPEG files in `assets/img/about/` and `assets/img/hero/` are generated from the three masters in `assets/image-sources/`. Only these variants are published; the build check rejects the masters in `dist/`. The variants do not carry the credentials. [Image pipeline](scripts/optimize-images.mjs)
- **Open Graph graphic.** `og.png` was scaled once from the 1733 × 908 original to 1200 × 630, with about one pixel trimmed from the left and right edges and lossless PNG output. It does not carry the credentials; the original that does remains in Git history at commit `04914eb`. Its lettering is part of the generated image and does not use the project font files.
- **Lauren portrait.** The portrait illustrates the fictional Lauren persona.

### Other graphics

- **Logo.** The project owner confirms that the Lauren English logo is based on an existing Canva Pro library design. `logo.png` contains Canva export metadata, and `logo.svg` renders the same artwork. The logo identifies a fictional demonstration brand. The project claims no exclusive ownership of the logo and no trademark rights in it. [Logo files](assets/img/logo/) · [Canva guidance on logos](https://www.canva.com/help/trademarks-logo/)
- **Favicons and app icons.** The PNG files and the SVG favicon credit RealFaviconGenerator and show the project logo. The SVG favicon embeds a byte-identical copy of `logo.png`. [Favicon files](assets/favicon/) · [RealFaviconGenerator](https://realfavicongenerator.net/)
- **PWA shortcuts.** The three SVG sources use basic shapes in the project color palette and contain no third-party metadata. The PNG files are renders of these sources. [Shortcut icons](assets/pwa/shortcuts/)
- **PWA screenshots.** Both images are generated from the current project homepage. They show the Canva-based logo and the AI-generated homepage photograph, but not the portrait or the contact photograph; the desktop image also shows the Icons8 sun icon. [Screenshots](assets/pwa/screenshots/) · [Capture script](scripts/capture-pwa-screenshots.mjs)

### Retired images

These files were replaced on 2026-12-26 and are no longer used, but they remain in the public Git history.

- **Canva Pro photographs.** The project owner confirms that `lauren.jpg`, `hero-01.jpg`, and `hero-08.jpg` were selected from the Canva Pro library. The masters contain Canva export metadata dated July 2026, which identifies Canva designs, not the individual library assets. The photographs are licensed, not owned by KP_Code, and other Canva users may use the same content. [Canva Content License Agreement](https://www.canva.com/policies/content-license-agreement/)
- **Previous Open Graph graphic.** The earlier `og.png` contains Canva export metadata and combines the Canva-based logo, decorative lettering, and a Union Jack graphic. The sources of the lettering and flag are unverified.

## Development Dependencies

All npm packages are development dependencies and are not published as packages. Their versions and declared licenses are recorded in the lockfile. [Package manifest](package.json) · [Lockfile](package-lock.json)

The production JavaScript bundle contains one third-party helper: the `modulepreload` polyfill that Vite 8.2.6 emits through Rolldown 1.2.18. It is adapted from ES Module Shims by Guy Bedford. All three projects use the MIT License, and their notices are distributed in `dist/assets/licenses/`. [Vite MIT](assets/licenses/Vite-MIT.txt) · [Rolldown MIT](assets/licenses/Rolldown-MIT.txt) · [ES Module Shims MIT](assets/licenses/ES-Module-Shims-MIT.txt) · [Polyfill source](https://github.com/rolldown/rolldown/blob/v1.2.18/crates/rolldown_plugin_vite_module_preload_polyfill/src/module-preload-polyfill.js) · [Vite attribution to ES Module Shims](https://github.com/vitejs/vite/blob/v7.3.0/packages/vite/src/node/plugins/modulePreloadPolyfill.ts)

## Open Licensing Matters

The following license conditions remain unresolved. Attribution alone does not settle them, and removing retired files from the current version does not resolve matters arising from their earlier publication.

- **Retired hero image resolution.** Canva limits unedited Pro Content in online publications to 480,000 pixels per file. The six previously published 1080 × 810 variants of `hero-01.jpg` and `hero-08.jpg` contain 874,800 pixels each. The 540 and 720 pixel variants and the retired Lauren portrait are within the limit. Whether the photographs were edited in Canva is not recorded.
- **Retired masters in the public repository.** `hero-01.jpg` and `hero-08.jpg` measure 1600 × 1200 (1,920,000 pixels). The build does not publish image masters, but these files and `lauren.jpg` remain downloadable from the public GitHub repository history. Canva prohibits distributing Pro Content as standalone files.
- **AI-generated imagery.** OpenAI's Europe Terms of Use state that, between the user and OpenAI and to the extent permitted by law, the user owns the output and is assigned any rights OpenAI holds in it. OpenAI's general Terms of Use add that output may not be unique. These statements come from search extracts of the official pages retrieved on 2026-12-26; the full documents were not reviewed. Which terms governed the generating account, and whether copyright protects the images, is unconfirmed. This document asserts no exclusive rights in them. [Europe Terms of Use](https://openai.com/policies/eu-terms-of-use/) · [Terms of Use](https://openai.com/policies/row-terms-of-use/)
- **Logo.** Canva does not permit its content, except fonts, in a trademark, design mark, trade name, business name, or service mark. Canva also states that rights to template-based logos are non-exclusive and that such logos cannot be registered. Whether these terms permit the logo to identify a fictional brand is unconfirmed.
- **Icons8 files.** The theme icons are available as separate files on the website and in the public repository. Whether this access, and the SVG container around each unmodified PNG, meet the free-plan terms is unconfirmed.

## Unverified Provenance

The following points require confirmation from the project owner:

- **Previous Open Graph graphic.** The sources of the decorative lettering and the Union Jack graphic in the retired file.
- **Check mark and shortcut icons.** Whether these simple graphics are original KP_Code work.
