// Niko set kit (2026-11-19): the shared pieces every Niko set is built from. Textures = the project's Poly Haven CC0 sets
// already on disk (rocket, bell, heist, edison, ghost, longyearbyen); geometry = our own procedural meshes with real
// detail (frames, legs, trims, painted textures) so the born-lore engine's ink draws them like the refs.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Batch, lam } from "../../../engine_bornlore/build";
import { rng, grassHD } from "../../../engine_bornlore/paint";
import { loadWorldTex, put, box, rod, beam, at, std, sm, glow, canvas, ctx2tex, lump, MAT } from "./wkit";
import { loadHeistTex } from "./hkit";
import * as WK from "./wkit";
export { put, box, rod, beam, at, std, sm, glow, canvas, ctx2tex, lump, MAT, rng };
export type V3 = [number, number, number];

// ---------------- textures ----------------
const EXTRA: Record<string, [string, string?]> = {
  wallpaper: ["bell/tex/ph_decrepit_wallpaper_diff.jpg", "bell/tex/ph_decrepit_wallpaper_nor.jpg"],
  oldfloor: ["bell/tex/ph_old_wooden_floor_02_diff.jpg", "bell/tex/ph_old_wooden_floor_02_nor.jpg"],
  rawfloor: ["bell/tex/ph_raw_wooden_floor_01_diff.jpg", "bell/tex/ph_raw_wooden_floor_01_nor.jpg"],
  planks10: ["bell/tex/ph_planks_brown_10_diff.jpg", "bell/tex/ph_planks_brown_10_nor.jpg"],
  cherry: ["bell/tex/ph_lacquered_cherry_wood_diff.jpg", "bell/tex/ph_lacquered_cherry_wood_nor.jpg"],
  panel: ["bell/tex/ph_dark_paneled_wood_diff.jpg", "bell/tex/ph_dark_paneled_wood_nor.jpg"],
  jacquard: ["bell/tex/ph_quatrefoil_jacquard_fabric_diff.jpg", "bell/tex/ph_quatrefoil_jacquard_fabric_nor.jpg"],
  bluePlanks: ["bell/tex/ph_blue_painted_planks_diff.jpg", "bell/tex/ph_blue_painted_planks_nor.jpg"],
  greenPlanks: ["bell/tex/ph_green_rough_planks_diff.jpg", "bell/tex/ph_green_rough_planks_nor.jpg"],
  plankFloor: ["bell/tex/plank_flooring_04_diff.jpg", "bell/tex/plank_flooring_04_nor.jpg"],
  peel: ["bell/tex/ph_peeling_painted_wall_diff.jpg", "bell/tex/ph_peeling_painted_wall_nor.jpg"],
  plaster4: ["bell/tex/ph_plastered_wall_04_diff.jpg", "bell/tex/ph_plastered_wall_04_nor.jpg"],
  corrugated: ["bell/tex/ph_corrugated_iron_diff.jpg", "bell/tex/ph_corrugated_iron_nor.jpg"],
  rawPlankWall: ["bell/tex/ph_raw_plank_wall_diff.jpg", "bell/tex/ph_raw_plank_wall_nor.jpg"],
  dirt: ["bell/tex/ph_raked_dirt_diff.jpg", "bell/tex/ph_raked_dirt_nor.jpg"],
  velvet: ["bell/tex/velvet_diff.jpg"], satin: ["bell/tex/satin_diff.jpg"], wool: ["bell/tex/wool_diff.jpg"],
  leather: ["bell/tex/ph_brown_leather_diff.jpg", "bell/tex/ph_brown_leather_nor.jpg"],
  bluePlaster: ["edison/tex/blue_plaster_wall_diff_2k.jpg"],
  brickFloor: ["edison/tex/patterned_brick_floor_diff_2k.jpg"],
  woodFloor: ["edison/tex/wood_floor_diff_2k.jpg"],
  herring: ["edison/tex/poly_wool_herringbone_diff_2k.jpg"],
  grass: ["ghost/env/grass_medium_01_diff_2k.jpg"], leafy: ["ghost/env/leafy_grass_diff_2k.jpg"],
  concreteWorn: ["heist/bltex/concrete_floor_worn_001_diff_2k.jpg", "heist/bltex/concrete_floor_worn_001_nor_gl_2k.jpg"],
  asphalt2: ["heist/bltex/asphalt_02_diff_2k.jpg", "heist/bltex/asphalt_02_nor_gl_2k.jpg"],
  rocks: ["longyearbyen/polyhaven/tex/aerial_rocks_02/aerial_rocks_02_diff_2k.jpg", "longyearbyen/polyhaven/tex/aerial_rocks_02/aerial_rocks_02_nor_gl_2k.jpg"],
  plasterPaint: ["longyearbyen/polyhaven/tex/painted_plaster_wall/painted_plaster_wall_diff_2k.jpg", "longyearbyen/polyhaven/tex/painted_plaster_wall/painted_plaster_wall_nor_gl_2k.jpg"],
  rock3: ["longyearbyen/polyhaven/tex/rock_face_03/rock_face_03_diff_2k.jpg", "longyearbyen/polyhaven/tex/rock_face_03/rock_face_03_nor_gl_2k.jpg"],
  brownPlanks: ["longyearbyen/polyhaven/tex/weathered_brown_planks/weathered_brown_planks_diff_2k.jpg", "longyearbyen/polyhaven/tex/weathered_brown_planks/weathered_brown_planks_nor_gl_2k.jpg"],
  laterite: ["longyearbyen/polyhaven/tex/red_laterite_soil_stones/red_laterite_soil_stones_diff_2k.jpg", "longyearbyen/polyhaven/tex/red_laterite_soil_stones/red_laterite_soil_stones_nor_gl_2k.jpg"],
  corr2: ["longyearbyen/polyhaven/tex/corrugated_iron/corrugated_iron_diff_2k.jpg", "longyearbyen/polyhaven/tex/corrugated_iron/corrugated_iron_nor_gl_2k.jpg"],
  // already loaded by wkit / hkit under these names
};
const TEX: Record<string, THREE.Texture> = {};
const IMG: Record<string, HTMLImageElement> = {};
const loadImg = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(new Error("niko tex " + src)); im.src = staticFile(src); });
let ready: Promise<unknown> | null = null;
/** every texture the Niko sets use (call once before building) */
export const loadNikoTex = () => ready ??= Promise.all([loadWorldTex(), loadHeistTex(), ...Object.entries(EXTRA).flatMap(([n, [d, nn]]) => [
  loadImg(d).then((im) => { IMG[n] = im; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; TEX[n + "_diff"] = t; MEAN[n] = meanLin(im); }),
  ...(nn ? [loadImg(nn).then((im) => { const t = new THREE.Texture(im); TEX[n + "_nor"] = t; })] : []),
])]).then(() => { for (const t of Object.values(TEX)) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; } });
export const nimg = (n: string) => IMG[n];
const MEAN: Record<string, THREE.Color> = {};
/** a photo texture's mean colour in linear light (so T() can map it onto a painted target colour) */
const meanLin = (im: HTMLImageElement) => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d")!; g.drawImage(im, 0, 0, 32, 32);
  const d = g.getImageData(0, 0, 32, 32).data, lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; let r = 0, gg = 0, bb = 0;
  for (let i = 0; i < d.length; i += 4) { r += lin(d[i]); gg += lin(d[i + 1]); bb += lin(d[i + 2]); } const n = d.length / 4; return new THREE.Color(r / n, gg / n, bb / n); };
const ntx = (n: string, r: number) => { const t = TEX[n].clone(); t.repeat.set(r, r); t.needsUpdate = true; return t; };
/** a two-tone world material from one of the EXTRA texture sets: tile = metres per repeat. `color` is the painted TARGET
 *  (the surface's average colour): the photo is scaled by target / its own mean, so dark photos never darken a set and
 *  the photo only adds its detail (pudding r11 rule: the palette stays ours) */
