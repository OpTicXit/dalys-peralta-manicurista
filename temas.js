/**
 * TEMAS POR FECHA — la página se decora sola en cada celebración y vuelve a su estilo normal al terminar.
 *
 * Usa la fecha de Colombia. Para ver un tema fuera de su fecha: agrega ?tema=navidad a la dirección
 * (o el `id` de cualquier otro; ?tema=ninguno muestra la página sin decoración).
 *
 * Cada tema:
 *   desde / hasta: "MM-DD" (ambos días incluidos) o una función del año para fechas que se mueven
 *   colores:       [principal, claro, secundario]
 *   figura:        forma que cae y cuelga (ver FIGURAS) · adorno: el que va sobre el logo
 *   frase, saludo (en los tiquetes) y mensaje (el que se envía por WhatsApp)
 */
(function () {
  const pad = (n) => String(n).padStart(2, "0");
  /** n-ésimo día de la semana del mes (0 = domingo) más un ajuste; n = -1 es el último del mes. */
  const movil = (mes, dia, n, ajuste = 0) => (anio) => {
    const d = n > 0
      ? 1 + ((dia - new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay() + 7) % 7) + (n - 1) * 7
      : (() => { const u = new Date(Date.UTC(anio, mes, 0)); return u.getUTCDate() - ((u.getUTCDay() - dia + 7) % 7); })();
    const f = new Date(Date.UTC(anio, mes - 1, d + ajuste));
    return `${pad(f.getUTCMonth() + 1)}-${pad(f.getUTCDate())}`;
  };

  const TEMAS = [
    { id: "ano-nuevo", desde: "12-27", hasta: "01-03", colores: ["#d9a62e", "#fff0b8", "#6f7fd6"], figura: "confeti", cuelga: "estrella", adorno: "estrella",
      frase: "🎆 Feliz Año Nuevo · Empieza con uñas nuevas", saludo: "FELIZ AÑO NUEVO", mensaje: "Hola Dalys! Quiero estrenar uñas para Año Nuevo 🎆" },
    { id: "reyes", desde: "01-04", hasta: "01-12", colores: ["#7b4bc4", "#f6d680", "#d9a62e"], figura: "estrella", cuelga: "corona", adorno: "corona",
      frase: "👑 Feliz Día de Reyes · Uñas de reina", saludo: "FELIZ DÍA DE REYES", mensaje: "Hola Dalys! Quiero unas uñas de reina 👑" },
    { id: "san-valentin", desde: "02-01", hasta: "02-15", colores: ["#d6305a", "#ffc2d1", "#ff7a9c"], figura: "corazon", cuelga: "corazon", adorno: "corazon",
      frase: "💘 San Valentín · Uñas para enamorar", saludo: "FELIZ SAN VALENTÍN", mensaje: "Hola Dalys! Quiero unas uñas para San Valentín 💘" },
    { id: "dia-mujer", desde: "03-01", hasta: "03-10", colores: ["#8e4fc0", "#e6c8fb", "#f2c14e"], figura: "petalo", cuelga: "flor", adorno: "flor",
      frase: "💜 Día de la Mujer · Regálate un momento", saludo: "FELIZ DÍA DE LA MUJER", mensaje: "Hola Dalys! Quiero consentirme por el Día de la Mujer 💜" },
    { id: "dia-ninez", desde: movil(4, 6, -1, -8), hasta: movil(4, 6, -1, 1), colores: ["#2f9fd8", "#ffe07a", "#ff6f61"], figura: "globo", cuelga: "banderin", adorno: "globo",
      frase: "🎈 Día de la Niñez · Colores que alegran", saludo: "FELIZ DÍA DE LA NIÑEZ", mensaje: "Hola Dalys! Quiero unas uñas llenas de color 🎈" },
    { id: "dia-madre", desde: "05-01", hasta: movil(5, 0, 2), colores: ["#d8588a", "#ffd3e0", "#e9a13b"], figura: "petalo", cuelga: "flor", adorno: "flor",
      frase: "💐 Día de la Madre · Consiente a mamá", saludo: "FELIZ DÍA, MAMÁ", mensaje: "Hola Dalys! Quiero una cita para mi mamá 💐" },
    { id: "dia-padre", desde: movil(6, 0, 3, -10), hasta: movil(6, 0, 3), colores: ["#2c6fae", "#bfe0ff", "#d9a62e"], figura: "estrella", cuelga: "corbatin", adorno: "corbatin",
      frase: "👔 Día del Padre · Manos y pies cuidados para papá", saludo: "FELIZ DÍA, PAPÁ", mensaje: "Hola Dalys! Quiero una cita para mi papá 👔" },
    { id: "independencia", desde: "07-13", hasta: "07-21", colores: ["#f2c200", "#3f7fe0", "#e03a3a"], figura: "confeti", cuelga: "banderin", adorno: "colombia",
      frase: "🇨🇴 20 de Julio · Orgullo en tus manos", saludo: "FELIZ 20 DE JULIO", mensaje: "Hola Dalys! Quiero unas uñas con los colores de Colombia 🇨🇴" },
    { id: "flores", desde: "08-01", hasta: "08-15", colores: ["#e0662f", "#ffd873", "#d8478f"], figura: "petalo", cuelga: "flor", adorno: "flor",
      frase: "🌺 Temporada de flores · Uñas que florecen", saludo: "TEMPORADA DE FLORES", mensaje: "Hola Dalys! Quiero unas uñas con flores 🌺" },
    { id: "amor-amistad", desde: movil(9, 6, 3, -12), hasta: movil(9, 6, 3, 1), colores: ["#e0405e", "#ffd0b8", "#f08a4b"], figura: "corazon", cuelga: "corazon", adorno: "corazon",
      frase: "💌 Amor y Amistad · Ven con tu mejor amiga", saludo: "FELIZ AMOR Y AMISTAD", mensaje: "Hola Dalys! Quiero una cita para Amor y Amistad 💌" },
    { id: "halloween", desde: "10-15", hasta: "10-31", colores: ["#e8721c", "#ffc56b", "#7a3fb0"], figura: "murcielago", cuelga: "calabaza", adorno: "calabaza",
      frase: "🎃 Halloween · Uñas de miedo", saludo: "FELIZ HALLOWEEN", mensaje: "Hola Dalys! Quiero unas uñas de Halloween 🎃" },
    { id: "fiestas-noviembre", desde: "11-01", hasta: "11-15", colores: ["#12a08c", "#ffd84d", "#e8437c"], figura: "confeti", cuelga: "banderin", adorno: "corona",
      frase: "🎉 Fiestas de Noviembre · Lista para celebrar", saludo: "FELICES FIESTAS", mensaje: "Hola Dalys! Quiero unas uñas para las fiestas 🎉" },
    { id: "navidad", desde: "12-01", hasta: "12-26", colores: ["#c62f3a", "#ffe3a3", "#1f8a55"], figura: "nieve", cuelga: "bombillo", adorno: "gorro",
      frase: "🎄 Feliz Navidad · Luce tus uñas en las fiestas", saludo: "FELIZ NAVIDAD", mensaje: "Hola Dalys! Quiero unas uñas navideñas 🎄" },
  ];

  // Dibujos en un lienzo de 24 × 24; c = color, d = color de detalle
  const FIGURAS = {
    nieve: () => `<g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9.5 3.8 2.5 2.4 2.5-2.4M9.5 20.2l2.5-2.4 2.5 2.4M3.4 10l3.4-.9-1-3.4M20.6 14l-3.4.9 1 3.4M20.6 10l-3.4-.9 1-3.4M3.4 14l3.4.9-1 3.4" fill="none"/></g>`,
    confeti: (c) => `<rect x="7" y="4" width="9" height="15" rx="1.5" fill="${c}"/>`,
    estrella: (c) => `<path fill="${c}" d="m12 1.8 3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4L7 14.1 1.8 9.2l7.1-.9z"/>`,
    corazon: (c) => `<path fill="${c}" d="M12 21S2.5 15 2.5 8.6A5.1 5.1 0 0 1 12 6a5.1 5.1 0 0 1 9.5 2.6C21.5 15 12 21 12 21z"/>`,
    petalo: (c, d) => `<path fill="${c}" d="M12 2c6 4 7 13 0 20C5 15 6 6 12 2z"/><path stroke="${d}" stroke-opacity=".6" d="M12 6v12"/>`,
    flor: (c, d) => `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="6.3" rx="3.9" ry="5" fill="${c}" transform="rotate(${a} 12 12)"/>`).join("")}<circle cx="12" cy="12" r="3" fill="${d}"/>`,
    corona: (c, d) => `<path fill="${c}" d="M2 7l5 4 5-8 5 8 5-4-2 11H4z"/><rect x="4" y="18.6" width="16" height="2.6" rx="1" fill="${c}"/><circle cx="12" cy="14.5" r="1.7" fill="${d}"/>`,
    globo: (c) => `<ellipse cx="12" cy="9" rx="7" ry="8" fill="${c}"/><path fill="${c}" d="m10.5 18.5 1.5-2 1.5 2z"/><path d="M12 18.5c2 2-2 3 0 5" stroke="${c}" fill="none"/><ellipse cx="9.4" cy="6" rx="1.5" ry="2.3" fill="#fff" opacity=".45"/>`,
    banderin: (c) => `<path fill="${c}" d="M3 1h18l-9 19z"/>`,
    corbatin: (c, d) => `<path fill="${c}" d="M1.5 5.5 12 11 22.5 5.5v13L12 13 1.5 18.5z"/><rect x="9.3" y="8.8" width="5.4" height="6.4" rx="1.6" fill="${d}"/>`,
    murcielago: (c) => `<path fill="${c}" d="M12 8l1.4-2 .8 2.4c2-2.2 5-3 8.8-2.4-2 1.6-2.4 3.6-2.2 6-2-.8-3.6-.3-4.5 1.2-1.6-.6-3 .6-4.3 3.6-1.3-3-2.7-4.2-4.3-3.6C6.8 11.7 5.2 11.2 3.2 12 3.4 9.6 3 7.6 1 6c3.8-.6 6.8.2 8.8 2.4L10.6 6z"/>`,
    calabaza: (c, d) => `<path d="M12 6c0-2 1-3.5 3-4" stroke="#4f8a3a" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="7.5" cy="13.5" rx="5.5" ry="7" fill="${c}"/><ellipse cx="16.5" cy="13.5" rx="5.5" ry="7" fill="${c}"/><ellipse cx="12" cy="13.5" rx="5" ry="7.5" fill="${c}"/><path fill="#2a1408" d="m7 12 2-3 2 3zM13 12l2-3 2 3zM6.5 15h11c-1 3-3 4-5.5 4s-4.5-1-5.5-4z"/>`,
    bombillo: (c) => `<rect x="9.5" y="1" width="5" height="4.5" rx="1" fill="#3c4a3f"/><path fill="${c}" d="M12 5c4 0 5.5 3.5 5.5 7S14.5 21 12 22.5C9.5 21 6.5 15.5 6.5 12S8 5 12 5z"/><ellipse cx="10" cy="10.5" rx="1.2" ry="2.6" fill="#fff" opacity=".55"/>`,
    gorro: () => `<path fill="#c62f3a" d="M3 17C4 8 9 3 15 4c4 .7 6 4 6.3 8-2-1.8-3.3-2.3-4.6-2 1.3 2 2 4.3 2.3 7z"/><rect x="1.5" y="16" width="19.5" height="5" rx="2.5" fill="#fff"/><circle cx="21" cy="13" r="2.5" fill="#fff"/>`,
    colombia: () => `<path fill="#f2c200" d="M12 21S2.5 15 2.5 8.6A5.1 5.1 0 0 1 12 6a5.1 5.1 0 0 1 9.5 2.6c0 1.1-.3 2.2-.8 3.2H3.3z"/><path fill="#2f63c4" d="M3.3 11.8h17.4c-.6 1.3-1.5 2.5-2.5 3.6H5.8c-1-1.1-1.9-2.3-2.5-3.6z"/><path fill="#d8303a" d="M5.8 15.4h12.4C15.3 19 12 21 12 21s-3.3-2-6.2-5.6z"/>`,
  };

  // ---------- ¿Qué toca hoy? ----------
  const hoyEnColombia = () => {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      const d = new Date();
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
  };
  /** Tema para una fecha "AAAA-MM-DD", o null si ese día no hay celebración. */
  function temaPara(fecha) {
    const anio = Number(fecha.slice(0, 4));
    const dia = fecha.slice(5);
    const en = (v) => (typeof v === "function" ? v(anio) : v);
    return TEMAS.find((t) => {
      const a = en(t.desde);
      const b = en(t.hasta);
      return a <= b ? dia >= a && dia <= b : dia >= a || dia <= b; // el segundo caso cruza el fin de año
    }) || null;
  }

  const pedido = new URLSearchParams(location.search).get("tema");
  const tema = pedido === "ninguno" ? null : TEMAS.find((t) => t.id === pedido) || temaPara(hoyEnColombia());
  window.dpTemas = { TEMAS, temaPara, tema, decorar };
  if (!tema) return;

  // Los colores se aplican antes de pintar la página
  const root = document.documentElement;
  root.setAttribute("data-evento", tema.id);
  tema.colores.forEach((c, i) => root.style.setProperty(`--ev${i + 1}`, c));

  // ---------- Decoración (se llama justo después de la portada) ----------
  const svg = (figura, c, d) => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${FIGURAS[figura](c, d)}</svg>`;

  /** Guirnalda: un tramo que se repite a lo ancho. `par` separa las figuras en dos capas para el parpadeo. */
  function tramo(par) {
    const [c1, c2, c3] = tema.colores;
    const cols = [c1, c2, c3, c1, c2, c3];
    const W = 360;
    const piezas = cols.map((c, i) => {
      if (i % 2 !== par) return "";
      const x = 30 + i * 60;
      const y = 6 + 20 * Math.sin((Math.PI * (x % 180)) / 180);
      return `<g transform="translate(${x - 12} ${y - 1})">${FIGURAS[tema.cuelga](c, c === c2 ? c1 : c2)}</g>`;
    }).join("");
    const cuerda = par ? "" : `<path d="M0 6Q90 46 180 6Q270 46 360 6" stroke="#a8874f" stroke-opacity=".75" stroke-width="1.5"/>`;
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="56" viewBox="0 0 ${W} 56" fill="none">${cuerda}${piezas}</svg>`)}")`;
  }

  function decorar() {
    if (!tema) return;
    const hero = document.getElementById("inicio");
    const [c1, c2, c3] = tema.colores;

    // Aviso que lleva a WhatsApp (script.js conecta los enlaces data-wa)
    const aviso = document.createElement("a");
    aviso.href = "#";
    aviso.className = "evento-aviso";
    aviso.setAttribute("data-wa", tema.mensaje);
    aviso.textContent = tema.frase;
    hero.querySelector(".hero__text").prepend(aviso);

    // Guirnalda y figuras que caen, solo en la portada
    const deco = document.createElement("div");
    deco.className = "evento-deco";
    deco.setAttribute("aria-hidden", "true");
    const n = matchMedia("(max-width: 760px)").matches ? 9 : 16;
    let caen = "";
    for (let i = 0; i < n; i++) {
      const t = 10 + Math.random() * 9;
      const c = [c1, c2, c3][i % 3];
      caen += `<i style="left:${((i + Math.random()) / n) * 100}%;--s:${10 + Math.random() * 14}px;--t:${t.toFixed(1)}s;--e:-${(Math.random() * t).toFixed(1)}s;--x:${Math.round(Math.random() * 90 - 45)}px">${svg(tema.figura, c, c2)}</i>`;
    }
    deco.innerHTML = `<div class="evento-guirnalda"><b></b><b></b></div>${caen}`;
    deco.querySelectorAll("b").forEach((b, i) => (b.style.backgroundImage = tramo(i)));
    hero.prepend(deco);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => deco.classList.toggle("is-quieta", !e.isIntersecting)).observe(hero);
    }

    // Adorno sobre el logo
    const adorno = document.createElement("span");
    adorno.className = `evento-adorno evento-adorno--${tema.adorno}`;
    adorno.setAttribute("aria-hidden", "true");
    adorno.innerHTML = svg(tema.adorno, c1, c2);
    hero.querySelector(".hero__brand").append(adorno);

    // Saludo en los tiquetes
    document.addEventListener("DOMContentLoaded", () => {
      document.querySelectorAll("[data-saludo]").forEach((el) => (el.textContent = `*** ${tema.saludo} ***`));
    });
  }
})();
