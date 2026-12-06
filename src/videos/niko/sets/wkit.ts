// COPY for the Niko born-lore sets (2026-11-19), imports re-pointed to engine_bornlore. Source: src/videos/rocket/wkit.ts.
// V-2 ride world kit (2026-11-18): the textures, painted surfaces and props every set of this short shares. Real refs:
// out/rocket/realrefs/SOURCES.md. Surfaces = the user's Poly Haven sets (public/rocket/tex, copied from "textures and Models/
// polyhaven_ghost"; public/bell/tex) + canvas-painted period surfaces (London stock brick, German stucco, lead roofing,
// slate). World geometry goes through the engine Batch (two-tone Lambert, the engine ink pass); metal/glass/emissive props
// are MeshStandard / MeshBasic meshes. Every geometry gets world-space UVs in metres (wuv), so textures never stretch.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Batch, lam } from "../../../engine_bornlore/build";
import { rng } from "../../../engine_bornlore/paint";

type V3 = [number, number, number];
// ---------------- textures ----------------
const ROCKET = ["farm_furrows", "gravel_road", "coast_sand_01", "brown_mud_02", "roof_tiles", "weathered_planks", "rock_face", "aerial_mud_1"];
const BELL = ["ph_corrugated_iron", "ph_dark_wood", "ph_metal_plate", "ph_old_planks_02", "ph_peeling_painted_wall", "ph_plastered_wall_04", "ph_raw_plank_wall", "ph_raked_dirt", "ph_brown_planks_05"];
const BELL1 = ["rust_diff", "rust_nor", "metal_diff", "metal_nor", "hessian_diff", "hessian_nor", "linen_diff", "wool_diff", "leather_diff", "leather_nor"];
const IMG: Record<string, HTMLImageElement> = {};
const TEX: Record<string, THREE.Texture> = {};
let ready: Promise<void> | null = null;
const files = () => [
  ...ROCKET.flatMap((n) => ["diff", "nor"].map((k) => [`${n}_${k}`, `rocket/tex/${n}_${k}.jpg`])),
  ...BELL.flatMap((n) => ["diff", "nor"].map((k) => [`${n}_${k}`, `bell/tex/${n}_${k}.jpg`])),
  ...BELL1.map((n) => [n, `bell/tex/${n}.jpg`]),
];
export const loadWorldTex = () => ready ??= Promise.all(files().map(([n, f]) => new Promise<void>((ok, bad) => {
  const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => bad(new Error("rocket world tex " + f)); im.src = staticFile(f);
}))).then(() => {
  for (const n of Object.keys(IMG)) { const t = new THREE.Texture(IMG[n]); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (/diff/.test(n)) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; }
});
/** a texture by name with its own repeat (UVs are metres: repeat = 1 / tile size) */
export const tx = (n: string, rx = 1, ry = rx) => { const t = TEX[n].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
export const img = (n: string) => IMG[n];

// ---------------- materials ----------------
/** two-tone world material from a Poly Haven set: tile = metres per texture repeat */
export const pbr = (key: string, base: string, tile: number, color = "#ffffff", nor = 1) => lam(key, () => ({
  map: tx(base + "_diff", 1 / tile), normalMap: nor > 0 && TEX[base + "_nor"] ? tx(base + "_nor", 1 / tile) : null, normalScale: new THREE.Vector2(nor, nor), color }));
/** two-tone world material from a painted canvas (tile metres) */
export const paintM = (key: string, t: THREE.Texture, tile: number, color = "#ffffff", n?: THREE.Texture, nk = 1) => lam(key, () => {
  const m = t.clone(); m.repeat.set(1 / tile, 1 / tile); m.needsUpdate = true;
  const nn = n ? n.clone() : null; if (nn) { nn.repeat.copy(m.repeat); nn.needsUpdate = true; }
  return { map: m, normalMap: nn, normalScale: new THREE.Vector2(nk, nk), color };
});
export const flat = (key: string, color: string) => lam(key, () => ({ color }));
const SM: Record<string, THREE.Material> = {};
/** a cached MeshStandard / any material (metal, glass, lamps) */
export const sm = <T extends THREE.Material>(key: string, mk: () => T): T => (SM[key] ??= Object.assign(mk(), { name: key })) as T;
export const std = (key: string, o: THREE.MeshStandardMaterialParameters) => sm(key, () => new THREE.MeshStandardMaterial(o));
/** self-lit (fire, lamps, glow): not tone-mapped so bloom catches it */
export const glow = (key: string, c: string, k = 1, opacity = 1, add = false) => sm(key, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false,
  transparent: opacity < 1 || add, opacity, depthWrite: !(opacity < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !add }));

