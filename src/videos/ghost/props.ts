// Ghost Army blockout props, PLAN_v3 (2026-11-15, all mine for the user's verdict). CHEAP three.js stand-ins at the right
// size and place (the final models come in Blender after the video is approved). Also the moving set pieces: the tank
// army rolling up (A), the two hero balloon tanks (A = the one the lens flies through + the bird's nest, B = the one that
// inflates and is carried into line), the real column crossing (E), the guns swinging to aim + the shell rammed home (C),
// the spy's rowboat (B), the ammo crate + field telephone, the café (hollow, so the lens can push in through its window).
import * as THREE from "three";
import { Batch, V, lam } from "../../engine/build";
import { smooth } from "../../engine/math";
import { ctex } from "../../engine/paint";
import { hAt, WATER_Y, RIVER_W, CROSS_X, CROSSES, crossD } from "./set";
import { ASSETS } from "./assets";
import type { HandProp } from "./cast";
import { dressGhost } from "./dressing";
import { stick } from "../../engine/dress";

const sm = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
type P2 = [number, number];

/** frames of the beats the set reacts to (VO words, public/ghost/words.json) */
export const BEAT = {
  ROLL: [56, 126] as P2, BOAT: [436, 466] as P2, SHELL: [608, 626] as P2, AIM: 638, ZIP: 745,
  THRU: [1098, 1114] as P2, FLAT: 1150, PUMP: [1169, 1200] as P2, LIFT: [1204, 1214] as P2, CARRY: [1214, 1250] as P2, DOWN: 1250,
  CROSS: [1352, 1462] as P2, RING: [1472, 1486] as P2, DROP: 1534,
};
/** the gun line, close either side of the bush so the barrels read behind Hitler (C) */
export const GUNS: P2[] = [...[-50, -38, -26, -14, 12, 22, 32, 42].map((x, i): P2 => [x, 16.6 + (i % 2)]),
  // v11 (#81 "every gun at once but can't see any gun"): a battery right behind his crate, in the low hero lens's background
  [-4.0, 24.2], [-0.5, 24.8], [3.0, 25.2]];
export const HERO_GUN = 4;
/** v7 scene A staging (PLAN_v7): Hitler in the bush, his run route, where he stops; the general's field table + his spot behind it */
/** v8 (#45 #46): PEEK = where he peeks over the low bush east of his at the tanks; the run ends AT the desk front (H1) */
export const PA = { H0: [0, 12.6] as P2, PEEK: [2.3, 12.75] as P2, RUN: [[2.3, 12.75], [2.9, 14.5], [0.5, 16.1], [-3.0, 17.6], [-4.2, 18.45]] as P2[], H1: [-4.2, 18.45] as P2, // v12 (#91): at the desk's east end, the snap beside him
  TABLE: [-5.5, 18.55] as P2, G0: [-5.65, 19.45] as P2, RUN_F: [157, 211] as P2, SLAM: 238, // v12 (#91): the slam on the frame the user marked, a full act (wind-up, hold, strike)
  H_F: [-4.35, 17.75] as P2, DASH: [1543, 1578] as P2 }; // F: his spot at the field table; the dash back (= story B.DIVE_F[0], [1] + 6)
const polyLen = (P: P2[]) => P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0);
const along = (P: P2[], d: number): P2 => { let r = Math.max(0, d);
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (r <= L || i === P.length - 1) { const k = Math.min(1, r / L); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } r -= L; }
  return P[P.length - 1]; };
