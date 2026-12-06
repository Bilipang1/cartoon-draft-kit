// H. Diamonds, Darko and the end (SETS.md 38-45): the museum deal, Bernie's apartment, the dump-truck swap, the airport
// runway, Pegorino's mansion, the wedding church, Happiness Island with our own statue, the GTA 5-era laptop room.
import * as THREE from "three";
import { Batch, lam } from "../../../engine_bornlore/build";
import { refTree } from "../../../engine_bornlore/trees3d";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, room, sofa, armchair, table, chair, desk, officeChair, shelf, picture, rug, curtains, books, bed,
  lamp, rng, lump, MAT, ground, terrain, cityBlock, carton, bottles, plant, mug, paintTex, toonify, sedan, sea, slab, stars } from "./nkit";
import { HM, streetLamp, lanePaint, palm, chainFence, tower, cone } from "./hkit";
import { crate, drum } from "./wkit";
import { skyline } from "./d_liberty";
import type { SetDef } from "./types";

// ---------------- 38. The museum diamond deal ----------------
/** our own museum creature: a long-necked crested skeleton (spine of vertebrae, ribs, four legs, a skull with a crest) */
const skeleton = (b: Batch, x: number, y: number, z: number, s = 1) => {
  const bone = lam("nkBone", () => ({ color: "#e8dcc0" })), steel = MAT.black();
  const spine = new THREE.CatmullRomCurve3([[-5, 2.6, 0], [-3, 3.0, 0], [-1, 3.3, 0], [1, 3.2, 0], [2.6, 3.8, 0], [3.6, 5.2, 0], [4.4, 6.2, 0]].map(([a, c, d]) => new THREE.Vector3(x + a * s, y + c * s, z + d * s)));
  for (let k = 0; k <= 46; k++) { const p = spine.getPoint(k / 46); put(b, new THREE.SphereGeometry(0.13 * s * (k < 10 ? 0.5 + k * 0.05 : k > 34 ? 0.8 : 1), 8, 6).scale(1, 1.3, 0.8), bone, at(p.x, p.y, p.z)); }
  for (let k = 0; k < 9; k++) { const p = spine.getPoint(0.32 + k * 0.035), R2 = (0.85 - Math.abs(k - 4) * 0.08) * s; put(b, new THREE.TorusGeometry(R2, 0.04 * s, 6, 14, Math.PI * 1.3).rotateY(Math.PI / 2).rotateX(Math.PI * 0.85), bone, at(p.x, p.y - R2 * 0.6, p.z)); }
  for (const [lx, ld] of [[-1.6, 1], [1.4, 1]] as [number, number][]) for (const sd of [-1, 1]) { const top = new THREE.Vector3(x + lx * s, y + 3.0 * s, z + sd * 0.5 * s), knee = new THREE.Vector3(x + (lx + 0.3 * ld) * s, y + 1.4 * s, z + sd * 0.6 * s), foot = new THREE.Vector3(x + lx * s, y + 0.05, z + sd * 0.65 * s);
    rod(b, bone, [top.x, top.y, top.z], [knee.x, knee.y, knee.z], 0.09 * s, 7); rod(b, bone, [knee.x, knee.y, knee.z], [foot.x, foot.y, foot.z], 0.075 * s, 7); put(b, new THREE.SphereGeometry(0.12 * s, 8, 6), bone, at(knee.x, knee.y, knee.z)); }
  const hp = spine.getPoint(1); put(b, new THREE.SphereGeometry(0.42 * s, 12, 10).scale(1.6, 0.8, 0.7), bone, at(hp.x + 0.4 * s, hp.y + 0.1, hp.z)); put(b, new THREE.ConeGeometry(0.25 * s, 0.9 * s, 8).rotateZ(0.9), bone, at(hp.x - 0.1, hp.y + 0.5 * s, hp.z));
  for (const lx of [-1.6, 1.4]) rod(b, steel, [x + lx * s, y, z], [x + lx * s, y + 2.9 * s, z], 0.025, 5); // the steel armature
};
const buildMuseum = (R: THREE.Group) => {
  const b = new Batch(), X0 = -12, X1 = 12, Z0 = -10, Z1 = 10, H = 9;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: HM.tiles("#d8d0c4"), wall: T("plasterPaint", 2, "#c8b8a0"), ceil: C("#3a3440"), cornice: "#e8dcc8", skirt: "#5a4a3a" });
  for (let x = -9; x <= 9; x += 6) for (const z of [-8, 8]) { put(b, new THREE.CylinderGeometry(0.55, 0.6, H, 20).translate(0, H / 2, 0), HM.granite("#d8d0c4"), at(x, 0, z)); box(b, HM.granite("#d8d0c4"), x - 0.75, 0, z - 0.75, x + 0.75, 0.4, z + 0.75); }
  box(b, T("rock3", 1.5, "#a8a090"), -6, 0, -2, 6, 0.6, 2); skeleton(b, 0, 0.6, 0, 1.15); // the plinth + our skeleton
  // display cases round the walls (lit), the bench with the open briefcase of diamonds (accent), a velvet rope
  for (const [x, z, yw] of [[-10.5, -4, Math.PI / 2], [-10.5, 4, Math.PI / 2], [10.5, -4, -Math.PI / 2], [10.5, 4, -Math.PI / 2]] as [number, number, number][]) { box(b, T("cherry", 1, "#4a2a1e"), x - 0.6, 0, z - 1.2, x + 0.6, 0.9, z + 1.2); mesh(R, new THREE.BoxGeometry(1.1, 0.8, 2.3), std("nkCaseGlass", { color: "#cfe8f0", transparent: true, opacity: 0.18, roughness: 0.02 }), at(x, 1.3, z), false); put(b, lump(Math.abs(x * z) | 0, 0.25, 0.2, 0.3, 1, 0.3), C("#c8a050"), at(x, 0.95, z)); lamp(R, x, 1.7, z, "#fff2d8", 0.6, 2.2, 0); }
  box(b, T("cherry", 1, "#3a2018"), -1.2, 0.42, 4.5, 1.2, 0.5, 5.1); for (const s of [-1, 1]) box(b, C("#2a2a2a"), s * 1.05 - 0.05, 0, 4.6, s * 1.05 + 0.05, 0.42, 5.0);
  box(b, C("#2a2a30"), -0.3, 0.5, 4.6, 0.3, 0.62, 5.0); slab(b, C("#2a2a30"), new THREE.Matrix4(), [-0.3, 0.62, 4.6], [0.3, 0.62, 4.6], [-0.3, 0.9, 4.45], 0.03);
  const gem = std("nkDiamond", { color: "#e8f8ff", metalness: 0.3, roughness: 0.02, emissive: "#9ad8ff", emissiveIntensity: 0.6 }); const r = rng(380);
  for (let k = 0; k < 30; k++) mesh(R, new THREE.OctahedronGeometry(0.025, 0), gem, at(-0.25 + r() * 0.5, 0.64 + r() * 0.03, 4.65 + r() * 0.3, r() * 3), false);
  for (const x of [-4, -2, 0, 2, 4]) { rod(b, std("nkPost", { color: "#c8a050", metalness: 0.8, roughness: 0.3 }), [x, 0, 2.6], [x, 1.0, 2.6], 0.04, 8); } rod(b, T("velvet", 0.4, "#a81e2a"), [-4, 0.95, 2.6], [4, 0.95, 2.6], 0.035, 8);
  // spotlights in pools: on the skeleton and on the case
  for (const [x, z, c, i] of [[0, 0, "#fff0d0", 2.6], [-3, 0, "#ffe8c8", 1.4], [3, 0, "#ffe8c8", 1.4], [0, 4.8, "#d8ecff", 1.6]] as [number, number, string, number][]) lamp(R, x, H - 2.5, z, c, i, 8, 0);
  b.build(R);
};
export const MUSEUM: SetDef = {
  key: "museum", title: "38. The museum diamond deal", light: "nightin",
  plan: "A tense deal: museum spotlights in pools, cool marble, the warm skeleton on its plinth. Accent: the open case of diamonds on the bench.",
  sun: [0.3, 0.9, 0.3], vol: 0.008, tweak: { lit: [0.5, 0.55, 0.7], shade: [0.22, 0.22, 0.32], lift: [0.04, 0.04, 0.07] },
  cam: { look: [0, 2.6, 0.5], r: 8.5, el: 10, az: 15, sweep: 40, fov: 54 }, niko: [1.8, 0, 5.6], nikoDir: [-0.4, -1],
  build: buildMuseum,
};