// ---------------- canvas painting ----------------
export const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 1) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, rng(seed)); return c;
};
export const ctx2tex = (c: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** a normal map from a height canvas (luminance = height), Sobel, strength k */
export const nrm = (h: HTMLCanvasElement, k = 2) => {
  const w = h.width, H = h.height, src = h.getContext("2d")!.getImageData(0, 0, w, H).data;
  const out = canvas(w, H, () => {}), g = out.getContext("2d")!, im = g.createImageData(w, H);
  const L = (x: number, y: number) => src[(((y + H) % H) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const dx = (L(x + 1, y) - L(x - 1, y)) * k, dy = (L(x, y + 1) - L(x, y - 1)) * k, n = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    im.data[i] = 128 + (-dx / n) * 127; im.data[i + 1] = 128 + (dy / n) * 127; im.data[i + 2] = 128 + (1 / n) * 127; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return ctx2tex(out, false);
};
const CACHE: Record<string, { t: THREE.Texture; n: THREE.Texture }> = {};
/** bricks: Flemish bond (headers + stretchers alternating), per-brick hue/value jitter, recessed mortar, soot streaks.
 *  One canvas = 2 m x 2 m of wall. kinds: london (yellow stock, sooted), red (German / Kent red brick) */
export const brickTex = (kind: "london" | "red" | "dark") => CACHE["brick" + kind] ??= (() => {
  const W = 1024, bh = W / 2 / 13.3, cols = kind === "london" ? ["#c9b48a", "#bba47a", "#d2bf98", "#a8946c", "#c2a37a", "#8e7f66"] : kind === "red" ? ["#a8513a", "#9a4632", "#b45c42", "#8a3e2c", "#a46048", "#7a3a2c"] : ["#5a4038", "#4c3630", "#66483e", "#3e2e2a"];
  const mortar = kind === "london" ? "#b8ad98" : kind === "red" ? "#c4b8a4" : "#8a8076";
  const h = canvas(W, W, (g) => { g.fillStyle = "#606060"; g.fillRect(0, 0, W, W); });
  const hg = h.getContext("2d")!;
  const c = canvas(W, W, (g, r) => {
    g.fillStyle = mortar; g.fillRect(0, 0, W, W);
    const L = W / 9, Hd = L / 2, gap = 6;
    for (let row = 0, y = 0; y < W; row++, y += bh) {
      let x = -(row % 2) * (Hd / 2 + gap / 2); let k = 0;
      while (x < W) { const w = (k + row) % 2 ? Hd : L; const col = cols[Math.floor(r() * cols.length)];
        g.fillStyle = col; g.fillRect(x + gap / 2, y + gap / 2, w - gap, bh - gap);
        g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,240,220"},${0.05 + r() * 0.08})`; g.fillRect(x + gap / 2, y + gap / 2, w - gap, bh - gap);
        for (let s = 0; s < 6; s++) { g.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.08})`; g.fillRect(x + gap / 2 + r() * (w - gap), y + gap / 2 + r() * (bh - gap), 2 + r() * 6, 1 + r() * 3); }
        hg.fillStyle = `rgb(${170 + r() * 50},0,0)`; hg.fillRect(x + gap / 2 + 1, y + gap / 2 + 1, w - gap - 2, bh - gap - 2);
        x += w; k++; }
    }
    if (kind === "london") for (let s = 0; s < 22; s++) { const x = r() * W, w = 20 + r() * 90, gr = g.createLinearGradient(0, 0, 0, W);
      gr.addColorStop(0, "rgba(30,26,24,0.0)"); gr.addColorStop(0.3 + r() * 0.4, `rgba(30,26,24,${0.18 + r() * 0.2})`); gr.addColorStop(1, "rgba(30,26,24,0.05)"); g.fillStyle = gr; g.fillRect(x, 0, w, W); }
  }, kind.length * 7);
  return { t: ctx2tex(c), n: nrm(h, 3) };
})();
/** render / stucco: cream lime plaster with patches, crazing, rain streaks; one canvas = 3 m */
export const stuccoTex = (col: string, key: string) => CACHE["stucco" + key] ??= (() => {
  const W = 1024;
  const h = canvas(W, W, (g, r) => { g.fillStyle = "#808080"; g.fillRect(0, 0, W, W); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.04 + r() * 0.06})`; g.beginPath(); g.arc(r() * W, r() * W, 4 + r() * 40, 0, 7); g.fill(); } }, 3);
  const c = canvas(W, W, (g, r) => {
    g.fillStyle = col; g.fillRect(0, 0, W, W);
    g.globalAlpha = 0.35; g.globalCompositeOperation = "multiply"; g.drawImage(IMG.ph_plastered_wall_04_diff, 0, 0, W, W); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < 0.6 ? "60,50,44" : "255,248,236"},${0.04 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * W, r() * W, 30 + r() * 140, 20 + r() * 90, r() * 3, 0, 7); g.fill(); }
    for (let s = 0; s < 16; s++) { const x = r() * W, gr = g.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, "rgba(50,44,40,0.14)"); gr.addColorStop(1, "rgba(50,44,40,0)"); g.fillStyle = gr; g.fillRect(x, 0, 6 + r() * 30, W * (0.3 + r() * 0.7)); }
  }, key.length * 13);
  return { t: ctx2tex(c), n: nrm(h, 1.2) };
})();
/** lead roofing: grey sheets with wood-cored rolls every 0.6 m (the bumps), white oxide bloom, dark drips; one canvas = 2.4 m */
export const leadTex = () => CACHE.lead ??= (() => {
  const W = 1024, step = W / 4;
  const h = canvas(W, W, (g) => { g.fillStyle = "#606060"; g.fillRect(0, 0, W, W); for (let x = 0; x < W; x += step) { const gr = g.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, "#606060"); gr.addColorStop(0.5, "#f0f0f0"); gr.addColorStop(1, "#606060"); g.fillStyle = gr; g.fillRect(x - 14, 0, 28, W); } g.fillStyle = "#4a4a4a"; for (let y = 0; y < W; y += W / 2) g.fillRect(0, y, W, 4); });
  const c = canvas(W, W, (g, r) => {
    g.fillStyle = "#7d8288"; g.fillRect(0, 0, W, W);
    g.globalAlpha = 0.5; g.globalCompositeOperation = "multiply"; g.drawImage(IMG.ph_metal_plate_diff, 0, 0, W, W); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "225,228,226" : "52,54,60"},${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * W, r() * W, 40 + r() * 140, 20 + r() * 80, r() * 3, 0, 7); g.fill(); }
    for (let x = 0; x < W; x += step) { g.fillStyle = "rgba(210,214,216,0.5)"; g.fillRect(x - 4, 0, 6, W); g.fillStyle = "rgba(40,42,48,0.5)"; g.fillRect(x + 6, 0, 5, W); }
  }, 17);
  return { t: ctx2tex(c), n: nrm(h, 2.5) };
})();
/** Welsh slate: purple-grey courses, staggered, ragged lower edges; one canvas = 2 m */
export const slateTex = () => CACHE.slate ??= (() => {
  const W = 1024, ch = W / 9, sw = W / 6;
  const h = canvas(W, W, (g) => { g.fillStyle = "#505050"; g.fillRect(0, 0, W, W); });
  const hg = h.getContext("2d")!;
  const c = canvas(W, W, (g, r) => {
    g.fillStyle = "#3c3e48"; g.fillRect(0, 0, W, W);
    for (let row = 0; row < 9; row++) for (let k = -1; k < 7; k++) { const x = k * sw + (row % 2) * sw / 2, y = row * ch;
      g.fillStyle = ["#5a5c6c", "#4e5262", "#62606e", "#565a66", "#4a4c5a"][Math.floor(r() * 5)]; g.fillRect(x + 2, y, sw - 4, ch - 3);
      const gr = g.createLinearGradient(0, y, 0, y + ch); gr.addColorStop(0, "rgba(0,0,0,0.25)"); gr.addColorStop(0.3, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(255,255,255,0.08)"); g.fillStyle = gr; g.fillRect(x + 2, y, sw - 4, ch - 3);
      const gh = hg.createLinearGradient(0, y, 0, y + ch); gh.addColorStop(0, "#404040"); gh.addColorStop(1, "#d0d0d0"); hg.fillStyle = gh; hg.fillRect(x + 2, y, sw - 4, ch - 3); }
  }, 23);
  return { t: ctx2tex(c), n: nrm(h, 3) };
})();
/** sandbag hessian: coarse weave + a seam + stains (the bell hessian scan multiplied) */
export const sackTex = () => CACHE.sack ??= (() => {
  const c = canvas(512, 512, (g, r) => { g.fillStyle = "#b8a07a"; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = "multiply"; g.drawImage(IMG.hessian_diff, 0, 0, 512, 512); g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(70,54,36,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 40, r() * 3, 0, 7); g.fill(); } }, 5);
  return { t: ctx2tex(c), n: TEX.hessian_nor };
})();
/** a painted sign board (hand lettering on boards, a border) */
export const signTex = (lines: string[], bg: string, fg: string, w = 512, h = 256, font = "bold 64px Georgia") => ctx2tex(canvas(w, h, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.35; g.globalCompositeOperation = "multiply"; g.drawImage(IMG.ph_old_planks_02_diff, 0, 0, w, h); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * parseInt(font.match(/(\d+)px/)![1]) * 1.15));
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.15})`; g.fillRect(r() * w, r() * h, 2 + r() * 20, 1 + r() * 4); }
}, lines.join().length));

// ---------------- geometry helpers ----------------
export const at = (x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0, s: number | V3 = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ")), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
/** world-space UVs (metres) by each triangle's dominant normal axis, after the geometry is placed */
export const wuv = (geo: THREE.BufferGeometry) => {
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(c, b).cross(a.clone().sub(b)).normalize(); const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) { const v = [a, b, c][k];
      if (ay >= ax && ay >= az) { uv[(i + k) * 2] = v.x; uv[(i + k) * 2 + 1] = v.z; }
      else if (ax >= az) { uv[(i + k) * 2] = v.z; uv[(i + k) * 2 + 1] = v.y; }
      else { uv[(i + k) * 2] = v.x; uv[(i + k) * 2 + 1] = v.y; } }
  }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g;
};
/** place a geometry (matrix) and add it to the batch with world UVs */
export const put = (b: Batch, geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4, keepUV = false) => {
  const g = geo.clone(); if (m) g.applyMatrix4(m); b.add(keepUV ? g : wuv(g), mat);
};
export const box = (b: Batch, mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m?: THREE.Matrix4) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); put(b, g, mat, m);
};
/** a beam between two points (square section s) */
export const beam = (b: Batch, mat: THREE.Material, p: V3, q: V3, s = 0.15, s2 = s) => {
  const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), L = A.distanceTo(B);
  const g = new THREE.BoxGeometry(s, L, s2).translate(0, L / 2, 0); const m = new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new THREE.Vector3(1, 1, 1));
  put(b, g, mat, m);
};
export const rod = (b: Batch, mat: THREE.Material, p: V3, q: V3, r = 0.05, n = 8) => {
  const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), L = A.distanceTo(B);
  const g = new THREE.CylinderGeometry(r, r, L, n).translate(0, L / 2, 0); const m = new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new THREE.Vector3(1, 1, 1));
  put(b, g, mat, m);
};
/** a lumpy rock / rubble / earth blob (displaced icosphere), radii rx ry rz */
export const lump = (seed: number, rx: number, ry: number, rz: number, detail = 2, rough = 0.28) => {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, r = rng(seed), ph = [r() * 9, r() * 9, r() * 9];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + rough * (Math.sin(x * 3.1 + ph[0]) * Math.sin(y * 2.7 + ph[1]) * Math.sin(z * 3.3 + ph[2]) + 0.5 * Math.sin(x * 7 + y * 5 + ph[2]) * 0.5);
    p.setXYZ(i, x * rx * k, Math.max(y, -0.15) * ry * k, z * rz * k); }
  g.computeVertexNormals(); return g;
};
/** instanced copies (many identical props): one InstancedMesh, shadows on */
export const inst = (R: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, ms: THREE.Matrix4[], name = "rkInst", cast = true) => {
  const im = new THREE.InstancedMesh(geo, mat, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true;
  im.castShadow = cast; im.receiveShadow = true; im.name = name; im.computeBoundingSphere(); R.add(im); return im;
};

// ---------------- shared materials ----------------
export const MAT = {
  sandbag: () => paintM("rkSandbag", sackTex().t, 0.9, "#ffffff", sackTex().n, 0.8),
  steel: () => std("rkSteel", { color: "#6e737a", metalness: 0.75, roughness: 0.42, map: tx("metal_diff", 0.5), normalMap: tx("metal_nor", 0.5), normalScale: new THREE.Vector2(0.4, 0.4) }),
  rust: () => std("rkRust", { color: "#a07858", metalness: 0.4, roughness: 0.75, map: tx("rust_diff", 0.5), normalMap: tx("rust_nor", 0.5) }),
  black: () => std("rkBlackSteel", { color: "#2a2b30", metalness: 0.6, roughness: 0.45, map: tx("metal_diff", 0.6) }),
  rubber: () => std("rkTyre", { color: "#24242a", roughness: 0.82, metalness: 0 }),
  glass: () => std("rkGlass", { color: "#2a3440", metalness: 0.6, roughness: 0.08 }),
  chrome: () => std("rkChrome", { color: "#c8ccd0", metalness: 0.95, roughness: 0.18 }),
  wood: () => pbr("rkWood", "weathered_planks", 1.6, "#d8c4a8"),
  darkWood: () => pbr("rkDarkWood", "ph_dark_wood", 1.2, "#c8b098"),
  crate: () => pbr("rkCrate", "ph_brown_planks_05", 0.9, "#e0c8a0"),
  /** German 1944 dunkelgelb vehicle paint (sand yellow) with olive + brown hard-edged camo (canvas) */
  dunkel: () => std("rkDunkelgelb", { roughness: 0.72, metalness: 0.15, normalMap: tx("metal_nor", 0.6), normalScale: new THREE.Vector2(0.25, 0.25), map: ctx2tex(canvas(1024, 1024, (g, r) => {
    g.fillStyle = "#b39a5f"; g.fillRect(0, 0, 1024, 1024);
    const blot = (c: string, n: number, s: number) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const x = r() * 1024, y = r() * 1024; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + r() * 0.5, rr = s * (0.5 + r()); k ? g.lineTo(x + Math.cos(a) * rr * 1.8, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr * 1.8, y + Math.sin(a) * rr); } g.closePath(); g.fill(); } };
    blot("#5a6234", 22, 60); blot("#6e4a30", 12, 44);
    g.globalAlpha = 0.3; g.globalCompositeOperation = "multiply"; g.drawImage(IMG.metal_diff, 0, 0, 1024, 1024); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "80,66,50" : "200,190,160"},0.4)`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 1 + r() * 3); } // chips + mud
  }, 31)) }),
  canvas: () => std("rkCanvasTilt", { color: "#8c8462", roughness: 0.95, map: tx("linen_diff", 0.5), side: THREE.DoubleSide }),
  lox: () => std("rkLox", { color: "#e8ecee", roughness: 0.6, metalness: 0.1, map: tx("ph_metal_plate_diff", 0.4) }),
};

