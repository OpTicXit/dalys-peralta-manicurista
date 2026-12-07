/**
 * ===========================================================
 *  CONFIGURACIÓN — edita solo este archivo para personalizar
 * ===========================================================
 */
window.SITE_CONFIG = {
  // Número de WhatsApp en formato internacional, SOLO dígitos (sin +, espacios ni guiones).
  // Ejemplo Colombia: 573001234567 · México: 5215512345678 · Argentina: 5491112345678
  whatsapp: "573052342989",

  // Nombre del negocio (aparece en el logo y el footer)
  brand: "Dalys Peralta",

  // Tu nombre (sección "Sobre mí")
  owner: "Dalys Peralta",

  // Foto de Dalys para "Sobre mí", ej. "assets/dalys.jpg" (vacío = sin foto)
  fotoPerfil: "",

  // Usuario de Instagram sin @ (deja "" para ocultar los enlaces)
  instagram: "",

  // Dirección / zona y horario
  address: "",   // vacío = no se muestra
  hours: "",     // ej. "Lunes a sábado · 9:00 a 19:00" (vacío = no se muestra)

  /**
   * DISEÑOS — cada uno es una tarjeta: foto → nombre → precio → descripción + técnica → botón.
   * Lo que dejes en "" se muestra como "Pendiente".
   *   foto:        ruta de la imagen, ej. "assets/francesa.jpg" (vacío = recuadro de color)
   *   precio:      ej. "$ 45.000" o "Desde $ 30.000"
   *   descripcion: qué es el diseño
   *   tecnica:     ej. "Semipermanente", "Acrílico", "Polygel", "Gel builder"
   */
  disenos: [
    { nombre: "Francesa clásica", foto: "", precio: "", descripcion: "", tecnica: "", colores: ["#f3d3cf", "#e8a0a8"] },
    { nombre: "Baby boomer",      foto: "", precio: "", descripcion: "", tecnica: "", colores: ["#fbe3e8", "#f19cb0"] },
    { nombre: "Cromado",          foto: "", precio: "", descripcion: "", tecnica: "", colores: ["#c76b7e", "#8e3b55"] },
    { nombre: "Nude con dorado",  foto: "", precio: "", descripcion: "", tecnica: "", colores: ["#f7e7dc", "#d9b48f"] },
    { nombre: "Nail art a mano",  foto: "", precio: "", descripcion: "", tecnica: "", colores: ["#e9d5f0", "#b08bc2"] },
    { nombre: "Pedicure",         foto: "", precio: "", descripcion: "", tecnica: "", colores: ["#fde2d4", "#e9a07f"] },
  ],

  /**
   * GALERÍA — fotos de trabajos reales. Mientras esté vacía, la sección no aparece.
   * Ejemplo: { foto: "assets/trabajo-1.jpg", titulo: "Francesa con dorado" }
   */
  galeria: [],

  /**
   * OPINIONES — solo reseñas reales de clientas (con su permiso).
   * Mientras la lista esté vacía, la sección no aparece en la página.
   * Ejemplo: { texto: "Me encantaron, duraron 3 semanas perfectas.", nombre: "Laura M." }
   */
  opiniones: [],
};
