// Pudding short: the three worlds (world build v1, 2026-11-10). Late-90s small-town California, built from the period
// photos in out/pudding/realrefs (90s checkout lanes, 90s supermarket fronts, 70s ranch houses):
//   STORE (origin): stucco + brick supermarket facing +z, arcade canopy, gable entrance tower with the sign, parking
//     lot, loading dock on the east side; inside: 4 checkout lanes, 11 gondola aisles (aisle 7 = pudding), back-wall
//     coolers, the manager's back office.
//   OFFICE (x = +300): the pudding company's sales office: desk, CRT, blinds, city view, glass wall to the sales floor.
//   HOUSE (x = -300): suburban street: the guy's ranch house + two-car garage (door = a posed DYN group), driveway,
//     neighbours either side with redwood side fences, houses across the street, street lamps.
// Realistic textures under the engine's ink + two-tone look (user 2026-11-10: "the uniqueness comes from the realistic
// world with cartoonish effect"). Story props (pudding cups to buy, trucks, phones) come later, step by step.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, tri, lam, nearLens } from "../../engine/build";
import { ctex, rep, rng, jit, grassHD } from "../../engine/paint";
import { refTree, TreeKind } from "../../engine/trees3d";
import { twoTone } from "../../engine/shade";

export type V3 = [number, number, number];
export const STORE: V3 = [0, 0, 0], OFFICE: V3 = [300, 0, 0], HOUSE: V3 = [-300, 0, 0];
export const FLOOR_Y = 0.15; // store floor, sidewalks, lawns
/** checkout lane centre lines (x); counters run z -4..-8.4, register at the front (z ~ -4.6) on the +x side */
export const LANES = [-14, -10, -6, -2];
/** gondola centre lines (x), aisles run z -13..-29; the pudding section is on gondola 3.6's -x face, z -21..-17 */
export const GONDOLAS = Array.from({ length: 11 }, (_, k) => -18 + 3.6 * k);
export const PUD_SHELF = { x: 3.6 - 0.55, z0: -21, z1: -17, aisleX: 1.8 };
export const MGR_DESK: V3 = [18.6, FLOOR_Y, -34.2];
/** r5: the Desk Set glb (desk 1.5 x 0.82 x 0.6 m, chair on +z) centred here; its top height */
export const MGR_DESK_SET: V3 = [18.6, FLOOR_Y, -34.4];
export const MGR_TOP = FLOOR_Y + 0.816;
/** r16b: where the user's PC stands (was the beige box computer): manager's desk, salesman's desk; yaw = front to the chair */
export const PC_SPOTS: [number, number, number, number][] = [[18.25, MGR_TOP, -34.55, -Math.PI / 2], [301.0, 0.77, -5.15, -Math.PI / 2]]; // r16b: screen faces +x in the pack -> -PI/2 turns it to the chair (+z)
/** r5: the airport (the user's Airport Pack + Tower + A340) lies out here, NE of the sales office */
export const AIRPORT: V3 = [650, 0, -450];
export const SALES_DESK: V3 = [301, FLOOR_Y, -4.8];
export const GARAGE = { x0: -299, x1: -292, z0: -8, z1: 0, doorX0: -298.2, doorX1: -292.8, doorH: 2.15 };
export const FENCE_X = -290.6; // the side fence between the hero driveway and the right-hand neighbour
/** parked cars (the split sedan glb, tinted): x, z, yaw, tint; hero = the guy's car in his driveway */
export const CARS: { x: number; z: number; yaw: number; tint: string; hero?: boolean }[] = [
  { x: -9.45, z: 12.65, yaw: Math.PI, tint: "#a9c4ff" }, { x: -14.85, z: 7.15, yaw: 0, tint: "#ffd2b8" }, { x: 20.25, z: 7.15, yaw: 0, tint: "#d8ffe0" },
  { x: -20.25, z: 20.35, yaw: 0, tint: "#ffffff" }, { x: -4.05, z: 25.85, yaw: Math.PI, tint: "#ffe9a8" },
  { x: -295.5, z: 3.0, yaw: Math.PI, tint: "#ffffff", hero: true }, { x: -281, z: 15.2, yaw: Math.PI / 2, tint: "#c8d8ff" }, { x: -318, z: 10.0, yaw: -Math.PI / 2, tint: "#ffc8c8" },
];
/** moving set pieces, posed per frame by the viewer / world (Harald rule: never a static copy of a prop that moves) */
/** user photo grounds (env.ts loadEnv fills these before the town builds; unset = the canvas painters) */
export const PHOTO: { asphalt?: THREE.Texture; tiles?: THREE.Texture; lawn?: THREE.Texture; tree?: boolean } = {};
/** street + store-front trees as the user's photo tree (env.ts instances these) when PHOTO.tree, else the painted refTree */
export const PHOTO_TREES: { x: number; y: number; z: number; h: number; seed: number }[] = [];
const yardTree = (b: Batch, kind: TreeKind, x: number, y: number, z: number, h: number, seed: number) => {
  if (!PHOTO.tree) return refTree(b, kind, x, y, z, h, seed);
  if (NO_TREE.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return;
  if (!nearLens(x, z, 0.55 * h + 0.8, y + h + 0.5) && Math.hypot(x + 300, z + 120) > 14) PHOTO_TREES.push({ x, y, z, h, seed }); // same lens cull as refTree
};
/** glb props placed by the builders, instanced by env.ts buildProps: x, y (ground), z, yaw */
export type PropKind = "bin" | "car2" | "sedan" | "trolley" | "truck" | "mbox" | "cbox"; // r15: mbox = user Mailbox LP, cbox = user Cardboard Box
export const PROPS: { kind: PropKind; x: number; y: number; z: number; yaw: number }[] = [];
/** r15: the tour lenses (World.tsx fills this before buildTownWorld; harald's sight lines are never set here) */
export const LENSES: { p: [number, number, number]; l: [number, number, number] }[] = [];
/** false when (x, z) is within r of a lens, or within half of a lens's centre line (lens -> look, first 30 m) */
const clearOfLens = (x: number, z: number, r = 3.5, half = 1.8) => LENSES.every(({ p, l }) => {
  const dx = l[0] - p[0], dz = l[2] - p[2], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, px = x - p[0], pz = z - p[2];
  if (Math.hypot(px, pz) < r) return false;
  const t = px * ux + pz * uz; return !(t > 0 && t < Math.min(30, L + 4) && Math.abs(px * uz - pz * ux) < half);
});
/** r15 (audit 4: empty foregrounds): a parked car in a stall unless a lens or an existing CARS car is there */
const parkIf = (k: number, x: number, z: number, yaw: number) => { if (CARS.some((c) => Math.hypot(c.x - x, c.z - z) < 2.2) || !clearOfLens(x, z)) return; prop(k < 0.75 ? "sedan" : "car2", x, 0, z, /* r16c: fewer cloned orange car2s */ yaw); };
const prop = (kind: PropKind, x: number, y: number, z: number, yaw = 0) => { if (!nearLens(x, z, 1.2, y + 2)) PROPS.push({ kind, x, y, z, yaw }); };
export const DYN = {
  garageDoor: null as THREE.Group | null,
  /** s12: the store front door glass, two sliding leaves (x 2..6, 6..10) */
  doorL: null as THREE.Group | null, doorR: null as THREE.Group | null,
  /** script r4 toggles (World views): the aisle-7 pudding faces full / emptied ("every store in town is out of pudding") */
  pudFull: null as THREE.Group | null, pudEmpty: null as THREE.Group | null,
  /** the hero garage: cases stacked along the walls, cases filling the middle (day: "so full he parks on the street"),
   *  and the night peeling set (tables of cups, label piles, food-bank boxes, folding chairs) */
  garageFill: null as THREE.Group | null, garageCenter: null as THREE.Group | null, peelSet: null as THREE.Group | null,
  /** r5 payoff props: desk phones (child "handset" lifts off the cradle), the hero's mailbox stuffed with label
   *  envelopes + flag up, envelope bundles and a ticket fan on the peeling table, the airliner over town */
  phoneMgr: null as THREE.Group | null, phoneSales: null as THREE.Group | null,
  mailOut: null as THREE.Group | null, payoff: null as THREE.Group | null, plane: null as THREE.Group | null,
  /** r5 user-pack slots (empty groups placed here, filled by env.ts): the corner mail drop box, the manager's desk set, the airport */
  dropBox: null as THREE.Group | null, deskSet: null as THREE.Group | null, airport: null as THREE.Group | null,
  /** r14: the terminal modules (env.ts buildAirport): their roof shadow is switched off for the views inside them */
  terminal: [] as THREE.Object3D[],
};
/** groups built outside the main batches (toggled sets), added to the root by buildTownWorld */
let EXTRA = new THREE.Group(); // story test run: a fresh group per build (a 2nd world in a dissolve re-parented the shared one)
/** footprints that must stay clear of trees (the new stores + their lots): x0, z0, x1, z1 */
const NO_TREE: [number, number, number, number][] = [];
/** night-only emissive materials (windows, lamps) and lights: on for night presets */
export const NIGHT_MATS: THREE.MeshLambertMaterial[] = [];
export const NIGHT_LIGHTS: THREE.Light[] = [];
/** look2: warm pools under the store troffers (refs 03/08: lit pools falling off to darker floor between); on only with the lens inside the store */
export const STORE_LAMPS: THREE.Light[] = [];

// ---------------- materials ----------------
const mats = new Map<string, THREE.Material>();
/** r5: a town material by key (for the reflection pass in s4Props) */
export const townMat = (key: string) => mats.get(key);
/** glossy (Phong) or matte (Lambert) two-tone material, cached by key */
const P = (key: string, p: THREE.MeshPhongMaterialParameters, spec?: string, shin = 30) => {
  let m = mats.get(key);
  if (!m) { m = spec ? twoTone(new THREE.MeshPhongMaterial({ ...p, specular: spec, shininess: shin })) : twoTone(new THREE.MeshLambertMaterial(p as THREE.MeshLambertMaterialParameters)); mats.set(key, m); }
  return m;
};
/** an emissive panel (fluorescent tube, lit window): emissive always on, or only at night (NIGHT_MATS) */
const glow = (key: string, color: string, emit: string, k = 1.6, night = false) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color, emissive: emit, emissiveIntensity: night ? 0 : k })); m.userData.k = k; mats.set(key, m); if (night) NIGHT_MATS.push(m); }
  return m;
};
/** an unlit painted face (signs, the city backdrop): reads as painted, never greyed by a side sun (LESSONS) */
const flat = (key: string, map: THREE.Texture, tint = "#e8e8e8") => {
  let m = mats.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial({ map, color: tint }); mats.set(key, m); }
  return m;
};

// ---------------- painted textures ----------------
const T = 1024;
const noise = (g: CanvasRenderingContext2D, r: () => number, n: number, w: number, h: number, dark: string, light: string, a = 0.12, s = 2.5) => {
  for (let i = 0; i < n; i++) { g.fillStyle = (r() < 0.5 ? dark : light) + (a * r()).toFixed(3) + ")"; g.fillRect(r() * w, r() * h, 1 + r() * s, 1 + r() * s); }
};
const blotch = (g: CanvasRenderingContext2D, r: () => number, n: number, w: number, h: number, col: string, rad: number, a = 0.08) => {
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, R = rad * (0.5 + r()), gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, col + (a * (0.4 + r())).toFixed(3) + ")"); gr.addColorStop(1, col + "0)"); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
};
/** store floor: 30 cm vinyl composition tiles (4 x 4 per 1.2 m), cream + grey-white chips, a light grout line */
const vinyl = () => ctex("pVinyl", T, T, (g, r) => {
  const n = 4, s = T / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = jit(r, (i + j) % 2 ? "#e2e6e3" : "#79a2a5" /* s12 r2: cool white + teal-grey */ /* look2 (user: store colours off vs refs): deeper teal checker like ref 08; r14: cream + mint checker (was cream/beige: white-floor glare, aisle lum .68) */, 0.03, 3, 0.1); g.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? "rgba(150,140,128,.12)" : "rgba(255,255,250,.16)"; g.fillRect(i * s + r() * s, j * s + r() * s, 2 + r() * 4, 2 + r() * 3); } // r2: soft + bigger (tour_v6 floor shimmer)
  }
  g.strokeStyle = "rgba(120,110,100,.3)"; g.lineWidth = 4;
  for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, T); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(T, k * s); g.stroke(); }
  blotch(g, r, 10, T, T, "rgba(150,135,120,", 140, 0.06); // scuffs
});
const ceilTile = () => ctex("pCeil", 512, 1024, (g, r) => { // 0.6 x 1.2 m lay-in tile with fissures + the T-bar grid
  g.fillStyle = "#e8e6df"; g.fillRect(0, 0, 512, 1024); noise(g, r, 6000, 512, 1024, "rgba(120,115,110,", "rgba(255,255,255,", 0.4, 3);
  g.fillStyle = "#c9c5bc"; g.fillRect(0, 0, 512, 10); g.fillRect(0, 0, 10, 1024);
});
const stucco = (key: string, base: string) => ctex(key, T, T, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, T, T); noise(g, r, 60000, T, T, "rgba(90,70,50,", "rgba(255,250,235,", 0.18, 2);
  blotch(g, r, 30, T, T, "rgba(120,90,60,", 160, 0.05); blotch(g, r, 20, T, T, "rgba(255,248,230,", 140, 0.06);
});
const brickT = () => ctex("pBrick", T, T, (g, r) => { // 24 x 8 cm bricks: 1024 px = 2.4 m
  g.fillStyle = "#8f8478"; g.fillRect(0, 0, T, T); const bw = T / 10, bh = T / 30;
  for (let row = 0; row < 30; row++) for (let c = -1; c < 11; c++) {
    const x = c * bw + (row % 2 ? bw / 2 : 0); g.fillStyle = jit(r, "#a5583e", 0.12, 6, 0.15); g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
    g.fillStyle = "rgba(60,30,20,.15)"; g.fillRect(x + 3, row * bh + bh - 7, bw - 6, 4);
  }
  noise(g, r, 30000, T, T, "rgba(50,30,25,", "rgba(255,220,200,", 0.15, 2);
});
/** asphalt detail: one 4 m tile of fine aggregate (256 px/m), binder patches, hairline cracks */
const asphaltTile = () => PHOTO.asphalt ?? ctex("pAsphTile", 1024, 1024, (g, r) => {
  g.fillStyle = "#5c5a61"; g.fillRect(0, 0, 1024, 1024);
  blotch(g, r, 14, 1024, 1024, "rgba(40,38,48,", 220, 0.12); blotch(g, r, 10, 1024, 1024, "rgba(150,145,140,", 200, 0.06);
  noise(g, r, 120000, 1024, 1024, "rgba(25,22,30,", "rgba(205,200,192,", 0.45, 3);
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(28,26,32,.55)"; g.lineWidth = 1.5; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
});
type Marks = (g: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, px: number) => void;
/** a paved area: the tiled asphalt + its painted markings on a transparent overlay 1 cm up (polygon offset, no shadow) */
const paved = (b: Batch, nc: Batch, key: string, x0: number, z0: number, x1: number, z1: number, y: number, marks: Marks) => {
  ground(b, P(key + "A", { map: asphaltTile() }, "#30303a", 10), x0, z0, x1, z1, y, 4);
  const W = 4096, H = Math.min(4096, Math.round((W * (z1 - z0)) / (x1 - x0))), px = W / (x1 - x0);
  const t = ctex(key + "Mk", W, H, (g) => { g.clearRect(0, 0, W, H); marks(g, (x) => (x - x0) * px, (z) => (z - z0) * px, px); });
  const m = P(key + "MkM", { map: t, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  nc.add(quad(V(x0, y + 0.01, z1), V(x1, y + 0.01, z1), V(x1, y + 0.01, z0), V(x0, y + 0.01, z0)), m);
};
const concreteCanvas = () => ctex("pConcrete", 512, 512, (g, r) => { // 1.5 m slab with a tooled joint on two edges
  g.fillStyle = "#dcd9d0"; g.fillRect(0, 0, 512, 512); noise(g, r, 14000, 512, 512, "rgba(110,105,100,", "rgba(255,255,250,", 0.16, 3); // r15: r11 neutral pale, softer grit
  blotch(g, r, 8, 512, 512, "rgba(120,110,100,", 120, 0.07); g.fillStyle = "rgba(90,84,78,.7)"; g.fillRect(0, 0, 512, 4); g.fillRect(0, 0, 4, 512);
});
export const concrete = () => concreteCanvas(); // r15 (audit 8): the tiles photo read as bathroom tile outdoors; every slab is the painted pour
const siding = (key: string, base: string) => ctex(key, 512, 512, (g, r) => { // 20 cm lap siding, 512 px = 1.6 m
  for (let k = 0; k < 8; k++) { const y = k * 64; const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, jit(r, base, 0.03, 2, 0.05)); gr.addColorStop(0.85, base); gr.addColorStop(1, "#00000055"); g.fillStyle = gr; g.fillRect(0, y, 512, 64); g.fillStyle = "rgba(40,30,30,.35)"; g.fillRect(0, y + 61, 512, 3); }
  noise(g, r, 8000, 512, 512, "rgba(80,60,50,", "rgba(255,250,240,", 0.12, 2);
});
const shingles = (key: string, base: string) => ctex(key, T, T, (g, r) => { // composition shingles, 1024 px = 3 m
  g.fillStyle = base; g.fillRect(0, 0, T, T); const rh = T / 22, sw = T / 10;
  for (let row = 0; row < 22; row++) for (let c = -1; c < 11; c++) { g.fillStyle = jit(r, base, 0.12, 4, 0.1); g.fillRect(c * sw + (row % 2) * sw * 0.5 + 2, row * rh, sw - 4, rh - 3); g.fillStyle = "rgba(20,15,15,.35)"; g.fillRect(c * sw + (row % 2) * sw * 0.5, row * rh + rh - 4, sw, 4); }
  noise(g, r, 50000, T, T, "rgba(20,18,18,", "rgba(255,240,220,", 0.2, 2);
});
const fenceT = () => ctex("pFence", 512, 512, (g, r) => { // 15 cm redwood boards, 512 px = 1.8 m
  for (let k = 0; k < 12; k++) { const x = k * 43; g.fillStyle = jit(r, "#9a5f42", 0.1, 4, 0.12); g.fillRect(x, 0, 43, 512); for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(70,40,28,.35)"; g.lineWidth = 1.2; g.beginPath(); const xx = x + 4 + r() * 35; g.moveTo(xx, 0); g.bezierCurveTo(xx + 5, 170, xx - 5, 340, xx + 2, 512); g.stroke(); } g.fillStyle = "rgba(40,22,16,.65)"; g.fillRect(x + 41, 0, 2, 512); }
  g.fillStyle = "rgba(30,20,14,.5)"; for (const y of [60, 440]) for (let k = 0; k < 12; k++) { g.fillRect(k * 43 + 8, y, 4, 4); g.fillRect(k * 43 + 30, y, 4, 4); } // nail heads at the rails
});
/** r14 dark 90s wood panelling: vertical boards 0.3 m with dark grooves, warm grain streaks (one 1.2 m tile) */
const woodPanelT = () => ctex("pWoodPanelT", 512, 512, (g, r) => {
  g.fillStyle = "#6a4128"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 4; k++) {
    const x = k * 128; g.fillStyle = ["#6e4329", "#643c25", "#73472b", "#5f3a24"][k]; g.fillRect(x, 0, 128, 512);
    for (let s = 0; s < 14; s++) { g.strokeStyle = r() < 0.5 ? "rgba(40,22,12,.25)" : "rgba(150,100,60,.18)"; g.lineWidth = 1 + r() * 2.5; g.beginPath(); const sx = x + 8 + r() * 112; g.moveTo(sx, 0); g.bezierCurveTo(sx + 6 - r() * 12, 170, sx + 6 - r() * 12, 340, sx + 4 - r() * 8, 512); g.stroke(); }
    g.fillStyle = "#2a1810"; g.fillRect(x, 0, 5, 512);
  }
});
const carpet = () => ctex("pCarpet", 512, 512, (g, r) => { g.fillStyle = "#5a5670"; /* r16c (verifier: muddy maroon): dusty violet-slate; #4a5a8a rendered loud royal blue */ g.fillRect(0, 0, 512, 512); noise(g, r, 30000, 512, 512, "rgba(24,30,56,", "rgba(150,165,210,", 0.18, 2.4); /* r2: softer, coarser (office floor shimmer in tour_r2) */ blotch(g, r, 6, 512, 512, "rgba(40,45,60,", 90, 0.08); });
const garageDoorT = () => ctex("pGarageDoor", 1024, 512, (g, r) => { // 4 sections x 8 raised panels, a window row on top
  g.fillStyle = "#ece8de"; g.fillRect(0, 0, 1024, 512); const sh = 128, pw = 1024 / 8;
  for (let s = 0; s < 4; s++) for (let k = 0; k < 8; k++) {
    const x = k * pw + 10, y = s * sh + 14, w = pw - 20, h = sh - 28;
    if (s === 0) { g.fillStyle = "#3d4a5c"; g.fillRect(x + 6, y + 8, w - 12, h - 16); g.fillStyle = "rgba(220,235,255,.35)"; g.beginPath(); g.moveTo(x + 10, y + h - 12); g.lineTo(x + w * 0.5, y + 12); g.lineTo(x + w * 0.7, y + 12); g.lineTo(x + 30, y + h - 12); g.fill(); continue; }
    g.fillStyle = "rgba(150,140,128,.45)"; g.fillRect(x, y + h - 5, w, 5); g.fillRect(x + w - 5, y, 5, h); g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(x, y, w, 4); g.fillRect(x, y, 4, h);
  }
  g.fillStyle = "rgba(90,84,76,.6)"; for (let s = 1; s < 4; s++) g.fillRect(0, s * sh - 2, 1024, 4);
  noise(g, r, 9000, 1024, 512, "rgba(100,90,80,", "rgba(255,255,255,", 0.1, 2);
});
/** shelf product faces: rows of boxes, cans, bottles and bags in saturated packaging (no real brands) */
const products = (k0: number) => { const k = ((k0 % 6) + 6) % 6 + 6 * Math.floor(Math.abs(k0) / 6 % 2); return ctex("pProd" + k, 1024, 256, (g, r) => {
  g.fillStyle = "#2a2630"; g.fillRect(0, 0, 1024, 256);
  const pal = [["#3a64a8", "#e8e6de", "#6aa8b8", "#c8423a"], ["#2f7a8a", "#eef0ea", "#9cc4cc", "#3a5a98"], ["#e8e4d8", "#4a78b8", "#2f6a7a", "#d8dee0"], ["#5a8ac0", "#f0eee6", "#c84a3a", "#2f5a88"], ["#8ab8c8", "#3a5a90", "#eae6da", "#4a8a90"], ["#2a4a7a", "#dfe6e8", "#6a9ac8", "#b83a3a"]][k % 6]; // s12 r2: blue/teal/cream + a little red (ref 18: one base + one accent); was a rainbow
  let x = 0;
  while (x < 1024) {
    const kind = r(), w = kind < 0.4 ? 40 + r() * 46 : kind < 0.7 ? 34 + r() * 10 : 46 + r() * 30, h = kind < 0.4 ? 150 + r() * 95 : kind < 0.7 ? 110 + r() * 30 : 170 + r() * 70;
    const c = pal[Math.floor(r() * 4)], c2 = pal[Math.floor(r() * 4)], y = 256 - h, n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n && x < 1024; i++, x += w + 2) {
      if (kind >= 0.4 && kind < 0.7) { // cans: rounded, a label band, a lit stripe
        const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, "#00000066"); gr.addColorStop(0.3, "#ffffff00"); gr.addColorStop(0.45, "#ffffff55"); gr.addColorStop(0.6, "#ffffff00"); gr.addColorStop(1, "#00000066");
        g.fillStyle = "#c8c8cc"; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y + 10, w, h - 20); g.fillStyle = c2; g.fillRect(x, y + h * 0.4, w, h * 0.22); g.fillStyle = gr; g.fillRect(x, y, w, h);
      } else { // boxes / bags: a panel, a band, a "brand" bar, a picture blob, a top edge shadow
        g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = c2; g.fillRect(x, y + h * 0.18, w, h * 0.16);
        g.fillStyle = "#ffffffcc"; g.fillRect(x + w * 0.15, y + h * 0.22, w * 0.7, h * 0.07);
        g.fillStyle = pal[(Math.floor(r() * 4) + 1) % 4]; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.62, w * 0.3, h * 0.14, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 2, y + 2, 3, h - 4); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + w - 3, y, 3, h);
      }
    }
    x += 3;
  }
  g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 0, 1024, 18); // the shelf above shades the tops
}); };
/** the hero pudding: 4-pack sleeves of chocolate pudding cups (cardboard sleeve, cups showing below) */
const puddingT = () => ctex("pPudding", 1024, 256, (g, r) => {
  g.fillStyle = "#2a2630"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 8; i++) {
    const x = i * 128 + 4, w = 120, y = 256 - 150;
    for (let c = 0; c < 2; c++) { const cx = x + 30 + c * 60; g.fillStyle = "#f2efe6"; g.beginPath(); g.moveTo(cx - 26, y + 40); g.lineTo(cx + 26, y + 40); g.lineTo(cx + 21, 252); g.lineTo(cx - 21, 252); g.fill(); g.fillStyle = "#5a3020"; g.fillRect(cx - 24, y + 70, 48, 160); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(cx - 16, y + 72, 5, 150); }
    g.fillStyle = "#6b3420"; g.fillRect(x, y, w, 72); g.fillStyle = "#f2e2c2"; g.fillRect(x + 6, y + 8, w - 12, 26);
    g.fillStyle = "#6b3420"; g.font = "bold 20px Arial"; g.fillText("PUDDING", x + 14, y + 29);
    g.fillStyle = "#e8b04a"; g.beginPath(); g.ellipse(x + w - 22, y + 52, 14, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f2e2c2"; g.font = "bold 13px Arial"; g.fillText("CHOCOLATE", x + 10, y + 58);
  }
  g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 0, 1024, 18); noise(g, r, 4000, 1024, 256, "rgba(0,0,0,", "rgba(255,255,255,", 0.08, 2);
});
const textT = (key: string, w: number, h: number, bg: string, fg: string, lines: string[], font = "bold", border?: string) => ctex(key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = h * 0.06; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((s, i) => { const fs = i === 0 ? h * (lines.length > 1 ? 0.38 : 0.6) : h * 0.16; g.font = `${font} ${fs}px Arial`; g.fillText(s, w / 2, lines.length > 1 ? (i === 0 ? h * 0.36 : h * 0.62 + (i - 1) * h * 0.18) : h / 2); });
});
const signLetters = () => ctex("pSign", 2048, 512, (g) => { // red channel letters on the cream tower panel
  g.fillStyle = "#efe2c4"; g.fillRect(0, 0, 2048, 512); g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 250px Georgia"; g.fillStyle = "#7a1e1a"; g.fillText("VALLEY FOODS", 1030, 268); g.fillStyle = "#c8322a"; g.fillText("VALLEY FOODS", 1024, 260);
  g.font = "bold 70px Arial"; g.fillStyle = "#2a5a3a"; g.fillText("GROCERY  ·  PRODUCE  ·  BAKERY", 1024, 445);
});
const posterT = (k: number) => ctex("pPoster" + k, 256, 384, (g) => {
  g.fillStyle = ["#f2d23a", "#e8402e", "#f4efe2", "#3aa04a"][k % 4]; g.fillRect(0, 0, 256, 384);
  g.fillStyle = k % 4 === 1 ? "#fff" : "#c8322a"; g.textAlign = "center"; g.font = "bold 76px Arial"; g.fillText(["SALE", "2 FOR", "FRESH", "SAVE"][k % 4], 128, 110);
  g.font = "bold 110px Arial"; g.fillStyle = k % 4 === 1 ? "#f2d23a" : "#2a2a6a"; g.fillText(["99¢", "$3", "!", "25%"][k % 4], 128, 250);
  g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, 340, 256, 44);
});
const cityT = () => ctex("pCity", 2048, 1024, (g, r) => { // what the sales office window looks out on: an office park + hills
  const sky = g.createLinearGradient(0, 0, 0, 1024); sky.addColorStop(0, "#5f94d6"); sky.addColorStop(0.6, "#b9d2ec"); sky.addColorStop(1, "#d8e4ee"); g.fillStyle = sky; g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = "#9db0a0"; g.beginPath(); g.moveTo(0, 640); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, 600 - 60 * Math.sin(x / 300) - 30 * r()); g.lineTo(2048, 1024); g.lineTo(0, 1024); g.fill();
  for (let i = 0; i < 16; i++) { const w = 90 + r() * 180, h = 160 + r() * 380, x = r() * 2048, y = 760 - h; g.fillStyle = jit(r, ["#d8d0c0", "#b8c4d0", "#c8b8a0"][i % 3], 0.08); g.fillRect(x, y, w, h + 300); g.fillStyle = "rgba(60,90,130,.55)"; for (let yy = y + 20; yy < 1000; yy += 34) for (let xx = x + 12; xx < x + w - 16; xx += 28) g.fillRect(xx, yy, 16, 20); }
  g.fillStyle = "#6f8f5a"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * 2048, 930 + r() * 60, 40 + r() * 50, 30 + r() * 30, 0, 0, Math.PI * 2); g.fill(); }
});
const blindsT = () => ctex("pBlinds", 256, 512, (g) => { for (let y = 0; y < 512; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, "#f2efe6"); gr.addColorStop(0.7, "#d8d2c4"); gr.addColorStop(1, "#8a8478"); g.fillStyle = gr; g.fillRect(0, y, 256, 13); } });
const chartT = () => ctex("pChart", 512, 384, (g) => { // a sales chart: bars climbing to a red arrow
  g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#2a2a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(50, 30); g.lineTo(50, 340); g.lineTo(490, 340); g.stroke();
  [60, 90, 80, 130, 150, 190, 240].forEach((h, i) => { g.fillStyle = i % 2 ? "#3a6ab8" : "#5a8ad0"; g.fillRect(70 + i * 58, 340 - h, 40, h); });
  g.strokeStyle = "#d8322a"; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 270); g.lineTo(200, 230); g.lineTo(300, 190); g.lineTo(450, 70); g.stroke();
  g.fillStyle = "#d8322a"; g.beginPath(); g.moveTo(470, 50); g.lineTo(430, 62); g.lineTo(458, 92); g.fill();
  g.fillStyle = "#2a2a3a"; g.font = "bold 30px Arial"; g.fillText("Q3 SALES", 180, 34);
});
const adT = () => ctex("pAd", 384, 512, (g) => { // the company's framed product poster
  g.fillStyle = "#6b3420"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#f2e2c2"; g.textAlign = "center"; g.font = "bold 54px Georgia"; g.fillText("Smooth", 192, 80); g.fillText("Chocolate", 192, 140);
  g.fillStyle = "#f2efe6"; g.beginPath(); g.moveTo(112, 220); g.lineTo(272, 220); g.lineTo(256, 420); g.lineTo(128, 420); g.fill(); g.fillStyle = "#4a2416"; g.fillRect(118, 240, 148, 170);
  g.fillStyle = "#e8b04a"; g.font = "bold 38px Arial"; g.fillText("PUDDING CUPS", 192, 480);
});

