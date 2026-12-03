/* ============================================================
   Site settings — update these and every phone/email link on
   the page updates automatically.
   ============================================================ */
const CONFIG = {
  phoneDisplay: "(251) 555-0123", // TODO: real phone number
  phoneHref: "+12515550123",      // TODO: digits only, with +1
  email: "info@wynncreekac.com",  // TODO: real email address
  // Optional: a form endpoint (e.g. Formspree, Netlify Forms, Basin).
  // If empty, the form opens the visitor's email app pre-filled instead.
  formEndpoint: "",
};

document.documentElement.classList.remove("no-js");

// Apply phone & email everywhere
document.querySelectorAll("[data-phone]").forEach((el) => (el.textContent = CONFIG.phoneDisplay));
document.querySelectorAll("[data-phone-link]").forEach((el) => (el.href = `tel:${CONFIG.phoneHref}`));
document.querySelectorAll("[data-email]").forEach((el) => (el.textContent = CONFIG.email));
document.querySelectorAll("[data-email-link]").forEach((el) => (el.href = `mailto:${CONFIG.email}`));

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Sticky header shadow
const header = document.querySelector(".header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
const setNav = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
};
toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setNav(false));

// Reveal on scroll
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    io.observe(el);
  });
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// Hero thermostat: cools from 94° to 72°
(function thermostat() {
  const tempEl = document.getElementById("temp");
  const humEl = document.getElementById("hum");
  const fill = document.querySelector(".dial-fill");
  if (!tempEl || !fill) return;

  const from = 94, to = 72, circ = 2 * Math.PI * 84;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const render = (t) => {
    const temp = Math.round(from - (from - to) * t);
    tempEl.textContent = temp;
    humEl.textContent = `${Math.round(78 - 28 * t)}%`;
    fill.style.strokeDashoffset = circ * (1 - (0.25 + 0.6 * t));
  };

  if (reduce) return render(1);

  let start;
  const duration = 3200;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const step = (ts) => {
    start ??= ts;
    const t = Math.min((ts - start) / duration, 1);
    render(ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  setTimeout(() => requestAnimationFrame(step), 600);
})();

// Hero background slider (crossfades every 5s, like the current site)
(function heroSlider() {
  const slides = [...document.querySelectorAll(".hero__slide")];
  const dotsWrap = document.querySelector(".hero__dots");
  if (slides.length < 2 || !dotsWrap) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const interval = 5000;
  let current = 0;
  let timer;

  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Show image ${i + 1} of ${slides.length}`);
    b.addEventListener("click", () => { go(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function go(i) {
    slides[current].classList.remove("is-active");
    dots[current].removeAttribute("aria-current");
    current = (i + slides.length) % slides.length;
    slides[current].classList.add("is-active");
    dots[current].setAttribute("aria-current", "true");
  }
  function restart() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(() => go(current + 1), interval);
  }

  go(0);
  restart();
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : restart()));
})();

// Service links pre-select the form dropdown
const serviceSelect = document.getElementById("service");
document.querySelectorAll("[data-service]").forEach((a) =>
  a.addEventListener("click", () => {
    const match = [...serviceSelect.options].find((o) => o.value === a.dataset.service);
    if (match) serviceSelect.value = match.value;
  })
);

// Contact form
const form = document.getElementById("contact-form");
const status = form.querySelector(".form__status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.className = "form__status";

  let valid = true;
  form.querySelectorAll("[required]").forEach((field) => {
    const ok = field.value.trim() !== "";
    field.classList.toggle("is-invalid", !ok);
    if (!ok) valid = false;
  });
  const phone = form.phone.value.replace(/\D/g, "");
  if (form.phone.value && phone.length < 10) {
    form.phone.classList.add("is-invalid");
    valid = false;
  }
  if (!valid) {
    status.textContent = "Please add your name and a valid phone number.";
    status.classList.add("err");
    form.querySelector(".is-invalid")?.focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));

  if (!CONFIG.formEndpoint) {
    const body = `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email || "-"}\nService: ${data.service}\n\n${data.message || ""}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Service request: ${data.service}`)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Opening your email app… If nothing happens, please call us.";
    status.classList.add("ok");
    return;
  }

  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Sending…";
  try {
    const res = await fetch(CONFIG.formEndpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(res.statusText);
    form.reset();
    status.textContent = "Thanks! We got your request and will be in touch shortly.";
    status.classList.add("ok");
  } catch {
    status.textContent = `Something went wrong. Please call us at ${CONFIG.phoneDisplay}.`;
    status.classList.add("err");
  } finally {
    btn.disabled = false;
    btn.textContent = "Send request";
  }
});

form.querySelectorAll("input, textarea").forEach((f) =>
  f.addEventListener("input", () => f.classList.remove("is-invalid"))
);