// ---------------- 39. Bernie's apartment ----------------
const buildBernie = (R: THREE.Group) => {
  const b = new Batch(), X0 = -3.4, X1 = 3.4, Z0 = -2.8, Z1 = 2.8, H = 2.8;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("woodFloor", 1.6, "#e8c8a0"), wall: { n: T("plasterPaint", 2, "#ffd8e8"), w: T("plasterPaint", 2, "#c8f0e8"), e: T("plasterPaint", 2, "#fff0c0"), s: T("plasterPaint", 2, "#ffd8e8") }, ceil: C("#ffffff"),
    holes: [{ side: "n", a: 0, w: 3.6, y0: 0.4, y1: 2.5, mull: 3 }], skirt: "#ffffff", frame: C("#ffffff") });
  sofa(b, -0.4, 1.6, Math.PI, 2.3, C("#ff8ab8")); armchair(b, 2.0, 0.4, -Math.PI / 2 - 0.4, C("#4ad0c8")); table(b, -0.4, 0.5, 0, 1.2, 0.6, 0.4, C("#ffffff"));
  put(b, new THREE.SphereGeometry(0.33, 24, 16), std("nkGymBall", { color: "#4a9aff", roughness: 0.3 }), at(-2.5, 0.33, -1.6)); box(b, C("#7a4ac8"), -2.9, 0, -0.9, -1.4, 0.02, -0.3); // gym ball + a yoga mat
  for (const [x, z, s] of [[-3.0, 2.3, 2.4], [3.0, -2.3, 2.0], [3.0, 2.3, 1.6], [-0.8, -2.4, 1.4]] as [number, number, number][]) plant(b, x, 0, z, s, ["#ffffff", "#ffd23a", "#4ad0c8", "#ff8ab8"][Math.abs(x * 3) % 4 | 0]);
  picture(R, b, X1 - 0.01, 1.6, 0.3, -Math.PI / 2, 1.6, 1.0, "rainbow", (g, W, Hh) => { ["#e8402a", "#ff9a2a", "#ffd23a", "#4ab84a", "#3a7ae8", "#8a4ac8"].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * Hh) / 6, W, Hh / 6 + 1); }); }, "#ffffff");
  picture(R, b, -1.2, 1.7, Z1 - 0.01, Math.PI, 0.6, 0.8, "bernieFrame", (g, W, Hh) => { g.fillStyle = "#c8e8ff"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#5a4030"; for (const cx of [0.35, 0.65]) { g.beginPath(); g.arc(W * cx, Hh * 0.4, W * 0.12, 0, 6.3); g.fill(); g.fillRect(W * cx - W * 0.12, Hh * 0.52, W * 0.24, Hh * 0.5); } g.fillStyle = "#ff4a6a"; g.beginPath(); g.arc(W * 0.5, Hh * 0.22, W * 0.07, 0, 6.3); g.fill(); }, "#ffffff");
  shelf(b, X0 + 0.2, 0.6, Math.PI / 2, 1.4, 1.8, 0.32, C("#ffffff"), true, 41); rug(R, -0.4, 0.6, 0, 3, 2, "bernie", "#fff0f6", "#ff8ab8", "#4ad0c8");
  lamp(R, 0, 2.4, 0, "#fff8f0", 0.6, 6, 0);
  b.build(R);
};
export const BERNIE: SetDef = {
  key: "bernie_apt", title: "39. Bernie's apartment", light: "interior",
  plan: "Relief, the wrong man: bright pastel daylight through a big window, pink + teal + yellow. Accent: Bernie's big window.",
  sun: [0.25, 0.55, -0.8], vol: 0.003, tweak: { lit: [2.2, 2.1, 1.95], shade: [0.72, 0.66, 0.74], lift: [0.08, 0.075, 0.08] }, world: { sat: 1.2 },
  cam: { look: [0, 1.1, -0.6], r: 3.6, el: 12, az: 20, sweep: 40, fov: 56 }, niko: [0.9, 0, -1.6], nikoDir: [-0.4, 1],
  build: buildBernie,
};

// ---------------- 40. The dump-truck swap ----------------
const dumpTruck = (R: THREE.Object3D, x: number, z: number, yaw: number) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; R.add(g); const b = new Batch();
  const yel = C("#ffc21a"), dk = C("#2a2a2e");
  box(b, dk, -1.2, 0.8, -4, 1.2, 1.1, 3.4); box(b, yel, -1.25, 1.1, 1.4, 1.25, 3.2, 3.6); box(b, C("#2a3a4a"), -1.0, 2.2, 3.6, 1.0, 3.0, 3.62); // cab + windscreen
  for (const s of [-1, 1]) box(b, C("#2a3a4a"), s * 1.25 - 0.01, 2.2, 1.8, s * 1.25 + 0.01, 3.0, 3.0);
  box(b, yel, -1.4, 1.1, -4.2, 1.4, 1.3, 1.2); for (const s of [-1, 1]) slab(b, yel, new THREE.Matrix4(), [s * 1.4, 1.3, -4.2], [s * 1.4, 1.3, 1.2], [s * 1.6, 3.0, -4.2], 0.12); box(b, yel, -1.6, 1.3, 1.0, 1.6, 3.4, 1.25); // the dump bed
  put(b, lump(7, 1.2, 0.5, 2.4, 2, 0.3), T("dirt", 1.5, "#8a7058"), at(0, 2.6, -1.6)); // a load of gravel (the diamonds went in here)
  box(b, MAT.chrome(), -1.2, 0.6, 3.6, 1.2, 0.85, 3.75); b.build(g);
  for (const [wz, dual] of [[2.6, false], [-1.6, true], [-3.0, true]] as [number, boolean][]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, dual ? 0.6 : 0.35, 18).rotateZ(Math.PI / 2), MAT.rubber()); w.position.set(s * 1.1, 0.55, wz); w.castShadow = true; g.add(w); }
  return g;
};
const buildSwap = (R: THREE.Group) => {
  const b = new Batch(), conc = HM.concrete(), r = rng(400);
  ground(b, T("asphalt2", 6, "#8a8a8e"), -80, -8, 80, 8); ground(b, T("dirt", 3, "#a89078"), -80, -60, 80, -8); ground(b, T("dirt", 3, "#a89078"), -80, 8, 80, 60);
  lanePaint(R, -80, 80, [0], true, "#e8d070"); lanePaint(R, -80, 80, [-7.6, 7.6], false, "#e8e6e0");
  // the elevated highway crossing above (concrete deck on round piers), a chain fence, an industrial yard: tanks + sheds
  box(b, conc, -12, 9, -60, 12, 10.2, 60); box(b, C("#9a9a96"), -12.3, 10.2, -60, -11.7, 11.2, 60); box(b, C("#9a9a96"), 11.7, 10.2, -60, 12.3, 11.2, 60);
  for (const z of [-24, -10, 10, 24]) for (const x of [-8, 8]) { put(b, new THREE.CylinderGeometry(0.9, 0.9, 9, 18).translate(0, 4.5, 0), conc, at(x, 0, z)); box(b, conc, -11, 8.2, z - 1, 11, 9, z + 1); }
  chainFence(R, b, [-60, -12], [60, -12], 2.4, false);
  for (let k = 0; k < 4; k++) put(b, new THREE.CylinderGeometry(4, 4, 9, 24).translate(0, 4.5, 0), C(["#d8d4cc", "#c8c4bc"][k % 2]), at(-50 + k * 10, 0, -24));
  box(b, T("corr2", 1.6, "#8a6a5a"), 20, 0, -40, 50, 9, -20); box(b, T("corr2", 1.6, "#6a7a8a"), -60, 0, 20, -30, 7, 40);
  // the parked swap car + the dump truck passing (accent)
  const car = toonify(sedan("#2a2a30")); car.position.set(-4, 0, -4.8); car.rotation.y = Math.PI / 2; R.add(car);
  dumpTruck(R, 6, 3.6, -Math.PI / 2);
  for (let k = 0; k < 6; k++) cone(b, -14 + k * 1.6, -7.2); for (let k = 0; k < 5; k++) R.add(drum(b, 30 + r() * 4, 0, -14 - r() * 3, "#2a4a8a"));
  for (const x of [-40, 40]) streetLamp(R, b, x, -8.5, Math.PI / 2, []);
  skyline(R, b, -380, false);
  b.build(R);
};
export const SWAP: SetDef = {
  key: "swap_road", title: "40. The dump-truck swap", light: "golden",
  plan: "Chaos, comedy loss: an orange dusk behind the overpass, violet shadows. Accent: the bright yellow dump truck.",
  sun: [-0.9, 0.22, -0.38], vol: 0.006, tweak: { el: 14 },
  cam: { look: [2, 2, 0], r: 22, el: 9, az: 70, sweep: 25 }, niko: [-1.5, 0, -6.6], nikoDir: [0.5, 1],
  build: buildSwap,
};

