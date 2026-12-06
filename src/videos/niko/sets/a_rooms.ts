// A. Yugoslavia interiors + the bombed bar (SETS.md 3-6). Rooms open on no side: the lens sits inside them.
import * as THREE from "three";
import { Batch } from "../../../engine_bornlore/build";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, room, table, chair, bed, shelf, woodStove, bottle, bottles, mug, plate, rug, picture, curtains,
  lamp, rng, lump, MAT, ground, terrain, slab, doorLeaf } from "./nkit";
import { refTree } from "../../../engine_bornlore/trees3d";
import type { SetDef } from "./types";

/** low ceiling beams across a room (village houses) */
const beams = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, n: number) => {
  for (let k = 0; k < n; k++) { const z = z0 + ((k + 0.5) * (z1 - z0)) / n; box(b, T("brownPlanks", 1.2, "#8a6a4e"), x0, h - 0.2, z - 0.09, x1, h, z + 0.09); } };
/** an oil lamp (brass base, glass chimney, flame) + its warm pool */
const oilLamp = (R: THREE.Object3D, b: Batch, x: number, y: number, z: number, I = 1.6) => {
  put(b, new THREE.CylinderGeometry(0.06, 0.09, 0.12, 14).translate(0, 0.06, 0), std("nkBrass", { color: "#c89a4a", metalness: 0.8, roughness: 0.3 }), at(x, y, z));
  const g = new THREE.Mesh(new THREE.LatheGeometry([[0.02, 0], [0.05, 0.04], [0.055, 0.1], [0.03, 0.2], [0.03, 0.24]].map(([a, c]) => new THREE.Vector2(a, c)), 14), std("nkChimney", { color: "#fff6e0", transparent: true, opacity: 0.35, roughness: 0.05 }));
  g.position.set(x, y + 0.12, z); R.add(g);
  mesh(R, new THREE.SphereGeometry(0.022, 8, 6).scale(1, 1.8, 1), glow("nkOilFlame", "#ffd070", 3), at(x, y + 0.17, z), false);
  return lamp(R, x, y + 0.2, z, "#ffae50", I, 4.6, 0);
};
/** a crucifix + small framed photo pair on a wall */
const wallBits = (R: THREE.Object3D, b: Batch, x: number, y: number, z: number, yaw: number) => {
  const M = at(x, y, z, yaw); box(b, C("#4a3020"), -0.025, -0.25, 0, 0.025, 0.25, 0.03, M); box(b, C("#4a3020"), -0.13, 0.05, 0, 0.13, 0.1, 0.03, M);
  const p = new THREE.Vector3(0.55, -0.05, 0).applyMatrix4(M);
  picture(R, b, p.x, p.y, p.z, yaw, 0.28, 0.36, "photoFamily", (g, W, H) => { g.fillStyle = "#c8b89a"; g.fillRect(0, 0, W, H); g.fillStyle = "#5a4a3a"; for (const [cx, s] of [[0.35, 0.18], [0.65, 0.15]] as [number, number][]) { g.beginPath(); g.arc(W * cx, H * 0.38, W * s * 0.5, 0, 6.3); g.fill(); g.fillRect(W * cx - W * s * 0.6, H * 0.5, W * s * 1.2, H * 0.5); } }, "#3a2a1a");
};

