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
      border-bottom: 0;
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
        margin: 8px auto auto;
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

    /* vx-vihor-reference-design-v1 */
    .vx-vihor-dialog {
      position:fixed!important;
      inset:66px 0 0!important;
      width:auto!important;
      height:auto!important;
      max-width:none!important;
      max-height:none!important;
      margin:0!important;
      padding:0!important;
      overflow:hidden!important;
      border:0!important;
      border-radius:0!important;
      background:transparent!important;
      box-shadow:none!important;
    }
    .vx-vihor-dialog::backdrop {
      background:rgba(3,7,14,.38)!important;
      backdrop-filter:brightness(.62)!important;
      -webkit-backdrop-filter:brightness(.62)!important;
    }
    .vx-vihor-shell {
      width:min(1200px,calc(100vw - 48px));
      height:100%;
      max-height:none;
      min-height:0;
      margin:0 auto;
      padding:24px 0 28px;
      box-sizing:border-box;
      gap:20px;
      overflow:hidden;
    }
    .vx-vihor-header {
      flex:0 0 auto;
      align-items:flex-start;
      gap:15px;
      padding:8px 0 0;
      border:0;
      background:transparent;
    }
    .vx-vihor-header .vx-vihor-orb {
      --orb-size:46px;
      flex:none;
      margin-top:6px;
    }
    .vx-vihor-header-copy { flex:1; min-width:0; }
    .vx-vihor-eyebrow { font-size:11px; }
    .vx-vihor-header h2 {
      margin:3px 0 0;
      font-size:clamp(36px,4vw,46px);
      line-height:1.08;
      letter-spacing:-.03em;
    }
    .vx-vihor-header-copy::after {
      display:block;
      max-width:790px;
      margin-top:10px;
      color:#c2cedc;
      font-size:15px;
      line-height:1.55;
      white-space:pre-line;
      content:none;
    }
    .vx-vihor-close {
      flex:none;
      align-self:flex-start;
      margin-top:12px;
      background:#111a24;
    }
    .vx-vihor-intro {
      flex:0 1 auto;
      width:min(820px,100%);
      margin:auto;
      padding:clamp(20px,4vw,36px);
      border:1px solid #2a3b4d;
      border-radius:16px;
      background:#111a24!important;
      box-shadow:0 18px 50px #0005;
    }
    .vx-vihor-content {
      display:grid!important;
      flex:1 1 auto;
      grid-template-columns:minmax(290px,388px) minmax(0,1fr);
      grid-template-rows:auto minmax(0,1fr);
      gap:12px;
      min-height:0;
      height:100%;
      padding:0 0 6px;
      overflow:hidden;
    }
    .vx-vihor-note {
      grid-column:1/-1;
      grid-row:1;
      margin:0;
      color:#c2cedc;
      font-size:13px;
    }
    .vx-vihor-questions-panel,
    .vx-vihor-chat-panel {
      min-width:0;
      min-height:0;
      border:1px solid #2a3b4d;
      border-radius:13px;
      background:#111a24;
      color:#edf4fc;
    }
    .vx-vihor-questions-panel {
      grid-column:1;
      grid-row:2;
      display:flex;
      flex-direction:column;
      gap:13px;
      padding:16px;
      overflow:hidden;
    }
    .vx-vihor-questions-title {
      flex:none;
      margin:0;
      font-size:17px;
      line-height:1.3;
    }
    .vx-vihor-questions {
      display:grid;
      grid-template-columns:minmax(0,1fr);
      align-content:start;
      gap:8px;
      min-height:0;
      overflow-y:auto;
      scrollbar-color:#455a70 transparent;
    }
    .vx-vihor-question {
      display:flex;
      align-items:center;
      gap:11px;
      min-height:55px;
      padding:10px 13px;
      border:1px solid #2c3e51;
      border-radius:12px;
      color:#e7eef8;
      background:#1a2430;
      font-size:14px;
      font-weight:600;
      line-height:1.35;
      text-align:left;
      box-shadow:none;
    }
    .vx-vihor-question::before {
      flex:0 0 20px;
      color:#c4dbf5;
      font-size:19px;
      line-height:1;
      text-align:center;
    }
    .vx-vihor-question::after {
      flex:none;
      margin-left:auto;
      color:#b9cbe0;
      content:"›";
      font-size:23px;
      line-height:1;
    }
    .vx-vihor-question[data-vx-question="account"]::before { content:"▤"; }
    .vx-vihor-question[data-vx-question="message"]::before { content:"▷"; }
    .vx-vihor-question[data-vx-question="clear"]::before { content:"▦"; }
    .vx-vihor-question[data-vx-question="publish"]::before { content:"＋"; }
    .vx-vihor-question[data-vx-question="find"]::before { content:"⌕"; }
    .vx-vihor-question[data-vx-question="manage"]::before { content:"✎"; }
    .vx-vihor-question:hover,
    .vx-vihor-question[aria-pressed="true"] {
      border-color:#5ab8ff;
      background:#223449;
    }
    .vx-vihor-question:focus-visible,
    .vx-vihor-human:focus-visible,
    .vx-vihor-faq-form input:focus-visible,
    .vx-vihor-faq-form button:focus-visible {
      outline:3px solid #5ab8ff;
      outline-offset:2px;
    }
    .vx-vihor-support-card {
      flex:none;
      display:grid;
      grid-template-columns:34px minmax(0,1fr);
      align-items:center;
      gap:10px;
      padding:13px;
      border:1px solid #2a3b4d;
      border-radius:13px;
      background:#151f2b;
    }
    .vx-vihor-support-icon {
      color:#66baff;
      font-size:25px;
      text-align:center;
    }
    .vx-vihor-support-copy { min-width:0; }
    .vx-vihor-support-copy strong { font-size:13px; }
    .vx-vihor-disclaimer {
      margin:5px 0 0;
      color:#b8c5d4;
      font-size:11px;
      line-height:1.45;
    }
    .vx-vihor-human {
      grid-column:2;
      justify-self:start;
      margin-top:8px;
      color:#78c2ff;
      font-size:12px;
      text-decoration:none;
    }
    .vx-vihor-human:hover { text-decoration:underline; }
    .vx-vihor-chat-panel {
      grid-column:2;
      grid-row:2;
      display:flex;
      flex-direction:column;
      overflow:hidden;
    }
    .vx-vihor-chat-header {
      flex:none;
      display:flex;
      align-items:center;
      gap:12px;
      min-height:66px;
      padding:12px 16px;
      border-bottom:1px solid #263646;
    }
    .vx-vihor-chat-header .vx-vihor-orb { --orb-size:40px; flex:none; }
    /* vx-vihor-hide-second-avatar-mobile-v1 */
    @media (max-width:820px) {
      .vx-vihor-chat-header > .vx-vihor-orb {
        display:none !important;
      }
    }
    .vx-vihor-chat-header h3 { margin:0; font-size:18px; }
    .vx-vihor-chat-body {
      display:flex;
      flex:1 1 auto;
      flex-direction:column;
      align-items:flex-start;
      gap:14px;
      min-height:0;
      padding:16px;
      overflow-y:auto;
    }
    .vx-vihor-greeting {
      width:fit-content;
      max-width:min(620px,100%);
      padding:13px 16px;
      border:1px solid #2a3b4d;
      border-radius:14px;
      color:#e5edf7;
      background:#1b2633;
      font-size:14px;
      line-height:1.55;
    }
    .vx-vihor-greeting p { margin:0; }
    .vx-vihor-answer {
      width:min(680px,100%);
      margin:0;
      padding:15px 16px;
      border-color:#2a3b4d;
      border-radius:14px;
      background:#1b2633;
    }
    .vx-vihor-answer h3 { font-size:15px; }
    .vx-vihor-answer-copy { font-size:14px; }
    .vx-vihor-faq-form {
      flex:none;
      display:grid;
      gap:8px;
      padding:12px 16px 14px;
      border-top:1px solid #263646;
    }
    .vx-vihor-sr-only {
      position:absolute;
      width:1px;
      height:1px;
      padding:0;
      margin:-1px;
      overflow:hidden;
      clip:rect(0,0,0,0);
      white-space:nowrap;
      border:0;
    }
    .vx-vihor-faq-controls {
      display:flex;
      align-items:center;
      gap:10px;
      min-height:58px;
      padding:6px;
      border:1px solid #2a3b4d;
      border-radius:13px;
      background:#151f2b;
    }
    .vx-vihor-faq-controls input {
      flex:1;
      min-width:0;
      min-height:42px;
      padding:8px 11px;
      border:0;
      outline:none;
      color:#edf4fc;
      background:transparent;
      font:inherit;
    }
    .vx-vihor-faq-controls input::placeholder { color:#91a0b2; }
    .vx-vihor-faq-controls button {
      flex:none;
      display:grid;
      place-items:center;
      width:44px;
      height:44px;
      border:0;
      border-radius:50%;
      color:#fff;
      background:#3564c5;
      font:inherit;
      font-size:25px;
      cursor:pointer;
    }
    .vx-vihor-faq-controls button:hover { background:#4778df; }
    .vx-vihor-faq-status {
      margin:0;
      color:#c2cedc;
      font-size:12px;
      line-height:1.45;
    }
    .vx-vihor-faq-status[hidden] { display:none!important; }
    .vx-vihor-faq-form small {
      color:#93a2b3;
      font-size:11px;
    }
    body.light-theme .vx-vihor-dialog::backdrop {
      background:rgba(28,45,62,.18)!important;
      backdrop-filter:brightness(.98)!important;
      -webkit-backdrop-filter:brightness(.98)!important;
    }
    body.light-theme .vx-vihor-header-copy::after,
    body.light-theme .vx-vihor-note { color:#526375; }
    body.light-theme .vx-vihor-questions-panel,
    body.light-theme .vx-vihor-chat-panel,
    body.light-theme .vx-vihor-intro {
      border-color:#d8e1e9;
      color:#1d2c3c;
      background:#fff!important;
    }
    body.light-theme .vx-vihor-chat-header,
    body.light-theme .vx-vihor-faq-form { border-color:#e1e8ef; }
    body.light-theme .vx-vihor-question,
    body.light-theme .vx-vihor-support-card,
    body.light-theme .vx-vihor-faq-controls,
    body.light-theme .vx-vihor-greeting,
    body.light-theme .vx-vihor-answer {
      border-color:#d8e1e9;
      color:#253549;
      background:#f1f5f9!important;
    }
    body.light-theme .vx-vihor-question:hover,
    body.light-theme .vx-vihor-question[aria-pressed="true"] {
      border-color:#4b9fe0;
      background:#e5f2ff!important;
    }
    body.light-theme .vx-vihor-question::before,
    body.light-theme .vx-vihor-question::after { color:#426584; }
    body.light-theme .vx-vihor-disclaimer,
    body.light-theme .vx-vihor-faq-status,
    body.light-theme .vx-vihor-faq-form small { color:#5e6e7e; }
    body.light-theme .vx-vihor-faq-controls input { color:#253549; }
    body.light-theme .vx-vihor-faq-controls input::placeholder { color:#758496; }
    body.light-theme .vx-vihor-human { color:#155e9a; }
    @media (max-width:820px) {
      .vx-vihor-dialog {
        inset:60px 0 68px!important;
        overflow-y:auto!important;
      }
      .vx-vihor-shell {
        width:calc(100vw - 28px);
        height:auto;
        min-height:100%;
        padding:18px 0;
        overflow:visible;
      }
      .vx-vihor-header { flex-wrap:wrap; }
      .vx-vihor-header-copy { flex:1 1 280px; }
      .vx-vihor-content {
        display:flex!important;
        flex:none;
        flex-direction:column;
        height:auto;
        overflow:visible;
      }
      .vx-vihor-questions-panel { min-height:0; }
      .vx-vihor-questions { max-height:min(42vh,320px); }
      .vx-vihor-chat-panel {
        flex:none;
        height:68vh;
        min-height:440px;
        max-height:720px;
      }
    }
    @media (max-width:520px) {
      .vx-vihor-dialog { inset:56px 0 64px!important; }
      .vx-vihor-shell { width:calc(100vw - 20px); padding:14px 0; gap:14px; }
      .vx-vihor-header { gap:8px; }
      .vx-vihor-header .vx-vihor-orb { --orb-size:34px; }
      .vx-vihor-header-copy { flex:1 1 180px; }
      .vx-vihor-header h2 { font-size:32px; }
      .vx-vihor-header-copy::after { font-size:12px; }
      .vx-vihor-close { width:36px; height:36px; margin-top:8px; }
      .vx-vihor-questions-panel { padding:13px; }
      .vx-vihor-chat-panel { height:64vh; min-height:410px; }
      .vx-vihor-faq-form { padding:10px; }
    }

    /* vx-vihor-background-v1 */
    .vx-vihor-dialog,
    body.light-theme .vx-vihor-dialog {
      background-color: #070b14;
      background-image:
        linear-gradient(rgba(5, 9, 18, .30), rgba(5, 9, 18, .38)),
        url("./vihor-background.png");
      background-position: center;
      background-size: cover;
      background-repeat: no-repeat;
    }

    .vx-vihor-shell,
    body.light-theme .vx-vihor-shell {
      background: transparent;
    }

    /* vx-vihor-background-visibility-v2:start */
    .vx-vihor-dialog {
      background:
        linear-gradient(rgba(4, 8, 18, .25), rgba(4, 8, 18, .34)),
        url("./vihor-background.png") center / cover no-repeat !important;
    }

    body.light-theme .vx-vihor-dialog {
      background:
        linear-gradient(rgba(241, 246, 252, .45), rgba(232, 240, 250, .55)),
        url("./vihor-background.png") center / cover no-repeat !important;
    }

    .vx-vihor-shell,
    body.light-theme .vx-vihor-shell {
      background: transparent !important;
    }

    .vx-vihor-header,
    .vx-vihor-intro,
    .vx-vihor-intro-stage,
    .vx-vihor-content,
    .vx-vihor-questions-panel,
    .vx-vihor-chat-panel,
    #vx-vihor-answer,
    .vx-vihor-faq-form {
      background: rgba(7, 12, 22, .62) !important;
    }

    body.light-theme .vx-vihor-header,
    body.light-theme .vx-vihor-intro,
    body.light-theme .vx-vihor-intro-stage,
    body.light-theme .vx-vihor-content,
    body.light-theme .vx-vihor-questions-panel,
    body.light-theme .vx-vihor-chat-panel,
    body.light-theme #vx-vihor-answer,
    body.light-theme .vx-vihor-faq-form {
      background: rgba(245, 249, 253, .72) !important;
    }

    /* vx-vihor-backdrop-image-v1 */
    .vx-vihor-dialog::backdrop,
    body.light-theme .vx-vihor-dialog::backdrop {
      background:
        linear-gradient(rgba(4, 8, 18, .34), rgba(4, 8, 18, .42)),
        url("./vihor-background.png") center / cover no-repeat !important;
    }
/* vx-vihor-background-visibility-v2:end */

    /* vx-vihor-background-final-v1 */
    .vx-vihor-dialog,
    body.light-theme .vx-vihor-dialog {
      position: fixed !important;
      inset: 0 !important;
      background:
        linear-gradient(rgba(4, 8, 18, .30), rgba(4, 8, 18, .38)),
        url("./vihor-background.png") center / cover no-repeat !important;
    }

    /* vx-vihor-mobile-layout-v1 */
    @media (max-width: 820px) {
      .vx-vihor-dialog,
      body.light-theme .vx-vihor-dialog {
        inset: 60px 0 68px !important;
        border-radius: 16px !important;
        overflow-y: auto !important;
      }

      .vx-vihor-shell,
      body.light-theme .vx-vihor-shell {
        width: calc(100vw - 28px);
        height: auto;
        min-height: 100%;
        max-height: none;
        padding: 18px 0;
        overflow: visible;
      }

      .vx-vihor-header {
        flex-wrap: wrap;
      }

      .vx-vihor-content {
        display: flex !important;
        flex: none;
        flex-direction: column;
        height: auto;
        overflow: visible;
      }

      .vx-vihor-questions-panel {
        min-height: 0;
      }

      .vx-vihor-chat-panel {
        flex: none;
        height: 60vh;
        height: 60dvh;
        min-height: 320px;
        max-height: 560px;
      }
    }

    @media (max-width: 520px) {
      .vx-vihor-dialog,
      body.light-theme .vx-vihor-dialog {
        inset: 56px 0 64px !important;
        border-radius: 17px !important;
        overflow-y: auto !important;
      }

      .vx-vihor-shell,
      body.light-theme .vx-vihor-shell {
        width: calc(100vw - 20px);
        padding: 14px 0;
        gap: 14px;
      }

      .vx-vihor-questions-panel {
        padding: 13px;
      }

      .vx-vihor-questions {
        grid-template-columns: 1fr;
        max-height: min(36vh, 260px);
        overflow-y: auto;
      }

      .vx-vihor-chat-panel {
        height: 56vh;
        height: 56dvh;
        min-height: 300px;
        max-height: 480px;
      }

      .vx-vihor-faq-form {
        padding: 10px;
      }
    }

    /* vx-vihor-mobile-unified-v7 */
    @media (max-width: 820px) {
      .vx-vihor-dialog,
      body.light-theme .vx-vihor-dialog {
        inset: 0 !important;
        overflow-x: hidden !important;
        overflow-y: auto !important;
        border-radius: 0 !important;
      }

      .vx-vihor-content,
      body.light-theme .vx-vihor-content {
        display: flex !important;
        flex: 0 0 auto !important;
        flex-direction: column !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        margin: 0 !important;
        padding: 0 !important;
        gap: 0 !important;
        overflow: visible !important;
        border: 1px solid rgba(149,189,225,.22) !important;
        border-radius: 16px !important;
        background: rgba(7,12,22,.78) !important;
        box-sizing: border-box !important;
      }

      body.light-theme .vx-vihor-content {
        border-color: #d8e1e9 !important;
        background: rgba(245,249,253,.94) !important;
      }

      .vx-vihor-questions-panel,
      body.light-theme .vx-vihor-questions-panel,
      .vx-vihor-chat-panel,
      body.light-theme .vx-vihor-chat-panel {
        flex: 0 0 auto !important;
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        box-sizing: border-box !important;
      }

      .vx-vihor-questions-panel,
      body.light-theme .vx-vihor-questions-panel {
        width: 100% !important;
        max-height: none !important;
        overflow: visible !important;
      }

      .vx-vihor-chat-panel,
      body.light-theme .vx-vihor-chat-panel {
        display: flex !important;
        width: 100% !important;
        overflow: hidden !important;
      }

      .vx-vihor-chat-header {
        display: none !important;
      }

      .vx-vihor-faq-form,
      body.light-theme .vx-vihor-faq-form {
        background: transparent !important;
      }
    }


    /* vx-vihor-webgl-liquid-glass-v1 */
    @media (max-width: 899px) {
      .vx-vihor-dialog.vx-glass-refraction-host {
        isolation: isolate !important;
      }

      .vx-vihor-dialog.vx-glass-refraction-host > .vx-glass-refraction-canvas {
        position: absolute !important;
        inset: 0 !important;
        display: block !important;
        width: 100% !important;
        height: 100% !important;
        max-width: none !important;
        max-height: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        opacity: .58 !important;
        z-index: 0 !important;
        pointer-events: none !important;
      }

      .vx-vihor-dialog.vx-glass-refraction-host > .vx-vihor-shell {
        position: relative !important;
        z-index: 1 !important;
      }

      .vx-vihor-dialog .vx-vihor-content.vx-glass-refraction-surface,
      .vx-vihor-dialog .vx-vihor-question.vx-glass-refraction-surface,
      .vx-vihor-dialog .vx-vihor-support-card.vx-glass-refraction-surface,
      .vx-vihor-dialog .vx-vihor-greeting.vx-glass-refraction-surface,
      .vx-vihor-dialog .vx-vihor-answer.vx-glass-refraction-surface,
      .vx-vihor-dialog .vx-vihor-faq-controls.vx-glass-refraction-surface {
        border-color: rgba(155,210,255,.42) !important;
        background:
          linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.025) 48%, rgba(20,110,255,.13)),
          rgba(3,16,40,.38) !important;
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.22),
          0 7px 22px rgba(0,12,40,.20) !important;
      }

      body.light-theme .vx-vihor-dialog .vx-vihor-content.vx-glass-refraction-surface,
      body.light-theme .vx-vihor-dialog .vx-vihor-question.vx-glass-refraction-surface,
      body.light-theme .vx-vihor-dialog .vx-vihor-support-card.vx-glass-refraction-surface,
      body.light-theme .vx-vihor-dialog .vx-vihor-greeting.vx-glass-refraction-surface,
      body.light-theme .vx-vihor-dialog .vx-vihor-answer.vx-glass-refraction-surface,
      body.light-theme .vx-vihor-dialog .vx-vihor-faq-controls.vx-glass-refraction-surface {
        border-color: rgba(80,145,205,.38) !important;
        background:
          linear-gradient(135deg, rgba(255,255,255,.82), rgba(255,255,255,.34) 48%, rgba(75,160,255,.10)),
          rgba(235,244,252,.42) !important;
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.82),
          0 7px 22px rgba(30,80,140,.12) !important;
      }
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

        <button type="button" class="vx-vihor-close" data-vx-close aria-label="Закрыть">×</button>
      </header>

      <section class="vx-vihor-intro" id="vx-vihor-intro">
        <div class="vx-vihor-intro-stage">
          <span class="vx-vihor-orb vx-vihor-orb-large" aria-hidden="true"><span class="vx-vihor-face"><i></i><i></i></span></span>
          <div class="vx-vihor-speech"><strong>К вашим услугам, сэр.</strong></div>
        </div>
        <h3>Привет! Давай познакомимся.</h3>
        <p>Я помогу разобраться с аккаунтом, сообщениями, поиском и созданием понятного объявления. Задай вопрос своими словами — отвечу по проверенной информации.</p>
        <div class="vx-vihor-actions">
          <button type="button" class="vx-vihor-primary" data-vx-start>Начать</button>
          <button type="button" class="vx-vihor-secondary" data-vx-skip>Пропустить знакомство</button>
        </div>
      </section>

      <section class="vx-vihor-content" id="vx-vihor-content" hidden>

        <aside class="vx-vihor-questions-panel" aria-label="Быстрые вопросы">
          <h3 class="vx-vihor-questions-title">Быстрые вопросы</h3>
          <div class="vx-vihor-questions" role="group" aria-label="Частые вопросы">
            <button type="button" class="vx-vihor-question" data-vx-question="account" aria-pressed="false">Как создать аккаунт, чтобы связаться с автором объявления?</button>
            <button type="button" class="vx-vihor-question" data-vx-question="message" aria-pressed="false">Как написать автору объявления?</button>
            <button type="button" class="vx-vihor-question" data-vx-question="clear" aria-pressed="false">Как составить понятное объявление?</button>
            <button type="button" class="vx-vihor-question" data-vx-question="publish" aria-pressed="false">Как создать и опубликовать объявление?</button>
            <button type="button" class="vx-vihor-question" data-vx-question="find" aria-pressed="false">Как найти нужное объявление?</button>
            <button type="button" class="vx-vihor-question" data-vx-question="manage" aria-pressed="false">Как управлять своим объявлением после публикации?</button>
          </div>
          <div class="vx-vihor-support-card">
            <span class="vx-vihor-support-icon" aria-hidden="true">➤</span>
            <div class="vx-vihor-support-copy">
              <strong>Автор объявления обманул?</strong>
              <p class="vx-vihor-disclaimer">Сообщи об этом в поддержку ВОРТЕКСА в Telegram. Укажи объявление и кратко опиши ситуацию.</p>
            </div>
            <a class="vx-vihor-human" href="https://t.me/v0rtex_help" target="_blank" rel="noopener noreferrer" aria-label="Сообщить об обмане автора объявления">Сообщить об обмане <span aria-hidden="true">↗</span></a>
          </div>
        </aside>
        <section class="vx-vihor-chat-panel" aria-label="Диалог с Вихрем">
          <div class="vx-vihor-chat-header">
            <span class="vx-vihor-orb" aria-hidden="true"><span class="vx-vihor-face"><i></i><i></i></span></span>
            <h3>Вихрь</h3>
          </div>
          <div class="vx-vihor-chat-body">
            <div class="vx-vihor-greeting">
              <p>Привет! Я Вихрь — помощник ВОРТЕКСА. Подскажу по аккаунту, сообщениям, поиску и объявлениям. Задай вопрос о возможностях ВОРТЕКСА своими словами.</p>
            </div>
            <section class="vx-vihor-answer" id="vx-vihor-answer" aria-live="polite" hidden>
              <h3 id="vx-vihor-answer-title"></h3>
              <p class="vx-vihor-answer-copy" id="vx-vihor-answer-copy"></p>
            </section>
          </div>
          <form class="vx-vihor-faq-form" data-vx-faq-form>
            <label class="vx-vihor-sr-only" for="vx-vihor-faq-input">Найти вопрос среди быстрых вопросов Вихря</label>
            <div class="vx-vihor-faq-controls">
              <input id="vx-vihor-faq-input" data-vx-faq-input type="search" maxlength="200" autocomplete="off" placeholder="Спроси о функциях ВОРТЕКСА…">
              <button type="submit" aria-label="Найти ответ">↑</button>
            </div>
            <p class="vx-vihor-faq-status" data-vx-faq-status aria-live="polite" hidden></p>
            <small>Ответы основаны на проверенной информации о сайте.</small>
          </form>
        </section>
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
  const startButton = dialog.querySelector("[data-vx-start]");
  const answerPanel = dialog.querySelector("#vx-vihor-answer");
  const answerTitle = dialog.querySelector("#vx-vihor-answer-title");
  const answerCopy = dialog.querySelector("#vx-vihor-answer-copy");
  const questionButtons = [...dialog.querySelectorAll("[data-vx-question]")];
  const faqForm = dialog.querySelector("[data-vx-faq-form]");
  const faqInput = dialog.querySelector("[data-vx-faq-input]");
  const faqStatus = dialog.querySelector("[data-vx-faq-status]");
  // vx-vihor-local-knowledge-v2
  if (faqForm && faqInput && faqStatus) {
    const normalizeFaq = value => String(value || "")
      .toLocaleLowerCase("ru")
      .replace(/ё/g, "е")
      .replace(/[^a-zа-я0-9]+/g, " ")
      .trim();

    const stopWords = new Set([
      "как", "что", "где", "когда", "мне", "моя", "мое", "мой",
      "можно", "нужно", "пожалуйста", "подскажите", "после",
      "чтобы", "для", "или", "про", "это", "есть", "свой", "свои",
      "в", "на", "и", "с", "по", "у", "к", "из", "об", "о",
      "вортекс"
    ]);

    const localKnowledge = [
      {
        id: "about",
        title: "Что такое ВОРТЕКС?",
        text: "ВОРТЕКС — площадка объявлений о работе, жилье, питомцах и других предложениях. Здесь можно искать объявления, размещать свои и связываться с авторами через сообщения на сайте.",
        phrases: [
          "что такое вортекс",
          "что такое сайт вортекс",
          "что за сайт",
          "для чего нужен вортекс",
          "как работает вортекс",
          "что ты знаешь о вортекс",
          "что ты знаешь про вортекс",
          "что знаешь о вортекс",
          "расскажи о вортекс",
          "расскажи про вортекс",
          "расскажи мне о вортекс",
          "что представляет собой вортекс",
          "какие возможности у вортекс",
          "что можно делать в вортекс",
          "чем полезен вортекс"
        ],
        terms: ["площадка", "сервис"]
      },
      {
        id: "account",
        title: answers.account.title,
        text: answers.account.text,
        phrases: [
          "создать аккаунт", "зарегистрироваться", "регистрация аккаунта"
        ],
        terms: ["аккаунт", "регистрац", "зарегистр"]
      },
      {
        id: "login",
        title: "Как войти в аккаунт?",
        text: "Открой окно «Войти или создать аккаунт» и выбери вход. Не отправляй пароль Вихрю. Если забыл пароль или войти не получается, обратись в поддержку Telegram.",
        phrases: [
          "войти в аккаунт", "не могу войти", "забыл пароль",
          "восстановить пароль", "не получается войти"
        ],
        terms: ["войти", "вход", "авторизац"]
      },
      {
        id: "message",
        title: answers.message.title,
        text: answers.message.text,
        phrases: [
          "написать автору", "связаться с автором",
          "отправить сообщение", "написать в чат"
        ],
        terms: ["сообщен", "переписк", "автор", "продавц", "чат"]
      },
      {
        id: "clear",
        title: answers.clear.title,
        text: answers.clear.text,
        phrases: [
          "понятное объявление", "составить объявление",
          "написать текст объявления", "оформить объявление",
          "шаблон объявления"
        ],
        terms: ["понятн", "состав", "описан", "заголов", "формулиров", "шаблон"],
        requiresListing: true
      },
      {
        id: "publish",
        title: answers.publish.title,
        text: answers.publish.text,
        phrases: [
          "создать объявление", "опубликовать объявление",
          "разместить объявление", "добавить объявление",
          "новое объявление"
        ],
        terms: ["созда", "опубликов", "публик", "размест", "добав"],
        requiresListing: true
      },
      {
        id: "find",
        title: answers.find.title,
        text: answers.find.text,
        phrases: [
          "найти объявление", "поиск объявлений", "искать объявление",
          "найти работу", "искать работу", "найти жилье",
          "искать жилье", "фильтры объявлений"
        ],
        terms: ["найт", "поиск", "искать", "ищу", "фильтр", "результат", "категор"]
      },
      {
        id: "manage",
        title: answers.manage.title,
        text: answers.manage.text,
        phrases: [
          "редактировать объявление", "изменить объявление",
          "удалить объявление", "поднять объявление",
          "снять объявление"
        ],
        terms: ["редакт", "измен", "удал", "поднят", "управля", "исправ", "продвиг"],
        requiresListing: true
      },
      {
        id: "favorites",
        title: "Как пользоваться избранным?",
        text: "Нажми кнопку со значком избранного на карточке объявления, чтобы сохранить его. Сохранённые объявления можно посмотреть в разделе «Избранное». Этот список хранится в текущем браузере, поэтому на другом устройстве он может отличаться.",
        phrases: [
          "добавить в избранное", "сохранить объявление",
          "сохраненные объявления", "список избранного",
          "где мое избранное"
        ],
        terms: ["избран", "сохран", "звезд", "сердц", "заклад"]
      },
      {
        id: "plans",
        title: "Тарифы и оплата",
        text: "Обычная версия бесплатна. Цены остальных тарифов на сайте пока примерные, приём оплаты ещё не подключён, деньги не списываются. Некоторые возможности тарифов пока демонстрационные или сохраняются только в этом браузере; аналитика и приоритетная поддержка ещё не подключены.",
        phrases: [
          "какие есть тарифы", "сколько стоит тариф",
          "сколько стоит премиум", "как оплатить подписку",
          "можно ли оплатить", "отличие тарифов"
        ],
        terms: ["тариф", "подпис", "оплат", "платеж", "стоим", "цен", "эконом", "делюкс", "премиум"]
      },
      {
        id: "sections",
        title: "Какие разделы есть в ВОРТЕКСЕ?",
        text: "На главной странице выбери подходящий раздел объявлений: работа, жильё, питомцы или другие предложения. Затем можно уточнить результаты поиском, городом и доступными фильтрами.",
        phrases: [
          "какие есть разделы", "какие есть категории",
          "какие объявления есть на сайте"
        ],
        terms: ["раздел", "категор", "работ", "жиль", "питомц"]
      },
      {
        id: "settings",
        title: "Как изменить настройки сайта?",
        text: "Открой «Настройки». Там можно задать город по умолчанию, выбрать тёмную, светлую или системную тему, а также переключить отображение объявлений между сеткой и списком.",
        phrases: [
          "город по умолчанию", "изменить тему",
          "светлая тема", "темная тема", "вид сетка или список"
        ],
        terms: ["настройк", "тема", "светл", "темн", "системн", "сетка", "список"]
      },
      {
        id: "profile",
        title: "Как изменить профиль?",
        text: "Открой свой профиль, нажми «Редактировать профиль» или «Заполнить профиль», измени данные и выбери «Сохранить изменения». Чтобы выйти без сохранения, нажми «Отмена». Для отображения имени и аватара собеседникам войди в аккаунт.",
        phrases: [
          "редактировать профиль", "изменить профиль",
          "поменять аватар", "изменить имя в профиле"
        ],
        terms: ["профил", "аватар", "имя"]
      },
      {
        id: "reviews",
        title: "Как оставить отзыв продавцу?",
        text: "Открой профиль продавца и раздел «Отзывы». Чтобы оставить отзыв, войди в аккаунт. На собственном профиле оставить отзыв нельзя.",
        phrases: [
          "оставить отзыв", "оценить продавца",
          "отзыв о продавце", "рейтинг продавца"
        ],
        terms: ["отзыв", "оценк", "рейтинг", "продавц"]
      },
      {
        id: "voice",
        title: "Есть ли голос у Вихря?",
        text: "Нет. Вихрь отвечает только текстом; голосовая озвучка отключена.",
        phrases: [
          "включить голос", "выключить голос",
          "как работает голос", "озвучивание вихря",
          "может ли вихрь говорить", "есть ли у вихря голос",
          "почему вихрь не говорит"
        ],
        terms: ["голос", "озвуч", "аудио", "звук"]
      },
      // vx-vihor-support-for-fraud-v1
      {
        id: "support",
        title: "Что делать, если автор объявления обманул?",
        text: "Если автор объявления обманул тебя, сообщи об этом в поддержку ВОРТЕКСА в Telegram: https://t.me/v0rtex_help. Укажи объявление и кратко опиши ситуацию. Не отправляй пароли и коды подтверждения.",
        phrases: [
          "автор объявления обманул",
          "автор объявления меня обманул",
          "меня обманул автор объявления",
          "продавец объявления обманул",
          "продавец меня обманул",
          "автор объявления оказался мошенником",
          "мошенничество со стороны автора объявления",
          "как сообщить об обмане автора объявления",
          "пожаловаться на обман автора объявления",
          "автор объявления прислал мошенническую ссылку"
        ],
        terms: ["обман", "мошен", "развод", "скам", "обманул", "обманули"],
        requiresListing: true
      }
    ];

    // vx-vihor-semantic-matcher-v3
    const matcherNoise = new Set([
      "как", "что", "где", "когда", "почему", "зачем",
      "мне", "меня", "моя", "мое", "мои", "мой", "тебе",
      "ты", "вы", "ваш", "ваша", "ваше", "свой", "свои",
      "про", "об", "о", "в", "на", "и", "или", "ли", "с",
      "по", "у", "к", "из", "за", "от", "до", "это", "этот",
      "эта", "эти", "того", "есть", "можно", "нужно",
      "пожалуйста", "подскажите", "подскажи", "расскажите",
      "расскажи", "скажи", "объясни", "объясните", "можешь",
      "можете", "хочу", "узнать", "знаешь", "знаю", "знать",
      "добрый", "день", "утро", "вечер", "привет", "приветик",
      "здравствуйте", "здравствуй", "слушай", "какой", "какая",
      "какие", "какое", "каких", "чем", "спасибо", "вот", "тут",
      "там", "будет", "рассказать"
    ]);

    const semanticAliases = {
      about: {
        phrases: [
          "что ты знаешь о вортекс",
          "что ты знаешь про вортекс",
          "что ты знаешь о vortex",
          "что ты знаешь про vortex",
          "что знаешь о вортекс",
          "что знаешь про вортекс",
          "расскажи о вортекс",
          "расскажи про вортекс",
          "расскажи мне о вортекс",
          "что такое вортекс",
          "что такое vortex",
          "что представляет собой вортекс",
          "чем занимается вортекс",
          "какие возможности у вортекс",
          "что умеет вортекс",
          "что можно делать в вортекс",
          "расскажи о себе",
          "что ты умеешь",
          "чем ты можешь помочь",
          "что за платформа",
          "what is vortex",
          "what do you know about vortex"
        ],
        terms: [
          "вортекс", "vortex", "vorteks", "сайт", "площадк",
          "сервис", "платформ", "возможност", "назначен"
        ]
      },
      account: {
        phrases: [
          "создать аккаунт", "создать учетную запись",
          "создать личный кабинет", "как зарегистрироваться",
          "зарегистрироваться на сайте"
        ],
        terms: [
          "аккаунт", "учетн", "регистрац", "зарегистр",
          "логин", "почт", "парол", "подтвержд"
        ]
      },
      login: {
        phrases: [
          "войти в аккаунт", "не могу войти", "не получается войти",
          "забыл пароль", "восстановить пароль", "сбросить пароль",
          "код не приходит"
        ],
        terms: [
          "войти", "вход", "авторизац", "парол", "забыл",
          "восстанов", "сброс", "код", "подтвержд"
        ]
      },
      message: {
        phrases: [
          "написать автору", "связаться с автором",
          "отправить сообщение", "отправить сообщение автору",
          "написать в чат", "ответить собеседнику"
        ],
        terms: [
          "сообщен", "чат", "переписк", "диалог", "автор",
          "напис", "отправ", "контакт", "собеседник"
        ]
      },
      clear: {
        phrases: [
          "составить понятное объявление",
          "написать текст объявления",
          "оформить объявление", "шаблон объявления",
          "придумать заголовок объявления"
        ],
        terms: [
          "понятн", "состав", "описан", "заголов",
          "шаблон", "формулиров", "текст"
        ]
      },
      publish: {
        phrases: [
          "создать объявление", "опубликовать объявление",
          "разместить объявление", "добавить объявление",
          "создать новое объявление"
        ],
        terms: [
          "созда", "опубликов", "публик", "размест",
          "добав", "форма", "заполн"
        ]
      },
      find: {
        phrases: [
          "найти объявление", "найти объявления",
          "поиск объявлений", "искать объявление",
          "найти работу", "искать работу", "найти жилье",
          "фильтры объявлений"
        ],
        terms: [
          "найт", "поиск", "искать", "ищу", "фильтр",
          "город", "категор", "сортиров", "результат"
        ]
      },
      manage: {
        phrases: [
          "редактировать объявление", "изменить объявление",
          "исправить объявление", "удалить объявление",
          "поднять объявление"
        ],
        terms: [
          "редакт", "измен", "исправ", "удал",
          "поднят", "продвиж", "управля"
        ]
      },
      favorites: {
        phrases: [
          "добавить в избранное", "где избранное",
          "где сохраненные объявления", "мои сохраненные объявления",
          "список избранного"
        ],
        terms: [
          "избран", "сохран", "заклад", "звезд", "сердц"
        ]
      },
      plans: {
        phrases: [
          "какие есть тарифы", "сколько стоит тариф",
          "сколько стоит премиум", "как оплатить подписку",
          "можно ли оплатить", "чем отличаются тарифы"
        ],
        terms: [
          "тариф", "подпис", "оплат", "платеж",
          "стоим", "цен", "эконом", "делюкс", "премиум"
        ]
      },
      sections: {
        phrases: [
          "какие есть разделы", "какие есть категории",
          "какие объявления есть на сайте"
        ],
        terms: [
          "раздел", "категор", "работ", "жиль",
          "питомц", "продаж"
        ]
      },
      settings: {
        phrases: [
          "открыть настройки", "изменить тему",
          "светлая тема", "темная тема",
          "город по умолчанию", "вид сетка или список"
        ],
        terms: [
          "настройк", "тема", "светл", "темн", "системн",
          "сетк", "список", "умолчан", "отображ"
        ]
      },
      profile: {
        phrases: [
          "редактировать профиль", "изменить профиль",
          "поменять аватар", "изменить имя в профиле",
          "изменить фото профиля"
        ],
        terms: ["профил", "аватар", "имя", "фото"]
      },
      reviews: {
        phrases: [
          "оставить отзыв", "оценить продавца",
          "отзыв о продавце", "рейтинг продавца"
        ],
        terms: ["отзыв", "оценк", "рейтинг", "продавц"]
      },
      voice: {
        phrases: [
          "включить голос", "выключить голос",
          "как работает голос", "озвучивание вихря"
        ],
        terms: ["голос", "озвуч", "аудио", "звук"]
      },
      support: {
        phrases: [
          "автор объявления обманул",
          "меня обманул автор объявления",
          "продавец объявления обманул",
          "автор оказался мошенником",
          "мошенничество в объявлении",
          "обман с объявлением",
          "пожаловаться на обман автора"
        ],
        terms: ["обман", "мошен", "развод", "скам"]
      }
    };

    function isOneEditApart(leftValue, rightValue) {
      const left = [...leftValue];
      const right = [...rightValue];
      if (Math.abs(left.length - right.length) > 1) return false;

      let previous = Array.from(
        { length: right.length + 1 },
        (_, index) => index
      );

      for (let i = 1; i <= left.length; i++) {
        const current = [i];
        let rowMinimum = i;

        for (let j = 1; j <= right.length; j++) {
          const cost = left[i - 1] === right[j - 1] ? 0 : 1;
          current[j] = Math.min(
            current[j - 1] + 1,
            previous[j] + 1,
            previous[j - 1] + cost
          );
          rowMinimum = Math.min(rowMinimum, current[j]);
        }

        if (rowMinimum > 1) return false;
        previous = current;
      }

      return previous[right.length] <= 1;
    }

    function tokenMatches(token, term) {
      if (token === term) return true;
      if (term.length >= 3 && token.startsWith(term)) return true;
      if (token.length >= 4 && term.startsWith(token)) return true;
      return token.length >= 5 &&
        term.length >= 5 &&
        isOneEditApart(token, term);
    }

    function findLocalAnswer(question) {
      const normalized = normalizeFaq(question);
      const tokens = normalized
        .split(" ")
        .filter(word => word.length >= 3 && !matcherNoise.has(word));

      if (!tokens.length && !normalized) return { kind: "unknown" };

      const hasListingContext =
        /объявлен|публик|карточк|размещ|автор|продавц/.test(normalized);
      const hasSettingsContext =
        /настройк|умолчан|тем|светл|темн|системн|сетка|список/.test(normalized);
      const hasBrand = tokens.some(token =>
        ["вортекс", "vortex", "vorteks"].some(brand =>
          tokenMatches(token, brand)
        )
      );
      const hasAboutIntent =
        /что такое|что ты зна|что зна|расскаж|представ|возможност|что умеет|что предлагает|чем занимается|как работает|what is|what do you know/.test(normalized);
      const hasSpecificFeature =
        /аккаунт|регистрац|парол|сообщен|чат|объявлен|поиск|избран|тариф|оплат|профил|отзыв|рейтинг|настройк|голос|аватар|редакт/.test(normalized);

      const ranked = localKnowledge.map(topic => {
        const aliases = semanticAliases[topic.id] || {};
        const phrases = [
          ...(topic.phrases || []),
          ...(aliases.phrases || [])
        ];

        let score = 0;
        let phraseMatched = false;

        for (const phrase of phrases) {
          const normalizedPhrase = normalizeFaq(phrase);
          if (normalizedPhrase && normalized.includes(normalizedPhrase)) {
            phraseMatched = true;
            score = Math.max(score, 16);
          }
        }

        const terms = new Set([
          ...(topic.terms || []),
          ...(aliases.terms || [])
        ].map(term => normalizeFaq(term)).filter(Boolean));

        let termHits = 0;
        for (const term of terms) {
          if (tokens.some(token => tokenMatches(token, term))) {
            termHits++;
          }
        }
        score += Math.min(termHits, 5) * 4;

        if (
          topic.id === "about" &&
          !phraseMatched &&
          !(hasAboutIntent && (!hasSpecificFeature || hasBrand)) &&
          !(hasBrand && tokens.length === 1)
        ) {
          score = 0;
        }

        if (
          topic.requiresListing &&
          !hasListingContext &&
          !phraseMatched
        ) {
          score = 0;
        }

        if (topic.id === "support") {
          const fraudIntent =
            /обман|мошен|развод|скам/.test(normalized);
          if (!fraudIntent || !hasListingContext) score = 0;
        }

        if (
          topic.id === "account" &&
          /войти|вход|парол|забыл|восстанов|сброс/.test(normalized) &&
          !/регистрац|зарегистр|создать аккаунт/.test(normalized)
        ) {
          score -= 4;
        }

        if (
          topic.id === "login" &&
          /регистрац|зарегистр|создать аккаунт/.test(normalized)
        ) {
          score -= 4;
        }

        if (
          topic.id === "profile" &&
          /отзыв|рейтинг/.test(normalized)
        ) {
          score -= 6;
        }

        if (
          topic.id === "reviews" &&
          /аватар|фото профиля|имя в профиле/.test(normalized)
        ) {
          score = 0;
        }

        if (
          topic.id === "settings" &&
          /поиск|найти|фильтр/.test(normalized) &&
          !hasSettingsContext
        ) {
          score -= 4;
        }

        if (topic.id === "find" && hasSettingsContext) {
          score -= 4;
        }

        if (
          topic.id === "plans" &&
          /уведом|push/.test(normalized) &&
          !/тариф|цен|оплат|премиум|делюкс|эконом/.test(normalized)
        ) {
          score = 0;
        }

        if (
          topic.id === "publish" &&
          /шаблон|понятн|заголов|описан/.test(normalized)
        ) {
          score -= 4;
        }

        if (
          topic.id === "clear" &&
          /опубликов|размест|добавить объявлен/.test(normalized)
        ) {
          score -= 4;
        }

        return { topic, score };
      }).sort((a, b) => b.score - a.score);

      const best = ranked[0];
      const runnerUp = ranked[1];

      if (!best || best.score < 4) return { kind: "unknown" };

      if (
        runnerUp &&
        runnerUp.score >= 4 &&
        best.score - runnerUp.score <= 3
      ) {
        return {
          kind: "clarify",
          first: best.topic,
          second: runnerUp.topic
        };
      }

      return { kind: "answer", topic: best.topic };
    }

    faqForm.addEventListener("submit", event => {
      event.preventDefault();

      const question = faqInput.value.trim();
      if (!question) {
        faqStatus.textContent = "Напиши вопрос о ВОРТЕКСЕ.";
        faqStatus.hidden = false;
        faqInput.focus();
        return;
      }

      const result = findLocalAnswer(question);

      if (result.kind === "clarify") {
        faqStatus.textContent =
          `Уточни, пожалуйста: тебя интересует «${result.first.title}» или «${result.second.title}»?`;
        faqStatus.hidden = false;
        return;
      }

      if (result.kind === "unknown") {
        faqStatus.textContent =
          "В проверенной базе пока нет точного ответа на этот вопрос о ВОРТЕКСЕ. Уточни, пожалуйста, какую функцию сайта ты имеешь в виду, или переформулируй вопрос.";
        faqStatus.hidden = false;
        return;
      }

      const topic = result.topic;
      const quickQuestion = questionButtons.find(
        button => button.dataset.vxQuestion === topic.id
      );

      faqStatus.textContent = "";
      faqStatus.hidden = true;
      faqInput.value = "";

      if (quickQuestion) {
        quickQuestion.click();
        return;
      }

      questionButtons.forEach(button => {
        button.setAttribute("aria-pressed", "false");
      });
      answerTitle.textContent = topic.title;
      answerCopy.textContent = topic.text;
      answerPanel.hidden = false;
    });

    faqInput.addEventListener("input", () => {
      faqStatus.hidden = true;
      faqStatus.textContent = "";
    });
  }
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

  let activeTrigger = trigger;
  triggers.forEach(item => {
    item.addEventListener("click", () => {
      activeTrigger = item;
      const seen = hasSeenIntro();
      intro.hidden = seen;
      content.hidden = !seen;
      dialog.showModal();
      requestAnimationFrame(() => (seen ? closeButton : startButton).focus());
    });
  });

  function finishIntro() {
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
    });
  });

  const humanLink = dialog.querySelector(".vx-vihor-human");
  humanLink.href = supportUrl;
})();
