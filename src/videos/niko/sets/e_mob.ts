// E + F. The Russians, hiding out, friends, Michelle (SETS.md 24-31): Faustin's basement, the cabaret club, the
// Bulgarin meeting room, the Bohan hideout, Brucie's garage, the bowling alley, Michelle's too-new apartment, United
// Liberty Paper. Made-up signs only.
import * as THREE from "three";
import { Batch, lam } from "../../../engine_bornlore/build";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, room, sofa, armchair, table, chair, stool, desk, officeChair, shelf, picture, rug, bed, curtains,
  lamp, rng, lump, MAT, ground, cityBlock, carton, bottles, plant, mug, paintTex, doorLeaf, toonify, sportsCar, crtTV, counter, fridge, books, sedan } from "./nkit";
import { HM, neon, chainFence, trashCan, hydrant, streetLamp, lanePaint } from "./hkit";
import { crate, drum } from "./wkit";
import type { SetDef } from "./types";

const pipes = (b: Batch, x0: number, x1: number, y: number, z: number, n: number) => { for (let k = 0; k < n; k++) rod(b, MAT.rust(), [x0, y - k * 0.18, z + k * 0.05], [x1, y - k * 0.18, z + k * 0.05], 0.05 + (k % 2) * 0.03, 10); };

// ---------------- 24. Faustin's basement ----------------
const buildBasement = (R: THREE.Group) => {
  const b = new Batch(), X0 = -3.5, X1 = 3.5, Z0 = -3, Z1 = 3, H = 2.7;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("concreteWorn", 2.5, "#8a8a84"), wall: T("concreteWorn", 2, "#9aa098"), ceil: C("#6a6a66"), holes: [{ side: "e", a: 1.8, w: 1.0, y0: 0, y1: 2.05, kind: "door" }] });
  doorLeaf(b, X1 + 0.09, 1.8, -Math.PI / 2, 0.95, 2.0, "#5a5e5a", 0.2);
  pipes(b, X0, X1, H - 0.15, Z0 + 0.25, 3); rod(b, MAT.rust(), [X0 + 0.4, 0, Z0 + 0.3], [X0 + 0.4, H, Z0 + 0.3], 0.08, 10);
  // the chair in the middle (where they sit you down), crates, a workbench, drums, a drain
  chair(b, 0, 0.2, Math.PI, "#5a4a3a"); put(b, new THREE.CircleGeometry(0.15, 12).rotateX(-Math.PI / 2), C("#2a2a2a"), at(0.6, 0.005, 0.8));
  for (const [x, z, y] of [[-2.6, -2.2, 0], [-2.6, -2.2, 0.6], [-1.6, -2.4, 0], [2.5, -2.2, 0], [2.6, -1.5, 0]] as [number, number, number][]) crate(b, x, y, z, 0.2 + x * 0.1, 1.0, 0.6, 0.7);
  box(b, MAT.darkWood(), X0 + 0.1, 0.85, 0.5, X0 + 0.8, 0.9, 2.5); for (const z of [0.6, 2.4]) box(b, MAT.darkWood(), X0 + 0.15, 0, z - 0.04, X0 + 0.75, 0.85, z + 0.04);
  for (let k = 0; k < 3; k++) R.add(drum(b, X1 - 0.5, 0, -0.3 + k * 0.65, "#4a5a6a"));
  // the one bare bulb (accent): hot pool from above
  rod(b, C("#1a1a1a"), [0, H, 0.1], [0, H - 0.6, 0.1], 0.008, 4); lamp(R, 0, H - 0.65, 0.1, "#ffd090", 2.6, 4.2, 0.06);
  b.build(R);
};
export const BASEMENT: SetDef = {
  key: "faustin_basement", title: "24. Faustin's basement", light: "nightin",
  plan: "Danger: one hard bare-bulb pool from above (harsh warm), green-grey concrete falling off to violet dark. Accent: the bulb.",
  sun: [0.2, 0.9, 0.3], vol: 0.012, tweak: { lit: [0.5, 0.52, 0.6], shade: [0.16, 0.16, 0.26], lift: [0.035, 0.035, 0.07] },
  cam: { look: [0, 1.0, 0], r: 3.2, el: 16, az: 20, sweep: 50, fov: 56 }, niko: [-0.9, 0, -0.6], nikoDir: [0.6, 1],
  build: buildBasement,
};

