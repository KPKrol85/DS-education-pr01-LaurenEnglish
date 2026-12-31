import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ALL_PAGES, LEGAL_PAGES, SHARED_SHELL_PAGES, SITE } from "./site-config.mjs";
import { FOOTER_BRAND_DESCRIPTION, FOOTER_CONTACT, FOOTER_COPYRIGHT, FOOTER_LEGAL_LINKS, FOOTER_SOCIAL_LINKS } from "./shared-shell.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const APPROVED_CONTACT = FOOTER_CONTACT;

// Allow documented disclosure without relaxing the rules for marketing content.
const PROJECT_DISCLOSURE_REGION = /<!-- project-disclosure:start -->[\s\S]*?<!-- project-disclosure:end -->/giu;
const FOOTER_REGION = /<footer class="footer">[\s\S]*?<\/footer>/u;
const FOOTER_DISCLOSURE = `<p class="footer__text">${FOOTER_BRAND_DESCRIPTION}</p>`;
const SEO_REGION = /<!-- seo:head:start -->[\s\S]*?<!-- seo:head:end -->/u;
const LEGAL_DOCUMENT = /<article class="legal-document"[\s\S]*?<\/article>/u;
// Approved author identification: the label opens every author note, and the signature closes every studio letter.
const AUTHOR_LABEL = "Nota autora · KP_Code Digital Studio";
const STUDIO_SIGNATURE = "KP_Code Digital Studio";
const AUTHOR_IDENTIFICATION_COUNTS = Object.freeze({
  "index.html": { labels: 3, signatures: 1 },
  "services.html": { labels: 2, signatures: 1 },
  "packages.html": { labels: 2, signatures: 1 },
  "materials.html": { labels: 1, signatures: 1 },
  "progress.html": { labels: 1, signatures: 0 },
});
const AUTHOR_LABEL_MARKUP = `<p class="author-note__label">\\s*${AUTHOR_LABEL}\\s*<\\/p>`;
const STUDIO_SIGNATURE_MARKUP = `<p class="cta-panel__signature">\\s*${STUDIO_SIGNATURE}\\s*<\\/p>`;
// An author note is one block: the approved label directly followed by one captured text.
const authorNote = (textClass) =>
  `<div class="author-note">\\s*${AUTHOR_LABEL_MARKUP}\\s*<p class="${textClass}">([^<]*)<\\/p>\\s*<\\/div>`;
// A section note directly follows its subtitle and precedes the given section content.
const placedSectionNote = (content, subtitleClass = "section__subtitle") =>
  new RegExp(`<p class="${subtitleClass}">[^<]*<\\/p>\\s*${authorNote("section__note")}\\s*<\\/div>\\s*${content}`, "gu");
const FAQ_INTRODUCTION = new RegExp(
  `<h2 class="section__title">[^<]*<\\/h2>\\s*${authorNote("section__subtitle")}\\s*<\\/div>\\s*<div class="accordion" data-accordion>`,
  "gu",
);
const PORTRAIT_CAPTION = new RegExp(
  `<figcaption class="about__caption author-note author-note--caption">\\s*${AUTHOR_LABEL_MARKUP}\\s*<p>([^<]*)<\\/p>\\s*<\\/figcaption>\\s*<\\/figure>`,
  "gu",
);

// Approved homepage author copy: the catalogue note, the portrait caption, and the closing studio letter.
const HOME_AUTHOR_CONTRACT = Object.freeze({
  note: "Prezentowane materiały stanowią przykładowy katalog edukacyjny.",
  caption: "Lauren — fikcyjna postać stworzona na potrzeby projektu demonstracyjnego.",
  cta: Object.freeze({
    title: "Nie znalazłeś odpowiedzi?",
    description:
      "Masz pytanie o Lauren English, inne realizacje lub możliwości współpracy? Skontaktuj się z autorem projektu, KP_Code Digital Studio.",
  }),
});
// Approved homepage status: only this exact element and the approved portrait caption may name the demonstration.
const HOME_MATERIAL_STATUS = /<span class="materials__availability">Materiał demonstracyjny<\/span>/gu;

