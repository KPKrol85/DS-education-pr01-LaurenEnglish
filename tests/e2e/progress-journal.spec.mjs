import { expect, test as base } from "@playwright/test";

import { DEFAULT_GOALS, STORAGE_KEY, TRACKS } from "../../js/data/progress.js";
import { PROJECT_DISCLOSURE_COPY } from "../../scripts/shared-shell.mjs";
import {
  collectRuntimeDiagnostics,
  expectCleanDiagnostics,
} from "./helpers/runtime.mjs";

const FROZEN_TIMESTAMP = new Date(2026, 6, 26, 15, 30, 45).getTime();
const TODAY_KEY = "2026-07-26";

const test = base.extend({
  frozenTimestamp: [FROZEN_TIMESTAMP, { option: true }],
});

const freezeDate = (page, frozenTimestamp) =>
  page.addInitScript((timestamp) => {
    const NativeDate = Date;

    class FrozenDate extends NativeDate {
      constructor(...args) {
        super(...(args.length ? args : [timestamp]));
      }

      static now() {
        return timestamp;
      }
    }

    globalThis.Date = FrozenDate;
  }, frozenTimestamp);

const seedProgress = (page, state) =>
  page.evaluate(
    ({ key, value }) => localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: state },
  );

const openJournal = (page) =>
  page.goto("/progress.html", { waitUntil: "domcontentloaded" });

const NARROW_VIEWPORT = { width: 375, height: 812 };
const WIDE_VIEWPORT = { width: 1440, height: 900 };

// The week is in the document once per layout, and only the displayed layout is exposed to users.
const currentWeekDay = (page) =>
  page.locator('[data-progress-week] [aria-current="date"]:visible');

const weekTable = (page) =>
  page.locator("[data-progress-week]").getByRole("table");

// Reads the exposed table through its header cells, so both layouts give the same day-by-area result.
const readWeek = async (page) => {
  await expect(weekTable(page)).toHaveCount(1);
  return weekTable(page).evaluate((table) => {
    const text = (cell) => cell.textContent.replace(/\s+/gu, " ").trim();
    const [head, ...body] = [...table.rows].map((row) => [...row.cells]);
    const scroller = table.parentElement;
    const isByDay = head.length === 4;
    const sessions = {};

    for (const [rowHeader, ...cells] of body) {
      cells.forEach((cell, index) => {
        const headers = [text(rowHeader), text(head[index + 1])];
        const [day, area] = isByDay ? headers : headers.reverse();
        sessions[day] ??= {};
        sessions[day][area] = text(cell);
      });
    }

    return {
      columns: head.map(text),
      rows: body.map(([rowHeader]) => text(rowHeader)),
      columnScopes: [...new Set(head.map((cell) => cell.scope))],
      rowScopes: [...new Set(body.map(([rowHeader]) => rowHeader.scope))],
      overflow: scroller.scrollWidth - scroller.clientWidth,
      sessions,
    };
  });
};

test.beforeEach(async ({ page, frozenTimestamp }) => {
  await freezeDate(page, frozenTimestamp);
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  await page.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
});

