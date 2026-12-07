import { createHash, timingSafeEqual } from "node:crypto";

const digest = (s) => createHash("sha256").update(String(s)).digest();

/** true si la petición trae la contraseña correcta en el encabezado x-admin-password. */
export function isAuthorized(request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false; // sin contraseña configurada, nadie puede editar
  const given = request.headers.get("x-admin-password") || "";
  return timingSafeEqual(digest(given), digest(expected));
}

export async function unauthorized() {
  // Pequeña espera para frenar intentos repetidos de adivinar la contraseña.
  await new Promise((r) => setTimeout(r, 800));
  const msg = process.env.ADMIN_PASSWORD
    ? "Contraseña incorrecta"
    : "Falta configurar ADMIN_PASSWORD en Vercel";
  return Response.json({ error: msg }, { status: 401 });
}
