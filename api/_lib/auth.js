import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

const digest = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(digest(a), digest(b));

// Sin espacios al inicio o al final (se cuelan al copiar y pegar) y con las tildes en una sola forma.
const clean = (s) => String(s || "").normalize("NFC").trim();

// ---------- Freno para adivinar la contraseña ----------
// Tras varios fallos, esa conexión espera. Se guarda en la memoria del servidor (no en Blob: gastaría su cuota).
// Los equipos recordados no se bloquean, porque entran con su llave.
const MAX_FAILS = 6;
const LOCK_MS = 15 * 60_000;
const fails = new Map();
const ipOf = (request) => request.headers.get("x-real-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";

function isLocked(request) {
  const f = fails.get(ipOf(request));
  return Boolean(f) && f.n >= MAX_FAILS && f.until > Date.now();
}

function countFail(request) {
  const now = Date.now();
  if (fails.size > 5_000) for (const [k, f] of fails) if (f.until <= now) fails.delete(k);
  const ip = ipOf(request);
  const f = fails.get(ip);
  fails.set(ip, { n: f && f.until > now ? f.n + 1 : 1, until: now + LOCK_MS });
}

/** Aviso para el panel si la contraseña es fácil de adivinar. */
export function weakPassword() {
  const p = clean(process.env.ADMIN_PASSWORD).toLowerCase();
  return p.length < 12 || /^(dalys|peralta|manicurista|manicure|u[nñ]as|admin|\d|[\s._-])+$/.test(p)
    ? "Tu contraseña es fácil de adivinar: cambia ADMIN_PASSWORD en Vercel por una de 12 letras o más, sin el nombre del negocio, y vuelve a desplegar."
    : "";
}

/** true si la petición trae la contraseña correcta en x-admin-password (codificada con encodeURIComponent: admite ñ y tildes). */
export function hasPassword(request) {
  const expected = clean(process.env.ADMIN_PASSWORD);
  if (!expected) return false; // sin contraseña configurada, nadie puede editar
  let given = request.headers.get("x-admin-password") || "";
  if (!given || isLocked(request)) return false;
  try {
    given = decodeURIComponent(given);
  } catch {
    /* no venía codificada: se compara tal cual */
  }
  const ok = same(clean(given), expected);
  if (ok) fails.delete(ipOf(request));
  else countFail(request);
  return ok;
}

// ---------- "Recordar este equipo" ----------
// El equipo guarda una llave firmada (nunca la contraseña) en una cookie que el código de la página no puede leer.
// La firma sale de ADMIN_PASSWORD: al cambiar la contraseña, todas las llaves dejan de servir.
const COOKIE = "__Host-dp-equipo";
const DAYS = 180;
let cached = { password: null, key: null };

function sign(expires) {
  const password = process.env.ADMIN_PASSWORD;
  if (cached.password !== password) cached = { password, key: scryptSync(password, "dp-equipo-v1", 32) };
  return createHmac("sha256", cached.key).update(String(expires)).digest("base64url");
}

const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
export const forgetCookie = () => cookie("", 0);
export function deviceCookie() {
  const expires = Date.now() + DAYS * 86_400_000;
  return cookie(`${expires}.${sign(expires)}`, DAYS * 86_400);
}

/** true si la petición viene de un equipo recordado y su llave sigue vigente. */
export function isKnownDevice(request) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const found = (request.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  const [, expires, signature] = found?.slice(COOKIE.length + 1).match(/^(\d{1,15})\.([\w-]+)$/) || [];
  return Boolean(signature) && Number(expires) > Date.now() && same(signature, sign(expires));
}

/** Puede editar: trae la contraseña o es un equipo recordado. */
export const isAuthorized = (request) => isKnownDevice(request) || hasPassword(request);

export async function unauthorized(request) {
  if (isLocked(request)) {
    return Response.json({ error: "Demasiados intentos. Espera 15 minutos y vuelve a probar." }, { status: 429 });
  }
  // Pequeña espera para frenar intentos repetidos de adivinar la contraseña.
  await new Promise((r) => setTimeout(r, 800));
  const msg = process.env.ADMIN_PASSWORD
    ? "Contraseña incorrecta"
    : "Falta configurar ADMIN_PASSWORD en Vercel";
  return Response.json({ error: msg }, { status: 401 });
}
