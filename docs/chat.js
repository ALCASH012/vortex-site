(() => {
  "use strict";

  const client = window.VORTEX_SUPABASE;
  const cardsRoot = document.getElementById("cards");
  const listingForm = document.getElementById("listingForm");

  if (!client) {
    console.error("Чат ВОРТЕКС: клиент Supabase не найден.");
    return;
  }

  let currentSession = null;
  let pendingListing = null;
  let activeConversation = null;
  let realtimeChannel = null;
  let notificationChannel = null;
let notificationChannelUserId = null;

  function notificationsAreEnabled() {
    if (typeof window.Notification === "undefined") return false;
    try {
      const raw = localStorage.getItem("vortex-settings-v2")
        || localStorage.getItem("vortex-settings-v1")
        || "{}";
      const saved = JSON.parse(raw);
      return saved.notifications === true
        && window.Notification.permission === "granted";
    } catch {
      return false;
    }
  }

  function stopNotificationChannel() {
    if (notificationChannel) {
      void client.removeChannel(notificationChannel);
    }
    notificationChannel = null;
        notificationChannelUserId = null;
  }

  function startNotificationChannel(userId) {
    if (!userId || !notificationsAreEnabled()) {
      stopNotificationChannel();
      return;
    }
    if (notificationChannel && notificationChannelUserId === userId) return;

    stopNotificationChannel();
    notificationChannelUserId = userId;
    notificationChannel = client
      .channel("vx-notifications-" + userId)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages"
      }, async payload => {
        const message = payload.new;
        if (!message || message.sender_id === userId) return;
        if (!notificationsAreEnabled()) {
          stopNotificationChannel();
          return;
        }

        const conversation = conversationCache.get(message.conversation_id);
        const title = conversation?.listingTitle
          ? "Новое сообщение · " + conversation.listingTitle
          : "Новое сообщение в Вортекс";
        const body = String(message.body || "").trim().slice(0, 180)
          || "Откройте Вортекс, чтобы прочитать сообщение.";

        let hasPushSubscription = false;
        try {
          const registration = "serviceWorker" in navigator
            ? await navigator.serviceWorker.getRegistration()
            : null;
          hasPushSubscription = Boolean(
            await registration?.pushManager?.getSubscription()
          );
        } catch (error) {
          console.warn("Не удалось проверить push-подписку ВОРТЕКС:", error);
        }
        if (hasPushSubscription) return;

        try {
          new window.Notification(title, {
            body,
            tag: "vortex-message-" + message.id
          });
        } catch (error) {
          console.warn("Не удалось показать уведомление ВОРТЕКС:", error);
        }
      })
      .subscribe();
  }
  const conversationCache = new Map();
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const pushCallParams = new URLSearchParams(window.location.search);
  const pushCallConversationId = pushCallParams.get("vxConversation") || "";
  const pushCallId = pushCallParams.get("vxCall") || "";
  let pendingPushCallRoute =
    UUID_RE.test(pushCallConversationId) && UUID_RE.test(pushCallId)
      ? { conversationId: pushCallConversationId, callId: pushCallId }
      : null;
  let pushCallOpenPromise = null;

  const style = document.createElement("style");
  style.textContent = `
    .vx-chat-launch {
      position:fixed; z-index:900; right:18px;
      bottom:calc(env(safe-area-inset-bottom, 0px) + 82px);
      min-height:46px; padding:11px 16px;
      border:1px solid #f0e3c988; border-radius:999px;
      color:#17191b; background:#f0e3c9;
      box-shadow:0 8px 28px #0006;
      font:inherit; font-weight:800; cursor:pointer;
    }
    .vx-chat-dialog {
      width:min(620px,calc(100vw - 24px));
      max-width:620px; max-height:min(780px,calc(100dvh - 28px));
      padding:0; border:1px solid rgba(255,255,255,.2);
      border-radius:20px; color:#f3f0e9;
      background:#171a1d; box-shadow:0 24px 80px #0009;
    }
    .vx-chat-dialog::backdrop { background:#0009; backdrop-filter:blur(4px); }
    .vx-chat-shell { display:flex; flex-direction:column; max-height:inherit; padding:18px; }
    .vx-chat-head,.vx-chat-account,.vx-chat-list-head {
      display:flex; align-items:center; justify-content:space-between; gap:10px;
    }
    .vx-chat-head h2 { margin:3px 0 0; font-size:23px; }
    .vx-chat-eyebrow { color:#f0e3c9; font-size:10px; font-weight:800; letter-spacing:.12em; }
    .vx-chat-close,.vx-chat-secondary {
      min-height:36px; padding:7px 11px;
      border:1px solid rgba(255,255,255,.2); border-radius:10px;
      color:inherit; background:rgba(255,255,255,.07);
      font:inherit; font-weight:700; cursor:pointer;
    }
    .vx-chat-close { width:38px; font-size:20px; }
    .vx-chat-header-tools {
      display:flex; align-items:center; gap:8px;
    }
    .vx-chat-header-signout { white-space:nowrap; }
    .vx-chat-header-signout[hidden] { display:none !important; }
    .vx-chat-status { min-height:20px; margin:10px 0; color:#c7d4df; font-size:12px; line-height:1.5; }
    .vx-chat-explainer,.vx-chat-small { color:#a3a8ad; font-size:12px; line-height:1.5; }
    .vx-chat-field { display:grid; gap:5px; margin:12px 0; font-size:12px; font-weight:700; }
    .vx-chat-field input,.vx-chat-compose textarea {
      width:100%; box-sizing:border-box; padding:11px;
      border:1px solid rgba(255,255,255,.2); border-radius:10px;
      color:inherit; background:rgba(255,255,255,.07); font:inherit;
    }
    .vx-chat-auth-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
    .vx-chat-primary,.vx-chat-listing-button,.vx-chat-send {
      min-height:38px; padding:9px 13px; border:0; border-radius:10px;
      color:#17191b; background:#f0e3c9; font:inherit;
      font-size:13px; font-weight:800; cursor:pointer;
    }
    .vx-chat-primary:disabled,.vx-chat-send:disabled { opacity:.6; cursor:default; }
    .vx-chat-inbox[hidden],.vx-chat-auth[hidden],
    .vx-chat-thread[hidden],.vx-chat-list-panel[hidden],
    .vx-chat-listing-note[hidden] { display:none !important; }
    .vx-chat-account { margin:8px 0 14px; padding:9px 0; border-bottom:1px solid #ffffff20; }
    .vx-chat-account span { min-width:0; overflow-wrap:anywhere; font-size:12px; }
    .vx-chat-list-head { margin-bottom:8px; }
    .vx-chat-list-head h3,.vx-chat-thread h3 { margin:8px 0; font-size:16px; }
    .vx-chat-conversation {
           display:flex; align-items:center; justify-content:space-between; gap:10px;
      width:100%; margin:7px 0; padding:12px;
      border:1px solid #ffffff20; border-radius:12px;
      color:inherit; background:#ffffff09; text-align:left;
      white-space:pre-line; font:inherit; font-size:12px;
      line-height:1.5; cursor:pointer;
    }    .vx-chat-inbox-row {
      display: flex;
      align-items: stretch;
      gap: 6px;
      margin: 7px 0;
    }
    .vx-chat-inbox-row .vx-chat-conversation {
      flex: 1;
      min-width: 0;
      width: auto;
      margin: 0;
    }
        .vx-chat-conversation-text { flex:1; min-width:0; }
    .vx-chat-unread-badge {
      flex:none; min-width:22px; height:22px; padding:0 6px;
      display:inline-flex; align-items:center; justify-content:center;
      border-radius:999px; color:#17191b; background:#f0e3c9;
      font-size:11px; font-weight:800; line-height:1;
    }
    .vx-chat-hide-conversation {
      flex: none;
      padding: 0 10px;
      border: 1px solid currentColor;
      border-radius: 10px;
      color: inherit;
      background: transparent;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
      opacity: .85;
    }
    .vx-chat-hide-conversation:hover {
      opacity: 1;
      background: #8882;
    }
    .vx-chat-messages {
      display:flex; flex-direction:column; gap:8px;
      min-height:100px; max-height:42vh; overflow:auto;
      padding:10px; border:1px solid #ffffff18;
      border-radius:13px; background:#0002;
    }
    .vx-chat-message {
      align-self:flex-start; max-width:88%; padding:9px 11px;
      border:1px solid #ffffff18; border-radius:12px 12px 12px 3px;
      background:#ffffff0b; overflow-wrap:anywhere;
    }
    .vx-chat-message.mine {
      align-self:flex-end; border-color:#f0e3c944;
      background:#f0e3c91a; border-radius:12px 12px 3px 12px;
    }
    .vx-chat-message-author { display:block; margin-bottom:4px; color:#f0e3c9; font-size:10px; font-weight:800; }
    .vx-chat-message-body { white-space:pre-wrap; font-size:13px; line-height:1.45; }
    .vx-chat-message-time { display:block; margin-top:5px; color:#a3a8ad; font-size:9px; text-align:right; }
    .vx-chat-compose { display:grid; gap:8px; margin-top:10px; }
    .vx-chat-compose textarea { min-height:72px; resize:vertical; }
    .vx-chat-send { justify-self:end; }
    .vx-chat-listing-button {
      display:block; width:calc(100% - 28px); margin:0 14px 12px;
      border:1px solid #f0e3c977; color:#f0e3c9;
      background:#f0e3c914; text-align:center;
    }
    .vx-chat-listing-note {
      margin-top:12px; padding:10px;
      border:1px solid rgba(255,255,255,.18);
      border-radius:11px; background:rgba(255,255,255,.05);
      color:#a3a8ad; font-size:11px; line-height:1.5;
    }
    .vx-chat-listing-note button {
      margin-top:7px; padding:6px 9px; border:1px solid #f0e3c977;
      border-radius:8px; color:#f0e3c9; background:#f0e3c914;
      font:inherit; font-weight:700; cursor:pointer;
    }
    body.light-theme .vx-chat-dialog { color:#25332b; background:#f7faf8; }
    body.light-theme .vx-chat-dialog::backdrop { background:#0007; }
    body.light-theme .vx-chat-status,
    body.light-theme .vx-chat-explainer,
    body.light-theme .vx-chat-small,
    body.light-theme .vx-chat-listing-note { color:#68756e; }
    body.light-theme .vx-chat-field input,
    body.light-theme .vx-chat-compose textarea {
      color:#25332b; border-color:#dce5de; background:#fff;
    }
    body.light-theme .vx-chat-secondary,
    body.light-theme .vx-chat-conversation,
    body.light-theme .vx-chat-messages,
    body.light-theme .vx-chat-message { color:#25332b; border-color:#dce5de; background:#fff; }
    body.light-theme .vx-chat-message.mine { background:#f1f5e9; }
    body.light-theme .vx-chat-message-author { color:#155e4b; }
    body.light-theme .vx-chat-message-time { color:#68756e; }
    body.light-theme .vx-chat-listing-button {
      color:#155e4b; border-color:#155e4b66; background:#155e4b0d;
    }
    body.light-theme .vx-chat-listing-note { border-color:#dce5de; background:#fff; }
    body.light-theme .vx-chat-listing-note button {
      color:#155e4b; border-color:#155e4b66; background:#155e4b0d;
    }
    @media(max-width:520px) {
      .vx-chat-dialog { width:100vw; max-width:none; height:100dvh; max-height:100dvh; margin:0; border-radius:0; }
      .vx-chat-header-tools { gap:6px; }
      .vx-chat-header-signout {
        min-height:34px; padding:6px 8px; font-size:12px;
      }
      .vx-chat-shell { height:100%; max-height:100%; box-sizing:border-box; padding:14px; }
      .vx-chat-messages { max-height:46dvh; }
      .vx-chat-launch { right:12px; }
    }
    .vx-chat-message.vx-chat-media-only {
      max-width:88%;
      padding:0 !important;
      border:0 !important;
      border-radius:0 !important;
      background:transparent !important;
      box-shadow:none !important;
      overflow:visible;
    }
    .vx-chat-message.vx-chat-media-only .vx-chat-message-attachment,
    .vx-chat-message.vx-chat-media-only .vx-chat-message-attachment a {
      display:block;
      max-width:min(100%, 520px);
      margin:0 !important;
      padding:0 !important;
      border:0 !important;
      border-radius:0 !important;
      background:transparent !important;
      box-shadow:none !important;
      overflow:visible;
    }
    .vx-chat-message.vx-chat-media-only .vx-chat-message-attachment img {
      display:block;
      width:auto;
      max-width:100%;
      max-height:42vh;
      margin:0;
      padding:0;
      border:0 !important;
      border-radius:0 !important;
      background:transparent !important;
      box-shadow:none !important;
      object-fit:contain;
    }
    body.light-theme .vx-chat-message.vx-chat-media-only {
      border:0 !important;
      background:transparent !important;
      box-shadow:none !important;
    }
    .vx-chat-message.vx-chat-media-only .vx-chat-message-time {
      margin-top:4px;
      padding:0;
      border:0;
      background:transparent;
      box-shadow:none;
      text-align:right;
    }
  `;
  document.head.appendChild(style);

  const launchButton = document.createElement("button");
  launchButton.type = "button";
  launchButton.className = "vx-chat-launch";
  launchButton.textContent = "✉ Сообщения";
  launchButton.setAttribute("aria-label", "Открыть сообщения ВОРТЕКС");
  document.body.append(launchButton);

  const chatDialog = document.createElement("dialog");
  chatDialog.id = "vx-chat-dialog";
  chatDialog.className = "vx-chat-dialog";
  chatDialog.innerHTML = `
    <div class="vx-chat-shell">
      <header class="vx-chat-head">
        <div class="vx-chat-brand">
          <img class="vx-chat-brand-logo" src="./vortex-logo.png?v=1" alt="">
          <div>
            <span class="vx-chat-eyebrow">ВОРТЕКС</span>
            <h2><span class="vx-chat-desktop-title">Переписка</span><span class="vx-chat-mobile-title">Сообщения</span></h2>
          </div>
        </div>
        <div class="vx-chat-header-tools">
          <span class="vx-chat-user-avatar" id="vx-chat-user-avatar" aria-hidden="true">В</span>
          <button type="button" class="vx-chat-secondary vx-chat-header-signout"
            id="vx-chat-signout" title="Выйти из аккаунта"
            aria-label="Выйти из аккаунта" hidden>Выйти</button>
          <button type="button" class="vx-chat-close" data-chat-close aria-label="Закрыть">×</button>
        </div>
      </header>
      <nav class="vx-chat-desktop-nav" aria-label="Навигация">
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="home">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M3.5 10.5 12 3.4l8.5 7.1v9a1.2 1.2 0 0 1-1.2 1.2h-4.8v-6H9.5v6H4.7a1.2 1.2 0 0 1-1.2-1.2z" fill="currentColor" stroke="none"/></svg></span>Главный экран
        </button>
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="profile">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="3.2"/><path d="M5.2 20c.6-3.2 3-5.2 6.8-5.2s6.2 2 6.8 5.2"/></svg></span>Профиль
        </button>
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="support">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M3.5 13v-1a8.5 8.5 0 0 1 17 0v1"/><rect x="3.2" y="12" width="4.2" height="6.8" rx="2"/><rect x="16.6" y="12" width="4.2" height="6.8" rx="2"/><path d="M20.8 18.2a3.1 3.1 0 0 1-3.1 3.1h-2"/></svg></span>Поддержка
        </button>
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="vihor">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M17.6 8.1c-1.6-2.2-4.6-3.2-7.2-2.3-2.6.9-4.3 3.4-4.1 6.1.2 2.7 2.3 4.7 4.8 4.8 2 .1 3.7-1.4 3.7-3.2 0-1.5-1.2-2.6-2.7-2.5-1 .1-1.8.9-1.8 1.9"/></svg></span>Вихрь
        </button>
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="favorites">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="m12 3.1 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg></span>Избранное
        </button>
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="subscriptions">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3.5" y="5.2" width="17" height="13.6" rx="2"/><path d="M4 9.2h16M7.2 14.3h4.5"/></svg></span>Подписки
        </button>
        <div class="vx-chat-nav-spacer"></div>
        <button type="button" class="vx-chat-nav-item" data-vx-chat-nav="settings">
          <span class="vx-chat-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M10 3.8h4l.6 2.2a7 7 0 0 1 1.5.9l2.2-.7 2 3.5-1.7 1.4a7 7 0 0 1 0 1.8l1.7 1.4-2 3.5-2.2-.7a7 7 0 0 1-1.5.9l-.6 2.2h-4l-.6-2.2a7 7 0 0 1-1.5-.9l-2.2.7-2-3.5 1.7-1.4a7 7 0 0 1 0-1.8L3.7 9.7l2-3.5 2.2.7a7 7 0 0 1 1.5-.9z"/><circle cx="12" cy="12" r="2.5"/></svg></span>Настройки
        </button>
        <div class="vx-chat-nav-promo"><strong>ВОРТЕКС</strong><span>Объявления и переписки — рядом</span></div>
      </nav>
      <p id="vx-chat-status" class="vx-chat-status" role="status" aria-live="polite"></p>

      <section id="vx-chat-auth" class="vx-chat-auth">
        <p class="vx-chat-explainer">
          Войдите или создайте аккаунт, чтобы переписываться по объявлениям.
          Сообщения хранятся внутри ВОРТЕКС и не отправляются по почте.
        </p>
        <form id="vx-chat-auth-form">
          <label class="vx-chat-field">Email для входа
            <input id="vx-chat-email" type="email" required autocomplete="username">
          </label>
          <label class="vx-chat-field">Пароль
            <input id="vx-chat-password" type="password" required minlength="8" autocomplete="current-password">
          </label>
          <div class="vx-chat-auth-actions">
            <button class="vx-chat-primary" type="submit">Войти</button>
            <button class="vx-chat-secondary" id="vx-chat-signup" type="button">Создать аккаунт</button>
          </div>
        </form>
        <small class="vx-chat-small">
          Почта используется только для входа и, если включено, подтверждения аккаунта.
        </small>
      </section>

      <section id="vx-chat-inbox" class="vx-chat-inbox" hidden>
        <div class="vx-chat-account">
          <span id="vx-chat-account-name"></span>
        </div>
        <section id="vx-chat-list-panel" class="vx-chat-list-panel">
          <div class="vx-chat-list-head">
            <h3>Ваши переписки</h3>
            <button type="button" class="vx-chat-secondary" id="vx-chat-refresh">Обновить</button>
          </div>
          <div id="vx-chat-list"></div>
        </section>
        <section id="vx-chat-thread" class="vx-chat-thread" hidden>
          <header class="vx-chat-thread-head">
            <button type="button" class="vx-chat-back-icon" id="vx-chat-back"
              aria-label="Все переписки" title="Все переписки">‹</button>
            <div class="vx-chat-peer-avatar" id="vx-chat-peer-avatar" aria-hidden="true">
              <span id="vx-chat-peer-initial">В</span>
              <img id="vx-chat-peer-image" alt="" hidden>
            </div>
            <div class="vx-chat-peer-info">
              <strong id="vx-chat-peer-name">Собеседник</strong>
              <span>Переписка в ВОРТЕКС</span>
            </div>
            <button type="button" class="vx-chat-thread-close" data-chat-close
              aria-label="Закрыть переписку">×</button>
          </header>
          <section class="vx-chat-listing-card" aria-label="Объявление">
            <div id="vx-chat-listing-placeholder" class="vx-chat-listing-placeholder" aria-hidden="true">◇</div>
            <img id="vx-chat-listing-image" class="vx-chat-listing-image" alt="" hidden>
            <div class="vx-chat-listing-info">
              <span>Объявление</span>
              <h3 id="vx-chat-thread-title"></h3>
              <strong id="vx-chat-listing-price" hidden></strong>
            </div>
            <span class="vx-chat-listing-arrow" aria-hidden="true">›</span>
          </section>
          <div id="vx-chat-call-mount" class="vx-chat-call-mount"></div>
          <div id="vx-chat-messages" class="vx-chat-messages" aria-live="polite"></div>
          <form id="vx-chat-send-form" class="vx-chat-compose">
            <input id="vx-chat-attachment-input" class="vx-chat-file-input"
              type="file" accept="image/jpeg,image/png,image/webp,application/pdf"
              aria-label="Выбрать файл для отправки" hidden>
            <div id="vx-chat-attachment-preview"
              class="vx-chat-attachment-preview" aria-live="polite" hidden></div>

            <button id="vx-chat-attach" type="button" class="vx-chat-attach"
              aria-label="Прикрепить файл" title="Прикрепить файл">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.82-2.83l8.49-8.48"/>
              </svg>
            </button>

            <div class="vx-chat-compose-field">
              <textarea id="vx-chat-message-input" maxlength="4000"
                placeholder="Напишите сообщение…"
                title="Enter — отправить, Shift+Enter — новая строка"
                aria-label="Текст сообщения"></textarea>

              <button id="vx-chat-emoji" type="button" class="vx-chat-emoji"
                aria-label="Выбрать смайлик" title="Смайлики"
                aria-expanded="false" aria-controls="vx-chat-emoji-picker">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <circle cx="12" cy="12" r="9"/>
                  <circle cx="9" cy="10" r="1" class="vx-chat-emoji-eye"/>
                  <circle cx="15" cy="10" r="1" class="vx-chat-emoji-eye"/>
                  <path d="M8 14s1.4 2 4 2 4-2 4-2"/>
                </svg>
              </button>

              <div id="vx-chat-emoji-picker" class="vx-chat-emoji-picker"
                role="group" aria-label="Смайлики" hidden>
                <button type="button" data-vx-chat-emoji="😀" aria-label="😀">😀</button>
                <button type="button" data-vx-chat-emoji="😃" aria-label="😃">😃</button>
                <button type="button" data-vx-chat-emoji="😄" aria-label="😄">😄</button>
                <button type="button" data-vx-chat-emoji="😁" aria-label="😁">😁</button>
                <button type="button" data-vx-chat-emoji="😅" aria-label="😅">😅</button>
                <button type="button" data-vx-chat-emoji="😂" aria-label="😂">😂</button>
                <button type="button" data-vx-chat-emoji="🙂" aria-label="🙂">🙂</button>
                <button type="button" data-vx-chat-emoji="😉" aria-label="😉">😉</button>
                <button type="button" data-vx-chat-emoji="😊" aria-label="😊">😊</button>
                <button type="button" data-vx-chat-emoji="😍" aria-label="😍">😍</button>
                <button type="button" data-vx-chat-emoji="🥰" aria-label="🥰">🥰</button>
                <button type="button" data-vx-chat-emoji="😎" aria-label="😎">😎</button>
                <button type="button" data-vx-chat-emoji="🤔" aria-label="🤔">🤔</button>
                <button type="button" data-vx-chat-emoji="😢" aria-label="😢">😢</button>
                <button type="button" data-vx-chat-emoji="😡" aria-label="😡">😡</button>
                <button type="button" data-vx-chat-emoji="👍" aria-label="👍">👍</button>
                <button type="button" data-vx-chat-emoji="👎" aria-label="👎">👎</button>
                <button type="button" data-vx-chat-emoji="👋" aria-label="👋">👋</button>
                <button type="button" data-vx-chat-emoji="🙏" aria-label="🙏">🙏</button>
                <button type="button" data-vx-chat-emoji="❤️" aria-label="❤️">❤️</button>
                <button type="button" data-vx-chat-emoji="💙" aria-label="💙">💙</button>
                <button type="button" data-vx-chat-emoji="🔥" aria-label="🔥">🔥</button>
                <button type="button" data-vx-chat-emoji="🎉" aria-label="🎉">🎉</button>
                <button type="button" data-vx-chat-emoji="✅" aria-label="✅">✅</button>
              </div>
            </div>

            <button type="submit" class="vx-chat-send"
              aria-label="Отправить сообщение">Отправить</button>
          </form>
        </section>
        <aside id="vx-chat-details" class="vx-chat-details"
          aria-label="Информация о переписке">
          <div class="vx-chat-details-person">
            <div class="vx-chat-details-avatar">
              <span id="vx-chat-detail-peer-initial">В</span>
              <img id="vx-chat-detail-peer-image" alt="" hidden>
            </div>
            <strong id="vx-chat-detail-peer-name">Собеседник</strong>
            <span>Переписка в ВОРТЕКС</span>
          </div>
          <section class="vx-chat-details-section">
            <h3>Информация</h3>
            <p>Переписка по объявлению</p>
          </section>
          <section class="vx-chat-details-section">
            <h3>Объявление</h3>
            <div class="vx-chat-details-listing-image">
              <span id="vx-chat-detail-listing-placeholder" aria-hidden="true">◇</span>
              <img id="vx-chat-detail-listing-image" alt="" hidden>
            </div>
            <strong id="vx-chat-detail-listing-title">Объявление</strong>
            <span id="vx-chat-detail-listing-price" hidden></span>
          </section>
        </aside>
      </section>
    </div>
  `;
  document.body.append(chatDialog);

  const statusBox = document.getElementById("vx-chat-status");
  const authPanel = document.getElementById("vx-chat-auth");
  const inboxPanel = document.getElementById("vx-chat-inbox");
  const headerSignoutButton = document.getElementById("vx-chat-signout");
  if (inboxPanel && headerSignoutButton) {
    const syncHeaderSignoutVisibility = () => {
      headerSignoutButton.hidden = inboxPanel.hidden;
    };
    const headerSignoutObserver = new MutationObserver(syncHeaderSignoutVisibility);
    headerSignoutObserver.observe(inboxPanel, {
      attributes: true,
      attributeFilter: ["hidden"]
    });
    syncHeaderSignoutVisibility();
  }
  const inboxListPanel = document.getElementById("vx-chat-list-panel");
  const threadPanel = document.getElementById("vx-chat-thread");
  const inboxList = document.getElementById("vx-chat-list");
  const messagesBox = document.getElementById("vx-chat-messages");
  const messageInput = document.getElementById("vx-chat-message-input");
  const attachmentInput = document.getElementById("vx-chat-attachment-input");
  const attachmentPreview = document.getElementById("vx-chat-attachment-preview");
  const attachButton = document.getElementById("vx-chat-attach");
  const emojiButton = document.getElementById("vx-chat-emoji");
  const emojiPicker = document.getElementById("vx-chat-emoji-picker");
  const sendForm = document.getElementById("vx-chat-send-form");
  const chatAttachmentExtensions = new Map([
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
    ["application/pdf", "pdf"]
  ]);
  let selectedChatAttachment = null;
  const peerNameElement = document.getElementById("vx-chat-peer-name");
  const peerAvatarInitial = document.getElementById("vx-chat-peer-initial");
  const peerAvatarImage = document.getElementById("vx-chat-peer-image");
  const peerDetailName = document.getElementById("vx-chat-detail-peer-name");
  const peerDetailInitial = document.getElementById("vx-chat-detail-peer-initial");
  const peerDetailImage = document.getElementById("vx-chat-detail-peer-image");
  const detailListingTitle = document.getElementById("vx-chat-detail-listing-title");
  const detailListingPrice = document.getElementById("vx-chat-detail-listing-price");
  const detailListingImage = document.getElementById("vx-chat-detail-listing-image");
  const detailListingPlaceholder = document.getElementById("vx-chat-detail-listing-placeholder");
  let peerProfile = { displayName: "", avatarUrl: "" };
  let peerProfileRequest = 0;
  let peerAvatarRenderRequest = 0;

  function setStatus(message) {
    statusBox.textContent = message || "";
  }

  function renderPeerProfile() {
    const displayName = peerProfile.displayName || "Собеседник";
    const initial = peerProfile.displayName
      ? Array.from(peerProfile.displayName)[0]?.toLocaleUpperCase("ru")
      : "В";

    peerNameElement.textContent = displayName;
    peerAvatarInitial.textContent = initial || "В";
    if (peerDetailName) peerDetailName.textContent = displayName;
    if (peerDetailInitial) peerDetailInitial.textContent = initial || "В";

    const renderRequest = ++peerAvatarRenderRequest;
    if (peerDetailImage && peerDetailInitial) {
      peerDetailImage.onload = null;
      peerDetailImage.onerror = null;
      if (!peerProfile.avatarUrl) {
        peerDetailImage.hidden = true;
        peerDetailImage.removeAttribute("src");
        peerDetailInitial.hidden = false;
      } else {
        peerDetailInitial.hidden = true;
        peerDetailImage.hidden = false;
        peerDetailImage.onerror = () => {
          if (renderRequest !== peerAvatarRenderRequest) return;
          peerDetailImage.hidden = true;
          peerDetailImage.removeAttribute("src");
          peerDetailInitial.hidden = false;
        };
        peerDetailImage.src = peerProfile.avatarUrl;
      }
    }

    peerAvatarImage.onload = null;
    peerAvatarImage.onerror = null;

    if (!peerProfile.avatarUrl) {
      peerAvatarImage.hidden = true;
      peerAvatarImage.removeAttribute("src");
      peerAvatarInitial.hidden = false;
      return;
    }

    peerAvatarInitial.hidden = true;
    peerAvatarImage.hidden = false;
    peerAvatarImage.onerror = () => {
      if (renderRequest !== peerAvatarRenderRequest) return;
      peerAvatarImage.hidden = true;
      peerAvatarImage.removeAttribute("src");
      peerAvatarInitial.hidden = false;
    };
    peerAvatarImage.src = peerProfile.avatarUrl;
  }

  async function loadPeerProfile(conversationId, currentUserId, peerId, requestId) {
    if (!UUID_RE.test(peerId || "")) return;

    try {
      const { data, error } = await client
        .from("profiles")
        .select("id,display_name,avatar_path")
        .eq("id", peerId)
        .maybeSingle();

      if (error) throw error;
      if (requestId !== peerProfileRequest ||
          activeConversation?.id !== conversationId ||
          currentSession?.user?.id !== currentUserId) return;

      const displayName = typeof data?.display_name === "string"
        ? data.display_name.trim().slice(0, 80)
        : "";
      const expectedPath = `${peerId}/avatar.jpg`;
      let avatarUrl = "";

      if (data?.avatar_path === expectedPath) {
        try {
          const { data: imageData, error: imageError } = await client
            .storage
            .from("profile-avatars")
            .createSignedUrl(expectedPath, 3600);

          if (imageError) {
            console.warn("ВОРТЕКС: не удалось получить аватар собеседника.", imageError);
          } else {
            avatarUrl = imageData?.signedUrl || "";
          }
        } catch (imageError) {
          console.warn("ВОРТЕКС: не удалось получить аватар собеседника.", imageError);
        }
      }

      if (requestId !== peerProfileRequest ||
          activeConversation?.id !== conversationId ||
          currentSession?.user?.id !== currentUserId) return;

      peerProfile = { displayName, avatarUrl };
      renderPeerProfile();
      void loadMessages();
    } catch (error) {
      if (requestId === peerProfileRequest) {
        console.warn("ВОРТЕКС: не удалось загрузить профиль собеседника.", error);
      }
    }
  }

  function showChat() {
    if (!chatDialog.open) chatDialog.showModal();
    if (currentSession) {
      loadInbox();

      if (activeConversation && !threadPanel.hidden) {
        const currentUserId = currentSession.user.id;
        window.dispatchEvent(new CustomEvent("vortex:chat-thread-open", {
          detail: {
            conversationId: activeConversation.id,
            currentUserId,
            peerId: activeConversation.buyer_id === currentUserId
              ? activeConversation.seller_id
              : activeConversation.buyer_id
          }
        }));
      }
    } else {
      setStatus("Войдите или создайте аккаунт, чтобы открыть чат.");
    }
  }

  function stopRealtime() {
    if (realtimeChannel) {
      client.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
  }

  function updateCardButtons() {
    if (!cardsRoot) return;

    cardsRoot.querySelectorAll(":scope > .card[data-vx-listing-id]").forEach(card => {
      const listingId = card.dataset.vxListingId || "";
      if (!UUID_RE.test(listingId)) return;

      const ownerId = card.dataset.vxOwnerId || "";
      const existing = card.querySelector(".vx-chat-listing-button");

      if (currentSession?.user?.id && ownerId === currentSession.user.id) {
        existing?.remove();
        return;
      }

      if (existing) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "vx-chat-listing-button";
      button.textContent = "Написать в чат";
      button.dataset.vxListingId = listingId;
      card.append(button);
    });
  }

  function updateListingNotice() {
    const notice = document.getElementById("vx-chat-listing-note");
    if (!notice) return;

    const text = notice.querySelector("[data-chat-listing-note-text]");
    const button = notice.querySelector("[data-chat-login-from-form]");
    const saveLocalButton = notice.querySelector("[data-chat-save-local]");

    if (currentSession) {
      text.textContent =
        "Вы вошли. Объявление будет опубликовано на сервере; сообщения останутся внутри приложения. Фотографии пока не загружаются в Supabase.";
      button.hidden = true;
      saveLocalButton.hidden = true;
    } else {
      text.textContent =
        "Без входа объявление сохраняется только на этом устройстве. Войдите, чтобы опубликовать его для всех и пользоваться чатом.";
      button.hidden = false;
    }
  }

  async function applySession(session) {
    currentSession = session || null;
    authPanel.hidden = Boolean(currentSession);
    inboxPanel.hidden = !currentSession;

    if (currentSession) {
      document.getElementById("vx-chat-account-name").textContent =
        currentSession.user.email || "Аккаунт ВОРТЕКС";
      updateCardButtons();
      updateListingNotice();
      startNotificationChannel(currentSession.user.id);
      if (pendingPushCallRoute) {
        void openPushCallConversation();
      } else if (pendingListing) {
        const queued = pendingListing;
        pendingListing = null;
        startConversation(queued);
      } else {
        loadInbox();
      }
    } else {
            stopNotificationChannel();
      stopRealtime();
      chatDialog.classList.remove("vx-chat-thread-open");
      activeConversation = null;
      threadPanel.hidden = true;
      inboxListPanel.hidden = false;
      updateCardButtons();
      updateListingNotice();
      if (pendingPushCallRoute && !chatDialog.open) {
        chatDialog.showModal();
        setStatus("Войдите в аккаунт, чтобы открыть входящий звонок.");
      }
    }
  }

  async function loadInbox() {
    if (!currentSession) return;

    const { data, error } = await client
      .from("conversations")
      .select("id,listing_id,buyer_id,seller_id,last_message_at,created_at")
      .order("last_message_at", { ascending: false })
      .limit(100);

    if (error) {
      setStatus("Не удалось загрузить переписки: " + error.message);
      return;
    }

        let conversations = Array.isArray(data) ? data : [];

    const { data: hiddenRows, error: hiddenError } = await client
      .from("conversation_hides")
      .select("conversation_id,hidden_at")
      .eq("user_id", currentSession.user.id);

    if (hiddenError) {
      setStatus("Не удалось загрузить скрытые переписки: " + hiddenError.message);
      return;
    }

    const hiddenByConversation = new Map(
      (Array.isArray(hiddenRows) ? hiddenRows : []).map(item => [
        item.conversation_id,
        Date.parse(item.hidden_at)
      ])
    );

    conversations = conversations.filter(conversation => {
      const hiddenAt = hiddenByConversation.get(conversation.id);
      if (hiddenAt === undefined) return true;

      const lastMessageAt = Date.parse(conversation.last_message_at || "");
      return Number.isFinite(hiddenAt)
        && Number.isFinite(lastMessageAt)
        && lastMessageAt > hiddenAt;
    });
    conversationCache.clear();
    const unreadCounts = new Map();
    if (conversations.length) {
      const userId = currentSession.user.id;
      const conversationIds = conversations.map(item => item.id);
      const { data: readRows, error: readError } = await client
        .from("conversation_reads")
        .select("conversation_id,last_read_at")
        .eq("user_id", userId)
        .in("conversation_id", conversationIds);
      if (readError) {
        setStatus("Не удалось загрузить отметки прочтения: " + readError.message);
        return;
      }

      const savedReadAt = new Map(
        (Array.isArray(readRows) ? readRows : []).map(item => [
          item.conversation_id,
          item.last_read_at
        ])
      );
      const readAtByConversation = new Map(
        conversations.map(conversation => {
          const readAt = Date.parse(
            savedReadAt.get(conversation.id)
              || conversation.created_at
              || "1970-01-01T00:00:00.000Z"
          );
          return [
            conversation.id,
            Number.isFinite(readAt) ? readAt : 0
          ];
        })
      );

      const earliestReadAt = Math.min(...readAtByConversation.values());
      const earliestReadIso = new Date(earliestReadAt).toISOString();
      const pageSize = 1000;
      let offset = 0;

      while (true) {
        const { data: messageRows, error: messagesError } = await client
          .from("messages")
          .select("conversation_id,created_at")
          .in("conversation_id", conversationIds)
          .neq("sender_id", userId)
          .gt("created_at", earliestReadIso)
          .order("created_at", { ascending: true })
          .range(offset, offset + pageSize - 1);

        if (messagesError) {
          setStatus(
            "Не удалось проверить непрочитанные сообщения: " + messagesError.message
          );
          return;
        }

        const page = Array.isArray(messageRows) ? messageRows : [];
        page.forEach(message => {
          const messageAt = Date.parse(message.created_at || "");
          const readAt = readAtByConversation.get(message.conversation_id) ?? 0;
          if (Number.isFinite(messageAt) && messageAt > readAt) {
            unreadCounts.set(
              message.conversation_id,
              (unreadCounts.get(message.conversation_id) || 0) + 1
            );
          }
        });

        if (page.length < pageSize) break;
        offset += pageSize;
      }
    }
    const listingIds = [...new Set(conversations.map(item => item.listing_id).filter(Boolean))];
    const listingDetails = new Map();

    if (listingIds.length) {
      const result = await client
        .from("listings")
        .select("id,title,price,image_path")
        .in("id", listingIds);
      (result.data || []).forEach(item => {
        const imageResult = item.image_path
          ? client.storage.from("listing-images").getPublicUrl(item.image_path)
          : null;
        listingDetails.set(item.id, {
          title: item.title || "",
          price: item.price || "",
          image: imageResult?.data?.publicUrl || ""
        });
      });
    }

    inboxList.replaceChildren();

    if (!conversations.length) {
      const empty = document.createElement("p");
      empty.className = "vx-chat-explainer";
      empty.textContent =
        "Переписок пока нет. Откройте опубликованное объявление другого пользователя и нажмите «Написать в чат».";
      inboxList.append(empty);
      return;
    }

    conversations.forEach(conversation => {
      const details = listingDetails.get(conversation.listing_id) || {};
      const title = details.title || "Объявление";
      conversation.listingTitle = title;
      conversation.listingPrice = details.price || "";
      conversation.listingImage = details.image || "";
      conversationCache.set(conversation.id, conversation);

            const row = document.createElement("div");
      row.className = "vx-chat-inbox-row";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "vx-chat-conversation";

      const role = conversation.seller_id === currentSession.user.id
        ? "Вы — автор объявления"
        : "Диалог по объявлению";
      const date = conversation.last_message_at
        ? new Date(conversation.last_message_at).toLocaleString("ru-RU", {
            day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
          })
        : "";

            const conversationText = document.createElement("span");
      conversationText.className = "vx-chat-conversation-text";
      conversationText.textContent = `${title}\n${role}${date ? " · " + date : ""}`;
      button.append(conversationText);

      const unreadCount = unreadCounts.get(conversation.id) || 0;
      if (unreadCount > 0) {
        const badge = document.createElement("span");
        badge.className = "vx-chat-unread-badge";
        badge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
        badge.setAttribute(
          "aria-label",
          `${unreadCount} непрочитанных сообщений`
        );
        button.append(badge);
      }
      button.addEventListener("click", () => openThread(conversation));
            row.append(button);

      const hideButton = document.createElement("button");
      hideButton.type = "button";
      hideButton.className = "vx-chat-hide-conversation";
      hideButton.textContent = "Скрыть";
      hideButton.title = "Скрыть только у себя; новое сообщение вернёт чат";

      hideButton.addEventListener("click", async event => {
        event.stopPropagation();
        const userId = currentSession?.user?.id;
        if (!userId) return;

        if (!window.confirm(
          `Скрыть переписку «${title}» только у себя? Новое сообщение вернёт её в список.`
        )) return;

        hideButton.disabled = true;

        try {
          const { error: deleteError } = await client
            .from("conversation_hides")
            .delete()
            .eq("user_id", userId)
            .eq("conversation_id", conversation.id);
          if (deleteError) throw deleteError;

          const { error: insertError } = await client
            .from("conversation_hides")
            .insert({
              user_id: userId,
              conversation_id: conversation.id
            });
          if (insertError) throw insertError;

          await loadInbox();
          setStatus("Переписка скрыта только у вас. Новое сообщение вернёт её в список.");
        } catch (error) {
          setStatus("Не удалось скрыть переписку: " + (error.message || "попробуйте позже"));
          hideButton.disabled = false;
        }
      });

      row.append(hideButton);
      inboxList.append(row);
    });
  }

  async function loadMessages() {
    if (!activeConversation || !currentSession) return;

    const conversationId = activeConversation.id;
    const { data, error } = await client
      .from("messages")
      .select("id,sender_id,body,created_at,attachment_path,attachment_name,attachment_mime,attachment_size")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      setStatus("Не удалось загрузить сообщения: " + error.message);
      return;
    }

    if (!activeConversation || activeConversation.id !== conversationId) return;

    const messages = (Array.isArray(data) ? data : []).reverse();
    const attachmentMessages = messages.filter(message => message.attachment_path);
    const signedAttachmentUrls = new Map();

    for (let offset = 0; offset < attachmentMessages.length; offset += 20) {
      const batch = attachmentMessages.slice(offset, offset + 20);
      const results = await Promise.all(batch.map(async message => {
        try {
          const { data: signedData, error: signedError } = await client
            .storage
            .from("chat-attachments")
            .createSignedUrl(message.attachment_path, 3600);

          if (signedError) throw signedError;

          return {
            path: message.attachment_path,
            url: signedData?.signedUrl || ""
          };
        } catch (signedError) {
          console.warn(
            "Не удалось открыть вложение чата:",
            signedError?.message || signedError
          );
          return { path: message.attachment_path, url: "" };
        }
      }));

      results.forEach(result => {
        signedAttachmentUrls.set(result.path, result.url);
      });
    }

    if (!activeConversation || activeConversation.id !== conversationId) return;
    messagesBox.replaceChildren();

    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "vx-chat-explainer";
      empty.textContent = "Напишите первое сообщение в этой переписке.";
      messagesBox.append(empty);
    }

    const now = new Date();
    const makeDateKey = date => [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
    const todayKey = makeDateKey(now);
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = makeDateKey(yesterday);
    let previousDateKey = "";

    for (const message of messages) {
      const messageDate = message.created_at ? new Date(message.created_at) : null;
      if (messageDate && Number.isFinite(messageDate.getTime())) {
        const dateKey = makeDateKey(messageDate);
        if (dateKey !== previousDateKey) {
          const separator = document.createElement("div");
          separator.className = "vx-chat-date-separator";
          if (dateKey === todayKey) {
            separator.textContent = "Сегодня";
          } else if (dateKey === yesterdayKey) {
            separator.textContent = "Вчера";
          } else {
            const options = { day: "numeric", month: "long" };
            if (messageDate.getFullYear() !== now.getFullYear()) {
              options.year = "numeric";
            }
            separator.textContent = messageDate.toLocaleDateString("ru-RU", options);
          }
          messagesBox.append(separator);
          previousDateKey = dateKey;
        }
      }

      const isMine = message.sender_id === currentSession.user.id;
      const item = document.createElement("article");
      item.className = "vx-chat-message" + (isMine ? " mine" : " peer-message");

      const author = document.createElement("strong");
      author.className = "vx-chat-message-author";
      author.textContent = isMine
        ? "Вы"
        : (peerProfile.displayName || "Собеседник");

      const body = document.createElement("div");
      body.className = "vx-chat-message-body";
      body.textContent = message.body || "";
      body.hidden =
        Boolean(message.attachment_path) &&
        ["image/jpeg", "image/png", "image/webp"].includes(message.attachment_mime) &&
        String(message.body || "").trim().startsWith("📎 ");

      const time = document.createElement("small");
      time.className = "vx-chat-message-time";
      time.textContent = messageDate && Number.isFinite(messageDate.getTime())
        ? messageDate.toLocaleTimeString("ru-RU", {
            hour: "2-digit", minute: "2-digit"
          })
        : "";

      if (!isMine) {
        const avatar = document.createElement("span");
        avatar.className = "vx-chat-message-avatar";
        avatar.setAttribute("aria-hidden", "true");

        const initial = peerProfile.displayName
          ? Array.from(peerProfile.displayName)[0]?.toLocaleUpperCase("ru") || "В"
          : "В";
        avatar.textContent = initial;

        if (peerProfile.avatarUrl) {
          const image = document.createElement("img");
          image.alt = "";
          image.addEventListener("error", () => {
            avatar.textContent = initial;
          }, { once: true });
          avatar.append(image);
          image.src = peerProfile.avatarUrl;
        }

        item.append(avatar);
      }

      item.append(author, body);

      if (message.attachment_path) {
        item.classList.add("has-attachment");

        const attachmentName = String(message.attachment_name || "Вложение");
        const attachmentUrl = signedAttachmentUrls.get(message.attachment_path) || "";
        const attachment = document.createElement("div");
        attachment.className = "vx-chat-message-attachment";

        if (
          attachmentUrl &&
          ["image/jpeg", "image/png", "image/webp"].includes(message.attachment_mime)
        ) {
          item.classList.add("vx-chat-media-only");
          const link = document.createElement("a");
          link.className = "vx-chat-message-attachment-link";
          link.href = attachmentUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.setAttribute("aria-label", "Открыть изображение: " + attachmentName);

          const image = document.createElement("img");
          image.className = "vx-chat-message-attachment-image";
          image.src = attachmentUrl;
          image.alt = attachmentName;
          image.loading = "lazy";
          image.decoding = "async";

          link.append(image);
          attachment.append(link);
        } else if (attachmentUrl && message.attachment_mime === "application/pdf") {
          const link = document.createElement("a");
          link.className = "vx-chat-message-attachment-pdf";
          link.href = attachmentUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";

          const badge = document.createElement("span");
          badge.className = "vx-chat-message-attachment-badge";
          badge.textContent = "PDF";

          const name = document.createElement("span");
          name.className = "vx-chat-message-attachment-name";
          name.textContent = attachmentName;

          link.append(badge, name);
          attachment.append(link);
        } else {
          const unavailable = document.createElement("span");
          unavailable.className = "vx-chat-message-attachment-unavailable";
          unavailable.textContent = "Вложение недоступно: " + attachmentName;
          attachment.append(unavailable);
        }

        item.append(attachment);
      }

      item.append(time);
      messagesBox.append(item);
    }

    messagesBox.scrollTop = messagesBox.scrollHeight;
        const latestMessage = messages[messages.length - 1];
    const userId = currentSession?.user?.id;
    if (
      userId
      && latestMessage?.created_at
      && activeConversation?.id === conversationId
    ) {
      const { error: readError } = await client
        .from("conversation_reads")
        .upsert({
          user_id: userId,
          conversation_id: conversationId,
          last_read_at: latestMessage.created_at
        }, { onConflict: "user_id,conversation_id" });

      if (readError) {
        setStatus(
          "Не удалось обновить отметку прочтения: " + readError.message
        );
      }
    }
  }

  function openThread(conversation, callId = "") {
    clearSelectedChatAttachment();
    setEmojiPickerOpen(false);
    activeConversation = conversation;
    inboxListPanel.hidden = true;
    threadPanel.hidden = false;
    chatDialog.classList.add("vx-chat-thread-open");
    document.getElementById("vx-chat-thread-title").textContent =
      conversation.listingTitle || "Объявление";
    if (detailListingTitle) {
      detailListingTitle.textContent = conversation.listingTitle || "Объявление";
    }
    const priceElement = document.getElementById("vx-chat-listing-price");
    const priceText = String(conversation.listingPrice || "").trim();
    if (detailListingPrice) {
      detailListingPrice.textContent = priceText;
      detailListingPrice.hidden = !priceText;
    }
    if (priceElement) {
      priceElement.textContent = priceText;
      priceElement.hidden = !priceText;
    }

    const listingImageElement = document.getElementById("vx-chat-listing-image");
    const listingPlaceholder = document.getElementById("vx-chat-listing-placeholder");
    const listingImage = String(conversation.listingImage || "").trim();
    if (listingImageElement && listingPlaceholder) {
      if (listingImage) {
        listingImageElement.onerror = () => {
          listingImageElement.hidden = true;
          listingPlaceholder.hidden = false;
        };
        listingImageElement.src = listingImage;
        listingImageElement.hidden = false;
        listingPlaceholder.hidden = true;
      } else {
        listingImageElement.onerror = null;
        listingImageElement.removeAttribute("src");
        listingImageElement.hidden = true;
        listingPlaceholder.hidden = false;
      }
    }
    if (detailListingImage && detailListingPlaceholder) {
      if (listingImage) {
        detailListingImage.onerror = () => {
          detailListingImage.hidden = true;
          detailListingPlaceholder.hidden = false;
        };
        detailListingImage.src = listingImage;
        detailListingImage.hidden = false;
        detailListingPlaceholder.hidden = true;
      } else {
        detailListingImage.onerror = null;
        detailListingImage.removeAttribute("src");
        detailListingImage.hidden = true;
        detailListingPlaceholder.hidden = false;
      }
    }

    const currentUserId = currentSession?.user?.id || "";
    const peerId = conversation.buyer_id === currentUserId
      ? conversation.seller_id
      : conversation.buyer_id;
    const profileRequest = ++peerProfileRequest;
    peerProfile = { displayName: "", avatarUrl: "" };
    renderPeerProfile();
    void loadPeerProfile(conversation.id, currentUserId, peerId, profileRequest);

    window.dispatchEvent(new CustomEvent("vortex:chat-thread-open", {
      detail: { conversationId: conversation.id, currentUserId, peerId, callId: callId || "" }
    }));

    stopRealtime();
    realtimeChannel = client
      .channel("vx-chat-" + conversation.id)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: "conversation_id=eq." + conversation.id
      }, () => loadMessages())
      .subscribe();

    loadMessages();
  }

  async function openPushCallConversation() {
    if (!pendingPushCallRoute || !currentSession || pushCallOpenPromise) return;

    const target = pendingPushCallRoute;
    const userId = currentSession.user.id;

    pushCallOpenPromise = (async () => {
      if (!chatDialog.open) chatDialog.showModal();

      const { data, error } = await client
        .from("conversations")
        .select("id,listing_id,buyer_id,seller_id,last_message_at,created_at")
        .eq("id", target.conversationId)
        .maybeSingle();

      if (currentSession?.user?.id !== userId) return;

      if (error) {
        setStatus("Не удалось открыть переписку для звонка: " + error.message);
        return;
      }

      if (!data || (data.buyer_id !== userId && data.seller_id !== userId)) {
        setStatus("Переписка для звонка недоступна. Возможно, приглашение истекло.");
        return;
      }

      openThread({
        ...data,
        listingTitle: "Объявление",
        listingPrice: "",
        listingImage: ""
      }, target.callId);

      pendingPushCallRoute = null;

      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("vxConversation");
      cleanUrl.searchParams.delete("vxCall");
      window.history.replaceState(
        window.history.state,
        "",
        cleanUrl.pathname + cleanUrl.search + cleanUrl.hash
      );
    })();

    try {
      await pushCallOpenPromise;
    } catch (error) {
      console.warn("Не удалось открыть переписку из push:", error);
      setStatus("Не удалось открыть входящий звонок. Попробуйте обновить страницу.");
    } finally {
      pushCallOpenPromise = null;
    }
  }

  async function startConversation(listing) {
    if (!currentSession) {
      pendingListing = listing;
      showChat();
      return;
    }

    if (!UUID_RE.test(listing.id)) {
      setStatus("У этого объявления нет серверного ID, поэтому чат пока недоступен.");
      return;
    }

    setStatus("Открываем переписку…");

    const { data, error } = await client.rpc("vx_start_conversation", {
      p_listing_id: listing.id
    });

    if (error) {
      const message = error.message || "Не удалось начать переписку.";
      setStatus(message.includes("со своим объявлением")
        ? "Нельзя начать чат со своего объявления."
        : message);
      return;
    }

    const conversationId = Array.isArray(data) ? data[0] : data;
    if (!UUID_RE.test(String(conversationId || ""))) {
      setStatus("Сервер не вернул ID переписки. Обновите страницу и попробуйте снова.");
      return;
    }

    const conversation = conversationCache.get(conversationId) || {
      id: conversationId,
      listing_id: listing.id,
      buyer_id: currentSession.user.id,
      listingTitle: listing.title || "Объявление",
      listingPrice: listing.price || "",
      listingImage: listing.image || ""
    };

    conversation.listingTitle = listing.title || conversation.listingTitle;
    conversation.listingPrice = listing.price || conversation.listingPrice || "";
    conversation.listingImage = listing.image || conversation.listingImage || "";
    openThread(conversation);
    loadInbox();
  }

  launchButton.addEventListener("click", showChat);

  chatDialog.querySelectorAll("[data-chat-close]").forEach(button => {
    button.addEventListener("click", () => chatDialog.close());
  });

  chatDialog.addEventListener("click", event => {
    if (event.target === chatDialog) chatDialog.close();
  });

  document.getElementById("vx-chat-auth-form").addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("vx-chat-email").value.trim();
    const password = document.getElementById("vx-chat-password").value;

    setStatus("Входим в аккаунт…");
    const { error } = await client.auth.signInWithPassword({ email, password });

    if (error) {
      setStatus(/invalid login credentials/i.test(error.message)
        ? "Не удалось войти. Проверьте email и пароль."
        : error.message);
    } else {
      setStatus("Вход выполнен.");
    }
  });

  document.getElementById("vx-chat-signup").addEventListener("click", async () => {
    const email = document.getElementById("vx-chat-email").value.trim();
    const password = document.getElementById("vx-chat-password").value;

    if (!email || password.length < 8) {
      setStatus("Введите email и пароль длиной не менее 8 символов.");
      return;
    }

    setStatus("Создаём аккаунт…");
    const redirectTo = new URL("./", window.location.href).href;
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo }
    });

    if (error) {
      setStatus(error.message);
    } else if (data.session) {
      setStatus("Аккаунт создан. Теперь можно пользоваться чатом.");
    } else {
      setStatus(
        "Аккаунт создан. Если Supabase попросит подтвердить email, перейдите по ссылке из письма. Переписка всё равно будет внутри ВОРТЕКС."
      );
    }
  });

  document.getElementById("vx-chat-signout").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) setStatus("Не удалось выйти: " + error.message);
  });

  document.getElementById("vx-chat-refresh").addEventListener("click", loadInbox);
  const desktopChatNav = chatDialog.querySelector(".vx-chat-desktop-nav");
  desktopChatNav?.addEventListener("click", event => {
    const button = event.target.closest("[data-vx-chat-nav]");
    if (!button || !desktopChatNav.contains(button)) return;

    const action = button.dataset.vxChatNav;
    if (action === "home") {
      chatDialog.close();
      const homeButton = document.querySelector(
        '#vortex-mobile-nav [data-vortex-action="home"]'
      );
      if (homeButton) {
        homeButton.click();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const targetSelectorByAction = {
      profile: "#vx-profile-top",
      support: "#vx-support-top, .vx-support-top",
      vihor: "#vx-vihor-trigger-mobile, #vx-vihor-trigger, [data-vortex-action='vihor']",
      favorites: "#vx-favorites-top",
      subscriptions: "#vx-subscriptions-top",
      settings: "#vx-open, #openSettings, .settings-open-button"
    };
    const labelByAction = {
      profile: "Профиль",
      support: "Поддержка",
      vihor: "Вихрь",
      favorites: "Избранное",
      subscriptions: "Подписки",
      settings: "Настройки"
    };
    const targetSelector = targetSelectorByAction[action];
    const target = targetSelector ? document.querySelector(targetSelector) : null;

    if (!target) {
      setStatus(`Кнопка «${labelByAction[action] || "Выбранный раздел"}» пока недоступна.`);
      return;
    }

    chatDialog.close();
    target.click();
  });


  document.getElementById("vx-chat-back").addEventListener("click", () => {
    stopRealtime();
    chatDialog.classList.remove("vx-chat-thread-open");
    activeConversation = null;
    peerProfileRequest++;
    peerProfile = { displayName: "", avatarUrl: "" };
    renderPeerProfile();
    threadPanel.hidden = true;
    inboxListPanel.hidden = false;
    loadInbox();
  });

  function resizeChatMessageInput() {
    messageInput.style.height = "auto";
    const maxHeight = 120;
    const contentHeight = messageInput.scrollHeight;
    messageInput.style.height = `${Math.min(contentHeight, maxHeight)}px`;
    messageInput.style.overflowY = contentHeight > maxHeight ? "auto" : "hidden";
  }

  let rememberedSelectionStart = 0;
  let rememberedSelectionEnd = 0;

  function rememberMessageSelection() {
    rememberedSelectionStart = messageInput.selectionStart;
    rememberedSelectionEnd = messageInput.selectionEnd;
  }

  messageInput.addEventListener("input", () => {
    resizeChatMessageInput();
    rememberMessageSelection();
  });
  messageInput.addEventListener("click", rememberMessageSelection);
  messageInput.addEventListener("keyup", rememberMessageSelection);
  messageInput.addEventListener("select", rememberMessageSelection);
  resizeChatMessageInput();

  function getSafeChatAttachmentName(name) {
    const cleaned = String(name || "attachment")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/[\\/]/g, "_")
      .trim();

    return Array.from(cleaned).slice(0, 255).join("") || "attachment";
  }

  function formatChatFileSize(size) {
    if (size >= 1024 * 1024) {
      return `${(size / (1024 * 1024)).toFixed(1)} МБ`;
    }
    return `${Math.max(1, Math.ceil(size / 1024))} КБ`;
  }

  function clearSelectedChatAttachment() {
    selectedChatAttachment = null;
    attachmentInput.value = "";
    attachmentPreview.replaceChildren();
    attachmentPreview.hidden = true;
  }

  attachButton.addEventListener("click", () => {
    if (!attachButton.disabled) attachmentInput.click();
  });

  attachmentInput.addEventListener("change", () => {
    const file = attachmentInput.files?.[0] || null;
    clearSelectedChatAttachment();
    if (!file) return;

    if (!chatAttachmentExtensions.has(file.type)) {
      setStatus("Поддерживаются только JPG, PNG, WebP и PDF.");
      return;
    }

    if (file.size < 1 || file.size > 10 * 1024 * 1024) {
      setStatus("Размер файла должен быть не более 10 МБ.");
      return;
    }

    selectedChatAttachment = file;

    const icon = document.createElement("span");
    icon.className = "vx-chat-attachment-preview-icon";
    icon.textContent = file.type === "application/pdf" ? "PDF" : "IMG";

    const name = document.createElement("span");
    name.className = "vx-chat-attachment-preview-name";
    name.textContent =
      `${getSafeChatAttachmentName(file.name)} · ${formatChatFileSize(file.size)}`;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "vx-chat-attachment-preview-remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Убрать вложение");
    remove.addEventListener("click", () => {
      clearSelectedChatAttachment();
      messageInput.focus();
    });

    attachmentPreview.append(icon, name, remove);
    attachmentPreview.hidden = false;
  });

  function setEmojiPickerOpen(isOpen) {
    emojiPicker.hidden = !isOpen;
    emojiButton.setAttribute("aria-expanded", String(isOpen));
  }

  emojiButton.addEventListener("click", () => {
    setEmojiPickerOpen(emojiPicker.hidden);
  });

  emojiPicker.querySelectorAll("[data-vx-chat-emoji]").forEach(button => {
    button.addEventListener("click", () => {
      const emoji = button.dataset.vxChatEmoji || "";
      const valueLength = messageInput.value.length;
      const start = Math.max(0, Math.min(rememberedSelectionStart, valueLength));
      const end = Math.max(start, Math.min(rememberedSelectionEnd, valueLength));

      messageInput.focus();
      messageInput.setRangeText(emoji, start, end, "end");
      messageInput.dispatchEvent(new Event("input", { bubbles: true }));
      setEmojiPickerOpen(false);
    });
  });

  document.addEventListener("pointerdown", event => {
    if (emojiPicker.hidden) return;
    const target = event.target;
    if (
      target instanceof Node &&
      !emojiPicker.contains(target) &&
      !emojiButton.contains(target)
    ) {
      setEmojiPickerOpen(false);
    }
  });

  messageInput.addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.shiftKey ||
        event.ctrlKey || event.altKey || event.metaKey ||
        event.isComposing || event.keyCode === 229) return;

    event.preventDefault();
    messageInput.form?.requestSubmit();
  });

  sendForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentSession || !activeConversation) {
      setStatus("Войдите в аккаунт, чтобы отправить сообщение.");
      return;
    }

    const attachmentFile = selectedChatAttachment;
    const typedBody = messageInput.value.trim();

    if (!typedBody && !attachmentFile) {
      setStatus("Напишите сообщение или прикрепите файл.");
      messageInput.focus();
      return;
    }

    const sendButton = sendForm.querySelector('[type="submit"]');
    if (!sendButton || sendButton.disabled) return;

    const conversationId = activeConversation.id;
    const senderId = currentSession.user.id;
    const safeAttachmentName = attachmentFile
      ? getSafeChatAttachmentName(attachmentFile.name)
      : "";
    const body = typedBody || `📎 ${safeAttachmentName}`;

    sendButton.disabled = true;
    messageInput.disabled = true;
    attachmentInput.disabled = true;
    attachButton.disabled = true;
    emojiButton.disabled = true;
    setEmojiPickerOpen(false);

    let uploadedPath = "";
    let cleanupPathOnDatabaseError = "";
    let sentMessages = null;

    try {
      const row = {
        conversation_id: conversationId,
        sender_id: senderId,
        body
      };

      if (attachmentFile) {
        const extension = chatAttachmentExtensions.get(attachmentFile.type);

        if (
          !extension ||
          attachmentFile.size < 1 ||
          attachmentFile.size > 10 * 1024 * 1024
        ) {
          throw new Error("Выберите JPG, PNG, WebP или PDF размером до 10 МБ.");
        }

        const attachmentId = window.crypto?.randomUUID?.();
        if (!attachmentId) {
          throw new Error("Браузер не поддерживает безопасную загрузку файлов.");
        }

        const path =
          `${conversationId}/${senderId}/${attachmentId}.${extension}`;

        const { error: uploadError } = await client
          .storage
          .from("chat-attachments")
          .upload(path, attachmentFile, {
            cacheControl: "3600",
            contentType: attachmentFile.type,
            upsert: false
          });

        if (uploadError) {
          throw new Error("Не удалось загрузить файл: " + uploadError.message);
        }

        uploadedPath = path;
        row.attachment_path = path;
        row.attachment_name = safeAttachmentName;
        row.attachment_mime = attachmentFile.type;
        row.attachment_size = attachmentFile.size;
      }

      const { data, error } = await client
        .from("messages")
        .insert(row)
        .select("id");

      if (error) {
        cleanupPathOnDatabaseError = uploadedPath;
        uploadedPath = "";
        throw new Error("Не удалось отправить сообщение: " + error.message);
      }

      sentMessages = data;
      uploadedPath = "";
    } catch (error) {
      if (cleanupPathOnDatabaseError) {
        try {
          const { error: cleanupError } = await client
            .storage
            .from("chat-attachments")
            .remove([cleanupPathOnDatabaseError]);

          if (cleanupError) {
            console.warn("Не удалось убрать неиспользуемое вложение:", cleanupError.message);
          }
        } catch (cleanupError) {
          console.warn("Не удалось убрать неиспользуемое вложение:", cleanupError);
        }
      }

      setStatus(error?.message || "Не удалось отправить сообщение.");
      return;
    } finally {
      sendButton.disabled = false;
      messageInput.disabled = false;
      attachmentInput.disabled = false;
      attachButton.disabled = false;
      emojiButton.disabled = false;
    }

    const sentId = Array.isArray(sentMessages) ? sentMessages[0]?.id : null;
    if (sentId && window.VORTEX_PUSH?.notifyMessage) {
      try {
        Promise.resolve(window.VORTEX_PUSH.notifyMessage(sentId)).catch(pushError => {
          console.warn("Push не отправлен:", pushError?.message || pushError);
        });
      } catch (pushError) {
        console.warn("Push не отправлен:", pushError?.message || pushError);
      }
    }

    messageInput.value = "";
    rememberedSelectionStart = 0;
    rememberedSelectionEnd = 0;
    resizeChatMessageInput();
    clearSelectedChatAttachment();
    setStatus(
      attachmentFile
        ? "Сообщение с вложением отправлено внутри ВОРТЕКС."
        : "Сообщение отправлено внутри ВОРТЕКС."
    );
    void loadMessages();
    void loadInbox();
  });
  if (cardsRoot) {
    cardsRoot.addEventListener("click", event => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest(".vx-chat-listing-button");
      if (!button) return;

      const card = button.closest(".card");
      if (!card) return;

      const listing = {
        id: button.dataset.vxListingId || "",
        title: card.querySelector("h3")?.textContent.trim() || "Объявление",
        price: card.querySelector(".price")?.textContent.trim() || "",
        image: card.querySelector(".card-image")?.src || ""
      };

      if (!currentSession) {
        pendingListing = listing;
        showChat();
        setStatus("Войдите или создайте аккаунт, чтобы написать автору объявления.");
      } else {
        if (!chatDialog.open) chatDialog.showModal();
        startConversation(listing);
      }
    });

    new MutationObserver(updateCardButtons)
      .observe(cardsRoot, { childList: true });

    updateCardButtons();
  }

  if (listingForm) {
    const notice = document.createElement("section");
    notice.id = "vx-chat-listing-note";
    notice.className = "vx-chat-listing-note";
    notice.innerHTML = `
      <span data-chat-listing-note-text></span>
      <br>
      <button type="button" data-chat-login-from-form>Войти или создать аккаунт</button>
      <button type="submit" class="vx-chat-secondary" data-chat-save-local hidden>Сохранить только в этом браузере</button>
    `;
    listingForm.append(notice);

    notice.querySelector("[data-chat-login-from-form]").addEventListener("click", showChat);
    updateListingNotice();

    async function uploadListingPhoto(dataURL) {
      const prefix = "data:image/jpeg;base64,";
      if (typeof dataURL !== "string" || !dataURL.startsWith(prefix)) {
        throw new Error("Фото не подготовлено в формате JPEG.");
      }

      const binary = atob(dataURL.slice(prefix.length));
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index++) {
        bytes[index] = binary.charCodeAt(index);
      }

      const blob = new Blob([bytes], { type: "image/jpeg" });
      if (blob.size === 0 || blob.size > 512000) {
        throw new Error("Фото должно быть в формате JPEG размером до 500 КБ.");
      }

      const fileId = window.crypto?.randomUUID?.()
        || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const path = `${currentSession.user.id}/${fileId}.jpg`;
      const { error } = await client.storage
        .from("listing-images")
        .upload(path, blob, {
          cacheControl: "31536000",
          contentType: "image/jpeg",
          upsert: false
        });

      if (error) throw error;
      return path;
    }

    listingForm.addEventListener("submit", async event => {
      if (listingForm.dataset.vxListingEditing === "true") {
        return;
      }
      if (event.submitter === notice.querySelector("[data-chat-save-local]")) {
        return;
      }
      if (!currentSession) {
        event.preventDefault();
        event.stopImmediatePropagation();
        notice.querySelector("[data-chat-listing-note-text]").textContent =
          "Объявления без входа сохраняются только в этом браузере. "
          + "Войдите, чтобы опубликовать объявление на сервере.";
        notice.querySelector("[data-chat-login-from-form]").hidden = false;
        notice.querySelector("[data-chat-save-local]").hidden = false;
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      const data = new FormData(listingForm);
      const get = name => String(data.get(name) || "").trim();
      const imageWasAdded = Boolean(get("image"));
      const submitButton = listingForm.querySelector('[type="submit"]');

      if (submitButton) submitButton.disabled = true;
      notice.querySelector("[data-chat-listing-note-text]").textContent =
        "Публикуем объявление на сервере…";

      try {
        const listingData = {
          owner_id: currentSession.user.id,
          category: get("category"),
          location: get("location"),
          title: get("title"),
          description: get("description"),
          price: get("price"),
          contact: get("contact"),
          highlights: data.getAll("highlights"),
rooms: get("category") === "housing" ? (get("rooms") || null) : null,
area_sqm: get("category") === "housing" && get("area_sqm") !== ""
  ? Number(get("area_sqm"))
  : null,
employment: get("category") === "jobs" ? (get("employment") || null) : null,
salary: get("category") === "jobs" && get("salary") !== ""
  ? Number(get("salary"))
  : null,
pet_kind: get("category") === "pets" ? (get("pet_kind") || null) : null,
condition: get("category") === "sales" ? (get("condition") || null) : null
        };

        if (imageWasAdded) {
          notice.querySelector("[data-chat-listing-note-text]").textContent =
            "Загружаем фото объявления…";
          try {
            listingData.image_path = await uploadListingPhoto(get("image"));
          } catch (uploadError) {
            notice.querySelector("[data-chat-listing-note-text]").textContent =
              "Не удалось загрузить фото: " +
              (uploadError.message || "попробуйте позже");
            return;
          }
        }

        notice.querySelector("[data-chat-listing-note-text]").textContent =
          "Публикуем объявление на сервере…";
        const { error } = await client
          .from("listings")
          .insert(listingData);

        if (error) {
          notice.querySelector("[data-chat-listing-note-text]").textContent =
            "Не удалось опубликовать: " + error.message
            + (listingData.image_path
              ? " Фото загружено, но не привязано к объявлению."
              : "");
          return;
        }

        listingForm.reset();
        document.getElementById("removeListingImage")?.click();
        document.getElementById("listingDialog")?.close();

        const query = document.getElementById("query");
        const city = document.getElementById("city");
        const category = document.getElementById("categoryFilter");
        if (query) query.value = "";
        if (city) city.value = "";
        if (category) category.value = "all";

        if (typeof window.VORTEX_RELOAD_LISTINGS === "function") {
          await window.VORTEX_RELOAD_LISTINGS();
        }

        alert(imageWasAdded
          ? "Объявление и фото опубликованы для всех. Теперь можно получать сообщения в чате."
          : "Объявление опубликовано для всех. Теперь можно получать сообщения в чате.");
      } catch (error) {
        notice.querySelector("[data-chat-listing-note-text]").textContent =
          "Ошибка соединения: " + (error.message || "попробуйте позже");
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    }, true);
  }

    window.addEventListener("vortex:notifications-changed", event => {
    if (event.detail?.enabled === true && currentSession?.user?.id) {
      startNotificationChannel(currentSession.user.id);
    } else {
      stopNotificationChannel();
    }
  });

  client.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => applySession(session), 0);
  });


  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      setStatus("Не удалось проверить вход в аккаунт.");
      return;
    }
    applySession(data.session);
  });

  window.setInterval(() => {
    if (chatDialog.open && currentSession && !activeConversation) loadInbox();
  }, 12000);
})();