// Approved homepage FAQ copy, protected in full and in order.
const HOME_FAQ_CONTRACT = Object.freeze({
  title: "FAQ",
  subtitle: "Najważniejsze informacje o projekcie Lauren English, jego funkcjonalnościach i autorze.",
  entries: Object.freeze([
    {
      question: "Czym jest Lauren English?",
      answer:
        "Lauren English to demonstracyjny projekt serwisu edukacyjnego przygotowany przez KP_Code Digital Studio dla branży nauczania języków obcych.",
    },
    {
      question: "Czy prezentowane lekcje i pakiety są rzeczywiste?",
      answer:
        "Nie. Lauren jest fikcyjną postacią, a prezentowane usługi i pakiety mają charakter przykładowy.",
    },
    {
      question: "Czy można pobierać materiały edukacyjne?",
      answer:
        "Nie. Katalog prezentuje przykładowe materiały edukacyjne oraz funkcjonalność ich wyszukiwania i filtrowania.",
    },
    {
      question: "Czy dziennik postępów rzeczywiście działa?",
      answer:
        "Tak. Dziennik umożliwia ustalanie celów i rejestrowanie postępów. Dane są zapisywane lokalnie w przeglądarce.",
    },
    {
      question: "Czy formularz kontaktowy jest funkcjonalny?",
      answer:
        "Formularz umożliwia kontakt z KP_Code Digital Studio w sprawie tego projektu, innych realizacji lub współpracy. Nie służy do zapisów na zajęcia.",
    },
    {
      question: "Czy mogę zamówić podobny serwis dla swojej firmy?",
      answer:
        "Tak. Skontaktuj się z KP_Code Digital Studio, aby omówić potrzeby swojej firmy i możliwości realizacji indywidualnego projektu.",
    },
  ]),
});
// Only this exact approved answer may name the demonstration within the FAQ.
const HOME_FAQ_DISCLOSURE = HOME_FAQ_CONTRACT.entries[0].answer;

// Approved services copy: each note directly follows its subtitle and precedes the section list.
const SERVICES_CONTRACT = Object.freeze({
  notes: Object.freeze([
    {
      titleId: "services-title",
      listClass: "services__list",
      itemClass: "services__item",
      itemCount: 4,
      text: "Przedstawione formy współpracy stanowią przykładową ofertę edukacyjną opracowaną na potrzeby projektu demonstracyjnego.",
    },
    {
      titleId: "services-process-title",
      listClass: "services-process__list",
      itemClass: "services-process__item",
      itemCount: 5,
      text: "Przedstawiony proces współpracy ma charakter przykładowy i ilustruje model organizacji nauki języka angielskiego.",
    },
  ]),
  cta: Object.freeze({
    titleId: "services-contact-title",
    eyebrow: "KONTAKT Z AUTOREM",
    title: "Masz pytanie o projekt?",
    description:
      "Chcesz dowiedzieć się więcej o Lauren English lub zrealizować podobny serwis dla swojej firmy? Skontaktuj się z KP_Code Digital Studio.",
  }),
});
// Only this exact approved note, in its own section, may name the demonstration.
const SERVICES_DISCLOSURE = SERVICES_CONTRACT.notes[0];

// Approved packages copy: the note directly follows the comparison subtitle and precedes the generated cards.
const PACKAGES_CONTRACT = Object.freeze({
  hero: Object.freeze({
    title: "Poznaj pakiety dopasowane do różnych celów i tempa nauki.",
    subtitle:
      "Trzy warianty nauki różnią się częstotliwością spotkań, zakresem materiałów i poziomem wsparcia między lekcjami. Poznaj różnice między poszczególnymi pakietami.",
    decisionTitle: "Jak porównać pakiety?",
  }),
  note: "Przedstawione pakiety mają charakter przykładowy i nie są dostępne do zakupu.",
  faq: Object.freeze({
    eyebrow: "INFORMACJE O PROJEKCIE",
    title: "Najczęstsze pytania",
    subtitle: "Informacje o prezentowanych pakietach, funkcjonalnościach serwisu i możliwościach realizacji podobnego projektu.",
    entries: Object.freeze([
      {
        question: "Co przedstawiają pakiety Start, Regular i Intensive?",
        answer:
          "Pakiety prezentują trzy przykładowe warianty oferty edukacyjnej, różniące się intensywnością nauki, zakresem materiałów i poziomem wsparcia.",
      },
      {
        question: "Czy można wykupić pakiet lub zapisać się na lekcje?",
        answer:
          "Nie. Lauren English jest projektem demonstracyjnym i nie prowadzi sprzedaży pakietów ani zapisów na zajęcia.",
      },
      {
        question: "Dlaczego pakiety nie mają podanych cen?",
        answer:
          "Pakiety służą prezentacji przykładowej oferty edukacyjnej. Serwis nie prowadzi sprzedaży, dlatego nie zawiera rzeczywistego cennika.",
      },
      {
        question: "Czy materiały edukacyjne są powiązane z pakietami?",
        answer:
          "Tak. Katalog prezentuje przykładowe powiązania materiałów z poszczególnymi pakietami. Nie umożliwia jednak zakupu dostępu ani pobierania materiałów.",
      },
      {
        question: "Do czego służy przycisk „Zapytaj o projekt”?",
        answer:
          "Przycisk prowadzi do formularza kontaktowego, za pomocą którego można skontaktować się z autorem projektu, KP_Code Digital Studio.",
      },
      {
        question: "Czy podobną prezentację pakietów można wdrożyć w mojej firmie?",
        answer:
          "Tak. KP_Code Digital Studio może przygotować indywidualny projekt serwisu dostosowany do charakteru działalności, struktury oferty i potrzeb firmy.",
      },
    ]),
  }),
  cta: Object.freeze({
    eyebrow: "KONTAKT Z AUTOREM",
    title: "Chcesz zaprezentować swoją ofertę w podobny sposób?",
    description:
      "Skontaktuj się z KP_Code Digital Studio, aby omówić możliwości realizacji indywidualnego serwisu dopasowanego do potrzeb Twojej firmy.",
  }),
});
// Only this exact approved answer may name the demonstration within the packages FAQ.
const PACKAGES_FAQ_DISCLOSURE = PACKAGES_CONTRACT.faq.entries[1].answer;

