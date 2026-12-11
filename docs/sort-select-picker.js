(() => {
  "use strict";
  const select = document.getElementById("priceSort");
  const field = select?.closest(".vx-sort-field");
  const heading = field?.querySelector(":scope > span");

  if (!select || !field || !heading ||
      field.dataset.vxSortPickerReady === "true") return;

  const icons = {default: "↕", "price-asc": "↓", "price-desc": "↑"};
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  if (!heading.id) heading.id = "vx-price-sort-label";

  const picker = make("div", "vx-category-picker vx-sort-picker");
  select.before(picker);
  picker.append(select);
  select.classList.add("vx-category-native");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");

  const trigger = make("button", "vx-category-trigger");
  trigger.type = "button";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", "vx-price-sort-menu");

  const triggerIcon = make("span", "vx-category-trigger-icon");
  triggerIcon.setAttribute("aria-hidden", "true");
  const triggerLabel = make("span", "vx-category-trigger-label");
  const chevron = make("span", "vx-category-trigger-chevron", "⌄");
  chevron.setAttribute("aria-hidden", "true");
  trigger.append(triggerIcon, triggerLabel, chevron);

  const menu = make("div", "vx-category-menu");
  menu.id = "vx-price-sort-menu";
  menu.hidden = true;
  menu.setAttribute("role", "listbox");
  menu.setAttribute("aria-labelledby", heading.id);
  menu.setAttribute("aria-orientation", "vertical");

  const items = [...select.options].map(option => {
    const button = make("button", "vx-category-option");
    button.type = "button";
    button.disabled = option.disabled;
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", "false");

    const icon = make("span", "vx-category-option-icon",
      icons[option.value] || "•");
    icon.setAttribute("aria-hidden", "true");
    const copy = make("span", "vx-category-option-copy");
    copy.append(make("strong", "", option.textContent.trim()));
    const check = make("span", "vx-category-option-check", "✓");
    check.setAttribute("aria-hidden", "true");

    button.append(icon, copy, check);
    menu.append(button);
    return {option, button};
  });

  picker.append(trigger, menu);

  function sync() {
    const selected = items.find(item =>
      item.option.value === select.value) || items[0];
    if (!selected) return;

    const text = selected.option.textContent.trim();
    triggerIcon.textContent = icons[selected.option.value] || "•";
    triggerLabel.textContent = text;
    trigger.setAttribute("aria-label",
      `${heading.textContent.trim()}: ${text}`);

    items.forEach(item => {
      const active = item === selected;
      item.button.setAttribute("aria-selected", String(active));
      item.button.tabIndex = active ? 0 : -1;
    });
  }

  function setOpen(open, restoreFocus = false) {
    if (!open) {
      menu.hidden = true;
      picker.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) trigger.focus();
      return;
    }
    if (!menu.hidden) return;

    menu.hidden = false;
    picker.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      if (menu.hidden) return;
      (items.find(item => item.option.value === select.value) ||
        items[0])?.button.focus();
    });
  }

  items.forEach(item => item.button.addEventListener("click", () => {
    select.value = item.option.value;
    select.dispatchEvent(new Event("change", {bubbles: true}));
    setOpen(false, true);
  }));

  trigger.addEventListener("click", () => setOpen(menu.hidden));
  trigger.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
    }
  });

  menu.addEventListener("keydown", event => {
    const enabled = items.filter(item => !item.button.disabled);
    const current = enabled.findIndex(item =>
      item.button === document.activeElement);

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false, true);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      enabled.find(item => item.button === document.activeElement)
        ?.button.click();
      return;
    }
    if (!enabled.length) return;

    let next = current;
    if (event.key === "ArrowDown") {
      next = current < 0 ? 0 : (current + 1) % enabled.length;
    } else if (event.key === "ArrowUp") {
      next = current < 0 ? enabled.length - 1 :
        (current - 1 + enabled.length) % enabled.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = enabled.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    enabled[next]?.button.focus();
  });

  menu.addEventListener("focusout", event => {
    if (!picker.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("pointerdown", event => {
    if (!picker.contains(event.target)) setOpen(false);
  }, true);

  select.addEventListener("change", sync);
  field.dataset.vxSortPickerReady = "true";
  sync();
})();
