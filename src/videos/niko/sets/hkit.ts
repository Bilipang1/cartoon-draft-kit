// COPY for the Niko born-lore sets (2026-11-19), imports re-pointed to engine_bornlore. Source: src/videos/heist/hkit.ts.
// Heist world kit (2026-11-18): the heist's own surfaces + the downtown-LA street furniture every set shares. Refs:
// out/heist/realrefs/SOURCES.md "World refs". Builds on the V-2 world kit (rocket/wkit.ts: Poly Haven sets, painted
// surfaces, geometry helpers) and adds the user's Poly Haven sets copied to public/heist/tex (asphalt, pavement, concrete
// tile, floor tiles, plaster, rusty metal, metal plate, carpet; 1k copies of the 2k zips in "textures and Models").
import * as THREE from "three";
import { staticFile } from "remotion";
import { Batch, lam } from "../../../engine_bornlore/build";
import { rng } from "../../../engine_bornlore/paint";
import { put, box, rod, at, std, sm, glow, canvas, ctx2tex, tx, img, MAT } from "./wkit";

type V3 = [number, number, number];
const SETS = ["asphalt_01", "pavement_02", "herringbone_concrete_tile", "large_floor_tiles_02", "plastered_wall", "rusty_metal_04", "metal_plate_02", "dirty_carpet"];
const IMG: Record<string, HTMLImageElement> = {};
const TEX: Record<string, THREE.Texture> = {};
let ready: Promise<void> | null = null;
export const loadHeistTex = () => ready ??= Promise.all(SETS.flatMap((n) => ["diff", "nor"].map((k) => `${n}_${k}`)).filter((n) => n !== "asphalt_01_nor").map((n) => new Promise<void>((ok, bad) => {
  const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => bad(new Error("heist tex " + n)); im.src = staticFile(`heist/tex/${n}.jpg`);
}))).then(() => {
  for (const n of Object.keys(IMG)) { const t = new THREE.Texture(IMG[n]); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (/diff/.test(n)) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; }
});
const htx = (n: string, rx = 1, ry = rx) => { const t = TEX[n].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
export const himg = (n: string) => IMG[n];
/** two-tone world material from a heist Poly Haven set (tile = metres per repeat) */
export const hpbr = (key: string, base: string, tile: number, color = "#ffffff", nor = 1) => lam(key, () => ({
  map: htx(base + "_diff", 1 / tile), normalMap: nor > 0 && TEX[base + "_nor"] ? htx(base + "_nor", 1 / tile) : null, normalScale: new THREE.Vector2(nor, nor), color }));
/** the heist's shared world materials (keys start "hs" so the GLOSS table never catches them by accident) */
export const HM = {
  asphalt: () => hpbr("hsAsphalt", "asphalt_01", 4, "#8a8c96"),
  walk: () => hpbr("hsWalk", "pavement_02", 2.4, "#d4cec4"),
  concrete: () => hpbr("hsConcrete", "herringbone_concrete_tile", 3, "#c8c2b8", 0.6),
  plaster: (c = "#e0d8cc") => hpbr("hsPlaster" + c, "plastered_wall", 2.5, c, 0.8),
  tiles: (c = "#d8d0c4") => hpbr("hsTiles" + c, "large_floor_tiles_02", 2.4, c),
  rust: (c = "#c8a890") => hpbr("hsRust" + c, "rusty_metal_04", 2, c),
  plate: (c = "#b8bcc4") => hpbr("hsPlate" + c, "metal_plate_02", 1.5, c, 0.7),
  carpet: (c = "#9a4a5a") => hpbr("hsCarpet" + c, "dirty_carpet", 1.6, c),
  /** grey granite (the depository): rock_face tinted cool, big blocks painted on top */
  granite: (c = "#b4b4b8") => lam("hsGranite" + c, () => ({ map: graniteTex(c), color: "#ffffff" })),
  kerb: () => lam("hsKerb", () => ({ color: "#c8c4bc" })),
  paint: (c: string) => lam("hsPaint" + c, () => ({ color: c })),
};
/** granite ashlar: 1.5 x 0.75 m blocks, crisp dark joints, speckle, a slight per-block tone (one canvas = 3 x 3 m) */
const graniteTex = (c: string) => { const t = ctx2tex(canvas(1024, 1024, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  g.globalAlpha = 0.35; g.globalCompositeOperation = "multiply"; g.drawImage(img("rock_face_diff"), 0, 0, 1024, 1024); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  const bw = 1024 / 2, bh = 1024 / 4;
  for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) { const x = k * bw + (row % 2) * bw / 2, y = row * bh; g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "40,40,50"},${0.04 + r() * 0.07})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(30,30,36,0.35)" : "rgba(255,255,255,0.3)"; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
  g.strokeStyle = "rgba(34,32,40,0.85)"; g.lineWidth = 5;
  for (let row = 0; row <= 4; row++) { g.beginPath(); g.moveTo(0, row * bh); g.lineTo(1024, row * bh); g.stroke(); }
  for (let row = 0; row < 4; row++) for (let k = 0; k < 3; k++) { const x = k * bw + (row % 2) * bw / 2; g.beginPath(); g.moveTo(x, row * bh); g.lineTo(x, row * bh + bh); g.stroke(); }
}, c.length * 7)); t.repeat.set(1 / 3, 1 / 3); return t; };