// ---------------- 25. Perestroika: Faustin's cabaret club ----------------
const buildCabaret = (R: THREE.Group) => {
  const b = new Batch(), X0 = -6, X1 = 6, Z0 = -6, Z1 = 5, H = 5;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("oldfloor", 1.5, "#5a2a2a"), wall: T("velvet", 1.2, "#5a1e3a"), ceil: C("#1e1420"), cornice: "#c89a4a", skirt: "#2a1418" });
  // the stage + a gathered red curtain + footlights, a hot spot on the stage
  box(b, T("cherry", 1.2, "#4a2018"), -4.5, 0, -6, 4.5, 0.8, -3.6); box(b, std("nkGoldTrim", { color: "#d8a84a", metalness: 0.8, roughness: 0.3 }), -4.6, 0.75, -3.65, 4.6, 0.82, -3.5);
  const cg = new THREE.PlaneGeometry(9, 4.2, 40, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, 0.12 * Math.sin(cp.getX(i) * 6));
  cg.computeVertexNormals(); put(b, cg.translate(0, 2.9, -5.6), T("velvet", 0.6, "#c81e2a"), undefined, true);
  for (const s of [-1, 1]) { const sg = new THREE.PlaneGeometry(1.4, 4.2, 10, 1), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.15 * Math.sin(sp.getX(i) * 9)); sg.computeVertexNormals(); put(b, sg.translate(s * 3.9, 2.9, -3.7), T("velvet", 0.6, "#a8162a"), undefined, true); }
  for (let x = -4; x <= 4; x += 0.8) mesh(R, new THREE.SphereGeometry(0.05, 8, 6), glow("nkFoot", "#ffd890", 2.4), at(x, 0.85, -3.55), false);
  lamp(R, 0, 3.5, -4.5, "#ff6ad0", 2.8, 6, 0); lamp(R, 0, 2.0, -4.0, "#ffd890", 1.6, 4, 0);
  // round tables with table lamps, booths, a bar on the side, the roof-terrace door
  for (let k = 0; k < 6; k++) { const x = -3.6 + (k % 3) * 3.6, z = -1.2 + Math.floor(k / 3) * 2.6; table(b, x, z, 0, 0.9, 0.9, 0.74, T("cherry", 1, "#3a1a14"), C("#f2e8e0"));
    put(b, new THREE.ConeGeometry(0.1, 0.12, 12, 1, true).translate(0, 1.02, 0), lam("nkTLShade", () => ({ color: "#ffb0c8", side: THREE.DoubleSide })), at(x, 0, z)); lamp(R, x, 0.97, z, "#ffb080", 0.8, 1.8, 0.025);
    chair(b, x - 0.6, z + 0.3, Math.PI / 2 + 0.4, "#2a1418"); chair(b, x + 0.6, z + 0.3, -Math.PI / 2 - 0.4, "#2a1418"); bottles(b, x + 0.1, 0.75, z, 1, k + 3, 0.1, ["#d8e0e0"]); }
  for (const s of [-1, 1]) sofa(b, s * (X1 - 0.5), 1.2, s > 0 ? -Math.PI / 2 : Math.PI / 2, 3.2, T("velvet", 0.6, "#8a1e4a"));
  box(b, C("#1a1a20"), -1, 0, Z1 - 0.02, 1, 2.3, Z1); neon(R, "PERESTROIKA", "#ff4ad8", 0, 3.4, Z1 - 0.05, Math.PI, 0.5, "bold 120px Georgia");
  for (const x of [-3, 0, 3]) { put(b, new THREE.SphereGeometry(0.35, 16, 12), std("nkChand", { color: "#ffe0a0", emissive: "#ffb060", emissiveIntensity: 0.8, metalness: 0.5, roughness: 0.2 }), at(x, H - 0.8, 0)); rod(b, C("#c89a4a"), [x, H, 0], [x, H - 0.5, 0], 0.01, 4); }
  b.build(R);
};
export const CABARET: SetDef = {
  key: "perestroika", title: "25. Faustin's cabaret club", light: "nightin",
  plan: "Decadent, crazy: magenta + violet stage light, warm table lamps, a hot spot on the stage. Accent: the red stage curtain.",
  sun: [0, 0.8, 0.6], vol: 0.01, tweak: { lit: [0.6, 0.45, 0.75], shade: [0.26, 0.16, 0.3], lift: [0.05, 0.03, 0.06] }, world: { sat: 1.15 },
  cam: { look: [0, 1.7, -3.6], r: 7.8, el: 13, az: 0, sweep: 35, fov: 54 }, niko: [-2.2, 0, -2.6], nikoDir: [0.3, -1],
  build: buildCabaret,
};

