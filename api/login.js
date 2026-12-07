import { isAuthorized, unauthorized } from "./_lib/auth.js";
import { storageMode, MISSING_STORAGE_MSG } from "./_lib/store.js";

// POST /api/login → 200 si la contraseña es correcta
export async function POST(request) {
  if (!isAuthorized(request)) return unauthorized();
  const storage = storageMode();
  return Response.json({ ok: true, storage, warning: storage === "missing" ? MISSING_STORAGE_MSG : "" });
}
