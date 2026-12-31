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

// Reads the weekly summary as users get it: the streak, then one result per learning area.
const readSummary = (page) =>
  page.locator("[data-progress-stats]").evaluate((summary) => {
    const text = (root, selector) =>
      root.querySelector(selector)?.textContent.trim() ?? null;

    return {
      streak: text(summary, ".progress-summary__streak-value"),
      areas: [...summary.querySelectorAll(".progress-summary__area")].map(
        (area) => {
          const meter = area.querySelector("progress");
          return {
            title: text(area, "h3"),
            detail: text(area, ".progress-summary__detail"),
            percent: text(area, ".progress-summary__percent"),
            meter: meter && [
              meter.getAttribute("aria-label"),
              meter.value,
              meter.max,
            ],
          };
        },
      ),
    };
  });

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
  const note = goals.locator(
    ".section__subtitle + .author-note > .section__note",
  );
  await expect(page.locator("main .section__note")).toHaveCount(1);
  await expect(note).toHaveText(
    "Dziennik jest działającą funkcjonalnością projektu demonstracyjnego. Możesz korzystać z niego niezależnie od prezentowanej oferty edukacyjnej.",
  );
  await note.scrollIntoViewIfNeeded();
  await expect(note).toBeVisible();
  await expect(goals.locator(".progress-setup__area")).toHaveCount(3);

  const layout = await goals.evaluate((section) => {
    const box = (selector) =>
      section.querySelector(selector).getBoundingClientRect();

    return {
      areasTop: box(".progress-setup__area").top,
      noteBottom: box(".section__note").bottom,
      noteTop: box(".section__note").top,
      subtitleBottom: box(".section__subtitle").bottom,
    };
  });
  expect(layout.noteTop).toBeGreaterThan(layout.subtitleBottom);
  expect(layout.areasTop).toBeGreaterThan(layout.noteBottom);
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

    const summary = page.locator("[data-progress-stats]");
    const total = (heading) =>
      summary
        .getByRole("listitem")
        .filter({
          has: page.getByRole("heading", { name: heading, exact: true }),
        })
        .locator(".progress-summary__detail");
    const vocabularyTotal = total("Słownictwo");
    const grammarTotal = total("Gramatyka");
    const streak = summary.locator(
      'h3:text-is("Seria nauki") + .progress-summary__streak-value',
    );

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
    await expect(streak).toHaveText("1 dzień");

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

