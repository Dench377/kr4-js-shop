// Управление модальным окном быстрого заказа и его доступностью с клавиатуры
(function () {
  function initModal() {
    const modal = document.getElementById("order-modal");
    if (!modal) return;

    const closeButtons = modal.querySelectorAll("[data-modal-close]");
    const modalTitleInput = modal.querySelector("#modal-product-note");
    let lastTrigger = null;

    function openModal(trigger, productTitle) {
      lastTrigger = trigger || document.activeElement;
      if (modalTitleInput && productTitle) {
        modalTitleInput.textContent = `Выбранный товар: ${productTitle}`;
        modalTitleInput.classList.remove("visually-hidden");
      } else if (modalTitleInput) {
        modalTitleInput.textContent = "";
        modalTitleInput.classList.add("visually-hidden");
      }
      modal.classList.add("modal--active");
      document.body.style.overflow = "hidden";
      const firstInput = modal.querySelector("input, button, select, textarea");
      if (firstInput) firstInput.focus();
    }

    function closeModal() {
      modal.classList.remove("modal--active");
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    // Делегирование для динамически создаваемых кнопок [data-modal-open]
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-open]");
      if (!btn) return;
      e.preventDefault();
      const productTitle = btn.getAttribute("data-product-title") || "";
      openModal(btn, productTitle);
    });

    closeButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal();
      });
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("modal--active")) {
        closeModal();
      }
    });

    window.AuraModal = { openModal, closeModal };
  }

  window.initAuraModal = initModal;
})();
