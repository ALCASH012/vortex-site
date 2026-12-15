(() => {
  "use strict";
  const client = window.VORTEX_SUPABASE;
  if (!client) return;

  const dialog = document.createElement("dialog");
  dialog.className = "vx-seller-profile";
  dialog.setAttribute("aria-labelledby", "vx-seller-review-title");
  dialog.innerHTML = `
    <div class="vx-seller-shell">
      <header class="vx-seller-header">
        <h2 id="vx-seller-review-title">Профиль продавца</h2>
        <button type="button" class="vx-seller-close" data-close aria-label="Закрыть">×</button>
      </header>

      <div class="vx-seller-overview">
        <div class="vx-seller-identity">
          <div class="vx-seller-avatar" data-seller-avatar aria-hidden="true">В</div>
          <div>
            <h3 data-seller-name>Профиль продавца</h3>
          </div>
        </div>
        <section class="vx-seller-rating">
          <div class="vx-seller-rating-line">
            <strong data-seller-rating>—</strong>
            <span class="vx-seller-stars" data-rating-stars></span>
          </div>
          <p data-seller-count>Отзывов: 0</p>
        </section>
      </div>

      <div class="vx-seller-columns">
        <section class="vx-seller-reviews">
          <h3>Отзывы <span data-review-heading-count>0</span></h3>
          <div class="vx-seller-review-list" data-reviews-list></div>
          <button type="button" class="vx-seller-more" data-show-more hidden>
            Показать ещё <span aria-hidden="true">⌄</span>
          </button>
        </section>

        <section class="vx-seller-form-panel">
          <h3>Оставить отзыв</h3>
          <p data-owner-note hidden>Это ваш профиль — оставить отзыв нельзя.</p>
          <button type="button" class="vx-seller-login" data-login hidden>
            Войдите, чтобы оставить отзыв
          </button>
          <form class="vx-seller-review-form" data-review-form hidden>
            <span class="vx-seller-field-title">Ваша оценка</span>
            <div class="vx-seller-rating-picker" role="group" aria-label="Выберите оценку">
              <button type="button" data-rate="1" aria-label="1 звезда">☆</button>
              <button type="button" data-rate="2" aria-label="2 звезды">☆</button>
              <button type="button" data-rate="3" aria-label="3 звезды">☆</button>
              <button type="button" data-rate="4" aria-label="4 звезды">☆</button>
              <button type="button" data-rate="5" aria-label="5 звёзд">☆</button>
            </div>
            <label class="vx-seller-comment">
              <span>Комментарий <small>(необязательно)</small></span>
              <textarea name="comment_text" maxlength="1000" placeholder="Поделитесь впечатлением о продавце…"></textarea>
            </label>
            <div class="vx-seller-counter"><span data-char-count>0</span> / 1000</div>
            <button type="submit" class="vx-seller-submit" data-submit-review>
              Оставить отзыв
            </button>
            <p class="vx-seller-note">Покупка на сайте не подтверждается.</p>
          </form>
        </section>
      </div>
      <p class="vx-seller-status" data-status role="status" aria-live="polite"></p>
    </div>
  `;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const ratingButtons = Array.from(dialog.querySelectorAll("[data-rate]"));
  let selectedRating = 0;
  let currentSellerId = null;

  const reviewsList = $("[data-reviews-list]");
  const showMoreButton = $("[data-show-more]");
  let visibleReviewCount = 3;

  function updateVisibleReviews() {
    const rows = Array.from(reviewsList.children);
    rows.forEach((row, index) => {
      row.hidden = index >= visibleReviewCount;
    });
    showMoreButton.hidden = visibleReviewCount >= rows.length;
  }

  showMoreButton.addEventListener("click", () => {
    visibleReviewCount = Math.min(
      visibleReviewCount + 3,
      reviewsList.children.length
    );
    updateVisibleReviews();
  });

  function reviewNoun(count) {
    const lastTwo = count % 100;
    if (lastTwo >= 11 && lastTwo <= 14) return "отзывов";
    const lastDigit = count % 10;
    if (lastDigit === 1) return "отзыв";
    if (lastDigit >= 2 && lastDigit <= 4) return "отзыва";
    return "отзывов";
  }

  function selectRating(value) {
    selectedRating = Number(value) || 0;
    ratingButtons.forEach(button => {
      const rating = Number(button.dataset.rate);
      button.textContent = rating <= selectedRating ? "★" : "☆";
      button.setAttribute("aria-pressed", String(rating === selectedRating));
    });
  }

  dialog.querySelector(".vx-seller-rating-picker")
    .addEventListener("click", event => {
      const button = event.target.closest("[data-rate]");
      if (button) selectRating(button.dataset.rate);
    });

  const commentField = $("[name='comment_text']");
  commentField.addEventListener("input", () => {
    $("[data-char-count]").textContent = String(commentField.value.length);
  });
  let requestId = 0;

  let reviewRequestId = 0;

  async function updateReviewForm() {
    const sellerId = currentSellerId;
    const request = ++reviewRequestId;
    const form = $("[data-review-form]");
    const login = $("[data-login]");
    const ownerNote = $("[data-owner-note]");

    form.hidden = true;
    login.hidden = true;
    ownerNote.hidden = true;
    selectRating(0);
    commentField.value = "";
    $("[data-char-count]").textContent = "0";
    $("[data-submit-review]").textContent = "Оставить отзыв";

    const { data, error: authError } = await client.auth.getSession();
    if (request !== reviewRequestId || sellerId !== currentSellerId || !dialog.open) return;

    if (authError) {
      $("[data-status]").textContent = "Не удалось проверить вход в аккаунт.";
      return;
    }

    const user = data?.session?.user;
    if (!user) {
      login.hidden = false;
      return;
    }

    if (user.id === sellerId) {
      ownerNote.hidden = false;
      return;
    }

    const { data: ownReview, error: reviewError } = await client
      .from("seller_reviews")
      .select("rating, comment_text")
      .eq("seller_id", sellerId)
      .maybeSingle();

    if (request !== reviewRequestId || sellerId !== currentSellerId || !dialog.open) return;

    if (reviewError) {
      console.warn("Не удалось загрузить ваш отзыв:", reviewError);
      $("[data-status]").textContent = "Не удалось загрузить ваш отзыв. Попробуйте позже.";
      return;
    }

    selectRating(ownReview?.rating || 0);
    commentField.value = String(ownReview?.comment_text || "");
    $("[data-char-count]").textContent = String(commentField.value.length);
    $("[data-submit-review]").textContent =
      ownReview ? "Сохранить изменения" : "Оставить отзыв";
    form.hidden = false;
  }

  async function submitReview(event) {
    event.preventDefault();
    const sellerId = currentSellerId;
    const rating = selectedRating;
    const commentText = commentField.value.trim();
    const submitButton = $("[data-submit-review]");

    if (!sellerId) return;
    if (!rating) {
      $("[data-status]").textContent = "Выберите оценку от 1 до 5 звёзд.";
      return;
    }
    if (submitButton.disabled) return;

    submitButton.disabled = true;
    try {
      const { data, error: authError } = await client.auth.getSession();
      if (!dialog.open || sellerId !== currentSellerId) return;
      if (authError) {
        $("[data-status]").textContent = "Не удалось проверить вход в аккаунт.";
        return;
      }

      const user = data?.session?.user;
      if (!user) {
        $("[data-review-form]").hidden = true;
        $("[data-login]").hidden = false;
        $("[data-status]").textContent = "Войдите в аккаунт, чтобы оставить отзыв.";
        return;
      }
      if (user.id === sellerId) {
        $("[data-review-form]").hidden = true;
        $("[data-owner-note]").hidden = false;
        return;
      }

      const { data: existingReview, error: lookupError } = await client
        .from("seller_reviews")
        .select("seller_id")
        .eq("seller_id", sellerId)
        .maybeSingle();

      if (lookupError) {
        console.error("Не удалось проверить существующий отзыв:", lookupError);
        $("[data-status]").textContent =
          "Не удалось проверить отзыв. Попробуйте позже.";
        return;
      }

      const writeRequest = existingReview
        ? client.from("seller_reviews")
            .update({ rating, comment_text: commentText })
            .eq("seller_id", sellerId)
        : client.from("seller_reviews")
            .insert({ seller_id: sellerId, rating, comment_text: commentText });

      const { error } = await writeRequest;
      if (!dialog.open || sellerId !== currentSellerId) return;
      if (error) {
        console.error("Не удалось сохранить отзыв:", error);
        $("[data-status]").textContent =
          "Не удалось сохранить отзыв. Попробуйте позже.";
        return;
      }

      await openSellerProfile(sellerId);
    } catch (error) {
      console.error("Не удалось сохранить отзыв:", error);
      if (dialog.open && sellerId === currentSellerId) {
        $("[data-status]").textContent =
          "Не удалось сохранить отзыв. Попробуйте позже.";
      }
    } finally {
      submitButton.disabled = false;
    }
  }

  $("[data-review-form]").addEventListener("submit", submitReview);

  async function openSellerProfile(sellerId) {
    const request = ++requestId;
    currentSellerId = sellerId;
    reviewRequestId += 1;
    $("[data-review-form]").hidden = true;
    $("[data-login]").hidden = true;
    $("[data-owner-note]").hidden = true;
    if (!dialog.open) dialog.showModal();
    $("[data-status]").textContent = "Загружаем профиль…";
    $("[data-seller-name]").textContent = "Профиль продавца";
    $("[data-seller-avatar]").textContent = "•";
    $("[data-seller-rating]").textContent = "";
    $("[data-rating-stars]").textContent = "";
    $("[data-seller-count]").textContent = "";
    $("[data-review-heading-count]").textContent = "0";
    visibleReviewCount = 3;
    showMoreButton.hidden = true;
    reviewsList.replaceChildren();

    const { data, error } = await client.rpc(
      "vx_public_seller_profile",
      { p_seller_id: sellerId }
    );
    if (request !== requestId) return;

    if (error || !data) {
      console.error("Не удалось загрузить профиль продавца:", error);
      $("[data-status]").textContent =
        "Не удалось загрузить профиль. Попробуйте позже.";
      return;
    }

    const sellerName =
      String(data.display_name || "").trim() || "Профиль продавца";
    $("[data-seller-name]").textContent = sellerName;
    $("[data-seller-avatar]").textContent =
      Array.from(sellerName)[0] || "•";
    const count = Number(data.review_count) || 0;
    $("[data-review-heading-count]").textContent = String(count);
    const average = Number(data.average_rating);
    const safeAverage = Number.isFinite(average)
      ? Math.max(0, Math.min(5, average))
      : 0;
    const roundedAverage = Math.round(safeAverage);
    const ratingValue = $("[data-seller-rating]");
    ratingValue.textContent = count ? safeAverage.toFixed(1) : "—";
    ratingValue.setAttribute(
      "aria-label",
      count ? `Средняя оценка ${safeAverage.toFixed(1)} из 5` : "Оценок пока нет"
    );
    const stars = $("[data-rating-stars]");
    stars.textContent = count
      ? "★".repeat(roundedAverage) + "☆".repeat(5 - roundedAverage)
      : "";
    if (count) {
      stars.setAttribute("role", "img");
      stars.setAttribute("aria-label", `${safeAverage.toFixed(1)} из 5`);
    } else {
      stars.removeAttribute("role");
      stars.removeAttribute("aria-label");
    }
    $("[data-seller-count]").textContent = `${count} ${reviewNoun(count)}`;

    (Array.isArray(data.reviews) ? data.reviews : []).forEach(review => {
      const row = document.createElement("article");
      const meta = document.createElement("div");
      meta.className = "vx-seller-review-meta";
      const rating = Number(review.rating);
      const safeRating = Number.isInteger(rating)
        ? Math.max(1, Math.min(5, rating))
        : 0;
      const score = document.createElement("strong");
      score.textContent =
        "★".repeat(safeRating) + "☆".repeat(5 - safeRating);
      score.setAttribute("role", "img");
      score.setAttribute("aria-label", `${safeRating} из 5`);
      meta.append(score);

      if (review.created_at) {
        const createdAt = new Date(review.created_at);
        if (Number.isFinite(createdAt.getTime())) {
          const date = document.createElement("time");
          date.dateTime = createdAt.toISOString();
          date.textContent = new Intl.DateTimeFormat("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric"
          }).format(createdAt);
          meta.append(date);
        }
      }
      row.append(meta);

      const comment = String(review.comment_text || "").trim();
      if (comment) {
        const text = document.createElement("p");
        text.textContent = comment;
        row.append(text);
      }
      reviewsList.append(row);
    });

    updateVisibleReviews();
    $("[data-status]").textContent =
      count ? "" : "Отзывов пока нет.";
    await updateReviewForm().catch(error => {
      console.error("Не удалось обновить форму отзыва:", error);
      $("[data-status]").textContent =
        "Не удалось проверить вход в аккаунт.";
    });
  }

  $("[data-login]").addEventListener("click", () => {
    const chatDialog = document.getElementById("vx-chat-dialog");
    if (!chatDialog) {
      $("[data-status]").textContent =
        "Окно входа недоступно. Перезагрузите страницу.";
      return;
    }
    if (!chatDialog.open) chatDialog.showModal();
  });

  client.auth.onAuthStateChange(event => {
    if (event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
    window.setTimeout(() => {
      if (dialog.open && currentSellerId) {
        updateReviewForm().catch(error => {
          console.error("Не удалось обновить форму после входа:", error);
          $("[data-status]").textContent =
            "Не удалось проверить вход в аккаунт.";
        });
      }
    }, 0);
  });

  $("[data-close]").addEventListener("click", () => dialog.close());
  window.addEventListener("vortex:open-seller-profile", event => {
    const sellerId = event.detail?.sellerId;
    if (typeof sellerId === "string") {
      openSellerProfile(sellerId).catch(console.error);
    }
  });
  window.VORTEX_SELLER_REVIEWS_READY = true;

})();
