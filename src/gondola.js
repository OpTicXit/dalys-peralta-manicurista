/**
 * Góndola 3D: cada diseño es un frasco de esmalte en una repisa de supermercado.
 * Se empaqueta con `npm run build:3d` → assets/js/gondola.js (lo carga script.js solo cuando hace falta).
 *
 *   mount(contenedor, productos, { onPick(i), onAdd(i) })
 *   productos: [{ nombre, precio, color, acabado, sku }]
 *     acabado: "cromado" | "degradado" | "francesa" | "normal"
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";

const MONO = '"Space Mono", ui-monospace, monospace';
const SERIF = '"Cormorant Garamond", Georgia, serif';
const PAPER = "#fbf6ec";
const INK = "#2b231d";

/** Cede el turno al navegador para que la página siga respondiendo entre un paso y otro. */
const breathe = () => new Promise((r) => setTimeout(r, 0));

export async function mount(container, products, { onPick } = {}) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = devicePixelRatio || 1;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || matchMedia("(max-width: 640px)").matches;
  // En pantallas de alta densidad el suavizado sobra; en equipos modestos se baja la resolución
  const renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.5, alpha: true, powerPreference: "high-performance" });
  let quality = Math.min(dpr, weak ? 1.5 : 2);
  renderer.setPixelRatio(quality);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  await breathe();
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  await breathe();

  const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
  key.position.set(3, 6, 5);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const root = new THREE.Group();
  scene.add(root);

  // ---------- Construcción ----------
  const bottles = [];
  let layout = { perRow: 0 };

  function build() {
    root.clear();
    bottles.length = 0;
    const w = container.clientWidth || 800;
    const perRow = w < 640 ? 2 : Math.min(products.length, 5);
    const rows = Math.ceil(products.length / perRow);
    const gap = 1.55;
    const rowH = 2.75;
    layout = { perRow, rows, gap, rowH };
    container.style.height = `${Math.round(Math.min(w / perRow, 300) * 1.18 * rows + 30)}px`;

    for (let r = 0; r < rows; r++) {
      const items = products.slice(r * perRow, r * perRow + perRow);
      const shelfW = Math.max(perRow, items.length) * gap + 0.5;
      const y = (rows - 1 - r) * rowH - ((rows - 1) * rowH) / 2 - 1.05;
      root.add(makeShelf(shelfW, y, items, perRow, gap));
      items.forEach((p, i) => {
        const x = (i - (items.length - 1) / 2) * gap;
        const holder = new THREE.Group(); // GSAP: giro y elevación
        const sway = new THREE.Group(); // vaivén suave
        holder.position.set(x, y + 0.06, 0);
        const b = makeBottle(p);
        sway.add(b);
        holder.add(sway);
        root.add(holder);
        bottles.push({ holder, sway, index: r * perRow + i, phase: Math.random() * 6 });
      });
    }
    fit();
  }

  function fit() {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const worldW = layout.perRow * layout.gap + 0.6;
    const worldH = layout.rows * layout.rowH + 0.9;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const distH = worldH / 2 / Math.tan(vfov / 2);
    const distW = worldW / 2 / (Math.tan(vfov / 2) * camera.aspect);
    const dist = Math.max(distH, distW) * 1.04;
    camera.position.set(0, 0.45, dist);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
    needsRender = true;
  }

  // ---------- Interacción ----------
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;
  let parallax = { x: 0, y: 0 };
  const tip = document.createElement("div");
  tip.className = "gondola__tip";
  tip.hidden = true;
  container.appendChild(tip);

  function pick(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(bottles.map((b) => b.holder), true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !bottles.some((b) => b.holder === o)) o = o.parent;
    return bottles.find((b) => b.holder === o) || null;
  }

  function setHover(b, ev) {
    if (b !== hovered) {
      if (hovered) gsap.to(hovered.holder.position, { y: hovered.baseY, duration: 0.5, ease: "power2.out" });
      hovered = b;
      if (b) {
        b.baseY ??= b.holder.position.y;
        gsap.to(b.holder.position, { y: b.baseY + 0.18, duration: 0.45, ease: "power2.out" });
        if (!reduce) gsap.to(b.holder.rotation, { y: b.holder.rotation.y + Math.PI * 2, duration: 1.3, ease: "power3.out" });
        const p = products[b.index];
        tip.innerHTML = `<strong></strong><span></span><em>Toca para ver la ficha</em>`;
        tip.querySelector("strong").textContent = p.nombre;
        tip.querySelector("span").textContent = p.precio || "Precio: consultar";
      }
      renderer.domElement.style.cursor = b ? "pointer" : "";
      tip.hidden = !b;
    }
    if (b && ev) {
      const rect = container.getBoundingClientRect();
      tip.style.left = `${ev.clientX - rect.left}px`;
      tip.style.top = `${ev.clientY - rect.top}px`;
    }
  }

  renderer.domElement.addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "mouse") setHover(pick(ev), ev);
    const rect = container.getBoundingClientRect();
    parallax.x = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
    parallax.y = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  renderer.domElement.addEventListener("pointerleave", () => {
    setHover(null);
    parallax = { x: 0, y: 0 };
  });
  renderer.domElement.addEventListener("click", (ev) => {
    const b = pick(ev);
    if (!b) return;
    if (!reduce) gsap.fromTo(b.sway.rotation, { z: 0 }, { z: 0, keyframes: [{ z: 0.12 }, { z: -0.1 }, { z: 0 }], duration: 0.5 });
    onPick && onPick(b.index);
  });

  // ---------- Animación ----------
  let visible = false;
  let needsRender = true;
  let introDone = false;
  const start = performance.now();

  function intro() {
    if (introDone) return;
    introDone = true;
    if (reduce) return;
    bottles.forEach((b, i) => {
      const y = b.holder.position.y;
      gsap.from(b.holder.position, { y: y + 3.2, duration: 1.1, delay: 0.12 * i, ease: "bounce.out" });
      gsap.from(b.holder.rotation, { y: -Math.PI, duration: 1.4, delay: 0.12 * i, ease: "power3.out" });
    });
  }

  // Resolución y velocidad automáticas: si los cuadros tardan, baja la calidad hasta ir fluido
  let frames = 0;
  let slowSince = performance.now();
  let frameTime = 0;
  let capped = false;
  let last = 0;
  function adapt(now, dt) {
    frameTime = frameTime ? frameTime * 0.9 + dt * 0.1 : dt;
    if (++frames < 30 || now - slowSince < 1000) return;
    if (frameTime > 22 && quality > 0.75) {
      quality = Math.max(0.75, quality - 0.25);
      renderer.setPixelRatio(quality);
      fit();
      slowSince = now;
    } else if (frameTime > 22 && !capped) {
      capped = true; // último recurso: 30 cuadros por segundo
    }
  }

  function loop(now = 0) {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    if (capped && now - last < 31) return;
    const dt = last ? now - last : 16;
    last = now;
    if (dt > 250) frameTime = 0; // estuvo en pausa: no cuenta como lentitud
    const t = (performance.now() - start) / 1000;
    if (!reduce) {
      bottles.forEach((b) => (b.sway.rotation.y = Math.sin(t * 0.6 + b.phase) * 0.28));
      root.rotation.y += (parallax.x * 0.12 - root.rotation.y) * 0.06;
      root.rotation.x += (parallax.y * 0.05 - root.rotation.x) * 0.06;
    } else if (!needsRender) return;
    renderer.render(scene, camera);
    needsRender = false;
    if (dt <= 250) adapt(now, dt);
  }

  let lastW = container.clientWidth;
  new ResizeObserver(() => {
    const w = container.clientWidth;
    const perRow = w < 640 ? 2 : Math.min(products.length, 5);
    if (perRow !== layout.perRow) build();
    else if (w !== lastW) fit();
    lastW = w;
  }).observe(container);

  build();
  // Compila materiales y sube texturas por partes, antes de mostrar nada: así no hay tirón al llegar
  await breathe();
  await renderer.compileAsync(scene, camera);
  const textures = new Set();
  scene.traverse((o) => o.material && o.material.map && textures.add(o.material.map));
  for (const t of textures) {
    renderer.initTexture(t);
    await breathe();
  }
  renderer.render(scene, camera);

  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) intro();
    },
    { threshold: 0.15 }
  ).observe(container);

  loop();
  return { renderer };
}

