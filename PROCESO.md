# Proceso y respaldo del proyecto · Dalys Peralta Manicurista

Este archivo resume **todo lo que se ha hecho**, **dónde vive cada cosa** y **cómo recuperarlo**
si se formatea el computador. No se publica en la página (está en `.vercelignore`).

> Última actualización: 21 de diciembre de 2026.

---

## 1. Dónde está guardado todo

Nada de esto vive solo en el computador, así que formatearlo no borra la página:

| Qué | Dónde está | Se pierde al formatear |
|---|---|---|
| Código de la página, panel, fotos de los diseños, logo, QR, video, guion | GitHub: repositorio `opticxit/dalys-peralta-manicurista`, rama `main` | No |
| Página publicada | Vercel (proyecto conectado al repositorio): https://dalys-peralta-manicurista.vercel.app | No |
| Lo que Dalys edita en el panel: precios, textos, fotos de "Mis trabajos", su foto | Vercel → Storage → **Blob** (`content.json` y carpeta `fotos/`) | No |
| Opiniones de las clientas | Vercel → Storage → **Blob** (`resenas.json`) | No |
| Contraseña del panel (`ADMIN_PASSWORD`) | Vercel → Settings → Environment Variables | No, pero **anótala en un lugar seguro**: no está en el código |
| Fotos originales de los diseños (tamaño completo) | `marketing/fotos-originales/` en GitHub | No |

**Lo único que hay que tener a mano:** el acceso a la cuenta de GitHub, el acceso a la cuenta
de Vercel y la contraseña del panel.

---

## 2. Cómo recuperar todo en un computador nuevo