const RUN_L = polyLen(PA.RUN);
/** A: metres hop-run along PA.RUN by frame f (a real start + stop: eased), his spot, and his heading (smoothed round corners) */
export const runA = (f: number) => { const d = RUN_L * sm(f, PA.RUN_F[0], PA.RUN_F[1]), p = along(PA.RUN, d), a = along(PA.RUN, d - 0.3), b = along(PA.RUN, d + 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { d, p, dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P2 }; };
/** C3 (v10): the soldier's dive onto Hitler's fist. D0 = where he watches from (east of the crate), TO = the takeoff 2.8 m
 *  east of the crate; LOOK = "Suddenly" (he sees it), CROUCH = the wind-up, RUN = the sprint, FLY = the dive (catch at its end) */
// v11 (#82 #83): the run comes from deep behind-left of him (in the 9:16 frame) and the dive is a LEAP up onto the raised fist
export const DIVE = { D0: [4.4, 18.6] as P2, TO: [4.0, 14.8] as P2, DIR: [-0.818, -0.575] as P2, LOOK: 830, CROUCH: [832, 838] as P2, RUN: [838, 858] as P2, FLY: [858, 880] as P2, T: 0.55, G: 9.8 };
/** the diver's centre of mass in the air: a real ballistic arc (gravity 9.8) from the takeoff to the catch point `to`,
 *  0.55 s of flight played over the 22 FLY frames (= slow motion x0.75) */
export const diveCOM = (f: number, to: [number, number, number]): [number, number, number] => {
  const u = Math.min(1, Math.max(0, (f - DIVE.FLY[0]) / (DIVE.FLY[1] - DIVE.FLY[0]))), t = DIVE.T * u, y0 = hAt(...DIVE.TO) + 0.95;
  const vy = (to[1] - y0 + 0.5 * DIVE.G * DIVE.T * DIVE.T) / DIVE.T;
  return [DIVE.TO[0] + (to[0] - DIVE.TO[0]) * u, y0 + vy * t - 0.5 * DIVE.G * t * t, DIVE.TO[1] + (to[2] - DIVE.TO[1]) * u];
};
/** the lens' estimate of the catch point (the fist up over the crate, the body 1.05 m behind the hands) */
export const DIVE_CATCH = (): [number, number, number] => [CRATE[0] - 0.05 + 0.3 - DIVE.DIR[0] * 1.05, hAt(...CRATE) + CRATE_H + 1.95, CRATE[1] + 0.05 - DIVE.DIR[1] * 1.05];
/** F: the dash from the field table round to the bush (eased): distance, his spot, heading */
const F_ROUTE: P2[] = [PA.H_F, [-2.6, 13.6], [0, 12.6]];
export const runF = (f: number) => { const L1 = Math.hypot(F_ROUTE[1][0] - F_ROUTE[0][0], F_ROUTE[1][1] - F_ROUTE[0][1]), L2 = Math.hypot(F_ROUTE[2][0] - F_ROUTE[1][0], F_ROUTE[2][1] - F_ROUTE[1][1]), d = (L1 + L2) * sm(f, PA.DASH[0], PA.DASH[1]);
  const a = d < L1 ? F_ROUTE[0] : F_ROUTE[1], b = d < L1 ? F_ROUTE[1] : F_ROUTE[2], k = d < L1 ? d / L1 : (d - L1) / L2, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { d, at: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] as P2, dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P2 }; };
/** v8 (#46 "make him reach the desk and break the desk"): the general's desk snaps in the middle on the slam; each half
 *  folds down round its outer legs (a V) with one bounce. Shot 2 only (F, days later, has it whole again). */
