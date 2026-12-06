// G. The city jobs (SETS.md 32-37): Playboy X's penthouse, the McReary home, the bank street, the subway, the kidnap
// warehouse, Roman's penthouse. Original builds, made-up names, no logos.
import * as THREE from "three";
import { Batch, lam } from "../../../engine_bornlore/build";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, room, sofa, armchair, table, chair, desk, officeChair, shelf, picture, rug, curtains, books,
  lamp, rng, lump, MAT, ground, cityBlock, carton, bottles, plant, mug, paintTex, doorLeaf, toonify, copCar, sedan, counter, crtTV, woodStove } from "./nkit";
import { HM, streetLamp, trafficSignal, hydrant, newsBoxes, lanePaint, zebra, tower, neon } from "./hkit";
import { crate, drum } from "./wkit";
import { skyline, taxi } from "./d_liberty";
import type { SetDef } from "./types";

/** a glass wall with thin mullions (penthouses) on side z = zw, from x0 to x1 */
const glassWall = (R: THREE.Object3D, b: Batch, x0: number, x1: number, zw: number, h: number, mull = "#2a2a30") => {
  for (let x = x0; x <= x1 + 1e-3; x += 1.5) box(b, C(mull), x - 0.04, 0, zw - 0.04, x + 0.04, h, zw + 0.04);
  box(b, C(mull), x0, h - 0.08, zw - 0.05, x1, h, zw + 0.05); box(b, C(mull), x0, 0, zw - 0.05, x1, 0.08, zw + 0.05);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h), std("nkPentGlass", { color: "#a8c8e0", transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.3, depthWrite: false })); g.position.set((x0 + x1) / 2, h / 2, zw); g.castShadow = false; R.add(g);
};

