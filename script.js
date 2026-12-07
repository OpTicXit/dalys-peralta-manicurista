(function () {
  const cfg = window.SITE_CONFIG || {};
  const phone = String(cfg.whatsapp || "").replace(/\D/g, "");

  // ---- Enlaces de WhatsApp con mensaje pre-escrito ----
  document.querySelectorAll("[data-wa]").forEach((el) => {
    const msg = el.getAttribute("data-wa") || "Hola!";
    el.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    el.target = "_blank";
    el.rel = "noopener";
  });

  // ---- Textos configurables ----
  const fill = (selector, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach((el) => (el.textContent = value));
  };
  fill("[data-brand]", cfg.brand);
  fill("[data-owner]", cfg.owner);
  fill("[data-address]", cfg.address);
  fill("[data-hours]", cfg.hours);
  if (cfg.brand) document.title = `${cfg.brand} · Manicure, Pedicure y Nail Art`;

  // ---- Instagram ----
  const ig = String(cfg.instagram || "").replace(/^@/, "");
  document.querySelectorAll("[data-instagram]").forEach((el) => {
    if (ig) {
      el.href = `https://instagram.com/${ig}`;
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.removeAttribute("href");
    }
  });

  if (!ig) document.querySelectorAll("[data-instagram-block]").forEach((el) => el.remove());

  // ---- Año en el footer ----
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // ---- Menú móvil ----
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  // ---- Sombra del nav al hacer scroll ----
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- Animación de aparición ----
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-visible"));
  }
})();
