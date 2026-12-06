// Goon test set: a lived-in bedroom at night (replaces the Cat Army egypt.ts). Metres, y up, floor y = 0.
// The guy sits on his gaming chair at the origin facing +x, desk in front of him (offset to his left, -z), the door
// behind him in the x = X0 wall (opens into the room at DOOR_Z), the window over the desk in the z = Z0 wall, a lit
// hallway behind the door. The room shell casts no shadows (the key is a far directional light); furniture does.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, GLOW_MATS } from "./build";
import { ctex, rep, jit, planksHD } from "./paint";

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
export const X0 = -2.2, X1 = 2.6, Z0 = -2.2, Z1 = 2.6, HT = 2.6, WT = 0.14;
/** doorway in the x = X0 wall: z from DZ0 to DZ1, 2.05 m high; the hinge is at DZ0 */
export const DZ0 = -1.3, DZ1 = -0.45, DH = 2.05;
export const DOOR_Z = (DZ0 + DZ1) / 2;
/** window in the z = Z0 wall */
const WX0 = 0.25, WX1 = 1.75, WY0 = 1.05, WY1 = 2.05;
export const SEAT_Y = 0.47;
export const DESK = { x0: 0.5, x1: 1.2, z0: -1.3, z1: 0.18, y: 0.74 };

// ---------------- painted textures ----------------
/** muted slate-teal emulsion wall: soft roller mottling + fine speckle (2 m per tile) */
const wallTex = () => ctex("goonWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#6c9cb4"; g.fillRect(0, 0, 1024, 1024); // verifier: the old teal-grey read grey-green in the lamp light
  for (let i = 0; i < 60; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = U(r, 60, 220), lt = r() < 0.5;
    for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, lt ? "rgba(235,245,248,.10)" : "rgba(40,60,80,.08)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, 2 * rad, 2 * rad); } }
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,55,70,.12)" : "rgba(255,255,255,.12)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 2, 2); }
});
/** cream skirting / frames: painted wood */
const trimTex = () => ctex("goonTrim", 256, 256, (g, r) => { g.fillStyle = "#eee6d6"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(150,130,100,.08)"; g.fillRect(0, U(r, 0, 256), 256, U(r, 1, 3)); } });
/** door leaf: four raised panels */
const doorTex = () => ctex("goonDoor", 512, 1024, (g) => {
  g.fillStyle = "#e9dfcc"; g.fillRect(0, 0, 512, 1024);
  for (const [x, y, w, h] of [[60, 60, 170, 380], [282, 60, 170, 380], [60, 520, 170, 440], [282, 520, 170, 440]]) {
    g.fillStyle = "#ddd1bb"; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(90,70,50,.55)"; g.lineWidth = 6; g.strokeRect(x, y, w, h);
    g.strokeStyle = "rgba(255,250,240,.7)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 8, y + h - 8); g.lineTo(x + 8, y + 8); g.lineTo(x + w - 8, y + 8); g.stroke();
  }
});
/** rug: navy with a rust border and a cream zig-zag band */
const rugTex = () => ctex("goonRug", 1024, 1024, (g, r) => {
  g.fillStyle = "#b5523a"; g.fillRect(0, 0, 1024, 1024); g.fillStyle = "#2c3e66"; g.fillRect(70, 70, 884, 884);
  g.strokeStyle = "#efe2c4"; g.lineWidth = 22; g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(130 + k * 48, k % 2 ? 470 : 550); g.stroke();
  g.strokeStyle = "#e3a64a"; g.lineWidth = 12; g.strokeRect(120, 120, 784, 784);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.06)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 3, 3); }
});
/** duvet: dusty blue with a faint check */
const duvetTex = () => ctex("goonDuvet", 512, 512, (g, r) => {
  g.fillStyle = "#5f7fb4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(i * 64, 0, 26, 512); g.fillRect(0, i * 64, 512, 26); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? "rgba(20,30,60,.1)" : "rgba(255,255,255,.08)"; g.fillRect(U(r, 0, 512), U(r, 0, 512), 2, 2); }
});
/** our own posters (made-up art, no real brands): a ringed planet, a sunset-mountain, a pixel invader-free arcade grid */
const posterTex = (k: number) => ctex("goonPoster" + k, 512, 720, (g, r) => {
  const bg = ["#1b2450", "#f2a65a", "#2a1a3a"][k];
  g.fillStyle = bg; g.fillRect(0, 0, 512, 720);
  if (k === 0) { for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(U(r, 0, 512), U(r, 0, 720), 3, 3); }
    g.fillStyle = "#e86a4a"; g.beginPath(); g.arc(256, 330, 120, 0, TAU); g.fill();
    g.strokeStyle = "#f4d58a"; g.lineWidth = 18; g.beginPath(); g.ellipse(256, 330, 210, 50, -0.3, 0, TAU); g.stroke(); }
  if (k === 1) { const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, "#f7d27a"); gr.addColorStop(1, "#e2603e"); g.fillStyle = gr; g.fillRect(0, 0, 512, 720);
    g.fillStyle = "#fff1c8"; g.beginPath(); g.arc(256, 300, 90, 0, TAU); g.fill();
    g.fillStyle = "#5a3a6e"; g.beginPath(); g.moveTo(0, 720); g.lineTo(0, 470); g.lineTo(160, 330); g.lineTo(290, 480); g.lineTo(400, 380); g.lineTo(512, 470); g.lineTo(512, 720); g.fill(); }
  if (k === 2) { for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = ["#3ad0c0", "#e84a8a", "#f4d040", "#6a5ae0"][(x + y * 3) % 4]; g.fillRect(56 + x * 70, 120 + y * 64, 50, 44); } }
  g.strokeStyle = "#f4efe4"; g.lineWidth = 16; g.strokeRect(8, 8, 496, 704);
});
/** the city at night through the window: dark blue slab buildings with warm windows (emissive mask = the windows) */
const cityTex = (glow: boolean) => ctex(glow ? "goonCityGlow" : "goonCity", 1024, 512, (g, r) => {
  g.fillStyle = glow ? "#000000" : "#2a3560"; g.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 8) for (let y = 40; y < 512; y += 16) if (r() < 0.16) { g.fillStyle = glow ? "#ffffff" : "#ffcf7a"; g.fillRect(x + 2, y, 5, 8); }
});

