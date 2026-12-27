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
  const EDITABLE = ["address", "hours", "redes", "disenos", "galeria", "galeriaPropia"];
  const cfg = { ...base };
  if (saved && typeof saved === "object") EDITABLE.forEach((k) => { if (k in saved) cfg[k] = saved[k]; });
  const PALETTE = [["#f3d3cf", "#e8a0a8"], ["#fbe3e8", "#f19cb0"], ["#e9e4df", "#a99d93"], ["#fde2d4", "#e9a07f"], ["#f1dbc6", "#c9a77a"]];
  const phone = String(cfg.whatsapp || "").replace(/\D/g, "");
  function linkWhatsApp(root) {
    root.querySelectorAll("[data-wa]").forEach((el) => {
      const msg = el.getAttribute("data-wa") || "Hola!";
      el.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
      el.target = "_blank";
      el.rel = "noopener";
    });
  }
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- Códigos de barras (EAN-13 de uso interno, prefijo 2) ----
  const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const EAN_PAR = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
  const flip = (b) => [...b].map((x) => (x === "1" ? "0" : "1")).join("");
  const barcode = {
    sku(name) {
      let h = 2166136261;
      for (const ch of String(name)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
      const d = ("29" + String(h).padStart(10, "0").slice(-10)).split("").map(Number);
      const sum = d.reduce((s, n, i) => s + n * (i % 2 ? 3 : 1), 0);
      return d.join("") + ((10 - (sum % 10)) % 10);
    },
    bits(sku) {
      const d = String(sku).split("").map(Number);
      if (d.length !== 13 || d.some(isNaN)) return "";
      let out = "101";
      for (let i = 1; i <= 6; i++) out += EAN_PAR[d[0]][i - 1] === "L" ? EAN_L[d[i]] : [...flip(EAN_L[d[i]])].reverse().join("");
      out += "01010";
      for (let i = 7; i <= 12; i++) out += flip(EAN_L[d[i]]);
      return out + "101";
    },
    svg(sku, cls = "barcode") {
      const bits = this.bits(sku);
      let rects = "";
      for (let i = 0; i < bits.length; i++) if (bits[i] === "1") rects += `<rect x="${i}" width="1" height="40"/>`;
      return `<figure class="${cls}"><svg viewBox="0 0 ${bits.length} 40" preserveAspectRatio="none" aria-hidden="true">${rects}</svg><figcaption>${sku}</figcaption></figure>`;
    },
  };
  document.querySelectorAll("[data-barcode]").forEach((el) => (el.innerHTML = barcode.svg(barcode.sku(el.dataset.barcode))));
  if (phone.startsWith("57") && phone.length === 12) {
    const pretty = `+57 ${phone.slice(2, 5)} ${phone.slice(5, 8)} ${phone.slice(8)}`;
    document.querySelectorAll("[data-phone]").forEach((el) => (el.textContent = pretty));
  }

  // ---- Precios: "$ 45.000" → 45000 (para sumar la canasta) ----
  const priceNum = (p) => {
    const m = String(p || "").replace(/\./g, "").match(/\d{3,}/);
    return m ? Number(m[0]) : 0;
  };
  const money = (n) => "$ " + n.toLocaleString("es-CO");

  // ---- Colores y acabado de cada frasco (si el panel no los define) ----
  const finishOf = (d) => {
    const n = (d.nombre || "").toLowerCase();
    if (d.acabado) return d.acabado;
    if (n.includes("crom") || n.includes("espejo") || n.includes("aurora")) return "cromado";
    if (n.includes("baby") || n.includes("degrad") || n.includes("ombr")) return "degradado";
    if (n.includes("franc")) return "francesa";
    return "normal";
  };
  const colorOf = (d, i) => d.color || (d.colores && d.colores[1]) || PALETTE[i % PALETTE.length][1];

  // ---- Fichas de producto (diseños) ----
  // Mis trabajos: exactamente lo que está en el panel (galeriaPropia). Mientras nadie lo haya guardado
  // desde allí, se muestran las fotos de los diseños, que también son trabajos de Dalys.
  const uploaded = (cfg.galeria || []).filter((g) => g && g.foto);
  const gal = uploaded.length || cfg.galeriaPropia
    ? uploaded
    : (cfg.disenos || []).filter((d) => d.nombre && d.foto).map((d) => ({ foto: d.foto, titulo: d.nombre }));
  const grid = document.getElementById("designsGrid");
  const products = (cfg.disenos || []).filter((d) => d.nombre).map((d, i) => ({
    ...d,
    color: colorOf(d, i),
    acabado: finishOf(d),
  }));
  const INGREDIENTES = "Esmalte profesional, herramientas esterilizadas y limas desechables.";
  products.forEach((d, i) => {
    const [c1, c2] = d.colores || PALETTE[i % PALETTE.length];
    const foto = d.foto
      ? `<img src="${esc(d.foto)}" alt="${esc(d.nombre)}" loading="lazy">`
      : `<span class="card__photo-ph">Foto pendiente</span>`;
    const msg = `Hola Dalys! Quiero agendar el diseño ${d.nombre} 💅`;
    const row = (k, v) => (v ? `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>` : "");
    grid.insertAdjacentHTML("beforeend", `
      <article class="product reveal" id="producto-${i}" data-index="${i}">
        <div class="card__photo product__photo" style="--g1:${esc(c1)};--g2:${esc(c2)}">${foto}
          <span class="product__dot" style="--c:${esc(d.color)}" title="Color del frasco"></span>
        </div>
        <div class="product__ticket ticket">
          <p class="product__aisle">ART. ${String(i + 1).padStart(3, "0")} · UÑAS</p>
          <h3>${esc(d.nombre)}</h3>
          <p class="product__desc">${esc(d.descripcion)}</p>
          <div class="nutri-box"><table class="nutri">
            <caption>Información de belleza</caption>
            <tbody>
              ${row("Técnica", d.tecnica)}
              ${row("Duración", d.duracion)}
              ${row("Incluye", d.incluye)}
              <tr><th scope="row">Ingredientes</th><td>${INGREDIENTES}</td></tr>
            </tbody>
          </table></div>
          <div class="product__buy">
            <p class="product__price">${d.precio ? esc(d.precio)
              : `<a href="#" class="price-ask" data-wa="${esc(`Hola Dalys! ¿Cuánto cuesta el diseño ${d.nombre}? 💅`)}">Precio: consultar</a>`}</p>
          </div>
          <div class="product__actions">
            <button type="button" class="btn" data-add="${i}">🛒 Agregar a la canasta</button>
            <a href="#" class="btn btn--ghost btn--small" data-wa="${esc(msg)}">Agendar solo este</a>
          </div>
        </div>
      </article>`);
  });

  // ---- Canasta ----
  const CART_KEY = "dp-canasta";
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]").filter((it) => products.some((p) => p.nombre === it.nombre));
  } catch (e) {
    cart = [];
  }
  const cartEl = document.getElementById("cartItems");
  const ticketNo = String(Math.floor(Date.now() / 1000) % 1000000).padStart(6, "0");
  const renderCart = () => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    const n = cart.reduce((s, it) => s + it.qty, 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = n;
      el.hidden = !n;
    });
    const lines = cart.map((it) => ({ ...it, p: products.find((p) => p.nombre === it.nombre) }));
    const known = lines.filter((l) => priceNum(l.p.precio));
    const pending = lines.filter((l) => !priceNum(l.p.precio));
    const total = known.reduce((s, l) => s + priceNum(l.p.precio) * l.qty, 0);
    document.getElementById("cartEmpty").hidden = !!n;
    document.getElementById("cartFull").hidden = !n;
    cartEl.innerHTML = lines
      .map(
        (l) => `
        <li class="cart__line">
          <div class="cart__row">
            <span class="cart__qty">
              <button type="button" data-qty="-1" data-name="${esc(l.nombre)}" aria-label="Quitar uno">−</button>
              <b>${l.qty}</b>
              <button type="button" data-qty="1" data-name="${esc(l.nombre)}" aria-label="Agregar uno">+</button>
            </span>
            <span class="cart__name">${esc(l.nombre)}</span>
            <span class="cart__dots" aria-hidden="true"></span>
            <span class="cart__value">${priceNum(l.p.precio) ? money(priceNum(l.p.precio) * l.qty) : "A CONSULTAR"}</span>
          </div>
        </li>`
      )
      .join("");
    document.getElementById("cartCount").textContent = `${n} ${n === 1 ? "ARTÍCULO" : "ARTÍCULOS"}`;
    document.getElementById("cartTotal").textContent = known.length ? money(total) : "A CONSULTAR";
    document.getElementById("cartNote").textContent = pending.length && known.length
      ? `+ ${pending.length} ${pending.length === 1 ? "diseño" : "diseños"} con precio por confirmar`
      : pending.length ? "Dalys te confirma el valor por WhatsApp" : "";
    const msg = [
      "Hola Dalys! 💅 Quiero agendar esto de mi canasta:",
      ...lines.map((l) => `• ${l.qty} x ${l.nombre}${l.p.precio ? ` (${l.p.precio})` : ""}`),
      known.length ? `Total estimado: ${money(total)}${pending.length ? " + diseños por confirmar" : ""}` : "",
      "¿Qué días tienes disponibles?",
    ].filter(Boolean).join("\n");
    const pay = document.getElementById("cartPay");
    pay.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };
  document.getElementById("cartTicketNo").textContent = ticketNo;
  document.getElementById("cartDate").textContent = new Date().toLocaleDateString("es-CO");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let toastTimer;
  const addToCart = (i) => {
    const p = products[i];
    if (!p) return;
    const it = cart.find((x) => x.nombre === p.nombre);
    if (it) it.qty = Math.min(it.qty + 1, 9);
    else cart.push({ nombre: p.nombre, qty: 1 });
    renderCart();
    toast.innerHTML = `🛒 <b></b> agregado · <a href="#canasta">Ver canasta</a>`;
    toast.querySelector("b").textContent = p.nombre;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2600);
    document.querySelectorAll(".cart-btn").forEach((b) => {
      b.classList.remove("is-bump");
      void b.offsetWidth;
      b.classList.add("is-bump");
    });
  };
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) return addToCart(Number(add.dataset.add));
    const q = e.target.closest("[data-qty]");
    if (q) {
      const it = cart.find((x) => x.nombre === q.dataset.name);
      if (!it) return;
      it.qty += Number(q.dataset.qty);
      if (it.qty <= 0) cart = cart.filter((x) => x !== it);
      it.qty = Math.min(it.qty, 9);
      renderCart();
    }
    if (e.target.closest("#cartClear") && confirm("¿Vaciar la canasta?")) {
      cart = [];
      renderCart();
    }
  });
  renderCart();

  // ---- Góndola 3D (se carga solo al acercarse al catálogo) ----
  const gondola = document.getElementById("gondola");
  const webgl = (() => {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (e) {
      return false;
    }
  })();
  if (gondola && webgl && products.length && location.protocol.startsWith("http")) {
    const stage = gondola.querySelector(".gondola__stage");
    // Reserva el alto final (misma cuenta que src/gondola.js) para que el contenido no salte al cargar
    const stageW = stage.clientWidth || 800;
    const perRow = stageW < 640 ? 2 : Math.min(products.length, 5);
    stage.style.height = `${Math.round(Math.min(stageW / perRow, 300) * (perRow === 2 ? 1.5 : 1.18) * Math.ceil(products.length / perRow) + 30)}px`;
    let started = false;
    const load = async () => {
      if (started) return;
      started = true;
      try {
        await Promise.all([document.fonts.load('700 40px "Space Mono"'), document.fonts.load('600 80px "Cormorant Garamond"')]).catch(() => {});
        const mod = await import("./assets/js/gondola.js");
        await mod.mount(stage, products, {
          onPick: (i) => {
            const card = document.getElementById(`producto-${i}`);
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            card.classList.remove("is-flash");
            void card.offsetWidth;
            card.classList.add("is-flash");
          },
        });
        gondola.classList.add("is-ready");
      } catch (err) {
        console.error(err);
        gondola.hidden = true;
      }
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        load();
      }
    }, { rootMargin: "600px 0px" });
    io.observe(gondola);
    // Se prepara con calma mientras la clienta mira el inicio, salvo si tiene ahorro de datos
    if (!(navigator.connection && navigator.connection.saveData)) {
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
      addEventListener("load", () => setTimeout(() => idle(load), 1200), { once: true });
    }
  } else if (gondola) {
    gondola.hidden = true;
  }

  // ---- Mis trabajos (dentro del catálogo): foto y, debajo, su título ----
  const gg = document.getElementById("galleryGrid");
  gg.innerHTML = gal
    .map((g) => {
      const titulo = g.titulo || g.diseno || ""; // `diseno`: fotos guardadas con el panel anterior
      return `
        <figure class="gallery__item">
          <div class="gallery__photo"><img src="${esc(g.foto)}" alt="${esc(titulo || "Trabajo de uñas")}" loading="lazy"></div>
          ${titulo ? `<figcaption>${esc(titulo)}</figcaption>` : ""}
        </figure>`;
    })
    .join("");
  gg.hidden = !gal.length;
  document.getElementById("worksEmpty").hidden = !!gal.length;

  // ---- Ver foto en grande ----
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.hidden = true;
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Foto ampliada");
  lb.innerHTML = '<button class="lightbox__close" aria-label="Cerrar">×</button><img alt="">';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector("img");
  const PHOTOS = ".gallery__item img, .card__photo img";
  document.querySelectorAll(PHOTOS).forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `Ver foto en grande: ${img.alt}`);
  });
  let photoOpener = null;
  const openPhoto = (img) => {
    photoOpener = img;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.hidden = false;
    lb.querySelector(".lightbox__close").focus({ preventScroll: true });
  };
  const closePhoto = () => {
    if (lb.hidden) return;
    lb.hidden = true;
    photoOpener.focus({ preventScroll: true });
  };
  document.addEventListener("click", (e) => {
    const img = e.target.closest(PHOTOS);
    if (img) openPhoto(img);
    else if (e.target === lb || e.target.closest(".lightbox__close")) closePhoto();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePhoto();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(PHOTOS)) {
      e.preventDefault();
      openPhoto(e.target);
    }
  });

  // ---- Con una ventana abierta, Tab se queda dentro de ella ----
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const win = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].find((d) => d.getClientRects().length);
    if (!win) return;
    // De cada grupo de estrellas solo una recibe el foco: la marcada o, si no hay, cualquiera de los extremos
    const items = [...win.querySelectorAll("a[href], button, input, select, textarea")].filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
    const at = document.activeElement;
    const group = (el) => (el.type === "radio" ? el.name : el);
    const edge = e.shiftKey ? items[0] : items[items.length - 1];
    if (win.contains(at) && group(at) !== group(edge)) return;
    e.preventDefault();
    (e.shiftKey ? items[items.length - 1] : items[0]).focus();
  });

  // ---- Dirección / horario: ocultar si están vacíos ----
  if (!cfg.address) document.querySelectorAll("[data-address-row]").forEach((el) => el.remove());
  if (!cfg.hours) document.querySelectorAll("[data-hours-row]").forEach((el) => el.remove());

  // ---- Opiniones: las publican las clientas, sin aprobación ----
  const starsHtml = (n, cls = "stars") =>
    `<span class="${cls}" role="img" aria-label="${n} de 5 estrellas">${"★".repeat(n)}<span class="stars__off">${"★".repeat(5 - n)}</span></span>`;
  const fmtDate = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const days = Math.floor((Date.now() - d) / 86_400_000);
    if (days < 1) return "Hoy";
    if (days === 1) return "Ayer";
    if (days < 7) return `Hace ${days} días`;
    return d.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
  };
  const PAGE = 6;
  let reviews = [];
  let shown = PAGE;
  try {
    if (!location.protocol.startsWith("http")) throw 0;
    const res = await fetch("/api/resenas", { cache: "no-store" });
    if (!res.ok) throw 0;
    reviews = await res.json();
  } catch (e) {
    // Sin servidor (abriendo el archivo directo): se usan las de config.js
    reviews = (base.opiniones || []).map((o, i) => ({ id: "c" + i, fecha: "", servicio: "", estrellas: 5, ...o }));
  }

  const rg = document.getElementById("reviewsGrid");
  const sortSel = document.getElementById("reviewsSort");
  const renderReviews = () => {
    const list = [...reviews].filter((r) => r.texto);
    const order = sortSel.value;
    list.sort((a, b) =>
      order === "best" ? b.estrellas - a.estrellas || (a.fecha < b.fecha ? 1 : -1)
      : order === "low" ? a.estrellas - b.estrellas || (a.fecha < b.fecha ? 1 : -1)
      : a.fecha < b.fecha ? 1 : -1);
    rg.innerHTML = list
      .slice(0, shown)
      .map(
        (r) => `
        <article class="review">
          <header class="review__head">
            <span class="review__avatar" aria-hidden="true">${esc((r.nombre || "?").trim().charAt(0).toUpperCase())}</span>
            <div>
              <strong>${esc(r.nombre || "Clienta")}</strong>
              <small>${esc(fmtDate(r.fecha))}</small>
            </div>
            ${starsHtml(r.estrellas || 0)}
          </header>
          ${r.servicio ? `<p class="review__service">💅 ${esc(r.servicio)}</p>` : ""}
          <p class="review__text">${esc(r.texto)}</p>
        </article>`
      )
      .join("");
    document.getElementById("reviewsEmpty").hidden = !!list.length;
    // Sin opiniones: una sola invitación a lo ancho, sin el resumen vacío al lado
    document.getElementById("reviewsWrap").classList.toggle("is-empty", !list.length);
    document.getElementById("reviewsPromise").hidden = !!list.length;
    document.getElementById("reviewsBar").hidden = list.length < 2;
    document.getElementById("reviewsMore").hidden = list.length <= shown;

    // Resumen: promedio y barras por estrellas
    const rated = list.filter((r) => r.estrellas);
    const avg = rated.length ? rated.reduce((s, r) => s + r.estrellas, 0) / rated.length : 0;
    document.getElementById("ratingAvg").textContent = rated.length ? avg.toFixed(1).replace(".", ",") : "–";
    const rs = document.getElementById("ratingStars");
    rs.innerHTML = starsHtml(Math.round(avg), "stars stars--lg");
    rs.setAttribute("aria-label", rated.length ? `${avg.toFixed(1)} de 5 estrellas` : "Sin calificaciones");
    document.getElementById("ratingCount").textContent = rated.length
      ? `${rated.length} ${rated.length === 1 ? "opinión" : "opiniones"}`
      : "Aún no hay opiniones";
    document.getElementById("ratingBars").innerHTML = [5, 4, 3, 2, 1]
      .map((n) => {
        const c = rated.filter((r) => r.estrellas === n).length;
        const pct = rated.length ? Math.round((c / rated.length) * 100) : 0;
        return `<li><span>${n} ★</span><span class="rating-bars__track"><span style="width:${pct}%"></span></span><span>${c}</span></li>`;
      })
      .join("");
  };
  sortSel.addEventListener("change", () => { shown = PAGE; renderReviews(); });
  document.getElementById("reviewsMore").addEventListener("click", () => { shown += PAGE; renderReviews(); });
  renderReviews();

  // ---- Formulario para publicar una opinión ----
  const form = document.getElementById("reviewForm");
  const formBox = document.getElementById("resena");
  const formMsg = document.getElementById("reviewMsg");
  const openedAt = Date.now();
  const serviceSel = document.getElementById("reviewService");
  [...(cfg.disenos || []).map((d) => d.nombre), "Manicure", "Pedicure", "Otro"]
    .filter((v, i, a) => v && a.indexOf(v) === i)
    .forEach((n) => serviceSel.insertAdjacentHTML("beforeend", `<option>${esc(n)}</option>`));
  let reviewOpener = null;
  const openForm = () => {
    if (!formBox.hidden) return;
    reviewOpener = document.activeElement;
    formBox.hidden = false;
    document.body.classList.add("no-scroll");
    form.querySelector("input[name=estrellas]").focus({ preventScroll: true });
  };
  const closeForm = () => {
    if (formBox.hidden) return;
    formBox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (location.hash === "#resena") history.replaceState(null, "", location.pathname + location.search);
    if (reviewOpener && reviewOpener.focus) reviewOpener.focus();
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-review]")) return openForm();
    if (!formBox.hidden && (e.target === formBox || e.target.closest("#closeReview"))) closeForm();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeForm(); });
  // Enlace directo para pedir opiniones: .../#resena abre el formulario
  if (location.hash === "#resena") openForm();
  window.addEventListener("hashchange", () => location.hash === "#resena" && openForm());

  const WORDS = ["Toca una estrella", "Mal", "Regular", "Bien", "Muy bien", "¡Excelente!"];
  form.addEventListener("change", (e) => {
    if (e.target.name === "estrellas") document.getElementById("starsWord").textContent = WORDS[e.target.value];
  });
  form.texto.addEventListener("input", () => (document.getElementById("reviewChars").textContent = form.texto.value.length));

  const showMsg = (text, kind = "") => {
    formMsg.textContent = text;
    formMsg.className = "review-form__msg" + (kind ? " is-" + kind : "");
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.estrellas) return showMsg("Elige cuántas estrellas me das.", "error");
    if (String(data.nombre || "").trim().length < 2) return showMsg("Escribe tu nombre.", "error");
    if (String(data.texto || "").trim().length < 10) return showMsg("Cuéntame un poco más (mínimo 10 letras).", "error");
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    showMsg("Publicando…");
    try {
      const res = await fetch("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, t: openedAt }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "No se pudo publicar");
      if (out.review) {
        reviews.unshift(out.review);
        sortSel.value = "new";
        renderReviews();
      }
      form.reset();
      document.getElementById("starsWord").textContent = WORDS[0];
      document.getElementById("reviewChars").textContent = "0";
      showMsg("¡Gracias! 💖 Tu opinión ya está publicada.", "ok");
      setTimeout(() => {
        closeForm();
        showMsg("");
        document.getElementById("testimonios").scrollIntoView({ behavior: "smooth" });
      }, 1600);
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

  // ---- Botón "Editar": solo en los equipos que la dueña marcó como recordados en el panel ----
  // El aviso local evita consultas en los demás equipos; quien decide es el servidor.
  if (localStorage.getItem("dp-equipo")) {
    fetch("/api/login", { cache: "no-store" })
      .then((res) => {
        if (res.status === 401) localStorage.removeItem("dp-equipo");
        if (!res.ok) return;
        const edit = document.createElement("a");
        edit.className = "owner-edit";
        edit.href = "/admin/#galeria";
        edit.textContent = "✏️ Editar";
        document.body.append(edit);
      })
      .catch(() => {});
  }

  // ---- Enlaces de WhatsApp con mensaje pre-escrito ----
  linkWhatsApp(document);

  // ---- Textos configurables ----
  const fill = (selector, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach((el) => (el.textContent = value));
  };
  fill("[data-brand]", cfg.brand);
  fill("[data-owner]", cfg.owner);
  fill("[data-address]", cfg.address);
  fill("[data-hours]", cfg.hours);
  if (cfg.brand) document.title = `${cfg.brand} · Manicurista | Manicure, pedicure y polygel`;

  // ---- Redes sociales: solo las que estén puestas en el panel ----
  // `instagram`: contenido guardado antes de tener todas las redes
  const valores = saved && !saved.redes && saved.instagram ? { instagram: saved.instagram } : cfg.redes || {};
  const redes = REDES.map((r) => ({ ...r, valor: limpiarRed(r, valores[r.id]) })).filter((r) => r.valor);
  document.querySelectorAll("[data-redes]").forEach((el) => {
    el.hidden = !redes.length;
    el.querySelector("ul").innerHTML = redes
      .map((r) => `<li><a href="${esc(enlaceRed(r, r.valor))}" target="_blank" rel="noopener" aria-label="${esc(r.nombre)}" title="${esc(r.nombre)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r.icono}"/></svg></a></li>`)
      .join("");
  });
  const ig = redes.find((r) => r.id === "instagram");
  document.querySelectorAll("[data-instagram-block]").forEach((el) => {
    if (ig) el.querySelector("a").href = enlaceRed(ig, ig.valor);
    else el.remove();
  });

  // ---- Datos del negocio para Google: dirección y redes puestas en el panel ----
  const ldEl = document.getElementById("datosNegocio");
  if (ldEl) {
    const ld = JSON.parse(ldEl.textContent);
    if (cfg.address) ld.address.streetAddress = cfg.address;
    if (redes.length) ld.sameAs = redes.map((r) => enlaceRed(r, r.valor));
    ldEl.textContent = JSON.stringify(ld);
  }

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
  const closeNav = () => {
    links.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !links.classList.contains("is-open")) return;
    closeNav();
    toggle.focus();
  });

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