// ---------------- 3. Niko's family house (night, the oil lamp) ----------------
const buildBellic = (R: THREE.Group) => {
  const b = new Batch(), r = rng(31);
  const X0 = -2.6, X1 = 2.6, Z0 = -2.2, Z1 = 2.2, H = 2.45;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("oldfloor", 1.6, "#a88a6a"), wall: T("plaster4", 2, "#d6d8d2"), ceil: T("brownPlanks", 1.4, "#7a5e44"),
    holes: [{ side: "w", a: -0.6, w: 0.8, y0: 1.0, y1: 1.85 }, { side: "s", a: 1.6, w: 0.9, y0: 0, y1: 2.0, kind: "door" }], skirt: "#6a5040" });
  beams(b, X0, X1, Z0, Z1, H, 3);
  doorLeaf(b, 1.6, Z1 + 0.09, Math.PI, 0.88, 1.98, "#5a4030", 0.25);
  // the table: rough planks, empty bottles, a tipped glass, the oil lamp (the only warm light)
  table(b, -0.2, -0.2, 0.08, 1.3, 0.75, 0.76, T("brownPlanks", 0.8, "#9a7656"));
  bottles(b, 0.15, 0.76, -0.25, 5, 4, 0.3, ["#d8e0e0", "#2a5a3a", "#d8e0e0"]); bottle(b, -0.45, 0.76, 0.05, "#d8e0e0", 0.28, 1.2);
  bottle(b, 0.9, 0, 0.7, "#2a5a3a", 0.3, 2.5); bottle(b, -1.2, 0, 1.0, "#d8e0e0", 0.28, 0.6);
  oilLamp(R, b, -0.55, 0.76, -0.35, 2.4);
  chair(b, -0.25, 0.45, Math.PI + 0.2, "#6a4a32"); chair(b, -1.15, -0.25, Math.PI / 2 - 0.3, "#6a4a32");
  for (let k = 0; k < 5; k++) put(b, new THREE.CylinderGeometry(0.03 + r() * 0.05, 0.02, 0.01, 5).rotateX(r() * 0.3), C("#f2efe6"), at(0.6 + r() * 0.6, 0.006, 0.4 + r() * 0.4, r() * 6)); // a broken plate
  woodStove(R, b, 1.9, -1.75, 0, H, true);
  bed(b, -1.95, 1.2, Math.PI / 2, T("wool", 0.7, "#6a4a6a"), true, 1.9, 0.9);
  shelf(b, 0.4, Z0 + 0.2, 0, 1.2, 1.4, 0.3, T("brownPlanks", 0.8, "#8a6a4a"), true, 8);
  wallBits(R, b, -1.2, 1.6, Z0 + 0.01, 0);
  curtains(b, X0 + 0.25, 0.95, 1.95, -0.6, Math.PI / 2, 0.8, T("wool", 0.6, "#c8b8a0"));
  rug(R, -0.2, 0.3, 0, 1.8, 1.2, "bellic", "#7a3a2a", "#c8a26a", "#3a2a2a");
  // coats on pegs, a bucket, firewood by the stove
  for (let k = 0; k < 3; k++) { box(b, C("#4a3020"), 0.8 + k * 0.3, 1.62, Z1 - 0.06, 0.84 + k * 0.3, 1.66, Z1); }
  put(b, new THREE.CylinderGeometry(0.17, 0.14, 0.5, 10, 1, true).translate(0, 0.25, 0), C("#3e4a3a"), at(1.0, 1.15, Z1 - 0.12));
  put(b, new THREE.CylinderGeometry(0.15, 0.12, 0.3, 12).translate(0, 0.15, 0), std("nkBucket", { color: "#8a8a88", metalness: 0.6, roughness: 0.4 }), at(-2.2, 0, -1.7));
  for (let k = 0; k < 6; k++) put(b, new THREE.CylinderGeometry(0.05, 0.055, 0.45, 7).rotateZ(Math.PI / 2), T("brownPlanks", 0.4, "#a88a62"), at(1.25, 0.06 + Math.floor(k / 3) * 0.1, -1.8 + (k % 3) * 0.12));
  b.build(R);
};
export const BELLIC: SetDef = {
  key: "bellic_house", title: "3. Niko's family house (night)", light: "nightin",
  plan: "Night inside: one hot oil-lamp pool on the table (amber), everything else cold blue-violet from the moonlit window; a low beamed ceiling. Accent: the empty bottles on the table.",
  sun: [-0.85, 0.42, 0.2], vol: 0.012, tweak: { lit: [0.62, 0.78, 1.35], shade: [0.15, 0.19, 0.36], lift: [0.03, 0.04, 0.09] }, world: { sat: 0.9 },
  cam: { look: [-0.3, 1.0, -0.5], r: 2.9, el: 16, az: 25, sweep: 45, fov: 56 }, niko: [-1.5, 0, -1.3], nikoDir: [0.5, 1],
  build: buildBellic,
};

