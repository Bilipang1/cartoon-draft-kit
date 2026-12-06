// Pudding s12 (2026-11-11): scene 1 + scene 2 up to "out of pudding" (f0-386) on the VO, rebuilt on the user's notes on r3:
// - aisle (0-154): no timelapse. Revert to the first trial (sceneA: he works the pudding shelf of aisle 7 into his cart). Already
//   inside the store, the lens backs ahead of him (front), then slowly moves to the side to show the stocked shelf while he rakes
//   every pack into the cart; bare boards on "shelf". He keeps the last pack, turns side-on, the lens zooms in on it in his hands.
// - counter (154-259): 8 f match dissolve on the held pack (the transitional object): the same hands set it on lane 4's belt
//   (side profile close-up), she scans the line cup after cup without stopping, the lens never holds: it pulls back, cranes round
//   to her for her line, then pushes back onto him low on "pudding problem": evil face + red veins + glow (ref 18 prisoner aura)
//   with a giant pudding pile behind him.
// - day2 (259-294): the next day he enters through the doors again, lens backing ahead of him (front).
// - pov (294-319): "and the next": the lens moves into the cashier's eyes (first-person sway) and watches him come in again, night.
// - sign (319-386): "until every store in town is out of pudding": the manager slowly flips the door sign to SOLD OUT.
import * as THREE from "three";
import type { View, Shot, StoryDef } from "./World";
import { STORE_POOLS } from "./World";
import { GUY, CASHIER, MANAGER, SALESMAN, DRIVER, volunteer, ArmPose, Pen, armRig, bodyFront, INK, LIMB } from "./toon";
import { makeDriveCar, makeDriveTruck, DRIVER_K } from "./drive";
import { PAINTS } from "./env";
import { NOINK } from "../../engine/ink";
import { MGR_TOP, makeTrailer } from "./town";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { put, putSide, gait, turnTo, smooth, clamp01, lerp, easeOut, backOut, take, toCard, Stage, CamInfo, FPS } from "./cast";
import type { FxPlace } from "./cast";
import { fittedCopy, Env } from "./env";
import { XYZ, F, ss, L3, G, A, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R, tuck, reachTo, across, catchL, yOf, makePack } from "./hook";
import { MENACE_L, MENACE_R, ONE_UP, SWEEP, PALM_UP, LAUGH_BELLY } from "../../engine/arms";
import { PackSet, heapSlots } from "./packs";
import { visemeAt } from "./mouth";
import { keys, blend } from "./story";
import { DYN } from "./town";
import { S4_TAKES, s4Props } from "./s4";

export const FULL_FRAMES = 1888; // s4 (2026-11-11): on to the end (last word ends f1875 + 12 f); was 911 // s3 (2026-11-11): the clip runs on to "by lunch" (s3b: 905 cut "lunch," mid-word; it ends at 30.34 s = f910.2, "until" starts f912)
type V2 = [number, number];
type Cam = { p: XYZ; l: XYZ; fov: number };
const dirTo = (a: XYZ | V2, b: XYZ | V2): V2 => { const ax = a[0], az = a.length === 3 ? a[2] : a[1], bx = b[0], bz = b.length === 3 ? (b as XYZ)[2] : b[1]; const dx = bx - ax, dz = bz - az, m = Math.hypot(dx, dz) || 1; return [dx / m, dz / m]; };
const camK = (K: [number, XYZ, XYZ, number][]) => keys(K.map(([f, p, l, fov]) => ({ f, p, l, fov })));
const add = (a: XYZ, b: XYZ, k = 1): XYZ => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ===================================================================================================================
// the hero pack (the transitional object): the last pack of the scoop, caught in his hand; held at the profile hold of
// bodySide (hand = shoulder + (0.42 - 0.2 u, 0.42 - 1.97 u) HH, HH ~ 0.55 m: forward 0.24 - 0.11 u m, height F + 0.94 + 1.08 u m)
// ===================================================================================================================
const HS = 1.3, HMID = 0.052, BEHIND = 0.08; // BEHIND: the pack sits just behind his card plane so the drawn hands read over it
const U_UP = 0.22, U_END = (1.052 + HMID - F - 0.94) / 1.08; // shown at the shoulder; lowered until it sits on the belt
const H_GRAB = 96, H_CHEST = 110, LOW0 = 148, LOW1 = 166;
const uOf = (f: number) => (f < LOW0 ? U_UP : lerp(U_UP, U_END, ss((f - LOW0) / (LOW1 - LOW0))));
/** pack origin in a body frame (me on the floor, fwd = facing) for hold height u */
const holdAt = (me: XYZ, fwd: V2, u: number): XYZ => { const d = 0.24 - 0.11 * u; return [me[0] + fwd[0] * d, F + 0.94 + 1.08 * u - HMID, me[2] + fwd[1] * d]; };
/** the held pack, pushed away from the profile lens (its side vector) by k * BEHIND */
const heldAt = (me: XYZ, fwd: V2, u: number, side: V2, k = 1): XYZ => { const h = holdAt(me, fwd, u); return [h[0] - side[0] * BEHIND * k, h[1], h[2] - side[1] * BEHIND * k]; };
/** the profile lens: on his left side, 1.58 m from the pack, zooming in on it (identical in the aisle and at the counter) */
const PROF_D = 1.58;
const profFov = (f: number) => (f < 140 ? 38 : f < 152 ? lerp(38, 27, ss((f - 140) / 12)) : f < 162 ? 27 : lerp(27, 32, ss((f - 162) / 12))); // fov 27 at 1.58 m = 0.43 m wide: the pack + both hands
const profCam = (f: number, me: XYZ, fwd: V2, side: V2): Cam => {
  const c = add(holdAt(me, fwd, uOf(f)), [0, HMID, 0]), lift = 0.26 * (1 - ss((f - 140) / 12));
  return { p: [c[0] + side[0] * PROF_D, c[1] + 0.26, c[2] + side[1] * PROF_D], l: [c[0] - fwd[0] * 0.05 * lift, c[1] + lift, c[2] - fwd[1] * 0.05 * lift], fov: profFov(f) };
};

// ===================================================================================================================
// AISLE (0-154): aisle 7, the pudding boards are gondola 3.6's -x face (edge x 3.0), z -21..-17, levels F+.68/1.04/1.4.
// s12 r2 (user: "put the pudding all at once and then hold the last one at his hand"; r1's 7 rakes were overdone): he pushes
// the cart in tight to the shelf, turns to it, spreads both arms on the boards ("every"), ONE scoop ("single cup"): every
// pack slides to the board edge over the cart and pours in; the last one zips along the middle board into his open hand.
// He lifts it to his chest ("chocolate pudding"), bare boards ("on the shelf"), turns back toward the cart and the lens
// dollies down the aisle to his left side for the profile zoom.
// ===================================================================================================================
const GX = 2.42, VW = 0.052, STOP = 50, Z_IN = -15.45;
const gz = (f: number) => (f <= 36 ? Z_IN - VW * f : f <= STOP ? Z_IN - VW * 36 - VW * ((f - 36) - (f - 36) ** 2 / (2 * (STOP - 36))) : Z_IN - VW * 36 - (VW * (STOP - 36)) / 2);
const ZS = gz(STOP), CART_DZ = -0.72;
const cartAt = (f: number): XYZ => [GX, F, gz(Math.min(f, STOP)) + CART_DZ];
const STEP0 = 52, STEP1 = 62, SPOT: XYZ = [2.66, F, ZS + 0.02]; // a half step to the shelf, beside the cart's back corner
const guyAt = (f: number): XYZ => (f < STEP0 ? [GX, F, gz(f)] : L3([GX, F, ZS], SPOT, ss((f - STEP0) / (STEP1 - STEP0))));
const PROF_FWD: V2 = [0, -1], PROF_SIDE: V2 = [-1, 0]; // profile: facing the cart (-z), the lens on his left (-x, the aisle)
const T_TURN = 120, T_TURN1 = 132;
// heading: card style, he plays to the lens (the shelf at his side, never his back to us): down the aisle -> toward R34 ->
// down the aisle again for the profile (the lens on his left)
const SIDE_A = 146; // front card -> profile card (the lens is side-on)
const frontCam = (f: number): Cam => { const z = gz(Math.min(f, STOP)), u = smooth(f / STOP); return { p: [GX - lerp(1.15, 0.7, u), lerp(1.25, 1.42, u), z - lerp(3.7, 3.0, u)], l: [GX + 0.1, 1.05, z], fov: 50 }; };
const R34: Cam = { p: [0.85, 2.05, -19.9], l: [2.7, 1.12, -18.2], fov: 50 }; // front-left 3/4 from the aisle side: the stocked boards run in from the left, the cart beside him
const R34B: Cam = { p: [1.0, 1.95, -19.5], l: [2.74, 1.15, -18.0], fov: 48 };
const FACE34 = dirTo(SPOT, R34.p);
const headA = (f: number): V2 => (f < STEP0 ? [0, -1] : f < T_TURN ? turnTo([0, -1], FACE34, (f - STEP0) / (STEP1 - STEP0)) : turnTo(FACE34, PROF_FWD, (f - T_TURN) / (T_TURN1 - T_TURN)));
const camAisle = (f: number): Cam => {
  if (f <= STOP) return frontCam(f);
  if (f <= 84) { const a = frontCam(STOP), u = ss((f - STOP) / 34); return { p: L3(a.p, R34.p, u), l: L3(a.l, R34.l, u), fov: lerp(a.fov, R34.fov, u) }; } // slowly to the side: the shelf opens up
  if (f <= 118) { const u = smooth((f - 84) / 34); return { p: L3(R34.p, R34B.p, u), l: L3(R34.l, R34B.l, u), fov: lerp(R34.fov, R34B.fov, u) }; } // creep through the pour
  if (f >= 138) return profCam(f, SPOT, PROF_FWD, PROF_SIDE);
  const b = profCam(f, SPOT, PROF_FWD, PROF_SIDE), u = ss((f - 118) / 20); return { p: L3(R34B.p, b.p, u), l: L3(R34B.l, b.l, u), fov: lerp(R34B.fov, b.fov, u) }; // dolly down the aisle to his left side
};
// the packs: 3 boards x 20; the hero is the far middle-board pack (the last to arrive), caught instead of poured
const LV = [F + 0.68, F + 1.04, F + 1.4];
const DROP_Z = cartAt(STOP)[2], EDGE_X = 3.0;
const SCOOP0 = 74, SCOOP1 = 86, DMAX = 2.6;
type Pack = { p0: XYZ; lv: number; ta: number; slot: number };
const PACKS: Pack[] = [];
const NPB = 15; // packs per board (r2: 20 a board heaped a 1.3 m tower over him)
LV.forEach((y, lv) => { for (let k = 0; k < NPB; k++) PACKS.push({ p0: [3.15, y + 0.002, -20.85 + k * 0.26], lv, ta: 0, slot: 0 }); });
const HERO_I = NPB; // middle board, far end
const CATCH: XYZ = [EDGE_X, LV[1] + 0.002, SPOT[2] - 0.45];
PACKS.forEach((p) => (p.ta = SCOOP0 + 5 + Math.round((13 * Math.abs(p.p0[2] - DROP_Z)) / DMAX) + p.lv));
PACKS[HERO_I].ta = H_GRAB;
/** cart heap: the basket floor (2 x 4 packs a layer), then smaller layers over the rim */
const cartHeap = (b: XYZ, n: number) => {
  const out: { at: XYZ; rot: XYZ }[] = [], h = (i: number) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
  for (let L = 0; out.length < n; L++) {
    const nz = L < 5 ? 4 : L < 7 ? 3 : L < 8 ? 2 : 1, nx = L < 8 ? 2 : 1;
    for (let j = 0; j < nx * nz && out.length < n; j++) { const k = out.length, cx = nx === 2 ? ((j % 2) - 0.5) * 0.2 : 0, cz = (Math.floor(j / nx) - (nz - 1) / 2) * 0.2;
      out.push({ at: [b[0] + cx + (h(k) - 0.5) * 0.04, b[1] + L * 0.085, b[2] + cz + (h(k + 50) - 0.5) * 0.04], rot: [(h(k + 7) - 0.5) * 0.3, (h(k + 9) - 0.5) * 1.2, (h(k + 11) - 0.5) * 0.3] }); }
  }
  return out;
};
const BASKET: XYZ = [cartAt(STOP)[0], F + 0.46, cartAt(STOP)[2] - 0.04];
const RAKED = PACKS.filter((_, i) => i !== HERO_I), SLOTS = cartHeap(BASKET, RAKED.length);
[...RAKED].sort((a, b) => a.ta - b.ta || a.p0[1] - b.p0[1]).forEach((p, i) => (p.slot = i));
/** the scoop: every pack slides (accelerating) along its board to the edge over the cart, then pours off into its heap slot */
const edgeOf = (p: Pack): XYZ => [EDGE_X, p.p0[1], DROP_Z + Math.max(-0.2, Math.min(0.2, p.p0[2] - DROP_Z))];
const packAisle = (p: Pack, f: number): { at: XYZ; rot: XYZ } => {
  if (f <= SCOOP0) return { at: p.p0, rot: [0, 0, 0] };
  const e = edgeOf(p);
  if (f < p.ta) { const u = (f - SCOOP0) / (p.ta - SCOOP0); return { at: L3(p.p0, e, u * u), rot: [0, 0, 0] }; }
  const sl = SLOTS[p.slot], T = 9 + (p.slot % 3), g = f - p.ta, sp: XYZ = [((p.slot * 7) % 5) - 2, ((p.slot * 3) % 7) - 3, ((p.slot * 5) % 4) - 1.5];
  if (g < T) { const vy = (sl.at[1] - e[1]) / T + 0.5 * G * T; return { at: [lerp(e[0], sl.at[0], g / T), e[1] + vy * g - 0.5 * G * g * g, lerp(e[2], sl.at[2], g / T)], rot: [sp[0] * 0.09 * g, sp[1] * 0.07 * g, sp[2] * 0.08 * g] }; }
  const hh = g - T, hop = 0.035 * Math.abs(Math.sin((Math.PI * hh) / 5)) * Math.exp(-hh / 4), k = smooth(hh / 6);
  return { at: [sl.at[0], sl.at[1] + hop, sl.at[2]], rot: [lerp(sp[0] * 0.09 * T, sl.rot[0], k), lerp(sp[1] * 0.07 * T, sl.rot[1], k), lerp(sp[2] * 0.08 * T, sl.rot[2], k)] };
};
/** the hero: zips along the middle board into his open hand, a small recoil, lifted to his chest, held through the turn */
const heroAisle = (f: number): { at: XYZ; rot: XYZ } => {
  const p0 = PACKS[HERO_I].p0;
  if (f <= SCOOP0) return { at: p0, rot: [0, 0, 0] };
  if (f < H_GRAB) { const u = (f - SCOOP0) / (H_GRAB - SCOOP0); return { at: L3(p0, CATCH, u * u), rot: [0, 0, 0] }; }
  const fwd = headA(f), yaw = Math.atan2(fwd[0], fwd[1]), chest = holdAt(SPOT, fwd, U_UP);
  if (f < H_CHEST) { const u = ss((f - H_GRAB - 2) / (H_CHEST - H_GRAB - 2)), kick = 0.03 * Math.sin(Math.min(1, (f - H_GRAB) / 4) * Math.PI); // the catch carries it 3 cm on, then the lift
    return { at: [lerp(CATCH[0], chest[0], u), lerp(CATCH[1], chest[1], u) + 0.06 * Math.sin(Math.PI * u), lerp(CATCH[2] + kick, chest[2], u)], rot: [0, yaw * u, 0] }; }
  return { at: heldAt(SPOT, fwd, uOf(f), PROF_SIDE, ss((f - 134) / 12)), rot: [0, yaw, 0] };
};

