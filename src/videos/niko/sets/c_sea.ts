// C. After the war, the sea (SETS.md 11-16): the prison cell, the smuggling boat in the storm, the shore at first light,
// the Platypus on the open sea, its crew cabin with Roman's emails, and Roman's imagined America.
import * as THREE from "three";
import { Batch, lam } from "../../../engine_bornlore/build";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, room, bed, shelf, desk, officeChair, picture, books, lamp, rng, lump, MAT, ground, terrain,
  sea, sportsCar, paintTex, plant, fire, toonify } from "./nkit";
import { palm } from "./hkit";
import { crate } from "./wkit";
import type { SetDef } from "./types";

// ---------------- 11. The prison cell ----------------
const buildPrison = (R: THREE.Group) => {
  const b = new Batch(), X0 = -1.3, X1 = 1.3, Z0 = -1.9, Z1 = 1.9, H = 2.9;
  const wall = T("plasterPaint", 2, "#c8ccc0"), low = T("plasterPaint", 2, "#7a9a8a");
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("concreteWorn", 2, "#9a9a94"), wall, ceil: T("concreteWorn", 2, "#b0b0aa"),
    holes: [{ side: "n", a: 0.3, w: 0.7, y0: 2.0, y1: 2.55, kind: "gap" }], skip: ["s"] });
  for (const [x0, z0, x1, z1] of [[X0, Z0, X0 + 0.02, Z1], [X1 - 0.02, Z0, X1, Z1], [X0, Z0, X1, Z0 + 0.02]] as [number, number, number, number][]) box(b, low, x0, 0, z0, x1, 1.2, z1);
  for (let x = 0.0; x <= 0.61; x += 0.12) rod(b, MAT.black(), [x, 2.0, Z0 - 0.09], [x, 2.55, Z0 - 0.09], 0.018, 6); // the high window's bars
  // the barred front + a corridor beyond
  for (let x = X0 - 0.15; x <= X1 + 0.15; x += 0.14) rod(b, MAT.black(), [x, 0, Z1 + 0.05], [x, H, Z1 + 0.05], 0.022, 6);
  for (const y of [0.15, 1.1, 2.1, H - 0.08]) box(b, MAT.black(), X0 - 0.2, y - 0.04, Z1 + 0.02, X1 + 0.2, y + 0.04, Z1 + 0.08);
  box(b, T("concreteWorn", 2, "#8a8a84"), -6, -0.25, Z1, 6, 0, Z1 + 2.4); box(b, T("plasterPaint", 2, "#b8c0b8"), -6, 0, Z1 + 2.4, 6, H, Z1 + 2.6); box(b, C("#a8aca4"), -6, H, Z1, 6, H + 0.2, Z1 + 2.6);
  for (const s of [-1, 1]) { box(b, T("plasterPaint", 2, "#c8ccc0"), s > 0 ? X1 : -6, 0, Z1, s > 0 ? 6 : X0, H, Z1 + 0.02); }
  lamp(R, 0, H - 0.1, Z1 + 1.2, "#dfe8d0", 0.6, 4, 0.05);
  // a steel bunk, toilet + sink, a shelf with a book + mug, tally marks scratched on the wall (in the sun patch)
  bed(b, X0 + 0.48, -0.5, 0, T("wool", 0.6, "#5a6a7a"), true, 1.9, 0.8);
  put(b, new THREE.CylinderGeometry(0.2, 0.16, 0.42, 14).translate(0, 0.21, 0), MAT.steel(), at(X1 - 0.3, 0, Z0 + 0.35)); box(b, MAT.steel(), X1 - 0.52, 0.42, Z0 + 0.12, X1 - 0.08, 0.46, Z0 + 0.58);
  box(b, MAT.steel(), X1 - 0.4, 0.82, -0.5, X1 - 0.02, 0.92, -0.05); box(b, C("#6a6a66"), X1 - 0.15, 1.5, 0.3, X1 - 0.02, 1.53, 1.0);
  books(b, X1 - 0.09, 1.53, 0.45, -Math.PI / 2, 3, 4);
  mesh(R, new THREE.PlaneGeometry(1.1, 0.5), paintTex("tally", 1.1, 0.5, (g, W, H2, r) => { g.clearRect(0, 0, W, H2); g.strokeStyle = "rgba(40,40,40,0.75)"; g.lineWidth = 3;
    for (let k = 0; k < 9; k++) { const x0 = 20 + k * 54; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 9, 30 + r() * 4); g.lineTo(x0 + i * 9 + r() * 3, 110 + r() * 6); g.stroke(); } g.beginPath(); g.moveTo(x0 - 5, 95); g.lineTo(x0 + 34, 45); g.stroke(); }
    for (let k = 0; k < 7; k++) { const x0 = 20 + k * 54; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 9, 140); g.lineTo(x0 + i * 9 + r() * 3, 220); g.stroke(); } } }, true), at(X0 + 0.03, 1.35, 0.6, Math.PI / 2), false).material = Object.assign(paintTex("tally", 1.1, 0.5, () => {}, true), { transparent: true });
  b.build(R);
};
export const PRISON: SetDef = {
  key: "prison", title: "11. The European prison cell", light: "interior",
  plan: "Trapped, time passing: one hard pale-yellow sun shaft from the high window across the floor, the rest cool green-grey concrete. Accent: the tally marks in the light.",
  sun: [0.25, 0.62, -0.74], vol: 0.006, tweak: { lit: [2.1, 1.95, 1.5], shade: [0.42, 0.47, 0.5], lift: [0.04, 0.05, 0.06] }, world: { sat: 0.85 },
  cam: { look: [0, 1.2, -1.2], r: 2.5, el: 8, az: 10, sweep: 25, fov: 56 }, niko: [0.5, 0, -1.6], nikoDir: [0.3, 1],
  build: buildPrison,
};