// ---------------- geometry helpers ----------------
const B = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom), m);
/** a box of size w x h x d with its base centre at (x, y, z), turned by yaw */
const BR = (b: Batch, m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, tile = 0) =>
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), tile, true), m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1)));
/** a flat panel facing +z (or turned by yaw) centred at (x, y, z): signs, posters, windows */
const panel = (b: Batch, m: THREE.Material, x: number, y: number, z: number, w: number, h: number, yaw = 0, u = 1, v = 1) =>
  b.add(quad(V(-w / 2, -h / 2, 0), V(w / 2, -h / 2, 0), V(w / 2, h / 2, 0), V(-w / 2, h / 2, 0), u, v), m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1)));
const cyl = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 10) => b.add(new THREE.CylinderGeometry(r, r, h, seg).translate(x, y0 + h / 2, z), m);
/** a ground plane from (x0, z0) to (x1, z1) at height y, texture tiled every `tile` m (0 = one image) */
const ground = (b: Batch, m: THREE.Material, x0: number, z0: number, x1: number, z1: number, y = 0, tile = 0) =>
  b.add(quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), tile ? (x1 - x0) / tile : 1, tile ? (z1 - z0) / tile : 1), m);
/** a gabled / hipped roof over a rectangle: ridge along x (hip = ends sloped too) */
const roof = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, hip: boolean, over = 0.5, tile = 3, fascia?: THREE.Material) => {
  x0 -= over; x1 += over; z0 -= over; z1 += over;
  const zm = (z0 + z1) / 2, d = (z1 - z0) / 2, hx = hip ? Math.min(d, (x1 - x0) / 2) : 0, top = y + rise;
  const a = V(x0, y, z1), c = V(x1, y, z1), e = V(x1, y, z0), f = V(x0, y, z0), r0 = V(x0 + hx, top, zm), r1 = V(x1 - hx, top, zm);
  const sl = Math.hypot(d, rise), L = x1 - x0;
  b.add(quad(a, c, r1, r0, L / tile, sl / tile), m); b.add(quad(e, f, r0, r1, L / tile, sl / tile), m);
  if (hip) { b.add(tri(f, a, r0), m); b.add(tri(c, e, r1), m); }
  else { // gable ends + soffit
    b.add(tri(f, a, r0), fascia ?? m);
    b.add(tri(c, e, r1), fascia ?? m);
  }
  if (fascia) { B(b, fascia, x0, y - 0.22, z1 - 0.04, x1, y + 0.02, z1 + 0.04, 0, true); B(b, fascia, x0, y - 0.22, z0 - 0.04, x1, y + 0.02, z0 + 0.04, 0, true); }
  b.add(quad(V(x0, y - 0.02, z0), V(x1, y - 0.02, z0), V(x1, y - 0.02, z1), V(x0, y - 0.02, z1)), fascia ?? m); // soffit seen from below
};

