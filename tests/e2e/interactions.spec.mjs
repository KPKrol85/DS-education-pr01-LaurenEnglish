import { expect, test } from "@playwright/test";

import { packageList } from "../../js/data/packages.js";
import {
  collectRuntimeDiagnostics,
  expectCleanDiagnostics,
  expectNoDocumentOverflow,
} from "./helpers/runtime.mjs";

const sharedHeaderPaths = Object.freeze([
  "/index.html",
  "/services.html",
  "/packages.html",
  "/materials.html",
  "/progress.html",
  "/contact.html",
  "/privacy.html",
  "/cookies.html",
  "/terms.html",
]);

const homepageAnchorCases = Object.freeze([
  {
    destination: "/index.html#how",
    id: "how",
    sourcePath: "/services.html",
    sourceSelector: '.nav__link[href="/index.html#how"]',
  },
  {
    destination: "/index.html#about",
    id: "about",
    sourcePath: "/services.html",
    sourceSelector: '.nav__link[href="/index.html#about"]',
  },
  {
    destination: "/index.html#faq",
    id: "faq",
    sourcePath: "/services.html",
    sourceSelector: '.nav__link[href="/index.html#faq"]',
  },
  {
    destination: "/contact.html#formularz",
    id: "formularz",
    sourcePath: "/services.html",
    sourceSelector: '.hero__actions a[href="/contact.html#formularz"]',
  },
]);

const setInstantScrollPosition = (page, position) =>
  page.evaluate((scrollPosition) => {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";
    window.scrollTo(0, scrollPosition);
    root.style.scrollBehavior = previousScrollBehavior;
  }, position);

const expectHeaderCompactState = (page, expectedState) =>
  expect
    .poll(() =>
      page
        .locator(".header")
        .evaluate((header) => header.classList.contains("is-scrolled")),
    )
    .toBe(expectedState);

const expectAnchorToClearHeader = async (page, id) => {
  const geometry = await page.evaluate((targetId) => {
    const header = document.querySelector(".header");
    const target = document.getElementById(targetId);
    const heading = target?.querySelector(
      ".section__title, .card__title, h1, h2, h3",
    );
    if (!header || !target || !heading) return null;

    return {
      headerBottom: header.getBoundingClientRect().bottom,
      headerHeight: header.getBoundingClientRect().height,
      headingTop: heading.getBoundingClientRect().top,
      scrollMarginTop: Number.parseFloat(
        getComputedStyle(target).scrollMarginTop,
      ),
    };
  }, id);

  expect(geometry, `Missing geometry for #${id}`).not.toBeNull();
  expect(
    geometry.scrollMarginTop,
    `#${id} needs clearance beyond the sticky-header height`,
  ).toBeGreaterThan(geometry.headerHeight);
  expect(
    geometry.headingTop,
    `#${id} heading must clear the sticky header`,
  ).toBeGreaterThan(geometry.headerBottom);
};

const expectCompactHomepageAnchorFocus = async (page, id) => {
  const target = page.locator(`#${id}`);
  const heading = target.locator(".section__title").first();

  await expect
    .poll(() =>
      heading.evaluate((element) => document.activeElement === element),
    )
    .toBe(true);
  await expect(heading).toHaveAttribute("tabindex", "-1");
  await expect(heading).toHaveAttribute("data-anchor-focus-target", "");
  await expect(target).not.toHaveAttribute("tabindex", "-1");

  const focusState = await heading.evaluate((element) => {
    const targetSection = element.closest("section");
    const headingStyle = getComputedStyle(element);

    return {
      focusVisible: element.matches(":focus-visible"),
      headingWidth: element.getBoundingClientRect().width,
      outlineStyle: headingStyle.outlineStyle,
      outlineWidth: Number.parseFloat(headingStyle.outlineWidth),
      targetWidth: targetSection?.getBoundingClientRect().width ?? 0,
    };
  });

  expect(focusState.focusVisible).toBe(true);
  expect(focusState.outlineStyle).not.toBe("none");
  expect(focusState.outlineWidth).toBeGreaterThan(0);
  expect(focusState.headingWidth).toBeLessThan(focusState.targetWidth);
};