// ---------------- 12. The smuggling boat at night ----------------
/** an old steel trawler: hull (bow + stern rake), a wheelhouse with windows, a mast + boom, railings, a deck lamp */
const trawler = (R: THREE.Object3D, b: Batch) => {
  const g = new THREE.Group(); R.add(g);
  const hull = C("#2e4a5a"), rust = T("rawPlankWall", 1, "#8a4a32"), white = C("#d8d4c8"), sh = new THREE.Shape();
  [[-7, 1.4], [-7.2, 0.4], [-6, -0.9], [5, -0.9], [7.6, 0.6], [8.2, 1.9], [-7, 1.9]].forEach(([a, c], i) => (i ? sh.lineTo(a, c) : sh.moveTo(a, c)));
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.3, bevelSegments: 2 }).translate(0, 0, -2.1).rotateY(-Math.PI / 2);
  const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const z = hp.getZ(i), y = hp.getY(i); const taper = z > 4 ? 1 - (z - 4) / 4.6 : 1; hp.setX(i, hp.getX(i) * Math.max(0.05, taper) * (y < 0 ? 0.75 + 0.25 * (y + 0.9) : 1)); }
  hg.computeVertexNormals(); const hm = new THREE.Mesh(hg, hull); hm.castShadow = hm.receiveShadow = true; g.add(hm);
  const gb = new Batch();
  box(gb, rust, -2.0, 1.6, -6.8, 2.0, 1.66, 6.0); // deck
  box(gb, white, -1.3, 1.66, -4.4, 1.3, 4.0, -1.6); box(gb, C("#3a3a40"), -1.4, 4.0, -4.5, 1.4, 4.15, -1.5);
  for (const x of [-0.8, 0, 0.8]) box(gb, glow("nkWheelLit", "#ffb860", 1.1), x - 0.32, 2.9, -1.62, x + 0.32, 3.6, -1.58);
  for (const s of [-1, 1]) box(gb, glow("nkWheelLit", "#ffb860", 1.1), s * 1.31 - 0.02, 2.9, -3.6, s * 1.31 + 0.02, 3.6, -2.4);
  rod(gb, MAT.black(), [0, 4.15, -3], [0, 9.5, -3], 0.07, 8); beam(gb, MAT.black(), [0, 6.5, -3], [0, 4.5, 3.5], 0.08);
  for (const s of [-1, 1]) { for (let z = -6.4; z <= 5.5; z += 1.2) rod(gb, MAT.steel(), [s * 1.9, 1.66, z], [s * 1.9, 2.5, z], 0.025, 5); rod(gb, MAT.steel(), [s * 1.9, 2.5, -6.5], [s * 1.9, 2.5, 5.8], 0.03, 5); }
  crate(gb, 0.6, 1.66, 2.0, 0.3, 1.2, 0.6, 0.7); crate(gb, -0.8, 1.66, 3.2, -0.2, 1.0, 0.5, 0.6); put(gb, lump(5, 0.9, 0.35, 1.2, 2, 0.2), T("herring", 0.8, "#5a6a5a"), at(-0.4, 1.66, 0.6)); // tarp + nets
  gb.build(g);
  // the swinging deck lamp (accent) + the wheelhouse glow
  const lampG = new THREE.Group(); lampG.position.set(0, 4.5, -1.3); g.add(lampG);
  const lm = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), glow("nkStormLamp", "#ffd080", 3.5)); lm.position.y = -0.4; lampG.add(lm);
  const L = new THREE.PointLight("#ffb050", 2.2, 9, 2); L.position.y = -0.45; lampG.add(L);
  lamp(g, 0, 3.0, -3.0, "#ffb860", 1.2, 5, 0);
  return { g, lampG };
};
const buildBoat = (R: THREE.Group) => {
  const S = sea(R, { col: "#14305a", crest: "#9ab8e8", amp: 1.1, len: 14, speed: 1.6, size: 120, seg: 120 });
  const { g, lampG } = trawler(R, new Batch());
  // rain streaks: thin additive lines around the boat
  const rain = new THREE.Group(); R.add(rain); const r = rng(5);
  for (let k = 0; k < 600; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.015, 0.9), glow("nkRain", "#9ab0d8", 0.6, 0.35, true)); m.position.set((r() - 0.5) * 40, r() * 16, (r() - 0.5) * 40); m.rotation.z = 0.25; rain.add(m); }
  // a far dark coastline with two tiny lights (Italy)
  const cb = new Batch(); terrain(cb, C("#1a2440"), -400, -520, 400, -380, 40, 3); cb.build(R);
  for (const x of [-60, 40]) mesh(R, new THREE.SphereGeometry(0.8, 8, 6), glow("nkCoastLight", "#ffd090", 2), at(x, 8, -390), false);
  return (f: number) => { S.pose(f); const t = f / 30; g.position.y = S.hAt(0, 0, f) - 0.2; g.rotation.set(0.07 * Math.sin(t * 1.3) + 0.04, 0, 0.16 + 0.1 * Math.sin(t * 1.1)); // listing to starboard
    lampG.rotation.z = 0.35 * Math.sin(t * 2.2); lampG.rotation.x = 0.2 * Math.sin(t * 1.7); rain.position.y = -((f * 0.5) % 16); };
};
let boatPose: ((f: number) => void) | null = null;
export const BOAT: SetDef = {
  key: "smuggle_boat", title: "12. The smuggling boat (night storm)", light: "night",
  plan: "Panic: a deep blue-black sea with white crests, one swinging warm wheelhouse lamp, a lightning-blue rim. Accent: the lamp.",
  sun: [-0.5, 0.45, -0.74], vol: 0, tweak: { lit: [0.75, 0.85, 1.5], shade: [0.2, 0.22, 0.46], fog: "#1a2a50", fogNear: 25, fogFar: 260 },
  world: { sky: { c: ["#2a3a62", "#1e2c52", "#162244", "#0e1838", "#080e26"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [0, 2.6, -1], r: 17, el: 12, az: 50, sweep: 50 }, niko: [0.4, 1.9, 1.2], nikoDir: [0.3, 1],
  build: (R) => { boatPose = buildBoat(R); }, pose: (f) => boatPose?.(f),
};

// ---------------- 13. The shore at first light ----------------
const buildShore = (R: THREE.Group) => {
  const b = new Batch(), r = rng(13);
  const S = sea(R, { col: "#3a5288", crest: "#e8c8d8", amp: 0.18, len: 9, speed: 0.6, size: 80, seg: 70, cz: -40, y: -0.2 });
  terrain(b, T("rocks", 4, "#7a7088"), -60, -8, 60, 40, 1.2, 3, (_x, z) => Math.min(1, (z + 8) / 10));
  put(b, new THREE.PlaneGeometry(120, 10).rotateX(-Math.PI / 2 + 0.06).translate(0, -0.1, -10), T("rocks", 2, "#8a8090")); // the pebble shelf into the water
  for (let k = 0; k < 40; k++) put(b, lump(k, 0.4 + r() * 1.4, 0.3 + r() * 0.9, 0.4 + r() * 1.2, 2, 0.4), T("rock3", 2, r() < 0.5 ? "#6a6880" : "#7a7488"), at(-30 + r() * 60, -0.1, -12 + r() * 20));
  for (let k = 0; k < 8; k++) put(b, lump(80 + k, 6 + r() * 6, 8 + r() * 10, 6 + r() * 5, 2, 0.3), T("rock3", 6, "#5a5a74"), at(-60 + k * 16, 0, 22 + r() * 10)); // the cliff behind
  // wreck debris washed up: planks, a crate, a rope coil, an orange float (the only warm colour bar the sky)
  for (let k = 0; k < 9; k++) put(b, new THREE.BoxGeometry(0.15, 0.05, 1.4 + r() * 1.5).rotateY(r() * 3), T("brownPlanks", 0.6, "#8a7058"), at(-4 + r() * 8, 0.05, -6 + r() * 4));
  crate(b, 1.8, 0, -4.5, 0.7, 0.9, 0.45, 0.5); put(b, new THREE.TorusGeometry(0.22, 0.06, 6, 16).rotateX(Math.PI / 2), C("#c8b890"), at(-1.6, 0.06, -3.8));
  put(b, new THREE.SphereGeometry(0.28, 14, 10), C("#ff7a2a"), at(-2.8, 0.2, -6.4));
  b.build(R);
  return S.pose;
};
let shorePose: ((f: number) => void) | null = null;
export const SHORE: SetDef = {
  key: "shore", title: "13. The shore at first light", light: "golden",
  plan: "Survival, alone: blue-violet rocks, a thin pink-orange band on the horizon, calm water glints. Accent: the first light.",
  sun: [0.1, 0.04, -1], vol: 0.004, tweak: { lit: [1.3, 1.05, 1.05], shade: [0.42, 0.42, 0.7], fog: "#c8a8c0", fogNear: 120, fogFar: 900, sunI: 3.0 },
  world: { sky: { c: ["#ffb89a", "#f0a0a8", "#a898c8", "#6a78b8", "#34488e"], e: [0, 3, 8, 18, 40] } },
  cam: { look: [0, 0.8, -6], r: 9, el: 8, az: 10, sweep: 40 }, niko: [0.6, 0.05, -5.2], nikoDir: [0, -1],
  build: (R) => { shorePose = buildShore(R); }, pose: (f) => shorePose?.(f),
};

// ---------------- 14. The Platypus on the open sea ----------------
/** our own cargo ship: a long hull (raked bow, transom), the deck with container stacks, a white bridge house aft, a funnel,
 *  two deck cranes, railings, and the name on the bow. Bow = +z. */
export const platypus = (R: THREE.Object3D, night = false) => {
  const g = new THREE.Group(); R.add(g); const b = new Batch();
  const hullM = C("#24365a"), red = C("#9a3a2e"), deck = T("concreteWorn", 2, "#8a8a7e"), white = C("#e8e6de"), L = 60, W = 11, D = 7;
  const sh = new THREE.Shape(); [[-L / 2, D], [-L / 2, 1.0], [-L / 2 + 2, -1.2], [L / 2 - 8, -1.2], [L / 2, D + 0.6], [-L / 2, D]].forEach(([a, c], i) => (i ? sh.lineTo(a, c) : sh.moveTo(a, c)));
  const hg = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2).rotateY(-Math.PI / 2);
  const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const z = hp.getZ(i); const t = z > L / 2 - 14 ? 1 - ((z - (L / 2 - 14)) / 14) ** 1.6 : 1; hp.setX(i, hp.getX(i) * Math.max(0.04, t)); }
  hg.computeVertexNormals(); const hm = new THREE.Mesh(hg, hullM); hm.castShadow = hm.receiveShadow = true; g.add(hm);
  const bt = new THREE.Mesh(hg.clone().scale(1.003, 1, 1.0), red); bt.scale.set(1.01, 0.32, 1.0); bt.position.y = -0.85; g.add(bt); // red antifouling below the waterline
  box(b, deck, -W / 2 + 0.3, D - 0.05, -L / 2 + 0.5, W / 2 - 0.3, D, L / 2 - 10);
  // containers: stacks of 2-3, ribbed (corrugated), our own colours, no logos
  const cols = ["#b85a2e", "#2e6a8a", "#c8a03a", "#5a7a4a", "#8a2e2e", "#3a4a7a", "#d8d2c4"], r = rng(14);
  for (let row = 0; row < 5; row++) for (let col = -1; col <= 1; col++) { const n = 1 + Math.floor(r() * 3), z = -8 + row * 6.4, x = col * 2.6;
    for (let k = 0; k < n; k++) { const c = cols[Math.floor(r() * cols.length)]; box(b, T("corr2", 1.2, c), x - 1.2, D + k * 2.6, z - 3.0, x + 1.2, D + 2.55 + k * 2.6, z + 3.0); } }
  // the bridge house (aft), its windows, the funnel, the name board on the bow
  box(b, white, -W / 2 + 0.6, D, -L / 2 + 1, W / 2 - 0.6, D + 11, -L / 2 + 9); box(b, white, -W / 2 - 0.4, D + 9, -L / 2 + 6.5, W / 2 + 0.4, D + 9.4, -L / 2 + 9.6);
  for (let fl = 0; fl < 4; fl++) for (let k = -3; k <= 3; k++) box(b, night ? glow("nkShipWin", "#ffd090", 1.1) : C("#2e3a4a"), k * 1.3 - 0.4, D + 1.2 + fl * 2.5, -L / 2 + 9.0, k * 1.3 + 0.4, D + 2.2 + fl * 2.5, -L / 2 + 9.05);
  box(b, red, -1.2, D + 11, -L / 2 + 2.5, 1.2, D + 15, -L / 2 + 5); box(b, C("#2a2a2e"), -1.25, D + 14.2, -L / 2 + 2.45, 1.25, D + 15, -L / 2 + 5.05);
  for (const z of [-2, 12]) { rod(b, C("#c8a03a"), [W / 2 - 1, D, z], [W / 2 - 1, D + 9, z], 0.35, 10); beam(b, C("#c8a03a"), [W / 2 - 1, D + 8.5, z], [-W / 2 + 2, D + 4, z + 5], 0.3); }
  for (const s of [-1, 1]) { for (let z = -L / 2 + 1; z < L / 2 - 10; z += 1.6) rod(b, white, [s * (W / 2 - 0.2), D, z], [s * (W / 2 - 0.2), D + 1.1, z], 0.03, 5); rod(b, white, [s * (W / 2 - 0.2), D + 1.1, -L / 2 + 1], [s * (W / 2 - 0.2), D + 1.1, L / 2 - 10.5], 0.04, 5); }
  b.build(g);
  for (const s of [-1, 1]) { const nb = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), paintTex("platypusName", 7, 1.2, (gg, W2, H2) => { gg.clearRect(0, 0, W2, H2); gg.fillStyle = "#f2f0e8"; gg.font = `bold ${H2 * 0.78}px Arial`; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("PLATYPUS", W2 / 2, H2 / 2 + 3); }));
    (nb.material as THREE.MeshBasicMaterial).transparent = true; nb.position.set(s * (W / 2 * 0.62 + 0.02), D - 1.4, L / 2 - 11.5); nb.rotation.y = s * Math.PI / 2 + s * 0.3; g.add(nb); }
  return g;
};
const buildDeck = (R: THREE.Group) => {
  const S = sea(R, { col: "#2a62a8", crest: "#e8f2ff", amp: 0.5, len: 18, speed: 0.8, size: 160, seg: 110 });
  const g = platypus(R); g.position.y = -0.4;
  return (f: number) => { S.pose(f); const t = f / 30; g.rotation.set(0.012 * Math.sin(t * 0.7), 0, 0.02 * Math.sin(t * 0.5)); };
};
let deckPose: ((f: number) => void) | null = null;
export const DECK: SetDef = {
  key: "platypus_deck", title: "14. The Platypus at sea", light: "day",
  plan: "Long, lonely: a bright sea day, navy hull, rust-orange + teal containers, a white bridge, an open blue horizon. Accent: the ship's name board.",
  sun: [0.5, 0.62, 0.6], vol: 0, tweak: { fogNear: 200, fogFar: 1600 },
  cam: { look: [0, 8.5, -4], r: 30, el: 14, az: 40, sweep: 60 }, niko: [3.8, 6.6, -18.5], nikoDir: [0, 1],
  build: (R) => { deckPose = buildDeck(R); }, pose: (f) => deckPose?.(f),
};

