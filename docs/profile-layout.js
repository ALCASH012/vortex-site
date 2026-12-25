(() => {
  const page = document.getElementById("vx-profile-page");
  if (!page || page.classList.contains("vx-profile-redesigned")) return;
  page.style.setProperty("background", "transparent", "important");
  page.style.setProperty("backdrop-filter", "none", "important");
  page.style.setProperty("-webkit-backdrop-filter", "none", "important");

  const frameMain = page.closest("main.container");
  const frameProps = ["border", "border-image", "outline", "box-shadow"];
  const frameInitial = new Map(frameProps.map(key => [
    key,
    [frameMain?.style.getPropertyValue(key) || "",
     frameMain?.style.getPropertyPriority(key) || ""]
  ]));
  const syncMainFrame = () => {
    const opened = !page.hidden;
    document.body.classList.toggle("vx-profile-open", opened);
    if (!frameMain) return;
    frameProps.forEach(key => {
      if (opened) frameMain.style.setProperty(key, "none", "important");
      else {
        const [value, priority] = frameInitial.get(key);
        if (value) frameMain.style.setProperty(key, value, priority);
        else frameMain.style.removeProperty(key);
      }
    });
  };
  new MutationObserver(syncMainFrame).observe(page, {
    attributes: true,
    attributeFilter: ["hidden"]
  });
  syncMainFrame();

  const get = id => document.getElementById(id);
  const heading = page.querySelector(".vx-profile-heading");
  const fields = page.querySelector(".vx-profile-fields");
  const status = get("vx-profile-status");
  const actions = page.querySelector(".vx-profile-actions");
  const back = get("vx-profile-back");
  const rating = get("vx-profile-rating");
  const secondaryNote = Array.from(page.querySelectorAll(".vx-profile-note"))
    .find(note => note.id !== "vx-profile-status") || null;

  if (!heading || !fields || !actions || !rating) {
    console.error("Не удалось оформить профиль: исходная разметка не найдена.");
    return;
  }

  const identity = heading.querySelector(".vx-profile-identity");
  const kicker = identity?.querySelector(".vx-kicker");
  if (kicker) kicker.textContent = "ПРОФИЛЬ ПРОДАВЦА";
  identity?.querySelector("p")?.remove();

  const contactLabel = get("vx-profile-contact")?.closest("label");
  if (contactLabel?.firstChild?.nodeType === 3) {
    contactLabel.firstChild.textContent =
      "Контакт (телефон или email)\n        ";
  }

  const style = document.createElement("style");
  style.id = "vx-profile-layout-styles";
  style.textContent = `
    .vx-profile-redesigned,
    .vx-profile-redesigned * { box-sizing: border-box; }

    .vx-profile-page.vx-profile-redesigned {
      width: 100%; max-width: 1180px; margin: 28px auto; padding: 0;
      overflow: visible; color: #f3f0e9; background: transparent;
      border: 0; border-radius: 0; box-shadow: none;
    }
    .vx-profile-page.vx-profile-redesigned[hidden] {
      display: none !important;
    }
    body.vx-profile-open main.container,
    body.vx-profile-open main.container::before,
    body.vx-profile-open main.container::after {
      border: 0 !important;
      border-image: none !important;
      outline: 0 !important;
      box-shadow: none !important;
    }
    main.container.vx-profile-no-outer-frame,
    main.container.vx-profile-no-outer-frame::before,
    main.container.vx-profile-no-outer-frame::after {
      border: 0 !important;
      outline: 0 !important;
      box-shadow: none !important;
    }
    .vx-profile-intro { margin: 0 0 22px; }
    .vx-profile-intro .vx-kicker {
      color: #d6c39e; font-size: 11px; font-weight: 800;
      letter-spacing: .13em;
    }
    .vx-profile-intro h1 {
      margin: 6px 0 8px; color: inherit;
      font-size: clamp(30px, 3vw, 38px); line-height: 1.12;
      letter-spacing: -.035em;
    }
    .vx-profile-intro p {
      max-width: 720px; margin: 0; color: #a3a8ad;
      font-size: 15px; line-height: 1.55;
    }
    .vx-profile-layout {
      display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr);
      align-items: start; gap: 18px;
    }
    .vx-profile-card {
      min-width: 0; padding: 23px;
      border: 1px solid #343b41; border-radius: 20px;
      background: linear-gradient(145deg, #22282e, #1a1f23);
      box-shadow: 0 14px 38px rgba(0, 0, 0, .2);
    }
    .vx-profile-card-heading {
      display: flex; align-items: flex-start; gap: 12px;
      margin: 0 0 21px;
    }
    .vx-profile-card-icon {
      display: grid; flex: 0 0 42px; width: 42px; height: 42px;
      place-items: center; color: #e4d2ad;
      border: 1px solid rgba(228, 210, 173, .2); border-radius: 13px;
      background: rgba(228, 210, 173, .08);
    }
    .vx-profile-card-icon svg {
      width: 20px; height: 20px; fill: none; stroke: currentColor;
      stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;
    }
    .vx-profile-card-heading > div { min-width: 0; }
    .vx-profile-card-heading h2 {
      margin: 1px 0 5px; color: inherit; font-size: 19px;
      font-weight: 760; line-height: 1.3;
    }
    .vx-profile-card-heading p {
      margin: 0; color: #a3a8ad; font-size: 13px; line-height: 1.5;
    }

    .vx-profile-redesigned .vx-profile-fields {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 15px;
    }
    .vx-profile-redesigned .vx-profile-fields label {
      display: flex; min-width: 0; flex-direction: column; gap: 7px;
      color: #e7e4de; font-size: 13px; font-weight: 700;
    }
    .vx-profile-redesigned .vx-profile-fields .vx-wide {
      grid-column: 1 / -1;
    }
    .vx-profile-redesigned .vx-profile-fields input,
    .vx-profile-redesigned .vx-profile-fields textarea {
      width: 100%; min-width: 0; min-height: 46px; padding: 12px 13px;
      color: #f3f0e9; border: 1px solid #3c4349; border-radius: 12px;
      outline: none; background: #171c20; font: inherit; font-size: 14px;
    }
    .vx-profile-redesigned .vx-profile-fields textarea {
      min-height: 116px; resize: vertical; line-height: 1.5;
    }
    .vx-profile-redesigned .vx-profile-fields input:focus,
    .vx-profile-redesigned .vx-profile-fields textarea:focus {
      border-color: #c6ae7c;
      box-shadow: 0 0 0 3px rgba(198, 174, 124, .13);
    }
    .vx-profile-redesigned #vx-profile-status {
      min-height: 1.4em; margin: 15px 0 0; color: #c0c5c9;
      font-size: 13px; line-height: 1.5;
    }
    .vx-profile-redesigned .vx-profile-actions {
      display: flex !important; flex-wrap: wrap; gap: 10px;
      margin-top: 16px;
    }
    .vx-profile-redesigned .vx-profile-actions button {
      display: inline-flex; flex: 1 1 155px; min-width: 0;
      min-height: 46px; align-items: center; justify-content: center;
      padding: 11px 14px; border: 1px solid transparent;
      border-radius: 12px; font: inherit; font-weight: 750;
      text-align: center; cursor: pointer;
    }
    .vx-profile-redesigned .vx-profile-actions #vx-profile-save,
    .vx-profile-redesigned .vx-profile-actions #vx-profile-edit {
      color: #17191b; border-color: #e3d2ad; background: #e3d2ad;
    }
    .vx-profile-redesigned .vx-profile-actions #vx-profile-add,
    .vx-profile-redesigned .vx-profile-actions #vx-profile-cancel {
      color: #f3f0e9; border-color: #454d54; background: #30363c;
    }
    .vx-profile-redesigned .vx-profile-actions [hidden] {
      display: none !important;
    }
    .vx-profile-redesigned #vx-profile-listing-limit {
      flex: 1 0 100%; margin: 0;
    }
    .vx-profile-redesigned .vx-profile-note {
      color: #a3a8ad; font-size: 12px; line-height: 1.5;
    }
    .vx-profile-redesigned .vx-profile-actions + .vx-profile-note {
      margin: 12px 0 0;
    }
    .vx-profile-redesigned .vx-profile-back {
      min-height: 42px; margin-top: 12px; padding: 10px 13px;
      color: #e7e4de; border: 1px solid #3c4349; border-radius: 11px;
      background: #252b30; font: inherit; font-size: 13px; cursor: pointer;
    }

    .vx-profile-preview-surface {
      min-width: 0; margin-top: 2px; padding: 18px;
      border: 1px solid #353c42; border-radius: 16px;
      background: rgba(13, 17, 20, .42);
    }
    .vx-profile-redesigned .vx-profile-heading {
      display: flex; min-width: 0; align-items: center; gap: 14px;
      margin: 0;
    }
    .vx-profile-redesigned .vx-profile-heading .vx-avatar {
      display: grid; flex: 0 0 72px; width: 72px; height: 72px;
      place-items: center; overflow: hidden; border: 1px solid #e5d4b0;
      border-radius: 21px; color: #17191b; background: #e3d2ad;
      font-size: 29px; font-weight: 850;
    }
    .vx-profile-redesigned .vx-profile-heading .vx-profile-identity {
      min-width: 0; flex: 1;
    }
    .vx-profile-redesigned .vx-profile-heading .vx-kicker {
      color: #c8b486; font-size: 10px; letter-spacing: .12em;
    }
    .vx-profile-redesigned .vx-profile-heading h2 {
      min-width: 0; margin: 4px 0 0; color: #f3f0e9;
      font-size: 23px; line-height: 1.25; overflow-wrap: anywhere;
    }
    .vx-profile-redesigned .vx-profile-rating {
      display: flex; width: 100%; min-width: 0; flex: none;
      flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 8px 14px; margin: 16px 0 0; padding: 12px 14px;
      color: #f3f0e9; border: 1px solid rgba(240, 227, 201, .2);
      border-radius: 13px; background: rgba(255, 255, 255, .035);
      text-align: left;
    }
    .vx-profile-redesigned .vx-profile-rating-main {
      display: flex; align-items: center; justify-content: flex-start; gap: 9px;
    }
    .vx-profile-redesigned .vx-profile-rating-main strong {
      color: inherit; font-size: 24px; line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .vx-profile-redesigned .vx-profile-rating-stars {
      font-size: 18px; letter-spacing: 1px;
    }
    .vx-profile-redesigned .vx-profile-rating p {
      margin: 0; color: #a3a8ad; font-size: 12px; line-height: 1.4;
    }
    .vx-profile-redesigned .vx-profile-rating button {
      margin: 0; padding: 7px 10px; color: #f3f0e9;
      border: 1px solid #454d54; border-radius: 9px;
      background: #30363c; font: inherit; font-size: 12px; cursor: pointer;
    }
    .vx-profile-redesigned .vx-profile-rating button[hidden] {
      display: none !important;
    }
    .vx-profile-preview-details { min-width: 0; margin-top: 13px; }
    .vx-profile-preview-row {
      display: grid; grid-template-columns: 94px minmax(0, 1fr);
      gap: 12px; padding: 13px 0;
      border-top: 1px solid rgba(255, 255, 255, .08);
    }
    .vx-profile-preview-label {
      color: #a3a8ad; font-size: 12px; font-weight: 650;
    }
    .vx-profile-preview-value {
      min-width: 0; margin: 0; color: #f3f0e9;
      font-size: 13px; line-height: 1.5; overflow-wrap: anywhere;
      white-space: pre-wrap;
    }
    .vx-profile-preview-value.is-empty { color: #848c92; }
    .vx-profile-preview-row-about { grid-template-columns: 1fr; gap: 7px; }
    .vx-profile-preview-row-about p { min-height: 1.5em; }

    body.light-theme .vx-profile-page.vx-profile-redesigned { color: #18231f; }
    body.light-theme .vx-profile-intro .vx-kicker { color: #155e4b; }
    body.light-theme .vx-profile-intro p,
    body.light-theme .vx-profile-card-heading p,
    body.light-theme .vx-profile-redesigned .vx-profile-note,
    body.light-theme .vx-profile-redesigned #vx-profile-status {
      color: #68756e;
    }
    body.light-theme .vx-profile-card {
      border-color: #e0e7e2; background: #fff;
      box-shadow: 0 12px 30px rgba(24, 35, 31, .07);
    }
    body.light-theme .vx-profile-card-icon {
      color: #155e4b; border-color: #d6e4db; background: #edf4ef;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-fields label {
      color: #26332c;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-fields input,
    body.light-theme .vx-profile-redesigned .vx-profile-fields textarea {
      color: #18231f; border-color: #d6ded8; background: #fff;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-actions #vx-profile-save,
    body.light-theme .vx-profile-redesigned .vx-profile-actions #vx-profile-edit {
      color: #fff; border-color: #155e4b; background: #155e4b;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-actions #vx-profile-add,
    body.light-theme .vx-profile-redesigned .vx-profile-actions #vx-profile-cancel,
    body.light-theme .vx-profile-redesigned .vx-profile-back {
      color: #18231f; border-color: #d6ded8; background: #edf1ee;
    }
    body.light-theme .vx-profile-preview-surface {
      border-color: #e0e7e2; background: #f6f8f6;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-heading h2,
    body.light-theme .vx-profile-redesigned .vx-profile-rating,
    body.light-theme .vx-profile-preview-value { color: #18231f; }
    body.light-theme .vx-profile-redesigned .vx-profile-heading .vx-kicker {
      color: #155e4b;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-rating {
      border-color: #d6ded8; background: #fff;
    }
    body.light-theme .vx-profile-redesigned .vx-profile-rating p,
    body.light-theme .vx-profile-preview-label { color: #68756e; }
    body.light-theme .vx-profile-redesigned .vx-profile-rating button {
      color: #18231f; border-color: #d6ded8; background: #edf1ee;
    }
    body.light-theme .vx-profile-preview-row {
      border-top-color: rgba(24, 35, 31, .1);
    }
    body.light-theme .vx-profile-preview-value.is-empty { color: #78837c; }

    @media (max-width: 860px) {
      .vx-profile-layout { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 600px) {
      .vx-profile-page.vx-profile-redesigned { margin: 20px auto; }
      .vx-profile-intro { margin-bottom: 17px; }
      .vx-profile-card { padding: 18px; border-radius: 17px; }
      .vx-profile-redesigned .vx-profile-fields {
        grid-template-columns: minmax(0, 1fr);
      }
      .vx-profile-redesigned .vx-profile-fields .vx-wide { grid-column: auto; }
      .vx-profile-redesigned .vx-profile-actions button { flex-basis: 100%; }
      .vx-profile-preview-surface { padding: 15px; }
      .vx-profile-preview-row { grid-template-columns: 82px minmax(0, 1fr); gap: 9px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .vx-profile-page.vx-profile-redesigned { animation: none; }
    }
  `;
  document.head.append(style);

  const intro = document.createElement("header");
  intro.className = "vx-profile-intro";
  intro.innerHTML = `
    <span class="vx-kicker">ЛИЧНЫЙ КАБИНЕТ</span>
    <h1>Профиль</h1>
    <p>Управляйте информацией о себе. Эти данные будут отображаться в ваших объявлениях.</p>
  `;

  const layout = document.createElement("div");
  layout.className = "vx-profile-layout";

  const editor = document.createElement("section");
  editor.className = "vx-profile-card vx-profile-editor";
  editor.setAttribute("aria-labelledby", "vx-profile-editor-title");

  const preview = document.createElement("section");
  preview.className = "vx-profile-card vx-profile-preview-panel";
  preview.setAttribute("aria-labelledby", "vx-profile-preview-title");

  const editIcon = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20h9"></path>
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"></path>
    </svg>
  `;
  const eyeIcon = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  `;

  function makePanelHeading(icon, title, id, description) {
    const node = document.createElement("div");
    node.className = "vx-profile-card-heading";
    node.innerHTML = `
      <span class="vx-profile-card-icon" aria-hidden="true">${icon}</span>
      <div>
        <h2 id="${id}">${title}</h2>
        <p>${description}</p>
      </div>
    `;
    return node;
  }

  const editorHeading = makePanelHeading(
    editIcon,
    "Редактирование профиля",
    "vx-profile-editor-title",
    "Обновите данные, которые будут показаны в ваших объявлениях."
  );
  const previewHeading = makePanelHeading(
    eyeIcon,
    "Как ваш профиль видят другие",
    "vx-profile-preview-title",
    "Предпросмотр ваших данных в объявлении."
  );

  const previewSurface = document.createElement("div");
  previewSurface.className = "vx-profile-preview-surface";

  const previewDetails = document.createElement("div");
  previewDetails.className = "vx-profile-preview-details";
  previewDetails.innerHTML = `
    <div class="vx-profile-preview-row">
      <span class="vx-profile-preview-label">Контакт</span>
      <span class="vx-profile-preview-value is-empty"
            data-profile-preview-contact>Контакт не указан</span>
    </div>
    <div class="vx-profile-preview-row">
      <span class="vx-profile-preview-label">Город</span>
      <span class="vx-profile-preview-value is-empty"
            data-profile-preview-city>Город не указан</span>
    </div>
    <div class="vx-profile-preview-row vx-profile-preview-row-about">
      <span class="vx-profile-preview-label">О себе</span>
      <p class="vx-profile-preview-value is-empty"
         data-profile-preview-about>Описание пока не заполнено</p>
    </div>
  `;

  const preservedNodes = new Set([
    heading, fields, status, actions, secondaryNote, back
  ]);
  const extraNodes = Array.from(page.children)
    .filter(node => !preservedNodes.has(node));

  rating.remove();
  previewSurface.append(heading, rating, previewDetails);
  editor.append(editorHeading, fields);
  if (status) editor.append(status);
  editor.append(actions);
  if (secondaryNote) editor.append(secondaryNote);
  if (back) editor.append(back);
  preview.append(previewHeading, previewSurface);
  layout.append(editor, preview);
  page.classList.add("vx-profile-redesigned");
  page.replaceChildren(intro, layout, ...extraNodes);

  // VX_HIDE_PROFILE_PREMIUM_PANEL
  const hidePremiumTools = () => {
    for (const panel of Array.from(page.children)) {
      if (panel === intro || panel === layout) continue;

      const hasTitle = Array.from(panel.querySelectorAll("*"))
        .some(node => node.textContent.trim() === "Премиум-инструменты");

      if (hasTitle) {
        panel.hidden = true;
        panel.setAttribute("aria-hidden", "true");
        panel.style.setProperty("display", "none", "important");
      }
    }
  };

  new MutationObserver(hidePremiumTools).observe(page, {
    childList: true,
    subtree: true
  });
  hidePremiumTools();

  const previewContact = previewDetails.querySelector(
    "[data-profile-preview-contact]"
  );
  const previewCity = previewDetails.querySelector(
    "[data-profile-preview-city]"
  );
  const previewAbout = previewDetails.querySelector(
    "[data-profile-preview-about]"
  );

  function setPreviewValue(node, value, emptyText) {
    if (!node) return;
    node.textContent = value || emptyText;
    node.classList.toggle("is-empty", !value);
  }

  function updatePreviewDetails() {
    setPreviewValue(
      previewContact,
      get("vx-profile-contact")?.value.trim() || "",
      "Контакт не указан"
    );
    setPreviewValue(
      previewCity,
      get("vx-profile-city")?.value.trim() || "",
      "Город не указан"
    );
    setPreviewValue(
      previewAbout,
      get("vx-profile-about")?.value.trim() || "",
      "Описание пока не заполнено"
    );
  }

  [
    get("vx-profile-name"),
    get("vx-profile-contact"),
    get("vx-profile-city"),
    get("vx-profile-about")
  ].forEach(field => field?.addEventListener("input", updatePreviewDetails));

  updatePreviewDetails();
})();
