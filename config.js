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
  hours: "Horario flexible, según las citas agendadas",

  /**
   * DISEÑOS — cada uno es una tarjeta: foto → nombre → precio → descripción + técnica → botón.
   * Precio vacío = "Consultar"; descripción o técnica vacías no se muestran.
   *   foto:        foto, ej. "assets/disenos/francesa.jpg" (vacío = recuadro de color).
   *                Las fotos de assets/disenos/ son de banco (licencia libre) y salen con la
   *                etiqueta "Foto de referencia"; ver CREDITOS-FOTOS.md
   *   precio:      ej. "$ 45.000" o "Desde $ 30.000"
   *   descripcion: qué es el diseño
   *   tecnica:     ej. "Semipermanente", "Tradicional", "Polygel", "Builder gel", "Base rubber"
   */
  disenos: [
    {
      nombre: "Francesa clásica",
      foto: "assets/disenos/francesa.jpg",
      precio: "",
      descripcion: "Base natural con la punta en blanco fino. Elegante, discreta y combina con todo.",
      tecnica: "Semipermanente, polygel, builder gel o base rubber",
      colores: ["#f3d3cf", "#e8a0a8"],
    },
    {
      nombre: "Baby boomer",
      foto: "assets/disenos/baby-boomer.jpg",
      precio: "",
      descripcion: "Degradado suave de rosado a blanco, sin líneas marcadas. Un look natural y muy delicado.",
      tecnica: "Semipermanente, polygel, builder gel o base rubber",
      colores: ["#fbe3e8", "#f19cb0"],
    },
    {
      nombre: "Cromado",
      foto: "assets/disenos/cromado.jpg",
      precio: "",
      descripcion: "Acabado efecto espejo con brillo metálico, en el tono que prefieras.",
      tecnica: "Semipermanente, polygel, builder gel o base rubber",
      colores: ["#e9e4df", "#a99d93"],
    },
    {
      nombre: "Pedicure",
      foto: "assets/disenos/pedicure.jpg",
      precio: "",
      descripcion: "Limpieza, limado y cuidado de cutícula de los pies, con el esmaltado que elijas.",
      tecnica: "Tradicional o semipermanente",
      colores: ["#fde2d4", "#e9a07f"],
    },
  ],

  /**
   * GALERÍA ("Mis trabajos", dentro del catálogo) — fotos de trabajos reales.
   * diseno: nombre del diseño al que pertenece (para el filtro y el "Ver trabajos" de la tarjeta).
   * Ejemplo: { foto: "assets/trabajo-1.jpg", titulo: "Francesa con dorado", diseno: "Francesa clásica" }
   */
  galeria: [],

  /**
   * OPINIONES — las clientas las publican solas desde la página (se guardan en el servidor).
   * Esta lista solo se usa al abrir la página sin servidor (por ejemplo, el archivo directo).
   * Ejemplo: { texto: "Me encantaron, duraron 3 semanas perfectas.", nombre: "Laura M.", estrellas: 5 }
   */
  opiniones: [],
};
