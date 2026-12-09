# 💅 Dalys Peralta · Manicurista

Landing page para un servicio de manicure y pedicure. Presenta a la profesional,
sus servicios, una galería de trabajos y lleva a las clientas a **WhatsApp** para pedir
información y agendar su cita.

La página es HTML + CSS + JS sin build. Se publica en **Vercel**, que además guarda el contenido
y las fotos que Dalys edita desde su panel privado (`/admin`).

## Secciones

- **Inicio**: titular, llamado a la acción y datos destacados
- **Sobre mí**: presentación de la profesional
- **Diseños y precios**: una tarjeta por tipo de diseño con foto → precio → descripción + técnica → botón "Agendar" (abre WhatsApp con un mensaje listo para ese diseño)
- **Mis trabajos**: fotos que Dalys sube desde el panel (se oculta mientras no haya ninguna)
- **Técnicas**: tradicional, semipermanente, polygel, builder gel y base rubber
- **Cómo agendar**: los 4 pasos
- **Opiniones**: reseñas de clientas con estrellas y promedio, y un formulario para que dejen la suya (llega a Dalys para aprobarla antes de publicarse)
- **Preguntas frecuentes**
- **Contacto**: dirección, horario y botón final
- **Botón flotante de WhatsApp** visible en todo momento

## Panel de administración (`/admin`)

Dalys puede editar la página desde el celular, sin tocar código, entrando a
`https://<tu-dominio>/admin/` con su contraseña:

- **Diseños y precios**: foto, nombre, precio, descripción y técnica de cada diseño; agregar, quitar y ordenar.
- **Mis trabajos**: subir todas las fotos que quiera (varias a la vez) y ponerles título.
- **Opiniones**: aprobar o descartar las reseñas que mandan las clientas desde la página (la pestaña
  muestra cuántas hay por revisar), editar las publicadas, ponerles estrellas y agregar a mano las que
  le dieron por WhatsApp. Tiene un enlace listo para copiar o enviar por WhatsApp (`/#resena`) para pedir reseñas.
- **Mis datos**: dónde atiende, horario, Instagram y su foto para "Sobre mí".

Al tocar **Guardar cambios** se publica de inmediato. Las fotos se reducen solas antes de subir.
Lo que esté vacío no aparece en la página (en los diseños, un precio vacío se muestra como "Consultar").

## Publicar en Vercel

1. En [vercel.com](https://vercel.com) → **Add New → Project** → importa este repositorio
   (no hay que cambiar ninguna opción de build) → **Deploy**.
2. En el proyecto → **Storage → Create Database → Blob** → créalo y conéctalo al proyecto.
   Esto agrega solo la variable `BLOB_READ_WRITE_TOKEN`.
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
| `assets/` | Logo, ícono y fotos de referencia de los diseños (`assets/disenos/`, créditos en `CREDITOS-FOTOS.md`) |
| `marketing/` | QR, pantalla final y video promocional vertical (no se publican en la página) |


## Cambios que se hacen en el código

- **Número de WhatsApp y nombre** → `config.js` (`whatsapp`, `brand`, `owner`).
- **Mensajes que se envían por WhatsApp** → atributos `data-wa="..."` en `index.html`.
- **Textos fijos** (inicio, "Sobre mí", técnicas, preguntas frecuentes) → `index.html`.
- **Colores** → variables al inicio de `styles.css` (`--rose`, `--wine`, `--blush`…).