// ---------------- 26. The Bulgarin meeting room ----------------
const buildMeeting = (R: THREE.Group) => {
  const b = new Batch(), X0 = -4, X1 = 4, Z0 = -3, Z1 = 3, H = 3.2;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("concreteWorn", 2.5, "#8a8c88"), wall: { n: T("corr2", 1.5, "#8a9294"), w: T("plasterPaint", 2, "#a8aca4"), e: T("plasterPaint", 2, "#a8aca4"), s: T("plasterPaint", 2, "#a8aca4") },
    ceil: C("#5a5c5e"), holes: [{ side: "w", a: 0, w: 3.4, y0: 1.0, y1: 2.6, mull: 3 }, { side: "s", a: 2.6, w: 1.0, y0: 0, y1: 2.1, kind: "door" }], skirt: "#4a4c4e" });
  for (let k = 0; k < 14; k++) box(b, C("#d8dcd8"), X0 + 0.04, 1.0 + k * 0.115, -1.7, X0 + 0.07, 1.04 + k * 0.115, 1.7); // blinds: the light comes through in stripes
  // the long table, chairs down both sides, the empty chair at the head (accent), a crate stack, a catwalk rail outside
  table(b, 0.3, 0, Math.PI / 2, 3.6, 1.1, 0.76, T("cherry", 1.2, "#3a2a24"));
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) officeChair(b, 0.3 + s * 0.85, -1.1 + k * 1.1, s > 0 ? -Math.PI / 2 : Math.PI / 2, "#2a2a30");
  officeChair(b, 0.3, -2.2, 0, "#5a1e1e");
  for (let k = 0; k < 4; k++) crate(b, X1 - 0.8, k * 0.6, -2.0 + (k % 2) * 0.1, 0.1, 1.2, 0.6, 0.8);
  desk(R, b, X1 - 1, 1.8, -Math.PI / 2, 1.4, MAT.darkWood(), true, 9); mug(b, 0.3, 0.76, -1.2, "#e8e2d6"); mug(b, 0.6, 0.76, 0.6, "#e8e2d6");
  for (const z of [-1.2, 0, 1.2]) { box(b, C("#e8ecf0"), -0.6, H - 0.08, z - 0.06, 1.2, H - 0.02, z + 0.06); lamp(R, 0.3, H - 0.2, z, "#e8f2ff", 0.7, 3.5, 0); }
  b.build(R);
};
export const MEETING: SetDef = {
  key: "bulgarin_meet", title: "26. The Bulgarin meeting room", light: "interior",
  plan: "Betrayal: cold white top light, sun through the blinds in stripes, steel grey, one green desk lamp. Accent: the empty chair at the head of the table.",
  sun: [-0.8, 0.45, 0.4], vol: 0.004, tweak: { lit: [1.8, 1.9, 2.0], shade: [0.36, 0.4, 0.48], lift: [0.04, 0.045, 0.06] }, world: { sat: 0.75 },
  cam: { look: [0.3, 1.1, -0.6], r: 3.6, el: 16, az: 30, sweep: 45, fov: 56 }, niko: [-1.6, 0, -1.9], nikoDir: [0.6, 1],
  build: buildMeeting,
};

