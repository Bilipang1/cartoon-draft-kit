// Hitler rides 50 V-2s (script v24): the story props as real three.js meshes (bell lesson: props are 3D, built from real
// refs, with the user's PBR textures; read from public/bell/tex, nothing new downloaded). Real sizes in metres:
// - V-2 (A4): 14.04 m long, 1.65 m body, 3.56 m fin span, ogive nose, boat-tail with 4 fins + air rudders, graphite jet vanes.
//   Two paint schemes: the black / white test quartering (Peenemunde) and the 1944 field camouflage (olive + sand splinter).
// - The ride (invented): 50 V-2s lashed in one hex bundle, a plank deck on the noses, a saddle, a handlebar, lap straps; and
//   the same bundle blowing apart.
// - Oxygen mask (Luftwaffe 10-69 pattern): rubber cup over nose + mouth, exhale valve, a corrugated cloth-covered hose, a
//   bayonet coupling, tan webbing straps.
// - Binoculars (British 7x50 field glasses): black leatherette barrels, prism humps, eyecups, coated objectives, a neck strap.
// - Savoy cabbages + a field of them in rows; a V-2 crater (~13 m across, ~3 m deep) with a lip, clods, scorch and a fin.
// Ink: an inverted-hull outline in the cards' plum ink (width in metres per prop scale).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { staticFile } from "remotion";
import { Pen, Hold, setProps3D, setFace3D } from "../../engine/toon";
import type { FaceGeo } from "../../engine/toon";

type P2 = [number, number];
type V3 = [number, number, number];
const TEX: Record<string, THREE.Texture> = {};
const IMG: Record<string, HTMLImageElement> = {};
const NAMES = ["metal_diff", "metal_nor", "rust_diff", "rust_nor", "leather_diff", "leather_nor", "leather_rough", "linen_diff", "hessian_diff", "hessian_nor",
  "ph_raked_dirt_diff", "ph_raked_dirt_nor", "ph_brown_planks_05_diff", "ph_brown_planks_05_nor"];
let ready: Promise<void> | null = null;
export const loadRocketProps = () => ready ??= Promise.all(NAMES.map((n) => new Promise<void>((ok, bad) => {
  const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => bad(new Error("rocket tex " + n)); im.src = staticFile(`bell/tex/${n}.jpg`);
}))).then(() => {
  for (const n of NAMES) { const t = new THREE.Texture(IMG[n]); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (/diff/.test(n)) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; }
  setProps3D(hold3d, null, null); setFace3D(face3d); // the held binoculars + the mask on the face (engine hooks, this short only)
});