// =============================================================================================================
// STORE
// =============================================================================================================
const buildStore = (b: Batch, nc: Batch) => {
  const W0 = -24, W1 = 24, D0 = -36, H = 6.4, CEIL = 4.6, F = FLOOR_Y;
  const stuc = P("pStucco", { map: rep(stucco("pStuccoT", "#dfe4dc") /* s12 r2: pale sage-white (the front wall is also the inside face: r1 peach read orange behind the cashier) */ /* r14: peach-tan (was #dcc7a2, the store front read grey, sat .14) */, 1, 1) }, "#2a241c", 12);
  const brick = P("pBrickM", { map: brickT() }, "#2a201c", 14);
  const trim = P("pTrimCream", { color: "#efe6d2" }, "#3a342a", 20), green = P("pTrimGreen", { color: "#2f6a4a" }, "#2a3a30", 24);
  const inner = P("pInnerWall", { color: "#4f8c9c" } /* look2: teal base like refs 03/18 (was cream #ece6d8) */), band = P("pInnerBand", { color: "#1f5a62" });
  const glass = mats.get("pGlass") ?? (() => { const m = twoTone(new THREE.MeshPhongMaterial({ color: "#7fa6c4", specular: "#ffffff", shininess: 90, transparent: true, opacity: 0.38, depthWrite: false })); mats.set("pGlass", m); return m; })();
  const alu = P("pAlu", { color: "#b8bcc4" }, "#e8ecf4", 60), dark = P("pDarkMetal", { color: "#3a3c44" }, "#6a6e78", 40);
  paved(b, nc, "pLot", -60, -45, 60, 55, 0, (g, X, Z, px) => {
    g.fillStyle = "#ece6d6"; const ln = 0.12 * px;
    for (const zr of [9.9, 23.1]) { // two double-loaded rows of 2.7 m stalls, 5.5 m deep each side of a centre line
      g.fillRect(X(-27), Z(zr) - ln / 2, 54 * px, ln);
      for (let x = -27; x <= 27; x += 2.7) g.fillRect(X(x) - ln / 2, Z(zr - 5.5), ln, 11 * px);
    }
    g.fillStyle = "#e3b23c"; g.fillRect(X(-24), Z(4.6), 48 * px, 0.15 * px); // fire-lane stripe along the curb
    g.fillStyle = "#ece6d6"; for (let x = -2; x <= 2; x += 0.6) g.fillRect(X(x), Z(4.2), 0.35 * px, 2.0 * px); // crosswalk at the doors
    g.fillStyle = "#2a5ab0"; g.fillRect(X(-8.1), Z(4.5), 2.6 * px, 5.4 * px); g.fillStyle = "#f4f2ea"; g.font = `bold ${1.4 * px}px Arial`; g.fillText("♿", X(-7.4), Z(8.4)); // accessible stall
  });
  const grassM = lam("pGrass", () => ({ map: PHOTO.lawn ?? rep(grassHD(), 1, 1) })); grassM.userData.lawn = true; // env.ts scatters grass clumps here
  ground(b, grassM, -2400, -2600, 2600, 2000, -0.3, 6); // one field under the whole map out past the day fog (760 m): no hard ground edge against the sky
  for (const [x0, z0, x1, z1] of [[-160, -120, 160, -45], [-160, 55, 160, 160], [-160, -45, -60, 55], [60, -45, 160, 55]]) b.add(quad(V(x0, -0.06, z1), V(x1, -0.06, z1), V(x1, -0.06, z0), V(x0, -0.06, z0), (x1 - x0) / 6, (z1 - z0) / 6), grassM);
  // road beyond the lot
  paved(b, nc, "pRoad", -60, 55, 60, 67, 0.005, (g, X, Z, px) => { g.fillStyle = "#e3b23c"; for (let x = -60; x < 60; x += 3) g.fillRect(X(x), Z(61) - 0.06 * px, 1.6 * px, 0.12 * px); g.fillStyle = "#ece6d6"; g.fillRect(0, Z(55.6), 4096, 0.12 * px); g.fillRect(0, Z(66.4), 4096, 0.12 * px); });
  // building slab + sidewalk under the canopy
  const vin = P("pVinylM", { map: vinyl() }, "#9a948a", 46), conc = P("pConcM", { map: concrete() }, "#4a463e", 14);
  B(b, vin, W0, 0, D0, W1, F, 0, 1.2);
  B(b, conc, W0 - 2, 0, 0, W1 + 2, F, 4.4, 1.5);
  // ---- shell: back + sides + front with openings (windows x -18..-2 + 12..18, doors x 2..10) ----
  B(b, stuc, W0 - 0.3, 0, D0 - 0.3, W1 + 0.3, H, D0, 3); B(b, stuc, W0 - 0.3, 0, D0, W0, H, 0, 3); B(b, stuc, W1, 0, D0, W1 + 0.3, H, 0, 3);
  const fz0 = -0.3, fz1 = 0;
  for (const [x0, x1] of [[W0, -18], [-2, 2], [10, 12], [18, W1]]) B(b, stuc, x0, 0, fz0, x1, H, fz1, 3); // piers
  for (const [x0, x1] of [[-18, -2], [12, 18]]) { B(b, brick, x0, 0, fz0, x1, 0.9, fz1 + 0.04, 2.4); B(b, stuc, x0, 3.3, fz0, x1, H, fz1, 3); panel(nc, glass, (x0 + x1) / 2, 2.1, -0.15, x1 - x0, 2.4); for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4) B(b, alu, x - 0.05, 0.9, -0.2, x + 0.05, 3.3, -0.08); B(b, alu, x0, 3.22, -0.2, x1, 3.3, -0.08); }
  B(b, stuc, 2, 3.3, fz0, 10, H, fz1, 3); // over the doors
  for (const x of [2, 6, 10]) B(b, alu, x - 0.06, F, -0.2, x + 0.06, 3.3, -0.08);
  B(b, alu, 2, 2.55, -0.2, 10, 2.65, -0.08);
  for (const [x, key] of [[4, "doorL"], [8, "doorR"]] as const) { const lb = new Batch(); panel(lb, glass, 0, 1.7, 0, 4, 3.1); const g = new THREE.Group(); g.position.set(x, 0, -0.14); lb.build(g); EXTRA.add(g); DYN[key] = g; } // s12: two sliding leaves (was one fixed panel); stories set .position
  for (const x of [3, 5, 7, 9]) B(b, alu, x - 0.03, 0.95, -0.24, x + 0.03, 1.05, -0.04); // door push bars
  for (let k = 0; k < 6; k++) panel(b, P("pPosterM" + (k % 4), { map: posterT(k) }), [-16.4, -12.6, -7.0, -4.0, 13.4, 16.4][k], 2.2, -0.05, 1.0, 1.5); // window posters (5 cm inside... facing out)
  // brick wainscot on the piers + a cornice and a green stripe along the parapet
  for (const [x0, x1] of [[W0, -18], [-2, 2], [10, 12], [18, W1]]) B(b, brick, x0, 0, fz1, x1, 0.9, fz1 + 0.05, 2.4);
  B(b, trim, W0 - 0.4, H - 0.1, -0.2, W1 + 0.4, H + 0.25, 0.25, 0, true); B(b, green, W0 - 0.3, H - 0.55, 0, W1 + 0.3, H - 0.35, 0.08);
  // arcade canopy on square columns
  B(b, trim, W0 - 1, 3.8, 0, W1 + 1, 4.25, 3.4, 0, true); B(b, green, W0 - 1.05, 3.85, 3.4, W1 + 1.05, 4.2, 3.48);
  for (let x = W0; x <= W1 + 0.01; x += 6) { if (x > 1 && x < 11) continue; B(b, stuc, x - 0.22, F, 2.85, x + 0.22, 3.8, 3.29, 1.5); B(b, brick, x - 0.26, F, 2.81, x + 0.26, 1.0, 3.33, 2.4); }
  // the entrance tower: a gable rising out of the canopy with the sign
  B(b, stuc, 1, 4.25, 0.0, 11, 8.6, 0.6, 3); roof(b, P("pTile", { map: rep(shingles("pRedShing", "#9a3a2a"), 1, 1) }, "#3a2018", 16), 0.7, 11.3, -0.6, 0.9, 8.6, 1.8, false, 0.4, 3, trim);
  panel(b, flat("pSignM", signLetters()), 6, 6.9, 0.62, 8.6, 2.15);
  // lot furniture: light poles, cart corral, newspaper boxes, ice chest, planters with trees
  for (const [x, z] of [[-18, 16.5], [18, 16.5], [-18, 30], [18, 30]]) { /* s3: the centre-drive pole at (0, 16.5) is gone (the loaded car drives out down the centre) */ cyl(b, dark, x, 0, z, 0.14, 9); B(b, dark, x - 0.8, 8.8, z - 0.35, x + 0.8, 9.2, z + 0.35, 0, true); B(b, conc, x - 0.4, 0, z - 0.4, x + 0.4, 0.6, z + 0.4); }
  const corral = (x: number, z: number) => { for (const s of [-0.6, 0.6]) { B(b, alu, x + s - 0.03, 0, z - 2.5, x + s + 0.03, 1.0, z - 2.44); B(b, alu, x + s - 0.03, 0, z + 2.44, x + s + 0.03, 1.0, z + 2.5); B(b, alu, x + s - 0.03, 0.95, z - 2.5, x + s + 0.03, 1.02, z + 2.5); } };
  corral(-23.5, 19.8); corral(23.5, 13.2);
  for (const [cx, cz] of [[-23.5, 19.8], [23.5, 13.2]]) for (let k = 0; k < 5; k++) prop("trolley", cx, 0, cz - 1.9 + k * 0.42, 0); // nested in the corral
  for (const [x, z, yaw] of [[-4.5, 20.2, 2.3], [18.6, 8.6, -1.1], [-12.5, 25.6, 1.9], [1.2, 1.6, Math.PI], [1.2, 2.05, Math.PI], [1.2, 2.5, Math.PI]]) prop("trolley", x, x === 1.2 ? F : 0, z, yaw); // s3c: the two lot trolleys moved out of the truck lanes (x 5.5-15.3); s3b: the sidewalk stack moved off the doorway (x 3 filled the lens as he wheeled out)
  { const r = rng(4242); // r15: half the stalls taken (90s Saturday lot); stall centres x -25.65..25.65, rows z 7.15 / 12.65 / 20.35 / 25.85
    for (let x = -25.65; x < 26; x += 2.7) for (const zr of [7.15, 12.65, 20.35, 25.85]) if (Math.abs(x) > 2 && r() < 0.5) { const k = r(); if (!(x > -8.6 && x < 16.6)) parkIf(k, x, zr, zr === 7.15 || zr === 20.35 ? 0 : Math.PI); } } /* s3: the stalls in front of the doors stay free for the delivery rigs, every row (s3b: the trailers reach z 30) (same rng order) */
  prop("truck", 27.6 + 14.6 + 3.3 - 1.8, 0, -19, Math.PI / 2); // r4: the tractor ahead of its trailer (trailer() backs into the south door)
  prop("truck", 34, 0.005, 58.2, Math.PI / 2); // a second rig parked on the road
  for (const [x, c] of [[11.0, "#2a5ab0"], [11.6, "#c8322a"], [12.2, "#e8c23a"]] as const) BR(b, P("pNews" + c, { color: c }, "#ffffff", 30), x, F, 2.0, 0.5, 1.1, 0.45);
  BR(b, P("pIce", { color: "#f4f4f0" }, "#ffffff", 40), -1.0, F, 2.0, 1.8, 1.3, 0.8); panel(b, flat("pIceSign", textT("pIceT", 512, 128, "#2a72c8", "#ffffff", ["ICE"])), -1.0, 1.15, 2.41, 1.2, 0.3);
  for (const [x, z] of [[-27, 16.5], [27, 16.5], [-27, 30], [27, 30]]) { B(b, conc, x - 1.2, 0, z - 1.2, x + 1.2, 0.3, z + 1.2); yardTree(b, "round", x, 0.3, z, 6.5, x * 7 + z); }
  for (let i = 0; i < 9; i++) yardTree(b, i % 3 ? "round" : "oak", -55 + i * 13.5, 0, 50 + (i % 2) * 2.5, 7 + (i % 3), 900 + i); // far side of the road
  for (let i = 0; i < 6; i++) yardTree(b, "round", -40 + i * 16, -0.06, -52 - (i % 2) * 4, 8, 950 + i); // behind the store
  // ---- loading dock on the east wall (x = 24): two dock doors 1.2 m up, bumpers, a dock apron, dumpster, pallets ----
  const dockH = 1.2;
  { const r = rng(515); // r15: cartons (the user's Cardboard Box) on the dock platform between the doors + a pile on the apron by the dumpster
    const stackAt = (x: number, y: number, z: number, n: number) => { for (let k = 0; k < n; k++) prop("cbox", x + (r() - 0.5) * 0.06, y + k * 0.42, z + (r() - 0.5) * 0.06, r() * 0.3 - 0.15); };
    for (const [x, z, n] of [[25.2, -24.2, 3], [25.8, -23.6, 2], [25.0, -23.0, 1], [26.4, -29.6, 2], [25.6, -30.2, 3], [26.6, -16.2, 2]]) stackAt(x, dockH, z, n);
    for (const [x, z, n] of [[29.4, -33.5, 2], [30.0, -32.9, 1], [28.8, -32.6, 1]]) stackAt(x, 0, z, n); }
  B(b, conc, W1 + 0.3, 0, -31, W1 + 3.2, dockH, -15, 1.5); // dock platform
  const rollT = ctex("pRoll", 256, 512, (g) => { for (let y = 0; y < 512; y += 12) { g.fillStyle = y % 24 ? "#b8bcc2" : "#a4a8b0"; g.fillRect(0, y, 256, 12); g.fillStyle = "rgba(40,44,52,.4)"; g.fillRect(0, y + 10, 256, 2); } });
  for (const z of [-27, -19]) {
    panel(b, P("pRollM", { map: rollT }, "#e0e4ec", 30), W1 + 0.31, dockH + 1.5, z, 3.0, 3.0, Math.PI / 2);
    B(b, P("pYellow", { color: "#e8b82a" }, "#fff2b0", 20), W1 + 0.3, dockH + 0.0, z - 1.65, W1 + 0.5, dockH + 3.1, z - 1.5); B(b, P("pYellow", { color: "#e8b82a" }, "#fff2b0", 20), W1 + 0.3, dockH, z + 1.5, W1 + 0.5, dockH + 3.1, z + 1.65);
    for (const s of [-1.1, 1.1]) B(b, P("pRubber", { color: "#26242a" }), W1 + 3.2, 0.5, z + s - 0.15, W1 + 3.42, 1.1, z + s + 0.15);
    B(b, dark, W1 + 0.3, dockH + 3.25, z - 1.8, W1 + 0.9, dockH + 3.45, z + 1.8, 0, true); // door canopy
  }
  for (let k = 0; k < 4; k++) { const z = -16.5 - k * 1.25; for (let h = 0; h < 3 - (k % 2); h++) BR(b, P("pPallet", { color: "#b08a5a" }), W1 + 1.6, dockH + h * 0.15, z, 1.2, 0.14, 1.0); }
  BR(b, P("pDumpster", { color: "#2f6a4a" }, "#6a8a7a", 30), W1 + 3.5, 0, -10, 1.9, 1.3, 1.2, Math.PI / 2); B(b, dark, W1 + 2.9, 1.3, -11.05, W1 + 4.1, 1.38, -8.95);
  // ---- interior ----
  B(b, inner, W0, F, D0 + 0.02, W1, CEIL, D0 + 0.12); B(b, inner, W0 + 0.02, F, D0, W0 + 0.12, CEIL, 0); B(b, inner, W1 - 0.12, F, D0, W1 - 0.02, CEIL, 0);
  B(b, band, W0, 2.5, D0 + 0.12, W1, 2.8, D0 + 0.18); B(b, band, W0 + 0.12, 2.5, D0, W0 + 0.18, 2.8, -0.3); B(b, band, W1 - 0.18, 2.5, D0, W1 - 0.12, 2.8, -0.3);
  for (const [x, s] of [[-14, "DAIRY"], [-2, "FROZEN FOODS"], [-20, "MEAT"]] as const) panel(b, flat("pDept" + s, textT("pDeptT" + s, 1024, 192, "#2f8a7a", "#f6f1e2", [s])), x, 3.4, D0 + 0.2, 4.4, 0.82);
  // drop ceiling + fluorescent troffers (no shadows: the high sun stands in for the tube light)
  nc.add(quad(V(W0, CEIL, 0), V(W0, CEIL, D0), V(W1, CEIL, D0), V(W1, CEIL, 0), 36 / 1.2, 48 / 0.6), P("pCeilM", { map: ceilTile() })); // faces down
  // flat roof (user: "no roof on the shopping mart" from the aerials): membrane deck inside the parapet + rooftop units.
  // No-cast batch: the interior views are lit by the same sun, a roof shadow would drop the whole store into shade.
  const deck = P("pRoofDeck", { map: rep(concreteCanvas(), 1, 1), color: "#9a9ca4" }, "#3a3c44", 10), unit = P("pHvac", { color: "#c4c8cc" }, "#ffffff", 40);
  nc.add(quad(V(W0 - 0.3, H - 0.35, 0), V(W1 + 0.3, H - 0.35, 0), V(W1 + 0.3, H - 0.35, D0 - 0.3), V(W0 - 0.3, H - 0.35, D0 - 0.3), 48 / 1.5, 36 / 1.5), deck);
  for (const [x, z, w, d] of [[-14, -10, 3.2, 2.0], [-2, -20, 4.0, 2.4], [12, -12, 3.2, 2.0], [16, -28, 2.6, 2.6], [-16, -28, 2.6, 2.0]]) {
    nc.add(boxGeo(V(x - w / 2, H - 0.35, z - d / 2), V(x + w / 2, H + 0.9, z + d / 2), 0, false), unit);
    nc.add(boxGeo(V(x - 0.5, H + 0.9, z - 0.5), V(x + 0.5, H + 1.05, z + 0.5), 0, false), dark); // fan housing
  }
  for (let x = -20; x <= 20; x += 8) nc.add(boxGeo(V(x - 0.4, H - 0.35, -33.5), V(x + 0.4, H + 0.35, -32.7), 0, false), alu); // vents
  const tube = glow("pTube", "#f4f6f2", "#f2f6ff", 1.25);
  for (const x of [-15, -5, 5, 15]) for (const z of [-30, -23, -16, -9, -3]) { const L = new THREE.PointLight("#eef3ff", 0, 7.5, 1.4) /* s12 r2: cool tube light, was #ffd8a0 (yellow pools) */; L.position.set(x, CEIL - 0.3, z); L.userData.k = 3; STORE_LAMPS.push(L); }
  for (let x = -21; x <= 21; x += 3.6) for (let z = -33; z <= -2; z += 3.6) nc.add(boxGeo(V(x - 0.3, CEIL - 0.04, z - 0.6), V(x + 0.3, CEIL - 0.005, z + 0.6), 0, true), tube);
  // checkout lanes
  const lam1 = P("pCounter", { color: "#d6d2c8" }, "#ffffff", 30), belt = P("pBelt", { color: "#3a4454" } /* s12 r2: slate, was a black slab */, "#8a8a9a", 50), steel = P("pSteel", { color: "#c8ccd2" }, "#ffffff", 70);
  const regT = ctex("pReg", 256, 256, (g) => { g.fillStyle = "#d8d0bc"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a2a30"; g.fillRect(20, 30, 216, 70); g.fillStyle = "#3ad06a"; g.font = "bold 40px monospace"; g.fillText("  3.49", 30, 80); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { g.fillStyle = "#8a8a90"; g.fillRect(30 + j * 42, 120 + i * 30, 34, 22); } });
  const GROC = ["#c8322a", "#e8c23a", "#2a72c8", "#3a9a5a", "#f08a2a", "#e6e0d2", "#7a3a8a", "#d84a7a", "#5ab8d8"];
  const candyT = ctex("pCandy", 512, 128, (g, r) => { g.fillStyle = "#2a2a30"; g.fillRect(0, 0, 512, 128); for (let x = 4; x < 508; x += 22) { g.fillStyle = GROC[Math.floor(r() * GROC.length)]; g.fillRect(x, 10 + r() * 8, 18, 100 - r() * 14); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x + 3, 30, 12, 8); } });
  /** r16b: a packaged-goods face (colour body, white label band, dark brand lines) so the belt items read as products */
  const grocT = (n: number) => ctex("pGrocT" + n, 128, 128, (g, r) => { g.fillStyle = GROC[n]; g.fillRect(0, 0, 128, 128); g.fillStyle = "#f6f2e6"; g.fillRect(0, 40, 128, 46);
    g.fillStyle = GROC[(n + 3) % GROC.length]; g.fillRect(10, 48, 108, 14); g.fillStyle = "#2a2430"; for (let k = 0; k < 2; k++) g.fillRect(14, 68 + k * 8, 60 + r() * 40, 4); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, 0, 128, 8); });
  LANES.forEach((c, i) => {
    B(b, lam1, c - 0.45, F, -8.4, c + 0.45, 1.0, -5.2, 0, false); B(b, belt, c - 0.4, 1.0, -8.3, c + 0.4, 1.05, -5.3); // belt 5 cm proud of the counter
    B(b, steel, c - 0.45, F, -5.2, c + 0.45, 0.94, -3.8); B(b, P("pScan", { color: "#2a2a34" }, "#a0a0b0", 60), c - 0.25, 0.94, -4.75, c + 0.25, 0.97, -4.3); // scanner plate
    { const dz = i === 3 ? 0.75 : 0; B(b, lam1, c + 0.45, F, -5.0 + dz, c + 1.05, 0.85, -4.4 + dz); BR(b, P("pRegM", { map: regT }, "#ffffff", 20), c + 0.75, 0.85, -4.7 + dz, 0.45, 0.32, 0.4); } // register stand + register (s12 r2: lane 4 past the scanner, the cashier stands AT the glass)
    { const rr = rng(700 + i); // r16b (verifier: bare counters): groceries on the belt, a divider bar, an impulse candy rack on the customer side
      for (let k = 0; k < (i === 3 ? 0 : 6); k++) { const n = (i * 6 + k) % GROC.length; BR(b, P("pGroc" + n, { map: grocT(n) }, "#ffffff", 30), c - 0.15 + (rr() - 0.5) * 0.3, 1.05, -8.0 + k * 0.4 + rr() * 0.08, 0.12 + rr() * 0.1, 0.1 + rr() * 0.16, 0.1 + rr() * 0.08, rr() - 0.5); }
      if (i !== 3) B(b, P("pDivider", { color: "#3a5aa8" }, "#ffffff", 40), c - 0.35, 1.05, -5.75, c + 0.35, 1.09, -5.7); /* scene 1 B: lane 4 belt is clear for the pudding packs */
      if (i !== 3) { B(b, steel, c - 0.75, F, -7.6, c - 0.47, 1.45, -6.2); for (const y of [0.5, 0.85, 1.2]) panel(b, P("pCandyM", { map: candyT }), c - 0.76, y, -6.9, 1.35, 0.3, -Math.PI / 2); } } /* scene 1 v3: lane 4 candy rack blocked the drop onto the cashier */
    if (i !== 3) { cyl(b, alu, c - 0.42, F, -3.9, 0.035, 2.5); BR(b, glow("pLaneLight", "#f6f0d0", "#ffe08a", 1.2), c - 0.42, 2.55, -3.9, 0.36, 0.36, 0.36); /* lane light */
    panel(b, flat("pLaneNum" + i, textT("pLaneT" + i, 128, 128, "#c8322a", "#ffffff", [String(i + 1)])), c - 0.42, 2.73, -3.69, 0.3, 0.3); } /* scene 1 B: lane 4's pole split the two-shot down the middle */
    if (i !== 3) { BR(b, P("pRack", { color: "#5a5a64" }, "#9a9aa8", 30), c - 0.62, F, -6.6, 0.28, 1.35, 2.4); /* impulse rack (candy + magazines) */
    panel(b, P("pProdRack" + i, { map: products(i + 7) }), c - 0.79, 0.75, -6.6, 2.4, 0.9, -Math.PI / 2); }
  });
  // gondolas: 5 shelf levels both faces, a price rail per shelf, end caps, aisle signs
  const shelfM = P("pShelf", { color: "#e8e6e0" }, "#ffffff", 30), peg = P("pPeg", { color: "#d2cfc6" }), rail = P("pRail", { color: "#d9dfdf" } /* s12 r2: was yellow stripes on every shelf */, "#ffffff", 30);
  const Z0 = -29, Z1 = -13, LEV = [0.32, 0.68, 1.04, 1.4, 1.76];
  const pudB = new Batch(), empB = new Batch();
  GONDOLAS.forEach((gx, gi) => {
    B(b, peg, gx - 0.06, F, Z0, gx + 0.06, F + 2.0, Z1); B(b, shelfM, gx - 0.6, F, Z0, gx + 0.6, F + 0.14, Z1); // spine + kick base
    for (const s of [-1, 1]) {
      const fx = gx + s * 0.6;
      for (let li = 0; li < LEV.length; li++) {
        const y = F + LEV[li];
        B(b, shelfM, gx, y - 0.03, Z0, fx, y, Z1, 0, true);
        const pudd = gi === 6 && s === -1 && li >= 1 && li <= 3; // the pudding section, eye level
        for (let z = Z0; z < Z1 - 0.01; z += 4) {
          const isP = pudd && z >= PUD_SHELF.z0 - 0.01 && z < PUD_SHELF.z1;
          if (isP) { // r4: full and emptied versions in their own groups (World toggles them per view)
            const face = quad(V(gx + s * 0.55, y, z), V(gx + s * 0.55, y, z + 4), V(gx + s * 0.55, y + 0.33, z + 4), V(gx + s * 0.55, y + 0.33, z), 2.5, 1); // s = -1 winding
            pudB.add(face, P("pPuddingM", { map: puddingT() }, "#ffffff", 26));
            empB.add(face.clone(), P("pPudEmptyM", { map: emptyShelfT() }, "#ffffff", 20));
            continue;
          }
          const mat = isP ? P("pPuddingM", { map: puddingT() }, "#ffffff", 26) : P("pProdM" + ((gi * 5 + li + (s > 0 ? 2 : 0) + Math.round(z)) % 6), { map: products((gi * 5 + li + (s > 0 ? 2 : 0) + Math.round(z)) % 6) }, "#ffffff", 24);
          b.add(quad(V(gx + s * 0.55, y, s > 0 ? z + 4 : z), V(gx + s * 0.55, y, s > 0 ? z : z + 4), V(gx + s * 0.55, y + 0.33, s > 0 ? z : z + 4), V(gx + s * 0.55, y + 0.33, s > 0 ? z + 4 : z), isP ? 2.5 : 1, 1), mat);
        }
        B(b, rail, fx - s * 0.02, y - 0.06, Z0, fx + s * 0.02, y + 0.0, Z1); // price rail (its own depth: never coplanar with the faces)
      }
    }
    for (const ez of [Z0 - 0.7, Z1 + 0.7]) { B(b, shelfM, gx - 0.6, F, Math.min(ez, ez < Z0 ? Z0 : Z1), gx + 0.6, F + 1.3, Math.max(ez, ez < Z0 ? Z0 : Z1), 0, false); panel(b, P("pProdM" + (gi % 6), { map: products(gi % 6) }), gx, F + 0.85, ez < Z0 ? ez - 0.01 : ez + 0.01, 1.2, 0.8, ez < Z0 ? Math.PI : 0, 0.3, 1); }
    if (gi < GONDOLAS.length - 1) { // hanging aisle sign over the aisle that starts right of this gondola
      const ax = gx + 1.8, n = gi + 1, txt = n === 7 ? ["7", "PUDDING · GELATIN · BAKING"] : [String(n), ["CEREAL · COFFEE", "CANNED GOODS", "SOUP · PASTA", "SNACKS · CHIPS", "BREAD · CRACKERS", "JUICE · SODA", "", "PAPER · CLEANING", "PET FOOD", "BABY · HEALTH"][n - 1]];
      const sm = flat("pAisle" + n, textT("pAisleT" + n, 512, 256, "#1f6a5a", "#f6f1e2", txt, "bold", "#f2d23a"));
      for (const zz of [-15, -27]) { panel(b, sm, ax, 3.6, zz + 0.02, 1.6, 0.8); panel(b, sm, ax, 3.6, zz - 0.02, 1.6, 0.8, Math.PI); cyl(b, alu, ax - 0.6, 4.0, zz, 0.01, CEIL - 4.0, 4); cyl(b, alu, ax + 0.6, 4.0, zz, 0.01, CEIL - 4.0, 4); }
    }
  });
  for (const [bb, key] of [[pudB, "pudFull"], [empB, "pudEmpty"]] as const) { const g = new THREE.Group(); bb.build(g); EXTRA.add(g); DYN[key] = g; }
  // back-wall coolers: glass doors, chrome frames, lit shelves inside
  const coolIn = glow("pCoolIn", "#ffffff", "#ffffff", 0.35);
  B(b, P("pCoolBody", { color: "#e8e8ea" }, "#ffffff", 40), W0, F, D0 + 0.12, 10, 2.6, D0 + 1.2); B(b, P("pCoolTop", { color: "#2f8a7a" }), W0, 2.6, D0 + 0.12, 10, 2.95, D0 + 1.3, 0, true);
  for (let x = W0 + 0.1; x < 9.9; x += 0.85) {
    b.add(quad(V(x, F + 0.2, D0 + 1.22), V(x + 0.8, F + 0.2, D0 + 1.22), V(x + 0.8, 2.45, D0 + 1.22), V(x, 2.45, D0 + 1.22), 0.8, 1), P("pCoolProd" + (Math.round(x * 3) % 6), { map: products(Math.round(x * 3) % 6), emissive: "#ffffff", emissiveMap: products(Math.round(x * 3) % 6), emissiveIntensity: 0.25 } as THREE.MeshPhongMaterialParameters));
    panel(nc, glass, x + 0.4, 1.38, D0 + 1.28, 0.78, 2.2); B(b, steel, x - 0.03, F + 0.15, D0 + 1.24, x + 0.03, 2.5, D0 + 1.34); cyl(b, steel, x + 0.68, 1.0, D0 + 1.38, 0.018, 0.9, 6);
  }
  void coolIn;
  // the manager's back office (x 12..24, z -36..-30): partition with a window + door, desk, chair, cabinet, calendar
  const part = P("pPartition", { color: "#cdbfa4" });
  B(b, P("pCarpetM", { map: carpet() }), 12.12, F, -36, 24, F + 0.02, -30.12, 1.6);
  B(b, part, 12, F, -30.12, 12.2, 3.0, -30); B(b, part, 14.8, F, -30.12, 15, 3.0, -30); B(b, part, 12.2, F, -30.12, 14.8, 1.1, -30); B(b, part, 12.2, 2.4, -30.12, 14.8, 3.0, -30); // window x 12.2..14.8
  B(b, part, 17, F, -30.12, 24, 3.0, -30); B(b, part, 15, 2.2, -30.12, 17, 3.0, -30); // door gap x 15..17
  B(b, part, 12, F, -36, 12.12, 3.0, -30); B(nc, part, 12, 3.0, -36, 24, 3.08, -30, 0, true);
  panel(nc, glass, 13.5, 1.75, -30.06, 2.6, 1.3); B(b, alu, 12.2, 1.08, -30.0, 14.8, 1.12, -29.9); // office window onto the floor
  const wood = P("pDeskWood", { color: "#8a5a3a" }, "#5a4c3a", 30);
  // r5: the desk + chair are the user's Desk Set glb (env.ts fills DYN.deskSet at MGR_DESK_SET); the old box desk is gone
  B(b, P("pFiling", { color: "#8a8e96" }, "#d0d4dc", 40), 22.6, F, -35.8, 23.9, F + 1.35, -35.0, 0, true);
  // r14 (refs: one strong wall colour, darks in the room): 90s dark wood panelling on the office's back, right and left inner faces
  const panelW = P("pWoodPanel", { map: woodPanelT() }, "#3a2a1c", 18);
  B(b, panelW, 12.14, F, -35.88, 23.86, 2.5, -35.86, 1.2); B(b, panelW, 23.86, F, -35.86, 23.88, 2.5, -30.12, 1.2); B(b, panelW, 12.12, F, -35.86, 12.14, 2.5, -30.12, 1.2); // in front of the store inner wall (D0 + 0.12, W1 - 0.12), under the green band
  panel(b, P("pCal", { map: textT("pCalT", 256, 320, "#f6f3ea", "#2a2a3a", ["31"], "bold") }), 21.0, 2.0, -35.85, 0.5, 0.62);
  panel(b, P("pCork", { color: "#b8865a" }), 14.0, 1.8, -35.85, 1.4, 0.9); for (let k = 0; k < 6; k++) panel(b, P("pMemo" + (k % 3), { color: ["#f6f3ea", "#f2e27a", "#c8e0f6"][k % 3] }), 13.5 + (k % 3) * 0.45, 1.6 + Math.floor(k / 3) * 0.4, -35.83, 0.3, 0.32);
};

