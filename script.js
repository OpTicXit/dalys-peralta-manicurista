(async function () {
  // Valores base de config.js + lo que Dalys guardó desde el panel (/admin).
  const base = window.SITE_CONFIG || {};
  let saved = null;
  if (location.protocol.startsWith("http")) {
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (res.ok) saved = await res.json();
    } catch (e) {
      /* sin panel disponible: se usan los valores de config.js */
    }
  }
  const EDITABLE = ["address", "hours", "instagram", "fotoPerfil", "disenos", "galeria", "opiniones"];
  const cfg = { ...base };
  if (saved && typeof saved === "object") EDITABLE.forEach((k) => { if (k in saved) cfg[k] = saved[k]; });
  const PALETTE = [["#f3d3cf", "#e8a0a8"], ["#fbe3e8", "#f19cb0"], ["#e9e4df", "#a99d93"], ["#fde2d4", "#e9a07f"], ["#f1dbc6", "#c9a77a"]];
  const phone = String(cfg.whatsapp || "").replace(/\D/g, "");
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- Tarjetas de diseños ----
  const grid = document.getElementById("designsGrid");
  (cfg.disenos || []).forEach((d, i) => {
    const [c1, c2] = d.colores || PALETTE[i % PALETTE.length];
    const foto = d.foto
      ? `<img src="${esc(d.foto)}" alt="${esc(d.nombre)}" loading="lazy">` +
        // Fotos de banco incluidas en la página: se aclara que no son trabajos de Dalys
        (d.foto.startsWith("assets/disenos/") ? `<span class="card__ref">Foto de referencia</span>` : "")
      : `<span class="card__photo-ph">Foto pendiente</span>`;
    const msg = `Hola Dalys! Quiero agendar el diseño ${d.nombre} 💅`;
    grid.insertAdjacentHTML("beforeend", `
      <article class="card card--design reveal">
        <div class="card__photo" style="--g1:${esc(c1)};--g2:${esc(c2)}">${foto}</div>
        <div class="card__body">
          <h3>${esc(d.nombre)}</h3>
          <p class="card__price">${d.precio ? esc(d.precio)
            : `<span class="card__label">Precio:</span> <a href="#" class="price-ask" data-wa="${esc(`Hola Dalys! ¿Cuánto cuesta el diseño ${d.nombre}? 💅`)}">Consultar</a>`}</p>
          ${d.descripcion ? `<p class="card__desc">${esc(d.descripcion)}</p>` : ""}
          ${d.tecnica ? `<p class="card__tech"><strong>Técnica:</strong> ${esc(d.tecnica)}</p>` : ""}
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

  // ---- Ver foto en grande ----
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.hidden = true;
  lb.innerHTML = '<button class="lightbox__close" aria-label="Cerrar">×</button><img alt="">';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector("img");
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".gallery__item img, .card__photo img");
    if (img) {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.hidden = false;
    } else if (!lb.hidden && (e.target === lb || e.target.closest(".lightbox__close"))) {
      lb.hidden = true;
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });

  // ---- Dirección / horario: ocultar si están vacíos ----
  if (!cfg.address) document.querySelectorAll("[data-address-row]").forEach((el) => el.remove());
  if (!cfg.hours) document.querySelectorAll("[data-hours-row]").forEach((el) => el.remove());

  // ---- Opiniones (reseñas aprobadas por Dalys) ----
  const starsHtml = (n) =>
    `<span class="stars" role="img" aria-label="${n} de 5 estrellas">${"★".repeat(n)}<span class="stars__off">${"★".repeat(5 - n)}</span></span>`;
  const reviews = cfg.opiniones || [];
  const rg = document.getElementById("reviewsGrid");
  reviews.forEach((r) =>
    rg.insertAdjacentHTML("beforeend", `
      <blockquote class="quote reveal">
        ${r.estrellas ? starsHtml(r.estrellas) : ""}
        <p>“${esc(r.texto)}”</p>
        <footer>— ${esc(r.nombre || "")}</footer>
      </blockquote>`)
  );
  rg.hidden = !reviews.length;
  const rated = reviews.filter((r) => r.estrellas);
  if (rated.length) {
    const avg = rated.reduce((s, r) => s + r.estrellas, 0) / rated.length;
    const summary = document.getElementById("ratingSummary");
    summary.innerHTML = `${starsHtml(Math.round(avg))} <strong>${avg.toFixed(1).replace(".", ",")}</strong> de 5 · ${rated.length} ${rated.length === 1 ? "opinión" : "opiniones"}`;
    summary.hidden = false;
  }

  // ---- Formulario para dejar una reseña ----
  const form = document.getElementById("reviewForm");
  const formMsg = document.getElementById("reviewMsg");
  const openedAt = Date.now();
  const showMsg = (text, kind = "") => {
    formMsg.textContent = text;
    formMsg.className = "review-form__msg" + (kind ? " is-" + kind : "");
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.estrellas) return showMsg("Elige cuántas estrellas le das.", "error");
    if (!String(data.nombre || "").trim()) return showMsg("Escribe tu nombre.", "error");
    if (String(data.texto || "").trim().length < 5) return showMsg("Cuéntame un poco más en tu comentario.", "error");
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    showMsg("Enviando…");
    try {
      const res = await fetch("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, t: openedAt }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "No se pudo enviar");
      form.reset();
      showMsg("¡Gracias! 💖 Tu opinión llegó y aparecerá aquí cuando la revise.", "ok");
    } catch (err) {
      showMsg(err.message === "Failed to fetch" ? "No hay conexión. Intenta de nuevo." : err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  // ---- "Preguntar" en cada técnica ----
  const techniques = [...document.querySelectorAll(".tech h3")].map((h) => h.textContent.trim());
  document.querySelectorAll(".tech").forEach((card, i) => {
    card.insertAdjacentHTML("beforeend",
      `<a href="#" class="tech__ask" data-wa="${esc(`Hola Dalys! Quiero más información sobre la técnica ${techniques[i]} ✨`)}">Preguntar →</a>`);
  });

  // ---- Menú "¿Sobre qué quieres saber?" ----
  const option = (icon, label, msg) =>
    `<a href="#" class="wa-menu__opt" data-wa="${esc(msg)}"><span>${icon}</span>${esc(label)}</a>`;
  const chip = (label, msg) => `<a href="#" class="wa-menu__chip" data-wa="${esc(msg)}">${esc(label)}</a>`;
  const designs = (cfg.disenos || []).map((d) => d.nombre).filter(Boolean);
  const menu = document.createElement("div");
  menu.className = "wa-menu";
  menu.hidden = true;
  menu.innerHTML = `
    <div class="wa-menu__sheet" role="dialog" aria-modal="true" aria-labelledby="waMenuTitle">
      <button class="wa-menu__close" type="button" aria-label="Cerrar">×</button>
      <h3 id="waMenuTitle">¿Sobre qué quieres saber?</h3>
      <p>Elige una opción y se abrirá WhatsApp con el mensaje listo.</p>
      <div class="wa-menu__list">
        ${option("📅", "Agendar una cita", "Hola Dalys! Quiero agendar una cita 💅")}
        ${option("💰", "Precios", "Hola Dalys! Quiero saber los precios de tus diseños 💅")}
      </div>
      ${designs.length ? `<p class="wa-menu__group">Un diseño en especial</p>
      <div class="wa-menu__chips">${designs.map((n) => chip(n, `Hola Dalys! Quiero más información sobre el diseño ${n} 💅`)).join("")}</div>` : ""}
      ${techniques.length ? `<p class="wa-menu__group">Una técnica</p>
      <div class="wa-menu__chips">${techniques.map((t) => chip(t, `Hola Dalys! Quiero más información sobre la técnica ${t} ✨`)).join("")}</div>` : ""}
      <div class="wa-menu__list">
        ${option("🗓️", "Disponibilidad", "Hola Dalys! ¿Qué días y horas tienes disponibles?")}
        ${option("🤝", "Pagar fiado", "Hola Dalys! Quiero saber cómo funciona el pago fiado")}
        ${option("💬", "Otra pregunta", "Hola Dalys! Tengo una pregunta: ")}
      </div>
    </div>`;
  document.body.appendChild(menu);
  let menuOpener = null;
  const closeMenu = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    document.body.classList.remove("no-scroll");
    if (menuOpener) menuOpener.focus();
  };
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-wa-menu]");
    if (opener) {
      e.preventDefault();
      menuOpener = opener;
      menu.hidden = false;
      document.body.classList.add("no-scroll");
      menu.querySelector(".wa-menu__opt").focus();
      return;
    }
    if (!menu.hidden && (e.target === menu || e.target.closest(".wa-menu__close") || e.target.closest(".wa-menu [data-wa]"))) {
      // Al elegir una opción, el enlace abre WhatsApp y el menú se cierra.
      setTimeout(closeMenu, 0);
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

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

  // ---- Modo claro / oscuro ----
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    const dark = t === "dark";
    themeBtn.textContent = dark ? "☀️" : "🌙";
    themeBtn.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    updateMeta();
  };
  const updateMeta = () => {
    if (!themeMeta) return;
    const dark = root.getAttribute("data-theme") === "dark";
    const pink = root.getAttribute("data-accent") === "pink";
    themeMeta.content = dark ? (pink ? "#0e060b" : "#0c0907") : "#fdf9f4";
  };
  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("tema", next);
    applyTheme(next);
  });
  // Dorado / rosado
  const accentBtn = document.getElementById("accentToggle");
  const applyAccent = (a) => {
    root.setAttribute("data-accent", a);
    accentBtn.setAttribute("aria-label", a === "pink" ? "Cambiar a estilo dorado" : "Cambiar a estilo rosado");
    accentBtn.title = a === "pink" ? "Estilo dorado" : "Estilo rosado";
    updateMeta();
  };
  applyAccent(root.getAttribute("data-accent") === "pink" ? "pink" : "gold");
  accentBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-accent") === "pink" ? "gold" : "pink";
    localStorage.setItem("acento", next);
    applyAccent(next);
  });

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
