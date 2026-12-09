(function () {
  const $ = (s) => document.querySelector(s);
  const base = window.SITE_CONFIG || {};
  const KEY = "dp-admin-pass";
  let password = sessionStorage.getItem(KEY) || "";
  let state = null;
  let dirty = false;
  let uploads = 0;
  let storageWarning = "";
  let pending = [];

  // ---------- Utilidades ----------
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function setStatus(text, kind = "") {
    const el = $("#status");
    el.textContent = text;
    el.className = "msg" + (kind ? " msg--" + kind : "");
  }

  function markDirty() {
    dirty = true;
    setStatus("Tienes cambios sin guardar", "warn");
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      ...options,
      headers: { "x-admin-password": password, ...(options.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || "Error " + res.status);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /** Reduce la foto (máx. 1600 px) para que suba rápido, y la envía. */
  async function uploadPhoto(file) {
    let blob = file;
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
      blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    } catch (e) {
      /* si el navegador no puede procesarla, se envía tal cual */
    }
    const { url } = await api("/api/upload", {
      method: "POST",
      headers: { "Content-Type": blob.type || "image/jpeg" },
      body: blob,
    });
    return url;
  }

  async function withUpload(fn) {
    uploads++;
    setStatus("Subiendo foto…");
    $("#save").disabled = true;
    try {
      await fn();
      markDirty();
    } catch (e) {
      setStatus(e.message || "No se pudo subir la foto", "error");
    } finally {
      uploads--;
      if (!uploads) $("#save").disabled = false;
    }
  }

  // ---------- Ingreso ----------
  async function tryLogin(pass) {
    password = pass;
    const info = await api("/api/login", { method: "POST" });
    storageWarning = info.warning || "";
    sessionStorage.setItem(KEY, pass);
  }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    btn.disabled = true;
    $("#loginError").hidden = true;
    try {
      await tryLogin($("#password").value);
      await start();
    } catch (err) {
      $("#loginError").textContent = err.message;
      $("#loginError").hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  $("#logout").addEventListener("click", () => {
    if (dirty && !confirm("Tienes cambios sin guardar. ¿Salir de todas formas?")) return;
    sessionStorage.removeItem(KEY);
    dirty = false;
    location.reload();
  });

  // ---------- Carga ----------
  async function start() {
    const saved = await api("/api/content");
    const pick = (k, fallback) => (saved && k in saved ? saved[k] : base[k] ?? fallback);
    state = {
      address: pick("address", ""),
      hours: pick("hours", ""),
      instagram: pick("instagram", ""),
      fotoPerfil: pick("fotoPerfil", ""),
      disenos: (pick("disenos", []) || []).map(({ nombre, foto, precio, descripcion, tecnica }) => ({ nombre, foto, precio, descripcion, tecnica })),
      galeria: pick("galeria", []) || [],
      opiniones: (pick("opiniones", []) || []).map(({ texto, nombre, estrellas }) => ({ texto, nombre, estrellas: estrellas || 0 })),
    };
    pending = [];
    $("#login").hidden = true;
    $("#app").hidden = false;
    renderAll();
    loadPending();
    if (storageWarning) setStatus("⚠️ " + storageWarning, "error");
    else setStatus(saved ? "Todo guardado" : "Aún no has guardado cambios");
  }

  // ---------- Pestañas ----------
  $("#tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
  });

  // ---------- Render ----------
  function renderAll() {
    renderDesigns();
    renderGallery();
    renderReviews();
    renderPending();
    renderData();
  }

  // Las rutas como "assets/..." son relativas a la página pública, no al panel.
  const src = (url) => (/^(https?:)?\//.test(url) ? url : "../" + url);

  function thumb(url, empty = "Sin foto") {
    return url
      ? `<div class="thumb has-img" style="background-image:url('${esc(src(url))}')"></div>`
      : `<div class="thumb">${empty}</div>`;
  }

  function renderDesigns() {
    const list = $("#designsList");
    list.innerHTML = state.disenos
      .map(
        (d, i) => `
      <div class="card" data-i="${i}">
        <div class="card__head">
          <strong>${esc(d.nombre || "Nuevo diseño")}</strong>
          <div class="card__tools">
            <button class="icon-btn" data-act="up" title="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
            <button class="icon-btn" data-act="down" title="Bajar" ${i === state.disenos.length - 1 ? "disabled" : ""}>↓</button>
            <button class="btn--danger" data-act="del">Eliminar</button>
          </div>
        </div>
        <div class="photo-row">
          ${thumb(d.foto)}
          <div class="photo-row__btns">
            <label class="btn btn--outline btn--small"><input type="file" accept="image/*" data-act="photo" hidden /> ${d.foto ? "Cambiar foto" : "Subir foto"}</label>
            ${d.foto ? '<button class="btn btn--ghost btn--small" data-act="nophoto">Quitar foto</button>' : ""}
          </div>
        </div>
        <div class="row">
          <label class="field"><span>Nombre</span><input data-k="nombre" value="${esc(d.nombre)}" /></label>
          <label class="field"><span>Precio</span><input data-k="precio" value="${esc(d.precio)}" placeholder="Ej: $ 45.000 o Desde $ 35.000" /></label>
        </div>
        <label class="field"><span>Descripción</span><textarea data-k="descripcion">${esc(d.descripcion)}</textarea></label>
        <label class="field"><span>Técnica</span><input data-k="tecnica" value="${esc(d.tecnica)}" placeholder="Ej: Semipermanente, polygel, builder gel o base rubber" /></label>
      </div>`
      )
      .join("");
  }

  $("#designsList").addEventListener("input", (e) => {
    const card = e.target.closest(".card");
    const k = e.target.dataset.k;
    if (!card || !k) return;
    state.disenos[card.dataset.i][k] = e.target.value;
    if (k === "nombre") card.querySelector(".card__head strong").textContent = e.target.value || "Nuevo diseño";
    markDirty();
  });

  $("#designsList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const i = Number(btn.closest(".card").dataset.i);
    const arr = state.disenos;
    if (btn.dataset.act === "del") {
      if (!confirm(`¿Eliminar "${arr[i].nombre || "este diseño"}"?`)) return;
      arr.splice(i, 1);
    } else if (btn.dataset.act === "up") {
      [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    } else if (btn.dataset.act === "down") {
      [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    } else if (btn.dataset.act === "nophoto") {
      arr[i].foto = "";
    }
    renderDesigns();
    markDirty();
  });

  $("#designsList").addEventListener("change", (e) => {
    if (e.target.dataset.act !== "photo" || !e.target.files[0]) return;
    const i = Number(e.target.closest(".card").dataset.i);
    const file = e.target.files[0];
    withUpload(async () => {
      state.disenos[i].foto = await uploadPhoto(file);
      renderDesigns();
    });
  });

  $("#addDesign").addEventListener("click", () => {
    state.disenos.push({ nombre: "", foto: "", precio: "", descripcion: "", tecnica: "" });
    renderDesigns();
    markDirty();
    $("#designsList").lastElementChild.querySelector("input[data-k=nombre]").focus();
  });

  // Mis trabajos
  function renderGallery() {
    $("#galleryList").innerHTML = state.galeria
      .map(
        (g, i) => `
      <div class="gallery__item" data-i="${i}">
        <img src="${esc(g.foto)}" alt="" loading="lazy" />
        <div class="gallery__bar">
          <input data-k="titulo" value="${esc(g.titulo)}" placeholder="Título (opcional)" />
          <button class="icon-btn" data-act="del" title="Eliminar">🗑</button>
        </div>
      </div>`
      )
      .join("");
  }

  $("#galleryInput").addEventListener("change", (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    files.forEach((file) =>
      withUpload(async () => {
        const url = await uploadPhoto(file);
        state.galeria.unshift({ foto: url, titulo: "" });
        renderGallery();
      })
    );
  });

  $("#galleryList").addEventListener("input", (e) => {
    const item = e.target.closest(".gallery__item");
    if (!item) return;
    state.galeria[item.dataset.i].titulo = e.target.value;
    markDirty();
  });

  $("#galleryList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act=del]");
    if (!btn || !confirm("¿Eliminar esta foto?")) return;
    state.galeria.splice(Number(btn.closest(".gallery__item").dataset.i), 1);
    renderGallery();
    markDirty();
  });

  // Opiniones
  const starsText = (n) => `<span class="stars" aria-label="${n} de 5 estrellas">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;
  const starsPick = (n) =>
    `<div class="stars-pick" role="group" aria-label="Estrellas">${[1, 2, 3, 4, 5]
      .map((v) => `<button type="button" data-star="${v}" class="${v <= n ? "is-on" : ""}" aria-label="${v} estrellas">★</button>`)
      .join("")}</div>`;

  function renderReviews() {
    $("#reviewsList").innerHTML = state.opiniones.length
      ? state.opiniones
          .map(
            (o, i) => `
      <div class="card" data-i="${i}">
        <div class="card__head">
          ${starsPick(o.estrellas || 0)}
          <div class="card__tools">
            <button class="icon-btn" data-act="up" title="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
            <button class="icon-btn" data-act="down" title="Bajar" ${i === state.opiniones.length - 1 ? "disabled" : ""}>↓</button>
            <button class="btn--danger" data-act="del">Eliminar</button>
          </div>
        </div>
        <label class="field"><span>Lo que dijo la clienta</span><textarea data-k="texto">${esc(o.texto)}</textarea></label>
        <label class="field"><span>Nombre de la clienta</span><input data-k="nombre" value="${esc(o.nombre)}" placeholder="Ej: Laura M." /></label>
      </div>`
          )
          .join("")
      : '<p class="empty">Todavía no hay opiniones publicadas. Mientras tanto, en la página solo se ve el formulario para dejar una.</p>';
  }

  $("#reviewsList").addEventListener("input", (e) => {
    const card = e.target.closest(".card");
    if (!card || !e.target.dataset.k) return;
    state.opiniones[card.dataset.i][e.target.dataset.k] = e.target.value;
    markDirty();
  });

  $("#reviewsList").addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const i = Number(card.dataset.i);
    const arr = state.opiniones;
    const star = e.target.closest("[data-star]");
    const btn = e.target.closest("button[data-act]");
    if (star) {
      const v = Number(star.dataset.star);
      arr[i].estrellas = arr[i].estrellas === v ? 0 : v; // tocar la misma la quita
    } else if (btn?.dataset.act === "del") {
      if (!confirm("¿Eliminar esta opinión de la página?")) return;
      arr.splice(i, 1);
    } else if (btn?.dataset.act === "up") {
      [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    } else if (btn?.dataset.act === "down") {
      [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    } else return;
    renderReviews();
    markDirty();
  });

  $("#addReview").addEventListener("click", () => {
    state.opiniones.push({ texto: "", nombre: "", estrellas: 5 });
    renderReviews();
    markDirty();
    $("#reviewsList").lastElementChild.querySelector("textarea").focus();
  });

  // Reseñas que mandaron las clientas desde la página
  async function loadPending() {
    try {
      pending = await api("/api/resenas");
    } catch (e) {
      pending = [];
      $("#pendingInfo").textContent = "No se pudieron cargar: " + e.message;
    }
    renderPending();
  }

  function renderPending() {
    const n = pending.length;
    $("#pendingBadge").textContent = n;
    $("#pendingBadge").hidden = !n;
    $("#pendingList").innerHTML = n
      ? pending
          .map(
            (r) => `
      <div class="card pending" data-id="${esc(r.id)}">
        <div class="card__head">${starsText(r.estrellas)}<span class="pending__meta">${esc(new Date(r.fecha).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" }))}</span></div>
        <p class="pending__text">“${esc(r.texto)}”</p>
        <div class="card__head">
          <strong>— ${esc(r.nombre)}</strong>
          <div class="pending__btns">
            <button class="btn btn--ghost btn--small" data-act="reject">Descartar</button>
            <button class="btn btn--small" data-act="approve">Aprobar y publicar</button>
          </div>
        </div>
      </div>`
          )
          .join("")
      : '<p class="empty">No hay reseñas nuevas por revisar.</p>';
  }

  $("#pendingList").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = btn.closest(".pending").dataset.id;
    const review = pending.find((r) => r.id === id);
    if (!review) return;
    if (btn.dataset.act === "reject" && !confirm(`¿Descartar la reseña de ${review.nombre}? No se publicará.`)) return;
    btn.closest(".pending").querySelectorAll("button").forEach((b) => (b.disabled = true));
    const approve = btn.dataset.act === "approve";
    try {
      if (approve) {
        // Se publica al principio de la lista y se guarda de una vez (con cualquier otro cambio pendiente).
        const item = { texto: review.texto, nombre: review.nombre, estrellas: review.estrellas };
        state.opiniones.unshift(item);
        setStatus("Publicando…");
        try {
          await saveAll();
        } catch (err) {
          state.opiniones.splice(state.opiniones.indexOf(item), 1);
          renderReviews();
          throw err;
        }
      }
      await api("/api/resenas?id=" + encodeURIComponent(id), { method: "DELETE" });
      pending = pending.filter((r) => r.id !== id);
      renderPending();
      setStatus(approve ? "✓ Reseña publicada en la página" : "Reseña descartada", "ok");
    } catch (err) {
      setStatus(err.status === 401 ? "Tu sesión expiró: vuelve a entrar" : err.message, "error");
      renderPending();
    }
  });

  // Enlace para pedir reseñas
  const reviewUrl = new URL("../#resena", location.href).href;
  $("#reviewLink").value = reviewUrl;
  $("#shareWa").href =
    "https://wa.me/?text=" +
    encodeURIComponent(`¡Hola! Gracias por venir 💅 Me ayudarías mucho dejando tu opinión aquí: ${reviewUrl}`);
  $("#copyLink").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(reviewUrl);
    } catch {
      $("#reviewLink").select();
      document.execCommand("copy");
    }
    $("#copyLink").textContent = "¡Copiado!";
    setTimeout(() => ($("#copyLink").textContent = "Copiar"), 1800);
  });

  // Mis datos
  function renderData() {
    ["address", "hours", "instagram"].forEach((k) => ($("#" + k).value = state[k] || ""));
    $("#profileThumb").outerHTML = thumb(state.fotoPerfil).replace('class="thumb', 'id="profileThumb" class="thumb');
    $("#profileRemove").hidden = !state.fotoPerfil;
  }

  ["address", "hours", "instagram"].forEach((k) =>
    $("#" + k).addEventListener("input", (e) => {
      state[k] = e.target.value;
      markDirty();
    })
  );

  $("#profileInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    withUpload(async () => {
      state.fotoPerfil = await uploadPhoto(file);
      renderData();
    });
  });

  $("#profileRemove").addEventListener("click", () => {
    state.fotoPerfil = "";
    renderData();
    markDirty();
  });

  // ---------- Guardar ----------
  async function saveAll() {
    const saved = await api("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    state.disenos = saved.disenos;
    state.galeria = saved.galeria;
    state.opiniones = saved.opiniones;
    renderAll();
    dirty = false;
  }

  $("#save").addEventListener("click", async () => {
    const unnamed = state.disenos.some((d) => !d.nombre.trim());
    if (unnamed && !confirm("Hay diseños sin nombre y no se van a guardar. ¿Continuar?")) return;
    $("#save").disabled = true;
    setStatus("Guardando…");
    try {
      await saveAll();
      setStatus("✓ Cambios guardados y publicados", "ok");
    } catch (e) {
      setStatus(e.status === 401 ? "Tu sesión expiró: vuelve a entrar" : e.message, "error");
    } finally {
      $("#save").disabled = false;
    }
  });

  window.addEventListener("beforeunload", (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  // ---------- Inicio ----------
  if (password) {
    tryLogin(password).then(start).catch(() => sessionStorage.removeItem(KEY));
  }
})();
