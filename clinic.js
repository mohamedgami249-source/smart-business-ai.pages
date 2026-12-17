(() => {
  "use strict";

  // ============================================================
  // 1. بيانات تجريبية
  // ============================================================
  const SPECIALTIES = [
    { id: "dental", icon: "🦷", name: "طب الأسنان", desc: "فحص، تنظيف، وعلاج" },
    { id: "derma", icon: "✨", name: "الجلدية", desc: "عناية بالبشرة والشعر" },
    { id: "pediatric", icon: "🧒", name: "طب الأطفال", desc: "متابعة نمو وصحة الأطفال" },
    { id: "internal", icon: "🩺", name: "الباطنة", desc: "فحوصات عامة ومتابعة" },
  ];

  const DOCTORS = {
    dental: [
      { id: "d1", name: "د. أحمد سامي", title: "أخصائي طب الأسنان", avatar: "👨‍⚕️" },
      { id: "d2", name: "د. سارة علي", title: "استشاري تجميل الأسنان", avatar: "👩‍⚕️" },
    ],
    derma: [
      { id: "d3", name: "د. منى حسن", title: "أخصائية الجلدية", avatar: "👩‍⚕️" },
      { id: "d4", name: "د. كريم فؤاد", title: "استشاري علاجات الليزر", avatar: "👨‍⚕️" },
    ],
    pediatric: [
      { id: "d5", name: "د. هدى مصطفى", title: "أخصائية طب الأطفال", avatar: "👩‍⚕️" },
      { id: "d6", name: "د. طارق إبراهيم", title: "استشاري حديثي الولادة", avatar: "👨‍⚕️" },
    ],
    internal: [
      { id: "d7", name: "د. ياسمين خالد", title: "أخصائية الباطنة", avatar: "👩‍⚕️" },
      { id: "d8", name: "د. عمر محمود", title: "استشاري الأمراض المزمنة", avatar: "👨‍⚕️" },
    ],
  };

  const TIME_SLOTS = [
    "10:00 ص", "10:30 ص", "11:00 ص", "11:30 ص",
    "12:00 م", "12:30 م", "01:00 م", "01:30 م",
    "04:00 م", "04:30 م", "05:00 م", "05:30 م",
    "06:00 م", "06:30 م", "07:00 م", "07:30 م",
  ];

  // ============================================================
  // 2. الحالة
  // ============================================================
  const state = {
    specialty: null,
    doctor: null,
    date: null,
    time: null,
    step: 1,
  };

  // عناصر DOM
  const specialtyGrid = document.getElementById("specialty-grid");
  const doctorGrid = document.getElementById("doctor-grid");
  const dateRow = document.getElementById("date-row");
  const timeGrid = document.getElementById("time-grid");
  const summaryCard = document.getElementById("summary-card");
  const patientForm = document.getElementById("patient-form");
  const successSection = document.getElementById("booking-success");
  const successSummary = document.getElementById("success-summary");
  const newBookingBtn = document.getElementById("new-booking-btn");
  const yearEl = document.getElementById("year");
  const stepItems = document.querySelectorAll(".step-item");
  const stepSections = {
    1: document.getElementById("step-1"),
    2: document.getElementById("step-2"),
    3: document.getElementById("step-3"),
    4: document.getElementById("step-4"),
  };

  // ============================================================
  // 3. أدوات مساعدة
  // ============================================================
  const ARABIC_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  function generateDates(count = 7) {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < count; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push({
        date: d,
        dayName: ARABIC_DAYS[d.getDay()],
        dayNumber: d.getDate(),
        month: d.toLocaleDateString("ar-EG", { month: "short" }),
        disabled: d.getDay() === 5, // الجمعة عطلة
      });
    }
    return dates;
  }

  function formatDateFull(d) {
    return `${ARABIC_DAYS[d.getDay()]} ${d.getDate()} ${d.toLocaleDateString("ar-EG", { month: "long" })}`;
  }

  // ============================================================
  // 4. الانتقال بين الخطوات
  // ============================================================
  function goToStep(stepNumber) {
    state.step = stepNumber;
    Object.values(stepSections).forEach((s) => (s.hidden = true));
    if (stepNumber <= 4) {
      stepSections[stepNumber].hidden = false;
    }
    if (stepNumber > 4) {
      successSection.hidden = false;
    } else {
      successSection.hidden = true;
    }

    stepItems.forEach((item) => {
      const n = Number(item.dataset.step);
      item.classList.remove("active", "done");
      if (n === stepNumber) item.classList.add("active");
      else if (n < stepNumber) item.classList.add("done");
    });
  }

  // ============================================================
  // 5. عرض التخصصات
  // ============================================================
  function renderSpecialties() {
    specialtyGrid.innerHTML = "";
    SPECIALTIES.forEach((s) => {
      const card = document.createElement("div");
      card.className = "specialty-card";
      card.dataset.id = s.id;
      card.innerHTML = `
        <div class="specialty-icon">${s.icon}</div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
      `;
      card.addEventListener("click", () => {
        specialtyGrid.querySelectorAll(".specialty-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        state.specialty = s;
        state.doctor = null;
        state.date = null;
        state.time = null;
        setTimeout(() => {
          renderDoctors();
          goToStep(2);
        }, 200);
      });
      specialtyGrid.appendChild(card);
    });
  }

  // ============================================================
  // 6. عرض الأطباء
  // ============================================================
  function renderDoctors() {
    if (!state.specialty) return;
    const list = DOCTORS[state.specialty.id] || [];
    doctorGrid.innerHTML = "";
    list.forEach((doc) => {
      const card = document.createElement("div");
      card.className = "doctor-card";
      card.innerHTML = `
        <div class="doctor-avatar">${doc.avatar}</div>
        <div class="doctor-info">
          <h3>${doc.name}</h3>
          <p>${doc.title}</p>
        </div>
      `;
      card.addEventListener("click", () => {
        doctorGrid.querySelectorAll(".doctor-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        state.doctor = doc;
        state.date = null;
        state.time = null;
        setTimeout(() => {
          renderDates();
          goToStep(3);
        }, 200);
      });
      doctorGrid.appendChild(card);
    });
  }

  // ============================================================
  // 7. عرض التواريخ والأوقات
  // ============================================================
  function renderDates() {
    const dates = generateDates(7);
    dateRow.innerHTML = "";
    dates.forEach((d) => {
      const card = document.createElement("div");
      card.className = "date-card" + (d.disabled ? " disabled" : "");
      card.innerHTML = `
        <small>${d.dayName}</small>
        <b>${d.dayNumber}</b>
        <span>${d.month}</span>
      `;
      if (!d.disabled) {
        card.addEventListener("click", () => {
          dateRow.querySelectorAll(".date-card").forEach((c) => c.classList.remove("selected"));
          card.classList.add("selected");
          state.date = d.date;
          state.time = null;
          renderTimes();
        });
      }
      dateRow.appendChild(card);
    });
    timeGrid.innerHTML = "";
  }

  function renderTimes() {
    timeGrid.innerHTML = "";
    // محاكاة بعض الأوقات المحجوزة عشوائيًا (ثابتة لكل يوم)
    const seed = state.date ? state.date.getDate() : 0;
    TIME_SLOTS.forEach((slot, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "time-slot";
      btn.textContent = slot;
      const taken = (idx + seed) % 4 === 0;
      if (taken) btn.disabled = true;
      btn.addEventListener("click", () => {
        timeGrid.querySelectorAll(".time-slot").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.time = slot;
        setTimeout(() => {
          renderSummary();
          goToStep(4);
        }, 200);
      });
      timeGrid.appendChild(btn);
    });
  }

  // ============================================================
  // 8. ملخص الحجز
  // ============================================================
  function renderSummary() {
    summaryCard.innerHTML = `
      <div class="summary-row"><span>التخصص</span><b>${state.specialty?.name || "-"}</b></div>
      <div class="summary-row"><span>الطبيب</span><b>${state.doctor?.name || "-"}</b></div>
      <div class="summary-row"><span>التاريخ</span><b>${state.date ? formatDateFull(state.date) : "-"}</b></div>
      <div class="summary-row"><span>الوقت</span><b>${state.time || "-"}</b></div>
    `;
  }

  // ============================================================
  // 9. إرسال النموذج
  // ============================================================
  patientForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(patientForm);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    if (!name || !phone) return;

    successSummary.innerHTML = `
      <div class="summary-row"><span>الاسم</span><b>${name}</b></div>
      <div class="summary-row"><span>الهاتف</span><b>${phone}</b></div>
      <div class="summary-row"><span>التخصص</span><b>${state.specialty?.name}</b></div>
      <div class="summary-row"><span>الطبيب</span><b>${state.doctor?.name}</b></div>
      <div class="summary-row"><span>التاريخ</span><b>${state.date ? formatDateFull(state.date) : "-"}</b></div>
      <div class="summary-row"><span>الوقت</span><b>${state.time}</b></div>
    `;
    goToStep(5);
  });

  // ============================================================
  // 10. أزرار الرجوع
  // ============================================================
  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      goToStep(Number(btn.dataset.back));
    });
  });

  // ============================================================
  // 11. حجز جديد
  // ============================================================
  newBookingBtn.addEventListener("click", () => {
    state.specialty = null;
    state.doctor = null;
    state.date = null;
    state.time = null;
    patientForm.reset();
    renderSpecialties();
    goToStep(1);
  });

  // ============================================================
  // 12. التهيئة
  // =================================  // ============================================================
  // 12. التهيئة
  // ============================================================
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderSpecialties();
  goToStep(1);
})();