// =============================================================================================================
// OFFICE: the pudding company's sales office (x = +300)
// =============================================================================================================
/** the bare back of a cleared shelf: a dark shelf back, two price tags, a lone tipped cup */
const emptyShelfT = () => ctex("pPudEmpty", 1024, 256, (g, r) => {
  g.fillStyle = "#2a2630"; g.fillRect(0, 0, 1024, 256); noise(g, r, 3000, 1024, 256, "rgba(0,0,0,", "rgba(255,255,255,", 0.06, 2);
  for (const x of [200, 680]) { g.fillStyle = "#f6f1e2"; g.fillRect(x, 222, 120, 30); g.fillStyle = "#c8322a"; g.font = "bold 22px Arial"; g.fillText("PUDDING .25", x + 6, 244); }
  g.fillStyle = "#f2efe6"; g.beginPath(); g.ellipse(470, 238, 26, 14, 0.2, 0, Math.PI * 2); g.fill(); g.fillStyle = "#5a3020"; g.fillRect(452, 228, 34, 12);
});
const buildOffice = (b: Batch, nc: Batch) => {
  const X0 = 296, X1 = 306, Z0 = -7, Z1 = 0, Hc = 2.8, F = FLOOR_Y;
  const wall = P("pOffWall", { color: "#7fb0a0" }) /* r14: sage-teal (was #e6e0d2 cream: the office had no colour, p2 .20) */, base = P("pBaseboard", { color: "#4a4a52" });
  B(b, P("pCarpetM", { map: carpet() }), X0 - 12, 0, Z0, X1 + 0.3, F, Z1 + 3, 1.6);
  // back wall with the window (x 298..304, y 0.9..2.4) onto the city backdrop
  B(b, wall, X0, F, Z0 - 0.2, 298, Hc, Z0, 2); B(b, wall, 304, F, Z0 - 0.2, X1, Hc, Z0, 2); B(b, wall, 298, F, Z0 - 0.2, 304, 0.9, Z0, 2); B(b, wall, 298, 2.4, Z0 - 0.2, 304, Hc, Z0, 2);
  B(b, P("pSill", { color: "#efe9dc" }, "#ffffff", 20), 297.9, 0.86, Z0 - 0.02, 304.1, 0.92, Z0 + 0.14, 0, true);
  for (let k = 0; k < 3; k++) { // three blinds panels: two half up, one down (slats lit from behind)
    const x = 299 + k * 2, bot = k === 1 ? 0.95 : 1.75;
    panel(b, P("pBlindsM", { map: blindsT() }, "#ffffff", 20), x, (2.4 + bot) / 2, Z0 + 0.05, 1.96, 2.4 - bot, 0, 1, (2.4 - bot) / 1.45);
    B(b, P("pBlindsBar", { color: "#d8d2c4" }), x - 0.98, bot - 0.04, Z0 + 0.02, x + 0.98, bot, Z0 + 0.08);
  }
  panel(nc, mats.get("pGlass") as THREE.Material, 301, 1.65, Z0 - 0.1, 6, 1.5);
  B(b, P("pBlindsBox", { color: "#efe9dc" }), 298, 2.36, Z0, 304, 2.44, Z0 + 0.1);
  panel(b, flat("pCityM", cityT(), "#ffffff"), 301, 2.6, -26, 60, 30); // far enough that the window reads as a real view
  // right wall: door, framed poster, sales chart; left: glass wall to the sales floor
  B(b, wall, X1, F, Z0, X1 + 0.2, Hc, -3.0, 2); B(b, wall, X1, F, -1.9, X1 + 0.2, Hc, Z1, 2); B(b, wall, X1, 2.15, -3.0, X1 + 0.2, Hc, -1.9, 2);
  panel(b, P("pDoorWood", { color: "#9a6a44" }, "#5a4c3a", 26), X1 - 0.01, F + 1.0, -2.45, 1.05, 2.0, -Math.PI / 2);
  panel(b, P("pChartM", { map: chartT() }), X1 - 0.02, 1.65, -5.0, 1.3, 0.98, -Math.PI / 2);
  panel(b, P("pAdM", { map: adT() }), X1 - 0.035, 1.7, -0.9, 0.75, 1.0, -Math.PI / 2); B(b, dark3(), X1 - 0.02, 1.17, -1.3, X1, 2.23, -0.5);
  const glass = mats.get("pGlass") as THREE.Material;
  panel(nc, glass, X0, 1.5, -3.5, 7, 2.7, Math.PI / 2);
  B(b, wall, 283.8, F, Z0 - 0.2, 284, Hc, Z1 + 3); B(b, wall, 284, F, Z0 - 0.2, X0, Hc, Z0); // the sales floor's far walls (r16b: this comment had swallowed the mullion loop below)
  for (let z = Z0; z <= Z1 + 0.01; z += 1.75) B(b, P("pAlu", { color: "#b8bcc4" }, "#e8ecf4", 60), X0 - 0.05, F, z - 0.04, X0 + 0.05, Hc, z + 0.04);
  B(b, P("pAlu", { color: "#b8bcc4" }, "#e8ecf4", 60), X0 - 0.05, Hc - 0.08, Z0, X0 + 0.05, Hc, Z1);
  for (const [x0, x1, z0, z1] of [[X0, X1, Z0, Z0 + 0.04], [X1 - 0.04, X1, Z0, Z1]]) B(b, base, x0, F, z0, x1, F + 0.1, z1 + 0.02);
  // ceiling + troffers
  nc.add(quad(V(X0 - 12, Hc, Z1 + 3), V(X0 - 12, Hc, Z0 - 0.2), V(X1 + 0.2, Hc, Z0 - 0.2), V(X1 + 0.2, Hc, Z1 + 3), (Z1 + 3 - Z0) / 1.2, (X1 - X0 + 12) / 0.6), P("pCeilM", { map: ceilTile() }));
  const tube = glow("pTube", "#f4f6f2", "#f2f6ff", 1.25);
  for (let x = X0 - 10; x <= X1 - 1; x += 3) for (const z of [-5, -1.5]) nc.add(boxGeo(V(x - 0.3, Hc - 0.04, z - 0.6), V(x + 0.3, Hc - 0.005, z + 0.6), 0, true), tube);
  // the salesman's desk (an L in wood laminate), CRT, keyboard, papers, in-tray, mug; his chair; cabinets; cooler; plant
  const lamM = P("pLaminate", { color: "#a8784e" }, "#5a4c3a", 34), beige = P("pBeige", { color: "#d8d0bc" }, "#ffffff", 26), blk = P("pChairBlk", { color: "#2a2a30" }, "#6a6a78", 30);
  B(b, lamM, 299.2, 0.73, -5.6, 303.2, 0.77, -4.6, 0, true); B(b, lamM, 302.4, 0.73, -4.6, 303.2, 0.77, -3.0, 0, true);
  B(b, lamM, 299.25, F, -5.55, 299.3, 0.73, -4.65); B(b, lamM, 303.1, F, -5.55, 303.15, 0.73, -3.05); B(b, lamM, 299.3, F, -5.55, 303.1, 0.73, -5.5); // modesty panel
  void beige; // r16b (user): the beige box computer is replaced by the user's Gaming Desktop PC (env.ts fillSlots, PC_SPOTS)
  BR(b, beige, 300.2, 0.77, -4.85, 0.46, 0.03, 0.17); BR(b, beige, 301.3, 0.77, -5.2, 0.32, 0.05, 0.25); // keyboard, in-tray
  for (let k = 0; k < 4; k++) BR(b, P("pPaper", { color: "#f6f4ee" }), 301.9 + (k % 2) * 0.05, 0.77 + k * 0.012, -5.0, 0.22, 0.012, 0.3, k * 0.08);
  cyl(b, P("pMug", { color: "#c8322a" }, "#ffffff", 40), 302.7, 0.77, -4.85, 0.045, 0.1);
  BR(b, blk, 301.0, 0.45, -4.0, 0.56, 0.09, 0.54); BR(b, blk, 301.0, 0.54, -3.73, 0.54, 0.62, 0.08); cyl(b, dark3(), 301.0, F, -4.0, 0.03, 0.3, 6);
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; BR(b, dark3(), 301.0 + Math.cos(a) * 0.17, F, -4.0 + Math.sin(a) * 0.17, 0.34, 0.04, 0.05, -a); }
  for (let k = 0; k < 3; k++) B(b, P("pFiling", { color: "#8a8e96" }, "#d0d4dc", 40), 296.5 + k * 0.52, F, Z0 + 0.02, 296.98 + k * 0.52, F + 1.35, Z0 + 0.7, 0, true);
  for (let k = 0; k < 3; k++) for (let d = 0; d < 3; d++) B(b, dark3(), 296.6 + k * 0.52, F + 0.3 + d * 0.42, Z0 + 0.7, 296.88 + k * 0.52, F + 0.34 + d * 0.42, Z0 + 0.73); // drawer handles
  cyl(b, P("pCooler", { color: "#e8e8ea" }, "#ffffff", 40), 305.4, F, -6.4, 0.2, 1.0); cyl(b, P("pWater", { color: "#7ab0e0", transparent: true, opacity: 0.7 } as THREE.MeshPhongMaterialParameters, "#ffffff", 80), 305.4, 1.15, -6.4, 0.16, 0.42);
  cyl(b, P("pPot", { color: "#8a4a2a" }, "#5a4c3a", 20), 297.0, F, -0.8, 0.22, 0.4); refTree(b, "bush", 297.0, 0.55, -0.8, 1.0, 77);
  // the sales floor beyond the glass: cubicles with partitions, desks, monitors
  const fab = P("pFabric", { color: "#7a8698" }), trimC = P("pCubeTrim", { color: "#c8c4bc" });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = 287 + c * 3, z = -6 + r * 3.2;
    B(b, fab, x, F, z, x + 2.9, 1.5, z + 0.06); B(b, fab, x, F, z, x + 0.06, 1.5, z + 2.6); B(b, trimC, x - 0.02, 1.5, z - 0.02, x + 2.92, 1.54, z + 0.08, 0, true);
    B(b, lamM, x + 0.1, 0.73, z + 0.06, x + 2.8, 0.77, z + 0.8, 0, true); BR(b, beige, x + 1.2, 0.77, z + 0.32, 0.4, 0.34, 0.4);
  }
};
const dark3 = () => P("pDarkMetal", { color: "#3a3c44" }, "#6a6e78", 40);

// =============================================================================================================
// HOUSE: the guy's street (x = -300)
// =============================================================================================================
type HouseSpec = { x0: number; x1: number; z0: number; z1: number; garage: [number, number] | null; facing: 1 | -1; wall: string; roofCol: string; trimCol: string; seed: number; sidingWall?: boolean };
const buildStreet = (b: Batch, nc: Batch, night: Batch, lights: THREE.Object3D) => {
  const F = FLOOR_Y, ZS0 = 8, ZS1 = 17; // street between the curbs
  const conc = P("pConcM", { map: concrete() }, "#4a463e", 14), grassM = lam("pLawn", () => ({ map: PHOTO.lawn ?? rep(grassHD(), 1, 1) })); grassM.userData.lawn = true;
  paved(b, nc, "pStreet", -370, ZS0, -230, ZS1, 0, (g, X, Z, px) => { g.fillStyle = "#e3b23c"; for (let x = -370; x < -230; x += 3.5) g.fillRect(X(x), Z(12.5) - 0.06 * px, 1.8 * px, 0.12 * px); });
  // sidewalks + curbs (tops 0.21, 7 cm above the lawns: no coplanar tops)
  for (const [z0, z1] of [[ZS0 - 2.6, ZS0], [ZS1, ZS1 + 2.6]]) B(b, conc, -370, 0, z0, -230, 0.21, z1, 1.5);
  // lawns (y 0.14) on both sides, and the far fields
  ground(b, grassM, -370, -40, -230, ZS0 - 2.6, 0.14, 6); ground(b, grassM, -370, ZS1 + 2.6, -230, 50, 0.14, 6);
  for (const [x0, z0, x1, z1] of [[-520, -200, -80, -40], [-520, 50, -80, 200], [-520, -40, -370, 50], [-230, -40, -80, 50]]) ground(b, grassM, x0, z0, x1, z1, 0.0, 6);
  // the hero house (garage on the right), neighbours, houses across the street
  const H: HouseSpec[] = [
    { x0: -312, x1: -299, z0: -10, z1: -1, garage: [GARAGE.x0, GARAGE.x1], facing: 1, wall: "#d9c7a4", roofCol: "#6b5a4e", trimCol: "#f2ece0", seed: 1 },
    { x0: -278.5, x1: -269.5, z0: -11, z1: -2, garage: null /* user 11-11: open backyard beside the fence for the whisperers */, facing: 1, wall: "#a8b8c0", roofCol: "#5a5450", trimCol: "#f4f0e8", seed: 2, sidingWall: true },
    { x0: -330, x1: -318, z0: -10, z1: -1.5, garage: [-336.5, -330], facing: 1, wall: "#e6d2b8", roofCol: "#7a4a3a", trimCol: "#5a3a2a", seed: 3 },
    { x0: -322, x1: -309, z0: 25, z1: 34, garage: [-309, -302.5], facing: -1, wall: "#c9b48e", roofCol: "#6a5a4a", trimCol: "#f2ece0", seed: 4, sidingWall: true },
    { x0: -297, x1: -284, z0: 25.5, z1: 34, garage: [-284, -277.5], facing: -1, wall: "#e0d8c8", roofCol: "#4e5058", trimCol: "#3a5a7a", seed: 5 },
    { x0: -272, x1: -260, z0: 25, z1: 33, garage: null, facing: -1, wall: "#c8a882", roofCol: "#6b5a4e", trimCol: "#f2ece0", seed: 6, sidingWall: true },
    { x0: -350, x1: -338, z0: 25, z1: 33, garage: [-338, -331.5], facing: -1, wall: "#d8c0a0", roofCol: "#5a4a40", trimCol: "#f2ece0", seed: 7 },
    { x0: -262, x1: -250, z0: -10, z1: -2, garage: [-268, -262], facing: 1, wall: "#d4c4a8", roofCol: "#5e5048", trimCol: "#f2ece0", seed: 8 },
  ];
  for (const h of H) ranch(b, nc, night, lights, h);
  // driveways (to the curb) + front walks
  for (const h of H) if (h.garage) { const [g0, g1] = h.garage, f = h.facing, gf = f > 0 ? (h === H[0] ? GARAGE.z1 : h.z1 + 1) : h.z0 - 1; B(b, conc, g0 + 0.3, 0, gf, g1 - 0.3, 0.21, f > 0 ? ZS0 - 2.6 : ZS1 + 2.6, 1.5); }
  // side fences (redwood, 1.8 m) between the lots, with caps and posts; the hero's right-hand fence is the story fence
  const fenceM = P("pFenceM", { map: fenceT() }, "#4a3a2e", 18), post = P("pFencePost", { color: "#7a4a32" });
  const fenceRun = (x: number, z0: number, z1: number, H = 1.8) => { const T = 0.14 + H; b.add(quad(V(x, 0.14, z1), V(x, 0.14, z0), V(x, T, z0), V(x, T, z1), (z1 - z0) / 1.8, H / 1.8), fenceM); b.add(quad(V(x + 0.02, 0.14, z0), V(x + 0.02, 0.14, z1), V(x + 0.02, T, z1), V(x + 0.02, T, z0), (z1 - z0) / 1.8, H / 1.8), fenceM);
    B(b, post, x - 0.05, T, z0, x + 0.07, T + 0.06, z1, 0, true); for (let z = z0; z <= z1 + 0.01; z += 2.4) B(b, post, x - 0.07, 0.14, z - 0.05, x + 0.09, T + 0.1, z + 0.05); B(b, post, x - 0.07, 0.14, z1 - 0.1, x + 0.09, T + 0.1, z1); }; // r16b (verifier): the run now ends on a post
  fenceRun(FENCE_X, -12, -4.5); fenceRun(FENCE_X, -4.4, -0.65, 0.85); /* s4 nbr (2026-11-11): the front stretch steps down to 0.85 m so the neighbours lean over it, and ends just in front of her (verifier r1: the end post at the house line was the biggest shape in the two-shot) */ fenceRun(-314.5, -12, -0.5); fenceRun(-268.75, -12, -1.0);
  for (const [x0, x1] of [[-340, -268.75]]) { b.add(quad(V(x0, 0.14, -12), V(x1, 0.14, -12), V(x1, 1.94, -12), V(x0, 1.94, -12), (x1 - x0) / 1.8, 1), fenceM); } // back fences
  // street trees in the parkway strips, front-yard trees, shrubs along the houses
  for (let i = 0; i < 10; i++) if (i !== 5) yardTree(b, "round", -360 + i * 14, 0.14, ZS0 - 3.2, 6.5 + (i % 3), 300 + i);
  for (let i = 0; i < 10; i++) yardTree(b, "round", -353 + i * 14, 0.14, ZS1 + 3.2, 6.5 + (i % 2), 320 + i);
  yardTree(b, "oak", -309.8, 0.14, 2.6, 8.5, 411); yardTree(b, "oak", -280, 0.14, 3.5, 7.5, 412); yardTree(b, "oak", -316, 0.14, 29, 8, 413);
  for (const h of H) for (let x = h.x0 + 1.6; x < h.x1 - 0.6; x += 1.6) if (Math.abs(x - (h.x0 + 6.0)) > 1.3) refTree(b, "bush", x, 0.14, h.facing > 0 ? h.z1 + 0.7 : h.z0 - 0.7, 0.9, Math.round(x * 13));
  // mailboxes at the curb, bins, a fire hydrant, street lamps (cobra heads) with night lights
  const mbox = P("pMailbox", { color: "#3a3c44" }, "#8a8e98", 40);
  void mbox; for (const x of [-299.6, -276.8, -319]) prop("mbox", x, 0.21, ZS0 - 0.45, 0); // r15: the user's Mailbox LP (was a post + box)
  for (const h of H) dressLot(b, h, ZS0, ZS1, 0.14, true); // existing driveways already hold the CARS list
  cyl(b, P("pHydrant", { color: "#e8c23a" }, "#ffffff", 40), -286, 0.21, ZS0 - 0.5, 0.12, 0.7);
  const pole = P("pPole", { color: "#7a7e86" }, "#c8ccd4", 40), lampG = glow("pStreetLamp", "#f2ead2", "#ffcf8a", 3.0, true);
  for (const x of [-322, -286.5, -258]) {
    cyl(b, pole, x, 0.21, ZS0 - 0.9, 0.09, 7.6); B(b, pole, x - 0.06, 7.5, ZS0 - 0.9, x + 0.06, 7.6, ZS0 + 1.4, 0, true); BR(b, pole, x, 7.35, ZS0 + 1.6, 0.36, 0.25, 0.8); BR(b, lampG, x, 7.3, ZS0 + 1.6, 0.3, 0.06, 0.66);
    const L = new THREE.PointLight("#ffcf8a", 0, 18, 1.6); L.position.set(x, 7.0, ZS0 + 1.6); L.userData.k = 4.4; /* r6 verifier: warm pools so the night street is not one blue */ lights.add(L); NIGHT_LIGHTS.push(L);
  }
};
/** a 70s California ranch house: stucco or lap siding over a brick plinth band, low hipped roof with wide eaves, picture
 *  window, front door + stoop, a front-facing two-car garage with a sectional door (the hero's door is DYN) */