// Approved materials copy: the note directly follows the catalogue subtitle and precedes the filters.
const MATERIALS_CONTRACT = Object.freeze({
  hero: Object.freeze({
    title: "Poznaj materiały do nauki angielskiego we własnym tempie.",
    subtitle:
      "Przeglądaj katalog e-booków, kart pracy i zestawów ćwiczeń. Skorzystaj z filtrów kategorii, poziomu i dostępności, aby poznać możliwości katalogu.",
    guideTitle: "Jak korzystać z katalogu?",
  }),
  note: "Prezentowane materiały mają charakter przykładowy i służą prezentacji katalogu w projekcie demonstracyjnym. Nie są dostępne do pobrania.",
  status: "Materiał demonstracyjny",
  statusCount: 6,
  packageLinkCount: 9,
  access: Object.freeze({
    eyebrow: "DOSTĘP I STATUSY",
    title: "Jak interpretować oznaczenia materiałów?",
    description: "Oznaczenia na kartach prezentują przykładowe modele dostępu do materiałów edukacyjnych.",
    typeTitles: Object.freeze(["Bezpłatne materiały", "Materiały w pakietach"]),
    typeDescriptions: Object.freeze([
      "Oznaczenie przedstawia model udostępniania materiałów bez konieczności wykupienia pakietu.",
      "Oznaczenie Premium przedstawia model powiązania materiałów z określonym pakietem. Przycisk prowadzi do prezentacji odpowiedniego wariantu.",
    ]),
  }),
  cta: Object.freeze({
    titleId: "materials-contact-title",
    eyebrow: "KONTAKT Z AUTOREM",
    title: "Chcesz stworzyć podobny katalog dla swojej firmy?",
    description:
      "Skontaktuj się z KP_Code Digital Studio, aby omówić możliwości realizacji indywidualnego serwisu dopasowanego do potrzeb Twojej firmy.",
  }),
});

// Approved journal copy: the note directly follows the goals subtitle and precedes the activity cards. Only the
// persistence warning region, empty until a write fails, stands between them.
const PROGRESS_CONTRACT = Object.freeze({
  note: "Dziennik jest działającą funkcjonalnością projektu demonstracyjnego. Możesz korzystać z niego niezależnie od prezentowanej oferty edukacyjnej.",
  retention: "Historia aktywności obejmuje ostatnie 14 dni. Eksport nie wysyła danych do żadnego serwera.",
});

// Approved contact copy: the page welcomes enquiries about Lauren English, other studio projects, and cooperation.
const CONTACT_CONTRACT = Object.freeze({
  hero: Object.freeze({
    title: "Kontakt z autorem projektu",
    subtitle:
      "Skontaktuj się z KP_Code Digital Studio w sprawie Lauren English, innych projektów lub realizacji indywidualnego serwisu dla Twojej firmy.",
  }),
  methods: Object.freeze({
    titles: Object.freeze(["Telefon", "E-mail", "Adres korespondencyjny"]),
    descriptions: Object.freeze([
      "Porozmawiaj z autorem o projektach i możliwościach współpracy.",
      "Napisz do KP_Code Digital Studio w sprawie projektu lub współpracy.",
      "Dane do korespondencji pocztowej.",
    ]),
  }),
  message: Object.freeze({
    title: "Napisz do autora",
    purpose: "Skorzystaj z formularza, aby zapytać o Lauren English, inne projekty KP_Code Digital Studio lub możliwości współpracy.",
    topicsTitle: "W jakiej sprawie napisać?",
    topicsDescription: "Wybierz temat wiadomości i opisz, w czym możemy Ci pomóc.",
    hint: "Opisz, czego dotyczy Twoje pytanie lub uwaga.",
    disclaimer: "Formularz służy do kontaktu z KP_Code Digital Studio i nie umożliwia zapisów na zajęcia.",
  }),
  topics: Object.freeze([
    "Projekty KP_Code Digital Studio",
    "Uwagi dotyczące działania witryny",
    "Realizacja indywidualnego projektu",
  ]),
  // Option values are submitted to Netlify Forms and must stay stable.
  topicOptions: Object.freeze([
    ['value=""', "Wybierz temat"],
    ['value="project"', "Projekt Lauren English"],
    ['value="other-project"', "Inne projekty KP_Code Digital Studio"],
    ['value="feedback"', "Uwagi do witryny"],
    ['value="materials"', "Katalog materiałów"],
    ['value="cooperation"', "Realizacja projektu i współpraca"],
    ['value="other"', "Inne pytanie"],
  ]),
  confirmation: Object.freeze({
    title: "Dziękujemy za wiadomość",
    description: "Dziękujemy za kontakt z KP_Code Digital Studio.",
  }),
});