// ---------------- signs + neon ----------------
/** a flat sign face (unlit so a side sun never turns it grey: LESSONS readability) */
export const signFace = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, px = 1024) => sm("hsSign" + key, () => {
  const W = px, H = Math.round(px * h / w);
  return new THREE.MeshBasicMaterial({ map: ctx2tex(canvas(W, H, (g) => draw(g, W, H))), toneMapped: true });
});
/** neon tube text (self-lit, bloom), drawn as glowing strokes on a transparent card */
export const neon = (R: THREE.Object3D, txt: string, col: string, x: number, y: number, z: number, yaw: number, h = 0.6, font = "italic bold 150px 'Brush Script MT', cursive") => {
  const c = canvas(1024, 256, (g) => { g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = col; g.shadowBlur = 26; g.strokeStyle = col; g.lineWidth = 12; g.strokeText(txt, 512, 128); g.shadowBlur = 0; g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.strokeText(txt, 512, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * 4, h), new THREE.MeshBasicMaterial({ map: ctx2tex(c), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(2.2) }));
  m.position.set(x, y, z); m.rotation.y = yaw; m.renderOrder = 2; R.add(m); return m;
};

// ---------------- downtown street furniture (LA) ----------------
/** a Washingtonia fan palm: tall slim ringed trunk (slight S), a skirt of dead fronds, a crown of ~14 fan fronds */
export const palm = (R: THREE.Object3D, b: Batch, x: number, z: number, h: number, seed: number, y = 0) => {
  const r = rng(seed), lean = (r() - 0.5) * 0.08, lz = (r() - 0.5) * 0.08;
  const trunkM = lam("hsPalmTrunk", () => ({ map: palmBarkTex(), color: "#ffffff" }));
  const pts: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.24 - 0.09 * t + (i === 0 ? 0.06 : 0), t * h)); }
  const g = new THREE.LatheGeometry(pts, 10); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const yy = p.getY(i), t = yy / h; p.setX(i, p.getX(i) + lean * yy + Math.sin(t * 3) * 0.12 * t); p.setZ(i, p.getZ(i) + lz * yy); }
  g.computeVertexNormals(); put(b, g, trunkM, at(x, y, z), true);
  const top = new THREE.Vector3(x + lean * h + Math.sin(3) * 0.12, y + h, z + lz * h);
  // the dead skirt: hanging brown fronds round the top of the trunk
  const skirt = new THREE.CylinderGeometry(0.42, 0.2, 1.4, 12, 3, true).translate(0, -0.6, 0); const sp = skirt.attributes.position;
  for (let i = 0; i < sp.count; i++) { const a = Math.atan2(sp.getZ(i), sp.getX(i)); sp.setY(i, sp.getY(i) - 0.18 * Math.abs(Math.sin(a * 5 + seed))); }
  put(b, skirt, lam("hsPalmSkirt", () => ({ color: "#8a6e4c", side: THREE.DoubleSide })), at(top.x, top.y, top.z));
  // live fronds: a fan blade (pleated disc sector) on a long petiole, arching out and down
  const blade = FROND(); const fm = sm("hsFrond", () => new THREE.MeshLambertMaterial({ map: frondTex(), alphaTest: 0.4, side: THREE.DoubleSide }));
  const n = 14; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + r() * 0.3, droop = 0.15 + r() * 0.9;
    const m = new THREE.Mesh(blade, fm); m.position.copy(top); m.rotation.set(0, a, 0, "YXZ"); m.rotateX(-droop); m.scale.setScalar(0.9 + r() * 0.3); m.castShadow = false; R.add(m); }
};
const palmBarkTex = (() => { let t: THREE.Texture | null = null; return () => t ??= ctx2tex(canvas(256, 512, (g, r) => {
  g.fillStyle = "#9c8a72"; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 9) { g.fillStyle = `rgba(60,48,36,${0.35 + r() * 0.3})`; g.fillRect(0, y, 256, 2 + r() * 2); g.fillStyle = `rgba(220,200,170,${r() * 0.2})`; g.fillRect(0, y + 3, 256, 2); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(70,60,50,${r() * 0.3})`; g.fillRect(r() * 256, r() * 512, 1 + r() * 4, 1); } }, 77)); })();
const frondTex = () => ctx2tex(canvas(512, 512, (g, r) => {
  const cx = 256, cy = 500; for (let k = 0; k < 46; k++) { const a = -Math.PI * 0.92 + (k / 45) * Math.PI * 0.84, L = 380 + r() * 90, w = 9;
    g.strokeStyle = ["#4f7a3a", "#5c8a44", "#44703a", "#6a9a4c"][k % 4]; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5 - 20, cx + Math.cos(a) * L, cy + Math.sin(a) * L + 30 * Math.abs(Math.cos(a))); g.stroke(); }
}, 5));
const FROND = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= (() => {
  // petiole 1.3 m out along +z, then a 1.6 m fan blade facing up, curling down at the tips
  const q = new THREE.PlaneGeometry(1.8, 1.8, 8, 8).rotateX(-Math.PI / 2).translate(0, 0, 1.3 + 0.9); const p = q.attributes.position;
  for (let i = 0; i < p.count; i++) { const zz = p.getZ(i), xx = p.getX(i), t = (zz - 1.3) / 1.8; p.setY(i, -0.6 * t * t - 0.25 * xx * xx + 0.06 * Math.sin(xx * 14)); }
  q.computeVertexNormals(); const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), 1 - uv.getY(i));
  const stem = new THREE.CylinderGeometry(0.025, 0.035, 1.35, 5).rotateX(Math.PI / 2).translate(0, 0, 0.67);
  const s = stem.toNonIndexed(), qq = q.toNonIndexed(); const out = new THREE.BufferGeometry();
  const pos = [...(s.attributes.position.array as Float32Array), ...(qq.attributes.position.array as Float32Array)];
  const uvs = [...new Array(s.attributes.position.count * 2).fill(0.5), ...(qq.attributes.uv.array as Float32Array)];
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); out.computeVertexNormals(); return out; })(); })();

/** a cobra-head street light on a tapered grey pole (LA): arm toward the road (+x local), a lit lens at night */
export const streetLamp = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, lit: THREE.Object3D[]) => {
  const pole = MAT.steel(), M = at(x, 0, z, yaw);
  put(b, new THREE.CylinderGeometry(0.07, 0.13, 8.5, 10).translate(0, 4.25, 0), lam("hsPoleGrey", () => ({ color: "#9a9ea6" })), M);
  put(b, new THREE.CylinderGeometry(0.22, 0.26, 0.5, 10).translate(0, 0.25, 0), HM.concrete(), M);
  const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 8.3, 0), new THREE.Vector3(0.6, 8.75, 0), new THREE.Vector3(1.9, 8.9, 0)]);
  put(b, new THREE.TubeGeometry(arm, 12, 0.05, 6), lam("hsPoleGrey", () => ({ color: "#9a9ea6" })), M, true);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.6, 0.45, 0.8), std("hsLampHead", { color: "#8a8e96", metalness: 0.5, roughness: 0.4 }));
  head.applyMatrix4(M.clone().multiply(at(2.15, 8.88, 0))); head.castShadow = true; R.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16).rotateX(Math.PI / 2).scale(1.5, 1, 0.75), glow("hsSodium", "#ffb45a", 3));
  lens.applyMatrix4(M.clone().multiply(at(2.15, 8.86, 0))); R.add(lens); lit.push(lens);
  return new THREE.Vector3(2.15, 8.6, 0).applyMatrix4(M);
};
/** a mast-arm traffic signal (LA): a yellow 3-lens head on a long arm over the lanes + a pole head; red lit (the hack) */
export const trafficSignal = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, armL: number, state: "red" | "green" = "red") => {
  const M = at(x, 0, z, yaw), poleM = lam("hsSignalPole", () => ({ color: "#b0b4ba" }));
  put(b, new THREE.CylinderGeometry(0.12, 0.17, 6.5, 12).translate(0, 3.25, 0), poleM, M);
  put(b, new THREE.CylinderGeometry(0.06, 0.1, armL, 8).rotateZ(-Math.PI / 2).translate(armL / 2, 6.1, 0), poleM, M);
  const head = (hx: number, hy: number) => { const yel = std("hsSigYellow", { color: "#d8b02a", roughness: 0.5 }), blk = std("hsSigBlack", { color: "#1e1e22", roughness: 0.6 });
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.2, 0.3), yel)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.36, 0.04).translate(0, 0, -0.17), blk));
    ["red", "amber", "green"].forEach((c, i) => { const on = c === state; const lm = on ? glow("hsSig" + c, c === "red" ? "#ff3020" : c === "green" ? "#30ff90" : "#ffb020", 3.2) : std("hsSigOff" + c, { color: c === "red" ? "#4a1612" : c === "green" ? "#123a22" : "#4a3612", roughness: 0.3 });
      const L = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), lm); L.position.set(0, 0.36 - i * 0.36, 0.152); g.add(L);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 12, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0.36 - i * 0.36, 0.25), blk); g.add(visor); });
    g.position.set(hx, hy, 0); g.rotation.y = -Math.PI / 2; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; }); g.applyMatrix4(M); R.add(g); };
  head(armL * 0.55, 5.55); head(armL * 0.95, 5.55); head(0.25, 3.6);
  put(b, new THREE.BoxGeometry(0.9, 0.3, 0.04).translate(armL * 0.3, 6.45, 0), lam("hsStreetSign", () => ({ color: "#2e7a4a" })), M);
};
export const hydrant = (b: Batch, x: number, z: number) => {
  const m = lam("hsHydrant", () => ({ color: "#d8c23a" })), M = at(x, 0, z);
  put(b, new THREE.CylinderGeometry(0.13, 0.15, 0.62, 12).translate(0, 0.31, 0), m, M); put(b, new THREE.SphereGeometry(0.14, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.62, 0), m, M);
  put(b, new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8).rotateZ(Math.PI / 2).translate(0, 0.42, 0), m, M); put(b, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12).translate(0, 0.03, 0), m, M);
};
/** a newspaper vending box row (blue / red / yellow) */
export const newsBoxes = (R: THREE.Object3D, x: number, z: number, yaw: number) => {
  ["#2a5ea8", "#c23a2e", "#e0b830", "#2a8a5a"].forEach((c, i) => { const g = new THREE.Group(); const m = std("hsNews" + c, { color: c, roughness: 0.45, metalness: 0.2 });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.45).translate(0, 0.62, 0), m)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.02).translate(0, 0.72, 0.23), MAT.glass()));
    for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.04).translate(s * 0.2, 0.12, 0), m));
    g.position.set(x, 0, z); g.rotation.y = yaw; g.translateX((i - 1.5) * 0.56); g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.receiveShadow = true; } }); R.add(g); });
};
/** a bus bench with an ad back */
export const busBench = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, ad: string) => {
  const M = at(x, 0, z, yaw), c = HM.concrete();
  box(b, c, -1.1, 0.42, -0.25, 1.1, 0.5, 0.25, M); for (const s of [-1, 1]) box(b, c, s * 0.9 - 0.12, 0, -0.2, s * 0.9 + 0.12, 0.42, 0.2, M);
  box(b, c, -1.1, 0.5, -0.3, 1.1, 1.3, -0.22, M);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.72), signFace("bench" + ad, 2.1, 0.72, (g, W, H) => { g.fillStyle = "#1a4a8a"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffd23a"; g.font = `bold ${H * 0.42}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ad, W / 2, H / 2); }));
  f.applyMatrix4(M.clone().multiply(at(0, 0.92, -0.215))); R.add(f);
};
export const trashCan = (b: Batch, x: number, z: number) => { const M = at(x, 0, z); put(b, new THREE.CylinderGeometry(0.3, 0.27, 0.95, 14).translate(0, 0.48, 0), lam("hsBin", () => ({ color: "#3a5a4a" })), M); put(b, new THREE.CylinderGeometry(0.33, 0.33, 0.08, 14).translate(0, 0.98, 0), lam("hsBinLid", () => ({ color: "#2e3a34" })), M); };
/** a chain-link fence run with green privacy screen (the construction lot), posts every 3 m, top rail */
export const chainFence = (R: THREE.Object3D, b: Batch, a: [number, number], c: [number, number], h = 2.4, screen = true) => {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), yaw = Math.atan2(-(c[1] - a[1]), c[0] - a[0]), M = at(a[0], 0, a[1], yaw), post = lam("hsFencePost", () => ({ color: "#a8acb2" }));
  for (let s = 0; s <= L + 0.01; s += L / Math.max(1, Math.round(L / 3))) put(b, new THREE.CylinderGeometry(0.035, 0.035, h, 6).translate(s, h / 2, 0), post, M);
  put(b, new THREE.CylinderGeometry(0.025, 0.025, L, 6).rotateZ(Math.PI / 2).translate(L / 2, h - 0.05, 0), post, M);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(L, h - 0.1).translate(L / 2, (h - 0.1) / 2 + 0.05, 0), screen ? sm("hsFenceScreen", () => new THREE.MeshLambertMaterial({ color: "#3e6a52", side: THREE.DoubleSide, map: meshTex(true) })) : sm("hsFenceMesh", () => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: meshTex(false), transparent: true, alphaTest: 0.3 })));
  mesh.applyMatrix4(M); mesh.receiveShadow = true; R.add(mesh);
};
const meshTex = (screen: boolean) => { const t = ctx2tex(canvas(256, 256, (g) => { if (screen) { g.fillStyle = "#4a7a5e"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(20,40,30,0.4)"; g.lineWidth = 2; for (let i = 0; i < 256; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); } }
  else { g.strokeStyle = "#b8bcc2"; g.lineWidth = 6; for (let i = -256; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke(); } } }, 3)); t.repeat.set(screen ? 1 : 2, screen ? 1 : 2); return t; };
/** a traffic cone */
export const cone = (b: Batch, x: number, z: number) => { const M = at(x, 0, z); put(b, new THREE.ConeGeometry(0.17, 0.7, 12).translate(0, 0.39, 0), lam("hsCone", () => ({ color: "#ff6a1a" })), M); put(b, new THREE.BoxGeometry(0.42, 0.04, 0.42).translate(0, 0.02, 0), lam("hsConeBase", () => ({ color: "#2a2a2e" })), M); put(b, new THREE.CylinderGeometry(0.105, 0.125, 0.12, 12).translate(0, 0.5, 0), lam("hsConeStripe", () => ({ color: "#f2f2f2" })), M); };
/** a steel construction dumpster (roll-off), painted + rusty, debris heaped inside */
export const dumpster = (b: Batch, x: number, z: number, yaw: number, col = "#2a6aa8") => {
  const M = at(x, 0, z, yaw), m = HM.rust(col);
  box(b, m, -3, 0.15, -1.2, 3, 1.6, -1.1, M); box(b, m, -3, 0.15, 1.1, 3, 1.6, 1.2, M); box(b, m, -3.1, 0.15, -1.2, -3, 1.6, 1.2, M); box(b, m, 3, 0.15, -1.2, 3.1, 1.6, 1.2, M); box(b, m, -3, 0.1, -1.2, 3, 0.25, 1.2, M);
  for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) box(b, m, k * 1.2 - 0.06, 0.2, s * 1.2 - (s > 0 ? 0 : 0.08), k * 1.2 + 0.06, 1.6, s * 1.2 + (s > 0 ? 0.08 : 0), M);
  const r = rng(Math.floor(x * 13 + z)); for (let k = 0; k < 9; k++) put(b, new THREE.BoxGeometry(0.15 + r() * 0.3, 0.1, 1 + r() * 2).rotateY(r() * 3).rotateX((r() - 0.5) * 0.6), MAT.wood(), M.clone().multiply(at(-2.4 + r() * 4.8, 1.2 + r() * 0.5, -0.7 + r() * 1.4)));
};
/** a road surface strip with painted lane lines (white dashes, double yellow centre), crosswalk zebras */
export const lanePaint = (R: THREE.Object3D, x0: number, x1: number, zs: number[], dash: boolean, col: string, w = 0.15, y = 0.025) => {
  const m = sm("hsLine" + col, () => new THREE.MeshLambertMaterial({ color: col, polygonOffset: true, polygonOffsetFactor: -2 }));
  for (const z of zs) { if (!dash) { const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, w).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, z), m); q.receiveShadow = true; R.add(q); continue; }
    for (let x = x0; x < x1; x += 9) { const q = new THREE.Mesh(new THREE.PlaneGeometry(3, w).rotateX(-Math.PI / 2).translate(x + 1.5, y, z), m); q.receiveShadow = true; R.add(q); } }
};
export const zebra = (R: THREE.Object3D, x: number, z0: number, z1: number) => { const m = sm("hsLine#e8e6e0", () => new THREE.MeshLambertMaterial({ color: "#e8e6e0", polygonOffset: true, polygonOffsetFactor: -2 }));
  for (let z = z0; z < z1; z += 1.2) { const q = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6).rotateX(-Math.PI / 2).translate(x, 0.025, z + 0.3), m); q.receiveShadow = true; R.add(q); } };
