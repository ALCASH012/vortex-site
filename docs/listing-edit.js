(() => {
  "use strict";

  const client = window.VORTEX_SUPABASE;
  const cardsRoot = document.getElementById("cards");
  const dialog = document.getElementById("listingDialog");
  const form = document.getElementById("listingForm");

  if (!client || !cardsRoot || !dialog || !form) {
    console.warn("Редактирование объявлений недоступно: не найдены необходимые элементы.");
    return;
  }

  const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const categories = new Set(["jobs", "housing", "pets", "sales"]);
  const noticeText = form.querySelector("[data-chat-listing-note-text]");

  let currentUserId = "";
  let editingId = "";
  let editingOwnerId = "";
  let existingImagePath = "";
  let removeExistingImage = false;
  let saving = false;
  let noticeBeforeEditing = null;

  const style = document.createElement("style");
  style.textContent = `
    .vx-edit-listing-button {
      display:block;
      width:calc(100% - 28px);
      min-height:38px;
      box-sizing:border-box;
      margin:0 14px 12px;
      padding:9px 13px;
      border:1px solid #f0e3c977;
      border-radius:10px;
      color:#f0e3c9;
      background:#f0e3c914;
      font:inherit;
      font-size:13px;
      font-weight:800;
      text-align:center;
      cursor:pointer;
    }
    .vx-edit-listing-button:hover { background:#f0e3c927; }
    .vx-edit-listing-button:disabled { opacity:.6; cursor:default; }
    body.light-theme .vx-edit-listing-button {
      color:#155e4b;
      border-color:#155e4b66;
      background:#155e4b0d;
    }
  `;
  document.head.append(style);

  function updateEditButtonVisibility() {
    cardsRoot
      .querySelectorAll(":scope > .card[data-vx-listing-id]")
      .forEach(card => {
        const listingId = card.dataset.vxListingId || "";
        const ownerId = card.dataset.vxOwnerId || "";
        const existingButton = card.querySelector(".vx-edit-listing-button");
        const isOwner =
          Boolean(currentUserId)
          && ownerId === currentUserId
          && UUID_RE.test(listingId);

        if (!isOwner) {
          existingButton?.remove();
          return;
        }

        card.querySelector(".vx-chat-listing-button")?.remove();
        if (existingButton) return;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "vx-edit-listing-button";
        button.textContent = "Редактировать объявление";
        button.dataset.vxListingId = listingId;
        button.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          void openEditor(button, listingId, ownerId);
        });
        card.append(button);
      });
  }

  function setEditorLabels(isEditing) {
    const eyebrow = dialog.querySelector(".eyebrow");
    const heading = dialog.querySelector("h2");
    const submit = form.querySelector('[type="submit"]');

    if (eyebrow) {
      eyebrow.textContent = isEditing ? "Редактирование объявления" : "Новое объявление";
    }
    if (heading) {
      heading.textContent = isEditing ? "Изменить объявление" : "Разместить объявление";
    }
    if (submit) {
      submit.textContent = isEditing ? "Сохранить изменения" : "Добавить";
    }
  }

  function resetEditorState() {
    if (!editingId) return;

    editingId = "";
    delete form.dataset.vxListingEditing;
    editingOwnerId = "";
    existingImagePath = "";
    removeExistingImage = false;
    setEditorLabels(false);

    if (noticeText && noticeBeforeEditing !== null) {
      noticeText.textContent = noticeBeforeEditing;
    }
    noticeBeforeEditing = null;
    form.reset();
  }

  async function openEditor(button, listingId, ownerId) {
    const userId = currentUserId;
    if (!userId || ownerId !== userId || !UUID_RE.test(listingId)) return;

    if (dialog.open) {
      alert("Сначала закрой открытую форму объявления.");
      return;
    }

    button.disabled = true;
    try {
      const { data: listing, error } = await client
        .from("listings")
        .select("id,owner_id,category,location,title,description,price,contact,highlights,image_path,rooms,area_sqm,employment,salary,pet_kind,condition")
        .eq("id", listingId)
        .eq("owner_id", userId)
        .maybeSingle();

      if (error || !listing) {
        console.warn("Не удалось загрузить объявление для редактирования:", error);
        alert(
          "Не удалось загрузить объявление. Проверь вход в аккаунт и права доступа."
        );
        return;
      }

      if (currentUserId !== userId || !categories.has(listing.category)) {
        alert("Не удалось открыть объявление для редактирования.");
        return;
      }

      form.reset();

      editingId = String(listing.id);
      editingOwnerId = userId;
      form.dataset.vxListingEditing = "true";
      existingImagePath =
        typeof listing.image_path === "string" ? listing.image_path : "";
      removeExistingImage = false;

      const categoryField = form.elements.namedItem("category");
      categoryField.value = listing.category;
      categoryField.dispatchEvent(new Event("change", { bubbles: true }));

      const fields = [
        "location",
        "title",
        "description",
        "price",
        "contact",
        "rooms",
        "area_sqm",
        "employment",
        "salary",
        "pet_kind",
        "condition"
      ];

      for (const name of fields) {
        const field = form.elements.namedItem(name);
        if (field) {
          field.value = listing[name] == null ? "" : String(listing[name]);
        }
      }

      const priceParts = window.VORTEX_SALE_PRICE?.parse(listing.price) || {
        current: listing.price == null ? "" : String(listing.price),
        original: ""
      };
      const currentPriceField = form.elements.namedItem("price");
      if (currentPriceField) currentPriceField.value = priceParts.current;
      const discountToggle = form.elements.namedItem("hasDiscount");
      if (discountToggle) {
        discountToggle.checked =
          listing.category === "sales" && Boolean(priceParts.original);
      }
      const originalPriceField = form.elements.namedItem("originalPrice");
      if (originalPriceField) {
        originalPriceField.value =
          listing.category === "sales" ? priceParts.original : "";
        originalPriceField.dispatchEvent(
          new Event("input", { bubbles: true })
        );
      }
      const highlights = new Set(
        Array.isArray(listing.highlights) ? listing.highlights : []
      );
      form.querySelectorAll('input[name="highlights"]').forEach(input => {
        input.checked = highlights.has(input.value);
      });

      if (noticeText) {
        noticeBeforeEditing = noticeText.textContent;
        noticeText.textContent =
          "Изменения будут сохранены в вашем объявлении на сервере.";
      }
      setEditorLabels(true);

      if (existingImagePath) {
        const imageUrl = client.storage
          .from("listing-images")
          .getPublicUrl(existingImagePath).data?.publicUrl;
        const preview = form.querySelector("#listingImagePreview");
        const previewImage = form.querySelector("#listingImagePreviewImg");
        const imageStatus = form.querySelector("#listingImageStatus");

        if (imageUrl && preview && previewImage) {
          previewImage.src = imageUrl;
          preview.hidden = false;
          if (imageStatus) {
            imageStatus.textContent =
              "Текущее фото. Выбери новое или нажми «Убрать фото».";
          }
        }
      }

      dialog.showModal();
    } catch (error) {
      console.error("Ошибка открытия редактора объявления:", error);
      alert("Не удалось открыть объявление для редактирования.");
    } finally {
      button.disabled = false;
    }
  }

  async function uploadNewImage(dataURL, userId) {
    const prefix = "data:image/jpeg;base64,";
    if (!dataURL.startsWith(prefix)) {
      throw new Error("Не удалось прочитать новое фото.");
    }

    const binary = atob(dataURL.slice(prefix.length));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }

    const blob = new Blob([bytes], { type: "image/jpeg" });
    if (!blob.size || blob.size > 512000) {
      throw new Error("Фото должно быть в формате JPEG размером до 500 КБ.");
    }

    const fileId = window.crypto?.randomUUID?.()
      || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const path = `${userId}/${fileId}.jpg`;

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

  async function saveEdits() {
    if (saving || !editingId || !editingOwnerId) return;

    const listingId = editingId;
    const userId = editingOwnerId;
    const data = new FormData(form);
    const get = name => String(data.get(name) || "").trim();
    const category = get("category");

    if (currentUserId !== userId || !categories.has(category)) {
      if (noticeText) {
        noticeText.textContent =
          "Войди в аккаунт владельца и проверь раздел объявления.";
      }
      return;
    }

    const imageData = get("image");
    let storedPrice = get("price");

    if (
      category === "sales" &&
      form.elements.namedItem("hasDiscount")?.checked === true
    ) {
      const originalPrice = get("originalPrice");
      if (originalPrice) {
        const formatSalePrice = window.VORTEX_SALE_PRICE?.format;
        const discountedPrice =
          typeof formatSalePrice === "function"
            ? formatSalePrice(storedPrice, originalPrice)
            : null;

        if (discountedPrice === null) {
          if (noticeText) {
            noticeText.textContent =
              "Укажи обе цены числами; цена до скидки должна быть выше текущей.";
          }
          form.elements.namedItem("price")?.focus();
          return;
        }

        storedPrice = discountedPrice;
      }
    }

    const patch = {
      category,
      location: get("location"),
      title: get("title"),
      description: get("description"),
      price: storedPrice,
      contact: get("contact"),
      highlights: data.getAll("highlights"),
      rooms: category === "housing" ? (get("rooms") || null) : null,
      area_sqm: category === "housing" && get("area_sqm") !== ""
        ? Number(get("area_sqm"))
        : null,
      employment: category === "jobs" ? (get("employment") || null) : null,
      salary: category === "jobs" && get("salary") !== ""
        ? Number(get("salary"))
        : null,
      pet_kind: category === "pets" ? (get("pet_kind") || null) : null,
      condition: category === "sales" ? (get("condition") || null) : null
    };

    const controls = [
      ...form.querySelectorAll("input, select, textarea, button")
    ];
    const previousDisabledStates = controls.map(control => control.disabled);
    const restoreControls = () => {
      controls.forEach((control, index) => {
        control.disabled = previousDisabledStates[index];
      });
    };

    saving = true;
    controls.forEach(control => {
      control.disabled = true;
    });
    if (noticeText) noticeText.textContent = "Сохраняем изменения…";

    try {
      if (imageData) {
        if (noticeText) noticeText.textContent = "Загружаем новое фото…";
        patch.image_path = await uploadNewImage(imageData, userId);
      } else if (removeExistingImage && existingImagePath) {
        patch.image_path = null;
      }

      if (currentUserId !== userId) {
        throw new Error("Вход в аккаунт владельца завершён.");
      }

      if (noticeText) noticeText.textContent = "Сохраняем изменения…";
      const { data: updated, error } = await client
        .from("listings")
        .update(patch)
        .eq("id", listingId)
        .eq("owner_id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!updated) {
        throw new Error(
          "Сервер не подтвердил обновление. Возможно, действующие права не разрешают редактирование."
        );
      }

      restoreControls();
      saving = false;
      form.reset();
      if (dialog.open) dialog.close();

      if (typeof window.VORTEX_RELOAD_LISTINGS === "function") {
        try {
          await window.VORTEX_RELOAD_LISTINGS();
        } catch (reloadError) {
          console.warn("Объявление сохранено, но список не удалось обновить:", reloadError);
        }
      }

      alert("Изменения объявления сохранены.");
    } catch (error) {
      console.error("Не удалось сохранить объявление:", error);
      if (noticeText) {
        noticeText.textContent =
          "Не удалось сохранить изменения: "
          + (error.message || "попробуй позже");
      }
    } finally {
      restoreControls();
      saving = false;
    }
  }

  form.querySelector("#removeListingImage")?.addEventListener("click", () => {
    if (editingId && existingImagePath) removeExistingImage = true;
  });

  form.addEventListener("submit", event => {
    if (!editingId) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    void saveEdits();
  }, true);

  dialog.addEventListener("cancel", event => {
    if (saving) event.preventDefault();
  });

  dialog.addEventListener("close", resetEditorState);

  client.auth.onAuthStateChange((_event, session) => {
    currentUserId = session?.user?.id || "";
    if (
      editingId
      && currentUserId !== editingOwnerId
      && !saving
      && dialog.open
    ) {
      dialog.close();
    }
    updateEditButtonVisibility();
  });

  client.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      currentUserId = data.session?.user?.id || "";
      updateEditButtonVisibility();
    })
    .catch(error => {
      console.warn("Не удалось проверить владельца объявлений:", error);
    });

  window.addEventListener("vortex:supabase-listings", updateEditButtonVisibility);
  new MutationObserver(updateEditButtonVisibility)
    .observe(cardsRoot, { childList: true });
  updateEditButtonVisibility();
})();