const FORBIDDEN_PUBLIC_PATTERNS = Object.freeze([
  {
    label: "developer, portfolio, or conceptual-project terminology",
    pattern: /\b(?:demo|mockup|fake|prototype|prototyp|portfolio|simulation|demonstracyj\w*)\b|sample project|test website|portfolio simulation|projekt koncepcyjny|aktywną ofertą handlową/iu,
    outsideProjectDisclosure: true,
  },
  {
    label: "unsupported testimonial markup",
    pattern: /testimonials?|card--testimonial|#testimonials/iu,
  },
  {
    label: "unsupported rating markup",
    pattern: /class="rating"|aria-label="5 na 5"|★★★★★/u,
  },
  {
    label: "unsupported email address",
    pattern: /lauren@laurenenglish\.pl/iu,
  },
  {
    label: "unsupported phone or WhatsApp",
    pattern: /\+48\s*600\s*000\s*123|wa\.me|whatsapp/iu,
  },
  {
    label: "unsupported opening hours",
    pattern: /openingHours|pn[–-]pt\s*9:00[–-]18:00|<strong>Godziny:/iu,
  },
  {
    label: "unsupported response or availability promise",
    pattern: /24h|24 godzin|wolne sloty|wt\/śr po 17:00/iu,
  },
  {
    label: "generic social profile",
    pattern: /href="https:\/\/(?:www\.)?(?:linkedin|instagram|youtube)\.com\/?"/iu,
  },
  {
    label: "unsupported credentials",
    pattern: /Certyfikat TESOL|Trener egzaminacyjny/iu,
  },
  { label: "unsupported popularity claim", pattern: /Najczęściej wybier/iu },
  { label: "developer catalogue terminology", pattern: /sklepik|gating/iu },
  {
    label: "unsupported structured-data field",
    pattern: /"(?:address|telephone|email|openingHours|priceRange|sameAs|aggregateRating|review|offers|founder|employee)"\s*:/iu,
  },
  {
    label: "unsupported contact action",
    pattern: /Umów lekcję|Umów konsultację|Wyślij zgłoszenie|Zapytaj o wolne terminy|Zapytaj o (?:Start|Regular|Intensive)/iu,
  },
]);

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeText = (value) => value.replace(/\s+/gu, " ").trim();

const countMatches = (html, pattern) => [...html.matchAll(new RegExp(pattern, "gu"))].length;

const readTexts = (html, pattern) => [...html.matchAll(pattern)].map((match) => normalizeText(match[1]));

const FAQ_ANSWER = /<p class="accordion__answer">([^<]*)<\/p>/gu;
const FAQ_PANEL_TEXT = /<div class="accordion__panel"[^>]*>([^<]*)<\/div>/gu;
const FAQ_SECTION = /<section\b[^>]*\bid="faq"[\s\S]*?<\/section>/u;
const PROGRESS_WARNING_MARKUP = `<p class="progress-warning" role="alert" data-progress-warning><\\/p>`;
const SECTION_NOTE = /<p class="section__note">([^<]*)<\/p>/gu;
const MATERIALS_CATALOG_SECTION = /<section\b[^>]*\bid="materials-catalog"[\s\S]*?<\/section>/u;
const PROGRESS_GOALS_SECTION = /<section\b[^>]*\bid="cele"[\s\S]*?<\/section>/u;
const MATERIAL_STATUS = /<span class="materials__availability">([^<]*)<\/span>/gu;

const labelledSection = (titleId) => new RegExp(`<section\\b[^>]*\\baria-labelledby="${titleId}"[\\s\\S]*?<\\/section>`, "u");

const assertApprovedTexts = (file, area, html, contract, patterns) => {
  for (const [part, pattern] of patterns) {
    const texts = readTexts(html, pattern);
    assert(texts.length === 1 && texts[0] === contract[part], `${file}: approved ${area} ${part} changed`);
  }
};

const assertFaqEntries = (file, section, entries, answerPattern) => {
  const questions = readTexts(section, /<button\b[^>]*data-accordion-trigger[^>]*>([^<]*)<\/button>/gu);
  const answers = readTexts(section, answerPattern);

  assert(!section.includes("section__note"), `${file}: FAQ must not include an introductory note`);
  assert(
    questions.length === entries.length && answers.length === entries.length,
    `${file}: FAQ must contain exactly the approved questions and answers`,
  );

  for (const [index, { question, answer }] of entries.entries()) {
    assert(questions[index] === question, `${file}: approved FAQ question changed: ${question}`);
    assert(answers[index] === answer, `${file}: approved FAQ answer changed: ${question}`);
  }
};

// The approved message is signed by the studio directly before its replies.
const SIGNED_DESCRIPTION = new RegExp(
  `<p class="cta-panel__description">([^<]*)<\\/p>\\s*${STUDIO_SIGNATURE_MARKUP}\\s*<div class="cta-panel__actions">`,
  "gu",
);