/** a generic downtown office tower: piers + spandrels + dark glass, a base storey, set-back crown; instanced feel by params */
export const tower = (b: Batch, x: number, z: number, w: number, d: number, h: number, kind: number, yaw = 0) => {
  const M = at(x, 0, z, yaw), skins = ["#c8c4bc", "#a8b0bc", "#d4c8b0", "#9aa4ae", "#bcb4a8"], skin = lam("hsTowerSkin" + kind, () => ({ color: skins[kind % 5] }));
  const glass = lam("hsTowerGlass" + (kind % 3), () => ({ color: ["#6a8296", "#7a8e9c", "#8a96a2"][kind % 3] }));
  box(b, glass, -w / 2 + 0.3, 0, -d / 2 + 0.3, w / 2 - 0.3, h, d / 2 - 0.3, M);
  const pier = kind % 2 ? 3 : 2.2; for (const [sx, sz, L, rot] of [[0, d / 2, w, 0], [0, -d / 2, w, 0], [w / 2, 0, d, 1], [-w / 2, 0, d, 1]] as [number, number, number, number][]) {
    const n = Math.round(L / pier); for (let k = 0; k <= n; k++) { const t = -L / 2 + (k * L) / n; rot ? box(b, skin, sx - 0.25, 0, sz + t - 0.2, sx + 0.25, h, sz + t + 0.2, M) : box(b, skin, sx + t - 0.2, 0, sz - 0.25, sx + t + 0.2, h, sz + 0.25, M); }
    for (let fl = 4.5; fl < h; fl += 3.6) rot ? box(b, skin, sx - 0.18, fl, sz - L / 2, sx + 0.18, fl + 0.7, sz + L / 2, M) : box(b, skin, sx - L / 2, fl, sz - 0.18, sx + L / 2, fl + 0.7, sz + 0.18, M);
  }
  box(b, skin, -w / 2 - 0.3, 0, -d / 2 - 0.3, w / 2 + 0.3, 4.5, d / 2 + 0.3, M); // the base
  box(b, skin, -w / 2 + 2, h, -d / 2 + 2, w / 2 - 2, h + 5, d / 2 - 2, M); // crown / plant room
};
/** set a new object's position / rotation inline (three's position + rotation are read-only for Object.assign) */
export const mpos = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
export const mrot = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.rotation.set(x, y, z); return o; };
export type { V3 };