const ranch = (b: Batch, nc: Batch, night: Batch, lights: THREE.Object3D, h: HouseSpec) => {
  const f = h.facing, front = f > 0 ? h.z1 : h.z0, eave = 2.9, F = 0.14;
  const wallM = h.sidingWall ? P("pSiding" + h.wall, { map: siding("pSidT" + h.wall, h.wall) }, "#2a241c", 10) : P("pStucH" + h.wall, { map: stucco("pStucT" + h.wall, h.wall) }, "#2a241c", 10);
  const trimM = P("pTrimH" + h.trimCol, { color: h.trimCol }, "#3a342a", 20), roofM = P("pShing" + h.roofCol, { map: shingles("pShT" + h.roofCol, h.roofCol) }, "#2a2420", 12);
  const brick = P("pBrickM", { map: brickT() }, "#2a201c", 14), dark = dark3();
  B(b, P("pFound", { color: "#9a948a" }), h.x0, 0, h.z0, h.x1, 0.3, h.z1, 1.5); // foundation lip
  B(b, wallM, h.x0, 0.3, h.z0, h.x1, eave, h.z1, 1.6);
  B(b, brick, h.x0 - 0.05, 0.3, front - (f > 0 ? 0 : 0.05), h.x1 + 0.05, 1.0, front + (f > 0 ? 0.05 : 0)); // brick band on the street face
  roof(b, roofM, h.x0, h.x1, h.z0, h.z1, eave, 1.3, true, 0.75, 3, trimM);
  // picture window + two small windows; night glow behind them
  const winGlow = glow("pWinGlow", "#2a3448", "#ffc87a", 1.4, true);
  const wins: [number, number, number][] = [[h.x0 + 3.2, 3.0, 1.35], [h.x0 + 8.2, 1.4, 1.0], [h.x1 - 1.6, 1.2, 1.0]];
  for (const [cx, w, hh] of wins) {
    const zf = front + f * 0.02, y = 1.05 + hh / 2;
    panel(b, winGlow, cx, y, zf, w, hh, f > 0 ? 0 : Math.PI);
    B(b, trimM, cx - w / 2 - 0.08, y - hh / 2 - 0.1, front, cx + w / 2 + 0.08, y - hh / 2, front + f * 0.1); B(b, trimM, cx - w / 2 - 0.08, y + hh / 2, front, cx + w / 2 + 0.08, y + hh / 2 + 0.08, front + f * 0.06);
    B(b, trimM, cx - 0.03, y - hh / 2, front, cx + 0.03, y + hh / 2, front + f * 0.05); // mullion
    if (w < 2) for (const s of [-1, 1]) B(b, P("pShutter" + h.trimCol, { color: h.seed % 2 ? "#3a5a4a" : "#6a3a2a" }), cx + s * (w / 2 + 0.1) - (s > 0 ? 0 : 0.42), y - hh / 2, front, cx + s * (w / 2 + 0.1) + (s > 0 ? 0.42 : 0), y + hh / 2, front + f * 0.05);
  }
  // front door + stoop + porch light
  const dx = h.x0 + 6.0, zf = front + f * 0.02;
  panel(b, P("pFrontDoor" + h.seed, { color: ["#7a2a24", "#2a4a6a", "#4a5a2a", "#6a4a2a", "#2a2a3a", "#8a6a2a", "#7a2a24", "#2a4a6a"][h.seed % 8] }, "#5a4c3a", 26), dx, 0.3 + 1.03, zf, 0.95, 2.05, f > 0 ? 0 : Math.PI);
  B(b, trimM, dx - 0.58, 0.3, front, dx - 0.48, 2.45, front + f * 0.08); B(b, trimM, dx + 0.48, 0.3, front, dx + 0.58, 2.45, front + f * 0.08); B(b, trimM, dx - 0.58, 2.35, front, dx + 0.58, 2.45, front + f * 0.08);
  B(b, P("pConcM", { map: concrete() }, "#4a463e", 14), dx - 0.9, 0, front, dx + 0.9, 0.28, front + f * 1.4, 1.5);
  B(b, P("pConcM", { map: concrete() }, "#4a463e", 14), dx - 0.55, 0, front + f * 1.4, dx + 0.55, 0.21, front + f * Math.min(7, Math.abs((f > 0 ? 5.4 : 19.6) - front)), 1.5); // walk to the sidewalk
  const porch = glow("pPorch", "#f2ead2", "#ffd08a", 2.4, true); BR(b, porch, dx + 0.8, 1.9, front + f * 0.08, 0.14, 0.22, 0.1);
  if (h.seed < 20) { const PL = new THREE.PointLight("#ffc87a", 0, 6, 1.8); PL.position.set(dx + 0.8, 2.0, front + f * 0.5); PL.userData.k = 1.3; /* r6 */ lights.add(PL); NIGHT_LIGHTS.push(PL); }
  // garage wing
  if (h.garage) {
    const [g0, g1] = h.garage, gz1 = f > 0 ? (h.seed === 1 ? GARAGE.z1 : h.z1 + 1) : h.z0 + 7, gz0 = f > 0 ? gz1 - 8 : h.z0 - 1, gf = f > 0 ? gz1 : gz0, hero = h.seed === 1;
    const doorX0 = g0 + 0.8, doorX1 = g1 - 0.8, dH = GARAGE.doorH;
    // walls with the door opening on the street face
    B(b, wallM, g0, 0.3, gz0, g0 + 0.15, eave - 0.1, gz1, 1.6); B(b, wallM, g1 - 0.15, 0.3, gz0, g1, eave - 0.1, gz1, 1.6); B(b, wallM, g0, 0.3, f > 0 ? gz0 : gz1 - 0.15, g1, eave - 0.1, f > 0 ? gz0 + 0.15 : gz1, 1.6);
    B(b, wallM, g0, 0.3, gf - (f > 0 ? 0.15 : 0), doorX0, eave - 0.1, gf + (f > 0 ? 0 : 0.15), 1.6); B(b, wallM, doorX1, 0.3, gf - (f > 0 ? 0.15 : 0), g1, eave - 0.1, gf + (f > 0 ? 0 : 0.15), 1.6);
    B(b, wallM, doorX0, dH + 0.14, gf - (f > 0 ? 0.15 : 0), doorX1, eave - 0.1, gf + (f > 0 ? 0 : 0.15), 1.6);
    B(b, trimM, doorX0 - 0.1, 0.14, gf, doorX0, dH + 0.24, gf + f * 0.06); B(b, trimM, doorX1, 0.14, gf, doorX1 + 0.1, dH + 0.24, gf + f * 0.06); B(b, trimM, doorX0 - 0.1, dH + 0.14, gf, doorX1 + 0.1, dH + 0.24, gf + f * 0.06);
    roof(b, roofM, g0, g1, gz0, gz1, eave - 0.1, 1.1, false, 0.6, 3, trimM);
    const floorM = P("pGarFloor", { map: concreteCanvas(), color: "#a39d93" } /* r5: cream floor washed the night garage (median .66) */, "#4a463e", 20);
    B(b, floorM, g0 + 0.15, 0, gz0 + 0.15, g1 - 0.15, 0.17, gz1 - 0.15, 1.5); // garage slab (3 cm over the lawn plane's 0.14)
    const door = new THREE.Group(); door.name = hero ? "heroGarageDoor" : "garageDoor" + h.seed;
    const doorM = P("pGarDoorM", { map: garageDoorT() }, "#ffffff", 22), w = doorX1 - doorX0;
    // four sections as their own meshes so the viewer can roll them up the tracks
    for (let s = 0; s < 4; s++) { const m = new THREE.Mesh(boxGeo(V(-w / 2, 0, -0.025), V(w / 2, dH / 4, 0.025), 0, true), doorM); const uv = m.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, (3 - s + uv.getY(i)) / 4); m.userData.s = s; m.castShadow = m.receiveShadow = true; door.add(m); }
    door.position.set((doorX0 + doorX1) / 2, 0.17, gf - f * 0.12); door.userData = { w, h: dH, f, depth: gz1 - gz0 - 0.4 }; door.rotation.y = f > 0 ? 0 : Math.PI;
    lights.add(door); if (hero) DYN.garageDoor = door; else posGarage(door, 0);
    if (hero) { // the inside: drywall, shelves, workbench, a fridge, the tube light (night) -- the room the pudding fills later
      const dry = P("pDrywall", { color: "#e8e2d4" }), shelf = P("pGarShelf", { color: "#9a7a52" });
      B(b, dry, g0 + 0.15, 0.17, gz0 + 0.15, g0 + 0.2, eave - 0.1, gz1 - 0.15); B(b, dry, g1 - 0.2, 0.17, gz0 + 0.15, g1 - 0.15, eave - 0.1, gz1 - 0.15); B(b, dry, g0 + 0.15, 0.17, gz0 + 0.15, g1 - 0.15, eave - 0.1, gz0 + 0.2);
      nc.add(quad(V(g0, eave - 0.1, gz1), V(g0, eave - 0.1, gz0), V(g1, eave - 0.1, gz0), V(g1, eave - 0.1, gz1)), dry); // ceiling (faces down)
      for (const y of [0.6, 1.2, 1.8]) B(b, shelf, g0 + 0.4, y, gz0 + 0.2, g0 + 3.4, y + 0.04, gz0 + 0.65, 0, true);
      for (const x of [g0 + 0.42, g0 + 3.38]) B(b, dark, x - 0.02, 0.17, gz0 + 0.2, x + 0.02, 2.0, gz0 + 0.65);
      for (let k = 0; k < 7; k++) prop("cbox", g0 + 0.7 + (k % 4) * 0.7, [0.64, 1.24, 1.84][k % 3], gz0 + 0.42, (k % 3) * 0.05); // r16b (user): the user's Cardboard Box replaces the old box cartons
      B(b, P("pBench", { color: "#8a6a44" }, "#5a4c3a", 26), g1 - 0.9, 0.9, gz0 + 1.5, g1 - 0.25, 0.95, gz0 + 4.0, 0, true); for (const z of [gz0 + 1.6, gz0 + 3.9]) B(b, dark, g1 - 0.85, 0.17, z - 0.03, g1 - 0.8, 0.9, z + 0.03);
      panel(b, P("pPegB", { color: "#b89a6a" }), g1 - 0.21, 1.6, gz0 + 2.75, 2.4, 0.9, -Math.PI / 2);
      BR(b, P("pFridge", { color: "#efeae0" }, "#ffffff", 40), g1 - 0.6, 0.17, gz1 - 1.6, 0.75, 1.65, 0.7, -Math.PI / 2);
      BR(b, P("pHeater", { color: "#e2ddd0" }, "#ffffff", 30), g0 + 4.2, 0.17, gz0 + 0.55, 0.55, 1.5, 0.55);
      const tubeN = glow("pGarTube", "#f4f6f2", "#f2f6ff", 1.4, true); nc.add(boxGeo(V((g0 + g1) / 2 - 0.08, eave - 0.18, (gz0 + gz1) / 2 - 0.6), V((g0 + g1) / 2 + 0.08, eave - 0.12, (gz0 + gz1) / 2 + 0.6), 0, true), tubeN);
      const GL = new THREE.PointLight("#ffcf8a", 0, 7, 1.4); /* r14: reach 10 -> 7 m, the pool lit the whole driveway */ GL.position.set((g0 + g1) / 2, eave - 0.4, (gz0 + gz1) / 2); GL.userData.k = 1.6 /* r16c: was 2.0 */; lights.add(GL); NIGHT_LIGHTS.push(GL); // r14: warm bulb, was #fff4dc x1.6; the night garage read white (lum .65) because the moon reached inside; with NIGHT_OUT the bulb carries the room
      const SP = new THREE.PointLight("#fff0d0", 0, 9, 1.6); SP.position.set((g0 + g1) / 2, 1.2, gz1 + 0.6); SP.userData.k = 0.15; lights.add(SP); NIGHT_LIGHTS.push(SP); // spill out onto the driveway (r14: was 0.5, lit the whole driveway lavender-white)
    }
  }
  void night;
};
/** roll the garage door up its tracks: k = 0 shut, 1 open (sections climb then run back under the ceiling) */
export const posGarage = (door: THREE.Group, k: number) => {
  const { w, h, depth } = door.userData as { w: number; h: number; depth: number }; void w;
  const sh = h / 4, travel = k * (h + Math.min(depth, 3.2));
  for (const c of door.children) {
    const s = (c as THREE.Mesh).userData.s as number, d = (3 - s) * sh + travel; // distance of this section's bottom along the track from the sill
    if (d <= h) { c.position.set(0, d, 0); c.rotation.x = 0; }
    else { const e = d - h; c.position.set(0, h + 0.05, -Math.min(e, depth)); c.rotation.x = -Math.PI / 2; }
  }
};


// =============================================================================================================
// v2 dressing pass (v1 stills: empty fields round the store + street, a bare dock wall, plain lanes, an empty back office)
// =============================================================================================================
const shopT = (k: number) => ctex("pShop" + k, 1024, 512, (g, r) => { // a strip-mall bay: sign band, glass, door, posters
  const band = ["#2a5ab0", "#c8322a", "#2f8a5a", "#e2a13a", "#7a3a8a"][k % 5];
  g.fillStyle = "#e2d6bc"; g.fillRect(0, 0, 1024, 512); noise(g, r, 20000, 1024, 512, "rgba(90,70,50,", "rgba(255,250,235,", 0.15, 2);
  g.fillStyle = band; g.fillRect(40, 40, 944, 110); g.fillStyle = "#f6f1e2"; g.font = "bold 70px Arial"; g.textAlign = "center";
  g.fillText(["PHARMACY", "PIZZA", "VIDEO", "DRY CLEAN", "HARDWARE"][k % 5], 512, 120);
  g.fillStyle = "#3d4a5c"; g.fillRect(60, 200, 904, 290); g.fillStyle = "rgba(220,235,255,.25)"; for (let x = 60; x < 964; x += 226) g.fillRect(x + 20, 210, 60, 270);
  g.fillStyle = "#b8bcc4"; for (let x = 60; x <= 964; x += 226) g.fillRect(x - 4, 200, 8, 290); g.fillRect(60, 196, 904, 8);
  g.fillStyle = ["#f2d23a", "#e8402e", "#f4efe2"][k % 3]; g.fillRect(140 + r() * 600, 260, 90, 120);
});
const spinesT = () => ctex("pSpines", 512, 256, (g, r) => { // binders + catalogues on a shelf
  g.fillStyle = "#2a2630"; g.fillRect(0, 0, 512, 256); let x = 0;
  while (x < 512) { const w = 18 + r() * 26, h = 170 + r() * 80; g.fillStyle = ["#2a5ab0", "#c8322a", "#e8e2d0", "#2f6a4a", "#1e1e24", "#e2a13a"][Math.floor(r() * 6)]; g.fillRect(x, 256 - h, w - 2, h); g.fillStyle = "#f6f1e2"; g.fillRect(x + 4, 256 - h + 20, w - 10, 26); x += w; }
});
const clockT = () => ctex("pClock", 256, 256, (g) => {
  g.fillStyle = "#f6f3ea"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#2a2a30"; g.lineWidth = 12; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 - 30); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 20, 128 - 90); g.stroke();
});
const dressStoreMore = (b: Batch, nc: Batch) => {
  const F = FLOOR_Y, dark = dark3(), conc = P("pConcM", { map: concrete() }, "#4a463e", 14);
  const stucS = P("pStucShop", { map: stucco("pStucShopT", "#e2d6bc") }, "#2a241c", 10), trim = P("pTrimCream", { color: "#efe6d2" }, "#3a342a", 20);
  // across the road: a strip mall (5 bays) + a second block, sidewalks, trees; to the sides: tree belts + a gas-station canopy
  for (let k = 0; k < 5; k++) {
    const x0 = -52 + k * 11; B(b, stucS, x0, 0, 76, x0 + 11, 5.2, 90, 3);
    panel(b, P("pShopM" + k, { map: shopT(k) }), x0 + 5.5, 2.6, 75.99, 10.6, 5.2, Math.PI);
    B(b, trim, x0 - 0.1, 5.2, 75.8, x0 + 11.1, 5.6, 90.2, 0, true);
  }
  B(b, conc, -54, 0, 72, 4, 0.15, 76, 1.5);
  for (const [x0, x1] of [[14, 40]]) { B(b, stucS, x0, 0, 80, x1, 7.5, 95, 3); panel(b, P("pShopM5", { map: shopT(7) }), (x0 + x1) / 2, 3.7, 79.99, x1 - x0 - 1, 7.0, Math.PI); }
  // gas station across the side street (x 70..86): canopy on 4 columns, pumps islands
  B(b, P("pGasCanopy", { color: "#f2efe6" }, "#ffffff", 30), 68, 4.6, 8, 88, 5.3, 22, 0, true); B(b, P("pGasStripe", { color: "#c8322a" }), 67.95, 4.75, 7.95, 88.05, 5.1, 22.05);
  for (const [x, z] of [[71, 11], [85, 11], [71, 19], [85, 19]]) B(b, P("pGasCol", { color: "#f2efe6" }, "#ffffff", 30), x - 0.25, 0, z - 0.25, x + 0.25, 4.6, z + 0.25);
  for (const z of [12.5, 17.5]) { B(b, conc, 72, 0, z - 0.6, 84, 0.2, z + 0.6); for (const x of [75, 81]) BR(b, P("pPump", { color: "#e8e2d4" }, "#ffffff", 30), x, 0.2, z, 0.7, 1.7, 0.5); }
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, rr = 95 + (i % 3) * 9; const x = Math.cos(a) * rr * 1.1, z = 10 + Math.sin(a) * rr; if (z > 60 && z < 100 && Math.abs(x) < 60) continue; yardTree(b, i % 4 ? "round" : "oak", x, -0.06, z, 7 + (i % 4), 700 + i); }
  for (let i = 0; i < 10; i++) yardTree(b, "round", -70 - (i % 2) * 6, -0.06, -40 + i * 9.5, 7 + (i % 3), 760 + i);
  for (let i = 0; i < 6; i++) yardTree(b, "round", 66 + (i % 2) * 5, -0.06, -40 + i * 8, 7 + (i % 3), 780 + i);
  // the dock wall: downspouts, wall-pack lamps, an electrical box, the RECEIVING sign, bollards, milk crates
  const W1 = 24;
  for (const z of [-34, -23, -12, -3]) { B(b, P("pDownspout", { color: "#cfc4a8" }), W1 + 0.3, 0, z - 0.06, W1 + 0.42, 6.3, z + 0.06); B(b, P("pDownspout", { color: "#cfc4a8" }), W1 + 0.3, 0, z - 0.06, W1 + 0.7, 0.12, z + 0.06); }
  for (const z of [-27, -19]) BR(b, P("pWallPack", { color: "#3a3c44" }, "#8a8e98", 40), W1 + 0.45, 5.3, z, 0.3, 0.3, 0.42);
  BR(b, P("pElecBox", { color: "#9aa0a8" }, "#e0e4ec", 40), W1 + 0.45, 1.6, -33.0, 0.3, 1.2, 0.9);
  panel(b, flat("pRecv", textT("pRecvT", 1024, 256, "#f6f1e2", "#2a2a3a", ["RECEIVING"], "bold", "#c8322a")), W1 + 0.31, 5.4, -23, 3.4, 0.85, Math.PI / 2);
  for (const z of [-31.5, -14.5]) for (const dx of [3.6, 4.4]) cyl(b, P("pYellow", { color: "#e8b82a" }, "#fff2b0", 20), W1 + dx, 0, z, 0.11, 1.1);
  for (let k = 0; k < 6; k++) BR(b, P("pCrate" + (k % 2), { color: k % 2 ? "#2a5ab0" : "#c8322a" }, "#ffffff", 20), W1 + 0.9 + (k % 2) * 0.42, 1.2 + Math.floor(k / 2) * 0.3, -30.2, 0.38, 0.28, 0.38);
  // checkout lanes: a teal stripe + wood-look kick panel on each counter, a bag rack at the bagging end
  const stripe = P("pLaneStripe", { color: "#2f8a7a" }, "#ffffff", 30), kick = P("pLaneKick", { color: "#8a5a3a" }, "#5a4c3a", 30), bagW = P("pBagW", { color: "#f4f2ea" });
  for (const c of LANES) {
    for (const s of [-1, 1]) { B(b, stripe, c + s * 0.45, 0.7, -8.4, c + s * 0.47, 0.82, -5.2); B(b, kick, c + s * 0.45, F, -8.4, c + s * 0.47, 0.3, -5.2); }
    if (c !== -2) { B(b, P("pAlu", { color: "#b8bcc4" }, "#e8ecf4", 60), c - 0.3, 0.94, -3.66, c + 0.3, 1.5, -3.62); BR(b, bagW, c - 0.15, 1.0, -3.6, 0.22, 0.42, 0.04); BR(b, bagW, c + 0.15, 1.0, -3.6, 0.22, 0.42, 0.04); } /* scene 1 B: lane 4 is shot from its bagging end */
  }
  // the manager's office: shelves of binders, a safe, a CCTV monitor, clock, desk lamp + papers, an old computer, bin
  const shelf = P("pGarShelf", { color: "#9a7a52" });
  B(b, shelf, 12.2, F, -35.85, 14.6, 2.2, -35.45); for (const y of [0.6, 1.1, 1.6]) panel(b, P("pSpinesM", { map: spinesT() }), 13.4, y + 0.22, -35.44, 2.3, 0.42);
  BR(b, P("pSafe", { color: "#4a4e56" }, "#9aa0aa", 40), 23.4, F, -33.6, 0.7, 0.9, 0.7, -Math.PI / 2); cyl(b, P("pDial", { color: "#c8ccd2" }, "#ffffff", 60), 23.04, 0.6, -33.6, 0.07, 0.02);
  BR(b, P("pBeige", { color: "#d8d0bc" }, "#ffffff", 26), 22.9, 1.55, -35.4, 0.5, 0.42, 0.45); panel(b, P("pCctv", { color: "#2a3a4a", emissive: "#5a7a9a", emissiveIntensity: 0.7 }), 22.9, 1.76, -35.16, 0.38, 0.3);
  B(b, shelf, 22.4, 1.5, -35.85, 23.9, 1.55, -35.0, 0, true);
  panel(b, P("pClockM", { map: clockT(), transparent: true, alphaTest: 0.5 }), 17.0, 2.5, -35.86, 0.45, 0.45);
  // r16b (user): the old beige box computer on the desk is replaced by the user's Gaming Desktop PC (env.ts fillSlots, PC_SPOTS)
  // r5: papers + desk lamp removed: the desk set brings its own lamp, books and photos
  cyl(b, P("pBinGrey", { color: "#6a6e78" }), 20.4, F, -34.0, 0.16, 0.36);
  panel(b, P("pSchedule", { map: textT("pSchedT", 512, 384, "#f6f3ea", "#2a2a3a", ["SCHEDULE", "MON  TUE  WED  THU  FRI"], "bold") }), 15.6, 1.75, -35.84, 0.8, 0.6);
};
const dressStreetMore = (b: Batch, nc: Batch, night: Batch, lights: THREE.Object3D) => {
  // a back row behind the back fences + a far row across, so the aerial reads as a whole suburb
  const back: HouseSpec[] = [];
  for (let k = 0; k < 6; k++) back.push({ x0: -352 + k * 17, x1: -339 + k * 17, z0: -30, z1: -21, garage: null, facing: -1, wall: ["#d9c7a4", "#a8b8c0", "#e6d2b8", "#c9b48e"][k % 4], roofCol: ["#6b5a4e", "#5a5450", "#7a4a3a"][k % 3], trimCol: "#f2ece0", seed: 20 + k, sidingWall: k % 2 === 1 });
  for (let k = 0; k < 6; k++) back.push({ x0: -350 + k * 17, x1: -337 + k * 17, z0: 44, z1: 53, garage: null, facing: 1, wall: ["#e0d8c8", "#c8a882", "#d4c4a8", "#a8b8c0"][k % 4], roofCol: ["#4e5058", "#6b5a4e", "#5e5048"][k % 3], trimCol: "#f2ece0", seed: 30 + k, sidingWall: k % 2 === 0 });
  for (const h of back) { ranch(b, nc, night, lights, h); dressLot(b, h, 62.6, -39.6, 0.0, true); } // r2: these rows now front the N / S streets (zN = S street north curb, zS = N street south curb)
  for (let i = 0; i < 18; i++) yardTree(b, i % 3 ? "round" : "oak", -356 + i * 6.4 + (i % 2) * 2, 0.14, -15.5 - (i % 3) * 1.6, 6 + (i % 4), 500 + i); // back yards
  for (let i = 0; i < 16; i++) yardTree(b, "round", -356 + i * 7.5, 0.14, 38.5 + (i % 2) * 1.5, 6 + (i % 3), 540 + i);
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; yardTree(b, i % 3 ? "round" : "oak", -300 + Math.cos(a) * 195, 0, 10 + Math.sin(a) * 128, 8 + (i % 4), 580 + i); } // r2: outside the new streets
  // driveway oil stain + a hose reel and a kid's bike on the neighbour's lawn: lived-in, not story props
  BR(b, P("pHoseReel", { color: "#2f6a4a" }, "#ffffff", 20), -287.6, 0.14, -1.6, 0.5, 0.5, 0.3);
};

/** front-yard dressing for one house: a bin at the curb, a car in most driveways, every other lot a yard tree.
 *  zN / zS = the curbs of the street it faces (inner sidewalk edge = curb -/+ 2.6), y = its lawn height.
 *  noCar: the hero street's driveways already hold the CARS list, the back rows have no garages. */
