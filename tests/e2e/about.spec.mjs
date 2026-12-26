import { expect, test } from "@playwright/test";

import {
  collectRuntimeDiagnostics,
  expectCleanDiagnostics,
  expectNoDocumentOverflow,
} from "./helpers/runtime.mjs";

const VIEWPORTS = Object.freeze([
  { name: "mobile", width: 390, height: 844, columns: 1 },
  { name: "tablet", width: 780, height: 1024, columns: 2 },
  { name: "desktop", width: 1440, height: 900, columns: 2 },
]);

test("O mnie portrait remains proportioned and aligned responsively", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop");
  const diagnostics = collectRuntimeDiagnostics(page);

  // Pending reveal items are shifted by a transform, so the geometry is measured without entrance motion.
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
    });

    const section = page.locator("#about");
    const image = section.locator(
      '.about__portrait picture > img[src="/assets/img/about/lauren.jpg"]',
    );
    await section.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await image.evaluate((element) => element.decode());
    await expect(section.locator(".about__eyebrow")).toHaveText(
      "POZNAJ LAUREN",
    );
    await expect(section.locator(".section__title")).toHaveText("O mnie");
    await expect(section.locator(".about__highlight")).toHaveCount(3);
    await expect(section.locator(".about__badges")).toHaveCount(0);
    await expect(section.locator(".about__note-title")).toHaveText(
      "Jak pracuję",
    );
    await expect(section.locator(".about__note-list > li")).toHaveCount(4);

    const metrics = await section.evaluate((aboutSection) => {
      const grid = aboutSection.querySelector(".about__grid");
      const content = aboutSection.querySelector(".about__content");
      const figure = aboutSection.querySelector("figure.about__figure");
      const highlights = aboutSection.querySelector(".about__highlights");
      const note = aboutSection.querySelector(".about__note");
      const portraitWrapper = figure?.querySelector(".about__portrait");
      const portrait = portraitWrapper?.querySelector("img");
      const caption = figure?.querySelector("figcaption.about__caption");
      if (
        !grid ||
        !content ||
        !figure ||
        !highlights ||
        !note ||
        !portraitWrapper ||
        !portrait ||
        !caption
      ) {
        return null;
      }

      const gridStyle = getComputedStyle(grid);
      const portraitWrapperStyle = getComputedStyle(portraitWrapper);
      const overlayStyle = getComputedStyle(portraitWrapper, "::after");
      const imageStyle = getComputedStyle(portrait);
      const rootStyle = getComputedStyle(document.documentElement);
      const contentBox = content.getBoundingClientRect();
      const figureBox = figure.getBoundingClientRect();
      const highlightsBox = highlights.getBoundingClientRect();
      const noteBox = note.getBoundingClientRect();
      const portraitWrapperBox = portraitWrapper.getBoundingClientRect();
      const imageBox = portrait.getBoundingClientRect();
      const captionBox = caption.getBoundingClientRect();

      return {
        borderRadius: imageStyle.borderRadius,
        captionBottom: captionBox.bottom,
        captionTop: captionBox.top,
        figureRowGap: Number.parseFloat(getComputedStyle(figure).rowGap),
        columnCount: gridStyle.gridTemplateColumns.split(/\s+/u).length,
        contentBottom: contentBox.bottom,
        contentRight: contentBox.right,
        contentTop: contentBox.top,
        display: imageStyle.display,
        figureBottom: figureBox.bottom,
        figureLeft: figureBox.left,
        figureTop: figureBox.top,
        figureWidth: figureBox.width,
        highlightsBottom: highlightsBox.bottom,
        highlightsRight: highlightsBox.right,
        highlightsTop: highlightsBox.top,
        imageBottom: imageBox.bottom,
        imageHeight: imageBox.height,
        imageLeft: imageBox.left,
        imageRight: imageBox.right,
        imageWidth: imageBox.width,
        intrinsicHeight: portrait.naturalHeight,
        intrinsicWidth: portrait.naturalWidth,
        noteLeft: noteBox.left,
        noteTop: noteBox.top,
        objectFit: imageStyle.objectFit,
        objectPosition: imageStyle.objectPosition,
        overlayBackground: overlayStyle.backgroundImage,
        overlayPointerEvents: overlayStyle.pointerEvents,
        portraitWrapperBottom: portraitWrapperBox.bottom,
        portraitWrapperRadius: portraitWrapperStyle.borderRadius,
        radiusToken: rootStyle.getPropertyValue("--radius-lg").trim(),
        readingOrder: [content, figure, highlights, note].map((element) =>
          Array.from(grid.children).indexOf(element),
        ),
        rowGap: Number.parseFloat(gridStyle.rowGap),
        sourceHeight: portrait.getAttribute("height"),
        sourceWidth: portrait.getAttribute("width"),
        viewportWidth: document.documentElement.clientWidth,
      };
    });

    expect(metrics, viewport.name).not.toBeNull();
    expect(metrics.columnCount, viewport.name).toBe(viewport.columns);
    expect(metrics.display).toBe("block");
    expect(metrics.borderRadius).toBe(metrics.radiusToken);
    expect(metrics.portraitWrapperRadius).toBe(metrics.radiusToken);
    expect(metrics.objectFit).toBe("contain");
    expect(metrics.objectPosition).toBe("50% 50%");
    expect(metrics.overlayBackground).toContain("radial-gradient");
    expect(metrics.overlayPointerEvents).toBe("none");
    expect(metrics.intrinsicWidth).toBe(420);
    expect(metrics.intrinsicHeight).toBe(480);
    expect(metrics.sourceWidth).toBe("420");
    expect(metrics.sourceHeight).toBe("480");
    expect(metrics.imageWidth).toBeLessThanOrEqual(420.5);
    expect(metrics.imageWidth).toBeGreaterThan(0);
    expect(metrics.imageWidth / metrics.imageHeight).toBeCloseTo(420 / 480, 2);
    const expectedPortraitWidthDifference = viewport.width < 480 ? 32 : 0;
    expect(metrics.figureWidth - metrics.imageWidth, viewport.name).toBeCloseTo(
      expectedPortraitWidthDifference,
      1,
    );
    expect(metrics.captionTop - metrics.portraitWrapperBottom).toBeCloseTo(
      metrics.figureRowGap,
      1,
    );
    expect(metrics.captionBottom).toBeLessThanOrEqual(
      metrics.figureBottom + 0.5,
    );

    // The portrait follows the introduction, and the supporting notes come after both.
    expect(metrics.readingOrder, viewport.name).toEqual([0, 1, 2, 3]);
    expect(
      metrics.highlightsTop -
        Math.max(metrics.contentBottom, metrics.figureBottom),
      viewport.name,
    ).toBeCloseTo(metrics.rowGap, 1);
    if (viewport.columns === 1) {
      expect(metrics.figureTop - metrics.contentBottom).toBeCloseTo(
        metrics.rowGap,
        1,
      );
      expect(metrics.noteTop - metrics.highlightsBottom).toBeCloseTo(
        metrics.rowGap,
        1,
      );
    } else {
      expect(metrics.figureTop).toBeCloseTo(metrics.contentTop, 1);
      expect(metrics.figureLeft).toBeGreaterThan(metrics.contentRight);
      expect(metrics.noteTop).toBeCloseTo(metrics.highlightsTop, 1);
      expect(metrics.noteLeft).toBeCloseTo(metrics.figureLeft, 1);
      expect(metrics.noteLeft).toBeGreaterThan(metrics.highlightsRight);
    }
    expect(metrics.imageLeft).toBeGreaterThanOrEqual(-0.5);
    expect(metrics.imageRight).toBeLessThanOrEqual(metrics.viewportWidth + 0.5);
    await expectNoDocumentOverflow(page);

    await page.evaluate(() => {
      document.documentElement.dataset.theme = "dark";
    });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect
      .poll(() =>
        section
          .locator(".about__portrait")
          .evaluate(
            (element) => getComputedStyle(element, "::after").backgroundImage,
          ),
      )
      .toContain("radial-gradient");
    await expectNoDocumentOverflow(page);
  }

  await page.emulateMedia({ reducedMotion: null });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/services.html", { waitUntil: "networkidle" });
  const aboutLink = page.locator('.nav__link[href="/index.html#about"]');
  await expect(aboutLink).toHaveText("O mnie");
  await aboutLink.click();
  await expect(page).toHaveURL(/\/index\.html#about$/);
  const aboutHeading = page.locator("#about .section__title");
  await expect
    .poll(() =>
      aboutHeading.evaluate((element) => document.activeElement === element),
    )
    .toBe(true);
  await expect(aboutHeading).toHaveAttribute("tabindex", "-1");
  await expect(aboutHeading).toHaveAttribute("data-anchor-focus-target", "");
  await expect(page.locator("#about")).not.toHaveAttribute("tabindex", "-1");

  expectCleanDiagnostics(diagnostics);
});
