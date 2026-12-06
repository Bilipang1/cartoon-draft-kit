// Edison vs Tesla: the world (2026-11-12). Built from out/edison/realrefs (see props.ts) + ref 18's dressed prison look.
// Two places, walked line by line from script v12:
//  A. The execution chamber, Auburn Prison, 1890 (realrefs 9 "The Chamber of Death"): plank floor, board wainscot +
//     plaster, ceiling beams, two barred sash windows on the yard side (the sun enters only through them), the paneled
//     door to a stone corridor (Edison runs out), the switchboard + the lever on the right wall, wires along the cornice
//     to the chair, the Kemmler chair on a rubber mat, Tesla's coil plugged into it, the banker's baize table (the
//     contract, a candle for the "You see" analogy, a bulb), witnesses' bentwood chairs, the death-row man's bench in the
//     back-left corner, a clock at 6:40, radiator, pendant lamps, pail + sponge, spittoons, coat rack. Outside the
//     windows: the yard and a cell block.
//  B. A lecture-hall stage (realrefs 12, Tesla's 1892 AIEE lecture): raised plank stage, velvet proscenium, blackboard,
//     the lecture table with apparatus, footlights, rows of audience chairs. Two dressings as named groups: stageEdison
//     (his warning banner + lectern: "on stage shouting that Tesla's current kills") and stageTesla (a big coil + glowing
//     tube lamps: "volts through his own body on stage"); a shot hides the one it does not use.
import * as THREE from "three";
import type { Pendant } from "./props";
import { Batch, V, lam, Kit, nearLens } from "../../engine/build";
import { ctex, rep, planksHD, stoneHD, cobbleHD } from "../../engine/paint";
import { mm, PM } from "../../engine/kit3d";
import {
  TAU, Tm, at, box, boxSharp, rod, cable, lathe, EM, R as rngOf, electricChair, legRest, chairHeadRig, teslaCoil, switchboard, leverHandle, leverAngle,
  LEVER_HUB, baizeTable, inkwell, contractSheet, candle, bulb3D, bentChair, radiator, pendant, sconce, wallClock, coatRack, pail, spittoon,
  doctorBag, tinCup, doorSlab, barredWindow, dynamo, leydenJar, tubeStand, framedPicture, SOCKET, plugBody, glowMat,
} from "./props";
import { ASSETS, phLam, photoMap } from "./assets";
import { twoTone } from "../../engine/shade";
import { plugIfSet } from "../../engine/plug";
import { buildSquare } from "./square";
import { makePhotoDome, engineSkyOf } from "./sky";
import { buildDeathHouse } from "./deathrow";
// user assets (2026-11-12): photo plaster / floors / stage planks / satin + the pocket watch, each falling back to the
// painted v7 look when the preload is absent (cast sheets, tests)
/** the user's crepe satin: its look is sheen (the maps are nearly flat, its ARM says semi-metal), so a two-tone Phong with a
 *  warm specular over the sine-folded curtains; one shared material. Painted velvet when the preload is absent. */
const SATIN: Record<string, THREE.Material> = {};
/** vc = the curtain meshes, which carry a painted sheen band per fold in vertex colours (the hall lamps are too far for
 *  a specular highlight to show); the drapes are batched (no vertex colours) and use the plain one */
const satinMat = (vc = false) => { const t = ASSETS.tex.satin; if (!t) return lam("edVelvetCurtain", () => ({ map: velvetTex(), side: THREE.DoubleSide }));
  return (SATIN[vc ? "vc" : "p"] ??= twoTone(new THREE.MeshPhongMaterial({ map: rep(t, 3, 3), side: THREE.DoubleSide, specular: new THREE.Color("#f0d49a"), shininess: 18, vertexColors: vc }))); };
const photo = (k: keyof typeof ASSETS.tex, x: number, y: number, rot = 0) => { const t = ASSETS.tex[k]; if (!t) return undefined; const c = rep(t, x, y); c.center.set(0.5, 0.5); c.rotation = rot; return c; };

// ---------------- layout (metres, y up, floor y 0) ----------------
export const CEIL = 4.4;
/** the chamber: x -4.5..4.5, z -5..3 */
export const ROOM = { x0: -4.5, x1: 4.5, z0: -5, z1: 3 };
export const CHAIR: [number, number, number] = [0, 0, -3.3];
/** the leg rest's near edge in the chair's local z */
export const LEGREST_Z = 0.95;
/** user 2026-11-13 ("Tesla's leg clips ... when shown sideways"): the 0.44 m board hid his planted feet from 3/4 lenses; a low
 *  footboard (top ~0.2 m) no longer stands in the sight line */
export const LEGREST_K = 0.45;
/** Tesla's coil: storyboard v2 (2026-11-12) moved it from the chair's left to ~1 m behind it, right of centre (take A walk) */
export const COIL: [number, number, number] = [0.45, 0, -4.52];
/** the switchboard on the right wall (faces -x); the lever hub in world space */
export const BOARD: [number, number, number] = [4.5, 0, -1.4];
export const LEVER_W: [number, number, number] = [BOARD[0] - LEVER_HUB[2], LEVER_HUB[1], BOARD[2] + LEVER_HUB[0]];
export const TABLE: [number, number, number] = [3.0, 0, 0.35]; // take B rework 2026-11-12: at the front-right by the gallery, out of Edison's 3/4 lenses and the chair-board sight line (was [1.9, 0, -1.55])
export const TABLE_TOP = 0.764;
export const CORNER: [number, number, number] = [-3.55, 0, -4.55];
/** the door to the corridor (back wall): hinge at x 2.4 */
export const DOOR = { x0: 2.4, w: 1.0, h: 2.2 };
export const WINDOWS = [-2.6, 0.4]; // window centres (z) on the left wall
const SILL = 1.26, WIN_W = 1.15, WIN_H = 1.85, WT = 0.25;
/** the lecture hall: centred on x 60 */
export const HALL = { cx: 60, x0: 53, x1: 67, z0: -8, z1: 6, H: 7.5, stageY: 0.9, stageZ: -4 };