export const DESK_L = 1.9, DESK_D = 0.9;
export const deskBreak = (f: number) => { if (f < PA.SLAM || f >= 1000) return 0; const g = f - PA.SLAM; return 0.62 * (1 - Math.exp(-g / 2.2) * Math.cos(g * 0.75)); };
export const deskPivot = (s: number): [number, number, number] => [PA.TABLE[0] + s * (DESK_L / 2 - 0.2), hAt(...PA.TABLE), PA.TABLE[1]];
/** a world point on the desk top, carried by its half */
export const deskPt = (p: [number, number, number], f: number): [number, number, number] => {
  const s = p[0] >= PA.TABLE[0] ? 1 : -1, a = s * deskBreak(f), [px, py] = deskPivot(s), dx = p[0] - px, dy = p[1] - py;
  return [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a), p[2]];
};
const deskHalf = (R: THREE.Object3D, s: 1 | -1) => {
  const g = new THREE.Group(), hb = new Batch(), [px, py, pz] = deskPivot(s), tx = PA.TABLE[0], tz = PA.TABLE[1];
  const at = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x - px, y, z - pz); // world x/z, y above the ground -> pivot-local
  const top = lam("ghostDeskTop", () => ({ color: "#a07450" })), leg = lam("ghostDeskLeg", () => ({ color: "#3e3028" }));
  hb.add(new THREE.BoxGeometry(DESK_L / 2 - 0.01, 0.05, DESK_D), top, at(tx + (s * DESK_L) / 4, 0.755, tz));
  for (const q of [-1, 1]) stick(hb, V(0, 0, q * (DESK_D / 2 - 0.02)), V(0, 0.73, -q * 0.05), 0.035, leg, 5); // the X legs
  if (s < 0) {
    hb.add(new THREE.PlaneGeometry(0.62, 0.78).rotateX(-Math.PI / 2), lam("ghostMap", () => ({ color: "#e8dcb4" })), at(tx - 0.42, 0.785, tz));
    for (const k of [-1, 1]) hb.add(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10).rotateZ(Math.PI / 2), lam("ghostBino", () => ({ color: "#2a2a2a" })), at(tx - 0.8, 0.82, tz - 0.25 + k * 0.04));
  } else {
    hb.add(new THREE.BoxGeometry(0.42, 0.32, 0.26).translate(0, 0.16, 0).rotateY(0.2), lam("ghostRadio", () => ({ color: "#4e5a44" })), at(tx + 0.3, 0.78, tz + 0.15));
    hb.add(new THREE.BoxGeometry(0.3, 0.18, 0.02).translate(0, 0.09, 0).rotateY(0.2), lam("ghostRadioFace", () => ({ color: "#2a2e2a" })), at(tx + 0.27, 0.85, tz + 0.02));
    hb.add(new THREE.CylinderGeometry(0.004, 0.004, 1.1, 4), lam("ghostAerial", () => ({ color: "#2a2a2a" })), at(tx + 0.4, 1.65, tz + 0.2));
    hb.add(new THREE.CylinderGeometry(0.06, 0.08, 0.2, 12), lam("ghostPot", () => ({ color: "#8a8a84" })), at(tx + 0.7, 0.88, tz + 0.28));
  }
  hb.build(g); g.position.set(px, py, pz); g.userData.s = s; g.name = "ghostKeep"; g.traverse((o) => { o.name = "ghostKeep"; }); R.add(g); return g;
};
export const CAFE: P2 = [20, -72]; // far-bank café: lit windows from the bush at night (B), the actor-generals inside (D)
export const CRATE: P2 = [2.0, 13.6]; // the ammo crate Hitler fires from (C) and the field telephone sits on (F)
export const CRATE_H = 0.45;
/** the empty slot in the first row the pumped tank (hero B) is carried into; instance HIDE_I is drawn by hero B instead */
export const HIDE_I = 2;
export const HERO_A: P2 = [-1.5, -57]; // straight across from the bush: the bird's nest, the flight through its skin
export const HERO_B_FLAT: P2 = [7.0, -61.5];
const ROW0 = -57; // = -RIVER_W - 7 (a literal: set.ts imports this file before its own consts exist)

