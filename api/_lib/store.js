/**
 * Almacenamiento del contenido editable y las fotos.
 * - En Vercel con Blob conectado (BLOB_STORE_ID o BLOB_READ_WRITE_TOKEN): usa Vercel Blob.
 * - En local (sin token): guarda en la carpeta .local-store/ para poder probar.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

const CONTENT_PATH = "content.json";
// Según cómo se conecte, Vercel agrega BLOB_STORE_ID (se identifica con el propio proyecto) o BLOB_READ_WRITE_TOKEN.
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL && process.env.BLOB_STORE_ID));

/** "blob" = Vercel Blob conectado · "missing" = en Vercel pero sin Blob · "local" = pruebas en el computador */
export function storageMode() {
  if (useBlob()) return "blob";
  return process.env.VERCEL ? "missing" : "local";
}

export const MISSING_STORAGE_MSG =
  "Falta conectar el almacenamiento: en Vercel ve a Storage → Blob, conéctalo al proyecto y vuelve a desplegar.";

function requireStorage() {
  if (storageMode() === "missing") {
    const err = new Error(MISSING_STORAGE_MSG);
    err.userMessage = MISSING_STORAGE_MSG;
    throw err;
  }
}
const LOCAL_DIR = path.resolve(process.env.LOCAL_STORE_DIR || ".local-store");
const LOCAL_PREFIX = "/local-store/";

async function blob() {
  return import("@vercel/blob");
}

export const readContent = () => readJson(CONTENT_PATH);
export const writeContent = (content) => writeJson(CONTENT_PATH, content);

/** Reseñas publicadas por las clientas (se publican al instante; Dalys puede borrarlas). */
const REVIEWS_PATH = "resenas.json";
export async function readReviews() {
  const list = await readJson(REVIEWS_PATH);
  if (list) return list;
  // Primera vez: se traen las opiniones que Dalys había escrito a mano en el panel.
  const content = await readContent();
  return (content?.opiniones || []).map((o, i) => ({
    id: `previa-${i}`,
    nombre: o.nombre || "Clienta",
    estrellas: o.estrellas || 5,
    texto: o.texto,
    servicio: "",
    fecha: content.updatedAt || new Date().toISOString(),
  }));
}
export const writeReviews = (list) => writeJson(REVIEWS_PATH, list);

async function readJson(name) {
  if (storageMode() === "missing") return null;
  if (useBlob()) {
    const { head } = await blob();
    let info;
    try {
      info = await head(name);
    } catch (err) {
      if (err && err.name === "BlobNotFoundError") return null;
      throw err;
    }
    // El parámetro v evita recibir una copia vieja de la caché.
    const res = await fetch(`${info.url}?v=${new Date(info.uploadedAt).getTime()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`No se pudo leer ${name} (${res.status})`);
    return res.json();
  }
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, name), "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

async function writeJson(name, data) {
  requireStorage();
  const body = JSON.stringify(data);
  if (useBlob()) {
    const { put } = await blob();
    await put(name, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, name), body);
}

export async function savePhoto(buffer, contentType, ext) {
  requireStorage();
  const name = `fotos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (useBlob()) {
    const { put } = await blob();
    const result = await put(name, buffer, { access: "public", contentType, addRandomSuffix: false });
    return result.url;
  }
  const file = path.join(LOCAL_DIR, name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, buffer);
  return LOCAL_PREFIX + name;
}

/** Borra fotos que ya no se usan. Solo toca fotos subidas por el panel. */
export async function deletePhotos(urls) {
  const own = urls.filter(isUploadedPhoto);
  if (!own.length) return;
  if (useBlob()) {
    const { del } = await blob();
    await del(own.filter((u) => u.startsWith("https://")));
    return;
  }
  await Promise.all(
    own
      .filter((u) => u.startsWith(LOCAL_PREFIX))
      .map((u) => fs.rm(path.join(LOCAL_DIR, u.slice(LOCAL_PREFIX.length)), { force: true }))
  );
}

export function isUploadedPhoto(url) {
  if (typeof url !== "string") return false;
  if (url.startsWith(LOCAL_PREFIX + "fotos/")) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".blob.vercel-storage.com") && u.pathname.startsWith("/fotos/");
  } catch {
    return false;
  }
}
