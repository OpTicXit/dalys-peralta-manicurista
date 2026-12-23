/**
 * TEMAS POR FECHA — la página se decora sola en cada celebración y vuelve a su estilo normal al terminar.
 *
 * Usa la fecha de Colombia. Para ver un tema fuera de su fecha: agrega ?tema=navidad a la dirección
 * (o el `id` de cualquier otro; ?tema=ninguno muestra la página sin decoración).
 *
 * Cada tema:
 *   desde / hasta: "MM-DD" (ambos días incluidos) o una función del año para fechas que se mueven
 *   colores:       [principal, claro, secundario]
 *   fondo:         cielo [arriba, abajo] en modo oscuro y claro, color del suelo, paisaje (ver PAISAJES) y cielo (ver CIELOS)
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
      fondo: { oscuro: ["#0a0f2c", "#2b2350"], claro: ["#e8ebfb", "#fdf0cf"], suelo: "#2a3166", paisaje: "ciudad", cielo: "fuegos" },
      frase: "🎆 Feliz Año Nuevo · Empieza con uñas nuevas", saludo: "FELIZ AÑO NUEVO", mensaje: "Hola Dalys! Quiero estrenar uñas para Año Nuevo 🎆" },
    { id: "reyes", desde: "01-04", hasta: "01-12", colores: ["#7b4bc4", "#f6d680", "#d9a62e"], figura: "estrella", cuelga: "corona", adorno: "corona",
      fondo: { oscuro: ["#120a33", "#4a2a63"], claro: ["#ece4fb", "#fdeccb"], suelo: "#8a5a3c", paisaje: "desierto", cielo: "estrella" },
      frase: "👑 Feliz Día de Reyes · Uñas de reina", saludo: "FELIZ DÍA DE REYES", mensaje: "Hola Dalys! Quiero unas uñas de reina 👑" },
    { id: "san-valentin", desde: "02-01", hasta: "02-15", colores: ["#d6305a", "#ffc2d1", "#ff7a9c"], figura: "corazon", cuelga: "corazon", adorno: "corazon",
      fondo: { oscuro: ["#2a0615", "#5e1431"], claro: ["#ffeaf0", "#ffd3de"], suelo: "#8c1f42", paisaje: "corazones", cielo: "luna" },
      frase: "💘 San Valentín · Uñas para enamorar", saludo: "FELIZ SAN VALENTÍN", mensaje: "Hola Dalys! Quiero unas uñas para San Valentín 💘" },
    { id: "dia-mujer", desde: "03-01", hasta: "03-10", colores: ["#8e4fc0", "#e6c8fb", "#f2c14e"], figura: "petalo", cuelga: "flor", adorno: "flor",
      fondo: { oscuro: ["#1a0a2c", "#46205f"], claro: ["#f5ebfd", "#ffeccc"], suelo: "#5b2f80", paisaje: "flores", cielo: "sol" },
      frase: "💜 Día de la Mujer · Regálate un momento", saludo: "FELIZ DÍA DE LA MUJER", mensaje: "Hola Dalys! Quiero consentirme por el Día de la Mujer 💜" },
    { id: "dia-ninez", desde: movil(4, 6, -1, -8), hasta: movil(4, 6, -1, 1), colores: ["#2f9fd8", "#ffe07a", "#ff6f61"], figura: "globo", cuelga: "banderin", adorno: "globo",
      fondo: { oscuro: ["#07263f", "#17587a"], claro: ["#dff3ff", "#fff6d2"], suelo: "#2f8a5a", paisaje: "globos", cielo: "sol" },
      frase: "🎈 Día de la Niñez · Colores que alegran", saludo: "FELIZ DÍA DE LA NIÑEZ", mensaje: "Hola Dalys! Quiero unas uñas llenas de color 🎈" },
    { id: "dia-madre", desde: "05-01", hasta: movil(5, 0, 2), colores: ["#d8588a", "#ffd3e0", "#e9a13b"], figura: "petalo", cuelga: "flor", adorno: "flor",
      fondo: { oscuro: ["#2b0a1c", "#642745"], claro: ["#fff0f5", "#ffe6cf"], suelo: "#86355a", paisaje: "flores", cielo: "sol" },
      frase: "💐 Día de la Madre · Consiente a mamá", saludo: "FELIZ DÍA, MAMÁ", mensaje: "Hola Dalys! Quiero una cita para mi mamá 💐" },
    { id: "dia-padre", desde: movil(6, 0, 3, -10), hasta: movil(6, 0, 3), colores: ["#2c6fae", "#bfe0ff", "#d9a62e"], figura: "estrella", cuelga: "corbatin", adorno: "corbatin",
      fondo: { oscuro: ["#06182b", "#1f4467"], claro: ["#e6f2fd", "#fdf0d6"], suelo: "#1f4a70", paisaje: "montanas", cielo: "sol" },
      frase: "👔 Día del Padre · Manos y pies cuidados para papá", saludo: "FELIZ DÍA, PAPÁ", mensaje: "Hola Dalys! Quiero una cita para mi papá 👔" },
    { id: "independencia", desde: "07-13", hasta: "07-21", colores: ["#f2c200", "#3f7fe0", "#e03a3a"], figura: "confeti", cuelga: "banderin", adorno: "colombia",
      fondo: { oscuro: ["#08122e", "#3a2f1c"], claro: ["#eaf1ff", "#fff3bf"], suelo: "#245a45", paisaje: "palmas", cielo: "fuegos" },
      frase: "🇨🇴 20 de Julio · Orgullo en tus manos", saludo: "FELIZ 20 DE JULIO", mensaje: "Hola Dalys! Quiero unas uñas con los colores de Colombia 🇨🇴" },
    { id: "flores", desde: "08-01", hasta: "08-15", colores: ["#e0662f", "#ffd873", "#d8478f"], figura: "petalo", cuelga: "flor", adorno: "flor",
      fondo: { oscuro: ["#2a0d1a", "#6a2c1a"], claro: ["#fff1e2", "#ffe0ea"], suelo: "#3f6b3a", paisaje: "flores", cielo: "sol" },
      frase: "🌺 Temporada de flores · Uñas que florecen", saludo: "TEMPORADA DE FLORES", mensaje: "Hola Dalys! Quiero unas uñas con flores 🌺" },
    { id: "amor-amistad", desde: movil(9, 6, 3, -12), hasta: movil(9, 6, 3, 1), colores: ["#e0405e", "#ffd0b8", "#f08a4b"], figura: "corazon", cuelga: "corazon", adorno: "corazon",
      fondo: { oscuro: ["#280a12", "#6b2a22"], claro: ["#fff0ec", "#ffdcc4"], suelo: "#8f2f3c", paisaje: "globos", cielo: "luna" },
      frase: "💌 Amor y Amistad · Ven con tu mejor amiga", saludo: "FELIZ AMOR Y AMISTAD", mensaje: "Hola Dalys! Quiero una cita para Amor y Amistad 💌" },
    { id: "halloween", desde: "10-15", hasta: "10-31", colores: ["#e8721c", "#ffc56b", "#7a3fb0"], figura: "murcielago", cuelga: "calabaza", adorno: "calabaza",
      fondo: { oscuro: ["#12061f", "#4d1f12"], claro: ["#f3e8fb", "#ffe0bd"], suelo: "#2c1638", paisaje: "cementerio", cielo: "luna" },
      frase: "🎃 Halloween · Uñas de miedo", saludo: "FELIZ HALLOWEEN", mensaje: "Hola Dalys! Quiero unas uñas de Halloween 🎃" },
    { id: "fiestas-noviembre", desde: "11-01", hasta: "11-15", colores: ["#12a08c", "#ffd84d", "#e8437c"], figura: "confeti", cuelga: "banderin", adorno: "corona",
      fondo: { oscuro: ["#04242b", "#5a2340"], claro: ["#dcf6f2", "#ffe6d0"], suelo: "#0f6a66", paisaje: "playa", cielo: "fuegos" },
      frase: "🎉 Fiestas de Noviembre · Lista para celebrar", saludo: "FELICES FIESTAS", mensaje: "Hola Dalys! Quiero unas uñas para las fiestas 🎉" },
    { id: "navidad", desde: "12-01", hasta: "12-26", colores: ["#c62f3a", "#ffe3a3", "#1f8a55"], figura: "nieve", cuelga: "bombillo", adorno: "gorro",
      fondo: { oscuro: ["#071324", "#1c3240"], claro: ["#e6f1f9", "#fbf1e6"], suelo: "#1d5a42", paisaje: "pinos", cielo: "luna" },
      frase: "🎄 Feliz Navidad · Luce tus uñas en las fiestas", saludo: "FELIZ NAVIDAD", mensaje: "Hola Dalys! Quiero unas uñas navideñas 🎄" },
  ];

  // Dibujos en un lienzo de 24 × 24; c = color, d = color de detalle
  const FIGURAS = {
    nieve: () => `<g stroke="#7ea9cc" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/></g><g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9.5 3.8 2.5 2.4 2.5-2.4M9.5 20.2l2.5-2.4 2.5 2.4M3.4 10l3.4-.9-1-3.4M20.6 14l-3.4.9 1 3.4M20.6 10l-3.4-.9 1-3.4M3.4 14l3.4.9-1 3.4" fill="none"/></g>`,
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

  // ---------- Fondo de cada celebración ----------
  // Los paisajes se dibujan en 1600 × 420, pegados abajo. En celular se ve el centro, por eso todo se repite a lo ancho.
  // Clases: p1 (lejos), p2 (medio), p3 (cerca) toman su tono del color del suelo; luz = ventanas y brillos.
  const azar = (semilla) => () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646; // siempre igual en cada visita
  const serie = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const loma = (cls, y, alto, n) => {
    const w = 1600 / n;
    return `<path class="${cls}" d="M0 420V${y}${serie(n, (i) => `Q${i * w + w / 2} ${y - (i % 2 ? alto * 0.45 : alto)} ${(i + 1) * w} ${y}`)}V420z"/>`;
  };
  const poner = (figura, x, y, t, c, d) => `<g transform="translate(${x} ${y}) scale(${t})">${FIGURAS[figura](c, d)}</g>`;
  const pino = (cls, x, y, t) => `<path class="${cls}" transform="translate(${x} ${y}) scale(${t})" d="M0-150 26-104H14L42-58H24L56 0H8V18H-8V0H-56L-24-58H-42L-14-104H-26z"/>`;
  const palmera = (x, y, t) => `<g class="p3" transform="translate(${x} ${y}) scale(${t})"><path d="M-6 0Q4-90 14-170L22-168Q14-90 8 0z"/>${[-160, -125, -60, -20, 20].map((a) => `<path transform="translate(18 -170) rotate(${a})" d="M0 0Q45-26 92 8 45-6 0 6z"/>`).join("")}</g>`;
  const PAISAJES = {
    pinos: (az) => loma("p1", 190, 90, 4) + serie(14, (i) => pino("p1", i * 120 + az() * 50, 215, 0.55 + az() * 0.3)) +
      loma("nieve1", 285, 70, 5) + serie(11, (i) => pino("p2", i * 155 + az() * 60, 312, 0.85 + az() * 0.45)) + loma("nieve2", 365, 60, 3),
    ciudad: (az) => ["p1", "p2", "p3"].map((cls, k) => serie(20 - k * 3, (i) => {
      const w = 1600 / (20 - k * 3);
      const h = 120 + az() * 170 - k * 45;
      const v = k ? serie(Math.floor(h / 26), (f) => serie(3, (c) => (az() > 0.62 ? `<rect class="luz" x="${i * w + 10 + (c * (w - 20)) / 3}" y="${432 - h + f * 26}" width="7" height="11"/>` : ""))) : "";
      return `<rect class="${cls}" x="${i * w}" y="${420 - h}" width="${w - 3}" height="${h}"/>${v}`;
    })).join(""),
    desierto: () => loma("p1", 260, 130, 3) + loma("p2", 325, 100, 4) +
      [690, 790, 890].map((x) => `<g class="p3" transform="translate(${x} 318) scale(.62)"><path d="M-46 0v-52q-2-18 14-20 8-26 22 0 14-4 26 6 6-6 8-34 2-10 12-10l16 6-2 8-12 1q-2 38-18 49V0h-6l-2-40h-34l-6 40z"/><path d="M-20-72q-4-34 8-46 14 10 12 46z"/><circle cx="-11" cy="-124" r="8"/><path d="M-19-131l3-10 5 6 5-6 3 10z"/></g>`).join("") + loma("p3", 385, 70, 3),
    corazones: (az, c) => loma("p1", 250, 110, 4) + serie(9, (i) => `<path class="p2" d="M${i * 190 + 48} 250h5v110h-5z"/>` + poner("corazon", i * 190, 180 + az() * 30, 4.2, c[i % 3], c[1])) + loma("p2", 335, 80, 5) + loma("p3", 385, 50, 4),
    flores: (az, c) => loma("p1", 255, 100, 4) + loma("p2", 330, 60, 5) + serie(24, (i) => {
      const x = i * 68 + az() * 26;
      const y = 235 + az() * 95;
      const t = 1.9 + az() * 1.7;
      return `<path class="p3" d="M${x + 12 * t - 2} ${y + 14 * t}h4V420h-4zM${x + 12 * t} ${y + 100}q26-26 34 2-20 12-34 8z"/>${poner("flor", x, y, t, c[i % 3 === 1 ? 0 : i % 3], c[1])}`;
    }) + loma("p3", 398, 30, 7),
    globos: (az, c, t) => serie(9, (i) => poner(t.figura === "corazon" && i % 2 ? "corazon" : "globo", i * 185 + az() * 60, 10 + az() * 130, 3 + az() * 1.8, c[i % 3], c[1])) + loma("p1", 280, 110, 4) + loma("p2", 340, 90, 5) + loma("p3", 390, 50, 3),
    montanas: () => `<path class="p1" d="M0 420V250L150 120 280 235 430 80 600 240 760 70 940 245 1090 110 1240 230 1400 90 1600 250V420z"/><path class="cima" d="M430 80l-42 42 24 10 20-14 22 18 22-14zM760 70l-46 43 26 12 22-16 22 18 26-14zM1400 90l-44 38 24 12 22-14 22 16 22-14z"/>` + loma("p2", 325, 110, 5) + serie(16, (i) => pino("p3", i * 104 + 20, 392, 0.42)) + loma("p3", 385, 40, 4),
    palmas: (az) => `<path class="p1" d="M0 420V270L180 130 340 250 520 110 700 240 860 100 1050 250 1220 130 1400 240 1600 150V420z"/>` + loma("p2", 325, 110, 5) + serie(13, (i) => {
      const x = i * 128 + az() * 50, h = 170 + az() * 90; // palmas de cera del Cocora
      return `<g class="p3"><path d="M${x - 2} ${385 - h}h5V390h-5z"/>${[-165, -130, -90, -50, -15].map((a) => `<ellipse transform="translate(${x} ${385 - h}) rotate(${a})" cx="19" rx="21" ry="5"/>`).join("")}</g>`;
    }) + loma("p3", 385, 60, 4),
    cementerio: (az) => loma("p1", 265, 110, 4) + [360, 850, 1330].map((x) => `<g transform="translate(${x} 0)"><path class="p2" d="M-90 340V190l22-50 22 50v30h30V130L14 60l30 70v90h30v-20l20-46 20 46v140z"/><path class="luz" d="M8 150q6-12 12 0v20H8zM-74 215q6-12 12 0v18h-12zM88 225q6-12 12 0v18H88z"/></g>`).join("") + loma("p2", 345, 70, 5) +
      serie(13, (i) => { const x = i * 126 + az() * 40; return i % 3 === 1 ? poner("calabaza", x, 345, 2.2, "#c9621d", "#c9621d") : i % 3 ? `<path class="p3" d="M${x} 400v-54q20-28 40 0v54z"/>` : `<path class="p3" d="M${x + 14} 400v-40H${x}v-11h14v-20h11v20h14v11h-14v40z"/>`; }) + loma("p3", 398, 24, 6),
    playa: () => `<path class="p1" d="M0 250H1600V420H0z"/>${serie(14, (i) => `<path class="luz" opacity=".35" d="M${i * 118 + (i % 3) * 22} ${268 + (i % 4) * 22}h${40 + (i % 3) * 22}v3h-60z"/>`)}` + loma("p2", 372, 50, 3) + [90, 420, 700, 960, 1260, 1520].map((x, i) => palmera(x, 392, i % 2 ? 1.05 : 1.35)).join("") + loma("p3", 398, 30, 4),
  };
  const CIELOS = {
    luna: '<b class="ef-astro"></b>',
    sol: '<b class="ef-astro ef-astro--sol"></b>',
    estrella: '<svg class="ef-guia" viewBox="0 0 200 200"><path d="M100 0 110 88 200 100 110 112 100 200 90 112 0 100 90 88z"/></svg>',
    fuegos: serie(4, (k) => `<svg class="ef-fuego ef-fuego--${k + 1}" viewBox="-60 -60 120 120">${serie(16, (i) => `<path transform="rotate(${i * 22.5})" d="M0-${i % 2 ? 14 : 20}V-${i % 2 ? 38 : 52}"/><circle transform="rotate(${i * 22.5})" cy="-${i % 2 ? 43 : 57}" r="1.8"/>`)}</svg>`),
  };

  function pintarFondo() {
    const az = azar(77);
    const estrellas = serie(60, () => `<circle cx="${(az() * 1600).toFixed(0)}" cy="${(az() * 620).toFixed(0)}" r="${(0.8 + az() * 1.5).toFixed(1)}" opacity="${(0.3 + az() * 0.6).toFixed(2)}"/>`);
    const fondo = document.createElement("div");
    fondo.className = "evento-fondo";
    fondo.setAttribute("aria-hidden", "true");
    fondo.innerHTML = `<svg class="ef-estrellas" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">${estrellas}</svg>${CIELOS[tema.fondo.cielo]}` +
      `<svg class="ef-paisaje" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" fill="none">${PAISAJES[tema.fondo.paisaje](az, tema.colores, tema)}</svg><b class="ef-velo"></b>`;
    document.body.prepend(fondo);
  }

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
  const { oscuro, claro, suelo } = tema.fondo;
  Object.entries({ "--co1": oscuro[0], "--co2": oscuro[1], "--cc1": claro[0], "--cc2": claro[1], "--suelo": suelo })
    .forEach(([k, v]) => root.style.setProperty(k, v));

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

    pintarFondo();

    // Guirnalda en la portada; las figuras caen por toda la página, aunque se desplace
    const deco = document.createElement("div");
    deco.className = "evento-deco";
    deco.setAttribute("aria-hidden", "true");
    const n = matchMedia("(max-width: 760px)").matches ? 12 : 22;
    let caen = "";
    for (let i = 0; i < n; i++) {
      const t = 10 + Math.random() * 9;
      const c = [c1, c2, c3][i % 3];
      caen += `<i style="left:${((i + Math.random()) / n) * 100}%;--s:${10 + Math.random() * 14}px;--t:${t.toFixed(1)}s;--e:-${(Math.random() * t).toFixed(1)}s;--x:${Math.round(Math.random() * 90 - 45)}px">${svg(tema.figura, c, c2)}</i>`;
    }
    deco.innerHTML = `<div class="evento-guirnalda"><b></b><b></b></div>`;
    deco.querySelectorAll("b").forEach((b, i) => (b.style.backgroundImage = tramo(i)));
    hero.prepend(deco);
    const lluvia = document.createElement("div");
    lluvia.className = "evento-lluvia";
    lluvia.setAttribute("aria-hidden", "true");
    lluvia.innerHTML = caen;
    document.body.append(lluvia);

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