/** where tank i is at frame f: [x, y, z, yaw] (yaw as set.ts: -PI/2 = gun toward +z, the river) */
export const tankAt = (i: number, base: [number, number, number], f: number): [number, number, number, number] => {
  let [x, z, yaw] = base;
  void i;
  if (crossD(x) > 40) { // the balloon army rolls down off the dyke road onto the meadow, row by row, and stops dead
    const row = rowOf(z), k = sm(f, BEAT.ROLL[0] + row * 10, BEAT.ROLL[1] + row * 10);
    z -= 26 * (1 - k);
  } else { // the real columns: down the far ramp, over the pontoon bridges, up the near ramp; v10 (#67): ALREADY rolling when
    // the shot fades in (a steady ~0.27 m/f from 1328), each bridge a few frames apart
    z += 36 * Math.min(1, Math.max(0, (f - 1328 - 0.15 * (x - CROSS_X)) / 152)); // still rolling through the dissolve out (1468-1475)
  }
  const onBridge = crossD(x) < 3 && z > -RIVER_W - 2 && z < 2;
  return [x, (onBridge ? Math.max(hAt(x, z), WATER_Y + 0.5) : hAt(x, z)) - 0.04, z, yaw];
};
/** the nose dip + rock when a rolling tank stops (row 0 at ROLL end) */
/** v10: a balloon tank's row from its parked z (row 0 = the front row at -RIVER_W - 7) */
export const rowOf = (z: number) => Math.max(0, Math.round((-RIVER_W - 7 - z) / 11));
export const stopRock = (f: number, row = 0) => { const g = f - (BEAT.ROLL[1] + row * 10); return g < 0 || g > 24 ? 0 : -0.05 * Math.sin(g * 0.55) * Math.exp(-g / 8); };
/** the hero tanks: [x, y, z, yaw, squash y 0..1+, pitch] */
export const heroPose = (which: "A" | "B", f: number): [number, number, number, number, number, number] => {
  const base: [number, number, number] = which === "A" ? [HERO_A[0], HERO_A[1], -Math.PI / 2] : [7, ROW0, -Math.PI / 2];
  const [x, y, z, yaw] = tankAt(0, base, f), rock = stopRock(f);
  if (which === "A" || f < BEAT.FLAT || f >= BEAT.DOWN + 30) return [x, y, z, yaw, 1, rock];
  // D: hero B is the one we watch get pumped up, lifted like a beach toy (~90 lb, four men) and set down in its slot
  const [fx, fz] = HERO_B_FLAT, gy = hAt(fx, fz);
  if (f < BEAT.LIFT[0]) { // flat on the grass -> inflates in pump strokes, wobbling, with an overshoot
    const strokes = Math.min(6, Math.max(0, (f - BEAT.PUMP[0]) / ((BEAT.PUMP[1] - BEAT.PUMP[0]) / 6)));
    const n = Math.floor(strokes), part = strokes - n, s = 0.08 + 0.92 * Math.min(1, (n + smooth(part)) / 6);
    const over = f > BEAT.PUMP[1] ? 0.12 * Math.sin((f - BEAT.PUMP[1]) * 0.7) * Math.exp(-(f - BEAT.PUMP[1]) / 6) : 0;
    return [fx, gy - 0.04, fz, yaw + 0.5, s + over, 0];
  }
  const up = sm(f, BEAT.LIFT[0], BEAT.LIFT[1]), k = sm(f, BEAT.CARRY[0], BEAT.CARRY[1]);
  const px = fx + (x - fx) * k, pz = fz + (z - fz) * k, lift = 1.45 * up * (1 - sm(f, BEAT.DOWN - 6, BEAT.DOWN)); // v7 (#37): the tracks sit ON the lifters' raised hands (1.45 m)
  const bounce = f > BEAT.DOWN ? 0.25 * Math.abs(Math.sin((f - BEAT.DOWN) * 0.4)) * Math.exp(-(f - BEAT.DOWN) / 7) : 0;
  const jog = f > BEAT.CARRY[0] && f < BEAT.DOWN ? 0.08 * Math.abs(Math.sin(f * 0.6)) : 0;
  return [px, hAt(px, pz) - 0.04 + lift + bounce + jog, pz, yaw + 0.5 * (1 - k), 1 + 0.06 * Math.sin(f * 0.5) * up * (1 - k), 0.04 * Math.sin(f * 0.35) * up];
};

/** gun i's yaw at f: parked along the bank, then swung to aim across the river in a ripple out from the hero gun */
export const gunYaw = (i: number, f: number) => { if (i >= 8) return 0.55; const d = Math.abs(i - HERO_GUN) * 5; return 1.1 * (i % 2 ? -1 : 1) * (1 - sm(f, BEAT.AIM + d, BEAT.AIM + 24 + d)); }; // v11: the battery aims diagonally across the river (the barrels read in 3/4, never end-on) // (the battery parks nearly straight: its barrels would cross)
/** v11 (#81): on his raised fist (RAISE 780) every barrel LIFTS to fire, in a ripple out from his crate, with a settle; down again
 *  for the next day (F) */
export const gunElev = (i: number, f: number) => { if (f >= 1300) return 0; const [x, z] = GUNS[i], g = f - 784 - Math.hypot(x - CRATE[0], z - CRATE[1]) * 0.12;
  return g <= 0 ? 0 : 0.2 * (1 - Math.exp(-g / 3.5) * Math.cos(g * 0.55)); };
/** a point on gun i's barrel axis: lz = 0 at the breech, -3.2 at the muzzle */
export const barrelAt = (i: number, f: number, lz: number, up = 0): [number, number, number] => {
  const [gx, gz] = GUNS[i], th = gunYaw(i, f);
  return [gx + lz * Math.sin(th), hAt(gx, gz) + 1.05 + up, gz + lz * Math.cos(th)];
};
/** the spy's rowboat: rowed in from mid-river, rammed onto the near bank */
export const boatAt = (f: number): [number, number, number] => { const k = sm(f, BEAT.BOAT[0], BEAT.BOAT[1]); return [5.2, WATER_Y + 0.22, -7 + 8.6 * k]; }; // beached at the near waterline (z ~2)

