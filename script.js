// Smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#") return;
    const target = document.querySelector(targetId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Theme toggle with localStorage
(function setupThemeToggle() {
  const body = document.body;
  const savedTheme = localStorage.getItem("ql-theme");
  if (savedTheme === "light") {
    body.classList.remove("theme-dark");
    body.classList.add("theme-light");
  }

  const toggle = document.getElementById("themeToggle");
  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const isDark = body.classList.contains("theme-dark");
    body.classList.toggle("theme-dark", !isDark);
    body.classList.toggle("theme-light", isDark);
    localStorage.setItem("ql-theme", isDark ? "light" : "dark");
  });
})();

// Mobile nav toggle
(function setupNavToggle() {
  const navToggle = document.getElementById("navToggle");
  if (!navToggle) return;
  navToggle.addEventListener("click", () => {
    document.body.classList.toggle("nav-open");
  });

  // Close on nav link click (mobile)
  const nav = document.getElementById("mainNav");
  if (nav) {
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
      })
    );
  }
})();

// Course filters
(function setupCourseFilters() {
  const filters = document.querySelectorAll("#courseFilters .chip");
  const cards = document.querySelectorAll("#coursesGrid .course-card");
  if (!filters.length || !cards.length) return;

  filters.forEach((chip) => {
    chip.addEventListener("click", () => {
      const category = chip.getAttribute("data-filter");
      filters.forEach((c) => c.classList.remove("chip-active"));
      chip.classList.add("chip-active");

      cards.forEach((card) => {
        const cat = card.getAttribute("data-category") || "";
        if (category === "all" || cat.includes(category)) {
          card.style.display = "";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
})();

// FAQ accordion
(function setupFAQ() {
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((i) => i.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    });
  });
})();

// Testimonials slider (simple auto-rotate)
(function setupTestimonials() {
  const slider = document.getElementById("testimonialSlider");
  if (!slider) return;
  const cards = slider.querySelectorAll(".testimonial-card");
  if (!cards.length) return;

  const dotsContainer = document.getElementById("testimonialDots");
  const dots = [];
  cards.forEach((card, index) => {
    const dot = document.createElement("button");
    if (index === 0) dot.classList.add("active");
    dot.addEventListener("click", () => setActive(index));
    dotsContainer.appendChild(dot);
    dots.push(dot);
  });

  let current = 0;
  let timer;

  function setActive(index) {
    cards[current].classList.remove("active");
    dots[current].classList.remove("active");
    current = index;
    cards[current].classList.add("active");
    dots[current].classList.add("active");
    resetTimer();
  }

  function next() {
    setActive((current + 1) % cards.length);
  }

  function resetTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(next, 8000);
  }

  resetTimer();
})();

// Simple physics demos
function setupProjectileDemo() {
  const speedInput = document.getElementById("projSpeed");
  const angleInput = document.getElementById("projAngle");
  const speedLabel = document.getElementById("projSpeedValue");
  const angleLabel = document.getElementById("projAngleValue");
  const canvas = document.getElementById("projCanvas");
  if (!speedInput || !angleInput || !canvas) return;

  const ctx = canvas.getContext("2d");
  const g = 9.8;

  function draw() {
    const v0 = Number(speedInput.value);
    const theta = (Number(angleInput.value) * Math.PI) / 180;
    const v0x = v0 * Math.cos(theta);
    const v0y = v0 * Math.sin(theta);
    const tFlight = (2 * v0y) / g;
    const range = v0x * tFlight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // axes
    ctx.strokeStyle = "rgba(148,163,255,0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(30, canvas.height - 20);
    ctx.lineTo(canvas.width - 10, canvas.height - 20);
    ctx.moveTo(30, canvas.height - 20);
    ctx.lineTo(30, 20);
    ctx.stroke();

    // trajectory
    ctx.strokeStyle = "#ffb347";
    ctx.lineWidth = 2;
    ctx.beginPath();

    const scaleX = (canvas.width - 60) / Math.max(range, 1);
    const scaleY = (canvas.height - 60) / Math.max((v0y * v0y) / (2 * g), 1);

    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * tFlight;
      const x = v0x * t;
      const y = v0y * t - 0.5 * g * t * t;
      const px = 30 + x * scaleX;
      const py = canvas.height - 20 - y * scaleY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // launch point
    ctx.fillStyle = "#f9fafb";
    ctx.beginPath();
    ctx.arc(30, canvas.height - 20, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateLabels() {
    speedLabel.textContent = speedInput.value;
    angleLabel.textContent = angleInput.value;
  }

  speedInput.addEventListener("input", () => {
    updateLabels();
    draw();
  });
  angleInput.addEventListener("input", () => {
    updateLabels();
    draw();
  });

  updateLabels();
  draw();
}

function setupSHMDemo() {
  const stiffnessInput = document.getElementById("shmStiffness");
  const stiffnessLabel = document.getElementById("shmStiffnessValue");
  const canvas = document.getElementById("shmCanvas");
  if (!stiffnessInput || !canvas) return;

  const ctx = canvas.getContext("2d");
  let time = 0;
  let last = null;

  function drawFrame(timestamp) {
    if (last == null) last = timestamp;
    const dt = (timestamp - last) / 1000;
    last = timestamp;
    time += dt;

    const k = Number(stiffnessInput.value);
    const omega = Math.sqrt(k);
    const A = 40;
    const x = A * Math.cos(omega * time) * Math.exp(-0.15 * time);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const anchorX = canvas.width / 2;
    const anchorY = 30;
    const massY = canvas.height - 50;
    const massX = anchorX + x;

    // spring
    ctx.strokeStyle = "rgba(148,163,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    const coils = 10;
    const length = massY - anchorY - 36;
    for (let i = 0; i <= coils; i++) {
      const t = i / coils;
      const y = anchorY + t * length;
      const offset = i % 2 === 0 ? -10 : 10;
      const xPos = anchorX + offset;
      ctx.lineTo(xPos, y);
    }
    ctx.lineTo(massX, massY - 18);
    ctx.stroke();

    // anchor
    ctx.fillStyle = "rgba(15,23,42,0.9)";
    ctx.strokeStyle = "rgba(148,163,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchorX - 20, anchorY - 6);
    ctx.lineTo(anchorX + 20, anchorY - 6);
    ctx.lineTo(anchorX + 26, anchorY);
    ctx.lineTo(anchorX - 26, anchorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // mass
    ctx.fillStyle = "#ffb347";
    ctx.strokeStyle = "rgba(15,23,42,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(massX - 20, massY - 18, 40, 36, 8);
    ctx.fill();
    ctx.stroke();

    requestAnimationFrame(drawFrame);
  }

  function updateLabel() {
    stiffnessLabel.textContent = stiffnessInput.value;
  }

  stiffnessInput.addEventListener("input", updateLabel);
  updateLabel();
  requestAnimationFrame(drawFrame);
}

// Simple form handlers (front-end only)
function setupForms() {
  const year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function handleForm(formId, statusId, successMessage) {
    const form = document.getElementById(formId);
    const status = document.getElementById(statusId);
    if (!form || !status) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const valid = form.checkValidity();
      status.classList.remove("form-status--success", "form-status--error");

      if (!valid) {
        status.textContent = "Please fill in the required fields.";
        status.classList.add("form-status--error");
        return;
      }

      status.textContent = successMessage;
      status.classList.add("form-status--success");
      form.reset();
    });
  }

  handleForm("contactForm", "formStatus", "Thank you! We’ll reply within 24 hours.");
  handleForm("trialForm", "trialStatus", "Trial request received. Check your email for details.");
  handleForm("mentoringForm", "mentorStatus", "Request sent. We’ll reach out soon.");
}

// Simple modal system
function setupModals() {
  const openButtons = document.querySelectorAll("[data-open-modal]");
  const closeElements = document.querySelectorAll("[data-close-modal]");

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal(el) {
    const modal = el.closest(".modal");
    if (!modal) return;
    modal.setAttribute("aria-hidden", "true");
  }

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-modal");
      if (id) openModal(id);
    });
  });

  closeElements.forEach((el) => {
    el.addEventListener("click", () => closeModal(el));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal[aria-hidden='false']").forEach((m) => {
        m.setAttribute("aria-hidden", "true");
      });
    }
  });
}

// Initialize when DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  setupProjectileDemo();
  setupSHMDemo();
  setupForms();
  setupModals();
});