// ---------------- painted surfaces ----------------
const wainscotTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.fillRect(0, y + 6, 512, 50);
    g.fillStyle = "rgba(30,34,30,0.55)"; g.fillRect(0, y, 512, 3);
    g.fillStyle = "rgba(255,250,235,0.28)"; g.fillRect(0, y + 3, 512, 2);
    for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(40,44,38,${r() * 0.07})`; g.fillRect(r() * 512, y + 8 + r() * 46, 40 + r() * 140, 1.5); }
  }
});
const plasterTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "90,100,120"},${0.02 + r() * 0.035})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 26, 4 + r() * 16, r() * 3, 0, TAU); g.fill(); }
});
const velvetTex = () => ctex("edVelvet", 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  for (let k = 0; k <= 8; k++) gr.addColorStop(k / 8, k % 2 ? "#8e1c2c" : "#c03244");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#d9a83a"; g.fillRect(0, 480, 256, 32);
});
const boardTex = () => ctex("edBlackboard", 1024, 512, (g, r) => {
  g.fillStyle = "#2c3c38"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(220,230,225,${r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 30 + r() * 90, 10 + r() * 30, r() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(240,240,232,0.85)"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); for (let x = 60; x < 520; x += 4) { const y = 150 + Math.sin((x - 60) * 0.045) * 70; x === 60 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); // A.C.
  g.beginPath(); g.moveTo(60, 150); g.lineTo(520, 150); g.stroke();
  g.beginPath(); g.moveTo(60, 330); g.lineTo(520, 330); g.moveTo(60, 400); g.lineTo(520, 400); g.stroke(); // D.C.
  g.fillStyle = "rgba(240,240,232,0.9)"; g.font = "bold 48px Georgia"; g.fillText("A.C.", 540, 168); g.fillText("D.C.", 540, 380);
  g.beginPath(); for (let k = 0; k < 14; k++) { g.ellipse(780 + k * 12, 260, 18, 70, 0, 0, TAU); } g.stroke(); // a coil
  g.beginPath(); g.moveTo(760, 330); g.lineTo(760, 420); g.lineTo(960, 420); g.lineTo(960, 330); g.stroke();
});
const bannerTex = () => ctex("edBanner4", 1024, 256, (g) => {
  g.fillStyle = "#f2e6c8"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#7e1424"; g.lineWidth = 14; g.strokeRect(14, 14, 996, 228);
  g.fillStyle = "#7e1424"; g.font = "bold 80px Georgia"; g.textAlign = "center"; g.fillText("WARNING!", 512, 108);
  g.fillStyle = "#16101a"; g.font = "bold 56px Georgia"; g.fillText("ALTERNATING CURRENT KILLS", 512, 200);
});
const gilt = () => lam("propBrassGilt", () => ({ color: "#d4a640" }));

// ---------------- the set object (moving pieces, posed per frame) ----------------
export type EdisonSet = {
  head: THREE.Group; lever: THREE.Group; door: THREE.Group; contract: THREE.Group; contractY: number;
  bulb: { g: THREE.Group; set: (k: number) => void }; flames: THREE.Object3D[];
  /** take C: the square's photo sky dome + the engine sky / cloud cards it replaces on day shots */
  photoSky?: THREE.Mesh; engineSky: THREE.Object3D[];
  /** take D r6 physics: the banker's table (origin on the floor under its middle), the inkwell on it, the two pendant
   *  lamps (pivot at the ceiling), the pocket watch */
  table: THREE.Group; ink: THREE.Group; pendants: Pendant[]; watch?: THREE.Object3D;
  /** take I: the coat rack (its own group, toppled by a stray arc) */
  rack: THREE.Group;
};
/** the square's sun (toward the sun, world): front-left of the stage, ~38 deg up, so the stage front + the crowd are lit 3/4 */
export const SQ_SUN: [number, number, number] = [-0.55, 0.62, 0.56];
/** what a frame asks of the moving pieces (all optional) */
export type SetPose = { head?: number; lever?: number; door?: number; contract?: number; bulb?: number };

// ---------------- builders ----------------
type Rect = [number, number, number, number]; // u0 u1 y0 y1
/** a wall's solid pieces once its openings [uc, w, y0, y1] are cut out */
const pieces = (u0: number, u1: number, H: number, holes: [number, number, number, number][]): Rect[] => {
  const cuts = holes.map(([uc, w, y0, y1]) => [uc - w / 2, uc + w / 2, y0, y1]).sort((a, b) => a[0] - b[0]);
  const out: Rect[] = []; let u = u0;
  for (const [a, b, y0, y1] of cuts) { if (a > u) out.push([u, a, 0, H]); if (y0 > 0) out.push([a, b, 0, y0]); out.push([a, b, y1, H]); u = b; }
  if (u < u1) out.push([u, u1, 0, H]);
  return out;
};
type WallMats = { wain: THREE.Material; plaster: THREE.Material; trim: THREE.Material };
/** one room wall with wainscot (0..1.2), chair rail, baseboard, plaster above, cut round its openings.
 *  axis "x" = the wall runs along x at z = c (room on side s), axis "z" = runs along z at x = c */
const wall = (b: Batch, axis: "x" | "z", c: number, s: number, u0: number, u1: number, H: number, holes: [number, number, number, number][], M: WallMats) => {
  const P = (uA: number, uB: number, yA: number, yB: number, mat: THREE.Material, out = 0, tile = 0.9) => {
    const i0 = c - (s > 0 ? WT : -out), i1 = c + (s > 0 ? out : WT); // thickness behind the inner face (+ trim proud)
    const [lo, hi] = [Math.min(i0, i1), Math.max(i0, i1)];
    if (axis === "x") boxSharp(b, new THREE.Matrix4(), uA, yA, lo, uB, yB, hi, mat, tile); else boxSharp(b, new THREE.Matrix4(), lo, yA, uA, hi, yB, uB, mat, tile);
  };
  for (const [a, bb, y0, y1] of pieces(u0, u1, H, holes)) {
    if (y0 < 1.2) P(a, bb, y0, Math.min(1.2, y1), M.wain, 0, 0.9);
    if (y1 > 1.2) P(a, bb, Math.max(1.2, y0), y1, M.plaster, 0, 2.6);
    if (y0 <= 0.01) P(a, bb, 0, 0.16, M.trim, 0.025);
    if (y0 <= 1.2 && y1 >= 1.27) P(a, bb, 1.2, 1.27, M.trim, 0.03);
    if (y1 >= H - 0.01) P(a, bb, H - 0.2, H - 0.02, M.trim, 0.09);
    if (y0 <= 2.95 && y1 >= 3.02) P(a, bb, 2.95, 3.02, M.trim, 0.03); // picture rail (breaks the bare plaster)
  }
};

const buildChamber = (R: THREE.Object3D, lights: THREE.Object3D) => {
  const b = new Batch(), m0 = new THREE.Matrix4();
  const M: WallMats = {
    wain: phLam("edWainscotPlanksHD", "bluePlanks", 1, 0, () => ({ map: wainscotTex("edWainscot2", "#62838a") })),
    plaster: lam("sicWhiteEdPlasterPh", () => ({ map: photo("plaster", 1, 1) ?? plasterTex("edPlaster4", "#94b0cf") })),
    trim: lam("propDarkWoodTrim", () => ({ color: "#5a3e2c" })),
  };
  const { x0, x1, z0, z1 } = ROOM;
  // floor, ceiling, beams
  b.add(new THREE.PlaneGeometry(x1 - x0 + 2 * WT, z1 - z0 + 2 * WT).rotateX(-Math.PI / 2), lam("edFloorOakPh", () => (photo("oakFloor", 4.8, 4.3) ? { map: photo("oakFloor", 4.8, 4.3) } : { map: rep(planksHD(), 3.6, 3.2), color: "#86809a" })), Tm((x0 + x1) / 2, 0, (z0 + z1) / 2));
  box(b, m0, x0 - WT, CEIL, z0 - WT, x1 + WT, CEIL + 0.2, z1 + WT, phLam("sicWhiteEdCeil", "plasteredWall", 1, 0, () => ({ map: plasterTex("edCeil2", "#d2dae0") })), 2.6);
  for (const z of [-3.6, -1.1, 1.4]) box(b, m0, x0, CEIL - 0.24, z - 0.11, x1, CEIL, z + 0.11, M.trim);
  // walls: left (yard side, two windows), back (the door), right (the switchboard), front
  wall(b, "z", x0, 1, z0 - WT, z1 + WT, CEIL, WINDOWS.map((zc) => [zc, WIN_W, SILL, SILL + WIN_H] as [number, number, number, number]), M);
  wall(b, "x", z0, 1, x0, x1, CEIL, [[DOOR.x0 + DOOR.w / 2, DOOR.w, 0, DOOR.h]], M);
  wall(b, "z", x1, -1, z0 - WT, z1 + WT, CEIL, [], M);
  wall(b, "x", z1, -1, x0, x1, CEIL, [], M);
  for (const zc of WINDOWS) barredWindow(b, at(x0 - WT / 2, SILL, zc, Math.PI / 2), WIN_W, WIN_H, WT);
  // the door: architrave on the room side; the slab is its own group (hinge at x0)
  const dm = at(DOOR.x0 + DOOR.w / 2, 0, z0);
  for (const s of [-1, 1]) box(b, dm, s * (DOOR.w / 2 + 0.05) - 0.06, 0, -0.01, s * (DOOR.w / 2 + 0.05) + 0.06, DOOR.h + 0.08, 0.05, M.trim);
  box(b, dm, -DOOR.w / 2 - 0.14, DOOR.h + 0.02, -0.01, DOOR.w / 2 + 0.14, DOOR.h + 0.16, 0.06, M.trim);
  // ---- the chair on its rubber mat, the leg rest, Tesla's coil plugged in ----
  box(b, m0, CHAIR[0] - 0.9, 0, CHAIR[2] - 0.75, CHAIR[0] + 0.9, 0.018, CHAIR[2] + 1.45, EM.rubber(), 0.5);
  const cm = at(...CHAIR);
  electricChair(b, cm); legRest(b, mm(cm, Tm(0, 0.018, LEGREST_Z), new THREE.Matrix4().makeScale(1, LEGREST_K, 1))); // take A: 0.45 m further out (was 0.5) so the front 3/4 lens sees his legs in the gap
  const coilM = at(COIL[0], COIL[1], COIL[2]);
  teslaCoil(b, coilM);
  // take A: the coil's plug socket on a short ebonite post at its front-right (local x .24, z .38, y .86), facing +z;
  // the chair keeps its junction-box socket. The cable + both plugs are the moving rope (fxA.ts), not static here.
  rod(b, coilM, V(0.24, 0.365, 0.36), V(0.24, 0.82, 0.36), 0.02, EM.ebonite(), 10);
  box(b, coilM, 0.19, 0.82, 0.31, 0.29, 0.9, 0.41, EM.ebonite());
  box(b, coilM, 0.2, 0.83, 0.405, 0.28, 0.89, 0.415, PM.brass());
  // ---- the switchboard + wires along the cornice to a ceiling insulator over the chair ----
  switchboard(b, at(BOARD[0], 0, BOARD[2], -Math.PI / 2));
  const ins = V(CHAIR[0], CEIL - 0.06, CHAIR[2] - 0.1);
  b.add(lathe([[0.05, 0], [0.06, 0.03], [0.04, 0.06], [0, 0.06]], 12), EM.porcelain(), mm(new THREE.Matrix4(), Tm(ins.x, ins.y, ins.z)));
  // realrefs 9: the wires run along the walls at ~2/3 height on porcelain knobs, then up to the chair's insulator
  for (const [k, dz] of [[0, -0.3], [1, 0], [2, 0.3]]) {
    const y = 3.3 - k * 0.08, xw = x1 - 0.06 - k * 0.04;
    cable(b, [V(x1 - 0.08, 2.66, BOARD[2] + dz), V(xw, y, BOARD[2] + dz * 0.6), V(xw, y, z0 + 0.4 + k * 0.05), V(x1 - 0.6, y, z0 + 0.08 + k * 0.04), V(0.6, y, z0 + 0.08 + k * 0.04), V(0.1, CEIL - 0.08, -4.2), V(ins.x, ins.y + 0.02, ins.z)], 0.014);
  }
  const knob = lathe([[0.022, 0], [0.026, 0.02], [0.018, 0.035], [0.022, 0.05], [0, 0.05]], 10);
  for (let z = z0 + 0.5; z < BOARD[2] - 0.4; z += 0.7) for (let k = 0; k < 3; k++) b.add(knob, EM.porcelain(), mm(Tm(x1, 3.3 - k * 0.08 - 0.02, z), new THREE.Matrix4().makeRotationZ(Math.PI / 2)));
  for (let x = 0.7; x < x1 - 0.6; x += 0.7) for (let k = 0; k < 3; k++) b.add(knob, EM.porcelain(), mm(Tm(x, 3.3 - k * 0.08 - 0.02, z0), new THREE.Matrix4().makeRotationX(Math.PI / 2)));
  // ---- the banker's table: contract (own group), inkwell, candle, bulb (own group) ----
  // take D r6: the table + its candle and the inkwell are their own groups (the slam jolts the table, the inkwell hops)
  const table = new THREE.Group(); table.name = "edTable"; table.position.set(TABLE[0], 0, TABLE[2]); R.add(table);
  const ink = new THREE.Group(); ink.name = "edInkwell"; ink.position.set(-0.42, TABLE_TOP, -0.18); table.add(ink);
  const tb = new Batch(), ib = new Batch();
  baizeTable(tb, new THREE.Matrix4()); inkwell(ib, new THREE.Matrix4());
  const flames = [candle(tb, table, 0.4, TABLE_TOP, -0.17, 0.3)];
  tb.build(table); ib.build(ink);
  // ---- witnesses' chairs (two rows facing the chair, an aisle down the middle) ----
  for (const z of [0.5, 1.6]) for (const x of [-3.2, -2.45, -1.7, -0.95, 0.95, 1.7, 2.45, 3.2]) if (!(z < 1 && x > 2.3) /* the banker's table stands there (take B rework) */ && !nearLens(x, z, 0.45, 1.2)) bentChair(b, at(x + (z > 1 ? 0.15 : 0), 0, z, Math.PI + (x < 0 ? -0.12 : 0.12)));
  doctorBag(b, at(-0.95, 0.48, 0.5, 0.3));
  // ---- the death-row man's corner: bench, cup, bucket; the clock above ----
  { const bm = at(CORNER[0], 0, CORNER[2]), Wb = EM.oakLight(); // 1.5 m plank bench, same footprint as the engine bench
    for (const z of [-0.17, 0.0]) box(b, bm, -0.75, 0.45, z, 0.75, 0.5, z + 0.17, Wb);
    for (const s of [-1, 1]) { box(b, bm, s * 0.6 - 0.04, 0, -0.15, s * 0.6 + 0.04, 0.45, 0.15, Wb); box(b, bm, s * 0.6 - 0.05, 0, -0.17, s * 0.6 + 0.05, 0.06, 0.17, Wb); }
    box(b, bm, -0.6, 0.16, -0.025, 0.6, 0.22, 0.025, Wb); }
  tinCup(b, at(CORNER[0] + 0.5, 0.5, CORNER[2])); pail(b, at(CORNER[0] - 0.7, 0, CORNER[2] + 0.5, 0.4));
  { // a grey blanket draped over the bench end (folds hang over the front edge)
    const bl = phLam("edBlanket2", "herringbone", 0.5, 0, () => ({ color: "#7d7590" }));
    box(b, m0, CORNER[0] - 0.72, 0.5, CORNER[2] - 0.17, CORNER[0] - 0.2, 0.545, CORNER[2] + 0.19, bl);
    box(b, m0, CORNER[0] - 0.7, 0.3, CORNER[2] + 0.185, CORNER[0] - 0.22, 0.545, CORNER[2] + 0.2, bl);
  }
  // a ring + chain in the wall over the bench, a barred vent grille, a shelf with a jug and a lamp
  b.add(new THREE.TorusGeometry(0.07, 0.015, 6, 16), PM_IRON(), Tm(CORNER[0] - 0.3, 1.05, z0 + 0.03));
  for (let k = 0; k < 7; k++) b.add(new THREE.TorusGeometry(0.03, 0.008, 5, 10).rotateY(k % 2 ? Math.PI / 2 : 0), PM_IRON(), Tm(CORNER[0] - 0.3 + 0.03 * k, 0.98 - k * 0.055, z0 + 0.05 + k * 0.012));
  box(b, m0, CORNER[0] - 0.42, 2.55, z0, CORNER[0] + 0.42, 3.05, z0 + 0.02, lam("edVentDark", () => ({ color: "#2e2a3a" })));
  for (let k = 0; k < 6; k++) rod(b, m0, V(CORNER[0] - 0.35 + k * 0.14, 2.55, z0 + 0.04), V(CORNER[0] - 0.35 + k * 0.14, 3.05, z0 + 0.04), 0.012, PM_IRON());
  box(b, m0, CORNER[0] - 0.47, 2.5, z0, CORNER[0] + 0.47, 2.55, z0 + 0.06, M.trim); box(b, m0, CORNER[0] - 0.47, 3.05, z0, CORNER[0] + 0.47, 3.1, z0 + 0.06, M.trim);
  box(b, m0, x0, 1.75, CORNER[2] - 0.3, x0 + 0.26, 1.79, CORNER[2] + 0.55, M.trim);
  b.add(lathe([[0.07, 0], [0.09, 0.08], [0.06, 0.2], [0.03, 0.24], [0.04, 0.27], [0, 0.27]], 14), lam("edJug", () => ({ color: "#d8cfbe" })), Tm(x0 + 0.13, 1.79, CORNER[2] - 0.1));
  b.add(lathe([[0.06, 0], [0.06, 0.02], [0.03, 0.05], [0.045, 0.1], [0.04, 0.16], [0.02, 0.2], [0, 0.2]], 12), PM.brass(), Tm(x0 + 0.13, 1.79, CORNER[2] + 0.3));
  // a wash table between the corner and the coil (the attendants' basin, jug, towels)
  { const wt = at(-1.95, 0, z0 + 0.35); box(b, wt, -0.4, 0.78, -0.25, 0.4, 0.82, 0.25, EM.oakLight()); for (const [x, z] of [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]]) box(b, wt, x - 0.025, 0, z - 0.025, x + 0.025, 0.78, z + 0.025, EM.oakLight());
    b.add(lathe([[0.0, 0], [0.12, 0.0], [0.2, 0.08], [0.21, 0.1], [0, 0.1]], 20), lam("propSteelBasin", () => ({ color: "#e4e2dc" })), mm(wt, Tm(-0.12, 0.82, 0)));
    b.add(lathe([[0.07, 0], [0.09, 0.1], [0.05, 0.24], [0.06, 0.3], [0, 0.3]], 14), lam("edJug", () => ({ color: "#d8cfbe" })), mm(wt, Tm(0.22, 0.82, 0.05)));
    for (let k = 0; k < 3; k++) box(b, wt, -0.36 + k * 0.03, 0.82 + k * 0.012, 0.12, -0.12 + k * 0.03, 0.832 + k * 0.012, 0.22, phLam("edTowel", "linen", 0.35, 0, () => ({ color: "#ece6da" }))); }
  // corner posts cover the wall seams (the verifier saw a light leak in the corner)
  for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(b, m0, px - 0.09, 0, pz - 0.09, px + 0.09, CEIL, pz + 0.09, M.trim);
  box(b, m0, CORNER[0] + 0.05, 0.5, CORNER[2] - 0.08, CORNER[0] + 0.25, 0.54, CORNER[2] + 0.06, phLam("propLeatherBook", "fabricLeather", 0.3, 0, () => ({ color: "#3a2a3a" })));
  box(b, m0, CORNER[0] + 1.0, 0, CORNER[2] - 0.2, CORNER[0] + 1.45, 0.42, CORNER[2] + 0.2, EM.oakLight());
  // two steam pipes along the back wall, rising in the corner on wall brackets
  for (const [k, y] of [[0, 0.24], [1, 0.36]]) {
    const zp = z0 + 0.07 + k * 0.08, xp = x0 + 0.07 + k * 0.08;
    rod(b, m0, V(xp, y, zp), V(-2.4, y, zp), 0.028, EM.cast(), 10);
    rod(b, m0, V(xp, y, zp), V(xp, CEIL, zp), 0.028, EM.cast(), 10);
  }
  for (const x of [-4.0, -3.0, -2.6]) box(b, m0, x - 0.02, 0.2, z0, x + 0.02, 0.4, z0 + 0.2, PM_IRON());
  wallClock(b, at(-1.9, 3.05, z0, 0));
  // ---- dressing ----
  radiator(b, at(x0 + 0.12, 0, WINDOWS[1], Math.PI / 2));
  pail(b, at(1.45, 0.018, -4.3, 1.1)); // take B rework: out from under the chair's front (it sat by Tesla's feet in every shot)
  spittoon(b, at(-0.55, 0, 1.05)); spittoon(b, at(-3.9, 0, 2.4));
  // take I: the coat rack is its own group (an arc topples it); identical at rest
  const rack = new THREE.Group(); rack.name = "edRack"; rack.position.set(3.95, 0, 2.45); rack.rotation.y = -0.6; R.add(rack);
  if (!nearLens(3.95, 2.45, 0.6, 2)) { const rb = new Batch(); coatRack(rb, new THREE.Matrix4()); rb.build(rack); }
  // an instrument cabinet on the right wall, front part
  const cab = at(x1 - 0.25, 0, 1.6, -Math.PI / 2);
  box(b, cab, -0.55, 0, -0.25, 0.55, 1.9, 0.22, EM.oak()); box(b, cab, -0.6, 1.9, -0.27, 0.6, 1.98, 0.26, M.trim);
  for (const s of [-1, 1]) { box(b, cab, s > 0 ? 0.02 : -0.52, 0.95, 0.22, s > 0 ? 0.52 : -0.02, 1.82, 0.25, EM.glass()); box(b, cab, s > 0 ? 0.02 : -0.52, 0.12, 0.22, s > 0 ? 0.52 : -0.02, 0.85, 0.25, EM.oakLight()); }
  // light: two pendant lamps + sconces on the front and right walls
  const pendants = [pendant(lights, 0, 3.25, -2.3, CEIL, 1.4, 9), pendant(lights, 0, 3.25, 1.0, CEIL, 1.1, 8)]; // own groups: they swing + flicker in take D
  sconce(b, lights, at(-2.6, 2.4, z1, Math.PI)); sconce(b, lights, at(2.6, 2.4, z1, Math.PI)); sconce(b, lights, at(x1, 2.3, -3.6, -Math.PI / 2));
  // ---- the corridor behind the door ----
  // verifier r2 + user ("always use my given textures"): the corridor walls were painted cream stone and blew out white
  const st = phLam("edCorridorWall", "corridorWall", 2, 0, () => ({ map: stoneHD("edCorridorStoneHD", ["#cfc8bb", "#c4bcad", "#d6d0c4", "#bdb4a4"], "#9c9282") }), { color: "#8a8e9c" }); // the room key lights this narrow wall head-on: tinted down
  const cx0 = DOOR.x0 - 0.45, cx1 = DOOR.x0 + DOOR.w + 0.45, cz1 = z0 - WT, cz0 = cz1 - 6.5;
  b.add(new THREE.PlaneGeometry(cx1 - cx0, cz1 - cz0).rotateX(-Math.PI / 2), (photoMap("corridorFloor") ? lam("edCorridorFlagsPh2", () => ({ map: photoMap("corridorFloor", (cx1 - cx0) / 2.2, (cz1 - cz0) / 2.2) })) : lam("edCorridorFlags", () => ({ map: rep(stoneHD("edFlagsHD", ["#a9a39a", "#9d968b", "#b3ada3", "#958e84"], "#7a7468"), 0.6, 1.8) }))), Tm((cx0 + cx1) / 2, 0.002, (cz0 + cz1) / 2));
  box(b, m0, cx0 - 0.3, 0, cz0, cx0, 3.2, cz1, st, 4); box(b, m0, cx1, 0, cz0, cx1 + 0.3, 3.2, cz1, st, 4);
  box(b, m0, cx0 - 0.3, 3.2, cz0, cx1 + 0.3, 3.4, cz1, st, 4); box(b, m0, cx0 - 0.3, 0, cz0 - 0.3, cx1 + 0.3, 3.4, cz0, st, 4);
  sconce(b, lights, at((cx0 + cx1) / 2, 2.2, cz0, 0), 0.9);
  for (const zc of [cz1 - 2.0, cz1 - 4.4]) { // barred cell doors on the right-hand wall
    box(b, m0, cx1 - 0.06, 0, zc - 0.55, cx1 + 0.02, 0.08, zc + 0.55, PM_IRON()); box(b, m0, cx1 - 0.06, 2.1, zc - 0.55, cx1 + 0.02, 2.2, zc + 0.55, PM_IRON());
    box(b, m0, cx1 - 0.06, 1.0, zc - 0.55, cx1 + 0.02, 1.06, zc + 0.55, PM_IRON());
    box(b, m0, cx1 + 0.02, 0.01, zc - 0.55, cx1 + 0.28, 2.19, zc + 0.55, lam("edCellDark", () => ({ color: "#2a2638" })));
    for (let k = 0; k < 8; k++) rod(b, m0, V(cx1 - 0.03, 0, zc - 0.48 + k * 0.137), V(cx1 - 0.03, 2.2, zc - 0.48 + k * 0.137), 0.016, PM_IRON());
  }
  for (let k = 0; k < 3; k++) box(b, m0, cx0 - 0.02, 0.2 + k * 0.9, cz0 + 1.2, cx0 + 0.04, 0.26 + k * 0.9, cz0 + 4.2, PM_IRON()); // iron straps on a cell door
  // ---- outside the windows: the yard and a cell block ----
  b.add(new THREE.PlaneGeometry(60, 80).rotateX(-Math.PI / 2), photoMap("brickFloor") ? lam("edYardPh", () => ({ map: photoMap("brickFloor", 30, 40) })) : lam("edYard", () => ({ map: rep(cobbleHD(), 12, 16) })), Tm(x0 - 0.1 - 30, -0.02, 0));
  const blk = lam("edCellBlock", () => ({ map: stoneHD("edCellBlockHD", ["#b9b2a4", "#aea697", "#c3bcae", "#a69e8f"], "#8a8274") }));
  box(b, m0, -32, 0, -30, -22, 9, 30, blk, 4);
  box(b, m0, -32.3, 9, -30.3, -21.7, 9.6, 30.3, lam("propSteelRoofLead", () => ({ color: "#6f7486" })));
  for (let row = 0; row < 3; row++) for (let k = -12; k <= 12; k++) box(b, m0, -22.02, 1.4 + row * 2.5, k * 2.2 - 0.25, -21.94, 2.2 + row * 2.5, k * 2.2 + 0.25, lam("edCellWindow", () => ({ color: "#2e2a3a" })));
  const grp = new THREE.Group(); grp.name = "edChamber"; R.add(grp); b.build(grp);
  return { flames, table, ink, pendants, rack };
};
const PM_IRON = () => phLam("propIronPlate", "metalPlate", 0.6, 0, () => ({ color: "#4c4954" })); // own key: "propIron" is the engine kit's


/** velvet curtain hung in folds (a plane along x with a sine depth), its own mesh */
/** a heavy satin curtain. gather = the side it is drawn open to (-1 / +1; 0 = the valance): pinched to a gilt tieback
 *  ~1.5 m up, flaring below, deeper folds near the pinch; sheen bands painted per fold (user 2026-11-12: the flat
 *  pleated panel read as cardboard) */
const curtain = (R: THREE.Object3D, x: number, y0: number, z: number, w: number, h: number, folds: number, gather = 0) => {
  const g = new THREE.PlaneGeometry(w, h, folds * 12, gather ? 40 : 4), p = g.attributes.position, col: number[] = [], yT = 1.5;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), yb = p.getY(i) + h / 2, ph = (u / w + 0.5) * folds * TAU;
    const pinch = gather ? 0.55 * Math.exp(-(((yb - yT) / (yb < yT ? 0.7 : 1.4)) ** 2)) : 0; // tight at the tieback
    if (gather) p.setX(i, gather * w / 2 + (u - gather * w / 2) * (1 - pinch));
    p.setZ(i, Math.sin(ph) * (gather ? 0.15 : 0.12) * (1 + 0.8 * pinch));
    const crest = Math.max(0, Math.sin(ph)), trough = Math.max(0, -Math.sin(ph));
    const k = (0.7 + 0.62 * crest ** 3 - 0.3 * trough ** 2) * (0.9 + 0.1 * (yb / h)); // bright crests, dark folds, lighter up top
    col.push(k, k, k);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, satinMat(true)); m.position.set(x, y0 + h / 2, z); m.name = "edCurtain"; R.add(m);
  if (gather) { // the gilt tieback rope + tassel round the pinch
    const G = lam("propBrassGilt", () => ({ color: "#d4a640" }));
    const tx = x + gather * w / 2 - gather * w * 0.225, ty = y0 + yT;
    const rope = new THREE.Mesh(new THREE.TorusGeometry(w * 0.26, 0.036, 8, 28).rotateX(Math.PI / 2), G); // a ring lying round the pinch
    rope.scale.set(1, 1, 0.85); rope.position.set(tx, ty, z); R.add(rope);
    const tas = new THREE.Mesh(lathe([[0, 0], [0.05, 0.02], [0.06, 0.12], [0.03, 0.2], [0.02, 0.26], [0, 0.28]], 12), G);
    tas.position.set(tx + gather * w * 0.2, ty - 0.32, z + 0.1); R.add(tas);
  }
};

const buildHall = (R: THREE.Object3D, lights: THREE.Object3D) => {
  const b = new Batch(), m0 = new THREE.Matrix4(), H = HALL, cx = H.cx;
  const M: WallMats = {
    wain: phLam("edHallWainPlanksHD", "distressedPlanks", 1, 0, () => ({ map: wainscotTex("edHallWain2", "#4f6a86") })),
    plaster: lam("sicWhiteEdHallPlasterPh", () => ({ map: photo("plaster", 1, 1) ?? plasterTex("edHallPlaster4", "#94b0cf") })),
    trim: lam("propDarkWoodHallTrim", () => ({ color: "#4e3424" })),
  };
  b.add(new THREE.PlaneGeometry(H.x1 - H.x0 + 2 * WT, H.z1 - H.z0 + 2 * WT).rotateX(-Math.PI / 2), lam("edHallFloorSlatsPh", () => (photo("slats", 6, 6) ? { map: photo("slats", 6, 6) } : { map: rep(planksHD(), 5, 5), color: "#86809a" })), Tm(cx, 0, (H.z0 + H.z1) / 2));
  box(b, m0, H.x0 - WT, H.H, H.z0 - WT, H.x1 + WT, H.H + 0.3, H.z1 + WT, phLam("sicWhiteEdHallCeil", "plasteredWall", 1, 0, () => ({ map: plasterTex("edHallCeil2", "#d6dee4") })), 3);
  for (let x = H.x0 + 2; x < H.x1; x += 2.5) box(b, m0, x - 0.12, H.H - 0.3, H.z0, x + 0.12, H.H, H.z1, M.trim);
  const winZ = [-1.5, 2.5];
  wall(b, "z", H.x0, 1, H.z0 - WT, H.z1 + WT, H.H, winZ.map((zc) => [zc, 1.5, 1.4, 4.8] as [number, number, number, number]), M);
  wall(b, "z", H.x1, -1, H.z0 - WT, H.z1 + WT, H.H, [], M);
  wall(b, "x", H.z0, 1, H.x0, H.x1, H.H, [], M);
  wall(b, "x", H.z1, -1, H.x0, H.x1, H.H, [], M);
  for (const zc of winZ) { // tall windows with drapes, no bars
    const wm = at(H.x0 - WT / 2, 1.4, zc, Math.PI / 2), F = EM.cream();
    box(b, wm, -0.75, 0, -0.04, -0.68, 3.4, 0.04, F); box(b, wm, 0.68, 0, -0.04, 0.75, 3.4, 0.04, F); box(b, wm, -0.75, 3.33, -0.04, 0.75, 3.4, 0.04, F);
    box(b, wm, -0.02, 0, -0.03, 0.02, 3.4, 0.03, F); box(b, wm, -0.75, 1.68, -0.03, 0.75, 1.72, 0.03, F);
    box(b, wm, -0.85, -0.05, -0.02, 0.85, 0.0, 0.25, F);
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(0.5, 3.9, 12, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 25) * 0.05); g.computeVertexNormals(); b.add(g, satinMat(), mm(wm, Tm(s * 1.0, 1.75, 0.3))); }
  }
  // the stage: platform, apron panels, centre steps, footlights
  const SY = H.stageY, SZ = H.stageZ;
  box(b, m0, H.x0 + 0.6, 0, H.z0, H.x1 - 0.6, SY, SZ, lam("edStageDeckPh", () => (photo("stairPlanks", 14, 4) ? { map: photo("stairPlanks", 14, 4) } : { map: rep(planksHD(), 3, 1.2), color: "#958a9c" })));
  for (let k = 0; k < 6; k++) { const x = H.x0 + 1.4 + k * 2.2; box(b, m0, x - 0.8, 0.14, SZ, x + 0.8, SY - 0.16, SZ + 0.03, phLam("edApronPanel", "velvetRed", 0.8, 0, () => ({ color: "#7a3a30" }))); box(b, m0, x - 0.86, 0.1, SZ, x + 0.86, 0.14, SZ + 0.035, gilt()); box(b, m0, x - 0.86, SY - 0.16, SZ, x + 0.86, SY - 0.12, SZ + 0.035, gilt());
    for (const s of [-1, 1]) box(b, m0, x + s * 0.83 - 0.03, 0.1, SZ, x + s * 0.83 + 0.03, SY - 0.12, SZ + 0.035, gilt()); }
  for (let k = 0; k < 3; k++) boxSharp(b, m0, cx - 0.9, 0, SZ + (2 - k) * 0.3, cx + 0.9, k === 2 ? SY - 0.04 : (k + 1) * 0.3, SZ + (3 - k) * 0.3, lam("edStepsPh", () => (photo("stairPlanks", 2, 0.6, Math.PI / 2) ? { map: photo("stairPlanks", 2, 0.6, Math.PI / 2) } : { map: rep(planksHD(), 3, 1.2), color: "#958a9c" })));
  for (let k = 0; k < 9; k++) {
    const x = H.x0 + 1.6 + k * 1.35; if (Math.abs(x - cx) < 1.1) continue;
    // a hooded footlight: brass trough + a quarter-round hood shielding the audience side, the bulb inside
    box(b, m0, x - 0.2, SY, SZ - 0.38, x + 0.2, SY + 0.035, SZ - 0.14, gilt());
    b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 14, 1, true, 0, Math.PI / 2).rotateZ(Math.PI / 2), lam("edFootHood", () => ({ color: "#c9983e", side: THREE.DoubleSide })), Tm(x, SY + 0.02, SZ - 0.33));
    for (const s of [-1, 1]) box(b, m0, x + s * 0.2 - 0.008, SY, SZ - 0.33, x + s * 0.2 + 0.008, SY + 0.12, SZ - 0.21, gilt());
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glowMat([3, 2.4, 1.4])); g.position.set(x, SY + 0.07, SZ - 0.33); R.add(g);
  }
  // proscenium: gilt pillars, a velvet valance, side curtains drawn open
  for (const s of [-1, 1]) {
    box(b, m0, cx + s * 5.6 - 0.3, SY, SZ - 0.4, cx + s * 5.6 + 0.3, 6.4, SZ + 0.05, lam("sicWhiteEdPillar", () => ({ color: "#efe2c4" })));
    box(b, m0, cx + s * 5.6 - 0.36, 6.0, SZ - 0.46, cx + s * 5.6 + 0.36, 6.2, SZ + 0.1, gilt());
    curtain(R, cx + s * 4.6, SY + 0.02, SZ - 0.6, 1.6, 5.2, 5, s);
  }
  box(b, m0, cx - 5.9, 6.2, SZ - 0.5, cx + 5.9, 6.6, SZ + 0.12, gilt());
  curtain(R, cx, 5.2, SZ - 0.3, 11, 1.0, 22);
  // back wall: panelling + the blackboard
  box(b, m0, cx - 3, SY + 1.0, H.z0, cx + 3, SY + 3.6, H.z0 + 0.1, M.trim);
  b.add(new THREE.PlaneGeometry(5.7, 2.4), lam("edBlackboard", () => ({ map: boardTex() })), Tm(cx, SY + 2.3, H.z0 + 0.105));
  box(b, m0, cx - 3, SY + 0.95, H.z0, cx + 3, SY + 1.02, H.z0 + 0.22, M.trim); // chalk ledge
  // walls dressed like the refs: gilt-framed paintings + technical plates (no real faces; in-world text only)
  framedPicture(b, at(cx - 4.05, SY + 1.6, H.z0 + 0.02), 0.75, 1.0, "diagram"); framedPicture(b, at(cx + 4.05, SY + 1.6, H.z0 + 0.02), 0.75, 1.0, "portrait"); // inside the drawn curtains
  framedPicture(b, at(H.x1 - 0.02, 2.2, -1.0, -Math.PI / 2), 1.1, 0.85, "landscape"); framedPicture(b, at(H.x1 - 0.02, 2.2, 2.0, -Math.PI / 2), 1.1, 0.85, "ship");
  framedPicture(b, at(H.x0 + 0.02, 2.2, 0.5, Math.PI / 2), 0.7, 0.95, "portrait"); framedPicture(b, at(H.x0 + 0.02, 2.2, 4.8, Math.PI / 2), 1.1, 0.85, "landscape");
  framedPicture(b, at(H.x1 - 0.02, SY + 1.6, -6.4, -Math.PI / 2), 1.0, 1.3, "diagram"); framedPicture(b, at(H.x0 + 0.02, SY + 1.6, -6.4, Math.PI / 2), 1.0, 1.3, "diagram");
  // the lecture table with apparatus (realrefs 12)
  const LT = at(cx, SY, SZ - 1.5);
  box(b, LT, -1.7, 0.8, -0.45, 1.7, 0.86, 0.45, EM.oak());
  for (const [x, z] of [[-1.6, -0.38], [1.6, -0.38], [-1.6, 0.38], [1.6, 0.38]]) box(b, LT, x - 0.04, 0, z - 0.04, x + 0.04, 0.8, z + 0.04, EM.oak());
  box(b, LT, -1.6, 0.2, -0.36, 1.6, 0.24, 0.36, EM.oak());
  dynamo(b, mm(LT, Tm(-1.0, 0.86, 0)), 0.9);
  for (let k = 0; k < 4; k++) leydenJar(b, mm(LT, Tm(0.25 + k * 0.2, 0.86, -0.15 + (k % 2) * 0.22)));
  b.add(new THREE.SphereGeometry(0.16, 20, 14), lam("edGlobeGlass", () => ({ color: "#b8d4d4" })), mm(LT, Tm(1.35, 1.12, 0)));
  rod(b, LT, V(1.35, 0.86, 0), V(1.35, 0.96, 0), 0.04, EM.oak());
  // overhead wires across the stage
  for (const z of [SZ - 1.2, SZ - 2.6]) cable(b, [V(H.x0 + 1, 5.6, z), V(cx, 5.2, z), V(H.x1 - 1, 5.6, z)], 0.012);
  // the audience: bentwood chairs, an aisle in the middle
  for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { const x = H.x0 + 1.9 + k * 1.15 + (k >= 5 ? 0.8 : 0) - 0.4, z = SZ + 2.0 + r * 1.05; if (x > H.x1 - 1) continue; if (!nearLens(x, z, 0.45, 1.2)) bentChair(b, at(x, 0, z, Math.PI)); }
  // gasoliers + sconces
  for (const z of [-1, 3]) {
    rod(b, m0, V(cx, 4.6, z), V(cx, H.H, z), 0.02, PM_IRON());
    b.add(new THREE.TorusGeometry(0.55, 0.03, 6, 30).rotateX(Math.PI / 2), gilt(), Tm(cx, 4.6, z));
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, g = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), glowMat([2.6, 2.1, 1.4])); g.position.set(cx + Math.cos(a) * 0.55, 4.72, z + Math.sin(a) * 0.55); R.add(g); }
    const l = new THREE.PointLight(new THREE.Color(1, 0.8, 0.55), 2.2, 12, 1.3); l.position.set(cx, 4.4, z); lights.add(l);
  }
  for (const z of [-2.5, 0.5, 3.5]) sconce(b, lights, at(H.x1, 2.6, z, -Math.PI / 2), 0.6);
  // stage lights so the stage reads brighter than the hall
  const sl = new THREE.PointLight(new THREE.Color(1, 0.9, 0.78), 1.7, 10, 1.2); // softer + less orange (the deck washed out flat) sl.position.set(cx, 4.2, SZ - 1.0); lights.add(sl);
  // outside the hall windows: a street and a stone building (low and far enough to leave the windows in sun)
  b.add(new THREE.PlaneGeometry(40, 60).rotateX(-Math.PI / 2), photoMap("herringboneConcrete") ? lam("edStreetPh", () => ({ map: photoMap("herringboneConcrete", 16, 24) })) : lam("edYard", () => ({ map: rep(cobbleHD(), 12, 16) })), Tm(H.x0 + 0.1 - 20, -0.02, 0));
  box(b, m0, 24, 0, -25, 31, 8, 25, lam("edCellBlock", () => ({ map: stoneHD("edCellBlockHD", ["#b9b2a4", "#aea697", "#c3bcae", "#a69e8f"], "#8a8274") })), 4);
  const grp = new THREE.Group(); grp.name = "edHall"; R.add(grp); b.build(grp);
  // ---- the two dressings ----
  const ge = new THREE.Group(); ge.name = "stageEdison"; R.add(ge);
  const be = new Batch();
  be.add(new THREE.PlaneGeometry(5.4, 1.35), new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide }), Tm(cx, SY + 4.35, H.z0 + 0.3)); // unlit: a lit sign washes out under the stage lights
  for (const s of [-1, 1]) rod(be, m0, V(cx + s * 2.75, SY + 3.6, H.z0 + 0.3), V(cx + s * 2.75, SY + 5.1, H.z0 + 0.3), 0.025, gilt());
  const lec = at(cx - 2.6, SY, SZ - 0.9, 0.35);
  be.add(lathe([[0.25, 0], [0.22, 0.05], [0.08, 0.12], [0.07, 0.95], [0.1, 1.0], [0, 1.0]], 16), EM.oak(), lec);
  box(be, lec, -0.32, 1.0, -0.22, 0.32, 1.06, 0.2, EM.oak()); box(be, lec, -0.32, 1.06, -0.22, 0.32, 1.12, -0.14, EM.oak());
  be.build(ge);
  const gt = new THREE.Group(); gt.name = "stageTesla"; R.add(gt);
  const bt = new Batch();
  teslaCoil(bt, mm(at(cx + 2.7, SY, SZ - 2.2, -0.3), new THREE.Matrix4().makeScale(1.6, 1.6, 1.6)));
  for (const [x, z] of [[-2.4, -0.7], [0.9, -0.6], [4.0, -1.0]]) tubeStand(bt, gt, at(cx + x, SY, SZ + z));
  bt.build(gt);
  const tl = new THREE.PointLight(new THREE.Color(0.75, 0.7, 1.0), 1.6, 8, 1.4); tl.position.set(cx + 2.7, SY + 3.4, SZ - 2.0); gt.add(tl);
};

export const buildSet = (R: THREE.Object3D, _kit: Kit): EdisonSet => {
  const engineSky = engineSkyOf(R);
  const photoSky = ASSETS.sky ? makePhotoDome(ASSETS.sky, SQ_SUN) : undefined; if (photoSky) R.add(photoSky);
  buildSquare(R);
  const lights = new THREE.Group(); lights.name = "edLights"; R.add(lights);
  const { flames, table, ink, pendants, rack } = buildChamber(R, lights);
  buildHall(R, lights);
  buildDeathHouse(R, lights); // take E r2: the separate death house (z +160)
  // moving pieces, each its own group (fresh per build: two canvases in one tab must not share them)
  const head = new THREE.Group(); head.name = "chairHead"; head.position.set(...CHAIR); R.add(head);
  { const hb = new Batch(); chairHeadRig(hb, CEIL); hb.build(head); }
  const lever = new THREE.Group(); lever.name = "lever"; lever.position.set(...LEVER_W); R.add(lever);
  { const lb = new Batch(); leverHandle(lb); lb.build(lever); }
  const door = new THREE.Group(); door.name = "door"; door.position.set(DOOR.x0, 0, ROOM.z0 - WT / 2); R.add(door);
  { const db = new Batch(); doorSlab(db, DOOR.w, DOOR.h); db.build(door); }
  const contract = new THREE.Group(); contract.name = "contract"; R.add(contract);
  { const cb = new Batch(); contractSheet(cb); cb.build(contract, false); }
  contract.position.set(TABLE[0] - 0.05, TABLE_TOP, TABLE[2] + 0.06); contract.rotation.y = 0.12;
  let watch: THREE.Object3D | undefined;
  if (ASSETS.watch) { // the user's pocket watch, open on the baize beside the contract (placement is mine, for the user's verdict)
    watch = ASSETS.watch.clone(); watch.position.set(TABLE[0] - 0.27, TABLE_TOP + 0.012, TABLE[2] - 0.12); watch.rotation.set(-Math.PI / 2, 0, 0.6); watch.name = "pocketWatch"; R.add(watch); // lying face up
  }
  const bulb = bulb3D(1.6); bulb.g.position.set(TABLE[0] + 0.24, TABLE_TOP + 0.002, TABLE[2] + 0.18); R.add(bulb.g); // upright on its base, clear of the contract
  return { head, lever, door, contract, contractY: TABLE_TOP, bulb, flames, photoSky, engineSky, table, ink, pendants, watch, rack };
};

/** pose the moving pieces from a per-frame SetPose (story.ts / the tour decide the values) */
export const makePose = (P: (id: number, f: number) => SetPose) => (S: EdisonSet, id: number, f: number, t: number, cam?: THREE.Camera) => {
  const p = P(id, f);
  // the photo sky on day shots (the square), the engine sky everywhere else
  const day = plugIfSet()?.tl.shotOf(id).light === "day" && !!S.photoSky;
  if (S.photoSky) { S.photoSky.visible = day; if (cam) S.photoSky.position.copy(cam.position); }
  for (const o of S.engineSky) o.visible = !day;
  S.head.position.y = CHAIR[1] + (p.head ?? 0);
  S.lever.rotation.set(0, -Math.PI / 2, leverAngle(p.lever ?? 0));
  S.door.rotation.y = 1.45 * (p.door ?? 0);
  const k = p.contract ?? 0; // 1 = held 0.45 m up, 0 = flat on the baize (a slap lands with a small bounce)
  S.contract.position.y = S.contractY + 0.45 * k * k; S.contract.rotation.x = -0.5 * k;
  S.bulb.set(p.bulb ?? 0);
  for (const fl of S.flames) { fl.scale.set(1, 1 + 0.12 * Math.sin(t * 23) + 0.06 * Math.sin(t * 37), 1); fl.rotation.z = 0.06 * Math.sin(t * 11); }
};
export const poseSet = makePose(() => ({}));
/** set groups a shot may hide (the stage's two dressings) */
export const GROUPS = ["stageEdison", "stageTesla", "edSquare", "edHall"]; // take D: the square + hall hide under the night city
export { rngOf };