// ---------------- 32. Playboy X's penthouse (night) ----------------
const buildPlayboy = (R: THREE.Group) => {
  const b = new Batch(), X0 = -6, X1 = 6, Z0 = -5, Z1 = 4, H = 3.6;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("woodFloor", 1.6, "#3a2e2a"), wall: T("plasterPaint", 2, "#e8e4dc"), ceil: C("#1e1c24"), skip: ["n"] });
  glassWall(R, b, X0, X1, Z0, H); box(b, C("#2a2a30"), X0 - 2, -0.25, Z0 - 4, X1 + 2, 0, Z0); // the terrace outside
  for (let x = X0; x < X1; x += 0.5) rod(b, MAT.chrome(), [x, 0, Z0 - 3.8], [x, 1.05, Z0 - 3.8], 0.015, 5); rod(b, MAT.chrome(), [X0 - 2, 1.05, Z0 - 3.8], [X1 + 2, 1.05, Z0 - 3.8], 0.03, 6);
  // white sofas round a low table, a bar with stools, cove lights along the ceiling, a big painting, a gold record wall
  sofa(b, -1.5, -1.2, Math.PI / 2 + Math.PI, 2.6, C("#f2f0ea")); sofa(b, 0.6, 0.4, Math.PI, 3.0, C("#f2f0ea")); table(b, -0.2, -1.2, 0, 1.6, 0.9, 0.38, C("#1a1a1e"));
  bottles(b, -0.2, 0.38, -1.2, 3, 33, 0.4, ["#d8b860", "#d8e0e0", "#2a5a3a"]);
  counter(b, 3, 2.8, 5.8, Math.PI, C("#1e1c22"), C("#e8e4dc"), -1); for (let k = 0; k < 3; k++) { put(b, new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16).translate(0, 0.78, 0), C("#e8e4dc"), at(3.5 + k * 0.8, 0, 2.0)); rod(b, MAT.chrome(), [3.5 + k * 0.8, 0, 2.0], [3.5 + k * 0.8, 0.78, 2.0], 0.025, 6); }
  bottles(b, 4.4, 0.9, 3.1, 8, 34, 2.4, ["#d8b860", "#d8e0e0", "#8a2a2a"]);
  for (const z of [Z0 + 0.2, Z1 - 0.2]) box(b, glow("nkCove", "#ffb870", 1.4), X0, H - 0.12, z - 0.04, X1, H - 0.06, z + 0.04);
  for (let k = 0; k < 6; k++) put(b, new THREE.CylinderGeometry(0.22, 0.22, 0.01, 24).rotateX(Math.PI / 2), std("nkGoldRec", { color: "#e8c050", metalness: 0.85, roughness: 0.2 }), at(X0 + 0.02, 1.4 + (k % 2) * 0.6, -2 + Math.floor(k / 2) * 0.7, Math.PI / 2));
  picture(R, b, X1 - 0.01, 1.8, -1, -Math.PI / 2, 2.2, 1.4, "pbArt", (g, W, Hh) => { const gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, "#ff3a8a"); gr.addColorStop(1, "#3a4aff"); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); g.fillStyle = "#fff"; g.font = `bold ${Hh * 0.4}px Arial`; g.textAlign = "center"; g.fillText("X", W / 2, Hh * 0.65); }, "#e8c050");
  plant(b, X0 + 0.5, 0, Z1 - 0.6, 2.4, "#1a1a1e"); rug(R, -0.4, -0.4, 0, 4, 3, "pb", "#e8e4dc", "#c8a050", "#1a1a1e");
  lamp(R, -0.5, 2.4, -0.5, "#ffc890", 1.0, 7, 0); lamp(R, 4.4, 2.2, 2.6, "#ffb870", 0.8, 4, 0);
  skyline(R, b, -260, true);
  b.build(R);
};
export const PLAYBOY: SetDef = {
  key: "playboy_pent", title: "32. Playboy X's penthouse", light: "nightin",
  plan: "Rich, a cold choice: the deep blue city night through the glass wall, warm cove lights, white furniture. Accent: the city lights.",
  sun: [0.2, 0.5, -0.84], vol: 0, tweak: { lit: [0.7, 0.78, 1.2], shade: [0.26, 0.26, 0.42], lift: [0.05, 0.05, 0.09], fog: "#18264a", fogNear: 200, fogFar: 1200 },
  world: { sky: { c: ["#3a4a8a", "#2a3a78", "#1e2c62", "#142050", "#0a1236"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [-0.4, 1.3, -2.2], r: 5.5, el: 8, az: 10, sweep: 40, fov: 56 }, niko: [1.2, 0, -3.6], nikoDir: [-0.3, 1],
  build: buildPlayboy,
};

// ---------------- 33. The McReary family home ----------------
const buildMcReary = (R: THREE.Group) => {
  const b = new Batch(), X0 = -3.6, X1 = 3.6, Z0 = -3, Z1 = 3, H = 2.7;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("oldfloor", 1.5, "#9a6a4a"), wall: { n: T("wallpaper", 1.4, "#e8dcc0"), e: T("plasterPaint", 2, "#e8dcc0"), w: T("wallpaper", 1.4, "#e8dcc0"), s: T("plasterPaint", 2, "#e8dcc0") }, ceil: C("#f2ece0"),
    holes: [{ side: "e", a: -0.6, w: 1.4, y0: 0.9, y1: 2.2, mull: 2 }, { side: "s", a: -2.4, w: 0.9, y0: 0, y1: 2.05, kind: "door" }], skirt: "#3a5a3a", cornice: "#f2ece0" });
  for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0 + 0.03], [X0, Z0, X0 + 0.03, Z1]] as [number, number, number, number][]) box(b, T("panel", 1.2, "#3a5a3a"), x0, 0, z0, x1, 0.95, z1); // green wainscot
  // the fireplace + mantel with family photos + a crucifix over it; armchairs, the family sofa, a dining table, a sideboard
  box(b, T("rock3", 1, "#a8a090"), -1.0, 0, Z0, 1.0, 1.2, Z0 + 0.45); box(b, C("#2a2020"), -0.5, 0, Z0 + 0.3, 0.5, 0.75, Z0 + 0.46); box(b, T("cherry", 1, "#5a2a1e"), -1.15, 1.2, Z0, 1.15, 1.28, Z0 + 0.55);
  for (let k = 0; k < 5; k++) picture(R, b, -0.9 + k * 0.45, 1.42, Z0 + 0.35, 0, 0.26, 0.2, "mcrPhoto" + k, (g, W, Hh) => { g.fillStyle = ["#c8a878", "#b8c8d8", "#c8d8b8", "#d8c0a8", "#c0c0c8"][k]; g.fillRect(0, 0, W, Hh); g.fillStyle = "#5a4030"; for (let q = 0; q < 2 + (k % 3); q++) { g.beginPath(); g.arc(W * (0.25 + q * 0.25), Hh * 0.4, Hh * 0.13, 0, 6.3); g.fill(); g.fillRect(W * (0.25 + q * 0.25) - Hh * 0.12, Hh * 0.52, Hh * 0.24, Hh * 0.5); } }, "#c8a050");
  box(b, C("#4a3020"), -0.03, 1.75, Z0 + 0.01, 0.03, 2.25, Z0 + 0.04); box(b, C("#4a3020"), -0.13, 2.05, Z0 + 0.01, 0.13, 2.1, Z0 + 0.04);
  const fp = new THREE.Vector3(0, 0.25, Z0 + 0.35); lamp(R, fp.x, fp.y, fp.z, "#ff9a40", 1.2, 3.5, 0); mesh(R, new THREE.PlaneGeometry(0.7, 0.4), glow("nkHearth", "#ff8a2a", 1.8), at(0, 0.3, Z0 + 0.31), false);
  armchair(b, -1.8, -1.6, 0.5, T("velvet", 0.5, "#6a1e24")); armchair(b, 1.8, -1.6, -0.5, T("velvet", 0.5, "#2a4a2a")); sofa(b, 0, 0.4, Math.PI, 2.2, T("jacquard", 0.5, "#6a3a2a"));
  table(b, -1.2, 1.9, 0, 1.6, 0.9, 0.76, T("cherry", 1, "#6a3a24"), T("satin", 0.6, "#f2ece0")); for (const s of [-1, 1]) chair(b, -1.2 + s * 0.5, 2.5, Math.PI, "#5a3a24");
  shelf(b, X1 - 0.25, 1.6, -Math.PI / 2, 1.4, 1.0, 0.45, T("cherry", 1, "#5a2a1e"), true, 21); mug(b, -1.0, 0.77, 1.8, "#3a6a3a"); plate(b, -1.5, 0.77, 1.9);
  curtains(b, X1 - 0.25, 0.9, 2.3, -0.6, -Math.PI / 2, 1.4, T("velvet", 0.5, "#3a5a3a")); rug(R, 0, -0.6, 0, 2.6, 1.8, "mcr", "#6a1e24", "#c8a050", "#2a4a2a");
  lamp(R, 0, 2.3, 0, "#ffd8a0", 0.7, 6, 0);
  b.build(R);
};
import { plate } from "./nkit";
export const MCREARY: SetDef = {
  key: "mcreary_house", title: "33. The McReary family home", light: "interior",
  plan: "Family, warmth: soft warm daylight through the side window, cream walls, green + oxblood, a fire in the hearth. Accent: Kate's spot by the window.",
  sun: [0.85, 0.42, 0.3], vol: 0.003, tweak: { lit: [2.1, 1.85, 1.45], shade: [0.6, 0.5, 0.5], lift: [0.06, 0.05, 0.05] },
  cam: { look: [0, 1.1, -1.2], r: 3.6, el: 12, az: -15, sweep: 45, fov: 56 }, niko: [2.6, 0, -0.6], nikoDir: [-1, 0.3],
  build: buildMcReary,
};

