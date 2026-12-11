// Логика корзины, избранного, промокодов, подсчета суммы через reduce() и сохранения в localStorage
(function () {
  const CART_KEY = "aura_sound_cart";
  const WISHLIST_KEY = "aura_sound_wishlist";
  const PROMO_KEY = "aura_sound_promo";
  let toastTimer = null;

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Игнорируем ограничения квоты хранилища
    }
  }

  function getCart() {
    const items = readJson(CART_KEY, []);
    return Array.isArray(items) ? items : [];
  }

  function saveCart(items) {
    writeJson(CART_KEY, items);
    updateHeaderBadges();
    renderCartPage();
    renderOrderSummary();
  }

  function getWishlist() {
    const ids = readJson(WISHLIST_KEY, []);
    return Array.isArray(ids) ? ids : [];
  }

  function isInWishlist(productId) {
    return getWishlist().includes(Number(productId));
  }

  function toggleWishlist(productId) {
    const id = Number(productId);
    const list = getWishlist();
    const exists = list.includes(id);
    const updated = exists ? list.filter((item) => item !== id) : [...list, id];
    writeJson(WISHLIST_KEY, updated);
    syncWishlistButtons();
    showToast(exists ? "Удалено из избранного" : "Добавлено в избранное");
    return !exists;
  }

  function getActivePromo() {
    const code = readJson(PROMO_KEY, "");
    return window.AuraStore.PROMO_CODES[code] || null;
  }

  function applyPromoCode(rawCode) {
    const normalized = String(rawCode || "").trim().toUpperCase();
    const promo = window.AuraStore.PROMO_CODES[normalized];
    if (!promo) {
      writeJson(PROMO_KEY, "");
      renderCartPage();
      renderOrderSummary();
      return { ok: false, message: "Промокод не найден. Попробуйте AURA10 или MIREA15." };
    }
    writeJson(PROMO_KEY, promo.code);
    renderCartPage();
    renderOrderSummary();
    return { ok: true, message: `${promo.label} применена.` };
  }

  function addToCart(productId, qty = 1) {
    const id = Number(productId);
    const product = window.AuraStore.products.find((p) => p.id === id);
    if (!product) return;

    const cart = getCart();
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id, qty });
    }
    saveCart(cart);
    showToast(`«${product.title}» добавлен в корзину`);
  }

  function updateQuantity(productId, delta) {
    const id = Number(productId);
    const cart = getCart()
      .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0);
    saveCart(cart);
  }

  function removeFromCart(productId) {
    const id = Number(productId);
    const cart = getCart().filter((item) => item.id !== id);
    saveCart(cart);
    showToast("Товар удален из корзины");
  }

  function clearCart() {
    writeJson(PROMO_KEY, "");
    saveCart([]);
    showToast("Корзина очищена");
  }

  // Подсчет итоговых значений с использованием reduce()
  function getCartSummary() {
    const cart = getCart();
    const productsById = new Map(window.AuraStore.products.map((p) => [p.id, p]));

    const detailedItems = cart
      .map((entry) => {
        const product = productsById.get(entry.id);
        return product ? { product, qty: entry.qty, lineTotal: product.price * entry.qty } : null;
      })
      .filter(Boolean);

    const totalCount = detailedItems.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);

    const promo = getActivePromo();
    const discountAmount = promo ? Math.round((subtotal * promo.discountPercent) / 100) : 0;
    const finalTotal = Math.max(0, subtotal - discountAmount);

    return { items: detailedItems, totalCount, subtotal, promo, discountAmount, finalTotal };
  }

  function updateHeaderBadges() {
    const { totalCount } = getCartSummary();
    document.querySelectorAll(".site-header__cart-badge").forEach((badge) => {
      badge.textContent = String(totalCount);
    });
    document.querySelectorAll("[data-cart-count-text]").forEach((el) => {
      el.textContent = `Корзина, товаров: ${totalCount} `;
    });
  }

  function syncWishlistButtons() {
    document.querySelectorAll("[data-wishlist-id]").forEach((btn) => {
      const id = btn.getAttribute("data-wishlist-id");
      const active = isInWishlist(id);
      btn.classList.toggle("product-card__wishlist-btn--active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  // Всплывающее сообщение на странице без использования alert()
  function showToast(text) {
    let toast = document.getElementById("app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "app-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.append(toast);
    }
    toast.textContent = text;
    toast.classList.add("toast--visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("toast--visible");
    }, 2600);
  }

  // Отрисовка страницы корзины cart.html через createElement и textContent
  function renderCartPage() {
    const listContainer = document.getElementById("cart-items-list");
    const summaryContainer = document.getElementById("cart-summary-body");
    if (!listContainer || !summaryContainer) return;

    const { items, totalCount, subtotal, promo, discountAmount, finalTotal } = getCartSummary();
    listContainer.textContent = "";
    summaryContainer.textContent = "";

    const countBadge = document.getElementById("cart-items-count");
    if (countBadge) countBadge.textContent = String(totalCount);

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";

      const title = document.createElement("h2");
      title.className = "empty-state__title";
      title.textContent = "Корзина пока пуста";

      const desc = document.createElement("p");
      desc.className = "empty-state__text";
      desc.textContent = "Добавьте наушники, проигрыватель или акустику из каталога, чтобы оформить заказ.";

      const link = document.createElement("a");
      link.href = "catalog.html";
      link.className = "button button--primary";
      link.textContent = "Перейти в каталог";

      empty.append(title, desc, link);
      listContainer.append(empty);
    } else {
      items.forEach(({ product, qty, lineTotal }) => {
        const card = document.createElement("article");
        card.className = "cart-item";

        const imgBox = document.createElement("div");
        imgBox.className = "cart-item__thumb";
        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.title;
        img.width = 72;
        img.height = 72;
        imgBox.append(img);

        const info = document.createElement("div");
        info.className = "cart-item__info";
        const titleLink = document.createElement("a");
        titleLink.href = `product.html?id=${product.id}`;
        titleLink.className = "cart-item__title";
        titleLink.textContent = product.title;

        const cat = document.createElement("span");
        cat.className = "cart-item__meta";
        cat.textContent = `${product.categoryLabel} • ${window.AuraStore.formatPrice(product.price)} за шт.`;
        info.append(titleLink, cat);

        const controls = document.createElement("div");
        controls.className = "cart-item__controls";

        const decBtn = document.createElement("button");
        decBtn.type = "button";
        decBtn.className = "qty-btn";
        decBtn.textContent = "−";
        decBtn.setAttribute("aria-label", `Уменьшить количество: ${product.title}`);
        decBtn.addEventListener("click", () => updateQuantity(product.id, -1));

        const qtyVal = document.createElement("span");
        qtyVal.className = "qty-value";
        qtyVal.textContent = String(qty);

        const incBtn = document.createElement("button");
        incBtn.type = "button";
        incBtn.className = "qty-btn";
        incBtn.textContent = "+";
        incBtn.setAttribute("aria-label", `Увеличить количество: ${product.title}`);
        incBtn.addEventListener("click", () => updateQuantity(product.id, 1));

        controls.append(decBtn, qtyVal, incBtn);

        const rightCol = document.createElement("div");
        rightCol.className = "cart-item__total";
        const totalText = document.createElement("strong");
        totalText.textContent = window.AuraStore.formatPrice(lineTotal);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "cart-item__remove";
        removeBtn.textContent = "Удалить";
        removeBtn.addEventListener("click", () => removeFromCart(product.id));

        rightCol.append(totalText, removeBtn);
        card.append(imgBox, info, controls, rightCol);
        listContainer.append(card);
      });
    }

    // Итоговая сводка заказа
    const appendRow = (label, value, isAccent = false) => {
      const row = document.createElement("div");
      row.className = "order-summary__row";
      const k = document.createElement("span");
      k.textContent = label;
      const v = document.createElement("span");
      v.textContent = value;
      if (isAccent) v.className = "order-summary__discount";
      row.append(k, v);
      summaryContainer.append(row);
    };

    appendRow("Товаров в корзине:", `${totalCount} шт.`);
    appendRow("Подытог:", window.AuraStore.formatPrice(subtotal));
    if (discountAmount > 0 && promo) {
      appendRow(`Промокод ${promo.code} (-${promo.discountPercent}%):`, `−${window.AuraStore.formatPrice(discountAmount)}`, true);
    }
    appendRow("Доставка:", "Бесплатно", true);

    const finalRow = document.createElement("div");
    finalRow.className = "order-summary__total";
    const finalLabel = document.createElement("span");
    finalLabel.textContent = "Итого к оплате:";
    const finalVal = document.createElement("span");
    finalVal.textContent = window.AuraStore.formatPrice(finalTotal);
    finalRow.append(finalLabel, finalVal);
    summaryContainer.append(finalRow);
  }

  // Синхронизация состава заказа на странице order.html
  function renderOrderSummary() {
    const orderSummary = document.getElementById("order-dynamic-summary");
    if (!orderSummary) return;

    const { items, subtotal, discountAmount, finalTotal } = getCartSummary();
    orderSummary.textContent = "";

    if (items.length === 0) {
      const note = document.createElement("p");
      note.className = "order-summary__note";
      note.textContent = "Корзина пуста — расчёт будет произведён по выбранной модели в форме слева.";
      orderSummary.append(note);
      return;
    }

    items.forEach(({ product, qty, lineTotal }) => {
      const row = document.createElement("div");
      row.className = "order-summary__item";
      const title = document.createElement("span");
      title.textContent = `${product.title} × ${qty}`;
      const price = document.createElement("strong");
      price.textContent = window.AuraStore.formatPrice(lineTotal);
      row.append(title, price);
      orderSummary.append(row);
    });

    if (discountAmount > 0) {
      const dRow = document.createElement("div");
      dRow.className = "order-summary__row";
      const dl = document.createElement("span");
      dl.textContent = "Скидка по промокоду:";
      const dv = document.createElement("span");
      dv.className = "order-summary__discount";
      dv.textContent = `−${window.AuraStore.formatPrice(discountAmount)}`;
      dRow.append(dl, dv);
      orderSummary.append(dRow);
    }

    const totalRow = document.createElement("div");
    totalRow.className = "order-summary__total";
    const tl = document.createElement("span");
    tl.textContent = `Итого (из ${items.reduce((s, i) => s + i.qty, 0)} поз.):`;
    const tv = document.createElement("span");
    tv.textContent = window.AuraStore.formatPrice(finalTotal || subtotal);
    totalRow.append(tl, tv);
    orderSummary.append(totalRow);
  }

  window.AuraCart = {
    getCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartSummary,
    applyPromoCode,
    toggleWishlist,
    isInWishlist,
    updateHeaderBadges,
    syncWishlistButtons,
    showToast,
    renderCartPage,
    renderOrderSummary
  };
})();