// ===================================================================================================================
// COUNTER (150-263): lane 4 (counter x -2.45..-1.55, z -8.4..-5.2, belt top 1.052, scanner plate z -4.75..-4.3; s12 r2: the
// lane-4 register stand moved past the scanner so she stands AT it). s12 r2 (user: "the cashier scanning has super high
// glitches with hands"): r1 stood her 1.2 m from the scanner (the stick arm stretched), overlapped 13 f scans every 8 f (the
// hand jumped between packs) and craned the lens through her (the scan arm swapped sides). Now: one closed 18 f loop (down
// to the pack, carry over the glass, let go, back up), one arm, hand targets on the camera ray (the hand sits ON the pack),
// and every counter lens keeps the scanner on her screen-right.
// ===================================================================================================================
const ME_C: XYZ = [-2.5, F, -7.45], C_FWD: V2 = [1, 0], C_SIDE: V2 = [0, -1];
const CA: XYZ = [-1.5, F, -4.7]; // centred on the glass, 5 cm behind the counter edge
const BELT_X = -2.0, BELT_Y = 1.052, BV = 0.25 / 18, SC0 = 164, SCN = 18, N_SCAN = 4; // a pack reaches her every 18 f
const PICK: XYZ = [BELT_X, BELT_Y, -5.08], OVER: XYZ = [-1.98, 1.03, -4.55], LETGO: XYZ = [-1.98, 1.0, -4.4]; // belt end -> the glass -> past it
const BAG = heapSlots([-2.02, 0.79, -4.02], 12, 9).map((s, i) => ({ ...s, at: [s.at[0] + ((i % 4) - 1.5) * 0.06, s.at[1], s.at[2]] as XYZ }));
const NB = 9, HERO_K = NB; // belt packs 0..8 already on the belt (time skip), the hero is set down behind them
const arriveOf = (k: number) => SC0 + SCN * k + 4; // pack k reaches PICK (the hand closes on it)
const SCANS = Array.from({ length: N_SCAN }, (_, k) => SC0 + SCN * k);
export const BEEPS = SCANS.map((s) => s + 8); // over the glass
const hop = (h: number) => 0.035 * Math.abs(Math.sin((Math.PI * h) / 5)) * Math.exp(-h / 4);
const flyTo = (a: XYZ, b: XYZ, T: number, g: number, lift = 0): XYZ => { const vy = (b[1] - a[1]) / T + 0.5 * G * T + lift; return [lerp(a[0], b[0], g / T), a[1] + vy * g - 0.5 * G * g * g, lerp(a[2], b[2], g / T)]; };
const spinR = (i: number, g: number): XYZ => [(((i * 7) % 5) - 2) * 0.09 * g, (((i * 3) % 7) - 3) * 0.07 * g, (((i * 5) % 4) - 1.5) * 0.08 * g];
/** the carry, g = f - scan start in 4..12: PICK -> OVER (a small lift) -> LETGO */
const carryAt = (g: number): XYZ => { const u = smooth((g - 4) / 8); return u < 0.6 ? L3(PICK, OVER, u / 0.6) : L3(OVER, LETGO, (u - 0.6) / 0.4); };
const lift = (g: number) => 0.05 * Math.sin(Math.PI * clamp01((g - 4) / 8));
/** belt pack k (HERO_K = the hero once it is set down) */
const beltPack = (k: number, f: number): { at: XYZ; rot: XYZ } => {
  const rot: XYZ = [0, Math.PI / 2 + 0.13 * ((k * 5) % 3 - 1), 0];
  if (k < N_SCAN && f >= arriveOf(k)) { // in her hand, then off to the bag
    const g = f - SCANS[k];
    if (g < 12) { const c = carryAt(g); return { at: [c[0], c[1] + lift(g), c[2]], rot: [rot[0], rot[1] + 0.4 * smooth((g - 4) / 8), 0] }; }
    const bs = BAG[k], gg = g - 12, Tt = 7;
    if (gg < Tt) return { at: flyTo(LETGO, bs.at, Tt, gg, 0.01), rot: spinR(k + 3, gg) };
    return { at: [bs.at[0], bs.at[1] + hop(gg - Tt), bs.at[2]], rot: bs.rot };
  }
  const queue = PICK[2] - 0.25 * Math.max(0, k - N_SCAN); // unscanned packs bank up at the belt end
  const z = k === HERO_K ? Math.min(queue - 0.39, ME_C[2] + BV * (f - LOW1)) : Math.min(queue, PICK[2] - BV * (arriveOf(k) - f));
  const x = k === HERO_K ? lerp(heldAt(ME_C, C_FWD, U_END, C_SIDE)[0], BELT_X, smooth((f - LOW1) / 12)) : BELT_X;
  return { at: [x, BELT_Y + (k === HERO_K ? hop(f - LOW1) : 0), z], rot };
};
const heroCounter = (f: number): { at: XYZ; rot: XYZ } => (f < LOW1 ? { at: heldAt(ME_C, C_FWD, uOf(f), C_SIDE), rot: [0, Math.PI / 2, 0] } : beltPack(HERO_K, f));
/** her scan hand (world point, before the camera-ray projection): one closed loop per scan, at rest after the last */
const READY: XYZ = [PICK[0] + 0.04, PICK[1] + 0.2, PICK[2] + 0.06], GRIP = 0.1;
const REST_P: XYZ = [CA[0] - 0.12, F + 0.9, CA[2] + 0.1];
const scanHand = (f: number): { q: XYZ; hold: ArmPose["hold"] } => {
  const g0 = f - SC0, k = Math.floor(g0 / SCN);
  if (g0 < 0) return { q: READY, hold: "open" };
  if (k >= N_SCAN) return { q: L3(READY, REST_P, ss((g0 - N_SCAN * SCN) / 10)), hold: "open" };
  const g = g0 - k * SCN, top: XYZ = [PICK[0], PICK[1] + GRIP, PICK[2]];
  if (g < 4) return { q: L3(READY, top, smooth(g / 4)), hold: "open" }; // down onto the arriving pack
  if (g < 12) { const c = carryAt(g); return { q: [c[0], c[1] + GRIP + lift(g), c[2]], hold: "grab" }; } // across the glass
  const d: XYZ = [LETGO[0], LETGO[1] + GRIP, LETGO[2]], u = smooth((g - 12) / 6); // let go, back up to the belt end
  return { q: [lerp(d[0], READY[0], u), lerp(d[1], READY[1], u) + 0.06 * Math.sin(Math.PI * u), lerp(d[2], READY[2], u)], hold: "open" };
};
/** a world point slid along the camera ray onto a card's plane (the card faces the lens): the hand draws exactly over q */
const onCard = (cam: CamInfo, me: XYZ, q: XYZ): XYZ => {
  const c = cam.pos, nx = me[0] - c.x, nz = me[2] - c.z, nl = Math.hypot(nx, nz) || 1, ux = nx / nl, uz = nz / nl;
  const k = nl / Math.max(0.05, (q[0] - c.x) * ux + (q[2] - c.z) * uz);
  return [c.x + (q[0] - c.x) * k, c.y + (q[1] - c.y) * k, c.z + (q[2] - c.z) * k];
};
// the giant pile behind him (seen from the low evil lens), and the carts it came in
const PILE: XYZ = [-3.4, F, -10.8], PILE_R = 1.4, PILE_H = 3.0; // clear of the gondola end caps (z -12.3) and the lens path
const PILE_SLOTS: { at: XYZ; rot: XYZ }[] = (() => {
  const out: { at: XYZ; rot: XYZ }[] = [], hh = (i: number) => { const v = Math.sin(i * 57.3 + 9.1) * 43758.5453; return v - Math.floor(v); };
  const NL = Math.round(PILE_H / 0.08);
  for (let L = 0; L < NL; L++) {
    const r = PILE_R * (1 - L / NL), r0 = Math.max(0, r - 0.4);
    for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) {
      const x = (i + (j % 2) * 0.5 + (L % 2) * 0.25) * 0.2, z = j * 0.18, d = Math.hypot(x, z);
      if (d > r || d < r0) continue; const n = out.length;
      out.push({ at: [PILE[0] + x + (hh(n) - 0.5) * 0.07, F + L * 0.08, PILE[2] + z + (hh(n + 3) - 0.5) * 0.07], rot: [(hh(n + 5) - 0.5) * 0.7, hh(n + 7) * 6.28, (hh(n + 9) - 0.5) * 0.7] });
    }
  }
  return out;
})();
const PILE_CARTS: [number, number, number][] = [[-5.15, -9.3, 0.5], [-5.0, -11.7, -0.7], [-1.45, -11.6, 1.1]];
const EVIL0 = 226; /* r7 (user: "turn the camera from the - think you.. words since I want to show the evil scene a little longer"): the lens lands on him at 226; was 240 ("pudding") */
const camCounter = (() => {
  // one Catmull-Rom path, never still: the profile close rises over him and glides down the belt with the packs (the scans),
  // swings round to the front of her across the counter for her line, then whips round low onto him. Every key until 236
  // looks at her from the customer side (scanner on her screen-right, so the scan arm never swaps).
  const P0 = profCam(152, ME_C, C_FWD, C_SIDE);
  const K = camK([[152, P0.p, P0.l, P0.fov], [170, [-2.0, 2.1, -7.9], [-1.7, 1.15, -5.6], 46], [190, [-3.0, 1.62, -5.9], [-1.5, 1.35, -4.75], 48], /* r5 (user: zoomed in): was 42 */ /* r7: 196 -> 190 */
    [214, [-3.55, 1.55, -5.0], [-1.5, 1.45, -4.72], 44], /* r5: was 36 */ /* r7: her front by "Sir, I", the whip on "think you" (was 236) */ [226, [-2.68, 0.85, -4.55], [-2.58, 1.75, -7.6], 52], /* r6: whip 236-248 (was 245) */ /* r7: whip 214-226 */ [244, [-2.67, 0.8, -4.75], [-2.58, 1.77, -7.6], 50], [262, [-2.66, 0.74, -4.95], [-2.58, 1.8, -7.6], 48]]); // low and wide: the pile towers over him
  const HIM_L: XYZ = [-2.58, 1.75, -7.6];
  return (f: number): Cam => {
    if (f <= 152) return profCam(f, ME_C, C_FWD, C_SIDE);
    /* r6 verifier: the a->b blend started + ended at zero speed (hitches at 237 / 248); the spline carries the whip 236-248 */
    return K(f);
  };
})();