// ---------------- shared props ----------------
/** one sandbag: a pillow (rounded box, squashed, tied ends) */
export const SANDBAG = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= (() => {
  const q = new THREE.SphereGeometry(1, 14, 8); const p = q.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const sq = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
    p.setXYZ(i, sq(x, 0.45) * 0.34, sq(y, 0.7) * 0.085 + 0.085, sq(z, 0.4) * 0.2); }
  q.computeVertexNormals(); return q; })(); })();
/** a sandbag wall along a polyline: courses of bags in running bond, each slightly turned and squashed */
export const sandbagWall = (b: Batch, pts: [number, number][], y0: number, courses: number, seed: number) => {
  const r = rng(seed), mat = MAT.sandbag();
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax), n = Math.max(1, Math.round(L / 0.62));
    for (let c = 0; c < courses; c++) for (let k = 0; k < n; k++) { const t = (k + 0.5 + (c % 2) * 0.5) / n; if (t > 1) continue;
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t, w = 1 - c * 0.06;
      for (const side of [-1, 1]) put(b, SANDBAG(), mat, at(x - Math.sin(yaw) * 0 + side * Math.sin(yaw) * 0.19 * w, y0 + c * 0.155, z + side * Math.cos(yaw) * 0.19 * w, yaw + (r() - 0.5) * 0.18, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06, [1 + (r() - 0.5) * 0.1, 0.9 + r() * 0.2, 1]), true); }
  }
};
/** a 200 l oil drum (rolled ribs, bung caps), colour per fuel */
export const drum = (b: Batch, x: number, y: number, z: number, col: string, lie = 0, yaw = 0) => {
  const m = std("rkDrum" + col, { color: col, roughness: 0.55, metalness: 0.35, map: tx("rust_diff", 0.8), normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.3, 0.3) });
  const M = at(x, y + (lie ? 0.29 : 0), z, yaw, 0, lie ? Math.PI / 2 : 0);
  const prof: [number, number][] = [[0, 0], [0.28, 0], [0.29, 0.02], [0.29, 0.28], [0.3, 0.3], [0.29, 0.32], [0.29, 0.58], [0.3, 0.6], [0.29, 0.62], [0.29, 0.86], [0.28, 0.88], [0, 0.88]];
  const g = new THREE.LatheGeometry(prof.map(([a, c]) => new THREE.Vector2(a, c)), 24).translate(0, lie ? -0.44 : 0, 0);
  const mesh = new THREE.Mesh(g.applyMatrix4(M), m); mesh.castShadow = mesh.receiveShadow = true; return mesh;
};
/** a jerrycan (pressed ribs, triple handle) */
export const jerry = (b: Batch, x: number, y: number, z: number, yaw: number, col = "#4e5634") => {
  const m = std("rkJerry" + col, { color: col, roughness: 0.6, metalness: 0.3, normalMap: tx("metal_nor", 2), normalScale: new THREE.Vector2(0.3, 0.3) });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.47, 0.345).translate(0, 0.235, 0), m); g.add(body);
  for (const s of [-1, 1]) { const x2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.3, 0.25).translate(s * 0.085, 0.22, 0), m); x2.rotation.x = 0.0; g.add(x2); }
  for (const z2 of [-0.07, 0, 0.07]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.03).translate(0, 0.5, z2), m));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.015, 0.2).translate(0, 0.53, 0), m));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 10).translate(0, 0.49, 0.13), m));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.receiveShadow = true; } }); return g;
};
/** a stencilled wooden ammo / parts crate with rope handles */
export const crate = (b: Batch, x: number, y: number, z: number, yaw: number, w = 1.2, h = 0.6, d = 0.6) => {
  const m = at(x, y, z, yaw), c = MAT.crate(), dk = MAT.darkWood();
  put(b, new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), c, m);
  for (const s of [-1, 1]) { put(b, new THREE.BoxGeometry(0.06, h + 0.01, d + 0.03).translate(s * (w / 2 - 0.05), h / 2, 0), dk, m); put(b, new THREE.BoxGeometry(w + 0.01, 0.06, d + 0.03).translate(0, s > 0 ? h - 0.04 : 0.04, 0), dk, m); }
};
/** a road wheel: tyre (torus + tread blocks) + steel disc + hub; axis along x */
export const wheel = (R: THREE.Object3D, x: number, y: number, z: number, r: number, w: number, yaw = 0, col = "#5a5a48") => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw;
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 28).rotateZ(Math.PI / 2), MAT.rubber()); g.add(tyre);
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; const t = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.04, r * 0.18), MAT.rubber()); t.position.set(0, Math.cos(a) * r, Math.sin(a) * r); t.rotation.x = -a; g.add(t); }
  const rim = std("rkRim" + col, { color: col, roughness: 0.5, metalness: 0.4 });
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.02, 24).rotateZ(Math.PI / 2), rim); d.position.x = s * (w / 2 + 0.005); g.add(d);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.24, 0.08, 16).rotateZ(Math.PI / 2), rim); hub.position.x = s * (w / 2 + 0.04); g.add(hub);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, n = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 6).rotateZ(Math.PI / 2), MAT.black()); n.position.set(s * (w / 2 + 0.07), Math.cos(a) * r * 0.14, Math.sin(a) * r * 0.14); g.add(n); } }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); R.add(g); return g;
};
/** a Scots pine (the Dutch / Peenemunde launch woods): grey-brown flaky lower trunk, orange upper trunk, a few bare
 *  branch stubs, a high flat crown of 4-7 dark blue-green clumps on crooked limbs */
