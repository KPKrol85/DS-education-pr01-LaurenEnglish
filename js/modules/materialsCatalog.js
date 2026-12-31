import { materials } from "../data/materials.js";
import { getMaterialPresentation } from "../data/materialAccess.js";
import { filterMaterials } from "../data/materialFilters.js";
import { getPolishPlural } from "./polishPlural.js";

const createBadge = (label, className = "") => {
  const badge = document.createElement("span");
  badge.className = `badge ${className}`.trim();
  badge.textContent = label;
  return badge;
};

const createStudyMetaItem = ({ className, values }) => {
  const item = document.createElement("li");
  item.className = className;
  values.forEach((value, index) => {
    const element = document.createElement("span");
    element.className = "study-meta__value";
    element.textContent = value;
    if (index > 0) item.append(" ");
    item.append(element);
  });
  return item;
};

const createStudyMeta = ({ label, items }) => {
  const list = document.createElement("ul");
  list.className = "study-meta";
  list.setAttribute("role", "list");
  list.setAttribute("aria-label", label);
  list.append(...items.map(createStudyMetaItem));
  return list;
};

const getFilteredMaterials = (filters) => filterMaterials(materials, filters);

const renderMaterials = (list, container, emptyState) => {
  if (!list.length) {
    container.replaceChildren();
    emptyState.hidden = false;
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach((item) => {
    const presentation = getMaterialPresentation(item);
    const card = document.createElement("article");
    card.className = "card card--resource materials__card";
    card.dataset.materialId = item.id;

    const title = document.createElement("h3");
    title.className = "card__title";
    title.textContent = item.title;

    const meta = createStudyMeta(presentation.metadata);

    const description = document.createElement("p");
    description.className = "card__text";
    description.textContent = item.description;

    const accessBadge = createBadge(
      presentation.accessLabel,
      `badge--access badge--${item.access}`,
    );
    accessBadge.setAttribute(
      "aria-label",
      `Dostęp: ${presentation.accessLabel}`,
    );

    let action;
    if (presentation.action.kind === "link") {
      action = document.createElement("a");
      action.className = `button ${presentation.action.buttonClass}`;
      action.href = presentation.action.href;
      action.textContent = presentation.action.label;
    } else {
      action = document.createElement("span");
      action.className = "materials__availability";
      action.textContent = presentation.action.label;
    }

    const accessRegion = document.createElement("div");
    accessRegion.className = "materials__footer-access";
    accessRegion.append(accessBadge);

    const actionRegion = document.createElement("div");
    actionRegion.className = "materials__footer-action";
    actionRegion.append(action);

    const footer = document.createElement("div");
    footer.className = "materials__footer";
    footer.append(accessRegion, actionRegion);

    card.append(title, meta, description, footer);
    fragment.append(card);
  });

  container.replaceChildren(fragment);
  emptyState.hidden = true;
};

const getMaterialCountLabel = (count) =>
  getPolishPlural(count, "materiał", "materiały", "materiałów");

const updateCount = (count, element) => {
  if (!element) return;
  element.textContent = `Znaleziono ${count} ${getMaterialCountLabel(count)}`;
};

const initMaterialsFilters = ({
  categorySelect,
  levelSelect,
  accessSelect,
  resetButton,
  listContainer,
  emptyState,
  countElement,
}) => {
  const defaultFilters = Object.freeze({
    category: "all",
    level: "all",
    access: "all",
  });
  const filters = {
    category: categorySelect.value,
    level: levelSelect.value,
    access: accessSelect.value,
  };
  const selects = {
    category: categorySelect,
    level: levelSelect,
    access: accessSelect,
  };
  const filterOptions = Object.entries(selects).flatMap(([key, select]) =>
    Array.from(select.options, (option) => ({
      key,
      option,
      label: option.text,
    })),
  );

  // Each count assumes the other filters stay unchanged.
  const updateOptionCounts = () => {
    filterOptions.forEach(({ key, option, label }) => {
      const matching = getFilteredMaterials({
        ...filters,
        [key]: option.value,
      });
      option.text = `${label} (${matching.length})`;
    });
  };

  const updateResetState = () => {
    resetButton.disabled = Object.entries(defaultFilters).every(
      ([key, value]) => filters[key] === value,
    );
  };

  const applyFilters = () => {
    filters.category = categorySelect.value;
    filters.level = levelSelect.value;
    filters.access = accessSelect.value;

    const filtered = getFilteredMaterials(filters);
    renderMaterials(filtered, listContainer, emptyState);
    updateCount(filtered.length, countElement);
    updateOptionCounts();
    updateResetState();
  };

  categorySelect.addEventListener("change", applyFilters);
  levelSelect.addEventListener("change", applyFilters);
  accessSelect.addEventListener("change", applyFilters);
  resetButton.addEventListener("click", () => {
    categorySelect.value = defaultFilters.category;
    levelSelect.value = defaultFilters.level;
    accessSelect.value = defaultFilters.access;
    applyFilters();
  });
  // History navigation can restore select values after initialization without a change event.
  window.addEventListener("pageshow", () => {
    const isOutdated = Object.entries(selects).some(
      ([key, select]) => filters[key] !== select.value,
    );
    if (isOutdated) applyFilters();
  });

  applyFilters();
};

export const initMaterialsCatalog = () => {
  const listContainer = document.querySelector("#materials-list");
  if (!listContainer) return;

  const categorySelect = document.querySelector("[data-materials-category]");
  const levelSelect = document.querySelector("[data-materials-level]");
  const accessSelect = document.querySelector("[data-materials-access]");
  const resetButton = document.querySelector("[data-materials-reset]");
  const emptyState = document.querySelector("[data-materials-empty]");
  const countElement = document.querySelector("[data-materials-count]");
  const filtersForm = document.querySelector("[data-materials-filters]");

  if (
    !categorySelect ||
    !levelSelect ||
    !accessSelect ||
    !resetButton ||
    !emptyState ||
    !filtersForm
  )
    return;

  initMaterialsFilters({
    categorySelect,
    levelSelect,
    accessSelect,
    resetButton,
    listContainer,
    emptyState,
    countElement,
  });
  filtersForm.hidden = false;
};

export {
  getFilteredMaterials,
  getMaterialPresentation,
  renderMaterials,
  initMaterialsFilters,
  getMaterialCountLabel,
};
