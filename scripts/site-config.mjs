export const SITE = Object.freeze({
  origin: "https://ds-education-pr01-laurenenglish.netlify.app",
  name: "Lauren English",
  language: "pl-PL",
  locale: "pl_PL",
  manifest: Object.freeze({
    path: "/site.webmanifest",
  }),
  favicon: Object.freeze({
    path: "/assets/favicon/favicon.svg",
    type: "image/svg+xml",
  }),
  brandLogo: Object.freeze({
    path: "/assets/img/logo/logo.svg",
    width: 512,
    height: 512,
  }),
  headingFont: Object.freeze({
    path: "/assets/fonts/literata-700.woff2",
    type: "font/woff2",
  }),
  runtime: Object.freeze({
    stylesheet: "/css/style.css",
    javascript: "/js/main.js",
  }),
  socialImage: Object.freeze({
    path: "/assets/og/og.png",
    type: "image/png",
    width: 1200,
    height: 630,
    alt: "Lauren English — Jasny plan nauki języka angielskiego. Projekt demonstracyjny, KP_Code Digital Studio. Obok napisów notatnik z celami nauki, książka i kubek kawy na biurku.",
  }),
});

const freezePage = (page) => Object.freeze(page);

export const INDEXABLE_PAGES = Object.freeze([
  freezePage({
    key: "home",
    file: "index.html",
    path: "/",
    runtimePath: "/index.html",
    currentHref: "/index.html",
    title: "Lauren English | Nauka angielskiego",
    description:
      "Lauren English to demonstracyjna witryna fikcyjnej marki edukacyjnej. Zobacz przykładową ofertę nauki angielskiego i narzędzia projektu.",
    schemaType: "WebSite",
  }),
  freezePage({
    key: "services",
    file: "services.html",
    path: "/services.html",
    runtimePath: "/services.html",
    currentHref: "/services.html",
    legacyPath: "/uslugi.html",
    title: "Usługi | Lauren English",
    description:
      "Przykładowe usługi w projekcie Lauren English: lekcje indywidualne, konwersacje, przygotowanie do egzaminów i angielski biznesowy.",
    schemaType: "WebPage",
  }),
  freezePage({
    key: "packages",
    file: "packages.html",
    path: "/packages.html",
    runtimePath: "/packages.html",
    currentHref: "/packages.html",
    legacyPath: "/pakiety.html",
    title: "Pakiety | Lauren English",
    description:
      "Porównaj przykładowe pakiety Start, Regular i Intensive oraz zakres wsparcia w demonstracyjnej ofercie Lauren English.",
    schemaType: "WebPage",
  }),
  freezePage({
    key: "materials",
    file: "materials.html",
    path: "/materials.html",
    runtimePath: "/materials.html",
    currentHref: "/materials.html",
    legacyPath: "/materialy.html",
    title: "Materiały | Lauren English",
    description:
      "Przeglądaj i filtruj katalog przykładowych materiałów do nauki angielskiego w projekcie Lauren English według kategorii, poziomu i formatu.",
    schemaType: "WebPage",
  }),
  freezePage({
    key: "progress",
    file: "progress.html",
    path: "/progress.html",
    runtimePath: "/progress.html",
    currentHref: "/progress.html",
    legacyPath: "/postepy.html",
    title: "Dziennik postępów | Lauren English",
    description:
      "Korzystaj z dziennika postępów Lauren English bez konta. Cele tygodnia i codzienne wpisy zapisują się w używanej przeglądarce.",
    schemaType: "WebPage",
  }),
  freezePage({
    key: "contact",
    file: "contact.html",
    path: "/contact.html",
    runtimePath: "/contact.html",
    currentHref: "/contact.html",
    legacyPath: "/kontakt.html",
    title: "Kontakt | Lauren English",
    description:
      "Skontaktuj się z KP_Code Digital Studio w sprawie Lauren English, innych projektów lub współpracy. Znajdziesz tu dane kontaktowe i formularz.",
    schemaType: "WebPage",
  }),
]);

export const PROJECT_DISCLOSURE = Object.freeze({
  enabled: true,
  version: "2",
  storageKey: "laurenEnglishProjectDisclosure",
  eligiblePaths: Object.freeze(
    INDEXABLE_PAGES.map(({ runtimePath }) => runtimePath),
  ),
});

export const LEGAL_PAGES = Object.freeze([
  freezePage({
    key: "privacy",
    file: "privacy.html",
    path: "/privacy.html",
    runtimePath: "/privacy.html",
    legacyPath: "/polityka-prywatnosci.html",
    title: "Polityka prywatności | Lauren English",
  }),
  freezePage({
    key: "terms",
    file: "terms.html",
    path: "/terms.html",
    runtimePath: "/terms.html",
    legacyPath: "/regulamin.html",
    title: "Regulamin serwisu | Lauren English",
  }),
  freezePage({
    key: "cookies",
    file: "cookies.html",
    path: "/cookies.html",
    runtimePath: "/cookies.html",
    title: "Polityka cookies | Lauren English",
  }),
]);

export const UTILITY_PAGES = Object.freeze([
  freezePage({
    key: "not-found",
    file: "404.html",
    path: "/404.html",
    runtimePath: "/404.html",
    title: "404 — Nie znaleziono strony | Lauren English",
  }),
  freezePage({
    key: "offline",
    file: "offline.html",
    path: "/offline.html",
    runtimePath: "/offline.html",
    title: "Offline | Lauren English",
  }),
  freezePage({
    key: "thank-you",
    file: "thank-you.html",
    path: "/thank-you.html",
    runtimePath: "/thank-you.html",
    aliases: Object.freeze(["/thank-you"]),
    title: "Dziękujemy za wiadomość | Lauren English",
  }),
  ...LEGAL_PAGES,
]);