const dressLot = (b: Batch, h: HouseSpec, zN: number, zS: number, y: number, noCar: boolean) => {
  const f = h.facing, front = f > 0 ? h.z1 : h.z0, walkEdge = f > 0 ? zN - 2.6 : zS + 2.6, k = (h.seed * 0.618) % 1;
  HOUSES.push({ h, y, walkEdge });
  const binX = h.garage ? (h.garage[0] < h.x0 ? h.garage[0] - 0.7 : h.garage[1] + 0.7) : h.x0 + 7.4;
  prop("bin", binX, y, walkEdge - f * 0.7, f > 0 ? Math.PI : 0);
  if (h.seed % 3 === 0) prop("bin", binX + (binX < h.x0 ? -0.75 : 0.75), y, walkEdge - f * 0.7, f > 0 ? Math.PI : 0);
  if (h.garage && !noCar && k > 0.3) prop(k > 0.65 ? "car2" : "sedan", (h.garage[0] + h.garage[1]) / 2, 0.21, (f > 0 ? h.z1 + 1 : h.z0 - 1) + f * 3.4, f > 0 ? Math.PI : 0);
  // r2 ("the neighbourhood feels empty and plain"): shrubs along the new houses' fronts + a curb mailbox
  if (h.seed >= 40) {
    for (let x = h.x0 + 1.6; x < h.x1 - 0.6; x += 1.6) if (Math.abs(x - (h.x0 + 6.0)) > 1.3) refTree(b, "bush", x, y, front + f * 0.7, 0.8 + 0.25 * ((x * 0.37) % 1), Math.round(x * 13 + h.seed));
    prop("mbox", h.x0 + 7.2, y, walkEdge - f * 0.35, f > 0 ? 0 : Math.PI); // r15: the user's Mailbox LP
  }
  if (h.seed % 2 === 0 && h.seed !== 1) yardTree(b, h.seed % 4 ? "round" : "oak", h.x0 + 2.2, y, front + f * 4.2, 6 + (h.seed % 3), 700 + h.seed);
};
/** user r2: "the town is not built yet / the neighbourhood feels empty". Two more house streets parallel to the hero
 *  street (N at z -44.1, S at z 67.1: the old back rows now front them), two cross streets (x -376, -224) tying them
 *  into a grid, the hero street run on past both. Paving on the far fields sits 5 cm up (the fields are at y 0: no
 *  coplanar asphalt). New houses use seeds >= 40: no porch point lights (night = window glow only). */
const suburb = (b: Batch, nc: Batch, night: Batch, lights: THREE.Object3D) => {
  const conc = P("pConcM", { map: concrete() }, "#4a463e", 14), Y = 0.05;
  const PIECES: [number, number][] = [[-452, -383.1], [-368.9, -231.1], [-216.9, -150]]; // E-W runs between the cross streets' sidewalks
  const ewStreet = (key: string, zc: number, pieces: [number, number][]) => pieces.forEach(([x0, x1], i) => {
    paved(b, nc, key + i, x0, zc - 4.5, x1, zc + 4.5, Y, (g, X, Z, px) => { g.fillStyle = "#e3b23c"; for (let x = x0; x < x1; x += 3.5) g.fillRect(X(x), Z(zc) - 0.06 * px, 1.8 * px, 0.12 * px); });
    B(b, conc, x0, 0, zc - 7.1, x1, 0.21, zc - 4.5, 1.5); B(b, conc, x0, 0, zc + 4.5, x1, 0.21, zc + 7.1, 1.5);
  });
  ewStreet("pStN", -44.1, PIECES); ewStreet("pStS", 67.1, PIECES);
  ewStreet("pStW", 12.5, [[-452, -383.1], [-216.9, -150]]); // the hero street on past the cross streets
  for (const [x0, x1] of [[-383.1, -370], [-230, -216.9]]) paved(b, nc, "pStJ" + x0, x0, 8, x1, 17, Y, () => {}); // joins to the old street (its ends stay at y 0)
  for (const xc of [-376, -224]) {
    paved(b, nc, "pStX" + xc, xc - 4.5, -48.6, xc + 4.5, 71.6, Y + 0.004, (g, X, Z, px) => { g.fillStyle = "#e3b23c"; for (let z = -48.6; z < 71.6; z += 3.5) if (z < 6 || z > 18) g.fillRect(X(xc) - 0.06 * px, Z(z), 0.12 * px, 1.8 * px); });
    for (const [z0, z1] of [[-37, 5.4], [19.6, 60]]) { B(b, conc, xc - 7.1, 0, z0, xc - 4.5, 0.21, z1, 1.5); B(b, conc, xc + 4.5, 0, z0, xc + 7.1, 0.21, z1, 1.5); }
  }
  // houses: lots 21 m apart, skipping the cross-street corners and the rows that already stand
  const walls = ["#d9c7a4", "#a8b8c0", "#e6d2b8", "#c9b48e", "#e0d8c8", "#c8a882", "#d4c4a8", "#b8c4a8", "#e8d0c0"], roofs = ["#6b5a4e", "#5a5450", "#7a4a3a", "#4e5058", "#5e5048"], trims = ["#f2ece0", "#f4f0e8", "#5a3a2a", "#3a5a7a"];
  let seed = 40;
  const row = (zc: number, side: 1 | -1, skip: [number, number][]) => {
    for (let x = -446; x + 19 < -150; x += 21) {
      if ([[-384, -366], [-232, -214], ...skip].some(([a, c]) => x + 19 > a && x < c)) continue;
      const f: 1 | -1 = side > 0 ? -1 : 1, z0 = side > 0 ? zc + 14.1 : zc - 23.1, s = seed++;
      const gL = s % 2 === 0, h: HouseSpec = { x0: gL ? x + 6.5 : x, x1: gL ? x + 19 : x + 12.5, z0, z1: z0 + 9, garage: gL ? [x, x + 6.5] : [x + 12.5, x + 19], facing: f,
        wall: walls[s % walls.length], roofCol: roofs[s % roofs.length], trimCol: trims[s % trims.length], seed: s, sidingWall: s % 3 === 1 };
      ranch(b, nc, night, lights, h);
      const [g0, g1] = h.garage!; B(b, conc, g0 + 0.3, 0, f > 0 ? h.z1 + 1 : zc + 7.1, g1 - 0.3, 0.21, f > 0 ? zc - 7.1 : h.z0 - 1, 1.5); // driveway
      dressLot(b, h, zc - 4.5, zc + 4.5, 0.0, false);
    }
  };
  row(-44.1, -1, []); row(-44.1, 1, [[-354, -250]]); row(67.1, -1, [[-352, -248]]); row(67.1, 1, []);
  row(12.5, -1, [[-384, -214]]); row(12.5, 1, [[-384, -214]]);
  // a few cars parked along the curbs
  for (const [x, z, yaw] of [[-420, -41.1, 0], [-300, -41.0, Math.PI], [-190, 64.1, 0], [-330, 70.1, Math.PI], [-410, 15.6, 0], [-200, 9.4, Math.PI]] as [number, number, number][]) prop(x % 20 === 0 ? "car2" : "sedan", x, Y, z, yaw + Math.PI / 2);
};


// =============================================================================================================
// r4 (user: "check the script thoroughly"): every set and prop the v2 script needs that the world still lacked.
// Script beats -> sets: several stores in town ("every store in town is out of pudding"), truckloads (a trailer on
// every rig), the garage so full he parks on the street, the night garage of strangers peeling labels and packing
// cups for the food bank. Look from the real refs in out/pudding/realrefs (Davis CA street-tree canopy, ranch fronts
// with mulch beds and side fences, 90s stucco and box-store fronts).
// =============================================================================================================
/** the pudding company's shipping case (48 cups): kraft board, brown band, product name, "THIS SIDE UP" */
const caseT = () => ctex("pCase", 512, 384, (g, r) => {
  g.fillStyle = "#c49a64"; g.fillRect(0, 0, 512, 384); noise(g, r, 6000, 512, 384, "rgba(90,60,30,", "rgba(255,240,210,", 0.1, 2);
  g.fillStyle = "#6b3420"; g.fillRect(0, 120, 512, 120); g.fillStyle = "#f2e2c2"; g.textAlign = "center"; g.font = "bold italic 78px Georgia"; g.fillText("Smooth", 256, 200);
  g.font = "bold 30px Arial"; g.fillStyle = "#6b3420"; g.fillText("CHOCOLATE PUDDING CUPS", 256, 290); g.font = "bold 24px Arial"; g.fillText("48 CT  ·  THIS SIDE UP", 256, 335);
  g.strokeStyle = "rgba(60,40,20,.5)"; g.lineWidth = 6; g.strokeRect(3, 3, 506, 378); g.fillRect(250, 0, 12, 40); // tape
});
/** the food-bank box the strangers pack the peeled cups into */
const foodBankT = () => ctex("pFoodBank", 512, 384, (g, r) => {
  g.fillStyle = "#c8a070"; g.fillRect(0, 0, 512, 384); noise(g, r, 6000, 512, 384, "rgba(90,60,30,", "rgba(255,240,210,", 0.1, 2);
  g.fillStyle = "#2a3a6a"; g.textAlign = "center"; g.font = "bold 76px Arial"; g.fillText("FOOD BANK", 256, 170);
  g.fillStyle = "#c8322a"; g.beginPath(); g.moveTo(256, 300); g.bezierCurveTo(170, 240, 200, 190, 256, 225); g.bezierCurveTo(312, 190, 342, 240, 256, 300); g.fill();
  g.fillStyle = "#2a3a6a"; g.font = "bold 26px Arial"; g.fillText("DONATION", 256, 350);
});
/** the semi trailer side: white box, the brand script, a big cup */
const trailerT = () => ctex("pTrailer", 2048, 512, (g, r) => {
  g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 2048, 512); noise(g, r, 8000, 2048, 512, "rgba(120,120,130,", "rgba(255,255,255,", 0.05, 2);
  for (let x = 0; x < 2048; x += 64) { g.fillStyle = "rgba(150,150,160,.35)"; g.fillRect(x, 0, 3, 512); } // posts
  g.fillStyle = "#6b3420"; g.fillRect(0, 420, 2048, 50); g.fillStyle = "#e8b04a"; g.fillRect(0, 470, 2048, 14);
  g.fillStyle = "#6b3420"; g.font = "bold italic 230px Georgia"; g.textAlign = "left"; g.fillText("Smooth", 140, 300);
  g.font = "bold 70px Arial"; g.fillText("CHOCOLATE PUDDING CUPS", 160, 390);
  const cx = 1660; g.fillStyle = "#f6f3ea"; g.beginPath(); g.moveTo(cx - 150, 120); g.lineTo(cx + 150, 120); g.lineTo(cx + 120, 400); g.lineTo(cx - 120, 400); g.fill();
  g.fillStyle = "#6b3420"; g.fillRect(cx - 140, 190, 280, 150); g.fillStyle = "#4a2416"; g.beginPath(); g.ellipse(cx, 120, 150, 34, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f2e2c2"; g.font = "bold 46px Arial"; g.textAlign = "center"; g.fillText("PUDDING", cx, 280);
});
/** a 14.6 m van trailer (box 1.2-4.0 m), landing gear, tandem axle at the rear, rear doors; nose at +along.
 *  Placed by its REAR centre (rx, rz) and the heading of its nose (dir: unit x/z). Shadows cast (b batch). */
const trailer = (b: Batch, rx: number, y: number, rz: number, dir: 1 | -1, alongX = true) => {
  const L = 14.6, W = 2.6, side = P("pTrailerM", { map: trailerT() }, "#ffffff", 30), steel = dark3(), tyre = P("pTyre", { color: "#1e1e22" }, "#4a4a52", 20);
  const plain = P("pTrailerEnd", { color: "#e8e6e0" }, "#ffffff", 30);
  const at = (a: number, c: number) => (alongX ? [rx + dir * a, rz + c] : [rx + c, rz + dir * a]) as [number, number];
  const [x0, z0] = at(0, -W / 2), [x1, z1] = at(L, W / 2);
  B(b, plain, Math.min(x0, x1), y + 1.2, Math.min(z0, z1), Math.max(x0, x1), y + 4.0, Math.max(z0, z1), 0, true);
  for (const c of [-1, 1]) { // the two long sides carry the livery (panels 1 cm proud: never coplanar with the box)
    const [px, pz] = at(L / 2, c * (W / 2 + 0.01)), yaw = alongX ? (c > 0 ? 0 : Math.PI) : (c > 0 ? Math.PI / 2 : -Math.PI / 2); /* s3c: the along-z branch faced both liveries inward (culled: plain white sides) */
    panel(b, side, px, y + 2.6, pz, L - 0.2, 2.75, yaw * (alongX ? 1 : 1) + (alongX ? 0 : 0) + (alongX && dir < 0 ? Math.PI : 0) * 0, 1, 1);
  }
  for (const a of [1.1, 2.4]) for (const c of [-1, 1]) { const [wx, wz] = at(a, c * 0.95); const g = new THREE.CylinderGeometry(0.5, 0.5, 0.5, 14); g.rotateX(Math.PI / 2); if (!alongX) g.rotateY(Math.PI / 2); b.add(g.translate(wx, y + 0.5, wz), tyre); }
  for (const c of [-0.8, 0.8]) { const [lx, lz] = at(L - 3.2, c); B(b, steel, lx - 0.06, y + 0.0, lz - 0.06, lx + 0.06, y + 1.2, lz + 0.06); } // landing gear
  const [ux, uz] = at(1.75, 0); B(b, steel, ux - (alongX ? 1.3 : 1.1), y + 0.9, uz - (alongX ? 1.1 : 1.3), ux + (alongX ? 1.3 : 1.1), y + 1.2, uz + (alongX ? 1.1 : 1.3)); // axle frame
  const [bx, bz] = at(-0.02, 0); panel(b, P("pTrailerDoor", { color: "#d8d6d0" }, "#ffffff", 30), bx, y + 2.6, bz, W - 0.1, 2.7, alongX ? (dir > 0 ? -Math.PI / 2 : Math.PI / 2) : (dir > 0 ? Math.PI : 0));
};
/** s3b: a movable trailer (own group): rear centre at the origin, nose at +z (user: "the trucks have no lorry behind them") */
export const makeTrailer = () => { const b = new Batch(), g = new THREE.Group(); trailer(b, 0, 0, 0, 1, false); b.build(g); return g; };
/** a lathe pudding cup (6 cm tall, 7 cm across the lip) with a brown label band; peeled = plain white */
let cupG: THREE.BufferGeometry | null = null;
/** lathe UV: v 0-.25 bottom, .25-.5 wall, .5-.75 lip, .75-1 lid. Labelled = brown printed band + barcode; peeled = plain white; both foil-lidded */
const cupT = (label: boolean) => ctex(label ? "pCupT1" : "pCupT0", 256, 256, (g) => {
  g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, 256, 256);
  if (label) { g.fillStyle = "#6b3420"; g.fillRect(0, 140, 256, 76); g.fillStyle = "#f2e2c2"; g.font = "bold italic 30px Georgia"; for (const x of [10, 138]) g.fillText("Smooth", x, 186);
    g.fillStyle = "#ffffff"; g.fillRect(96, 194, 40, 18); g.fillStyle = "#2a2430"; for (let k = 0; k < 9; k++) g.fillRect(99 + k * 4, 196, 2, 14); }
  g.fillStyle = "#c9ced8"; g.fillRect(0, 0, 256, 64); g.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 6; k++) g.fillRect(k * 44, 10, 20, 44); // foil lid (canvas y 0 = v 1)
});
const cupGeo = () => cupG ??= new THREE.LatheGeometry([V(0, 0, 0), V(0.028, 0, 0), V(0.034, 0.058, 0), V(0.037, 0.062, 0), V(0, 0.062, 0)].map((v) => new THREE.Vector2(v.x, v.y)), 10);
const cups = (b: Batch, x: number, y: number, z: number, nx: number, nz: number, peeled: number, seed: number) => {
  const r = rng(seed), white = P("pCupWhite", { map: cupT(false) }, "#ffffff", 50), lab = P("pCupLabel", { map: cupT(true) }, "#ffffff", 20); // r16c: printed cup + foil lid (were flat colours)
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const m = new THREE.Matrix4().makeTranslation(x + i * 0.08 + (r() - 0.5) * 0.015, y, z + k * 0.08 + (r() - 0.5) * 0.015);
    b.add(cupGeo(), r() < peeled ? white : lab, m);
  }
};
/** the hero garage contents (GARAGE: x -299..-292, z -8..0, slab top 0.17, ceiling 2.8) */
const buildGarageSets = () => {
  const g0 = GARAGE.x0, g1 = GARAGE.x1, gz0 = GARAGE.z0, gz1 = GARAGE.z1, F = 0.17, top = 2.74;
  const cT = caseT(), caseMs = ["#ffffff", "#e6dccb", "#f4e4c4"].map((c, i) => P("pCaseM" + i, { map: cT, color: c }, "#3a2a1a", 10)); // r16c: 3 tints (one texture read as wallpaper)
  /* r5 (user: "the pudding and the box are still pretty dark ... light them up"): the cases glow 30 % of their own print, so the shaded
     faces deep in the garage stay readable cardboard instead of dark brown */
  for (const m of caseMs) { const pm = m as THREE.MeshPhongMaterial; if (!pm.userData.selfLit) { pm.userData.selfLit = true; pm.emissive.set("#ffffff"); pm.emissiveMap = cT; pm.emissiveIntensity = 0.3; pm.needsUpdate = true; } }
  const stack = (b: Batch, x0: number, x1: number, z0: number, z1: number, seed: number, hTop = top) => { // 0.4 x 0.3 x 0.27 cases, jittered
    const r = rng(seed);
    // r16c (verifier: "a flat textured wall"): 4-5 cm gaps, +-4 cm offsets, +-7 deg turns, every 7th case turned 90 deg,
    // holes in the outer rows, a ragged top with a few cases tipped
    for (let y = F; y + 0.27 <= hTop; y += 0.272) for (let x = x0; x + 0.4 <= x1 + 0.01; x += 0.45) for (let z = z0; z + 0.3 <= z1 + 0.01; z += 0.35) {
      const topRow = y + 0.27 > hTop - 0.3;
      if ((topRow && r() < 0.4) || r() < 0.05) continue;
      const jx = (r() - 0.5) * 0.08, jz = (r() - 0.5) * 0.08, yaw = (r() - 0.5) * 0.24 + (r() < 0.14 ? Math.PI / 2 : 0), tip = topRow && r() < 0.15 ? (r() - 0.5) * 0.5 : 0;
      b.add(boxGeo(V(-0.2, 0, -0.15), V(0.2, 0.27, 0.15), 0, false), caseMs[Math.floor(r() * 3)], new THREE.Matrix4().compose(V(x + 0.2 + jx, y, z + 0.15 + jz), new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, yaw, 0)), V(1, 1, 1)));
    }
  };
  const mk = (key: "garageFill" | "garageCenter" | "peelSet", fill: (b: Batch) => void) => { const b = new Batch(), g = new THREE.Group(); fill(b); b.build(g); EXTRA.add(g); DYN[key] = g; };
  mk("garageFill", (b) => { stack(b, g0 + 0.25, g1 - 0.25, gz0 + 0.7, gz0 + 1.65, 11); stack(b, g0 + 0.25, g0 + 1.2, gz0 + 1.7, gz1 - 1.2, 12); stack(b, g1 - 1.2, g1 - 0.25, gz0 + 1.7, gz1 - 2.1, 13); });
  mk("garageCenter", (b) => stack(b, g0 + 1.25, g1 - 1.25, gz0 + 1.7, gz1 - 0.35, 14, top - 0.2)); // the middle too: no room for the car
  mk("peelSet", (b) => {
    const tableTop = P("pFoldTable", { color: "#7f8c9e" } /* s4 r4 verifier: white cups on a white table had no contrast */, "#ffffff", 20), /* r16c: cool grey (cream under the warm bulb washed V21 peach) */ leg = dark3(), chairM = P("pFoldChair", { color: "#5a6070" }, "#9aa0b0", 30);
    const fb = P("pFoodBankM", { map: foodBankT() }, "#3a2a1a", 10), _fbLit = ((m: THREE.MeshPhongMaterial) => { if (!m.userData.selfLit) { m.userData.selfLit = true; m.emissive.set("#ffffff"); m.emissiveMap = m.map; m.emissiveIntensity = 0.3; m.needsUpdate = true; } })(fb as THREE.MeshPhongMaterial) /* r5: self-lit like the cases */, labelM = P("pLabelPile", { map: ctex("pLabelT", 128, 48, (g) => { g.fillStyle = "#7a4026"; g.fillRect(0, 0, 128, 48); g.fillStyle = "#f2e2c2"; g.font = "bold italic 20px Georgia"; g.fillText("Smooth", 6, 28); g.fillStyle = "#ffffff"; g.fillRect(84, 8, 38, 32); g.fillStyle = "#2a2430"; for (let k = 0; k < 8; k++) g.fillRect(87 + k * 4, 11, 2, 22); }) }), /* r16c: printed UPC slips (were plain brown) */ binM = P("pLabelBin", { color: "#3a4a5a" }, "#8a9aaa", 30);
    const cx = (g0 + g1) / 2;
    for (const tz of [gz0 + 2.6, gz0 + 4.5]) {
      B(b, tableTop, cx - 0.9, 0.72, tz - 0.38, cx + 0.9, 0.75, tz + 0.38, 0, true);
      for (const [lx, lz] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) B(b, leg, cx + lx - 0.015, F, tz + lz - 0.015, cx + lx + 0.015, 0.72, tz + lz + 0.015);
      cups(b, cx - 0.82, 0.75, tz - 0.3, 9, 4, 0.5, Math.round(tz * 10)); cups(b, cx + 0.2, 0.75, tz - 0.05, 3, 3, 0.2, Math.round(tz * 10) + 1); /* s4 r2: the right end of the table holds the packer's food-bank box */
      const r = rng(Math.round(tz * 7)); // peeled labels scattered on the table
      for (let i = 0; i < 40; i++) b.add(boxGeo(V(-0.04, 0, -0.015), V(0.04, 0.002, 0.015), 0, false), labelM, new THREE.Matrix4().compose(V(cx - 0.1 + (r() - 0.5) * 0.5, 0.752 + i * 0.0004, tz + (r() - 0.5) * 0.55), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 3), V(1, 1, 1)));
      for (const s of [-1, 1]) for (const k of [-0.5, 0.5]) { // folding chairs, both long sides
        const chx = cx + k, chz = tz + s * 0.62;
        B(b, chairM, chx - 0.2, 0.44, chz - 0.2, chx + 0.2, 0.47, chz + 0.2, 0, true); B(b, chairM, chx - 0.2, 0.47, chz + s * 0.18, chx + 0.2, 0.86, chz + s * 0.21);
        for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) B(b, leg, chx + lx - 0.01, F, chz + lz - 0.01, chx + lx + 0.01, 0.44, chz + lz + 0.01);
      }
    }
    for (let i = 0; i < 6; i++) { // open food-bank boxes on the floor by the door, the near ones half full of cups
      const bx = g0 + 1.5 + (i % 3) * 0.75, bz = gz1 - 1.0 - Math.floor(i / 3) * 0.6;
      B(b, fb, bx - 0.3, F, bz - 0.22, bx + 0.3, F + 0.36, bz + 0.22, 0, true);
      cups(b, bx - 0.25, F + 0.22, bz - 0.16, 6, 4, 1, 300 + i);
    }
    cyl(b, binM, g1 - 1.6, F, gz1 - 1.2, 0.3, 0.75, 14); // the label bin, overflowing
    const r = rng(77); for (let i = 0; i < 60; i++) b.add(boxGeo(V(-0.04, 0, -0.015), V(0.04, 0.003, 0.015), 0, false), labelM, new THREE.Matrix4().compose(V(g1 - 1.6 + (r() - 0.5) * 0.5, F + 0.75 + r() * 0.08, gz1 - 1.2 + (r() - 0.5) * 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 3, r())), V(1, 1, 1)));
  });
};

