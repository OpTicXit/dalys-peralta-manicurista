import { isAuthorized, unauthorized } from "./_lib/auth.js";

// POST /api/login → 200 si la contraseña es correcta
export async function POST(request) {
  if (!isAuthorized(request)) return unauthorized();
  return Response.json({ ok: true });
}