test("desktop navigation exposes its links and theme action", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop");
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const navigation = page.getByRole("navigation", {
    name: "Główna nawigacja",
  });
  await expect(navigation.getByRole("link", { name: "Usługi" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Otwórz menu" })).toBeHidden();
  await expect(page.locator("[data-theme-toggle]:visible")).toHaveCount(1);
  expectCleanDiagnostics(diagnostics);
});

test("shared header compacts gently with a hysteretic scroll state", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);

  for (const path of sharedHeaderPaths) {
    await page.goto(path, { waitUntil: "networkidle" });
    await setInstantScrollPosition(page, 0);
    await expect(page.locator(".header")).toBeVisible();
    await expectHeaderCompactState(page, false);

    await setInstantScrollPosition(page, 120);
    await expectHeaderCompactState(page, true);

    const viewportMetrics = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(viewportMetrics.scrollWidth).toBeLessThanOrEqual(
      viewportMetrics.clientWidth + 1,
    );
  }

  await page.goto("/index.html", { waitUntil: "networkidle" });
  await setInstantScrollPosition(page, 0);
  const expandedHeight = await page
    .locator(".header")
    .evaluate((header) => header.getBoundingClientRect().height);

  await setInstantScrollPosition(page, 120);
  await expectHeaderCompactState(page, true);
  await expect
    .poll(() =>
      page
        .locator(".header")
        .evaluate((header) => header.getBoundingClientRect().height),
    )
    .toBeLessThan(expandedHeight);

  await setInstantScrollPosition(page, 64);
  await expectHeaderCompactState(page, true);
  await setInstantScrollPosition(page, 48);
  await expectHeaderCompactState(page, false);

  await page.evaluate(() => {
    window.scrollTo(0, 120);
    window.dispatchEvent(new PageTransitionEvent("pageshow"));
    document.documentElement.dataset.theme = "dark";
  });
  await expectHeaderCompactState(page, true);
  await expect(page.locator(".header")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/index.html", { waitUntil: "networkidle" });
  await setInstantScrollPosition(page, 120);
  await expectHeaderCompactState(page, true);
  const reducedMotionDurations = await page
    .locator(".header")
    .evaluate((header) => {
      const inner = header.querySelector(".header__inner");
      const logo = header.querySelector(".header__logo-image");

      return [header, inner, logo].map((element) =>
        Number.parseFloat(getComputedStyle(element).transitionDuration),
      );
    });
  expect(reducedMotionDurations.every((duration) => duration <= 0.00001)).toBe(
    true,
  );

  expectCleanDiagnostics(diagnostics);
});

test("homepage hero presents a static progress teaser", async ({ page }) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const teaser = page.locator(".hero__card--process");
  const teaserHeading = teaser.getByRole("heading", { level: 2 });
  const teaserDescription = teaser.locator(".hero__process-description");
  const processList = teaser.getByRole("list");
  const processItems = processList.getByRole("listitem");
  const progressLink = teaser.locator('a[href="/progress.html"]');

  await expect(teaser).toBeVisible();
  await expect(teaserHeading).toHaveCount(1);
  await expect(teaserHeading).toBeVisible();
  await expect(teaserHeading).toContainText(/\S/u);
  await expect(teaserDescription).toBeVisible();
  await expect(teaserDescription).toContainText(/\S/u);
  await expect(processList).toBeVisible();
  expect(await processItems.count()).toBeGreaterThan(0);
  for (const processItem of await processItems.all()) {
    await expect(processItem).toContainText(/\S/u);
  }
  await expect(
    teaser.locator("button, [data-progress], [data-progress-item]"),
  ).toHaveCount(0);
  await expect(progressLink).toHaveCount(1);
  await expect(progressLink).toBeVisible();
  await expect(progressLink).toHaveAccessibleName(/\S/u);
  await expect(page.locator(".hero__image")).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test("package navigation opens the hero while package CTAs target the cards", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop");
  const diagnostics = collectRuntimeDiagnostics(page);
  const packageHeading = page.locator("main h1");

  await page.goto("/index.html", { waitUntil: "networkidle" });
  const packageNavigationLink = page
    .getByRole("navigation", { name: "Główna nawigacja" })
    .getByRole("link", { name: "Pakiety", exact: true });
  await expect(packageNavigationLink).toHaveAttribute("href", "/packages.html");
  await packageNavigationLink.click();
  await expect(page).toHaveURL(/\/packages\.html$/);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(packageHeading).toHaveCount(1);
  await expect(packageHeading).toBeVisible();
  await expect(packageHeading).toContainText(/\S/u);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await page.goto("/index.html", { waitUntil: "networkidle" });
  const packageCta = page.locator(
    '.hero__actions a[href="/packages.html#pakiety"]',
  );
  await expect(packageCta).toHaveAccessibleName(/\S/u);
  await packageCta.click();
  await expect(page).toHaveURL(/\/packages\.html#pakiety$/);
  await page.waitForLoadState("networkidle");
  await expectAnchorToClearHeader(page, "pakiety");

  await page
    .getByRole("navigation", { name: "Główna nawigacja" })
    .getByRole("link", { name: "Pakiety", exact: true })
    .click();
  await expect(page).toHaveURL(/\/packages\.html$/);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(packageHeading).toHaveCount(1);
  await expect(packageHeading).toBeVisible();
  await expect(packageHeading).toContainText(/\S/u);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expectCleanDiagnostics(diagnostics);
});

test("project anchor targets clear the sticky header", async ({ page }) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const {
    destination,
    id,
    sourcePath,
    sourceSelector,
  } of homepageAnchorCases) {
    await page.goto(sourcePath, { waitUntil: "networkidle" });
    const mobileToggle = page.locator(".nav__toggle");

    if (
      sourceSelector.includes("nav__link") &&
      (await mobileToggle.isVisible())
    ) {
      await mobileToggle.click();
    }

    await page.locator(sourceSelector).click();
    await expect
      .poll(() => {
        const url = new URL(page.url());
        return `${url.pathname}${url.hash}`;
      })
      .toBe(destination);
    await page.waitForLoadState("networkidle");
    await expectAnchorToClearHeader(page, id);
    await expectCompactHomepageAnchorFocus(page, id);
  }

  await page.goto("/services.html", { waitUntil: "networkidle" });
  const mobileToggle = page.locator(".nav__toggle");
  if (await mobileToggle.isVisible()) await mobileToggle.click();
  const aboutLink = page.locator('.nav__link[href="/index.html#about"]');
  await expect(aboutLink).toHaveCount(1);
  await expect(aboutLink).toBeVisible();
  await expect(aboutLink).toBeEnabled();
  await aboutLink.focus();
  await expect(aboutLink).toBeFocused();
  await Promise.all([
    page.waitForURL(/\/index\.html#about$/),
    page.keyboard.press("Enter"),
  ]);
  await expect(page).toHaveURL(/\/index\.html#about$/);
  await page.waitForLoadState("networkidle");
  await expectAnchorToClearHeader(page, "about");
  await expectCompactHomepageAnchorFocus(page, "about");

  await page.goto("/services.html", { waitUntil: "networkidle" });
  await page.goto("/index.html#faq", { waitUntil: "networkidle" });
  await expectCompactHomepageAnchorFocus(page, "faq");
  const lightOutlineColor = await page
    .locator("#faq .section__title")
    .evaluate((element) => getComputedStyle(element).outlineColor);
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
  await expectCompactHomepageAnchorFocus(page, "faq");
  const darkOutlineColor = await page
    .locator("#faq .section__title")
    .evaluate((element) => getComputedStyle(element).outlineColor);
  expect(darkOutlineColor).not.toBe(lightOutlineColor);

  await page.goto("/contact.html#formularz", { waitUntil: "networkidle" });
  await expectAnchorToClearHeader(page, "formularz");

  await page.goto("/index.html", { waitUntil: "networkidle" });
  await page.locator('.hero__actions a[href="#resources"]').click();
  await expect(page).toHaveURL(/\/index\.html#resources$/);
  await expectAnchorToClearHeader(page, "resources");

  expectCleanDiagnostics(diagnostics);
});

test("FAQ anchor holds its position when styles resolve before the stylesheet", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.emulateMedia({ reducedMotion: "reduce" });

  // A held timeline settles the race deterministically: the anchor scroll
  // happens before any transition could advance.
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Animation.enable");
  await devtools.send("Animation.setPlaybackRate", { playbackRate: 0 });

  let releaseStylesheet;
  const stylesheetReleased = new Promise((resolve) => {
    releaseStylesheet = resolve;
  });
  await page.route("**/*.css", async (route) => {
    await stylesheetReleased;
    await route.continue();
  });

  await page.goto("/index.html#faq", { waitUntil: "commit" });
  await page.waitForFunction(() => document.querySelector(".footer"), null, {
    polling: 50,
  });

  // A trace recorder or browser extension reading layout this early resolves
  // every element's style without the stylesheet.
  const appliedStylesheets = await page.evaluate(() => {
    document.body.getBoundingClientRect();
    return document.styleSheets.length;
  });
  expect(appliedStylesheets).toBe(0);

  releaseStylesheet();
  await page.waitForLoadState("load");
  await expectCompactHomepageAnchorFocus(page, "faq");

  await devtools.send("Animation.setPlaybackRate", { playbackRate: 1 });
  const position = await page.evaluate(async () => {
    await Promise.allSettled(
      document.getAnimations().map((animation) => animation.finished),
    );
    const section = document.getElementById("faq");

    return {
      offset: Number.parseFloat(getComputedStyle(section).scrollMarginTop),
      top: section.getBoundingClientRect().top,
    };
  });

  expect(Math.abs(position.top - position.offset)).toBeLessThanOrEqual(1);
  await expectAnchorToClearHeader(page, "faq");
  expectCleanDiagnostics(diagnostics);
});

test("mobile drawer is inert when closed and contains keyboard focus when open", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile");
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const drawer = page.locator("[data-drawer]");
  const firstLink = drawer.locator('a[href="/services.html"]');
  const toggle = page.locator(".nav__toggle");

  await expect(toggle).toHaveAccessibleName("Otwórz menu");
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  expect(await drawer.evaluate((element) => element.inert)).toBe(true);
  await expect(page.locator("[data-drawer-close]")).toHaveCount(0);
  await firstLink.evaluate((element) => element.focus());
  await expect(firstLink).not.toBeFocused();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(drawer).toHaveAttribute("aria-hidden", "false");
  expect(await drawer.evaluate((element) => element.inert)).toBe(false);

  const drawerCta = drawer.locator(
    'a.nav__cta[href="/contact.html#formularz"]',
  );
  await expect(drawerCta).toHaveCount(1);
  await expect(drawerCta).toBeVisible();
  await expect(drawerCta).toHaveAccessibleName(/\S/u);
  await expect(firstLink).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(drawerCta).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(firstLink).toBeFocused();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  await expect(toggle).toBeFocused();

  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Zamknij menu");

  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  await expect(toggle).toBeFocused();

  await toggle.click();
  await drawerCta.click();
  await expect(page).toHaveURL(/\/contact\.html#formularz$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  expectCleanDiagnostics(diagnostics);
});

test("outside tap or click closes the mobile drawer without reaching the page", async ({
  page,
}, testInfo) => {
  const isTouch = testInfo.project.name === "chromium-mobile";
  const diagnostics = collectRuntimeDiagnostics(page);

  const body = page.locator("body");
  const drawer = page.locator("[data-drawer]");
  const firstLink = drawer.locator(".nav__link").first();
  const toggle = page.locator(".nav__toggle");
  const pageText = page.locator(".hero__title");
  const pageLink = page.locator(".header__logo");
  const pageSelect = page.locator("main select").first();
  // The left edge of the page stays exposed beside the open drawer.
  const exposed = { position: { x: 8, y: 8 } };

  const press = (locator, options) =>
    isTouch ? locator.tap(options) : locator.click(options);

  // A page load would also clear the log, so it doubles as a navigation check.
  const recordPageEvents = () =>
    page.locator("main").evaluate((main) => {
      window.pageEvents = [];
      for (const type of ["focusin", "click"]) {
        main.addEventListener(type, ({ target }) => {
          window.pageEvents.push(`${type} ${target.localName}`);
        });
      }
    });
  const takePageEvents = () =>
    page.evaluate(() => window.pageEvents?.splice(0) ?? null);

  const expectOpen = async () => {
    await expect(drawer).toContainClass("is-open");
    await expect(drawer).toHaveAttribute("aria-hidden", "false");
    await expect(drawer).toHaveJSProperty("inert", false);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(body).toHaveCSS("overflow", "hidden");
  };
  const openDrawer = async () => {
    await press(toggle);
    await expectOpen();
    await expect(firstLink).toBeFocused();
  };
  const expectClosed = async () => {
    await expect(drawer).not.toContainClass("is-open");
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    await expect(drawer).toHaveJSProperty("inert", true);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAccessibleName("Otwórz menu");
    await expect(toggle).toBeFocused();
    await expect(body).not.toHaveCSS("overflow", "hidden");
  };

  for (const width of [375, 800]) {
    // The tall viewport keeps the first catalogue filter beside the drawer.
    await page.setViewportSize({ width, height: 1700 });
    await page.goto("/materials.html", { waitUntil: "networkidle" });
    await recordPageEvents();

    await press(pageText, exposed);
    expect(await takePageEvents()).toEqual(["click h1"]);

    for (const target of [pageText, pageLink, pageSelect]) {
      await openDrawer();
      await press(target, exposed);
      await expectClosed();
      expect(await takePageEvents()).toEqual([]);
    }

    await press(pageSelect, exposed);
    expect(await takePageEvents()).toEqual(["focusin select", "click select"]);
    expect(await pageSelect.evaluate((el) => el.matches(":open"))).toBe(true);
    await page.keyboard.press("Escape");
    await press(pageLink, exposed);
    await expect(page).toHaveURL(/\/index\.html$/);
  }

  // Opening and every way of closing keep the reading position.
  const readSettledScroll = () =>
    page.evaluate(async () => {
      await Promise.allSettled(
        document.getAnimations().map((animation) => animation.finished),
      );
      return scrollY;
    });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForLoadState("networkidle");
  await setInstantScrollPosition(page, 1000);
  await expectHeaderCompactState(page, true);
  const readingPosition = await readSettledScroll();
  expect(readingPosition).toBeGreaterThan(900);
  for (const dismiss of [
    () => press(pageLink, exposed),
    () => page.keyboard.press("Escape"),
    () => press(toggle),
  ]) {
    await openDrawer();
    await expect(firstLink).toBeInViewport();
    expect(await readSettledScroll()).toBe(readingPosition);
    await dismiss();
    await expectClosed();
    expect(await readSettledScroll()).toBe(readingPosition);
  }
  await setInstantScrollPosition(page, 0);

  await page.setViewportSize({ width: 1279, height: 900 });
  await openDrawer();
  const drawerHeight = await drawer.evaluate((el) => el.clientHeight);
  await press(drawer, { position: { x: 8, y: drawerHeight - 8 } });
  await expectOpen();
  await page.keyboard.press("Tab");
  await expect(firstLink).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(drawer.locator(".nav__cta")).toBeFocused();
  for (const theme of ["dark", "light"]) {
    await press(drawer.locator(".nav__theme"));
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expectOpen();
  }
  await press(drawer.locator('.nav__link[href="/materials.html"]'));
  await expect(page).toHaveURL(/\/materials\.html$/);
  await recordPageEvents();

  // Browsers that do not focus a clicked button open the drawer from body.
  await toggle.evaluate((element) => {
    element.blur();
    element.click();
  });
  await expectOpen();
  await press(pageText, exposed);
  await expectClosed();
  expect(await takePageEvents()).toEqual([]);
  await page.mouse.move(8, 400);
  await page.mouse.wheel(0, 40);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(40);
  await setInstantScrollPosition(page, 0);

  await openDrawer();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(drawer).not.toHaveAttribute("aria-hidden");
  await press(pageText, exposed);
  expect(await takePageEvents()).toEqual(["click h1"]);
  await expect(drawer).toHaveJSProperty("inert", false);

  await page.setViewportSize({ width: 1279, height: 900 });
  await expect(drawer).toHaveJSProperty("inert", true);
  await press(pageText, exposed);
  expect(await takePageEvents()).toEqual(["click h1"]);
  await openDrawer();
  await press(pageText, exposed);
  await expectClosed();
  expect(await takePageEvents()).toEqual([]);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(drawer).not.toHaveAttribute("aria-hidden");
  await press(pageLink, exposed);
  await expect(page).toHaveURL(/\/index\.html$/);

  expectCleanDiagnostics(diagnostics);
});

test("mobile drawer fades on user toggles and switches instantly otherwise", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop");
  const mobileViewport = { width: 1279, height: 900 };
  const desktopViewport = { width: 1280, height: 900 };
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.setViewportSize(mobileViewport);

  // A held timeline keeps every transition at its start until finished here.
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Animation.enable");
  await devtools.send("Animation.setPlaybackRate", { playbackRate: 0 });
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const drawer = page.locator("[data-drawer]");
  const toggle = page.locator(".nav__toggle");
  const firstLink = drawer.locator(".nav__link").first();

  const readDrawer = () =>
    drawer.evaluate((element) => {
      const style = getComputedStyle(element);

      return {
        visibility: style.visibility,
        opacity: style.opacity,
        pointerEvents: style.pointerEvents,
        transitions: element
          .getAnimations()
          .map((animation) => {
            const { delay, duration } = animation.effect.getTiming();
            return `${animation.transitionProperty} ${duration}ms after ${delay}ms`;
          })
          .sort(),
      };
    });
  const finishTransitions = () =>
    drawer.evaluate((element) => {
      for (const animation of element.getAnimations()) animation.finish();
    });

  const hidden = {
    visibility: "hidden",
    opacity: "0",
    pointerEvents: "none",
    transitions: [],
  };
  const shown = {
    visibility: "visible",
    opacity: "1",
    pointerEvents: "auto",
    transitions: [],
  };
  const fadingIn = {
    ...shown,
    opacity: "0",
    transitions: ["opacity 240ms after 0ms"],
  };

  expect(await readDrawer()).toEqual(hidden);

  await toggle.click();
  expect(await readDrawer()).toEqual(fadingIn);
  await expect(drawer).toHaveCSS("transition-timing-function", "ease, linear");
  await expect(firstLink).toBeFocused();
  await finishTransitions();
  expect(await readDrawer()).toEqual(shown);

  await toggle.click();
  expect(await readDrawer()).toEqual({
    visibility: "visible",
    opacity: "1",
    pointerEvents: "none",
    transitions: ["opacity 240ms after 0ms", "visibility 0ms after 240ms"],
  });
  await expect(drawer).toHaveJSProperty("inert", true);
  await finishTransitions();
  expect(await readDrawer()).toEqual(hidden);

  // Reopening in the middle of the closing fade.
  await toggle.click();
  await finishTransitions();
  await toggle.click();
  await toggle.click();
  await expect(firstLink).toBeFocused();
  await finishTransitions();
  expect(await readDrawer()).toEqual(shown);
  await page.keyboard.press("Escape");
  await finishTransitions();

  for (const leaveClosing of [false, true]) {
    await page.setViewportSize(mobileViewport);
    await expect(drawer).toHaveJSProperty("inert", true);
    expect(await readDrawer()).toEqual(hidden);
    await toggle.click();
    if (leaveClosing) await toggle.click();

    await page.setViewportSize(desktopViewport);
    await expect(drawer).not.toHaveAttribute("aria-hidden");
    expect(await readDrawer()).toEqual(shown);
    await firstLink.focus();
    await expect(firstLink).toBeFocused();
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(mobileViewport);
  await expect(drawer).toHaveJSProperty("inert", true);
  await toggle.click();
  expect(await readDrawer()).toEqual(shown);
  await toggle.click();
  expect(await readDrawer()).toEqual(hidden);

  expectCleanDiagnostics(diagnostics);
});

test("navigation state and focus follow the desktop breakpoint in both directions", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop");
  const mobileViewport = { width: 1279, height: 900 };
  const desktopViewport = { width: 1280, height: 900 };
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.setViewportSize(mobileViewport);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const body = page.locator("body");
  const drawer = page.locator("[data-drawer]");
  const firstLink = drawer.locator(".nav__link").first();
  const sharedLink = drawer.locator('.nav__link[href="/packages.html"]');
  const toggle = page.locator(".nav__toggle");

  const openMobileNavigation = async () => {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(drawer).toHaveAttribute("aria-hidden", "false");
    await expect(drawer).toHaveJSProperty("inert", false);
    await expect(drawer).toContainClass("is-open");
    await expect(body).toContainClass("has-open-navigation");
    await expect(firstLink).toBeFocused();
  };

  await openMobileNavigation();

  await page.setViewportSize(desktopViewport);
  await expect(drawer).not.toHaveAttribute("aria-hidden");
  await expect(drawer).toHaveJSProperty("inert", false);
  await expect(drawer).not.toContainClass("is-open");
  await expect(body).not.toContainClass("has-open-navigation");
  await expect(toggle).toBeHidden();
  await expect(firstLink).toBeFocused();

  await sharedLink.focus();
  await expect(sharedLink).toBeFocused();

  await page.setViewportSize(mobileViewport);
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  await expect(drawer).toHaveJSProperty("inert", true);
  await expect(drawer).not.toContainClass("is-open");
  await expect(body).not.toContainClass("has-open-navigation");

  await openMobileNavigation();
  expectCleanDiagnostics(diagnostics);
});

test("breakpoint focus handling does not depend on when hidden focus is dropped", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop");
  const mobileViewport = { width: 1279, height: 900 };
  const desktopViewport = { width: 1280, height: 900 };
  const diagnostics = collectRuntimeDiagnostics(page);

  // Browsers may drop focus from a hidden control before or after the media
  // query listener runs. The flag forces the "before" order deterministically.
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);

    window.matchMedia = (query) => {
      const list = matchMedia(query);
      const addEventListener = list.addEventListener.bind(list);

      list.addEventListener = (type, listener, options) =>
        addEventListener(
          type,
          (event) => {
            const active = document.activeElement;
            if (
              window.dropHiddenFocusFirst &&
              active !== document.body &&
              (active.getClientRects().length === 0 ||
                getComputedStyle(active).visibility === "hidden")
            ) {
              active.blur();
            }
            listener(event);
          },
          options,
        );
      return list;
    };
  });
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const drawer = page.locator("[data-drawer]");
  const toggle = page.locator(".nav__toggle");
  const firstLink = drawer.locator(".nav__link").first();
  const sharedLink = drawer.locator('.nav__link[href="/packages.html"]');
  const outsideLink = page.locator(".hero__actions a").first();

  const resizeTo = async (viewport) => {
    await page.setViewportSize(viewport);
    if (viewport === desktopViewport) {
      await expect(drawer).not.toHaveAttribute("aria-hidden");
    } else {
      await expect(drawer).toHaveAttribute("aria-hidden", "true");
    }
  };

  const openDrawer = async () => {
    await toggle.click();
    await expect(firstLink).toBeFocused();
  };

  const transfers = [
    { from: desktopViewport, source: page.locator(".header__cta") },
    {
      from: desktopViewport,
      source: page.locator(".header__actions [data-theme-toggle]"),
    },
    { from: desktopViewport, source: sharedLink },
    { from: mobileViewport, source: toggle },
    { from: mobileViewport, source: drawer.locator(".nav__cta"), open: true },
    { from: mobileViewport, source: drawer.locator(".nav__theme"), open: true },
  ];

  for (const dropHiddenFocusFirst of [false, true]) {
    await page.evaluate((value) => {
      window.dropHiddenFocusFirst = value;
    }, dropHiddenFocusFirst);

    for (const { from, source, open } of transfers) {
      const toDesktop = from === mobileViewport;
      await resizeTo(from);
      if (open) await openDrawer();
      await source.focus();
      await expect(source).toBeFocused();

      await resizeTo(toDesktop ? desktopViewport : mobileViewport);
      await expect(toDesktop ? firstLink : toggle).toBeFocused();
    }

    await resizeTo(mobileViewport);
    await openDrawer();
    await sharedLink.focus();
    await resizeTo(desktopViewport);
    await expect(sharedLink).toBeFocused();

    await outsideLink.focus();
    await resizeTo(mobileViewport);
    await expect(outsideLink).toBeFocused();
    await resizeTo(desktopViewport);
    await expect(outsideLink).toBeFocused();

    // Focus the user has already moved away from must not be reclaimed.
    await sharedLink.focus();
    await page.mouse.click(5, 450);
    await expect(sharedLink).not.toBeFocused();
    await resizeTo(mobileViewport);
    await expect(page.locator("body")).toBeFocused();
  }

  expectCleanDiagnostics(diagnostics);
});