export const T = (name: string, tile: number, color = "#ffffff", nor = 0.8) => lam(`nk_${name}_${tile}_${color}_${nor}`, () => {
  const tg = new THREE.Color(color), m = MEAN[name] ?? new THREE.Color(1, 1, 1), L = 0.2126 * m.r + 0.7152 * m.g + 0.0722 * m.b;
  // per channel: the photo's mean lands exactly on the target (a red velvet photo turned a cream sofa pink when its hue was kept)
  const k = (c: number, mc: number) => Math.min(8, c / Math.max(0.015, 0.9 * mc + 0.1 * L));
  return { map: ntx(name + "_diff", 1 / tile), normalMap: nor > 0 && TEX[name + "_nor"] ? ntx(name + "_nor", 1 / tile) : null, normalScale: new THREE.Vector2(nor, nor),
    color: new THREE.Color(k(tg.r, m.r), k(tg.g, m.g), k(tg.b, m.b)) }; });
/** painted grass (the engine's grassHD: soft blotches, tufts, a few flowers) tinted, tile metres per repeat */
export const G = (tint = "#ffffff", tile = 4) => lam(`nkGrass${tint}_${tile}`, () => { const t = grassHD().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tile, 1 / tile); t.needsUpdate = true; return { map: t, color: tint }; });
/** plain two-tone colour */
export const C = (color: string) => lam("nkC" + color, () => ({ color }));
/** a painted canvas material (signs, pictures, screens): unlit so a side light never greys it */
export const paintTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number, r: () => number) => void, lit = false) =>
  sm("nkPaint" + key, () => { const W = 512, H = Math.max(16, Math.round(512 * h / w)); const map = ctx2tex(canvas(W, H, (g, r) => draw(g, W, H, r), key.length * 13));
    return lit ? new THREE.MeshLambertMaterial({ map }) : new THREE.MeshBasicMaterial({ map, toneMapped: true }); });
export const mesh = (R: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, M?: THREE.Matrix4, shadow = true) => {
  const o = new THREE.Mesh(geo, m); if (M) o.applyMatrix4(M); o.castShadow = shadow; o.receiveShadow = true; R.add(o); return o; };

// ---------------- lights ----------------
/** a lamp's light: a warm pool (shade.ts point light pool, radius dist) + its bright bulb mesh */
export const lamp = (R: THREE.Object3D, x: number, y: number, z: number, col = "#ffc47a", I = 1.2, dist = 6, bulb = 0.06) => {
  const L = new THREE.PointLight(col, I, dist, 2); L.position.set(x, y, z); R.add(L);
  if (bulb > 0) mesh(R, new THREE.SphereGeometry(bulb, 12, 8), glow("nkBulb" + col, col, 3.2), at(x, y, z), false);
  return L;
};
/** a fire: tongues of flame (curved, tapered lathe shapes: hot yellow core, orange + red outer), a soft additive halo,
 *  rising embers and a flickering warm light; returns a pose(f) */
const FLAME = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= new THREE.LatheGeometry([[0, 0], [0.5, 0.15], [0.62, 0.45], [0.48, 0.85], [0.26, 1.3], [0.08, 1.75], [0, 2]].map(([a, c]) => new THREE.Vector2(a, c)), 10); })();
const haloTex = () => sm("nkHaloMat", () => new THREE.SpriteMaterial({ map: ctx2tex(canvas(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,190,90,0.9)"); gr.addColorStop(0.4, "rgba(255,120,40,0.35)"); gr.addColorStop(1, "rgba(255,80,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); })), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
export const fire = (R: THREE.Object3D, x: number, y: number, z: number, s = 1, seed = 1) => {
  const g = new THREE.Group(); g.position.set(x, y, z); R.add(g); const r = rng(seed);
  const mats = [glow("nkFlameCore", "#ffe27a", 3.4, 0.9, true), glow("nkFlameMid", "#ff9a2a", 2.6, 0.8, true), glow("nkFlameOut", "#ff4a1a", 2.0, 0.7, true)];
  const tongues = Array.from({ length: 9 }, (_, k) => { const lay = k < 3 ? 0 : k < 6 ? 1 : 2, sc = s * (lay === 0 ? 0.22 : lay === 1 ? 0.32 : 0.42) * (0.8 + r() * 0.4);
    const m = new THREE.Mesh(FLAME(), mats[lay]); m.position.set((r() - 0.5) * 0.5 * s, 0, (r() - 0.5) * 0.5 * s); m.scale.set(sc, sc * (1.1 + r() * 0.6), sc); m.renderOrder = 3 - lay; g.add(m); return { m, sc, ph: r() * 9 }; });
  const halo = new THREE.Sprite(haloTex()); halo.scale.setScalar(3.2 * s); halo.position.y = 0.6 * s; halo.renderOrder = 4; g.add(halo);
  const embers = Array.from({ length: 10 }, () => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025 * s, 5, 4), mats[1]); g.add(e); return { e, ph: r() * 60, dx: (r() - 0.5) * 0.6 }; });
  const L = new THREE.PointLight("#ff9a40", 2.4, 10 * s, 2); L.position.set(x, y + 0.7 * s, z); R.add(L);
  return (f: number) => { tongues.forEach(({ m, sc, ph }) => { const w = 0.8 + 0.3 * Math.sin(f * 0.55 + ph) * Math.sin(f * 0.21 + ph * 2); m.scale.y = sc * 1.4 * w; m.rotation.z = 0.12 * Math.sin(f * 0.37 + ph); m.rotation.x = 0.1 * Math.sin(f * 0.29 + ph); });
    embers.forEach(({ e, ph, dx }) => { const u = ((f + ph) % 60) / 60; e.position.set(dx * s + 0.2 * s * Math.sin(u * 9), u * 3 * s, 0.15 * s * Math.cos(u * 7)); e.visible = u < 0.9; });
    L.intensity = 2.2 + 0.6 * Math.sin(f * 0.7) * Math.sin(f * 0.31); halo.material.opacity = 0.85 + 0.15 * Math.sin(f * 0.5); };
};
/** put a group's standard (metal / plastic) materials on the world's two-tone light (they had no environment to reflect
 *  and went dark); glowing parts and glass stay; glass becomes a dark tinted two-tone */
export const toonify = (o: THREE.Object3D) => { o.traverse((c) => { const m = c as THREE.Mesh; if (!m.isMesh) return; const mt = m.material as THREE.MeshStandardMaterial;
  if (!(mt instanceof THREE.MeshStandardMaterial)) return; const hex = "#" + mt.color.getHexString();
  m.material = mt.transparent ? lam("nkToonGlass" + hex, () => ({ color: "#3a4a5a", transparent: true, opacity: 0.75 })) : lam("nkToon" + hex + (mt.map ? "m" : ""), () => ({ color: hex, map: mt.map ?? null })); }); return o; };
/** a night star field + a soft Milky Way band (points on a far sphere, no ink, no fog) */
export const stars = (R: THREE.Object3D, n = 1600, seed = 7) => {
  const r = rng(seed), p: number[] = [], c: number[] = [];
  for (let i = 0; i < n; i++) { let a = r() * Math.PI * 2, e = Math.asin(0.08 + 0.92 * r());
    if (i % 3 === 0) { const t = r() * Math.PI * 2; a = t; e = Math.asin(Math.max(0.06, 0.55 + 0.35 * Math.sin(t * 1.0 + 1) + (r() - 0.5) * 0.18)); } // the band
    const d = 900; p.push(d * Math.cos(e) * Math.sin(a), d * Math.sin(e), d * Math.cos(e) * Math.cos(a));
    const k = 0.6 + r() * 0.9; c.push(k, k * (0.9 + r() * 0.1), k * (1 + r() * 0.2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, toneMapped: false, depthWrite: false }));
  pts.layers.set(1); pts.frustumCulled = false; pts.renderOrder = -0.9; R.add(pts);
  pts.onBeforeRender = (_r, _s, cam) => { pts.position.copy(cam.position); };
  return pts;
};

// ---------------- ground ----------------
export const ground = (b: Batch, m: THREE.Material, x0: number, z0: number, x1: number, z1: number, y = 0, t = 0.2) => box(b, m, x0, y - t, z0, x1, y, z1);
/** an uneven terrain patch (soft bumps), world UVs */
export const terrain = (b: Batch, m: THREE.Material, x0: number, z0: number, x1: number, z1: number, amp: number, seed: number, flat?: (x: number, z: number) => number) => {
  const nx = Math.ceil((x1 - x0) / 1.5), nz = Math.ceil((z1 - z0) / 1.5), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, r = rng(seed), ph = [r() * 9, r() * 9, r() * 9];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const h = amp * (0.6 * Math.sin(x * 0.11 + ph[0]) * Math.sin(z * 0.13 + ph[1]) + 0.4 * Math.sin(x * 0.31 + z * 0.27 + ph[2]));
    p.setY(i, flat ? h * flat(x, z) : h); }
  g.computeVertexNormals(); put(b, g, m);
};

