# 💅 Dalys Peralta · Manicurista

Landing page para un servicio de manicure y pedicure. Presenta a la profesional,
sus servicios, una galería de trabajos y lleva a las clientas a **WhatsApp** para pedir
información y agendar su cita.

La página es HTML + CSS + JS sin build. Se publica en **Vercel**, que además guarda el contenido
y las fotos que Dalys edita desde su panel privado (`/admin`).

## Secciones

- **Inicio**: titular, llamado a la acción y datos destacados
- **Sobre mí**: presentación de la profesional
- **Catálogo** (diseños, precios y mis trabajos en una sola sección):
  - una tarjeta por diseño con foto → precio → descripción + técnica → "Agendar" (WhatsApp) y "Ver trabajos"
  - debajo, **Mis trabajos**: las fotos que se ponen en el panel, cada una con su título debajo
    (mientras no haya fotos se ve un aviso con botón para pedirlas por WhatsApp)
- **Técnicas**: tradicional, semipermanente, polygel, builder gel y base rubber
- **Cómo agendar**: los 4 pasos
- **Opiniones**: cualquier clienta publica su opinión al instante, sin cuenta ni aprobación: estrellas (1 a 5),
  nombre, qué se hizo (opcional) y comentario. Se ve el promedio, las barras por estrellas, la fecha,
  y se puede ordenar y ver más. El enlace `/#resena` abre directo el formulario.
  Filtros contra spam: campo trampa para robots, envíos demasiado rápidos, enlaces/correos, textos repetidos
  y una opinión por minuto desde la misma conexión.
- **Preguntas frecuentes**
- **Contacto**: dirección, horario y botón final
- **Botón flotante de WhatsApp** visible en todo momento

## Panel de administración (`/admin`)

Dalys puede editar la página desde el celular, sin tocar código, entrando a
`https://<tu-dominio>/admin/` con su contraseña:

- **Diseños y precios**: foto, nombre, precio, descripción y técnica de cada diseño; agregar, quitar y ordenar.
- **Mis trabajos**: subir todas las fotos que quiera (varias a la vez), ponerles título, ordenarlas, cambiarlas o eliminarlas. La página muestra exactamente esas.
- **Opiniones**: ver las publicadas y **borrar** las falsas u ofensivas, agregar a mano las que le dieron
  por WhatsApp, y copiar o enviar por WhatsApp el enlace para pedir opiniones (`/#resena`).
- **Mis datos**: dónde atiende, horario y redes sociales (Instagram, Facebook, TikTok, YouTube, X, Threads, Pinterest y Telegram; las vacías no se muestran).

Al tocar **Guardar cambios** se publica de inmediato. Las fotos se reducen solas antes de subir.
Lo que esté vacío no aparece en la página (en los diseños, un precio vacío se muestra como "Consultar").

## Publicar en Vercel

1. En [vercel.com](https://vercel.com) → **Add New → Project** → importa este repositorio
   (no hay que cambiar ninguna opción de build) → **Deploy**.
2. En el proyecto → **Storage → Create Database → Blob** → créalo y conéctalo al proyecto.
   Elige acceso **Public**. Vercel agrega sola la variable (`BLOB_STORE_ID` o `BLOB_READ_WRITE_TOKEN`).
3. En **Settings → Environment Variables** agrega `ADMIN_PASSWORD` con la contraseña de Dalys
   (una larga y difícil de adivinar).
4. **Deployments → ⋯ → Redeploy** para que tome las variables.
5. Entra a `/admin/`, revisa los datos y toca **Guardar cambios** una primera vez.

Para cambiar la contraseña: edita `ADMIN_PASSWORD` en Vercel y vuelve a desplegar.

## Probar en local

```bash
npm install
ADMIN_PASSWORD=prueba npm run dev
# Página: http://localhost:3000   ·   Panel: http://localhost:3000/admin/
```

En local el contenido y las fotos se guardan en `.local-store/` (no se sube a Git).

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html`, `styles.css`, `script.js` | La página pública |
| `config.js` | Número de WhatsApp, nombre y valores iniciales (los usa la página hasta el primer guardado del panel) |
| `admin/` | El panel de Dalys |
| `api/` | Funciones de Vercel: leer/guardar contenido, subir fotos, verificar contraseña, recibir reseñas (`api/resenas.js`) |
| `assets/` | Logo, ícono y fotos de los diseños (`assets/disenos/`, trabajos de Dalys) |
| `marketing/` | QR, pantalla final, video promocional vertical y fotos originales (no se publican en la página) |
| `PROCESO.md` | Historial del proyecto, respaldo y cómo recuperarlo todo |


## Cambios que se hacen en el código

- **Número de WhatsApp y nombre** → `config.js` (`whatsapp`, `brand`, `owner`).
- **Mensajes que se envían por WhatsApp** → atributos `data-wa="..."` en `index.html`.
- **Textos fijos** (inicio, "Sobre mí", técnicas, preguntas frecuentes) → `index.html`.
- **Colores** → variables al inicio de `styles.css` (`--rose`, `--wine`, `--blush`…).