// ================= Modelado =================

/** Perfil del frasco (radio, altura) que se tornea alrededor del eje. */
function bottleProfile(scale = 1, top = 1.12) {
  const pts = [
    [0, 0], [0.36, 0], [0.43, 0.04], [0.46, 0.14], [0.46, 0.78],
    [0.43, 0.92], [0.34, 1.02], [0.2, 1.08], [0.17, top],
  ];
  return pts.map(([r, h]) => new THREE.Vector2(r * scale, h * scale + (1 - scale) * 0.05));
}

function polishMaterial(p) {
  const color = new THREE.Color(p.color || "#e8a0a8");
  if (p.acabado === "cromado") {
    return new THREE.MeshPhysicalMaterial({
      color: 0xf4f1ff, metalness: 0.85, roughness: 0.08, iridescence: 1, iridescenceIOR: 1.8,
      iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 800, clearcoat: 1, envMapIntensity: 1.6,
    });
  }
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
  if (p.acabado === "degradado") {
    // Baby boomer: del color abajo a blanco arriba
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0, p.color || "#f19cb0");
    grad.addColorStop(0.85, "#fff6f6");
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
    mat.color.set(0xffffff);
    mat.map = new THREE.CanvasTexture(c);
    mat.map.colorSpace = THREE.SRGBColorSpace;
  }
  return mat;
}

