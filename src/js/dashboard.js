function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const PLAN_STATUS_STORAGE_KEY = "seo-dashboard-week-plan-status";
const PLAN_STATUSES = {
  "a-faire": "A faire",
  valide: "Valide",
  ignore: "Ignore"
};
const PLAN_FILTERS = {
  all: "Tout",
  todo: "A faire",
  pending: "Masquer valide / ignore"
};

let currentWeekPlanFilter = "all";

function getSectionBadgeClass(label) {
  if (/surveiller/i.test(label)) {
    return "card__badge card__badge--warning";
  }

  return "card__badge";
}

function getItemTagClass(label) {
  if (/urgent/i.test(label)) {
    return "pill pill--warning";
  }

  if (/business|authority|hub/i.test(label)) {
    return "pill pill--neutral";
  }

  return "pill";
}

function readWeekPlanStatuses() {
  try {
    const rawValue = window.localStorage.getItem(PLAN_STATUS_STORAGE_KEY);

    if (!rawValue) {
      return {};
    }

    const parsedValue = JSON.parse(rawValue);
    return parsedValue && typeof parsedValue === "object" ? parsedValue : {};
  } catch {
    return {};
  }
}

function saveWeekPlanStatuses(statusMap) {
  window.localStorage.setItem(PLAN_STATUS_STORAGE_KEY, JSON.stringify(statusMap));
}

function isValidPlanStatus(status) {
  return Object.hasOwn(PLAN_STATUSES, status);
}

function getWeekPlanStatus(itemId, statusMap) {
  const savedStatus = statusMap[itemId];
  return isValidPlanStatus(savedStatus) ? savedStatus : "a-faire";
}

function isValidWeekPlanFilter(filter) {
  return Object.hasOwn(PLAN_FILTERS, filter);
}

function shouldDisplayWeekPlanItem(status, filter) {
  if (filter === "all") {
    return true;
  }

  return status === "a-faire";
}

function getRemainingWeekPlanCount(items, statusMap) {
  return items.filter((item) => getWeekPlanStatus(item.id, statusMap) === "a-faire").length;
}

function getWeekPlanBadgeLabel(remainingCount) {
  if (remainingCount === 0) {
    return "✔ Tout est termine";
  }

  return `${remainingCount} action${remainingCount > 1 ? "s" : ""}`;
}

function getWeekPlanItemScore(item) {
  let score = 0;
  const searchableContent = `${item.title} ${item.detail} ${item.metaLeft} ${item.metaRight} ${item.tag}`;

  if (/quick win/i.test(searchableContent)) {
    score += 3;
  }

  if (/ctr/i.test(searchableContent)) {
    score += 2;
  }

  if (/proche top 10/i.test(searchableContent)) {
    score += 2;
  }

  if (/priorite haute/i.test(searchableContent)) {
    score += 1;
  }

  return score;
}

function sortWeekPlanItems(items, statusMap) {
  return [...items].sort((leftItem, rightItem) => {
    const leftStatus = getWeekPlanStatus(leftItem.id, statusMap);
    const rightStatus = getWeekPlanStatus(rightItem.id, statusMap);
    const leftIsTodo = leftStatus === "a-faire";
    const rightIsTodo = rightStatus === "a-faire";

    if (leftIsTodo && !rightIsTodo) {
      return -1;
    }

    if (!leftIsTodo && rightIsTodo) {
      return 1;
    }

    if (!leftIsTodo && !rightIsTodo) {
      return 0;
    }

    return getWeekPlanItemScore(rightItem) - getWeekPlanItemScore(leftItem);
  });
}