const assertContactCta = (file, section, contract) => {
  assertApprovedTexts(file, "contact CTA", section, contract, [
    ["eyebrow", /<p class="eyebrow cta-panel__eyebrow">([^<]*)<\/p>/gu],
    ["title", /<h2\b[^>]*>([^<]*)<\/h2>/gu],
    ["description", /<p class="cta-panel__description">([^<]*)<\/p>/gu],
    ["description", SIGNED_DESCRIPTION],
  ]);
  assert(
    /<a\b[^>]*href="\/contact\.html#formularz"[^>]*>\s*Kontakt z autorem\s*<\/a\s*>/u.test(section) &&
      new RegExp(`<a\\b[^>]*href="${escapeRegExp(APPROVED_CONTACT.telephoneUri)}"[^>]*>\\s*Telefon autora\\s*<\\/a\\s*>`, "u").test(section),
    `${file}: contact CTA actions changed`,
  );
};

const pages = new Map();
for (const { file, description } of ALL_PAGES) {
  const html = await readFile(resolve(ROOT, file), "utf8");
  pages.set(file, html);

  let productHtml = html
    .replace(PROJECT_DISCLOSURE_REGION, "")
    .replace(FOOTER_REGION, (footer) => footer.replace(FOOTER_DISCLOSURE, ""));
  if (description) {
    // Only the exact approved description and social image text, within the metadata, may name the demonstration.
    productHtml = productHtml.replace(SEO_REGION, (head) =>
      head.replaceAll(description, "").replaceAll(SITE.socialImage.alt, ""),
    );
  }
  if (file === "index.html") {
    productHtml = productHtml
      .replace(HOME_MATERIAL_STATUS, "")
      .replace(PORTRAIT_CAPTION, (element, text) => (normalizeText(text) === HOME_AUTHOR_CONTRACT.caption ? "" : element))
      .replace(FAQ_ANSWER, (element, text) => (normalizeText(text) === HOME_FAQ_DISCLOSURE ? "" : element));
  }
  if (file === "services.html") {
    productHtml = productHtml.replace(labelledSection(SERVICES_DISCLOSURE.titleId), (section) =>
      section.replace(SECTION_NOTE, (element, text) => (normalizeText(text) === SERVICES_DISCLOSURE.text ? "" : element)),
    );
  }
  if (file === "packages.html") {
    productHtml = productHtml.replace(FAQ_SECTION, (section) =>
      section.replace(FAQ_PANEL_TEXT, (element, text) => (normalizeText(text) === PACKAGES_FAQ_DISCLOSURE ? "" : element)),
    );
  }
  if (file === "materials.html") {
    // Only the exact approved note and card status, within the catalogue, may name the demonstration.
    productHtml = productHtml.replace(MATERIALS_CATALOG_SECTION, (section) =>
      section
        .replace(SECTION_NOTE, (element, text) => (normalizeText(text) === MATERIALS_CONTRACT.note ? "" : element))
        .replace(MATERIAL_STATUS, (element, text) => (text === MATERIALS_CONTRACT.status ? "" : element)),
    );
  }
  if (file === "progress.html") {
    // Only the exact approved note, within the goals section, may name the demonstration.
    productHtml = productHtml.replace(PROGRESS_GOALS_SECTION, (section) =>
      section.replace(SECTION_NOTE, (element, text) => (normalizeText(text) === PROGRESS_CONTRACT.note ? "" : element)),
    );
  }
  if (LEGAL_PAGES.some((page) => page.file === file)) {
    productHtml = productHtml.replace(LEGAL_DOCUMENT, (article) =>
      article.replace(/\bdemonstracyjn\w*\b/giu, ""),
    );
  }
  for (const { label, pattern, outsideProjectDisclosure } of FORBIDDEN_PUBLIC_PATTERNS) {
    assert(!pattern.test(outsideProjectDisclosure ? productHtml : html), `${file}: ${label}`);
  }

  // Only approved labels and signatures may identify the author; their placement is checked per section below.
  const { labels, signatures } = AUTHOR_IDENTIFICATION_COUNTS[file] ?? { labels: 0, signatures: 0 };
  assert(
    [AUTHOR_LABEL_MARKUP, "author-note__label", "Nota autora"].every((pattern) => countMatches(html, pattern) === labels),
    `${file}: must contain exactly ${labels} approved author labels`,
  );
  assert(
    [STUDIO_SIGNATURE_MARKUP, "cta-panel__signature"].every((pattern) => countMatches(html, pattern) === signatures),
    `${file}: must contain exactly ${signatures} approved studio signatures`,
  );
}

const home = pages.get("index.html");
const contact = pages.get("contact.html");
const contactSection = home.match(/<section\b[^>]*\bid="contact"[\s\S]*?<\/section>/u)?.[0];

assert(contactSection, "index.html: missing contact section");

assert(
  !contactSection.includes("data-contact-status") &&
    /<a\b[^>]*href="\/contact\.html"[^>]*>\s*Kontakt z autorem\s*<\/a\s*>/iu.test(contactSection) &&
    new RegExp(`<a\\b[^>]*href="${escapeRegExp(APPROVED_CONTACT.telephoneUri)}"[^>]*>\\s*Telefon autora\\s*<\\/a\\s*>`, "iu").test(contactSection),
  "index.html: compact contact CTA contract changed",
);

