// Thief bell v2, saloon pass 2 (user 2026-11-17: "download more textures since everything is looking the same, create more
// props, a 2nd layer on the bar so it gains height, add windows and open doors"). Generic two-storey 1880s saloon features
// (real refs, out/bell/realrefs/SOURCES.md), built here so set.ts stays the room shells:
//  - the upper gallery at GY 4.2 m on three sides (over the bar, over the archway, the right side) with turned balusters,
//    newel posts, a fascia + brackets, columns under the right side, and a grand staircase up the right front;
//  - upstairs: numbered room doors, one standing ajar into a lit room (bed, lamp, wallpaper), windows on the outer walls;
//  - the front: two big six-pane windows + a transom'd entrance with its outer doors swung wide open and the batwings inside;
//    curtains; and a real street outside (boardwalk, porch roof, hitching rail, false-front buildings with lit windows);
//  - more props: pendant lamps, wall sconces, a coat rack with hats, a wall clock, rugs, kegs + a beer tap tower, pictures,
//    a card table, crates, a piano stool, a cuspidor row.
// Materials = the user's new Poly Haven CC0 sets (props3d NAMES "v2 saloon") + two canvas patterns (wallpaper, rug).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { tx, IMG, M, std, add, canvasTex, lantern, barrel, bottle, glass, spittoon, pokerChips } from "./props3d";
import { frame, chandelier } from "./room3d";
import { dialDraw, signDraw, paintingDraw } from "./paper";

export const GY = 4.2; // the gallery floor
type Ctx = { R: THREE.Object3D; b: Batch; shell: (g: THREE.BufferGeometry, m: THREE.Material) => THREE.Mesh; lamp: (x: number, y: number, z: number, col: string, I: number, d: number) => THREE.PointLight;
  keep: (o: THREE.Object3D, name?: string) => THREE.Object3D; putIn: (R: THREE.Object3D, o: THREE.Object3D, x: number, y: number, z: number, yaw?: number, s?: number) => THREE.Object3D };
const T = 1.3;
const ph = (a: string) => `ph_${a}_diff`;
const wrap = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/** the surface materials of the whole building (Lambert = the engine's two-tone shading) */
export const MATS = () => ({
  floorS: lam("v2FloorS", () => ({ map: tx(ph("old_wooden_floor_02"), 1), color: "#e6dacb" })),
  floorH: lam("v2FloorH", () => ({ map: tx(ph("raw_wooden_floor_01"), 1), color: "#d8ccbe" })),
  floorB: lam("v2FloorB", () => ({ map: tx(ph("old_planks_02"), 1), color: "#d4c8bc" })),
  paper: lam("v2Paper", () => ({ map: wrap(canvasTex(512, 512, (g) => { // a deep green damask wallpaper, aged by the decrepit wallpaper scan
    g.fillStyle = "#3e5a4a"; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 128 + (r % 2) * 64, y = r * 128 + 64; g.fillStyle = "#6f8a5e";
      g.beginPath(); g.ellipse(x, y, 22, 40, 0, 0, 7); g.fill(); g.fillStyle = "#3e5a4a"; g.beginPath(); g.ellipse(x, y, 10, 24, 0, 0, 7); g.fill();
      g.fillStyle = "#8a9a62"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 26, y - 20, 14, 7, s * 0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + s * 22, y + 26, 12, 6, -s * 0.6, 0, 7); g.fill(); } }
    for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(20,36,28,0.35)"; g.fillRect(x, 0, 3, 512); } // stripes
    g.globalCompositeOperation = "multiply"; g.drawImage(IMG[ph("decrepit_wallpaper")], 0, 0, 512, 512); g.drawImage(IMG[ph("decrepit_wallpaper")], 0, 0, 512, 512); g.globalCompositeOperation = "source-over"; })), color: "#ffffff" })),
  wain: lam("v2Wain", () => ({ map: tx(ph("dark_paneled_wood"), 1), color: "#dccdc0" })),
  ceil: lam("v2Ceil", () => ({ map: tx(ph("planks_brown_10"), 1), color: "#b8aa9c" })),
  barBody: lam("v2BarBody", () => ({ map: tx(ph("dark_paneled_wood"), 1), color: "#e4d2c2" })),
  barTop: lam("v2BarTop", () => ({ map: tx(ph("lacquered_cherry_wood"), 1), color: "#eadccc" })),
  dark: lam("v2Dark", () => ({ map: tx(ph("dark_wood"), 1), color: "#c4ab98" })),
  hall: lam("v2Hall", () => ({ map: tx(ph("raw_plank_wall"), 1), color: "#d0c2b4" })),
  plaster: lam("v2Plaster", () => ({ map: tx(ph("plastered_wall_04"), 1), color: "#ece6dc" })),
  peel: lam("v2Peel", () => ({ map: tx(ph("peeling_painted_wall"), 1), color: "#f0d8c8" })),
  rug: lam("v2Rug", () => ({ map: canvasTex(512, 768, (g) => { // an oriental runner (deep red field, navy border, gold medallions), worn by the carpet scan
    g.fillStyle = "#7a1e22"; g.fillRect(0, 0, 512, 768); g.fillStyle = "#1e2a4a"; g.fillRect(0, 0, 512, 60); g.fillRect(0, 708, 512, 60); g.fillRect(0, 0, 50, 768); g.fillRect(462, 0, 50, 768);
    g.strokeStyle = "#d8a84a"; g.lineWidth = 6; g.strokeRect(62, 72, 388, 624); g.fillStyle = "#d8a84a";
    for (const y of [220, 384, 548]) { g.beginPath(); g.moveTo(256, y - 70); g.lineTo(330, y); g.lineTo(256, y + 70); g.lineTo(182, y); g.closePath(); g.fill(); g.fillStyle = "#1e2a4a"; g.beginPath(); g.arc(256, y, 26, 0, 7); g.fill(); g.fillStyle = "#d8a84a"; }
    for (let x = 20; x < 512; x += 40) { g.fillRect(x, 24, 14, 14); g.fillRect(x, 730, 14, 14); }
    g.globalCompositeOperation = "multiply"; g.drawImage(IMG[ph("dirty_carpet")], 0, 0, 512, 768); g.globalCompositeOperation = "source-over"; }), color: "#ffffff" })),
  curtain: M("v2Curtain", () => std({ color: "#c84040", map: tx(ph("quatrefoil_jacquard_fabric"), 2), normalMap: tx("ph_quatrefoil_jacquard_fabric_nor", 2), roughness: 0.8, side: THREE.DoubleSide })),
  dirt: lam("v2Dirt", () => ({ map: tx(ph("raked_dirt"), 1), color: "#d8cab8" })),
  facadeA: lam("v2FacA", () => ({ map: tx(ph("blue_painted_planks"), 1), color: "#ffffff" })),
  facadeB: lam("v2FacB", () => ({ map: tx(ph("green_rough_planks"), 1), color: "#ffffff" })),
  facadeC: lam("v2FacC", () => ({ map: tx(ph("brown_planks_05"), 1), color: "#f0e0c8" })),
  facadeD: lam("v2FacD", () => ({ map: tx(ph("planks_brown_10"), 1), color: "#e8c8a0" })),
  roof: lam("v2Roof", () => ({ map: tx(ph("corrugated_iron"), 1), color: "#b8b0a8" })),
  glow: lam("v2WinGlow", () => ({ color: "#ffdcae", emissive: "#ffb050" })),
});
type Mats = ReturnType<typeof MATS>;