// ---------------- rooms ----------------
export type Side = "n" | "s" | "e" | "w";
/** an opening in a room wall: side, centre along the wall (x for n/s, z for e/w), width, sill + head height */
export type Hole = { side: Side; a: number; w: number; y0: number; y1: number; kind?: "win" | "door" | "gap"; mull?: number };
export type RoomSpec = { x0: number; x1: number; z0: number; z1: number; h: number; t?: number; floor: THREE.Material; wall: THREE.Material | Partial<Record<Side, THREE.Material>>;
  ceil?: THREE.Material | null; holes?: Hole[]; skirt?: string; cornice?: string; frame?: THREE.Material; skip?: Side[] };
/** a room: floor, four walls with window / door holes (frames, sills, mullions, glass that casts no shadow), a ceiling,
 *  skirting + cornice trims. Walls are t thick, outside the x0..x1 / z0..z1 interior box. */
export const room = (R: THREE.Object3D, b: Batch, s: RoomSpec) => {
  const t = s.t ?? 0.18, { x0, x1, z0, z1, h } = s, holes = s.holes ?? [];
  box(b, s.floor, x0 - t, -0.25, z0 - t, x1 + t, 0, z1 + t);
  if (s.ceil !== null) box(b, s.ceil ?? C("#e8e2d6"), x0 - t, h, z0 - t, x1 + t, h + 0.25, z1 + t);
  const wm = (sd: Side) => (s.wall instanceof THREE.Material ? s.wall : s.wall[sd] ?? Object.values(s.wall)[0]!);
  const frame = s.frame ?? C("#e6e0d2");
  const sides: [Side, number, number, number][] = [["n", x0 - t, x1 + t, z0], ["s", x0 - t, x1 + t, z1], ["w", z0, z1, x0], ["e", z0, z1, x1]];
  for (const [sd, a0, a1, c] of sides) {
    if (s.skip?.includes(sd)) continue;
    const hs = holes.filter((q) => q.side === sd).sort((p, q) => p.a - q.a), m = wm(sd);
    const seg = (u0: number, u1: number, y0: number, y1: number) => { if (u1 - u0 < 1e-3 || y1 - y0 < 1e-3) return;
      if (sd === "n") box(b, m, u0, y0, c - t, u1, y1, c); else if (sd === "s") box(b, m, u0, y0, c, u1, y1, c + t);
      else if (sd === "w") box(b, m, c - t, y0, u0, c, y1, u1); else box(b, m, c, y0, u0, c + t, y1, u1); };
    let u = a0;
    for (const q of hs) { const q0 = q.a - q.w / 2, q1 = q.a + q.w / 2; seg(u, q0, 0, h); seg(q0, q1, 0, q.y0); seg(q0, q1, q.y1, h); u = q1;
      if (q.kind !== "gap") holeFrame(R, b, sd, c, t, q, frame); }
    seg(u, a1, 0, h);
    // skirting + cornice on the room side
    const tr = (y0: number, y1: number, col: string, d: number) => { const tm = C(col), inn = sd === "n" || sd === "w" ? 1 : -1;
      let v = sd === "n" || sd === "s" ? x0 : z0; const end = sd === "n" || sd === "s" ? x1 : z1;
      for (const q of [...hs.filter((q) => q.y0 < y1 && q.y1 > y0), { a: end + 1, w: 0 } as Hole]) { const q0 = Math.min(end, q.a - q.w / 2);
        if (q0 > v) { if (sd === "n" || sd === "s") box(b, tm, v, y0, c + (inn > 0 ? 0 : -d), q0, y1, c + (inn > 0 ? d : 0)); else box(b, tm, c + (inn > 0 ? 0 : -d), y0, v, c + (inn > 0 ? d : 0), y1, q0); }
        v = Math.max(v, q.a + q.w / 2); } };
    if (s.skirt) tr(0, 0.12, s.skirt, 0.025);
    if (s.cornice) tr(h - 0.1, h, s.cornice, 0.05);
  }
};
const holeFrame = (R: THREE.Object3D, b: Batch, sd: Side, c: number, t: number, q: Hole, frame: THREE.Material) => {
  const ns = sd === "n" || sd === "s", mid = sd === "n" || sd === "w" ? c - t / 2 : c + t / 2, f = 0.07, d = t + 0.04;
  const B = (u0: number, u1: number, y0: number, y1: number, dd = d, off = 0) => ns ? box(b, frame, u0, y0, mid - dd / 2 + off, u1, y1, mid + dd / 2 + off) : box(b, frame, mid - dd / 2 + off, y0, u0, mid + dd / 2 + off, y1, u1);
  const q0 = q.a - q.w / 2, q1 = q.a + q.w / 2;
  B(q0 - f, q0, q.y0, q.y1 + f); B(q1, q1 + f, q.y0, q.y1 + f); B(q0 - f, q1 + f, q.y1, q.y1 + f);
  if (q.kind === "door") return;
  B(q0 - f * 1.5, q1 + f * 1.5, q.y0 - 0.05, q.y0, d + 0.1); // sill
  const mu = q.mull ?? 1; for (let k = 1; k <= mu; k++) B(q0 + (k * q.w) / (mu + 1) - 0.02, q0 + (k * q.w) / (mu + 1) + 0.02, q.y0, q.y1, 0.05);
  B(q0, q1, q.y0 + (q.y1 - q.y0) * 0.62 - 0.02, q.y0 + (q.y1 - q.y0) * 0.62 + 0.02, 0.05);
  const gl = new THREE.Mesh(ns ? new THREE.PlaneGeometry(q.w, q.y1 - q.y0) : new THREE.PlaneGeometry(q.w, q.y1 - q.y0).rotateY(Math.PI / 2), sm("nkGlass", () => new THREE.MeshStandardMaterial({ color: "#9fc0d8", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false })));
  gl.position.set(ns ? q.a : mid, (q.y0 + q.y1) / 2, ns ? mid : q.a); gl.castShadow = false; R.add(gl);
};
/** a door leaf (panelled) standing in a hole, hinged at its left, opened by `open` rad */
export const doorLeaf = (b: Batch, x: number, z: number, yaw: number, w = 0.9, h = 2.05, col = "#7a5236", open = 0, y = 0, dz = 0) => {
  const M = at(x, y, z, yaw).multiply(at(-w / 2, 0, dz, open)), m = lam("nkDoor" + col, () => ({ color: col }));
  box(b, m, 0, 0, -0.025, w, h, 0.025, M);
  for (const [y0, y1] of [[0.15, 0.95], [1.1, h - 0.15]]) for (const s of [-1, 1]) box(b, m, 0.12, y0, s * 0.03 - 0.01, w - 0.12, y1, s * 0.03 + 0.01, M);
  put(b, new THREE.SphereGeometry(0.035, 10, 8), MAT.chrome(), M.clone().multiply(at(w - 0.1, 1.0, 0.05)));
};

