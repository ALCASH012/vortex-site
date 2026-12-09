"use strict";

const APP_PATHS = new Map([
  ["https://alcash012.github.io", "/vortex-site/"],
  ["https://vortex-site.ru", "/"]
]);
const APP_PATH = APP_PATHS.get(location.origin);

if (
  "serviceWorker" in navigator
  && APP_PATH
  && location.pathname.startsWith(APP_PATH)
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${APP_PATH}sw.js`, { scope: APP_PATH })
      .catch(error => console.warn("Не удалось подключить ВОРТЕКС:", error));
  }, { once: true });
}