// ---------------- 41. The airport runway ----------------
/** our own airliner: a long lathe fuselage, swept wings, two engines, a fin + tailplane, a cockpit band, cabin windows */
const airliner = (R: THREE.Object3D, x: number, z: number, yaw: number) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; R.add(g); const b = new Batch(), white = C("#f2f2f0"), blue = C("#2a4a8a"), grey = C("#b8bcc4");
  const prof: [number, number][] = [[0, -22], [1.2, -20], [2.0, -16], [2.1, 10], [1.8, 15], [0.9, 18], [0, 19]];
  put(b, new THREE.LatheGeometry(prof.map(([a, c]) => new THREE.Vector2(a, c)), 24).rotateX(Math.PI / 2), white, at(0, 4.2, 0), true);
  box(b, blue, -2.12, 3.6, -16, 2.12, 3.9, 14); // a cheat line
  for (let k = 0; k < 26; k++) for (const s of [-1, 1]) box(b, C("#2a3440"), s * 2.08 - 0.02, 4.6, -13 + k * 1.0, s * 2.08 + 0.02, 4.9, -12.7 + k * 1.0);
  box(b, C("#2a3440"), -1.2, 4.9, 16.3, 1.2, 5.3, 16.8);
  for (const s of [-1, 1]) { slab(b, grey, new THREE.Matrix4(), [s * 1.5, 3.2, 3], [s * 17, 4.2, -4], [s * 1.5, 3.2, -4], 0.3); put(b, new THREE.CylinderGeometry(1.0, 0.9, 4, 18).rotateX(Math.PI / 2), grey, at(s * 6, 2.3, 1.5)); put(b, new THREE.CircleGeometry(0.85, 18), C("#1a1a1e"), at(s * 6, 2.3, 3.51)); }
  slab(b, white, new THREE.Matrix4(), [0, 5.5, -17], [0, 13, -21.5], [0, 5.5, -20.5], 0.3); for (const s of [-1, 1]) slab(b, grey, new THREE.Matrix4(), [s * 0.8, 5.2, -18], [s * 6, 5.6, -21], [s * 0.8, 5.2, -21], 0.2);
  mesh(g, new THREE.PlaneGeometry(4.5, 3), paintTex("tailArt", 4.5, 3, (gg, W, H) => { gg.fillStyle = "#2a4a8a"; gg.fillRect(0, 0, W, H); gg.fillStyle = "#ffd23a"; gg.beginPath(); gg.arc(W / 2, H / 2, H * 0.28, 0, 6.3); gg.fill(); }), at(0.17, 8.4, -19.6, Math.PI / 2), false);
  b.build(g);
  for (const [wx, wz] of [[0, 14], [-2.5, -1], [2.5, -1]] as [number, number][]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16).rotateZ(Math.PI / 2), MAT.rubber()); w.position.set(wx, 0.6, wz); g.add(w); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 8), C("#9a9aa0")); l.position.set(wx, 1.8, wz); g.add(l); }
  return g;
};
const buildRunway = (R: THREE.Group) => {
  const b = new Batch(), r = rng(410);
  ground(b, G("#a8ac98", 6), -400, -400, 400, 400); box(b, T("asphalt2", 8, "#7a7a80"), -400, 0, -25, 400, 0.04, 25);
  lanePaint(R, -400, 400, [0], true, "#f2f2ea", 0.9, 0.05); lanePaint(R, -400, 400, [-22, 22], false, "#f2f2ea", 0.5, 0.05);
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) box(b, C("#f2f2ea"), -60 + k * 3, 0.045, s * 12 - 0.9, -58.6 + k * 3, 0.05, s * 12 + 0.9); // threshold bars
  for (let x = -380; x <= 380; x += 30) for (const s of [-1, 1]) { put(b, new THREE.CylinderGeometry(0.15, 0.2, 0.4, 10).translate(0, 0.2, 0), C("#3a3a40"), at(x, 0, s * 26)); mesh(R, new THREE.SphereGeometry(0.14, 8, 6), glow("nkRunwayLamp", "#fff2d0", 1.6), at(x, 0.45, s * 26), false); }
  for (const z of [-4, 4]) box(b, C("#ffd23a"), -400, 0.045, z - 0.08, 400, 0.05, z + 0.08); // the taxi line accents
  airliner(R, 30, -10, -Math.PI / 2 - 0.25);
  // a stair truck + a baggage cart, the terminal + tower far off, a windsock
  box(b, C("#e8e8e8"), 22, 0.4, 2, 26, 1.6, 4.5); for (let k = 0; k < 10; k++) box(b, C("#9a9aa0"), 22.2 + k * 0.3, 1.6 + k * 0.28, 2.4, 22.5 + k * 0.3, 1.66 + k * 0.28, 4.1);
  box(b, T("corr2", 3, "#c8ccd4"), -120, 0, -160, 120, 18, -110); for (let k = 0; k < 20; k++) box(b, C("#5a7a9a"), -110 + k * 11, 6, -109.9, -102 + k * 11, 14, -109.8);
  put(b, new THREE.CylinderGeometry(3, 4, 40, 16).translate(0, 20, 0), C("#d8dce0"), at(150, 0, -140)); put(b, new THREE.CylinderGeometry(7, 5, 6, 12).translate(0, 43, 0), C("#3a5a7a"), at(150, 0, -140));
  for (let k = 0; k < 20; k++) refTree(b, "round", -300 + k * 30 + r() * 10, 0, 160 + r() * 40, 9, 600 + k);
  skyline(R, b, -700, false);
  b.build(R);
};
export const RUNWAY: SetDef = {
  key: "runway", title: "41. The airport runway (Darko)", light: "day",
  plan: "Judgement: flat cold overcast, wet grey tarmac, white + grey, the yellow taxi lines. Accent: the lone spot on the runway where Darko stands.",
  sun: [0.3, 0.7, 0.65], vol: 0, tweak: { lit: [1.25, 1.28, 1.35], shade: [0.6, 0.62, 0.72], fog: "#c8ccd4", fogNear: 60, fogFar: 700 },
  world: { sat: 0.75, sky: { c: ["#d8dadc", "#ccd0d6", "#b8c0ca", "#a4aebc", "#909cae"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [16, 4, -6], r: 36, el: 4, az: 25, sweep: 35 }, niko: [6, 0, 4], nikoDir: [-1, 0.3],
  build: buildRunway,
};

// ---------------- 42. Pegorino's mansion ----------------
const buildPegorino = (R: THREE.Group) => {
  const b = new Batch(), X0 = -5, X1 = 5, Z0 = -4.5, Z1 = 4.5, H = 4.4;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("oldfloor", 1.6, "#7a4a32"), wall: T("panel", 1.6, "#8a5a3a"), ceil: C("#e8d8c0"),
    holes: [-2.6, 0, 2.6].map((a) => ({ side: "w" as const, a, w: 1.4, y0: 0.6, y1: 3.8, mull: 1 })), cornice: "#c8a050", skirt: "#3a2018" });
  // the big desk, a leather chair, bookcases, dust sheets over the rest (lumps), a faded red carpet, a cold chandelier, boxes being packed
  desk(R, b, 0.8, -2.6, 0, 2.2, T("cherry", 1.2, "#5a2a1a"), true, 51); armchair(b, 0.8, -3.6, 0, T("leather", 0.6, "#5a2a1e"));
  for (const x of [-3.6, -1.8, 2.8]) shelf(b, x, Z0 + 0.25, 0, 1.6, 3.4, 0.4, T("cherry", 1, "#4a2418"), true, (x * 10) | 0);
  for (const [x, z, sx, sy, sz] of [[2.6, 2.6, 1.1, 0.5, 0.7], [-1.5, 3.0, 1.4, 0.45, 0.6], [3.6, 0.2, 0.6, 0.8, 0.6]] as [number, number, number, number, number][]) put(b, lump((x * 7) | 0, sx, sy, sz, 2, 0.15), T("satin", 0.5, "#e8e2d4"), at(x, 0, z));
  rug(R, 0.4, -0.2, 0, 5, 3.6, "pego", "#8a2a24", "#c8a050", "#3a1a14");
  put(b, new THREE.SphereGeometry(0.5, 16, 12).scale(1, 0.6, 1), std("nkChand2", { color: "#c8a050", metalness: 0.8, roughness: 0.3 }), at(0, H - 1, 0)); rod(b, C("#c8a050"), [0, H, 0], [0, H - 0.7, 0], 0.015, 4);
  for (let k = 0; k < 4; k++) carton(b, -3.8 + k * 0.6, 0, 1.8 + (k % 2) * 0.2, 0.1 * k, 0.55, 0.42, 0.45, "#c8a070");
  picture(R, b, X1 - 0.01, 2.4, 0, -Math.PI / 2, 1.5, 1.9, "pegoPortrait", (g, W, Hh) => { g.fillStyle = "#3a2418"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#c8946a"; g.beginPath(); g.ellipse(W / 2, Hh * 0.35, W * 0.18, Hh * 0.17, 0, 0, 6.3); g.fill(); g.fillStyle = "#1a1a1e"; g.fillRect(W * 0.25, Hh * 0.5, W * 0.5, Hh * 0.5); }, "#c8a050");
  b.build(R);
};
export const PEGORINO: SetDef = {
  key: "pegorino", title: "42. Jimmy Pegorino's mansion", light: "golden",
  plan: "Decay: the last low gold light through tall windows, dust motes, faded red + gold, dust sheets over the furniture. Accent: the desk.",
  sun: [-0.92, 0.24, 0.3], vol: 0.03, tweak: { lit: [1.9, 1.45, 1.05], shade: [0.36, 0.3, 0.42], lift: [0.05, 0.04, 0.06] },
  cam: { look: [0.4, 1.5, -1.6], r: 5, el: 10, az: 30, sweep: 40, fov: 56 }, niko: [-1.4, 0, -1.0], nikoDir: [0.6, 1],
  build: buildPegorino,
};

// ---------------- 43. The wedding church ----------------
const buildWedding = (R: THREE.Group) => {
  const b = new Batch(), stone = T("rock3", 2, "#d8ccb8"), r = rng(430);
  ground(b, G("#f0f8d8", 4), -60, -60, 60, 60); box(b, HM.walk(), -4, 0, -10, 4, 0.06, 14);
  // the church front: a gabled stone nave, a tall tower with a spire, a rose window, arched doors up a flight of steps
  box(b, stone, -8, 0, -34, 8, 12, -14); const gab = new THREE.Shape([new THREE.Vector2(-8.4, 0), new THREE.Vector2(8.4, 0), new THREE.Vector2(0, 6)]); put(b, new THREE.ExtrudeGeometry(gab, { depth: 20.4, bevelEnabled: false }).translate(0, 12, -34.2), C("#7a5a4a"));
  box(b, stone, -3, 0, -14.5, 3, 22, -9.5); put(b, new THREE.ConeGeometry(2.6, 10, 4).rotateY(Math.PI / 4).translate(0, 27, 0), C("#4a5a6a"), at(0, 0, -12)); rod(b, std("nkCross", { color: "#e8c050", metalness: 0.8, roughness: 0.3 }), [0, 32, -12], [0, 34, -12], 0.08, 6);
  put(b, new THREE.CircleGeometry(1.6, 24), std("nkRose", { color: "#5a8ad8", emissive: "#3a5aa8", emissiveIntensity: 0.4 }), at(0, 15, -9.45)); put(b, new THREE.TorusGeometry(1.6, 0.15, 8, 24), stone, at(0, 15, -9.42));
  for (let k = 0; k < 6; k++) box(b, stone, -3.6 - k * 0.2, 0, -9.5 + k * 0.35, 3.6 + k * 0.2, 1.2 - k * 0.2, -9.15 + k * 0.35);
  box(b, std("nkChurchDoor", { color: "#6a3a24", roughness: 0.6 }), -1.3, 1.2, -9.55, 1.3, 4.6, -9.48); put(b, new THREE.CylinderGeometry(1.3, 1.3, 0.1, 18, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), C("#6a3a24"), at(0, 4.6, -9.5));
  // the red carpet down the steps + the aisle (accent), white chairs in rows, a flower arch, ribbons, bouquets on posts
  box(b, T("velvet", 0.5, "#c81e2a"), -0.8, 0.07, -9, 0.8, 0.08, 10); for (let k = 0; k < 6; k++) box(b, T("velvet", 0.5, "#c81e2a"), -0.8, 1.2 - k * 0.2 + 0.01, -9.5 + k * 0.35, 0.8, 1.21 - k * 0.2 + 0.02, -9.15 + k * 0.35);
  for (let row = 0; row < 6; row++) for (let k = 0; k < 4; k++) for (const s of [-1, 1]) chair(b, s * (1.6 + k * 0.6), -4 + row * 1.6, Math.PI, "#f6f4ee");
  const arch = new THREE.TorusGeometry(2.0, 0.12, 8, 24, Math.PI); put(b, arch, C("#f6f4ee"), at(0, 0, -6.5)); for (let k = 0; k < 40; k++) { const a = (k / 39) * Math.PI; put(b, new THREE.SphereGeometry(0.16 + r() * 0.08, 8, 6), C(["#ffffff", "#ffd0e0", "#f8e8a8", "#7ab86a"][k % 4]), at(Math.cos(a) * 2.0, Math.sin(a) * 2.0, -6.5 + (r() - 0.5) * 0.2)); }
  for (let row = 0; row < 6; row++) for (const s of [-1, 1]) { rod(b, C("#f6f4ee"), [s * 1.1, 0, -4 + row * 1.6], [s * 1.1, 1.0, -4 + row * 1.6], 0.02, 6); put(b, new THREE.SphereGeometry(0.18, 10, 8), C("#ffe0ec"), at(s * 1.1, 1.1, -4 + row * 1.6)); }
  for (let k = 0; k < 8; k++) refTree(b, "round", -20 + k * 5.7, 0, -20 - (k % 2) * 4, 7 + r() * 2, 700 + k);
  for (let k = 0; k < 6; k++) refTree(b, "small", -18 + k * 7, 0, 18 + r() * 4, 5, 720 + k);
  for (const [x, c] of [[-14, "#e8e4dc"], [14, "#2a2a30"]] as [number, string][]) { const car = toonify(sedan(c)); car.position.set(x, 0, 8); car.rotation.y = Math.PI / 2; R.add(car); }
  b.build(R);
};
export const WEDDING: SetDef = {
  key: "wedding", title: "43. The wedding church", light: "golden",
  plan: "The best day, turning tragic: bright warm sun, white flowers + the red carpet, a soft glow; the light should feel too perfect. Accent: the red carpet.",
  sun: [0.6, 0.45, 0.66], vol: 0.006, tweak: { el: 28, lit: [1.75, 1.55, 1.3] }, world: { sat: 1.12 },
  cam: { look: [0, 2.6, -5], r: 17, el: 8, az: 18, sweep: 40 }, niko: [-1.2, 0, 1.0], nikoDir: [0.3, -1],
  build: buildWedding,
};

// ---------------- 44. Happiness Island ----------------
const statue = (b: Batch, x: number, z: number, s: number) => {
  const cu = C("#7ab0a0"), cuD = C("#5a9080"), plinth = T("rock3", 3, "#c8c0b0");
  box(b, plinth, x - 6 * s, 0, z - 6 * s, x + 6 * s, 3 * s, z + 6 * s); box(b, plinth, x - 4 * s, 3 * s, z - 4 * s, x + 4 * s, 16 * s, z + 4 * s); box(b, C("#d8d0c0"), x - 4.4 * s, 15 * s, z - 4.4 * s, x + 4.4 * s, 16 * s, z + 4.4 * s);
  // our figure: a robed woman holding up a lamp in her right hand, a book against her left side, a crown of seven points
  const robe = new THREE.LatheGeometry([[0, 0], [3.2, 0], [3.0, 3], [2.4, 8], [2.0, 13], [1.6, 16], [1.1, 18], [0, 18.5]].map(([a, c]) => new THREE.Vector2(a * s, c * s)), 20);
  const rp = robe.attributes.position; for (let i = 0; i < rp.count; i++) { const a = Math.atan2(rp.getZ(i), rp.getX(i)); rp.setX(i, rp.getX(i) * (1 + 0.06 * Math.sin(a * 9))); } robe.computeVertexNormals();
  put(b, robe, cu, at(x, 16 * s, z), true);
  put(b, new THREE.SphereGeometry(1.25 * s, 16, 12).scale(1, 1.15, 1), cu, at(x, 35.6 * s, z)); for (let k = 0; k < 7; k++) { const a = -Math.PI * 0.8 + (k / 6) * Math.PI * 0.6; put(b, new THREE.ConeGeometry(0.22 * s, 1.4 * s, 6).rotateZ(-a - Math.PI / 2 + Math.PI / 2), cuD, at(x + Math.cos(a) * 1.2 * s, 36.8 * s + Math.sin(-a) * 0.2, z + Math.sin(a) * 1.2 * s)); }
  rod(b, cu, [x + 1.4 * s, 32 * s, z], [x + 2.4 * s, 42 * s, z], 0.55 * s, 10); put(b, new THREE.CylinderGeometry(0.9 * s, 0.5 * s, 1.6 * s, 12).translate(0, 43 * s, 0), C("#e8c050"), at(x + 2.5 * s, 0, z));
  put(b, new THREE.BoxGeometry(0.6 * s, 3.2 * s, 2.2 * s), cuD, at(x - 1.9 * s, 29 * s, z + 0.6 * s, 0.2, 0, 0.15));
};
const buildHappiness = (R: THREE.Group) => {
  const b = new Batch();
  const S = sea(R, { col: "#2a4a78", crest: "#d8e4f2", amp: 0.35, len: 12, speed: 0.9, size: 120, seg: 90, y: -1.5 });
  // the island: a stone plaza on a star-shaped fort base, granite walks, lamp posts, benches, a railing round the edge
  const st = new THREE.Shape(); for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2, rr = k % 2 ? 26 : 34; k ? st.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : st.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } st.closePath();
  put(b, new THREE.ExtrudeGeometry(st, { depth: 3, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -3, 0), T("rock3", 3, "#b8b0a0"));
  box(b, HM.walk(), -26, 0, -26, 26, 0.05, 26); box(b, G("#b8bca8", 4), -18, 0.05, -18, 18, 0.1, 18);
  statue(b, 0, -2, 0.55);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; rod(b, MAT.black(), [Math.cos(a) * 25, 0, Math.sin(a) * 25], [Math.cos(a) * 25, 1.1, Math.sin(a) * 25], 0.04, 6); }
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, c = ((k + 1) / 24) * Math.PI * 2; rod(b, MAT.black(), [Math.cos(a) * 25, 1.1, Math.sin(a) * 25], [Math.cos(c) * 25, 1.1, Math.sin(c) * 25], 0.035, 6); }
  for (const [x, z] of [[-10, 14], [10, 14], [-14, -6], [14, -6]] as [number, number][]) streetLamp(R, b, x, z, Math.atan2(-x, -z), []);
  for (const [x, z, y] of [[-6, 16, 0], [6, 16, 0]] as [number, number, number][]) { box(b, MAT.darkWood(), x - 1, 0.42, z - 0.22, x + 1, 0.48, z + 0.22); box(b, MAT.darkWood(), x - 1, 0.5, z + 0.2, x + 1, 0.9, z + 0.25); void y; }
  skyline(R, b, -420, false);
  b.build(R);
  return S.pose;
};
let happyPose: ((f: number) => void) | null = null;
export const HAPPINESS: SetDef = {
  key: "happiness", title: "44. Happiness Island (our own statue)", light: "golden",
  plan: "The end: storm clouds with a gold break behind the statue, a cold sea. Accent: the statue's raised lamp.",
  sun: [0.2, 0.25, -0.95], vol: 0.02, tweak: { lit: [1.6, 1.3, 1.0], shade: [0.34, 0.36, 0.58], fog: "#9a98a8", fogNear: 120, fogFar: 900 },
  world: { sat: 0.9, sky: { c: ["#ffc890", "#d89a80", "#7a7890", "#4e5470", "#2e3450"], e: [0, 3, 9, 20, 40] } },
  cam: { look: [0, 12, -2], r: 46, el: 5, az: 10, sweep: 45 }, niko: [-2, 0, 12], nikoDir: [0, -1],
  build: (R) => { happyPose = buildHappiness(R); }, pose: (f) => happyPose?.(f),
};

