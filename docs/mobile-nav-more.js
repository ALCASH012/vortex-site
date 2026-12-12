(() => {
  "use strict";

  const nav = document.getElementById("vortex-mobile-nav");
  if (!nav || document.getElementById("vx-mobile-more-menu")) return;

  const home = nav.querySelector(':scope > [data-vortex-action="home"]');
  const profile = nav.querySelector(':scope > [data-vortex-action="profile"]');
  const vihor = nav.querySelector("#vx-vihor-trigger-mobile");

  // Эти ярлыки больше не входят в нижнюю панель или меню «Ещё».
  for (const action of ["search", "pets", "add"]) {
    nav.querySelectorAll(`:scope > [data-vortex-action="${action}"]`)
      .forEach(button => button.remove());
  }

  if (vihor) vihor.dataset.vortexAction = "vihor";
  const primary = new Set([home, profile, vihor].filter(Boolean));

  const more = document.createElement("button");
  more.type = "button";
  more.dataset.vxMoreToggle = "";
  more.setAttribute("aria-label", "Дополнительные разделы");
  more.setAttribute("aria-expanded", "false");
  more.setAttribute("aria-controls", "vx-mobile-more-menu");
  more.innerHTML = '<span aria-hidden="true">⋯</span><small>Ещё</small>';

  const menu = document.createElement("div");
  menu.id = "vx-mobile-more-menu";
  menu.hidden = true;
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", "Дополнительные разделы");

  const selectors = [
    '[data-vortex-action="favorites"]',
    '[data-vortex-action="subscriptions"]',
    '[data-vortex-action="settings"]',
    ".vx-support-mobile"
  ];
  const moved = new Set();

  for (const item of selectors.map(selector => nav.querySelector(selector))) {
    if (item && !primary.has(item) && !moved.has(item)) {
      menu.append(item);
      moved.add(item);
    }
  }
  for (const item of [...nav.children]) {
    if (item.matches("button, a") && !primary.has(item) && !moved.has(item)) {
      menu.append(item);
      moved.add(item);
    }
  }

  const chatLaunch = document.querySelector(".vx-chat-launch");
  let chatButton = null;
  if (chatLaunch) {
    chatButton = document.createElement("button");
    chatButton.type = "button";
    chatButton.className = "vx-mobile-nav-messages";
    chatButton.dataset.vortexAction = "messages";
    chatButton.setAttribute("aria-label", "Открыть сообщения ВОРТЕКС");
    chatButton.setAttribute("aria-haspopup", "dialog");
    chatButton.setAttribute("aria-controls", "vx-chat-dialog");
    chatButton.innerHTML =
      '<span aria-hidden="true">✉</span><small>Сообщения</small>';
    chatButton.addEventListener("click", () => chatLaunch.click());
  }

  nav.append(more, menu);
  if (chatButton) nav.insertBefore(chatButton, profile || more);
  if (vihor) nav.insertBefore(vihor, chatButton || profile || more);

  function closeMenu(keepMoreActive = false) {
    menu.hidden = true;
    more.setAttribute("aria-expanded", "false");
    more.classList.toggle("active", keepMoreActive);
  }
  function activatePrimaryAction(button) {
    const profilePage = document.getElementById("vx-profile-page");
    if (profilePage && !profilePage.hidden) {
      document.getElementById("vx-profile-back")?.click();
    }
    nav.querySelectorAll(":scope > button").forEach(item => {
      item.classList.toggle("active", item === button);
    });
    closeMenu();
  }
  vihor?.addEventListener("click", () => activatePrimaryAction(vihor));
  chatButton?.addEventListener("click", () => activatePrimaryAction(chatButton));

  more.addEventListener("click", () => {
    const opening = menu.hidden;
    menu.hidden = !opening;
    more.setAttribute("aria-expanded", String(opening));
    more.classList.toggle("active", opening);
  });

  nav.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (menu.contains(target) && target.closest("button, a")) {
      closeMenu(true);
    } else if (!more.contains(target) && !menu.hidden) {
      closeMenu();
    }
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) closeMenu();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !menu.hidden) {
      closeMenu();
      more.focus();
    }
  });

  const style = document.createElement("style");
  style.id = "vx-mobile-more-style";
  style.textContent = `
    @media (max-width: 760px) {
      .topbar .nav > :not(.brand):not(.nav-caption) {
        display: none !important;
      }
      .topbar .nav > .nav-caption {
        display: block !important;
        flex: 1 1 auto !important;
        min-width: 0 !important;
        margin: 0 8px !important;
        font-size: 11px !important;
        line-height: 1.2 !important;
        text-align: center !important;
        white-space: nowrap !important;
      }
      #vortex-mobile-nav {
        box-sizing: border-box !important;
        width: min(calc(100% - 20px), 430px) !important;
        max-width: 430px !important;
        padding: 6px !important;
        gap: 2px !important;
        justify-content: space-between !important;
        flex-wrap: nowrap !important;
        overflow: visible !important;
      }
      #vortex-mobile-nav > button[data-vortex-action],
      #vortex-mobile-nav > button[data-vx-more-toggle] {
        box-sizing: border-box !important;
        flex: 1 1 0 !important;
        width: auto !important;
        min-width: 0 !important;
        height: 60px !important;
        min-height: 60px !important;
        margin: 0 !important;
        padding: 4px 1px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 2px !important;
        border: 0 !important;
        border-radius: 14px !important;
        background: transparent !important;
      }
      #vortex-mobile-nav > button[data-vortex-action] > small,
      #vortex-mobile-nav > button[data-vx-more-toggle] > small {
        display: block !important;
        font-size: 9px !important;
        line-height: 1.1 !important;
        white-space: nowrap !important;
      }
      #vortex-mobile-nav > .vx-vihor-nav-trigger {
        position: static !important;
        inset: auto !important;
        transform: none !important;
        z-index: auto !important;
        box-sizing: border-box !important;
        flex: 1 1 0 !important;
        width: auto !important;
        min-width: 0 !important;
        max-width: none !important;
        height: 60px !important;
        min-height: 60px !important;
        margin: 0 !important;
        padding: 4px 1px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 2px !important;
        border: 0 !important;
        border-radius: 14px !important;
        background: transparent !important;
        box-shadow: none !important;
        font: inherit !important;
      }
      #vortex-mobile-nav > .vx-vihor-nav-trigger .vx-vihor-orb {
        --orb-size: 23px !important;
      }
      #vortex-mobile-nav > .vx-vihor-nav-trigger .vx-vihor-nav-trigger-label {
        display: block !important;
        font-size: 9px !important;
        line-height: 1.1 !important;
        white-space: nowrap !important;
      }
      #vx-mobile-more-menu {
        position: absolute !important;
        left: 0 !important;
        right: 0 !important;
        bottom: calc(100% + 9px) !important;
        z-index: 60 !important;
        box-sizing: border-box !important;
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        align-content: start !important;
        gap: 8px !important;
        width: 100% !important;
        max-height: 58vh !important;
        max-height: min(58dvh, 420px) !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        padding: 10px !important;
        border: 1px solid rgba(255,255,255,.15) !important;
        border-radius: 20px !important;
        background: rgba(29,33,38,.97) !important;
        color: var(--ink, #f3f0e9) !important;
        box-shadow: 0 12px 35px rgba(0,0,0,.4) !important;
        backdrop-filter: blur(15px);
      }
      #vx-mobile-more-menu[hidden] {
        display: none !important;
      }
      #vx-mobile-more-menu > button,
      #vx-mobile-more-menu > a {
        box-sizing: border-box !important;
        display: flex !important;
        flex: 0 0 auto !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 9px !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
        height: auto !important;
        min-height: 48px !important;
        margin: 0 !important;
        padding: 8px 10px !important;
        border: 1px solid rgba(255,255,255,.13) !important;
        border-radius: 14px !important;
        background: rgba(255,255,255,.06) !important;
        color: inherit !important;
        font: inherit !important;
        text-align: left !important;
        text-decoration: none !important;
        white-space: normal !important;
      }
      #vx-mobile-more-menu > button > small,
      #vx-mobile-more-menu > a > small {
        display: block !important;
        font-size: 13px !important;
        line-height: 1.2 !important;
      }
      #vx-mobile-more-menu .vx-vihor-nav-trigger-label {
        display: inline !important;
        font-size: 13px !important;
      }
      body.light-theme #vx-mobile-more-menu {
        border-color: #dfe6e1 !important;
        background: rgba(255,255,255,.97) !important;
        color: #25332b !important;
      }
      body.light-theme #vx-mobile-more-menu > button,
      body.light-theme #vx-mobile-more-menu > a {
        border-color: #dfe6e1 !important;
        background: #f5f8f6 !important;
        color: #25332b !important;
      }
      body .vx-chat-launch {
        display: none !important;
      }
    }
  `;
  document.body.append(style);
})();