// ---------------- 34. The Bank of Liberty street ----------------
const buildBank = (R: THREE.Group) => {
  const b = new Batch(), r = rng(340), granite = HM.granite("#c4c0b8");
  ground(b, T("asphalt2", 6, "#8a8a8e"), -60, -8, 60, 8); for (const s of [-1, 1]) { box(b, HM.walk(), -60, 0, s > 0 ? 8 : -16, 60, 0.15, s > 0 ? 14 : -8); box(b, HM.kerb(), -60, 0, s > 0 ? 7.9 : -8.1, 60, 0.16, s > 0 ? 8.1 : -7.9); }
  lanePaint(R, -60, 60, [-0.1, 0.1], false, "#e8c84a"); lanePaint(R, -60, 60, [-4, 4], true, "#e8e6e0"); zebra(R, 18, -7.5, 7.5);
  // the bank: a granite temple front (steps, 6 columns, an entablature + pediment with our own crest), bronze doors (accent)
  box(b, granite, -14, 0, -40, 14, 22, -18); for (let k = 0; k < 6; k++) box(b, granite, -13.5 + k * 0.1, 0, -16 - k * 0.35, 13.5 - k * 0.1, 0.18 + k * 0.18, -15.65 - k * 0.35);
  box(b, granite, -12, 1.1, -18, 12, 1.4, -16); for (let k = 0; k < 6; k++) { const x = -9 + k * 3.6; put(b, new THREE.CylinderGeometry(0.62, 0.7, 9, 20).translate(0, 5.9, 0), granite, at(x, 0, -17)); box(b, granite, x - 0.85, 1.4, -17.85, x + 0.85, 1.7, -16.15); box(b, granite, x - 0.85, 10.3, -17.85, x + 0.85, 10.7, -16.15); }
  box(b, granite, -12, 10.7, -18.2, 12, 12.4, -16); const ped = new THREE.Shape([new THREE.Vector2(-12.4, 0), new THREE.Vector2(12.4, 0), new THREE.Vector2(0, 3.2)]); put(b, new THREE.ExtrudeGeometry(ped, { depth: 2.2, bevelEnabled: false }).translate(0, 12.4, -18.2), granite);
  mesh(R, new THREE.PlaneGeometry(9, 0.9), paintTex("bankName", 9, 0.9, (g, W, Hh) => { g.fillStyle = "#c4c0b8"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#3a3a40"; g.font = `bold ${Hh * 0.6}px Georgia`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BANK OF LIBERTY", W / 2, Hh / 2 + 2); }), at(0, 11.55, -15.99), false);
  for (const s of [-1, 1]) box(b, std("nkBronze", { color: "#a8763a", metalness: 0.8, roughness: 0.35 }), s * 0.05, 1.4, -18.02, s * 1.6, 6.5, -17.98);
  for (const [x, z] of [[-30, -28], [30, -28], [-48, -26], [48, -30]] as [number, number][]) tower(b, x, z, 18, 16, 50 + r() * 40, Math.abs(x) | 0);
  for (const [x, z] of [[-34, 46], [0, 50], [34, 46]] as [number, number][]) tower(b, x, z, 20, 16, 30 + r() * 30, (x + 99) | 0, Math.PI);
  // the subway entrance (stairs down + railings + green globe lamps), cop cars blocking the avenue, a taxi, newsboxes
  box(b, C("#2a2a2a"), 6, -3, 9, 9, 0.14, 13); for (let k = 0; k < 10; k++) box(b, HM.concrete(), 6.2, -0.3 * k - 0.3, 9.5 + k * 0.32, 8.8, -0.3 * k, 9.82 + k * 0.32);
  for (const x of [6, 9]) { rod(b, C("#2a4a3a"), [x, 0.15, 9], [x, 1.1, 9], 0.04, 6); rod(b, C("#2a4a3a"), [x, 1.1, 9], [x, 1.1, 13], 0.04, 6); rod(b, C("#2a4a3a"), [x, 0.15, 13], [x, 1.1, 13], 0.04, 6); mesh(R, new THREE.SphereGeometry(0.2, 14, 10), glow("nkSubGlobe", "#5aff9a", 1.3), at(x, 2.2, 9), false); rod(b, C("#2a4a3a"), [x, 1.1, 9], [x, 2.0, 9], 0.03, 6); }
  for (const [x, z, y] of [[-6, -2, 0.4], [3, 2.6, -0.5], [-14, 3.4, 1.2]] as [number, number, number][]) { const c = toonify(copCar(true)); c.position.set(x, 0, z); c.rotation.y = y; R.add(c); }
  taxi(R, 22, -4, Math.PI / 2); newsBoxes(R, -4, -9, 0); hydrant(b, 12, -8.8);
  for (const x of [-24, 24]) trafficSignal(R, b, x, -8.6, Math.PI / 2, 7);
  for (const x of [-36, 0, 36]) streetLamp(R, b, x, 8.6, -Math.PI / 2, []);
  b.build(R);
};
export const BANK: SetDef = {
  key: "bank_street", title: "34. The Bank of Liberty street", light: "day",
  plan: "The biggest job: bright cool daylight in a deep street canyon, red + blue cop lights, grey stone. Accent: the bank's bronze doors.",
  sun: [0.3, 0.8, 0.52], vol: 0.004, tweak: { fogNear: 120, fogFar: 700 },
  cam: { look: [0, 6, -14], r: 30, el: 8, az: 20, sweep: 35 }, niko: [-2, 0, 1.5], nikoDir: [0, -1],
  build: buildBank,
};

// ---------------- 35. The subway ----------------
const buildSubway = (R: THREE.Group) => {
  const b = new Batch(), tile = HM.tiles("#e8ecea"), r = rng(350);
  box(b, HM.concrete(), -40, -0.2, -4, 40, 1.1, 3); box(b, C("#e8c84a"), -40, 1.1, 2.6, 40, 1.12, 3.0); // platform + yellow edge
  box(b, T("dirt", 2, "#5a504a"), -40, -0.2, 3, 40, 0, 9); for (const z of [5, 6.5]) box(b, MAT.steel(), -40, 0, z - 0.04, 40, 0.15, z + 0.04); for (let x = -40; x < 40; x += 0.7) box(b, MAT.darkWood(), x, 0, 4.4, x + 0.25, 0.08, 7.1);
  box(b, tile, -40, 1.1, -4.2, 40, 5, -4); box(b, tile, -40, 0, 9, 40, 5, 9.2); box(b, C("#5a5a60"), -40, 5, -4.2, 40, 5.2, 9.2);
  for (let x = -38; x <= 38; x += 4) { box(b, std("nkCol", { color: "#3a5a8a", metalness: 0.3, roughness: 0.6 }), x - 0.12, 1.1, -0.2, x + 0.12, 5, 0.2); }
  for (const x of [-30, -10, 10, 30]) mesh(R, new THREE.PlaneGeometry(3, 0.6), paintTex("subSign" + x, 3, 0.6, (g, W, Hh) => { g.fillStyle = "#1a1a1e"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#fff"; g.font = `bold ${Hh * 0.45}px Arial`; g.fillText("CITY HALL", 20, Hh * 0.66); g.fillStyle = "#e8442a"; g.beginPath(); g.arc(W - 40, Hh / 2, Hh * 0.32, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText("4", W - 40, Hh * 0.66); }), at(x, 3.6, -3.98), false);
  for (let x = -36; x <= 36; x += 6) { box(b, glow("nkTube", "#e8fff0", 1.3), x - 1.2, 4.9, -1.2, x + 1.2, 4.95, -1.0); lamp(R, x, 4.6, -1, "#e0fff0", 0.8, 7, 0); }
  for (let k = 0; k < 3; k++) { const x = -20 + k * 14; box(b, C("#7a5a3a"), x - 1, 1.1, -3.8, x + 1, 1.55, -3.4); for (const s of [-1, 1]) box(b, C("#7a5a3a"), x + s * 0.9 - 0.05, 1.1, -3.6, x + s * 0.9 + 0.05, 1.55, -3.5); } // benches
  // the train at the platform (silver, our own), a dark tunnel mouth with warm signal lamps
  const car = (x0: number) => { const s = std("nkTrain", { color: "#c8ccd2", metalness: 0.4, roughness: 0.35 }); box(b, toonTrain(), x0, 0.35, 3.3, x0 + 15, 3.8, 6.8);
    for (let k = 0; k < 6; k++) box(b, glow("nkTrainWin", "#fff2d8", 1.0), x0 + 0.8 + k * 2.4, 2.0, 3.28, x0 + 2.2 + k * 2.4, 3.0, 3.3); for (const d of [3.5, 10.5]) box(b, C("#7a7e86"), x0 + d, 0.6, 3.27, x0 + d + 1.4, 3.3, 3.3);
    box(b, C("#c8302a"), x0, 3.0, 3.27, x0 + 15, 3.15, 3.3); void s; };
  car(-36); car(-20.6); car(-5.2);
  box(b, C("#0e0e12"), 12, 0, 3, 40, 5, 9); mesh(R, new THREE.SphereGeometry(0.12, 10, 8), glow("nkSigRed", "#ff3a2a", 3), at(11.8, 3.2, 3.6), false); mesh(R, new THREE.SphereGeometry(0.12, 10, 8), glow("nkSigAmber", "#ffb030", 3), at(11.8, 2.8, 3.6), false); lamp(R, 11.5, 3, 4, "#ff7a3a", 1.0, 4, 0);
  mesh(R, new THREE.CircleGeometry(0.35, 16), glow("nkHeadlight", "#fff8e0", 3), at(10.0, 1.4, 5.0, Math.PI / 2), false);
  for (let k = 0; k < 8; k++) put(b, lump(k + 110, 0.15, 0.04, 0.2, 1, 0.3), C(["#c8c0a8", "#e8e0d0", "#8a8a8a"][k % 3]), at(-30 + r() * 50, 1.11, -2 + r() * 3)); // litter
  b.build(R);
};
const toonTrain = () => lam("nkTrainBody", () => ({ color: "#c8ccd2" }));
export const SUBWAY: SetDef = {
  key: "subway", title: "35. The subway", light: "nightin",
  plan: "Escape: green-white tile under fluorescent tubes, warm signal lamps in the tunnel mouth. Accent: the train's headlight.",
  sun: [0, 0.9, 0.4], vol: 0.006, tweak: { lit: [0.9, 1.0, 0.95], shade: [0.42, 0.46, 0.48], lift: [0.06, 0.07, 0.07] }, world: { sat: 0.85 },
  cam: { look: [0, 2.2, 3.5], r: 6.8, el: 4, az: 180, sweep: 40, fov: 56 }, niko: [1.8, 1.1, 1.2], nikoDir: [-0.4, -1],
  build: buildSubway,
};

// ---------------- 36. The kidnap warehouse ----------------
const buildKidnap = (R: THREE.Group) => {
  const b = new Batch(), X0 = -12, X1 = 12, Z0 = -10, Z1 = 10, H = 9, r = rng(360);
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("concreteWorn", 3, "#7a7a7a"), wall: T("corr2", 2, "#6a7a84"), ceil: C("#3a3e44"),
    holes: [...[-8, -2.7, 2.7, 8].map((a) => ({ side: "w" as const, a, w: 3.2, y0: 5.6, y1: 8.2, mull: 3 })), { side: "s", a: 4, w: 5, y0: 0, y1: 5, kind: "gap" }] });
  for (let x = X0; x <= X1; x += 4) box(b, C("#4a4e54"), x - 0.15, H - 1, Z0, x + 0.15, H - 0.6, Z1); // roof trusses
  for (const z of [-6, 6]) for (const x of [-6, 6]) box(b, std("nkIBeam", { color: "#4a5a6a", metalness: 0.4, roughness: 0.6 }), x - 0.15, 0, z - 0.15, x + 0.15, H - 0.6, z + 0.15);
  // the chair in the middle with ropes (Roman's), chains hanging, crate stacks, pallets, drums, a forklift's fork, the roller door
  chair(b, 0, 0, Math.PI, "#5a4a3a"); for (let k = 0; k < 3; k++) put(b, new THREE.TorusGeometry(0.24, 0.015, 6, 16).rotateX(Math.PI / 2), C("#c8b080"), at(0, 0.3 + k * 0.3, 0));
  for (const [x, z] of [[-3, 2], [3.5, -2.5], [-2, -4]] as [number, number][]) for (let k = 0; k < 14; k++) put(b, new THREE.TorusGeometry(0.06, 0.015, 5, 10).rotateY(k % 2 ? Math.PI / 2 : 0), MAT.steel(), at(x, H - 1 - k * 0.11, z));
  for (let k = 0; k < 12; k++) { const x = -10 + (k % 4) * 1.4, z = -8 + Math.floor(k / 4) * 1.4; crate(b, x, 0, z, 0, 1.2, 1.1, 1.2); if (k % 3 === 0) crate(b, x, 1.1, z, 0.1, 1.2, 1.1, 1.2); }
  for (let k = 0; k < 6; k++) R.add(drum(b, 9 + (k % 2) * 0.7, 0, -8 + Math.floor(k / 2) * 0.7, "#2a4a8a"));
  for (let k = 0; k < 4; k++) box(b, MAT.wood(), 8, k * 0.14, 3 + 0.0, 9.2, k * 0.14 + 0.12, 4.2);
  for (let y = 0; y < 5; y += 0.25) box(b, C("#5a6268"), 1.5, y, Z1 + 0.05, 6.5, y + 0.2, Z1 + 0.12); // the roller door (half up below)
  // the one sodium lamp over the chair (accent) + moonlight through the high windows
  rod(b, C("#1a1a1a"), [0, H - 0.6, 0], [0, 5.2, 0], 0.01, 4); put(b, new THREE.ConeGeometry(0.4, 0.3, 16, 1, true).translate(0, 5.05, 0), lam("nkWhShade", () => ({ color: "#3a3e44", side: THREE.DoubleSide })), at(0, 0, 0)); lamp(R, 0, 4.9, 0, "#ffa040", 2.6, 7, 0.07);
  void r;
  b.build(R);
};
export const KIDNAP: SetDef = {
  key: "kidnap_wh", title: "36. The kidnap warehouse", light: "nightin",
  plan: "Rescue: blue moonlight through the high windows, one sodium lamp over the chair. Accent: the empty chair in the lamp pool.",
  sun: [-0.85, 0.48, 0.2], vol: 0.02, tweak: { lit: [0.65, 0.78, 1.3], shade: [0.2, 0.22, 0.38], lift: [0.04, 0.045, 0.08] },
  cam: { look: [0, 1.6, 0], r: 9, el: 14, az: 30, sweep: 55, fov: 54 }, niko: [-2, 0, 2.5], nikoDir: [0.5, -1],
  build: buildKidnap,
};

// ---------------- 37. Roman's penthouse ----------------
const buildRomanPent = (R: THREE.Group) => {
  const b = new Batch(), X0 = -6, X1 = 6, Z0 = -5, Z1 = 4, H = 3.4;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("woodFloor", 1.6, "#c8a070"), wall: T("plasterPaint", 2, "#f6ecd8"), ceil: C("#fbf6ea"), skip: ["n"], cornice: "#ffffff" });
  glassWall(R, b, X0, X1, Z0, H, "#c8a050"); box(b, C("#d8c8b0"), X0 - 2, -0.25, Z0 - 4, X1 + 2, 0, Z0);
  for (let x = X0; x < X1; x += 0.5) rod(b, std("nkGoldRail", { color: "#e0b850", metalness: 0.8, roughness: 0.3 }), [x, 0, Z0 - 3.8], [x, 1.05, Z0 - 3.8], 0.015, 5);
  // new cream + gold furniture, a big TV, plants, a bowling trophy (a nod to Roman), boxes still being unpacked, a framed photo of the cab company
  sofa(b, 0, -0.8, Math.PI, 3.2, T("velvet", 0.6, "#f2e2c0")); sofa(b, -2.6, -2.2, Math.PI / 2 + Math.PI, 2.0, T("velvet", 0.6, "#f2e2c0"));
  table(b, -0.2, -2.0, 0, 1.4, 0.8, 0.4, std("nkGoldTable", { color: "#e0b850", metalness: 0.7, roughness: 0.3 }));
  box(b, C("#1a1a1e"), 2, 0.9, Z1 - 0.06, 5, 2.6, Z1 - 0.02); box(b, C("#e8e0d0"), 2.2, 0, Z1 - 0.5, 4.8, 0.5, Z1);
  for (const [x, z] of [[X0 + 0.5, Z1 - 0.5], [X1 - 0.5, Z1 - 0.5], [X1 - 0.5, -3.5]] as [number, number][]) plant(b, x, 0, z, 2.6, "#e8e0d0");
  put(b, new THREE.CylinderGeometry(0.06, 0.1, 0.35, 12).translate(0, 0.68, 0), std("nkTrophy", { color: "#e8c050", metalness: 0.9, roughness: 0.2 }), at(3.5, 0, Z1 - 0.3)); put(b, new THREE.SphereGeometry(0.09, 12, 10), std("nkTrophy", { color: "#e8c050" }), at(3.5, 0.9, Z1 - 0.3));
  carton(b, X0 + 1.2, 0, 1.6, 0.3, 0.6, 0.45, 0.5, "#c8a070"); carton(b, X0 + 1.3, 0.45, 1.6, -0.2, 0.5, 0.35, 0.45, "#c8a070");
  picture(R, b, X0 + 0.01, 1.8, 0, Math.PI / 2, 1.4, 0.9, "romanCabsPhoto", (g, W, Hh) => { g.fillStyle = "#c8d8e8"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#f2c21a"; for (let k = 0; k < 4; k++) g.fillRect(20 + k * 120, Hh * 0.55, 100, Hh * 0.25); g.fillStyle = "#3a2a2a"; g.font = `bold ${Hh * 0.16}px Arial`; g.fillText("ROMAN'S CABS", 20, Hh * 0.3); }, "#e0b850");
  rug(R, 0, -1.6, 0, 4.4, 3, "romanPent", "#f2e6d0", "#e0b850", "#c8a070");
  skyline(R, b, -260, false);
  b.build(R);
};
export const ROMAN_PENT: SetDef = {
  key: "roman_pent", title: "37. Roman's penthouse", light: "golden",
  plan: "Success: warm late sun pouring in through the glass wall, cream + gold, green plants, the skyline. Accent: the view.",
  sun: [0.15, 0.3, -0.94], vol: 0.008, tweak: { fog: "#f0c8a8", fogNear: 200, fogFar: 1200 },
  cam: { look: [0, 1.3, -2.5], r: 5.5, el: 8, az: 12, sweep: 35, fov: 56 }, niko: [1.6, 0, -3.4], nikoDir: [-0.3, 1],
  build: buildRomanPent,
};
void G; void beam; void desk; void officeChair; void crtTV; void woodStove; void books; void lump; void cityBlock; void sedan; void neon; void doorLeaf; void ground;
