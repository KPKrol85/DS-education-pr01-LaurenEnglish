import { expect, test } from "@playwright/test";

import { materials } from "../../js/data/materials.js";
import {
  collectRuntimeDiagnostics,
  expectCleanDiagnostics,
} from "./helpers/runtime.mjs";

test("enhances the canonical catalogue and resets combined filters", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/materials.html", { waitUntil: "domcontentloaded" });

  const filters = page.getByRole("form", {
    name: "Filtry katalogu materiałów",
  });
  const cards = page.locator("[data-material-id]");
  const count = page.locator("[data-materials-count]");
  const emptyState = page.locator("[data-materials-empty]");
  const reset = page.getByRole("button", { name: "Wyczyść filtry" });

  await expect(filters).toBeVisible();
  await expect(cards).toHaveCount(15);
  await expect(count).toHaveText("Znaleziono 15 materiałów");
  await expect(emptyState).toBeHidden();
  await expect(reset).toBeDisabled();

  await page.getByLabel("Kategoria").selectOption("business");
  await page.getByLabel("Poziom").selectOption("B2");
  await page.getByLabel("Dostępność").selectOption("premium");
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute("data-material-id", "business-meetings");
  await expect(count).toHaveText("Znaleziono 1 materiał");
  await expect(reset).toBeEnabled();

  await page.getByLabel("Poziom").selectOption("C1");
  await page.getByLabel("Dostępność").selectOption("free");
  await expect(cards).toHaveCount(0);
  await expect(count).toHaveText("Znaleziono 0 materiałów");
  await expect(emptyState).toBeVisible();

  await reset.click();
  await expect(page.getByLabel("Kategoria")).toHaveValue("all");
  await expect(page.getByLabel("Poziom")).toHaveValue("all");
  await expect(page.getByLabel("Dostępność")).toHaveValue("all");
  await expect(cards).toHaveCount(15);
  await expect(count).toHaveText("Znaleziono 15 materiałów");
  await expect(emptyState).toBeHidden();
  await expect(reset).toBeDisabled();
  expectCleanDiagnostics(diagnostics);
});

