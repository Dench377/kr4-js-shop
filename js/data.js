// Массив товаров каталога (10 позиций с единой структурой) и справочные утилиты
(function () {
  const products = [
    {
      id: 1,
      title: "Aura Pro Max Space Black",
      category: "headphones",
      categoryLabel: "Беспроводные наушники",
      price: 34990,
      oldPrice: 39990,
      rating: 4.9,
      reviewsCount: 128,
      badge: "Хит",
      badgeType: "hit",
      hasAnc: true,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: true,
      image: "images/product-headphones-black.svg",
      description: "Титановые 40-мм драйверы, гибридное шумоподавление ANC и до 65 часов автономности."
    },
    {
      id: 2,
      title: "Aura Studio Silver Edition",
      category: "headphones",
      categoryLabel: "Беспроводные наушники",
      price: 26490,
      oldPrice: null,
      rating: 4.8,
      reviewsCount: 84,
      badge: "Новинка",
      badgeType: "new",
      hasAnc: true,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: true,
      image: "images/product-headphones-silver.svg",
      description: "Сбалансированный студийный звук, корпус из анодированного алюминия и поддержка aptX."
    },
    {
      id: 3,
      title: "Aura Pods Pro Wireless",
      category: "tws",
      categoryLabel: "TWS-вкладыши",
      price: 15990,
      oldPrice: 18990,
      rating: 4.9,
      reviewsCount: 215,
      badge: "-16%",
      badgeType: "sale",
      hasAnc: true,
      isHiRes: false,
      isWaterproof: true,
      isAvailable: true,
      isPopular: true,
      image: "images/product-earbuds.svg",
      description: "Компактный металлический кейс, активное шумоподавление и влагозащита стандарта IPX5."
    },
    {
      id: 4,
      title: "Aura Hi-Fi Vinyl Deck Master",
      category: "vinyl",
      categoryLabel: "Виниловый проигрыватель",
      price: 42990,
      oldPrice: null,
      rating: 5.0,
      reviewsCount: 41,
      badge: "Флагман",
      badgeType: "stock",
      hasAnc: false,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: true,
      image: "images/product-turntable.svg",
      description: "Прямой привод с кварцевой стабилизацией, карбоновый тонарм и головка Ortofon."
    },
    {
      id: 5,
      title: "Aura Boom 360 Spatial",
      category: "speakers",
      categoryLabel: "Портативная акустика",
      price: 21490,
      oldPrice: null,
      rating: 4.7,
      reviewsCount: 93,
      badge: "В наличии",
      badgeType: "stock",
      hasAnc: false,
      isHiRes: false,
      isWaterproof: true,
      isAvailable: true,
      isPopular: false,
      image: "images/product-speaker.svg",
      description: "Круговое всенаправленное звучание 360°, глубокий бас 45 Гц и защита от воды IP67."
    },
    {
      id: 6,
      title: "Aura Amp DAC Reference Pro",
      category: "dac",
      categoryLabel: "Усилители и ЦАП",
      price: 38490,
      oldPrice: 44000,
      rating: 5.0,
      reviewsCount: 37,
      badge: "Скидка",
      badgeType: "sale",
      hasAnc: false,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: false,
      image: "images/product-dac.svg",
      description: "Балансный настольный ЦАП и усилитель для наушников до 600 Ом на базе двойного чипа ESS."
    },
    {
      id: 7,
      title: "Aura Voice Studio USB/XLR",
      category: "dac",
      categoryLabel: "Студийные компоненты",
      price: 17990,
      oldPrice: null,
      rating: 4.8,
      reviewsCount: 62,
      badge: "Новинка",
      badgeType: "new",
      hasAnc: false,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: false,
      image: "images/product-mic.svg",
      description: "Конденсаторный кардиоидный микрофон с нулевой задержкой мониторинга и 24-бит ЦАП."
    },
    {
      id: 8,
      title: "Aura Gold Series Cable 4.4mm",
      category: "dac",
      categoryLabel: "Кабели и аксессуары",
      price: 4990,
      oldPrice: null,
      rating: 4.9,
      reviewsCount: 154,
      badge: "В наличии",
      badgeType: "stock",
      hasAnc: false,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: false,
      image: "images/product-cables.svg",
      description: "Плетение из монокристаллической меди OCC с золотым напылением разъемов Pentaconn."
    },
    {
      id: 9,
      title: "Aura Monitor One Active",
      category: "speakers",
      categoryLabel: "Студийная акустика",
      price: 54990,
      oldPrice: 59990,
      rating: 4.9,
      reviewsCount: 29,
      badge: "-8%",
      badgeType: "sale",
      hasAnc: false,
      isHiRes: true,
      isWaterproof: false,
      isAvailable: true,
      isPopular: false,
      image: "images/product-speaker.svg",
      description: "Активная пара полочных мониторов с би-ампингом класса AB и ленточным твитером."
    },
    {
      id: 10,
      title: "Aura Sport Pulse Neckband",
      category: "tws",
      categoryLabel: "TWS-вкладыши",
      price: 11490,
      oldPrice: null,
      rating: 4.6,
      reviewsCount: 74,
      badge: "Предзаказ",
      badgeType: "new",
      hasAnc: true,
      isHiRes: false,
      isWaterproof: true,
      isAvailable: false,
      isPopular: false,
      image: "images/product-earbuds.svg",
      description: "Спортивные влагозащищённые наушники с титановыми дужками и фиксацией амбушюр."
    }
  ];

  // Действующие промокоды для расчёта скидки в корзине
  const PROMO_CODES = {
    AURA10: { code: "AURA10", discountPercent: 10, label: "Скидка 10% по промокоду AURA10" },
    MIREA15: { code: "MIREA15", discountPercent: 15, label: "Скидка 15% для студентов МИРЭА" }
  };

  // Форматирование числа в рубли (12 990 ₽)
  function formatPrice(value) {
    return `${Number(value).toLocaleString("ru-RU")} ₽`;
  }

  // Безопасное создание векторной SVG-иконки через DOM API (без innerHTML)
  function createSvgIcon(paths, size = 18, filled = false) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", filled ? "none" : "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("aria-hidden", "true");

    paths.forEach((item) => {
      const el = document.createElementNS(ns, item.tag);
      Object.entries(item.attrs).forEach(([k, v]) => el.setAttribute(k, v));
      svg.append(el);
    });

    return svg;
  }

  window.AuraStore = {
    products,
    PROMO_CODES,
    formatPrice,
    createSvgIcon
  };
})();
