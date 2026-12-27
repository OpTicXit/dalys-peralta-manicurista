(function () {
  const $ = (s) => document.querySelector(s);
  const base = window.SITE_CONFIG || {};
  const KEY = "dp-admin-pass";
  const DEVICE = "dp-equipo"; // solo avisa a la página que muestre "Editar"; la llave va en una cookie protegida
  let password = sessionStorage.getItem(KEY) || "";
  let state = null;
  let dirty = false;
  let uploads = 0;
  let storageWarning = "";
  let reviews = [];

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
      headers: { "x-panel": "1", "x-admin-password": encodeURIComponent(password), ...(options.headers || {}) },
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
  async function tryLogin(pass, remember = false) {
    password = pass;
    const info = await api("/api/login" + (remember ? "?recordar=1" : ""), { method: "POST" });
    if (remember) localStorage.setItem(DEVICE, "1");
    storageWarning = info.warning || "";
    sessionStorage.setItem(KEY, pass);
  }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true;
    $("#loginError").hidden = true;
    try {
      await tryLogin($("#password").value, $("#remember").checked);
      await start();
    } catch (err) {
      $("#loginError").textContent = err.message;
      $("#loginError").hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  $("#showPass").addEventListener("click", () => {
    const input = $("#password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    $("#showPass").textContent = show ? "Ocultar" : "Ver";
    $("#showPass").setAttribute("aria-pressed", show);
    input.focus();
  });

  $("#logout").addEventListener("click", async () => {
    if (dirty && !confirm("Tienes cambios sin guardar. ¿Salir de todas formas?")) return;
    if (localStorage.getItem(DEVICE)) {
      if (!confirm("Este equipo dejará de estar recordado y tendrás que escribir la contraseña la próxima vez. ¿Salir?")) return;
      try {
        await api("/api/login", { method: "DELETE" });
      } catch (e) {
        return setStatus("No se pudo cerrar la sesión. Revisa tu internet e intenta de nuevo.", "error");
      }
      localStorage.removeItem(DEVICE);
    }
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
      redes: saved && !saved.redes && saved.instagram ? { instagram: saved.instagram } : { ...pick("redes", {}) },
      disenos: (pick("disenos", []) || []).map(({ nombre, foto, precio, descripcion, tecnica, duracion, incluye, color, acabado }) => ({ nombre, foto, precio, descripcion, tecnica, duracion: duracion || "", incluye: incluye || "", color: color || "", acabado: acabado || "" })),
      galeria: (pick("galeria", []) || []).map((g) => ({ foto: g.foto, titulo: g.titulo || g.diseno || "" })),
      galeriaPropia: true, // desde el primer guardado, la página muestra solo lo que haya aquí
      // Opiniones viejas escritas en el panel: se guardan tal cual hasta que pasen a resenas.json
      opiniones: pick("opiniones", []) || [],
    };
    // Mientras no se haya guardado la galería, la página muestra las fotos de los diseños: se cargan para poder editarlas
    if (!state.galeria.length && !pick("galeriaPropia", false)) {
      state.galeria = state.disenos.filter((d) => d.nombre && d.foto).map((d) => ({ foto: d.foto, titulo: d.nombre }));
    }
    reviews = [];
    $("#login").hidden = true;
    $("#app").hidden = false;
    renderAll();
    loadReviews();
    const direct = document.querySelector(`.tab[data-tab="${CSS.escape(location.hash.slice(1))}"]`);
    if (direct) direct.click(); // la página enlaza a /admin/#galeria
    if (storageWarning) setStatus("⚠️ " + storageWarning, "error");
    else setStatus(saved ? "Todo guardado" : "Aún no has guardado cambios");
  }

  // ---------- Pestañas ----------
  $("#tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
    if (tab.dataset.tab === "galeria") renderGallery();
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
        <div class="row">
          <label class="field"><span>Duración (opcional)</span><input data-k="duracion" value="${esc(d.duracion)}" placeholder="Ej: 2 a 3 semanas" /></label>
          <label class="field"><span>Incluye (opcional)</span><input data-k="incluye" value="${esc(d.incluye)}" placeholder="Ej: limado, cutícula y esmaltado" /></label>
        </div>
        <div class="row">
          <label class="field"><span>Color del frasco 3D</span><input type="color" data-k="color" value="${esc(d.color || "#e8a0a8")}" /></label>
          <label class="field"><span>Acabado del frasco</span>
            <select data-k="acabado">
              ${[["", "Automático (según el nombre)"], ["normal", "Brillante"], ["cromado", "Cromado / espejo"], ["degradado", "Degradado (baby boomer)"], ["francesa", "Francesa (tapa blanca)"]]
                .map(([v, t]) => `<option value="${v}" ${v === (d.acabado || "") ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
        </div>
      </div>`
      )
      .join("");
  }

  $("#designsList").addEventListener("change", (e) => {
    const card = e.target.closest(".card");
    const k = e.target.dataset.k;
    if (!card || !k || e.target.tagName !== "SELECT") return;
    state.disenos[card.dataset.i][k] = e.target.value;
    markDirty();
  });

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
    state.disenos.push({ nombre: "", foto: "", precio: "", descripcion: "", tecnica: "", duracion: "", incluye: "", color: "", acabado: "" });
    renderDesigns();
    markDirty();
    $("#designsList").lastElementChild.querySelector("input[data-k=nombre]").focus();
  });

  // Mis trabajos
  function renderGallery() {
    const n = state.galeria.length;
    $("#galleryCount").textContent = n ? `${n} ${n === 1 ? "foto" : "fotos"} · la primera es la que sale de primera en la página` : "Todavía no hay fotos";
    $("#galleryList").innerHTML = state.galeria
      .map(
        (g, i) => `
      <div class="gallery__item" data-i="${i}">
        <img src="${esc(src(g.foto))}" alt="" loading="lazy" />
        <input data-k="titulo" value="${esc(g.titulo)}" maxlength="80" placeholder="Título de la foto" aria-label="Título de la foto ${i + 1}" />
        <div class="gallery__bar">
          <button class="icon-btn" type="button" data-act="up" title="Mover antes" aria-label="Mover antes" ${i === 0 ? "disabled" : ""}>←</button>
          <button class="icon-btn" type="button" data-act="down" title="Mover después" aria-label="Mover después" ${i === n - 1 ? "disabled" : ""}>→</button>
          <label class="icon-btn" title="Cambiar foto" aria-label="Cambiar foto"><input type="file" accept="image/*" data-act="replace" hidden />📷</label>
          <button class="icon-btn" type="button" data-act="del" title="Eliminar" aria-label="Eliminar">🗑</button>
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
    if (e.target.dataset.k !== "titulo") return;
    state.galeria[e.target.closest(".gallery__item").dataset.i].titulo = e.target.value;
    markDirty();
  });

  $("#galleryList").addEventListener("change", (e) => {
    const file = e.target.dataset.act === "replace" && e.target.files[0];
    if (!file) return;
    const g = state.galeria[e.target.closest(".gallery__item").dataset.i];
    withUpload(async () => {
      g.foto = await uploadPhoto(file);
      renderGallery();
    });
  });

  $("#galleryList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const i = Number(btn.closest(".gallery__item").dataset.i);
    const arr = state.galeria;
    if (btn.dataset.act === "del") {
      if (!confirm(`¿Eliminar ${arr[i].titulo ? `"${arr[i].titulo}"` : "esta foto"}?`)) return;
      arr.splice(i, 1);
    } else {
      const j = btn.dataset.act === "up" ? i - 1 : i + 1;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    renderGallery();
    markDirty();
  });

  // Opiniones: las publican las clientas solas; aquí Dalys las ve y borra las que no sirvan
  const starsText = (n) => `<span class="stars" aria-label="${n} de 5 estrellas">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;
  const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" }) : "");

  async function loadReviews() {
    try {
      reviews = await api("/api/resenas");
      $("#reviewsInfo").textContent = "";
    } catch (e) {
      reviews = [];
      $("#reviewsInfo").textContent = "No se pudieron cargar: " + e.message;
    }
    renderReviews();
  }

  function renderReviews() {
    const n = reviews.length;
    $("#reviewsBadge").textContent = n;
    $("#reviewsBadge").hidden = !n;
    if (n) {
      const avg = reviews.reduce((s, r) => s + (r.estrellas || 0), 0) / n;
      $("#reviewsInfo").textContent = `${n} · promedio ${avg.toFixed(1).replace(".", ",")} ★`;
    }
    $("#reviewsList").innerHTML = n
      ? reviews
          .map(
            (r) => `
      <div class="card" data-id="${esc(r.id)}">
        <div class="card__head">${starsText(r.estrellas || 0)}<span class="review__meta">${esc(fmtDate(r.fecha))}</span></div>
        ${r.servicio ? `<span class="review__meta">💅 ${esc(r.servicio)}</span>` : ""}
        <p class="review__text">“${esc(r.texto)}”</p>
        <div class="card__head">
          <strong>— ${esc(r.nombre)}</strong>
          <button class="btn--danger" data-act="del">Borrar</button>
        </div>
      </div>`
          )
          .join("")
      : '<p class="empty">Todavía no hay opiniones. Comparte el enlace de arriba con tus clientas.</p>';
  }

  $("#reviewsList").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-act=del]");
    if (!btn) return;
    const id = btn.closest(".card").dataset.id;
    const r = reviews.find((x) => x.id === id);
    if (!r || !confirm(`¿Borrar la opinión de ${r.nombre}? Desaparece de la página.`)) return;
    btn.disabled = true;
    try {
      await api("/api/resenas?id=" + encodeURIComponent(id), { method: "DELETE" });
      reviews = reviews.filter((x) => x.id !== id);
      renderReviews();
      setStatus("Opinión borrada de la página", "ok");
    } catch (err) {
      btn.disabled = false;
      setStatus(err.status === 401 ? "Tu sesión expiró: vuelve a entrar" : err.message, "error");
    }
  });

  // Agregar a mano
  let addStars = 5;
  const drawAddStars = () =>
    ($("#addStars").innerHTML = [1, 2, 3, 4, 5]
      .map((v) => `<button type="button" data-star="${v}" class="${v <= addStars ? "is-on" : ""}" aria-label="${v} estrellas">★</button>`)
      .join(""));
  drawAddStars();
  $("#addStars").addEventListener("click", (e) => {
    const b = e.target.closest("[data-star]");
    if (!b) return;
    addStars = Number(b.dataset.star);
    drawAddStars();
  });
  $("#addReviewForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const btn = f.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const { review } = await api("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: f.nombre.value, servicio: f.servicio.value, texto: f.texto.value, estrellas: addStars }),
      });
      reviews.unshift(review);
      renderReviews();
      f.reset();
      addStars = 5;
      drawAddStars();
      f.closest("details").open = false;
      setStatus("✓ Opinión publicada", "ok");
    } catch (err) {
      setStatus(err.status === 401 ? "Tu sesión expiró: vuelve a entrar" : err.message, "error");
    } finally {
      btn.disabled = false;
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
    ["address", "hours"].forEach((k) => ($("#" + k).value = state[k] || ""));
    $("#redes").innerHTML = REDES.map(
      (r) => `
      <label class="red">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r.icono}"/></svg>
        <span>${r.nombre}</span>
        <input type="text" id="red-${r.id}" data-red="${r.id}" value="${esc(state.redes[r.id])}" placeholder="Usuario o enlace" autocapitalize="none" autocorrect="off" spellcheck="false" />
        <small class="msg msg--error" hidden>Escribe solo el usuario, sin espacios, o pega un enlace de ${r.nombre}</small>
      </label>`
    ).join("");
  }

  ["address", "hours"].forEach((k) =>
    $("#" + k).addEventListener("input", (e) => {
      state[k] = e.target.value;
      markDirty();
    })
  );

  $("#redes").addEventListener("input", (e) => {
    const red = REDES.find((r) => r.id === e.target.dataset.red);
    if (!red) return;
    state.redes[red.id] = e.target.value;
    checkRed(red);
    markDirty();
  });

  function checkRed(red) {
    const ok = limpiarRed(red, state.redes[red.id]) !== null;
    const input = $(`#red-${red.id}`);
    input.setAttribute("aria-invalid", !ok);
    input.nextElementSibling.hidden = ok;
    return ok;
  }

  // ---------- Guardar ----------
  async function saveAll() {
    const saved = await api("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    state.disenos = saved.disenos;
    state.galeria = saved.galeria;
    state.redes = { ...saved.redes };
    renderAll();
    dirty = false;
  }

  $("#save").addEventListener("click", async () => {
    const unnamed = state.disenos.some((d) => !d.nombre.trim());
    if (unnamed && !confirm("Hay diseños sin nombre y no se van a guardar. ¿Continuar?")) return;
    const wrong = REDES.filter((r) => !checkRed(r));
    if (wrong.length) {
      document.querySelector('.tab[data-tab="datos"]').click();
      $(`#red-${wrong[0].id}`).focus();
      return setStatus(`Revisa ${wrong.map((r) => r.nombre).join(", ")}: no es un usuario ni un enlace válido`, "error");
    }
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
  } else if (localStorage.getItem(DEVICE)) {
    api("/api/login")
      .then((info) => {
        storageWarning = info.warning || "";
        return start();
      })
      .catch((e) => {
        if (e.status === 401) localStorage.removeItem(DEVICE); // llave vencida o contraseña cambiada
      });
  }
})();