/** a 90s supermarket on the store road, facing +z: stucco box, a centre parapet (arch or flat letters), glass front
 *  with posters, canopy, its own lot with stalls, light poles, cars and trolleys. x0..x1 = building, z0 = back wall. */
const otherStore = (b: Batch, nc: Batch, name: string, x0: number, x1: number, z0: number, wallCol: string, signCol: string, arch: boolean, stripe: string) => {
  const H = 6.6, D = 30, zf = z0 + D, F = 0.15, cx = (x0 + x1) / 2;
  NO_TREE.push([x0 - 12, z0 - 8, x1 + 12, zf + 34]);
  const wall = P("pStuc" + name, { map: rep(stucco("pStucT" + name, wallCol), 1, 1) }, "#2a241c", 12), trim = P("pTrim" + name, { color: stripe }, "#3a342a", 20);
  const glass = mats.get("pGlass")!, alu = P("pAlu", { color: "#b8bcc4" }, "#e8ecf4", 60), conc = P("pConcM", { map: concrete() }, "#4a463e", 14);
  B(b, wall, x0, 0, z0, x1, H, zf, 3); // the box (its roof deck is the box top)
  nc.add(boxGeo(V(x0 + 0.3, H, z0 + 0.3), V(x1 - 0.3, H + 0.05, zf - 0.3), 0, false), P("pRoofDeck", { map: rep(concreteCanvas(), 1, 1), color: "#9a9ca4" }, "#3a3c44", 10));
  for (const [ux, uz] of [[cx - 8, z0 + 8], [cx + 6, z0 + 14], [cx - 2, z0 + 22]]) nc.add(boxGeo(V(ux - 1.5, H, uz - 1), V(ux + 1.5, H + 1.2, uz + 1), 0, false), P("pHvac", { color: "#c4c8cc" }, "#ffffff", 40));
  B(b, trim, x0 - 0.2, H - 0.2, zf, x1 + 0.2, H + 0.25, zf + 0.25, 0, true); B(b, trim, x0, 3.9, zf, x1, 4.2, zf + 2.8, 0, true); // cornice + canopy
  for (let x = x0 + 4; x < x1 - 3; x += 7) B(b, wall, x - 0.2, F, zf + 2.4, x + 0.2, 3.9, zf + 2.8);
  B(b, conc, x0 - 2, 0, zf, x1 + 2, F, zf + 4, 1.5);
  // glass front either side of the doors + posters
  for (const [a, c] of [[x0 + 3, cx - 3], [cx + 3, x1 - 3]]) { panel(nc, glass, (a + c) / 2, 2.0, zf + 0.04, c - a, 2.6); for (let k = 0; k < 3; k++) panel(b, P("pPosterM" + ((k + name.length) % 4), { map: posterT(k + name.length) }), a + 1.4 + k * (c - a - 2.8) / 2, 2.2, zf + 0.02, 1.0, 1.4); }
  panel(nc, glass, cx, 1.6, zf + 0.04, 4.6, 2.9); for (const x of [cx - 2.3, cx, cx + 2.3]) B(b, alu, x - 0.05, F, zf, x + 0.05, 3.1, zf + 0.1);
  // the sign front: an arched stucco gable (the 1994 Folsom centre) or a flat wall of big coloured letters (the box-store front)
  const signW = Math.min(26, x1 - x0 - 6);
  if (arch) {
    const arc = new THREE.Shape(); arc.moveTo(-signW / 2, 0); arc.lineTo(-signW / 2, 2.2); arc.quadraticCurveTo(0, 5.4, signW / 2, 2.2); arc.lineTo(signW / 2, 0); arc.lineTo(-signW / 2, 0);
    b.add(new THREE.ExtrudeGeometry(arc, { depth: 0.6, bevelEnabled: false }).translate(cx, H - 0.6, zf - 0.2), wall);
    panel(b, flat("pSign" + name, textT("pSignT" + name, 2048, 384, "#f4efe4", signCol, [name], "bold")), cx, H + 1.0, zf + 0.42, signW - 4, (signW - 4) * 0.19);
  } else {
    B(b, trim, cx - signW / 2, H - 0.6, zf - 0.1, cx + signW / 2, H + 2.2, zf + 0.3);
    const lettersT = ctex("pBigLetters" + name, 2048, 256, (g) => { g.fillStyle = stripe; g.fillRect(0, 0, 2048, 256); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 200px Arial";
      const cols = ["#e8322a", "#f2c23a", "#2a8a4a", "#2a5ab0", "#e86a2a"]; const w = 2048 / (name.length + 1); [...name].forEach((ch, i) => { g.fillStyle = cols[i % cols.length]; g.fillText(ch, w * (i + 1), 132); }); });
    panel(b, flat("pBigLettersM" + name, lettersT), cx, H + 0.8, zf + 0.32, signW, signW / 8);
  }
  // lot: stalls, light poles, a cart corral, parked cars, stray trolleys
  paved(b, nc, "pLot" + name, x0 - 6, zf + 4, x1 + 6, zf + 41, 0.0, (g, X, Z, px) => { // lot runs to the road curb at z 55
    g.fillStyle = "#ece6d6"; const ln = 0.12 * px;
    for (const zr of [zf + 13, zf + 26]) { g.fillRect(X(x0), Z(zr) - ln / 2, (x1 - x0) * px, ln); for (let x = x0; x <= x1; x += 2.7) g.fillRect(X(x) - ln / 2, Z(zr - 5.5), ln, 11 * px); }
  });
  const dark = dark3();
  for (const x of [x0 + 6, cx, x1 - 6]) { cyl(b, dark, x, 0, zf + 19.5, 0.14, 9); B(b, dark, x - 0.8, 8.8, zf + 19.15, x + 0.8, 9.2, zf + 19.85, 0, true); }
  const r = rng(name.length * 31);
  for (let x = x0 + 1.35; x < x1 - 1; x += 2.7) for (const zr of [zf + 10.2, zf + 15.8, zf + 23.2, zf + 28.8]) if (r() < 0.6) parkIf(r(), x, zr, (zr % 13 < 6.5 ? 0 : Math.PI) + Math.PI); // r15: 35 -> 60 % (the lots read empty)
  for (let k = 0; k < 4; k++) prop("trolley", x1 - 1.5, 0, zf + 14 + k * 0.42, 0);
  for (let k = 0; k < 3; k++) prop("trolley", cx - 4 + r() * 8, 0, zf + 6 + r() * 20, r() * 6);
};

/** r4 neighbourhood depth (refs: Davis street-tree canopy, ranch fronts with mulch beds + side fences, 90s poles):
 *  big street trees every 11 m both sides of every street, side fences between all new lots, mulch beds under the
 *  shrubs, chimneys / TV antennas / hoops, back-lot utility poles with sagging wires, corner street + stop signs,
 *  Davis bike lanes. HOUSES = every lot built so far (filled by the builders below). */