// ---------------- furniture ----------------
const W = (k = "#8a5a3a") => lam("nkWood" + k, () => ({ color: k }));
/** a table: top + apron + 4 turned legs (cloth optional: a draped cloth top) */
export const table = (b: Batch, x: number, z: number, yaw: number, w = 1.4, d = 0.8, h = 0.76, top: THREE.Material = MAT.darkWood(), cloth?: THREE.Material) => {
  const M = at(x, 0, z, yaw), leg = W("#6a4630");
  box(b, top, -w / 2, h - 0.05, -d / 2, w / 2, h, d / 2, M); box(b, leg, -w / 2 + 0.06, h - 0.16, -d / 2 + 0.06, w / 2 - 0.06, h - 0.05, d / 2 - 0.06, M);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(b, new THREE.CylinderGeometry(0.035, 0.028, h - 0.05, 8).translate(sx * (w / 2 - 0.08), (h - 0.05) / 2, sz * (d / 2 - 0.08)), leg, M);
  if (cloth) { box(b, cloth, -w / 2 - 0.04, h, -d / 2 - 0.04, w / 2 + 0.04, h + 0.012, d / 2 + 0.04, M); for (const s of [-1, 1]) box(b, cloth, -w / 2 - 0.04, h - 0.22, s * (d / 2 + 0.04) - 0.006, w / 2 + 0.04, h + 0.012, s * (d / 2 + 0.04) + 0.006, M); }
};
/** a wooden chair (seat, 4 legs, a slatted back); tip = knocked over */
export const chair = (b: Batch, x: number, z: number, yaw: number, col = "#7a5236", tip = false) => {
  const M = tip ? at(x, 0.23, z, yaw, 0, Math.PI / 2 - 0.1) : at(x, 0, z, yaw), m = W(col);
  box(b, m, -0.22, 0.44, -0.22, 0.22, 0.48, 0.22, M);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(b, m, sx * 0.19 - 0.02, 0, sz * 0.19 - 0.02, sx * 0.19 + 0.02, 0.44, sz * 0.19 + 0.02, M);
  for (const sx of [-1, 1]) box(b, m, sx * 0.19 - 0.02, 0.48, -0.23, sx * 0.19 + 0.02, 0.95, -0.19, M);
  for (const y of [0.62, 0.76, 0.9]) box(b, m, -0.19, y - 0.03, -0.225, 0.19, y + 0.03, -0.2, M);
};
export const stool = (b: Batch, x: number, z: number, h = 0.7, col = "#6a4630") => { const M = at(x, 0, z), m = W(col);
  put(b, new THREE.CylinderGeometry(0.19, 0.19, 0.05, 16).translate(0, h, 0), m, M); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; rod(b, m, [x + Math.cos(a) * 0.15, 0, z + Math.sin(a) * 0.15], [x + Math.cos(a) * 0.1, h, z + Math.sin(a) * 0.1], 0.02, 6); } };
/** an upholstered sofa (base, seat cushions, back, arms), w long */
export const sofa = (b: Batch, x: number, z: number, yaw: number, w = 2, m: THREE.Material = C("#7a3a3a"), sag = 0) => {
  const M = at(x, 0, z, yaw), n = Math.max(2, Math.round(w / 0.7));
  box(b, m, -w / 2, 0.08, -0.45, w / 2, 0.38, 0.45, M); box(b, m, -w / 2, 0.38, -0.45, w / 2, 0.85, -0.22, M);
  for (const s of [-1, 1]) box(b, m, s * w / 2 - (s > 0 ? 0.2 : 0), 0.38, -0.45, s * w / 2 + (s > 0 ? 0 : 0.2), 0.62, 0.45, M);
  for (let k = 0; k < n; k++) { const cw = (w - 0.4) / n, cx = -w / 2 + 0.2 + cw * (k + 0.5); put(b, new THREE.BoxGeometry(cw - 0.03, 0.14, 0.62).translate(cx, 0.45 - (k === 1 ? sag : 0), 0.06), m, M); put(b, new THREE.BoxGeometry(cw - 0.03, 0.4, 0.14).translate(cx, 0.65, -0.17), m, M); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, W("#3a2a20"), sx * (w / 2 - 0.08) - 0.03, 0, sz * 0.37 - 0.03, sx * (w / 2 - 0.08) + 0.03, 0.08, sz * 0.37 + 0.03, M);
};
export const armchair = (b: Batch, x: number, z: number, yaw: number, m: THREE.Material = C("#5a6a4a")) => sofa(b, x, z, yaw, 0.95, m);
/** an iron-frame bed (village) or a plain divan: mattress, pillow, folded blanket */
export const bed = (b: Batch, x: number, z: number, yaw: number, blanket: THREE.Material = T("wool", 0.8, "#8a3a3a"), iron = true, L = 2, w = 0.95) => {
  const M = at(x, 0, z, yaw), fr = iron ? std("nkIron", { color: "#3a3a40", metalness: 0.6, roughness: 0.45 }) : W("#6a4a34");
  box(b, fr, -w / 2, 0.3, -L / 2, w / 2, 0.36, L / 2, M);
  for (const sz of [-1, 1]) { const hh = sz < 0 ? 1.1 : 0.8; for (const sx of [-1, 1]) put(b, new THREE.CylinderGeometry(0.025, 0.025, hh, 8).translate(sx * w / 2, hh / 2, sz * L / 2), fr, M);
    for (const y of iron ? [hh - 0.05, 0.55] : [hh - 0.05]) put(b, new THREE.CylinderGeometry(0.018, 0.018, w, 8).rotateZ(Math.PI / 2).translate(0, y, sz * L / 2), fr, M);
    if (iron) for (let k = 1; k < 6; k++) put(b, new THREE.CylinderGeometry(0.01, 0.01, hh - 0.6, 6).translate(-w / 2 + (k * w) / 6, 0.55 + (hh - 0.6) / 2, sz * L / 2), fr, M); }
  box(b, C("#ece6da"), -w / 2 + 0.03, 0.36, -L / 2 + 0.03, w / 2 - 0.03, 0.52, L / 2 - 0.03, M);
  put(b, new THREE.BoxGeometry(w - 0.2, 0.12, 0.38).translate(0, 0.58, -L / 2 + 0.3), C("#f4f0e6"), M);
  box(b, blanket, -w / 2 + 0.01, 0.52, -L / 2 + 0.6, w / 2 - 0.01, 0.58, L / 2 - 0.02, M); for (const s of [-1, 1]) box(b, blanket, s * (w / 2) - 0.01, 0.28, -L / 2 + 0.6, s * (w / 2) + 0.01, 0.58, L / 2 - 0.02, M);
};
/** shelf unit / cupboard with stuff on it */
export const shelf = (b: Batch, x: number, z: number, yaw: number, w = 1.2, h = 1.9, d = 0.35, m: THREE.Material = MAT.darkWood(), fill = true, seed = 1) => {
  const M = at(x, 0, z, yaw), r = rng(seed);
  for (const s of [-1, 1]) box(b, m, s * w / 2 - 0.02, 0, -d / 2, s * w / 2 + 0.02, h, d / 2, M);
  box(b, m, -w / 2, 0, -d / 2, w / 2, h, -d / 2 + 0.02, M);
  const n = Math.round(h / 0.42); for (let k = 0; k <= n; k++) { const y = (k * (h - 0.03)) / n; box(b, m, -w / 2, y, -d / 2, w / 2, y + 0.03, d / 2, M);
    if (fill && k < n) { let u = -w / 2 + 0.05; while (u < w / 2 - 0.1) { const kind = r(), ww = kind < 0.5 ? 0.03 + r() * 0.03 : 0.08 + r() * 0.1, hh = 0.18 + r() * 0.16;
      const col = ["#8a2a2a", "#2a4a7a", "#c8a24a", "#3a6a3a", "#e8e0cc", "#6a3a6a"][Math.floor(r() * 6)];
      if (kind < 0.5) put(b, new THREE.BoxGeometry(ww, hh, d * 0.8).translate(u + ww / 2, y + 0.03 + hh / 2, 0), C(col), M);
      else if (kind < 0.75) put(b, new THREE.CylinderGeometry(ww / 2.2, ww / 2.4, hh * 0.8, 10).translate(u + ww / 2, y + 0.03 + hh * 0.4, 0), C(col), M);
      else put(b, new THREE.BoxGeometry(ww, hh * 0.6, d * 0.7).translate(u + ww / 2, y + 0.03 + hh * 0.3, 0), C("#c8a878"), M);
      u += ww + 0.01 + (r() < 0.15 ? 0.12 : 0); } } }
};
/** kitchen counter run with cupboard doors + a worktop, optional sink */
export const counter = (b: Batch, x0: number, z: number, x1: number, yaw = 0, body: THREE.Material = C("#d8d0bc"), top: THREE.Material = C("#8a8478"), sink = -1) => {
  const L = x1 - x0, M = at((x0 + x1) / 2, 0, z, yaw);
  box(b, body, -L / 2, 0.1, -0.3, L / 2, 0.86, 0.3, M); box(b, C("#3a3434"), -L / 2, 0, -0.27, L / 2, 0.1, 0.27, M); box(b, top, -L / 2 - 0.02, 0.86, -0.32, L / 2 + 0.02, 0.9, 0.32, M);
  const n = Math.max(1, Math.round(L / 0.6)); for (let k = 0; k < n; k++) { const u = -L / 2 + (k + 0.5) * (L / n); box(b, body, u - L / n / 2 + 0.02, 0.15, 0.3, u + L / n / 2 - 0.02, 0.82, 0.32, M); box(b, MAT.chrome(), u - 0.05, 0.7, 0.32, u + 0.05, 0.72, 0.34, M); }
  if (sink >= 0) { const sx = -L / 2 + sink; box(b, MAT.steel(), sx - 0.3, 0.88, -0.22, sx + 0.3, 0.905, 0.22, M); put(b, new THREE.TorusGeometry(0.12, 0.015, 6, 12, Math.PI).translate(sx, 0.95, -0.2), MAT.chrome(), M); }
};
/** a 1980s-2000s fridge */
export const fridge = (b: Batch, x: number, z: number, yaw: number, col = "#e8e4da") => { const M = at(x, 0, z, yaw), m = std("nkFridge" + col, { color: col, roughness: 0.35, metalness: 0.1 });
  box(b, m, -0.32, 0.02, -0.3, 0.32, 1.7, 0.3, M); box(b, C("#2a2a2a"), -0.31, 1.18, 0.3, 0.31, 1.2, 0.31, M); box(b, MAT.chrome(), 0.24, 0.8, 0.31, 0.27, 1.1, 0.35, M); box(b, MAT.chrome(), 0.24, 1.3, 0.31, 0.27, 1.55, 0.35, M); };