// ---------------- helpers ----------------
const tx = (n: string, rx = 1, ry = rx) => { const t = TEX[n].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
const MATS: Record<string, THREE.Material> = {};
const M = (key: string, mk: () => THREE.Material) => MATS[key] ??= Object.assign(mk(), { name: key });
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const INKC = "#241726";
const inkMat = (w: number) => M("ink" + w.toFixed(4), () => { const m = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${w.toFixed(5)};`); };
  m.customProgramCacheKey = () => "ink" + w.toFixed(5); /* three caches programs by material type: without this every hull got the first width */ return m; });
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], ink = 0.0018) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.rotation.set(...rot); g.add(mesh);
  if (ink > 0) { const h = geo.clone(); h.deleteAttribute("uv"); h.deleteAttribute("normal"); const hm = mergeVertices(h, 1e-4); hm.computeVertexNormals(); mesh.add(new THREE.Mesh(hm, inkMat(ink))); }
  return mesh;
};
const v2 = ([x, y]: P2) => new THREE.Vector2(x, y);
const cyl = (r: number, h: number, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const tube = (pts: V3[], r: number, seg = 40, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg, r, rs, false);
const ext = (pts: P2[], depth: number, bevel = 0) => {
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -depth / 2);
};

// ---------------- the V-2 ----------------
/** the lathe profile [radius, height] from the base (y 0) to the nose tip (y 14.04); joints between sections at these heights */
const PROF: P2[] = [[0.47, 0], [0.56, 0.35], [0.66, 1.2], [0.76, 2.4], [0.815, 3.6], [0.825, 4.2], [0.825, 6.2], [0.825, 8.3], [0.81, 9.0], [0.76, 9.9],
  [0.66, 10.9], [0.53, 11.8], [0.38, 12.6], [0.22, 13.3], [0.09, 13.8], [0.025, 14.0], [0, 14.04]];
const JOINTS = [4.2, 8.3]; // tail | tank section | warhead + instrument section
const SECTIONS: [number, number][] = [[0, 4.2], [4.2, 8.3], [8.3, 14.04]];
const profBetween = (a: number, b: number): P2[] => {
  const r = (y: number) => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][1]) { const [r0, y0] = PROF[i - 1], [r1, y1] = PROF[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1); } return 0; };
  const pts: P2[] = [[r(a), a]]; for (const p of PROF) if (p[1] > a && p[1] < b) pts.push(p); pts.push([r(b), b]); return pts;
};
export type Paint = "test" | "camo";
const paintM = (c: string, rough = 0.5) => M("v2paint" + c, () => std({ color: c, roughness: rough, metalness: 0.15, normalMap: tx("metal_nor", 2, 6), normalScale: new THREE.Vector2(0.15, 0.15) }));
/** 1944 field camouflage: olive green ground with sand splinter patches and dark brown edges, a little chipped */
const camoM = () => M("v2camo", () => std({ roughness: 0.62, metalness: 0.1, normalMap: tx("metal_nor", 2, 6), normalScale: new THREE.Vector2(0.15, 0.15), map: canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#5c6436"; g.fillRect(0, 0, 1024, 1024); seed = 7;
  const blot = (col: string, n: number, s: number) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = rnd() * 1024, y = rnd() * 1024; g.beginPath();
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + rnd() * 0.6, rr = s * (0.4 + rnd() * 0.9); const px = x + Math.cos(a) * rr * 1.6, py = y + Math.sin(a) * rr; k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill(); for (const dx of [-1024, 1024]) { g.save(); g.translate(dx, 0); g.fill(); g.restore(); } } };
  blot("#b9a76c", 26, 70); blot("#6e5636", 14, 46); blot("#4c5530", 10, 40);
  g.globalAlpha = 0.25; g.globalCompositeOperation = "multiply"; g.drawImage(IMG.metal_diff, 0, 0, 1024, 1024); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  g.fillStyle = "rgba(170,170,160,0.5)"; for (let i = 0; i < 140; i++) g.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 5, 1 + rnd() * 3); // chips
}) }));
const DARK = () => M("v2dark", () => std({ color: "#2a2a30", roughness: 0.45, metalness: 0.6, map: tx("metal_diff", 1) }));
const GRAPH = () => M("v2graphite", () => std({ color: "#3a3a3e", roughness: 0.8 }));
const SOOT = () => M("v2soot", () => std({ color: "#1c1a1e", roughness: 0.9 }));
/** one V-2 standing on its base, origin = base centre. split = the airframe broken at the tank section (fragments) */
export const v2rocket = (paint: Paint = "test", ink = 0.03, split = false) => {
  const g = new THREE.Group(); g.name = "v2";
  const W = paintM("#f2f0ea", 0.42), B = paintM("#1e1e24", 0.4);
  SECTIONS.forEach(([a, b], s) => {
    const part = new THREE.Group(); part.name = "sec" + s; g.add(part);
    const pts = profBetween(a, b).map(v2);
    if (paint === "camo") add(part, new THREE.LatheGeometry(pts, 48), camoM(), [0, 0, 0], [0, 0, 0], ink);
    else for (let q = 0; q < 4; q++) add(part, new THREE.LatheGeometry(pts, 12, (q * Math.PI) / 2, Math.PI / 2), (q + s) % 2 ? B : W, [0, 0, 0], [0, 0, 0], 0); // the quartering, offset per section = checks
    if (paint === "test") add(part, new THREE.LatheGeometry(pts, 48), M("hullOnly", () => new THREE.MeshBasicMaterial({ visible: false })), [0, 0, 0], [0, 0, 0], ink); // ink round the whole section
  });
  for (const y of JOINTS) add(g, new THREE.TorusGeometry(0.83, 0.022, 8, 64).rotateX(Math.PI / 2), DARK(), [0, y, 0], [0, 0, 0], 0); // section seams
  add(g, new THREE.TorusGeometry(0.82, 0.012, 6, 64).rotateX(Math.PI / 2), DARK(), [0, 6.2, 0], [0, 0, 0], 0);
  // hatches: the access panel on the tank section + the small one on the instrument section
  add(g, new RoundedBoxGeometry(0.42, 0.62, 0.04, 2, 0.04), paint === "camo" ? camoM() : B, [0, 5.4, 0.81], [0, 0, 0], ink * 0.25);
  add(g, new RoundedBoxGeometry(0.3, 0.3, 0.04, 2, 0.03), paint === "camo" ? camoM() : W, [0.57, 9.6, 0.52], [0, 0.83, 0], ink * 0.25);
  // fins (root on the boat-tail, tip out at 1.78 m) + the air rudder at each tip + the antenna fairing
  const finShape: P2[] = [[0.5, 0.18], [1.78, 0.02], [1.78, 0.95], [0.8, 3.45]];
  for (let k = 0; k < 4; k++) {
    const fin = new THREE.Group(); fin.rotation.y = (k * Math.PI) / 2 + Math.PI / 4; g.add(fin);
    add(fin, ext(finShape, 0.07, 0.015), paint === "camo" ? camoM() : (k % 2 ? W : B), [0, 0, 0], [0, 0, 0], ink * 0.6);
    add(fin, ext([[1.4, 0.05], [1.8, 0.05], [1.8, 0.42], [1.4, 0.42]], 0.05, 0.01), DARK(), [0.02, 0, 0.055], [0, 0, 0], ink * 0.4); // air rudder
    add(fin, new THREE.BoxGeometry(0.04, 0.32, 0.03), DARK(), [1.82, 0.85, 0], [0, 0, 0.1], 0); // the antenna rod
  }
  // the base: combustion chamber nozzle ring + the 4 graphite jet vanes in the exhaust
  add(g, cyl(0.37, 0.12, 32, 0.43), DARK(), [0, 0.02, 0], [0, 0, 0], ink * 0.4);
  add(g, new THREE.CircleGeometry(0.36, 32).rotateX(Math.PI / 2), SOOT(), [0, -0.045, 0], [0, 0, 0], 0);
  for (let k = 0; k < 4; k++) add(g, new THREE.BoxGeometry(0.05, 0.42, 0.26), GRAPH(), [0.2 * Math.cos((k * Math.PI) / 2), -0.15, 0.2 * Math.sin((k * Math.PI) / 2)], [0, (k * Math.PI) / 2, 0], ink * 0.3);
  if (split) { const top = g.getObjectByName("sec2")!, mid = g.getObjectByName("sec1")!; top.position.set(0.9, 1.6, 0.3); top.rotation.set(0.5, 0, -0.7); mid.position.set(-0.3, 0.5, 0); mid.rotation.set(0, 0, 0.28); }
  return g;
};

// ---------------- the ride: 50 V-2s in one bundle ----------------
const PLANK = () => M("plank", () => std({ color: "#e0b080", map: tx("ph_brown_planks_05_diff", 1, 1), normalMap: tx("ph_brown_planks_05_nor", 1, 1), roughness: 0.78 }));
const LEATHER = (c: string) => M("leather" + c, () => std({ color: new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.55), map: tx("leather_diff", 2), normalMap: tx("leather_nor", 2), roughnessMap: tx("leather_rough", 2), roughness: 0.7 }));
const ROPE = () => M("rope", () => std({ color: "#d8bc88", map: tx("hessian_diff", 8, 0.4), normalMap: tx("hessian_nor", 8, 0.4), roughness: 0.9 }));
const STEEL = () => M("steel", () => std({ color: "#9aa0a8", metalness: 0.8, roughness: 0.35, map: tx("metal_diff", 1), normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.3, 0.3) }));
const RUBBERG = () => M("grip", () => std({ color: "#3a2a22", roughness: 0.6 }));
/** the 50 hex-lattice spots nearest the centre (spacing 1.72 m: bodies touching), each with its own spin + small height step */
const BUNDLE: { x: number; z: number; y: number; spin: number }[] = (() => {
  const pts: { x: number; z: number; d: number }[] = [], s = 1.72;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = (i + j / 2) * s, z = j * s * Math.sqrt(3) / 2; pts.push({ x, z, d: Math.hypot(x, z) + 1e-3 * (i * 13 + j) }); }
  pts.sort((a, b) => a.d - b.d); seed = 11;
  return pts.slice(0, 50).map((p, i) => ({ x: p.x, z: p.z, y: i === 0 ? 0 : -0.25 * rnd(), spin: rnd() * Math.PI / 2 }));
})();
export const BUNDLE_R = Math.max(...BUNDLE.map((b) => Math.hypot(b.x, b.z))) + 0.83;
/** old deck height (kept for the sheets' history; the deck is gone since plan v1) */
export const SADDLE_Y = 15.2;
// ---- plan v1 (user 2026-11-18: the seat "parallel to the rocket, with a proper seat", not on the pointing end): a pilot
// bucket seat on a steel cradle bolted to the OUTSIDE of the bundle, on the rockets' straight bodies, his spine parallel to
// them, facing out. Seat frame: origin = the top of the seat pan, +z = his forward (out of the bundle), +y = up the rockets.
// User sketch (2026-11-18): the bundle flies level, nose first, and he sits upright ON TOP of it facing the nose. Seat frame:
// +z = the rockets' axis (toward the noses), +y = out of the bundle (radial, "up" in level flight), +x = his left.
/** the radial the seat sits on: over the outermost rocket, so the pan rests on a rocket body */
const OUTER = BUNDLE.reduce((m, b) => (Math.hypot(b.x, b.z) > Math.hypot(m.x, m.z) ? b : m), BUNDLE[0]);
export const SEAT_YAW = Math.atan2(OUTER.x, OUTER.z), SEAT_DIR = new THREE.Vector3(Math.sin(SEAT_YAW), 0, Math.cos(SEAT_YAW));
export const SEAT_Y = 6.6, SEAT_R = BUNDLE_R + 0.62;
/** ride-local <- the seat frame */
export const SEAT_M = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(SEAT_DIR, new THREE.Vector3(0, 1, 0)), SEAT_DIR, new THREE.Vector3(0, 1, 0))
  .setPosition(SEAT_DIR.x * SEAT_R, SEAT_Y, SEAT_DIR.z * SEAT_R);
/** a point in the seat frame -> ride-local */
export const seatPt = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyMatrix4(SEAT_M); return [v.x, v.y, v.z]; };
/** where the 3D hose leaves the regulator (seat frame) */
export const REG_OUT: V3 = [0.25, 0.36, 0.26];
const AL = () => M("seatAlu", () => std({ color: "#b4b8bc", metalness: 0.7, roughness: 0.42, map: tx("metal_diff", 1), normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.35, 0.35), side: THREE.DoubleSide }));
const O2BLUE = () => M("o2blue", () => std({ color: "#2c5a9e", metalness: 0.4, roughness: 0.4, normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.2, 0.2) }));
const BLACKM2 = () => M("blackMetal2", () => std({ color: "#1c1c22", metalness: 0.6, roughness: 0.3 }));
const WEB2 = () => M("webbing2", () => std({ color: "#c8a878", roughness: 0.9, map: tx("linen_diff", 2, 0.4) }));
const RUBBER2 = () => M("rubber2", () => std({ color: "#34343a", roughness: 0.42, metalness: 0.05 }));
const ALU2 = () => M("alu2", () => std({ color: "#c8ccd2", metalness: 0.85, roughness: 0.3 }));
/** the seat, harness, stick, oxygen + regulator, footrest and the cradle arms, built in the seat frame */
const seatRig = () => {
  const g = new THREE.Group(); g.name = "seat";
  // the bucket: an open half-shell behind the hips with a rolled rim and rivet rows, the pan, the parachute pack below
  add(g, new THREE.CylinderGeometry(0.28, 0.26, 0.8, 28, 1, true, Math.PI / 2, Math.PI).translate(0, 0.4, 0.02), AL(), [0, 0, 0], [0, 0, 0], 0.01);
  add(g, new THREE.TorusGeometry(0.28, 0.016, 8, 28, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), AL(), [0, 0.8, 0.02], [0, 0, 0], 0.004);
  for (let r = 0; r < 2; r++) for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + (i / 10) * Math.PI; add(g, new THREE.SphereGeometry(0.009, 8, 6), AL(), [Math.sin(a) * 0.275, 0.12 + r * 0.55, 0.02 + Math.cos(a) * 0.275], [0, 0, 0], 0); }
  add(g, new RoundedBoxGeometry(0.52, 0.05, 0.5, 2, 0.02), AL(), [0, -0.025, 0.04], [0, 0, 0], 0.008);
  add(g, new RoundedBoxGeometry(0.44, 0.16, 0.4, 2, 0.04), M("chuteGrey", () => std({ color: "#6e6a5a", roughness: 0.85, map: tx("linen_diff", 1) })), [0, -0.14, 0.03], [0, 0, 0], 0.008);
  add(g, new RoundedBoxGeometry(0.4, 0.52, 0.07, 3, 0.03), LEATHER("#5a3a22"), [0, 0.4, -0.2], [0.04, 0, 0], 0.008); // back cushion
  // the padded head plate on two struts (the climb presses his head into it)
  for (const x of [-0.1, 0.1]) add(g, cyl(0.014, 0.3, 8), STEEL(), [x, 0.93, -0.25], [0, 0, 0], 0.004);
  add(g, new RoundedBoxGeometry(0.36, 0.3, 0.05, 2, 0.02), AL(), [0, 1.14, -0.26], [0, 0, 0], 0.008);
  add(g, new RoundedBoxGeometry(0.26, 0.2, 0.06, 3, 0.025), LEATHER("#4a2c18"), [0, 1.14, -0.22], [0, 0, 0], 0.006);
  // armrests (steel tube + leather pad); the regulator box with its flow indicator on his left
  for (const s of [-1, 1]) { add(g, tube([[s * 0.27, 0.2, -0.16], [s * 0.3, 0.26, 0.02], [s * 0.3, 0.26, 0.22], [s * 0.28, 0.06, 0.26]], 0.02, 24, 8), STEEL(), [0, 0, 0], [0, 0, 0], 0.004);
    add(g, new RoundedBoxGeometry(0.07, 0.035, 0.26, 2, 0.012), LEATHER("#3a2416"), [s * 0.3, 0.285, 0.08], [0, 0, 0], 0.004); }
  const reg = new THREE.Group(); reg.name = "regulator"; reg.position.set(0.3, 0.3, 0.24); g.add(reg);
  add(reg, new RoundedBoxGeometry(0.12, 0.09, 0.12, 2, 0.015), M("regGrey", () => std({ color: "#4e5650", metalness: 0.5, roughness: 0.5, map: tx("metal_diff", 1) })), [0, 0.05, 0], [0, 0, 0], 0.005);
  add(reg, cyl(0.035, 0.012, 20), BLACKM2(), [0, 0.1, 0], [0, 0, 0], 0.003); // the flow indicator ("blinker") window with its two white flaps
  for (const s of [-1, 1]) add(reg, new THREE.BoxGeometry(0.022, 0.004, 0.03), M("blinkW", () => std({ color: "#f2f0e8", roughness: 0.5 })), [s * 0.013, 0.108, 0], [0, 0, 0], 0).name = "flap" + s;
  add(reg, cyl(0.012, 0.03, 12).rotateZ(Math.PI / 2), ALU2(), [-0.05, 0.06, 0.02], [0, 0, 0], 0.002); // the outlet the hose couples to
  // two blue oxygen bottles strapped under the pan, a copper feed pipe up to the regulator
  for (const x of [-0.15, 0.15]) { add(g, new THREE.SphereGeometry(0.13, 22, 16), O2BLUE(), [x, -0.36, -0.12], [0, 0, 0], 0.006); add(g, new THREE.TorusGeometry(0.132, 0.012, 6, 28), WEB2(), [x, -0.36, -0.12], [Math.PI / 2, 0, 0], 0); }
  add(g, tube([[0.15, -0.24, -0.12], [0.3, -0.1, 0.0], [0.33, 0.1, 0.18], [0.3, 0.3, 0.24]], 0.008, 20, 6), M("copper", () => std({ color: "#c07a4a", metalness: 0.8, roughness: 0.35 })), [0, 0, 0], [0, 0, 0], 0.002);
  // the cradle: a saddle plate strapped round the rocket under him, four I-section legs up to the pan, a diagonal brace each side
  add(g, new THREE.CylinderGeometry(0.86, 0.86, 1.1, 24, 1, true, -0.7, 1.4).rotateX(Math.PI / 2), STEEL(), [0, -1.45, 0], [0, 0, 0], 0.006);
  for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.24]) add(g, new THREE.BoxGeometry(0.06, 0.62, 0.08), STEEL(), [x, -0.36, z], [0, 0, 0], 0.005);
  for (const x of [-0.18, 0.18]) add(g, new THREE.BoxGeometry(0.035, 0.035, 0.6), STEEL(), [x, -0.38, 0.03], [0.85, 0, 0], 0.004);
  // the footrest: two struts from under the pan to a bar in front of his shins; the stick on a crossbar between his knees
  for (const x of [-0.2, 0.2]) add(g, tube([[x, -0.08, 0.2], [x, -0.3, 0.32], [x, -0.52, 0.42]], 0.018, 12, 6), STEEL(), [0, 0, 0], [0, 0, 0], 0.004);
  add(g, cyl(0.024, 0.52, 12).rotateZ(Math.PI / 2), STEEL(), [0, -0.53, 0.44], [0, 0, 0], 0.004);
  add(g, cyl(0.016, 0.42, 10).rotateZ(Math.PI / 2), STEEL(), [0, -0.3, 0.32], [0, 0, 0], 0.003);
  const stick = new THREE.Group(); stick.name = "stick"; stick.position.set(0, -0.3, 0.32); g.add(stick);
  add(stick, new THREE.ConeGeometry(0.05, 0.1, 14), RUBBER2(), [0, 0.05, 0], [0, 0, 0], 0.003); // the rubber boot
  add(stick, cyl(0.015, 0.5, 10), STEEL(), [0, 0.25, 0], [0, 0, 0], 0.003);
  add(stick, new RoundedBoxGeometry(0.05, 0.13, 0.06, 2, 0.015), RUBBERG(), [0, 0.54, 0.01], [0.25, 0, 0], 0.004); // the pistol grip
  add(stick, new THREE.BoxGeometry(0.012, 0.03, 0.02), BLACKM2(), [0, 0.52, 0.05], [0.4, 0, 0], 0); // trigger
  // the steering cables: from the stick's base, round the footrest and down the bundle to the fins' air rudders
  for (const x of [-0.04, 0.04]) add(g, tube([[x, -0.3, 0.3], [x, -0.5, 0.15], [x * 3, -0.6, -0.6], [x * 5, -0.62, -3], [x * 7, -0.62, -(SEAT_Y - 1.6)], [x * 8, -0.3, -(SEAT_Y - 0.7)]], 0.007, 80, 5), BLACKM2(), [0, 0, 0], [0, 0, 0], 0);
  // the 4-point harness: lap straps to a round quick-release lock at his belly, shoulder straps over the shell rim
  for (const s of [-1, 1]) { add(g, tube([[s * 0.25, 0.05, -0.02], [s * 0.2, 0.1, 0.16], [s * 0.06, 0.14, 0.22]], 0.016, 16, 6), WEB2(), [0, 0, 0], [0, 0, 0], 0.003);
    add(g, tube([[s * 0.11, 0.62, -0.22], [s * 0.13, 0.6, -0.04], [s * 0.12, 0.5, 0.15], [s * 0.05, 0.22, 0.22]], 0.016, 24, 6), WEB2(), [0, 0, 0], [0, 0, 0], 0.003); }
  add(g, cyl(0.045, 0.02, 20).rotateX(Math.PI / 2), STEEL(), [0, 0.18, 0.235], [0, 0, 0], 0.003);
  g.getObjectByName("harnessDummy");
  return g;
};
/** k = 0 lashed together .. 1 blown apart (rockets thrown out, tilting); paint per rocket. Every rocket keeps its lashed
 *  and blown transforms in userData (poseRide animates between them) */
export const ride = (paint: Paint = "test", k = 0) => {
  const g = new THREE.Group(); g.name = "ride"; seed = 21;
  BUNDLE.forEach((b, i) => {
    const out = Math.hypot(b.x, b.z) || 1, dx = b.x / out, dz = b.z / out, fly = 2.5 + 4 * rnd() + 0.35 * out, spin = (rnd() - 0.5) * 1.6;
    const r = v2rocket(paint, 0.03, k > 0 && i % 3 === 1);
    r.userData.p0 = [b.x, b.y, b.z]; r.userData.r0 = [0, b.spin, 0];
    r.userData.p1 = [b.x + dx * fly, b.y + (rnd() - 0.4) * 4, b.z + dz * fly]; r.userData.r1 = [dz * (0.6 + rnd()) + spin * 0.3, b.spin + spin, -dx * (0.6 + rnd())];
    r.name = "rk" + i; g.add(r);
  });
  const lash = new THREE.Group(); lash.name = "lash"; g.add(lash);
  for (const y of [2.6, 5.4, 7.8, 11.2]) { // rope lashings (3 turns each) + iron band clamps; the two steel bands hold the cradle
    const rr = (y > 10 ? 0.86 : 1) * BUNDLE_R + 0.05, band = y === 5.4 || y === 7.8;
    for (let t = 0; t < (band ? 1 : 3); t++) add(lash, new THREE.TorusGeometry(rr, band ? 0.05 : 0.07, 8, 120).rotateX(Math.PI / 2), band ? STEEL() : ROPE(), [0, y + t * 0.16, 0], [0, 0, 0], 0.02);
    for (let a = 0; a < 8; a++) add(lash, new THREE.BoxGeometry(0.12, 0.62, 0.22), STEEL(), [Math.cos((a * Math.PI) / 4) * (rr + 0.05), y + 0.16, Math.sin((a * Math.PI) / 4) * (rr + 0.05)], [0, -(a * Math.PI) / 4, 0], 0.012);
  }
  const seat = seatRig(); seat.applyMatrix4(SEAT_M); g.add(seat);
  poseRide(g, k);
  return g;
};
/** the bundle at blow-apart k (0 lashed .. 1 thrown out): rockets fly to their blown spots, the lashings snap, the seat tears off */
export const poseRide = (g: THREE.Object3D, k: number) => {
  const e = 1 - (1 - Math.max(0, Math.min(1, k))) ** 2;
  for (const c of g.children) {
    const u = c.userData as { p0?: V3; p1?: V3; r0?: V3; r1?: V3 };
    if (u.p0 && u.p1 && u.r0 && u.r1) { c.position.set(...(u.p0.map((v, i) => v + (u.p1![i] - v) * e) as V3)); c.rotation.set(...(u.r0.map((v, i) => v + (u.r1![i] - v) * e) as V3)); }
  }
  const lash = g.getObjectByName("lash"); if (lash) lash.visible = k <= 0.02;
  const seat = g.getObjectByName("seat");
  if (seat) {
    if (!seat.userData.m0) seat.userData.m0 = seat.matrix.clone();
    const m = (seat.userData.m0 as THREE.Matrix4).clone();
    if (k > 0) m.premultiply(new THREE.Matrix4().makeTranslation(Math.sin(SEAT_YAW) * 6 * e, 1.5 * e, Math.cos(SEAT_YAW) * 6 * e)).multiply(new THREE.Matrix4().makeRotationX(2.2 * e));
    m.decompose(seat.position, seat.quaternion, seat.scale); seat.visible = k < 0.9;
  }
};

// ---------------- the hook: fifty firework rockets belted to his backside ----------------
const PAPER = () => M("fwPaper", () => std({ roughness: 0.75, map: canvasTex(128, 256, (g) => { g.fillStyle = "#c8282a"; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "#f2d24a"; for (let y = 30; y < 256; y += 64) g.fillRect(0, y, 128, 10); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(10, 0, 18, 256); }) }));
const STICKW = () => M("fwStick", () => std({ color: "#d8b07a", roughness: 0.9 }));
/** origin = the belt buckle at the small of his back; the rockets point FORWARD (+z, the way he flies), sticks + nozzles
 *  trailing back (-z) in a fan. 50 stick rockets (cardboard tubes, paper noses, long balance sticks) */
export const fireworks = () => {
  const g = new THREE.Group(); g.name = "fireworks"; seed = 77;
  add(g, new THREE.TorusGeometry(0.2, 0.025, 8, 32).rotateX(Math.PI / 2).scale(1.2, 1, 0.8), WEB2(), [0, 0, 0], [0, 0, 0], 0.004); // the belt round his hips
  // #269 ("weird look of the rockets": the 50 splayed out like a pincushion seen end-on): one TIGHT bundle, tubes parallel in a
  // hex pack (1 + 6 + 12 + 18 + 13 of the next ring), the sticks trailing straight back, two rope lashings round the tubes
  const nozzles: V3[] = [], pack: [number, number][] = [[0, 0]], sp = 0.05;
  for (let ring = 1; pack.length < 50; ring++) for (let k = 0; k < 6 * ring && pack.length < 50; k++) { const a = (k / (6 * ring)) * Math.PI * 2 + ring * 0.3; pack.push([Math.cos(a) * ring * sp, Math.sin(a) * ring * sp]); }
  for (let i = 0; i < 50; i++) {
    const [x, y] = pack[i], r = new THREE.Group(); r.position.set(x * 1.1, y, -0.16 - 0.02 * rnd()); r.rotation.set(-y * 0.25, x * 0.25, 0); g.add(r); // a hair of splay at the back only
    add(r, cyl(0.024, 0.22, 10).rotateX(Math.PI / 2), PAPER(), [0, 0, 0.02], [0, 0, 0], 0.0025);
    add(r, new THREE.ConeGeometry(0.024, 0.07, 10).rotateX(Math.PI / 2), M("fwNose", () => std({ color: "#f2ece0", roughness: 0.7 })), [0, 0, 0.165], [0, 0, 0], 0.002);
    add(r, cyl(0.006, 0.55, 5).rotateX(Math.PI / 2), STICKW(), [0.012, 0, -0.33], [0, 0, 0], 0.0015);
    const w = new THREE.Vector3(0, 0, -0.09).applyEuler(r.rotation).add(r.position); nozzles.push([w.x, w.y, w.z]);
  }
  const R0 = Math.max(...pack.map(([x, y]) => Math.hypot(x * 1.1, y))) + 0.03;
  for (const z of [-0.22, -0.08]) add(g, new THREE.TorusGeometry(1, 0.016, 6, 40).scale(R0 * 1.02, R0, 1), WEB2(), [0, 0, z], [0, 0, 0], 0.003); // the lashings
  g.userData.nozzles = nozzles;
  return g;
};

/** a handful of firework rockets held side by side (noses +z), for the hand sprite and the crate */
export const rocketBunch = (n = 10, spread = 0.07) => {
  const g = new THREE.Group(); seed = 91;
  for (let i = 0; i < n; i++) { const r = new THREE.Group(), a = (i / n) * Math.PI * 2, rr = spread * Math.sqrt((i % 5) / 4 + 0.2); r.position.set(Math.cos(a) * rr, Math.sin(a) * rr * 0.8, (rnd() - 0.5) * 0.06); r.rotation.set((rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.15, 0); g.add(r);
    add(r, cyl(0.026, 0.22, 10).rotateX(Math.PI / 2), PAPER(), [0, 0, 0.02], [0, 0, 0], 0.0025);
    add(r, new THREE.ConeGeometry(0.026, 0.07, 10).rotateX(Math.PI / 2), M("fwNose", () => std({ color: "#f2ece0", roughness: 0.7 })), [0, 0, 0.165], [0, 0, 0], 0.002);
    add(r, cyl(0.006, 0.55, 5).rotateX(Math.PI / 2), STICKW(), [0.03, 0, -0.33], [0, 0, 0], 0.0015); }
  return g;
};
/** a live hose (the oxygen line from the chest clip to the regulator): rebuilt each frame from its points */
export const hoseMesh = () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), M("hoseLive", () => std({ color: "#6e6e58", roughness: 0.85, map: tx("linen_diff", 1, 8) }))); m.name = "hoseLive"; m.frustumCulled = false; return m; };
export const setHose = (m: THREE.Mesh, pts: V3[], r = 0.016) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 48, r, 8, false); };

// ---------------- oxygen mask ----------------
const RUBBER = () => M("rubber", () => std({ color: "#34343a", roughness: 0.42, metalness: 0.05, normalMap: tx("leather_nor", 3), normalScale: new THREE.Vector2(0.2, 0.2) }));
const HOSE = () => M("hose", () => std({ color: "#7a7a62", roughness: 0.85, map: tx("linen_diff", 1, 6) }));
const WEB = () => M("webbing", () => std({ color: "#c8a878", roughness: 0.9, map: tx("linen_diff", 2, 0.4) }));
const ALU = () => M("alu", () => std({ color: "#c8ccd2", metalness: 0.85, roughness: 0.3 }));
/** origin = the middle of the cup's rim (sits on the face), cup facing +z. hose = how far the hose hangs (it is short on the face). */
export const oxyMask = (hose = 1) => {
  const g = new THREE.Group(); g.name = "mask";
  const cup = add(g, new THREE.LatheGeometry(([[0.074, -0.004], [0.072, 0.0], [0.068, 0.03], [0.055, 0.055], [0.03, 0.068], [0.0, 0.07]] as P2[]).map(v2), 32) /* rim first: a top-down lathe is inside out */.rotateX(Math.PI / 2), RUBBER(), [0, 0, 0], [0, 0, 0], 0.0016);
  cup.scale.set(0.82, 1.22, 1); // narrow over the nose, wide at the chin
  add(g, new THREE.TorusGeometry(0.073, 0.006, 8, 40), RUBBER(), [0, 0, 0.002], [0, 0, 0], 0).scale.set(0.82, 1.22, 1); // the face seal
  add(g, cyl(0.022, 0.03, 20).rotateX(Math.PI / 2), ALU(), [0, -0.032, 0.068], [0, 0, 0], 0.001); // exhale valve
  add(g, cyl(0.026, 0.006, 20).rotateX(Math.PI / 2), RUBBER(), [0, -0.032, 0.083], [0, 0, 0], 0.001);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(g, new THREE.BoxGeometry(0.004, 0.004, 0.012), M("slot", () => std({ color: "#121216" })), [0.014 * Math.cos(a), -0.032 + 0.014 * Math.sin(a), 0.084], [0, 0, 0], 0); }
  // the corrugated hose from under the valve, hanging down and back toward the chest coupling
  const curve = new THREE.CatmullRomCurve3(([[0, -0.05, 0.06], [0.01, -0.12, 0.08], [0.03, -0.12 - 0.18 * hose, 0.07], [0.05, -0.14 - 0.36 * hose, 0.03]] as V3[]).map((q) => new THREE.Vector3(...q)));
  add(g, new THREE.TubeGeometry(curve, 60, 0.012, 10), HOSE(), [0, 0, 0], [0, 0, 0], 0.0012);
  for (let i = 0; i <= 26; i++) { const t = i / 26, p = curve.getPointAt(t), d = curve.getTangentAt(t), ring = new THREE.Mesh(new THREE.TorusGeometry(0.0128, 0.0026, 6, 16), HOSE());
    ring.position.copy(p); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); g.add(ring); } // the corrugations
  const end = curve.getPointAt(1); add(g, cyl(0.017, 0.04, 16), ALU(), [end.x, end.y - 0.015, end.z], [0, 0, 0.15], 0.001); // bayonet coupling
  // the head straps run round the back of the head: hidden by the head on the card, so not modelled
  return g;
};

// ---------------- binoculars ----------------
const LEATHERETTE = () => M("leatherette", () => std({ color: "#3a3a40", roughness: 0.6, map: tx("leather_diff", 2), normalMap: tx("leather_nor", 2), normalScale: new THREE.Vector2(0.6, 0.6) }));
const BLACKM = () => M("blackMetal", () => std({ color: "#1c1c22", metalness: 0.6, roughness: 0.3 }));
const LENS = () => M("lens", () => new THREE.MeshPhysicalMaterial({ roughness: 0.04, metalness: 0.2, clearcoat: 1, map: canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(118, 112, 8, 128, 128, 128); gr.addColorStop(0, "#3a3a78"); gr.addColorStop(0.55, "#22244a"); gr.addColorStop(0.85, "#4a2a5e"); gr.addColorStop(1, "#7a5a3a"); // amber-violet coating at the rim
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(88, 78, 30, 18, -0.6, 0, 6.3); g.fill(); // window glint
  g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(160, 168, 9, 0, 6.3); g.fill(); g.strokeStyle = "rgba(160,170,255,0.5)"; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 70, 0.4, 1.9); g.stroke(); }) }));
/** origin = the middle between the eyepieces, objectives toward +z (the view direction) */
export const binoculars = (strap = true) => {
  const g = new THREE.Group(); g.name = "binocs";
  for (const s of [-1, 1]) {
    const side = new THREE.Group(); side.position.x = s * 0.034; g.add(side);
    add(side, cyl(0.014, 0.03, 20).rotateX(Math.PI / 2), BLACKM(), [0, 0, 0.0], [0, 0, 0], 0.0012); // eyepiece
    add(side, cyl(0.019, 0.012, 20).rotateX(Math.PI / 2), RUBBER(), [0, 0, -0.02], [0, 0, 0], 0.0012); // eyecup
    add(side, new RoundedBoxGeometry(0.05, 0.062, 0.05, 3, 0.012), LEATHERETTE(), [s * 0.012, -0.012, 0.04], [0, 0, 0], 0.0014); // the prism hump
    add(side, cyl(0.03, 0.08, 28).rotateX(Math.PI / 2), LEATHERETTE(), [s * 0.022, -0.016, 0.105], [0, 0, 0], 0.0014); // objective barrel
    add(side, cyl(0.032, 0.012, 28).rotateX(Math.PI / 2), BLACKM(), [s * 0.022, -0.016, 0.148], [0, 0, 0], 0.0012); // the objective ring
    add(side, new THREE.CircleGeometry(0.026, 28), LENS(), [s * 0.022, -0.016, 0.1545], [0, 0, 0], 0);
    add(side, new THREE.TorusGeometry(0.008, 0.002, 6, 12), BLACKM(), [s * 0.04, 0.02, 0.06], [0, Math.PI / 2, 0], 0); // strap loop
  }
  add(g, cyl(0.012, 0.03, 16).rotateZ(Math.PI / 2), BLACKM(), [0, 0.008, 0.05], [0, 0, 0], 0.001); // hinge bridge
  add(g, cyl(0.011, 0.014, 20).rotateZ(Math.PI / 2), STEEL(), [0, 0.022, 0.02], [0, 0, 0], 0.001); // focus wheel
  if (strap) add(g, tube([[-0.074, 0.02, 0.06], [-0.09, -0.08, 0.05], [-0.04, -0.2, 0.02], [0.04, -0.2, 0.02], [0.09, -0.08, 0.05], [0.074, 0.02, 0.06]], 0.003, 40, 4), LEATHER("#4a2c1a"), [0, 0, 0], [0, 0, 0], 0.0008); // neck strap
  return g;
};
/** r17 (#296 "a mini kind of lens ... those telescope looking ones"): General B's brass naval spyglass, three drawn sections,
 *  a leather-wrapped barrel, a sunshade ring. Origin = the eyepiece (at his eye), the objective toward +z */
const BRASS = () => M("brass", () => std({ color: "#c89a48", metalness: 0.85, roughness: 0.28, map: tx("metal_diff", 1), normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.2, 0.2) }));
export const spyglass = () => {
  const g = new THREE.Group(); g.name = "spyglass";
  add(g, cyl(0.012, 0.02, 20).rotateX(Math.PI / 2), BLACKM(), [0, 0, 0.01], [0, 0, 0], 0.001); // the eyecup
  add(g, cyl(0.014, 0.075, 20).rotateX(Math.PI / 2), BRASS(), [0, 0, 0.055], [0, 0, 0], 0.0012); // the thin drawn section
  add(g, cyl(0.0175, 0.008, 20).rotateX(Math.PI / 2), BRASS(), [0, 0, 0.094], [0, 0, 0], 0.001);
  add(g, cyl(0.018, 0.08, 20).rotateX(Math.PI / 2), BRASS(), [0, 0, 0.135], [0, 0, 0], 0.0012); // the middle section
  add(g, cyl(0.022, 0.008, 22).rotateX(Math.PI / 2), BRASS(), [0, 0, 0.176], [0, 0, 0], 0.001);
  add(g, cyl(0.023, 0.13, 24).rotateX(Math.PI / 2), LEATHER("#5a3420"), [0, 0, 0.245], [0, 0, 0], 0.0014); // the barrel, leather wrapped
  add(g, cyl(0.026, 0.035, 24, 0.024).rotateX(Math.PI / 2), BRASS(), [0, 0, 0.325], [0, 0, 0], 0.0012); // the sunshade
  add(g, new THREE.CircleGeometry(0.02, 24), LENS(), [0, 0, 0.343], [0, 0, 0], 0);
  return g;
};

// ---------------- cabbages + the field ----------------
const leafTex = (c: string, rib: string) => canvasTex(512, 512, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = rib; g.lineCap = "round";
  for (let k = 0; k < 9; k++) { const x = 28 + k * 57; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 512); g.lineTo(x + 6, 0); g.stroke(); // midribs
    g.lineWidth = 2.5; for (let y = 470; y > 0; y -= 34) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 3, y); g.quadraticCurveTo(x + s * 16, y - 10, x + s * 27, y - 26); g.stroke(); } }
  seed = 5; g.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 900; i++) { g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 4, 0, 6.3); g.fill(); } // the savoy crinkle
  g.fillStyle = "rgba(20,40,20,0.18)"; for (let i = 0; i < 700; i++) { g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1.5 + rnd() * 3, 0, 6.3); g.fill(); }
});
const HEADM = () => M("cabHead", () => std({ map: leafTex("#9cc46a", "#e2efb8"), roughness: 0.55, normalMap: tx("leather_nor", 3), normalScale: new THREE.Vector2(0.8, 0.8) }));
const OUTERM = () => M("cabOuter", () => std({ map: leafTex("#4f7a52", "#bcd4a4"), roughness: 0.6, side: THREE.DoubleSide, normalMap: tx("leather_nor", 2), normalScale: new THREE.Vector2(0.7, 0.7) }));
/** one savoy cabbage (head ~0.2 m) with its splayed outer leaves; v varies size / tilt; smashed = squashed + leaves torn off */
export const cabbage = (v = 0, smashed = false) => {
  const g = new THREE.Group(); seed = 31 + v * 7;
  const hg = new THREE.SphereGeometry(0.1, 28, 20), p = hg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.05 * Math.sin(x * 70 + v) * Math.cos(z * 60) + 0.035 * Math.sin(y * 90);
    p.setXYZ(i, x * n, (y * n) * (smashed ? 0.45 : 0.92), z * n); }
  hg.computeVertexNormals();
  add(g, hg, HEADM(), [0, smashed ? 0.05 : 0.1, 0], [0, 0, 0], 0.003);
  for (let k = 0; k < (smashed ? 4 : 8); k++) { // outer leaves: big cupped shells round the head, tipped out
    const a = (k / 8) * Math.PI * 2 + rnd() * 0.4, L = 0.2 + 0.05 * rnd(), Wd = 0.24 + 0.05 * rnd(), lf = new THREE.PlaneGeometry(1, 1, 18, 18), q = lf.attributes.position, wob = rnd() * 9;
    for (let i = 0; i < q.count; i++) { const u = q.getX(i) + 0.5, v = q.getY(i) + 0.5, w = Math.sqrt(Math.max(0, 1 - ((v - 0.6) / 0.6) ** 2)) * (1 + 0.07 * Math.sin(u * 22 + v * 9 + wob)); // round blade, narrow stalk, frilled rim
      const x = (u - 0.5) * Wd * w, y = v * L; q.setXYZ(i, x, y, 1.6 * x * x / Wd + 0.25 * y * y / L + 0.006 * Math.sin(u * 30) * Math.sin(v * 24)); }
    lf.computeVertexNormals();
    const leaf = add(g, lf, OUTERM(), [0, 0.03, 0], [0, 0, 0], 0.003); leaf.rotation.set(0, a, 0); leaf.rotateX(-0.55 - 0.5 * rnd()); leaf.translateY(0.02); leaf.translateZ(0.05);
  }
  g.scale.setScalar(0.9 + 0.3 * ((v * 0.37) % 1)); return g;
};
const SOIL = () => M("soil", () => std({ color: "#c79a76", map: tx("ph_raked_dirt_diff", 4), normalMap: tx("ph_raked_dirt_nor", 4), roughness: 0.95 }));
/** a patch of field: ridged soil rows, a cabbage every ~0.55 m (rows x cols) */
export const cabbageField = (rows = 5, cols = 7) => {
  const g = new THREE.Group();
  for (let r = 0; r < rows; r++) {
    add(g, new THREE.CylinderGeometry(0.22, 0.22, cols * 0.55 + 0.6, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), SOIL(), [0, 0, r * 0.8 - (rows - 1) * 0.4], [0, 0, 0], 0.004); // the ridge
    for (let c = 0; c < cols; c++) { const cb = cabbage(r * cols + c); cb.position.set(c * 0.55 - (cols - 1) * 0.275 + 0.05 * Math.sin(r * 3 + c), 0.16, r * 0.8 - (rows - 1) * 0.4); cb.rotation.y = r * 1.3 + c; g.add(cb); }
  }
  add(g, new THREE.PlaneGeometry(cols * 0.55 + 1.4, rows * 0.8 + 1).rotateX(-Math.PI / 2), SOIL(), [0, 0, 0], [0, 0, 0], 0); // the furrows between
  return g;
};

// ---------------- the crater ----------------
const CRATERM = () => M("crater", () => std({ side: THREE.DoubleSide, color: "#b48c6c", vertexColors: true, map: tx("ph_raked_dirt_diff", 6), normalMap: tx("ph_raked_dirt_nor", 6), roughness: 0.95 }));
/** V-2 crater in field soil (London-area records: ~10-15 m across, 3-4 m deep): bowl, a thrown-up lip of clods, scorched
 *  dark centre, a broken fin lying on the rim, smashed cabbages round it. Origin = the crater centre at field level. */
export const crater = (paint: Paint = "test") => {
  const g = new THREE.Group(); g.name = "crater";
  const R0 = 5.2, geo = new THREE.CircleGeometry(11, 140, 0, Math.PI * 2).rotateX(-Math.PI / 2), p = geo.attributes.position, col: number[] = [];
  // CircleGeometry has one ring only: rebuild as a polar grid
  const RN = 60, AN = 140, pos: number[] = [], uv: number[] = [], idx: number[] = []; seed = 41;
  const jag = Array.from({ length: AN }, () => rnd());
  for (let i = 0; i <= RN; i++) for (let j = 0; j <= AN; j++) {
    const r = (i / RN) ** 1.3 * 11, a = (j / AN) * Math.PI * 2, n = jag[j % AN] * 0.5 + 0.5 * jag[(j * 7) % AN], rr = r / (R0 * (0.92 + 0.16 * n));
    const y = rr < 1 ? -3.1 * (1 - rr * rr) + 0.9 * rr ** 6 : 0.95 * Math.exp(-((rr - 1.05) ** 2) / 0.04) * (0.7 + 0.5 * n) + 0.25 * Math.exp(-(rr - 1) * 2.2) * (rr > 1 ? 1 : 0);
    pos.push(r * Math.cos(a), y + 0.06 * Math.sin(r * 9 + a * 13), r * Math.sin(a)); uv.push(r * Math.cos(a) / 11, r * Math.sin(a) / 11);
    const scorch = Math.max(0, 1 - rr * 0.9), c = new THREE.Color("#ffffff").lerp(new THREE.Color("#2e2426"), 0.9 * Math.min(1, scorch * 1.3)).lerp(new THREE.Color("#8a6a58"), rr > 0.9 && rr < 1.4 ? 0.3 : 0);
    col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < RN; i++) for (let j = 0; j < AN; j++) { const a = i * (AN + 1) + j, b = a + AN + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  void p; geo.dispose();
  const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); gg.setIndex(idx); gg.computeVertexNormals();
  add(g, gg, CRATERM(), [0, 0, 0], [0, 0, 0], 0);
  const CLOD = () => M("clod", () => std({ color: "#a07a5a", map: tx("ph_raked_dirt_diff", 1), roughness: 1 }));
  for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 2, r = R0 * (1 + 0.9 * rnd() ** 1.5), s = 0.12 + 0.35 * rnd() ** 2;
    const c = add(g, new THREE.DodecahedronGeometry(s, 0), CLOD(), [r * Math.cos(a), 0.4 * Math.exp(-((r / R0 - 1.05) ** 2) / 0.04) + s * 0.3, r * Math.sin(a)], [rnd() * 3, rnd() * 3, rnd() * 3], 0.01); c.scale.y = 0.6; }
  // a torn-off fin on the rim (bent, painted, ragged root)
  const fin = add(g, ext([[0.5, 0.18], [1.78, 0.02], [1.78, 0.95], [1.1, 2.1], [0.85, 1.7], [0.7, 2.2], [0.55, 1.4]], 0.07, 0.015), paint === "camo" ? camoM() : paintM("#1e1e24", 0.4), [R0 * 0.98, 1.0, 1.6], [-1.0, 0.6, 0.35], 0.02);
  fin.scale.setScalar(1.25);
  for (const [x, z, v] of [[-6.2, 2.5, 1], [-5.6, -3.3, 2], [6.6, -1.4, 3], [2.4, 6.4, 4], [-1.8, 6.9, 5]] as const) { const cb = cabbage(v, true); cb.position.set(x, 0.05, z); cb.rotation.set(0.6, v, 0.3); g.add(cb); }
  return g;
};

// ---------------- the offscreen renderer (prop sheet sprites) ----------------
let R: THREE.WebGLRenderer | null = null, SC: THREE.Scene, CAM: THREE.OrthographicCamera;
const setup = () => {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.toneMapping = THREE.NeutralToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(0x000000, 0);
  SC = new THREE.Scene();
  SC.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; SC.environmentIntensity = 1.0;
  const key = new THREE.DirectionalLight("#fff0d8", 2.4); key.position.set(-1.2, 1.5, 1.6); SC.add(key); // upper-left key, like the cards
  SC.add(new THREE.HemisphereLight("#fff4e6", "#7a6050", 0.9)); const fill = new THREE.DirectionalLight("#ffffff", 0.7); fill.position.set(0.5, 0.2, 2); SC.add(fill);
  const rim = new THREE.DirectionalLight("#cfe0ff", 0.8); rim.position.set(1.5, 0.6, -1); SC.add(rim);
  CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -400, 400); CAM.position.set(0, 0, 100);
};
const CACHE = new Map<string, HTMLCanvasElement>();
/** obj turned by yaw / pitch, framed to its own bounds (focus = a named part, `zoom` x its size) */
export const snapFit = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, px = 1024, focus?: string, zoom = 3) => {
  const k = `fit|${key}|${yaw}|${pitch}|${px}`, hit = CACHE.get(k); if (hit) return hit;
  if (!R) setup();
  const obj = make(), holder = new THREE.Group(); holder.rotation.set(pitch, yaw, 0, "XYZ"); holder.add(obj); SC.add(holder); holder.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(focus ? obj.getObjectByName(focus) ?? obj : obj), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
  const half = (Math.max(sz.x, sz.y) / 2) * (focus ? zoom : 1.12);
  CAM.left = c.x - half; CAM.right = c.x + half; CAM.top = c.y + half; CAM.bottom = c.y - half; CAM.updateProjectionMatrix();
  R!.setSize(px, px, false); R!.render(SC, CAM); SC.remove(holder);
  const cv = document.createElement("canvas"); cv.width = cv.height = px; cv.getContext("2d")!.drawImage(R!.domElement, 0, 0); CACHE.set(k, cv); return cv;
};
/** obj seen from the front turned by yaw / pitch, `size` metres across, centred on its origin (sprites laid onto a card) */
export const snap = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, size: number, px = 512) => {
  const k = `${key}|${yaw.toFixed(2)}|${pitch.toFixed(2)}|${size}|${px}`, hit = CACHE.get(k); if (hit) return hit;
  if (!R) setup();
  const obj = make(), holder = new THREE.Group(); holder.rotation.set(pitch, yaw, 0, "XYZ"); holder.add(obj); SC.add(holder);
  CAM.left = -size / 2; CAM.right = size / 2; CAM.top = size / 2; CAM.bottom = -size / 2; CAM.updateProjectionMatrix();
  R!.setSize(px, px, false); R!.render(SC, CAM); SC.remove(holder);
  const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d")!.drawImage(R!.domElement, 0, 0); CACHE.set(k, c); return c;
};

// ---------------- engine hooks: props on the cards (r2, user: the binoculars + mask "not good" as pasted sprites) ----------------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const qz = (a: number, s = 0.02) => Math.round(a / s) * s;
/** draws a sprite centred at design point (x, y), in the card's current pen frame (head tilt included) */
const put = (p: Pen, c: HTMLCanvasElement, x: number, y: number, sz: number, ang = 0) => {
  const g = p.g, [X, Y] = p.P(x, y), r = p.rot ? p.rot[0] : 0;
  g.save(); g.translate(X, Y); g.rotate(ang + r); g.drawImage(c, -sz / 2, -sz / 2, sz, sz); g.restore();
};
/** binoculars in the hand that grips the near barrel. coat 1 = up at the eyes (objectives at the lens, tipped up at the
 *  sky), 0 = lowered to the chest (seen from above). Every in-between is drawn, so the lift is smooth frame to frame. */
function hold3d(p: Pen, k: Hold, h: P2, _d: P2, _u: number, HH: number, coat = 0, turn = 0) {
  if (k === "tin") { // the hook (rework): "tin" carries a handful of ten firework rockets in the fist, noses toward his seat (screen-right in the hand's frame)
    const W = HH / 0.94; put(p, snap("fwHand", () => rocketBunch(10), -Math.PI / 2 + 0.25, 0.15, 0.9, 384), h[0] + 0.12 * W, h[1], 1.25 * W, -0.25); return; }
  if (k === "bottle") { // r17 (#296): this short's spyglass on the engine's "bottle" prop key (General B); coat 0 at the chest .. 1 at his eye, pointed up at the sky
    const W = HH / 0.94, side = Math.sign(h[0] - 300) || 1, c = Math.max(0, Math.min(1, coat)), yawT = qz(Math.max(-1.2, Math.min(1.2, (turn * Math.PI) / 180)), 0.03);
    /* r22 (#344 "the distance between the prop and the hand and the prop is not even in the right perspective"): the tube now runs
       from his eye on the hand's side TOWARD the gripping hand (it was drawn to the other side, the hand a hand-width off it),
       pitched up and turned away into the sky (foreshortened), the eyepiece on that eye; the grip (poses.ts scopeArm) sits on the barrel */
    const yaw = qz(side * lerp(1.25, 0.62, c), 0.03), pitch = qz(lerp(0.5, -0.72, c)), eye = 300 + 0.12 * W * side; void turn; /* r17c: on his near eye (checked in the live page at 1045) */ void yawT; // r17b: the tube points the way his face turns (a + snap yaw draws screen-left), the eyepiece on his face
    put(p, snap("scope" + pitch.toFixed(2) + "|" + yaw.toFixed(2), spyglass, yaw, pitch, 0.8, 512), lerp(h[0] - side * 0.15 * W, eye, c * c), h[1] + lerp(0.0, 0.2, c) * W, 0.62 * 3.97 * W); return; } // r17c: a little shorter (it ran off the frame edge)
  if (k !== "binoc") return;
  const W = HH / 0.94, side = Math.sign(h[0] - 300) || 1, c = Math.max(0, Math.min(1, coat));
  const pitch = qz(lerp(0.95, -0.42, c)), sz = 1.35 * W; // the field glasses ~0.5 W across their two barrels (cartoon heads are big)
  const yaw = qz(Math.max(-1.2, Math.min(1.2, (turn * Math.PI) / 180)), 0.03); // turns with the body
  const held = h[0] - side * 0.24 * W * Math.cos(yaw), eyes = 300 + 0.37 * W * Math.sin(yaw); // at the eyes they sit on the face (it slides round the head as he turns)
  put(p, snap("binocH" + pitch.toFixed(2) + "|" + yaw.toFixed(2), () => binoculars(false) /* the neck strap read as a visor loop on the face */, yaw, pitch, 0.34, 384), lerp(held, eyes, c * c), h[1] + lerp(0.02, 0.0, c) * W, sz);
}
/** the oxygen mask (k 1 on the mouth .. 0 at the chest, -1 none) + the V-2 ride's g-face, drawn on the head (engine FaceGeo):
 *  g = [sag (+Gz 0..1), red (-Gz 0..1), ripple amp 0..1, ripple phase 0..1, lid 0..1 (extra upper-lid drop), pupil drift 0..1,
 *       goggles 0 none / 1 up on the helmet / 2 over the eyes, helmet 0/1, mask torn sideways 0..1] */
function face3d(p: Pen, _kind: "oxy", x: number, y: number, turn: number, u: number, HH: number, k: number, W: number, geo?: FaceGeo) {
  const g = geo?.g ?? [], sag = g[0] ?? 0, red = g[1] ?? 0, rip = g[2] ?? 0, rph = g[3] ?? 0, lid = g[4] ?? 0, drift = g[5] ?? 0, gog = g[6] ?? 0, helm = g[7] ?? 0, torn = g[8] ?? 0;
  const yaw = qz(Math.max(-1.3, Math.min(1.3, (turn * Math.PI) / 180)), 0.03), G = p.g, ink = "#241726", skinC = "#f3c9a6";
  if (geo && helm) { // the leather flying helmet: the crown down to the brow, ear flaps, a seam, the side-part fringe poking out
    const { hc, ra, rb, ex, ey, es } = geo, brow = ey - 1.25 * es, cx = ex - 0.25 * (ex - 300);
    const pts: P2[] = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; pts.push([300 + Math.cos(a) * ra * 1.04, hc + Math.sin(a) * rb * 1.04]); }
    pts.push([300 + ra * 1.04, brow + 0.25 * rb], [cx + 1.6 * es, brow], [cx - 1.6 * es, brow], [300 - ra * 1.04, brow + 0.25 * rb]);
    p.poly(pts, "#6a4228", 2.2 * u); p.line([[300 - 0.15 * ra, hc - rb * 1.02], [cx, brow]], "#4a2c18", 1.6 * u, false);
    for (const s of [-1, 1]) p.ell(300 + s * ra * 0.98, brow + 0.55 * rb, 0.2 * ra, 0.36 * rb, "#5e3a22", 1.8 * u); // ear flaps
    p.poly([[cx - 1.4 * es, brow], [cx - 0.2 * es, brow], [cx - 1.2 * es, brow + 0.9 * es]], "#3a2a22", 0); // the side-part fringe
  }
  if (geo && sag > 0.01) { const { ex, ey, es } = geo; for (const s of [-1, 1]) { // +Gx (pushed back into the seat, the rocket-sled face): cheeks flattened and dragged back toward the ears, skin rippling back
    const cx = ex + s * (1.7 + 0.55 * sag) * es, cy = ey + 2.0 * es; p.ell(cx, cy, (0.75 + 0.6 * sag) * es, (0.55 - 0.15 * sag) * es, skinC, 1.4 * u);
    for (let j = 0; j < 2; j++) { const yy = cy - 0.25 * es + j * 0.45 * es, pts: P2[] = []; for (let i = 0; i <= 6; i++) pts.push([cx - s * 0.5 * es + s * (i / 6) * (1.2 + 0.4 * sag) * es, yy + 0.12 * es * sag * Math.sin(i * 1.7 + j)]); p.line(pts, "#b07a62", 1.2 * u, false); } } }
  if (k >= 0) { const tk = Math.max(0, Math.min(1, torn)), sz = (0.28 * W / 0.12) * 0.5, pitch = qz(0.35 * (1 - k));
    put(p, snap("oxyF" + yaw.toFixed(2) + pitch.toFixed(2), () => oxyMask(0.6), yaw, pitch, 0.5, 384), x + tk * 0.5 * W, y + (1 - k) * 0.95 * HH + 0.08 * W + tk * 0.2 * HH, sz, tk * 1.1); }
  if (!geo) return;
  const { ex, ey, es } = geo;
  if (red > 0.01) { G.save(); G.globalCompositeOperation = "multiply"; G.globalAlpha = 0.55 * red; p.ell(300, geo.hc + 0.25 * geo.rb, geo.ra * 0.95, geo.rb * 0.85, "#e05050", 0); G.restore(); }
  if ((g[9] ?? 0) > 0.01) { G.save(); G.globalCompositeOperation = "multiply"; G.globalAlpha = 0.7 * (g[9] ?? 0); p.ell(300, geo.hc + 0.25 * geo.rb, geo.ra * 0.95, geo.rb * 0.85, "#9a5ad8", 0); G.restore(); } // r13 S4: rage purple (railway boss ref)
  if (rip > 0.01) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const cx = ex + s * 1.8 * es, cy = ey + (1.2 + 0.7 * j) * es, w = 0.5 * es, pts: P2[] = [];
    for (let i = 0; i <= 8; i++) pts.push([cx - s * w + s * (i / 8) * 2 * w, cy + rip * 0.35 * es * Math.sin(i * 1.4 + rph * 6.283 + j)]); p.line(pts, "#b07a62", 1.3 * u, false); }
  const suck = g[10] ?? 0, roll = g[11] ?? 0;
  if (suck > 0.01) for (const s of [-1, 1]) { // r20: sucking at the mask: the cheeks cave in (a hollow crescent under each cheekbone)
    const cx = ex + s * 1.55 * es, cy = ey + 1.7 * es, pts: P2[] = []; for (let i = 0; i <= 8; i++) { const a = -0.9 + (i / 8) * 1.8; pts.push([cx - s * suck * 0.45 * es * Math.cos(a), cy + 0.75 * es * Math.sin(a)]); }
    p.line(pts, "#b07a62", (1.2 + 0.6 * suck) * u, false); }
  const bulge = red > 0.4, eyeR = (bulge ? 0.75 + 0.35 * (red - 0.4) : 0.62) * es;
  if (bulge || drift > 0.01 || roll > 0.01) for (const s of [-1, 1]) { // our own eyes: bulging (-Gz), the pupils drifting apart (hypoxia), rolled up (r20: the blackout)
    p.ell(ex + s * es, ey, eyeR, eyeR * 1.1, "#ffffff", 1.4 * u); p.dot(ex + s * es + s * drift * 0.35 * es * (1 - roll), ey + drift * 0.15 * es * s * (1 - roll) - roll * 0.62 * eyeR, 0.28 * es * (1 - 0.25 * roll), ink); }
  if (lid > 0.01) for (const s of [-1, 1]) { const lx = ex + s * es, top = ey - eyeR * 1.15, by = top + lid * 2.1 * eyeR; // heavy upper lids
    p.poly([[lx - eyeR * 1.1, top], [lx + eyeR * 1.1, top], [lx + eyeR * 1.1, by], [lx, by + 0.12 * eyeR], [lx - eyeR * 1.1, by]], skinC, 0); p.line([[lx - eyeR, by], [lx, by + 0.12 * eyeR], [lx + eyeR, by]], ink, 1.5 * u, false); }
  if (gog) { const gy = gog >= 2 ? ey + sag * 0.25 * es : ey - 2.0 * es, rr = 0.95 * es; // Luftwaffe split-lens goggles: strap, rubber rims, tinted lenses
    p.line([[300 - geo.ra * 1.02, gy], [300 + geo.ra * 1.02, gy]], "#4a3a2a", 0.32 * es, false);
    if (rip > 0.01) { const sd = Math.sign(ex - 300) >= 0 ? -1 : 1, x0 = 300 + sd * geo.ra * 1.02, pts: P2[] = []; // r20: the loose strap end flapping in the dive's wind
      for (let i = 0; i <= 6; i++) pts.push([x0 + sd * i * 0.45 * es, gy + 0.35 * es * i / 6 + rip * 0.4 * es * Math.sin(i * 1.3 + rph * 6.283 * 2) * (i / 6)]); p.line(pts, "#4a3a2a", 0.28 * es, false); }
    for (const s of [-1, 1]) { p.ell(ex + s * es * 1.05, gy, rr, rr * 0.88, "#2a2a2e", 0); G.save(); G.globalAlpha = gog >= 2 ? 0.45 : 0.9; p.ell(ex + s * es * 1.05, gy, rr * 0.78, rr * 0.68, gog >= 2 ? "#6a7a5a" : "#7a8a6a", 1.2 * u); G.restore();
      p.ell(ex + s * es * 1.05 - 0.3 * rr, gy - 0.25 * rr, 0.16 * rr, 0.1 * rr, "rgba(255,255,255,0.8)", 0); }
    p.line([[ex - 0.15 * es, gy], [ex + 0.15 * es, gy]], "#2a2a2e", 0.22 * es, false); }
}

/** shared prop helpers (the bombers in bombers.ts use the same ink hull + material cache) */
export const P3 = { add, ext, cyl, tube, M, std, canvasTex, rnd: () => rnd(), seedTo: (n: number) => { seed = n; } };
