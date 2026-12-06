// Thief bell r2 (user 2026-11-16: "get the weapon holsters as same quality as theirs ... create the 3d props as well, use the
// textures in the textures folder"). Real three.js props with the user's Poly Haven PBR sets (public/bell/tex, 1k copies of
// textures and Models/): leather holster + belt loop, a Colt-style single-action revolver (blued + walnut, the sheriff's nickel +
// ivory), the crank box (planks, rusty iron straps, padlock, crank with a wooden or polish-black knob), the stool, a whiskey
// tumbler, a bottle, the open tin of boot polish, the stained rag. Ink: an inverted-hull outline in the cards' plum ink.
// For the sheets and the cards each prop is rendered offscreen to a sprite at the angle it is seen from (setProps3D hooks in
// engine/toon.ts); in the film the same builders go into the world as meshes.
import * as THREE from "three";
import { bottleLabelDraw, tinLabelDraw } from "./paper"; // runtime-only use (paper.ts imports helpers back from here)
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { staticFile } from "remotion";
import { Pen, Hold, Outfit, setProps3D, setFabric } from "../../engine/toon";

type P2 = [number, number];
const TEX: Record<string, THREE.Texture> = {};
export const IMG: Record<string, HTMLImageElement> = {};
const NAMES = ["leather_diff", "leather_nor", "leather_rough", "leather2_diff", "cherry_diff", "cherry_nor", "darkwood_diff", "darkwood_nor", "darkwood_rough",
  "metal_diff", "metal_nor", "rust_diff", "stair_planks_diff", "stair_planks_nor", "linen_diff", "wool_diff", "velvet_diff", "satin_diff",
  "hessian_diff", "hessian_nor", "plank_flooring_04_diff", "plank_flooring_04_nor", "distressed_painted_planks_diff", "distressed_painted_planks_nor", "wplanks_diff", "wplanks_nor", "wplanks_rough", "rust_nor",
  ...["brown_leather", "leather_white", "metal_plate"].flatMap((a) => ["diff", "nor", "rough"].map((m) => `ph_${a}_${m}`)), // Poly Haven 1k (CC0), cash case
  // v2 saloon (2026-11-17, user: "download more textures, everything looks the same"): Poly Haven 1k CC0 sets
  ...["old_wooden_floor_02", "raw_wooden_floor_01", "old_planks_02", "dark_paneled_wood", "decrepit_wallpaper", "peeling_painted_wall", "planks_brown_10",
    "lacquered_cherry_wood", "dark_wood", "raw_plank_wall", "plastered_wall_04", "dirty_carpet", "quatrefoil_jacquard_fabric", "green_rough_planks",
    "blue_painted_planks", "brown_planks_05", "raked_dirt", "corrugated_iron"].flatMap((a) => ["diff", "nor"].map((m) => `ph_${a}_${m}`)),
  ...["n100", "n20g", "n10", "n5", "n20s"].flatMap((k) => [`note_${k}_f`, `note_${k}_b`])]; // real 1878-1890 US notes, Smithsonian NNC scans via Wikimedia Commons (public domain)
/** cloth keys for Outfit.fabric (soft-lit into the shirts / vests by the engine) */
const FABRICS: [string, string][] = [["linen", "linen_diff"], ["wool", "wool_diff"], ["velvet", "velvet_diff"], ["satin", "satin_diff"], ["leather", "leather2_diff"]];

let ready: Promise<void> | null = null;
export const loadBell = () => ready ??= Promise.all(NAMES.map((n) => new Promise<void>((ok, bad) => {
  const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => bad(new Error("bell tex " + n)); im.src = staticFile(`bell/tex/${n}.jpg`);
}))).then(() => {
  for (const n of NAMES) { const t = new THREE.Texture(IMG[n]); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (/diff/.test(n)) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; }
  for (const [k, n] of FABRICS) setFabric(k, IMG[n], 512, 3.2);
  setProps3D(hold3d, holster3d, badge3d);
});