/** an old cast-iron wood stove with a pipe to the ceiling (h), a kettle; lit = a glow in the fire door */
export const woodStove = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, h: number, lit = true) => {
  const M = at(x, 0, z, yaw), m = std("nkStove", { color: "#2c2a2e", metalness: 0.5, roughness: 0.55 });
  box(b, m, -0.4, 0.12, -0.3, 0.4, 0.82, 0.3, M); box(b, m, -0.44, 0.82, -0.34, 0.44, 0.88, 0.34, M);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, m, sx * 0.34 - 0.03, 0, sz * 0.24 - 0.03, sx * 0.34 + 0.03, 0.12, sz * 0.24 + 0.03, M);
  box(b, MAT.chrome(), -0.36, 0.86, 0.32, 0.36, 0.88, 0.34, M);
  put(b, new THREE.CylinderGeometry(0.07, 0.07, h - 0.88, 12).translate(0.22, 0.88 + (h - 0.88) / 2, -0.12), m, M);
  put(b, new THREE.CylinderGeometry(0.12, 0.14, 0.18, 14).translate(-0.18, 0.97, 0.05), std("nkKettle", { color: "#c8c0b0", metalness: 0.6, roughness: 0.35 }), M);
  if (lit) { const d = mesh(R, new THREE.PlaneGeometry(0.3, 0.22), glow("nkStoveFire", "#ff8a2a", 2.4), M.clone().multiply(at(0.05, 0.42, 0.305)), false); void d; const p = new THREE.Vector3(0.05, 0.5, 0.7).applyMatrix4(M); lamp(R, p.x, p.y, p.z, "#ff9a4a", 0.9, 3.2, 0); }
};
/** a CRT TV on a small stand (screen colour = what's on) */
export const crtTV = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, screen = "#4a6a8a", on = true) => {
  const M = at(x, 0, z, yaw), m = std("nkTVcase", { color: "#2a2a2c", roughness: 0.5 });
  box(b, W("#4a3424"), -0.4, 0, -0.25, 0.4, 0.5, 0.25, M); box(b, m, -0.32, 0.5, -0.28, 0.32, 0.98, 0.22, M); box(b, m, -0.22, 0.55, -0.4, 0.22, 0.92, -0.28, M);
  mesh(R, new THREE.PlaneGeometry(0.5, 0.36), on ? glow("nkTV" + screen, screen, 1.6) : C("#1e2224"), M.clone().multiply(at(-0.03, 0.75, 0.222)), false);
  for (const s of [-1, 1]) { const p0 = new THREE.Vector3(0.05, 0.98, -0.05).applyMatrix4(M), p1 = new THREE.Vector3(0.05 + s * 0.25, 1.35, -0.1).applyMatrix4(M); rod(b, MAT.chrome(), [p0.x, p0.y, p0.z], [p1.x, p1.y, p1.z], 0.006, 5); }
};
/** an office desk with drawers, papers, a phone, a lamp */
export const desk = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, w = 1.5, top: THREE.Material = MAT.darkWood(), lampOn = true, seed = 3) => {
  const M = at(x, 0, z, yaw), r = rng(seed), body = W("#5a3e2a");
  box(b, top, -w / 2, 0.72, -0.38, w / 2, 0.76, 0.38, M); box(b, body, w / 2 - 0.45, 0, -0.35, w / 2 - 0.02, 0.72, 0.35, M); box(b, body, -w / 2 + 0.02, 0, -0.35, -w / 2 + 0.06, 0.72, 0.35, M); box(b, body, -w / 2 + 0.06, 0.25, -0.36, w / 2 - 0.45, 0.72, -0.32, M);
  for (const y of [0.12, 0.36, 0.58]) { box(b, body, w / 2 - 0.43, y, 0.35, w / 2 - 0.04, y + 0.18, 0.37, M); box(b, MAT.chrome(), w / 2 - 0.28, y + 0.08, 0.37, w / 2 - 0.2, y + 0.1, 0.39, M); }
  for (let k = 0; k < 6; k++) put(b, new THREE.BoxGeometry(0.21, 0.004 + r() * 0.02, 0.29).rotateY((r() - 0.5) * 0.6).translate(-w / 2 + 0.3 + r() * (w - 0.8), 0.765 + k * 0.004, (r() - 0.5) * 0.3), C(r() < 0.7 ? "#f2eee4" : "#e8d8a8"), M);
  // phone + lamp
  box(b, C("#2a2a2e"), w / 2 - 0.45, 0.76, -0.25, w / 2 - 0.22, 0.83, -0.08, M); put(b, new THREE.CapsuleGeometry(0.025, 0.16, 4, 8).rotateZ(Math.PI / 2).translate(w / 2 - 0.335, 0.86, -0.165), C("#2a2a2e"), M);
  const lp = new THREE.Vector3(-w / 2 + 0.2, 0.76, -0.22).applyMatrix4(M); rod(b, std("nkLampBrass", { color: "#c8a050", metalness: 0.8, roughness: 0.3 }), [lp.x, lp.y, lp.z], [lp.x, lp.y + 0.42, lp.z], 0.012, 6);
  put(b, new THREE.CylinderGeometry(0.08, 0.13, 0.12, 14, 1, true).translate(0, 0.42, 0), lam("nkShadeGreen", () => ({ color: "#2e6a4a", side: THREE.DoubleSide })), at(lp.x, lp.y, lp.z));
  if (lampOn) lamp(R, lp.x, lp.y + 0.36, lp.z, "#ffd08a", 0.9, 3.4, 0.03);
};
export const officeChair = (b: Batch, x: number, z: number, yaw: number, col = "#2a2a30") => { const M = at(x, 0, z, yaw), m = C(col);
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; box(b, MAT.black(), -0.02, 0.04, 0, 0.02, 0.07, 0.3, M.clone().multiply(at(0, 0, 0, a))); }
  put(b, new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8).translate(0, 0.25, 0), MAT.chrome(), M); box(b, m, -0.25, 0.45, -0.24, 0.25, 0.53, 0.24, M); box(b, m, -0.23, 0.55, -0.27, 0.23, 1.0, -0.2, M); };
