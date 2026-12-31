import { TRACKS, WEEKDAY_LABELS, WEEKLY_GOAL_VALUES } from "../data/progress.js";
import { getPolishPlural } from "../modules/polishPlural.js";
import {
  exportProgressState,
  loadProgressState,
  resetProgressState,
  saveProgressState,
} from "../state/storage.js";

const MAX_STREAK_DAYS = 60;

const toLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatShortDate = (date) =>
  date.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit" });

const formatWeekRange = (weekDates) =>
  new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatRange(weekDates[0], weekDates.at(-1));

const getWeekStart = (date) => {
  const start = new Date(date);
  const day = start.getDay();
  const diff = (day + 6) % 7;
  start.setDate(start.getDate() - diff);
  start.setHours(0, 0, 0, 0);
  return start;
};

const getWeekDates = (date) => {
  const start = getWeekStart(date);
  return Array.from({ length: 7 }, (_, index) => {
    const next = new Date(start);
    next.setDate(start.getDate() + index);
    return next;
  });
};

const countWeekCheckIns = (checkIns, weekDates, trackId) =>
  weekDates.reduce((total, date) => {
    const key = toLocalDateKey(date);
    return total + (checkIns[key]?.[trackId] ? 1 : 0);
  }, 0);

const hasAnyActivity = (checkIns, dateKey) => {
  const entry = checkIns[dateKey];
  if (!entry) return false;
  return Object.values(entry).some(Boolean);
};

const calculateStreak = (checkIns) => {
  let streak = 0;
  const today = new Date();
  for (let offset = 0; offset < MAX_STREAK_DAYS; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = toLocalDateKey(date);
    if (!hasAnyActivity(checkIns, key)) break;
    streak += 1;
  }
  return streak;
};

const formatSessionCount = (value) =>
  `${value} ${getPolishPlural(value, "sesja", "sesje", "sesji")}`;

const formatStreak = (value) =>
  `${value} ${getPolishPlural(value, "dzień", "dni", "dni")}`;

const formatCompletedGoal = (completed, goal) =>
  goal > 0 ? `${completed} z ${goal} sesji` : "Brak ustawionego celu";

const buildGoalOptions = (selected) =>
  WEEKLY_GOAL_VALUES
    .map((value) => {
      const label = value === 0 ? "Brak celu" : formatSessionCount(value);
      return `<option value="${value}" ${value === selected ? "selected" : ""}>${label}</option>`;
    })
    .join("");

const renderProgressMeter = ({ completed, goal, label }) => {
  if (goal <= 0) {
    return `<div class="progress-meter is-empty" role="img" aria-label="${label}: Brak ustawionego celu"></div>`;
  }

  const value = Math.min(completed, goal);
  return `<progress class="progress-meter" value="${value}" max="${goal}" aria-label="${label}: ${formatCompletedGoal(completed, goal)}"></progress>`;
};

const renderTracks = ({ weeklyTracks, checkIns, todayKey }) =>
  weeklyTracks.map(({ track, goal, weekCount }) => {
    const todayDone = checkIns[todayKey]?.[track.id] === true;
    const progressText =
      goal > 0
        ? `W tym tygodniu: ${formatCompletedGoal(weekCount, goal)}`
        : "Brak ustawionego celu";

    return `
      <article class="card progress-card">
        <div class="progress-card__header">
          <h3 class="card__title">${track.label}</h3>
          <p class="card__text">${track.description}</p>
        </div>
        <div class="progress-card__controls">
          <div class="progress-card__goal">
            <label class="form__label" for="goal-${track.id}">Cel na ten tydzień</label>
            <span class="form__select progress-card__select">
              <select
                id="goal-${track.id}"
                class="form__input"
                data-goal-select
                data-track-id="${track.id}"
                data-focus-id="goal-${track.id}"
              >
                ${buildGoalOptions(goal)}
              </select>
            </span>
          </div>
          <div class="progress-card__checkin">
            <span class="progress-card__label">Dzisiejsza sesja:</span>
            <button
              class="button button--ghost progress-card__toggle"
              type="button"
              aria-label="Dzisiejsza sesja — ${track.label}: ${todayDone ? "Wykonane" : "Do zrobienia"}"
              aria-pressed="${todayDone}"
              data-checkin-toggle
              data-track-id="${track.id}"
              data-focus-id="checkin-${track.id}"
            >
              <span class="progress-card__toggle-indicator" aria-hidden="true">${todayDone ? "✓" : ""}</span>
              <span>${todayDone ? "Wykonane" : "Do zrobienia"}</span>
            </button>
          </div>
        </div>
        <div class="progress-card__progress">
          ${renderProgressMeter({
            completed: weekCount,
            goal,
            label: `Postęp tygodniowy: ${track.label}`,
          })}
          <p class="progress-card__summary">${progressText}</p>
        </div>
      </article>
    `;
  }).join("");

