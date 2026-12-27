import { hasPassword, isKnownDevice, deviceCookie, forgetCookie, unauthorized, weakPassword } from "./_lib/auth.js";
import { storageMode, MISSING_STORAGE_MSG } from "./_lib/store.js";

const NO_STORE = { "Cache-Control": "no-store" };

function welcome(headers = {}) {
  const storage = storageMode();
  return Response.json(
    { ok: true, storage, warning: storage === "missing" ? MISSING_STORAGE_MSG : weakPassword() },
    { headers: { ...NO_STORE, ...headers } }
  );
}

// POST /api/login → 200 si la contraseña es correcta. Con ?recordar=1 deja la llave en el equipo.
export async function POST(request) {
  if (!hasPassword(request)) return unauthorized(request);
  const remember = new URL(request.url).searchParams.get("recordar") === "1";
  return welcome(remember ? { "Set-Cookie": deviceCookie() } : {});
}

// GET /api/login → 200 si es un equipo recordado, y renueva su llave. Aquí no se acepta contraseña:
// así no sirve para adivinarla sin la espera de unauthorized().
export async function GET(request) {
  if (!isKnownDevice(request)) return Response.json({ ok: false }, { status: 401, headers: NO_STORE });
  return welcome({ "Set-Cookie": deviceCookie() });
}

// DELETE /api/login → olvida este equipo
export async function DELETE() {
  return Response.json({ ok: true }, { headers: { ...NO_STORE, "Set-Cookie": forgetCookie() } });
}
