// bunker (US nukes Hitler, what-if): Hitler's hand props as real three.js meshes, shot to sprites and drawn at his hand
// through the engine's Hold3D / Face3D hooks (the rocket pattern; no engine edits). Real sizes in metres; the small props
// are drawn ~2x real on the card (cartoon heads are big), the shovel at true length.
// Engine hold keys this short re-uses (PLAN ## Holds; the animatic uses hold "stand" until the section build swaps these in):
//   "binoc"  = the field binoculars (rocket's 7x50 mesh; coat 0 at the chest .. 1 at the eyes)
//   "rag"    = the white hanky (coat = how far it is out of the fist, 0.3 .. 1)
//   "tin"    = the open bean tin
//   "glass"  = the tissue box
//   "bottle" = the shovel (origin = the lower grip; coat = its roll in rad, + = the top leans screen-right)
//   "revolver" = r3: the shot-3/5 tools by coat: 0..1.5 SCI_B's rivet gun, 1.5..2.5 SCI_A's wrench (coat - 2 = roll), 2.5.. the pen (coat - 3 = roll)
//   pocket watch + hammer = the engine's own approved 2D holds "pwatch" / "hammer"
//   face hook (FrontOpts.oxy set, any value) = the binoculars hanging on their neck strap at his chest (hands empty);
//   FrontOpts.gface [_, red 0..1, ..., purple at index 9] = the held-breath face going red, then purple
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Pen, Hold, setProps3D, setFace3D } from "../../engine/toon";
import type { FaceGeo } from "../../engine/toon";
import { loadRocketProps, snap, binoculars } from "../rocket/props3d";

type P2 = [number, number];
type V3 = [number, number, number];
const INKC = "#241726";
const MATS: Record<string, THREE.Material> = {};
const M = (key: string, mk: () => THREE.Material) => MATS[key] ??= mk();
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const inkMat = (w: number) => M("ink" + w.toFixed(4), () => { const m = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${w.toFixed(5)};`); };
  m.customProgramCacheKey = () => "ink" + w.toFixed(5); return m; });
/** a mesh + its inverted-hull ink outline (w in metres) */
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], ink = 0.002) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.rotation.set(...rot); g.add(mesh);
  if (ink > 0) { const h = geo.clone(); h.deleteAttribute("uv"); h.deleteAttribute("normal"); const hm = mergeVertices(h, 1e-4); hm.computeVertexNormals(); mesh.add(new THREE.Mesh(hm, inkMat(ink))); }
  return mesh;
};
const cyl = (r: number, h: number, n = 24, r2 = r, open = false) => new THREE.CylinderGeometry(r, r2, h, n, 1, open);
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------------- the props ----------------
const WOOD = () => M("ash", () => std({ color: "#c8925a", roughness: 0.6, map: canvasTex(64, 512, (g) => {
  g.fillStyle = "#e6c39a"; g.fillRect(0, 0, 64, 512); seed = 3;
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,70,30,${0.15 + 0.25 * rnd()})`; g.lineWidth = 1 + 2 * rnd(); const x = 64 * rnd(); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 170, x - 6, 340, x + 3, 512); g.stroke(); } }) }));
const SPADE = () => M("spade", () => std({ color: "#7a7e86", metalness: 0.7, roughness: 0.45 }));
const BLACK = () => M("blackPaint", () => std({ color: "#26242a", roughness: 0.5 }));
/** round-point shovel, 1.2 m (garden / digging shovel of the 1940s): ash shaft, wooden D-grip, steel blade with a tread step.
 *  Origin = the lower hand's grip, 0.36 m above the blade's socket; the D-grip up (+y) */