// One model of the visible week feeds both table layouts, so they cannot disagree.
const buildWeek = ({ checkIns, weekDates, todayKey }) =>
  weekDates.map((date, index) => {
    const key = toLocalDateKey(date);
    return {
      label: WEEKDAY_LABELS[index],
      shortDate: formatShortDate(date),
      isToday: key === todayKey,
      sessions: TRACKS.map((track) => checkIns[key]?.[track.id] === true),
    };
  });

const renderWeekDay = ({ label, shortDate, isToday }, scope) => `
  <th scope="${scope}" class="progress-week__header${isToday ? " is-today" : ""}"${isToday ? ' aria-current="date"' : ""}>
    ${isToday ? '<span class="progress-week__today">Dzisiaj</span>' : ""}
    <span class="progress-week__day">${label}</span>
    <span class="progress-week__date">${shortDate}</span>
  </th>
`;

const renderWeekTrack = (track, scope) =>
  `<th scope="${scope}" class="progress-week__track"><span class="progress-week__track-label">${track.label}</span></th>`;

const renderWeekSession = ({ isToday, sessions }, trackIndex) => {
  const done = sessions[trackIndex];
  return `
    <td class="progress-week__cell${isToday ? " is-today" : ""}">
      <span class="progress-week__marker${done ? " is-done" : ""}" aria-hidden="true"></span>
      <span class="sr-only">${done ? "Wykonane" : "Brak aktywności"}</span>
    </td>
  `;
};

const renderWeekByDay = (week) => `
  <table class="progress-week__table progress-week__table--by-day" aria-labelledby="progress-week-range">
    <thead>
      <tr>
        <th scope="col" class="progress-week__corner">Dzień</th>
        ${TRACKS.map((track) => renderWeekTrack(track, "col")).join("")}
      </tr>
    </thead>
    <tbody>
      ${week
        .map(
          (day) => `
            <tr>
              ${renderWeekDay(day, "row")}
              ${TRACKS.map((_, index) => renderWeekSession(day, index)).join("")}
            </tr>
          `,
        )
        .join("")}
    </tbody>
  </table>
`;

const renderWeekByTrack = (week) => `
  <table class="progress-week__table progress-week__table--by-track" aria-labelledby="progress-week-range">
    <thead>
      <tr>
        <th scope="col" class="progress-week__corner">Obszar</th>
        ${week.map((day) => renderWeekDay(day, "col")).join("")}
      </tr>
    </thead>
    <tbody>
      ${TRACKS.map(
        (track, index) => `
          <tr>
            ${renderWeekTrack(track, "row")}
            ${week.map((day) => renderWeekSession(day, index)).join("")}
          </tr>
        `,
      ).join("")}
    </tbody>
  </table>
`;

// Both tables are always in the document; the styles display the one that fits the sheet and remove
// the other from the page and the accessibility tree.
const renderWeekGrid = ({ checkIns, weekDates, todayKey }) => {
  const week = buildWeek({ checkIns, weekDates, todayKey });

  return `
    <div class="progress-week">
      <div class="progress-week__intro">
        <h3 class="progress-week__range" id="progress-week-range">${formatWeekRange(weekDates)}</h3>
        <ul class="progress-week__legend" aria-label="Legenda aktywności">
          <li><span class="progress-week__marker is-done" aria-hidden="true"></span>Wykonane</li>
          <li><span class="progress-week__marker" aria-hidden="true"></span>Brak aktywności</li>
        </ul>
      </div>
      <div class="progress-week__scroll">
        ${renderWeekByDay(week)}
        ${renderWeekByTrack(week)}
      </div>
    </div>
  `;
};

const renderStats = ({ weeklyTracks, checkIns }) => {
  const trackCards = weeklyTracks.map(({ track, goal, weekCount }) => {
    const percent =
      goal > 0 ? Math.min(Math.round((weekCount / goal) * 100), 100) : null;
    const detail = formatCompletedGoal(weekCount, goal);

    return `
      <article class="card progress-stat">
        <h3 class="card__title">${track.label}</h3>
        ${
          percent === null
            ? '<p class="progress-stat__empty">Brak ustawionego celu</p>'
            : `<p class="progress-stat__value">${percent}%</p>`
        }
        <p class="card__text">${detail}</p>
        ${renderProgressMeter({
          completed: weekCount,
          goal,
          label: `Realizacja celu: ${track.label}`,
        })}
      </article>
    `;
  }).join("");

  const streak = calculateStreak(checkIns);

  return `
    <div class="grid grid--cards">
      ${trackCards}
      <article class="card progress-stat">
        <h3 class="card__title">Seria nauki</h3>
        <p class="progress-stat__value">${formatStreak(streak)}</p>
        <p class="card__text">Kolejne dni z przynajmniej jedną wykonaną sesją.</p>
      </article>
    </div>
  `;
};

