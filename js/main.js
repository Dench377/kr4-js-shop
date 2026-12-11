// Общая инициализация проекта: навигация, тёмная тема, карточка товара и перенаправление поиска
(function () {
  const THEME_KEY = "aura_sound_theme";

  function initBurgerMenu() {
    const menuToggle = document.querySelector(".site-header__menu-toggle");
    const siteNav = document.getElementById("site-nav");
    if (!menuToggle || !siteNav) return;

    const toggleMenu = (open) => {
      const isOpen = open !== undefined ? open : !siteNav.classList.contains("site-nav--open");
      siteNav.classList.toggle("site-nav--open", isOpen);
      menuToggle.classList.toggle("site-header__menu-toggle--active", isOpen);
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    };

    menuToggle.addEventListener("click", () => toggleMenu());

    siteNav.querySelectorAll(".site-nav__link").forEach((link) => {
      link.addEventListener("click", () => {
        if (siteNav.classList.contains("site-nav--open")) toggleMenu(false);
      });
    });

    document.addEventListener("click", (e) => {
      if (
        siteNav.classList.contains("site-nav--open") &&
        !siteNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        toggleMenu(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && siteNav.classList.contains("site-nav--open")) {
        toggleMenu(false);
        menuToggle.focus();
      }
    });
  }

  function initThemeToggle() {
    const toggleBtn = document.querySelector(".site-header__theme-btn");
    const root = document.documentElement;

    try {
      if (localStorage.getItem(THEME_KEY) === "dark") {
        root.classList.add("theme-dark");
      }
    } catch (e) {
      // Игнорируем ошибку доступа к localStorage
    }

    if (!toggleBtn) return;
    const syncState = () => {
      const isDark = root.classList.contains("theme-dark");
      toggleBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
      toggleBtn.setAttribute("title", isDark ? "Включить светлую тему" : "Включить тёмную тему");
    };
    syncState();

    toggleBtn.addEventListener("click", () => {
      const isDark = root.classList.toggle("theme-dark");
      try {
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
      } catch (e) {
        // Игнорируем ошибку сохранения темы
      }
      syncState();
    });
  }

  function initGlobalHeaderSearch() {
    const headerSearch = document.querySelector(".site-header__search-input");
    const isCatalog = Boolean(document.getElementById("catalog-grid"));
    if (!headerSearch || isCatalog) return;

    headerSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const q = headerSearch.value.trim();
        window.location.href = q ? `catalog.html?q=${encodeURIComponent(q)}` : "catalog.html";
      }
    });
  }

  function initProductPage() {
    const addCartBtn = document.getElementById("product-add-cart-btn");
    if (!addCartBtn || !window.AuraStore) return;

    const params = new URLSearchParams(window.location.search);
    const idParam = Number(params.get("id")) || 1;
    const product = window.AuraStore.products.find((p) => p.id === idParam) || window.AuraStore.products[0];

    const titleEl = document.getElementById("product-detail-title");
    const crumbEl = document.getElementById("product-breadcrumb-title");
    const priceEl = document.getElementById("product-detail-price");
    const oldPriceEl = document.getElementById("product-detail-old-price");
    const descEl = document.getElementById("product-detail-desc");
    const mainImg = document.getElementById("product-main-image");
    const modalBtn = document.getElementById("product-quick-order-btn");

    if (titleEl) titleEl.textContent = product.title;
    if (crumbEl) crumbEl.textContent = product.title;
    if (priceEl) priceEl.textContent = window.AuraStore.formatPrice(product.price);
    if (oldPriceEl) {
      oldPriceEl.textContent = product.oldPrice ? window.AuraStore.formatPrice(product.oldPrice) : "";
    }
    if (descEl) descEl.textContent = product.description;
    if (mainImg && idParam > 1) {
      mainImg.src = product.image;
      mainImg.alt = product.title;
    }
    if (modalBtn) {
      modalBtn.setAttribute("data-product-title", product.title);
    }

    addCartBtn.addEventListener("click", () => {
      if (window.AuraCart) window.AuraCart.addToCart(product.id);
    });

    // Переключение ракурсов в мини-галерее товара
    const thumbs = document.querySelectorAll("[data-gallery-thumb]");
    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const src = thumb.getAttribute("data-gallery-thumb");
        if (mainImg && src) mainImg.src = src;
        thumbs.forEach((t) => t.classList.remove("product-thumb--active"));
        thumb.classList.add("product-thumb--active");
      });
    });
  }

  function initCartClearButton() {
    const clearBtn = document.getElementById("clear-cart-btn");
    if (clearBtn && window.AuraCart) {
      clearBtn.addEventListener("click", () => {
        window.AuraCart.clearCart();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initBurgerMenu();
    initThemeToggle();
    initGlobalHeaderSearch();

    if (typeof window.initAuraModal === "function") window.initAuraModal();
    if (typeof window.initAuraCatalog === "function") window.initAuraCatalog();
    if (typeof window.initAuraValidation === "function") window.initAuraValidation();

    initProductPage();
    initCartClearButton();

    if (window.AuraCart) {
      window.AuraCart.updateHeaderBadges();
      window.AuraCart.renderCartPage();
      window.AuraCart.renderOrderSummary();
      window.AuraCart.syncWishlistButtons();
    }
  });
})();
