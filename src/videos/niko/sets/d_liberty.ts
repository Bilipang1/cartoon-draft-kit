// D. Liberty City, 2008 (SETS.md 17-23): the docks (morning + night), Roman's cockroach apartment, the cab depot (+ on fire),
// Hove Beach under the elevated train, the Russian bar. Original builds: made-up signs, no game logos or map copies.
import * as THREE from "three";
import { Batch, lam } from "../../../engine_bornlore/build";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, room, sofa, crtTV, counter, fridge, table, chair, stool, desk, officeChair, shelf, picture, rug, bed,
  lamp, rng, lump, MAT, ground, sea, cityBlock, carton, bottles, plant, mug, fire, sedan, paintTex, doorLeaf, toonify } from "./nkit";
import { HM, streetLamp, hydrant, trashCan, lanePaint, tower, neon, chainFence, newsBoxes } from "./hkit";
import { crate, drum } from "./wkit";
import { platypus } from "./c_sea";
import type { SetDef } from "./types";

/** a yellow cab: the sedan body in cab yellow + a roof sign + a checker band; burnt = charred black */
export const taxi = (R: THREE.Object3D, x: number, z: number, yaw: number, burnt = false) => {
  const g = sedan(burnt ? "#2a2626" : "#f2c21a"); g.position.set(x, 0, z); g.rotation.y = yaw; R.add(g);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.25), burnt ? C("#1e1c1c") : std("nkTaxiSign", { color: "#fff6dc", emissive: "#ffdf90", emissiveIntensity: 0.4 })); sign.position.set(0, 1.58, -0.4); sign.castShadow = true; g.add(sign);
  if (!burnt) for (const s of [-1, 1]) { const band = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.12), paintTex("checker", 3.6, 0.12, (gg, W, H) => { const n = 30; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { gg.fillStyle = (i + j) % 2 ? "#1a1a1a" : "#f2f2ea"; gg.fillRect((i * W) / n, (j * H) / 2, W / n + 1, H / 2 + 1); } }));
    band.position.set(s * 1.0, 0.8, 0.2); band.rotation.y = s * Math.PI / 2; g.add(band); }
  return toonify(g);
};
/** the far Liberty City skyline across the water: towers of many heights + our own statue on its island */
export const skyline = (R: THREE.Object3D, b: Batch, cz: number, night: boolean) => {
  const r = rng(170);
  for (let k = 0; k < 46; k++) { const x = -300 + k * 13 + r() * 6, h = 20 + r() * (Math.abs(x) < 120 ? 140 : 60); tower(b, x, cz + r() * 60, 10 + r() * 10, 10 + r() * 10, h, k, 0); }
  if (night) for (let k = 0; k < 400; k++) mesh(R, new THREE.PlaneGeometry(1.2, 1.6), glow("nkSkyWin", r() < 0.7 ? "#ffd08a" : "#cfe0ff", 1.4), at(-300 + r() * 600, 5 + r() * 120, cz - 6.2, 0), false);
  // our statue: a robed figure on a star-shaped plinth, one arm raised with a lamp (not the game's)
  const sx = -150, sz = cz - 70, stone = C("#8aa8a0");
  ground(b, G("#c8d8b8", 6), sx - 30, sz - 30, sx + 30, sz + 30, 0.5); box(b, C("#c8c0b0"), sx - 10, 0, sz - 10, sx + 10, 14, sz + 10);
  put(b, new THREE.CylinderGeometry(4, 6.5, 30, 14).translate(0, 29, 0), stone, at(sx, 0, sz)); put(b, new THREE.SphereGeometry(3.4, 14, 10).translate(0, 47, 0), stone, at(sx, 0, sz));
  rod(b, stone, [sx + 3, 40, sz], [sx + 7, 60, sz], 1.2, 8); put(b, new THREE.CylinderGeometry(1.8, 1.2, 3, 10).translate(0, 61.5, 0), night ? glow("nkStatueLamp", "#ffd080", 2) : C("#d8b860"), at(sx + 7, 0, sz));
};

