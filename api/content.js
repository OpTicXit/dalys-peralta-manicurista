import { readContent, writeContent, deletePhotos, storageMode, blobProblem } from "./_lib/store.js";
import { isAuthorized, unauthorized } from "./_lib/auth.js";
import { sanitizeContent, photosIn } from "./_lib/sanitize.js";

// GET /api/content → contenido editable (o null si aún no se ha guardado nada)
export async function GET() {
  try {
    const content = await readContent();
    return Response.json(content, { headers: { "Cache-Control": "no-store", "X-Storage": storageMode() } });
  } catch (err) {
    console.error(err);
    return Response.json({ error: (await blobProblem(err)) || "No se pudo leer el contenido" }, { status: 500 });
  }
}

// PUT /api/content → guarda el contenido (requiere contraseña)
export async function PUT(request) {
  if (!isAuthorized(request)) return unauthorized(request);
  let body;
  try {
    const text = await request.text();
    if (text.length > 300_000) return Response.json({ error: "Contenido demasiado grande" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Datos inválidos" }, { status: 400 });
  }
  try {
    const previous = await readContent();
    const content = sanitizeContent(body);
    await writeContent(content);

    // Borra las fotos que se quitaron en el panel.
    const kept = new Set(photosIn(content));
    const removed = photosIn(previous).filter((u) => !kept.has(u));
    await deletePhotos(removed).catch((e) => console.error("No se pudieron borrar fotos:", e));

    return Response.json(content);
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.userMessage || (await blobProblem(err)) || "No se pudo guardar" }, { status: 500 });
  }
}