test("opens with an illustrative week that ignores the date and stored activity", async ({
  page,
}) => {
  await seedProgress(page, {
    goals: { grammar: 1, speaking: 1, vocab: 1 },
    checkIns: { [TODAY_KEY]: { grammar: true, speaking: true, vocab: true } },
  });
  await openJournal(page);
  await expect(currentWeekDay(page)).toHaveText(["Dzisiaj Nd 26.07"]);

  const planner = page
    .locator(".hero")
    .getByRole("complementary", { name: "Jak działa dziennik?" });
  const days = planner
    .getByRole("list", { name: "Tydzień od poniedziałku do niedzieli" })
    .getByRole("listitem");
  await expect(days).toHaveText(["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"]);
  await expect(
    planner.getByRole("list", { name: "Obszary nauki" }).getByRole("listitem"),
  ).toHaveText(TRACKS.map(({ label }) => label));
  await expect(planner.getByRole("heading", { level: 3 })).toHaveText([
    "Cele tygodnia",
    "Codzienna aktywność",
    "Statystyki i regularność",
  ]);

  // Every day is drawn the same way, so none can read as current, completed, or missed.
  const dayStyles = await days.evaluateAll((items) =>
    items.map((item) =>
      JSON.stringify([
        item.getAttributeNames(),
        item.className,
        getComputedStyle(item).backgroundColor,
        getComputedStyle(item).color,
        getComputedStyle(item, "::after").backgroundImage,
      ]),
    ),
  );
  expect(new Set(dayStyles).size).toBe(1);
  await expect(
    planner.locator("a, button, input, select, [tabindex], [aria-current]"),
  ).toHaveCount(0);
});

test("persists goal and check-in changes while preserving focus and live status", async ({
  page,
}) => {
  await seedProgress(page, {
    goals: { ...DEFAULT_GOALS },
    checkIns: {},
    updatedAt: new Date(FROZEN_TIMESTAMP).toISOString(),
  });
  const diagnostics = collectRuntimeDiagnostics(page);
  await openJournal(page);

  const goal = page.getByLabel("Cel na ten tydzień").first();
  await goal.focus();
  await expect(goal).toBeFocused();
  await goal.selectOption("5");
  await expect(goal).toHaveValue("5");
  await expect(goal).toBeFocused();
  await expect(page.getByRole("status")).toHaveText(
    "Zaktualizowano cel na ten tydzień.",
  );

  const checkIn = page.getByRole("button", {
    name: /Dzisiejsza sesja — Słownictwo/,
  });
  await checkIn.click();
  await expect(checkIn).toHaveAttribute("aria-pressed", "true");
  await expect(checkIn).toBeFocused();
  await expect(page.getByRole("status")).toHaveText(
    "Zaznaczono dzisiejszą sesję.",
  );

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByLabel("Cel na ten tydzień").first()).toHaveValue("5");
  await expect(
    page.getByRole("button", { name: /Dzisiejsza sesja — Słownictwo/ }),
  ).toHaveAttribute("aria-pressed", "true");

  const persisted = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    STORAGE_KEY,
  );
  expect(persisted.goals.vocab).toBe(5);
  expect(persisted.checkIns[TODAY_KEY].vocab).toBe(true);
  expectCleanDiagnostics(diagnostics);
});