export const pine = (b: Batch, x: number, z: number, h: number, seed: number, y = 0, lean = 0) => {
  const r = rng(seed), bark = pbr("rkPineBark", "rock_face", 1.4, "#8a7462"), barkUp = pbr("rkPineBarkUp", "rock_face", 0.9, "#c8906a"), crown = [needleM(0), needleM(1), needleM(2)];
  const tr = h * 0.018 + 0.12, la = r() * 6.28, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean;
  const seg = 5; let px = x, pz = z;
  for (let s = 0; s < seg; s++) { const y0 = y + (s / seg) * h * 0.86, y1 = y + ((s + 1) / seg) * h * 0.86, r0 = tr * (1 - s / seg * 0.6), r1 = tr * (1 - (s + 1) / seg * 0.6);
    const nx = x + lx * (s + 1) + (r() - 0.5) * 0.25, nz = z + lz * (s + 1) + (r() - 0.5) * 0.25;
    const A = new THREE.Vector3(px, y0, pz), B = new THREE.Vector3(nx, y1, nz), L = A.distanceTo(B);
    const g = new THREE.CylinderGeometry(r1, r0, L, 9, 1).translate(0, L / 2, 0);
    put(b, g, s < 2 ? bark : barkUp, new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new THREE.Vector3(1, 1, 1)));
    px = nx; pz = nz; }
  const tx2 = px, tz2 = pz, top = y + h * 0.86;
  for (let k = 0; k < 3; k++) { const a = r() * 6.28, yy = y + h * (0.3 + r() * 0.25); rod(b, barkUp, [x + lx * 2, yy, z + lz * 2], [x + lx * 2 + Math.cos(a) * 0.8, yy - 0.2, z + lz * 2 + Math.sin(a) * 0.8], 0.04, 5); }
  const n = 8 + Math.floor(r() * 5);
  for (let k = 0; k < n; k++) { const u = k / (n - 1), a = k * 2.4 + r() * 0.6, d = k === 0 ? 0 : (0.5 + 1.9 * u) * (0.8 + r() * 0.4), yy = top + h * 0.1 - h * 0.34 * u; /* a conifer silhouette: small clumps at the top, wider tiers down the upper third */
    const cx = tx2 + Math.cos(a) * d, cz = tz2 + Math.sin(a) * d;
    if (k) rod(b, barkUp, [tx2, yy - 0.8, tz2], [cx, yy, cz], 0.07, 5);
    const s = (0.6 + 0.9 * u) * (0.85 + r() * 0.3); put(b, lump(seed * 31 + k, s * 1.4, s * 0.75, s * 1.3, 2, 0.45), crown[(k + seed) % 3], at(cx, yy, cz, r() * 6)); }
};
/** pine foliage: painted needle tufts (dark blue-green with lighter sunlit tips), world-UV tiled every 1.6 m */
export const needleM = (k: number) => lam("rkNeedle" + k, () => { const t = ctx2tex(canvas(512, 512, (g, r) => {
  g.fillStyle = ["#3a5a32", "#44663a", "#33532e"][k]; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.28, n = 9 + Math.floor(r() * 8), L = 18 + r() * 26;
    for (let j = 0; j < n; j++) { const b2 = a + (j / n - 0.5) * 1.6; g.strokeStyle = r() < 0.35 ? "#7a9a5a" : r() < 0.6 ? "#4f6e46" : "#253a2a"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b2) * L, y + Math.sin(b2) * L); g.stroke(); } }
}, 50 + k)); t.repeat.set(1 / 1.6, 1 / 1.6); return { map: t }; });
/** a camouflage net on poles over a vehicle spot: a sagging net with hessian scrim tufts */
export const camoNet = (R: THREE.Object3D, b: Batch, x: number, z: number, w: number, d: number, h: number, yaw: number, seed: number) => {
  const r = rng(seed), M = at(x, 0, z, yaw), NX = 18, NZ = 14, g = new THREE.PlaneGeometry(w, d, NX, NZ).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getZ(i) / (d / 2); p.setY(i, h - 0.9 * (1 - Math.max(Math.abs(u), Math.abs(v)) ** 2) * 0.0 - 0.6 * Math.cos(u * 2.4) * Math.cos(v * 2.2) * 0.5 + (r() - 0.5) * 0.15 - (Math.abs(u) > 0.9 || Math.abs(v) > 0.9 ? h * 0.42 : 0)); }
  g.computeVertexNormals(); g.applyMatrix4(M);
  const netM = sm("rkNet", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, side: THREE.DoubleSide, alphaTest: 0.45, map: ctx2tex(canvas(512, 512, (c, rr) => {
    c.clearRect(0, 0, 512, 512); c.strokeStyle = "#5a5640"; c.lineWidth = 3; for (let k = 0; k <= 512; k += 48) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 512); c.stroke(); c.beginPath(); c.moveTo(0, k); c.lineTo(512, k); c.stroke(); }
    for (let k = 0; k < 190; k++) { c.fillStyle = ["#7d8a4a", "#8e8450", "#6a7242", "#a09060", "#5e6640"][Math.floor(rr() * 5)]; c.save(); c.translate(rr() * 512, rr() * 512); c.rotate(rr() * 3); c.fillRect(-14, -5, 28 + rr() * 20, 8 + rr() * 8); c.restore(); }
  }, 41)) }));
  const tex = (netM as THREE.MeshStandardMaterial).map!; tex.repeat.set(w / 4, d / 4);
  const mesh = new THREE.Mesh(g, netM); mesh.castShadow = true; mesh.receiveShadow = true; R.add(mesh);
  for (const [u, v] of [[-0.42, -0.4], [0.42, -0.4], [-0.42, 0.4], [0.42, 0.4], [0, 0]]) { const q = new THREE.Vector3(u * w, 0, v * d).applyMatrix4(M); rod(b, MAT.wood(), [q.x, 0, q.z], [q.x, h - 0.25, q.z], 0.05, 6); }
};
/** a timber telegraph pole with cross-arms + insulators */
export const telePole = (b: Batch, x: number, z: number, h = 7.5, yaw = 0) => {
  const w = MAT.darkWood(), ins = flat("rkInsul", "#e8e4dc");
  rod(b, w, [x, 0, z], [x, h, z], 0.12, 8);
  for (const y of [h - 0.4, h - 1.0]) { const m = at(x, y, z, yaw); put(b, new THREE.BoxGeometry(1.6, 0.1, 0.1), w, m); for (const u of [-0.7, -0.35, 0.35, 0.7]) put(b, new THREE.CylinderGeometry(0.03, 0.045, 0.14, 8).translate(u, 0.12, 0), ins, m); }
};
/** a cloud card ring (day palette) round a centre, for sets away from the engine's own cloud ring (it sits at the origin) */
export const cloudCards = (R: THREE.Object3D, cx: number, cz: number, n: number, d: number, y: number, tex: (k: number) => THREE.Texture, seed: number) => {
  const r = rng(seed), out: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r(), dd = d * (0.85 + r() * 0.3), w = 120 + r() * 120;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(i % 4), transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.1, 1.1, 1.1) }));
    m.position.set(cx + Math.cos(a) * dd, y + r() * 120, cz + Math.sin(a) * dd); m.scale.set(w, w / 2, 1); m.renderOrder = -0.8; m.userData.cloud = true; R.add(m); out.push(m); }
  return out;
};