// ===================================================================================================================
// DAY 2 (255-294) and POV (290-319): through the front doors (left leaf x 2..6 slides open)
// ===================================================================================================================
const DX = 4.0, V2D = 0.058;
const zDay2 = (f: number) => 1.6 - V2D * (f - 255);
const zPov = (f: number) => 1.5 - V2D * (f - 292);
const door2 = (f: number) => ss((f - 251) / 10), doorP = (f: number) => ss((f - 289) / 10);
const camDay2 = (f: number): Cam => { const z = zDay2(f), u = smooth((f - 255) / 40); return { p: [DX - lerp(1.2, 0.55, u), lerp(1.2, 1.4, u), z - lerp(3.8, 3.0, u)], l: [DX + 0.05, 1.05, z], fov: 50 }; };
const EYE: XYZ = [-1.12, 1.62, -5.3] /* the night POV: she stands by the lane-3 side, clear of the moved register */, SCAN_LOOK: XYZ = [-1.9, 0.9, -4.4]; // her eyes; her scanner + bagging end below them
const camPov = (f: number): Cam => {
  const him: XYZ = [DX, 1.15, zPov(f)];
  void him;
  const g = f - 295, sway: XYZ = [0.012 * Math.sin(g * 0.19), 0.01 * Math.sin(g * 0.31 + 1) - 0.03 * (1 - ss(g / 14)), 0.008 * Math.sin(g * 0.13)]; // first person: breath, head sway, the head lifts
  const lag: XYZ = [DX, 1.15, zPov(f - 4)], u = ss(g / 26); /* r6: 608 px/f head lift; the take is 25 f */ // r2: a 9 f lift read as a cut (render_qa pops) // her eyes come up off the scanner and find him, trailing him a beat
  return { p: add(EYE, sway), l: [lerp(SCAN_LOOK[0], lag[0] + 0.05 * Math.sin(g * 0.23), u), lerp(SCAN_LOOK[1], lag[1] + 0.03 * Math.sin(g * 0.17), u), lerp(SCAN_LOOK[2], lag[2], u)], fov: 46 };
};

// ===================================================================================================================
// SIGN (315-386): the hanging door sign on the left leaf, flipped to SOLD OUT by the manager, seen from the sidewalk
// ===================================================================================================================
const HOOK_P: XYZ = [DX, 2.08, -0.21], STR = 0.44, SIGN_W = 0.6, SIGN_H = 0.38; // board centre = hook - string - half height
const SIGN_C: XYZ = [HOOK_P[0], HOOK_P[1] - STR - SIGN_H / 2, HOOK_P[2]];
const FLIP0 = 344, FLIP1 = 372, REL = 374;
const signYaw = (f: number) => (f < FLIP0 ? 0 : f < FLIP1 ? Math.PI * ss((f - FLIP0) / (FLIP1 - FLIP0)) : Math.PI + 0.22 * Math.exp(-(f - FLIP1) / 7) * Math.sin((f - FLIP1) * 0.55));
const signSwing = (f: number) => (f < 338 ? 0 : f < FLIP0 ? 0.05 * smooth((f - 338) / 6) : f < REL ? 0.05 : 0.05 * Math.exp(-(f - REL) / 6) * Math.cos((f - REL) * 0.45)); // tipped up a little in his hand, swings back down
const MGR_PATH: [number, number, number][] = [[319, 0.9, -1.55], [340, DX + 0.05, -0.62]];
const mgrAt = (f: number): XYZ => { const [a, b] = MGR_PATH, u = smooth((f - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), F, lerp(a[2], b[2], u)]; };
const camSign = camK([[315, [9.6, 1.75, 8.6], [4.7, 1.95, -0.3], 52], [348, [5.9, 1.55, 3.7], [4.05, 1.5, -0.3], 44], [386, [4.18, 1.5, 2.05], [4.0, 1.48, -0.3], 38]]);

// ===================================================================================================================
// store life: the other cashiers + shoppers looping the front cross aisle (scene1.ts r2)
// ===================================================================================================================
const OTHER_CA: XYZ[] = [[-9.18, F, -5.4], [-5.18, F, -5.4]];
const SHOP = [{ a: [-12.2, -12.0], b: [-12.0, -3.4], c: [-11.2, -12.0], T: 150, o: 0 }, { a: [5.4, -12.0], b: [7.5, -3.0], c: [9.0, -12.0], T: 170, o: 60 }, { a: [12.6, -12.0], b: [14.0, -2.8], c: [16.2, -12.0], T: 190, o: 110 }];
const extras = (f: number, cam: CamInfo, out: Stage, t: number) => {
  OTHER_CA.forEach((p, k) => put(out, cam, t, { ...CASHIER, hair: k ? "#2e2119" : "#c9a050", backHair: k ? "#2e2119" : "#c9a050" }, "ca" + k, 20 + k, p[0], p[1], p[2], { expr: "smile", arms: { l: REST_L, r: REST_R } }, [-0.6, 0.8]));
  SHOP.forEach((s, k) => {
    const u = ((((f + s.o) % s.T) + s.T) % s.T) / s.T, seg = u < 0.4 ? 0 : u < 0.8 ? 1 : 2, v = seg === 0 ? u / 0.4 : seg === 1 ? (u - 0.4) / 0.4 : (u - 0.8) / 0.2;
    const P = [s.a, s.b, s.c, s.a][seg], Q = [s.a, s.b, s.c, s.a][seg + 1], x = lerp(P[0], Q[0], v), z = lerp(P[1], Q[1], v), d = dirTo([P[0], 0, P[1]], [Q[0], 0, Q[1]]);
    put(out, cam, t, volunteer(k + 1), "shop" + k, 30 + k, x, F, z, { expr: "neutral", mode: "stroll", phase: (f / 14 + k * 0.3) % 1, stride: 1, arms: { l: REST_L, r: REST_R } }, d);
  });
};

// ===================================================================================================================
// stages
// ===================================================================================================================
const handOn = (cam: CamInfo, me: XYZ, q: XYZ, hold: ArmPose["hold"], len = 1.0): ArmPose => ({ abs: true, e: [0, 0], h: toCard(cam, me, q), hold, front: true, len });
const heroHands = (cam: CamInfo, me: XYZ, pk: XYZ): { l: ArmPose; r: ArmPose } => { // both hands on the hero's flanks (in his card plane)
  const rv = cam.right, hw = 0.1 * HS, y = pk[1] + HMID;
  return { l: handOn(cam, me, [pk[0] - rv.x * hw, y, pk[2] - rv.z * hw], "grab", 0.9), r: handOn(cam, me, [pk[0] + rv.x * hw, y, pk[2] + rv.z * hw], "grab", 0.9) };
};
const sideMirror = (cam: CamInfo, fwd: V2) => fwd[0] * cam.right.x + fwd[1] * cam.right.z < 0; // bodySide faces screen right; mirror = he faces screen left

// hands in card space: armRig rest points (= where REST_L / REST_R put the hand), so a rest -> world-target blend never pops
const RIG_G = armRig(GUY, 2); // put() seeds card i=1 with seedOf(1) = 2
const restAbs = (side: -1 | 1): [number, number] => { const s = RIG_G.S(side); return [s[0] + side * 0.36 * RIG_G.HH, s[1] + 0.86 * RIG_G.HH]; };
const absA = (h: [number, number], hold: ArmPose["hold"], len = 1.0): ArmPose => ({ abs: true, e: [0, 0], h, hold, front: true, len });
const mixP = (a: [number, number], b: [number, number], u: number): [number, number] => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// the scoop: the far hand (screen-left in R34) spreads toward the cart end, the near hand toward the shelf's near end
const FAR_SPREAD: XYZ = [EDGE_X + 0.02, F + 1.16, SPOT[2] - 0.62], NEAR_SPREAD: XYZ = [EDGE_X + 0.02, F + 1.18, SPOT[2] + 0.42];
const FAR_SWEEP: XYZ = [EDGE_X - 0.06, F + 1.1, DROP_Z + 0.1], NEAR_SWEEP: XYZ = [EDGE_X - 0.06, F + 1.1, SPOT[2] - 0.32];
const CATCH_H: XYZ = [CATCH[0], CATCH[1] + 0.07, CATCH[2] + 0.12]; // open palm just past the catch point, facing the oncoming pack

const stageAisle = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, at = guyAt(f);
  extras(f, cam, out, t);
  if (f >= SIDE_A) { putSide(out, cam, t, GUY, "guy", 1, SPOT[0], F, SPOT[2], { mode: "stand", hold: "grab", up: uOf(f), expr: "grin", mirror: sideMirror(cam, PROF_FWD) }, []); return; }
  const walked = (g: number) => { const q = guyAt(Math.max(g, 0)); return g < STEP0 ? Z_IN - q[2] : Z_IN - ZS + Math.hypot(q[0] - GX, q[2] - ZS); };
  const gt = gait(walked, -1, f, "stroll", 0.05, 0.15);
  let l: ArmPose = REST_L, r: ArmPose = REST_R, crouch = 0;
  if (f < STOP + 3) { l = PUSH_L; r = PUSH_R; }
  else if (f < 64) { const u = smooth((f - STOP - 3) / 8); l = mixA(PUSH_L, REST_L, u); r = mixA(PUSH_R, REST_R, u); }
  else if (f < H_GRAB - 1) {
    const sp = ss((f - 64) / (SCOOP0 - 64)), sw = ss((f - SCOOP0) / (SCOOP1 - SCOOP0)), ca = ss((f - SCOOP1 - 1) / 7);
    const qa = L3(L3(FAR_SPREAD, FAR_SWEEP, sw), CATCH_H, ca), qb = L3(NEAR_SPREAD, NEAR_SWEEP, sw);
    l = absA(mixP(restAbs(-1), toCard(cam, at, qa), sp), "open");
    r = absA(mixP(mixP(restAbs(1), toCard(cam, at, qb), sp), restAbs(1), ss((f - SCOOP1) / 8)), f < SCOOP1 ? "open" : "fist");
    crouch = 0.08 * sp * (1 - 0.5 * ca);
  } else { // the catch, then both hands carry it up to his chest and hold it through the turn
    const hh = heroHands(cam, at, heroAisle(f).at), ua = ss((f - H_GRAB + 1) / 5), ub = ss((f - H_GRAB) / 9);
    l = absA(mixP(toCard(cam, at, CATCH_H), hh.l.h, ua), f < H_GRAB ? "open" : "grab", 0.9);
    r = absA(mixP(restAbs(1), hh.r.h, ub), ub > 0.7 ? "grab" : "open", 0.9);
    crouch = 0.04 * (1 - smooth((f - H_GRAB) / 8));
  }
  const walking = f < STOP + 2 || (f >= STEP0 && f < STEP1);
  put(out, cam, t, GUY, "guy", 1, at[0], at[1], at[2], { expr: f < 66 ? "smile_closed" : "grin", swaps: [66 / FPS], mode: walking ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l, r }, crouch }, headA(f));
};