test("keeps filter option counts synchronized with the displayed materials", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/materials.html", { waitUntil: "domcontentloaded" });

  const category = page.getByLabel("Kategoria");
  const level = page.getByLabel("Poziom");
  const access = page.getByLabel("Dostępność");
  const cards = page.locator("[data-material-id]");
  const count = page.locator("[data-materials-count]");
  const emptyState = page.locator("[data-materials-empty]");
  const reset = page.getByRole("button", { name: "Wyczyść filtry" });
  const expectOptions = (select, labels) =>
    expect(select.locator("option")).toHaveText(labels);
  const defaultCategories = [
    "Wszystkie kategorie (15)",
    "Gramatyka (3)",
    "Słownictwo (3)",
    "Mówienie (3)",
    "Pisanie (2)",
    "Egzaminy (2)",
    "Biznes (2)",
  ];
  const expectDefaults = async () => {
    for (const select of [category, level, access]) {
      await expect(select).toHaveValue("all");
    }
    await expectOptions(category, defaultCategories);
    // Levels A1–C1 include the general material.
    await expectOptions(level, [
      "Wszystkie poziomy (15)",
      "A1 (2)",
      "A2 (4)",
      "B1 (5)",
      "B2 (6)",
      "C1 (2)",
      "Ogólny (1)",
    ]);
    await expectOptions(access, [
      "Wszystkie materiały (15)",
      "Bezpłatne (6)",
      "Dostępne w pakietach (9)",
    ]);
    await expect(cards).toHaveCount(15);
    await expect(count).toHaveText("Znaleziono 15 materiałów");
    await expect(emptyState).toBeHidden();
    await expect(reset).toBeDisabled();
  };
  const expectEmptyExamSelection = async () => {
    await expect(category).toHaveValue("exam");
    await expect(level).toHaveValue("A1");
    await expect(access).toHaveValue("all");
    await expectOptions(level, [
      "Wszystkie poziomy (2)",
      "A1 (0)",
      "A2 (0)",
      "B1 (0)",
      "B2 (1)",
      "C1 (1)",
      "Ogólny (0)",
    ]);
    await expect(cards).toHaveCount(0);
    await expect(count).toHaveText("Znaleziono 0 materiałów");
    await expect(emptyState).toBeVisible();
    await expect(reset).toBeEnabled();
  };

  await expectDefaults();

  // An option without results stays selectable, and updates keep keyboard focus.
  await category.selectOption("exam");
  await expect(cards).toHaveCount(2);
  await expectOptions(category, defaultCategories);
  await expectOptions(access, [
    "Wszystkie materiały (2)",
    "Bezpłatne (0)",
    "Dostępne w pakietach (2)",
  ]);
  await expect(level.locator('option[value="A1"]')).toBeEnabled();
  await level.focus();
  await page.keyboard.press("ArrowDown");
  await expectEmptyExamSelection();
  await expect(level).toBeFocused();

  // Chromium restores the selected values without a change event.
  await page.goto("/packages.html", { waitUntil: "load" });
  await page.goBack({ waitUntil: "load" });
  await expectEmptyExamSelection();

  await reset.click();
  await expectDefaults();

  await level.selectOption("A2");
  await expectOptions(access, [
    "Wszystkie materiały (4)",
    "Bezpłatne (2)",
    "Dostępne w pakietach (2)",
  ]);
  await access.selectOption("premium");
  await expectOptions(category, [
    "Wszystkie kategorie (2)",
    "Gramatyka (1)",
    "Słownictwo (0)",
    "Mówienie (1)",
    "Pisanie (0)",
    "Egzaminy (0)",
    "Biznes (0)",
  ]);

  // Every option in every filter combination returns the advertised number of cards.
  const { checked, mismatches } = await page.evaluate(() => {
    const selects = [
      ...document.querySelectorAll("[data-materials-filters] select"),
    ];
    const result = { checked: 0, mismatches: [] };
    const visit = (index) => {
      if (index === selects.length) return;
      for (const option of selects[index].options) {
        const label = option.text;
        selects[index].value = option.value;
        selects[index].dispatchEvent(new Event("change", { bubbles: true }));
        const displayed = document.querySelectorAll(
          "#materials-list [data-material-id]",
        ).length;
        result.checked += 1;
        if (
          !/^[^()]+ \(\d+\)$/u.test(label) ||
          !label.endsWith(` (${displayed})`)
        ) {
          result.mismatches.push({
            label,
            displayed,
            values: selects.map(({ value }) => value),
          });
        }
        visit(index + 1);
      }
    };
    visit(0);
    return result;
  });
  expect(mismatches).toEqual([]);
  expect(checked).toBe(7 + 7 * 7 + 7 * 7 * 3);

  await reset.click();
  await expectDefaults();
  expectCleanDiagnostics(diagnostics);
});