test("retains exactly the latest fourteen valid local dates across reload and export", async ({
  page,
}) => {
  const retainedKeys = Array.from({ length: 14 }, (_, offset) => {
    const date = new Date(2026, 6, 26 - offset, 12);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });
  const seededCheckIns = Object.fromEntries(
    retainedKeys.map((key, index) => [
      key,
      { grammar: index % 2 === 0, speaking: true, vocab: false },
    ]),
  );
  Object.assign(seededCheckIns, {
    "2026-07-12": { vocab: true },
    "2026-07-27": { vocab: true },
    "2026-02-29": { vocab: true },
    malformed: { vocab: true },
  });
  await seedProgress(page, {
    goals: { grammar: 4, speaking: 3, vocab: 6 },
    checkIns: seededCheckIns,
    updatedAt: "not-a-contract-value",
  });
  await openJournal(page);

  const goals = page.locator("#cele");
  const note = goals.locator(".section__subtitle + .section__note");
  await expect(page.locator("main .section__note")).toHaveCount(1);
  await expect(note).toHaveText(
    "Dziennik jest działającą funkcjonalnością projektu demonstracyjnego. Możesz korzystać z niego niezależnie od prezentowanej oferty edukacyjnej.",
  );
  await note.scrollIntoViewIfNeeded();
  await expect(note).toBeVisible();
  await expect(goals.locator(".progress-card")).toHaveCount(3);

  const layout = await goals.evaluate((section) => {
    const box = (selector) =>
      section.querySelector(selector).getBoundingClientRect();

    return {
      cardsTop: box(".progress-card").top,
      noteBottom: box(".section__note").bottom,
      noteTop: box(".section__note").top,
      subtitleBottom: box(".section__subtitle").bottom,
    };
  });
  expect(layout.noteTop).toBeGreaterThan(layout.subtitleBottom);
  expect(layout.cardsTop).toBeGreaterThan(layout.noteBottom);
  await expect(page.locator(".progress-tools__note")).toHaveText(
    "Historia aktywności obejmuje ostatnie 14 dni. Eksport nie wysyła danych do żadnego serwera.",
  );

  await page.getByLabel("Cel na ten tydzień").first().selectOption("7");
  const storedKeys = await page.evaluate(
    (key) => Object.keys(JSON.parse(localStorage.getItem(key)).checkIns),
    STORAGE_KEY,
  );
  expect(storedKeys).toEqual(retainedKeys);

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByLabel("Cel na ten tydzień").first()).toHaveValue("7");
  const downloadPromise = page.waitForEvent("download");
  const exportButton = page.getByRole("button", {
    name: "Eksportuj kopię JSON",
  });
  await exportButton.click();
  const download = await downloadPromise;
  const exported = JSON.parse(
    await (
      await import("node:fs/promises")
    ).readFile(await download.path(), "utf8"),
  );

  expect(exported.goals).toEqual({ grammar: 4, speaking: 3, vocab: 7 });
  expect(Object.keys(exported.checkIns)).toEqual(retainedKeys);
  expect(exported.checkIns[retainedKeys.at(-1)]).toEqual({
    grammar: false,
    speaking: true,
    vocab: false,
  });
  expect(new Date(exported.updatedAt).toISOString()).toBe(exported.updatedAt);
  expect(new Date(exported.exportedAt).toISOString()).toBe(exported.exportedAt);
  await expect(exportButton).toBeFocused();
  await expect(page.getByRole("status")).toHaveText(
    "Wyeksportowano dane do pliku JSON.",
  );
});

test.describe("weekly boundary", () => {
  const SUNDAY_KEY = "2026-07-26";
  const MONDAY_KEY = "2026-07-27";

  test.use({ frozenTimestamp: new Date(2026, 6, 27, 12).getTime() });

  test("separates current weekly totals from consecutive activity days", async ({
    page,
  }) => {
    await seedProgress(page, {
      goals: { grammar: 2, speaking: 2, vocab: 3 },
      checkIns: {
        [SUNDAY_KEY]: { grammar: true },
        [MONDAY_KEY]: { vocab: true },
      },
    });
    const diagnostics = collectRuntimeDiagnostics(page);
    await openJournal(page);

    const statistic = (heading) =>
      page.locator("[data-progress-stats] .progress-stat").filter({
        has: page.getByRole("heading", { name: heading, exact: true }),
      });
    const vocabularyTotal = statistic("Słownictwo").locator(".card__text");
    const grammarTotal = statistic("Gramatyka").locator(".card__text");
    const streak = statistic("Seria nauki").locator(".progress-stat__value");

    await expect(currentWeekDay(page)).toHaveText(["Dzisiaj Pn 27.07"]);
    await expect(vocabularyTotal).toHaveText("1 z 3 sesji");
    await expect(grammarTotal).toHaveText("0 z 2 sesji");
    await expect(streak).toHaveText("2 dni");

    const checkIn = page.getByRole("button", {
      name: /Dzisiejsza sesja — Słownictwo/,
    });
    await expect(checkIn).toHaveAttribute("aria-pressed", "true");
    await checkIn.click();
    await expect(checkIn).toHaveAttribute("aria-pressed", "false");
    await expect(vocabularyTotal).toHaveText("0 z 3 sesji");
    await expect(grammarTotal).toHaveText("0 z 2 sesji");
    await expect(streak).toHaveText("0 dni");

    const persisted = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)),
      STORAGE_KEY,
    );
    expect(persisted.checkIns).toEqual({
      [SUNDAY_KEY]: { grammar: true },
      [MONDAY_KEY]: { vocab: false },
    });
    expectCleanDiagnostics(diagnostics);
  });
});

