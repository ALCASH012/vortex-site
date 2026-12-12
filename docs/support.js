(() => {
  const supportUrl = "https://t.me/v0rtex_help";

  const style = document.createElement("style");
  style.textContent = `
    .vx-support-top,
    .vx-support-mobile {
      color: inherit;
      text-decoration: none;
    }

    .vx-support-top {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 12px;
      border: 1px solid rgba(255,255,255,.2);
      border-radius: 13px;
      color: #f0e3c9;
      background: rgba(255,255,255,.08);
      font: inherit;
      font-weight: 700;
    }

    .vx-support-mobile {
      display: flex;
      flex: 0 0 57px;
      min-width: 57px;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 5px 2px;
      color: #a3a8ad;
      text-align: center;
    }

    .vx-support-mobile span { font-size: 21px; line-height: 1.1; }
    .vx-support-mobile small { font-size: 9px; }

    body.light-theme .vx-support-top { color: #155e4b; }
    body.light-theme .vx-support-mobile { color: #68756e; }

    @media (max-width: 760px) {
      .vx-support-top {
        width: 38px;
        height: 38px;
        justify-content: center;
        padding: 0;
      }
      .vx-support-top span:last-child { display: none; }
    }
  `;
  document.head.appendChild(style);

  function makeLink(className, mobile = false) {
    const link = document.createElement("a");
    link.className = className;
    link.href = supportUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Связаться с поддержкой в Telegram");

    link.innerHTML = mobile
      ? "<span aria-hidden='true'>✉</span><small>Поддержка</small>"
      : "<span aria-hidden='true'>✉</span><span>Поддержка</span>";

    return link;
  }

  const topNav = document.querySelector(".nav");
  if (topNav && !document.getElementById("vx-support-top")) {
    const topLink = makeLink("vx-support-top");
    topLink.id = "vx-support-top";

    const profileLink = document.getElementById("vx-profile-top");
    if (profileLink) profileLink.after(topLink);
    else topNav.appendChild(topLink);
  }

  const mobileNav = document.getElementById("vortex-mobile-nav");
  if (mobileNav && !mobileNav.querySelector(".vx-support-mobile")) {
    const mobileLink = makeLink("vx-support-mobile", true);
    const profileTab = mobileNav.querySelector('[data-vortex-action="profile"]');

    if (profileTab) profileTab.after(mobileLink);
    else mobileNav.appendChild(mobileLink);
  }
})();