assert(!contactSection.includes("<form"), "index.html: contact section must not submit personal data");

assertApprovedTexts("index.html", "contact CTA", contactSection, HOME_AUTHOR_CONTRACT.cta, [
  ["title", /<h2 class="section__title cta-panel__title">([^<]*)<\/h2>/gu],
  ["description", /<p class="cta-panel__description">([^<]*)<\/p>/gu],
  ["description", SIGNED_DESCRIPTION],
]);

assert(home.split("section__note").length === 2, "index.html: must contain exactly one informational note");
assertApprovedTexts("index.html", "author", home, HOME_AUTHOR_CONTRACT, [
  ["note", placedSectionNote(`<div class="grid resources__teaser">`)],
  ["caption", PORTRAIT_CAPTION],
]);

const faqSection = home.match(FAQ_SECTION)?.[0];

assert(faqSection, "index.html: missing FAQ section");

assertApprovedTexts("index.html", "FAQ", faqSection, HOME_FAQ_CONTRACT, [
  ["title", /<h2 class="section__title">([^<]*)<\/h2>/gu],
  ["subtitle", /<p class="section__subtitle">([^<]*)<\/p>/gu],
  ["subtitle", FAQ_INTRODUCTION],
]);
assertFaqEntries("index.html", faqSection, HOME_FAQ_CONTRACT.entries, FAQ_ANSWER);

const services = pages.get("services.html");

assert(
  services.split("section__note").length - 1 === SERVICES_CONTRACT.notes.length,
  "services.html: must contain exactly the approved informational notes",
);

for (const { titleId, listClass, itemClass, itemCount, text } of SERVICES_CONTRACT.notes) {
  const section = services.match(labelledSection(titleId))?.[0];

  assert(section, `services.html: missing ${titleId} section`);

  const placedNotes = readTexts(section, placedSectionNote(`<ol class="${listClass}">`, `section__subtitle[^"]*`));

  assert(placedNotes.length === 1 && placedNotes[0] === text, `services.html: approved ${titleId} note changed or moved`);
  assert(section.split(`<li class="${itemClass}"`).length - 1 === itemCount, `services.html: ${titleId} must keep ${itemCount} entries`);
}

const servicesCta = services.match(labelledSection(SERVICES_CONTRACT.cta.titleId))?.[0];

assert(servicesCta, "services.html: missing contact CTA section");

assertContactCta("services.html", servicesCta, SERVICES_CONTRACT.cta);

const packagesHtml = pages.get("packages.html");
const packagesHero = packagesHtml.match(/<section class="section hero hero--packages">[\s\S]*?<\/section>/u)?.[0];
const packagesComparison = packagesHtml.match(/<section\b[^>]*\bid="pakiety"[\s\S]*?<\/section>/u)?.[0];
const packagesFaq = packagesHtml.match(FAQ_SECTION)?.[0];
const packagesCta = packagesHtml.match(/<div class="cta-panel cta-panel--studio"[\s\S]*?<\/section>/u)?.[0];

assert(packagesHero && packagesComparison && packagesFaq && packagesCta, "packages.html: missing hero, comparison, FAQ, or contact CTA section");

assertApprovedTexts("packages.html", "hero", packagesHero, PACKAGES_CONTRACT.hero, [
  ["title", /<h1 class="hero__title">([^<]*)<\/h1>/gu],
  ["subtitle", /<p class="hero__subtitle">([^<]*)<\/p>/gu],
  ["decisionTitle", /<h2 class="hero__decision-title"[^>]*>([^<]*)<\/h2>/gu],
]);

assert(packagesHtml.split("section__note").length === 2, "packages.html: must contain exactly one informational note");

assertApprovedTexts("packages.html", "comparison", packagesComparison, PACKAGES_CONTRACT, [
  ["note", placedSectionNote(`<div class="grid grid--pricing pricing__grid">\\s*<!-- package-cards:page:start -->`)],
]);

assertApprovedTexts("packages.html", "FAQ", packagesFaq, PACKAGES_CONTRACT.faq, [
  ["eyebrow", /<p class="pricing__eyebrow">([^<]*)<\/p>/gu],
  ["title", /<h2 class="section__title">([^<]*)<\/h2>/gu],
  ["subtitle", /<p class="section__subtitle">([^<]*)<\/p>/gu],
  ["subtitle", FAQ_INTRODUCTION],
]);
assertFaqEntries("packages.html", packagesFaq, PACKAGES_CONTRACT.faq.entries, FAQ_PANEL_TEXT);

assertContactCta("packages.html", packagesCta, PACKAGES_CONTRACT.cta);

