(() => {
  if (!window.matchMedia("(min-width: 900px)").matches) return;
  const nav = document.querySelector(".topbar > .container.nav");
  if (!nav) return;

  const brandLink = nav.querySelector(".brand");
  if (brandLink) {
    brandLink.setAttribute("aria-label", "ВОРТЕКС — Главный экран");

    let heading = brandLink.querySelector(".vx-main-nav-heading");
    if (!heading) {
      heading = document.createElement("span");
      heading.className = "vx-main-nav-heading";

      const eyebrow = document.createElement("span");
      eyebrow.className = "vx-main-nav-eyebrow";
      eyebrow.textContent = "ВОРТЕКС";

      const title = document.createElement("span");
      title.className = "vx-main-nav-title";
      title.textContent = "Главный экран";

      heading.append(eyebrow, title);
      brandLink.append(heading);
    }
  }

  const iconPaths = {
    home: '<path d="M3.5 10.5 12 3.4l8.5 7.1v9a1.2 1.2 0 0 1-1.2 1.2h-4.8v-6H9.5v6H4.7a1.2 1.2 0 0 1-1.2-1.2z" fill="currentColor" stroke="none"/>',
    profile: '<circle cx="12" cy="8" r="3.2"/><path d="M5.2 20c.6-3.2 3-5.2 6.8-5.2s6.2 2 6.8 5.2"/>',
    support: '<path d="M3.5 13v-1a8.5 8.5 0 0 1 17 0v1"/><rect x="3.2" y="12" width="4.2" height="6.8" rx="2"/><rect x="16.6" y="12" width="4.2" height="6.8" rx="2"/><path d="M20.8 18.2a3.1 3.1 0 0 1-3.1 3.1h-2"/>',
    vihor: '<circle cx="12" cy="12" r="9"/><path d="M17.6 8.1c-1.6-2.2-4.6-3.2-7.2-2.3-2.6.9-4.3 3.4-4.1 6.1.2 2.7 2.3 4.7 4.8 4.8 2 .1 3.7-1.4 3.7-3.2 0-1.5-1.2-2.6-2.7-2.5-1 .1-1.8.9-1.8 1.9"/>',
    favorites: '<path d="m12 3.1 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    subscriptions: '<rect x="3.5" y="5.2" width="17" height="13.6" rx="2"/><path d="M4 9.2h16M7.2 14.3h4.5"/>',
    settings: '<path d="M10 3.8h4l.6 2.2a7 7 0 0 1 1.5.9l2.2-.7 2 3.5-1.7 1.4a7 7 0 0 1 0 1.8l1.7 1.4-2 3.5-2.2-.7a7 7 0 0 1-1.5.9l-.6 2.2h-4l-.6-2.2a7 7 0 0 1-1.5-.9l-2.2.7-2-3.5 1.7-1.4a7 7 0 0 1 0-1.8L3.7 9.7l2-3.5 2.2.7a7 7 0 0 1 1.5-.9z"/><circle cx="12" cy="12" r="2.5"/>'
  };

  function makeIcon(name) {
    const holder = document.createElement("span");
    holder.innerHTML =
      `<svg class="vx-main-nav-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${iconPaths[name]}</svg>`;
    const svg = holder.firstElementChild;
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function makeLabel(text) {
    const label = document.createElement("span");
    label.className = "vx-main-nav-label";
    label.textContent = text;
    return label;
  }

  function decorate(element, iconName, labelText) {
    if (!element) return;
    element.classList.add("vx-main-nav-item");
    element.replaceChildren(makeIcon(iconName), makeLabel(labelText));
  }

  let home = nav.querySelector("#vx-home-top");
  if (!home) {
    home = document.createElement("button");
    home.id = "vx-home-top";
    home.type = "button";
    home.title = "Главный экран";
    home.setAttribute("aria-label", "Главный экран");

    const brand = nav.querySelector(".brand");
    if (brand) brand.after(home);
    else nav.prepend(home);

    home.addEventListener("click", () => {
      const existingHome = document.querySelector(
        '#vortex-mobile-nav [data-vortex-action="home"]'
      );
      if (existingHome) {
        existingHome.click();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }
  decorate(home, "home", "Главный экран");

  decorate(nav.querySelector("#vx-profile-top"), "profile", "Профиль");
  decorate(nav.querySelector("#vx-support-top"), "support", "Поддержка");

  const vihor = nav.querySelector("#vx-vihor-trigger");
  if (vihor) {
    vihor.classList.add("vx-main-nav-item");

    if (!vihor.querySelector(".vx-main-nav-icon")) {
      vihor.insertBefore(makeIcon("vihor"), vihor.firstChild);
    }

    let vihorLabel = vihor.querySelector(".vx-vihor-nav-trigger-label");
    if (!vihorLabel) {
      vihorLabel = makeLabel("Вихрь");
      vihor.append(vihorLabel);
    }
    vihorLabel.classList.add("vx-main-nav-label");
    vihorLabel.textContent = "Вихрь";
  }

  decorate(nav.querySelector("#vx-favorites-top"), "favorites", "Избранное");
  decorate(nav.querySelector("#vx-subscriptions-top"), "subscriptions", "Подписки");
  decorate(
    nav.querySelector("#vx-open, #openSettings, .settings-open-button"),
    "settings",
    "Настройки"
  );
})();