test.describe("goals and weekly summary", () => {
  // Thursday of the week from 20 to 26 July 2026.
  const [SUNDAY, MONDAY, TUESDAY, WEDNESDAY, THURSDAY] = [
    "2026-07-19",
    "2026-07-20",
    "2026-07-21",
    "2026-07-22",
    "2026-07-23",
  ];
  const ALL = { vocab: true, grammar: true, speaking: true };
  const NO_GOAL = "Brak ustawionego celu";

  const result = (index, completed, goal, percent) => {
    const title = TRACKS[index].label;
    if (goal === 0) {
      return { title, detail: NO_GOAL, percent: null, meter: null };
    }
    const detail = `${completed} z ${goal} sesji`;
    return {
      title,
      detail,
      percent: `${percent}%`,
      meter: [
        `Realizacja celu: ${title}: ${detail}`,
        Math.min(completed, goal),
        goal,
      ],
    };
  };

  test.use({ frozenTimestamp: new Date(2026, 6, 23, 12).getTime() });

  test.beforeEach(() => {
    test.skip(test.info().project.name !== "chromium-desktop");
  });

  for (const { state, goals, checkIns, streak, areas } of [
    {
      state: "areas without goals, even with recorded activity",
      goals: { vocab: 0, grammar: 0, speaking: 0 },
      checkIns: { [WEDNESDAY]: { vocab: true } },
      streak: "1 dzień",
      areas: [
        [1, 0],
        [0, 0],
        [0, 0],
      ],
    },
    {
      state: "goals without activity",
      goals: { vocab: 3, grammar: 2, speaking: 7 },
      checkIns: {},
      streak: "0 dni",
      areas: [
        [0, 3, 0],
        [0, 2, 0],
        [0, 7, 0],
      ],
    },
    {
      state: "partly completed goals",
      goals: { vocab: 3, grammar: 6, speaking: 7 },
      checkIns: {
        [TUESDAY]: { vocab: true, speaking: true },
        [THURSDAY]: ALL,
      },
      streak: "1 dzień",
      areas: [
        [2, 3, 67],
        [1, 6, 17],
        [2, 7, 29],
      ],
    },
    {
      state: "exactly completed goals",
      goals: { vocab: 2, grammar: 1, speaking: 2 },
      checkIns: {
        [WEDNESDAY]: { vocab: true, speaking: true },
        [THURSDAY]: ALL,
      },
      streak: "2 dni",
      areas: [
        [2, 2, 100],
        [1, 1, 100],
        [2, 2, 100],
      ],
    },
    {
      state: "exceeded goals with their actual session counts",
      goals: { vocab: 3, grammar: 1, speaking: 2 },
      checkIns: {
        [SUNDAY]: ALL,
        [MONDAY]: ALL,
        [TUESDAY]: ALL,
        [WEDNESDAY]: ALL,
        [THURSDAY]: ALL,
      },
      streak: "5 dni",
      areas: [
        [4, 3, 100],
        [4, 1, 100],
        [4, 2, 100],
      ],
    },
    {
      state: "a different state in every area",
      goals: { vocab: 3, grammar: 0, speaking: 4 },
      checkIns: {
        [MONDAY]: { vocab: true, grammar: true },
        [TUESDAY]: { vocab: true },
        [WEDNESDAY]: { vocab: true, speaking: true },
        [THURSDAY]: { vocab: true },
      },
      streak: "4 dni",
      areas: [
        [4, 3, 100],
        [1, 0],
        [1, 4, 25],
      ],
    },
  ]) {
    test(`summarizes ${state} once`, async ({ page }) => {
      await seedProgress(page, { goals, checkIns });
      await openJournal(page);

      expect(await readSummary(page)).toEqual({
        streak,
        areas: areas.map((area, index) => result(index, ...area)),
      });

      // Results have one home: the setup repeats neither the meters nor the totals.
      const configured = Object.values(goals).filter(Boolean).length;
      await expect(page.getByRole("progressbar")).toHaveCount(configured);
      const setup = page.locator("[data-progress-tracks]");
      await expect(setup.getByRole("progressbar")).toHaveCount(0);
      await expect(setup).not.toContainText(/W tym tygodniu|\d z \d|%/u);
      await expect(setup).not.toContainText(NO_GOAL);
    });
  }

  test("offers each area as a goal followed by today's session", async ({
    page,
  }) => {
    await seedProgress(page, {
      goals: { vocab: 5, grammar: 0, speaking: 1 },
      checkIns: { [THURSDAY]: { grammar: true } },
    });
    await openJournal(page);

    const areas = page.locator("[data-progress-tracks]").getByRole("article");
    await expect(areas).toHaveCount(TRACKS.length);
    for (const [index, { id, label, description }] of TRACKS.entries()) {
      const area = areas.nth(index);
      const done = id === "grammar";
      const goal = area.getByRole("combobox", { name: "Cel na ten tydzień" });
      const toggle = area.getByRole("button", {
        name: `Dzisiejsza sesja — ${label}: ${done ? "Wykonane" : "Do zrobienia"}`,
        exact: true,
        pressed: done,
      });

      await expect(area.getByRole("heading", { level: 3 })).toHaveText(label);
      await expect(area).toContainText(description);
      await expect(goal.getByRole("option")).toHaveText([
        "Brak celu",
        "1 sesja",
        "2 sesje",
        "3 sesje",
        "4 sesje",
        "5 sesji",
        "6 sesji",
        "7 sesji",
      ]);
      await expect(goal).toHaveValue(["5", "0", "1"][index]);
      await expect(toggle).toHaveText(done ? /✓\s*Wykonane/u : "Do zrobienia");

      await goal.focus();
      await page.keyboard.press("Tab");
      await expect(toggle).toBeFocused();
    }

    await expect(
      page
        .locator("[data-progress-stats]")
        .locator("a, button, input, select, [tabindex]"),
    ).toHaveCount(0);
  });

  test("updates the week and the summary from the setup and back", async ({
    page,
  }) => {
    const history = {
      [TUESDAY]: { vocab: true },
      [WEDNESDAY]: { vocab: true, grammar: true },
    };
    await seedProgress(page, {
      goals: { vocab: 2, grammar: 2, speaking: 2 },
      checkIns: history,
    });
    await openJournal(page);

    const readCheckIns = () =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).checkIns,
        STORAGE_KEY,
      );
    const today = async () =>
      (await readWeek(page)).sessions["Dzisiaj Cz 23.07"];
    const goal = page.getByLabel("Cel na ten tydzień").first();
    const toggle = page.getByRole("button", {
      name: /Dzisiejsza sesja — Słownictwo/,
    });
    const status = page.getByRole("status");
    const others = [result(1, 1, 2, 50), result(2, 0, 2, 0)];

    await goal.selectOption("0");
    await expect(status).toHaveText("Zaktualizowano cel na ten tydzień.");
    expect((await readSummary(page)).areas).toEqual([
      result(0, 2, 0),
      ...others,
    ]);

    await goal.focus();
    await goal.selectOption("5");
    await expect(goal).toBeFocused();
    expect(await readSummary(page)).toEqual({
      streak: "2 dni",
      areas: [result(0, 2, 5, 40), ...others],
    });
    expect(await readCheckIns()).toEqual(history);

    await toggle.click();
    await expect(toggle).toBeFocused();
    await expect(status).toHaveText("Zaznaczono dzisiejszą sesję.");
    const completed = {
      streak: "3 dni",
      areas: [result(0, 3, 5, 60), ...others],
    };
    expect(await readSummary(page)).toEqual(completed);
    expect((await today()).Słownictwo).toBe("Wykonane");

    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await readSummary(page)).toEqual(completed);

    await toggle.click();
    await expect(toggle).toBeFocused();
    await expect(status).toHaveText("Cofnięto dzisiejszą sesję.");
    expect(await readSummary(page)).toEqual({
      streak: "2 dni",
      areas: [result(0, 2, 5, 40), ...others],
    });
    expect((await today()).Słownictwo).toBe("Brak aktywności");
    expect(await readCheckIns()).toEqual({
      ...history,
      [THURSDAY]: { vocab: false },
    });
  });

  test("keeps the streak that ended yesterday until today's first session", async ({
    page,
  }) => {
    const STANDARD_NOTE = "Kolejne dni z przynajmniej jedną wykonaną sesją.";
    const AWAITING_NOTE = "Zaznacz dzisiejszą sesję, aby kontynuować serię.";
    // Five active days in a row reach into the previous week, after a day without a completed session.
    const retained = {
      "2026-07-10": ALL,
      "2026-07-16": ALL,
      "2026-07-17": { vocab: false },
      "2026-07-18": { speaking: true },
      [SUNDAY]: ALL,
      [MONDAY]: { vocab: true, grammar: true },
      [TUESDAY]: { vocab: true },
      [WEDNESDAY]: { vocab: true },
    };
    await seedProgress(page, {
      goals: { vocab: 3, grammar: 2, speaking: 2 },
      checkIns: { "2026-07-09": ALL, ...retained },
    });
    const diagnostics = collectRuntimeDiagnostics(page);
    await openJournal(page);

    const summary = page.locator("[data-progress-stats]");
    const note = summary.locator(".progress-summary__streak-note");
    const status = page.getByRole("status");
    const toggle = (area) =>
      page.getByRole("button", { name: `Dzisiejsza sesja — ${area}` });
    const expectSummary = async (streak, noteText, areas) => {
      await expect(note).toHaveText(noteText);
      expect(await readSummary(page)).toEqual({
        streak,
        areas: areas.map((area, index) => result(index, ...area)),
      });
    };
    const readCheckIns = () =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).checkIns,
        STORAGE_KEY,
      );

    await expectSummary("5 dni", AWAITING_NOTE, [
      [3, 3, 100],
      [1, 2, 50],
      [0, 2, 0],
    ]);
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(note).toBeVisible();
      const overflow = await note.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const edge = element
          .closest("[data-progress-stats]")
          .getBoundingClientRect();
        return Math.max(
          element.scrollWidth - element.clientWidth,
          edge.left - box.left,
          box.right - edge.right,
        );
      });
      expect(overflow, `${width}px`).toBeLessThanOrEqual(1);
    }

    // Goals do not affect the streak, and saving them keeps the latest fourteen days.
    const goal = page.getByLabel("Cel na ten tydzień").first();
    await goal.selectOption("5");
    await expect(status).toHaveText("Zaktualizowano cel na ten tydzień.");
    const beforeToday = [
      [3, 5, 60],
      [1, 2, 50],
      [0, 2, 0],
    ];
    await expectSummary("5 dni", AWAITING_NOTE, beforeToday);
    expect(await readCheckIns()).toEqual(retained);

    await toggle("Słownictwo").click();
    await expect(toggle("Słownictwo")).toBeFocused();
    await expect(status).toHaveText("Zaznaczono dzisiejszą sesję.");
    await expectSummary("6 dni", STANDARD_NOTE, [
      [4, 5, 80],
      [1, 2, 50],
      [0, 2, 0],
    ]);

    await toggle("Gramatyka").click();
    await expectSummary("6 dni", STANDARD_NOTE, [
      [4, 5, 80],
      [2, 2, 100],
      [0, 2, 0],
    ]);

    await toggle("Słownictwo").click();
    const oneSessionLeft = [
      [3, 5, 60],
      [2, 2, 100],
      [0, 2, 0],
    ];
    await expectSummary("6 dni", STANDARD_NOTE, oneSessionLeft);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expectSummary("6 dni", STANDARD_NOTE, oneSessionLeft);

    await toggle("Gramatyka").click();
    await expect(toggle("Gramatyka")).toBeFocused();
    await expect(status).toHaveText("Cofnięto dzisiejszą sesję.");
    await expectSummary("5 dni", AWAITING_NOTE, beforeToday);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expectSummary("5 dni", AWAITING_NOTE, beforeToday);
    expect(await readCheckIns()).toEqual({
      ...retained,
      [THURSDAY]: { vocab: false, grammar: false },
    });

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Wyczyść dane dziennika" }).click();
    await expectSummary("0 dni", STANDARD_NOTE, [
      [0, DEFAULT_GOALS.vocab, 0],
      [0, DEFAULT_GOALS.grammar, 0],
      [0, DEFAULT_GOALS.speaking, 0],
    ]);

    // Older activity still counts towards the week, but no longer forms a current streak.
    await seedProgress(page, {
      goals: { vocab: 2, grammar: 2, speaking: 2 },
      checkIns: { [MONDAY]: ALL, [TUESDAY]: ALL },
    });
    await openJournal(page);
    await expectSummary("0 dni", STANDARD_NOTE, [
      [2, 2, 100],
      [2, 2, 100],
      [2, 2, 100],
    ]);
    expectCleanDiagnostics(diagnostics);
  });

  test("keeps the week as the only raised sheet and the streak as the summary's accent", async ({
    page,
  }) => {
    await seedProgress(page, {
      goals: DEFAULT_GOALS,
      checkIns: { [THURSDAY]: { vocab: true } },
    });

    for (const viewport of [NARROW_VIEWPORT, WIDE_VIEWPORT]) {
      await page.setViewportSize(viewport);
      await openJournal(page);
      const view = await page.evaluate(() => {
        const all = (selector) => [...document.querySelectorAll(selector)];
        const height = (selector) =>
          document.querySelector(selector).getBoundingClientRect().height;
        const size = (element) =>
          Number.parseFloat(getComputedStyle(element).fontSize);
        const accent = document.querySelector(
          ".progress-summary__streak-value",
        );

        return {
          raised: all("#progress-root .container *")
            .filter((element) => getComputedStyle(element).boxShadow !== "none")
            .filter((element) => !element.closest("table"))
            .map((element) => element.className),
          accent: size(accent),
          others: Math.max(
            ...all("#statystyki :is(h2, h3, p)")
              .filter((element) => element !== accent)
              .map(size),
          ),
          week: height(".progress-week"),
          summary: height("[data-progress-stats]"),
        };
      });

      expect(view.raised).toEqual(["progress-week"]);
      expect(view.accent).toBeGreaterThan(view.others * 1.25);
      expect(view.summary).toBeLessThan(view.week);
    }
  });

  test("fits narrow screens, enlarged text, and forced colors", async ({
    page,
  }) => {
    await seedProgress(page, {
      goals: { vocab: 3, grammar: 0, speaking: 4 },
      checkIns: { [THURSDAY]: ALL },
    });
    await openJournal(page);

    for (const [width, fontSize] of [
      [320, "100%"],
      [768, "100%"],
      [320, "200%"],
      [1440, "200%"],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const problems = await page.evaluate((size) => {
        document.documentElement.style.fontSize = size;
        const parts = "h3, p, label, select, button, progress";
        return ["[data-progress-tracks]", "[data-progress-stats]"].flatMap(
          (selector) => {
            const root = document.querySelector(selector);
            const edge = root.getBoundingClientRect();
            return [...root.querySelectorAll(parts)]
              .filter((element) => {
                const box = element.getBoundingClientRect();
                const isControl = element.matches("select, button");
                return (
                  box.left < edge.left - 1 ||
                  box.right > edge.right + 1 ||
                  (isControl && box.height < 44) ||
                  (!element.matches("select, progress") &&
                    element.scrollWidth > element.clientWidth + 1)
                );
              })
              .map((element) => element.outerHTML);
          },
        );
      }, fontSize);
      expect(problems, `${width}px at ${fontSize}`).toEqual([]);
    }

    await page.emulateMedia({ forcedColors: "active" });
    await expect(page.getByRole("progressbar").first()).toHaveCSS(
      "forced-color-adjust",
      "none",
    );
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("keeps the fallbacks in place of the goals and the summary", async ({
      page,
    }) => {
      await openJournal(page);
      await expect(page.locator("[data-progress-tracks]")).toHaveText(
        "Interaktywny dziennik celów jest obecnie niedostępny. Nadal możesz skorzystać z pozostałych materiałów i informacji na stronie.",
      );
      await expect(page.locator("[data-progress-stats]")).toHaveText(
        "Statystyki pojawią się, gdy interaktywny dziennik będzie dostępny.",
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

test("confirms export and reset beside their buttons until the next journal action", async ({
  page,
}) => {
  const EXPORTED = "Wyeksportowano dane do pliku JSON.";
  const REMOVED = "Usunięto dane dziennika.";
  const GOAL_UPDATED = "Zaktualizowano cel na ten tydzień.";
  const seeded = {
    goals: { grammar: 6, speaking: 5, vocab: 7 },
    checkIns: { [TODAY_KEY]: { grammar: true } },
  };
  const diagnostics = collectRuntimeDiagnostics(page);

  const status = page.getByRole("status");
  const actions = page.locator(".cta-panel--tools .cta-panel__actions");
  const exportButton = actions.getByRole("button", {
    name: "Eksportuj kopię JSON",
  });
  const resetButton = actions.getByRole("button", {
    name: "Wyczyść dane dziennika",
  });
  const goal = page.getByLabel("Cel na ten tydzień").first();
  const session = page.getByRole("button", {
    name: /Dzisiejsza sesja — Słownictwo/,
  });

  // Every text written to the live region is one announcement.
  const recordAnnouncements = () =>
    status.evaluate((region) => {
      globalThis.announcements = [];
      new MutationObserver(() => {
        if (region.textContent) {
          globalThis.announcements.push(region.textContent);
        }
      }).observe(region, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    });
  const readAnnouncements = () => page.evaluate(() => globalThis.announcements);
  const readStored = () =>
    page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  // Measured within the panel, because the sticky header above changes its height while scrolling.
  const readPosition = (button) =>
    button.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const panel = element.closest(".cta-panel").getBoundingClientRect();
      return {
        left: Math.round(box.left - panel.left),
        top: Math.round(box.top - panel.top),
      };
    });

  const expectHiddenStatus = async (message) => {
    await expect(status).toHaveText(message);
    await expect(status).toHaveCSS("clip-path", "inset(50%)");
    await expect(status).toHaveCSS("width", "1px");
  };
  const expectConfirmation = async (message, button) => {
    await expect(status).toHaveText(message);
    await expect(status).toHaveAttribute("aria-live", "polite");
    await expect(status).toBeInViewport({ ratio: 1 });
    await expect(status).toHaveCSS("clip-path", "none");
    await expect(page.getByText(message, { exact: true })).toHaveCount(1);
    await expect(button).toBeFocused();

    const layout = await status.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const area = element.parentElement.getBoundingClientRect();
      const buttons = [...element.parentElement.querySelectorAll("button")];
      return {
        gap:
          box.top -
          Math.max(
            ...buttons.map((item) => item.getBoundingClientRect().bottom),
          ),
        overflow: Math.max(
          element.scrollWidth - element.clientWidth,
          area.left - box.left,
          box.right - area.right,
          box.bottom - area.bottom,
        ),
      };
    });
    expect(layout.gap).toBeGreaterThan(0);
    expect(layout.gap).toBeLessThanOrEqual(16);
    expect(layout.overflow).toBeLessThanOrEqual(1);
  };

  const exportWithKeyboard = async () => {
    const downloadPromise = page.waitForEvent("download");
    await exportButton.press("Enter");
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`postepy-${TODAY_KEY}.json`);
    return JSON.parse(
      await (
        await import("node:fs/promises")
      ).readFile(await download.path(), "utf8"),
    );
  };
  const reset = async (answer) => {
    page.once("dialog", (dialog) => dialog[answer]());
    await resetButton.press("Enter");
  };

  for (const viewport of [NARROW_VIEWPORT, WIDE_VIEWPORT]) {
    await page.setViewportSize(viewport);
    await seedProgress(page, seeded);
    await openJournal(page);
    await expect(exportButton).toBeEnabled();
    await expectHiddenStatus("");
    await recordAnnouncements();

    // Late fonts change the height of the panel text, so positions are compared once they are in use.
    await page.evaluate(() => document.fonts.ready);
    await actions.scrollIntoViewIfNeeded();
    await exportButton.focus();
    const exportPosition = await readPosition(exportButton);
    expect(await exportWithKeyboard()).toMatchObject(seeded);
    await expectConfirmation(EXPORTED, exportButton);
    expect(await readPosition(exportButton)).toEqual(exportPosition);

    await reset("dismiss");
    await expectHiddenStatus("");
    await expect(resetButton).toBeFocused();
    expect(JSON.parse(await readStored())).toMatchObject(seeded);

    const resetPosition = await readPosition(resetButton);
    await reset("accept");
    await expectConfirmation(REMOVED, resetButton);
    expect(await readPosition(resetButton)).toEqual(resetPosition);
    expect(await readStored()).toBeNull();
    expect(await readAnnouncements()).toEqual([EXPORTED, REMOVED]);
  }

  // Another result replaces the previous one, and a repeated result is announced once more.
  await exportWithKeyboard();
  await expectConfirmation(EXPORTED, exportButton);
  await exportWithKeyboard();
  await expect.poll(readAnnouncements).toHaveLength(4);
  await expectConfirmation(EXPORTED, exportButton);
  expect(await readAnnouncements()).toEqual([
    EXPORTED,
    REMOVED,
    EXPORTED,
    EXPORTED,
  ]);

  // Goal and session changes clear the confirmation; their own messages stay hidden and temporary.
  await goal.selectOption("4");
  await expectHiddenStatus(GOAL_UPDATED);
  await exportWithKeyboard();
  await expectConfirmation(EXPORTED, exportButton);
  await session.click();
  await expectHiddenStatus("Zaznaczono dzisiejszą sesję.");
  await exportWithKeyboard();
  await session.click();
  await expectHiddenStatus("Cofnięto dzisiejszą sesję.");
  await expectHiddenStatus("");

  // The timer of an earlier hidden message must not clear a later confirmation.
  await goal.selectOption("5");
  await expectHiddenStatus(GOAL_UPDATED);
  await exportWithKeyboard();
  await page.waitForTimeout(3000);
  await expectConfirmation(EXPORTED, exportButton);

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(exportButton).toBeEnabled();
  await expectHiddenStatus("");
  expectCleanDiagnostics(diagnostics);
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

test("warns once while changes cannot be kept in the browser and clears after a successful save", async ({
  page,
}) => {
  const WARNING =
    "Nie udało się zapisać zmian w przeglądarce. Zmiany są dostępne tylko do czasu odświeżenia lub zamknięcia strony. Aby je zachować, skorzystaj z opcji „Eksportuj kopię JSON”.";
  const EXPORTED = "Wyeksportowano dane do pliku JSON.";
  const REMOVED = "Usunięto dane dziennika.";
  const NOT_REMOVED =
    "Wyczyszczono bieżący dziennik, ale nie udało się usunąć danych z przeglądarki. Po odświeżeniu strony mogą pojawić się ponownie.";
  const GOAL_UPDATED = "Zaktualizowano cel na ten tydzień.";
  const SESSION_MARKED = "Zaznaczono dzisiejszą sesję.";
  const YESTERDAY_KEY = "2026-07-25";
  const OLDEST_KEPT_KEY = "2026-07-13";
  const seeded = {
    goals: { grammar: 2, speaking: 2, vocab: 3 },
    checkIns: {
      "2026-07-12": { vocab: true },
      [OLDEST_KEPT_KEY]: { vocab: true },
      [YESTERDAY_KEY]: { vocab: true },
    },
  };

  // The simulated failure is kept in sessionStorage, so it also applies while the page loads again.
  const FAILURE_KEY = "storage-failure";
  await page.addInitScript((failureKey) => {
    const nativeStorage = globalThis.localStorage;
    const { setItem, removeItem } = Storage.prototype;
    const failure = () => sessionStorage.getItem(failureKey);

    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        if (failure() === "unavailable") {
          throw new DOMException("Storage blocked", "SecurityError");
        }
        return nativeStorage;
      },
    });
    Storage.prototype.setItem = function (...args) {
      if (this === nativeStorage && failure()) {
        throw new DOMException("Storage full", "QuotaExceededError");
      }
      return setItem.apply(this, args);
    };
    Storage.prototype.removeItem = function (...args) {
      if (this === nativeStorage && failure() === "read-only") {
        throw new DOMException("Storage locked", "SecurityError");
      }
      return removeItem.apply(this, args);
    };
  }, FAILURE_KEY);
  const failStorage = (failure) =>
    page.evaluate(
      ([key, value]) => sessionStorage.setItem(key, value),
      [FAILURE_KEY, failure],
    );
  const restoreStorage = () =>
    page.evaluate((key) => sessionStorage.removeItem(key), FAILURE_KEY);
  const readStored = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);

  const diagnostics = collectRuntimeDiagnostics(page);
  const warning = page.locator("#cele").getByRole("alert");
  const status = page.getByRole("status");
  const goal = page.getByLabel("Cel na ten tydzień").first();
  const session = (area) =>
    page.getByRole("button", { name: `Dzisiejsza sesja — ${area}` });
  const exportButton = page.getByRole("button", {
    name: "Eksportuj kopię JSON",
  });
  const resetButton = page.getByRole("button", {
    name: "Wyczyść dane dziennika",
  });

  // Every text written to a live region is one announcement.
  const recordAnnouncements = () =>
    page.evaluate(() => {
      globalThis.announcements = { alert: [], status: [] };
      for (const role of ["alert", "status"]) {
        const region = document.querySelector(`#progress-root [role=${role}]`);
        new MutationObserver(() => {
          if (region.textContent) {
            globalThis.announcements[role].push(region.textContent);
          }
        }).observe(region, {
          characterData: true,
          childList: true,
          subtree: true,
        });
      }
    });
  const readAnnouncements = (role) =>
    page.evaluate((name) => globalThis.announcements[name], role);

  // The region is always exposed to assistive technologies, but takes no space until it has a message. Offsets
  // ignore the reveal transform of the section header.
  const expectNoWarning = async () => {
    await expect(warning).toHaveCount(1);
    await expect(warning).toHaveText("");
    await expect(warning).toBeHidden();
    const gap = await page.locator("#cele").evaluate((section) => {
      const header = section.querySelector(".section__header");
      const controls = section.querySelector("[data-progress-tracks]");
      return (
        controls.offsetTop -
        (header.offsetTop + header.offsetHeight) -
        Number.parseFloat(getComputedStyle(header).marginBottom)
      );
    });
    expect(Math.abs(gap)).toBeLessThanOrEqual(1);
  };
  const expectWarning = async (announcementCount) => {
    await expect(warning).toHaveText(WARNING);
    await expect(warning).toBeVisible();
    await expect(page.getByText(WARNING, { exact: true })).toHaveCount(1);
    expect(await readAnnouncements("alert")).toEqual(
      Array(announcementCount).fill(WARNING),
    );

    const layout = await warning.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const area = element.parentElement.getBoundingClientRect();
      const root = document.documentElement;
      const header = element.previousElementSibling;
      const controls = element.nextElementSibling;
      return {
        above: element.offsetTop - (header.offsetTop + header.offsetHeight),
        below: controls.offsetTop - (element.offsetTop + element.offsetHeight),
        overflow: Math.max(
          element.scrollWidth - element.clientWidth,
          area.left - box.left,
          box.right - area.right,
          root.scrollWidth - root.clientWidth,
        ),
      };
    });
    expect(layout.above).toBeGreaterThan(0);
    expect(layout.below).toBeGreaterThan(0);
    expect(layout.overflow).toBeLessThanOrEqual(1);
  };

  const exportJournal = async () => {
    const downloadPromise = page.waitForEvent("download");
    await exportButton.press("Enter");
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`postepy-${TODAY_KEY}.json`);
    return JSON.parse(
      await (
        await import("node:fs/promises")
      ).readFile(await download.path(), "utf8"),
    );
  };
  const reset = async (answer) => {
    page.once("dialog", (dialog) => dialog[answer]());
    await resetButton.press("Enter");
  };

  // The longer message stays below the buttons and inside the panel, and the used button keeps the focus.
  const expectFailedRemoval = async (announcementCount) => {
    await expect(status).toHaveText(NOT_REMOVED);
    await expect(status).toBeVisible();
    await expect(status).toHaveCSS("clip-path", "none");
    await expect(page.getByText(REMOVED, { exact: true })).toHaveCount(0);
    await expect(resetButton).toBeFocused();
    expect(
      (await readAnnouncements("status")).filter(
        (message) => message === NOT_REMOVED,
      ),
    ).toHaveLength(announcementCount);

    const layout = await status.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const area = element.parentElement.getBoundingClientRect();
      const panel = element.closest(".cta-panel").getBoundingClientRect();
      const buttons = [...element.parentElement.querySelectorAll("button")];
      const root = document.documentElement;
      return {
        gap:
          box.top -
          Math.max(
            ...buttons.map((item) => item.getBoundingClientRect().bottom),
          ),
        overflow: Math.max(
          element.scrollWidth - element.clientWidth,
          element.scrollHeight - element.clientHeight,
          area.left - box.left,
          box.right - area.right,
          box.bottom - area.bottom,
          box.bottom - panel.bottom,
          root.scrollWidth - root.clientWidth,
        ),
      };
    });
    expect(layout.gap).toBeGreaterThan(0);
    expect(layout.gap).toBeLessThanOrEqual(16);
    expect(layout.overflow).toBeLessThanOrEqual(1);
  };

  // Working storage: no warning on load or after a change.
  await page.setViewportSize(NARROW_VIEWPORT);
  await seedProgress(page, seeded);
  await openJournal(page);
  await expect(exportButton).toBeEnabled();
  await recordAnnouncements();
  await expectNoWarning();
  await goal.selectOption("4");
  await expect(status).toHaveText(GOAL_UPDATED);
  await expectNoWarning();
  const lastSaved = await readStored();
  expect(lastSaved.goals.vocab).toBe(4);

  // Rejected writes: one announced warning, while the journal keeps working with the current entries.
  await failStorage("quota");
  await goal.focus();
  await goal.selectOption("5");
  await expectWarning(1);
  await expect(goal).toHaveValue("5");
  await expect(goal).toBeFocused();
  await expect(status).toHaveText(GOAL_UPDATED);
  await session("Słownictwo").click();
  await expect(session("Słownictwo")).toHaveAttribute("aria-pressed", "true");
  await expect(session("Słownictwo")).toBeFocused();
  await expect(status).toHaveText(SESSION_MARKED);
  await session("Gramatyka").click();
  await expectWarning(1);
  const currentSummary = await readSummary(page);
  expect(currentSummary.streak).toBe("2 dni");
  expect(currentSummary.areas.map(({ detail }) => detail)).toEqual([
    "2 z 5 sesji",
    "1 z 2 sesji",
    "0 z 2 sesji",
  ]);
  expect(currentSummary.areas[0].percent).toBe("40%");
  expect(await readStored()).toEqual(lastSaved);

  // Neither an export nor a cancelled reset saves anything, and the timer of the hidden messages passes by.
  const current = {
    goals: { ...seeded.goals, vocab: 5 },
    checkIns: {
      [OLDEST_KEPT_KEY]: { vocab: true },
      [YESTERDAY_KEY]: { vocab: true },
      [TODAY_KEY]: { vocab: true, grammar: true },
    },
  };
  await expect(status).toHaveText("");
  const { updatedAt, exportedAt, ...exported } = await exportJournal();
  expect(exported).toEqual(current);
  expect([updatedAt, exportedAt]).toEqual(
    Array(2).fill(new Date(FROZEN_TIMESTAMP).toISOString()),
  );
  await expect(status).toHaveText(EXPORTED);
  await expect(status).toBeVisible();
  await expect(exportButton).toBeFocused();
  await expectWarning(1);
  await reset("dismiss");
  await expect(status).toHaveText("");
  await expectWarning(1);
  expect(await readSummary(page)).toEqual(currentSummary);

  // The next successful write clears the warning and saves everything entered in the meantime.
  await page.setViewportSize(WIDE_VIEWPORT);
  await expectWarning(1);
  await restoreStorage();
  await session("Mówienie").click();
  await expectNoWarning();
  await expect(status).toHaveText(SESSION_MARKED);
  current.checkIns[TODAY_KEY].speaking = true;
  expect(await readStored()).toEqual({ ...current, updatedAt });

  // A new failure is announced again, and a reset that removes the stored data ends it.
  await failStorage("quota");
  await goal.selectOption("6");
  await expectWarning(2);
  await reset("accept");
  await expectNoWarning();
  await expect(status).toHaveText(REMOVED);
  await expect(goal).toHaveValue(String(DEFAULT_GOALS.vocab));
  expect(await readStored()).toBeNull();

  // A reset that cannot remove the stored data says so beside its button and warns by itself. Repeating it
  // confirms the result again, but does not repeat the warning.
  await restoreStorage();
  await goal.selectOption("7");
  await expectNoWarning();
  await failStorage("read-only");
  await reset("accept");
  await expectWarning(3);
  await expectFailedRemoval(1);
  await expect(goal).toHaveValue(String(DEFAULT_GOALS.vocab));
  expect((await readStored()).goals.vocab).toBe(7);
  await page.setViewportSize(NARROW_VIEWPORT);
  await reset("accept");
  await expectFailedRemoval(2);
  await expectWarning(3);

  // The stored data returns after a reload, which starts without a warning.
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(goal).toHaveValue("7");
  await expectNoWarning();

  // Storage that is unavailable from the start: the warning waits for the first change.
  await failStorage("unavailable");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page
    .getByRole("dialog", { name: PROJECT_DISCLOSURE_COPY.title })
    .getByRole("button", { name: PROJECT_DISCLOSURE_COPY.dismissLabel })
    .click();
  await expect(goal).toHaveValue(String(DEFAULT_GOALS.vocab));
  await recordAnnouncements();
  await expectNoWarning();
  await session("Słownictwo").click();
  await expectWarning(1);
  await expect(session("Słownictwo")).toHaveAttribute("aria-pressed", "true");
  expect((await exportJournal()).checkIns).toEqual({
    [TODAY_KEY]: { vocab: true },
  });
  await reset("accept");
  await expectWarning(1);
  await expectFailedRemoval(1);
  await expect(session("Słownictwo")).toHaveAttribute("aria-pressed", "false");
  expectCleanDiagnostics(diagnostics);
});