export const shovel = (dirt = false) => {
  const g = new THREE.Group(); g.name = "shovel";
  add(g, cyl(0.019, 0.94, 14), WOOD(), [0, 0.12, 0]); // shaft
  add(g, new THREE.TorusGeometry(0.055, 0.013, 8, 20, Math.PI), WOOD(), [0, 0.6, 0], [0, 0, 0], 0.003); // D-grip bow
  add(g, cyl(0.014, 0.12, 10).rotateZ(Math.PI / 2), WOOD(), [0, 0.6, 0], [0, 0, 0], 0.003); // D-grip bar
  add(g, cyl(0.022, 0.18, 14, 0.03), SPADE(), [0, -0.42, 0]); // the socket
  const s = new THREE.Shape(); s.moveTo(-0.115, 0); s.lineTo(0.115, 0); s.quadraticCurveTo(0.125, -0.2, 0, -0.3); s.quadraticCurveTo(-0.125, -0.2, -0.115, 0);
  add(g, new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, curveSegments: 16 }), SPADE(), [0, -0.5, 0.0], [0.15, 0, 0], 0.003);
  add(g, new THREE.BoxGeometry(0.24, 0.012, 0.03), SPADE(), [0, -0.5, 0.012], [0, 0, 0], 0.002); // the tread step
  if (dirt) { seed = 11; for (let i = 0; i < 9; i++) add(g, new THREE.DodecahedronGeometry(0.025 + 0.02 * rnd()), M("dirt", () => std({ color: "#7a5a40", roughness: 1 })), [(rnd() - 0.5) * 0.15, -0.66 + rnd() * 0.08, 0.04], [rnd(), rnd(), rnd()], 0.002); }
  return g;
};
const STEEL = () => M("steelTool", () => std({ color: "#8a9098", metalness: 0.35, roughness: 0.4, emissive: "#202428" }));
/** r3 (shot 3): SCI_A's big open-end spanner, 0.5 m, origin = the grip; the jaws up */
export const wrench = () => {
  const g = new THREE.Group(); g.name = "wrench";
  add(g, new THREE.BoxGeometry(0.035, 0.42, 0.014), STEEL(), [0, 0.1, 0], [0, 0, 0], 0.002); // the shank
  const j = new THREE.Shape(); j.moveTo(-0.06, 0); j.lineTo(0.06, 0); j.lineTo(0.06, 0.09); j.lineTo(0.025, 0.11); j.lineTo(0.02, 0.05); j.lineTo(-0.02, 0.05); j.lineTo(-0.025, 0.11); j.lineTo(-0.06, 0.09); j.closePath();
  add(g, new THREE.ExtrudeGeometry(j, { depth: 0.014, bevelEnabled: false }), STEEL(), [0, 0.3, -0.007], [0, 0, 0], 0.002); // the open jaws
  add(g, new THREE.BoxGeometry(0.045, 0.13, 0.02), M("grip", () => std({ color: "#a8382c", roughness: 0.7 })), [0, -0.06, 0], [0, 0, 0], 0.002); // red grip
  return g;
};
/** r3 (shot 3): SCI_B's pneumatic rivet gun, origin = the grip; the barrel points screen-forward (+x), the air hose hangs down */
export const rivetGun = () => {
  const g = new THREE.Group(); g.name = "rivetgun", seed = 9;
  const body = M("rgun", () => std({ color: "#4a5058", metalness: 0.3, roughness: 0.45, emissive: "#181a1e" }));
  add(g, new THREE.BoxGeometry(0.2, 0.07, 0.06), body, [0.04, 0.08, 0], [0, 0, 0], 0.002); // the body
  add(g, cyl(0.016, 0.16, 12).rotateZ(Math.PI / 2), STEEL(), [0.21, 0.085, 0], [0, 0, 0], 0.002); // the barrel + set
  add(g, new THREE.BoxGeometry(0.045, 0.12, 0.05), body, [-0.02, 0.0, 0], [0, 0, -0.25], 0.002); // the pistol grip
  add(g, new THREE.BoxGeometry(0.02, 0.035, 0.03), M("trig", () => std({ color: "#c8a030", roughness: 0.5 })), [0.025, 0.03, 0], [0, 0, 0], 0.0015); // the trigger
  const hose = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.04, -0.06, 0), new THREE.Vector3(-0.02, -0.18, 0.02), new THREE.Vector3(0.05, -0.3, 0)]), 12, 0.012, 8);
  add(g, hose, M("hose", () => std({ color: "#2a2a30", roughness: 0.8 })), [0, 0, 0], [0, 0, 0], 0.0015); // the air hose
  return g;
};
/** r3 (shot 5): the fountain pen he picks up off the surrender paper, 0.15 m, origin = the grip */
export const pen = () => {
  const g = new THREE.Group(); g.name = "pen";
  add(g, cyl(0.007, 0.13, 12), M("penBody", () => std({ color: "#1e1a20", roughness: 0.3, metalness: 0.2 })), [0, 0.03, 0], [0, 0, 0], 0.0012);
  add(g, cyl(0.0075, 0.02, 12), M("penBand", () => std({ color: "#d8b048", metalness: 0.6, roughness: 0.3 })), [0, 0.07, 0], [0, 0, 0], 0.0012);
  add(g, new THREE.ConeGeometry(0.006, 0.025, 10).rotateZ(Math.PI), M("penNib", () => std({ color: "#d8b048", metalness: 0.6, roughness: 0.3 })), [0, -0.048, 0], [0, 0, 0], 0.0012);
  return g;
};
/** a white cotton handkerchief pinched in the middle, the four corners hanging down in folds (0.3 m square); origin = the pinch */
export const hanky = (out = 1) => {
  const g = new THREE.Group(); g.name = "hanky", seed = 5;
  const L = 0.22 * out, geo = new THREE.PlaneGeometry(0.3, 0.3, 16, 16), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.min(1, Math.hypot(x, y) / 0.21), a = Math.atan2(y, x);
    const w = 0.012 + 0.07 * r; p.setXYZ(i, Math.cos(a) * w + 0.012 * Math.sin(a * 4 + r * 3), -r * L, Math.sin(a) * w * 0.7 + 0.01 * Math.cos(a * 3)); }
  geo.computeVertexNormals();
  const cloth = M("hanky", () => std({ color: "#f6f4ee", roughness: 0.85, side: THREE.DoubleSide, map: canvasTex(128, 128, (c) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#c8ccd8"; c.lineWidth = 3; c.strokeRect(10, 10, 108, 108); }) }));
  add(g, geo, cloth, [0, 0, 0], [0, 0, 0], 0.0025);
  return g;
};
const LABEL = () => M("beanLabel", () => std({ color: "#ffffff", roughness: 0.6, map: canvasTex(512, 128, (c) => {
  c.fillStyle = "#c8322a"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#f4e8c8"; c.fillRect(0, 34, 512, 60);
  c.fillStyle = "#3a1e14"; c.font = "bold 44px Arial"; for (const x of [20, 276]) c.fillText("BOHNEN", x, 80);
  c.fillStyle = "#e8b83a"; for (let x = 0; x < 512; x += 32) { c.beginPath(); c.arc(x + 16, 112, 6, 0, 7); c.fill(); } }) }));
const TINM = () => M("tin", () => std({ color: "#c9ccd2", metalness: 0.85, roughness: 0.3 }));
/** an opened tin of beans (1940s Wehrmacht ration size, 8.5 cm x 10 cm): red/cream label, ribbed rims, the cut lid bent up at
 *  the back, beans in sauce to the brim. Origin = its middle */
export const beanTin = () => {
  const g = new THREE.Group(); g.name = "beantin"; const r = 0.043, h = 0.1;
  add(g, cyl(r, h * 0.8, 32), LABEL(), [0, 0, 0], [0, 0, 0], 0.0018);
  for (const y of [-h / 2 + 0.006, h / 2 - 0.006]) add(g, cyl(r + 0.002, 0.012, 32), TINM(), [0, y, 0], [0, 0, 0], 0.0012);
  add(g, new THREE.CircleGeometry(r - 0.004, 32), M("sauce", () => std({ color: "#c8502a", roughness: 0.3 })), [0, h / 2 - 0.004, 0], [-Math.PI / 2, 0, 0], 0);
  seed = 7; const bean = M("bean", () => std({ color: "#d8783a", roughness: 0.35 }));
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.283, rr = (r - 0.012) * Math.sqrt(rnd()), b = add(g, new THREE.SphereGeometry(0.009, 10, 8), bean, [Math.cos(a) * rr, h / 2, Math.sin(a) * rr], [0, rnd() * 3, 0], 0.0008); b.scale.set(1.4, 0.7, 0.9); }
  add(g, cyl(r, 0.002, 32), TINM(), [0, h / 2 + 0.03, -r * 0.95], [1.25, 0, 0], 0.001); // the cut lid, bent up at the back
  return g;
};
/** a 1940s tissue box ("Kleenex" style, 24 x 12 x 10 cm): printed flower card, an oval slot, one tissue standing up. Origin = middle */
export const tissueBox = () => {
  const g = new THREE.Group(); g.name = "tissues";
  const print = M("tissueCard", () => std({ color: "#ffffff", roughness: 0.7, map: canvasTex(512, 256, (c) => {
    c.fillStyle = "#8ab4d8"; c.fillRect(0, 0, 512, 256); seed = 9;
    for (let i = 0; i < 22; i++) { const x = 512 * rnd(), y = 256 * rnd(); c.fillStyle = i % 2 ? "#f4f0e6" : "#f2b8c6"; for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; c.beginPath(); c.arc(x + 9 * Math.cos(a), y + 9 * Math.sin(a), 7, 0, 7); c.fill(); } c.fillStyle = "#e8b83a"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } }) }));
  add(g, new RoundedBoxGeometry(0.24, 0.1, 0.12, 2, 0.006), print, [0, 0, 0], [0, 0, 0], 0.002);
  add(g, new THREE.CircleGeometry(1, 28).scale(0.07, 0.025, 1), M("slot", () => std({ color: "#3a4a5e", roughness: 1 })), [0, 0.0505, 0], [-Math.PI / 2, 0, 0], 0);
  const t = new THREE.PlaneGeometry(0.1, 0.1, 10, 10), p = t.attributes.position; // the tissue: pinched at the slot, flaring up in a soft wave
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 0.05; p.setXYZ(i, x * (0.35 + 0.65 * y / 0.1), y, 0.015 * Math.sin(x * 60) * y / 0.1); }
  t.computeVertexNormals();
  add(g, t, M("tissue", () => std({ color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide, emissive: "#30303a" })), [0, 0.05, 0], [0, 0, 0], 0.0015);
  return g;
};

