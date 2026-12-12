(() => {
  "use strict";

  if (document.getElementById("vx-mobile-home-layout-style")) return;

  const style = document.createElement("style");
  style.id = "vx-mobile-home-layout-style";
  style.textContent = `
    @media (max-width: 760px) {
      .hero {
        margin: 16px 0 18px !important;
        padding: 16px !important;
        border-radius: 18px !important;
      }
      .hero .eyebrow {
        font-size: 10px !important;
        letter-spacing: .06em !important;
      }
      .hero h1 {
        margin: 6px 0 8px !important;
        font-size: clamp(27px, 7vw, 32px) !important;
        line-height: 1.08 !important;
      }
      .hero .hero-copy {
        margin: 0 !important;
        font-size: 13px !important;
        line-height: 1.4 !important;
      }

      .site-updates {
        margin-bottom: 14px !important;
        padding: 12px !important;
        border-radius: 16px !important;
      }
      .site-updates__heading { margin-bottom: 8px !important; }
      .site-updates__heading h2 {
        margin-top: 3px !important;
        font-size: 1.1rem !important;
      }
      .site-updates__intro {
        display: -webkit-box !important;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        margin: 4px 0 0 !important;
        font-size: .8rem !important;
        line-height: 1.35 !important;
      }

      .site-updates__grid {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        gap: 8px !important;
        width: 100% !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        padding: 0 1px 6px !important;
        scroll-snap-type: x mandatory !important;
        scroll-padding-inline: 1px !important;
        overscroll-behavior-x: contain;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
      }
      .site-updates__grid::-webkit-scrollbar { display: none; }
      .site-update {
        box-sizing: border-box;
        flex: 0 0 min(82%, 300px) !important;
        width: min(82%, 300px) !important;
        max-width: min(82%, 300px) !important;
        scroll-snap-align: start;
        scroll-snap-stop: always;
        padding: 10px !important;
      }
      .site-update h3 {
        font-size: .9rem !important;
        line-height: 1.3 !important;
      }
      .site-update p { line-height: 1.35 !important; }

      body {
        padding-bottom: calc(104px + env(safe-area-inset-bottom, 0px)) !important;
      }
    }
  `;
  document.head.append(style);
})();
