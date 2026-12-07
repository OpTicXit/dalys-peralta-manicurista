/**
 * Genera el video vertical (1080×1920, 30 fps) a partir de composicion.html.
 * Requiere: el servidor local corriendo (npm run dev), Playwright y ffmpeg.
 *   node marketing/video/render.mjs [salida.mp4]
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const FPS = 30;
const out = path.resolve(process.argv[2] || "marketing/video/video-promocional.mp4");
const frames = mkdtempSync(path.join(tmpdir(), "frames-"));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, colorScheme: "light" });
await page.goto(`${BASE}/marketing/video/composicion.html`, { waitUntil: "networkidle" });
await page.waitForFunction(() => document.getElementById("site").contentDocument?.querySelector("#designsGrid .card"));
await page.evaluate(() => window.prepare());

const duration = await page.evaluate(() => window.DURATION);
const total = Math.round(duration * FPS);
for (let i = 0; i < total; i++) {
  await page.evaluate((t) => window.render(t), i / FPS);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: path.join(frames, `${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 });
  if (i % 60 === 0) process.stdout.write(`cuadro ${i}/${total}\n`);
}
await browser.close();

execFileSync("ffmpeg", [
  "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frames, "%04d.jpg"),
  "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out,
]);
rmSync(frames, { recursive: true, force: true });
console.log("Listo:", out);