const evilFx = (f: number): FxPlace[] => {
  const g = f - EVIL0; if (g < 0) return [];
  const q = Math.round(Math.min(1, g / 12) * 12) / 12, me = ME_C, out: FxPlace[] = [];
  const branches = (p: Pen, cx: number, cy: number, R: number, n: number, seed: number, col: string, w: number, prog: number) => {
    for (let b = 0; b < n; b++) {
      let a = (b / n) * Math.PI * 2 + 0.4 * Math.sin(b * 12.9 + seed), x = cx, y = cy; const pts: [number, number][] = [[x, y]];
      const steps = Math.max(1, Math.round(9 * prog));
      for (let s = 0; s < steps; s++) { a += 0.55 * Math.sin(b * 7.1 + s * 3.7 + seed); const L = (R / 9) * (0.7 + 0.6 * Math.abs(Math.sin(b * 3.3 + s))); x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]);
        if (s === 3 || s === 6) { const a2 = a + (s === 3 ? 0.9 : -0.8), x2 = x + Math.cos(a2) * L * 1.4, y2 = y + Math.sin(a2) * L * 1.4; p.line([[x, y], [x2, y2]], col, w * 0.6, false); } }
      p.line(pts, col, w, false);
    }
  };
  // red veins on the floor round his feet (ref 18 floor cracks)
  out.push({ key: "evil|floor|" + q, cw: 512, ch: 512, draw: (p) => { branches(p, 256, 256, 240, 11, 2, "rgba(255,40,70,0.22)", 12, q); branches(p, 256, 256, 240, 11, 2, "rgba(60,8,28,0.9)", 4, q); branches(p, 256, 256, 240, 11, 2, "#ff4a5e", 1.6, q); }, x: me[0], y: F + 0.012, z: me[2], w: 3.6, h: 3.6, flat: true });
  // the red glow and the veins radiating behind him (ref 18 wall veins), on the pile
  out.push({ key: "evil|glow", cw: 256, ch: 256, soft: true, draw: (p) => { for (let k = 10; k >= 1; k--) p.ell(128, 128, 12 * k, 12 * k, `rgba(255,${30 + 6 * k},${70 + 4 * k},0.09)`, 0); }, x: me[0], y: 1.45, z: me[2] - 0.6, w: 2.6 * (0.7 + 0.3 * Math.min(1, g / 8)), h: 3.0 * (0.7 + 0.3 * Math.min(1, g / 8)) });
  out.push({ key: "evil|veins|" + q, cw: 512, ch: 512, draw: (p) => { branches(p, 256, 256, 250, 9, 5, "rgba(255,40,70,0.2)", 11, q); branches(p, 256, 256, 250, 9, 5, "rgba(70,6,26,0.85)", 3.4, q); branches(p, 256, 256, 250, 9, 5, "#ff4a5e", 1.4, q); }, x: me[0], y: 1.6, z: me[2] - 1.0, w: 4.0, h: 4.0 });
  for (let k = 0; k < 8; k++) { const ph = ((g * 0.035 + k * 0.13) % 1); out.push({ key: "evil|chip", cw: 32, ch: 32, draw: (p) => p.poly([[4, 10], [26, 4], [28, 24], [8, 28]], "#5a2440", 2), x: me[0] + 1.1 * Math.sin(k * 2.4), y: F + 0.2 + 1.8 * ph, z: me[2] - 0.2 + 0.6 * Math.cos(k * 1.7), w: 0.06, h: 0.06 }); }
  return out;
};
const stageCounter = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, me = ME_C;
  extras(f, cam, out, t); out.fx.push(...evilFx(f));
  // him: side-on, setting the hero on the belt; then he watches her scan; then the evil take into the low lens
  if (f < 176) putSide(out, cam, t, GUY, "guy", 1, me[0], F, me[2], { mode: "stand", hold: "grab", up: f < LOW1 ? uOf(f) : U_END, expr: "grin", mirror: sideMirror(cam, C_FWD) }, []);
  else {
    const toLens = dirTo(me, cam.pos.toArray() as XYZ), pre = turnTo(C_FWD, toLens, 0.6 * smooth((f - 176) / 10)), dir = f < 224 ? pre : turnTo(pre, [-0.07, 1], (f - 224) / 8); /* r7: was 238 */ // plays 3/4 to the lens (r2 r1: watched her = his back to us)
    const k = smooth((f - EVIL0) / 8), arms = { l: mixA(REST_L, MENACE_L, k), r: mixA(REST_R, MENACE_R, k) };
    put(out, cam, t, GUY, "guy", 1, me[0], F, me[2], { expr: f < EVIL0 ? "grin" : "evil", swaps: [EVIL0 / FPS], arms, crouch: 0.07 * k, tilt: 2.5 * k * Math.sin(t * 2.2), look: f >= EVIL0 ? 0 : undefined }, f < 238 ? dir : turnTo(dir, toLens, 0.5 * smooth((f - 232) / 6))); /* r7: was 246 */
  }
  // her: one scan loop on her screen-right arm, the hand drawn on the camera ray to the pack; glances up at the pile ("goes,")
  const sc = scanHand(f), ha = { l: REST_L, r: handOn(cam, CA, onCard(cam, CA, sc.q), sc.hold, 1.1) };
  const SHOCK = 194, LINE0 = 205, LINE1 = 259, tk = take(f - SHOCK);
  put(out, cam, t, CASHIER, "cashier", 2, CA[0], F, CA[2], {
    expr: f < SHOCK ? "smile" : f < LINE0 - 2 ? "shock" : "nervous", swaps: [SHOCK / FPS, (LINE0 - 2) / FPS], arms: ha,
    browUp: f >= SHOCK ? (f < LINE0 ? 4 * Math.min(1, tk) : 3) : 0, headUp: f >= SHOCK && f < SHOCK + 10 ? 0.05 * tk : 0,
    look: f >= SHOCK - 8 && f < SHOCK + 6 ? -0.9 : undefined, talk: visemeAt(f, LINE0, LINE1),
  }, turnTo([-1, 0], dirTo(CA, cam.pos.toArray() as XYZ), 0.5));
};

const walkCart = (key: string, f: number, z: (g: number) => number, cam: CamInfo, out: Stage, expr: "grin" | "whistle") => {
  const t = f / FPS, me: XYZ = [DX, F, z(f)];
  const gt = gait((g) => z(0) - z(g), -1, f, "stroll", V2D, 0.1);
  put(out, cam, t, GUY, key, 1, me[0], F, me[2], { expr, mode: gt.mode, phase: gt.phase, stride: gt.stride, arms: { l: PUSH_L, r: PUSH_R } }, [0, -1]);
};
const stageDay2 = (f: number, cam: CamInfo, out: Stage) => { extras(f, cam, out, f / FPS); walkCart("guy", f, zDay2, cam, out, "whistle"); stageCashierIdle(f, cam, out); };
const stagePov = (f: number, cam: CamInfo, out: Stage) => { extras(f, cam, out, f / FPS); walkCart("guy", f, zPov, cam, out, "grin"); }; // she is the lens: no card
const stageCashierIdle = (f: number, cam: CamInfo, out: Stage) => put(out, cam, f / FPS, CASHIER, "cashier", 2, CA[0], F, CA[2], { expr: "dazed", arms: { l: REST_L, r: REST_R } }, turnTo([-1, 0], [1, 0.6], 0.5));
const stageSign = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, me = mgrAt(f), moving = f < MGR_PATH[1][0];
  const gt = gait((g) => { const a = mgrAt(MGR_PATH[0][0]), b = mgrAt(g); return Math.hypot(b[0] - a[0], b[2] - a[2]); }, -1, f, "stroll", 0.05, 0.3);
  let r: ArmPose = REST_R, l: ArmPose = REST_L;
  const yaw = signYaw(f), edge = (s: number): XYZ => [SIGN_C[0] + s * Math.cos(yaw) * SIGN_W * 0.45, SIGN_C[1] - 0.02, SIGN_C[2] - s * Math.sin(yaw) * SIGN_W * 0.45];
  if (f >= 336 && f < REL + 8) { // his hand finds the sign's right edge, turns it slowly by that edge, lets go
    const grip = edge(1), rest: XYZ = [me[0] + 0.25, F + 0.95, me[2] + 0.1];
    const q = f < 342 ? L3(rest, grip, smooth((f - 336) / 6)) : f < REL ? grip : L3(edge(1), rest, smooth((f - REL) / 8));
    const arm = handOn(cam, me, q, f >= 342 && f < REL ? "grab" : "open", 1.1);
    if (cam.right.x > 0) r = arm; else l = arm;
  }
  put(out, cam, t, MANAGER, "mgr", 3, me[0], F, me[2], { expr: f < 346 ? "sad" : "sad", mode: moving ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l, r }, headUp: f > REL ? -0.03 * smooth((f - REL) / 6) : 0, tilt: f > REL ? -2 * smooth((f - REL) / 8) : 0 }, moving ? dirTo(MGR_PATH[0].slice(1) as V2, MGR_PATH[1].slice(1) as V2) : [0, 1]);
};

// ===================================================================================================================
// takes
// ===================================================================================================================
const way = (P: [number, number, number, number][]) => (f: number): XYZ => { if (f <= P[0][0]) return [P[0][1], P[0][2], P[0][3]]; for (let i = 0; i < P.length - 1; i++) if (f <= P[i + 1][0]) { const u = smooth((f - P[i][0]) / (P[i + 1][0] - P[i][0])); return [lerp(P[i][1], P[i + 1][1], u), lerp(P[i][2], P[i + 1][2], u), lerp(P[i][3], P[i + 1][3], u)]; } const l = P[P.length - 1]; return [l[1], l[2], l[3]]; };
// ===================================================================================================================
// s3 (2026-11-11, user notes on r3 after "out of pudding"; refs: the drivers video (phone calls, pool caller), Harald's
// thought bubble): CAR 386-478 | MGR 478-524 | PHONE insert 524-570 | TALK 570-640 | SALES 640-716 | LAUGH 716-788 |
// TRUCKS 788-905. VO frames: "his car rides so low the bumper scrapes the parking lot" 383-480, "So the manager ... calls
// the pudding company to order more" 482-575, "and tells the salesman one guy bought all of it." 577-636, the salesman's line
// 640-713, "He laughs so hard he has to put the phone down." 717-785, "The company sends truck after truck to the store and
// he buys everyone empty by lunch," 787-905.
// ===================================================================================================================
// ---- CAR: parked at the doors, loaded (roof + back seat); the lens backs off the SOLD OUT door and swings down beside it
// as it pulls out down the centre drive, the rear bumper dragging on the asphalt the whole way (sparks, a scrape trail, jolts)
const CAR_X = 0, CAR_Z0 = 7.2, GO = 402, ACC = 0.0045, V_CAR = ACC * 30;
const carS = (f: number) => (f < GO ? 0 : f < GO + 30 ? 0.5 * ACC * (f - GO) ** 2 : 0.5 * ACC * 900 + V_CAR * (f - GO - 30));
const carAt = (f: number): XYZ => [CAR_X, 0, CAR_Z0 + carS(f)];
const carV = (f: number) => carS(f + 0.5) - carS(f - 0.5);
const BUMPS = [418, 438, 459]; // seams in the asphalt: the tail bounces up and slams down (a spark burst each)
const bumpK = (f: number) => BUMPS.reduce((s, b) => s + (f >= b ? Math.exp(-(f - b) / 5) * Math.sin((f - b) * 1.05) : 0), 0);
/** the body pitch round its front-bottom pivot (rear down = negative) on top of the static sag that puts the bumper on the road */
const tailLift = (f: number) => 0.022 * bumpK(f) + (f >= GO ? 0.003 * Math.sin(f * 0.9) : 0);
/** the lens: backs off the door (sign framing), then rides round the car from its front-right 3/4 to its rear-right 3/4,
 *  dropping to bumper height; one continuous move (the orbit runs from 386, weighted in over the pull-back) */
const SIGN_END = { p: [4.18, 1.5, 2.05] as XYZ, l: [4.0, 1.48, -0.3] as XYZ, fov: 38 };
const carOrbit = (f: number): Cam => {
  const c = carAt(f), u = ss((f - 398) / 80), th = lerp(0.98, 2.45, u), r = lerp(7.6, 6.2, ss((f - 398) / 60)), h = lerp(2.1, 0.58, ss((f - 404) / 60));
  const toRear = ss((f - 414) / 34); // the look slides from the car onto the dragging bumper
  return { p: [c[0] + r * Math.sin(th), h, c[2] + r * Math.cos(th)], l: [c[0] + 0.2 * toRear, lerp(0.85, 0.42, toRear), c[2] - 2.0 * toRear], fov: lerp(48, 50, u) };
};
const BACK: XYZ = [4.6, 2.2, 6.8]; // r2: straight back off the door first, rising over the trolleys, still on the manager (r1 swung the look across the trolleys + a column)
const camCar = (f: number): Cam => {
  const o = carOrbit(f), b = ss((f - 386) / 22), w = ss((f - 394) / 22) /* r6 */, p0 = L3(SIGN_END.p, BACK, b);
  return { p: L3(p0, o.p, w), l: L3(SIGN_END.l, o.l, ss((f - 387) / 20)) /* r6: 14 f look swing = 635 px/f */, fov: lerp(lerp(SIGN_END.fov, 46, b), o.fov, w) }; // the look lands on the car early (r2: 404 showed bare sidewalk)
};
// sparks: born at the bumper while the car rolls (5 / f, 24 more on each jolt), thrown back + up, gravity, one bounce
const SPARK_N = 900;
type Spark = { b: number; x: number; v: XYZ; life: number };
const SPARKS: Spark[] = (() => {
  const out: Spark[] = [], h = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  let i = 0;
  for (let f = GO + 3; f < 478 && out.length < SPARK_N; f++) {
    const n = 8 + (BUMPS.includes(f - 3) ? 30 : 0); // the burst lands on the slam (3 f after the seam)
    for (let k = 0; k < n && out.length < SPARK_N; k++, i++) out.push({ b: f + k / n, x: (h(i) - 0.5) * 1.1, v: [(h(i + 1) - 0.5) * 0.09, 0.02 + 0.06 * h(i + 2) + (n > 5 ? 0.03 : 0), -(0.06 + 0.11 * h(i + 3))], life: 6 + 7 * h(i + 4) });
  }
  return out;
})();
/** a spark's world point at frame f (null = not alive); bumper = the contact point at its birth */
const sparkAt = (s: Spark, f: number, bump: (b: number) => XYZ): XYZ | null => {
  const t = f - s.b; if (t < 0 || t > s.life) return null;
  const o = bump(s.b), vy = s.v[1], tHit = (vy + Math.sqrt(vy * vy + 2 * G * 0.03)) / G; // ground at y 0
  if (t < tHit) return [o[0] + s.x * 0.5 + s.v[0] * t, 0.03 + vy * t - 0.5 * G * t * t, o[2] + s.v[2] * t];
  const t2 = t - tHit, vb = 0.32 * (G * tHit - vy);
  return [o[0] + s.x * 0.5 + s.v[0] * (tHit + 0.6 * t2), Math.max(0.004, vb * t2 - 0.5 * G * t2 * t2), o[2] + s.v[2] * (tHit + 0.6 * t2)];
};