/** a towed anti-tank gun at blockout size (Pak 40: barrel ~3.2 m, shield 2 m x 1.1 m, wheels 0.8 m); returns the pivot */
const gun = (R: THREE.Object3D, x: number, z: number) => {
  const g = new THREE.Group(), steel = lam("ghostGunSteel2", () => ({ color: "#7c846a" })), tyre = lam("ghostTyre", () => ({ color: "#2e2a2c" }));
  g.name = "ghostKeep"; g.position.set(x, hAt(x, z), z);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.08), steel); shield.position.set(0, 0.95, -0.2); g.add(shield);
  const elev = new THREE.Group(); elev.position.set(0, 1.05, 0); g.add(elev); g.userData.elev = elev; // v11: the trunnion (the barrel lifts on his fist)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 10).rotateX(Math.PI / 2), steel); barrel.position.set(0, 0, -1.6); elev.add(barrel);
  const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 10).rotateX(Math.PI / 2), steel); brake.position.set(0, 0, -3.2); elev.add(brake);
  const breech = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.5), steel); breech.position.set(0, 0, 0.12); elev.add(breech);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 16).rotateZ(Math.PI / 2), tyre); w.position.set(s * 0.85, 0.4, 0.05); g.add(w);
    const trail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.4), steel); trail.position.set(s * 0.45, 0.35, 1.2); trail.rotation.y = s * 0.18; g.add(trail);
  }
  R.add(g); return g;
};

export type Props = { guns: THREE.Group[]; desk: THREE.Group[]; windows: THREE.MeshLambertMaterial; shell: THREE.Mesh; boat: THREE.Object3D; phone: THREE.Group; receiver: THREE.Mesh; cord: THREE.Mesh;
  root: THREE.Object3D; pool: Record<string, THREE.Group[]> };
/** v7: an enamel field mug (the general's coffee), its axis along local +z so a hand prop dir of UP stands it upright */
const mugModel = () => { const g = new THREE.Group(), en = new THREE.MeshLambertMaterial({ color: "#e8e4d8" }), rim = new THREE.MeshLambertMaterial({ color: "#2e4a6a" });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 16, 1, true).rotateX(Math.PI / 2), en));
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.045, 16).translate(0, 0, -0.05), en));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 20).translate(0, 0, 0.05), rim));
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.044, 16).translate(0, 0, 0.035), new THREE.MeshLambertMaterial({ color: "#3a2416" }))); // the coffee
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12, Math.PI).rotateY(Math.PI / 2).rotateX(Math.PI / 2).translate(0.05, 0, 0), en));
  return g; };
