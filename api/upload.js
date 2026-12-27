import { savePhoto, blobProblem } from "./_lib/store.js";
import { isAuthorized, unauthorized } from "./_lib/auth.js";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 4 * 1024 * 1024;

// POST /api/upload (cuerpo = la imagen) → { url }
export async function POST(request) {
  if (!isAuthorized(request)) return unauthorized();
  const type = (request.headers.get("content-type") || "").split(";")[0].trim();
  const ext = TYPES[type];
  if (!ext) return Response.json({ error: "Solo se permiten fotos JPG, PNG o WEBP" }, { status: 415 });

  const buffer = Buffer.from(await request.arrayBuffer());
  if (!buffer.length) return Response.json({ error: "La foto está vacía" }, { status: 400 });
  if (buffer.length > MAX_BYTES) return Response.json({ error: "La foto es demasiado grande (máx. 4 MB)" }, { status: 413 });

  try {
    const url = await savePhoto(buffer, type, ext);
    return Response.json({ url });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.userMessage || (await blobProblem(err)) || "No se pudo subir la foto" }, { status: 500 });
  }
}
