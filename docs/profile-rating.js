(() => {
  "use strict";

  const panel = document.getElementById("vx-profile-rating");
  if (!panel) return;

  const score = panel.querySelector("[data-profile-rating-score]");
  const stars = panel.querySelector("[data-profile-rating-stars]");
  const countText = panel.querySelector("[data-profile-rating-count]");
  const loginButton = panel.querySelector("[data-profile-rating-login]");
  const client = window.VORTEX_SUPABASE;
  let requestId = 0;

  function reviewNoun(count) {
    const lastTwo = count % 100;
    if (lastTwo >= 11 && lastTwo <= 14) return "отзывов";
    const lastDigit = count % 10;
    if (lastDigit === 1) return "отзыв";
    if (lastDigit >= 2 && lastDigit <= 4) return "отзыва";
    return "отзывов";
  }

  function setStars(value, label) {
    stars.style.setProperty("--rating-fill", `${value / 5 * 100}%`);
    stars.setAttribute("aria-label", label);
  }

  function showLogin() {
    score.textContent = "—";
    setStars(0, "Рейтинг появится после входа");
    countText.textContent = "Рейтинг доступен для аккаунта";
    loginButton.hidden = false;
    panel.setAttribute("aria-busy", "false");
  }

  function showError(message) {
    score.textContent = "—";
    setStars(0, "Рейтинг временно недоступен");
    countText.textContent = message;
    loginButton.hidden = true;
    panel.setAttribute("aria-busy", "false");
  }

  async function loadRating() {
    const request = ++requestId;

    if (!client?.auth) {
      showError("Рейтинг временно недоступен");
      return;
    }

    panel.setAttribute("aria-busy", "true");
    loginButton.hidden = true;
    countText.textContent = "Проверяем аккаунт…";

    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();

    if (request !== requestId) return;
    if (sessionError) {
      showError("Не удалось проверить аккаунт");
      return;
    }
    if (!sessionData?.session?.user) {
      showLogin();
      return;
    }

    countText.textContent = "Загружаем рейтинг…";
    const { data, error } = await client.rpc("vx_my_seller_rating");

    if (request !== requestId) return;
    if (error || !data) {
      console.error("Не удалось загрузить рейтинг продавца:", error);
      showError("Не удалось загрузить рейтинг");
      return;
    }

    const reviewCount = Math.max(0, Math.floor(Number(data.review_count) || 0));
    const rawAverage = Number(data.average_rating);
    const average = Number.isFinite(rawAverage)
      ? Math.max(0, Math.min(5, rawAverage))
      : 0;

    score.textContent = reviewCount ? average.toFixed(1) : "—";
    setStars(
      reviewCount ? average : 0,
      reviewCount
        ? `Средняя оценка ${average.toFixed(1)} из 5`
        : "Оценок пока нет"
    );
    countText.textContent = reviewCount
      ? `${reviewCount} ${reviewNoun(reviewCount)}`
      : "Пока нет отзывов";
    loginButton.hidden = true;
    panel.setAttribute("aria-busy", "false");
  }

  loginButton.addEventListener("click", () => {
    const chatDialog = document.getElementById("vx-chat-dialog");
    if (chatDialog && !chatDialog.open) chatDialog.showModal();
    else if (!chatDialog) countText.textContent = "Окно входа недоступно";
  });

  client?.auth?.onAuthStateChange(event => {
    if (event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
    window.setTimeout(() => loadRating().catch(console.error), 0);
  });

  loadRating().catch(error => {
    console.error("Не удалось загрузить рейтинг продавца:", error);
    showError("Не удалось загрузить рейтинг");
  });
})();
