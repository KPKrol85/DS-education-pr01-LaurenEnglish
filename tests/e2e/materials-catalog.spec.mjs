import { expect, test } from "@playwright/test";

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
  const note = catalogue.locator(".section__subtitle + .section__note");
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

  await context.close();
});
