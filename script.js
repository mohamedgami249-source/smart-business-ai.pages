(() => {
  "use strict";

  const CONFIG = {
    // استبدل الرقم التالي برقم واتساب المشروع بصيغة دولية دون + أو مسافات (مثال: 201012345678)
    whatsappNumber: "201000000000",
    defaultPlaceholderNumber: "201000000000",
  };

  // 1. إدارة قائمة التنقل في الجوال
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  const setMenuState = (open) => {
    if (!nav || !menuButton) return;
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  };

  if (menuButton && nav) {
    menuButton.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = !nav.classList.contains("open");
      setMenuState(isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenuState(false);
        menuButton.focus();
      }
    });
  }

  // 2. تحديث السنة الحالية في الفوتر تلقائيًا
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. ربط أزرار الخدمات والنماذج التجريبية باختيار الخدمة في النموذج (إن وجدت)
  const serviceSelect = document.querySelector('#lead-form select[name="service"]');
  document.querySelectorAll("[data-select-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const value = trigger.getAttribute("data-select-service");
      if (serviceSelect && value) {
        const optionExists = Array.from(serviceSelect.options).some(
          (opt) => opt.value === value || opt.textContent.trim() === value
        );
        if (optionExists) {
          serviceSelect.value = value;
        }
      }
    });
  });

  // 4. معالجة إرسال نموذج طلب الاستشارة عبر واتساب
  const form = document.getElementById("lead-form");
  const statusEl = document.getElementById("form-status");

  const setStatus = (text, type = "info") => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.dataset.status = type;
  };

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const cleanNumber = CONFIG.whatsappNumber.replace(/\D/g, "");
      if (!cleanNumber || cleanNumber === CONFIG.defaultPlaceholderNumber) {
        setStatus(
          "النموذج جاهز. أضف رقم واتساب المشروع بصيغة دولية داخل ملف script.js لتفعيل الإرسال.",
          "warning"
        );
        return;
      }

      const data = new FormData(form);
      const getVal = (key) => String(data.get(key) || "").trim();

      const name = getVal("name");
      const business = getVal("business");
      const phone = getVal("phone");
      const service = getVal("service");
      const messageBody = getVal("message");

      if (!name || !phone) {
        setStatus("يرجى إدخال الاسم ورقم الواتساب للمتابعة.", "error");
        return;
      }

      const lines = [
        "طلب تواصل جديد من موقع Smart Business AI",
        "────────────────────────",
        `الاسم: ${name}`,
        business ? `نوع النشاط: ${business}` : null,
        `رقم واتساب: ${phone}`,
        service ? `الخدمة المطلوبة: ${service}` : null,
        `التفاصيل: ${messageBody || "لا توجد"}`,
      ].filter(Boolean);

      const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
        lines.join("\n")
      )}`;

      const popup = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (popup) {
        setStatus(
          "تم تجهيز رسالتك وفتح واتساب. إذا لم يفتح تلقائيًا، تحقق من مانع النوافذ المنبثقة.",
          "success"
        );
      } else {
        setStatus(
          "تعذر فتح نافذة جديدة تلقائيًا؛ يرجى السماح بالنوافذ المنبثقة أو المحاولة مرة أخرى.",
          "warning"
        );
      }
    });
  }
})();