const materialsHtml = pages.get("materials.html");
const materialsHero = materialsHtml.match(/<section class="section hero hero--materials">[\s\S]*?<\/section>/u)?.[0];
const materialsCatalog = materialsHtml.match(MATERIALS_CATALOG_SECTION)?.[0];
const materialsAccess = materialsHtml.match(labelledSection("materials-access-title"))?.[0];
const materialsCta = materialsHtml.match(labelledSection(MATERIALS_CONTRACT.cta.titleId))?.[0];

assert(materialsHero && materialsCatalog && materialsAccess && materialsCta, "materials.html: missing hero, catalogue, access, or contact CTA section");

assertApprovedTexts("materials.html", "hero", materialsHero, MATERIALS_CONTRACT.hero, [
  ["title", /<h1 class="hero__title">([^<]*)<\/h1>/gu],
  ["subtitle", /<p class="hero__subtitle">([^<]*)<\/p>/gu],
  ["guideTitle", /<h2\b[^>]*id="materials-guide-title"[^>]*>([^<]*)<\/h2>/gu],
]);

assert(materialsHtml.split("section__note").length === 2, "materials.html: must contain exactly one informational note");
assert(!/w przygotowaniu/iu.test(materialsHtml), "materials.html: must not announce unavailable materials as upcoming");

assertApprovedTexts("materials.html", "catalogue", materialsCatalog, MATERIALS_CONTRACT, [
  ["note", placedSectionNote(`<form\\b[^>]*\\bdata-materials-filters\\b`)],
]);

const materialStatuses = readTexts(materialsCatalog, MATERIAL_STATUS);

