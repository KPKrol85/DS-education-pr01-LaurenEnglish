import { expect, test } from "@playwright/test";

import {
  collectRuntimeDiagnostics,
  expectCleanDiagnostics,
  expectNoDocumentOverflow,
} from "./helpers/runtime.mjs";

const AUTHOR_LABEL = "Nota autora · KP_Code Digital Studio";
const STUDIO_SIGNATURE = "KP_Code Digital Studio";

// Each note is listed by the element that carries its approved text, in reading order.
const AUTHOR_NOTES = Object.freeze({
  "/index.html": [
    "#resources .section__note",
    "#about figcaption > p:last-child",
    "#faq .section__subtitle",
  ],
  "/services.html": [
    ".services__intro .section__note",
    ".services-process__header .section__note",
  ],
  "/packages.html": ["#pakiety .section__note", "#faq .section__subtitle"],
  "/materials.html": ["#materials-catalog .section__note"],
  "/progress.html": ["#cele .section__note"],
});
const CLOSING_PAGES = Object.freeze({
  "/index.html": "/contact.html",
  "/services.html": "/contact.html#formularz",
  "/packages.html": "/contact.html#formularz",
  "/materials.html": "/contact.html#formularz",
});

const readPanel = (panel) =>
  panel.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      radius: style.borderTopLeftRadius,
      rule: style.borderBlockStartStyle,
      shadow: style.boxShadow,
      sideBorder: style.borderInlineStartWidth,
    };
  });

for (const [path, selectors] of Object.entries(AUTHOR_NOTES)) {
  test(`author notes name the studio in text beside one shared rule on ${path}`, async ({
    page,
  }) => {
    const diagnostics = collectRuntimeDiagnostics(page);
    await page.goto(path, { waitUntil: "networkidle" });

    const notes = await page
      .locator("main .author-note")
      .evaluateAll((elements, targets) => {
        return elements.map((note, index) => {
          const [label, text] = note.children;
          const style = getComputedStyle(note);
          return {
            carriesApprovedText:
              text === document.querySelector(targets[index]),
            childCount: note.childElementCount,
            headings: note.querySelectorAll("h1, h2, h3, h4, h5, h6").length,
            label: label.textContent.trim(),
            labelAboveText:
              label.getBoundingClientRect().bottom <=
              text.getBoundingClientRect().top + 0.5,
            readable: Number.parseFloat(getComputedStyle(text).fontSize) >= 13,
            rule: style.borderInlineStartStyle,
            ruleWidth: style.borderInlineStartWidth,
          };
        });
      }, selectors);
    expect(notes).toEqual(
      selectors.map(() => ({
        carriesApprovedText: true,
        childCount: 2,
        headings: 0,
        label: AUTHOR_LABEL,
        labelAboveText: true,
        readable: true,
        rule: "double",
        ruleWidth: "4px",
      })),
    );

    if (path === "/index.html") {
      // The caption still belongs to the portrait, and Lauren's own margin note keeps its single rule.
      await expect(
        page.locator("figure.about__figure > figcaption.author-note"),
      ).toHaveCount(1);
      await expect(page.locator(".about__note")).toHaveCSS(
        "border-inline-start-style",
        "solid",
      );
    }

    await expectNoDocumentOverflow(page);
    expectCleanDiagnostics(diagnostics);
  });
}

for (const [path, contactHref] of Object.entries(CLOSING_PAGES)) {
  test(`closing contact panel is an open letter signed by the studio on ${path}`, async ({
    page,
  }) => {
    const diagnostics = collectRuntimeDiagnostics(page);
    await page.goto(path, { waitUntil: "networkidle" });

    const panel = page.locator(".cta-panel");
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveClass(/(?:^| )cta-panel--studio(?: |$)/u);
    expect(await readPanel(panel)).toEqual({
      background: "rgba(0, 0, 0, 0)",
      radius: "0px",
      rule: "double",
      shadow: "none",
      sideBorder: "0px",
    });

    // Reading order: question, message, signature, primary action, secondary action.
    await expect(panel.getByRole("heading")).toHaveCount(1);
    await expect(
      panel.locator(
        ".cta-panel__content + .cta-panel__letter > .cta-panel__description + .cta-panel__signature + .cta-panel__actions",
      ),
    ).toHaveCount(1);
    await expect(panel.locator(".cta-panel__signature")).toHaveText(
      STUDIO_SIGNATURE,
    );
    await expect(panel.locator(".button--primary")).toHaveCount(1);

    const links = panel.getByRole("link");
    await expect(links).toHaveText(["Kontakt z autorem", "Telefon autora"]);
    await expect(links.nth(0)).toHaveClass(/button--primary/u);
    await expect(links.nth(0)).toHaveAttribute("href", contactHref);
    await expect(links.nth(1)).toHaveAttribute("href", "tel:+48533537091");
    await links.nth(0).focus();
    await expect(links.nth(0)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(links.nth(1)).toBeFocused();

    await expectNoDocumentOverflow(page);
    expectCleanDiagnostics(diagnostics);
  });
}

test("journal data controls stay a raised, unsigned sheet", async ({
  page,
}) => {
  await page.goto("/progress.html", { waitUntil: "networkidle" });

  const tools = page.locator(".cta-panel");
  await expect(tools).toHaveCount(1);
  await expect(tools).toHaveClass("container cta-panel cta-panel--tools");
  await expect(tools).not.toContainText(STUDIO_SIGNATURE);
  const panel = await readPanel(tools);
  expect(panel).toMatchObject({ rule: "solid", sideBorder: "1px" });
  expect(panel.background).not.toBe("rgba(0, 0, 0, 0)");
  expect(panel.radius).not.toBe("0px");
  expect(panel.shadow).not.toBe("none");
});

for (const path of Object.keys(AUTHOR_NOTES)) {
  test(`author identification reflows at 320px with enlarged text on ${path}`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop");

    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path, { waitUntil: "networkidle" });
    for (const fontSize of ["100%", "200%"]) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = size;
      }, fontSize);

      const clipped = await page
        .locator(
          "main .author-note, main .author-note > *, main .cta-panel--studio, main .cta-panel--studio *",
        )
        .evaluateAll((elements) =>
          elements
            .filter(
              (element) =>
                element.scrollWidth > element.clientWidth + 1 ||
                element.getBoundingClientRect().right >
                  document.documentElement.clientWidth + 0.5,
            )
            .map((element) => element.className),
        );
      expect(clipped, `text at ${fontSize}`).toEqual([]);
    }
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("author identification stays visible", async ({ page }) => {
    for (const [path, selectors] of Object.entries(AUTHOR_NOTES)) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const labels = page.getByText(AUTHOR_LABEL, { exact: true });
      await expect(labels).toHaveCount(selectors.length);
      for (const label of await labels.all()) await expect(label).toBeVisible();
      if (path in CLOSING_PAGES) {
        await expect(page.locator(".cta-panel__signature")).toBeVisible();
      }
    }
  });
});