export const SHARED_SHELL_PAGES = Object.freeze([
  ...INDEXABLE_PAGES,
  ...LEGAL_PAGES,
]);

export const ALL_PAGES = Object.freeze([...INDEXABLE_PAGES, ...UTILITY_PAGES]);

export const SEO_MARKERS = Object.freeze({
  start: "    <!-- seo:head:start -->",
  end: "    <!-- seo:head:end -->",
});

export const HEAD_SECTION_COMMENTS = Object.freeze({
  documentMetadata: "    <!-- Document metadata -->",
  seo: "    <!-- SEO -->",
  appMetadata: "    <!-- App metadata -->",
  fonts: "    <!-- Fonts -->",
  styles: "    <!-- Styles -->",
  scripts: "    <!-- Scripts -->",
  openGraph: "    <!-- Open Graph -->",
  twitterCard: "    <!-- Twitter Card -->",
  structuredData: "    <!-- Structured data -->",
  theme: "    <!-- Theme -->",
});

export const absoluteUrl = (path) => new URL(path, SITE.origin).href;

const indentJson = (value) =>
  JSON.stringify(value, null, 2)
    .split("\n")
    .map((line) => `      ${line}`)
    .join("\n");

const getStructuredData = (page) => {
  const canonical = absoluteUrl(page.path);
  const data = {
    "@context": "https://schema.org",
    "@type": page.schemaType,
    "@id":
      page.schemaType === "WebSite"
        ? `${canonical}#website`
        : `${canonical}#webpage`,
    url: canonical,
    name: page.schemaType === "WebSite" ? SITE.name : page.title,
    description: page.description,
    inLanguage: SITE.language,
  };

  if (page.schemaType === "WebPage") {
    data.isPartOf = { "@id": `${absoluteUrl("/")}#website` };
  }

  return data;
};

const renderIndexableHead = (page) => {
  const canonical = absoluteUrl(page.path);
  const imageUrl = absoluteUrl(SITE.socialImage.path);

  return `${SEO_MARKERS.start}
${HEAD_SECTION_COMMENTS.seo}
    <title>${page.title}</title>
    <meta name="description" content="${page.description}" />
    <link rel="canonical" href="${canonical}" />
${HEAD_SECTION_COMMENTS.appMetadata}
    <link rel="manifest" href="${SITE.manifest.path}" vite-ignore />
    <link rel="icon" href="${SITE.favicon.path}" type="${SITE.favicon.type}" />
${HEAD_SECTION_COMMENTS.fonts}
    <link rel="preload" href="${SITE.headingFont.path}" as="font" type="${SITE.headingFont.type}" crossorigin />
${HEAD_SECTION_COMMENTS.styles}
    <link rel="stylesheet" href="${SITE.runtime.stylesheet}" />
${HEAD_SECTION_COMMENTS.scripts}
    <script type="module" src="${SITE.runtime.javascript}"></script>
${HEAD_SECTION_COMMENTS.openGraph}
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE.name}" />
    <meta property="og:locale" content="${SITE.locale}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:secure_url" content="${imageUrl}" />
    <meta property="og:image:type" content="${SITE.socialImage.type}" />
    <meta property="og:image:width" content="${SITE.socialImage.width}" />
    <meta property="og:image:height" content="${SITE.socialImage.height}" />
    <meta property="og:image:alt" content="${SITE.socialImage.alt}" />
${HEAD_SECTION_COMMENTS.twitterCard}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${page.title}" />
    <meta name="twitter:description" content="${page.description}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <meta name="twitter:image:alt" content="${SITE.socialImage.alt}" />
${HEAD_SECTION_COMMENTS.structuredData}
    <script type="application/ld+json">
${indentJson(getStructuredData(page))}
    </script>
${SEO_MARKERS.end}`;
};

const renderUtilityHead = (page) => `${SEO_MARKERS.start}
${HEAD_SECTION_COMMENTS.seo}
    <title>${page.title}</title>
    <meta name="robots" content="noindex, nofollow" />
${HEAD_SECTION_COMMENTS.appMetadata}
    <link rel="manifest" href="${SITE.manifest.path}" vite-ignore />
    <link rel="icon" href="${SITE.favicon.path}" type="${SITE.favicon.type}" />
${HEAD_SECTION_COMMENTS.fonts}
    <link rel="preload" href="${SITE.headingFont.path}" as="font" type="${SITE.headingFont.type}" crossorigin />
${HEAD_SECTION_COMMENTS.styles}
    <link rel="stylesheet" href="${SITE.runtime.stylesheet}" />
${HEAD_SECTION_COMMENTS.scripts}
    <script type="module" src="${SITE.runtime.javascript}"></script>
${SEO_MARKERS.end}`;

export const renderSeoHead = (page) =>
  INDEXABLE_PAGES.includes(page)
    ? renderIndexableHead(page)
    : renderUtilityHead(page);

export const renderSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${INDEXABLE_PAGES.map(
  (page) => `  <url>
    <loc>${absoluteUrl(page.path)}</loc>
  </url>`,
).join("\n")}
</urlset>
`;

export const renderRobots = () => `User-agent: *
Allow: /
Sitemap: ${absoluteUrl("/sitemap.xml")}
`;

export const renderRedirects = () => {
  const rewrites = UTILITY_PAGES.flatMap((page) =>
    (page.aliases ?? []).map(
      (alias) => `${alias}    ${page.runtimePath}   200`,
    ),
  );
  const redirects = ALL_PAGES.filter(({ legacyPath }) => legacyPath).map(
    ({ legacyPath, path }) => `${legacyPath}    ${path}   301`,
  );
  return `${[...rewrites, ...redirects].join("\n")}\n`;
};