test("presents sample materials consistently in static and filtered cards", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  const response = await page.goto("/materials.html", {
    waitUntil: "networkidle",
  });
  const staticHtml = await response.text();

  const hero = page.locator(".hero--materials");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
    "Poznaj materiały do nauki angielskiego we własnym tempie.",
  );
  await expect(hero.locator(".hero__subtitle")).toHaveText(
    "Przeglądaj katalog e-booków, kart pracy i zestawów ćwiczeń. Skorzystaj z filtrów kategorii, poziomu i dostępności, aby poznać możliwości katalogu.",
  );
  await expect(
    hero.getByRole("complementary", {
      name: "Jak korzystać z katalogu?",
      exact: true,
    }),
  ).toBeVisible();
  await expect(hero.locator(".hero__materials-guide-item-title")).toHaveText([
    "Wybierz obszar",
    "Dopasuj poziom",
    "Sprawdź dostępność",
  ]);
  // Five equal rises show order only; general materials stay outside the scale.
  const levels = hero
    .getByRole("list", { name: "Skala od A1 do C1" })
    .getByRole("listitem");
  await expect(levels).toHaveText(["A1", "A2", "B1", "B2", "C1"]);
  const rises = await levels.evaluateAll((steps) => {
    const tops = steps.map((step) => step.getBoundingClientRect().top);
    return tops.slice(1).map((top, index) => Math.round(tops[index] - top));
  });
  expect(new Set(rises).size).toBe(1);
  expect(rises[0]).toBeGreaterThan(0);
  await expect(
    hero.getByText("Materiały ogólne", { exact: true }),
  ).toBeVisible();
  await expect(
    hero
      .getByRole("complementary")
      .locator("a, button, input, select, [tabindex]"),
  ).toHaveCount(0);
  await expect(
    hero.getByRole("link", { name: "Zobacz pakiety", exact: true }),
  ).toHaveAttribute("href", "/packages.html");

  const catalogue = page.locator("#materials-catalog");
  const note = catalogue.locator(
    ".section__subtitle + .author-note > .section__note",
  );
  await expect(page.locator("main .section__note")).toHaveCount(1);
  await expect(note).toHaveText(
    "Prezentowane materiały mają charakter przykładowy i służą prezentacji katalogu w projekcie demonstracyjnym. Nie są dostępne do pobrania.",
  );
  await note.scrollIntoViewIfNeeded();
  await expect(note).toBeVisible();

  const cards = catalogue.locator("[data-material-id]");
  const statuses = catalogue.locator(".materials__availability");
  const packageLinks = cards.getByRole("link", { name: /^Zobacz pakiet / });
  const readCards = (html) =>
    page.evaluate((source) => {
      const root = source
        ? new DOMParser().parseFromString(source, "text/html")
        : document;
      const compact = (value) => value.replace(/\s+/g, " ").trim();

      return [...root.querySelectorAll("[data-material-id]")].map((card) => ({
        id: card.dataset.materialId,
        className: card.className,
        content: [...card.querySelectorAll("*")].map((element) => ({
          tag: element.tagName,
          className: element.className,
          href: element.getAttribute("href"),
          label: element.getAttribute("aria-label"),
          text: element.children.length ? null : compact(element.textContent),
        })),
      }));
    }, html);
  const expectCanonicalCards = async () => {
    await expect(cards).toHaveCount(15);
    await expect(statuses).toHaveText(Array(6).fill("Materiał demonstracyjny"));
    await expect(packageLinks).toHaveCount(9);
    expect(await readCards()).toEqual(staticCards);
  };

  const staticCards = await readCards(staticHtml);
  expect(staticCards).toHaveLength(15);
  await expectCanonicalCards();

  const access = page.getByLabel("Dostępność");
  await access.selectOption("free");
  await expect(cards).toHaveCount(6);
  await expect(statuses).toHaveText(Array(6).fill("Materiał demonstracyjny"));
  await expect(packageLinks).toHaveCount(0);

  await access.selectOption("premium");
  await expect(cards).toHaveCount(9);
  await expect(statuses).toHaveCount(0);
  await expect(packageLinks).toHaveCount(9);
  for (const link of await packageLinks.all()) {
    await expect(link).toHaveAttribute(
      "href",
      /^\/packages\.html#pakiet-(?:start|regular|intensive)$/,
    );
  }

  await page.getByRole("button", { name: "Wyczyść filtry" }).click();
  await expectCanonicalCards();
  await expect(page.locator("main")).not.toContainText(/w przygotowaniu/iu);

  const cta = page.locator(".cta-panel");
  await expect(cta.getByRole("heading", { level: 2 })).toHaveText(
    "Chcesz stworzyć podobny katalog dla swojej firmy?",
  );
  await expect(
    cta.getByRole("link", { name: "Kontakt z autorem", exact: true }),
  ).toHaveAttribute("href", "/contact.html#formularz");
  await expect(
    cta.getByRole("link", { name: "Telefon autora", exact: true }),
  ).toHaveAttribute("href", "tel:+48533537091");

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  expectCleanDiagnostics(diagnostics);
});