// ---------------- 17-18. The docks ----------------
const buildDocks = (R: THREE.Group, night: boolean) => {
  const b = new Batch(), r = rng(171), lit: THREE.Object3D[] = [];
  const S = sea(R, { col: night ? "#16305a" : "#3a72a8", crest: night ? "#ffb870" : "#e8f2ff", amp: 0.15, len: 8, speed: 0.5, size: 90, seg: 70, cz: 40, y: -1.2 });
  box(b, T("concreteWorn", 4, "#a8a49c"), -80, -1.2, -60, 80, 0, 2); box(b, C("#5a5450"), -80, -2.5, 1.7, 80, -0.05, 2.1); // the quay + its dark edge
  for (let x = -60; x <= 60; x += 9) { put(b, new THREE.CylinderGeometry(0.22, 0.28, 0.55, 12).translate(0, 0.27, 0), MAT.black(), at(x, 0, 1.4)); put(b, new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12).translate(0, 0.55, 0), MAT.black(), at(x, 0, 1.4)); }
  // the Platypus moored along the quay (bow to +x)
  const ship = platypus(R, night); ship.rotation.y = Math.PI / 2; ship.position.set(4, -1.6, 9);
  for (const x of [-18, 22]) { const a = new THREE.Vector3(x, 0.5, 1.4), c2 = new THREE.Vector3(x + (x < 0 ? -4 : 4), 5.5, 4.2); rod(b, C("#c8b890"), [a.x, a.y, a.z], [c2.x, c2.y, c2.z], 0.04, 6); }
  // the gantry crane (orange), container stacks, a corrugated shed, sodium lamps, oil drums, a forklift-ish tug
  const crane = C("#e8792a");
  for (const x of [-30, -18]) for (const z of [-4, 6]) box(b, crane, x - 0.6, 0, z - 0.6, x + 0.6, 26, z + 0.6);
  box(b, crane, -31, 24, -6, -17, 26.5, 8); box(b, crane, -25, 26.5, -24, -23, 28, 26); box(b, C("#3a3a3e"), -26.5, 21, -1, -21.5, 24, 3);
  const cols = ["#b85a2e", "#2e6a8a", "#c8a03a", "#5a7a4a", "#8a2e2e", "#d8d2c4"];
  for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) { const n = 1 + Math.floor(r() * 3), x = 6 + k * 6.4, z = -12 - row * 2.8; for (let q = 0; q < n; q++) box(b, T("corr2", 1.2, cols[Math.floor(r() * 6)]), x - 3, q * 2.6, z - 1.2, x + 3, q * 2.6 + 2.55, z + 1.2); }
  box(b, T("corr2", 1.6, "#8a9aa0"), -60, 0, -40, -34, 10, -22); box(b, C("#5a6268"), -61, 10, -41, -33, 10.4, -21); box(b, C("#2a2e34"), -50, 0, -22.05, -44, 6, -21.95);
  for (let x = -50; x <= 50; x += 20) streetLamp(R, b, x, -2, Math.PI / 2, lit);
  for (let k = 0; k < 7; k++) R.add(drum(b, -12 + (k % 4) * 0.7, 0, -6 - Math.floor(k / 4) * 0.7, ["#2e5a8a", "#8a2e2e", "#3a6a3a"][k % 3]));
  crate(b, -6, 0, -5, 0.2, 1.6, 1.0, 1.0); crate(b, -6, 1.0, -5.1, -0.1, 1.2, 0.8, 0.8); crate(b, -3.8, 0, -6, 0.6, 1.2, 0.8, 0.8);
  skyline(R, b, 300, night); b.build(R);
  if (night) for (let x = -50; x <= 50; x += 20) lamp(R, x - 2.15, 8.0, -2, "#ffae50", 2.4, 16, 0);
  return S.pose;
};
let docksPose: ((f: number) => void) | null = null;
export const DOCKS: SetDef = {
  key: "docks", title: "17. Liberty City docks (arrival)", light: "golden",
  plan: "Arrival, a big promise: the morning sun behind the skyline (backlit towers in peach haze), the warm orange crane, blue water. Accent: the skyline.",
  sun: [0.1, 0.22, 0.97], vol: 0.006, tweak: { fog: "#f0c8a8", fogNear: 120, fogFar: 700 },
  cam: { look: [28, 7, 9], r: 26, el: 2, az: 130, sweep: 25 }, niko: [45, 0, -1.2], nikoDir: [0.2, 1],
  build: (R) => { docksPose = buildDocks(R, false); }, pose: (f) => docksPose?.(f),
};
export const DOCKS_NIGHT: SetDef = {
  key: "docks:night", title: "18. The docks at night (Vlad / the Platypus finale)", light: "night",
  plan: "Violence in the dark: sodium-orange flood lamps vs a deep blue sky + water, the ship's lit windows. Accent: the ship's lit bridge.",
  sun: [-0.4, 0.5, 0.77], vol: 0, tweak: { lit: [0.75, 0.85, 1.45], shade: [0.22, 0.24, 0.5] },
  cam: { look: [20, 6, 30], r: 38, el: 4, az: 190, sweep: 20 }, niko: [22, 0, -1.2], nikoDir: [-0.4, 1],
  build: (R) => { docksPose = buildDocks(R, true); }, pose: (f) => docksPose?.(f),
};

