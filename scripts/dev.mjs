/**
 * Servidor local para probar la página y el panel sin Vercel.
 *   ADMIN_PASSWORD=prueba npm run dev   →  http://localhost:3000  y  /admin/
 * Las fotos y el contenido se guardan en .local-store/
 */
import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const PORT = Number(process.env.PORT || 3000);
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml",
};

// Las mismas cabeceras de seguridad que pone Vercel, para notar aquí si bloquean algo
const { headers: rules } = JSON.parse(await fs.readFile(path.join(ROOT, "vercel.json"), "utf8"));

http.createServer(async (req, res) => {
  rules.flatMap((r) => r.headers).forEach((h) => res.setHeader(h.key, h.value));
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    // ---- Funciones /api/* ----
    const api = url.pathname.match(/^\/api\/([a-z-]+)$/);
    if (api) {
      const mod = await import(pathToFileURL(path.join(ROOT, "api", `${api[1]}.js`)).href);
      const handler = mod[req.method];
      if (!handler) return send(res, 405, "Method not allowed");
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const request = new Request(url, { method: req.method, headers: req.headers, body });
      const response = await handler(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      return res.end(Buffer.from(await response.arrayBuffer()));
    }

    // ---- Archivos estáticos ----
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith("/")) rel += "index.html";
    // Las fotos subidas se leen de la misma carpeta donde las guarda api/_lib/store.js
    const local = rel.startsWith("/local-store/");
    const base = local ? path.resolve(process.env.LOCAL_STORE_DIR || ".local-store") : ROOT;
    const file = path.join(base, local ? rel.slice("/local-store/".length) : rel);
    if (!file.startsWith(base) || /node_modules|\/api\//.test(rel)) return send(res, 404, "Not found");
    const data = await fs.readFile(file);
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  } catch (err) {
    if (err.code === "ENOENT" || err.code === "EISDIR") return send(res, 404, "Not found");
    console.error(err);
    send(res, 500, "Error");
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}  ·  panel: http://localhost:${PORT}/admin/`));

function send(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}