// ---- MANAGER: a short walk to his desk (toward the lens), picks the cell phone up off the desk corner, looks at it
const M_A: XYZ = [19.85, F, -35.25], M_B: XYZ = [19.7, F, -33.95], M_W0 = 474, M_W1 = 506; // r2: from behind the desk end toward the lens (r1: the desk was off frame)
const mgrWalk = (f: number): XYZ => L3(M_A, M_B, ss((f - M_W0) / (M_W1 - M_W0)));
const CELL_DESK: XYZ = [19.2, MGR_TOP + 0.012, -34.2]; // the cell lies on the desk's front-right corner
const M_LENS: XYZ = [20.2, 1.6, -30.9]; // the front lens waits behind the desk's right end; he walks toward it
const M_FACE = dirTo(M_B, M_LENS);
const PICK0 = 507, PICK1 = 513, CHEST1 = 519;
const camMgr = camK([[470, [20.3, 1.62, -30.7], [19.75, 1.2, -34.6], 46], [506, [20.2, 1.6, -30.9], [19.7, 1.25, -34.05], 44], [528, [20.05, 1.56, -31.5], [19.62, 1.3, -34.0], 40]]);
// ---- PHONE insert: the cell in his hands over his shoulder; the right hand dot presses the navi key four times down the
// contacts (one row a press), then the green key: "Calling Smooth Pudding Co."
const PRESS = [531, 536, 541, 546], CALL = 551;
const HOLD_P: XYZ = [19.64, 1.24, -33.66]; // the phone's centre, in front of his chest
const INS_LENS: XYZ = [19.9, 1.8, -34.42]; // over his shoulder from behind
const camPhone = (f: number): Cam => { const u = ss((f - 520) / 36), b = ss((f - 556) / 18); return { p: L3(L3(INS_LENS, HOLD_P, 0.12 * u), INS_LENS, 0.25 * b), l: HOLD_P, fov: lerp(34, 30, u) + 3 * b }; };
const CONTACTS = ["Al's Hardware", "Bakery Supply", "Bob - Dairy", "City Bank", "Head Office", "Smooth Pudding Co.", "Truck Rental"];
const rowAt = (f: number) => PRESS.reduce((n, p) => n + (f >= p + 1 ? 1 : 0), 1); // highlight starts on "Bakery Supply"
// ---- TALK: the lens comes back to him on the call, phone to his right ear (his right hand), the free hand acting the line
const camTalk = camK([[566, [19.95, 1.74, -32.8], [19.7, 1.62, -33.95], 48], [600, [20.1, 1.66, -31.9], [19.7, 1.45, -33.95], 50], [640, [20.2, 1.62, -30.95], [19.7, 1.38, -34.0], 50]]); // r5 (user: zoomed in): fov 40-46 -> 48-50
// ---- SALES: the salesman behind his desk facing the room, the handset to his ear (same-side hand, curly cord); the
// thought bubble pops up-right of his head after "what's he doing?" with him pouring pudding into a backyard pool
const SALES: XYZ = [299.8, F, -6.2], SPH: XYZ = [299.6, 0.8, -4.92];
const BUB: XYZ = [300.55, 2.2, -6.3], BUB_W = 1.15, BUB_POP = 683, BUB_K0 = 690; // s3b: r1 sat at 2.62 +- 0.65, so the 2.8 m ceiling cut its top off flat
const camSales = camK([[636, [300.7, 1.75, -2.4], [299.8, 1.45, -6.2], 48], [676, [300.25, 1.8, -2.7], [299.85, 1.58, -6.2], 48], /* r5: was 42 */ [700, [300.15, 2.0, -2.3], [300.05, 1.98, -6.2], 50], [720, [300.1, 2.02, -2.1], [300.05, 2.0, -6.2], 50]]);
// ---- LAUGH: back on the manager, he bursts out laughing, sets the phone down on the desk and doubles over
const LAUGH0 = 721, DOWN0 = 756, DOWN1 = 772;
const camLaugh = camK([[712, [20.3, 1.62, -30.9], [19.7, 1.4, -33.95], 50], [756, [20.15, 1.56, -31.2], [19.55, 1.25, -34.0], 48], [772, [20.05, 1.52, -31.3], [19.4, 1.12, -34.05], 48], [792, [20.1, 1.54, -31.2], [19.62, 1.28, -33.98], 48]]); // r5: was 42-46
// ---- TRUCKS: an aerial (~12 m) over the lot: three tractors come down the centre drive one after another and swing into
// the front stalls; the lens drops to the doors as he comes out pushing a cart heaped with cartons; then it pans left
// onto the drivers having lunch in front of the middle truck
type Truck = { x: number; a: number; b: number };
// s3b (user: "the trucks have no lorry behind them"): each tractor pulls a 14.6 m trailer, so they roll in STRAIGHT down their
// own lane (a rigid rig needs no articulation) from the back of the lot (z 36) and brake into the stall; 25.5 m in 56 f
// s3c (user on s3b: "the trucks cant be seen properly", "the camera is stopping weirdly"): r2's lanes x -6 / 6.5 / 12.5 spanned
// 21 m, wider than a 9:16 frame from the aerial, so each rig sat cut at an edge over an empty lot. Now three side-by-side lanes
// 4 m apart (trailer to trailer 1.4 m) centred in the aerial; they enter from the road behind the lens, right lane first
export const TRUCKS: Truck[] = [{ x: 14.4, a: 758, b: 822 }, { x: 10.4, a: 770, b: 834 }, { x: 6.4, a: 782, b: 846 }];
const T_Z = 10.5, T_Z0 = 46, TRAILER_NOSE = -1.5; // the trailer nose sits 1.5 m behind the tractor origin (town.ts static rig)
const truckPath = (T: Truck, f: number) => { const u = clamp01((f - T.a) / (T.b - T.a)), k = 1 - (1 - u) ** 1.6; return { at: [T.x, 0, lerp(T_Z0, T_Z, k)] as XYZ, yaw: Math.PI }; };
// s3b (user: "he clips in through the door", "walking weirdly"): r3's way() eased to a stop at 858 and moved 4.9 m in 36 f
// (peak 0.27 m/f, 5x a stroll). Now ONE straight walk at a steady 0.065 m/f (8 f ease in / out) from inside the store, the
// left door leaf sliding open ahead of the cart (doorT in makeProps)
const W_A: XYZ = [5.0, F, -2.6], W_B: XYZ = [4.75, F, 1.4], W0 = 808, W1 = 878, WE = 8, WD = Math.hypot(W_B[0] - W_A[0], W_B[2] - W_A[2]), WV = WD / (W1 - W0 - WE);
const wS = (f: number) => { const T = W1 - W0, g = Math.max(0, Math.min(T, f - W0)); if (g < WE) return (WV * g * g) / (2 * WE); if (g > T - WE) { const h = T - g; return WD - (WV * h * h) / (2 * WE); } return WV * (g - WE / 2); };
const G_PATH = (f: number): XYZ => L3(W_A, W_B, wS(f) / WD);
const doorT = (f: number) => ss((f - 812) / 12); // open before the cart nose reaches the glass (~f832)
const DRV: { at: XYZ; o: number; dir: V2 }[] = [{ at: [7.7, F, 2.9], o: 0, dir: [-0.85, 0.5] }, { at: [8.2, F, 3.65], o: 9, dir: [-0.85, 0.5] }, { at: [8.7, F, 4.4], o: 17, dir: [-0.85, 0.5] }]; /* s3c: 0.9 m nearer the doors (the pan showed 4 f of bare storefront) */ // r3: lunch right of the doors, hidden from the descent by truck 2's cab (r2: the pan crossed a canopy column)
// s3c: ONE move with one heading (toward the store). The aerial (~12 m, behind the rigs) glides on the whole time and the
// descent is a per-axis blend of two MOVING paths (s3b blended from a frozen aerial key: a 60 f near-hold, then a lunge):
// the look pans onto the doors first while high (828-860), then forward (z/x 838-874), down late (y 846-876), so it clears the trailer roofs and lands on him at the doors; the last
// key sits past the clip end so the pan onto the drivers is still moving at f911
const camAir = camK([[784, [-5.5, 13.0, 50], [14.0, 0.5, 19.0], 56], [846, [-1.5, 11.6, 43], [12.4, 0.6, 15.0], 56], [890, [0.5, 10.6, 38], [11.0, 0.7, 12.0], 56]]); // 3/4 from the back-left (~22 deg off the lanes, LESSONS 3: frontal rows read flat): the cabs + trailer sides show; the lens glides right + in
const camLow = camK([[858, [0.9, 1.55, 4.2], [4.8, 1.15, 0.6], 48], [878, [1.4, 1.57, 5.0], [5.0, 1.18, 1.6], 47], [918, [2.3, 1.6, 7.2], [8.3, 1.25, 3.7], 48]]); // tracks him out of the doors, then pans onto the drivers (no hold between) /* r7 lunch change reverted (user: "fall back on the lunch part") */
export const camTrucks = (f: number): Cam => {
  const a = camAir(f), b = camLow(f), wh = ss((f - 838) / 36), wy = ss((f - 846) / 30), wl = ss((f - 828) / 32);
  if (wy <= 0 && wh <= 0 && wl <= 0) return a; if (wh >= 1 && wy >= 1 && wl >= 1) return b;
  return { p: [lerp(a.p[0], b.p[0], wh), lerp(a.p[1], b.p[1], wy), lerp(a.p[2], b.p[2], wh)], l: L3(a.l, b.l, wl), fov: lerp(a.fov, b.fov, wl) };
};

// ---- s3 stages ----
type P2c = [number, number];
const absP = (h: P2c, hold: ArmPose["hold"], len = 1.05): ArmPose => ({ abs: true, e: [0, 0], h, hold, front: true, len });
const mixC = (a: P2c, b: P2c, u: number): P2c => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const RIG_M = armRig(MANAGER, 5), RIG_S = armRig(SALESMAN, 6); // put() seeds card i with seedOf(i): i 3 -> 5, i 4 -> 6
type Rig = ReturnType<typeof armRig>;
/** where REST_L / REST_R put the hand (canvas), so rest -> abs blends never pop */
const restOf = (R: Rig, side: -1 | 1): P2c => { const s = R.S(side); return [s[0] + side * 0.36 * R.HH, s[1] + 0.86 * R.HH]; };
/** the hand at the ear on its own side (refs: the pool caller), elbow out */
const earOf = (R: Rig, side: -1 | 1): P2c => [300 + side * 0.6 * R.HH, R.chin - 0.34 * R.HH]; // r2: beside the head (0.5 hid the phone behind it)
/** the hand in front of the chest, a phone held up to read */
const chestOf = (R: Rig, side: -1 | 1): P2c => [300 + side * 0.12 * R.HH, R.chin + 0.42 * R.HH];
const mgrPick = (f: number, cam: CamInfo, out: Stage) => { // MGR take
  const t = f / FPS, me = mgrWalk(f), moving = f < M_W1 - 1;
  const walked = (g: number) => Math.hypot(mgrWalk(g)[0] - M_A[0], mgrWalk(g)[2] - M_A[2]);
  const gt = gait(walked, M_W0 - 8, f, "stroll", 0.045, 0.2);
  const desk = toCard(cam, me, onCard(cam, me, [CELL_DESK[0], CELL_DESK[1] + 0.03, CELL_DESK[2]]));
  let r: ArmPose | undefined, l: ArmPose | undefined, crouch = 0, headUp = 0;
  if (f >= PICK0 - 6) {
    const reach = ss((f - (PICK0 - 6)) / 6), lift = ss((f - PICK1) / (CHEST1 - PICK1));
    l = absP(mixC(mixC(restOf(RIG_M, -1), desk, reach), chestOf(RIG_M, -1), lift), f >= PICK0 ? "cell" : "open");
    r = absP(mixC(restOf(RIG_M, 1), chestOf(RIG_M, 1), ss((f - PICK1 - 2) / 8)), "fist");
    crouch = 0.35 * reach * (1 - lift); headUp = -0.035 * ss((f - PICK1) / 6);
  }
  put(out, cam, t, MANAGER, "mgr", 3, me[0], F, me[2], { expr: f < PICK1 ? "stern" : "neutral", swaps: [PICK1 / FPS], mode: moving ? gt.mode : "stand", phase: gt.phase, stride: gt.stride,
    arms: r && l ? { l, r } : undefined, crouch, headUp, look: f >= PICK1 ? 0.25 : undefined }, f < M_W1 ? turnTo(dirTo(M_A, M_B), M_FACE, (f - (M_W1 - 10)) / 10) : M_FACE);
};
const mgrTalk = (f: number, cam: CamInfo, out: Stage) => { // TALK take
  const t = f / FPS, me = M_B;
  const u1 = ss((f - 598) / 5) * (1 - ss((f - 612) / 5)), u2 = ss((f - 617) / 5) * (1 - ss((f - 636) / 6));
  const r = mixA(mixA(REST_R, mir(ONE_UP), u1), mir(SWEEP), u2);
  put(out, cam, t, MANAGER, "mgr", 3, me[0], F, me[2], { expr: f < 616 ? "nervous" : "shock", swaps: [616 / FPS], arms: { r, l: absP(earOf(RIG_M, -1), "cell", 1.0) },
    talk: visemeAt(f, 572, 638), browUp: f > 600 && f < 610 ? 3 : f > 618 && f < 632 ? 4 : 0, headTilt: 5 }, M_FACE);
};
const mgrLaugh = (f: number, cam: CamInfo, out: Stage) => { // LAUGH take
  const t = f / FPS, me = M_B, k = f - LAUGH0, desk = toCard(cam, me, onCard(cam, me, [CELL_DESK[0], CELL_DESK[1] + 0.03, CELL_DESK[2]]));
  const down = ss((f - DOWN0) / (DOWN1 - DOWN0)), back = ss((f - DOWN1 - 2) / 8);
  const lH = f < DOWN1 ? mixC(earOf(RIG_M, -1), desk, down) : mixC(desk, restOf(RIG_M, -1), back);
  const laughing = f >= LAUGH0, rock = laughing ? Math.sin(k / 4.2) : 0, ha = laughing ? Math.abs(Math.sin(k * 0.7)) : 0; // laughMicro: a "ha" every ~4.5 f, a slow rock
  put(out, cam, t, MANAGER, "mgr", 3, me[0], F, me[2], {
    expr: f < LAUGH0 - 4 ? "nervous" : f < LAUGH0 ? "smile_closed" : "laugh", swaps: [(LAUGH0 - 4) / FPS, LAUGH0 / FPS],
    arms: { r: laughing ? mir(LAUGH_BELLY) : REST_R, l: absP(lH, f < DOWN1 ? "cell" : "open", 1.05) },
    tilt: laughing ? -5 + 9 * rock : 0, crouch: laughing ? 0.12 + 0.08 * ha + 0.35 * ss((f - DOWN1) / 10) : 0.25 * down * (1 - back), headUp: laughing ? 0.03 * ha : 0,
    tears: f > 742 ? (f / 18) % 1 : -1 }, M_FACE);
};
/** the thought bubble (Harald E style, s3b): a plain white cloud, no painted backdrop (user on s3: "the thought bubble is
 *  weird": r1 cut a sky/fence/lawn scene into the cloud and his head off at its top). Inside: a patch of lawn, a round
 *  above-ground pool, and him WHOLE beside it, both hands tipping a pudding pack over the rim; the pudding rises; k 0..1 */