/** a framed picture on a wall (canvas painted by `draw`) */
export const picture = (R: THREE.Object3D, b: Batch, x: number, y: number, z: number, yaw: number, w: number, h: number, key: string, draw: (g: CanvasRenderingContext2D, W: number, H: number, r: () => number) => void, frameCol = "#6a4a2a") => {
  const M = at(x, y, z, yaw), f = 0.04; box(b, C(frameCol), -w / 2 - f, -h / 2 - f, 0, w / 2 + f, h / 2 + f, 0.03, M);
  mesh(R, new THREE.PlaneGeometry(w, h), paintTex(key, w, h, draw, true), M.clone().multiply(at(0, 0, 0.032)), false);
};
/** a rug (thin box) with a woven pattern */
export const rug = (R: THREE.Object3D, x: number, z: number, yaw: number, w: number, d: number, key: string, c1: string, c2: string, c3: string) =>
  mesh(R, new THREE.BoxGeometry(w, 0.012, d), paintTex("rug" + key, w, d, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); g.strokeStyle = c2; g.lineWidth = W * 0.05; g.strokeRect(W * 0.06, H * 0.06, W * 0.88, H * 0.88);
    g.fillStyle = c3; for (let i = 0; i < 6; i++) { g.save(); g.translate(W / 2, H / 2); g.rotate(i * Math.PI / 3); g.fillRect(-W * 0.03, 0, W * 0.06, Math.min(W, H) * 0.3); g.restore(); }
    g.fillStyle = c2; for (let i = 0; i < 80; i++) g.fillRect((i % 10) * W / 10 + W * 0.03, H * 0.1 + Math.floor(i / 10) * 0, 4, 4); }, true), at(x, 0.006, z, yaw), false);
/** curtains: two gathered cloth panels beside a window (along x) */
export const curtains = (b: Batch, x: number, y0: number, y1: number, z: number, yaw: number, w: number, m: THREE.Material) => {
  const M = at(x, 0, z, yaw); for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(0.42, y1 - y0, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.04 * Math.sin(p.getX(i) * 40));
    g.computeVertexNormals(); put(b, g.translate(s * (w / 2 + 0.05), (y0 + y1) / 2, 0.08), m, M); }
};
// ---- small things ----
export const bottle = (b: Batch, x: number, y: number, z: number, col = "#2a5a3a", h = 0.3, lie = 0) => {
  const m = std("nkBottle" + col, { color: col, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.85 });
  const pr: [number, number][] = [[0, 0], [0.038, 0], [0.04, 0.02], [0.04, h * 0.6], [0.016, h * 0.78], [0.014, h], [0, h]];
  put(b, new THREE.LatheGeometry(pr.map(([a, c]) => new THREE.Vector2(a, c)), 14), m, lie ? at(x, y + 0.04, z, lie, 0, Math.PI / 2) : at(x, y, z), true);
};
export const bottles = (b: Batch, x: number, y: number, z: number, n: number, seed: number, spread = 0.25, cols = ["#2a5a3a", "#6a3a1e", "#d8e0e0", "#2a3a5a"]) => {
  const r = rng(seed); for (let i = 0; i < n; i++) bottle(b, x + (r() - 0.5) * spread, y, z + (r() - 0.5) * spread * 0.6, cols[i % cols.length], 0.24 + r() * 0.1, r() < 0.2 ? r() * 6 : 0); };
export const mug = (b: Batch, x: number, y: number, z: number, col = "#e8e2d6") => { put(b, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 12).translate(0, 0.05, 0), C(col), at(x, y, z)); put(b, new THREE.TorusGeometry(0.03, 0.008, 6, 10).translate(0.05, 0.05, 0), C(col), at(x, y, z)); };
export const plate = (b: Batch, x: number, y: number, z: number, col = "#f2efe6") => put(b, new THREE.CylinderGeometry(0.12, 0.09, 0.02, 18).translate(0, 0.01, 0), C(col), at(x, y, z));
export const carton = (b: Batch, x: number, y: number, z: number, yaw: number, w = 0.5, h = 0.4, d = 0.4, col = "#c8a070") => { const M = at(x, y, z, yaw);
  put(b, new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), C(col), M); box(b, C("#b88a5a"), -w / 2 - 0.002, h - 0.01, -0.03, w / 2 + 0.002, h + 0.002, 0.03, M); };
export const plant = (b: Batch, x: number, y: number, z: number, s = 1, pot = "#b0603a") => {
  put(b, new THREE.CylinderGeometry(0.16 * s, 0.11 * s, 0.3 * s, 14).translate(0, 0.15 * s, 0), C(pot), at(x, y, z));
  for (let k = 0; k < 7; k++) { const a = k * 2.4, l = (0.35 + (k % 3) * 0.12) * s; put(b, new THREE.SphereGeometry(0.1 * s, 8, 6).scale(1, 0.5, 2.2), C(k % 2 ? "#3e7a3a" : "#4e8a42"), at(x + Math.cos(a) * 0.08 * s, y + 0.3 * s + l * 0.5, z + Math.sin(a) * 0.08 * s, a, -0.7)); }
};
export const books = (b: Batch, x: number, y: number, z: number, yaw: number, n: number, seed = 1) => { const r = rng(seed), M = at(x, y, z, yaw); let u = 0;
  for (let i = 0; i < n; i++) { const t = 0.025 + r() * 0.03, h = 0.18 + r() * 0.08; put(b, new THREE.BoxGeometry(t, h, 0.15).translate(u, h / 2, 0), C(["#7a2a2a", "#2a3a6a", "#3a5a3a", "#8a6a3a", "#5a3a5a"][i % 5]), M); u += t + 0.003; } };

// ---------------- exteriors ----------------
/** a Balkan village house (1970s-80s): whitewashed stone walls on a stone plinth, a red clay tile gable roof with
 *  eaves + a chimney, wooden shutters, a plank door with a porch step, a small window grid. Origin = front-centre ground. */