/** a turned baluster railing along a straight line a->b at floor height y (handrail at +1.0) */
const railing = (b: Batch, m: Mats, a: [number, number], c: [number, number], y: number) => {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, n = Math.floor(L / 0.18), yaw = Math.atan2(dx, dz);
  const beam = (h: number, t: number, w: number) => b.add(new THREE.BoxGeometry(w, t, L).rotateY(yaw).translate((a[0] + c[0]) / 2, y + h, (a[1] + c[1]) / 2), m.barTop);
  beam(1.0, 0.07, 0.11); beam(0.08, 0.06, 0.09);
  const bal = new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.03, 0.06], [0.016, 0.12], [0.028, 0.3], [0.03, 0.42], [0.016, 0.58], [0.024, 0.78], [0.016, 0.84], [0.026, 0.88], [0, 0.88]].map(([r, h]) => new THREE.Vector2(r, h)), 8);
  for (let i = 1; i < n; i++) b.add(bal.clone().translate(a[0] + dx * i * (L / n), y + 0.1, a[1] + dz * i * (L / n)), m.dark);
};
const newel = (b: Batch, m: Mats, x: number, z: number, y: number, h = 1.2) => {
  b.add(new THREE.BoxGeometry(0.16, h, 0.16).translate(x, y + h / 2, z), m.dark);
  b.add(new THREE.BoxGeometry(0.22, 0.06, 0.22).translate(x, y + h, z), m.barTop); b.add(new THREE.SphereGeometry(0.07, 12, 8).translate(x, y + h + 0.08, z), m.barTop);
};
/** a panelled room door (W x H) facing +z with frame + number plate, origin = bottom centre; `ajar` rad (hinge at -x) */
const roomDoor = (C: Ctx, m: Mats, num: string, ajar = 0) => {
  const g = new THREE.Group(), W = 0.9, H = 2.1;
  const leaf = new THREE.Group(); leaf.position.x = -W / 2; leaf.rotation.y = -ajar; g.add(leaf);
  add(leaf, new THREE.BoxGeometry(W, H, 0.045).translate(W / 2, H / 2, 0), M("doorLeaf", () => std({ color: "#8a5034", map: tx(ph("dark_wood"), 0.8), roughness: 0.6 })));
  for (const [y, h] of [[0.5, 0.7], [1.45, 0.85]]) for (const x of [0.24, 0.66]) add(leaf, new THREE.BoxGeometry(0.3, h, 0.02).translate(x, y, 0.03), M("doorPanel", () => std({ color: "#a86a44", map: tx(ph("dark_wood"), 0.5), roughness: 0.55 })), [0, 0, 0], [0, 0, 0], 0.0012);
  add(leaf, new THREE.SphereGeometry(0.03, 12, 8).translate(W - 0.1, 1.0, 0.05), M("knobBrass", () => std({ color: "#e0b04e", metalness: 0.9, roughness: 0.25 })));
  add(leaf, new THREE.PlaneGeometry(0.16, 0.12).translate(W / 2, 1.75, 0.026), M("num" + num, () => std({ roughness: 0.5, map: canvasTex(64, 48, (c) => { c.fillStyle = "#d9b25a"; c.fillRect(0, 0, 64, 48); c.fillStyle = "#3a2418"; c.font = "bold 36px Georgia"; c.textAlign = "center"; c.fillText(num, 32, 38); }) })), [0, 0, 0], [0, 0, 0], 0);
  for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.1, H + 0.1, 0.08).translate(s * (W / 2 + 0.05), (H + 0.1) / 2, 0), M("doorFrame", () => std({ color: "#6a3e26", map: tx(ph("dark_wood"), 0.5) })));
  add(g, new THREE.BoxGeometry(W + 0.3, 0.14, 0.1).translate(0, H + 0.12, 0), M("doorFrame", () => std({ color: "#6a3e26" })));
  return C.keep(g);
};
/** a drape: a curtain panel hanging from a rod, folds along x, gathered toward `tie` (0 = straight), facing +z */
const drape = (m: Mats, w: number, h: number, tie: number) => {
  const geo = new THREE.PlaneGeometry(w, h, 24, 16), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), v = (h / 2 - y) / h, pinch = tie * Math.exp(-(((v - 0.62) / 0.12) ** 2)); // gathered at the tie-back
    p.setX(i, x * (1 - 0.55 * pinch) - tie * 0.18 * w * pinch); p.setZ(i, 0.035 * Math.sin((x / w) * Math.PI * 9) * (1 - 0.6 * pinch) + 0.04 * v); }
  geo.computeVertexNormals(); const g = new THREE.Group(); add(g, geo, m.curtain, [0, -h / 2, 0], [0, 0, 0], 0.0015); return g;
};
/** a coat rack: a turned pole on a cross foot with hooks and two hats, origin = floor */
const coatRack = () => {
  const g = new THREE.Group(), wood = M("rackWood", () => std({ color: "#8a5434", map: tx(ph("dark_wood"), 0.4) })), felt = (c: string) => M("hat" + c, () => std({ color: c, roughness: 0.95 }));
  add(g, new THREE.CylinderGeometry(0.025, 0.03, 1.85, 10).translate(0, 0.93, 0), wood);
  for (let k = 0; k < 3; k++) add(g, new THREE.BoxGeometry(0.5, 0.04, 0.05).rotateY((k * Math.PI) / 3).translate(0, 0.03, 0), wood);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; add(g, new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6).rotateZ(Math.PI / 2 - 0.5).rotateY(a).translate(0.06 * Math.cos(a), 1.72, -0.06 * Math.sin(a)), wood); }
  for (const [a, c] of [[0.3, "#5a4434"], [2.2, "#2e2a2a"]] as [number, string][]) { const hg = new THREE.Group(); // a cowboy hat hung on a hook
    add(hg, new THREE.CylinderGeometry(0.17, 0.17, 0.012, 24), felt(c)); add(hg, new THREE.CylinderGeometry(0.075, 0.09, 0.11, 18).translate(0, 0.06, 0), felt(c));
    hg.position.set(0.13 * Math.cos(a), 1.74, -0.13 * Math.sin(a)); hg.rotation.set(0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)); g.add(hg); }
  return g;
};
/** a pendulum wall clock facing +z, origin = centre of the face */
const wallClock = () => {
  const g = new THREE.Group(), wood = M("clockWood", () => std({ color: "#7a4428", map: tx(ph("dark_wood"), 0.4), roughness: 0.4 }));
  add(g, new THREE.BoxGeometry(0.36, 0.95, 0.12).translate(0, -0.3, -0.06), wood);
  add(g, new THREE.CylinderGeometry(0.14, 0.14, 0.01, 32).rotateX(Math.PI / 2), M("clockFace", () => std({ roughness: 0.5, map: canvasTex(512, 512, dialDraw([10, 8])) })), [0, 0, 0.005], [0, 0, 0], 0.001);
  add(g, new THREE.PlaneGeometry(0.26, 0.5).translate(0, -0.48, 0.002), M("clockGlass", () => std({ color: "#3a2a24", roughness: 0.1 })), [0, 0, 0], [0, 0, 0], 0);
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.01, 20).rotateX(Math.PI / 2).translate(0, -0.6, 0.01), M("brassP", () => std({ color: "#e0b04e", metalness: 0.9, roughness: 0.3 })));
  return g;
};
/** a keg on a cradle (small barrel lying along x), origin = cradle bottom */
const keg = () => { const g = new THREE.Group(), b = barrel(); b.scale.setScalar(0.42); b.rotation.z = Math.PI / 2; b.position.set(0.18, 0.15, 0); g.add(b);
  for (const x of [-0.12, 0.12]) add(g, new THREE.BoxGeometry(0.04, 0.08, 0.26).translate(x, 0.04, 0), M("cradle", () => std({ color: "#6a3e26", map: tx(ph("dark_wood"), 0.3) }))); return g; };