const RIG_B = armRig(GUY, 1); // bodyFront's default card (seed 1): hands are placed in its 600 x 1000 canvas
const poolBubble = (p: Pen, k: number) => {
  const g = p.g, C: [number, number, number][] = [[256, 236, 150], [140, 262, 100], [372, 262, 100], [196, 150, 104], [318, 146, 108], [256, 340, 112], [150, 342, 84], [362, 342, 84]];
  for (const [x, y, r] of C) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 9, 0, Math.PI * 2); g.fill(); }
  for (const [x, y, r] of [[92, 452, 28], [56, 496, 17]] as const) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 7, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  for (const [x, y, r] of C) { g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.save(); g.beginPath(); for (const [x, y, r] of C) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.clip();
  const GROUND = 380; // his soles + the pool foot
  g.fillStyle = "#9bd46e"; g.beginPath(); g.ellipse(270, GROUND - 4, 215, 36, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(270, GROUND - 4, 215, 36, 0, 0, Math.PI * 2); g.stroke();
  // the pool: blue ribbed wall, white rim, the pudding inside rising with k
  const cx = 322, top = 292, rx = 108, ry = 26, wallH = GROUND - 12 - top, lvl = 0.35 + 0.65 * k;
  g.fillStyle = "#3f86c8"; g.beginPath(); g.moveTo(cx - rx, top); g.lineTo(cx - rx, top + wallH); g.ellipse(cx, top + wallH, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, top); g.closePath(); g.fill();
  g.fillStyle = "#2f6aa8"; for (let x = cx - rx + 12; x < cx + rx - 6; x += 20) { const d = ry * Math.sqrt(Math.max(0, 1 - ((x + 3 - cx) / rx) ** 2)); g.fillRect(x, top + 4, 6, wallH + d - 6); }
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - rx, top); g.lineTo(cx - rx, top + wallH); g.ellipse(cx, top + wallH, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, top); g.stroke();
  g.fillStyle = "#5a2e18"; g.beginPath(); g.ellipse(cx, top, rx - 5, ry - 4, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#7a4224"; g.beginPath(); g.ellipse(cx, top + 3 * (1 - lvl), (rx - 9) * (0.6 + 0.4 * lvl), (ry - 7) * (0.6 + 0.4 * lvl), 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(255,230,200,0.5)"; g.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const rr = (k * 3 + i * 0.5) % 1; g.beginPath(); g.ellipse(cx - 58, top + 2, 10 + 34 * rr, 3 + 9 * rr, 0, 0, Math.PI * 2); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = "#f2ece0"; g.beginPath(); g.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.ellipse(cx, top, rx + 3.5, ry + 3.5, 0, 0, Math.PI * 2); g.stroke();
  // him, whole, left of the pool; both hands on the pack over the rim (abs hands in the card canvas)
  const S = 0.27, FX = 128, ox = FX - 300 * S, oy = GROUND - 975 * S, tip = 0.5 + 0.5 * Math.sin(k * Math.PI * 6);
  const R = RIG_B, sh = R.S(1), HR: [number, number] = [sh[0] + 0.78 * R.HH, sh[1] + (0.02 - 0.06 * tip) * R.HH], HL: [number, number] = [HR[0] - 0.36 * R.HH, HR[1] + 0.12 * R.HH];
  const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
  bodyFront(new Pen(off.getContext("2d")!), GUY, { expr: "grin", mode: "stand", facing: 0, arms: { l: { abs: true, e: [0, 0], h: HL, hold: "grab", front: true, len: 1.05 }, r: { abs: true, e: [0, 0], h: HR, hold: "grab", front: true, len: 1.05 } } });
  g.drawImage(off, 0, 0, 600, 1000, ox, oy, 600 * S, 1000 * S);
  // the pack between his hands, tipped toward the pool; the pudding pours off its far end into the pool
  const px = ox + ((HL[0] + HR[0]) / 2) * S, py = oy + ((HL[1] + HR[1]) / 2) * S - 6, ang = 0.75 + 0.25 * tip;
  g.save(); g.translate(px, py); g.rotate(ang); g.fillStyle = "#7a4a2c"; g.fillRect(-26, -6, 52, 10);
  for (const x of [-18, 0, 18]) { g.fillStyle = "#f2ece0"; g.fillRect(x - 8, -24, 16, 18); g.fillStyle = "#6b3420"; g.fillRect(x - 8, -18, 16, 7); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x - 8, -24, 16, 18); }
  g.restore();
  const sx = px + Math.cos(ang) * 26 + Math.sin(ang) * 20, sy = py + Math.sin(ang) * 26 - Math.cos(ang) * 20 + 6; // the far cup's mouth
  g.strokeStyle = "#6b3a1f"; g.lineWidth = 9 + 3 * tip; g.lineCap = "round"; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + 16, sy + 18, sx + 14, top + 2 * (1 - lvl)); g.stroke();
  g.restore();
};
const salesStage = (f: number, cam: CamInfo, out: Stage) => { // SALES take
  const t = f / FPS, me = SALES;
  const u = ss((f - 664) / 5) * (1 - ss((f - 684) / 6)), r = mixA(REST_R, PALM_UP, u);
  put(out, cam, t, SALESMAN, "sales", 4, me[0], F, me[2], { expr: f < 652 ? "dazed" : f < 686 ? "nervous" : "grin", swaps: [652 / FPS, 686 / FPS], headTilt: f < 652 ? -7 : 0,
    talk: visemeAt(f, 653, 714), browUp: f > 666 && f < 678 ? 4 : 0, arms: { l: absP(earOf(RIG_S, -1), "phone", 1.0), r } }, [0.05, 1]);
  if (f >= BUB_POP) { const k = clamp01((f - BUB_K0) / 26), kq = Math.round(k * 26) / 26, pop = Math.min(1, 1.04 * ss((f - BUB_POP) / 6 / 0.85));
    out.fx.push({ key: `poolBub${kq}`, cw: 512, ch: 512, draw: (p) => poolBubble(p, kq), x: BUB[0], y: BUB[1], z: BUB[2], w: BUB_W * pop, h: BUB_W * pop }); }
};
const trucksStage = (f: number, cam: CamInfo, out: Stage) => { // TRUCKS take
  const t = f / FPS, me = G_PATH(f), moving = f > W0 && f < W1;
  const gt = gait(wS, W0 - 1, f, "stroll", WV, 0.2);
  if (f >= W0) put(out, cam, t, GUY, "guyT", 1, me[0], F, me[2], { expr: "grin", mode: moving ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l: PUSH_L, r: PUSH_R } }, [-0.1, 1]);
  if (f >= 868) DRV.forEach((d, k) => { // lunch: bite, chew, a word to the next man
    const ph = (f + d.o) % 30, bite = ph < 8 ? ss(ph / 4) * (1 - ss((ph - 5) / 3)) : 0;
    const o = { ...DRIVER, ...(k === 1 ? { cap: "#a8322a", beard: "#5a3a26", build: "stout" as const } : k === 2 ? { cap: "#2a4a8a", moustache: "#3a2a2e" } : { beard: "#3a2a2e" }) };
    put(out, cam, t, o, "drv" + k, 7 + k, d.at[0], d.at[1], d.at[2], { expr: k === 1 && ph > 18 ? "laugh" : "smile_closed", arms: { l: REST_L, r: mixA(A([0.4, 0.35], [0.35, 0.55], "sandwich"), A([0.36, 0.2], [0.1, -0.2], "sandwich"), bite) },
      talk: ph > 8 && ph < 18 && (f >> 2) % 2 ? 2 : undefined }, d.dir);
  });
};

const IN = { light: "interior" as const, sky: "day" as const, over: STORE_POOLS, R: 26, az: 150, el: 74, cInf: 0 };
const DAY_OUT = { shade: [0.3, 0.32, 0.46] as [number, number, number], lift: [0.04, 0.045, 0.08] as [number, number, number], charTint: [1.0, 0.98, 0.96] as [number, number, number] }; // s12 r2: day preset cards were tinted 1.03/.94/.84 (sepia faces)
type Take = { id: string; a: number; b: number; x: number; view: Omit<View, "pos" | "look" | "fov">; cam: (f: number) => Cam; stage: (f: number, cam: CamInfo, out: Stage) => void; css?: string;
  vset?: (f: number) => Partial<View>; plane?: (f: number) => { at: XYZ; rot: XYZ } };