assert(
  materialStatuses.length === MATERIALS_CONTRACT.statusCount && materialStatuses.every((status) => status === MATERIALS_CONTRACT.status),
  "materials.html: approved material status changed",
);
assert(
  [...materialsCatalog.matchAll(/<a class="button [^"]*" href="\/packages\.html#pakiet-[a-z]+">/gu)].length === MATERIALS_CONTRACT.packageLinkCount,
  "materials.html: catalogue package links changed",
);

assertApprovedTexts("materials.html", "access", materialsAccess, MATERIALS_CONTRACT.access, [
  ["eyebrow", /<p class="materials-access__eyebrow">([^<]*)<\/p>/gu],
  ["title", /<h2\b[^>]*>([^<]*)<\/h2>/gu],
  ["description", /<p class="materials-access__description">([^<]*)<\/p>/gu],
]);

for (const [part, pattern] of [
  ["typeTitles", /<h3\b[^>]*>([^<]*)<\/h3>/gu],
  ["typeDescriptions", /<p class="materials-access__type-description">([^<]*)<\/p>/gu],
]) {
  assert(
    JSON.stringify(readTexts(materialsAccess, pattern)) === JSON.stringify(MATERIALS_CONTRACT.access[part]),
    `materials.html: approved access ${part} changed`,
  );
}

assertContactCta("materials.html", materialsCta, MATERIALS_CONTRACT.cta);

const progressHtml = pages.get("progress.html");
const progressGoals = progressHtml.match(PROGRESS_GOALS_SECTION)?.[0];
const progressTools = progressHtml.match(/<section class="section progress-tools">[\s\S]*?<\/section>/u)?.[0];

assert(progressGoals && progressTools, "progress.html: missing goals or data management section");

assert(progressHtml.split("section__note").length === 2, "progress.html: must contain exactly one informational note");
assert(progressHtml.split("progress-tools__note").length === 2, "progress.html: must contain exactly one retention note");

assertApprovedTexts("progress.html", "goals", progressGoals, PROGRESS_CONTRACT, [
  ["note", placedSectionNote(`${PROGRESS_WARNING_MARKUP}\\s*<div\\b[^>]*\\bdata-progress-tracks\\b`)],
]);
assertApprovedTexts("progress.html", "data management", progressTools, PROGRESS_CONTRACT, [
  [
    "retention",
    /<p class="cta-panel__description">[^<]*<\/p>\s*<p class="progress-tools__note">([^<]*)<\/p>\s*<\/div>\s*<div class="cta-panel__actions">/gu,
  ],
]);

assert(contact, "contact.html: missing public contact page");

assert(
  contact.includes(`href="${APPROVED_CONTACT.telephoneUri}"`) &&
    contact.includes(APPROVED_CONTACT.phone) &&
    contact.includes(`href="${APPROVED_CONTACT.emailUri}"`) &&
    contact.includes(APPROVED_CONTACT.email) &&
    new RegExp(`<address\\b[^>]*class="contact__address"[^>]*>\\s*${APPROVED_CONTACT.address}\\s*<\\/address>`, "iu").test(contact),
  "contact.html: approved contact details changed",
);

const contactHero = contact.match(/<section class="section hero hero--contact">[\s\S]*?<\/section>/u)?.[0];
const contactMethods = contact.match(labelledSection("contact-methods-title"))?.[0];
const contactMessage = contact.match(/<section\b[^>]*\bid="formularz"[\s\S]*?<\/section>/u)?.[0];

assert(contactHero && contactMethods && contactMessage, "contact.html: missing hero, contact details, or form section");

assertApprovedTexts("contact.html", "hero", contactHero, CONTACT_CONTRACT.hero, [
  ["title", /<h1 class="hero__title">([^<]*)<\/h1>/gu],
  ["subtitle", /<p class="hero__subtitle">([^<]*)<\/p>/gu],
]);
assertApprovedTexts("contact.html", "form", contactMessage, CONTACT_CONTRACT.message, [
  ["title", /<h2\b[^>]*id="contact-form-title"[^>]*>([^<]*)<\/h2>/gu],
  ["purpose", /<p\b[^>]*id="contact-form-purpose"[^>]*>([^<]*)<\/p>/gu],
  ["topicsTitle", /<h3\b[^>]*id="contact-topics-title"[^>]*>([^<]*)<\/h3>/gu],
  ["topicsDescription", /<p class="card__text">([^<]*)<\/p>/gu],
  ["hint", /<p\b[^>]*id="contact-message-hint"[^>]*>([^<]*)<\/p>/gu],
  ["disclaimer", /<p class="form__disclaimer">([^<]*)<\/p>\s*<button class="button button--primary" type="submit">/gu],
]);

for (const [part, html, pattern, approved] of [
  ["method titles", contactMethods, /<h3\b[^>]*>([^<]*)<\/h3>/gu, CONTACT_CONTRACT.methods.titles],
  ["method descriptions", contactMethods, /<p class="card__text">([^<]*)<\/p>/gu, CONTACT_CONTRACT.methods.descriptions],
  ["topic list", contactMessage, /<li>([^<]*)<\/li>/gu, CONTACT_CONTRACT.topics],
]) {
  assert(JSON.stringify(readTexts(html, pattern)) === JSON.stringify(approved), `contact.html: approved ${part} changed`);
}

const topicSelect = contactMessage.match(/<select\b[^>]*\bid="contact-topic"[\s\S]*?<\/select>/u)?.[0];

assert(topicSelect, "contact.html: missing enquiry topic selector");

const topicOptions = [...topicSelect.matchAll(/<option\b([^>]*)>([^<]*)<\/option>/gu)].map(([, attributes, label]) => [
  normalizeText(attributes),
  normalizeText(label),
]);

assert(JSON.stringify(topicOptions) === JSON.stringify(CONTACT_CONTRACT.topicOptions), "contact.html: approved enquiry topic labels, values, or order changed");

assertApprovedTexts("thank-you.html", "confirmation", pages.get("thank-you.html"), CONTACT_CONTRACT.confirmation, [
  ["title", /<h1\b[^>]*>([^<]*)<\/h1>/gu],
  ["description", /<p\b[^>]*>([^<]*)<\/p>/gu],
]);

const publicHtml = [...pages.values()].join("\n");

const telephoneUris = [...publicHtml.matchAll(/href="(tel:[^"]+)"/giu)].map((match) => match[1]);

const emailUris = [...publicHtml.matchAll(/href="(mailto:[^"]+)"/giu)].map((match) => match[1]);

assert(telephoneUris.length > 0 && telephoneUris.every((uri) => uri === APPROVED_CONTACT.telephoneUri), "Public telephone links must use only the approved number");

assert(emailUris.length > 0 && emailUris.every((uri) => uri === APPROVED_CONTACT.emailUri), "Public email links must use only the approved address");

for (const { file } of SHARED_SHELL_PAGES) {
  const html = pages.get(file);

  assert(
    html.includes(FOOTER_COPYRIGHT) &&
      html.includes(FOOTER_CONTACT.address) &&
      FOOTER_LEGAL_LINKS.every(({ href }) => html.includes(`href="${href}"`)) &&
      FOOTER_SOCIAL_LINKS.every(({ href }) => html.includes(`href="${href}"`)),
    `${file}: shared footer content contract changed`,
  );
}

for (const [file, html] of pages) {
  if (file !== "contact.html") {
    assert(!html.includes('data-netlify="true"'), `${file}: personal-data form must remain limited to contact.html`);
  }
}

const contactForm = contact.match(/<form\b(?=[^>]*\bname="kontakt")[\s\S]*?<\/form>/iu)?.[0];

assert(contactForm, "contact.html: missing contact form");

assert(
  contactForm.includes('method="POST"') &&
    contactForm.includes('action="/thank-you.html"') &&
    contactForm.includes('data-netlify="true"') &&
    contactForm.includes('netlify-honeypot="bot-field"') &&
    contactForm.includes('name="form-name" value="kontakt"') &&
    contactForm.includes('name="bot-field"'),
  "contact.html: Netlify Forms contract changed",
);

for (const fieldName of ["name", "email", "topic", "message"]) {
  assert(new RegExp(`<(?:input|select|textarea)\\b[^>]*name="${fieldName}"[^>]*required`, "iu").test(contactForm), `contact.html: required ${fieldName} field changed`);
}

console.log(
  `Verified public-content integrity for ${ALL_PAGES.length} pages: approved contact, legal, social, and form contracts remain factual without unsupported claims, structured-data fields, profiles, or placeholders.`,
);
