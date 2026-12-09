import { readPendingReviews, writePendingReviews, storageMode } from "./_lib/store.js";
import { isAuthorized, unauthorized } from "./_lib/auth.js";
import { str, stars } from "./_lib/sanitize.js";

const MAX_PENDING = 50;

// POST /api/resenas → una clienta deja su reseña (queda pendiente hasta que Dalys la apruebe)
export async function POST(request) {
  let body;
  try {
    const text = await request.text();
    if (text.length > 5_000) return Response.json({ error: "La reseña es demasiado larga" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }

  // Campo oculto que solo llenan los robots, y envíos hechos en menos de 3 segundos.
  // Se responde "ok" para no darles pistas.
  const elapsed = Date.now() - Number(body?.t || 0);
  if (body?.web || !(elapsed > 3_000)) return Response.json({ ok: true });

  const review = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    nombre: str(body?.nombre, 60),
    estrellas: stars(body?.estrellas),
    texto: str(body?.texto, 500),
    fecha: new Date().toISOString(),
  };
  if (!review.nombre) return Response.json({ error: "Escribe tu nombre" }, { status: 400 });
  if (!review.estrellas) return Response.json({ error: "Elige de 1 a 5 estrellas" }, { status: 400 });
  if (review.texto.length < 5) return Response.json({ error: "Cuéntanos un poco más en tu comentario" }, { status: 400 });
  if (storageMode() === "missing") {
    return Response.json({ error: "Por ahora no se pueden recibir reseñas. Intenta más tarde." }, { status: 503 });
  }

  try {
    const pending = await readPendingReviews();
    if (pending.length >= MAX_PENDING) {
      return Response.json({ error: "Ahora mismo no se pueden recibir más reseñas. Intenta más tarde." }, { status: 429 });
    }
    pending.push(review);
    await writePendingReviews(pending);
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "No se pudo enviar la reseña. Intenta de nuevo." }, { status: 500 });
  }
}

// GET /api/resenas → reseñas pendientes (solo Dalys)
export async function GET(request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    return Response.json(await readPendingReviews(), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "No se pudieron leer las reseñas" }, { status: 500 });
  }
}

// DELETE /api/resenas?id=… → la quita de pendientes (después de aprobarla o al descartarla)
export async function DELETE(request) {
  if (!isAuthorized(request)) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  try {
    const pending = await readPendingReviews();
    await writePendingReviews(pending.filter((r) => r.id !== id));
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "No se pudo quitar la reseña" }, { status: 500 });
  }
}