test("homepage FAQ presents the project, its functionality, and its author", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const entries = [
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
  ];

  const faq = page.locator("#faq");
  const subtitle = faq.locator(".section__subtitle");
  await expect(
    faq.getByRole("heading", { level: 2, name: "FAQ", exact: true }),
  ).toHaveCount(1);
  await expect(subtitle).toHaveText(
    "Najważniejsze informacje o projekcie Lauren English, jego funkcjonalnościach i autorze.",
  );
  await expect(faq.locator(".section__note")).toHaveCount(0);
  await subtitle.scrollIntoViewIfNeeded();
  await expect(subtitle).toBeVisible();

  const layout = await faq.evaluate((section) => {
    const box = (selector) =>
      section.querySelector(selector).getBoundingClientRect();

    return {
      accordionTop: box(".accordion").top,
      subtitleBottom: box(".section__subtitle").bottom,
      subtitleTop: box(".section__subtitle").top,
      titleBottom: box(".section__title").bottom,
    };
  });
  expect(layout.subtitleTop).toBeGreaterThanOrEqual(layout.titleBottom);
  expect(layout.accordionTop).toBeGreaterThan(layout.subtitleBottom);

  await expect(faq.locator("[data-accordion-trigger]")).toHaveText(
    entries.map(({ question }) => question),
  );
  await expect(faq.locator(".accordion__answer")).toHaveText(
    entries.map(({ answer }) => answer),
  );

  for (const { question, answer } of entries) {
    await faq.getByRole("button", { name: question, exact: true }).click();
    const panel = faq.getByRole("region", { name: question, exact: true });
    await expect(panel).toBeVisible();
    await expect(panel).toHaveText(answer);
  }

  await expectNoDocumentOverflow(page);
  expectCleanDiagnostics(diagnostics);
});

