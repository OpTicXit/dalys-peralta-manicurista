(function () {
  const cfg = window.SITE_CONFIG || {};
  const phone = String(cfg.whatsapp || "").replace(/\D/g, "");
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PEND = '<span class="pending">Pendiente</span>';

  // ---- Tarjetas de diseños ----
  const grid = document.getElementById("designsGrid");
  (cfg.disenos || []).forEach((d) => {
    const [c1, c2] = d.colores || ["#f8e9e7", "#c76b7e"];
    const foto = d.foto
      ? `<img src="${esc(d.foto)}" alt="${esc(d.nombre)}" loading="lazy">`
      : `<span class="card__photo-ph">Foto pendiente</span>`;
    const msg = `Hola! Me interesa agendar: ${d.nombre} 💅`;
    grid.insertAdjacentHTML("beforeend", `
      <article class="card card--design reveal">
        <div class="card__photo" style="--g1:${esc(c1)};--g2:${esc(c2)}">${foto}</div>
        <div class="card__body">
          <h3>${esc(d.nombre)}</h3>
          <p class="card__price">${d.precio ? esc(d.precio) : `<span class="card__label">Precio:</span> ${PEND}`}</p>
          <p class="card__desc">${d.descripcion ? esc(d.descripcion) : `Descripción: ${PEND}`}</p>
          <p class="card__tech"><strong>Técnica:</strong> ${d.tecnica ? esc(d.tecnica) : PEND}</p>
          <a href="#" class="btn btn--outline" data-wa="${esc(msg)}">Agendar</a>
        </div>
      </article>`);
  });

  // ---- Foto de "Sobre mí" ----
  if (cfg.fotoPerfil) {
    const ap = document.getElementById("aboutPhoto");
    ap.innerHTML = `<img src="${esc(cfg.fotoPerfil)}" alt="${esc(cfg.owner || "")}">`;
    ap.hidden = false;
  } else {
    document.querySelector(".about__inner").classList.add("about__inner--solo");
  }

  // ---- Galería (solo si hay fotos reales) ----
  const gal = cfg.galeria || [];
  if (gal.length) {
    document.getElementById("galeria").hidden = false;
    document.querySelectorAll("[data-nav-gallery]").forEach((a) => (a.hidden = false));
    const gg = document.getElementById("galleryGrid");
    gal.forEach((g) =>
      gg.insertAdjacentHTML("beforeend", `
        <figure class="gallery__item reveal">
          <img src="${esc(g.foto)}" alt="${esc(g.titulo || "Trabajo de uñas")}" loading="lazy">
          ${g.titulo ? `<figcaption>${esc(g.titulo)}</figcaption>` : ""}
        </figure>`)
    );
  }

  // ---- Dirección / horario: ocultar si están vacíos ----
  if (!cfg.address) document.querySelectorAll("[data-address-row]").forEach((el) => el.remove());
  if (!cfg.hours) document.querySelectorAll("[data-hours-row]").forEach((el) => el.remove());

  // ---- Opiniones (solo si hay reseñas reales cargadas) ----
  const reviews = cfg.opiniones || [];
  if (reviews.length) {
    document.getElementById("testimonios").hidden = false;
    const rg = document.getElementById("reviewsGrid");
    reviews.forEach((r) =>
      rg.insertAdjacentHTML("beforeend", `
        <blockquote class="quote reveal">
          <p>“${esc(r.texto)}”</p>
          <footer>— ${esc(r.nombre || "")}</footer>
        </blockquote>`)
    );
  }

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
  if (cfg.brand) document.title = `${cfg.brand} · Manicurista`;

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
