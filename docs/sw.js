"use strict";

const APP_URL = self.registration.scope;
const APP_PATH = new URL(APP_URL).pathname;

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", event => {
  let payload = {};
  if (event.data) {
    const text = event.data.text();
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        payload = parsed;
      } else {
        payload = { body: String(parsed ?? "") };
      }
    } catch {
      payload = { body: text };
    }
  }

  const isCall = payload.type === "call" || Boolean(payload.callId);
  const title = isCall
    ? "Входящий звонок в ВОРТЕКС"
    : String(payload.title || "Новое сообщение в Вортекс");
  const body = String(
    payload.body || (
      isCall
        ? "Откройте ВОРТЕКС, чтобы принять звонок."
        : "Откройте ВОРТЕКС, чтобы прочитать сообщение."
    )
  );
  const tag = isCall
    ? `vortex-call-${String(payload.callId || "incoming")}`
    : payload.messageId
      ? `vortex-message-${String(payload.messageId)}`
      : "vortex-message";

  const iconUrl = new URL("icons/vortex-192.png", self.registration.scope).href;

  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: iconUrl,
    vibrate: isCall ? [300, 100, 300, 100, 700] : [120, 80, 120],
    requireInteraction: isCall,
    tag,
    data: { url: String(payload.url || APP_URL) }
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  event.waitUntil((async () => {
    let targetUrl = new URL(
      event.notification.data?.url || APP_URL,
      self.location.origin
    );

    if (
      targetUrl.origin !== self.location.origin
      || !targetUrl.pathname.startsWith(APP_PATH)
    ) {
      targetUrl = new URL(APP_URL);
    }

    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if (new URL(client.url).origin === targetUrl.origin) {
        if (client.url !== targetUrl.href) {
          await client.navigate(targetUrl.href);
        }
        return client.focus();
      }
    }

    return self.clients.openWindow(targetUrl.href);
  })());
});
importScripts("./pwa-cache.js");