/** a brass beer tap tower with 3 taps, origin = bottom */
const tapTower = () => { const g = new THREE.Group(), br = M("brassP", () => std({ color: "#e0b04e", metalness: 0.9, roughness: 0.3 }));
  add(g, new THREE.CylinderGeometry(0.05, 0.07, 0.42, 16).translate(0, 0.21, 0), br); add(g, new THREE.SphereGeometry(0.06, 16, 10).translate(0, 0.44, 0), br);
  for (const a of [-0.6, 0, 0.6]) { add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8).rotateX(Math.PI / 2).rotateY(a).translate(0.07 * Math.sin(a), 0.32, 0.07 * Math.cos(a)), br);
    add(g, new THREE.CylinderGeometry(0.014, 0.01, 0.12, 8).translate(0.13 * Math.sin(a), 0.42, 0.13 * Math.cos(a)), M("tapHandle", () => std({ color: "#2a1e1a", roughness: 0.4 }))); }
  return g; };
/** a wall sconce: a bracket + a lantern, facing +z, origin = the wall point */
const sconce = (C: Ctx) => { const g = new THREE.Group(); add(g, new THREE.BoxGeometry(0.04, 0.04, 0.22).translate(0, 0, 0.11), M("iron2", () => std({ color: "#3a3436", metalness: 0.5, roughness: 0.5 }))); const l = lantern(); l.position.set(0, -0.06, 0.22); l.scale.setScalar(1.2); g.add(l); return C.keep(g); };