// ---------------- 19. Roman's cockroach apartment ----------------
const roaches = (R: THREE.Object3D, pts: [number, number, number, number][]) => { const m = C("#3a2418");
  for (const [x, y, z, yaw] of pts) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(y > 0.05 ? Math.PI / 2 : 0, yaw, 0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6).scale(1, 0.4, 1.8), m); g.add(body); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.003, 0.004), m); l.position.set(s * 0.025, 0, (k - 1) * 0.02); l.rotation.y = s * (k - 1) * 0.4; g.add(l); }
    R.add(g); } };
const buildRomanApt = (R: THREE.Group) => {
  const b = new Batch(), X0 = -1.9, X1 = 1.9, Z0 = -1.7, Z1 = 1.7, H = 2.55;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: HM.carpet("#8a7a5a"), wall: T("wallpaper", 1.6, "#c8b890"), ceil: C("#d8d0b8"),
    holes: [{ side: "n", a: 0.9, w: 0.9, y0: 1.0, y1: 2.0 }, { side: "e", a: 1.1, w: 0.85, y0: 0, y1: 2.0, kind: "door" }], skirt: "#7a6a50" });
  doorLeaf(b, X1 + 0.09, 1.1, -Math.PI / 2, 0.84, 1.98, "#8a6a4a", 0);
  box(b, T("brownPlanks", 1, "#6a3a2a"), -2, 0, Z0 - 3, 4, H + 2, Z0 - 2.6); // a brick-ish wall outside the window (no view)
  for (let k = 0; k < 9; k++) box(b, C("#e8e2d0"), 0.46, 1.05 + k * 0.1, Z0 - 0.04, 1.34, 1.08 + k * 0.1, Z0 - 0.02); // blinds
  sofa(b, -0.6, 1.05, Math.PI, 1.9, T("velvet", 0.6, "#7a5a3a"), 0.08);
  crtTV(R, b, -0.5, -1.2, 0, "#6a8aa0", true);
  table(b, -0.55, 0.05, 0, 0.9, 0.5, 0.42, MAT.darkWood()); carton(b, -0.55, 0.42, 0.05, 0.2, 0.42, 0.05, 0.42, "#e8d8b0");
  bottles(b, -0.25, 0.42, -0.05, 3, 6, 0.2, ["#6a3a1e", "#2a5a3a"]); mug(b, -0.85, 0.42, 0.1, "#c84a3a");
  counter(b, X1 - 0.3, -0.3, X1 - 0.3, 0, C("#d8cca8"), C("#9a9488"), -1);
  box(b, C("#d8cca8"), X1 - 0.6, 0.1, -1.6, X1, 0.86, -0.1); box(b, C("#9a9488"), X1 - 0.62, 0.86, -1.62, X1, 0.9, -0.08);
  box(b, MAT.steel(), X1 - 0.5, 0.88, -1.0, X1 - 0.1, 0.905, -0.5); fridge(b, X1 - 0.33, 0.7, -Math.PI / 2, "#e0d8c4");
  for (let k = 0; k < 5; k++) put(b, new THREE.CylinderGeometry(0.12, 0.09, 0.02, 16), C("#f2efe6"), at(X1 - 0.3, 0.92 + k * 0.025, -0.75)); // dishes piled up
  bed(b, X0 + 0.45, -0.9, 0, T("wool", 0.6, "#6a7a5a"), false, 1.7, 0.8);
  for (let k = 0; k < 4; k++) put(b, lump(k + 40, 0.25, 0.08, 0.2, 1, 0.4), C(["#3a4a6a", "#8a3a3a", "#c8c0a8", "#4a4a4a"][k]), at(-1.4 + k * 0.5, 0.02, 0.3 + (k % 2) * 0.3)); // clothes on the floor
  box(b, MAT.steel(), X0 + 0.02, 0.2, 0.4, X0 + 0.14, 0.75, 1.2); for (let z = 0.42; z < 1.2; z += 0.06) box(b, MAT.steel(), X0 + 0.02, 0.2, z, X0 + 0.18, 0.75, z + 0.03); // radiator
  picture(R, b, 0, 1.7, Z1 - 0.01, Math.PI, 0.6, 0.4, "romanPoster", (g, W, Hh) => { g.fillStyle = "#1a2a5a"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#ffd23a"; g.font = `bold ${Hh * 0.22}px Arial`; g.textAlign = "center"; g.fillText("LUCKY 7", W / 2, Hh * 0.45); g.fillText("CASINO", W / 2, Hh * 0.75); }, "#2a2a2a");
  roaches(R, [[0.2, 0.002, 0.5, 0.4], [0.4, 0.002, 0.65, 2.1], [X1 - 0.2, 0.91, -0.95, 1], [X1 - 0.4, 0.91, -1.3, 2.4], [-1.0, 1.4, Z0 + 0.01, 0.3], [-1.2, 1.25, Z0 + 0.01, 1.2], [0.9, 0.002, -0.2, 2.8]]);
  // the single bare ceiling bulb, sickly yellow-green
  rod(b, C("#2a2a2a"), [0, H, 0], [0, H - 0.45, 0], 0.008, 4); lamp(R, 0, H - 0.5, 0, "#e8f0a0", 1.1, 4.5, 0.05);
  b.build(R);
};
export const ROMAN_APT: SetDef = {
  key: "roman_apt", title: "19. Roman's cockroach apartment", light: "interior",
  plan: "Letdown, comedy: a sickly yellow-green ceiling bulb + a dull window, stained beige wallpaper. Accent: the cockroaches.",
  sun: [0.2, 0.55, -0.81], vol: 0.002, tweak: { lit: [1.5, 1.5, 1.2], shade: [0.48, 0.5, 0.42], lift: [0.05, 0.055, 0.04] }, world: { sat: 0.9 },
  cam: { look: [0, 1.0, -0.4], r: 2.3, el: 14, az: 15, sweep: 45, fov: 58 }, niko: [0.8, 0, -1.3], nikoDir: [-0.2, 1],
  build: buildRomanApt,
};

// ---------------- 20-21. The cab depot (day; on fire) ----------------
const buildDepot = (R: THREE.Group, burning: boolean) => {
  const b = new Batch(), r = rng(200), poses: ((f: number) => void)[] = [];
  ground(b, T("asphalt2", 5, "#8a8a8e"), -40, -30, 40, 30); lanePaint(R, -12, 12, [3, 7, 11], false, "#e8e4d0", 0.12);
  for (let k = 0; k < 7; k++) box(b, C("#e8e4d0"), -12 + k * 4 - 0.06, 0.01, 1, -12 + k * 4 + 0.06, 0.02, 6);
  // the depot: a one-storey brick office with a big front window + glass door, a garage bay, a lit sign
  const brick = T("brownPlanks", 1, "#000000"); void brick;
  cityBlock(R, b, -2, -2, 0, 14, 8, 1, { brick: "red", trim: "#d8cfbe", shop: "#2a3a5a", sign: burning ? "" : "ROMAN'S CABS", signCol: "#ffd23a", seed: 4, lit: burning ? 1 : 0 });
  // the office behind the front window: the desk he slept under (pillow + blanket), a phone, a dispatch board, coffee
  room(R, b, { x0: -8, x1: -1, z0: -9.6, z1: -2.2, h: 3.6, floor: HM.tiles("#b8b0a0"), wall: T("plasterPaint", 2, burning ? "#3a302a" : "#d8d0b8"), ceil: null, skip: ["s"] });
  desk(R, b, -4.8, -5.5, 0, 1.6, MAT.darkWood(), !burning, 7); officeChair(b, -4.6, -6.3, 0.3);
  put(b, new THREE.BoxGeometry(0.5, 0.12, 0.32), C("#e8e4dc"), at(-4.3, 0.06, -5.4)); put(b, new THREE.BoxGeometry(0.9, 0.08, 0.6), T("wool", 0.5, "#5a6a8a"), at(-4.9, 0.04, -5.5, 0.2));
  picture(R, b, -6.2, 1.8, -9.58, 0, 1.6, 1.0, "dispatch", (g, W, H) => { g.fillStyle = "#f2f0e8"; g.fillRect(0, 0, W, H); g.fillStyle = "#1a1a2a"; g.font = "bold 40px Arial"; g.fillText("DISPATCH", 20, 52); g.font = "26px Arial"; ["Cab 1  - Hove Beach", "Cab 2  - airport", "Cab 3  - Bohan", "Cab 4  - BROKEN"].forEach((l, i) => g.fillText(l, 24, 110 + i * 40)); }, "#8a8a8a");
  box(b, C("#2a2a2e"), -2.4, 0.9, -9.4, -1.8, 1.4, -9.0); mug(b, -2.0, 0.9, -8.9, "#e8e2d6"); box(b, MAT.darkWood(), -2.7, 0, -9.5, -1.4, 0.9, -8.9);
  if (!burning) lamp(R, -4.5, 3.2, -6, "#ffe8c0", 1.0, 6, 0.06);
  // the taxis in the lot (his "sports cars")
  [[-8, 4, 0.1], [-3, 4.4, -0.05], [2, 3.9, 0.08], [7, 4.2, 0], [10, 9, 1.4]].forEach(([x, z, y], i) => taxi(R, x, z, y + Math.PI, burning && i < 3));
  for (let k = 0; k < 3; k++) R.add(drum(b, 9 + k * 0.7, 0, -1, "#3a5a3a")); trashCan(b, -10, 0.8); hydrant(b, 12, 0.8);
  // neighbours: Roman's apartment block next door (the fire took both), more blocks down the street
  cityBlock(R, b, 14, -2, 0, 12, 10, 3, { brick: "london", shop: "#4a3a2a", sign: burning ? "" : "LAUNDRY", seed: 5, escape: true, lit: burning ? 0.5 : 0 });
  cityBlock(R, b, -17, -2, 0, 12, 10, 4, { brick: "dark", shop: "#2a4a3a", sign: "DELI", seed: 6, escape: true, lit: burning ? 0.3 : 0 });
  for (const x of [-20, 0, 20]) streetLamp(R, b, x, 13, -Math.PI / 2, []);
  cityBlock(R, b, 0, 26, Math.PI, 40, 10, 5, { brick: "red", seed: 7, lit: burning ? 0.4 : 0 });
  if (burning) {
    // flames from the office window + roof, the apartment windows next door, smoke columns, a glow on the street
    for (const [x, y, z, s] of [[-6, 1.2, -1.6, 1.6], [-2, 1.0, -1.6, 1.4], [2.5, 1.4, -1.6, 1.3], [-3, 4.3, -5, 2.2], [12, 6.0, -1.7, 1.2], [16, 9.2, -1.7, 1.3], [14, 13.6, -6, 2.0], [-5, 0.4, 4.4, 0.9]] as [number, number, number, number][]) poses.push(fire(R, x, y, z, s, poses.length + 7));
    for (let k = 0; k < 8; k++) mesh(R, lump(300 + k, 2 + k * 0.5, 1.8 + k * 0.4, 2 + k * 0.5, 2, 0.35), std("nkSmokeDark", { color: "#2a2428", roughness: 1, transparent: true, opacity: 0.75, depthWrite: false }), at(-2 + (k % 3) * 6, 7 + k * 2.4, -6 - k * 0.8), false);
    lamp(R, -2, 2, 3, "#ff8a30", 3.0, 22, 0);
  }
  b.build(R);
  return (f: number) => poses.forEach((p) => p(f));
};
let depotPose: ((f: number) => void) | null = null;
export const DEPOT: SetDef = {
  key: "cab_depot", title: "20. Roman's cab depot", light: "day",
  plan: "Small, cramped, honest: cool daylight under a grey sky + a warm desk lamp inside; the taxis a warm cab yellow. Accent: the desk he slept under (behind the front window).",
  sun: [-0.45, 0.6, 0.66], vol: 0, tweak: { lit: [1.35, 1.35, 1.35], shade: [0.46, 0.48, 0.62], fog: "#c0c8d4", fogNear: 60, fogFar: 400 },
  world: { sky: { c: ["#d8dce0", "#c8d0d8", "#b0bccc", "#98a8c0", "#8094b4"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [-2, 2, -2], r: 16, el: 10, az: 18, sweep: 45 }, niko: [-4.5, 0, 0.8], nikoDir: [0, 1],
  build: (R) => { depotPose = buildDepot(R, false); }, pose: (f) => depotPose?.(f),
};
export const DEPOT_FIRE: SetDef = {
  key: "cab_depot:fire", title: "21. The cab depot + apartment on fire", light: "night",
  plan: "Everything lost: orange fire glow from the windows and roof, black smoke, the blue night pushed back. Accent: the flames.",
  sun: [-0.45, 0.5, -0.74], vol: 0, tweak: { lit: [0.75, 0.82, 1.4], shade: [0.22, 0.22, 0.48] },
  cam: { look: [-1, 3.5, -2], r: 19, el: 9, az: 18, sweep: 45 }, niko: [-4.5, 0, 1.5], nikoDir: [0, -1],
  build: (R) => { depotPose = buildDepot(R, true); }, pose: (f) => depotPose?.(f),
};

// ---------------- 22. Hove Beach under the elevated train ----------------
const buildHove = (R: THREE.Group) => {
  const b = new Batch(), steel = C("#4a6a5a"), r = rng(220);
  ground(b, T("asphalt2", 5, "#8a8a8e"), -60, -6, 60, 6); for (const s of [-1, 1]) { box(b, HM.walk(), -60, 0, s > 0 ? 6 : -10, 60, 0.15, s > 0 ? 10 : -6); box(b, HM.kerb(), -60, 0, s > 0 ? 5.9 : -6.1, 60, 0.16, s > 0 ? 6.1 : -5.9); }
  lanePaint(R, -60, 60, [0], true, "#e8d070");
  // the el: rusted green steel columns + girders + the track deck overhead, rivets as small boxes
  for (let x = -54; x <= 54; x += 9) for (const z of [-4.6, 4.6]) { box(b, steel, x - 0.25, 0, z - 0.25, x + 0.25, 7.2, z + 0.25); box(b, steel, x - 0.45, 0, z - 0.45, x + 0.45, 0.6, z + 0.45); beam(b, steel, [x, 5.2, z], [x, 7.0, z > 0 ? z - 1.5 : z + 1.5], 0.2); }
  for (const z of [-4.6, -1.6, 1.6, 4.6]) { box(b, steel, -60, 7.2, z - 0.3, 60, 8.2, z + 0.3); for (let x = -59; x < 60; x += 1.2) box(b, steel, x - 0.03, 7.25, z - 0.32, x + 0.03, 8.15, z + 0.32); }
  for (let x = -54; x <= 54; x += 9) box(b, steel, x - 0.3, 7.2, -4.9, x + 0.3, 8.0, 4.9);
  box(b, C("#3a3434"), -60, 8.2, -5, 60, 8.45, 5); for (let x = -60; x < 60; x += 0.6) box(b, MAT.darkWood(), x, 8.45, -2.4, x + 0.25, 8.6, 2.4);
  // shopfronts both sides (made-up names), fire escapes, awnings, newsboxes, cars, trash bags, lamps
  const names = ["PRODUKTY", "PHARMACY", "PAWN", "BAKERY", "GOLD", "VIDEO", "PELMENI", "SHOES"], shops = ["#5a2a2a", "#2a4a6a", "#3a5a3a", "#6a4a2a", "#4a2a5a"];
  for (let k = 0; k < 8; k++) { const x = -42 + k * 12; cityBlock(R, b, x, -10, 0, 11.6, 12, 3 + (k % 3), { brick: (["red", "london", "dark"] as const)[k % 3], shop: shops[k % 5], sign: names[k], seed: 10 + k, escape: k % 2 === 0 });
    cityBlock(R, b, x + 6, 10, Math.PI, 11.6, 12, 3 + ((k + 1) % 3), { brick: (["london", "dark", "red"] as const)[k % 3], shop: shops[(k + 2) % 5], sign: names[(k + 4) % 8], seed: 20 + k, escape: k % 2 === 1 }); }
  const aw = lam("nkAwningRed", () => ({ color: "#c83a2e", side: THREE.DoubleSide })); put(b, new THREE.BoxGeometry(6, 0.05, 1.6).rotateX(0.35), aw, at(-6, 3.3, -5.3)); // the one bright awning (accent)
  [[-30, -4.4, 0], [-15, 4.4, Math.PI], [8, -4.4, 0], [24, 4.4, Math.PI]].forEach(([x, z, y], i) => { const c = toonify(sedan(["#5a6a8a", "#8a2a2a", "#c8c4b8", "#2a4a3a"][i])); c.position.set(x, 0, z); c.rotation.y = y + Math.PI / 2; R.add(c); });
  newsBoxes(R, 3, -6.8, 0); hydrant(b, -10, -6.6); trashCan(b, 12, -6.6); for (let k = 0; k < 6; k++) put(b, lump(k + 70, 0.32, 0.38, 0.3, 1, 0.25), C("#1e1e22"), at(14 + r() * 2, 0.15, -7 - r() * 0.6));
  for (const x of [-35, -5, 25]) streetLamp(R, b, x, -6.6, Math.PI / 2, []);
  b.build(R);
};
export const HOVE: SetDef = {
  key: "hove_street", title: "22. Hove Beach under the el", light: "day",
  plan: "Rough neighbourhood: grey-blue overcast, the el-train's shadow strip across the street, brick red + rusted green steel. Accent: one bright red shop awning.",
  sun: [0.3, 0.75, 0.59], vol: 0, tweak: { lit: [1.3, 1.3, 1.34], shade: [0.42, 0.45, 0.62], fog: "#b8c0cc", fogNear: 40, fogFar: 320 },
  world: { sat: 0.95, sky: { c: ["#d0d4d8", "#bcc4cc", "#a4b0c0", "#8c9cb4", "#7486a8"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [-4, 2.5, -2], r: 15, el: 6, az: 60, sweep: 40 }, niko: [-6, 0.15, -6.8], nikoDir: [0.8, 0.5],
  build: buildHove,
};

// ---------------- 23. The Russian bar ----------------
const buildComrades = (R: THREE.Group) => {
  const b = new Batch(), X0 = -4.5, X1 = 4.5, Z0 = -3.5, Z1 = 3.5, H = 3.1;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("oldfloor", 1.4, "#6a4a3a"), wall: T("panel", 1.6, "#6a3a2e"), ceil: C("#2a2024"),
    holes: [{ side: "s", a: -2, w: 2.2, y0: 0.9, y1: 2.4 }, { side: "s", a: 2.2, w: 1.0, y0: 0, y1: 2.2, kind: "door" }], skirt: "#3a2018", cornice: "#4a2a20", frame: C("#3a2420") });
  neon(R, "BAR", "#ff2a3a", -2, 2.0, Z1 - 0.05, Math.PI, 0.45, "bold 160px Arial"); lamp(R, -2, 1.9, Z1 - 0.6, "#ff3a4a", 1.6, 5, 0);
  // the bar: counter + brass rail + stools, a mirror-backed bottle wall lit from below (warm)
  box(b, T("cherry", 1.2, "#5a2a1e"), -3.5, 0, -2.0, 1.5, 1.05, -1.4); box(b, T("cherry", 1.2, "#3a1a14"), -3.6, 1.05, -2.05, 1.6, 1.12, -1.3);
  rod(b, std("nkBrassRail", { color: "#c89a4a", metalness: 0.8, roughness: 0.3 }), [-3.5, 0.2, -1.32], [1.5, 0.2, -1.32], 0.025, 8);
  for (let k = 0; k < 5; k++) stool(b, -3 + k * 1.05, -1.0, 0.75, "#3a2018");
  box(b, std("nkMirror", { color: "#6a5a5a", metalness: 0.9, roughness: 0.15 }), -3.4, 1.2, Z0 + 0.02, 1.4, 2.6, Z0 + 0.04);
  for (const y of [1.3, 1.75, 2.2]) { box(b, T("cherry", 1, "#3a1a14"), -3.4, y - 0.03, Z0, 1.4, y, Z0 + 0.3); bottles(b, -1, y, Z0 + 0.15, 14, Math.round(y * 10), 4.6, ["#d8e0e0", "#6a3a1e", "#2a5a3a", "#c8a03a", "#8a2a2a"]); }
  lamp(R, -1, 1.25, Z0 + 0.4, "#ffb060", 1.2, 3.5, 0);
  // red booths + round tables + a pool table, hanging lamps
  for (const z of [-0.2, 1.5]) { sofa(b, X1 - 0.5, z, -Math.PI / 2, 1.4, T("velvet", 0.5, "#a82a2a")); table(b, X1 - 1.3, z, 0, 0.7, 0.7, 0.74, T("cherry", 1, "#3a1a14")); bottles(b, X1 - 1.3, 0.74, z, 2, z * 10 | 0, 0.2); }
  box(b, T("cherry", 1, "#3a1a14"), -2.4, 0, 1.2, 0.2, 0.75, 2.6); box(b, C("#1e6a3a"), -2.3, 0.75, 1.3, 0.1, 0.8, 2.5);
  for (const [x, z] of [[-1.1, 1.9], [X1 - 1.3, -0.2], [X1 - 1.3, 1.5], [-1, -1.7]] as [number, number][]) { rod(b, C("#1a1a1a"), [x, H, z], [x, H - 0.7, z], 0.008, 4); put(b, new THREE.ConeGeometry(0.22, 0.2, 14, 1, true).translate(0, H - 0.78, 0), lam("nkBarShade", () => ({ color: "#8a2a1e", side: THREE.DoubleSide })), at(x, 0, z)); lamp(R, x, H - 0.85, z, "#ffa050", 1.1, 3.4, 0.04); }
  picture(R, b, X0 + 0.01, 1.9, 0, Math.PI / 2, 1.0, 0.7, "barPoster", (g, W, Hh) => { g.fillStyle = "#c8a050"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#8a1a1a"; g.font = `bold ${Hh * 0.24}px Georgia`; g.textAlign = "center"; g.fillText("VODKA", W / 2, Hh * 0.55); }, "#2a1a14");
  b.build(R);
};
export const COMRADES: SetDef = {
  key: "comrades_bar", title: "23. The Russian bar", light: "nightin",
  plan: "Menace: low warm-red light, red neon spill from the window, dark wood; shade deep plum. Accent: the red neon.",
  sun: [0.3, 0.5, 0.81], vol: 0.004, tweak: { lit: [0.8, 0.75, 1.0], shade: [0.3, 0.2, 0.3], lift: [0.05, 0.03, 0.05] },
  cam: { look: [-0.8, 1.2, -0.6], r: 3.2, el: 12, az: 25, sweep: 50, fov: 56 }, niko: [-2.3, 0, -1.0], nikoDir: [0.5, 1],
  build: buildComrades,
};
void shelf; void rug; void chair; void plant; void chainFence; void G; void put;