test("services page separates the sample offer from cooperation enquiries", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/services.html", { waitUntil: "networkidle" });

  const sections = [
    {
      heading: "W czym mogę Ci pomóc?",
      items: ".services__item",
      itemCount: 4,
      note: "Przedstawione formy współpracy stanowią przykładową ofertę edukacyjną opracowaną na potrzeby projektu demonstracyjnego.",
    },
    {
      heading: "Jak zaczynamy współpracę?",
      items: ".services-process__item",
      itemCount: 5,
      note: "Przedstawiony proces współpracy ma charakter przykładowy i ilustruje model organizacji nauki języka angielskiego.",
    },
  ];

  await expect(page.locator("main .section__note")).toHaveText(
    sections.map(({ note }) => note),
  );

  for (const { heading, items, itemCount, note } of sections) {
    const section = page.getByRole("region", { name: heading, exact: true });
    const noteElement = section.locator(
      ".section__subtitle + .author-note > .section__note",
    );
    await expect(noteElement).toHaveText(note);
    await noteElement.scrollIntoViewIfNeeded();
    await expect(noteElement).toBeVisible();
    await expect(section.locator(items)).toHaveCount(itemCount);

    const layout = await section.evaluate((element, itemSelector) => {
      const box = (selector) =>
        element.querySelector(selector).getBoundingClientRect();

      return {
        listTop: box(itemSelector).top,
        noteBottom: box(".section__note").bottom,
        noteTop: box(".section__note").top,
        subtitleBottom: box(".section__subtitle").bottom,
      };
    }, items);
    expect(layout.noteTop).toBeGreaterThan(layout.subtitleBottom);
    expect(layout.listTop).toBeGreaterThan(layout.noteBottom);
  }

  const cta = page.getByRole("region", {
    name: "Masz pytanie o projekt?",
    exact: true,
  });
  await expect(cta.locator(".cta-panel__eyebrow")).toHaveText(
    "KONTAKT Z AUTOREM",
  );
  await expect(cta.locator(".cta-panel__description")).toHaveText(
    "Chcesz dowiedzieć się więcej o Lauren English lub zrealizować podobny serwis dla swojej firmy? Skontaktuj się z KP_Code Digital Studio.",
  );
  await expect(
    cta.getByRole("link", { name: "Kontakt z autorem", exact: true }),
  ).toHaveAttribute("href", "/contact.html#formularz");
  await expect(
    cta.getByRole("link", { name: "Telefon autora", exact: true }),
  ).toHaveAttribute("href", "tel:+48533537091");

  await expectNoDocumentOverflow(page);
  expectCleanDiagnostics(diagnostics);
});

