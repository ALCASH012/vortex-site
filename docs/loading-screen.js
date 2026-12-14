(() => {
  "use strict";

  const screen = document.getElementById("vx-loading-screen");
  if (!screen) return;

  const message = screen.querySelector("[data-loading-message]");
  let pageReady = document.readyState === "complete";
  let listingsReady = window.VORTEX_LISTINGS_READY === true;
  let hidden = false;
  let fallbackTimer;

  function hideScreen() {
    if (hidden) return;
    hidden = true;
    window.clearTimeout(fallbackTimer);
    screen.setAttribute("aria-busy", "false");
    screen.setAttribute("aria-hidden", "true");
    screen.classList.add("is-hidden");
    window.setTimeout(() => screen.remove(), 300);
  }

  function checkReady() {
    if (!pageReady && message) {
      message.textContent = "Запускаем ВОРТЕКС…";
    } else if (!listingsReady && message) {
      message.textContent = "Загружаем объявления…";
    }

    if (pageReady && listingsReady) hideScreen();
  }

  window.addEventListener("load", () => {
    pageReady = true;
    checkReady();
  }, { once: true });

  window.addEventListener("vortex:supabase-listings-ready", () => {
    listingsReady = true;
    checkReady();
  }, { once: true });

  fallbackTimer = window.setTimeout(() => {
    if (message) message.textContent = "Загрузка задержалась — открываем сайт…";
    window.setTimeout(hideScreen, 1800);
  }, 30000);

  checkReady();
})();
