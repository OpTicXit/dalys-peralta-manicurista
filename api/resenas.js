import { readReviews, updateReviews, storageMode, blobProblem } from "./_lib/store.js";
import { hasPassword, isAuthorized, unauthorized } from "./_lib/auth.js";
import { str, stars } from "./_lib/sanitize.js";

const MAX_REVIEWS = 1000;
const LINK = /(https?:\/\/|www\.|\.com\b|\.co\b|\.net\b|@\w+\.\w)/i;

// Freno simple contra envíos repetidos desde la misma conexión (por instancia del servidor).
const lastByIp = new Map();
const WAIT_MS = 60_000;

const publicView = ({ id, nombre, estrellas, texto, servicio, fecha }) => ({ id, nombre, estrellas, texto, servicio, fecha });

// GET /api/resenas → reseñas publicadas, de la más nueva a la más vieja
export async function GET() {
  try {
    const list = await readReviews();
    return Response.json(list.map(publicView).sort((a, b) => (a.fecha < b.fecha ? 1 : -1)), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "No se pudieron leer las opiniones" }, { status: 500 });
  }
}

// POST /api/resenas → publica una reseña al instante. Abierto a cualquiera, con filtros contra spam.
export async function POST(request) {
  // Solo cuenta como panel si trae la contraseña o viene del formulario del panel en un equipo recordado:
  // el formulario público usado en ese mismo equipo pasa por los filtros de siempre.
  const admin = hasPassword(request) || (request.headers.has("x-panel") && isAuthorized(request));
  let body;
  try {
    const text = await request.text();
    if (text.length > 5_000) return Response.json({ error: "La opinión es demasiado larga" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }

  if (!admin) {
    // Campo oculto que solo llenan los robots, y envíos hechos en menos de 3 segundos:
    // se responde "ok" sin publicar nada, para no darles pistas.
    const elapsed = Date.now() - Number(body?.t || 0);
    if (body?.web || !(elapsed > 3_000)) return Response.json({ ok: true, ignored: true });
  }

  const review = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    nombre: str(body?.nombre, 40).replace(/\s+/g, " "),
    estrellas: stars(body?.estrellas),
    texto: str(body?.texto, 600),
    servicio: str(body?.servicio, 60),
    fecha: new Date().toISOString(),
  };
  if (!review.estrellas) return Response.json({ error: "Elige de 1 a 5 estrellas" }, { status: 400 });
  if (review.nombre.length < 2) return Response.json({ error: "Escribe tu nombre" }, { status: 400 });
  if (review.texto.length < 10) return Response.json({ error: "Cuéntanos un poco más (mínimo 10 letras)" }, { status: 400 });
  if (!admin && (LINK.test(review.texto) || LINK.test(review.nombre))) {
    return Response.json({ error: "Por seguridad, las opiniones no pueden llevar enlaces ni correos" }, { status: 400 });
  }
  if (storageMode() === "missing") {
    return Response.json({ error: "Por ahora no se pueden recibir opiniones. Intenta más tarde." }, { status: 503 });
  }

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (!admin && ip) {
    const last = lastByIp.get(ip) || 0;
    if (Date.now() - last < WAIT_MS) {
      return Response.json({ error: "Ya enviaste una opinión hace un momento. Espera un minuto." }, { status: 429 });
    }
  }

  try {
    const same = (t) => t.toLowerCase().replace(/\W+/g, "");
    let refused = null;
    await updateReviews((list) => {
      refused = null;
      if (list.some((r) => same(r.texto) === same(review.texto))) refused = ["Esta opinión ya está publicada", 409];
      else if (list.length >= MAX_REVIEWS) refused = ["Ahora mismo no se pueden recibir más opiniones", 429];
      return refused ? null : [...list, review];
    });
    if (refused) return Response.json({ error: refused[0] }, { status: refused[1] });
    if (!admin && ip) {
      if (lastByIp.size > 5_000) lastByIp.clear();
      lastByIp.set(ip, Date.now());
    }
    return Response.json({ ok: true, review: publicView(review) });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.userMessage || "No se pudo publicar la opinión. Intenta de nuevo." }, { status: 500 });
  }
}

// DELETE /api/resenas?id=… → Dalys borra una reseña (spam, ofensiva, etc.)
export async function DELETE(request) {
  if (!isAuthorized(request)) return unauthorized(request);
  const id = new URL(request.url).searchParams.get("id");
  try {
    await updateReviews((list) => list.filter((r) => r.id !== id));
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.userMessage || (await blobProblem(err)) || "No se pudo borrar la opinión" }, { status: 500 });
  }
}
