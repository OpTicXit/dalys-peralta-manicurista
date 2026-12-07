# Video promocional vertical (9:16 · 1080×1920)

## Versión lista: `video-promocional.mp4` (22 s, estilo oscuro dorado, sin música)

| Segundos | Qué se ve | Texto en pantalla |
|---|---|---|
| 0 – 3,5 | Logo que aparece | Belleza en tus manos y pies · Manicurista |
| 3,5 – 7,5 | Servicios y técnicas | Manicure & Pedicure · Tradicional, Semipermanente, Polygel, Builder gel, Base rubber |
| 7,5 – 14,5 | La página en un celular, bajando hasta los diseños | Mira mis diseños y pregunta precios |
| 14,5 – 18 | Menú de WhatsApp y toque en "Agendar una cita" | Escríbeme y agenda en segundos |
| 18 – 22 | Cierre | Agenda tu cita hoy mismo · QR · +57 305 234 2989 · dirección de la página |

**Música:** agrégala al subirlo en TikTok, Instagram o CapCut (usa un audio de la biblioteca de la app
para evitar problemas de derechos).

## Versión con tomas reales (recomendada)

Lo que más vende son las uñas de verdad. Graben en vertical, con buena luz natural, clips de 2 a 3 s:

1. **Gancho (0 – 2 s):** primer plano de unas uñas terminadas girando la mano al sol.
2. **Proceso (2 – 8 s):** 3 o 4 clips cortos: limado, aplicación del color, lámpara, detalle final.
3. **Resultado (8 – 12 s):** 2 o 3 diseños distintos (francesa, baby boomer, cromado, pies).
4. **Dalys (12 – 15 s):** ella saludando o trabajando, para dar confianza.
5. **Cierre (15 – 20 s):** `pantalla-final-video.png` o los últimos 4 s de `video-promocional.mp4`.

En CapCut: importen los clips, pongan la pantalla final al cierre, agreguen texto corto
("Agenda por WhatsApp 👇") y un audio en tendencia.

## Volver a generar el video

Si Dalys cambia diseños o fotos desde su panel, el video puede regenerarse para mostrarlos:

```bash
npm run dev            # en una terminal
node marketing/video/render.mjs   # en otra (requiere Playwright y ffmpeg)
```