test("packages page presents sample packages and an accessible project FAQ", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/packages.html", { waitUntil: "networkidle" });

  const hero = page.locator(".hero--packages");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
    "Poznaj pakiety dopasowane do różnych celów i tempa nauki.",
  );
  await expect(hero.locator(".hero__subtitle")).toHaveText(
    "Trzy warianty nauki różnią się częstotliwością spotkań, zakresem materiałów i poziomem wsparcia między lekcjami. Poznaj różnice między poszczególnymi pakietami.",
  );
  await expect(
    hero.getByRole("complementary", {
      name: "Jak porównać pakiety?",
      exact: true,
    }),
  ).toBeVisible();
  const rhythms = hero.locator(".hero__rhythm-list").getByRole("listitem");
  await expect(rhythms).toHaveCount(packageList.length);
  for (const [index, { comparisonLabel, label }] of packageList.entries()) {
    const rhythm = rhythms.nth(index);
    await expect(rhythm.getByText(label, { exact: true })).toBeVisible();
    await expect(
      rhythm.getByText(comparisonLabel, { exact: true }),
    ).toBeVisible();
    await expect(rhythm.locator(".hero__rhythm-pattern")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  }
  await expect(hero.locator(".hero__decision-item-title")).toHaveText([
    "Rytm spotkań",
    "Zakres materiałów",
    "Poziom wsparcia",
  ]);

  const comparison = page.locator("#pakiety");
  const note = comparison.locator(
    ".section__subtitle + .author-note > .section__note",
  );
  await expect(page.locator("main .section__note")).toHaveCount(1);
  await expect(note).toHaveText(
    "Przedstawione pakiety mają charakter przykładowy i nie są dostępne do zakupu.",
  );
  await note.scrollIntoViewIfNeeded();
  await expect(note).toBeVisible();
  await expect(comparison.locator("[data-package-key]")).toHaveCount(3);

  const layout = await comparison.evaluate((section) => {
    const box = (selector) =>
      section.querySelector(selector).getBoundingClientRect();

    return {
      cardsTop: box(".pricing__grid").top,
      noteBottom: box(".section__note").bottom,
      noteTop: box(".section__note").top,
      subtitleBottom: box(".section__subtitle").bottom,
    };
  });
  expect(layout.noteTop).toBeGreaterThan(layout.subtitleBottom);
  expect(layout.cardsTop).toBeGreaterThan(layout.noteBottom);

  const entries = [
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
      question:
        "Czy podobną prezentację pakietów można wdrożyć w mojej firmie?",
      answer:
        "Tak. KP_Code Digital Studio może przygotować indywidualny projekt serwisu dostosowany do charakteru działalności, struktury oferty i potrzeb firmy.",
    },
  ];

  const faq = page.locator("#faq");
  const triggers = faq.locator("[data-accordion-trigger]");
  await expect(faq.locator(".pricing__eyebrow")).toHaveText(
    "INFORMACJE O PROJEKCIE",
  );
  await expect(faq.getByRole("heading", { level: 2 })).toHaveText(
    "Najczęstsze pytania",
  );
  await expect(faq.locator(".section__subtitle")).toHaveText(
    "Informacje o prezentowanych pakietach, funkcjonalnościach serwisu i możliwościach realizacji podobnego projektu.",
  );
  await expect(triggers).toHaveText(entries.map(({ question }) => question));

  for (const [index, { question, answer }] of entries.entries()) {
    const trigger = triggers.nth(index);
    const panel = faq.locator(`#packages-faq-panel-${index + 1}`);
    await expect(trigger).toHaveAttribute(
      "aria-controls",
      `packages-faq-panel-${index + 1}`,
    );
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();

    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAccessibleName(question);
    await expect(panel).toHaveText(answer);

    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await trigger.click();
    await expect(panel).toBeVisible();
  }

  const cta = page.locator(".cta-panel");
  await expect(cta.locator(".cta-panel__eyebrow")).toHaveText(
    "KONTAKT Z AUTOREM",
  );
  await expect(cta.getByRole("heading", { level: 2 })).toHaveText(
    "Chcesz zaprezentować swoją ofertę w podobny sposób?",
  );
  await expect(cta.locator(".cta-panel__description")).toHaveText(
    "Skontaktuj się z KP_Code Digital Studio, aby omówić możliwości realizacji indywidualnego serwisu dopasowanego do potrzeb Twojej firmy.",
  );
  await expect(
    cta.getByRole("link", { name: "Kontakt z autorem", exact: true }),
  ).toHaveAttribute("href", "/contact.html#formularz");
  await expect(
    cta.getByRole("link", { name: "Telefon autora", exact: true }),
  ).toHaveAttribute("href", "tel:+48533537091");

  await expectNoDocumentOverflow(page);
  expectCleanDiagnostics(diagnostics);
});