/** everything the user asked for in pass 2: gallery + stairs, upstairs, windows + open doors, the street, props */
export const buildSaloon2 = (C: Ctx, m: Mats, S: { x0: number; x1: number; z0: number; z1: number; h: number }, wallX: (x0: number, x1: number, z: number, y0: number, y1: number, mm: THREE.Material) => void, wallZ: (z0: number, z1: number, x: number, y0: number, y1: number, mm: THREE.Material) => void) => {
  const { b, R, putIn, keep, lamp, shell } = C;
  // ---- the gallery floor (soffit below), fascia + dentil trim, brackets / columns
  const RX = 2.2, BZ = -14.4, LX = -2.6, LZ1 = 1.5, RZ1 = -1.0;
  for (const [x0, x1, z0, z1] of [[RX, S.x1, S.z0, RZ1], [LX - 1.4, RX, S.z0, BZ], [S.x0, LX, BZ, LZ1]] as [number, number, number, number][]) {
    shell(boxGeo(V(x0, GY - 0.25, z0), V(x1, GY, z1), T, true), m.dark); shell(boxGeo(V(x0, GY - 0.005, z0), V(x1, GY + 0.005, z1), T), m.floorH); }
  const fascia = (a: [number, number], c: [number, number]) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), yaw = Math.atan2(c[0] - a[0], c[1] - a[1]);
    b.add(new THREE.BoxGeometry(0.08, 0.36, L).rotateY(yaw).translate((a[0] + c[0]) / 2, GY - 0.2, (a[1] + c[1]) / 2), m.barTop);
    for (let i = 0; i < L / 0.16; i++) b.add(new THREE.BoxGeometry(0.06, 0.06, 0.06).translate(a[0] + ((c[0] - a[0]) * (i + 0.5) * 0.16) / L, GY - 0.41, a[1] + ((c[1] - a[1]) * (i + 0.5) * 0.16) / L), m.dark); };
  fascia([RX, RZ1], [RX, BZ]); fascia([RX, BZ], [LX, BZ]); fascia([LX, BZ], [LX, LZ1]); fascia([S.x0, LZ1], [LX, LZ1]); fascia([RX, RZ1], [S.x1, RZ1]);
  railing(b, m, [RX + 0.05, -2.6], [RX + 0.05, BZ + 0.05], GY); railing(b, m, [RX + 0.05, BZ + 0.05], [LX - 0.05, BZ + 0.05], GY); railing(b, m, [LX - 0.05, BZ + 0.05], [LX - 0.05, LZ1 - 0.05], GY);
  railing(b, m, [S.x0, LZ1 - 0.05], [LX - 0.05, LZ1 - 0.05], GY);
  for (const [x, z] of [[RX + 0.05, -2.6], [RX + 0.05, BZ + 0.05], [LX - 0.05, BZ + 0.05], [LX - 0.05, LZ1 - 0.05]] as [number, number][]) newel(b, m, x, z, GY);
  const col = new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.13, 0.1], [0.09, 0.16], [0.08, 0.5], [0.07, GY - 0.6], [0.09, GY - 0.45], [0.14, GY - 0.38], [0.14, GY - 0.25], [0, GY - 0.25]].map(([r, h]) => new THREE.Vector2(r, h)), 16);
  for (const z of [-1.5, -5.5, -9.5, -12.8]) b.add(col.clone().translate(RX + 0.1, 0, z), m.barTop); // the right side's columns (none in the lens paths by the archway)
  for (let z = BZ + 0.6; z < LZ1; z += 1.6) b.add(new THREE.BoxGeometry(0.5, 0.08, 0.08).translate(S.x0 + 0.3, GY - 0.6, z).applyMatrix4(new THREE.Matrix4()), m.dark); // bracket arms over the bar
  for (let z = BZ + 0.6; z < LZ1; z += 1.6) b.add(new THREE.BoxGeometry(0.06, 0.4, 0.06).translate(S.x0 + 0.08, GY - 0.45, z), m.dark);
  // ---- the grand staircase up the right front: 17 risers from the floor at z 4.4 to the gallery at z -1.0
  const n = 17, rise = GY / n, run = (4.4 - RZ1) / n, SX0 = 2.75;
  for (let k = 0; k < n; k++) { const z1 = 4.4 - k * run, z0 = z1 - run; b.add(boxGeo(V(SX0, 0, z0), V(S.x1, (k + 1) * rise - 0.04, z1), T), m.dark); b.add(boxGeo(V(SX0 - 0.02, (k + 1) * rise - 0.04, z0 - 0.02), V(S.x1, (k + 1) * rise, z1 + 0.01), T), m.barTop); }
  const stringer = new THREE.Shape(); stringer.moveTo(4.6, 0); stringer.lineTo(RZ1 - 0.0, GY); stringer.lineTo(RZ1, GY - 0.35); stringer.lineTo(4.6 - 0.6, 0); stringer.closePath(); // in the zy plane
  b.add(new THREE.ExtrudeGeometry(stringer, { depth: 0.06, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(SX0 + 0.03, 0, 0), m.barTop);
  { const L = Math.hypot(4.4 - RZ1, GY), a = Math.atan2(GY, 4.4 - RZ1); // the banister + balusters along the slope
    b.add(new THREE.BoxGeometry(0.09, 0.07, L).rotateX(a).translate(SX0 + 0.04, GY / 2 + 0.95, (4.4 + RZ1) / 2), m.barTop);
    for (let k = 0; k < n; k++) { const z = 4.4 - (k + 0.5) * run, y = (k + 1) * rise; b.add(new THREE.CylinderGeometry(0.02, 0.022, 0.92, 6).translate(SX0 + 0.04, y + 0.46 - 0.02, z), m.dark); } }
  newel(b, m, SX0 + 0.04, 4.55, 0, 1.25);
  // ---- upstairs: the outer walls above the gallery get wallpaper; numbered doors (one ajar into a lit room); windows
  const upDoor = (num: string, x: number, z: number, yaw: number, ajar = 0) => putIn(R, roomDoor(C, m, num, ajar), x, GY, z, yaw);
  upDoor("1", S.x1 - 0.06, -3.4, -Math.PI / 2); upDoor("2", S.x1 - 0.06, -7.2, -Math.PI / 2, 0.9); upDoor("3", S.x1 - 0.06, -11.0, -Math.PI / 2); upDoor("4", 1.0, S.z0 + 0.06, 0); upDoor("5", -2.0, S.z0 + 0.06, 0);
  { // room 2 behind the ajar door: a small lit bedroom outside the right wall (x 4..6.4)
    const z0 = -8.6, z1 = -5.8, x1 = 6.4;
    shell(boxGeo(V(S.x1, GY - 0.02, z0), V(x1, GY, z1), T), m.floorH); shell(boxGeo(V(S.x1, GY + 2.7, z0), V(x1, GY + 2.72, z1), T, true), m.ceil);
    wallX(S.x1, x1, z0, GY, GY + 2.7, m.peel); wallX(S.x1, x1, z1, GY, GY + 2.7, m.peel); wallZ(z0, z1, x1, GY, GY + 2.7, m.peel);
    b.add(boxGeo(V(5.0, GY, -7.9), V(6.35, GY + 0.5, -6.7), T), lam("v2Bed", () => ({ color: "#e8d8c0" }))); b.add(boxGeo(V(6.25, GY, -7.95), V(6.38, GY + 1.0, -6.65), T), m.dark); // bed + headboard
    putIn(R, keep(lantern()), 4.5, GY + 0.75, -8.3, 0, 1.3); b.add(boxGeo(V(4.25, GY, -8.5), V(4.75, GY + 0.75, -8.05), T), m.dark); lamp(4.5, GY + 1.0, -8.2, "#ffd8a4", 2.4, 3.6);
  }
  const winGlass = M("v2Night", () => new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (c) => { const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#e89a6a"); gr.addColorStop(1, "#ffd59a"); /* w1: sunset sky (the sun is low + golden), was night blue */ c.fillStyle = gr; c.fillRect(0, 0, 64, 128); }) }));
  const upWin = (x: number, z: number, yaw: number) => { const g = new THREE.Group(); add(g, new THREE.PlaneGeometry(0.9, 1.5).translate(0, 0, 0.01), winGlass, [0, 0, 0], [0, 0, 0], 0);
    for (const [w, h, px, py] of [[1.02, 0.07, 0, 0.78], [1.02, 0.1, 0, -0.78], [0.07, 1.6, -0.48, 0], [0.07, 1.6, 0.48, 0], [0.04, 1.5, 0, 0], [0.9, 0.04, 0, 0]] as number[][]) add(g, new THREE.BoxGeometry(w, h, 0.06).translate(px, py, 0.03), M("winFrame", () => std({ color: "#e8dcc0", roughness: 0.6 })));
    putIn(R, keep(g), x, GY + 1.55, z, yaw); };
  for (const z of [-3.0, -7.5, -12.0]) upWin(S.x0 + 0.07, z, Math.PI / 2);
  for (const x of [-3.0, 3.0]) upWin(x, S.z0 + 0.07, 0);
  // ---- the front: big six-pane windows, the transom'd entrance with its outer doors swung open, the batwings, curtains
  const FZ = S.z1, glassM = M("v2Glass", () => new THREE.MeshPhysicalMaterial({ color: "#d8e4ea", roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }));
  wallX(S.x0, -3.4, FZ, 0, S.h, m.paper); wallX(3.4, S.x1, FZ, 0, S.h, m.paper); wallX(-1.4, -1.0, FZ, 0, S.h, m.paper); wallX(1.0, 1.4, FZ, 0, S.h, m.paper);
  for (const s of [-1, 1]) { const x0 = s < 0 ? -3.4 : 1.4, x1 = s < 0 ? -1.4 : 3.4;
    wallX(x0, x1, FZ, 0, 0.8, m.wain); wallX(x0, x1, FZ, 3.2, S.h, m.paper);
    shell(new THREE.PlaneGeometry(x1 - x0, 2.4).translate((x0 + x1) / 2, 2.0, FZ), glassM);
    for (let k = 0; k <= 3; k++) b.add(boxGeo(V(x0 + (k * (x1 - x0)) / 3 - 0.03, 0.8, FZ - 0.05), V(x0 + (k * (x1 - x0)) / 3 + 0.03, 3.2, FZ + 0.05)), m.dark);
    for (const y of [0.8, 2.0, 3.2]) b.add(boxGeo(V(x0, y - 0.035, FZ - 0.07), V(x1, y + 0.035, FZ + 0.05)), m.dark);
    for (const t of [0, 1]) { const d = drape(m, 0.75, 3.0, 1); putIn(R, keep(d), t ? x1 - 0.28 : x0 + 0.28, 3.45, FZ - 0.12, Math.PI, 1); d.scale.x = t ? -1 : 1; } // tied back both sides
    b.add(new THREE.CylinderGeometry(0.018, 0.018, x1 - x0 + 0.3, 8).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, 3.46, FZ - 0.14), m.barTop); }
  wallX(-1.0, 1.0, FZ, 3.0, S.h, m.paper); // over the entrance (a transom pane at 2.55..3.0)
  shell(new THREE.PlaneGeometry(2.0, 0.42).translate(0, 2.78, FZ), glassM); b.add(boxGeo(V(-1.0, 2.52, FZ - 0.06), V(1.0, 2.58, FZ + 0.06)), m.dark);
  for (const s of [-1, 1]) { // the outer doors swung wide open onto the porch, the batwings in the doorway
    const g = new THREE.Group(); add(g, new THREE.BoxGeometry(1.0, 2.5, 0.05).translate(0.5, 1.25, 0), M("frontDoor", () => std({ color: "#7a4a30", map: tx(ph("dark_wood"), 0.7), roughness: 0.6 })));
    for (const y of [0.55, 1.6]) add(g, new THREE.BoxGeometry(0.7, 0.6, 0.02).translate(0.5, y, 0.035), M("frontPanel", () => std({ color: "#9a6040", map: tx(ph("dark_wood"), 0.5) })), [0, 0, 0], [0, 0, 0], 0.0012);
    add(g, new THREE.PlaneGeometry(0.6, 0.5).translate(0.5, 2.05, 0.03), glassM, [0, 0, 0], [0, 0, 0], 0);
    g.scale.x = s; putIn(R, keep(g), s * 1.0, 0, FZ + 0.09, s * -0.05); } // #167 folded flat against the facade
  // #167 real batwing doors ("weird, unrealistic"; were 7 floating slats): two short louvred leaves at chest height in the doorway,
  // each a framed leaf (hinge stile, free stile, bottom rail, a top rail curving down from the hinge to the centre, slanted louvres),
  // hung on spring hinges at the jambs (named batwingL / batwingR: set.ts poseSet swings them); a dark casing round the doorway
  const bwM = M("batwing", () => std({ color: "#8a5434", map: tx(ph("dark_wood"), 0.6), roughness: 0.55 })), bwW = 0.47;
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    add(leaf, new THREE.BoxGeometry(0.06, 1.3, 0.045).translate(0.03, 1.1, 0), bwM); // hinge stile 0.45..1.75
    add(leaf, new THREE.BoxGeometry(0.055, 1.08, 0.045).translate(bwW - 0.028, 0.99, 0), bwM); // free stile 0.45..1.53
    add(leaf, new THREE.BoxGeometry(bwW, 0.12, 0.045).translate(bwW / 2, 0.51, 0), bwM); // bottom rail
    add(leaf, new THREE.BoxGeometry(bwW, 0.07, 0.045).translate(bwW / 2, 1.08, 0), bwM); // lock rail
    const topY = (x: number) => 1.53 + 0.22 * Math.cos((x / bwW) * Math.PI / 2); // the curved top: 1.75 at the hinge, 1.53 at the centre
    for (let k = 0; k < 6; k++) { const x0 = (k * bwW) / 6, x1 = ((k + 1) * bwW) / 6, y0 = topY(x0), y1 = topY(x1), L = Math.hypot(x1 - x0, y1 - y0) + 0.012;
      add(leaf, new THREE.BoxGeometry(L, 0.075, 0.045).translate(0, -0.035, 0), bwM, [(x0 + x1) / 2, (y0 + y1) / 2, 0], [0, 0, Math.atan2(y1 - y0, x1 - x0)]); }
    for (let y = 0.6; y < 1.02; y += 0.062) add(leaf, new THREE.BoxGeometry(bwW - 0.11, 0.05, 0.01), bwM, [bwW / 2, y + 0.025, 0], [0.55, 0, 0], 0.0012); // louvres below the lock rail
    for (let y = 1.15; y < 1.45; y += 0.062) add(leaf, new THREE.BoxGeometry(bwW - 0.11, 0.05, 0.01), bwM, [bwW / 2, y + 0.025, 0], [0.55, 0, 0], 0.0012); // and above it
    for (const y of [0.62, 1.55]) add(leaf, new THREE.CylinderGeometry(0.014, 0.014, 0.12, 10), M("bwHinge", () => std({ color: "#b89a5a", metalness: 0.8, roughness: 0.35 })), [-0.005, y, 0], [0, 0, 0], 0.0008); // the spring hinge barrels
    const g = new THREE.Group(); g.add(keep(leaf)); g.name = s < 0 ? "batwingL" : "batwingR";
    g.position.set(s * 0.97, 0, FZ - 0.06); g.rotation.y = s < 0 ? 0 : Math.PI; R.add(g);
    b.add(boxGeo(V(s * 1.0 - 0.05, 0, FZ - 0.14), V(s * 1.0 + 0.05, 3.0, FZ + 0.06)), m.dark); } // the door casing posts
  // ---- the street: porch + boardwalk, porch roof on posts, hitching rail, dirt road, false-front buildings across with lit windows
  shell(boxGeo(V(-9, 0, FZ), V(9, 0.2, FZ + 2.2), T), m.floorH);
  shell(boxGeo(V(-9, 3.3, FZ), V(9, 3.36, FZ + 2.4), T, true), m.roof);
  for (const x of [-8.6, -4.4, -1.4, 1.4, 4.4, 8.6]) b.add(new THREE.CylinderGeometry(0.07, 0.08, 3.1, 8).translate(x, 1.75, FZ + 2.15), m.dark);
  for (const x of [-6, 6]) { b.add(boxGeo(V(x - 1.6, 0.95, FZ + 3.0), V(x + 1.6, 1.03, FZ + 3.08)), m.dark); for (const s of [-1, 1]) b.add(boxGeo(V(x + s * 1.5 - 0.05, 0, FZ + 2.98), V(x + s * 1.5 + 0.05, 1.03, FZ + 3.1)), m.dark); }
  wallX(S.x0 - 5, S.x0, FZ, 0, 6.2, m.facadeC); wallX(S.x1, S.x1 + 5, FZ, 0, 5.4, m.facadeA); // neighbours either side of the saloon
  const signTex = (txt: string, bg: string, fg: string) => canvasTex(1024, 192, signDraw(txt, bg, fg)); // weathered paint on planks (paper.ts)
  shell(new THREE.PlaneGeometry(4.6, 0.86).translate(0, 4.0, FZ + 0.08), new THREE.MeshLambertMaterial({ map: signTex("THE LUCKY SPUR", "#2a1a14", "#e8c45a") })); // invented name
  const FZ2 = FZ + 16;
  [[-11, 4.2, m.facadeA, "BARBER"], [-6.4, 4.6, m.facadeD, "GENERAL STORE"], [-1.6, 5.2, m.facadeB, "BANK"], [3.2, 4.4, m.facadeC, "HOTEL"], [8.0, 4.8, m.facadeA, "GUNSMITH"]].forEach(([x, w, mat, name], i) => {
    const X = x as number, W = w as number, H = 4.8 + (i % 3) * 0.9;
    shell(boxGeo(V(X - W / 2, 0, FZ2), V(X + W / 2, H, FZ2 + 0.3), T), mat as THREE.Material);
    shell(new THREE.PlaneGeometry(W * 0.8, 0.7).rotateY(Math.PI).translate(X, H - 0.7, FZ2 - 0.02), new THREE.MeshLambertMaterial({ map: signTex(name as string, "#efe2c0", "#3a2418") }));
    for (const dx of [-W / 4, W / 4]) for (const y of [1.7, H - 1.9]) { if (y < 1.6) continue; shell(new THREE.PlaneGeometry(0.8, 1.1).rotateY(Math.PI).translate(X + dx, y, FZ2 - 0.02), (i + (y > 2 ? 1 : 0)) % 2 ? m.glow : winGlass); }
    shell(boxGeo(V(X - W / 2, 0, FZ2 - 2.0), V(X + W / 2, 0.18, FZ2), T), m.floorH); // their boardwalk
    shell(boxGeo(V(X - W / 2, 3.0, FZ2 - 2.1), V(X + W / 2, 3.06, FZ2), T, true), m.roof);
  });
  lamp(0, 2.6, FZ + 1.2, "#ffd8a4", 1.4, 4.5); lamp(-2.0, 2.2, FZ2 - 1.5, "#ffd8a4", 1.6, 6); lamp(3.6, 2.2, FZ2 - 1.5, "#ffd8a4", 1.4, 6); // porch + across-street spill
  // ---- #150 the street as a whole town (the chase cutaway: "the unrealistic world, the road and the environment look bad"):
  // false-front rows on BOTH sides out to x +-62 with boardwalks, porch roofs, posts, doors + windows, a livery and a depot
  // closing the street's ends, mesas beyond, wagon ruts, telegraph poles, troughs, rails, barrels, crates, a wagon
  shell(boxGeo(V(-70, -0.06, FZ), V(70, -0.01, FZ + 60), 2), m.dirt);
  const rut = lam("v2Rut", () => ({ map: tx(ph("raked_dirt"), 1), color: "#c2ae98" }));
  for (const z of [FZ + 9.4, FZ + 11.0]) shell(new THREE.PlaneGeometry(130, 0.32).rotateX(-Math.PI / 2).translate(0, 0.004, z), rut);
  const NAMES = ["DRY GOODS", "SADDLERY", "ASSAY OFFICE", "LAND OFFICE", "TELEGRAPH", "BAKERY", "DRUGS", "HARDWARE", "STAGE LINE", "JAIL", "LAUNDRY", "FEED", "BOOTS", "TAILOR"];
  const facs = [m.facadeA, m.facadeB, m.facadeC, m.facadeD];
  const doorM = lam("v2StDoor", () => ({ map: tx(ph("dark_wood"), 0.6), color: "#8a5a40" }));
  let ni = 0;
  /** one false-front building facing +z (side 1, the saloon's row) or -z (side -1, across), its boardwalk, porch + posts */
  const front = (X: number, W: number, H: number, side: 1 | -1, k: number) => {
    const Z = side > 0 ? FZ : FZ2, out = side, mat = facs[k % 4], fz = Z + 0.02 * out, rot = side > 0 ? 0 : Math.PI;
    shell(boxGeo(V(X - W / 2, 0, side > 0 ? Z - 5 : Z), V(X + W / 2, H, side > 0 ? Z : Z + 5), T), mat);
    shell(boxGeo(V(X - W / 2 - 0.08, H, Math.min(Z, Z + 0.14 * out)), V(X + W / 2 + 0.08, H + 0.18, Math.max(Z, Z + 0.14 * out))), m.dark); // cornice
    shell(new THREE.PlaneGeometry(W * 0.78, 0.66).rotateY(rot).translate(X, H - 0.75, fz), new THREE.MeshLambertMaterial({ map: signTex(NAMES[ni++ % NAMES.length], k % 2 ? "#efe2c0" : "#2a1a14", k % 2 ? "#3a2418" : "#e8c45a") }));
    const dX = k % 2 ? -0.6 : 0.6;
    shell(new THREE.PlaneGeometry(1.0, 2.2).rotateY(rot).translate(X + dX, 1.3, fz), doorM);
    for (const dx of [-W / 2 + 0.9, W / 2 - 0.9]) if (Math.abs(dx - dX) > 1.0) shell(new THREE.PlaneGeometry(0.9, 1.2).rotateY(rot).translate(X + dx, 1.55, fz), (k + 1) % 3 ? winGlass : m.glow);
    if (H > 5.2) for (const dx of [-W / 4, W / 4]) shell(new THREE.PlaneGeometry(0.75, 1.0).rotateY(rot).translate(X + dx, H - 2.0, fz), k % 2 ? m.glow : winGlass);
    shell(boxGeo(V(X - W / 2, 0, Math.min(Z, Z + 2.2 * out)), V(X + W / 2, 0.2, Math.max(Z, Z + 2.2 * out)), T), m.floorH); // boardwalk
    if (k % 3 !== 2) { shell(boxGeo(V(X - W / 2, 3.1, Math.min(Z, Z + 2.3 * out)), V(X + W / 2, 3.16, Math.max(Z, Z + 2.3 * out)), T, true), m.roof);
      for (const dx of [-W / 2 + 0.15, W / 2 - 0.15]) b.add(new THREE.CylinderGeometry(0.07, 0.08, 2.95, 8).translate(X + dx, 1.62, Z + 2.15 * out), m.dark); }
  };
  { let x = -9.4; for (let k = 0; x > -62; k++) { const W = 4.2 + ((k * 7) % 5) * 0.55, H = 4.6 + ((k * 5) % 4) * 0.8; front(x - W / 2, W, H, 1, k); x -= W + (k % 4 === 3 ? 2.6 : 0.05); }
    x = 9.4; for (let k = 0; x < 62; k++) { const W = 4.0 + ((k * 3) % 5) * 0.6, H = 4.8 + ((k * 7) % 4) * 0.7; front(x + W / 2, W, H, 1, k + 5); x += W + (k % 4 === 1 ? 2.8 : 0.05); }
    x = -13.6; for (let k = 0; x > -62; k++) { const W = 4.4 + ((k * 5) % 5) * 0.5, H = 4.9 + ((k * 3) % 4) * 0.75; front(x - W / 2, W, H, -1, k + 2); x -= W + (k % 3 === 2 ? 3.0 : 0.05); }
    x = 10.6; for (let k = 0; x < 62; k++) { const W = 4.1 + ((k * 7) % 5) * 0.5, H = 4.7 + ((k * 5) % 4) * 0.8; front(x + W / 2, W, H, -1, k + 7); x += W + (k % 3 === 1 ? 2.6 : 0.05); } }
  // the street's ends: a big livery barn (west) and the stage depot (east) across the road, facing up it
  for (const [xe, nm, mat] of [[-66, "LIVERY & FEED", m.facadeD], [66, "STAGE DEPOT", m.facadeA]] as [number, string, THREE.Material][]) {
    const s2 = Math.sign(xe); shell(boxGeo(V(xe - (s2 > 0 ? 0 : 6), 0, FZ - 2), V(xe + (s2 > 0 ? 6 : 0), 7.5, FZ + 22), T), mat);
    shell(new THREE.PlaneGeometry(8, 1.0).rotateY(-s2 * Math.PI / 2).translate(xe - s2 * 0.03, 6.2, FZ + 10), new THREE.MeshLambertMaterial({ map: signTex(nm, "#efe2c0", "#3a2418") }));
    shell(new THREE.PlaneGeometry(4.2, 3.6).rotateY(-s2 * Math.PI / 2).translate(xe - s2 * 0.03, 1.8, FZ + 10), doorM); }
  // mesas beyond the town (a painted far backdrop: banded red rock, violet in the shade)
  const mesaM = new THREE.MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false, map: canvasTex(2048, 256, (c) => {
    const ridge = (y0: number, amp: number, seed: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 256); for (let x = 0; x <= 2048; x += 16) { const u = x / 2048, mesa = Math.max(0, Math.sin(u * 9 + seed) * 1.4 - 0.4); c.lineTo(x, y0 - amp * Math.min(1, mesa * 1.6) - 6 * Math.sin(u * 60 + seed)); } c.lineTo(2048, 256); c.fill(); };
    ridge(180, 110, 1.3, "#b07a8c"); ridge(205, 80, 4.1, "#9a5a5e"); ridge(232, 40, 2.2, "#7a4a50"); }) });
  for (const [x, rot] of [[-150, Math.PI / 2], [150, -Math.PI / 2]] as [number, number][]) { const me = shell(new THREE.PlaneGeometry(260, 32).rotateY(rot).translate(x, 12, FZ + 12), mesaM); me.renderOrder = -1; me.castShadow = false; }
  { const me = shell(new THREE.PlaneGeometry(300, 34).rotateY(Math.PI).translate(0, 14, FZ + 120), mesaM); me.castShadow = false; }
  // telegraph poles along the far side + wires, troughs, hitching rails, barrels, crates, a buckboard wagon
  for (let x = -54; x <= 54; x += 12) { b.add(new THREE.CylinderGeometry(0.09, 0.12, 7, 8).translate(x, 3.5, FZ2 - 2.9), m.dark); b.add(new THREE.BoxGeometry(1.3, 0.08, 0.08).translate(x, 6.6, FZ2 - 2.9), m.dark); }
  for (const dx of [-0.55, 0.55]) b.add(new THREE.CylinderGeometry(0.008, 0.008, 120, 4).rotateZ(Math.PI / 2).translate(0, 6.62, FZ2 - 2.9 + dx * 0.02), m.dark);
  const tr = lam("v2Trough", () => ({ map: tx(ph("brown_planks_05"), 0.6), color: "#b89070" })), water = new THREE.MeshBasicMaterial({ color: "#5a6a78" });
  for (const [x, z] of [[-3.2, FZ2 - 2.7], [12.5, FZ + 2.9], [-20, FZ + 2.9], [24, FZ2 - 2.7]] as [number, number][]) { shell(boxGeo(V(x - 1.0, 0, z - 0.3), V(x + 1.0, 0.55, z + 0.3), 0.6), tr); shell(new THREE.PlaneGeometry(1.9, 0.5).rotateX(-Math.PI / 2).translate(x, 0.5, z), water); }
  for (const x of [-26, -14, 18, 30]) for (const z of [FZ + 3.0, FZ2 - 2.8]) { b.add(boxGeo(V(x - 1.6, 0.95, z - 0.04), V(x + 1.6, 1.03, z + 0.04)), m.dark); for (const s2 of [-1, 1]) b.add(boxGeo(V(x + s2 * 1.5 - 0.05, 0, z - 0.05), V(x + s2 * 1.5 + 0.05, 1.03, z + 0.05)), m.dark); }
  for (const [x, z, k] of [[-7.5, FZ2 - 1.2, 0], [-6.9, FZ2 - 1.5, 1], [6.2, FZ2 - 1.3, 2], [14, FZ + 1.4, 3], [-16, FZ + 1.2, 4], [21, FZ2 - 1.4, 5]] as [number, number, number][]) putIn(R, barrel(), x, 0.2, z, k);
  b.add(boxGeo(V(-0.66, 0, 15.74), V(-0.1, 0.5, 16.26), 0.56), lam("crate", () => ({ map: tx("stair_planks_diff", 1), color: "#d9a874" }))); // #173 STREET_CRATE: the sheriff drops onto it after the chase
  for (const [x, z] of [[5.2, FZ2 - 1.0], [5.75, FZ2 - 0.95], [-12.5, FZ + 1.1]] as [number, number][]) b.add(boxGeo(V(x - 0.3, 0.2, z - 0.3), V(x + 0.3, 0.8, z + 0.3), 0.6), lam("crate", () => ({ map: tx("stair_planks_diff", 1), color: "#d9a874" })));
  { const wg = new THREE.Group(), wd = M("wagonWood", () => std({ color: "#9a6a44", map: tx(ph("brown_planks_05"), 0.5), roughness: 0.8 })), ir = M("wagonIron", () => std({ color: "#3a3436", metalness: 0.5, roughness: 0.6 }));
    add(wg, new THREE.BoxGeometry(3.0, 0.12, 1.4).translate(0, 0.85, 0), wd); for (const s2 of [-1, 1]) add(wg, new THREE.BoxGeometry(3.0, 0.4, 0.06).translate(0, 1.1, s2 * 0.68), wd); add(wg, new THREE.BoxGeometry(0.06, 0.4, 1.4).translate(-1.47, 1.1, 0), wd);
    add(wg, new THREE.BoxGeometry(0.5, 0.08, 1.2).translate(1.1, 1.45, 0), wd);
    for (const [x, r] of [[-1.0, 0.55], [1.0, 0.45]] as [number, number][]) for (const s2 of [-1, 1]) { add(wg, new THREE.TorusGeometry(r, 0.035, 8, 28).translate(x, r, s2 * 0.78), ir); for (let k = 0; k < 6; k++) add(wg, new THREE.BoxGeometry(0.03, 2 * r, 0.03).rotateZ((k * Math.PI) / 6).translate(x, r, s2 * 0.78), wd); }
    add(wg, new THREE.BoxGeometry(2.2, 0.05, 0.05).rotateZ(-0.35).translate(2.4, 0.45, 0), wd);
    putIn(R, keep(wg), -9.5, 0, FZ2 - 3.4, 0.08); }
  // ---- more props: pendant lamps under the gallery, sconces, a coat rack, a clock, rugs, kegs + taps, pictures, a card table, crates
  for (const z of [-3.5, -7.5, -11.5]) { putIn(R, keep(lantern()), 3.1, GY - 0.95, z, 0, 1.4); b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.7, 5).translate(3.1, GY - 0.6, z), m.dark); lamp(3.1, GY - 1.0, z, "#ffdaa8", 1.6, 4.2); }
  for (const z of [-2.0, -6.5, -10.5]) { putIn(R, sconce(C), S.x1 - 0.07, 2.3, z, -Math.PI / 2); lamp(S.x1 - 0.35, 2.3, z, "#ffdcae", 1.0, 2.6); }
  for (const z of [-2.5, -7.2, -12.0]) { putIn(R, sconce(C), S.x0 + 0.07, GY + 1.8, z, Math.PI / 2); lamp(S.x0 + 0.35, GY + 1.8, z, "#ffdcae", 0.9, 2.6); } // upstairs
  putIn(R, keep(chandelier(0.45)), 0, S.h - 1.4, 2.4); lamp(0, S.h - 1.5, 2.4, "#ffd6a0", 1.8, 7);
  putIn(R, keep(coatRack()), -3.55, 0, 4.4);
  putIn(R, keep(wallClock()), 0, 3.6, FZ - 0.08, Math.PI);
  shell(new THREE.PlaneGeometry(1.6, 2.6).rotateX(-Math.PI / 2).translate(0.6, 0.004, -2.0), m.rug); shell(new THREE.PlaneGeometry(1.3, 9).rotateX(-Math.PI / 2).translate(3.1, GY + 0.007, -7.5), m.rug);
  for (const z of [-11.8, 0.6]) putIn(R, keep(keg()), -3.7, 1.05, z, Math.PI / 2);
  putIn(R, keep(tapTower()), -2.35, 1.09, -4.0);
  for (const [i, z] of [[0, -3.0], [1, -8.0], [2, -11.4]] as [number, number][]) putIn(R, keep(frame("saloonPic" + i, 0.8, 0.55, paintingDraw((["trotter", "steamboat", "hunt"] as const)[i]), true)), S.x1 - 0.08, GY + 1.6, z, -Math.PI / 2);
  for (const [x, z] of [[1.2, 2.4], [-0.2, -6.6]] as [number, number][]) { putIn(R, keep(glass()), x + 0.15, 0.79, z - 0.1); putIn(R, keep(bottle()), x - 0.2, 0.79 + 0.26, z + 0.1); }
  putIn(R, keep(pokerChips()), 1.2, 0.79, 2.4, 2);
  for (const z of [-15.3, -14.6]) b.add(boxGeo(V(S.x1 - 0.75, 0, z - 0.3), V(S.x1 - 0.15, 0.6, z + 0.3), 0.6), lam("crate", () => ({ map: tx("stair_planks_diff", 1), color: "#d9a874" })));
  putIn(R, keep(barrel()), S.x1 - 0.45, 0.6, -15.0, 1.2, 0.8);
  for (const z of [-7.0, 0.0]) putIn(R, keep(spittoon()), 1.6, 0, z);
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20).translate(-2.95, 0.5, 3.7), m.dark); b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.48, 10).translate(-2.95, 0.24, 3.7), m.dark); // piano stool
};
