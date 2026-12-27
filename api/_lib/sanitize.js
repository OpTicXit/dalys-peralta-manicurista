/** Deja pasar solo los campos esperados, con límites de tamaño. */
export const str = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const photo = (v) => {
  if (typeof v !== "string" || !v) return "";
  if (v.startsWith("/local-store/") || v.startsWith("assets/")) return v.slice(0, 500);
  try {
    return new URL(v).protocol === "https:" ? v.slice(0, 500) : "";
  } catch {
    return "";
  }
};

/** 1 a 5 estrellas; 0 = sin calificación. */
export const stars = (v) => {
  const n = Math.round(Number(v));
  return n >= 1 && n <= 5 ? n : 0;
};

const list = (v, max, fn) => (Array.isArray(v) ? v.slice(0, max).map(fn) : []);

export function sanitizeContent(input) {
  const c = input && typeof input === "object" ? input : {};
  return {
    address: str(c.address, 200),
    hours: str(c.hours, 200),
    instagram: str(c.instagram, 60).replace(/^@/, "").replace(/[^\w.]/g, ""),
    fotoPerfil: photo(c.fotoPerfil),
    disenos: list(c.disenos, 40, (d) => ({
      nombre: str(d?.nombre, 80),
      foto: photo(d?.foto),
      precio: str(d?.precio, 60),
      descripcion: str(d?.descripcion, 400),
      tecnica: str(d?.tecnica, 200),
      duracion: str(d?.duracion, 80),
      incluye: str(d?.incluye, 160),
      color: /^#[0-9a-f]{6}$/i.test(d?.color || "") ? d.color : "",
      acabado: ["normal", "cromado", "degradado", "francesa"].includes(d?.acabado) ? d.acabado : "",
    })).filter((d) => d.nombre),
    galeria: list(c.galeria, 300, (g) => ({ foto: photo(g?.foto), titulo: str(g?.titulo, 80) })).filter((g) => g.foto),
    // true = la galería ya se maneja desde el panel: la página muestra solo esas fotos (aunque no quede ninguna)
    galeriaPropia: c.galeriaPropia === true,
    // Opiniones escritas antes en el panel: hoy las reseñas viven en resenas.json (api/resenas.js)
    // y estas solo se usan para pasarlas allí la primera vez.
    opiniones: list(c.opiniones, 100, (o) => ({
      texto: str(o?.texto, 500),
      nombre: str(o?.nombre, 60),
      estrellas: stars(o?.estrellas),
    })).filter((o) => o.texto),
    updatedAt: new Date().toISOString(),
  };
}

export function photosIn(content) {
  if (!content) return [];
  return [
    content.fotoPerfil,
    ...(content.disenos || []).map((d) => d.foto),
    ...(content.galeria || []).map((g) => g.foto),
  ].filter(Boolean);
}
