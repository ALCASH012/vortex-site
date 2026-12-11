(() => {
  "use strict";

  const dialog = document.getElementById("listingDialog");
  const form = document.getElementById("listingForm");
  if (!dialog || !form || form.dataset.vxListingSelectPickersReady === "true") return;

  const names = ["rooms", "employment", "pet_kind", "condition"];
  const icons = {
    rooms: {"": "✨", studio: "🛋️", "1": "🚪", "2": "🛏️", "3": "🏡", "4+": "🏘️"},
    employment: {"": "✨", full: "💼", shift: "🕒", remote: "🌐", part: "⏱️", gig: "🛠️"},
    pet_kind: {"": "✨", dog: "🐕", cat: "🐈", bird: "🐦", rodent: "🐹", other: "🐾"},
    condition: {"": "✨", new: "✨", used: "♻️"}
  };

  const entries = names.map(name => {
    const select = form.querySelector(`select[name="${name}"]`);
    const field = select?.closest(".vx-category-field");
    const label = field && [...field.children].find(child => child.tagName === "SPAN");
    return {name, select, field, label};
  });

  if (entries.some(item =>
    !item.select || !item.field || !item.label || item.field.tagName === "LABEL"
  )) {
    console.warn("Вихрь: не удалось подготовить оформленные списки объявления.");
    return;
  }

  const style = document.createElement("style");
  style.id = "vx-listing-select-picker-style";
  style.textContent = `
    #listingDialog .vx-listing-select-picker { width:100%; min-width:0; z-index:1; }
    #listingDialog .vx-listing-select-picker.is-open { z-index:100; }
    #listingDialog .vx-listing-select-picker .vx-category-trigger {
      box-sizing:border-box; width:100%; min-height:44px;
    }
    #listingDialog .vx-listing-select-picker .vx-category-menu {
      z-index:100; max-height:min(260px,42vh); overflow-y:auto;
      overscroll-behavior:contain; scrollbar-width:thin;
      scrollbar-color:#46515b #171c21;
    }
    #listingDialog .vx-listing-select-picker.opens-up .vx-category-menu {
      top:auto; bottom:calc(100% + 8px);
    }
    body.light-theme #listingDialog .vx-listing-select-picker .vx-category-menu {
      scrollbar-color:#aebbb3 #eef2ef;
    }
  `;
  document.head.append(style);

  const pickers = [];

  function selectedItem(items, select) {
    return items.find(item => item.nativeOption.value === select.value) || items[0];
  }

  function syncAll() {
    pickers.forEach(item => item.sync());
  }

  for (const entry of entries) {
    const {name, select, field, label} = entry;
    if (!label.id) label.id = `vx-listing-${name}-label`;

    const picker = document.createElement("div");
    picker.className = "vx-category-picker vx-listing-select-picker";
    picker.dataset.vxListingSelectPicker = name;

    select.parentNode.insertBefore(picker, select);
    picker.append(select);
    select.classList.add("vx-category-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.setAttribute("aria-labelledby", label.id);

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "vx-category-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", `vx-listing-${name}-menu`);

    const triggerIcon = document.createElement("span");
    triggerIcon.className = "vx-category-trigger-icon";
    triggerIcon.setAttribute("aria-hidden", "true");

    const triggerLabel = document.createElement("span");
    triggerLabel.className = "vx-category-trigger-label";

    const chevron = document.createElement("span");
    chevron.className = "vx-category-trigger-chevron";
    chevron.setAttribute("aria-hidden", "true");
    chevron.textContent = "⌄";
    trigger.append(triggerIcon, triggerLabel, chevron);

    const menu = document.createElement("div");
    menu.id = `vx-listing-${name}-menu`;
    menu.className = "vx-category-menu";
    menu.hidden = true;
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-labelledby", label.id);
    menu.setAttribute("aria-orientation", "vertical");

    const items = [...select.options].map(nativeOption => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "vx-category-option";
      button.disabled = nativeOption.disabled;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", "false");

      const icon = document.createElement("span");
      icon.className = "vx-category-option-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = icons[name][nativeOption.value] || "•";

      const copy = document.createElement("span");
      copy.className = "vx-category-option-copy";
      const title = document.createElement("strong");
      title.textContent = nativeOption.textContent.trim();
      copy.append(title);

      const check = document.createElement("span");
      check.className = "vx-category-option-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";

      button.append(icon, copy, check);
      menu.append(button);

      const item = {nativeOption, button, icon};
      button.addEventListener("click", () => {
        select.value = nativeOption.value;
        select.dispatchEvent(new Event("change", {bubbles: true}));
        setOpen(false, true);
      });
      return item;
    });

    picker.append(trigger, menu);

    function sync() {
      const selected = selectedItem(items, select);
      if (!selected) return;

      const text = selected.nativeOption.textContent.trim();
      triggerLabel.textContent = text;
      triggerIcon.textContent = icons[name][selected.nativeOption.value] || "•";
      trigger.setAttribute("aria-label", `${label.textContent.trim()}: ${text}`);

      items.forEach(item => {
        const isSelected = item === selected;
        item.button.setAttribute("aria-selected", String(isSelected));
        item.button.tabIndex = isSelected ? 0 : -1;
      });
    }

    function setOpen(open, restoreFocus = false) {
      if (!open) {
        menu.hidden = true;
        picker.classList.remove("is-open", "opens-up");
        trigger.setAttribute("aria-expanded", "false");
        menu.style.maxHeight = "";
        if (restoreFocus) trigger.focus();
        return;
      }

      if (!menu.hidden) return;
      menu.hidden = false;
      picker.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");

      requestAnimationFrame(() => {
        if (menu.hidden) return;

        const formRect = form.getBoundingClientRect();
        const pickerRect = picker.getBoundingClientRect();
        const above = Math.max(0, pickerRect.top - formRect.top - 8);
        const below = Math.max(0, formRect.bottom - pickerRect.bottom - 8);
        const desired = Math.min(260, Math.max(80, menu.scrollHeight));
        const opensUp = below < desired + 12 && above > below;

        picker.classList.toggle("opens-up", opensUp);
        const available = opensUp ? above : below;
        menu.style.maxHeight = `${Math.max(64, Math.min(260, available - 8))}px`;

        selectedItem(items, select)?.button.focus();
      });
    }

    trigger.addEventListener("click", () => setOpen(menu.hidden));
    trigger.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setOpen(true);
      }
    });

    menu.addEventListener("keydown", event => {
      const enabled = items.filter(item => !item.button.disabled);
      const current = enabled.findIndex(item => item.button === document.activeElement);
      let next = current;

      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false, true);
        return;
      } else if (event.key === "ArrowDown") {
        next = (current + 1 + enabled.length) % enabled.length;
      } else if (event.key === "ArrowUp") {
        next = (current - 1 + enabled.length) % enabled.length;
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

    select.addEventListener("change", sync);
    pickers.push({picker, sync, setOpen});
    sync();
  }

  document.addEventListener("pointerdown", event => {
    pickers.forEach(item => {
      if (!item.picker.contains(event.target)) item.setOpen(false);
    });
  }, true);

  form.addEventListener("reset", () => {
    pickers.forEach(item => item.setOpen(false));
    window.setTimeout(syncAll, 0);
  });

  form.querySelector('select[name="category"]')?.addEventListener("change", () => {
    pickers.forEach(item => item.setOpen(false));
    Promise.resolve().then(syncAll);
  });

  dialog.addEventListener("close", () => pickers.forEach(item => item.setOpen(false)));
  new MutationObserver(() => {
    if (dialog.open) syncAll();
  }).observe(dialog, {attributes: true, attributeFilter: ["open"]});

  form.dataset.vxListingSelectPickersReady = "true";
})();