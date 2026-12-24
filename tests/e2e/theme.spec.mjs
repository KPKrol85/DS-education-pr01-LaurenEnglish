import { expect, test } from "@playwright/test";

import {
  clearRuntimeState,
  collectRuntimeDiagnostics,
  expectCleanDiagnostics,
  expectThemeControls,
  getVisibleThemeToggle,
} from "./helpers/runtime.mjs";

test("isolated context starts with light theme and no stale browser state", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await clearRuntimeState(page);
  await page.reload({ waitUntil: "networkidle" });

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expectThemeControls(page, false);
  const state = await page.evaluate(async () => ({
    theme: localStorage.getItem("theme"),
    sessionKeys: sessionStorage.length,
    cacheNames: "caches" in window ? await caches.keys() : [],
    registrations:
      "serviceWorker" in navigator
        ? (await navigator.serviceWorker.getRegistrations()).length
        : 0,
  }));
  expect(state).toEqual({
    theme: null,
    sessionKeys: 0,
    cacheNames: [],
    registrations: 0,
  });
  expectCleanDiagnostics(diagnostics);
});

test("theme controls synchronize and persisted theme restores", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await clearRuntimeState(page);
  await page.reload({ waitUntil: "networkidle" });

  let visibleToggle = await getVisibleThemeToggle(page);
  const touchTarget = await visibleToggle.boundingBox();
  expect(touchTarget?.width).toBeGreaterThanOrEqual(44);
  expect(touchTarget?.height).toBeGreaterThanOrEqual(44);
  await visibleToggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectThemeControls(page, true);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectThemeControls(page, true);

  visibleToggle = await getVisibleThemeToggle(page);
  await visibleToggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expectThemeControls(page, false);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
    "light",
  );
  expectCleanDiagnostics(diagnostics);
});

test("theme controls stay synchronized when preference writes are rejected", async ({
  page,
}) => {
  const diagnostics = collectRuntimeDiagnostics(page);
  await clearRuntimeState(page);
  await page.evaluate(() => localStorage.setItem("theme", "light"));
  await page.reload({ waitUntil: "networkidle" });

  // The handle belongs to this document, so a reload would invalidate it.
  const rejectedWrites = await page.evaluateHandle(() => {
    const attempts = [];
    const nativeSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "theme") {
        attempts.push(value);
        throw new DOMException("Storage quota exceeded", "QuotaExceededError");
      }
      return nativeSetItem.call(this, key, value);
    };
    return attempts;
  });
  const readPersistedTheme = () =>
    page.evaluate(() => localStorage.getItem("theme"));

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expectThemeControls(page, false);
  expect(await rejectedWrites.jsonValue()).toEqual([]);
  expect(await readPersistedTheme()).toBe("light");

  const visibleToggle = await getVisibleThemeToggle(page);
  await visibleToggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectThemeControls(page, true);
  expect(await rejectedWrites.jsonValue()).toEqual(["dark"]);
  expect(await readPersistedTheme()).toBe("light");

  await visibleToggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expectThemeControls(page, false);
  expect(await rejectedWrites.jsonValue()).toEqual(["dark", "light"]);
  expect(await readPersistedTheme()).toBe("light");
  expectCleanDiagnostics(diagnostics);
});

test("theme icon motion respects reduced-motion preferences", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await clearRuntimeState(page);
  await page.reload({ waitUntil: "networkidle" });

  const visibleToggle = await getVisibleThemeToggle(page);
  const transitionDurations = await visibleToggle
    .locator(".theme-toggle__icon")
    .evaluateAll((icons) =>
      icons.map((icon) => getComputedStyle(icon).transitionDuration),
    );
  expect(transitionDurations).toEqual(["0s", "0s"]);
});