// ---------------- materials ----------------
const M = {
  wall: () => lam("goonWall", () => ({ map: rep(wallTex(), 1, 1) })),
  trim: () => lam("goonTrim", () => ({ map: trimTex() })),
  floor: () => lam("goonFloor", () => ({ map: rep(planksHD(), 0.8, 0.8), color: "#d8b894" })),
  door: () => lam("goonDoor", () => ({ map: doorTex() })),
  ceil: () => lam("goonCeil", () => ({ color: "#d9d4cc" })),
  rug: () => lam("goonRug", () => ({ map: rugTex() })),
  duvet: () => lam("goonDuvet", () => ({ map: rep(duvetTex(), 2, 2) })),
  sheet: () => lam("goonSheet", () => ({ color: "#f1ece2" })),
  bedWood: () => lam("goonBedWood", () => ({ color: "#8a5a3c" })),
  deskTop: () => lam("goonDeskTop", () => ({ color: "#3a3f4c" })),
  deskLeg: () => lam("goonDeskLeg", () => ({ color: "#20232c" })),
  chairRed: () => lam("goonChairRed", () => ({ color: "#c8323a" })),
  chairBlk: () => lam("goonChairBlk", () => ({ color: "#2a2a32" })),
  plastic: () => lam("goonPlastic", () => ({ color: "#2c2f38" })),
  keys: () => lam("goonKeys", () => ({ color: "#e8e6e0" })),
  tissue: () => lam("goonTissue", () => ({ color: "#fbfaf6", side: THREE.DoubleSide })),
  tissueBox: () => lam("goonTissueBox", () => ({ color: "#6fb7c8" })),
  canG: () => lam("goonCanG", () => ({ color: "#5ad04a" })),
  canP: () => lam("goonCanP", () => ({ color: "#d04a9a" })),
  bin: () => lam("goonBin", () => ({ color: "#3f6fb5" })),
  shelf: () => lam("goonShelf", () => ({ color: "#c9a57a" })),
  book: (c: string) => lam("goonBook" + c, () => ({ color: c })),
  curtain: () => lam("goonCurtain", () => ({ color: "#c46a4a" })),
  lampMetal: () => lam("goonLampMetal", () => ({ color: "#e0b040" })),
  hall: () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.82, 0.42), fog: false }), // lit hallway: unlit, bright warm
};
const poster = (k: number) => lam("goonPosterM" + k, () => ({ map: posterTex(k) }));

