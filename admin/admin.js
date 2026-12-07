(function () {
  const $ = (s) => document.querySelector(s);
  const base = window.SITE_CONFIG || {};
  const KEY = "dp-admin-pass";
  let password = sessionStorage.getItem(KEY) || "";
  let state = null;
  let dirty = false;
  let uploads = 0;
  let storageWarning = "";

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
      opiniones: pick("opiniones", []) || [],
    };
    $("#login").hidden = true;
    $("#app").hidden = false;
    renderAll();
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
  function renderReviews() {
    $("#reviewsList").innerHTML = state.opiniones
      .map(
        (o, i) => `
      <div class="card" data-i="${i}">
        <div class="card__head"><strong>Opinión ${i + 1}</strong><button class="btn--danger" data-act="del">Eliminar</button></div>
        <label class="field"><span>Lo que dijo la clienta</span><textarea data-k="texto">${esc(o.texto)}</textarea></label>
        <label class="field"><span>Nombre de la clienta</span><input data-k="nombre" value="${esc(o.nombre)}" placeholder="Ej: Laura M." /></label>
      </div>`
      )
      .join("");
  }

  $("#reviewsList").addEventListener("input", (e) => {
    const card = e.target.closest(".card");
    if (!card || !e.target.dataset.k) return;
    state.opiniones[card.dataset.i][e.target.dataset.k] = e.target.value;
    markDirty();
  });

  $("#reviewsList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act=del]");
    if (!btn || !confirm("¿Eliminar esta opinión?")) return;
    state.opiniones.splice(Number(btn.closest(".card").dataset.i), 1);
    renderReviews();
    markDirty();
  });

  $("#addReview").addEventListener("click", () => {
    state.opiniones.push({ texto: "", nombre: "" });
    renderReviews();
    markDirty();
    $("#reviewsList").lastElementChild.querySelector("textarea").focus();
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
  $("#save").addEventListener("click", async () => {
    const unnamed = state.disenos.some((d) => !d.nombre.trim());
    if (unnamed && !confirm("Hay diseños sin nombre y no se van a guardar. ¿Continuar?")) return;
    $("#save").disabled = true;
    setStatus("Guardando…");
    try {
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