test.describe("weekly sheet", () => {
  // A week that crosses both a month and a year boundary.
  const WEEK = [
    ["Pn", "28.12", "2026-12-28"],
    ["Wt", "29.12", "2026-12-29"],
    ["Śr", "30.12", "2026-12-30"],
    ["Cz", "31.12", "2026-12-31"],
    ["Pt", "01.01", "2027-01-01"],
    ["So", "02.01", "2027-01-02"],
    ["Nd", "03.01", "2027-01-03"],
  ];
  const AREAS = TRACKS.map(({ label }) => label);
  const DONE = "Wykonane";
  const OPEN = "Brak aktywności";

  const dayNames = (todayIndex) =>
    WEEK.map(
      ([label, date], index) =>
        `${index === todayIndex ? "Dzisiaj " : ""}${label} ${date}`,
    );

  const expectedSessions = (checkIns, todayIndex) =>
    Object.fromEntries(
      dayNames(todayIndex).map((name, index) => [
        name,
        Object.fromEntries(
          TRACKS.map(({ id, label }) => [
            label,
            checkIns[WEEK[index][2]]?.[id] ? DONE : OPEN,
          ]),
        ),
      ]),
    );

  const readStorage = (page) =>
    page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);

  test.use({ frozenTimestamp: new Date(2027, 0, 3, 12).getTime() });

  test.beforeEach(() => {
    test.skip(test.info().project.name !== "chromium-desktop");
  });

  for (const [state, checkIns] of [
    ["an empty", {}],
    [
      "a partly completed",
      {
        "2026-12-27": { vocab: true, grammar: true, speaking: true },
        "2026-12-28": { vocab: true, speaking: true },
        "2026-12-31": { grammar: true, vocab: false },
        "2027-01-01": { speaking: true },
      },
    ],
    [
      "a fully completed",
      Object.fromEntries(
        WEEK.map(([, , key]) => [
          key,
          { vocab: true, grammar: true, speaking: true },
        ]),
      ),
    ],
  ]) {
    test(`shows ${state} week with days as rows on narrow screens and as columns on wide ones`, async ({
      page,
    }) => {
      await seedProgress(page, { goals: DEFAULT_GOALS, checkIns });
      await page.setViewportSize(NARROW_VIEWPORT);
      await openJournal(page);
      const stored = await readStorage(page);
      const sessions = expectedSessions(checkIns, 6);
      const byDay = {
        columns: ["Dzień", ...AREAS],
        rows: dayNames(6),
        columnScopes: ["col"],
        rowScopes: ["row"],
        overflow: 0,
        sessions,
      };

      expect(await readWeek(page)).toEqual(byDay);
      await expect(weekTable(page)).toHaveAccessibleName(
        /^28 grudnia 2026\s–\s3 stycznia 2027$/u,
      );

      await page.setViewportSize(WIDE_VIEWPORT);
      expect(await readWeek(page)).toEqual({
        ...byDay,
        columns: ["Obszar", ...dayNames(6)],
        rows: AREAS,
      });

      await page.setViewportSize(NARROW_VIEWPORT);
      expect(await readWeek(page)).toEqual(byDay);
      expect(await readStorage(page)).toBe(stored);
    });
  }

  test("names every possible current weekday and keeps it in view at 375px", async ({
    page,
  }) => {
    await page.setViewportSize(NARROW_VIEWPORT);

    for (const [index, [label, date, key]] of WEEK.entries()) {
      await freezeDate(page, new Date(`${key}T12:00:00`).getTime());
      await openJournal(page);

      const today = currentWeekDay(page);
      await expect(today).toHaveText([`Dzisiaj ${label} ${date}`]);
      await expect(today).toHaveRole("rowheader");
      await expect(
        page.locator("[data-progress-week] td.is-today:visible"),
      ).toHaveCount(TRACKS.length);
      expect(await readWeek(page)).toMatchObject({
        overflow: 0,
        rows: dayNames(index),
      });

      // The complete sheet fits below the sticky header, so no weekday needs scrolling inside it.
      const layout = await page.evaluate(() => {
        const box = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        const sheet = box(".progress-week");
        const current = [
          ...document.querySelectorAll(
            '[data-progress-week] [aria-current="date"]',
          ),
        ]
          .find((element) => element.getClientRects().length)
          .parentElement.getBoundingClientRect();

        return {
          isInside:
            current.left >= sheet.left &&
            current.right <= sheet.right &&
            current.top >= sheet.top &&
            current.bottom <= sheet.bottom,
          sheetHeight: sheet.height,
          visibleHeight: innerHeight - box(".header").height,
        };
      });
      expect(layout.isInside).toBe(true);
      expect(layout.sheetHeight).toBeLessThanOrEqual(layout.visibleHeight);
    }
  });

  test("follows the daily controls in both layouts without changing other sessions", async ({
    page,
  }) => {
    const history = { "2026-12-30": { grammar: true } };
    const withToday = {
      ...history,
      "2027-01-03": { speaking: true },
    };
    const expectWeek = async (checkIns) => {
      for (const viewport of [WIDE_VIEWPORT, NARROW_VIEWPORT]) {
        await page.setViewportSize(viewport);
        expect((await readWeek(page)).sessions).toEqual(
          expectedSessions(checkIns, 6),
        );
      }
    };
    await seedProgress(page, { goals: DEFAULT_GOALS, checkIns: history });
    await openJournal(page);
    await expectWeek(history);

    const toggle = page.getByRole("button", {
      name: /Dzisiejsza sesja — Mówienie/,
    });
    await toggle.click();
    await expectWeek(withToday);
    await expect(toggle).toBeFocused();

    await page.getByLabel("Cel na ten tydzień").last().selectOption("6");
    await expectWeek(withToday);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expectWeek(withToday);

    await toggle.click();
    await expectWeek(history);
  });

  test("tells completed and open sessions apart by shape and stays informational", async ({
    page,
  }) => {
    await seedProgress(page, {
      goals: DEFAULT_GOALS,
      checkIns: { "2027-01-03": { vocab: true } },
    });
    await openJournal(page);
    const week = page.locator("[data-progress-week]");
    await expect(
      week.locator("a, button, input, select, [tabindex], [role]"),
    ).toHaveCount(0);

    const readMarks = () =>
      weekTable(page).evaluate((table) => {
        const describe = (selector) => {
          const mark = table.querySelector(selector);
          const check = getComputedStyle(mark, "::after");
          const { borderTopColor, borderTopStyle } = getComputedStyle(mark);
          return {
            hasCheck: check.content !== "none",
            isOutlined: borderTopStyle === "solid",
            isCheckVisible:
              check.borderBottomColor !==
              getComputedStyle(mark).backgroundColor,
            isHidden: mark.getAttribute("aria-hidden") === "true",
            outline: borderTopColor,
            width: mark.getBoundingClientRect().width,
          };
        };
        return {
          done: describe(".progress-week__marker.is-done"),
          open: describe(".progress-week__marker:not(.is-done)"),
        };
      });

    for (const forcedColors of ["none", "active"]) {
      await page.emulateMedia({ forcedColors });
      const { done, open } = await readMarks();
      expect(done).toMatchObject({
        hasCheck: true,
        isCheckVisible: true,
        isHidden: true,
        isOutlined: true,
      });
      expect(open).toMatchObject({
        hasCheck: false,
        isHidden: true,
        isOutlined: true,
      });
      expect(done.width).toBeGreaterThan(open.width * 2);
    }
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("keeps the journal fallback in place of the week", async ({
      page,
    }) => {
      await openJournal(page);
      await expect(page.locator("[data-progress-week]")).toHaveText(
        "Podsumowanie tygodnia pojawi się, gdy interaktywny dziennik będzie dostępny.",
      );
    });
  });
});

