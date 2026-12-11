// Базовая и расширенная валидация форм с выводом ошибок и подтверждений в DOM без alert()
(function () {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function clearFieldError(input) {
    if (!input) return;
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    const fieldWrap = input.closest(".order-form__field, .form__group, .order-form__checkbox");
    if (!fieldWrap) return;
    const oldErr = fieldWrap.querySelector(".form-error-msg");
    if (oldErr) oldErr.remove();
  }

  function showFieldError(input, message) {
    if (!input) return;
    clearFieldError(input);
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    const fieldWrap = input.closest(".order-form__field, .form__group, .order-form__checkbox");
    if (!fieldWrap) return;
    const msg = document.createElement("span");
    msg.className = "form-error-msg";
    msg.textContent = message;
    fieldWrap.append(msg);
  }

  function setStatusMessage(form, message, isSuccess) {
    let statusBox = form.querySelector(".form-status");
    if (!statusBox) {
      statusBox = document.createElement("div");
      statusBox.className = "form-status";
      statusBox.setAttribute("role", "status");
      statusBox.setAttribute("aria-live", "polite");
      form.prepend(statusBox);
    }
    statusBox.classList.remove("form-status--error", "form-status--success");
    statusBox.classList.add(isSuccess ? "form-status--success" : "form-status--error");
    statusBox.textContent = message;
  }

  function countDigits(str) {
    return String(str || "").replace(/\D/g, "").length;
  }

  function validateForm(form) {
    let isValid = true;
    let firstInvalid = null;

    const markError = (el, msg) => {
      isValid = false;
      showFieldError(el, msg);
      if (!firstInvalid) firstInvalid = el;
    };

    const nameInput = form.querySelector('input[name="name"]');
    if (nameInput) {
      clearFieldError(nameInput);
      const val = nameInput.value.trim();
      if (!val) markError(nameInput, "Пожалуйста, укажите имя.");
      else if (val.length < 2) markError(nameInput, "Имя должно содержать не менее 2 символов.");
    }

    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput) {
      clearFieldError(emailInput);
      const val = emailInput.value.trim();
      if (!val) markError(emailInput, "Пожалуйста, введите e-mail.");
      else if (!EMAIL_RE.test(val)) markError(emailInput, "Введите корректный e-mail (например, name@mail.ru).");
    }

    const phoneInput = form.querySelector('input[type="tel"]');
    if (phoneInput) {
      clearFieldError(phoneInput);
      const val = phoneInput.value.trim();
      if (!val) markError(phoneInput, "Укажите номер телефона для связи.");
      else if (countDigits(val) < 10) markError(phoneInput, "Номер телефона должен содержать минимум 10 цифр.");
    }

    const messageInput = form.querySelector('textarea[required]');
    if (messageInput) {
      clearFieldError(messageInput);
      if (messageInput.value.trim().length < 5) {
        markError(messageInput, "Введите текст сообщения (минимум 5 символов).");
      }
    }

    const consentInput = form.querySelector('input[type="checkbox"][required]');
    if (consentInput) {
      clearFieldError(consentInput);
      if (!consentInput.checked) {
        markError(consentInput, "Необходимо согласиться на обработку данных.");
      }
    }

    if (!isValid && firstInvalid) {
      firstInvalid.focus();
      setStatusMessage(form, "Проверьте правильность заполнения выделенных полей.", false);
    }

    return isValid;
  }

  function initValidation() {
    const forms = document.querySelectorAll("form[data-validate-form]");
    forms.forEach((form) => {
      form.setAttribute("novalidate", "novalidate");

      // Сброс ошибки поля при вводе
      form.querySelectorAll("input, textarea, select").forEach((input) => {
        const evt = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "input";
        input.addEventListener(evt, () => clearFieldError(input));
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;

        const nameVal = (form.querySelector('input[name="name"]')?.value || "Покупатель").trim();
        const formType = form.getAttribute("data-validate-form");

        if (formType === "order") {
          const orderNum = Math.floor(10000 + Math.random() * 90000);
          setStatusMessage(
            form,
            `Спасибо, ${nameVal}! Заявка №${orderNum} успешно подготовлена. Менеджер свяжется с вами в течение 15 минут.`,
            true
          );
          if (window.AuraCart && window.AuraCart.getCart().length > 0) {
            window.AuraCart.clearCart();
          }
          form.reset();
        } else if (formType === "feedback") {
          setStatusMessage(form, `Спасибо, ${nameVal}! Ваше обращение успешно отправлено.`, true);
          form.reset();
        } else {
          setStatusMessage(form, `Заявка принята! Оператор перезвонит на указанный номер.`, true);
          form.reset();
        }
      });
    });

    // Форма применения промокода на странице корзины
    const promoForm = document.getElementById("promo-form");
    if (promoForm && window.AuraCart) {
      promoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = promoForm.querySelector("#promo-code-input");
        const result = window.AuraCart.applyPromoCode(input ? input.value : "");
        setStatusMessage(promoForm, result.message, result.ok);
      });
    }
  }

  window.initAuraValidation = initValidation;
})();