function makeBottle(p) {
  const g = new THREE.Group();

  // Esmalte por dentro
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(bottleProfile(0.9, 0.98), 40), polishMaterial(p));
  liquid.position.y = 0.03;
  g.add(liquid);

  // Vidrio
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(bottleProfile(1), 40),
    new THREE.MeshStandardMaterial({
      color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.03, metalness: 0.1,
      envMapIntensity: 2.4, depthWrite: false,
    })
  );
  g.add(glass);

  // Fondo grueso de vidrio
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.37, 0.07, 32),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.05 })
  );
  base.position.y = 0.035;
  g.add(base);

  // Aro dorado y tapa
  const gold = new THREE.MeshStandardMaterial({ color: 0xd2a659, metalness: 1, roughness: 0.28 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 32), gold);
  collar.position.y = 1.13;
  g.add(collar);
  const capPts = [[0, 0], [0.165, 0], [0.165, 0.02], [0.15, 0.75], [0.14, 0.8], [0.09, 0.83], [0, 0.835]];
  const cap = new THREE.Mesh(
    new THREE.LatheGeometry(capPts.map(([r, h]) => new THREE.Vector2(r, h)), 32),
    p.acabado === "francesa"
      ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 })
      : new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.18, metalness: 0.2 })
  );
  cap.position.y = 1.165;
  g.add(cap);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.05, 32), gold);
  band.position.y = 1.9;
  g.add(band);

  // Etiqueta envolvente al frente
  const arc = 2.1;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.465, 0.465, 0.5, 24, 1, true, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map: labelTexture(p), roughness: 0.75, transparent: true })
  );
  label.position.y = 0.45;
  g.add(label);

  // Sombra suave en la repisa
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.005;
  g.add(shadow);
  return g;
}

function labelTexture(p) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = PAPER;
  g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "#c9a15b";
  g.lineWidth = 6;
  g.strokeRect(14, 14, 996, 484);
  g.fillStyle = INK;
  g.textAlign = "center";
  g.font = `700 40px ${MONO}`;
  g.fillText("DALYS PERALTA", 512, 90);
  g.font = `600 ${p.nombre.length > 14 ? 112 : 132}px ${SERIF}`;
  g.fillText(p.nombre, 512, 238, 940);
  g.fillRect(150, 272, 724, 4);
  drawBarcode(g, p.sku, 262, 300, 500, 160);
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });
}

function drawBarcode(g, sku, x, y, w, h) {
  const bits = (window.dpBarcode && window.dpBarcode.bits(sku)) || "";
  if (!bits) return;
  const m = w / bits.length;
  g.fillStyle = INK;
  [...bits].forEach((b, i) => b === "1" && g.fillRect(x + i * m, y, Math.ceil(m), h - 26));
  g.font = `400 30px ${MONO}`;
  g.fillText(sku, x + w / 2, y + h + 2);
}

let shadowTex;
function shadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(0,0,0,0.45)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return (shadowTex = new THREE.CanvasTexture(c));
}

function makeShelf(width, y, items, perRow, gap) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xefe3cf, roughness: 0.55, metalness: 0.05 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 1.5), wood);
  board.position.set(0, y - 0.06, -0.1);
  g.add(board);

  // Riel de precios al frente, como en el supermercado
  const c = document.createElement("canvas");
  c.width = 256 * Math.max(perRow, items.length);
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c9a15b";
  ctx.fillRect(0, 0, c.width, c.height);
  items.forEach((p, i) => {
    const cx = (i + 0.5) * (c.width / items.length);
    ctx.fillStyle = PAPER;
    ctx.fillRect(cx - 108, 10, 216, 76);
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.font = `700 20px ${MONO}`;
    ctx.fillText(p.nombre.toUpperCase().slice(0, 16), cx, 40);
    ctx.font = `400 18px ${MONO}`;
    ctx.fillText(p.precio || "CONSULTAR", cx, 70);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const rail = new THREE.Mesh(
    new THREE.PlaneGeometry(items.length * gap, 0.3),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
  );
  rail.position.set(0, y - 0.2, 0.66);
  g.add(rail);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xb48a4f, metalness: 0.6, roughness: 0.35 }));
  lip.position.set(0, y - 0.2, 0.63);
  g.add(lip);
  return g;
}
