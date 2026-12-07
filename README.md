# 💅 Dalys Peralta · Manicurista

Landing page para un servicio de manicure, pedicure y nail art. Presenta a la profesional,
sus servicios, una galería de trabajos y lleva a las clientas a **WhatsApp** para pedir
información y agendar su cita.

Es un sitio estático (HTML + CSS + JS, sin dependencias ni build): se abre directamente en el
navegador y se puede publicar gratis en GitHub Pages, Netlify o Vercel.

## Secciones

- **Inicio**: titular, llamado a la acción y datos destacados
- **Sobre mí**: presentación de la profesional
- **Diseños y precios**: una tarjeta por tipo de diseño con foto → precio → descripción + técnica → botón "Agendar" (abre WhatsApp con un mensaje listo para ese diseño)
- **Galería**: fotos de trabajos reales (se oculta mientras no haya ninguna)
- **Cómo agendar**: los 4 pasos
- **Opiniones**: reseñas reales de clientas (la sección se oculta mientras no haya ninguna)
- **Preguntas frecuentes**
- **Contacto**: dirección, horario y botón final
- **Botón flotante de WhatsApp** visible en todo momento

## Personalizar

### 1. Datos básicos → `config.js`

```js
whatsapp: "573052342989",   // número internacional, solo dígitos
brand: "Dalys Peralta",
owner: "Dalys Peralta",
instagram: "tu_usuario",    // sin @
address: "Barrio / Ciudad",
hours: "Lunes a sábado · 9:00 a 19:00",
```

### 2. Diseños, precios y técnicas → `config.js` (lista `disenos`)

```js
{ nombre: "Francesa clásica", foto: "assets/francesa.jpg", precio: "$ 45.000",
  descripcion: "Punta blanca fina sobre base nude.", tecnica: "Semipermanente" },
```

Cualquier campo vacío (`""`) aparece en la página como **Pendiente**. Para agregar o quitar
diseños, agrega o borra líneas de la lista.

### 3. Opiniones → `config.js` (lista `opiniones`)

Solo reseñas reales, con permiso de la clienta:

```js
opiniones: [
  { texto: "Me duraron perfectas tres semanas.", nombre: "Laura M." },
],
```

Mientras la lista esté vacía, la sección no se muestra. Mensaje sugerido para pedirlas por WhatsApp:

> ¡Hola! Gracias por venir 💅 ¿Me regalas una frase contando qué te parecieron tus uñas?
> Me gustaría publicarla en mi página con tu nombre (o solo tu inicial, como prefieras).

### Mensajes de WhatsApp → `index.html`

Cada botón tiene un atributo `data-wa="..."` con el texto que se envía.

### 4. Fotos → carpeta `assets/`

Todas las fotos se configuran en `config.js`:

```js
fotoPerfil: "assets/dalys.jpg",                                   // "Sobre mí"
galeria: [ { foto: "assets/trabajo-1.jpg", titulo: "Francesa" } ], // Galería
// y el campo `foto` de cada diseño en `disenos`
```

Lo que esté vacío no se muestra (la galería y la foto de perfil se ocultan; la dirección y el
horario también).

Recomendado: fotos en formato `.jpg` o `.webp`, de unos 1200 px de ancho.

### 5. Colores → `styles.css`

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