const TAKES: Take[] = [
  { id: "aisle", a: 0, b: 144, x: 0, /* r5 (user: timing): the cashier is on screen as "The cashier scans" starts (134) */ view: { ...IN, name: "aisle", pud: "none", sunFw: [0.15, -1] }, cam: camAisle, stage: stageAisle },
  { id: "counter", a: 144, b: 259, x: 8, view: { ...IN, name: "counter", pud: "empty", sunFw: [0.15, -1] }, cam: camCounter, stage: stageCounter },
  { id: "day2", a: 259, b: 294, x: 8, view: { ...IN, sky: "golden", name: "day2", pud: "empty", sunFw: [0, 1] }, cam: camDay2, stage: stageDay2 },
  { id: "pov", a: 294, b: 319, x: 8, view: { ...IN, sky: "night", name: "pov", pud: "empty", sunFw: [0, 1] }, cam: camPov, stage: stagePov },
  { id: "sign", a: 319, b: 478, x: 8, view: { light: "day", sky: "day", over: DAY_OUT, R: 18, az: 120, el: 40, cInf: 0.8, name: "sign", pud: "empty", sunFw: [0, -1] }, cam: (f) => (f <= 386 ? camSign(f) : camCar(f)), stage: stageSign },
  { id: "mgr", a: 478, b: 524, x: 8, css: "saturate(0.84) contrast(0.93) brightness(1.04)" /* r5 look audit: office sat .69-.74 > ref p90 .645, p5 .04 crushed */, view: { ...IN, name: "mgr", pud: "empty", sunFw: [0.6, -0.8], cInf: 0.6 }, cam: camMgr, stage: mgrPick },
  { id: "phone", a: 524, b: 570, x: 8, css: "saturate(0.84) contrast(0.93) brightness(1.04)" /* r5 look audit: office sat .69-.74 > ref p90 .645, p5 .04 crushed */, view: { ...IN, name: "phone", pud: "empty", sunFw: [0.6, -0.8], cInf: 3 }, cam: camPhone, stage: () => undefined },
  { id: "talk", a: 570, b: 640, x: 8, css: "saturate(0.84) contrast(0.93) brightness(1.04)" /* r5 look audit: office sat .69-.74 > ref p90 .645, p5 .04 crushed */, view: { ...IN, name: "talk", pud: "empty", sunFw: [0.6, -0.8], cInf: 0.6 }, cam: camTalk, stage: mgrTalk },
  { id: "sales", a: 640, b: 716, x: 8, view: { ...IN, name: "sales", pud: "empty", sunFw: [0, -1], az: 160, el: 70, cInf: 0.6 }, cam: camSales, stage: salesStage },
  { id: "laugh", a: 716, b: 788, x: 8, css: "saturate(0.84) contrast(0.93) brightness(1.04)" /* r5 look audit: office sat .69-.74 > ref p90 .645, p5 .04 crushed */, view: { ...IN, name: "laugh", pud: "empty", sunFw: [0.6, -0.8], cInf: 0.6 }, cam: camLaugh, stage: mgrLaugh },
  { id: "trucks", a: 788, b: 912, x: 8, view: { light: "day", sky: "day", over: DAY_OUT, R: 40, az: 120, el: 48, cInf: 0, name: "trucks", pud: "empty", sunFw: [0.3, -1] }, cam: camTrucks, stage: trucksStage },
  ...S4_TAKES,
];
export const FULL_TAKES = TAKES.map((t) => ({ id: t.id, a: t.a, b: t.b, x: t.x, mem: false, css: t.css }));
export const takeAt = (f: number) => { let i = 0; while (i < TAKES.length - 1 && f >= TAKES[i].b) i++; return i; };
export const layersAt = (f: number): { ti: number; alpha: number }[] => {
  const i = takeAt(f), t = TAKES[i];
  if (t.x && f < t.a + t.x / 2 && i > 0) return [{ ti: i - 1, alpha: 1 }, { ti: i, alpha: clamp01((f - (t.a - t.x / 2)) / t.x) }];
  const n = TAKES[i + 1];
  if (n && n.x && f >= n.a - n.x / 2) return [{ ti: i, alpha: 1 }, { ti: i + 1, alpha: clamp01((f - (n.a - n.x / 2)) / n.x) }];
  return [{ ti: i, alpha: 1 }];
};
/** the evil overlay strength (comp: vignette + grade), 0..1 */
export const evilAt = (f: number) => (f < EVIL0 ? 0 : f < 259 ? smooth((f - EVIL0) / 8) : Math.max(0, 1 - (f - 259) / 4));

const shotOf = (ti: number, f: number): Shot => {
  const T = TAKES[ti], g = Math.max(T.a - T.x, Math.min(T.b + 8, f)), c = T.cam(g);
  return { vi: ti, f: g, v: { ...T.view, ...(T.vset?.(g) ?? {}), pos: c.p, look: c.l, fov: c.fov } as View, plane: T.plane ? T.plane(g) : null, stage: (cam) => { const out: Stage = { places: [], fx: [] }; T.stage(g, cam, out); return out; }, data: { ti, f: g } };
};

// ===================================================================================================================
// props: shelf packs + cart heap, the hero, belt line + bag, the giant pile + its carts, the scanner flash, doors, the sign
// ===================================================================================================================
const signTex = (sold: boolean) => {
  const c = document.createElement("canvas"); c.width = 600; c.height = 380; const g = c.getContext("2d")!;
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 600, 380); g.fillStyle = sold ? "#c8322a" : "#2f8a4a"; g.fillRect(16, 16, 568, 348);
  g.fillStyle = "#f8f4ea"; g.textAlign = "center"; g.font = "bold 58px Arial"; g.fillText("PUDDING", 300, 98);
  g.font = sold ? "bold 118px Arial" : "bold 92px Arial"; g.fillText(sold ? "SOLD" : "IN", 300, sold ? 222 : 210); g.fillText(sold ? "OUT" : "STOCK", 300, sold ? 334 : 316);
  if (!sold) { g.fillStyle = "#6a3a22"; g.beginPath(); g.ellipse(84, 230, 34, 44, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(516, 230, 34, 44, 0, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const makeSign = () => {
  const g = new THREE.Group(), piv = new THREE.Group(); g.add(piv);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(SIGN_W, SIGN_H), new THREE.MeshBasicMaterial({ map: signTex(false) })); front.position.set(0, -STR - SIGN_H / 2, 0.007); // faces +z (out to the street)
  const back = new THREE.Mesh(new THREE.PlaneGeometry(SIGN_W, SIGN_H), new THREE.MeshBasicMaterial({ map: signTex(true) })); back.position.set(0, -STR - SIGN_H / 2, -0.007); back.rotation.y = Math.PI;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(SIGN_W + 0.01, SIGN_H + 0.01, 0.012), new THREE.MeshBasicMaterial({ color: "#3a2a26" })); edge.position.copy(front.position).setZ(0);
  const strM = new THREE.LineBasicMaterial({ color: "#3a2a26" });
  for (const s of [-1, 1]) piv.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(s * SIGN_W * 0.4, -STR, 0)]), strM));
  piv.add(front, back, edge);
  const hook = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: "#d8dde4" })); g.add(hook);
  return { g, piv };
};

// ---- s3 props: the loaded car (own rig: the body pitches round its front-bottom edge so the tail drags while the wheels
// stay on the road), sparks + contact glow + scrape trail, the 1999 cell (insert + desk), the salesman's desk base, trucks
const canvasT = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const lensCam = (S: Shot) => { const c = new THREE.PerspectiveCamera(S.v.fov ?? 50, 9 / 16, 0.05, 2000); c.position.set(...S.v.pos); c.lookAt(...S.v.look); c.updateMatrixWorld(); return c; };
const s3Props = (root: THREE.Object3D, env: Env, src: THREE.Group) => {
  // the car
  const rig = makeDriveCar(src, env.carTex, PAINTS[0], GUY); root.add(rig.root); rig.root.visible = false;
  rig.root.updateMatrixWorld(true);
  const body = rig.root.getObjectByName("body")!, bb = new THREE.Box3().setFromObject(body);
  let rearY = Infinity; { const pos = (body as THREE.Mesh).geometry.getAttribute("position"), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(body.matrixWorld); if (v.z < bb.min.z + 0.25) rearY = Math.min(rearY, v.y); } }
  const piv = new THREE.Group(); piv.position.set(0, bb.min.y, bb.max.z); rig.root.add(piv); rig.root.updateMatrixWorld(true); piv.attach(body);
  const L = bb.min.z - bb.max.z, SAG = Math.asin((rearY - bb.min.y + (bb.min.y - 0.01)) / L); // the rear bottom edge down to 1 cm over the road
  const loads: THREE.Object3D[] = [];
  for (const [x, y, z, r] of [[-0.05, bb.max.y + 0.2, -0.55, 0.1], [0.1, bb.max.y + 0.2, 0.0, -0.06], [0.0, bb.max.y + 0.62, -0.3, 0.2], [-0.33, 0.68, -1.05, 0.15], [0.33, 0.68, -1.05, -0.1]] as [number, number, number, number][]) {
    const c = fittedCopy(env.props.cbox, { h: 0.42 }); c.position.set(x, y - 0.21, z); c.rotation.y = r; c.traverse((o) => { o.castShadow = true; }); rig.root.add(c); piv.attach(c); loads.push(c); }
  // sparks: camera-facing streak quads, additive and over-bright so the bloom catches them; never inked
  const sg = new THREE.BufferGeometry(), sPos = new Float32Array(SPARK_N * 12), sCol = new Float32Array(SPARK_N * 12), sIdx: number[] = [];
  for (let i = 0; i < SPARK_N; i++) sIdx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  sg.setAttribute("position", new THREE.BufferAttribute(sPos, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sCol, 3)); sg.setIndex(sIdx);
  const sparkMesh = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false }));
  sparkMesh.frustumCulled = false; sparkMesh.layers.set(NOINK); sparkMesh.renderOrder = 5; root.add(sparkMesh);
  const glowT = canvasT(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.25, "rgba(255,190,90,0.8)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: new THREE.Color(2.2, 1.5, 0.8), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  glow.layers.set(NOINK); root.add(glow);
  const trailT = canvasT(128, 512, (g) => { g.clearRect(0, 0, 128, 512); for (let k = 0; k < 7; k++) { const x = 10 + k * 17 + (k % 2) * 4; g.strokeStyle = `rgba(232,232,240,${0.35 + 0.08 * (k % 3)})`; g.lineWidth = 1.5 + (k % 3); g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.03 + k) * 2, y); g.stroke(); } });
  trailT.wrapT = THREE.RepeatWrapping;
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: trailT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  trail.rotation.x = -Math.PI / 2; trail.layers.set(NOINK); root.add(trail);
  const bumpAt = (f: number): XYZ => { const c = carAt(f), th = SAG + Math.max(-0.004, tailLift(f)); return [c[0], 0.012, c[2] + bb.max.z + L * Math.cos(th)]; };
  // the 1999 cell: candybar body, green LCD (live canvas: contacts list -> calling), keypad, navi + call keys
  const lcd = document.createElement("canvas"); lcd.width = 240; lcd.height = 200; const lcdT = new THREE.CanvasTexture(lcd); lcdT.colorSpace = THREE.SRGBColorSpace;
  const drawLcd = (f: number) => { const g = lcd.getContext("2d")!; g.fillStyle = "#a9d68a"; g.fillRect(0, 0, 240, 200); g.fillStyle = "#1e2a1a"; g.font = "bold 22px Courier New";
    if (f < CALL + 2) { g.fillText("Contacts", 10, 26); g.fillRect(10, 32, 220, 2); const row = rowAt(f), top = Math.max(0, row - 3);
      for (let i = 0; i < 4; i++) { const n = top + i, y = 44 + i * 36; if (n === row) { g.fillRect(6, y, 228, 32); g.fillStyle = "#a9d68a"; } g.font = "20px Courier New"; g.fillText(CONTACTS[n], 12, y + 23); g.fillStyle = "#1e2a1a"; } }
    else { g.font = "bold 24px Courier New"; g.fillText("Calling", 62, 46); g.font = "bold 22px Courier New"; g.fillText("SMOOTH", 78, 96); g.fillText("PUDDING CO.", 44, 124);
      const n = Math.floor((f - CALL) / 5) % 4; for (let i = 0; i < n; i++) g.fillRect(96 + i * 18, 150, 10, 10); }
    lcdT.needsUpdate = true; };
  const cell = new THREE.Group(), PS = 2.4; // the phone is drawn big (props rule)
  { const bodyM = new THREE.MeshLambertMaterial({ color: "#3a4150" }), keyM = new THREE.MeshLambertMaterial({ color: "#c8ccd6" }), grn = new THREE.MeshLambertMaterial({ color: "#3ab05a" });
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.048, 0.12, 0.02, 3, 0.008), bodyM); cell.add(b);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.03), new THREE.MeshBasicMaterial({ map: lcdT })); scr.position.set(0, 0.03, 0.0102); cell.add(scr);
    const nav = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 20), keyM); nav.rotation.x = Math.PI / 2; nav.scale.set(1.5, 1, 1); nav.position.set(0, 0.004, 0.011); cell.add(nav);
    const call = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.006, 0.004), grn); call.position.set(-0.016, 0.004, 0.011); cell.add(call);
    for (let r = 0; r < 4; r++) for (const c of [-1, 0, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.007, 0.003), keyM); k.position.set(c * 0.014, -0.012 - r * 0.011, 0.0105); cell.add(k); } }
  cell.scale.setScalar(PS); root.add(cell);
  const deskCell = cell.clone(); deskCell.scale.setScalar(1.6); root.add(deskCell);
  // the insert hands: ink-navy dot hands + stick forearms (the cast's own hands, drawn in 3D at the insert's scale)
  const limbM = new THREE.MeshLambertMaterial({ color: LIMB });
  const hand = (r: number) => new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), limbM);
  const holdHand = hand(0.05), tapHand = hand(0.034);
  const arm = (len: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 10), limbM); return m; };
  const holdArm = arm(0.6), tapArm = arm(0.6); for (const o of [holdHand, tapHand, holdArm, tapArm]) root.add(o);
  const stick = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b) / 0.6, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
  // the salesman's desk phone base (the handset is drawn in his hand)
  const base = new THREE.Group(); { const m = new THREE.MeshLambertMaterial({ color: "#e6dcc4" }), k = new THREE.MeshLambertMaterial({ color: "#5a5a64" }); // beige like the handset
    const b0 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.07, 0.2, 3, 0.02), m); b0.position.y = 0.035; b0.rotation.x = -0.12; base.add(b0);
    for (const x of [-0.07, 0.07]) { const pr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.03), m); pr.position.set(x, 0.09, -0.06); base.add(pr); }
    for (let r = 0; r < 4; r++) for (const c of [-1, 0, 1]) { const kk = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.022), k); kk.position.set(c * 0.04, 0.07 - r * 0.004, 0.0 + r * 0.03); kk.rotation.x = -0.12; base.add(kk); } }
  base.position.set(...SPH); base.rotation.y = 0.25; root.add(base);
  // trucks (own rigs, a driver in each cab while they roll in), his cart of cartons
  const trucks = TRUCKS.map((_, k) => { const r = makeDriveTruck(env, { ...DRIVER, ...(k === 1 ? { cap: "#a8322a", beard: "#5a3a26" } : k === 2 ? { cap: "#2a4a8a" } : {}) }); r.root.visible = false; root.add(r.root);
    const card = r.root.children.find((c) => (c as THREE.Mesh).isMesh && Math.abs(c.scale.x - DRIVER_K) < 1e-6) ?? null;
    const tl = makeTrailer(); tl.position.z = TRAILER_NOSE - 14.6; r.root.add(tl); // rides with the tractor (straight lanes)
    return { r, card }; });
  const cart = fittedCopy(env.props.trolley, { h: 1.02 }); cart.traverse((o) => { o.castShadow = true; }); root.add(cart);
  const cartBoxes = [0, 1, 2, 3].map(() => { const c = fittedCopy(env.props.cbox, { h: 0.42 }); c.traverse((o) => { o.castShadow = true; }); root.add(c); return c; });
  void cartBoxes;
  return (id: string, f: number, S: Shot) => {
    const onCar = id === "sign" && f > 386, cam = lensCam(S);
    // car + load + driver
    rig.root.visible = onCar;
    if (onCar) { const c = carAt(f); rig.root.position.set(c[0], 0.012 * Math.max(0, bumpK(f)), c[2]); piv.rotation.x = SAG + Math.max(-0.004, tailLift(f)); rig.update(cam, f < GO ? "smile_closed" : "grin"); }
    // sparks (live while moving), the glow on the contact, the trail from where the drag began
    let n = 0;
    if (onCar && f >= GO + 3) {
      const cp = cam.position, A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), V = new THREE.Vector3(), Wv = new THREE.Vector3();
      for (const s of SPARKS) { const p1 = sparkAt(s, f, bumpAt), p0 = sparkAt(s, Math.max(s.b, f - 2.2), bumpAt); if (!p1 || !p0) continue;
        A.set(...p0); B.set(...p1); D.subVectors(B, A); V.subVectors(B, cp); Wv.crossVectors(D, V).normalize().multiplyScalar(0.012);
        const age = (f - s.b) / s.life, hot = 1 - age, i = 12 * n;
        const q = [A.x - Wv.x, A.y - Wv.y, A.z - Wv.z, A.x + Wv.x, A.y + Wv.y, A.z + Wv.z, B.x + Wv.x, B.y + Wv.y, B.z + Wv.z, B.x - Wv.x, B.y - Wv.y, B.z - Wv.z];
        for (let j = 0; j < 12; j++) sPos[i + j] = q[j];
        const tail = [1.6 * hot, 0.55 * hot, 0.1 * hot], head = [3.2 * hot + 0.4, 2.5 * hot + 0.2, 1.2 * hot];
        for (let v = 0; v < 4; v++) { const c = v < 2 ? tail : head; sCol.set(c, i + 3 * v); }
        if (++n >= SPARK_N) break; }
    }
    for (let i = 12 * n; i < sPos.length; i++) sPos[i] = 0;
    (sg.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true; (sg.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true; sg.setDrawRange(0, 6 * n);
    sparkMesh.visible = n > 0;
    const dragging = onCar && f >= GO + 2, bp = bumpAt(f);
    glow.visible = dragging; if (dragging) { glow.position.set(bp[0], 0.05, bp[2]); const fl = 0.75 + 0.25 * Math.sin(f * 2.7) * Math.sin(f * 1.3); glow.scale.setScalar(0.75 * fl + 0.35 * Math.max(0, -bumpK(f))); }
    trail.visible = dragging; if (dragging) { const z0 = bumpAt(GO)[2], len = Math.max(0.05, bp[2] - z0); trail.position.set(bp[0], 0.008, z0 + len / 2); trail.scale.set(1.05, len, 1); trailT.repeat.set(1, len / 2); }
    // the cell: on the desk (MGR before the pick, LAUGH after the set-down), in his hands (PHONE insert)
    const onDesk = (id === "mgr" && f < PICK0) || (id === "laugh" && f >= DOWN1);
    deskCell.visible = onDesk; if (onDesk) { deskCell.position.set(CELL_DESK[0], CELL_DESK[1] + 0.016, CELL_DESK[2]); deskCell.rotation.set(-Math.PI / 2, 0, 0.4); }
    const ins = id === "phone";
    cell.visible = holdHand.visible = tapHand.visible = holdArm.visible = tapArm.visible = ins;
    if (ins) { drawLcd(f);
      const P = new THREE.Vector3(...HOLD_P), toLens = new THREE.Vector3(...INS_LENS).sub(P).normalize();
      cell.position.copy(P); cell.lookAt(P.clone().add(toLens)); cell.rotateZ(0.12 + 0.02 * Math.sin(f * 0.11)); cell.updateMatrixWorld();
      const W = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(cell.matrixWorld);
      holdHand.position.copy(W(-0.018, -0.05, -0.012));
      const press = PRESS.concat([CALL]).reduce((m, p) => Math.max(m, f >= p - 2 && f < p + 3 ? 1 - Math.abs(f - p) / 3 : 0), 0), onCall = f >= CALL - 6; // stays on the call key while it drops away (r1: snapped back to the navi key = a pop at 555)
      const key = onCall ? W(-0.016, 0.004, 0.011) : W(0, 0.004, 0.011), lift = 0.03 * (1 - press), away = ss((f - CALL - 3) / 14); // r2: after the call key the hand drops off the keypad (it covered the screen)
      tapHand.position.copy(key).add(toLens.clone().multiplyScalar(0.03 + lift * PS)).lerp(W(0.035, -0.075, 0.03), away); // r3: a slow 14 f drop (8 f read as a pop at 557)
      const below = new THREE.Vector3(0, -1, 0);
      stick(holdArm, holdHand.position, holdHand.position.clone().add(below.clone().multiplyScalar(0.45)).add(new THREE.Vector3(-0.15, 0, 0.12)));
      stick(tapArm, tapHand.position, tapHand.position.clone().add(new THREE.Vector3(0.22, -0.4, 0.15)));
    }
    // trucks rolling in (drivers at the wheel), parked; the drivers are out at lunch by the time the lens comes back down
    trucks.forEach(({ r, card }, k) => { const T = TRUCKS[k], on = id === "trucks" && f >= T.a - 2; r.root.visible = on; if (!on) return;
      const q = truckPath(T, f); r.root.position.set(...q.at); r.root.rotation.set(0, q.yaw, 0); if (card) card.visible = f < 862; r.update(cam, f < T.b ? "whistle" : "smile_closed"); });
    // his cart heaped with cartons, ahead of him out of the doors
    cart.visible = id === "trucks" && f >= W0; if (cart.visible) { const g = G_PATH(f), d = dirTo(G_PATH(f - 3), G_PATH(f + 3)), still = Math.hypot(d[0], d[1]) < 0.5; const h: V2 = still ? [-0.1, 1] : d; cart.position.set(g[0] + 0.72 * h[0], F, g[2] + 0.72 * h[1]); cart.rotation.y = Math.atan2(h[0], h[1]); const cs = Math.cos(cart.rotation.y), sn = Math.sin(cart.rotation.y); cartBoxes.forEach((b, k) => { const ox = ((k % 2) - 0.5) * 0.3, oy = 0.5 + 0.42 * Math.floor(k / 2), oz = 0.05 * (k % 2); b.position.set(cart.position.x + ox * cs + oz * sn, F + oy - 0.21, cart.position.z - ox * sn + oz * cs); b.rotation.y = cart.rotation.y + 0.12 * k; }); }
    cartBoxes.forEach((b) => { b.visible = cart.visible; });
  };
};