// ---------------- 45. Five years later: the laptop room ----------------
const buildLaptop = (R: THREE.Group) => {
  const b = new Batch(), X0 = -2.6, X1 = 2.6, Z0 = -2.4, Z1 = 2.4, H = 2.6, r = rng(450);
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: HM.carpet("#4a4a6a"), wall: T("plasterPaint", 2, "#8a8ab0"), ceil: C("#d8d8e8"),
    holes: [{ side: "n", a: 0.8, w: 1.6, y0: 0.9, y1: 2.2, mull: 1 }], skirt: "#ffffff" });
  // outside: a warm LA night (a palm silhouette, far city glow)
  box(b, C("#2a2a50"), -4, 0, Z0 - 6, 6, 10, Z0 - 5.8); mesh(R, new THREE.PlaneGeometry(10, 8), paintTex("laNight", 10, 8, (g, W, Hh) => { const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, "#1a1a4a"); gr.addColorStop(0.7, "#6a3a7a"); gr.addColorStop(1, "#ff8a5a"); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); g.fillStyle = "#1a1020"; g.fillRect(W * 0.6, Hh * 0.2, 6, Hh * 0.8); for (let k = 0; k < 9; k++) { g.save(); g.translate(W * 0.6, Hh * 0.2); g.rotate(-1.4 + k * 0.35); g.fillRect(0, -3, 70, 6); g.restore(); } }), at(1, 3, Z0 - 5.7), false);
  // bed, the desk with the laptop (Niko's page on screen: our own UI), posters, string lights, clothes, a console + controllers, cans
  bed(b, X1 - 0.55, 0.8, 0, T("wool", 0.6, "#3a5a8a"), false, 2.0, 1.0); for (let k = 0; k < 4; k++) put(b, lump(k + 150, 0.25, 0.07, 0.2, 1, 0.4), C(["#c83a3a", "#2a2a2a", "#e8e4dc", "#3a8a5a"][k]), at(-1.5 + r() * 2, 0.02, 0.6 + r()));
  desk(R, b, -1.3, Z0 + 0.45, 0, 1.6, C("#e8e4dc"), false, 61); officeChair(b, -1.2, Z0 + 1.3, Math.PI + 0.3, "#1a1a1e");
  box(b, C("#2a2a30"), -1.6, 0.76, Z0 + 0.3, -0.95, 0.78, Z0 + 0.72); slab(b, C("#2a2a30"), new THREE.Matrix4(), [-1.6, 0.78, Z0 + 0.3], [-0.95, 0.78, Z0 + 0.3], [-1.6, 1.18, Z0 + 0.22], 0.015);
  mesh(R, new THREE.PlaneGeometry(0.6, 0.38), paintTex("bookface", 0.6, 0.38, (g, W, Hh) => { g.fillStyle = "#f2f4f8"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#3a6ad8"; g.fillRect(0, 0, W, 40); g.fillStyle = "#fff"; g.font = "bold 24px Arial"; g.fillText("friendspace", 14, 28);
    g.fillStyle = "#c8a070"; g.fillRect(16, 56, 70, 70); g.fillStyle = "#1a1a2a"; g.font = "bold 26px Arial"; g.fillText("Niko Bellic", 100, 80); g.font = "18px Arial"; g.fillStyle = "#5a5a6a"; g.fillText("Works at Bellic Cab Service", 100, 108);
    g.fillStyle = "#1a1a2a"; g.font = "20px Arial"; g.fillText("Happy birthday, cousin Roman!", 16, 160); g.fillStyle = "#3a6ad8"; g.font = "16px Arial"; g.fillText("Like  -  Comment", 16, 190); }), at(-1.275, 0.98, Z0 + 0.29, 0, -0.2), false).material = new THREE.MeshBasicMaterial({ map: (paintTex("bookface", 0.6, 0.38, () => {}) as THREE.MeshBasicMaterial).map, toneMapped: false });
  lamp(R, -1.27, 1.1, Z0 + 0.7, "#b8d0ff", 0.9, 2.2, 0); // the screen glow
  for (const [x, y, k] of [[-2.0, 1.7, 0], [0.0, 1.8, 1]] as [number, number, number][]) picture(R, b, x, y, Z0 + 0.01, 0, 0.8, 1.1, "teenPoster" + k, (g, W, Hh) => { g.fillStyle = ["#1a1a2a", "#e8402a"][k]; g.fillRect(0, 0, W, Hh); g.fillStyle = ["#ffd23a", "#fff"][k]; g.font = `bold ${W * 0.16}px Impact, Arial`; g.textAlign = "center"; g.fillText(["RAP CITY", "SPEED"][k], W / 2, Hh * 0.5); }, "#1a1a1a");
  for (let k = 0; k < 18; k++) { const u = k / 17, x = X0 + 0.2 + u * (X1 - X0 - 0.4); mesh(R, new THREE.SphereGeometry(0.035, 8, 6), glow("nkString" + (k % 3), ["#ffd27a", "#ff8ac8", "#8ad8ff"][k % 3], 2.4), at(x, H - 0.25 - 0.15 * Math.sin(u * Math.PI * 3) ** 2, Z1 - 0.06), false); }
  lamp(R, 0, H - 0.4, Z1 - 0.4, "#ffc8a0", 0.6, 4, 0);
  crtTV(R, b, X1 - 0.6, -1.6, -Math.PI / 2, "#3a8ad8", true); box(b, C("#1a1a1e"), X1 - 1.4, 0.0, -1.9, X1 - 1.0, 0.08, -1.4);
  for (let k = 0; k < 4; k++) put(b, new THREE.CylinderGeometry(0.033, 0.033, 0.12, 10).translate(0, 0.06, 0), std("nkCan" + (k % 2), { color: ["#c82a2a", "#2a8ac8"][k % 2], metalness: 0.6, roughness: 0.3 }), at(-0.5 + r() * 0.3, 0.76, Z0 + 0.4 + r() * 0.2));
  b.build(R);
};
export const LAPTOP: SetDef = {
  key: "laptop", title: "45. Five years later: Jimmy's laptop", light: "nightin",
  plan: "Twist, a wink: a dark teen room, the laptop's blue glow on the desk, warm string lights, an LA dusk in the window. Accent: the laptop screen with Niko's page.",
  sun: [0.2, 0.4, -0.9], vol: 0, tweak: { lit: [0.75, 0.7, 1.1], shade: [0.26, 0.24, 0.42], lift: [0.05, 0.045, 0.09] }, world: { sat: 1.1 },
  cam: { look: [-1.0, 1.0, -1.2], r: 2.6, el: 18, az: 25, sweep: 40, fov: 56 }, niko: [0.8, 0, -1.6], nikoDir: [-0.6, 1],
  build: buildLaptop,
};
void sofa; void table; void curtains; void books; void bottles; void plant; void mug; void cityBlock; void palm; void tower; void crate; void beam; void terrain; void stars; void chainFence;
import { crtTV } from "./nkit";
