# 💅 Landing page — Studio de Uñas

Landing page para un servicio de manicure, pedicure y nail art. Presenta a la profesional,
sus servicios, una galería de trabajos y lleva a las clientas a **WhatsApp** para pedir
información y agendar su cita.

Es un sitio estático (HTML + CSS + JS, sin dependencias ni build): se abre directamente en el
navegador y se puede publicar gratis en GitHub Pages, Netlify o Vercel.

## Secciones

- **Inicio**: titular, llamado a la acción y datos destacados
- **Sobre mí**: presentación de la profesional
- **Servicios**: tarjetas con precio, duración y botón "Agendar" (cada una abre WhatsApp con un mensaje listo para ese servicio)
- **Galería**: trabajos realizados
- **Cómo agendar**: los 4 pasos
- **Opiniones**: reseñas de clientas
- **Preguntas frecuentes**
- **Contacto**: dirección, horario y botón final
- **Botón flotante de WhatsApp** visible en todo momento

## Personalizar

### 1. Datos básicos → `config.js`

```js
whatsapp: "573001234567",   // número internacional, solo dígitos
brand: "Studio de Uñas",
owner: "Tu nombre",
instagram: "tu_usuario",    // sin @
address: "Barrio / Ciudad",
hours: "Lunes a sábado · 9:00 a 19:00",
```

### 2. Textos, precios y mensajes → `index.html`

- Precios: busca `$ 00.000` y reemplázalos.
- Mensajes de WhatsApp: cada botón tiene un atributo `data-wa="..."` con el texto que se envía.
- Reseñas: reemplaza los textos de ejemplo por reseñas reales (con permiso de las clientas).

### 3. Fotos → carpeta `assets/`

Coloca tus imágenes en `assets/` y reemplaza los bloques de ejemplo (hay comentarios en el HTML
indicando dónde):

```html
<!-- Galería -->
<figure class="gallery__item"><img src="assets/trabajo-1.jpg" alt="Uñas francesas" loading="lazy"></figure>

<!-- Sobre mí -->
<img src="assets/sobre-mi.jpg" alt="Foto de ...">
```

Recomendado: fotos en formato `.jpg` o `.webp`, de unos 1200 px de ancho.

### 4. Colores → `styles.css`

Al inicio del archivo, en `:root`, cambia `--rose`, `--wine`, `--blush`, etc.

## Ver en local

Abre `index.html` en el navegador, o levanta un servidor:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub.
2. Ve a **Settings → Pages**.
3. En *Source* elige la rama `main` y la carpeta `/ (root)`.
4. En un par de minutos estará en `https://<usuario>.github.io/<repositorio>/`.