// ---------------- 27. The Bohan hideout ----------------
const graffiti = (R: THREE.Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, key: string, word: string, c1: string, c2: string) =>
  mesh(R, new THREE.PlaneGeometry(w, h), Object.assign(paintTex("graf" + key, w, h, (g, W, H) => { g.clearRect(0, 0, W, H); g.font = `bold ${H * 0.55}px Impact, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    g.strokeStyle = "#1a1a1a"; g.lineWidth = H * 0.12; g.strokeText(word, W / 2, H / 2); g.fillStyle = c1; g.fillText(word, W / 2, H / 2); g.strokeStyle = c2; g.lineWidth = H * 0.03; g.strokeText(word, W / 2, H / 2); }, true), { transparent: true }), at(x, y, z, yaw), false);
const buildBohan = (R: THREE.Group) => {
  const b = new Batch(), r = rng(270);
  ground(b, HM.walk(), -40, -20, 40, 1); ground(b, T("asphalt2", 5, "#8a8a8e"), -40, 1, 40, 12);
  // the walk-up (Mallorie's cousins'): brick, a stoop with railings, fire escape; neighbours run down + boarded windows
  cityBlock(R, b, 0, -6, 0, 12, 10, 3, { brick: "red", shop: "#3a2a2a", seed: 31, escape: true });
  box(b, HM.concrete(), -1.6, 0, -6, 1.6, 1.2, -4.4); for (let k = 0; k < 5; k++) box(b, HM.concrete(), -1.2, 0, -4.4 + k * 0.3, 1.2, 1.2 - k * 0.24, -4.1 + k * 0.3);
  for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) rod(b, MAT.black(), [s * 1.3, 1.2 - k * 0.2, -4.5 + k * 0.3], [s * 1.3, 2.1 - k * 0.2, -4.5 + k * 0.3], 0.02, 5); rod(b, MAT.black(), [s * 1.3, 2.1, -4.5], [s * 1.3, 1.1, -2.9], 0.025, 5); }
  cityBlock(R, b, -13, -6, 0, 12, 10, 4, { brick: "dark", shop: "#2a2a2a", sign: "CHECKS CASHED", signCol: "#ffd23a", seed: 32 });
  cityBlock(R, b, 13, -6, 0, 12, 10, 2, { brick: "london", shop: "#2a3a2a", sign: "JERK CHICKEN", signCol: "#7aff6a", seed: 33 });
  graffiti(R, -13, 1.8, -5.85, 0, 6, 1.6, "a", "BOHAN", "#3ad8c8", "#ffe23a"); graffiti(R, 13, 1.6, -5.85, 0, 5, 1.2, "b", "KINGZ", "#ffd23a", "#ff3a7a");
  for (let k = 0; k < 5; k++) box(b, T("brownPlanks", 0.6, "#8a7058"), -17 + k * 2.2, 4.6, -5.95, -16.1 + k * 2.2, 6.2, -5.88); // boarded windows
  chainFence(R, b, [6.5, -0.2], [20, -0.2], 2.2, false); trashCan(b, 4, -0.6); hydrant(b, -5, 0.5);
  for (let k = 0; k < 4; k++) put(b, lump(k + 90, 0.35, 0.4, 0.35, 1, 0.25), C("#1e1e22"), at(5 + r(), 0.2, -1.5 - r()));
  put(b, new THREE.BoxGeometry(1.8, 0.8, 0.9), T("velvet", 0.5, "#6a5a3a"), at(9, 0.4, -2.5, 0.3)); // a dumped sofa
  const car = toonify(sedan("#4a2a5a")); car.position.set(-8, 0, 4); car.rotation.y = Math.PI / 2; R.add(car);
  for (const x of [-20, 20]) streetLamp(R, b, x, 0.6, Math.PI / 2, []);
  cityBlock(R, b, 0, 22, Math.PI, 60, 10, 4, { brick: "red", seed: 34 });
  b.build(R);
};
export const BOHAN: SetDef = {
  key: "bohan", title: "27. The Bohan hideout", light: "golden",
  plan: "Low but together: warm late sun on brick, long shadows, violet shade, graffiti in teal + yellow. Accent: the stoop.",
  sun: [-0.7, 0.45, 0.55], vol: 0.006, tweak: { el: 24 },
  cam: { look: [0, 2, -3], r: 14, el: 7, az: 15, sweep: 40 }, niko: [0.4, 1.2, -4.9], nikoDir: [0, 1],
  build: buildBohan,
};

// ---------------- 28. Brucie's garage ----------------
const buildGarage = (R: THREE.Group) => {
  const b = new Batch(), X0 = -6, X1 = 6, Z0 = -5, Z1 = 5, H = 4.6;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("concreteWorn", 2, "#c8ccd0"), wall: { n: T("corr2", 1.5, "#d8dce0"), s: T("plasterPaint", 2, "#e0e4e8"), e: T("plasterPaint", 2, "#e0e4e8"), w: T("plasterPaint", 2, "#e0e4e8") },
    ceil: C("#9aa0a8"), holes: [{ side: "s", a: 0, w: 5, y0: 0, y1: 3.6, kind: "gap" }] });
  for (let x = X0; x < X1; x += 0.6) box(b, C("#2a2a30"), x, 0.003, -0.05, x + 0.3, 0.006, 0.05); // painted floor stripe
  // the flashy car on the lift (accent), a second car under a cover, tool walls, a tyre stack, a gym bench + weights
  for (const s of [-1, 1]) { box(b, std("nkLift", { color: "#d8282a", roughness: 0.4 }), s * 1.3 - 0.15, 0, -1.5, s * 1.3 + 0.15, 1.6, -1.2); box(b, MAT.steel(), s * 1.3 - 0.1, 1.4, -3.4, s * 1.3 + 0.1, 1.5, 0.6); }
  const car = toonify(sportsCar("#ff7a1a")); car.position.set(0, 1.5, -1.4); R.add(car);
  put(b, lump(5, 2.3, 0.75, 1.0, 2, 0.12), T("satin", 0.6, "#8a8a9a"), at(-3.3, 0, 2.2, Math.PI / 2));
  for (let k = 0; k < 4; k++) box(b, MAT.darkWood(), X0 + 0.05, 1 + k * 0.6, -4.6, X0 + 0.35, 1.04 + k * 0.6, 2); // pegboard shelves
  box(b, C("#c8b48a"), X0 + 0.01, 0.9, -4.6, X0 + 0.03, 3.4, 2); for (let k = 0; k < 30; k++) box(b, MAT.chrome(), X0 + 0.03, 1.1 + (k % 6) * 0.38, -4.4 + Math.floor(k / 6) * 1.2, X0 + 0.07, 1.35 + (k % 6) * 0.38, -4.3 + Math.floor(k / 6) * 1.2);
  for (let k = 0; k < 5; k++) put(b, new THREE.TorusGeometry(0.32, 0.12, 8, 18).rotateX(Math.PI / 2), MAT.rubber(), at(X1 - 0.6, 0.12 + k * 0.24, -4.2));
  box(b, C("#2a2a2e"), 3, 0.4, 2.0, 4.6, 0.5, 2.4); for (const x of [3.1, 4.5]) box(b, C("#2a2a2e"), x - 0.04, 0, 2.0, x + 0.04, 0.4, 2.4);
  rod(b, MAT.chrome(), [2.6, 1.2, 2.2], [5.0, 1.2, 2.2], 0.02, 8); for (const x of [2.8, 4.8]) put(b, new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18).rotateZ(Math.PI / 2), C("#1a1a1a"), at(x, 1.2, 2.2));
  neon(R, "BRUCIE", "#3ad8ff", 0, 3.6, Z0 + 0.06, 0, 0.6, "bold 150px Arial");
  for (let x = -4; x <= 4; x += 2.6) { box(b, C("#f2f6ff"), x - 0.7, H - 0.1, -2.6, x + 0.7, H - 0.04, -2.4); lamp(R, x, H - 0.2, -2.5, "#eef4ff", 1.0, 6, 0); }
  ground(b, T("asphalt2", 5, "#8a8a8e"), -20, 5, 20, 25);
  b.build(R);
};
export const GARAGE: SetDef = {
  key: "brucie_garage", title: "28. Brucie's garage", light: "interior",
  plan: "Loud, flashy: bright white-blue shop light, chrome, a candy-orange car up on the lift. Accent: the car.",
  sun: [0.2, 0.55, 0.81], vol: 0.002, tweak: { lit: [2.0, 2.1, 2.3], shade: [0.62, 0.66, 0.78], lift: [0.06, 0.065, 0.08], sunCol: "#f0f6ff" }, world: { sat: 1.15 },
  cam: { look: [0, 1.6, -1.6], r: 6.2, el: 14, az: 25, sweep: 35, fov: 54 }, niko: [2.2, 0, 0.6], nikoDir: [-0.5, 1],
  build: buildGarage,
};

// ---------------- 29. The bowling alley ----------------
const pinGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.055, 0.08], [0.06, 0.14], [0.03, 0.25], [0.022, 0.29], [0.035, 0.34], [0.025, 0.38], [0, 0.39]].map(([a, c]) => new THREE.Vector2(a, c)), 14); })();
const buildBowling = (R: THREE.Group) => {
  const b = new Batch(), X0 = -7, X1 = 7, Z0 = -22, Z1 = 6, H = 4;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: HM.carpet("#3a2a5a"), wall: T("plasterPaint", 2, "#2a2440"), ceil: C("#16141e") });
  // six glossy lanes with gutters, arrows, pins at the far end, ball returns, seats + score screens
  for (let k = 0; k < 6; k++) { const x = -5.4 + k * 2.16; box(b, toonLane(), x - 0.53, 0, -19, x + 0.53, 0.06, 0); for (const s of [-1, 1]) box(b, C("#2a2a30"), x + s * 0.53 - 0.12, 0, -19, x + s * 0.53 + 0.12, 0.03, 0);
    for (let a = 0; a < 5; a++) put(b, new THREE.ConeGeometry(0.03, 0.09, 3).rotateX(-Math.PI / 2), C("#5a2a1a"), at(x - 0.3 + a * 0.15, 0.065, -4.5));
    for (const [i, j] of [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-3, 3], [-1, 3], [1, 3], [3, 3]]) put(b, pinGeo(), C("#f6f4ee"), at(x + i * 0.15, 0.06, -17.4 - j * 0.26));
    box(b, C("#1a1a20"), x - 0.53, 0, -19.8, x + 0.53, 1.2, -19.1); box(b, std("nkReturn" + (k % 3), { color: ["#d83a8a", "#3a8ad8", "#e8b03a"][k % 3], roughness: 0.3 }), x + 0.62, 0, 1.0, x + 1.0, 0.7, 2.2);
    for (let q = 0; q < 3; q++) put(b, new THREE.SphereGeometry(0.11, 14, 10), std("nkBall" + q, { color: ["#2a5ad8", "#d82a4a", "#1a1a1a"][q], roughness: 0.15, metalness: 0.3 }), at(x + 0.81, 0.8, 1.2 + q * 0.3));
    mesh(R, new THREE.PlaneGeometry(1.6, 0.8), paintTex("score" + k, 1.6, 0.8, (g, W, Hh) => { g.fillStyle = "#0a1a4a"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#ffd23a"; g.font = `bold ${Hh * 0.22}px Arial`; g.fillText(k === 2 ? "ROMAN  9  X  7" : "PLAYER " + (k + 1), 20, Hh * 0.35); g.fillStyle = "#fff"; g.fillText(k === 2 ? "NIKO   3  2  /" : "- - - -", 20, Hh * 0.75); }), at(x, 3.4, -1.0, 0, -0.1), false); }
  for (let k = 0; k < 3; k++) sofa(b, -4.3 + k * 4.3, 3.6, Math.PI, 2.4, T("velvet", 0.5, ["#c82a6a", "#2a6ac8", "#c8a02a"][k]));
  // neon stripes on the walls (pink + blue), the pin deck lit, a snack counter
  for (const [x, c] of [[X0 + 0.02, "#ff3aa8"], [X1 - 0.02, "#3ab8ff"]] as [number, string][]) for (const y of [2.6, 3.0]) box(b, glow("nkNeonStripe" + c, c, 2.4), x - 0.02, y, -18, x + 0.02, y + 0.05, 5);
  box(b, glow("nkPinDeck", "#fff2d8", 1.4), X0, 1.3, -19.95, X1, 1.5, -19.9); lamp(R, 0, 2, -17, "#ffe8c8", 2.2, 9, 0); lamp(R, -3, 3.3, 1, "#ff6ac8", 1.4, 7, 0); lamp(R, 3, 3.3, 1, "#6ac8ff", 1.4, 7, 0);
  counter(b, X0 + 1, 5.3, X0 + 4.5, 0, C("#c83a6a"), C("#e8e0d0"), -1);
  b.build(R);
};
const toonLane = () => lam("nkLane", () => ({ color: "#e8b878" }));
export const BOWLING: SetDef = {
  key: "bowling", title: "29. The bowling alley", light: "nightin",
  plan: "Comic relief: glossy lanes under warm light, neon pink + blue on the walls, a dark ceiling. Accent: the pins.",
  sun: [0, 0.85, 0.5], vol: 0.004, tweak: { lit: [0.75, 0.7, 0.85], shade: [0.3, 0.26, 0.42], lift: [0.05, 0.04, 0.08] }, world: { sat: 1.2 },
  cam: { look: [0, 1.0, -9], r: 11, el: 6, az: 0, sweep: 25, fov: 52 }, niko: [-1.2, 0, -3.2], nikoDir: [0, -1],
  build: buildBowling,
};

// ---------------- 30. Michelle's apartment (everything brand new) ----------------
const tag = (R: THREE.Object3D, x: number, y: number, z: number) => { mesh(R, new THREE.PlaneGeometry(0.07, 0.11), sm2(), at(x, y, z, (x * 7.3) % 0.4), false); };
const sm2 = () => paintTex("pricetag", 0.07, 0.11, (g, W, H) => { g.fillStyle = "#ff8a1a"; g.fillRect(0, 0, W, H); g.fillStyle = "#1a1a1a"; g.font = `bold ${W * 0.3}px Arial`; g.textAlign = "center"; g.fillText("$", W / 2, H * 0.45); g.fillText("99", W / 2, H * 0.8); });
const buildMichelle = (R: THREE.Group) => {
  const b = new Batch(), X0 = -3, X1 = 3, Z0 = -2.6, Z1 = 2.6, H = 2.7;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: T("woodFloor", 1.6, "#d8c8b0"), wall: T("plasterPaint", 2, "#f2f2ee"), ceil: C("#fafaf6"),
    holes: [{ side: "n", a: 0.6, w: 2.4, y0: 0.5, y1: 2.4, mull: 2 }], skirt: "#ffffff" });
  // a sofa still in plastic, a glass coffee table, a TV still in its box, a lamp with its tag, cartons, a showroom plant
  sofa(b, -0.6, 1.4, Math.PI, 2.1, C("#9aa8b0")); mesh(R, new THREE.BoxGeometry(2.2, 0.9, 0.95), std("nkPlastic", { color: "#e8f4ff", transparent: true, opacity: 0.25, roughness: 0.05 }), at(-0.6, 0.45, 1.4), false);
  box(b, MAT.chrome(), -1.1, 0, 0.2, -0.1, 0.4, 0.75); mesh(R, new THREE.BoxGeometry(1.1, 0.02, 0.6), std("nkGlassTop", { color: "#cfe8f0", transparent: true, opacity: 0.45, roughness: 0.03 }), at(-0.6, 0.41, 0.475), false);
  carton(b, 1.8, 0, 1.6, -0.3, 1.2, 0.8, 0.25, "#d8c8a8"); mesh(R, new THREE.PlaneGeometry(0.9, 0.4), paintTex("tvbox", 0.9, 0.4, (g, W, Hh) => { g.fillStyle = "#1a2a4a"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#fff"; g.font = `bold ${Hh * 0.35}px Arial`; g.fillText("HD TV 42\"", 14, Hh * 0.6); }), at(1.8, 0.45, 1.73, Math.PI - 0.3), false);
  for (let k = 0; k < 4; k++) carton(b, -2.4 + (k % 2) * 0.55, Math.floor(k / 2) * 0.4, -2.0, 0.1 * k, 0.5, 0.4, 0.45, "#c8a878");
  rod(b, MAT.chrome(), [2.4, 0, -1.8], [2.4, 1.6, -1.8], 0.015, 6); put(b, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 16, 1, true).translate(0, 1.7, 0), lam("nkLampShadeW", () => ({ color: "#f8f6f0", side: THREE.DoubleSide })), at(2.4, 0, -1.8)); lamp(R, 2.4, 1.6, -1.8, "#fff2d8", 0.8, 3.5, 0);
  plant(b, -2.5, 0, 1.9, 2.0, "#ffffff"); table(b, 1.4, -0.6, 0, 1.2, 0.7, 0.76, C("#ffffff")); for (const s of [-1, 1]) chair(b, 1.4 + s * 0.45, -0.1, Math.PI, "#e8e8e8");
  rug(R, -0.6, 0.6, 0, 2.6, 1.8, "michelle", "#d8e8ec", "#3ab0b8", "#ffffff");
  picture(R, b, 0.6, 1.6, Z1 - 0.01, Math.PI, 1.2, 0.8, "stockArt", (g, W, Hh) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#3ab0b8"; g.beginPath(); g.arc(W * 0.4, Hh * 0.5, Hh * 0.3, 0, 6.3); g.fill(); g.fillStyle = "#e8e0d0"; g.fillRect(W * 0.55, Hh * 0.2, W * 0.3, Hh * 0.6); }, "#c8c8c8");
  // the price tags (the accent): on the sofa plastic, the lamp, the table, the chairs, the plant, the picture
  for (const [x, y, z] of [[-1.5, 0.75, 1.9], [0.3, 0.75, 0.9], [2.4, 1.45, -1.65], [1.95, 0.7, -0.6], [0.9, 0.5, -0.1], [-2.3, 0.4, 1.9], [0.1, 1.15, 2.5], [1.0, 0.95, -0.05]] as [number, number, number][]) tag(R, x, y, z);
  b.build(R);
};
export const MICHELLE: SetDef = {
  key: "michelle_apt", title: "30. Michelle's apartment (all brand new)", light: "interior",
  plan: "Something's off: clean even showroom light, white + grey + one teal. Accent: the bright orange price tags hanging off everything.",
  sun: [0.3, 0.35, -0.89], vol: 0.002, tweak: { lit: [1.95, 1.85, 1.7], shade: [0.66, 0.66, 0.72], lift: [0.07, 0.07, 0.08] },
  cam: { look: [0, 0.9, 0.4], r: 3.2, el: 16, az: 160, sweep: 40, fov: 56 }, niko: [-0.2, 0, 2.0], nikoDir: [0, -1],
  build: buildMichelle,
};

// ---------------- 31. United Liberty Paper ----------------
const buildULP = (R: THREE.Group) => {
  const b = new Batch(), X0 = -4, X1 = 4, Z0 = -4, Z1 = 3, H = 2.9;
  room(R, b, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: HM.carpet("#7a7a6a"), wall: T("plasterPaint", 2, "#d8d0b8"), ceil: C("#e8e6dc"),
    holes: [{ side: "e", a: 0, w: 3, y0: 0.9, y1: 2.3, mull: 2 }, { side: "n", a: 2.2, w: 1.0, y0: 0, y1: 2.1, kind: "door" }], skirt: "#8a8270" });
  for (let k = 0; k < 11; k++) box(b, C("#e8e4d8"), X1 - 0.07, 0.9 + k * 0.13, -1.5, X1 - 0.04, 0.95 + k * 0.13, 1.5);
  // the boring front: a reception desk, paper boxes, a water cooler, a company sign; through the open door, the back room's monitor wall (accent)
  desk(R, b, -1.0, 0.6, 0, 1.8, C("#9a9488"), false, 11); officeChair(b, -1.0, -0.2, 0, "#3a3a44");
  for (let k = 0; k < 10; k++) carton(b, -3.4 + (k % 3) * 0.55, Math.floor(k / 3) * 0.32, -3.4, 0.05 * k, 0.5, 0.3, 0.38, "#e8e4d8");
  mesh(R, new THREE.PlaneGeometry(2.6, 0.5), paintTex("ulpSign", 2.6, 0.5, (g, W, Hh) => { g.fillStyle = "#2a3a5a"; g.fillRect(0, 0, W, Hh); g.fillStyle = "#e8e4d8"; g.font = `bold ${Hh * 0.42}px Georgia`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("UNITED LIBERTY PAPER", W / 2, Hh / 2); }), at(-1, 2.2, Z0 + 0.01), false);
  put(b, new THREE.CylinderGeometry(0.15, 0.15, 0.4, 14).translate(0, 1.25, 0), std("nkCooler", { color: "#9ad0ff", transparent: true, opacity: 0.55 }), at(X0 + 0.4, 0, 1.5)); box(b, C("#e8e8e8"), X0 + 0.22, 0, 1.32, X0 + 0.58, 1.05, 1.68);
  plant(b, X1 - 0.5, 0, 2.4, 1.6, "#8a8270");
  // the back room behind the door: dark, a wall of monitors glowing green-blue
  box(b, C("#2a2c34"), 0.6, 0, Z0 - 4, 4.6, H, Z0 - 3.9); box(b, C("#2a2c34"), 0.5, 0, Z0 - 4, 0.6, H, Z0); box(b, C("#2a2c34"), 4.6, 0, Z0 - 4, 4.7, H, Z0); box(b, HM.carpet("#3a3a40"), 0.5, -0.1, Z0 - 4, 4.7, 0, Z0); box(b, C("#1a1a20"), 0.5, H, Z0 - 4, 4.7, H + 0.1, Z0);
  for (let r2 = 0; r2 < 3; r2++) for (let k = 0; k < 5; k++) mesh(R, new THREE.PlaneGeometry(0.7, 0.45), glow("nkMon" + ((r2 + k) % 3), ["#3ad8a8", "#4a9aff", "#9ae8ff"][(r2 + k) % 3], 1.2), at(1.0 + k * 0.78, 1.0 + r2 * 0.52, Z0 - 3.85), false);
  lamp(R, 2.6, 1.4, Z0 - 2.5, "#7ae0ff", 1.2, 4, 0);
  for (const x of [-2, 1]) { box(b, glow("nkFluoro", "#f2fff0", 1.2), x - 0.6, H - 0.06, -0.15, x + 0.6, H - 0.02, 0.15); lamp(R, x, H - 0.3, 0, "#e8fff0", 0.8, 5, 0); }
  b.build(R);
};
export const ULP: SetDef = {
  key: "ulp_office", title: "31. United Liberty Paper", light: "interior",
  plan: "The government, cold: flat fluorescent white-green, beige + grey, slatted window light. Accent: the wall of monitors in the back room.",
  sun: [0.9, 0.35, 0.25], vol: 0.002, tweak: { lit: [1.7, 1.8, 1.6], shade: [0.5, 0.54, 0.52], lift: [0.05, 0.06, 0.055] }, world: { sat: 0.7 },
  cam: { look: [0.6, 1.2, -2.5], r: 4, el: 10, az: 20, sweep: 40, fov: 56 }, niko: [-2.2, 0, -1.6], nikoDir: [0.4, 1],
  build: buildULP,
};
void armchair; void stool; void shelf; void bed; void curtains; void crtTV; void fridge; void books; void G; void lanePaint; void beam; void glow;