test("accordion preserves state and interactive corner geometry", async ({
  hasTouch,
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const faq = page.locator("#faq");
  await expect(faq.locator(".section__subtitle")).toContainText(/\S/u);
  const items = faq.locator("[data-accordion-item]");
  const triggers = faq.locator("[data-accordion-trigger]");
  const panels = faq.locator("[data-accordion-panel]");
  const answers = faq.locator(".accordion__answer");
  const itemCount = await items.count();
  expect(itemCount).toBeGreaterThan(0);
  await expect(triggers).toHaveCount(itemCount);
  await expect(panels).toHaveCount(itemCount);
  await expect(answers).toHaveCount(itemCount);

  for (let index = 0; index < itemCount; index += 1) {
    const itemTrigger = triggers.nth(index);
    const itemPanel = panels.nth(index);
    const triggerId = await itemTrigger.getAttribute("id");
    const panelId = await itemTrigger.getAttribute("aria-controls");

    expect(triggerId).toBeTruthy();
    expect(panelId).toBeTruthy();
    await expect(itemTrigger).toHaveAccessibleName(/\S/u);
    await expect(itemTrigger).toHaveAttribute("id", triggerId);
    await expect(itemTrigger).toHaveAttribute("aria-controls", panelId);
    await expect(itemTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(itemTrigger).toBeEnabled();
    await expect(itemPanel).toHaveAttribute("id", panelId);
    await expect(itemPanel).toHaveAttribute("role", "region");
    await expect(itemPanel).toHaveAttribute("aria-labelledby", triggerId);
    await expect(itemPanel).toHaveAttribute("aria-hidden", "true");
    await expect(itemPanel.locator(".accordion__answer")).toContainText(/\S/u);

    await itemTrigger.focus();
    await page.keyboard.press("Space");
    await expect(itemTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(itemPanel).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(itemTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(itemPanel).toBeHidden();
  }

  const trigger = triggers.first();
  const panelId = await trigger.getAttribute("aria-controls");
  const panel = page.locator(`#${panelId}`);
  const supportsHover = await page.evaluate(
    () => matchMedia("(any-hover: hover)").matches,
  );

  const expectHoverBackground = async () => {
    await trigger.hover();
    await expect(trigger).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  };

  const readGeometry = () =>
    trigger.evaluate((element) => {
      const item = element.closest(".accordion__item");
      if (!item) return null;

      const itemRect = item.getBoundingClientRect();
      const triggerRect = element.getBoundingClientRect();
      const itemStyle = getComputedStyle(item);
      const triggerStyle = getComputedStyle(element);

      return {
        focusVisible: element.matches(":focus-visible"),
        itemRadii: [
          itemStyle.borderTopLeftRadius,
          itemStyle.borderTopRightRadius,
          itemStyle.borderBottomRightRadius,
          itemStyle.borderBottomLeftRadius,
        ],
        outlineStyle: triggerStyle.outlineStyle,
        outlineWidth: Number.parseFloat(triggerStyle.outlineWidth),
        triggerInsideItem:
          triggerRect.left >= itemRect.left &&
          triggerRect.right <= itemRect.right,
        triggerRadii: [
          triggerStyle.borderTopLeftRadius,
          triggerStyle.borderTopRightRadius,
          triggerStyle.borderBottomRightRadius,
          triggerStyle.borderBottomLeftRadius,
        ],
      };
    });

  for (const theme of ["light", "dark"]) {
    await page.locator("html").evaluate((element, nextTheme) => {
      element.dataset.theme = nextTheme;
    }, theme);

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    if (supportsHover) await expectHoverBackground();

    const closedGeometry = await readGeometry();
    expect(closedGeometry).not.toBeNull();
    expect(closedGeometry.triggerInsideItem).toBe(true);
    expect(closedGeometry.triggerRadii).toEqual(closedGeometry.itemRadii);

    await trigger.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");

    const closedFocus = await readGeometry();
    expect(closedFocus.focusVisible).toBe(true);
    expect(closedFocus.outlineStyle).not.toBe("none");
    expect(closedFocus.outlineWidth).toBeGreaterThan(0);

    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    if (supportsHover) await expectHoverBackground();

    const openGeometry = await readGeometry();
    expect(openGeometry).not.toBeNull();
    expect(openGeometry.triggerInsideItem).toBe(true);
    expect(openGeometry.triggerRadii).toEqual([
      openGeometry.itemRadii[0],
      openGeometry.itemRadii[1],
      "0px",
      "0px",
    ]);
    expect(openGeometry.itemRadii[2]).not.toBe("0px");
    expect(openGeometry.itemRadii[3]).not.toBe("0px");

    await trigger.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");

    const openFocus = await readGeometry();
    expect(openFocus.focusVisible).toBe(true);
    expect(openFocus.outlineStyle).not.toBe("none");
    expect(openFocus.outlineWidth).toBeGreaterThan(0);

    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    if (hasTouch) {
      await trigger.tap();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(panel).toBeVisible();
      await expect(panel).toHaveAttribute("aria-hidden", "false");

      await trigger.tap();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toBeHidden();
      await expect(panel).toHaveAttribute("aria-hidden", "true");
    }
  }

  expectCleanDiagnostics(diagnostics);
});

test("homepage resources teaser links keyboard users to the catalogue", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await page.goto("/index.html", { waitUntil: "networkidle" });

  const resources = page.locator("#resources");
  const teaser = resources.locator(".resources__teaser");
  const catalogueLink = resources.locator('a[href="/materials.html"]');

  await expect(resources).toBeVisible();
  await expect(teaser).toBeVisible();
  expect(
    await teaser.locator(".resources__teaser-card").count(),
  ).toBeGreaterThan(0);
  await expect(catalogueLink).toHaveCount(1);
  await expect(catalogueLink).toBeVisible();
  await expect(catalogueLink).toHaveAccessibleName(/\S/u);

  await catalogueLink.focus();
  await expect(catalogueLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/materials\.html$/);
  await expect(page.getByRole("main")).toBeVisible();

  const catalogueHeading = page.locator("main h1");
  await expect(catalogueHeading).toHaveCount(1);
  await expect(catalogueHeading).toBeVisible();
  await expect(catalogueHeading).toContainText(/\S/u);
  await expect(page.locator("#materials-catalog")).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});