// ---------------- 15. The Platypus crew cabin ----------------
const buildCabin = (R: THREE.Group) => {
  const b = new Batch(), X0 = -1.5, X1 = 1.5, Z0 = -1.7, Z1 = 1.7, H = 2.3, steel = T("plasterPaint", 2, "#c8c4b4");
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("herring", 1, "#6a5a4a"), wall: steel, ceil: C("#d8d4c8"), skirt: "#5a5a5a" });
  for (let x = X0; x < X1; x += 0.5) box(b, C("#a8a494"), x, 0, Z0, x + 0.03, H, Z0 + 0.03); // rivet seams
  // the porthole: a ring + a night-sea disc
  put(b, new THREE.TorusGeometry(0.24, 0.05, 10, 24), MAT.chrome(), at(X0 + 0.02, 1.55, -0.6, Math.PI / 2));
  mesh(R, new THREE.CircleGeometry(0.24, 24), paintTex("porthole", 1, 1, (g, W, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, "#1a2a5a"); gr.addColorStop(0.55, "#2a3e78"); gr.addColorStop(0.56, "#0e1a3a"); gr.addColorStop(1, "#0a1430"); g.fillStyle = gr; g.fillRect(0, 0, W, H2); g.fillStyle = "#e8eeff"; g.beginPath(); g.arc(W * 0.7, H2 * 0.25, 10, 0, 6.3); g.fill(); }), at(X0 + 0.01, 1.55, -0.6, Math.PI / 2), false);
  bed(b, X1 - 0.45, 0.55, 0, T("wool", 0.6, "#4a5a7a"), false, 1.9, 0.8);
  desk(R, b, -0.3, Z0 + 0.42, 0, 1.6, T("cherry", 1, "#8a6a4e"), true, 5); officeChair(b, 0.75, -0.95, Math.PI - 0.9, "#3a3a44");
  // the old computer: beige CRT monitor with Roman's email on screen (glow), keyboard
  const mon = std("nkBeige", { color: "#d8d0bc", roughness: 0.5 }); box(b, mon, -0.65, 0.76, Z0 + 0.15, -0.05, 1.28, Z0 + 0.55); box(b, mon, -0.55, 0.76, Z0 + 0.08, -0.15, 1.18, Z0 + 0.15); box(b, mon, -0.6, 0.76, Z0 + 0.55, -0.1, 0.79, Z0 + 0.72);
  mesh(R, new THREE.PlaneGeometry(0.5, 0.38), paintTex("email", 0.5, 0.38, (g, W, H2) => { g.fillStyle = "#e8eef8"; g.fillRect(0, 0, W, H2); g.fillStyle = "#3a5a9a"; g.fillRect(0, 0, W, 34); g.fillStyle = "#fff"; g.font = "bold 22px Arial"; g.fillText("Inbox", 12, 24);
    g.fillStyle = "#1a1a2a"; g.font = "bold 22px Arial"; g.fillText("From: Roman", 14, 70); g.font = "20px Arial"; ["Cousin! Come to America!", "Mansions. Sports cars.", "Beautiful women.", "Come join me, cousin!"].forEach((l, i) => g.fillText(l, 14, 110 + i * 30)); }), at(-0.35, 1.02, Z0 + 0.556), false).material = Object.assign(new THREE.MeshBasicMaterial({ map: (paintTex("email", 0.5, 0.38, () => {}) as THREE.MeshBasicMaterial).map, toneMapped: false }), {});
  lamp(R, -0.35, 1.0, Z0 + 0.8, "#b8d0ff", 0.5, 1.8, 0); // the screen's glow on the face spot
  // photos pinned over the desk, a locker, the orange life vest, a hanging jacket
  for (let k = 0; k < 3; k++) picture(R, b, 0.2 + k * 0.32, 1.6 + (k % 2) * 0.12, Z0 + 0.01, 0, 0.22, 0.16, "cabinPhoto" + k, (g, W, H2) => { g.fillStyle = ["#c8a878", "#88a8c8", "#a8c888"][k]; g.fillRect(0, 0, W, H2); g.fillStyle = "#5a4a3a"; g.beginPath(); g.arc(W / 2, H2 * 0.45, H2 * 0.22, 0, 6.3); g.fill(); }, "#f2f0ea");
  box(b, C("#7a8a9a"), X1 - 0.55, 0, Z0, X1, 2.0, Z0 + 0.5); for (let y = 1.5; y < 1.9; y += 0.06) box(b, C("#5a6a7a"), X1 - 0.5, y, Z0 + 0.5, X1 - 0.08, y + 0.02, Z0 + 0.52);
  put(b, new THREE.BoxGeometry(0.42, 0.55, 0.14), C("#ff7a2a"), at(X0 + 0.1, 1.35, 1.0, Math.PI / 2));
  b.build(R);
};
export const CABIN: SetDef = {
  key: "platypus_cabin", title: "15. The Platypus crew cabin", light: "nightin",
  plan: "Homesick, hope: a cold blue porthole, a warm desk lamp + the screen's glow where the face will be. Accent: the screen with Roman's email.",
  sun: [-0.9, 0.4, -0.1], vol: 0, tweak: { lit: [0.8, 0.88, 1.3], shade: [0.26, 0.27, 0.42], lift: [0.05, 0.05, 0.09] },
  cam: { look: [-0.3, 1.1, -0.9], r: 2.4, el: 10, az: 15, sweep: 40, fov: 56 }, niko: [0.95, 0, -1.3], nikoDir: [-0.4, 1],
  build: buildCabin,
};