const makeProps = (pick: (f: number) => number) => (root: THREE.Object3D, env: Env, car: THREE.Group) => {
  const s3 = s3Props(root, env, car), s4 = s4Props(root, env, car);
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).type === "MeshBasicMaterial") m.castShadow = false; }); // hanging aisle signs threw dark slabs
  const shelf = new PackSet(root, PACKS.length), belt = new PackSet(root, NB), pile = new PackSet(root, PILE_SLOTS.length);
  PILE_SLOTS.forEach((s, i) => pile.set(i, s.at, s.rot)); pile.commit();
  const hero = makePack(); hero.scale.setScalar(HS); root.add(hero);
  const trolley = () => { const c = fittedCopy(env.props.trolley, { h: 1.02 }); c.traverse((o) => { o.castShadow = true; }); root.add(c); return c; };
  const cart = trolley(), pileCarts = PILE_CARTS.map(() => trolley());
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4), new THREE.MeshBasicMaterial({ color: "#ff3a2a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  flash.rotation.x = -Math.PI / 2; flash.position.set(-2.0, 0.975, -4.52); root.add(flash);
  const sign = makeSign(); root.add(sign.g);
  return (S: Shot) => {
    const { ti, f } = S.data as { ti: number; f: number }, id = TAKES[ti].id;
    // shelf + cart heap (aisle only)
    PACKS.forEach((p, i) => { if (id !== "aisle" || i === HERO_I) { shelf.set(i, null); return; } const q = packAisle(p, f); shelf.set(i, q.at, q.rot); }); shelf.commit();
    // the hero
    const hq = id === "aisle" ? heroAisle(f) : id === "counter" ? heroCounter(f) : null;
    hero.visible = !!hq; if (hq) { hero.position.set(...hq.at); hero.rotation.set(...hq.rot); }
    // belt line + bag, pile, pile carts (counter only)
    for (let k = 0; k < NB; k++) { const q = id === "counter" ? beltPack(k, f) : null; belt.set(k, q ? q.at : null, q?.rot); } belt.commit();
    pileSet(pile, id === "counter");
    pileCarts.forEach((c, k) => { c.visible = id === "counter"; const [x, z, yaw] = PILE_CARTS[k]; c.position.set(x, F, z); c.rotation.y = yaw; });
    // the main cart: pushed in aisle 7 / through the doors
    cart.visible = id !== "counter" && id !== "sign";
    if (id === "aisle") { cart.position.set(...cartAt(f)); cart.rotation.y = Math.PI; }
    if (id === "day2" || id === "pov") { const z = (id === "day2" ? zDay2 : zPov)(f); cart.position.set(DX, F, z - 0.72); cart.rotation.y = Math.PI; }
    const e = SCANS.map((s) => f - s).find((x) => x === 8 || x === 9);
    flash.visible = id === "counter"; (flash.material as THREE.MeshBasicMaterial).opacity = e === 8 ? 0.9 : e === 9 ? 0.5 : 0;
    // the front doors: the left leaf slides open (inside, behind the pier) for his entries
    const open = id === "day2" ? door2(f) : id === "pov" ? doorP(f) : id === "trucks" ? doorT(f) : 0;
    if (DYN.doorL) DYN.doorL.position.set(4 - 3.9 * open, 0, -0.14 - 0.2 * Math.min(1, open * 4));
    if (DYN.doorR) DYN.doorR.position.set(8, 0, -0.14);
    // the sign rides the left leaf
    const lx = DYN.doorL ? DYN.doorL.position.x - 4 : 0, lz = DYN.doorL ? DYN.doorL.position.z + 0.14 : 0;
    sign.g.position.set(HOOK_P[0] + lx, HOOK_P[1], HOOK_P[2] + lz);
    sign.g.visible = id === "sign"; // its inside face read SOLD OUT in the next-day shots
    sign.piv.rotation.set(id === "sign" ? -signSwing(f) : 0, id === "sign" ? signYaw(f) : 0, 0);
    void pick;
    s3(id, f, S);
    s4(id, f, S);
  };
};
/** PackSet has no visibility switch: show = the pile slots, hide = all zero-scale (cheap: only when the take changes) */
const PILE_SHOWN = new WeakMap<PackSet, boolean>();
const pileSet = (p: PackSet, show: boolean) => {
  if (PILE_SHOWN.get(p) === show) return; PILE_SHOWN.set(p, show);
  PILE_SLOTS.forEach((s, i) => p.set(i, show ? s.at : null, s.rot)); p.commit();
};

/** the clip: one StoryDef; a canvas shows take `pick(f)` */
export const makeFull = (pick: (f: number) => number): StoryDef => ({
  views: TAKES.map((t) => { const c = t.cam((t.a + t.b) / 2); return { ...t.view, pos: c.p, look: c.l, fov: c.fov } as View; }),
  lenses: TAKES.flatMap((t) => Array.from({ length: Math.ceil((t.b - t.a) / 8) + 1 }, (_, k) => { const c = t.cam(Math.min(t.b, t.a + k * 8)); return { p: c.p, l: c.l }; })),
  at: (f) => shotOf(pick(f), f),
  setup: makeProps(pick),
});
export const S12_DEBUG = { ZS, SPOT, HERO_I, U_END, PILE_N: PILE_SLOTS.length, SCANS };