export const villageHouse = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, w = 7, d = 6, h = 3.1, o: { wall?: string; shutter?: string; door?: string; lit?: boolean; seed?: number } = {}) => {
  void R; const M = at(x, 0, z, yaw), wall = T("plasterPaint", 2.4, o.wall ?? "#f2ebdd"), plinth = T("rock3", 1.6, "#b8ad9c"), rt = WK.pbr("nkRoofTiles", "roof_tiles", 1.6, "#e08a64");
  box(b, plinth, -w / 2 - 0.08, 0, -d - 0.08, w / 2 + 0.08, 0.55, 0.08, M);
  box(b, wall, -w / 2, 0.55, -d, w / 2, h, 0, M);
  // gable roof: ridge along x, ~30 deg pitch, 0.45 m eaves on every side
  const ov = 0.45, k = Math.tan(0.52), ridge = h + k * (d / 2), ey = h - k * ov;
  for (const s of [-1, 1]) { const zr = -d / 2, ze = s > 0 ? ov : -d - ov; slab(b, rt, M, [-w / 2 - ov, ridge, zr], [w / 2 + ov, ridge, zr], [-w / 2 - ov, ey, ze], 0.14); }
  for (const s of [-1, 1]) { const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, k * d / 2 - 0.04)]); put(b, new THREE.ShapeGeometry(sh).rotateY(s * Math.PI / 2).translate(s * w / 2, h, -d / 2), wall, M); }
  put(b, new THREE.CylinderGeometry(0.12, 0.12, w + 2 * ov + 0.1, 10).rotateZ(Math.PI / 2).translate(0, ridge + 0.06, -d / 2), C("#b8583a"), M);
  box(b, T("rock3", 1, "#a89a88"), w / 2 - 1.4, ridge - 1.2, -d / 2 - 0.85, w / 2 - 0.85, ridge + 0.6, -d / 2 - 0.3, M); box(b, C("#7a6a5a"), w / 2 - 1.47, ridge + 0.6, -d / 2 - 0.92, w / 2 - 0.78, ridge + 0.7, -d / 2 - 0.23, M);
  const dc = o.door ?? "#6a4a32", sc = o.shutter ?? "#4a6a5a";
  box(b, C("#2a2224"), -0.5, 0.55, -0.06, 0.5, 2.62, 0.003, M);
  doorLeaf(b, x, z, yaw, 0.92, 2.0, dc, 0, 0.55, 0.03);
  box(b, C("#ece6da"), -0.58, 0.55, 0, -0.5, 2.7, 0.06, M); box(b, C("#ece6da"), 0.5, 0.55, 0, 0.58, 2.7, 0.06, M); box(b, C("#ece6da"), -0.58, 2.62, 0, 0.58, 2.7, 0.06, M);
  box(b, plinth, -0.8, 0, 0, 0.8, 0.55, 0.6, M); box(b, plinth, -0.6, 0, 0.6, 0.6, 0.28, 0.95, M);
  for (const wx of [-w / 2 + 1.4, w / 2 - 1.4]) { const wy = 1.25, ww = 0.9, wh = 1.1;
    box(b, o.lit ? glow("nkWinLit", "#ff9a3a", 0.95) : C("#2e3440"), wx - ww / 2, wy, -0.05, wx + ww / 2, wy + wh, 0.005, M);
    box(b, C("#ece6da"), wx - ww / 2 - 0.06, wy - 0.06, 0, wx + ww / 2 + 0.06, wy + wh + 0.06, 0.03, M); box(b, C("#ece6da"), wx - 0.02, wy, 0, wx + 0.02, wy + wh, 0.05, M); box(b, C("#ece6da"), wx - ww / 2, wy + wh * 0.6, 0, wx + ww / 2, wy + wh * 0.6 + 0.04, 0.05, M);
    box(b, T("rock3", 0.8, "#cfc4b2"), wx - ww / 2 - 0.12, wy - 0.12, 0, wx + ww / 2 + 0.12, wy - 0.04, 0.16, M);
    for (const s of [-1, 1]) { const sx = wx + s * (ww / 2 + 0.28); box(b, C(sc), sx - 0.24, wy - 0.02, 0.02, sx + 0.24, wy + wh + 0.02, 0.06, M); for (let q = 1; q < 8; q++) box(b, C(shade(sc)), sx - 0.22, wy + q * wh / 8 - 0.01, 0.06, sx + 0.22, wy + q * wh / 8 + 0.01, 0.07, M); } }
  box(b, C("#2e3440"), w / 2 - 0.005, 1.3, -d / 2 - 0.4, w / 2 + 0.03, 2.2, -d / 2 + 0.4, M); box(b, C("#2e3440"), -w / 2 - 0.03, 1.3, -d / 2 - 0.4, -w / 2 + 0.005, 2.2, -d / 2 + 0.4, M);
};
/** a flat slab between corner a (u start), c = a + u (along), d = a + v (down-slope corner), thickness t: roofs, ramps */
export const slab = (b: Batch, m: THREE.Material, M: THREE.Matrix4, a: V3, c: V3, d: V3, t: number) => {
  const A = new THREE.Vector3(...a), U = new THREE.Vector3(...c).sub(A), Vv = new THREE.Vector3(...d).sub(A), N = U.clone().cross(Vv).normalize();
  if (N.y < 0) N.negate();
  const B = new THREE.Matrix4().makeBasis(U.clone().normalize(), N, Vv.clone().normalize()).setPosition(A.clone().addScaledVector(U, 0.5).addScaledVector(Vv, 0.5).addScaledVector(N, -t / 2));
  put(b, new THREE.BoxGeometry(U.length(), t, Vv.length()), m, M.clone().multiply(B));
};
export const shade = (hex: string, k = 0.75) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
/** a picket / plank fence along a line */
export const plankFence = (b: Batch, a: [number, number], c: [number, number], h = 1.1, col = "#8a6a4a", seed = 1) => {
  const r = rng(seed), L = Math.hypot(c[0] - a[0], c[1] - a[1]), yaw = Math.atan2(-(c[1] - a[1]), c[0] - a[0]), M = at(a[0], 0, a[1], yaw), m = T("brownPlanks", 1.2, col);
  for (const y of [0.3, h - 0.25]) box(b, m, 0, y, -0.03, L, y + 0.07, 0.03, M);
  for (let u = 0.05; u < L; u += 0.16) { const hh = h + (r() - 0.5) * 0.15; put(b, new THREE.BoxGeometry(0.1, hh, 0.025).translate(u, hh / 2, 0.045).rotateX((r() - 0.5) * 0.04), m, M); }
};
/** a stone well with a wooden roof + bucket */
export const well = (b: Batch, x: number, z: number) => { const st = T("rock3", 1, "#bcb0a0"), wd = T("brownPlanks", 1, "#9a7a5a");
  put(b, new THREE.CylinderGeometry(0.75, 0.8, 0.85, 18, 1, true).translate(0, 0.42, 0), st, at(x, 0, z)); put(b, new THREE.TorusGeometry(0.75, 0.09, 6, 18).rotateX(Math.PI / 2).translate(0, 0.86, 0), st, at(x, 0, z));
  put(b, new THREE.CircleGeometry(0.72, 18).rotateX(-Math.PI / 2).translate(0, 0.5, 0), C("#1a2230"), at(x, 0, z));
  for (const s of [-1, 1]) beam(b, wd, [x + s * 0.8, 0, z], [x + s * 0.8, 2.1, z], 0.1); beam(b, wd, [x - 0.85, 1.6, z], [x + 0.85, 1.6, z], 0.08);
  for (const s of [-1, 1]) { const L = 1.0; put(b, new THREE.BoxGeometry(2.0, 0.05, L).translate(0, 0, L / 2), T("brownPlanks", 0.8, "#b06a46"), at(x, 2.3, z, 0, 0, 0).multiply(new THREE.Matrix4().makeRotationX(s > 0 ? 0.9 : Math.PI - 0.9))); }
  put(b, new THREE.CylinderGeometry(0.13, 0.1, 0.22, 12).translate(0, 0.98, 0), std("nkBucket", { color: "#8a8a88", metalness: 0.6, roughness: 0.4 }), at(x + 0.45, 0, z)); };
/** a haystack (lumpy dome) on a pole */
export const haystack = (b: Batch, x: number, z: number, s = 1, seed = 1) => { put(b, lump(seed, 1.3 * s, 2.2 * s, 1.3 * s, 2, 0.12), T("dirt", 1, "#e0b860", 0.4), at(x, 0, z)); rod(b, MAT.darkWood(), [x, 0, z], [x, 3.1 * s, z], 0.04, 6); };
/** a simple woodpile against something */
export const woodpile = (b: Batch, x: number, z: number, yaw: number, L = 1.6, H = 0.9, seed = 2) => { const r = rng(seed), M = at(x, 0, z, yaw), m = T("brownPlanks", 0.4, "#b08a62");
  for (let y = 0.06; y < H; y += 0.13) for (let u = -L / 2 + 0.07; u < L / 2; u += 0.14) put(b, new THREE.CylinderGeometry(0.06 + r() * 0.015, 0.065, 0.5, 7).rotateX(Math.PI / 2).translate(u + (r() - 0.5) * 0.03, y, (r() - 0.5) * 0.06), m, M); };

// ---------------- city ----------------
/** a city block front (brick / stucco walk-up): a grid of windows with sills + lintels, a cornice, a ground-floor
 *  shopfront band, optional fire escape. Front face at local z = 0, building goes to -d. */