function createWeekPlanFilters(activeFilter) {
  return `
    <div class="filter-controls" role="group" aria-label="Filtrer les actions du plan SEO">
      ${Object.entries(PLAN_FILTERS)
        .map(([filterValue, filterLabel]) => {
          const isActive = filterValue === activeFilter;
          const activeClass = isActive ? " filter-button--active" : "";

          return `
            <button
              class="filter-button${activeClass}"
              type="button"
              data-filter="${escapeHtml(filterValue)}"
              aria-pressed="${isActive ? "true" : "false"}"
            >
              ${escapeHtml(filterLabel)}
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function createStatusButtons(itemId, currentStatus) {
  return `
    <div class="status-controls" role="group" aria-label="Changer le statut de cette action">
      ${Object.entries(PLAN_STATUSES)
        .map(([statusValue, statusLabel]) => {
          const isActive = statusValue === currentStatus;
          const activeClass = isActive ? ` status-button--${statusValue}` : "";

          return `
            <button
              class="status-button${activeClass}"
              type="button"
              data-action-id="${escapeHtml(itemId)}"
              data-status="${escapeHtml(statusValue)}"
              aria-pressed="${isActive ? "true" : "false"}"
            >
              ${escapeHtml(statusLabel)}
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function createListItem(item) {
  return `
    <article class="list-item">
      <div class="list-item__top">
        <div>
          <h3 class="list-item__title">${escapeHtml(item.title)}</h3>
          <div class="list-item__subtitle">${escapeHtml(item.detail)}</div>
        </div>
        <span class="${getItemTagClass(item.tag)}">${escapeHtml(item.tag)}</span>
      </div>
      <div class="list-item__meta">
        <span>${escapeHtml(item.metaLeft)}</span>
        <span>${escapeHtml(item.metaRight)}</span>
      </div>
    </article>
  `;
}

function createWeekPlanItem(item, statusMap) {
  const currentStatus = getWeekPlanStatus(item.id, statusMap);

  return `
    <article class="list-item list-item--week-plan" data-status="${escapeHtml(currentStatus)}">
      <div class="list-item__top">
        <div>
          <h3 class="list-item__title">${escapeHtml(item.title)}</h3>
          <div class="list-item__subtitle">${escapeHtml(item.detail)}</div>
        </div>
        <span class="${getItemTagClass(item.tag)}">${escapeHtml(item.tag)}</span>
      </div>
      <div class="list-item__meta">
        <span>${escapeHtml(item.metaLeft)}</span>
        <span>${escapeHtml(item.metaRight)}</span>
      </div>
      <div class="list-item__footer">
        <span class="status-label status-label--${escapeHtml(currentStatus)}">
          ${escapeHtml(PLAN_STATUSES[currentStatus])}
        </span>
        ${createStatusButtons(item.id, currentStatus)}
      </div>
    </article>
  `;
}

function createCard(section, isWide = false) {
  const cardClassName = isWide ? "card card--wide" : "card";

  return `
    <section class="${cardClassName}">
      <div class="card__header">
        <div>
          <h2 class="card__title">${escapeHtml(section.title)}</h2>
          <p class="card__description">${escapeHtml(section.description)}</p>
        </div>
        <span class="${getSectionBadgeClass(section.badge)}">${escapeHtml(section.badge)}</span>
      </div>
      <div class="list">
        ${section.items.map(createListItem).join("")}
      </div>
    </section>
  `;
}

function createWeekPlanCard(section, statusMap, activeFilter) {
  const remainingCount = getRemainingWeekPlanCount(section.items, statusMap);
  const sortedItems = sortWeekPlanItems(section.items, statusMap);
  const visibleItems = sortedItems.filter((item) =>
    shouldDisplayWeekPlanItem(getWeekPlanStatus(item.id, statusMap), activeFilter)
  );

  return `
    <section class="card card--wide">
      <div class="card__header">
        <div>
          <h2 class="card__title">${escapeHtml(section.title)}</h2>
          <p class="card__description">${escapeHtml(section.description)}</p>
        </div>
        <span class="${getSectionBadgeClass(section.badge)}">${escapeHtml(getWeekPlanBadgeLabel(remainingCount))}</span>
      </div>
      ${createWeekPlanFilters(activeFilter)}
      <div class="list">
        ${visibleItems.map((item) => createWeekPlanItem(item, statusMap)).join("")}
      </div>
    </section>
  `;
}

function bindWeekPlanStatusEvents(container, data) {
  container.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-filter]");

    if (filterButton && container.contains(filterButton)) {
      const { filter } = filterButton.dataset;

      if (!isValidWeekPlanFilter(filter)) {
        return;
      }

      currentWeekPlanFilter = filter;
      renderDashboard(container, data);
      return;
    }

    const button = event.target.closest("[data-action-id][data-status]");

    if (!button || !container.contains(button)) {
      return;
    }

    const { actionId, status } = button.dataset;

    if (!isValidPlanStatus(status)) {
      return;
    }

    const actionExists = data.weekPlan.items.some((item) => item.id === actionId);

    if (!actionExists) {
      return;
    }

    const nextStatuses = {
      ...readWeekPlanStatuses(),
      [actionId]: status
    };

    saveWeekPlanStatuses(nextStatuses);
    renderDashboard(container, data);
  });
}

export function renderDashboard(container, data) {
  const statusMap = readWeekPlanStatuses();
  const sections = [
    createWeekPlanCard(data.weekPlan, statusMap, currentWeekPlanFilter),
    createCard(data.pagesToPush),
    createCard(data.lowCtrPages),
    createCard(data.pillarPages),
    createCard(data.weeklyWatch)
  ];

  container.innerHTML = sections.join("");

  if (!container.dataset.weekPlanBound) {
    bindWeekPlanStatusEvents(container, data);
    container.dataset.weekPlanBound = "true";
  }
}
