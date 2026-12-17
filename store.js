(() => {
  "use strict";

  // ============================================================
  // 1. بيانات المنتجات التجريبية (وهمية)
  // ============================================================
  const PRODUCTS = [
    {
      id: 1,
      name: "سماعات لاسلكية برو",
      category: "electronics",
      categoryLabel: "إلكترونيات",
      price: 1250,
      icon: "🎧",
      desc: "عزل ضوضاء نشط وبطارية تدوم 30 ساعة.",
      badge: "الأكثر مبيعًا",
    },
    {
      id: 2,
      name: "ساعة ذكية رياضية",
      category: "electronics",
      categoryLabel: "إلكترونيات",
      price: 2100,
      icon: "⌚",
      desc: "متابعة النشاط ونبضات القلب مع مقاومة للماء.",
    },
    {
      id: 3,
      name: "مصباح مكتبي LED",
      category: "home",
      categoryLabel: "المنزل",
      price: 340,
      icon: "💡",
      desc: "إضاءة قابلة للتعديل بثلاث درجات سطوع.",
    },
    {
      id: 4,
      name: "طقم أكواب سيراميك",
      category: "home",
      categoryLabel: "المنزل",
      price: 280,
      icon: "☕",
      desc: "6 أكواب بتصميم عصري مناسب للضيافة.",
    },
    {
      id: 5,
      name: "حقيبة ظهر عملية",
      category: "fashion",
      categoryLabel: "أزياء",
      price: 520,
      icon: "🎒",
      desc: "مساحة للابتوب 15 بوصة وجيوب متعددة.",
    },
    {
      id: 6,
      name: "نظارة شمسية أنيقة",
      category: "fashion",
      categoryLabel: "أزياء",
      price: 410,
      icon: "🕶️",
      desc: "حماية UV400 بإطار خفيف الوزن.",
      badge: "جديد",
    },
    {
      id: 7,
      name: "شاحن سريع 65W",
      category: "accessories",
      categoryLabel: "إكسسوارات",
      price: 390,
      icon: "🔌",
      desc: "منافذ USB-C و USB-A بشحن متعدد.",
    },
    {
      id: 8,
      name: "حامل هاتف للسيارة",
      category: "accessories",
      categoryLabel: "إكسسوارات",
      price: 150,
      icon: "📱",
      desc: "تثبيت مغناطيسي قوي وزاوية قابلة للتعديل.",
    },
  ];

  // ============================================================
  // 2. الحالة (State)
  // ============================================================
  let activeCategory = "all";
  let searchQuery = "";
  let cart = loadCart();

  // عناصر DOM
  const gridEl = document.getElementById("products-grid");
  const emptyEl = document.getElementById("empty-state");
  const searchInput = document.getElementById("search-input");
  const catButtons = document.querySelectorAll(".cat-btn");
  const cartBtn = document.getElementById("cart-btn");
  const cartCountEl = document.getElementById("cart-count");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartClose = document.getElementById("cart-close");
  const cartItemsEl = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkout-btn");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("year");

  // ============================================================
  // 3. التخزين المحلي للسلة (localStorage)
  // ============================================================
  function loadCart() {
    try {
      const raw = localStorage.getItem("sb_cart_demo");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem("sb_cart_demo", JSON.stringify(cart));
    } catch {
      /* تجاهل أخطاء التخزين */
    }
  }

  // ============================================================
  // 4. عرض المنتجات
  // ============================================================
  function formatPrice(n) {
    return n.toLocaleString("ar-EG") + " ج.م";
  }

  function renderProducts() {
    const filtered = PRODUCTS.filter((p) => {
      const matchCategory = activeCategory === "all" || p.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });

    gridEl.innerHTML = "";
    emptyEl.hidden = filtered.length > 0;

    filtered.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <div class="product-image">
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
          ${p.icon}
        </div>
        <div class="product-info">
          <span class="product-cat">${p.categoryLabel}</span>
          <h3>${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-footer">
            <span class="product-price">${formatPrice(p.price)}</span>
            <button class="add-btn" type="button" data-add="${p.id}">أضف للسلة</button>
          </div>
        </div>
      `;
      gridEl.appendChild(card);
    });

    // ربط أزرار الإضافة
    gridEl.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
    });
  }

  // ============================================================
  // 5. منطق السلة
  // ============================================================
  function addToCart(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        icon: product.icon,
        qty: 1,
      });
    }

    saveCart();
    renderCart();
    showToast(`تمت إضافة «${product.name}» إلى السلة`);
  }

  function updateQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== productId);
    }
    saveCart();
    renderCart();
  }

  function removeItem(productId) {
    cart = cart.filter((i) => i.id !== productId);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = cart.reduce((sum, i) => sum + i.qty * i.price, 0);

    cartCountEl.textContent = String(totalCount);
    cartTotalEl.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<p class="cart-empty">السلة فارغة حاليًا.</p>`;
      return;
    }

    cartItemsEl.innerHTML = "";
    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-icon">${item.icon}</div>
        <div class="cart-item-info">
          <b>${item.name}</b>
          <small>${formatPrice(item.price)}</small>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" type="button" data-qty-minus="${item.id}">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" type="button" data-qty-plus="${item.id}">+</button>
          <button class="remove-btn" type="button" data-remove="${item.id}" aria-label="حذف">🗑</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });

    cartItemsEl.querySelectorAll("[data-qty-minus]").forEach((b) =>
      b.addEventListener("click", () => updateQty(Number(b.dataset.qtyMinus), -1))
    );
    cartItemsEl.querySelectorAll("[data-qty-plus]").forEach((b) =>
      b.addEventListener("click", () => updateQty(Number(b.dataset.qtyPlus), 1))
    );
    cartItemsEl.querySelectorAll("[data-remove]").forEach((b) =>
      b.addEventListener("click", () => removeItem(Number(b.dataset.remove)))
    );
  }

  // ============================================================
  // 6. فتح/إغلاق السلة
  // ============================================================
  function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("show");
    cartDrawer.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("show");
    cartDrawer.setAttribute("aria-hidden", "true");
  }

  // ============================================================
  // 7. إشعار Toast
  // ============================================================
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // ============================================================
  // 8. ربط الأحداث
  // ============================================================
  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      catButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderProducts();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  cartBtn.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("السلة فارغة — أضف منتجات أولًا");
      return;
    }
    showToast("هذا متجر تجريبي — لم تتم أي عملية دفع فعلية");
  });

  // ============================================================
  // 9. التهيئة
  // ============================================================
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderProducts();
  renderCart();
})();