export const cityBlock = (R: THREE.Object3D, b: Batch, x: number, z: number, yaw: number, w: number, d: number, floors: number, o: { brick?: "red" | "london" | "dark"; trim?: string; shop?: string; sign?: string; signCol?: string; escape?: boolean; lit?: number; seed?: number } = {}) => {
  const M = at(x, 0, z, yaw), r = rng(o.seed ?? 3), fh = 3.1, h = 4 + floors * fh, wall = brickM(o.brick ?? "red"), trim = C(o.trim ?? "#d8cfbe");
  box(b, wall, -w / 2, 0, -d, w / 2, h, 0, M);
  box(b, trim, -w / 2 - 0.15, h - 0.1, -d, w / 2 + 0.15, h + 0.35, 0.3, M); box(b, trim, -w / 2 - 0.05, h - 0.5, 0, w / 2 + 0.05, h - 0.35, 0.18, M);
  box(b, trim, -w / 2, 3.7, 0, w / 2, 4.0, 0.14, M);
  const n = Math.max(2, Math.round(w / 2.2));
  for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) { const wx = -w / 2 + (k + 0.5) * (w / n), wy = 4.6 + f * fh, lit = r() < (o.lit ?? 0);
    box(b, lit ? glow("nkCityLit", "#ffcf8a", 1.5) : lam("nkCityWin" + (k % 3), () => ({ color: ["#3a4a5c", "#4a5a6a", "#2e3a4a"][k % 3] })), wx - 0.5, wy, -0.08, wx + 0.5, wy + 1.6, 0.0, M);
    box(b, trim, wx - 0.62, wy - 0.14, 0, wx + 0.62, wy - 0.04, 0.14, M); box(b, trim, wx - 0.6, wy + 1.6, 0, wx + 0.6, wy + 1.78, 0.08, M); box(b, C("#e8e4dc"), wx - 0.02, wy, -0.06, wx + 0.02, wy + 1.6, 0.01, M); box(b, C("#e8e4dc"), wx - 0.5, wy + 0.78, -0.06, wx + 0.5, wy + 0.82, 0.01, M); }
  // shopfront
  box(b, C("#2a2e34"), -w / 2 + 0.4, 0.4, -0.12, w / 2 - 0.4, 3.3, 0.0, M); box(b, C(o.shop ?? "#5a2a2a"), -w / 2, 0, 0, -w / 2 + 0.4, 3.7, 0.12, M); box(b, C(o.shop ?? "#5a2a2a"), w / 2 - 0.4, 0, 0, w / 2, 3.7, 0.12, M); box(b, C(o.shop ?? "#5a2a2a"), -w / 2, 0, 0, w / 2, 0.4, 0.1, M);
  box(b, C(o.shop ?? "#5a2a2a"), -w / 2, 3.3, 0, w / 2, 3.7, 0.12, M);
  if (o.sign) mesh(R, new THREE.PlaneGeometry(w - 1.2, 0.36), paintTex("sign" + o.sign, w - 1.2, 0.36, (g, W, H) => { g.fillStyle = o.shop ?? "#5a2a2a"; g.fillRect(0, 0, W, H); g.fillStyle = o.signCol ?? "#f2e6c8"; g.font = `bold ${H * 0.7}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o.sign!, W / 2, H / 2 + 2); }), M.clone().multiply(at(0, 3.5, 0.125)), false);
  for (let k = 0; k < 3; k++) box(b, MAT.chrome(), -w / 2 + 0.4 + (k + 1) * (w - 0.8) / 4 - 0.03, 0.4, -0.02, -w / 2 + 0.4 + (k + 1) * (w - 0.8) / 4 + 0.03, 3.3, 0.04, M);
  if (o.escape) fireEscape(b, M, w * 0.3, floors, fh);
};
const brickM = (k: "red" | "london" | "dark") => lam("nkBrick" + k, () => { const { brickTex } = WK; const tt = brickTex(k); const m = tt.t.clone(); m.repeat.set(0.5, 0.5); m.needsUpdate = true; const n = tt.n.clone(); n.repeat.copy(m.repeat); n.needsUpdate = true; return { map: m, normalMap: n, normalScale: new THREE.Vector2(0.8, 0.8) }; });
/** a black iron fire escape: landings per floor + zig-zag stairs + railings, on a facade at local x = cx */
export const fireEscape = (b: Batch, M: THREE.Matrix4, cx: number, floors: number, fh: number) => {
  const m = MAT.black(), W2 = 2.6, D = 1.0;
  for (let f = 0; f < floors; f++) { const y = 4.4 + f * fh; box(b, m, cx - W2 / 2, y, 0, cx + W2 / 2, y + 0.05, D, M);
    for (let u = -W2 / 2; u <= W2 / 2 + 1e-3; u += W2 / 8) box(b, m, cx + u - 0.015, y, D - 0.03, cx + u + 0.015, y + 0.95, D, M);
    box(b, m, cx - W2 / 2, y + 0.92, D - 0.03, cx + W2 / 2, y + 0.97, D, M); for (const s of [-1, 1]) box(b, m, cx + s * W2 / 2 - 0.02, y, 0, cx + s * W2 / 2 + 0.02, y + 0.97, D, M);
    if (f < floors - 1) { const s = f % 2 ? 1 : -1, a = new THREE.Vector3(cx + s * W2 * 0.4, y + 0.05, D * 0.5).applyMatrix4(M), c = new THREE.Vector3(cx - s * W2 * 0.4, y + fh, D * 0.5).applyMatrix4(M); beam(b, m, [a.x, a.y, a.z], [c.x, c.y, c.z], 0.06, 0.6); } }
};
/** a yellow cab: the sedan body painted cab-yellow + a roof sign + a checker stripe */
export { sedan, copCar, truck, armoredVan, wheel } from "./vehicles";
import { wheel as vWheel } from "./vehicles";

// ---------------- water ----------------
/** a painted sea texture: base colour, soft swell bands, crest dashes (one canvas = 16 m) */
const seaTex = (col: string, crest: string, key: string) => ctx2tex(canvas(1024, 1024, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,10,40"},${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 80 + r() * 200, 20 + r() * 50, 0, 0, 6.3); g.fill(); }
  g.strokeStyle = crest; g.lineCap = "round";
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, L = 8 + r() * 34; g.globalAlpha = 0.25 + r() * 0.6; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 3, x + L, y); g.stroke(); }
  g.globalAlpha = 1; }, key.length * 17));
/** an animated sea: a near patch of real waves (size m, seg cells) over a flat far plane; returns pose(f) */
export const sea = (R: THREE.Object3D, o: { col: string; crest: string; amp: number; len: number; speed?: number; size?: number; seg?: number; cx?: number; cz?: number; y?: number }) => {
  const S = o.size ?? 90, N = o.seg ?? 90, cx = o.cx ?? 0, cz = o.cz ?? 0, y0 = o.y ?? 0;
  const t = seaTex(o.col, o.crest, o.col + o.crest); t.repeat.set(1 / 16, 1 / 16);
  const m = lam("nkSea" + o.col + o.crest, () => ({ map: t, color: "#ffffff" }));
  const far = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), m); far.position.set(cx, y0 - 0.25 * o.amp, cz); far.receiveShadow = true; R.add(far);
  const uvW = (g: THREE.BufferGeometry, ox: number, oz: number) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + ox, p.getZ(i) + oz); };
  uvW(far.geometry, cx, cz);
  const g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2); uvW(g, cx, cz);
  const near = new THREE.Mesh(g, m); near.position.set(cx, y0, cz); near.receiveShadow = true; R.add(near);
  const p = g.attributes.position, base = Float32Array.from(p.array as Float32Array), k = (2 * Math.PI) / o.len, sp = o.speed ?? 1;
  const hAt = (x: number, z: number, tt: number) => o.amp * (Math.sin(x * k + tt * sp) * 0.6 + Math.sin(z * k * 0.8 - tt * sp * 0.9 + 1.3) * 0.5 + Math.sin((x + z) * k * 2.1 + tt * sp * 1.7) * 0.18);
  return { hAt: (x: number, z: number, f: number) => y0 + hAt(x - cx, z - cz, f / 30), pose: (f: number) => { const tt = f / 30;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], fall = Math.min(1, (S / 2 - Math.max(Math.abs(x), Math.abs(z))) / (S * 0.15)); p.setY(i, hAt(x, z, tt) * Math.max(0, fall) - 0.25 * o.amp * (1 - Math.max(0, fall))); }
    p.needsUpdate = true; g.computeVertexNormals(); t.offset.set(tt * 0.004, tt * 0.002); } };
};
/** a low two-door sports car (our own wedge: long bonnet, fastback, wide wheels), paint colour, chrome + glass */
export const sportsCar = (paint: string) => {
  const g = new THREE.Group(); const body = std("nkSports" + paint, { color: paint, metalness: 0.5, roughness: 0.22 }), glassM = std("nkSportsGlass", { color: "#1e2a36", metalness: 0.7, roughness: 0.05 });
  const prof = (pts: [number, number][], w: number, m: THREE.Material) => { const sh = new THREE.Shape(); pts.forEach(([a, c], i) => (i ? sh.lineTo(a, c) : sh.moveTo(a, c))); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: w - 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -(w - 0.12) / 2).rotateY(-Math.PI / 2);
    const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  prof([[2.2, 0.3], [2.25, 0.6], [1.0, 0.82], [0.2, 0.86], [-1.6, 0.8], [-2.15, 0.72], [-2.2, 0.3]], 1.9, body);
  prof([[0.25, 0.86], [-0.35, 1.2], [-0.9, 1.2], [-1.75, 0.82]], 1.5, glassM);
  for (const s of [-1, 1]) { vWheel(g, s * 0.85, 1.4, 0.34, 0.3, "#c8ccd0"); vWheel(g, s * 0.85, -1.35, 0.35, 0.32, "#c8ccd0");
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.06), glow("nkSportsHead", "#fff4d8", 1.2)); hl.position.set(s * 0.6, 0.58, 2.24); g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.05), glow("nkSportsTail", "#ff2a1a", 1.2)); tl.position.set(s * 0.6, 0.68, -2.2); g.add(tl); }
  return g;
};