// ---------------- 4-5. The aunt's kitchen (morning; after the war) ----------------
const buildAunt = (R: THREE.Group, after: boolean) => {
  const b = new Batch(), r = rng(after ? 52 : 51);
  const X0 = -2.8, X1 = 2.8, Z0 = -2.3, Z1 = 2.3, H = 2.6;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("brickFloor", 1.6, "#d8b8a0"), wall: T("plaster4", 2, after ? "#d8d8d0" : "#f6e6c8"), ceil: T("brownPlanks", 1.4, "#8a6a4e"),
    holes: [{ side: "e", a: -0.4, w: 1.3, y0: 0.8, y1: 2.05 }, { side: "n", a: 1.5, w: 0.8, y0: 1.0, y1: 1.8 }, { side: "s", a: -1.8, w: 0.9, y0: 0, y1: 2.0, kind: "door" }], skirt: "#8a6a4a" });
  beams(b, X0, X1, Z0, Z1, H, 3);
  doorLeaf(b, -1.8, Z1 + 0.09, Math.PI, 0.88, 1.98, "#6a4a32", after ? 1.0 : 0.15);
  const cloth = T("jacquard", 0.5, "#c8463a", 0.4);
  if (!after) {
    table(b, 0, -0.1, 0, 1.4, 0.85, 0.76, T("brownPlanks", 0.8, "#a07a58"), cloth);
    // the coin jar (accent), bread, plates, mugs
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), std("nkJar", { color: "#cfe8e0", transparent: true, opacity: 0.4, roughness: 0.05 })); jar.position.set(0.25, 0.888, -0.25); R.add(jar);
    put(b, new THREE.CylinderGeometry(0.085, 0.085, 0.03, 16).translate(0, 0.995, 0), std("nkJarLid", { color: "#c8a050", metalness: 0.7, roughness: 0.3 }), at(0.25, 0, -0.25));
    for (let k = 0; k < 40; k++) put(b, new THREE.CylinderGeometry(0.012, 0.012, 0.003, 10).rotateX(r() * 3), std("nkCoin", { color: "#d8b860", metalness: 0.8, roughness: 0.25 }), at(0.25 + (r() - 0.5) * 0.1, 0.79 + r() * 0.1, -0.25 + (r() - 0.5) * 0.1));
    put(b, lump(3, 0.16, 0.08, 0.1, 2, 0.1), C("#c8884a"), at(-0.3, 0.8, -0.15));
    plate(b, -0.35, 0.79, 0.2); plate(b, 0.35, 0.79, 0.22); mug(b, 0.5, 0.79, 0.05, "#e8e2d6"); mug(b, -0.55, 0.79, -0.1, "#c8d8e8");
    for (const [x, z, y] of [[-0.75, -0.1, -Math.PI / 2], [0.75, -0.1, Math.PI / 2], [0, 0.55, Math.PI]] as [number, number, number][]) chair(b, x, z, y, "#7a5a3e");
    woodStove(R, b, -2.2, -1.75, 0.0, H, true);
    lamp(R, 0.6, 2.2, -0.2, "#ffcf98", 0.9, 6.5, 0); // warm morning bounce off the floor + walls
  } else {
    // after: the table pushed, chairs knocked over, the cloth on the floor, plates broken, the stove cold
    table(b, 0.4, 0.2, 0.35, 1.4, 0.85, 0.76, T("brownPlanks", 0.8, "#a07a58"));
    chair(b, -0.9, 0.3, 1.2, "#7a5a3e", true); chair(b, 1.4, -0.7, 2.4, "#7a5a3e", true); chair(b, 0.2, 1.1, Math.PI + 0.4, "#7a5a3e");
    put(b, new THREE.PlaneGeometry(1.4, 1.1, 10, 8).rotateX(-Math.PI / 2).translate(-0.6, 0.012, -0.5), cloth);
    for (let k = 0; k < 14; k++) put(b, new THREE.CylinderGeometry(0.02 + r() * 0.05, 0.01, 0.012, 4 + Math.floor(r() * 3)).rotateX((r() - 0.5) * 0.5), C(r() < 0.5 ? "#f2efe6" : "#c8d8e8"), at(-0.4 + r() * 1.8, 0.007, -1.2 + r() * 1.6, r() * 6));
    woodStove(R, b, -2.2, -1.75, 0.0, H, false);
    // shutters half closed over the east window
    box(b, C("#5a6a5a"), X1 + 0.05, 0.95, -0.9, X1 + 0.09, 1.9, -0.35);
  }
  shelf(b, 1.2, Z0 + 0.2, 0, 1.3, 1.9, 0.32, T("brownPlanks", 0.8, "#8a6a4a"), true, 12);
  // herbs + garlic hanging from the beam, a sideboard with lace, an icon, curtains, a basin
  for (let k = 0; k < 6; k++) { const x = -1.5 + k * 0.5; rod(b, C("#c8b890"), [x, H - 0.2, -0.75], [x, H - 0.55, -0.75], 0.005, 4); put(b, lump(k, 0.07, 0.14, 0.07, 1, 0.3), C(k % 2 ? "#6a8a4a" : "#e8e0c8"), at(x, H - 0.62, -0.75)); }
  box(b, T("brownPlanks", 0.7, "#7a5a40"), X1 - 0.45, 0, 0.6, X1, 0.9, 1.9); box(b, C("#f4f0e6"), X1 - 0.47, 0.9, 0.6, X1, 0.92, 1.9);
  wallBits(R, b, X1 - 0.01, 1.6, 1.25, -Math.PI / 2);
  if (!after) curtains(b, X1 - 0.25, 0.9, 1.95, -0.4, -Math.PI / 2, 1.0, T("satin", 0.6, "#f6f2ea"));
  put(b, new THREE.CylinderGeometry(0.28, 0.2, 0.18, 18, 1, true).translate(0, 0.09, 0), std("nkEnamel", { color: "#e8eef0", roughness: 0.3, side: THREE.DoubleSide }), at(1.6, 0.92, 1.25));
  rug(R, 0, -0.1, 0, 2.2, 1.6, "aunt", "#a83a2e", "#e8d0a0", "#2a4a6a");
  b.build(R);
};
export const AUNT: SetDef = {
  key: "aunt_kitchen", title: "4. The aunt's kitchen (morning)", light: "interior",
  plan: "Safe and loved: warm morning shafts through the east window across the table, honey wood, white lace, the red pattern cloth; warm rose shade. Accent: the coin jar.",
  sun: [0.85, 0.36, -0.2], vol: 0.0028, tweak: { lit: [2.2, 1.85, 1.35], shade: [0.62, 0.5, 0.46], lift: [0.06, 0.045, 0.05] },
  cam: { look: [0.3, 1.0, -0.4], r: 2.7, el: 12, az: -30, sweep: 45, fov: 56 }, niko: [1.9, 0, -0.9], nikoDir: [-1, 0.6],
  build: (R) => buildAunt(R, false),
};
export const AUNT_AFTER: SetDef = {
  key: "aunt_kitchen:after", title: "5. The aunt's kitchen (after the war)", light: "nightin",
  plan: "Loss: colour drained, cold grey-blue light through the half-shut shutters, no warm source, chairs knocked over, the lace cloth on the floor. Accent: the overturned chair.",
  sun: [0.85, 0.3, -0.3], vol: 0.008, tweak: { lit: [1.05, 1.1, 1.35], shade: [0.36, 0.37, 0.46], lift: [0.06, 0.06, 0.09] }, world: { sat: 0.6 },
  cam: { look: [0.0, 0.6, -0.2], r: 3.0, el: 24, az: 35, sweep: 45, fov: 56 }, niko: [-1.6, 0, -0.9], nikoDir: [0.6, -0.3],
  build: (R) => buildAunt(R, true),
};

