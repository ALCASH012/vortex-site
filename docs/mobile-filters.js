(() => {
  "use strict";

  const filters = document.querySelector(".hero .filters");
  if (!filters || filters.dataset.vxMobileFiltersReady) return;

  const queryField = filters.querySelector("#query")?.closest(".field");
  const cityField = filters.querySelector("#city")?.closest(".field");
  if (!queryField || !cityField ||
      queryField.parentElement !== filters ||
      cityField.parentElement !== filters) return;

  filters.dataset.vxMobileFiltersReady = "true";
  queryField.classList.add("vx-mobile-query-field");
  cityField.classList.add("vx-mobile-city-field");

  const advanced = [...filters.children].filter(element =>
    element.classList.contains("field") &&
    element !== queryField &&
    element !== cityField
  );
  const initiallyHidden = advanced.map(field => field.hidden);

  advanced.forEach(field => {
    if (field.classList.contains("vx-sort-field")) {
      field.classList.add("vx-mobile-sort-field");
    }
    if (field.querySelector(
      "#filterAreaMin, #filterAreaMax, #filterSalaryMin, #filterSalaryMax"
    )) {
      field.classList.add("vx-mobile-range-field");
    }
  });

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "vx-mobile-filters-toggle";
  toggle.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML =
    '<span>Дополнительные фильтры</span>' +
    '<span class="vx-mobile-filters-chevron" aria-hidden="true">⌄</span>';
  filters.insertBefore(toggle, cityField.nextSibling);

  const style = document.createElement("style");
  style.textContent = `
    @media (max-width: 760px) {
      .hero .filters {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 8px !important;
        margin-top: 12px !important;
      }
      .hero .filters > .vx-mobile-query-field {
        order: 1 !important;
        grid-column: 1 / -1 !important;
      }
      .hero .filters > .vx-mobile-city-field {
        order: 2 !important;
        grid-column: 1 / -1 !important;
      }
      .hero .filters > .vx-mobile-filters-toggle {
        order: 3 !important;
        grid-column: 1 / -1 !important;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: 42px;
        padding: 9px 12px;
        border: 1px solid var(--line, #454c53);
        border-radius: 12px;
        background: rgba(255,255,255,.06);
        color: var(--ink, #f3f0e9);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .hero .filters > .vx-mobile-filters-toggle[hidden],
      .hero .filters > [hidden] {
        display: none !important;
      }
      .hero .filters > .vx-mobile-sort-field {
        order: 4 !important;
        grid-column: 1 / -1 !important;
      }
      .hero .filters > .field:not(.vx-mobile-query-field):not(
        .vx-mobile-city-field
      ):not(.vx-mobile-sort-field) {
        order: 5 !important;
      }
      .hero .filters > .vx-category-picker {
        grid-column: 1 / -1 !important;
      }
      .hero .filters > .vx-mobile-range-field {
        grid-column: auto !important;
      }
      .hero .filters > .field > span {
        font-size: 12px;
      }
      .hero .filters > .vx-mobile-query-field input,
      .hero .filters > .vx-mobile-city-field input {
        box-sizing: border-box !important;
        min-height: 44px !important;
        padding: 10px 12px !important;
        font-size: 14px !important;
      }
      .vx-mobile-filters-chevron {
        transition: transform .2s ease;
      }
      .vx-mobile-filters-toggle[aria-expanded="true"]
        .vx-mobile-filters-chevron {
        transform: rotate(180deg);
      }
      body.light-theme .hero .filters > .vx-mobile-filters-toggle {
        border-color: #dce5de;
        background: rgba(255,255,255,.8);
        color: #25332b;
      }
    }
  `;
  document.head.append(style);

  let expanded = false;
  const mobile = window.matchMedia("(max-width: 760px)");

  function render() {
    const isMobile = mobile.matches;
    toggle.hidden = !isMobile;
    toggle.setAttribute("aria-expanded", String(isMobile && expanded));

    advanced.forEach((field, index) => {
      field.hidden = isMobile && !expanded
        ? true
        : initiallyHidden[index];
    });
  }

  toggle.addEventListener("click", () => {
    expanded = !expanded;
    render();
  });

  if (mobile.addEventListener) {
    mobile.addEventListener("change", render);
  } else {
    mobile.addListener(render);
  }

  render();
})();