test("presents level, category, format, and duration as one study-card family", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  const readMetadata = (cards) =>
    cards.evaluateAll((elements) =>
      elements.map((card) => {
        const meta = card.querySelector(".study-meta");
        const title = card.querySelector("h3");
        const [level, category, details] = meta.children;
        const values = [...meta.querySelectorAll(".study-meta__value")];
        const fontSize = (element) =>
          Number.parseFloat(getComputedStyle(element).fontSize);
        return {
          id: card.dataset.materialId,
          label: meta.getAttribute("aria-label"),
          values: values.map((value) => value.textContent),
          followsTitle: title.nextElementSibling === meta,
          isGeneral: level.classList.contains("study-meta__level--general"),
          levelLeads:
            fontSize(level) > fontSize(category) &&
            fontSize(category) > fontSize(details),
          focusable: meta.querySelectorAll("a, button, input, [tabindex]")
            .length,
          accessInMetadata: meta.querySelectorAll(".badge").length,
        };
      }),
    );
  const categoryLabels = {
    grammar: "Gramatyka",
    vocabulary: "Słownictwo",
    speaking: "Mówienie",
    writing: "Pisanie",
    exam: "Egzaminy",
    business: "Biznes",
  };
  const formatLabels = { Worksheet: "Karta pracy", Video: "Wideo" };
  const expectCanonicalMetadata = (cards, records) => {
    expect(cards.map(({ id }) => id)).toEqual(records.map(({ id }) => id));
    cards.forEach((card, index) => {
      const record = records[index];
      const isGeneral = record.level === "All";
      expect(card).toMatchObject({
        label: "Informacje o materiale",
        values: [
          isGeneral ? "Ogólny" : record.level,
          categoryLabels[record.category],
          formatLabels[record.format] ?? record.format,
          record.duration,
        ],
        followsTitle: true,
        isGeneral,
        focusable: 0,
        accessInMetadata: 0,
      });
      // Only level codes use the largest metadata type; the general label is a word, not a code.
      if (!isGeneral) expect(card.levelLeads).toBe(true);
    });
  };

  await page.goto("/materials.html", { waitUntil: "networkidle" });
  const catalogueCards = page.locator("#materials-list [data-material-id]");
  await expect(catalogueCards).toHaveCount(materials.length);
  expectCanonicalMetadata(await readMetadata(catalogueCards), materials);

  // Level filtering keeps general materials, marked as such, beside the chosen level.
  await page.getByLabel("Poziom").selectOption("C1");
  await expect(catalogueCards).toHaveCount(2);
  expectCanonicalMetadata(
    await readMetadata(catalogueCards),
    materials.filter(({ level }) => level === "C1" || level === "All"),
  );

  await page.goto("/index.html", { waitUntil: "networkidle" });
  const previews = page.locator("#resources [data-material-id]");
  expectCanonicalMetadata(
    await readMetadata(previews),
    materials.filter(({ featured }) => featured),
  );
  expectCleanDiagnostics(diagnostics);
});