// ---------------- engine hooks ----------------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const qz = (a: number, s = 0.03) => Math.round(a / s) * s;
/** a sprite centred at design point (x, y), in the card's current pen frame (head tilt included), turned by ang */
const put = (p: Pen, c: HTMLCanvasElement, x: number, y: number, sz: number, ang = 0) => {
  const g = p.g, [X, Y] = p.P(x, y), r = p.rot ? p.rot[0] : 0;
  g.save(); g.translate(X, Y); g.rotate(ang + r); g.drawImage(c, -sz / 2, -sz / 2, sz, sz); g.restore();
};
/** the body's turn (deg) as a prop yaw: the 3D prop swings round with him (qz = sprite cache steps) */
const yawOf = (turn: number) => qz((turn * Math.PI) / 180);
function hold3d(p: Pen, k: Hold, h: P2, _d: P2, _u: number, HH: number, coat = 0, turn = 0) {
  const W = HH / 0.94, yaw = yawOf(turn), side = Math.sign(h[0] - 300) || 1;
  if (k === "binoc") { // rocket's held binoculars (approved): gripping the near barrel; at the eyes they sit on the face
    const c = Math.max(0, Math.min(1, coat)), pitch = qz(lerp(0.95, -0.42, c), 0.02), yb = yaw; // unclamped: seen from behind they sit behind his head (a clamp parked them left at -180, right at 180)
    const held = h[0] - side * 0.24 * W * Math.cos(yb), eyes = 300 + 0.37 * W * Math.sin(yb);
    put(p, snap("bkBinocH" + pitch.toFixed(2) + "|" + yb.toFixed(2), () => binoculars(false), yb, pitch, 0.34, 384), lerp(held, eyes, c * c), h[1] + lerp(0.02, 0, c) * W, 1.35 * W); return; }
  if (k === "rag") { const out = qz(Math.max(0.3, Math.min(1, coat || 1)), 0.1); // hangs from the fist, seen a little from above
    put(p, snap("bkHanky" + out.toFixed(1) + "|" + yaw.toFixed(2), () => hanky(out), yaw, 0.25, 0.36, 256), h[0], h[1] + 0.33 * W, 1.0 * W); return; }
  if (k === "tin") { put(p, snap("bkTin" + yaw.toFixed(2), beanTin, yaw, 0.4, 0.2, 256), h[0], h[1] - 0.2 * W, 0.62 * W); return; } // on the palm, the open top tipped to the lens
  if (k === "glass") { put(p, snap("bkTissue" + yaw.toFixed(2), tissueBox, yaw, 0.3, 0.36, 256), h[0], h[1] - 0.2 * W, 1.05 * W); return; } // on the palm
  // r3: "revolver" (unused in this short) carries the shot 3/5 tools; coat picks the tool: < 1.5 rivet gun, < 2.5 wrench, else the pen
  if (k === "revolver") { const tool = coat < 1.5 ? 0 : coat < 2.5 ? 1 : 2, roll = tool === 0 ? 0 : coat - (tool === 1 ? 2 : 3);
    if (tool === 0) put(p, snap("bkRivetGun" + yaw.toFixed(2), rivetGun, yaw, 0.15, 0.5, 256), h[0] + side * 0.12 * W, h[1] - 0.05 * W, 1.0 * W);
    else if (tool === 1) put(p, snap("bkWrench" + yaw.toFixed(2), wrench, yaw, 0.1, 0.6, 256), h[0], h[1] - 0.25 * W, 1.2 * W, roll);
    else put(p, snap("bkPen" + yaw.toFixed(2), pen, yaw, 0.2, 0.18, 192), h[0], h[1] - 0.05 * W, 0.42 * W, roll);
    return; }
  if (k === "bottle") { const roll = Math.max(-1.6, Math.min(1.6, coat)); // the shovel at true length (~2.0 W per metre of card)
    put(p, snap("bkShovel" + yaw.toFixed(2), () => shovel(), yaw, 0.12, 1.5, 512), h[0], h[1], 1.5 * 2.05 * W, roll); return; }
}
/** the binoculars hanging on their neck strap at his chest (k >= 0, hands empty) + the held-breath red / purple face */
function face3d(p: Pen, _kind: "oxy", x: number, y: number, turn: number, u: number, HH: number, k: number, W: number, geo?: FaceGeo) {
  if (k >= 0 && Math.abs(turn) < 100) { const yaw = yawOf(Math.max(-90, Math.min(90, turn))), s = Math.sin((turn * Math.PI) / 180);
    const bx = 300 + 0.42 * (x - 300) + 0.06 * W * s, by = y + 0.95 * HH; // on the chest: it drifts round the body with the turn
    for (const sd of [-1, 1]) p.line([[300 + sd * 0.14 * W * Math.cos(yaw) + 0.1 * W * s, y + 0.18 * HH], [bx + sd * 0.17 * W * Math.cos(yaw), by - 0.05 * W]], "#4a2c1a", 2.6 * u, false); // the strap round his neck
    put(p, snap("bkBinocC" + yaw.toFixed(2), () => binoculars(false), yaw, 0.55, 0.34, 384), bx, by, 1.2 * W); }
  if (!geo) return;
  const red = geo.g?.[1] ?? 0, purple = geo.g?.[9] ?? 0, soot = geo.g?.[10] ?? 0, G = p.g; // v3: [10] = soot (the miniature blast, the crater)
  for (const [a, c] of [[red, "#e05050"], [purple, "#9a5ad8"], [soot, "#4a4048"]] as const) if (a > 0.01) { G.save(); G.globalCompositeOperation = "multiply"; G.globalAlpha = 0.6 * a; p.ell(300, geo.hc + 0.4 * geo.rb, geo.ra * 0.8, geo.rb * 0.6, c, 0) /* the face only, under the hair line */; G.restore(); }
  // section 1002-1419 (row 22): [2] = the held breath's ballooned cheeks, two round bulges either side of the mouth, turning with the face
  const ch = geo.g?.[2] ?? 0; if (ch > 0.01) { const sq = 1 - 0.3 * Math.min(1, Math.abs(geo.fFace)), cy = geo.ey + 0.5 * geo.rb, col = purple > 0.3 ? "#c07ad8" : red > 0.3 ? "#ee7a78" : "#f2a08e";
    for (const sd of [-1, 1]) p.ell(geo.ex + sd * 0.44 * geo.ra * sq, cy, 0.19 * geo.ra * ch * (sd * geo.fFace > 0 ? 0.8 : 1), 0.17 * geo.rb * ch, col, 2.4 * u); }
}
/** load the rocket textures (the binoculars' leatherette), then put THIS short's hooks in place of rocket's */
let ready: Promise<void> | null = null;
export const loadBunkerProps = () => ready ??= loadRocketProps().then(() => { setProps3D(hold3d, null, null); setFace3D(face3d); });