/* VX_VIHOR_ASSISTANT_V1 */
(() => {
  if (document.getElementById("vx-vihor-dialog")) return;

  const supportUrl = "https://t.me/v0rtex_help";
  const style = document.createElement("style");
  style.textContent = `
    .vx-vihor-nav-trigger {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 38px;
      padding: 4px 10px;
      border: 1px solid rgba(91,167,247,.5);
      border-radius: 13px;
      color: #dceeff;
      background: linear-gradient(145deg,#101d2c,#07101c);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 0 16px rgba(36,135,255,.17);
    }
    .vx-vihor-nav-trigger:hover {
      border-color: #78baff;
      box-shadow: 0 0 20px rgba(36,135,255,.32);
    }
    .vx-vihor-nav-trigger:focus-visible,
    .vx-vihor-dialog button:focus-visible,
    .vx-vihor-dialog a:focus-visible {
      outline: 3px solid #78baff;
      outline-offset: 3px;
    }
    .vx-vihor-nav-trigger .vx-vihor-orb { --orb-size: 30px; }

    .vx-vihor-orb {
      --orb-size: 44px;
      position: relative;
      display: inline-flex;
      flex: 0 0 var(--orb-size);
      align-items: center;
      justify-content: center;
      width: var(--orb-size);
      height: var(--orb-size);
      border: 1px solid rgba(183,218,247,.78);
      border-radius: 50%;
      background:
        radial-gradient(circle at 31% 19%,#f2f7fb 0 3%,#8fa5ba 7%,#29394b 18%,
        #08111e 45%,#243950 72%,#b8c7d3 90%,#101824 100%);
      box-shadow: inset 0 1px 5px #ffffff9c, inset 0 -5px 10px #02060d,
        0 0 16px rgba(35,140,255,.56);
    }
    .vx-vihor-orb::after {
      content: "";
      position: absolute;
      inset: -8%;
      border: 1px solid rgba(74,164,255,.78);
      border-left-color: transparent;
      border-right-color: rgba(185,225,255,.95);
      border-radius: 50%;
      transform: rotate(-28deg) scaleY(.68);
      animation: vx-vihor-orbit 8s linear infinite;
      pointer-events: none;
    }
    .vx-vihor-face {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 18%;
      width: 67%;
      height: 67%;
      border: 1px solid rgba(90,133,174,.75);
      border-radius: 50%;
      background: radial-gradient(circle at 50% 37%,#0b1b2c,#02060c 74%);
      box-shadow: inset 0 0 12px rgba(28,124,255,.38), 0 0 9px rgba(32,140,255,.23);
    }
    .vx-vihor-face i {
      display: block;
      width: 13%;
      height: 34%;
      min-width: 4px;
      min-height: 7px;
      border-radius: 50%;
      background: #d9f7ff;
      box-shadow: 0 0 8px #58baff, 0 0 15px rgba(56,147,255,.9);
    }

    .vx-vihor-nav-trigger.vx-vihor-fallback {
      position: fixed;
      z-index: 1200;
      right: 16px;
      bottom: calc(90px + env(safe-area-inset-bottom, 0px));
      border-radius: 999px;
      padding: 5px 12px 5px 6px;
    }
    @media (max-width: 760px) {
      .vx-vihor-nav-trigger:not(.vx-vihor-fallback) {
        width: 38px;
        height: 38px;
        min-height: 38px;
        padding: 3px;
        border-radius: 12px;
      }
      .vx-vihor-nav-trigger-label { display: none; }
      .vx-vihor-nav-trigger .vx-vihor-orb { --orb-size: 28px; }
    }

    .vx-vihor-dialog {
      width: min(640px, calc(100vw - 24px));
      max-width: none;
      max-height: calc(100vh - 24px);
      max-height: calc(100dvh - 24px);
      padding: 0;
      overflow: hidden;
      border: 1px solid rgba(104,164,220,.55);
      border-radius: 22px;
      color: #eaf4ff;
      background: #07111f;
      box-shadow: 0 24px 80px rgba(0,0,0,.72), 0 0 35px rgba(35,125,235,.17);
    }
    .vx-vihor-dialog::backdrop {
      background: rgba(1,6,14,.78);
      backdrop-filter: blur(6px);
    }
    .vx-vihor-shell {
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 26px);
      max-height: calc(100dvh - 26px);
    }
    .vx-vihor-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 13px 17px;
      border-bottom: 1px solid rgba(149,189,225,.17);
      background: linear-gradient(110deg,#0c1b2c,#07111f);
    }
    .vx-vihor-header-copy { flex: 1; min-width: 0; }
    .vx-vihor-eyebrow {
      display: block;
      color: #82bfff;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .12em;
    }
    .vx-vihor-header h2 { margin: 2px 0 0; font-size: 20px; }
    .vx-vihor-close {
      width: 38px;
      height: 38px;
      border: 1px solid rgba(163,196,226,.3);
      border-radius: 11px;
      color: inherit;
      background: rgba(255,255,255,.06);
      font: inherit;
      font-size: 23px;
      cursor: pointer;
    }
    .vx-vihor-voice-toggle {
      min-height: 38px;
      padding: 6px 9px;
      border: 1px solid rgba(163,196,226,.3);
      border-radius: 11px;
      color: inherit;
      background: rgba(255,255,255,.06);
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      cursor: pointer;
    }
    .vx-vihor-voice-toggle[aria-pressed="true"] {
      border-color: #78baff;
      background: rgba(42,112,177,.28);
    }
    .vx-vihor-voice-toggle:disabled {
      cursor: not-allowed;
      opacity: .65;
    }
    .vx-vihor-intro,
    .vx-vihor-content {
      overflow-y: auto;
      padding: 18px 20px 20px;
    }
    .vx-vihor-intro[hidden],
    .vx-vihor-content[hidden],
    .vx-vihor-answer[hidden] { display: none !important; }
    .vx-vihor-intro-stage {
      display: flex;
      min-height: 170px;
      align-items: center;
      justify-content: center;
      gap: 22px;
    }
    .vx-vihor-orb-large { --orb-size: 118px; }
    .vx-vihor-intro .vx-vihor-orb-large {
      animation: vx-vihor-arrive .9s cubic-bezier(.2,.8,.25,1) both,
        vx-vihor-float 4s 1s ease-in-out infinite;
    }
    .vx-vihor-speech {
      position: relative;
      padding: 12px 15px;
      border: 1px solid rgba(151,194,232,.55);
      border-radius: 15px;
      color: #dcecff;
      background: rgba(28,48,70,.78);
      line-height: 1.5;
      animation: vx-vihor-speech-in .55s .35s ease-out both;
    }
    .vx-vihor-intro h3 { margin: 8px 0; font-size: 21px; }
    .vx-vihor-intro p,
    .vx-vihor-note,
    .vx-vihor-disclaimer {
      color: #bdcbd9;
      font-size: 13px;
      line-height: 1.55;
    }
    .vx-vihor-actions { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 15px; }
    .vx-vihor-primary,
    .vx-vihor-secondary,
    .vx-vihor-question {
      min-height: 42px;
      padding: 9px 13px;
      border: 1px solid rgba(130,184,232,.42);
      border-radius: 11px;
      color: #eaf4ff;
      background: #12263b;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .vx-vihor-primary {
      border-color: #78baff;
      color: #05101c;
      background: linear-gradient(135deg,#a5d8ff,#5faaff);
    }
    .vx-vihor-secondary { background: rgba(255,255,255,.05); }
    .vx-vihor-note { margin: 0 0 12px; }
    .vx-vihor-questions {
      display: grid;
      grid-template-columns: repeat(2,minmax(0,1fr));
      gap: 8px;
    }
    .vx-vihor-question {
      text-align: left;
      line-height: 1.35;
    }
    .vx-vihor-question:hover,
    .vx-vihor-question[aria-pressed="true"] {
      border-color: #78baff;
      background: #183652;
    }
    .vx-vihor-answer {
      margin-top: 13px;
      padding: 14px;
      border: 1px solid rgba(104,164,220,.35);
      border-radius: 14px;
      background: rgba(14,30,47,.9);
    }
    .vx-vihor-answer h3 { margin: 0 0 8px; font-size: 16px; line-height: 1.4; }
    .vx-vihor-answer-copy {
      margin: 0;
      color: #d1deeb;
      font-size: 13px;
      line-height: 1.6;
      white-space: pre-line;
    }
    .vx-vihor-disclaimer { margin: 13px 0 7px; font-size: 11px; }
    .vx-vihor-human {
      color: #91caff;
      font-size: 13px;
      font-weight: 700;
      text-underline-offset: 3px;
    }
    body.light-theme .vx-vihor-dialog {
      color: #253549;
      background: #f7fafc;
    }
    body.light-theme .vx-vihor-header {
      background: linear-gradient(110deg,#e5f1fc,#f7fafc);
    }
    body.light-theme .vx-vihor-voice-toggle {
      color: #253549;
      border-color: #c7d6e4;
      background: #fff;
    }
    body.light-theme .vx-vihor-voice-toggle[aria-pressed="true"] {
      color: #155e9a;
      border-color: #4a96d1;
      background: #e5f2ff;
    }
    body.light-theme .vx-vihor-intro p,
    body.light-theme .vx-vihor-note,
    body.light-theme .vx-vihor-disclaimer,
    body.light-theme .vx-vihor-answer-copy { color: #43566a; }
    body.light-theme .vx-vihor-question,
    body.light-theme .vx-vihor-secondary {
      color: #253549;
      border-color: #c7d6e4;
      background: #fff;
    }
    body.light-theme .vx-vihor-question:hover,
    body.light-theme .vx-vihor-question[aria-pressed="true"] { background: #e5f2ff; }
    body.light-theme .vx-vihor-answer { background: #edf5fc; border-color: #c5d8e9; }
    body.light-theme .vx-vihor-answer h3 { color: #1c344d; }
    body.light-theme .vx-vihor-human { color: #155e9a; }

    @keyframes vx-vihor-orbit { to { transform: rotate(332deg) scaleY(.68); } }
    @keyframes vx-vihor-arrive {
      0% { opacity: 0; transform: translateY(24px) scale(.48) rotate(-100deg); }
      68% { opacity: 1; transform: translateY(-5px) scale(1.07) rotate(8deg); }
      100% { transform: translateY(0) scale(1) rotate(0); }
    }
    @keyframes vx-vihor-float {
      0%,100% { translate: 0 0; }
      50% { translate: 0 -6px; }
    }
    @keyframes vx-vihor-speech-in {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @media (max-width: 520px) {
      .vx-vihor-dialog {
        width: calc(100vw - 16px);
        border-radius: 17px;
      }
      .vx-vihor-intro,
      .vx-vihor-content { padding: 14px; }
      .vx-vihor-intro-stage { min-height: 145px; gap: 13px; }
      .vx-vihor-orb-large { --orb-size: 96px; }
      .vx-vihor-questions { grid-template-columns: 1fr; gap: 7px; }
      .vx-vihor-question { min-height: 40px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .vx-vihor-orb::after,
      .vx-vihor-intro .vx-vihor-orb-large,
      .vx-vihor-speech { animation: none !important; }
    }
  `;
  document.head.appendChild(style);

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = "vx-vihor-trigger";
  trigger.className = "vx-vihor-nav-trigger";
  trigger.setAttribute("aria-label", "Открыть помощника Вихрь");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "vx-vihor-dialog");
  trigger.innerHTML = `
    <span class="vx-vihor-orb" aria-hidden="true"><span class="vx-vihor-face"><i></i><i></i></span></span>
    <span class="vx-vihor-nav-trigger-label">Вихрь</span>
  `;

  const topNav = document.querySelector(".nav");
  const supportLink = document.getElementById("vx-support-top");
  const mobileNav = document.getElementById("vortex-mobile-nav");
  if (topNav) {
    if (supportLink) supportLink.after(trigger);
    else topNav.append(trigger);
  } else if (!mobileNav) {
    trigger.classList.add("vx-vihor-fallback");
    document.body.append(trigger);
  }
  const triggers = [trigger];
  if (mobileNav) {
    const mobileTrigger = topNav ? trigger.cloneNode(true) : trigger;
    mobileTrigger.id = "vx-vihor-trigger-mobile";
    mobileTrigger.classList.remove("vx-vihor-fallback");
    const mobileSupportLink = mobileNav.querySelector(".vx-support-mobile");
    if (mobileSupportLink) mobileSupportLink.after(mobileTrigger);
    else mobileNav.append(mobileTrigger);
    if (mobileTrigger !== trigger) triggers.push(mobileTrigger);
  }

  const dialog = document.createElement("dialog");
  dialog.id = "vx-vihor-dialog";
  dialog.className = "vx-vihor-dialog";
  dialog.setAttribute("aria-labelledby", "vx-vihor-title");
  dialog.innerHTML = `
    <div class="vx-vihor-shell">
      <header class="vx-vihor-header">
        <span class="vx-vihor-orb" aria-hidden="true"><span class="vx-vihor-face"><i></i><i></i></span></span>
        <div class="vx-vihor-header-copy">
          <span class="vx-vihor-eyebrow">ПОМОЩНИК ВОРТЕКСА</span>
          <h2 id="vx-vihor-title">Вихрь</h2>
        </div>
        <button type="button" class="vx-vihor-voice-toggle" data-vx-voice-toggle aria-pressed="false">
          Голос: выкл.
        </button>
        <button type="button" class="vx-vihor-close" data-vx-close aria-label="Закрыть">×</button>
      </header>

      <section class="vx-vihor-intro" id="vx-vihor-intro">
        <div class="vx-vihor-intro-stage">
          <span class="vx-vihor-orb vx-vihor-orb-large" aria-hidden="true"><span class="vx-vihor-face"><i></i><i></i></span></span>
          <div class="vx-vihor-speech"><strong>К вашим услугам, сэр.</strong></div>
        </div>
        <h3>Привет! Давай познакомимся.</h3>
        <p>Я помогу разобраться с аккаунтом, сообщениями, поиском и созданием понятного объявления. Нажми «Начать» и выбери вопрос.</p>
        <div class="vx-vihor-actions">
          <button type="button" class="vx-vihor-primary" data-vx-start>Начать</button>
          <button type="button" class="vx-vihor-secondary" data-vx-skip>Пропустить знакомство</button>
        </div>
      </section>

      <section class="vx-vihor-content" id="vx-vihor-content" hidden>
        <p class="vx-vihor-note">Выбери вопрос — Вихрь покажет проверенную подсказку.</p>
        <div class="vx-vihor-questions" role="group" aria-label="Частые вопросы">
          <button type="button" class="vx-vihor-question" data-vx-question="account" aria-pressed="false">Как создать аккаунт, чтобы связаться с автором объявления?</button>
          <button type="button" class="vx-vihor-question" data-vx-question="message" aria-pressed="false">Как написать автору объявления?</button>
          <button type="button" class="vx-vihor-question" data-vx-question="clear" aria-pressed="false">Как составить понятное объявление?</button>
          <button type="button" class="vx-vihor-question" data-vx-question="publish" aria-pressed="false">Как создать и опубликовать объявление?</button>
          <button type="button" class="vx-vihor-question" data-vx-question="find" aria-pressed="false">Как найти нужное объявление?</button>
          <button type="button" class="vx-vihor-question" data-vx-question="manage" aria-pressed="false">Как управлять своим объявлением после публикации?</button>
        </div>

        <section class="vx-vihor-answer" id="vx-vihor-answer" aria-live="polite" hidden>
          <h3 id="vx-vihor-answer-title"></h3>
          <p class="vx-vihor-answer-copy" id="vx-vihor-answer-copy"></p>
        </section>

        <p class="vx-vihor-disclaimer">Сейчас Вихрь отвечает на вопросы из списка. Для другого вопроса можно написать человеку в поддержку.</p>
        <a class="vx-vihor-human" href="https://t.me/v0rtex_help" target="_blank" rel="noopener noreferrer">Связаться с поддержкой в Telegram</a>
      </section>
    </div>
  `;
  document.body.append(dialog);

  const answers = {
    account: {
      title: "Как создать аккаунт, чтобы связаться с автором объявления?",
      text: [
        "1. Открой объявление и нажми «Написать автору в чат».",
        "2. В окне «Сообщения» введи email и пароль длиной не менее 8 символов.",
        "3. Нажми «Создать аккаунт». Если сайт попросит подтвердить email, перейди по ссылке из письма. Затем войди и вернись к объявлению.",
        "Переписка ведётся внутри ВОРТЕКСа, а не по почте."
      ].join("\n")
    },
    message: {
      title: "Как написать автору объявления?",
      text: [
        "1. Открой объявление другого пользователя.",
        "2. Нажми «Написать автору в чат».",
        "3. Если появится запрос, войди в аккаунт или создай его, а затем отправь сообщение в чате.",
        "Сообщения и переписки находятся внутри ВОРТЕКСа."
      ].join("\n")
    },
    clear: {
      title: "Как составить понятное объявление?",
      text: [
        "1. Выбери подходящий раздел.",
        "2. В заголовке коротко напиши, что именно предлагаешь или ищешь.",
        "3. Укажи место и добавь в описание важные подробности: условия, сроки и требования, если они есть.",
        "4. Заполни цену и контакт так, как это действительно предусмотрено твоим предложением.",
        "",
        "Шаблон:",
        "«Предлагаю/ищу [что] в [место]. Важные детали: [условия и сроки]. Цена или другие условия: [указать]. Связаться: [контакт]».",
        "",
        "Не добавляй выдуманные сведения. Перед публикацией проверь, сможет ли незнакомый человек понять, что предлагается и что делать дальше."
      ].join("\n")
    },
    publish: {
      title: "Как создать и опубликовать объявление?",
      text: [
        "1. Открой форму «Новое объявление» на сайте.",
        "2. Выбери раздел и заполни поля объявления: заголовок, место, описание, цену и контакт.",
        "3. Проверь текст и отправь форму.",
        "Чтобы объявление стало доступно всем, войди или создай аккаунт через кнопку «Войти или создать аккаунт». Без входа оно сохраняется только на этом устройстве."
      ].join("\n")
    },
    find: {
      title: "Как найти нужное объявление?",
      text: [
        "Введи ключевые слова в поле поиска. Чтобы сузить результаты, укажи город и выбери подходящий раздел.",
        "Если объявлений не нашлось, попробуй более короткий запрос или очисти лишние фильтры."
      ].join("\n")
    },
    manage: {
      title: "Как управлять своим объявлением после публикации?",
      text: [
        "Открой карточку своего объявления. В текущем интерфейсе предусмотрены действия «Поднять объявление» и «Удалить объявление».",
        "Чтобы изменить объявление, войди в аккаунт, с которого ты его разместил, нажми «Редактировать объявление», внеси правки и выбери «Сохранить изменения»."
      ].join("\n")
    }
  };

  const intro = dialog.querySelector("#vx-vihor-intro");
  const content = dialog.querySelector("#vx-vihor-content");
  const closeButton = dialog.querySelector("[data-vx-close]");
  const voiceToggleButton = dialog.querySelector("[data-vx-voice-toggle]");
  const startButton = dialog.querySelector("[data-vx-start]");
  const answerPanel = dialog.querySelector("#vx-vihor-answer");
  const answerTitle = dialog.querySelector("#vx-vihor-answer-title");
  const answerCopy = dialog.querySelector("#vx-vihor-answer-copy");
  const questionButtons = [...dialog.querySelectorAll("[data-vx-question]")];
  const introKey = "vortex-vihor-intro-v1";

  function hasSeenIntro() {
    try {
      return window.localStorage.getItem(introKey) === "1";
    } catch {
      return false;
    }
  }

  function markIntroSeen() {
    try {
      window.localStorage.setItem(introKey, "1");
    } catch {
      // Если хранилище недоступно, знакомство покажется при следующем открытии.
    }
  }

  const voicePreferenceKey = "vortex-vihor-voice-v1";
  const voiceFiles = Object.freeze({
    intro: "./audio/vihor/robotized/intro-sir.mp3",
    greeting1: "./audio/vihor/robotized/greeting-01.mp3",
    greeting2: "./audio/vihor/robotized/greeting-02.mp3",
    greeting3: "./audio/vihor/robotized/greeting-03.mp3",
    greeting4: "./audio/vihor/robotized/greeting-04.mp3",
    greeting5: "./audio/vihor/robotized/greeting-05.mp3",
    account: "./audio/vihor/robotized/account-sir.mp3",
    message: "./audio/vihor/robotized/message-sir.mp3",
    clear: "./audio/vihor/robotized/clear-sir.mp3",
    publish: "./audio/vihor/robotized/publish-sir.mp3",
    find: "./audio/vihor/robotized/find-sir.mp3",
    manage: "./audio/vihor/robotized/manage-sir-v2.mp3"
  });
  const greetingKeys = Object.freeze([
    "intro", "greeting1", "greeting2", "greeting3",
    "greeting4", "greeting5"
  ]);
  let lastGreetingKey = "";
  function randomGreetingKey() {
    const candidates = greetingKeys.filter(key => key !== lastGreetingKey);
    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    lastGreetingKey = selected;
    return selected;
  }
  const voiceAudio =
    typeof window.Audio === "function" ? new window.Audio() : null;
  const voiceSupported = Boolean(
    voiceAudio &&
    typeof voiceAudio.canPlayType === "function" &&
    voiceAudio.canPlayType("audio/mpeg")
  );
  if (voiceAudio) {
    voiceAudio.preload = "none";
    voiceAudio.volume = 1;
  }

  function getVoicePreference() {
    try {
      return window.localStorage.getItem(voicePreferenceKey) === "1";
    } catch {
      return false;
    }
  }

  let voiceEnabled = voiceSupported && getVoicePreference();

  function updateVoiceToggle() {
    voiceToggleButton.disabled = !voiceSupported;
    voiceToggleButton.setAttribute("aria-pressed", String(voiceEnabled));

    if (!voiceSupported) {
      voiceToggleButton.textContent = "Голос недоступен";
      voiceToggleButton.setAttribute(
        "aria-label",
        "Воспроизведение аудио недоступно в этом браузере"
      );
      return;
    }

    voiceToggleButton.textContent = voiceEnabled ? "Голос: вкл." : "Голос: выкл.";
    voiceToggleButton.setAttribute(
      "aria-label",
      voiceEnabled ? "Выключить голос Вихря" : "Включить голос Вихря"
    );
  }

  function stopSpeaking() {
    if (!voiceAudio) return;
    voiceAudio.pause();
    try {
      voiceAudio.currentTime = 0;
    } catch {
      // Аудио может ещё не успеть загрузиться.
    }
  }

  function playVoice(key) {
    const file = voiceFiles[key];
    if (!voiceEnabled || !voiceSupported || !file) return;

    stopSpeaking();
    try {
      voiceAudio.src = new URL(file, document.baseURI).href;
      voiceAudio.load();
      const playback = voiceAudio.play();
      if (playback && typeof playback.catch === "function") {
        playback.catch(error => {
          if (error?.name !== "AbortError") {
            console.warn("Вихрь: не удалось воспроизвести аудиозапись.", error);
          }
        });
      }
    } catch (error) {
      console.warn("Вихрь: не удалось воспроизвести аудиозапись.", error);
    }
  }

  function playCurrentAnswer() {
    const selected = questionButtons.find(
      button => button.getAttribute("aria-pressed") === "true"
    );
    if (selected) playVoice(selected.dataset.vxQuestion);
  }

  updateVoiceToggle();

  voiceToggleButton.addEventListener("click", () => {
    if (!voiceSupported) return;

    voiceEnabled = !voiceEnabled;
    try {
      window.localStorage.setItem(voicePreferenceKey, voiceEnabled ? "1" : "0");
    } catch {
      // Без хранилища настройка действует до перезагрузки страницы.
    }

    updateVoiceToggle();

    if (!voiceEnabled) {
      stopSpeaking();
    } else if (!intro.hidden) {
      playVoice(randomGreetingKey());
    } else {
      playCurrentAnswer();
    }
  });

  let activeTrigger = trigger;
  triggers.forEach(item => {
    item.addEventListener("click", () => {
      activeTrigger = item;
      const seen = hasSeenIntro();
      intro.hidden = seen;
      content.hidden = !seen;
      dialog.showModal();
      if (voiceEnabled) playVoice(randomGreetingKey());
      requestAnimationFrame(() => (seen ? closeButton : startButton).focus());
    });
  });

  function finishIntro() {
    stopSpeaking();
    markIntroSeen();
    intro.hidden = true;
    content.hidden = false;
    questionButtons[0]?.focus();
  }

  dialog.querySelector("[data-vx-start]").addEventListener("click", finishIntro);
  dialog.querySelector("[data-vx-skip]").addEventListener("click", finishIntro);
  closeButton.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    stopSpeaking();
    activeTrigger.focus();
  });

  questionButtons.forEach(button => {
    button.addEventListener("click", () => {
      const answer = answers[button.dataset.vxQuestion];
      if (!answer) return;

      questionButtons.forEach(item => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      answerTitle.textContent = answer.title;
      answerCopy.textContent = answer.text;
      answerPanel.hidden = false;
      if (voiceEnabled) playVoice(button.dataset.vxQuestion);
    });
  });

  const humanLink = dialog.querySelector(".vx-vihor-human");
  humanLink.href = supportUrl;
})();