export const buildProps = (R: THREE.Object3D, b: Batch): Props => {
  (ASSETS.props as Record<string, THREE.Object3D | undefined>).mug ??= mugModel();
  const guns = GUNS.map(([x, z]) => gun(R, x, z));
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.62, 12).rotateX(Math.PI / 2), lam("ghostBrass", () => ({ color: "#d8a648" })));
  shell.name = "ghostKeep"; R.add(shell);
  // ---- the café: hollow (walls, a window hole + the door on the river side), red tile roof, a table, a lamp glow
  const [cx, cz] = CAFE, cy = hAt(cx, cz), plaster = lam("ghostCafeWall", () => ({ color: "#e6d6b8", side: THREE.DoubleSide })), roof = lam("ghostCafeRoof", () => ({ color: "#a8503c" }));
  const wall = (w: number, h: number, x: number, y: number, z: number, ry = 0) => b.add(new THREE.BoxGeometry(w, h, 0.16).rotateY(ry), plaster, new THREE.Matrix4().makeTranslation(cx + x, cy + y, cz + z));
  wall(8, 4.4, 0, 2.2, -3); wall(6, 4.4, -4, 2.2, 0, Math.PI / 2); wall(6, 4.4, 4, 2.2, 0, Math.PI / 2);
  wall(1.1, 4.4, -3.45, 2.2, 3); wall(1.1, 4.4, -0.85, 2.2, 3); wall(1.1, 4.4, 0.85, 2.2, 3); wall(2.9, 4.4, 2.55, 2.2, 3); // front: window hole -2.9..-1.4, door -0.3..0.3
  wall(1.5, 1.1, -2.15, 0.55, 3); wall(1.5, 1.8, -2.15, 3.5, 3); wall(0.6, 1.9, 0, 3.45, 3); // under + over the window, over the door
  b.add(new THREE.BoxGeometry(8.2, 0.16, 6.2), lam("ghostCafeFloor", () => ({ color: "#8a6446" })), new THREE.Matrix4().makeTranslation(cx, cy + 0.08, cz));
  b.add(new THREE.BoxGeometry(8.2, 0.16, 6.2), plaster, new THREE.Matrix4().makeTranslation(cx, cy + 4.4, cz));
  b.add(new THREE.ConeGeometry(6.2, 2.6, 4).rotateY(Math.PI / 4).scale(1, 1, 0.78), roof, new THREE.Matrix4().makeTranslation(cx, cy + 5.7, cz));
  const windows = new THREE.MeshLambertMaterial({ color: "#3a3440", emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 0, transparent: true, opacity: 0.35 });
  for (const wx of [2.6]) b.add(new THREE.PlaneGeometry(1.5, 1.4), windows, new THREE.Matrix4().makeTranslation(cx + wx, cy + 1.9, cz + 3.09));
  // (the room's tables + chairs, the bar and the bottle shelves are in dressing.ts)
  const glow = new THREE.PointLight("#ffc46a", 1.6, 7); glow.position.set(cx, cy + 3.2, cz - 0.5); R.add(glow);
  const awning = lam("ghostAwning", () => ({ color: "#c83c34" }));
  b.add(new THREE.BoxGeometry(8.4, 0.08, 2.2).rotateX(-0.22), awning, new THREE.Matrix4().makeTranslation(cx, cy + 3.5, cz + 4.1));
  // ---- the spy's rowboat
  // the user's fishing boat (CC-BY, Pabooklas) when loaded; the blockout hull otherwise
  const boat: THREE.Object3D = ASSETS.props.boat ? ASSETS.props.boat.clone() : new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.6, 0.45, 1.7), lam("ghostBoat", () => ({ color: "#7a5a3e", side: THREE.DoubleSide })));
  boat.name = "ghostKeep"; R.add(boat);
  // ---- the ammo crate + the field telephone on it (F)
  // v7: a painted wooden ammo crate (planks, dark seams, rope grips, a stencil), not a bare grey box (v5 audit)
  const crate = lam("ghostCrateWood", () => ({ map: ctex("ghostCrateTex", 256, 128, (g) => { g.fillStyle = "#7a7a52"; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 4; i++) { g.fillStyle = ["#7e7e56", "#727248", "#84845a", "#76764c"][i]; g.fillRect(0, i * 32 + 2, 256, 28); }
    g.fillStyle = "#3a3a26"; for (let i = 0; i <= 4; i++) g.fillRect(0, i * 32 - 1, 256, 3); g.fillRect(0, 0, 6, 128); g.fillRect(250, 0, 6, 128);
    g.fillStyle = "#e8e2c8"; g.font = "bold 26px Arial"; g.textAlign = "center"; g.fillText("7,5 cm", 128, 74); }) }));
  b.add(new THREE.BoxGeometry(0.9, CRATE_H, 0.6), crate, new THREE.Matrix4().makeTranslation(CRATE[0], hAt(...CRATE) + CRATE_H / 2, CRATE[1]));
  const phone = new THREE.Group(), bake = lam("ghostBakelite", () => ({ color: "#3a3428" }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.2), lam("ghostPhoneBox", () => ({ color: "#5a5e44" }))); body.position.y = 0.08; phone.add(body);
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6).rotateZ(Math.PI / 2), bake); crank.position.set(0.17, 0.1, 0); phone.add(crank);
  const receiver = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.18, 4, 8).rotateZ(Math.PI / 2), bake); receiver.name = phone.name = "ghostKeep"; R.add(receiver);
  phone.position.set(CRATE[0] - 0.15, hAt(...CRATE) + CRATE_H, CRATE[1]); R.add(phone);
  // ---- the pontoon bridge at the crossing: a 4 m deck on boat pontoons, bank to bank
  const deck = lam("ghostDeck", () => ({ color: "#8a7a62" })), pont = lam("ghostPontoon", () => ({ color: "#55603e" }));
  for (const X of CROSSES) { // v10 (#67): three bridges
    b.add(new THREE.BoxGeometry(4, 0.18, RIVER_W + 4), deck, new THREE.Matrix4().makeTranslation(X, WATER_Y + 0.42, -RIVER_W / 2));
    for (let z = -RIVER_W + 2; z <= -2; z += 5) b.add(new THREE.BoxGeometry(5, 0.5, 2.2), pont, new THREE.Matrix4().makeTranslation(X, WATER_Y + 0.1, z)); }
  // ---- "the other half" (A, aerial): two trucks on the towpaths (stand-ins)
  dressGhost(R, b);
  const desk = [deskHalf(R, -1), deskHalf(R, 1)];
  const cord = new THREE.Mesh(new THREE.BufferGeometry(), CORD_M); cord.name = "ghostKeep"; cord.frustumCulled = false; R.add(cord);
  return { guns, desk, windows, shell, boat, phone, receiver, cord, root: R, pool: {} };
};