export type RoomRefs = { door: THREE.Object3D; pennants: THREE.Mesh[]; gap: THREE.Object3D; doors: THREE.Object3D[] };

const box = (b: Batch, mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
const cyl = (b: Batch, mat: THREE.Material, x: number, y: number, z: number, r0: number, r1: number, h: number, n = 16) =>
  b.add(new THREE.CylinderGeometry(r1, r0, h, n).translate(x, y + h / 2, z), mat);
/** a flat picture on a wall, facing +n (n = "x" faces +x, "z" faces +z) */
const plate = (b: Batch, mat: THREE.Material, c: [number, number, number], w: number, h: number, n: "x" | "z") => {
  const g = new THREE.PlaneGeometry(w, h);
  if (n === "x") g.rotateY(Math.PI / 2);
  b.add(g.translate(...c), mat);
};

export const buildRoom = (root: THREE.Object3D): RoomRefs => {
  const shell = new Batch(), b = new Batch();
  // ---- shell: floor, ceiling, walls with the doorway + window openings, skirting ----
  box(shell, M.floor(), X0, -0.1, Z0, X1, 0, Z1);
  box(shell, M.ceil(), X0, HT, Z0, X1, HT + 0.1, Z1);
  const W = M.wall();
  // door wall (x = X0), split round the doorway
  box(shell, W, X0 - WT, 0, Z0, X0, HT, DZ0, 2); box(shell, W, X0 - WT, 0, DZ1, X0, HT, Z1, 2); box(shell, W, X0 - WT, DH, DZ0, X0, HT, DZ1, 2);
  // window wall (z = Z0), split round the window
  box(shell, W, X0, 0, Z0 - WT, WX0, HT, Z0, 2); box(shell, W, WX1, 0, Z0 - WT, X1, HT, Z0, 2);
  box(shell, W, WX0, 0, Z0 - WT, WX1, WY0, Z0, 2); box(shell, W, WX0, WY1, Z0 - WT, WX1, HT, Z0, 2);
  // the two walls behind the lens (never framed, close the box)
  box(shell, W, X1, 0, Z0, X1 + WT, HT, Z1, 2); box(shell, W, X0, 0, Z1, X1, HT, Z1 + WT, 2);
  const T = M.trim();
  box(shell, T, X0, 0, Z0, X0 + 0.02, 0.12, DZ0); box(shell, T, X0, 0, DZ1, X0 + 0.02, 0.12, Z1); box(shell, T, X0, 0, Z0, X1, 0.12, Z0 + 0.02);
  // door frame (architrave) + window frame, sill and a cross bar
  box(shell, T, X0, 0, DZ0 - 0.08, X0 + 0.03, DH + 0.08, DZ0); box(shell, T, X0, 0, DZ1, X0 + 0.03, DH + 0.08, DZ1 + 0.08); box(shell, T, X0, DH, DZ0 - 0.08, X0 + 0.03, DH + 0.08, DZ1 + 0.08);
  box(shell, T, WX0 - 0.06, WY0 - 0.06, Z0, WX1 + 0.06, WY0, Z0 + 0.1); box(shell, T, WX0 - 0.06, WY1, Z0, WX1 + 0.06, WY1 + 0.06, Z0 + 0.03);
  box(shell, T, WX0 - 0.06, WY0, Z0, WX0, WY1, Z0 + 0.03); box(shell, T, WX1, WY0, Z0, WX1 + 0.06, WY1, Z0 + 0.03); box(shell, T, (WX0 + WX1) / 2 - 0.025, WY0, Z0 - 0.07, (WX0 + WX1) / 2 + 0.025, WY1, Z0 - 0.04);
  // curtains bunched each side of the window
  for (const x of [WX0 - 0.28, WX1 + 0.04]) for (let k = 0; k < 3; k++) cyl(b, M.curtain(), x + 0.04 + k * 0.08, 0.95, Z0 + 0.12, 0.06, 0.05, HT - 1.1, 10);
  box(b, M.lampMetal(), WX0 - 0.4, HT - 0.17, Z0 + 0.1, WX1 + 0.4, HT - 0.15, Z0 + 0.13);
  // ---- hallway behind the door: a short warm-lit corridor (unlit bright material = light spill) ----
  const hall = new Batch(), H = M.hall();
  box(hall, H, X0 - 1.6, -0.05, DZ0 - 0.9, X0 - WT, 0, DZ1 + 0.9); box(hall, H, X0 - 1.7, 0, DZ0 - 0.9, X0 - 1.6, HT, DZ1 + 0.9);
  box(hall, H, X0 - 1.6, 0, DZ0 - 1.0, X0 - WT, HT, DZ0 - 0.9); box(hall, H, X0 - 1.6, 0, DZ1 + 0.9, X0 - WT, HT, DZ1 + 1.0); box(hall, H, X0 - 1.6, HT - 0.4, DZ0 - 0.9, X0 - WT, HT - 0.3, DZ1 + 0.9);
  hall.build(root, false);
  // the city through the window (a painted slab skyline 14 m out, windows glow at night)
  const cm = lam("goonCity", () => ({ map: cityTex(false), emissiveMap: cityTex(true), emissive: "#ffc46a" })) as THREE.MeshLambertMaterial;
  GLOW_MATS.add(cm); cm.emissiveIntensity = 0;
  for (let i = 0; i < 7; i++) { const x = -3 + i * 1.6, h = 3 + ((i * 37) % 5) * 1.3; box(shell, cm, x, 0, Z0 - 16, x + 1.4, h, Z0 - 14.6); }
  shell.build(root, false);

  // ---- rug, bed, shelf, posters ----
  b.add(new THREE.PlaneGeometry(2.6, 2.0).rotateX(-Math.PI / 2).translate(0.1, 0.006, -0.2), M.rug());
  // bed along the window wall, left of the window (head at the door wall)
  box(b, M.bedWood(), X0 + 0.02, 0, Z0 + 0.02, X0 + 2.0, 0.32, Z0 + 1.0);
  box(b, M.sheet(), X0 + 0.05, 0.32, Z0 + 0.05, X0 + 1.97, 0.45, Z0 + 0.97);
  b.add(new THREE.BoxGeometry(1.5, 0.12, 0.98).translate(X0 + 1.2, 0.5, Z0 + 0.52), M.duvet());
  b.add(new THREE.SphereGeometry(0.28, 14, 10).scale(1, 0.38, 0.75).translate(X0 + 0.3, 0.55, Z0 + 0.5), M.sheet());
  box(b, M.bedWood(), X0 + 0.02, 0, Z0 + 0.02, X0 + 0.1, 0.9, Z0 + 1.0);
  // shelf on the door wall, past the door, with books, a trophy, a plant pot
  box(b, M.shelf(), X0, 1.45, 0.2, X0 + 0.28, 1.48, 1.5);
  box(b, M.shelf(), X0, 1.05, 0.2, X0 + 0.28, 1.08, 1.5);
  const BC = ["#c8463a", "#3a6ac8", "#e8b84a", "#4aa86a", "#8a5ab0", "#e87a3a"];
  for (let i = 0; i < 9; i++) { const h = 0.2 + ((i * 7) % 4) * 0.03; box(b, M.book(BC[i % 6]), X0 + 0.04, 1.48, 0.25 + i * 0.07, X0 + 0.24, 1.48 + h, 0.31 + i * 0.07); }
  for (let i = 0; i < 6; i++) { const h = 0.18 + ((i * 5) % 3) * 0.04; box(b, M.book(BC[(i + 3) % 6]), X0 + 0.04, 1.08, 0.7 + i * 0.07, X0 + 0.24, 1.08 + h, 0.76 + i * 0.07); }
  cyl(b, M.lampMetal(), X0 + 0.14, 1.48, 1.3, 0.05, 0.05, 0.04); cyl(b, M.lampMetal(), X0 + 0.14, 1.52, 1.3, 0.015, 0.015, 0.1); b.add(new THREE.SphereGeometry(0.06, 12, 8).scale(1, 1.2, 1).translate(X0 + 0.14, 1.66, 1.3), M.lampMetal());
  cyl(b, M.chairRed(), X0 + 0.14, 1.08, 0.35, 0.06, 0.08, 0.12);
  b.add(new THREE.SphereGeometry(0.12, 10, 8).translate(X0 + 0.14, 1.27, 0.35), lam("goonLeaf", () => ({ color: "#4f9a4a" })));
  plate(b, poster(0), [X0 + 0.005, 1.6, 1.9], 0.6, 0.84, "x");
  plate(b, poster(1), [X0 + 0.005, 1.55, -1.75], 0.5, 0.7, "x");
  plate(b, poster(2), [2.15, 1.6, Z0 + 0.005], 0.6, 0.84, "z");
  // ---- desk (offset to his left), monitor facing him, keyboard, mouse, lamp, tissues, cans, bin ----
  const D = DESK;
  box(b, M.deskTop(), D.x0, D.y - 0.04, D.z0, D.x1, D.y, D.z1);
  for (const [x, z] of [[D.x0 + 0.04, D.z0 + 0.04], [D.x1 - 0.04, D.z0 + 0.04], [D.x0 + 0.04, D.z1 - 0.04], [D.x1 - 0.04, D.z1 - 0.04]]) box(b, M.deskLeg(), x - 0.025, 0, z - 0.025, x + 0.025, D.y - 0.04, z + 0.025);
  // monitor: stand + a wide bezel box; its screen faces -x (him), the lens sees its back and side
  box(b, M.plastic(), 1.0, D.y, -0.3, 1.12, D.y + 0.02, -0.06); box(b, M.plastic(), 1.04, D.y, -0.2, 1.08, D.y + 0.32, -0.16);
  box(b, M.plastic(), 0.98, D.y + 0.18, -0.6, 1.05, D.y + 0.56, 0.24);
  const scr = new THREE.MeshLambertMaterial({ color: "#1a2a4a", emissive: "#8ab8ff", emissiveIntensity: 0 }); GLOW_MATS.add(scr);
  const sg = new THREE.PlaneGeometry(0.82, 0.36).rotateY(-Math.PI / 2).translate(0.975, D.y + 0.37, -0.18);
  const sm = new THREE.Mesh(sg, scr); sm.receiveShadow = false; root.add(sm);
  box(b, M.keys(), 0.6, D.y, -0.42, 0.75, D.y + 0.02, -0.02); box(b, M.plastic(), 0.6, D.y + 0.02, -0.41, 0.74, D.y + 0.03, -0.03);
  b.add(new THREE.SphereGeometry(0.035, 10, 8).scale(1.4, 0.55, 1).translate(0.68, D.y + 0.015, -0.6), M.plastic());
  // desk lamp (far end), bulb glows at night
  cyl(b, M.lampMetal(), 1.05, D.y, -0.95, 0.07, 0.07, 0.02); b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8).rotateZ(0.35).translate(1.02, D.y + 0.18, -0.95), M.lampMetal());
  b.add(new THREE.ConeGeometry(0.09, 0.14, 14, 1, true).rotateZ(2.2).translate(0.93, D.y + 0.36, -0.95), M.lampMetal());
  const bulb = new THREE.MeshLambertMaterial({ color: "#fff2d0", emissive: "#ffd9a0", emissiveIntensity: 0 }); GLOW_MATS.add(bulb);
  root.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8).translate(0.9, D.y + 0.33, -0.95), bulb));
  // the comedy props: a tissue box (one tissue sticking up), two energy cans, an overflowing bin of balled tissues
  box(b, M.tissueBox(), 0.62, D.y, -0.02, 0.84, D.y + 0.1, 0.14);
  // the tissue sticking up: two crossed soft sheets
  for (const r of [0.5, -0.7]) b.add(new THREE.PlaneGeometry(0.12, 0.13).translate(0, 0.065, 0).rotateZ(0.12).rotateY(r).translate(0.73, D.y + 0.1, 0.06), M.tissue());
  cyl(b, M.canG(), 0.95, D.y, 0.08, 0.033, 0.033, 0.12); cyl(b, M.canP(), 1.07, D.y, -0.02, 0.033, 0.033, 0.12);
  cyl(b, M.bin(), 1.0, 0, 0.75, 0.15, 0.18, 0.34, 18);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, rr = i < 4 ? 0.08 : 0.04; b.add(new THREE.IcosahedronGeometry(0.06, 0).translate(1.0 + rr * Math.cos(a), 0.36 + (i > 3 ? 0.05 : 0), 0.75 + rr * Math.sin(a)), M.tissue()); }
  for (const [x, z] of [[1.3, 0.95], [0.85, 1.05]]) b.add(new THREE.IcosahedronGeometry(0.055, 0).translate(x, 0.05, z), M.tissue());
  // ---- the gaming chair (the guy's card stands at its front edge) ----
  cyl(b, M.chairBlk(), -0.05, 0.08, 0, 0.03, 0.03, SEAT_Y - 0.14);
  for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; b.add(new THREE.BoxGeometry(0.3, 0.035, 0.05).translate(0.15, 0, 0).rotateY(a).translate(-0.05, 0.06, 0), M.chairBlk());
    b.add(new THREE.SphereGeometry(0.03, 8, 6).translate(-0.05 + 0.3 * Math.cos(a), 0.03, -0.3 * Math.sin(a)), M.chairBlk()); }
  box(b, M.chairBlk(), -0.3, SEAT_Y - 0.08, -0.26, 0.2, SEAT_Y, 0.26);
  box(b, M.chairRed(), -0.28, SEAT_Y - 0.02, -0.2, 0.18, SEAT_Y + 0.01, 0.2);
  box(b, M.chairBlk(), -0.4, SEAT_Y, -0.26, -0.3, 1.45, 0.26);
  box(b, M.chairRed(), -0.4, SEAT_Y + 0.2, -0.12, -0.29, 1.35, 0.12);
  box(b, M.chairBlk(), -0.4, 1.3, -0.2, -0.3, 1.5, 0.2);
  b.build(root, true);

  // ---- the door leaf on its hinge (z = DZ0), leaf toward +z; rotation.y > 0 swings it into the room ----
  const door = new THREE.Group(); door.position.set(X0 - 0.03, 0, DZ0);
  const leaf = new THREE.Mesh(boxGeo(V(-0.02, 0, 0.01), V(0.02, DH - 0.02, DZ1 - DZ0 - 0.01), 0, true), M.door());
  leaf.castShadow = true; leaf.receiveShadow = true; door.add(leaf);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8).translate(0.05, 1.0, DZ1 - DZ0 - 0.1), M.lampMetal()); door.add(knob);
  root.add(door);
  void jit;
  return { door, pennants: [], gap: new THREE.Group(), doors: [] };
};