export const initProgressPage = () => {
  const root = document.querySelector("#progress-root");
  if (!root) return;

  const statusEl = root.querySelector("[data-progress-status]");
  const tracksContainer = root.querySelector("[data-progress-tracks]");
  const weekContainer = root.querySelector("[data-progress-week]");
  const statsContainer = root.querySelector("[data-progress-stats]");
  const actionButtons = Array.from(
    root.querySelectorAll("[data-progress-action]"),
  );
  if (
    !statusEl ||
    !tracksContainer ||
    !weekContainer ||
    !statsContainer ||
    actionButtons.length !== 2
  ) {
    return;
  }

  let state = loadProgressState();
  let statusTimeout;

  const setStatus = (message) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    if (statusTimeout) window.clearTimeout(statusTimeout);
    statusTimeout = window.setTimeout(() => {
      statusEl.textContent = "";
    }, 2500);
  };

  const render = () => {
    const todayKey = toLocalDateKey(new Date());
    const weekDates = getWeekDates(new Date());
    const activeFocusId = document.activeElement?.dataset?.focusId;
    const { checkIns, goals } = state;
    const weeklyTracks = TRACKS.map((track) => ({
      track,
      goal: goals[track.id],
      weekCount: countWeekCheckIns(checkIns, weekDates, track.id),
    }));
    const tracksMarkup = renderTracks({ weeklyTracks, checkIns, todayKey });
    const weekMarkup = renderWeekGrid({ checkIns, weekDates, todayKey });
    const statsMarkup = renderStats({ weeklyTracks, checkIns });

    tracksContainer.innerHTML = tracksMarkup;
    weekContainer.innerHTML = weekMarkup;
    statsContainer.innerHTML = statsMarkup;

    if (activeFocusId) {
      const nextFocus = root.querySelector(
        `[data-focus-id="${activeFocusId}"]`,
      );
      if (nextFocus) nextFocus.focus();
    }
  };

  const handleGoalChange = (event) => {
    const select = event.target.closest("[data-goal-select]");
    if (!select) return;
    const trackId = select.dataset.trackId;
    const value = Number(select.value);
    if (!trackId || !Number.isInteger(value)) return;
    state = saveProgressState({
      ...state,
      goals: {
        ...state.goals,
        [trackId]: value,
      },
    });
    render();
    setStatus("Zaktualizowano cel na ten tydzień.");
  };

  const handleToggle = (event) => {
    const button = event.target.closest("[data-checkin-toggle]");
    if (!button) return;
    const trackId = button.dataset.trackId;
    if (!trackId) return;
    const todayKey = toLocalDateKey(new Date());
    const currentEntry = state.checkIns[todayKey] ?? {};
    const isDone = currentEntry[trackId] === true;

    const nextCheckIns = {
      ...state.checkIns,
      [todayKey]: {
        ...currentEntry,
        [trackId]: !isDone,
      },
    };

    state = saveProgressState({
      ...state,
      checkIns: nextCheckIns,
    });
    render();
    setStatus(
      isDone
        ? "Cofnięto dzisiejszą sesję."
        : "Zaznaczono dzisiejszą sesję.",
    );
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Czy na pewno chcesz usunąć wszystkie cele, aktywności i statystyki dziennika? Tej operacji nie można cofnąć.",
    );
    if (!confirmed) return;
    resetProgressState();
    state = loadProgressState();
    render();
    setStatus("Usunięto dane dziennika.");
  };

  const handleExport = () => {
    const json = exportProgressState(state);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `postepy-${toLocalDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Wyeksportowano dane do pliku JSON.");
  };

  root.addEventListener("change", handleGoalChange);
  root.addEventListener("click", (event) => {
    const action = event.target.closest("[data-progress-action]");
    if (action) {
      if (action.dataset.progressAction === "reset") {
        handleReset();
      }
      if (action.dataset.progressAction === "export") {
        handleExport();
      }
    }
    handleToggle(event);
  });

  render();
  actionButtons.forEach((button) => {
    button.disabled = false;
  });
};