test("keeps study cards contained and catalogue rows aligned", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "chromium-desktop");
  const diagnostics = collectRuntimeDiagnostics(page);
  const views = [
    { width: 320, height: 800, textScale: 1 },
    { width: 320, height: 800, textScale: 2 },
    { width: 375, height: 844, textScale: 1 },
    { width: 800, height: 900, textScale: 1 },
    { width: 1024, height: 900, textScale: 2 },
    { width: 1440, height: 900, textScale: 1 },
  ];

  for (const path of ["/materials.html", "/index.html"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    for (const { width, height, textScale } of views) {
      await page.setViewportSize({ width, height });
      const problems = await page.evaluate(async (scale) => {
        document.documentElement.style.fontSize = `${scale * 100}%`;
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        const found = [];
        const rect = (element) => element.getBoundingClientRect();
        const cards = [...document.querySelectorAll("[data-material-id]")];
        const checkOverlaps = (id, elements) =>
          elements.forEach((first, index) =>
            elements.slice(index + 1).forEach((second) => {
              const a = rect(first);
              const b = rect(second);
              if (
                a.left < b.right - 0.5 &&
                a.right > b.left + 0.5 &&
                a.top < b.bottom - 0.5 &&
                a.bottom > b.top + 0.5
              ) {
                found.push(`${id}: ${first.className} / ${second.className}`);
              }
            }),
          );

        if (
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
        ) {
          found.push("document overflow");
        }
        for (const card of cards) {
          const id = card.dataset.materialId;
          const outer = rect(card);
          for (const element of card.querySelectorAll("*")) {
            const inner = rect(element);
            if (
              inner.left < outer.left - 0.5 ||
              inner.right > outer.right + 0.5 ||
              inner.bottom > outer.bottom + 0.5
            ) {
              found.push(`${id}: ${element.className} leaves the card`);
            }
          }
          checkOverlaps(id, [...card.children]);
          checkOverlaps(id, [...card.querySelector(".study-meta").children]);
          checkOverlaps(id, [...card.lastElementChild.children]);
        }

        const list = document.querySelector("#materials-list");
        if (list && innerWidth >= 780) {
          const rows = Map.groupBy([...list.children], (card) =>
            Math.round(rect(card).top),
          );
          for (const row of rows.values()) {
            const spread = (values) =>
              Math.max(...values) - Math.min(...values);
            for (const selector of [".study-meta", ".card__text"]) {
              const tops = row.map(
                (card) => rect(card.querySelector(selector)).top,
              );
              if (spread(tops) > 1) found.push(`${selector} misaligned`);
            }
            const footers = row.map(
              (card) => rect(card.lastElementChild).bottom,
            );
            if (spread(footers) > 1) found.push("footer misaligned");
          }
        }
        return found;
      }, textScale);
      expect(problems, `${path} at ${width}px, text ${textScale}x`).toEqual([]);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "";
    });
  }
  expectCleanDiagnostics(diagnostics);
});

test("keeps the fresh narrow catalogue visible without resizing", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/materials.html", { waitUntil: "domcontentloaded" });

  const filters = page.getByRole("form", {
    name: "Filtry katalogu materiałów",
  });
  const list = page.locator("#materials-list");
  const cards = list.locator("[data-material-id]");
  const count = page.locator("[data-materials-count]");

  await expect(filters).toBeVisible();
  await expect(cards).toHaveCount(15);
  await expect(count).toHaveText("Znaleziono 15 materiałów");
  await list.scrollIntoViewIfNeeded();
  await expect(cards.first()).toBeVisible();

  const listState = await list.evaluate((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      display: style.display,
      height: rect.height,
      opacity: style.opacity,
      pending: element.classList.contains("is-reveal-pending"),
      visibility: style.visibility,
      width: rect.width,
    };
  });
  const renderedCardCount = await cards.evaluateAll((elements) =>
    elements.filter((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0
      );
    }).length,
  );

  expect(listState.display).not.toBe("none");
  expect(listState.visibility).toBe("visible");
  expect(listState.opacity).toBe("1");
  expect(listState.width).toBeGreaterThan(0);
  expect(listState.height).toBeGreaterThan(0);
  expect(listState.pending).toBe(false);
  expect(renderedCardCount).toBe(15);
  expectCleanDiagnostics(diagnostics);
});

test("keeps meaningful canonical catalogue content without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/materials.html", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Katalog materiałów" }),
  ).toBeVisible();
  await expect(page.locator("[data-materials-filters]")).toBeHidden();
  await expect(page.locator("[data-material-id]")).toHaveCount(15);
  await expect(
    page.getByRole("heading", {
      name: "Gramatyka bez chaosu – kluczowe czasy",
    }),
  ).toBeVisible();
  await expect(
    page.locator('[data-material-id="grammar-review"] .study-meta__value'),
  ).toHaveText(["Ogólny", "Gramatyka", "PDF", "20–25 min"]);

  await context.close();
});