1. Instala [Git](https://git-scm.com) y [Node.js](https://nodejs.org) (versión 20 o más nueva).
2. Descarga el proyecto:
   ```bash
   git clone https://github.com/opticxit/dalys-peralta-manicurista.git
   cd dalys-peralta-manicurista
   npm install
   ```
3. Para verla en el computador:
   ```bash
   ADMIN_PASSWORD=prueba npm run dev
   # Página: http://localhost:3000 · Panel: http://localhost:3000/admin/
   ```
   (En Windows con PowerShell: `$env:ADMIN_PASSWORD="prueba"; npm run dev`)
   En local, el contenido y las fotos se guardan en `.local-store/`, aparte de los de la página real.
4. La página real **no hay que volver a montarla**: sigue en Vercel. Cada cambio que se sube a `main`
   se publica solo.

Si alguna vez hubiera que montarla de cero en Vercel, los pasos están en `README.md` → "Publicar en Vercel".

### Copia de seguridad de las opiniones y el contenido (opcional)

Están en Vercel, no en el computador. Si quieres una copia propia de vez en cuando:
- Vercel → proyecto → **Storage → Blob** → descarga `content.json`, `resenas.json` y la carpeta `fotos/`.

---

## 3. Historial de lo que se hizo

### 7 de diciembre de 2026: la página
- Landing page de manicure y pedicure con agendamiento por WhatsApp (sin build: HTML, CSS y JS).
- Marca Dalys Peralta: logo original, paleta dorada, número de WhatsApp `+57 305 234 2989`.
- Contenido real: técnicas (tradicional, semipermanente, polygel, builder gel, base rubber),
  diseños, preguntas frecuentes, horario y medios de pago.
- Se ocultó todo el contenido de relleno hasta tener datos reales.
- **Panel privado `/admin`** para que Dalys edite precios, fotos y textos desde el celular,
  con contraseña y almacenamiento en Vercel Blob.
- Menú de WhatsApp: el mensaje cambia según lo que la clienta quiere saber.
- Vista previa al compartir el enlace (Open Graph).
- Precio vacío = botón "Consultar". Modo oscuro con ondas de seda, en dorado o rosado.
- **Video promocional vertical** (1080×1920, 26,5 s) con guion, QR y pantalla final.

### 8 de diciembre de 2026
- Fotos de Pexels en las tarjetas de diseños (luego reemplazadas por las de Dalys).
- Video: escena con las fotos de los diseños.

### 9 de diciembre de 2026: reseñas, primera versión
- Formulario de reseñas con estrellas; Dalys las aprobaba en el panel antes de publicarlas.
- Se confirmó que el repositorio es público y que el video está en GitHub.

### 13 de diciembre de 2026: fotos nuevas, catálogo y opiniones libres
- **Fotos de los diseños**: las 4 fotos son trabajos de Dalys (francesa, baby boomer, cromado,
  pedicure). Salen sin etiqueta de "referencia". Originales en `marketing/fotos-originales/`.
- **Catálogo + Mis trabajos en una sola sección**: tarjetas de diseño con "Ver trabajos",
  y debajo las fotos que Dalys sube, con filtro por diseño y botón "Lo quiero" (WhatsApp).
  En el panel, cada foto se asigna a un diseño.
- **Opiniones sin aprobación**: se publican al instante. Estrellas 1–5, nombre, qué se hizo,
  comentario, fecha, promedio, barras por estrellas, orden y "ver más".
  Filtros contra spam (campo trampa, envíos muy rápidos, enlaces, textos repetidos,
  una por minuto por conexión). Dalys puede borrar o agregar a mano desde el panel.
  Enlace para pedir opiniones: `/#resena`.
- **PC**: menos espacio vacío, contenido más ancho, "Sobre mí" en dos columnas.
- Formulario de opinión en ventana emergente. Sin opiniones, se ve una invitación centrada.
- **Decisión**: no se publican reseñas inventadas. Solo opiniones reales de clientas
  (las que le dieron por WhatsApp se pueden agregar a mano en el panel, con su permiso).

---

## 4. Pendiente

- **Video promocional**: se rehace al final, cuando la página esté terminada y no necesite
  más cambios. Hoy muestra las fotos anteriores y dice "Diseños y precios" en vez de "Catálogo".
  Se genera con `marketing/video/render.mjs` (ver `marketing/video/GUION.md`).
- Conseguir las primeras opiniones reales: mandar el enlace `/#resena` por WhatsApp a clientas
  recientes (botón en el panel → Opiniones).
- Subir fotos de trabajos en el panel → Mis trabajos, con su título.
- Revisar en el computador que la lista "¿Qué te hiciste?" del formulario se lea bien en modo oscuro.

---

## 5. Mapa de archivos

| Archivo | Para qué |
|---|---|
| `index.html`, `styles.css`, `script.js` | La página pública |
| `config.js` | Número de WhatsApp, nombre y valores iniciales |
| `admin/` | Panel de Dalys |
| `api/content.js`, `api/upload.js`, `api/login.js` | Guardar contenido, subir fotos, entrar al panel |
| `api/resenas.js` | Opiniones: leer, publicar (abierto) y borrar (solo Dalys) |
| `api/_lib/` | Almacenamiento (Vercel Blob o `.local-store/`), contraseña y limpieza de datos |
| `assets/` | Logo, ícono y fotos de los diseños (reducidas para la web) |
| `marketing/` | QR, pantalla final, video, guion y fotos originales (no se publican) |
| `scripts/dev.mjs` | Servidor local para probar |
| `PROCESO.md` | Este archivo |

## Rediseño "supermercado" (diciembre 2026)

- **Góndola 3D**: los diseños se ven como frascos de esmalte en un estante (Three.js + GSAP).
  El código fuente está en `src/gondola.js`; la página usa el archivo compilado `assets/js/gondola.js`.
  Si cambias `src/gondola.js`, recompila con `npm install` y luego `npm run build:3d`, y sube los dos archivos.
  Se carga solo cuando llegas al catálogo, baja la calidad sola si el equipo va lento y se pausa cuando no está en pantalla.
- **Fichas tipo producto**: cada diseño tiene número de artículo y tabla "Información de belleza". El único código de barras está en el tiquete de la canasta.
- **Canasta**: las clientas agregan diseños y el botón "Pagar en caja" envía el tiquete a Dalys por WhatsApp
  (no se cobra nada en la web).
- **Panel**: cada diseño tiene ahora Duración, Incluye, Color del frasco y Acabado (cromado, degradado, francesa...).
- **Inicio**: el logo grande es la imagen principal, con un tiquete detrás; también aparece en la barra de arriba.
- **Mis trabajos**: solo foto y título debajo. Se controla en el panel (subir, titular, ordenar, cambiar, eliminar).
  Al principio trae las fotos de los diseños; desde el primer guardado, la página muestra exactamente lo que haya en el panel.

## Temas por fecha (`temas.js`)

La página se decora sola según la fecha de Colombia y vuelve a su estilo normal al terminar cada celebración.
No hay que activar ni quitar nada.

| Tema | Cuándo | Para verlo antes |
|---|---|---|
| Año Nuevo | 27 dic – 3 ene | `?tema=ano-nuevo` |
| Reyes | 4 – 12 ene | `?tema=reyes` |
| San Valentín | 1 – 15 feb | `?tema=san-valentin` |
| Día de la Mujer | 1 – 10 mar | `?tema=dia-mujer` |
| Día de la Niñez | semana del último sábado de abril | `?tema=dia-ninez` |
| Día de la Madre | 1 may – segundo domingo | `?tema=dia-madre` |
| Día del Padre | 10 días antes – tercer domingo de junio | `?tema=dia-padre` |
| 20 de Julio | 13 – 21 jul | `?tema=independencia` |
| Temporada de flores | 1 – 15 ago | `?tema=flores` |
| Amor y Amistad | 12 días antes – tercer sábado de septiembre (y el domingo) | `?tema=amor-amistad` |
| Halloween | 15 – 31 oct | `?tema=halloween` |
| Fiestas de Noviembre | 1 – 15 nov | `?tema=fiestas-noviembre` |
| Navidad | 1 – 26 dic | `?tema=navidad` |

`?tema=ninguno` muestra la página sin decoración. Fechas, colores y frases se cambian en la lista `TEMAS` de `temas.js`.

Cada tema tiene además su propio fondo (cielo, astro y paisaje: pinos nevados, ciudad con fuegos artificiales, desierto,
flores, montañas, palmas de cera, castillo, playa...) en modo oscuro y claro, y sus figuras caen por toda la página.
Fuera de las celebraciones vuelve el fondo de ondas doradas. Los dibujos están en `PAISAJES` y `CIELOS` de `temas.js`.

## Equipos recordados

En `/admin` la dueña puede marcar **Recordar este equipo**. Ese celular o PC entra sin contraseña durante 180 días
(se renueva con cada uso) y ve un botón "✏️ Editar" en la página. Nadie más lo ve.
El equipo guarda una llave firmada, no la contraseña. "Salir" olvida ese equipo; cambiar `ADMIN_PASSWORD` en Vercel
(y volver a desplegar) los olvida todos.

## Seguridad y calidad

- `vercel.json`: cabeceras de seguridad. La política solo permite código de este mismo sitio, así que los scripts van en
  archivos, nunca dentro del HTML. El servidor local (`scripts/dev.mjs`) aplica las mismas cabeceras.
- Contraseña: 6 fallos desde una conexión la bloquean 15 minutos (en la memoria de cada servidor de Vercel).
  El panel avisa si es débil.
- Reseñas: se guardan comprobando la versión (`updateReviews`), para no perder ninguna si llegan varias a la vez.
- Google: `robots.txt`, `sitemap.xml` y los datos del negocio en `index.html`. Si cambia el dominio, hay que actualizarlo ahí.
- Requiere Node 22 o más.