/** where the receiver is: on its cradle, in Hitler's hand (null: his card draws the handset, hold "phone"), or dropped and
 *  swinging on its cord */
/** v7 F (#41): the phone sits on his field table; the receiver rests on it, is in his hand (the card draws it; the 3D cord
 *  runs to his hand) from HEARS to DROP, then dangles off the table edge on its cord */
const PHONE_AT = (): [number, number, number] => [PA.TABLE[0] + 0.55, hAt(...PA.TABLE) + 0.8, PA.TABLE[1] - 0.25];
export const receiverAt = (f: number): [number, number, number, number] | null => {
  const [px, py, pz] = PHONE_AT();
  if (f < 1486) return [px - 0.02, py + 0.19, pz, 0];
  if (f < BEAT.DROP) return null;
  const g = f - BEAT.DROP, sw = 0.9 * Math.cos(g * 0.32) * Math.exp(-g / 26), L = 0.5;
  return [px + 0.35 + L * Math.sin(sw) * 0.4, py - 0.05 - L * Math.cos(sw) * Math.min(1, g / 5), pz + 0.45, sw];
};
let CORD_END: [number, number, number] | null = null;
export const setCordEnd = (v: [number, number, number] | null) => { CORD_END = v; };
const CORD_M = new THREE.MeshLambertMaterial({ color: "#2a2620" });
/** v10 (#68 "the phone is still disconnected"): a coiled cord (a helix round the sagging curve), thick enough to read */
const coil = (a: THREE.Vector3, m: THREE.Vector3, b: THREE.Vector3) => {
  const q = new THREE.QuadraticBezierCurve3(a, m, b), pts: THREE.Vector3[] = [], UP = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= 220; i++) { const t = i / 220, p = q.getPoint(t), T = q.getTangent(t), n1 = new THREE.Vector3().crossVectors(T, UP); if (n1.lengthSq() < 1e-6) n1.set(1, 0, 0); n1.normalize();
    const n2 = new THREE.Vector3().crossVectors(T, n1).normalize(), th = t * 28 * Math.PI * 2, r = 0.02 * Math.min(1, t * 10, (1 - t) * 10);
    pts.push(p.add(n1.multiplyScalar(Math.cos(th) * r)).add(n2.multiplyScalar(Math.sin(th) * r))); }
  return new THREE.CatmullRomCurve3(pts);
};
/** the cord: a sagging tube from the phone's side to the receiver (in his hand or dangling) */
const poseCord = (P: Props, f: number) => {
  const end = CORD_END ?? (() => { const r = receiverAt(f); return r ? [r[0], r[1], r[2]] as [number, number, number] : null; })();
  P.cord.visible = !!end && f >= 1440 && f < 1640; if (!P.cord.visible || !end) return;
  const [px, py, pz] = PHONE_AT(), a = new THREE.Vector3(px + 0.13, py + 0.08, pz), b = new THREE.Vector3(...end), m = a.clone().lerp(b, 0.5); m.y -= 0.12 + 0.25 * Math.min(1, a.distanceTo(b));
  P.cord.geometry.dispose(); P.cord.geometry = new THREE.TubeGeometry(coil(a, m, b), 420, 0.006, 5, false);
  if (CORD_END) { P.receiver.visible = true; P.receiver.position.set(CORD_END[0], CORD_END[1] + 0.04, CORD_END[2]); P.receiver.rotation.set(0, 0, Math.PI / 2 - 0.3); } // v10 #68: the 3D receiver IN his hand
};