test("reset clears persisted data and restores the initial journal contract", async ({
  page,
}) => {
  await seedProgress(page, {
    goals: { grammar: 6, speaking: 5, vocab: 7 },
    checkIns: { [TODAY_KEY]: { grammar: true, speaking: true, vocab: true } },
  });
  await openJournal(page);

  page.once("dialog", (dialog) => dialog.accept());
  const resetButton = page.getByRole("button", {
    name: "Wyczyść dane dziennika",
  });
  await resetButton.click();
  await expect(resetButton).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("Usunięto dane dziennika.");
  await expect(page.getByLabel("Cel na ten tydzień").first()).toHaveValue(
    String(DEFAULT_GOALS.vocab),
  );
  await expect(
    page.getByRole("button", { name: /Dzisiejsza sesja — Słownictwo/ }),
  ).toHaveAttribute("aria-pressed", "false");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
  ).toBeNull();

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByLabel("Cel na ten tydzień").first()).toHaveValue(
    String(DEFAULT_GOALS.vocab),
  );
  await expect(
    page.getByRole("button", { name: /Dzisiejsza sesja — Słownictwo/ }),
  ).toHaveAttribute("aria-pressed", "false");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
  ).toBeNull();
});

test("recovers from truncated JSON and persists the next check-in across reload", async ({
  page,
}) => {
  await page.evaluate(
    (key) => localStorage.setItem(key, '{"goals":{"vocab":7},"checkIns":'),
    STORAGE_KEY,
  );
  const diagnostics = collectRuntimeDiagnostics(page);
  await openJournal(page);

  for (const [track, goal] of Object.entries(DEFAULT_GOALS)) {
    await expect(
      page.locator(`[data-goal-select][data-track-id="${track}"]`),
    ).toHaveValue(String(goal));
    await expect(
      page.locator(`[data-checkin-toggle][data-track-id="${track}"]`),
    ).toHaveAttribute("aria-pressed", "false");
  }

  const vocabulary = page.getByRole("button", {
    name: /Dzisiejsza sesja — Słownictwo/,
  });
  await vocabulary.click();
  await expect(vocabulary).toHaveAttribute("aria-pressed", "true");
  const persisted = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    STORAGE_KEY,
  );
  expect(persisted.goals).toEqual(DEFAULT_GOALS);
  expect(persisted.checkIns[TODAY_KEY].vocab).toBe(true);

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(vocabulary).toHaveAttribute("aria-pressed", "true");
  expectCleanDiagnostics(diagnostics);
});

test("remains usable with blocked local storage and uses the in-memory fallback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    });
  });
  const diagnostics = collectRuntimeDiagnostics(page);
  await openJournal(page);

  const dialog = page.getByRole("dialog", {
    name: PROJECT_DISCLOSURE_COPY.title,
  });
  await dialog
    .getByRole("button", { name: PROJECT_DISCLOSURE_COPY.dismissLabel })
    .click();
  await expect(dialog).toBeHidden();

  const goal = page.getByLabel("Cel na ten tydzień").first();
  await goal.selectOption("4");
  await expect(goal).toHaveValue("4");
  const checkIn = page.getByRole("button", {
    name: /Dzisiejsza sesja — Słownictwo/,
  });
  await checkIn.click();
  await expect(checkIn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status")).toHaveText(
    "Zaznaczono dzisiejszą sesję.",
  );
  await expect(
    page.getByRole("button", { name: "Eksportuj kopię JSON" }),
  ).toBeEnabled();
  expectCleanDiagnostics(diagnostics);
});
