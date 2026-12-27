import { savePhoto, blobProblem } from "./_lib/store.js";
import { isAuthorized, unauthorized } from "./_lib/auth.js";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
// Los primeros bytes de cada formato: el tipo que dice el navegador no basta para confiar en el archivo.
const looksLike = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP",
};
const MAX_BYTES = 4 * 1024 * 1024;

// POST /api/upload (cuerpo = la imagen) → { url }
export async function POST(request) {
  if (!isAuthorized(request)) return unauthorized(request);
  const type = (request.headers.get("content-type") || "").split(";")[0].trim();
  const ext = TYPES[type];
  if (!ext) return Response.json({ error: "Solo se permiten fotos JPG, PNG o WEBP" }, { status: 415 });

  const buffer = Buffer.from(await request.arrayBuffer());
  if (!buffer.length) return Response.json({ error: "La foto está vacía" }, { status: 400 });
  if (buffer.length > MAX_BYTES) return Response.json({ error: "La foto es demasiado grande (máx. 4 MB)" }, { status: 413 });

  if (!looksLike[type](buffer)) return Response.json({ error: "Ese archivo no es una foto válida" }, { status: 415 });

  try {
    const url = await savePhoto(buffer, type, ext);
    return Response.json({ url });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.userMessage || (await blobProblem(err)) || "No se pudo subir la foto" }, { status: 500 });
  }
}
