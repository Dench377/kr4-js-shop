// Динамическая генерация карточек, поиск, фильтрация, сортировка и пагинация через DOM API
(function () {
  const ITEMS_PER_PAGE = 6;
  const STAR_PATH = [{ tag: "polygon", attrs: { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" } }];
  const HEART_PATH = [{ tag: "path", attrs: { d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" } }];

  // Построение карточки товара с помощью createElement, classList, textContent и append
  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    if (product.oldPrice) card.classList.add("product-card--discount");
    if (!product.isAvailable) card.classList.add("product-card--unavailable");

    const badge = document.createElement("span");
    badge.className = "badge product-card__badge";
    if (!product.isAvailable) {
      badge.classList.add("badge--discount");
      badge.textContent = "Под заказ";
    } else {
      badge.classList.add(`badge--${product.badgeType || "stock"}`);
      badge.textContent = product.badge || "В наличии";
    }

    const wishBtn = document.createElement("button");
    wishBtn.type = "button";
    wishBtn.className = "product-card__wishlist-btn";
    wishBtn.setAttribute("data-wishlist-id", String(product.id));
    wishBtn.setAttribute("title", "В избранное");
    wishBtn.setAttribute("aria-label", `Добавить в избранное: ${product.title}`);
    const isFav = window.AuraCart ? window.AuraCart.isInWishlist(product.id) : false;
    wishBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
    if (isFav) wishBtn.classList.add("product-card__wishlist-btn--active");
    wishBtn.append(window.AuraStore.createSvgIcon(HEART_PATH, 16, false));
    wishBtn.addEventListener("click", () => {
      if (window.AuraCart) window.AuraCart.toggleWishlist(product.id);
    });

    const imgBox = document.createElement("div");
    imgBox.className = "product-card__image-box";
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;
    img.className = "product-card__img";
    img.width = 200;
    img.height = 180;
    img.loading = "lazy";
    imgBox.append(img);

    const body = document.createElement("div");
    body.className = "product-card__body";

    const categoryEl = document.createElement("span");
    categoryEl.className = "product-card__category";
    categoryEl.textContent = product.categoryLabel;

    const titleEl = document.createElement("h3");
    titleEl.className = "product-card__title";
    const titleLink = document.createElement("a");
    titleLink.href = `product.html?id=${product.id}`;
    titleLink.className = "product-card__title-link";
    titleLink.textContent = product.title;
    titleEl.append(titleLink);

    const descEl = document.createElement("p");
    descEl.className = "product-card__description";
    descEl.textContent = product.description;

    const ratingRow = document.createElement("div");
    ratingRow.className = "product-card__rating";
    const stars = document.createElement("div");
    stars.className = "product-card__stars";
    const fullStars = Math.round(product.rating);
    for (let i = 0; i < fullStars; i += 1) {
      stars.append(window.AuraStore.createSvgIcon(STAR_PATH, 14, true));
    }
    const ratingVal = document.createElement("span");
    ratingVal.className = "product-card__rating-value";
    ratingVal.textContent = product.rating.toFixed(1);
    const revCount = document.createElement("span");
    revCount.className = "product-card__reviews-count";
    revCount.textContent = `(${product.reviewsCount} отзывов)`;
    ratingRow.append(stars, ratingVal, revCount);

    const priceRow = document.createElement("div");
    priceRow.className = "product-card__price-row";
    const priceEl = document.createElement("span");
    priceEl.className = "product-card__price";
    priceEl.textContent = window.AuraStore.formatPrice(product.price);
    priceRow.append(priceEl);
    if (product.oldPrice) {
      const oldEl = document.createElement("span");
      oldEl.className = "product-card__price-old";
      oldEl.textContent = window.AuraStore.formatPrice(product.oldPrice);
      priceRow.append(oldEl);
    }

    const footer = document.createElement("div");
    footer.className = "product-card__footer";

    const addCartBtn = document.createElement("button");
    addCartBtn.type = "button";
    addCartBtn.className = "button button--primary button--sm product-card__button";
    addCartBtn.textContent = product.isAvailable ? "В корзину" : "Ожидается";
    if (!product.isAvailable) addCartBtn.disabled = true;
    addCartBtn.addEventListener("click", () => {
      if (window.AuraCart) window.AuraCart.addToCart(product.id);
    });

    const detailsLink = document.createElement("a");
    detailsLink.href = `product.html?id=${product.id}`;
    detailsLink.className = "button button--outline button--sm";
    detailsLink.textContent = "Подробнее";

    footer.append(addCartBtn, detailsLink);
    body.append(categoryEl, titleEl, descEl, ratingRow, priceRow, footer);
    card.append(badge, wishBtn, imgBox, body);

    return card;
  }

  function renderPopularSection() {
    const popularContainer = document.getElementById("popular-products-grid");
    if (!popularContainer) return;

    popularContainer.textContent = "";
    const popular = window.AuraStore.products.filter((p) => p.isPopular).slice(0, 4);
    popular.forEach((product) => {
      popularContainer.append(createProductCard(product));
    });
  }

  function initCatalogPage() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;

    const searchInput = document.getElementById("catalog-search");
    const headerSearch = document.querySelector(".site-header__search-input");
    const categorySelect = document.getElementById("category-select");
    const sortSelect = document.getElementById("sort-select");
    const filterForm = document.getElementById("catalog-filter-form");
    const priceMinInput = document.getElementById("filter-price-min");
    const priceMaxInput = document.getElementById("filter-price-max");
    const countEl = document.getElementById("catalog-count");
    const paginationEl = document.getElementById("catalog-pagination");

    let currentPage = 1;

    // Считываем ?q= или ?cat= из URL при переходе со сторонних страниц
    const urlParams = new URLSearchParams(window.location.search);
    const initialQuery = urlParams.get("q") || "";
    const initialCat = urlParams.get("cat") || "all";

    if (initialQuery) {
      if (searchInput) searchInput.value = initialQuery;
      if (headerSearch) headerSearch.value = initialQuery;
    }

    if (initialCat !== "all" && categorySelect) {
      categorySelect.value = initialCat;
      syncCheckboxesFromSelect(initialCat);
    }

    function syncCheckboxesFromSelect(selectedCat) {
      if (!filterForm) return;
      const boxes = filterForm.querySelectorAll('input[name="cat"]');
      boxes.forEach((box) => {
        box.checked = selectedCat === "all" || box.value === selectedCat;
      });
    }

    function resetAllFilters() {
      if (searchInput) searchInput.value = "";
      if (headerSearch) headerSearch.value = "";
      if (categorySelect) categorySelect.value = "all";
      if (sortSelect) sortSelect.value = "popular";
      if (filterForm) {
        filterForm.reset();
        filterForm.querySelectorAll('input[name="cat"]').forEach((c) => {
          c.checked = true;
        });
        filterForm.querySelectorAll('input[name="feat"]').forEach((f) => {
          f.checked = false;
        });
      }
      currentPage = 1;
      applyFiltersAndRender();
    }

    function getFilteredProducts() {
      const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const selectedCat = categorySelect ? categorySelect.value : "all";
      const minPrice = priceMinInput && priceMinInput.value ? Number(priceMinInput.value) : 0;
      const maxPrice = priceMaxInput && priceMaxInput.value ? Number(priceMaxInput.value) : Infinity;

      const checkedCats = filterForm
        ? Array.from(filterForm.querySelectorAll('input[name="cat"]:checked')).map((el) => el.value)
        : [];
      const activeFeatures = filterForm
        ? Array.from(filterForm.querySelectorAll('input[name="feat"]:checked')).map((el) => el.value)
        : [];
      const stockMode = filterForm
        ? (filterForm.querySelector('input[name="stock"]:checked')?.value || "all")
        : "all";

      const filtered = window.AuraStore.products.filter((product) => {
        const matchesQuery =
          !query ||
          product.title.toLowerCase().includes(query) ||
          product.categoryLabel.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query);

        const matchesSelectCat = selectedCat === "all" || product.category === selectedCat;
        const matchesCheckboxCat = !filterForm || checkedCats.includes(product.category);
        const matchesPrice = product.price >= minPrice && product.price <= maxPrice;

        const matchesFeatures =
          (!activeFeatures.includes("anc") || product.hasAnc) &&
          (!activeFeatures.includes("hires") || product.isHiRes) &&
          (!activeFeatures.includes("waterproof") || product.isWaterproof);

        const matchesStock = stockMode !== "in-stock" || product.isAvailable;

        return (
          matchesQuery &&
          matchesSelectCat &&
          matchesCheckboxCat &&
          matchesPrice &&
          matchesFeatures &&
          matchesStock
        );
      });

      // Сортируем копию отфильтрованного массива
      const sortMode = sortSelect ? sortSelect.value : "popular";
      const sorted = [...filtered];

      if (sortMode === "price-asc") {
        sorted.sort((a, b) => a.price - b.price);
      } else if (sortMode === "price-desc") {
        sorted.sort((a, b) => b.price - a.price);
      } else if (sortMode === "title-asc") {
        sorted.sort((a, b) => a.title.localeCompare(b.title, "ru"));
      } else if (sortMode === "rating") {
        sorted.sort((a, b) => b.rating - a.rating);
      }

      return sorted;
    }

    function renderPagination(totalItems) {
      if (!paginationEl) return;
      paginationEl.textContent = "";

      const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
      if (totalPages <= 1) return;

      for (let page = 1; page <= totalPages; page += 1) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pagination__link";
        if (page === currentPage) {
          btn.classList.add("pagination__link--active");
          btn.setAttribute("aria-current", "page");
        }
        btn.textContent = String(page);
        btn.addEventListener("click", () => {
          currentPage = page;
          applyFiltersAndRender();
          grid.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        paginationEl.append(btn);
      }
    }

    function applyFiltersAndRender() {
      const result = getFilteredProducts();
      const totalPages = Math.max(1, Math.ceil(result.length / ITEMS_PER_PAGE));
      if (currentPage > totalPages) currentPage = 1;

      if (countEl) {
        countEl.textContent = `${result.length} мод.`;
      }

      grid.textContent = "";

      if (result.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state empty-state--catalog";

        const title = document.createElement("h3");
        title.className = "empty-state__title";
        title.textContent = "Товары по вашему запросу не найдены";

        const desc = document.createElement("p");
        desc.className = "empty-state__text";
        desc.textContent = "Попробуйте изменить поисковый запрос или сбросить выбранные фильтры.";

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "button button--primary";
        resetBtn.textContent = "Сбросить фильтры";
        resetBtn.addEventListener("click", resetAllFilters);

        empty.append(title, desc, resetBtn);
        grid.append(empty);
        if (paginationEl) paginationEl.textContent = "";
        return;
      }

      const start = (currentPage - 1) * ITEMS_PER_PAGE;
      const pageItems = result.slice(start, start + ITEMS_PER_PAGE);
      pageItems.forEach((product) => {
        grid.append(createProductCard(product));
      });

      renderPagination(result.length);
    }

    // Слушатели событий поиска, фильтрации и сортировки
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        if (headerSearch) headerSearch.value = searchInput.value;
        currentPage = 1;
        applyFiltersAndRender();
      });
    }

    if (headerSearch) {
      headerSearch.addEventListener("input", () => {
        if (searchInput) searchInput.value = headerSearch.value;
        currentPage = 1;
        applyFiltersAndRender();
      });
    }

    if (categorySelect) {
      categorySelect.addEventListener("change", () => {
        syncCheckboxesFromSelect(categorySelect.value);
        currentPage = 1;
        applyFiltersAndRender();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        currentPage = 1;
        applyFiltersAndRender();
      });
    }

    if (filterForm) {
      filterForm.addEventListener("change", (e) => {
        if (e.target.name === "cat" && categorySelect) {
          categorySelect.value = "all";
        }
        currentPage = 1;
        applyFiltersAndRender();
      });

      filterForm.addEventListener("input", (e) => {
        if (e.target.type === "number") {
          currentPage = 1;
          applyFiltersAndRender();
        }
      });

      filterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        currentPage = 1;
        applyFiltersAndRender();
      });

      filterForm.addEventListener("reset", () => {
        setTimeout(resetAllFilters, 0);
      });
    }

    applyFiltersAndRender();
  }

  window.initAuraCatalog = function () {
    renderPopularSection();
    initCatalogPage();
  };
})();