// ---------------- 16. Roman's imagined America ----------------
const buildDream = (R: THREE.Group) => {
  const b = new Batch(), r = rng(16);
  ground(b, G("#f4ffd8", 4), -80, -80, 80, 80);
  box(b, T("brickFloor", 1.2, "#f2dcc8"), -12, 0, -6, 12, 0.08, 10); // the terrace
  // the pool (turquoise, glinting) with a white coping
  box(b, C("#f8f6f0"), -7, 0.08, 1, 5, 0.18, 7); mesh(R, new THREE.PlaneGeometry(11.4, 5.4).rotateX(-Math.PI / 2), std("nkPool", { color: "#3ad0d8", roughness: 0.05, metalness: 0.3, emissive: "#0a6a78", emissiveIntensity: 0.6 }), at(-1, 0.16, 4), false);
  // the mansion: two white storeys, columns, big windows, a flat roof with a gold trim
  const wall = T("plasterPaint", 2, "#fbf2e6"), gold = std("nkGold", { color: "#e8c050", metalness: 0.85, roughness: 0.25 });
  box(b, wall, -14, 0, -22, 14, 8, -8); box(b, C("#fffaf0"), -14.5, 8, -22.5, 14.5, 8.6, -7.5); box(b, gold, -14.6, 8.6, -7.6, 14.6, 8.8, -7.4);
  for (let k = -5; k <= 5; k++) { put(b, new THREE.CylinderGeometry(0.32, 0.38, 7.6, 18).translate(0, 3.8, 0), C("#ffffff"), at(k * 2.6, 0, -6.4)); }
  box(b, C("#fffaf0"), -14.5, 7.6, -7, 14.5, 8.0, -5.8);
  for (let fl = 0; fl < 2; fl++) for (let k = -4; k <= 4; k++) box(b, std("nkMansionGlass", { color: "#5aa0d0", metalness: 0.6, roughness: 0.05 }), k * 2.9 - 1.0, 0.6 + fl * 4, -8.02, k * 2.9 + 1.0, 3.4 + fl * 4, -7.98);
  // palms, lounge chairs + umbrellas, the two sports cars on the drive (the accent)
  for (let k = 0; k < 8; k++) palm(R, b, -20 + k * 5.5 + r() * 1.5, k % 2 ? 9 + r() * 4 : -4 + r() * 2, 8 + r() * 4, 300 + k);
  for (let k = 0; k < 4; k++) { box(b, C("#ffffff"), -6 + k * 2.6, 0.08, -2.6, -5.2 + k * 2.6, 0.5, -0.8); rod(b, C("#ffffff"), [-4.6 + k * 2.6, 0, -1.7], [-4.6 + k * 2.6, 2.4, -1.7], 0.03, 6); put(b, new THREE.ConeGeometry(1.2, 0.5, 12, 1, true).translate(0, 2.5, 0), lam("nkUmbrella" + k, () => ({ color: ["#ff5a7a", "#ffd23a", "#3ab0ff", "#ff8a3a"][k], side: THREE.DoubleSide })), at(-4.6 + k * 2.6, 0, -1.7)); }
  const c1 = toonify(sportsCar("#e8221e")); c1.position.set(9.5, 0.08, 3); c1.rotation.y = -0.5; R.add(c1);
  const c2 = toonify(sportsCar("#ffcc1a")); c2.position.set(12.5, 0.08, 6.5); c2.rotation.y = -0.7; R.add(c2);
  plant(b, -9, 0.08, -5, 2.2, "#e8d0b0"); plant(b, 8, 0.08, -5, 2.2, "#e8d0b0");
  // a gold fountain in front
  put(b, new THREE.CylinderGeometry(1.6, 1.8, 0.6, 24).translate(0, 0.3, 0), C("#ffffff"), at(0, 0, -3.6)); put(b, new THREE.CylinderGeometry(0.2, 0.3, 1.8, 12).translate(0, 1.2, 0), gold, at(0, 0, -3.6)); put(b, new THREE.SphereGeometry(0.45, 16, 12), gold, at(0, 2.2, -3.6));
  b.build(R);
};
export const DREAM: SetDef = {
  key: "roman_dream", title: "16. Roman's imagined America", light: "golden",
  plan: "Fantasy, oversold: an oversaturated warm sun, a candy-pastel mansion, a turquoise pool, red + yellow cars, cream clouds. Accent: the cars.",
  sun: [0.55, 0.42, 0.72], vol: 0.004, tweak: { lit: [1.8, 1.55, 1.25], shade: [0.62, 0.52, 0.86], fog: "#ffd2b8", fogNear: 160, fogFar: 900, sunI: 6 },
  world: { sat: 1.3, sky: { c: ["#ffd8a8", "#ffbcb0", "#f0a8d0", "#a8a0f0", "#5a8af0"], e: [0, 5, 12, 22, 45] } },
  cam: { look: [2, 2.6, -2], r: 20, el: 9, az: 35, sweep: 45 }, niko: [6.5, 0.08, 4.5], nikoDir: [-0.3, 1],
  build: buildDream,
};
void fire; void shelf;