/** per frame: guns swing; the shell rammed into the hero breech; the boat; the phone jumps when it rings; café lit at night */
let CUR_F = 0;
export const poseProps = (P: Props, f: number, night: boolean) => {
  CUR_F = f;
  P.guns.forEach((g, i) => { g.rotation.y = gunYaw(i, f); (g.userData.elev as THREE.Group).rotation.x = gunElev(i, f); });
  P.desk.forEach((g) => { g.rotation.z = g.userData.s * deskBreak(f); });
  const k = sm(f, BEAT.SHELL[0], BEAT.SHELL[1]), [sx, sy, sz] = barrelAt(HERO_GUN, f, 0.95 - 0.95 * k);
  P.shell.position.set(sx, sy, sz); P.shell.rotation.y = gunYaw(HERO_GUN, f); P.shell.visible = f >= BEAT.SHELL[0] - 12 && f < BEAT.SHELL[1] + 4;
  const [bx, by, bz] = boatAt(f); P.boat.position.set(bx, by - (ASSETS.props.boat ? 0.57 : 0) + (f < BEAT.BOAT[1] ? 0.04 * Math.sin(f * 0.5) : 0), bz); P.boat.rotation.x = f >= BEAT.BOAT[1] && f < BEAT.BOAT[1] + 10 ? 0.12 * Math.sin((f - BEAT.BOAT[1]) * 0.6) : 0;
  P.boat.visible = false; // v7 (#32): no boat; the spy runs out of the café
  const ring = f >= BEAT.RING[0] && f < BEAT.RING[1] ? Math.abs(Math.sin(f * 1.7)) * 0.05 : 0;
  { const [px, py, pz] = PHONE_AT(); P.phone.position.set(px, py + ring, pz); } P.phone.rotation.z = ring ? 0.12 * Math.sin(f * 2.3) : 0;
  const rc = receiverAt(f); P.phone.visible = true; P.receiver.visible = !!rc;
  if (rc) { P.receiver.position.set(rc[0], rc[1] + ring, rc[2]); P.receiver.rotation.z = rc[3]; }
  P.windows.emissiveIntensity = night ? 1.6 : 0;
};

/** cast.ts registers its handProps here (set.ts cannot import cast.ts: cast reads set's constants at load) */
type HandFn = (id: number, f: number, camPos: [number, number, number], right: [number, number, number]) => HandProp[];
let HAND: HandFn = () => [];
export const setHandProps = (fn: HandFn) => { HAND = fn; };
export const handPropsFn = () => HAND;
/** v4: pose the 3D hand props (cast.ts handProps) from a pool of clones of the user's models; spare clones hidden */
const ZP = new THREE.Vector3(0, 0, 1), DV = new THREE.Vector3();
export const poseHandProps = (P: Props, list: HandProp[]) => {
  const used: Record<string, number> = {};
  for (const h of list) {
    const src = (ASSETS.props as Record<string, THREE.Object3D | undefined>)[h.kind]; if (!src) continue;
    const pool = (P.pool[h.kind] ??= []), i = (used[h.kind] = (used[h.kind] ?? 0) + 1) - 1;
    if (!pool[i]) { const c = src.clone() as THREE.Group; c.name = "ghostKeep"; c.traverse((o) => { o.frustumCulled = false; }); P.root.add(c); pool.push(c); }
    const g = pool[i]; g.visible = true; g.position.set(...h.at); DV.set(...h.dir).normalize();
    if (h.up) { const X = new THREE.Vector3(...h.up).cross(DV).normalize(), Y = DV.clone().cross(X); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, DV)); }
    else g.quaternion.setFromUnitVectors(ZP, DV);
  }
  for (const [k, pool] of Object.entries(P.pool)) pool.forEach((g, i) => { if (i >= (used[k] ?? 0)) g.visible = false; });
  poseCord(P, CUR_F);
};