// ---------------- materials ----------------
export const tx = (n: string, rx = 1, ry = rx) => { const t = TEX[n].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
const MATS: Record<string, THREE.Material> = {};
export const M = (key: string, mk: () => THREE.Material) => MATS[key] ??= Object.assign(mk(), { name: key }); // name = key: the Blender export re-materials by it
export const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const blued = () => M("blued", () => std({ color: "#7a8698", map: tx("metal_diff", 0.5), normalMap: tx("metal_nor", 0.5), normalScale: new THREE.Vector2(0.3, 0.3), metalness: 0.75, roughness: 0.34 }));
const nickel = () => M("nickel", () => std({ color: "#f4f6fa", emissive: "#2a2c30", map: tx("metal_diff", 0.5), normalMap: tx("metal_nor", 0.5), normalScale: new THREE.Vector2(0.2, 0.2), metalness: 0.75, roughness: 0.28 }));
const walnut = () => M("walnut", () => std({ color: "#c08a5c", map: tx("cherry_diff", 0.35), normalMap: tx("cherry_nor", 0.35), roughness: 0.38 }));
const ivory = () => M("ivory", () => std({ color: "#f2ead6", roughness: 0.32, map: tx("cherry_diff", 0.3), }));
export const brass = () => M("brass", () => std({ color: "#e0b04e", metalness: 0.9, roughness: 0.28 }));
export const darkM = () => M("dark", () => std({ color: "#15141a", roughness: 0.6 }));
export const leather = (col: string) => M("leather" + col, () => std({ color: new THREE.Color(col).lerp(new THREE.Color("#ffffff"), 0.6), map: tx("leather_diff", 3), normalMap: tx("leather_nor", 3), normalScale: new THREE.Vector2(0.45, 0.45), roughnessMap: tx("leather_rough", 3), roughness: 0.7 }));
const stitch = () => M("stitch", () => std({ color: "#efe0bc", roughness: 0.8 }));
const plank = () => M("plank", () => std({ color: "#d9a874", map: tx("stair_planks_diff", 0.5, 0.25), normalMap: tx("stair_planks_nor", 0.5, 0.25), roughness: 0.75 }));
export const dwood = () => M("dwood", () => std({ color: "#c8956a", map: tx("darkwood_diff", 0.6), normalMap: tx("darkwood_nor", 0.6), roughnessMap: tx("darkwood_rough", 0.6) }));
export const cherry = () => M("cherry", () => std({ color: "#e0a070", map: tx("cherry_diff", 0.8), normalMap: tx("cherry_nor", 0.8), roughness: 0.42 }));
const rust = () => M("rust", () => std({ color: "#8a7a70", map: tx("rust_diff", 0.4), metalness: 0.55, roughness: 0.7 }));
const polish = () => M("polish", () => std({ color: "#1a1820", roughness: 0.12, metalness: 0.1 }));
/** a lit lamp chimney: warm, glowing (unlit by the scene, so the bloom picks it up), see-through to the flame */
export const lampGlassM = () => M("lampGlass", () => new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.6, depthWrite: false }));
export const glassM = () => M("glass", () => new THREE.MeshPhysicalMaterial({ color: "#e4f0f4", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false }));
const amber = () => M("amber", () => new THREE.MeshPhysicalMaterial({ color: "#b0581a", roughness: 0.05, transparent: true, opacity: 0.74, clearcoat: 1 }));
export const bottleGlass = () => M("bottleGlass", () => new THREE.MeshPhysicalMaterial({ color: "#5a3416", roughness: 0.08, transparent: true, opacity: 0.93, clearcoat: 1 }));
const cork = () => M("cork", () => std({ color: "#b98e5a", roughness: 0.9, map: tx("darkwood_diff", 0.2) }));
const tinM = () => M("tin", () => std({ color: "#d8b24a", metalness: 0.85, roughness: 0.32, map: tx("metal_diff", 0.3) }));
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const label = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => M(key, () => std({ map: canvasTex(w, h, draw), roughness: 0.65 }));
// clean = the rag in his hand on screen (#143 "put the black stuff for no reason"): the polish only shows in the memory (shot 15)
const rag = (clean = false) => M(clean ? "ragClean" : "rag", () => std({ side: THREE.DoubleSide, roughness: 0.95, map: canvasTex(512, 512, (g) => {
  g.fillStyle = "#f6e6c4"; g.fillRect(0, 0, 512, 512); g.globalAlpha = 0.5; g.globalCompositeOperation = "multiply"; g.drawImage(IMG.linen_diff, 0, 0, 512, 512); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  if (clean) return;
  // the boot-polish smears (w1, user: "little details"): soft wiped streaks, not hard-edged blots: overlapping feathered dabs
  // along a few wipe strokes, a dense core fading out, the weave showing through the thin edges, a faint grey halo
  g.globalCompositeOperation = "multiply";
  for (const [x0, y0, x1, y1, w] of [[220, 300, 380, 220, 60], [200, 350, 300, 380, 34], [330, 160, 390, 210, 26], [160, 200, 230, 240, 22]]) {
    for (let k = 0; k <= 40; k++) { const t = k / 40, x = x0 + (x1 - x0) * t + 6 * Math.sin(k * 1.7), y = y0 + (y1 - y0) * t + 5 * Math.cos(k * 2.3), r = w * (0.55 + 0.45 * Math.sin(Math.PI * t)) * (0.85 + 0.15 * Math.sin(k * 3.1));
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(30,26,34,0.55)"); gr.addColorStop(0.55, "rgba(40,36,44,0.3)"); gr.addColorStop(1, "rgba(80,76,84,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }
  g.globalCompositeOperation = "source-over";
  g.strokeStyle = "rgba(24,22,30,0.5)"; g.lineCap = "round"; for (let i = 0; i < 5; i++) { g.lineWidth = 3 + i; g.beginPath(); g.moveTo(240 + i * 9, 296 - i * 5); g.quadraticCurveTo(300 + i * 6, 250, 360 + i * 4, 228 - i * 3); g.stroke(); } // finger-drag lines
}) }));

// ---------------- the ink hull ----------------
const INKC = "#241726";
const inkMat = (w: number) => M("ink" + w, () => { const m = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${w.toFixed(5)};`); }; return m; });
export const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], ink = 0.0018) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.rotation.set(...rot); g.add(mesh);
  if (ink > 0) { const h = geo.clone(); h.deleteAttribute("uv"); h.deleteAttribute("normal"); const hm = mergeVertices(h, 1e-4); hm.computeVertexNormals(); mesh.add(new THREE.Mesh(hm, inkMat(ink))); }
  return mesh;
};
const ext = (pts: P2[], depth: number, bevel = 0, seg = 2) => {
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 12 }).translate(0, 0, -depth / 2);
};
const cyl = (r: number, h: number, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

// ---------------- builders (metres; origins = where a hand / hip holds them) ----------------
/** single-action revolver (Colt 1873 pattern), barrel along +x, origin = the middle of the grip. r2 (verifier: "crude blocks"):
 *  bevelled frame with top strap + recoil shield, a lathe-turned fluted cylinder with chambers, crowned barrel + base pin, ejector
 *  rod + head, blade sight, a rounded hammer spur, a tube trigger guard bow, steel backstrap + butt, checkered grip panels with
 *  a medallion. fancy = the sheriff's nickel + ivory with a gold medallion. */
const v2 = ([x, y]: P2) => new THREE.Vector2(x, y);
export const tube = (pts: [number, number, number][], r: number, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed), 40, r, 8, closed);
const checker = () => M("checker", () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, depthWrite: false, side: THREE.DoubleSide, map: canvasTex(256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); c.strokeStyle = "rgba(30,16,8,0.55)"; c.lineWidth = 3;
  for (let i = -256; i < 512; i += 14) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i, 256); c.lineTo(i + 256, 0); c.stroke(); }
  c.strokeStyle = "rgba(30,16,8,0.7)"; c.lineWidth = 8; c.strokeRect(12, 12, 232, 232); }) }));
export const revolver = (fancy = false) => {
  const g = new THREE.Group(), steel = fancy ? nickel() : blued(), grip = fancy ? ivory() : walnut();
  add(g, ext([[-0.034, 0.026], [0.074, 0.026], [0.079, 0.034], [0.079, 0.08], [0.071, 0.087], [0.022, 0.091], [-0.026, 0.085], [-0.04, 0.071], [-0.043, 0.05]], 0.022, 0.0035, 3), steel); // frame
  add(g, box(0.05, 0.003, 0.012), darkM(), [-0.002, 0.093, 0], [0, 0, 0.06], 0); // the top-strap sight groove
  const cy = add(g, new THREE.LatheGeometry(([[0, -0.022], [0.017, -0.022], [0.0215, -0.0185], [0.0215, 0.0185], [0.017, 0.022], [0, 0.022]] as P2[]).map(v2), 28).rotateZ(-Math.PI / 2), steel, [0.049, 0.059, 0]);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    add(cy, box(0.026, 0.0055, 0.0045), darkM(), [0, 0.0198 * Math.cos(a), 0.0198 * Math.sin(a)], [a, 0, 0], 0); // flutes
    add(cy, cyl(0.0042, 0.002, 12).rotateZ(Math.PI / 2), darkM(), [0.0225, 0.012 * Math.cos(a + Math.PI / 6), 0.012 * Math.sin(a + Math.PI / 6)], [0, 0, 0], 0); } // chambers
  add(g, cyl(0.0088, 0.15, 20).rotateZ(Math.PI / 2), steel, [0.152, 0.07, 0]); // barrel
  add(g, cyl(0.0098, 0.006, 20).rotateZ(Math.PI / 2), steel, [0.224, 0.07, 0], [0, 0, 0], 0.0012); // the muzzle crown
  add(g, cyl(0.0036, 0.003, 12).rotateZ(Math.PI / 2), darkM(), [0.2275, 0.07, 0], [0, 0, 0], 0); // bore
  add(g, cyl(0.0095, 0.008, 20).rotateZ(Math.PI / 2), steel, [0.082, 0.07, 0], [0, 0, 0], 0.0012); // barrel shank
  add(g, cyl(0.0052, 0.1, 14).rotateZ(Math.PI / 2), steel, [0.128, 0.054, 0]); // ejector housing
  add(g, cyl(0.0058, 0.006, 14).rotateZ(Math.PI / 2), steel, [0.18, 0.054, 0], [0, 0, 0], 0.001); // ejector head
  add(g, cyl(0.004, 0.024, 10), steel, [0.084, 0.052, 0], [Math.PI / 2, 0, 0], 0.001); // base pin
  add(g, ext([[0, 0], [0.008, 0], [0.006, 0.01], [0.001, 0.01]], 0.0025, 0.0005), steel, [0.212, 0.078, 0]); // blade sight
  add(g, ext([[-0.028, 0.07], [-0.02, 0.083], [-0.028, 0.098], [-0.042, 0.11], [-0.057, 0.106], [-0.052, 0.098], [-0.042, 0.094], [-0.037, 0.078]], 0.009, 0.0015, 2), steel); // hammer
  add(g, tube([[0.031, 0.027, 0], [0.032, 0.012, 0], [0.022, -0.002, 0], [0.006, -0.001, 0], [-0.006, 0.012, 0], [-0.01, 0.027, 0]], 0.0032), fancy ? brass() : steel); // trigger guard bow
  add(g, ext([[0.008, 0.028], [0.013, 0.028], [0.01, 0.012], [0.003, 0.004], [0.004, 0.012]], 0.004, 0.0006), steel, [0, 0, 0], [0, 0, 0], 0.001); // trigger
  add(g, tube([[-0.043, 0.05, 0], [-0.049, 0.02, 0], [-0.054, -0.015, 0], [-0.056, -0.045, 0], [-0.05, -0.066, 0]], 0.0045), fancy ? brass() : steel); // backstrap
  add(g, box(0.03, 0.006, 0.022), fancy ? brass() : steel, [-0.034, -0.071, 0], [0, 0, 0.32]); // butt
  const gp: P2[] = [[-0.032, 0.03], [0.008, 0.03], [0.003, -0.014], [-0.008, -0.052], [-0.03, -0.068], [-0.046, -0.056], [-0.047, -0.016], [-0.04, 0.014]];
  add(g, ext(gp, 0.022, 0.004, 3), grip); // grip panels
  const inner = gp.map(([x, y]): P2 => [-0.02 + (x + 0.02) * 0.72, -0.018 + (y + 0.018) * 0.72]), sh = new THREE.Shape(); inner.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const sg = new THREE.ShapeGeometry(sh); sg.computeBoundingBox(); const bb = sg.boundingBox!, uv = sg.attributes.uv, ps = sg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (ps.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
  if (!fancy) for (const z of [-0.0152, 0.0152]) add(g, sg.clone(), checker(), [0, 0, z], [0, 0, 0], 0); // checkering
  for (const z of [-0.0155, 0.0155]) add(g, cyl(0.005, 0.0015, 16).rotateX(Math.PI / 2), fancy ? brass() : steel, [-0.022, -0.02, z], [0, 0, 0], 0.0008); // medallion / screw
  return g;
};
/** a Mexican loop holster on its belt strap, the revolver seated in it (grip raking back), origin = the belt. r2: puffy moulded
 *  body, a tooled border groove, welt stitching all round, the big loop with its own stitch rows + brass rivets, a tie-down thong */
export const holster = (col = "#6a3a20", fancy = false) => {
  const g = new THREE.Group(), lm = leather(col), dk = leather(new THREE.Color(col).multiplyScalar(0.72).getStyle()), groove = leather(new THREE.Color(col).multiplyScalar(0.45).getStyle());
  add(g, ext([[-0.05, 0.03], [0.05, 0.03], [0.055, -0.05], [-0.055, -0.05]], 0.012, 0.003), dk, [0, 0, -0.012]); // the belt-loop strap
  const pts: P2[] = [[-0.042, -0.025], [0.045, -0.025], [0.037, -0.12], [0.031, -0.2], [0.021, -0.27], [0.005, -0.305], [-0.011, -0.3], [-0.024, -0.27], [-0.032, -0.2], [-0.037, -0.12]];
  const body = new THREE.Group(); body.rotation.z = 0.12; body.position.z = 0.012; g.add(body);
  add(body, ext(pts, 0.024, 0.011, 4), lm);
  const cx = 0.003, cy = -0.16, inset = (k: number) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k] as P2), zf = 0.0236;
  const ring = (q: P2[], k: number) => { const L: [number, number, number][] = []; for (let i = 0; i < q.length; i++) { const a = q[i], c = q[(i + 1) % q.length]; for (let t = 0; t < 1; t += 1 / k) L.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, zf]); } return L; };
  add(body, tube(ring(inset(0.7), 3), 0.0013, true), groove, [0, 0, 0], [0, 0, 0], 0); // the tooled border
  const st = ring(inset(0.86), 1);
  for (let i = 0; i < st.length; i++) { const a = st[i], c = st[(i + 1) % st.length], n = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.011)), ang = Math.atan2(c[1] - a[1], c[0] - a[0]);
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; add(body, box(0.0062, 0.0022, 0.0018), stitch(), [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, zf + 0.0004], [0, 0, ang], 0); } } // welt stitching
  const loop = add(body, ext([[-0.056, 0], [0.056, 0], [0.051, -0.052], [-0.051, -0.052]], 0.05, 0.006, 3), dk, [0, -0.06, 0]); // the big loop
  for (const y of [-0.006, -0.046]) for (let x = -0.044; x <= 0.045; x += 0.011) add(loop, box(0.0062, 0.0022, 0.0018), stitch(), [x, y, 0.0315], [0, 0, 0], 0);
  for (const x of [-0.04, 0.04]) add(loop, cyl(0.004, 0.003, 12).rotateX(Math.PI / 2), brass(), [x, -0.026, 0.0318], [0, 0, 0], 0.0008); // rivets
  add(body, tube([[0.004, -0.3, 0.006], [0.012, -0.33, 0.01], [0.03, -0.35, 0.008], [0.05, -0.355, 0]], 0.0028), dk); // the tie-down thong
  const gun = revolver(fancy); gun.rotation.z = -Math.PI / 2 - 0.12; gun.position.set(-0.07, 0.012, 0.012); g.add(gun);
  return g;
};
/** the crank box (an empty crate the sheriff says rings a bell). r3 (user: "the box looks bad"): rounded hand-cut boards, each
 *  its own tone and grain (dark wood texture), dark gaps between them, a thick overhanging lid on two back hinges, riveted iron
 *  corner brackets, a drilled sound-hole grille with an engraved brass bell plaque (the bell the sheriff says is inside), a brass
 *  hasp + padlock, and the crank: a brass boss plate, an iron arm, a turned cherry knob (polish-black + drips when dirty).
 *  Origin on the floor under its middle; crank = the arm's turn (rad). */
const TONES = ["#f0b47a", "#e2a26a", "#f4c08c", "#d8985e", "#ecb07a", "#e6a872"];
export const board = (i: number) => M("board" + (i % 12), () => {
  const t = tx("darkwood_diff", 0.7, 0.22), n = tx("darkwood_nor", 0.7, 0.22), r = tx("darkwood_rough", 0.7, 0.22);
  for (const q of [t, n, r]) q.offset.set((i * 0.371) % 1, (i * 0.137) % 1);
  return std({ color: TONES[i % TONES.length], map: t, normalMap: n, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: r, roughness: 0.85 });
});
export const iron = () => M("iron", () => std({ color: "#5a5660", map: tx("rust_diff", 0.35), normalMap: tx("rust_nor", 0.35), metalness: 0.55, roughness: 0.55 }));
export const RB = (w: number, h: number, d: number, r = 0.006) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, 0.45 * Math.min(w, h, d)));
export const lath = (pts: P2[], seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0004), y)), seg);
const engr = (key: string, draw: (c: CanvasRenderingContext2D) => void, metal = true) => M(key, () => std({ map: canvasTex(512, 256, draw), metalness: metal ? 0.85 : 0, roughness: metal ? 0.3 : 0.7 }));
export const crankBox = (dirty = false, crank = 0, show = false) => { // show: the spotlight-stage box (#142): a lid that opens on its hinges (group "lid", rotation.x < 0 = open) over a hollow inside with a real brass bell (group "bell": rise y, swing z; "clapper")
  const g = new THREE.Group(), W = 0.52, H = 0.4, D = 0.38, n = 4, pw = H / n;
  if (show) add(g, box(W - 0.03, H - 0.02, D - 0.03), M("boxInside", () => std({ color: "#3a2416", roughness: 0.95, side: THREE.BackSide })), [0, H / 2, 0], [0, 0, 0], 0); // hollow: only the far inner faces draw
  else add(g, box(W - 0.03, H - 0.02, D - 0.03), darkM(), [0, H / 2, 0], [0, 0, 0], 0); // the dark inside, seen through the board gaps
  for (let i = 0; i < n; i++) {
    const y = pw * (i + 0.5);
    for (const s of [-1, 1]) add(g, RB(W, pw - 0.01, 0.026), board(i * 2 + (s > 0 ? 1 : 0)), [0, y, s * (D / 2 - 0.013)], [0, 0, 0.004 * (i % 2 ? 1 : -1)]);
    for (const s of [-1, 1]) add(g, RB(0.026, pw - 0.01, D - 0.05), board(i * 3 + (s > 0 ? 2 : 5)), [s * (W / 2 - 0.013), y, 0]);
  }
  const LD = (D + 0.05) / 3, HY = H + 0.012, HZ = -D / 2 - 0.022;
  const lid = new THREE.Group(); lid.name = "lid"; lid.position.set(0, HY, HZ); g.add(lid); // pivots on the back hinge pins
  for (let i = 0; i < 3; i++) add(lid, RB(W + 0.05, 0.034, LD - 0.008, 0.009), board(8 + i), [0, H + 0.017 - HY, -LD + i * LD - HZ]); // the lid
  for (const x of [-0.16, 0.16]) { add(lid, RB(0.07, 0.006, 0.05, 0.002), iron(), [x, H + 0.036 - HY, -D / 2 + 0.01 - HZ]); add(g, cyl(0.007, 0.07, 12).rotateZ(Math.PI / 2), iron(), [x, HY, HZ]); } // hinges
  if (show) { // the bell on a bracket inside: brass, lathe-turned, a clapper ball on a rod
    const bell = new THREE.Group(); bell.name = "bell"; bell.position.set(0, H - 0.03, 0); g.add(bell);
    // #159 "a peach in the dark": a real hand-bell silhouette (crown, shoulder, waist, a flared lip with a bead), bigger, and a
    // polished brass that reads gold without an environment to reflect (low metalness, warm self-light, a crisp highlight)
    const bellM = M("bellBrass", () => std({ color: "#ffd060", metalness: 0.12, roughness: 0.3, emissive: "#b07a18", emissiveIntensity: 0.42 }));
    bell.scale.setScalar(1.35);
    add(bell, new THREE.TorusGeometry(0.022, 0.006, 10, 24), bellM, [0, 0.016, 0]); // the yoke ring on the crown
    add(bell, lath([[0.0, -0.186], [0.097, -0.186], [0.103, -0.18], [0.099, -0.172], [0.086, -0.158], [0.068, -0.135], [0.056, -0.105], [0.051, -0.07], [0.05, -0.036], [0.044, -0.014], [0.028, -0.002], [0.0, 0.0]], 48), bellM, [0, 0, 0], [0, 0, 0], 0.0025); // profile bottom-up: outward faces (top-down turned it inside out, the ink hull showed through: the "dark peach")
    add(bell, new THREE.TorusGeometry(0.1, 0.004, 8, 48).rotateX(Math.PI / 2), bellM, [0, -0.176, 0], [0, 0, 0], 0); // the lip bead
    add(bell, new THREE.TorusGeometry(0.052, 0.003, 8, 40).rotateX(Math.PI / 2), bellM, [0, -0.07, 0], [0, 0, 0], 0); // a turned band
    const cl = new THREE.Group(); cl.name = "clapper"; cl.position.set(0, -0.03, 0); bell.add(cl);
    add(cl, cyl(0.003, 0.12, 8), iron(), [0, -0.06, 0]); add(cl, new THREE.SphereGeometry(0.018, 14, 10), iron(), [0, -0.13, 0], [0, 0, 0], 0.001);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0.05, H - 0.045]) { // L-shaped corner brackets + rivets
    add(g, RB(0.075, 0.07, 0.007, 0.003), iron(), [sx * (W / 2 - 0.035), y, sz * (D / 2 + 0.003)]);
    add(g, RB(0.007, 0.07, 0.075, 0.003), iron(), [sx * (W / 2 + 0.003), y, sz * (D / 2 - 0.035)]);
    for (const dy of [-0.018, 0.018]) { add(g, new THREE.SphereGeometry(0.0055, 10, 8), iron(), [sx * (W / 2 - 0.022), y + dy, sz * (D / 2 + 0.008)], [0, 0, 0], 0.001);
      add(g, new THREE.SphereGeometry(0.0055, 10, 8), iron(), [sx * (W / 2 + 0.008), y + dy, sz * (D / 2 - 0.022)], [0, 0, 0], 0.001); }
  }
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = -0.125 + c * 0.05, y = 0.13 + r * 0.06; // the sound-hole grille
    add(g, cyl(0.013, 0.004, 20).rotateX(Math.PI / 2), M("holeRim", () => std({ color: "#7a4a24", roughness: 0.9 })), [x, y, D / 2 + 0.0005], [0, 0, 0], 0);
    add(g, cyl(0.0095, 0.006, 20).rotateX(Math.PI / 2), darkM(), [x, y, D / 2 + 0.0012], [0, 0, 0], 0); }
  add(g, RB(0.2, 0.052, 0.006, 0.003), engr("bellPlaque", (c) => { c.fillStyle = "#d9a94a"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#7a5418"; c.lineWidth = 14; c.strokeRect(14, 14, 484, 228);
    c.fillStyle = "#5a3a10"; c.beginPath(); c.moveTo(110, 70); c.quadraticCurveTo(150, 60, 160, 120); c.lineTo(175, 190); c.lineTo(45, 190); c.lineTo(60, 120); c.quadraticCurveTo(70, 60, 110, 70); c.fill(); c.beginPath(); c.arc(110, 205, 14, 0, 7); c.fill();
    c.font = "bold 84px Georgia"; c.textAlign = "left"; c.fillText("BELL", 205, 160); }), [0, H * 0.73, D / 2 + 0.004]);
  for (const x of [-0.088, 0.088]) add(g, cyl(0.004, 0.004, 10).rotateX(Math.PI / 2), brass(), [x, H * 0.73, D / 2 + 0.008], [0, 0, 0], 0);
  // hasp + staple + padlock (user #116: "the lock just looks like its floating", "real physics"), posed in set.ts poseSet:
  // the staple is a riveted iron loop out of the front; the hasp is an iron strap hinged on the lid's front edge (group "hasp",
  // rotation.x 0 = hanging over the staple, -3pi/2 = flipped back onto the lid) with a slot the staple pokes through; the
  // padlock (group "padlock", origin = the staple's eye, where its shackle passes through) hangs from it, its brass body
  // (group "lockBody", y -0.016 = open) under a steel shackle
  const LX = 0.17, eyeY = H - 0.06;
  add(g, RB(0.05, 0.062, 0.004, 0.002), iron(), [LX, eyeY, D / 2 + 0.002]); // the staple plate
  for (const dy of [-0.022, 0.022]) add(g, new THREE.SphereGeometry(0.005, 10, 8), iron(), [LX, eyeY + dy, D / 2 + 0.005], [0, 0, 0], 0.0008);
  add(g, new THREE.TorusGeometry(0.014, 0.004, 8, 16, Math.PI).rotateZ(-Math.PI / 2).rotateY(-Math.PI / 2), iron(), [LX, eyeY, D / 2 + 0.004], [0, 0, 0], 0.001); // the loop
  const hasp = new THREE.Group(); hasp.name = "hasp"; hasp.position.set(LX, H + 0.034, D / 2 + 0.006); g.add(hasp);
  if (show) { hasp.position.set(LX, H + 0.034 - HY, D / 2 + 0.006 - HZ); hasp.rotation.x = -1.5 * Math.PI + 0.05; lid.add(hasp); } // open: flipped back onto the lid, rides it
  add(hasp, cyl(0.007, 0.05, 12).rotateZ(Math.PI / 2), iron(), [0, 0, 0]); // the hinge knuckle
  add(hasp, RB(0.044, 0.12, 0.005, 0.002), iron(), [0, -0.062, 0.006]); // the strap (its slot over the staple at -0.094)
  add(hasp, RB(0.012, 0.036, 0.006, 0.002), darkM(), [0, -0.094, 0.0062], [0, 0, 0], 0);
  const lock = new THREE.Group(); lock.name = "padlock"; lock.position.set(LX, eyeY, D / 2 + 0.017); g.add(lock); lock.visible = !show;
  add(lock, tube([[-0.022, -0.05, 0], [-0.022, -0.02, 0], [-0.016, -0.004, 0], [0, 0.003, 0], [0.016, -0.004, 0], [0.022, -0.02, 0], [0.022, -0.05, 0]], 0.0045), M("shackle", () => std({ color: "#c8ccd2", metalness: 0.85, roughness: 0.3 })), [0, 0, 0], [0, 0, 0], 0.0008);
  const body = new THREE.Group(); body.name = "lockBody"; lock.add(body);
  add(body, RB(0.072, 0.08, 0.03, 0.012), brass(), [0, -0.09, 0]);
  add(body, ext([[-0.004, -0.013], [0.004, -0.013], [0.0026, 0.005], [-0.0026, 0.005]], 0.002), darkM(), [0, -0.095, 0.0152], [0, 0, 0], 0); add(body, cyl(0.006, 0.002, 12).rotateX(Math.PI / 2), darkM(), [0, -0.088, 0.0152], [0, 0, 0], 0); // keyhole
  const ax = new THREE.Group(); ax.position.set(W / 2 + 0.006, H * 0.52, 0); ax.rotation.x = crank; g.add(ax);
  add(ax, cyl(0.05, 0.01, 32).rotateZ(Math.PI / 2), brass(), [0.004, 0, 0]); // boss plate
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.6; add(ax, new THREE.SphereGeometry(0.005, 8, 6), iron(), [0.01, 0.036 * Math.cos(a), 0.036 * Math.sin(a)], [0, 0, 0], 0.0008); }
  add(ax, cyl(0.011, 0.04, 14).rotateZ(Math.PI / 2), iron(), [0.026, 0, 0]); // axle
  add(ax, tube([[0.042, 0, 0], [0.05, -0.04, 0], [0.052, -0.1, 0], [0.052, -0.15, 0]], 0.0085), iron()); // the arm
  add(ax, lath([[0.008, 0], [0.016, 0.008], [0.02, 0.03], [0.017, 0.056], [0.011, 0.066], [0, 0.068]], 24).rotateZ(-Math.PI / 2), dirty ? polish() : cherry(), [0.056, -0.15, 0]).name = "knob";
  if (dirty) { for (const [x, r, l] of [[0.07, 0.007, 1.8], [0.095, 0.005, 2.4], [0.11, 0.004, 1.5]] as const) add(ax, new THREE.SphereGeometry(r, 10, 8).scale(1, l, 1), polish(), [x, -0.168 - r * l * 0.4, 0.012], [0, 0, 0], 0.0008); // drips
    add(ax, new THREE.SphereGeometry(0.02, 12, 8).scale(0.2, 1, 1.4), polish(), [0.01, -0.02, 0.015], [0, 0, 0], 0); } // a smudge on the boss plate
  return g;
};
/** the sheriff's bar stool: a turned seat with a worn rounded edge, four tapered legs with turned rings, an iron foot ring */
export const stool = () => {
  const g = new THREE.Group(), h = 0.64;
  add(g, lath([[0, -0.03], [0.17, -0.03], [0.195, -0.022], [0.205, -0.005], [0.2, 0.012], [0.18, 0.02], [0, 0.024]], 40), cherry(), [0, h, 0]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4, lg = new THREE.Group(); lg.position.set(0.13 * Math.cos(a), h - 0.02, 0.13 * Math.sin(a)); lg.rotation.set(-0.13 * Math.sin(a), 0, 0.13 * Math.cos(a)); g.add(lg);
    add(lg, lath([[0.017, -h + 0.02], [0.02, -0.42], [0.026, -0.4], [0.02, -0.38], [0.024, -0.08], [0.03, -0.05], [0.024, 0]], 14), dwood()); }
  add(g, new THREE.TorusGeometry(0.17, 0.009, 10, 40).rotateX(Math.PI / 2), iron(), [0, 0.24, 0]);
  return g;
};
/** a six-point ball-tipped badge (sheriff gold "SHERIFF" / deputy nickel "DEPUTY"): a bevelled star, ball tips, a raised
 *  engraved centre disc with a rim; origin = its middle, face = +z */
const goldM = () => M("goldBadge", () => std({ color: "#ffd870", metalness: 0.7, roughness: 0.3, emissive: "#3a2a08", map: tx("metal_diff", 0.2), normalMap: tx("metal_nor", 0.2), normalScale: new THREE.Vector2(0.15, 0.15) }));
export const badge = (gold = true) => {
  const g = new THREE.Group(), met = gold ? goldM() : nickel(), R = 0.032, r = 0.018, pts: P2[] = [];
  for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + (i * Math.PI) / 6, q = i % 2 ? r : R; pts.push([q * Math.cos(a), q * Math.sin(a)]); }
  add(g, ext(pts, 0.003, 0.0018, 3), met, [0, 0, 0], [0, 0, 0], 0.0007);
  for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + (i * Math.PI) / 3; add(g, new THREE.SphereGeometry(0.0055, 14, 10), met, [(R + 0.003) * Math.cos(a), (R + 0.003) * Math.sin(a), 0], [0, 0, 0], 0.0007); }
  add(g, cyl(0.014, 0.003, 36).rotateX(Math.PI / 2), met, [0, 0, 0.003], [0, 0, 0], 0.0006);
  add(g, new THREE.CircleGeometry(0.0128, 36), M(gold ? "badgeFaceG" : "badgeFaceN", () => std({ metalness: 0.9, roughness: 0.3, map: canvasTex(256, 256, (c) => {
    c.fillStyle = gold ? "#e8b84a" : "#d8dce2"; c.fillRect(0, 0, 256, 256); c.fillStyle = gold ? "#5a3a10" : "#3a3e48"; c.textAlign = "center";
    c.font = "bold 46px Georgia"; c.fillText(gold ? "SHERIFF" : "DEPUTY", 128, 146); c.lineWidth = 6; c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke();
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; c.beginPath(); c.arc(128 + 72 * Math.cos(a + 0.6), 128 + 72 * Math.sin(a + 0.6), 6, 0, 7); c.fill(); } }) })), [0, 0, 0.0046], [0, 0, 0], 0);
  add(g, new THREE.TorusGeometry(0.0132, 0.0011, 8, 40), met, [0, 0, 0.0046], [0, 0, 0], 0);
  return g;
};
/** the saloon outhouse: weathered plank walls, a slanted board roof, a corner-post frame, and the door with the little
 *  crescent-moon hole (the "little hole in the door" of line 10) on two strap hinges, Z-braced, a wooden turn-button latch.
 *  open = the door's swing (rad). Origin on the floor under its middle, the door at +z. */
const wplank = (i: number) => M("wpl" + (i % 8), () => {
  const t = tx("wplanks_diff", 0.125, 1), n = tx("wplanks_nor", 0.125, 1), r = tx("wplanks_rough", 0.125, 1);
  for (const q of [t, n, r]) q.offset.set((i * 0.125) % 1, (i * 0.31) % 1);
  return std({ color: ["#e8c49a", "#dcb68a", "#f0cca2", "#d4ac80"][i % 4], map: t, normalMap: n, roughnessMap: r, roughness: 0.9 });
});
export const outhouse = (open = 0) => {
  const g = new THREE.Group(), W = 0.98, D = 0.98, Hf = 2.15, Hb = 1.95, bw = W / 8;
  add(g, RB(W + 0.06, 0.06, D + 0.06, 0.01), board(3), [0, 0.03, 0]); // the floor platform
  for (let i = 0; i < 8; i++) { const x = -W / 2 + bw * (i + 0.5); add(g, RB(bw - 0.006, Hb, 0.03, 0.006), wplank(i), [x, Hb / 2, -D / 2]); } // back wall
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const z = -D / 2 + bw * (i + 0.5), h = Hb + ((Hf - Hb) * (i + 0.5)) / 8; add(g, RB(0.03, h, bw - 0.006, 0.006), wplank(i + (s > 0 ? 3 : 5)), [s * W / 2, h / 2, z]); }
  for (const s of [-1, 1]) add(g, RB(0.07, Hf, 0.07, 0.01), board(4 + (s > 0 ? 1 : 0)), [s * (W / 2 - 0.02), Hf / 2, D / 2]); // front corner posts
  add(g, RB(W, Hf - 1.86, 0.035, 0.008), wplank(2), [0, 1.86 + (Hf - 1.86) / 2, D / 2]); // the header over the door
  const sl = Math.atan2(Hf - Hb, D); // the roof boards
  for (let i = 0; i < 6; i++) add(g, RB((W + 0.26) / 6 - 0.008, 0.035, D + 0.3, 0.008), board(i + 2), [-(W + 0.26) / 2 + ((W + 0.26) / 6) * (i + 0.5), (Hf + Hb) / 2 + 0.03, 0.02], [sl, 0, 0]);
  // the door: one slab with the crescent cut through (a shape hole), grain from the plank texture, battens on the front
  const dw = 0.78, dh = 1.84, door = new THREE.Group(); door.position.set(-dw / 2, 0.065, D / 2 + 0.02); door.rotation.y = -open; g.add(door);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(dw, 0); sh.lineTo(dw, dh); sh.lineTo(0, dh); sh.closePath();
  const mx = dw / 2, my = 1.5, mo = new THREE.Path(); mo.absarc(mx, my, 0.1, 0.7, 2 * Math.PI - 0.7, false); mo.absarc(mx + 0.045, my, 0.078, 2 * Math.PI - 1.0, 1.0, true); sh.holes.push(mo);
  const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -0.0175);
  add(door, dg, M("doorPl", () => std({ color: "#e8c49a", map: tx("wplanks_diff", 1.2, 0.55), normalMap: tx("wplanks_nor", 1.2, 0.55), roughnessMap: tx("wplanks_rough", 1.2, 0.55), roughness: 0.9 })));
  add(door, box(0.2, 0.2, 0.04), M("inv", () => new THREE.MeshBasicMaterial({ visible: false })), [mx, my, 0], [0, 0, 0], 0).name = "moon"; // a framing marker for the close-up
  for (const y of [0.25, 1.15]) add(door, RB(dw - 0.08, 0.1, 0.025, 0.006), board(y > 1 ? 6 : 7), [dw / 2, y, 0.03]); // battens
  { const a = Math.atan2(0.9, dw - 0.16), L = Math.hypot(0.9, dw - 0.16); add(door, RB(L, 0.09, 0.022, 0.006), board(9), [dw / 2, 0.7, 0.028], [0, 0, a]); } // the diagonal brace
  for (const y of [0.28, 1.6]) { add(door, RB(0.26, 0.035, 0.008, 0.003), iron(), [0.13, y, 0.047]); for (const x of [0.04, 0.12, 0.2]) add(door, new THREE.SphereGeometry(0.006, 8, 6), iron(), [x, y, 0.052], [0, 0, 0], 0.0008); } // strap hinges
  add(door, RB(0.1, 0.035, 0.02, 0.006), board(1), [dw - 0.06, 1.0, 0.05], [0, 0, 0.3]); add(door, cyl(0.007, 0.02, 10).rotateX(Math.PI / 2), iron(), [dw - 0.06, 1.0, 0.062], [0, 0, 0], 0); // the turn-button latch
  return g;
};
/** the bank's money sack (hessian texture, a printed "$", the neck gathered and tied with rope) + a few spilled gold coins */
const coinM = () => M("coin", () => std({ color: "#f0c050", metalness: 1, roughness: 0.25 }));
export const moneySack = () => {
  const g = new THREE.Group();
  const mat = M("sack", () => { const nm = tx("hessian_nor", 3, 2); return std({ normalMap: nm, roughness: 0.95, map: canvasTex(1024, 1024, (c) => {
    for (let x = 0; x < 1024; x += 512) for (let y = 0; y < 1024; y += 512) c.drawImage(IMG.hessian_diff, x, y, 512, 512);
    c.globalCompositeOperation = "screen"; c.fillStyle = "#5a4630"; c.fillRect(0, 0, 1024, 1024); // #155 "a lot dull": lighter, warmer canvas
    c.globalCompositeOperation = "multiply"; c.fillStyle = "#ffe2b0"; c.fillRect(0, 0, 1024, 1024); c.globalCompositeOperation = "source-over";
    const ink = (txt: string, x: number, y: number, size: number, col: string, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.font = `bold ${size}px Georgia`; c.textAlign = "center"; // stencil ink: soaked into the weave, patchy
      c.globalAlpha = 0.9; c.fillStyle = col; c.fillText(txt, 0, 0); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 160; i++) { c.globalAlpha = 0.25; c.fillRect(-size * 2 + ((i * 97) % (size * 4)), -size + ((i * 53) % size), 3 + (i % 5), 2); } c.restore(); };
    ink("$", 512, 560, 340, "#1f5a34"); ink("PECOS", 512, 720, 120, "#8e2a1e", -0.02); ink("BANK", 512, 830, 120, "#8e2a1e", 0.015);
    c.strokeStyle = "rgba(142,42,30,0.75)"; c.lineWidth = 10; c.strokeRect(300, 640, 424, 220); }) }); });
  const prof: P2[] = [[0, 0], [0.11, 0.004], [0.165, 0.05], [0.18, 0.13], [0.16, 0.22], [0.105, 0.29], [0.05, 0.325], [0.042, 0.34], [0.058, 0.37], [0.085, 0.4], [0.06, 0.415], [0, 0.41]];
  const geo = lath(prof, 40), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1 + 0.06 * Math.sin(Math.atan2(x, z) * 5 + y * 30) * Math.min(1, y * 6); p.setXYZ(i, x * w, y, z * w); }
  geo.computeVertexNormals();
  add(g, geo, mat, [0, 0, 0], [0, Math.PI, 0]);
  add(g, new THREE.TorusGeometry(0.048, 0.009, 8, 28).rotateX(Math.PI / 2), M("rope", () => std({ color: "#c8a46a", roughness: 0.95, map: tx("hessian_diff", 4) })), [0, 0.335, 0]);
  add(g, tube([[0.04, 0.335, 0.02], [0.07, 0.3, 0.06], [0.08, 0.24, 0.08]], 0.007), M("rope", () => std({ color: "#c8a46a" })));
  add(g, cyl(0.026, 0.004, 24), brass(), [0.085, 0.215, 0.085], [Math.PI / 2, 0, 0.5]); // the bank's brass seal tag on the rope end
  for (const [x, z, a] of [[0.22, 0.12, 0.2], [0.27, 0.05, -0.3], [0.2, 0.2, 0.9]] as const) add(g, cyl(0.022, 0.004, 24), coinM(), [x, 0.002, z], [0, 0, a * 0.1], 0.0008);
  return g;
};
/** three stamped gold bars (a trapezoid profile, bevelled, "FINE GOLD" stamped on the top), stacked */
export const goldBars = () => {
  const g = new THREE.Group(), prof: P2[] = [[-0.045, 0], [0.045, 0], [0.034, 0.038], [-0.034, 0.038]];
  const bar = () => { const b = new THREE.Group(); add(b, ext(prof, 0.19, 0.003, 2), coinM());
    add(b, new THREE.PlaneGeometry(0.06, 0.12), M("stamp", () => std({ transparent: true, metalness: 1, roughness: 0.35, color: "#f0c050", map: canvasTex(256, 512, (c) => { c.clearRect(0, 0, 256, 512); c.strokeStyle = "#8a5a14"; c.lineWidth = 10; c.strokeRect(20, 20, 216, 472);
      c.fillStyle = "#8a5a14"; c.font = "bold 46px Georgia"; c.textAlign = "center"; c.fillText("FINE", 128, 230); c.fillText("GOLD", 128, 290); c.font = "28px Georgia"; c.fillText("999.9", 128, 350); }) })), [0, 0.0412, 0], [-Math.PI / 2, 0, 0], 0); return b; };
  for (const x of [-0.05, 0.05]) { const b = bar(); b.position.set(x, 0, 0); g.add(b); }
  const t = bar(); t.position.set(0, 0.04, 0); t.rotation.y = 0.15; g.add(t);
  return g;
};
/** the robbed bank's safe, door swung open, empty inside: green enamel with gold pinstripes, a chrome dial, a brass lever,
 *  ball feet. open = the door's swing (rad) */
export const safe = (open = 1.9) => {
  const g = new THREE.Group(), W = 0.62, H = 0.78, D = 0.56, t = 0.07;
  const green = M("safeGreen", () => std({ color: "#3d6a48", map: tx("metal_diff", 0.6), normalMap: tx("metal_nor", 0.6), normalScale: new THREE.Vector2(0.25, 0.25), metalness: 0.35, roughness: 0.4 }));
  add(g, RB(W, t, D, 0.02), green, [0, 0.08 + t / 2, 0]); add(g, RB(W, t, D, 0.02), green, [0, 0.08 + H - t / 2, 0]);
  for (const s of [-1, 1]) add(g, RB(t, H, D, 0.02), green, [s * (W / 2 - t / 2), 0.08 + H / 2, 0]);
  add(g, RB(W, H, t, 0.02), green, [0, 0.08 + H / 2, -D / 2 + t / 2]);
  add(g, box(W - 2 * t, H - 2 * t, D - t), M("safeIn", () => std({ color: "#2a2430", roughness: 0.8, side: THREE.BackSide })), [0, 0.08 + H / 2, t / 2], [0, 0, 0], 0); // the empty inside
  add(g, RB(W - 2 * t, 0.012, D - t - 0.02, 0.003), green, [0, 0.08 + H / 2, t / 2]); // the empty shelf
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.SphereGeometry(0.035, 14, 10), brass(), [sx * (W / 2 - 0.06), 0.04, sz * (D / 2 - 0.06)]);
  const door = new THREE.Group(); door.position.set(-W / 2, 0.08 + H / 2, D / 2); door.rotation.y = -open; g.add(door);
  const face = M("safeFace", () => std({ metalness: 0.35, roughness: 0.4, map: canvasTex(512, 640, (c) => { c.fillStyle = "#3d6a48"; c.fillRect(0, 0, 512, 640); c.strokeStyle = "#e8c45a"; c.lineWidth = 8; c.strokeRect(30, 30, 452, 580); c.lineWidth = 3; c.strokeRect(46, 46, 420, 548);
    c.fillStyle = "#e8c45a"; c.font = "bold 54px Georgia"; c.textAlign = "center"; c.fillText("FIRST BANK", 256, 140); for (const [x, y] of [[70, 70], [442, 70], [70, 570], [442, 570]]) { c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); } }) }));
  add(door, RB(W - 0.02, H - 0.02, 0.06, 0.015), face, [W / 2, 0, 0.03]);
  add(door, lath([[0.05, 0], [0.052, 0.01], [0.044, 0.025], [0.02, 0.03], [0, 0.031]], 36).rotateX(Math.PI / 2), M("chrome", () => std({ color: "#e4e8ee", metalness: 1, roughness: 0.15 })), [W / 2, 0.05, 0.06]); // the dial
  add(door, new THREE.TorusGeometry(0.06, 0.006, 8, 40), brass(), [W / 2, 0.05, 0.062]);
  add(door, tube([[W / 2 - 0.04, -0.14, 0.07], [W / 2, -0.16, 0.09], [W / 2 + 0.06, -0.15, 0.08]], 0.01), brass()); // the lever
  for (const y of [0.25, -0.25]) add(door, cyl(0.016, 0.1, 14), M("chrome", () => std({ color: "#e4e8ee" })), [0, y, 0.03]); // hinge barrels
  return g;
};
/** a hanging saloon oil lantern: tin base + cap, a glass globe, a wire cage, a bail handle, a lit flame */
export const lantern = () => {
  const g = new THREE.Group();
  add(g, lath([[0, 0], [0.06, 0], [0.065, 0.01], [0.062, 0.04], [0.04, 0.05], [0, 0.05]]), tinM());
  add(g, lath([[0.032, 0.05], [0.05, 0.08], [0.056, 0.13], [0.048, 0.18], [0.03, 0.2]], 32), lampGlassM(), [0, 0, 0], [0, 0, 0], 0);
  add(g, lath([[0.008, 0.075], [0.014, 0.1], [0.008, 0.13], [0, 0.135]], 16), M("flame", () => new THREE.MeshBasicMaterial({ color: "#fff2c8" })), [0, 0, 0], [0, 0, 0], 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; add(g, tube([[0.062 * Math.cos(a), 0.05, 0.062 * Math.sin(a)], [0.068 * Math.cos(a), 0.13, 0.068 * Math.sin(a)], [0.04 * Math.cos(a), 0.2, 0.04 * Math.sin(a)]], 0.0025), iron(), [0, 0, 0], [0, 0, 0], 0.0006); }
  add(g, lath([[0.035, 0.2], [0.045, 0.215], [0.03, 0.25], [0.012, 0.27], [0, 0.27]]), tinM());
  add(g, tube([[-0.05, 0.22, 0], [-0.05, 0.3, 0], [0, 0.33, 0], [0.05, 0.3, 0], [0.05, 0.22, 0]], 0.0028), iron());
  return g;
};
/** a brass spittoon (lathe, a flared funnel mouth) */
export const spittoon = () => {
  const g = new THREE.Group();
  add(g, lath([[0, 0], [0.09, 0], [0.12, 0.03], [0.125, 0.08], [0.1, 0.12], [0.05, 0.14], [0.045, 0.15], [0.1, 0.18], [0.095, 0.185], [0.04, 0.16], [0.03, 0.14], [0, 0.14]], 40), brass());
  add(g, cyl(0.035, 0.002, 24), darkM(), [0, 0.142, 0], [0, 0, 0], 0);
  return g;
};
/** a whiskey barrel: bulged oak staves (dark wood texture), four iron hoops, a board lid, a brass spigot, "XXX" stencilled */
export const barrel = () => {
  const g = new THREE.Group(), H = 0.86, R0 = 0.24, R1 = 0.28, prof: P2[] = [];
  for (let i = 0; i <= 16; i++) { const y = (i / 16) * H; prof.push([R0 + (R1 - R0) * Math.sin(Math.PI * (i / 16)), y]); }
  add(g, lath([[0, 0], ...prof, [0, H]], 48), M("staves", () => std({ color: "#e0a26c", normalMap: tx("darkwood_nor", 6, 1), roughness: 0.8, map: canvasTex(1024, 512, (c) => {
    for (let k = 0; k < 4; k++) c.drawImage(IMG.darkwood_diff, k * 256, 0, 256, 512);
    c.fillStyle = "rgba(30,16,8,0.6)"; for (let k = 0; k < 24; k++) c.fillRect((k * 1024) / 24, 0, 3, 512); // the stave joints
    c.fillStyle = "rgba(40,20,10,0.85)"; c.font = "bold 90px Georgia"; c.textAlign = "center"; c.save(); c.translate(512, 270); c.scale(1, 1.4); c.fillText("XXX", 0, 30); c.restore(); }) })), [0, 0, 0], [0, Math.PI, 0]);
  for (const y of [0.06, 0.24, H - 0.24, H - 0.06]) { const rr = R0 + (R1 - R0) * Math.sin(Math.PI * (y / H)) + 0.004; add(g, cyl(rr, 0.035, 48, rr), iron(), [0, y, 0], [0, 0, 0], 0.0012); }
  add(g, cyl(R0 - 0.01, 0.02, 40), board(7), [0, H - 0.005, 0]);
  add(g, cyl(0.016, 0.06, 14).rotateX(Math.PI / 2), brass(), [0, 0.2, R1 - 0.02]); add(g, cyl(0.012, 0.03, 12), brass(), [0, 0.2, R1 + 0.02]);
  return g;
};
/** a poker hand: chip stacks (red / white / blue, edge stripes) + two cards fanned on the felt */
export const pokerChips = () => {
  const g = new THREE.Group(), cols = ["#c8322a", "#f2ece0", "#2f5a9a"];
  cols.forEach((col, s) => { const m = M("chip" + s, () => std({ roughness: 0.5, map: canvasTex(256, 32, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 32); c.fillStyle = s === 1 ? "#c8322a" : "#f6f2e8"; for (let k = 0; k < 8; k++) c.fillRect(k * 32 + 8, 0, 12, 32); }) }));
    for (let k = 0; k < 4 + s * 2; k++) add(g, cyl(0.02, 0.0034, 24), m, [-0.05 + s * 0.05, 0.002 + k * 0.0036, (s % 2) * 0.03], [0, k * 0.7, 0], 0.0005); });
  const card = (r: string, x: number, a: number) => add(g, RB(0.063, 0.0008, 0.088, 0.0004), M("card" + r, () => std({ roughness: 0.5, map: canvasTex(256, 360, (c) => { c.fillStyle = "#fbf8f0"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#c8322a"; c.font = "bold 90px Georgia"; c.fillText(r, 20, 100); c.font = "160px Georgia"; c.fillText("♥", 60, 270); }) })), [x, 0.001, 0.07], [0, a, 0], 0.0004);
  card("A", 0.02, 0.2); card("K", 0.05, -0.15);
  return g;
};
/** a whiskey tumbler, origin = its bottom */
export const glass = () => {
  const g = new THREE.Group();
  add(g, new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.038, 0.004], [0.043, 0.088], [0.04, 0.088], [0.035, 0.014], [0, 0.014]].map(([x, y]) => new THREE.Vector2(x, y)), 32), glassM(), [0, 0, 0], [0, 0, 0], 0);
  add(g, cyl(0.034, 0.036, 32, 0.035), amber(), [0, 0.032, 0], [0, 0, 0], 0);
  add(g, cyl(0.0352, 0.0015, 32), M("amberTop", () => std({ color: "#f0b060", roughness: 0.05, transparent: true, opacity: 0.85 })), [0, 0.0505, 0], [0, 0, 0], 0); // the lit surface
  add(g, new THREE.TorusGeometry(0.0415, 0.0016, 8, 40).rotateX(Math.PI / 2), M("rim", () => std({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.7 })), [0, 0.088, 0], [0, 0, 0], 0); // the rim's glint
  return g;
};
/** a whiskey bottle held by the neck, origin = the grip on the neck, body hanging down */
export const bottle = () => {
  const g = new THREE.Group();
  const prof: P2[] = [[0, 0], [0.04, 0], [0.043, 0.006], [0.043, 0.19], [0.03, 0.225], [0.015, 0.24], [0.014, 0.29], [0.017, 0.295], [0.017, 0.305], [0, 0.305]];
  add(g, new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y - 0.26)), 32), bottleGlass());
  add(g, cyl(0.0435, 0.075, 32, 0.0435), label("bottleLabel", 512, 128, bottleLabelDraw), [0, -0.16, 0], [0, -1.75, 0], 0);
  add(g, cyl(0.013, 0.03, 16), cork(), [0, 0.045, 0], [0, 0, 0], 0.0012);
  return g;
};
/** the open tin of boot polish, origin = its bottom; the lid leans on the back */
export const tin = () => {
  const g = new THREE.Group();
  add(g, cyl(0.045, 0.028, 32), tinM(), [0, 0.014, 0]);
  add(g, cyl(0.04, 0.004, 32), polish(), [0, 0.027, 0], [0, 0, 0], 0);
  const lid = add(g, cyl(0.047, 0.01, 32), tinM(), [0, 0.04, -0.05], [-1.2, 0, 0]);
  add(lid, cyl(0.04, 0.002, 32), label("tinLabel", 256, 256, tinLabelDraw), [0, 0.0055, 0], [0, 0, 0], 0);
  return g;
};
/** the bunched polishing rag, stained with polish, origin = its middle (where the fist grips it) */
export const ragProp = (clean = false) => {
  const geo = new THREE.PlaneGeometry(0.24, 0.24, 28, 28), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y);
    p.setXYZ(i, x * (0.55 + 0.45 * Math.min(1, r / 0.1)), y - 0.07 * Math.max(0, r - 0.05) - 0.03 * Math.max(0, -y), 0.018 * Math.sin(x * 70) * Math.cos(y * 55) + 0.02 * Math.cos(r * 40)); }
  geo.computeVertexNormals();
  const g = new THREE.Group(); add(g, geo, rag(clean), [0, 0, 0], [0, 0, 0], 0.0014); return g;
};

// ---------------- the offscreen renderer ----------------
let R: THREE.WebGLRenderer | null = null, SC: THREE.Scene, CAM: THREE.OrthographicCamera;
const setup = () => {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.toneMapping = THREE.NeutralToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(0x000000, 0);
  SC = new THREE.Scene();
  SC.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; SC.environmentIntensity = 1.0;
  const key = new THREE.DirectionalLight("#fff0d8", 2.4); key.position.set(-1.2, 1.5, 1.6); SC.add(key); // upper-left key, like the cards
  SC.add(new THREE.HemisphereLight("#fff4e6", "#7a6050", 0.9)); const fill = new THREE.DirectionalLight("#ffffff", 0.7); fill.position.set(0.5, 0.2, 2); SC.add(fill);
  const rim = new THREE.DirectionalLight("#cfe0ff", 0.8); rim.position.set(1.5, 0.6, -1); SC.add(rim);
  CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10); CAM.position.set(0, 0, 5);
};
const CACHE = new Map<string, HTMLCanvasElement>();
/** obj seen from the front (yaw / pitch in radians), `size` metres across, centred on the obj's origin */
export const snap = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, size: number, px = 512) => {
  const k = `${key}|${yaw.toFixed(2)}|${pitch.toFixed(2)}|${size}|${px}`, hit = CACHE.get(k); if (hit) return hit;
  if (!R) setup();
  const obj = make(), holder = new THREE.Group(); holder.rotation.set(pitch, yaw, 0, "XYZ"); holder.add(obj); SC.add(holder);
  CAM.left = -size / 2; CAM.right = size / 2; CAM.top = size / 2; CAM.bottom = -size / 2; CAM.updateProjectionMatrix();
  R!.setSize(px, px, false); R!.render(SC, CAM); SC.remove(holder);
  const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d")!.drawImage(R!.domElement, 0, 0); CACHE.set(k, c); return c;
};

/** the prop sheet: the object turned by yaw / pitch, framed to its own bounds (focus = a named part to frame instead) */
export const snapFit = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, px = 1024, focus?: string) => {
  const k = `fit|${key}|${yaw}|${pitch}|${px}`, hit = CACHE.get(k); if (hit) return hit;
  if (!R) setup();
  const obj = make(), holder = new THREE.Group(); holder.rotation.set(pitch, yaw, 0, "XYZ"); holder.add(obj); SC.add(holder); holder.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(focus ? obj.getObjectByName(focus) ?? obj : obj), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
  const half = (Math.max(sz.x, sz.y) / 2) * (focus ? 3 : 1.12);
  CAM.left = c.x - half; CAM.right = c.x + half; CAM.top = c.y + half; CAM.bottom = c.y - half; CAM.updateProjectionMatrix();
  R!.setSize(px, px, false); R!.render(SC, CAM); SC.remove(holder);
  const cv = document.createElement("canvas"); cv.width = cv.height = px; cv.getContext("2d")!.drawImage(R!.domElement, 0, 0); CACHE.set(k, cv); return cv;
};

// ---------------- the lit set (cash page, user 2026-11-16: "lighting / render" like the ref, not flat clip-art) ----------------
// a warm low key with soft shadows on a plank floor in front of a plank wall, warm bounce, perspective lens; the approved prop
// sheets above keep the flat studio renderer
let RL: THREE.WebGLRenderer | null = null, SL: THREE.Scene, CL: THREE.PerspectiveCamera, KEY: THREE.DirectionalLight;
const setupLit = () => {
  RL = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  RL.toneMapping = THREE.NeutralToneMapping; RL.outputColorSpace = THREE.SRGBColorSpace; RL.shadowMap.enabled = true; RL.shadowMap.type = THREE.PCFSoftShadowMap;
  SL = new THREE.Scene(); SL.background = new THREE.Color("#8a5430");
  SL.environment = new THREE.PMREMGenerator(RL).fromScene(new RoomEnvironment(), 0.04).texture; SL.environmentIntensity = 0.6;
  KEY = new THREE.DirectionalLight("#ffd8a4", 3.6); KEY.castShadow = true; KEY.shadow.mapSize.set(2048, 2048); KEY.shadow.radius = 5; KEY.shadow.bias = -0.0004; KEY.shadow.normalBias = 0.003; SL.add(KEY, KEY.target);
  SL.add(new THREE.HemisphereLight("#ffe8c8", "#a0602e", 0.9));
  const bounce = new THREE.DirectionalLight("#ff9a5a", 0.45); bounce.position.set(1.5, 0.3, 2); SL.add(bounce); // warm floor bounce
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), std({ color: "#ffd2a0", map: tx("plank_flooring_04_diff", 7), normalMap: tx("plank_flooring_04_nor", 7), roughness: 0.75 }));
  fl.receiveShadow = true; SL.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), std({ color: "#ffc890", map: tx("wplanks_diff", 4, 1.4), normalMap: tx("wplanks_nor", 4, 1.4), roughness: 0.85 }));
  wall.position.set(0, 2.5, -3); wall.receiveShadow = true; SL.add(wall);
  CL = new THREE.PerspectiveCamera(28, 1, 0.01, 60);
};
/** obj standing on the lit set's floor: turned by yaw, seen from `pitch` above level. Framed to its bounds, or to `frame`
 *  (centre + width in metres) for the physics strips, whose objects already sit at their own heights above the floor. */
export const snapLit = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, px = 1024, frame?: { c: [number, number, number]; w: number }) => {
  const k = `lit|${key}|${yaw}|${pitch}|${px}|${frame ? frame.c.join(",") + frame.w : ""}`, hit = CACHE.get(k); if (hit) return hit;
  if (!RL) setupLit();
  const obj = make(), holder = new THREE.Group(); holder.rotation.y = yaw; holder.add(obj); SL.add(holder);
  obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  holder.updateMatrixWorld(true);
  let c: THREE.Vector3, w: number;
  if (frame) { c = new THREE.Vector3(...frame.c); w = frame.w; }
  else { const bb = new THREE.Box3().setFromObject(obj); holder.position.y = -bb.min.y + 0.0005; holder.updateMatrixWorld(true); bb.setFromObject(obj); c = bb.getCenter(new THREE.Vector3()); const s = bb.getSize(new THREE.Vector3()); w = Math.max(s.x, s.y, s.z) * 1.35; }
  const dist = w / 2 / Math.tan(THREE.MathUtils.degToRad(CL.fov / 2));
  CL.position.set(c.x, c.y + dist * Math.sin(pitch), c.z + dist * Math.cos(pitch)); CL.lookAt(c); CL.updateProjectionMatrix();
  KEY.position.set(c.x - 2.2 * w, c.y + 2.6 * w + 1, c.z + 1.6 * w); KEY.target.position.copy(c); // upper-left, like the cards
  const sc = KEY.shadow.camera; sc.left = sc.bottom = -w; sc.right = sc.top = w; sc.near = 0.01; sc.far = 20 * w + 10; sc.updateProjectionMatrix();
  RL!.setSize(px, px, false); RL!.render(SL, CL); SL.remove(holder);
  const cv = document.createElement("canvas"); cv.width = cv.height = px; cv.getContext("2d")!.drawImage(RL!.domElement, 0, 0); CACHE.set(k, cv); return cv;
};

// ---------------- the card hooks ----------------
/** metres -> card design units: a card is a ~1.75 m man of 3.5 head heights (HH = 0.5 m); hand props drawn ~1.3x real size */
const DU = (HH: number) => (HH / 0.5) * 1.3;
const q = (a: number) => Math.round(a / 0.05) * 0.05;
const draw = (p: Pen, c: HTMLCanvasElement, x: number, y: number, sz: number, ang = 0, flip = false) => {
  const g = p.g, [X, Y] = p.P(x, y), r = p.rot ? p.rot[0] : 0;
  g.save(); g.translate(X, Y); g.rotate(ang + r); if (flip) g.scale(1, -1); g.drawImage(c, -sz / 2, -sz / 2, sz, sz); g.restore();
};
const hold3d = (p: Pen, k: Hold, h: P2, d: P2, u: number, HH: number) => {
  const a = Math.atan2(d[1], d[0]), du = DU(HH);
  if (k === "revolver") { const left = Math.abs(a) > Math.PI / 2; draw(p, snap("rev1", () => revolver(true), 0.35, 0.15, 0.5), h[0], h[1], 0.5 * du, a, left); }
  else if (k === "glass") draw(p, snap("glass", glass, 0.3, 0.25, 0.2), h[0], h[1] - 4 * u, 0.2 * du * 1.1);
  else if (k === "bottle") draw(p, snap("bottle", bottle, 0.4, 0.1, 0.62), h[0], h[1], 0.62 * du, a - Math.PI / 2);
  else if (k === "tin") draw(p, snap("tin", tin, 0.2, 0.45, 0.2), h[0], h[1] - 2 * u, 0.2 * du * 1.1);
  else if (k === "rag") draw(p, snap("ragClean", () => ragProp(true), 0.2, 0.2, 0.3), h[0], h[1] + 2 * u, 0.3 * du * 0.8);
};
const holster3d = (p: Pen, o: Outfit, x: number, y: number, lon: number, u: number, HH: number, side: boolean) => {
  const fancy = o.build === "fat", col = o.gunbelt ?? "#6a3a20", du = DU(HH) / 1.3 * 1.3; // verifier r2: holsters read tiny at true size: 1.3x like the hand props
  // #121 "the gun holster getting cut off": the holster hangs 0.36 m under the belt but the 0.56 m snapshot was centred on the belt
  // (cut flat at -0.28): snapshot it 0.08 m higher in its box and draw it 0.08 m lower
  draw(p, snap("holsterB" + col + fancy, () => { const g = new THREE.Group(), h = holster(col, fancy); h.position.y = 0.08; g.add(h); return g; }, q(side ? 0.15 : lon + 0.5), 0.1, 0.56), x, y + 0.08 * du, 0.56 * du);
};

/** the 3D tin star on the chest at body longitude lon (it faces out from the chest, so it turns with the body) */
const badge3d = (p: Pen, o: Outfit, x: number, y: number, lon: number, u: number, HH: number) => {
  const gold = o.build === "fat";
  draw(p, snap(gold ? "badgeG" : "badgeN", () => badge(gold), q(lon), 0.05, 0.09, 256), x, y, 0.09 * DU(HH) * 2.3);
};