// ---------------- 6. The blown-up village bar ----------------
/** a broken masonry wall from a to c: stone blocks with a jagged top */
const ruinWall = (b: Batch, a: [number, number], c: [number, number], h: number, seed: number, hole?: [number, number]) => {
  const r = rng(seed), L = Math.hypot(c[0] - a[0], c[1] - a[1]), yaw = Math.atan2(-(c[1] - a[1]), c[0] - a[0]), M = at(a[0], 0, a[1], yaw), m = T("plasterPaint", 2, "#e2d6c2"), st = T("rock3", 1.2, "#b4a690");
  let u = 0; while (u < L) { const w = 0.35 + r() * 0.4, top = h * (0.25 + 0.75 * Math.abs(Math.sin(u * 0.9 + seed)) ** 0.6) * (0.8 + r() * 0.25);
    if (!hole || u + w < hole[0] || u > hole[1]) { box(b, m, u, 0, -0.2, Math.min(L, u + w), top, 0.2, M); put(b, lump(seed * 50 + u * 9, w * 0.5, 0.12, 0.22, 1, 0.4), st, M.clone().multiply(at(u + w / 2, top, 0))); }
    else box(b, m, u, 0, -0.2, Math.min(L, u + w), 0.5, 0.2, M);
    u += w; }
};
const buildBar = (R: THREE.Group) => {
  const b = new Batch(), r = rng(61);
  ground(b, T("dirt", 3, "#b8a088"), -40, -40, 40, 40); terrain(b, G("#9aa49c", 9), -160, -200, 160, -30, 8, 6, (_x, z) => Math.min(1, (-30 - z) / 30));
  box(b, T("brickFloor", 1.4, "#b89a88"), -5, 0, -4, 5, 0.06, 3.5); // the old tiled floor
  ruinWall(b, [-5, -4], [5, -4], 3.2, 1, [3.4, 4.6]); ruinWall(b, [-5, 3.5], [-5, -4], 2.6, 2); ruinWall(b, [5, -4], [5, 0.5], 2.2, 3); ruinWall(b, [-5, 3.5], [-2, 3.5], 1.6, 4);
  // fallen roof: charred beams leaning down, broken tiles, rubble heaps
  const charred = T("brownPlanks", 0.8, "#4a3a30");
  for (const [a, c] of [[[-4.6, 2.9, -3.8], [-1.5, 0.05, -0.6]], [[4.6, 2.0, -3.6], [1.0, 0.1, 1.8]], [[-4.8, 2.4, 1.5], [-2.2, 0.08, 2.9]], [[0.5, 0.08, -3.5], [3.8, 0.1, -1.2]]] as [[number, number, number], [number, number, number]][]) beam(b, charred, a, c, 0.2, 0.22);
  slab(b, T("plasterPaint", 2, "#c8bca8"), new THREE.Matrix4(), [-4.4, 1.6, -3.7], [-1.4, 1.6, -3.7], [-4.4, 0.1, -1.4], 0.08);
  for (let k = 0; k < 26; k++) put(b, lump(k + 5, 0.3 + r() * 0.6, 0.15 + r() * 0.35, 0.3 + r() * 0.6, 1, 0.45), r() < 0.5 ? T("rock3", 1, "#b8ac98") : T("plasterPaint", 1, "#d8ccb8"), at(-4.5 + r() * 9, 0.03, -3.6 + r() * 6.8));
  for (let k = 0; k < 40; k++) put(b, new THREE.BoxGeometry(0.22, 0.02, 0.3).rotateX((r() - 0.5) * 0.8).rotateZ((r() - 0.5) * 0.8), C(r() < 0.5 ? "#a8705a" : "#946048"), at(-4.5 + r() * 9, 0.06 + r() * 0.1, -3.5 + r() * 6.5, r() * 6));
  // the bar counter, half intact; the one standing shelf; the surviving bottle (accent) on it
  box(b, T("cherry", 1.2, "#8a5a3a"), -1.0, 0, -2.6, 2.4, 1.05, -2.1); box(b, T("cherry", 1.2, "#6a4030"), -1.1, 1.05, -2.7, 1.4, 1.1, -2.0);
  put(b, new THREE.BoxGeometry(1.0, 0.05, 0.6).rotateZ(-0.35), T("cherry", 1.2, "#6a4030"), at(1.9, 0.9, -2.35));
  for (const s of [-1, 1]) box(b, T("cherry", 1, "#5a3a26"), 0.6 + s * 0.6 - 0.03, 0, -3.95, 0.6 + s * 0.6 + 0.03, 2.0, -3.65);
  for (const y of [0.9, 1.35, 1.8]) box(b, T("cherry", 1, "#5a3a26"), -0.03, y, -3.95, 1.23, y + 0.03, -3.65);
  bottle(b, 0.75, 1.38, -3.8, "#e8f2f4", 0.32);
  for (let k = 0; k < 10; k++) put(b, new THREE.CylinderGeometry(0.02 + r() * 0.03, 0.01, 0.01, 5), std("nkGlassShard", { color: "#b8d8d0", transparent: true, opacity: 0.6, roughness: 0.05 }), at(-0.8 + r() * 3, 0.07, -1.9 + r() * 1.2, r() * 6));
  // two seats in the rubble: an upturned crate + a stool, facing each other
  box(b, MAT.crate(), -0.7, 0.06, -0.5, -0.2, 0.46, 0.0); box(b, MAT.darkWood(), 0.6, 0.06, -0.45, 1.0, 0.5, -0.05);
  for (let k = 0; k < 3; k++) refTree(b, "small", -12 + k * 9, 0, -9 - k * 2, 5, 70 + k);
  b.build(R);
};
export const BAR: SetDef = {
  key: "bar_ruins", title: "6. The blown-up village bar", light: "golden",
  plan: "Bittersweet goodbye at dusk: grey-violet overcast, one break in the clouds puts a warm beam on the two seats and the bottle; dust in the air. Accent: the clear bottle catching the light.",
  sun: [-0.5, 0.3, 0.81], vol: 0.03, tweak: { lit: [1.45, 1.2, 1.05], shade: [0.42, 0.42, 0.62], sunI: 4.0 }, world: { sat: 0.85, sky: { c: ["#e8b890", "#c8a49a", "#9a92a8", "#6e7290", "#4a5070"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [0.2, 0.9, -1.4], r: 6.5, el: 14, az: 10, sweep: 50 }, niko: [-0.45, 0.06, 0.3], nikoDir: [0.6, -0.5],
  build: buildBar,
};