const HOUSES: { h: HouseSpec; y: number; walkEdge: number }[] = [];
const neighbourhoodDepth = (b: Batch, nc: Batch) => {
  const fenceM = P("pFenceM", { map: fenceT() }, "#4a3a2e", 18), post = P("pFencePost", { color: "#7a4a32" }), mulch = P("pMulch", { color: "#5a3a26" });
  const brick = P("pBrickM", { map: brickT() }, "#2a201c", 14), dark = dark3(), poleM = P("pUtilPole", { color: "#6a5040" }, "#3a3020", 10);
  // street trees: every 11 m on the lawn behind both sidewalks of every street (the old 14 m rows on the hero street stay)
  const streets: [number, number, number, number][] = [[-44.1, -452, -150, 0.0], [67.1, -452, -150, 0.0], [12.5, -452, -383, 0.0], [12.5, -217, -150, 0.0]];
  let k = 0;
  for (const [zc, xa, xb, y] of streets) for (let x = xa + 4; x < xb - 2; x += 11) for (const s of [-1, 1]) {
    if ([[-384, -366], [-232, -214]].some(([a, c]) => x > a && x < c)) continue;
    if (HOUSES.some(({ h }) => h.garage && x > h.garage[0] - 1 && x < h.garage[1] + 1 && Math.abs((h.facing > 0 ? h.z1 : h.z0) - (zc + s * 8.4)) < 16)) continue; // not on a driveway
    yardTree(b, k % 4 ? "round" : "oak", x + (k % 3) * 0.8, y, zc + s * 8.4, 11 + (k % 4), 1000 + k); k++;
  }
  for (const xc of [-376, -224]) for (let z = -36; z < 59; z += 11) for (const s of [-1, 1]) { if (z > 4 && z < 21) continue; yardTree(b, "round", xc + s * 8.4, 0, z, 11 + (k % 3), 1000 + k); k++; }
  for (const { h, y, walkEdge } of HOUSES) {
    const f = h.facing, front = f > 0 ? h.z1 : h.z0, back = f > 0 ? h.z0 : h.z1, lx0 = Math.min(h.x0, h.garage?.[0] ?? h.x0), lx1 = Math.max(h.x1, h.garage?.[1] ?? h.x1);
    if (h.seed >= 40) { // side + back fences of the new lots (redwood, 1.8 m), the front yards stay open
      // one fence per 2 m gap (a fence on both sides would be coplanar with the neighbour's)
      for (const x of [lx0 - 1.0]) { const za = Math.min(front, back - f * 4), zb = Math.max(front, back - f * 4); b.add(quad(V(x, y, zb), V(x, y, za), V(x, y + 1.8, za), V(x, y + 1.8, zb), (zb - za) / 1.8, 1), fenceM); b.add(quad(V(x + 0.02, y, za), V(x + 0.02, y, zb), V(x + 0.02, y + 1.8, zb), V(x + 0.02, y + 1.8, za), (zb - za) / 1.8, 1), fenceM); B(b, post, x - 0.05, y + 1.8, za, x + 0.07, y + 1.86, zb, 0, true); }
      const bz = back - f * 4; b.add(quad(V(lx0 - 1, y, bz), V(lx1 + 1, y, bz), V(lx1 + 1, y + 1.8, bz), V(lx0 - 1, y + 1.8, bz), (lx1 - lx0 + 2) / 1.8, 1), fenceM); b.add(quad(V(lx1 + 1, y, bz + 0.02), V(lx0 - 1, y, bz + 0.02), V(lx0 - 1, y + 1.8, bz + 0.02), V(lx1 + 1, y + 1.8, bz + 0.02), (lx1 - lx0 + 2) / 1.8, 1), fenceM);
    }
    // mulch bed under the front shrubs (4 cm proud of the lawn, never coplanar)
    B(b, mulch, h.x0 + 0.2, y, front + f * 0.2, h.x1 - 0.2, y + 0.04, front + f * 1.3);
    // chimney on every third roof, a TV antenna on every other, a hoop over some garages
    if (h.seed % 3 === 1) B(b, brick, h.x0 + 2.0, 2.9, (h.z0 + h.z1) / 2 - 0.45, h.x0 + 2.9, 4.9, (h.z0 + h.z1) / 2 + 0.45, 1);
    if (h.seed % 2 === 1) { const ax = h.x1 - 2.5, az = (h.z0 + h.z1) / 2; cyl(b, dark, ax, 3.6, az, 0.025, 2.4, 5); for (let i = 0; i < 4; i++) B(b, dark, ax - 0.9 + i * 0.12, 5.2 + i * 0.25, az - 0.012, ax + 0.9 - i * 0.12, 5.22 + i * 0.25, az + 0.012); }
    if (h.garage && h.seed % 4 === 2) { const gx = (h.garage[0] + h.garage[1]) / 2, gz = (f > 0 ? h.z1 + 1 : h.z0 - 1) + f * 0.05; B(b, P("pBackboard", { color: "#f2f0ea" }, "#ffffff", 30), gx - 0.6, 2.75, gz - 0.02, gx + 0.6, 3.5, gz + 0.02); cyl(b, P("pRim", { color: "#e8602a" }), gx, 3.0, gz + f * 0.25, 0.23, 0.02, 12); }
    void walkEdge;
  }
  // back-lot utility poles with three sagging wires, along the lot lines between the rows
  for (const z of [-13, -69.2, 39.8, 92.2]) { // behind the rows (hero street backs, N-north backs, between the S rows, S-south backs)
    let prev: THREE.Vector3[] | null = null;
    for (let x = -448; x <= -152; x += 37) {
      if ([-376, -224].some((xc) => Math.abs(x - xc) < 9)) continue; // no pole in a cross street: the wire spans the gap
      cyl(b, poleM, x, 0, z, 0.13, 10.5, 8); B(b, poleM, x - 1.1, 9.6, z - 0.06, x + 1.1, 9.75, z + 0.06);
      const tips = [-1, 0, 1].map((t) => V(x + t * 1.0, 9.8, z));
      if (prev) for (let w = 0; w < 3; w++) { const a = prev[w], c = tips[w], m = a.clone().lerp(c, 0.5).setY(9.8 - 0.9); for (const [p, q] of [[a, m], [m, c]]) { const d = q.clone().sub(p), L = d.length(); const g = new THREE.CylinderGeometry(0.012, 0.012, L, 4); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(p.x, p.y, p.z); nc.add(g, dark); } }
      prev = tips;
    }
  }
  // corner signs: a green street-name blade + a red stop sign at every cross-street corner
  const blade = flat("pStreetBlade", textT("pStreetBladeT", 512, 96, "#1f6a3a", "#f6f4ee", ["PUDDING LN"], "bold")), stop = flat("pStop", ctex("pStopT", 256, 256, (g) => {
    g.fillStyle = "#c8222a"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; g.lineTo(128 + 120 * Math.cos(a), 128 + 120 * Math.sin(a)); } g.fill();
    g.fillStyle = "#ffffff"; g.font = "bold 78px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("STOP", 128, 132); }));
  const sign = (x: number, z: number, yaw: number) => { cyl(b, P("pPole", { color: "#7a7e86" }, "#c8ccd4", 40), x, 0, z, 0.04, 3.1, 6); panel(b, stop, x, 2.2, z + 0.05, 0.75, 0.75, yaw); panel(b, blade, x, 3.0, z, 1.0, 0.19, yaw + Math.PI / 2); };
  for (const xc of [-376, -224]) for (const zc of [-44.1, 12.5, 67.1]) { sign(xc - 5.8, zc - 5.8, 0); sign(xc + 5.8, zc + 5.8, Math.PI); }
  // Davis bike lanes: a white stripe 1.5 m in from each curb + a bike stencil every 40 m, on every new street
  const bike = flat("pBikeStencil", ctex("pBikeT", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#f2f0ea"; g.lineWidth = 14; for (const cx of [70, 186]) { g.beginPath(); g.arc(cx, 170, 50, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(70, 170); g.lineTo(120, 90); g.lineTo(186, 170); g.moveTo(120, 90); g.lineTo(170, 90); g.lineTo(186, 170); g.stroke(); }));
  (bike as THREE.MeshBasicMaterial).transparent = true; (bike as THREE.MeshBasicMaterial).alphaTest = 0.4;
  const stripe = P("pBikeStripe", { color: "#ece6d6" });
  for (const [zc, xa, xb] of [[-44.1, -452, -150], [67.1, -452, -150]]) for (const s of [-1, 1]) {
    const z = zc + s * 3.0; nc.add(boxGeo(V(xa, 0.06, z - 0.06), V(xb, 0.065, z + 0.06), 0, false), stripe);
    for (let x = xa + 20; x < xb; x += 40) { const zz = z + s * 0.75, m = quad(V(x - 0.6, 0.068, zz + 0.6), V(x + 0.6, 0.068, zz + 0.6), V(x + 0.6, 0.068, zz - 0.6), V(x - 0.6, 0.068, zz - 0.6)); nc.add(m, bike); } // stencil quads face up (ground() order)
  }
};


// =============================================================================================================
// r5 payoff props (script: the manager "calls the pudding company", the salesman "has to put the phone down",
// "every ten pudding labels you mailed in", "airlines trade those points for free plane tickets", "fly around the
// world"). Built as real meshes in groups (not batched) so the story step can move them: phone handsets, tickets.
// =============================================================================================================
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
const boxAt = (w: number, h: number, d: number, x: number, y: number, z: number) => boxGeo(V(x - w / 2, y, z - d / 2), V(x + w / 2, y + h, z + d / 2), 0, false);
const envelopeT = () => ctex("pEnvelope", 512, 224, (g, r) => {
  g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 512, 224); noise(g, r, 1500, 512, 224, "rgba(120,110,90,", "rgba(255,255,255,", 0.05, 2);
  g.fillStyle = "#c8322a"; g.fillRect(430, 18, 60, 66); g.fillStyle = "#f6f3ea"; g.fillRect(436, 24, 48, 54); g.fillStyle = "#2a5ab0"; g.fillRect(442, 30, 36, 42); // stamp
  g.fillStyle = "#2a2a3a"; g.font = "22px Courier New"; for (const [i, t] of ["SMOOTH MILES OFFER", "P.O. BOX 1999", "OMAHA NE 68103"].entries()) g.fillText(t, 190, 120 + i * 28);
  g.font = "16px Courier New"; g.fillText("10 LABELS ENCLOSED", 24, 40);
});
const ticketT = () => ctex("pTicket", 512, 256, (g, r) => {
  g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#1f4a8a"; g.fillRect(0, 0, 512, 64); g.fillStyle = "#c8322a"; g.fillRect(0, 64, 512, 10);
  g.fillStyle = "#f6f4ee"; g.font = "bold italic 44px Georgia"; g.fillText("Skyways", 24, 48); g.font = "bold 18px Arial"; g.fillText("PASSENGER TICKET", 330, 42);
  g.fillStyle = "#2a2a3a"; g.font = "bold 22px Courier New"; for (const [i, t] of ["FROM  SACRAMENTO", "TO    PARIS", "CLASS F    FARE 0.00", "AWARD TRAVEL"].entries()) g.fillText(t, 24, 112 + i * 34);
  for (let x = 330; x < 490; x += 6) { g.fillStyle = r() < 0.5 ? "#2a2a3a" : "#f2f0ea"; g.fillRect(x, 150, 4, 70); } // a strip of print
});
/** a fan of paper ticket jackets (origin = their pivot corner on the table); export so a hand can hold it later */
export const makeTicketFan = (n = 6) => {
  const g = new THREE.Group(), m = P("pTicketM", { map: ticketT() }, "#ffffff", 20);
  for (let i = 0; i < n; i++) { const t = mesh(boxGeo(V(0, 0, -0.045), V(0.19, 0.002, 0.045), 0, false), m, false); t.position.y = i * 0.0025; t.rotation.y = -0.5 + i * 0.16; g.add(t); }
  return g;
};
/** a rubber-banded bundle of n label envelopes (24 x 10.5 cm) */
const envelopeBundle = (n: number) => {
  const g = new THREE.Group(), m = P("pEnvelopeM", { map: envelopeT() }, "#ffffff", 20), band = P("pRubberBand", { color: "#c8602a" });
  const r = rng(n * 13);
  for (let i = 0; i < n; i++) { const e = mesh(boxGeo(V(-0.12, 0, -0.0525), V(0.12, 0.004, 0.0525), 0, false), m, false); e.position.set((r() - 0.5) * 0.01, i * 0.0042, (r() - 0.5) * 0.008); e.rotation.y = (r() - 0.5) * 0.06; g.add(e); }
  g.add(mesh(boxAt(0.012, n * 0.0042 + 0.004, 0.11, 0.05, -0.001, 0), band, false));
  return g;
};
const buildPayoff = () => {
  // desk phones: the manager's (charcoal) at the front-left of his desk, the salesman's (beige) left of his keyboard
  // r5: empty slots the user's glbs fill in env.ts (fillSlots): landline phones, the A340, the drop box, the desk set, the airport
  const slot = (key: "phoneMgr" | "phoneSales" | "plane" | "dropBox" | "deskSet" | "airport", x: number, y: number, z: number, yaw = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; EXTRA.add(g); DYN[key] = g; return g; };
  slot("phoneMgr", 18.95, MGR_TOP, -34.38); slot("phoneSales", 299.62, 0.77, -4.88); // r6 still: at -34.2 the manager's phone hung off the desk front (r16b: this comment had swallowed the phoneSales slot)
  slot("deskSet", ...MGR_DESK_SET); slot("dropBox", -283.5, 0.21, 6.2); slot("airport", AIRPORT[0], 0, AIRPORT[2]); buildTerminal(); /* r17 */
  // the hero's curb mailbox (x -299.6, slot facing the street): flag up, a fat bundle of label envelopes sticking out
  const mo = new THREE.Group(), flag = P("pMailFlag", { color: "#d8322a" }, "#ffffff", 30);
  mo.add(mesh(boxAt(0.03, 0.18, 0.12, -299.48, 1.2, 7.7), flag), mesh(boxAt(0.012, 0.25, 0.012, -299.48, 1.05, 7.74), flag));
  const eb = envelopeBundle(14); eb.position.set(-299.6, 1.17, 7.6 + 0.3); eb.rotation.set(0, 0, 0); /* r16: out of the street end of the user's mailbox (was sideways for the old box) */ mo.add(eb);
  EXTRA.add(mo); DYN.mailOut = mo;
  // the payoff vignette on the near peeling table (cx -295.5, z -3.5, top 0.75): envelope bundles + the ticket fan
  const pay = new THREE.Group();
  for (let i = 0; i < 5; i++) { const e = envelopeBundle(10 + i * 3); e.position.set(-296.2 + i * 0.14, 0.752, -3.3 + (i % 2) * 0.04); e.rotation.y = (i - 2) * 0.12; pay.add(e); }
  const tf = makeTicketFan(); tf.position.set(-294.85, 0.752, -3.24); tf.rotation.y = Math.PI; pay.add(tf); // fans back over the table
  EXTRA.add(pay); DYN.payoff = pay;
  // the airliner over the hero street, climbing out east (nose +x)
  const pl = slot("plane", -288, 78, -58); pl.rotation.set(0.05, 0.25, 0.08); // climbing out over the hero street
};

// =============================================================================================================
// ---------------- r17 the airport terminal (user: "rebuild them" = the check-in hall + the terminal front) ----------------
/** A 1990s regional terminal, local metres (origin AIRPORT, x east, z south): airside face z 105 on the apron, landside
 *  face z 165 on the curb. Precast sand panels, a dark curtain wall with aluminium mullions, a flat roof behind a parapet
 *  with rooftop units, a deep DEPARTURES canopy over a two-lane drop-off road. Inside, the ticketing hall (z 124-165):
 *  terrazzo floor, lay-in ceiling with light panels at 7 m, the ticket counter row under backlit airline panels, bag
 *  scales + belts into the wall, queue stanchions, hanging flight monitors, columns, overhead signs. Replaces the kit's
 *  two cut-away modules (verifier 2: "cut away and see-through", "flat mauve ceiling, beige floor"). */
export const TERM = { x0: -70, x1: 30, z0: 105, z1: 165, fl: 0.3, h: 10 };
const buildTerminal = () => {
  const b = new Batch(), nc = new Batch(), [ox, , oz] = AIRPORT, rr = rng(1999);
  const { x0: X0, x1: X1, z0: Z0, z1: Z1, fl: FL, h: H } = TERM, CEIL = 7, HZ = 124, CZ = 176.8; /* hall z HZ..Z1, curb face CZ */
  const conc = P("pPrecastM", { map: ctex("pPrecast", 512, 512, (g, r) => { g.fillStyle = "#dccbb0"; g.fillRect(0, 0, 512, 512); noise(g, r, 9000, 512, 512, "rgba(120,100,80,", "rgba(255,248,235,", 0.12, 2);
    g.fillStyle = "rgba(90,70,55,.55)"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0, 6, 512, 3); }) }, "#5a4c3a", 12);
  const trim = P("pTermTrim", { color: "#2f6f7a" }, "#ffffff", 30), steel = P("pTermSteel", { color: "#c8ccd4" }, "#ffffff", 70), darkM = dark3();
  const curtain = (key: string, inside: boolean) => ctex(key, 256, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    if (inside) { gr.addColorStop(0, "#d8ecf8"); gr.addColorStop(1, "#a9cbe4"); } else { gr.addColorStop(0, "#6a8eb8"); gr.addColorStop(0.55, "#2c4a72"); gr.addColorStop(1, "#1e3456"); }
    g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(120, 0); g.lineTo(20, 512); g.lineTo(-60, 512); g.fill();
    g.fillStyle = inside ? "#7a808a" : "#b8bec8"; g.fillRect(0, 0, 12, 512); g.fillRect(0, 250, 256, 10); g.fillRect(0, 0, 256, 8); });
  const glassOut = flat("pCurtainOutM", curtain("pCurtainOut", false), "#ffffff"), glassIn = flat("pCurtainInM", curtain("pCurtainIn", true), "#ffffff");
  const doorT = ctex("pTermDoor", 512, 384, (g) => { g.fillStyle = "#3a3a42"; g.fillRect(0, 0, 512, 384); const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#a8c8e4"); gr.addColorStop(1, "#7a9ec0");
    g.fillStyle = gr; for (const x of [16, 262]) g.fillRect(x, 16, 234, 352); g.fillStyle = "#c8ccd4"; for (const x of [40, 286]) g.fillRect(x, 200, 186, 10); g.fillStyle = "#f2f2ea"; g.font = "bold 22px Arial"; g.textAlign = "center"; g.fillText("AUTOMATIC DOOR", 256, 120); });
  const doorM = flat("pTermDoorM", doorT, "#ffffff");
  /* ---- shell ---- */
  B(b, conc, X0, 0, Z0, X1, FL, Z1, 3); /* floor slab */
  B(b, conc, X0, 7.6, Z1 - 0.4, X1, H + 1.4, Z1, 3); /* landside band over the glass */
  B(b, conc, X0, FL, Z0, X0 + 0.4, H + 1.4, Z1, 3); B(b, conc, X1 - 0.4, FL, Z0, X1, H + 1.4, Z1, 3); /* end walls */
  B(b, conc, X0, FL, Z0, X1, H + 1.4, Z0 + 0.4, 3); /* airside wall */
  B(b, conc, X0, H, Z0, X1, H + 0.6, Z1, 3); /* roof slab */
  for (const [a0, a1, c0, c1] of [[X0 - 0.15, X1 + 0.15, Z0 - 0.15, Z0 + 0.45], [X0 - 0.15, X1 + 0.15, Z1 - 0.45, Z1 + 0.15], [X0 - 0.15, X0 + 0.45, Z0, Z1], [X1 - 0.45, X1 + 0.15, Z0, Z1]]) B(b, trim, a0, H + 1.4, c0, a1, H + 1.6, c1, 0, true); /* teal coping */
  for (let i = 0; i < 6; i++) { const x = X0 + 10 + i * 15 + rr() * 4, z = Z0 + 14 + rr() * 30; BR(b, P("pRTU", { color: "#b8bcc4" }, "#ffffff", 40), x, H + 0.6, z, 3.2 + rr() * 2, 1.4 + rr() * 0.6, 2.2, 0); BR(b, darkM, x, H + 2.0, z, 1.2, 0.08, 1.2, 0); }
  /* landside curtain wall (glass FL..7.6): outside face + the daylight inside face, three pairs of sliding doors */
  B(b, darkM, X0 + 0.4, FL, Z1 - 0.2, X1 - 0.4, 7.6, Z1 - 0.12);
  panel(b, glassOut, (X0 + X1) / 2, (FL + 7.6) / 2, Z1 - 0.02, X1 - X0 - 0.8, 7.3, 0, (X1 - X0 - 0.8) / 2, 7.3 / 4);
  panel(b, glassIn, (X0 + X1) / 2, (FL + 7.6) / 2, Z1 - 0.3, X1 - X0 - 0.8, 7.3, Math.PI, (X1 - X0 - 0.8) / 2, 7.3 / 4);
  for (const dx of [-44, -14, 14]) { panel(b, doorM, dx, FL + 1.35, Z1 + 0.01, 3.8, 2.7); panel(b, doorM, dx, FL + 1.35, Z1 - 0.32, 3.8, 2.7, Math.PI); B(b, steel, dx - 2.1, FL + 2.7, Z1 - 0.35, dx + 2.1, FL + 3.0, Z1 + 0.1); }
  /* airside: a glass band over the precast (the gate lounge windows) */
  panel(b, glassOut, (X0 + X1) / 2, 5.2, Z0 - 0.02, X1 - X0 - 4, 4.2, Math.PI, (X1 - X0 - 4) / 2, 4.2 / 4);
  B(b, trim, X0, 7.4, Z0 - 0.2, X1, 7.8, Z0, 0, true);
  /* the building name on the landside band */
  panel(b, flat("pTermName", textT("pTermNameT", 2048, 120, "#dccbb0", "#2a4a6a", ["VALLEY REGIONAL AIRPORT"]), "#ffffff"), (X0 + X1) / 2, 10.3, Z1 + 0.01, 34, 2.0); /* r17b: above the canopy line seen from the curb (was y 9.1, h 3.6: half hidden) */
  /* ---- departures canopy over the curb, the sidewalk, the drop-off road ---- */
  const canopy = P("pCanopy", { color: "#e6e2d8" }, "#ffffff", 20);
  B(b, canopy, X0 + 6, 5.4, Z1, X1 - 6, 5.8, CZ - 0.2, 0, true);
  B(b, trim, X0 + 5.8, 5.2, CZ - 0.5, X1 - 5.8, 6.6, CZ - 0.2, 0, true);
  for (let x = X0 + 6; x < X1 - 7; x += 22) panel(b, flat("pDepSign", textT("pDepSignT", 2048, 120, "#2f6f7a", "#ffffff", ["DEPARTURES  ·  TICKETING  ·  CURBSIDE CHECK-IN"]), "#ffffff"), x + 11, 5.9, CZ - 0.18, 21.9, 1.3); /* r17b: 4 abutting panels; the 1024 px text overflowed */
  for (let x = X0 + 8; x <= X1 - 7; x += 11) cyl(b, steel, x, 0.25, CZ - 1.0, 0.2, 5.15, 14);
  for (let x = X0 + 10; x <= X1 - 10; x += 5) nc.add(boxGeo(V(x - 0.4, 5.37, Z1 + 3.5), V(x + 0.4, 5.4, Z1 + 4.3), 0, true), glow("pTube", "#f4f6f2", "#f2f6ff", 1.25));
  B(b, P("pSidewalkT", { map: concrete() }, "#ffffff", 10), X0 - 30, 0, Z1, X1 + 30, 0.25, CZ, 1.5);
  B(b, P("pCurbG", { color: "#8a8c92" }), X0 - 30, 0, CZ - 0.2, X1 + 30, 0.27, CZ);
  ground(b, P("pTermRoad", { map: asphaltTile() }, "#30303a", 10), X0 - 60, CZ, X1 + 60, CZ + 15, 0.03, 4);
  const white = P("pLaneWhite", { color: "#f2f0e6" });
  for (let x = X0 - 58; x < X1 + 58; x += 9) B(b, white, x, 0.03, CZ + 7.4, x + 4, 0.04, CZ + 7.6);
  B(b, P("pCurbYel", { color: "#e8c23a" }), X0 - 30, 0.27, CZ - 0.2, X1 + 30, 0.275, CZ - 0.02);
  B(b, P("pCurbG", { color: "#8a8c92" }), X0 - 60, 0, CZ + 15, X1 + 60, 0.2, CZ + 16.5); /* the median curb */
  for (const [x, k, yaw] of [[-52, "sedan", Math.PI / 2], [-31, "car2", Math.PI / 2], [-6, "sedan", Math.PI / 2], [12, "sedan", -Math.PI / 2]] as const) prop(k, ox + x, 0, oz + CZ + (yaw > 0 ? 2.2 : 11.8), yaw);
  const pole = P("pPole", { color: "#7a7e86" }, "#c8ccd4", 40);
  for (const x of [X0 + 3, X1 - 3]) { cyl(b, pole, x, 0.25, CZ - 0.6, 0.05, 2.6); panel(b, flat("pLoadSign", textT("pLoadSignT", 256, 320, "#f4f4ee", "#c8322a", ["NO", "PARKING", "PASSENGER", "LOADING ONLY"], "bold", "#c8322a"), "#ffffff"), x, 2.4, CZ - 0.55, 0.5, 0.62); }
  for (const x of [-58, -30, 2, 22]) { BR(b, P("pBench", { color: "#8a6a44" }, "#5a4c3a", 26), x, 0.25, Z1 + 1.6, 2.0, 0.45, 0.5, 0); cyl(b, P("pBinGrey", { color: "#6a6e78" }), x + 1.6, 0.25, Z1 + 1.6, 0.25, 0.8, 14); }
  /* ---- the ticketing hall ---- */
  const terrazzo = ctex("pTerrazzo", 512, 512, (g, r) => { g.fillStyle = "#e6dcc8"; g.fillRect(0, 0, 512, 512);
    const cols = ["#b8a890", "#8a8a9a", "#c49a8a", "#ffffff", "#6a7a9a"]; for (let i = 0; i < 26000; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
    g.fillStyle = "#4e6a92"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 0, 14, 512); g.fillStyle = "#c47a6a"; g.fillRect(0, 30, 512, 6); g.fillRect(30, 0, 6, 512);
    g.fillStyle = "#4e6a92"; g.beginPath(); g.moveTo(256, 196); g.lineTo(316, 256); g.lineTo(256, 316); g.lineTo(196, 256); g.fill(); });
  ground(b, P("pTerrazzoM", { map: terrazzo }, "#ffffff", 40), X0 + 0.4, HZ, X1 - 0.4, Z1 - 0.32, FL + 0.004, 4);
  nc.add(quad(V(X0 + 0.4, CEIL, Z1 - 0.3), V(X0 + 0.4, CEIL, HZ), V(X1 - 0.4, CEIL, HZ), V(X1 - 0.4, CEIL, Z1 - 0.3), (Z1 - 0.3 - HZ) / 1.2, (X1 - X0 - 0.8) / 0.6), P("pCeilM", { map: ceilTile() }));
  const tube = glow("pTube", "#f4f6f2", "#f2f6ff", 1.25);
  for (let x = X0 + 3; x <= X1 - 3; x += 3.6) for (let z = HZ + 3; z <= Z1 - 2; z += 4.8) nc.add(boxGeo(V(x - 0.6, CEIL - 0.04, z - 0.3), V(x + 0.6, CEIL - 0.005, z + 0.3), 0, true), tube);
  B(b, P("pTermWood", { map: woodPanelT() }, "#5a4c3a", 20), X0 + 0.4, FL, HZ - 0.3, X1 - 0.4, 2.7, HZ, 2); /* back wall: wood wainscot */
  B(b, P("pTermBlue", { color: "#3f6390" }, "#ffffff", 20), X0 + 0.4, 2.7, HZ - 0.3, X1 - 0.4, CEIL, HZ); /* blue upper wall */
  B(b, trim, X0 + 0.4, 2.62, HZ, X1 - 0.4, 2.78, HZ + 0.08, 0, true);
  for (let x = X0 + 10; x <= X1 - 8; x += 14) cyl(b, P("pTermCol", { color: "#ece6d8" }, "#ffffff", 30), x, FL, 146, 0.38, CEIL - FL, 18);
  /* airline panels (backlit = unlit flat faces), one per 4 positions; fictional carriers */
  const AIR: [string, string, string][] = [["PACIFIC AIR", "#1f5fa8", "#f2c23a"], ["SUNWEST", "#e0702a", "#ffffff"], ["GOLDEN STATE", "#a8322a", "#f6e2a8"], ["TRANSAMERICAN", "#2a3a6a", "#e8eef8"]];
  const beltM = P("pBelt", { color: "#1e1e24" }, "#8a8a9a", 50), ctrFront = P("pCtrFront", { color: "#d8d0c0" }, "#ffffff", 30), ctrTop = P("pCtrTop", { color: "#4a4e5a" }, "#9aa0b0", 50);
  const beige = P("pBeige", { color: "#d8d0bc" }, "#ffffff", 26), stripT = ctex("pBeltStrips", 128, 128, (g) => { g.fillStyle = "#14141a"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#2a2a32"; for (let x = 4; x < 128; x += 16) g.fillRect(x, 0, 12, 128); });
  let n = 0;
  for (let x = X0 + 6; x <= X1 - 6; x += 2.6, n++) {
    B(b, ctrFront, x - 1.0, FL, 127.4, x + 1.0, FL + 1.05, 128.0); B(b, ctrTop, x - 1.05, FL + 1.05, 126.7, x + 1.05, FL + 1.1, 128.1, 0, true);
    B(b, ctrFront, x - 1.0, FL, 126.7, x + 1.0, FL + 0.78, 127.4); BR(b, beige, x - 0.35, FL + 1.1, 127.0, 0.42, 0.36, 0.4); BR(b, beige, x + 0.45, FL + 1.1, 127.2, 0.4, 0.18, 0.32);
    B(b, steel, x + 1.02, FL, 126.8, x + 1.56, FL + 0.38, 128.0); B(b, beltM, x + 1.02, FL + 0.36, HZ, x + 1.56, FL + 0.42, 126.8); /* bag scale + belt into the wall */
    panel(b, P("pBeltStripsM", { map: stripT }), x + 1.29, FL + 0.95, HZ + 0.02, 0.8, 1.1);
    if (n % 4 === 0) {
      const [name, bg, fg] = AIR[(n / 4) % AIR.length];
      panel(b, flat("pAir" + name, textT("pAirT" + name, 1024, 140, bg, fg, [name], "bold italic"), "#ffffff"), x + 4.6, 4.0, HZ + 0.03, 10.0, 1.4);
      for (let k = 0; k < 4; k++) panel(b, flat("pPosN", textT("pPosNT", 320, 96, "#2a2a30", "#f2f2ea", ["CHECK-IN"]), "#ffffff"), x + k * 2.6, 2.3, HZ + 0.03, 1.2, 0.5);
      /* queue stanchions in front of the airline's four positions: posts every 2 m, belts between (one gap per row) */
      for (const [zq, gap] of [[131, 3], [133.5, 0], [136, 2]] as const) for (let k = 0; k <= 5; k++) {
        const px = x - 0.8 + k * 2; cyl(b, steel, px, FL, zq, 0.03, 0.95, 8); cyl(b, steel, px, FL, zq, 0.16, 0.03, 12);
        if (k < 5 && k !== gap) B(b, P("pQueueBelt", { color: "#2a4a9a" }), px, FL + 0.86, zq - 0.015, px + 2, FL + 0.92, zq + 0.015);
      }
    }
  }
  /* hanging flight monitors (2 x 2 CRTs in a dark frame) and overhead wayfinding signs */
  const FL_ROWS = [["PA 214", "DENVER", "10:15", "A4"], ["SW 88", "PHOENIX", "10:40", "A2"], ["GS 301", "SEATTLE", "11:05", "A7"], ["TA 52", "DALLAS", "11:20", "A1"], ["PA 610", "HONOLULU", "11:45", "A9"], ["SW 117", "LAS VEGAS", "12:10", "A3"], ["GS 77", "PORTLAND", "12:30", "A6"], ["TA 9", "CHICAGO", "12:55", "A5"]];
  const fids = flat("pFids", ctex("pFidsT", 512, 384, (g) => { g.fillStyle = "#0e1a4a"; g.fillRect(0, 0, 512, 384); g.fillStyle = "#f2d24a"; g.font = "bold 34px Arial"; g.fillText("DEPARTURES", 18, 42);
    g.fillStyle = "#9fb4e8"; g.font = "bold 19px monospace"; g.fillText("FLIGHT  DESTINATION  TIME  GATE", 18, 78); g.font = "bold 21px monospace";
    FL_ROWS.forEach(([f, d, t, gt], i) => { g.fillStyle = i % 2 ? "#ffffff" : "#cfe0ff"; g.fillText(`${f.padEnd(7)} ${d.padEnd(11)} ${t}  ${gt}`, 18, 112 + i * 32); }); }), "#ffffff");
  for (const x of [-48, -18, 10]) {
    B(b, darkM, x - 1.6, 3.0, 139.7, x + 1.6, 5.0, 140.2);
    for (const [sx, sy] of [[-0.78, 3.5], [0.78, 3.5], [-0.78, 4.5], [0.78, 4.5]]) panel(b, fids, x + sx, sy, 140.22, 1.42, 0.92);
    for (const s of [-1, 1]) cyl(b, steel, x + s * 1.2, 5.0, 139.95, 0.025, CEIL - 5.0, 6);
  }
  const wayT = (key: string, s: string) => flat(key, textT(key + "T", 1024, 160, "#1e2e5a", "#f2f2ea", [s]), "#ffffff");
  for (const [x, s] of [[-30, "TICKETING  ·  CHECK-IN"], [0, "GATES A1 - A12   ↑"], [-58, "←  BAGGAGE CLAIM"]] as const) {
    panel(b, wayT("pWay" + x, s), x, 5.6, 150, 8, 1.25); panel(b, wayT("pWay" + x, s), x, 5.6, 149.98, 8, 1.25, Math.PI);
    for (const s2 of [-1, 1]) cyl(b, steel, x + s2 * 3.6, 6.2, 150, 0.02, CEIL - 6.2, 6);
  }
  /* a few travellers' suitcases at the queues */
  for (let i = 0; i < 10; i++) {
    const x = X0 + 8 + rr() * (X1 - X0 - 16), z = 130 + rr() * 8, c = ["#2a3a6a", "#6a2a2a", "#2a4a3a", "#3a3a42", "#8a5a2a"][i % 5];
    BR(b, P("pSuit" + (i % 5), { color: c }, "#ffffff", 30), x, FL, z, 0.45, 0.65, 0.25, rr() * 3); cyl(b, steel, x, FL + 0.65, z, 0.012, 0.3, 6);
  }
  const tg = new THREE.Group(); b.build(tg); nc.build(tg, false); tg.position.set(ox, 0, oz); EXTRA.add(tg); DYN.terminal.push(tg);
};
export const buildTownWorld = (root: THREE.Object3D) => {
  NIGHT_MATS.length = 0; NIGHT_LIGHTS.length = 0; STORE_LAMPS.length = 0; PHOTO_TREES.length = 0; PROPS.length = 0;
  const b = new Batch(), nc = new Batch(), night = new Batch(), lights = new THREE.Group();
  EXTRA = new THREE.Group(); NO_TREE.length = 0; HOUSES.length = 0;
  NO_TREE.push([-319, 4.0, -317, 5.6]); /* s4 nbr (2026-11-11): the street tree that stood right behind the yeller's head */
  // r4: the two other stores first (their NO_TREE zones must exist before any tree is placed)
  NO_TREE.push([-150, -20, -95, 95], [95, -20, 150, 95]);
  buildStore(b, nc); for (const L of STORE_LAMPS) lights.add(L); buildOffice(b, nc); buildStreet(b, nc, night, lights); dressStoreMore(b, nc); dressStreetMore(b, nc, night, lights); suburb(b, nc, night, lights);
  otherStore(b, nc, "SUNRISE MARKET", -146, -100, -16, "#f2ede2", "#c8322a", true, "#2a6a8a");
  otherStore(b, nc, "MAPLE FOODS", 100, 148, -16, "#dcb878" /* r14: was #e2d6bc */, "#2a2a2a", false, "#f4efe4");
  // the store road on past both lots (5 cm over the field grass at -0.06), and a rig with its trailer at each dock
  paved(b, nc, "pRoadW", -160, 55, -60, 67, 0.0, (g, X, Z, px) => { g.fillStyle = "#e3b23c"; for (let x = -160; x < -60; x += 3) g.fillRect(X(x), Z(61) - 0.06 * px, 1.6 * px, 0.12 * px); });
  paved(b, nc, "pRoadE", 60, 55, 160, 67, 0.0, (g, X, Z, px) => { g.fillStyle = "#e3b23c"; for (let x = 60; x < 160; x += 3) g.fillRect(X(x), Z(61) - 0.06 * px, 1.6 * px, 0.12 * px); });
  trailer(b, 27.6, 0, -19, 1); // backed into the south dock door (the tractor in dressStore sits ahead of it)
  trailer(b, 34 - 6.6 / 2 + 1.8 - 14.6, 0.005, 58.2, 1); // the rig on the road
  buildGarageSets(); buildPayoff();
  neighbourhoodDepth(b, nc);
  b.build(root); nc.build(root, false); night.build(root, false); root.add(lights, EXTRA);
  return { garageDoor: DYN.garageDoor, nightMats: [...NIGHT_MATS], nightLights: [...NIGHT_LIGHTS], storeLamps: [...STORE_LAMPS], trees: [...PHOTO_TREES], props: [...PROPS] };
};
