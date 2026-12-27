import { expect, test } from "@playwright/test";

const unenhancedViewports = Object.freeze([
  { width: 320, height: 568 },
  { width: 568, height: 320 },
]);

const directAnchorCases = Object.freeze([
  { path: "/index.html", id: "faq" },
  { path: "/packages.html", id: "pakiety" },
  { path: "/contact.html", id: "formularz" },
]);

// Hit-testing the top edge of the heading catches anything painted over it,
// which computed styles and offsets alone would miss.
const expectAnchorHeadingUnobstructed = async (page, id) => {
  const heading = page
    .locator(`#${id}`)
    .locator(".section__title, .card__title, h1, h2, h3")
    .first();

  await expect(heading).toBeInViewport();
  await expect
    .poll(() =>
      heading.evaluate((element) => {
        const box = element.getClientRects()[0];
        const hit = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + 2,
        );

        return element.contains(hit);
      }),
    )
    .toBe(true);
};

const expectExpandedNavigation = async (page) => {
  await expect(page.locator(".nav__toggle")).toBeHidden();
  const links = page.locator(".nav__link");
  expect(await links.count()).toBeGreaterThan(0);
  for (const link of await links.all()) {
    await expect(link).toBeVisible();
  }
};

const followAnchorRoutes = async (page) => {
  for (const { path, id } of directAnchorCases) {
    await page.goto(`${path}#${id}`, { waitUntil: "networkidle" });
    await expectAnchorHeadingUnobstructed(page, id);
  }

  await page.goto("/index.html", { waitUntil: "networkidle" });
  await expectExpandedNavigation(page);
  await page.locator('.hero__actions a[href="#resources"]').click();
  await expect(page).toHaveURL(/\/index\.html#resources$/);
  await expectAnchorHeadingUnobstructed(page, "resources");

  await page.goto("/services.html", { waitUntil: "networkidle" });
  await page.locator('.nav__link[href="/index.html#about"]').click();
  await expect(page).toHaveURL(/\/index\.html#about$/);
  await page.waitForLoadState("networkidle");
  await expectAnchorHeadingUnobstructed(page, "about");
};

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile");
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const viewport of unenhancedViewports) {
    test(`anchor destinations stay visible at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await followAnchorRoutes(page);
    });
  }
});

test("anchor destinations stay visible when navigation is not enhanced", async ({
  page,
}) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.setViewportSize(unenhancedViewports[0]);
  await followAnchorRoutes(page);
});

test("enhanced mobile header stays sticky", async ({ page }) => {
  await page.setViewportSize(unenhancedViewports[0]);
  await page.goto("/index.html#faq", { waitUntil: "networkidle" });

  await expect(page.locator(".nav")).toHaveClass(/is-enhanced/);
  await expect(page.locator(".header")).toBeInViewport({ ratio: 1 });
  await expectAnchorHeadingUnobstructed(page, "faq");
});
