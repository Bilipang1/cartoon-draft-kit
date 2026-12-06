// Pudding scene 1 v5 on the user's VO (2026-11-10, plan out/pudding/PLAN_v2.md). v4 backup: scene1.ts.bak_v4.
// User on v4: "only two shelves he will go and grab", "when it said chocolate pudding then he will hold the chocolate pudding
// and it should be from a side profile angle", "why is he piling up on the side of the counter, it should be on the front of
// it", "that hand transition should be smooth and slow", "speed ramp for the video not for the sound".
// v5:
// - TWO aisle trips (aisles 7 + 6), the world clock ramps 1x -> timelapse -> 0.3x slow-mo on the 2nd tip -> 1x.
// - The pile stands on the CUSTOMER side in front of lane 4's counter (v4: at the belt-start end). He comes down the customer
//   aisle, tips into it, steps between the pile and the belt.
// - "chocolate pudding": he lifts a 4-pack off the pile and holds it up, shot side-on (profile) on a long lens.
// - One canvas, no dissolve: a slow 50 f move carries the lens from his hands onto the two-shot while he sets the pack on
//   the belt, loads cup after cup across his front, and she scans them.
import * as THREE from "three";
import type { StoryDef, Shot, View } from "./World";
import { STORE_POOLS } from "./World";
import { GUY, CASHIER, ArmPose } from "./toon";
import { put, putSide, gait, turnTo, smooth, clamp01, lerp, easeOut, take, toCard, Stage, CamInfo, FPS } from "./cast";
import { fittedCopy } from "./env";
import { XYZ, F, ss, L3, G, A, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R, tuck, makePack } from "./hook";
import { volunteer } from "./toon";
import { PackSet, heapSlots } from "./packs";
import { visemeAt } from "./mouth";

export const SCENE1_FRAMES = 330; // scene 1 (0-259) + scene 2a "back the next day" (259-330) on one continuous lens
export const S2A = 259;
const NF = SCENE1_FRAMES + 8;

// ---------------- the world clock (speed ramp, picture only) ----------------
const TIP_F = 72; // the 2nd load tips here: the brake into slow-mo lands on it
const rateAt = (f: number, R: number) => {
  if (f < 36) return 1;
  if (f < 50) return lerp(1, R, ss((f - 36) / 14)); // ramp up
  if (f < 64) return R; // timelapse
  if (f < 70) return lerp(R, 0.3, ss((f - 64) / 6)); // the brake
  if (f < 78) return 0.3; // slow-mo: the spill hangs in the air
  if (f < 84) return lerp(0.3, 1, ss((f - 78) / 6)); // back to 1x
  return 1;
};
const clock = (R: number) => { const w = [0]; for (let f = 1; f <= NF; f++) w.push(w[f - 1] + 0.5 * (rateAt(f - 1, R) + rateAt(f, R))); return w; };

// ---------------- his path in WORLD frames: [w, x, z, ease] ----------------
type Ease = "l" | "i" | "o" | "s";
const PILE: XYZ = [-4.1, F, -7.2]; // customer side, in front of lane 4's counter (counter x -2.45..-1.55, z -8.4..-5.2)
const D: [number, number] = [-3.6, -8.4], WAY: [number, number] = [-3.6, -10.8]; // down the customer aisle heading +z: the cart nose tips into the pile
const S: XYZ = [-2.85, F, -6.75]; // between the pile and the belt, beside the pile (two-shot: pile front-right, him left, her behind the counter)
const RUN = 0.2, HOLD = 10, DUMP = 6;
const KEYS: [number, number, number, Ease][] = (() => {
  const k: [number, number, number, Ease][] = [[0, 6.0, -0.9, "l"], [44, 5.0, -3.4, "l"]];
  const go = (x: number, z: number, e: Ease, v = RUN) => { const p = k[k.length - 1]; k.push([p[0] + Math.hypot(x - p[1], z - p[2]) / v, x, z, e]); };
  const hold = (n: number) => { const p = k[k.length - 1]; k.push([p[0] + n, p[1], p[2], "l"]); };
  for (const ax of [1.8, -1.8]) { go(ax, -12.6, "i"); go(ax, -16.8, "o"); hold(HOLD); go(ax, -12.6, "i"); go(WAY[0], WAY[1], "l"); go(D[0], D[1], "o"); hold(DUMP); }
  return k;
})();
const AISLE_TIMES = [0, 1].map((t) => { const b = 2 + t * 7; return { pick: KEYS[b + 1][0], dump: KEYS[b + 5][0] }; });
const W_TIP = AISLE_TIMES[1].dump;
const R = (() => { let lo = 1, hi = 60; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (clock(m)[TIP_F] < W_TIP) lo = m; else hi = m; } return (lo + hi) / 2; })();
const W = clock(R);
const wOf = (f: number) => { const g = Math.max(0, Math.min(NF, f)), i = Math.floor(g), u = g - i; return i >= NF ? W[NF] : lerp(W[i], W[i + 1], u); };
const W_END = KEYS[KEYS.length - 1][0]; // the 2nd tip's hold ends
const fOfW = (w: number) => { let f = 0; while (f < NF && W[f + 1] < w) f++; return f + (w - W[f]) / Math.max(1e-6, W[f + 1] - W[f]); };
const F_END = fOfW(W_END); // picture frame he lets go of the cart (~84)
KEYS.push([W_END + 6, -2.8, -8.2, "s"], [W_END + 14, S[0], S[2], "s"], [1e6, S[0], S[2], "l"]); // round the cart's flank to S
const ez = (e: Ease, u: number) => e === "i" ? u * u : e === "o" ? 1 - (1 - u) ** 2 : e === "s" ? smooth(u) : u;
const posW = (w: number): [number, number] => {
  let k = 1; while (k < KEYS.length - 1 && KEYS[k][0] < w) k++;
  const a = KEYS[k - 1], b = KEYS[k], u = clamp01((w - a[0]) / Math.max(1e-6, b[0] - a[0])), e = ez(b[3], u);
  return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
};
const WMAX = W[NF];
const DISTW: number[] = [0]; for (let w = 1; w <= WMAX + 2; w++) { const a = posW(w - 1), b = posW(w); DISTW.push(DISTW[w - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
const distW = (w: number) => { const i = Math.max(0, Math.min(DISTW.length - 2, Math.floor(w))); return lerp(DISTW[i], DISTW[i + 1], w - i); };
const headW = (w: number): [number, number] => { for (let s = 2; s < 40; s += 3) { const a = posW(w - s), b = posW(w + s), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l > 0.01) return [dx / l, dz / l]; } return [0, 1]; };
const PARK_W = W_END;
const SMX: number[] = Array.from({ length: NF + 1 }, (_, f) => { let s = 0, n = 0; for (let g = f - 9; g <= f + 9; g++) { s += posW(wOf(g))[0]; n++; } return s / n; });
const SMZ: number[] = Array.from({ length: NF + 1 }, (_, f) => { let s = 0, n = 0; for (let g = f - 9; g <= f + 9; g++) { s += posW(wOf(g))[1]; n++; } return s / n; });

// ---------------- the cart (pushed 0.72 m ahead; tips its load about the front wheels) ----------------
const CART_D = 0.72, PIV = 0.38;
const cartPose = (w: number) => {
  const g = Math.min(w, PARK_W), p = posW(g), h = headW(Math.min(g, PARK_W - DUMP - 1)), yaw = Math.atan2(h[0], h[1]);
  let pitch = 0;
  for (const { dump } of AISLE_TIMES) { const k = w - dump; if (k < 0 || k > DUMP + 4) continue; pitch = k < 1 ? -0.06 * smooth(k) : k < 3 ? lerp(-0.06, 0.78, easeOut((k - 1) / 2)) : 0.78 * (1 - smooth((k - DUMP + 1) / 4)); }
  return { pos: [p[0] + h[0] * CART_D, F, p[1] + h[1] * CART_D] as XYZ, yaw, pitch };
};
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(0, 0, 0, "YXZ"), V3 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
const cartMatrix = (w: number) => {
  const c = cartPose(w); EU.set(c.pitch, c.yaw, 0); Q.setFromEuler(EU);
  M.compose(V3.set(0, 0, 0), Q, ONE);
  const off = new THREE.Vector3(0, 0, -PIV).applyMatrix4(M).add(new THREE.Vector3(0, 0, PIV).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw));
  M.setPosition(c.pos[0] + off.x, c.pos[1] + off.y, c.pos[2] + off.z); return { m: M.clone(), ...c };
};
const LOADN = 36; // r3: 6 layers heaped over the rim (r2: 60 = a column twice his height)
const LOCAL = heapSlots([0, 0.46, 0.04], LOADN, 5, false);

// ---------------- the packs ----------------
const NP = 2 * LOADN;
const PILE_SLOTS: { at: XYZ; rot: XYZ }[] = (() => {
  const out: { at: XYZ; rot: XYZ }[] = [], hh = (i: number) => { const v = Math.sin(i * 57.3 + 9.1) * 43758.5453; return v - Math.floor(v); };
  for (let L = 0; out.length < NP; L++) {
    const r = Math.max(0.12, 0.9 - 0.06 * L), pts: [number, number][] = [];
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = (i + (j % 2) * 0.5 + (L % 2) * 0.25) * 0.2, z = j * 0.18; if (Math.hypot(x, z) <= r) pts.push([x, z]); }
    pts.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    for (const [x, z] of pts) { if (out.length >= NP) break; const n = out.length; out.push({ at: [PILE[0] + x + (hh(n) - 0.5) * 0.06, F + L * 0.078, PILE[2] + z + (hh(n + 3) - 0.5) * 0.06], rot: [(hh(n + 5) - 0.5) * 0.6, hh(n + 7) * 6.28, (hh(n + 9) - 0.5) * 0.6] }); }
  }
  return out;
})();
// the packs he takes off the pile: the trip-2 slots nearest his reach on his side (the hero first, then 4 loads for the belt)
const REACH_P: XYZ = [-3.4, F + 0.8, -6.7];
const TAKEN: number[] = Array.from({ length: NP - LOADN }, (_, k) => LOADN + k).sort((a, b) => {
  const d = (i: number) => { const p = PILE_SLOTS[i].at; return Math.hypot(p[0] - REACH_P[0], (p[1] - REACH_P[1]) * 0.7, p[2] - REACH_P[2]); };
  return d(a) - d(b);
}).slice(0, 7); // r3: hero + 6 loads (he keeps loading through her line: no dead hold)
const HERO = TAKEN[0];
const LIFT0 = 94, LIFT1 = 104, PLACE0 = 130, PLACE1 = 140; // "chocolate"@98 he lifts it, "pudding"@106 it is up at his chest
const LOADS = [156, 168, 180, 192, 214, 236]; // frame each loaded pack touches the belt (pick starts 10 f before)
const BELT_X = -2.0, BELT_Y = 1.052, BELT_END = -5.45, BELT_V = 0.1, GAP = 0.27, DROP_Z = -6.65;
const SCAN_P: XYZ = [-1.98, 0.98, -4.56];
const BAG = heapSlots([-2.02, 0.79, -4.02], 12, 9).map((s, i) => ({ ...s, at: [s.at[0] + ((i % 4) - 1.5) * 0.06, s.at[1], s.at[2]] as XYZ }));
const SCANS = [162, 178, 190]; // she scans belt packs 0..2, then looks up at the pile ("goes,"@190)
export const BEEPS = SCANS.map((s) => s + 6);
export const CLATTERS = AISLE_TIMES.map(({ dump }) => Math.round(fOfW(dump + 1.5)));
const flyTo = (a: XYZ, b: XYZ, T: number, g: number, lift = 0): XYZ => { const vy = (b[1] - a[1]) / T + 0.5 * G * T + lift; return [lerp(a[0], b[0], g / T), a[1] + vy * g - 0.5 * G * g * g, lerp(a[2], b[2], g / T)]; };
const spinR = (i: number, g: number): XYZ => [(((i * 7) % 5) - 2) * 0.09 * g, (((i * 3) % 7) - 3) * 0.07 * g, (((i * 5) % 4) - 1.5) * 0.08 * g];
const hop = (h: number) => 0.035 * Math.abs(Math.sin((Math.PI * h) / 5)) * Math.exp(-h / 4);

// his chest point for the profile hold (in front of him toward the counter, +x)
const CHEST: XYZ = [S[0] + 0.24, F + 0.94, S[2]]; // = the profile card's hands (bodySide hold, up 0)
const beltAt = (k: number, t0: number, f: number): XYZ => { // belt pack k (0 = hero), set down at t0 at DROP_Z, conveyed to the queue
  const done = SCANS.filter((s) => f >= s + 3).length, lim = BELT_END - GAP * Math.max(0, k - done);
  return [BELT_X, BELT_Y + hop(f - t0), Math.min(lim, DROP_Z + BELT_V * Math.max(0, f - t0))];
};
const scanPath = (from: XYZ, s: number, b: number, f: number, rot0: XYZ): { at: XYZ; rot: XYZ } | null => {
  const e = f - s;
  if (e < 3) return null;
  if (e < 9) { const u = smooth((e - 3) / 6); return { at: [lerp(from[0], SCAN_P[0], u), lerp(from[1] + 0.02, SCAN_P[1], u) + 0.08 * Math.sin(Math.PI * u), lerp(from[2], SCAN_P[2], u)], rot: [rot0[0], rot0[1] + 0.5 * u, 0.2 * Math.sin(Math.PI * u)] }; }
  const bs = BAG[b], gg = e - 9, Tt = 6;
  if (gg < Tt) return { at: flyTo(SCAN_P, bs.at, Tt, gg, 0.02), rot: spinR(b + 3, gg) };
  return { at: [bs.at[0], bs.at[1] + hop(gg - Tt), bs.at[2]], rot: bs.rot };
};
/** a taken pack: k = 0 hero (lift, profile hold, set on the belt), k = 1..4 loads (pick, carried across his front, belt) */
const takenAt = (k: number, f: number): { at: XYZ; rot: XYZ } | null => {
  const slot = PILE_SLOTS[TAKEN[k]], beltRot: XYZ = [0, Math.PI / 2 + 0.12 * k, 0];
  const t0 = k === 0 ? PLACE1 : LOADS[k - 1], s = SCANS[k];
  if (s !== undefined && f >= s + 3) return scanPath([BELT_X, BELT_Y, BELT_END], s, k, f, beltRot);
  if (f >= t0) return { at: beltAt(k, t0, f), rot: beltRot };
  if (k === 0) {
    if (f < LIFT0) return null;
    if (f < LIFT1) { const u = ss((f - LIFT0) / (LIFT1 - LIFT0)); return { at: [lerp(slot.at[0], CHEST[0], u), lerp(slot.at[1], CHEST[1], u) + 0.1 * Math.sin(Math.PI * u), lerp(slot.at[2], CHEST[2], u)], rot: [slot.rot[0] * (1 - u), lerp(slot.rot[1], 0, u), slot.rot[2] * (1 - u)] }; }
    const bob = 0.01 * Math.sin((f - LIFT1) * 0.3);
    if (f < PLACE0) return { at: [CHEST[0], CHEST[1] + bob, CHEST[2]], rot: [0, 0, 0] }; // label band side-on to the profile lens
    const u = ss((f - PLACE0) / (PLACE1 - PLACE0)), d: XYZ = [BELT_X, BELT_Y, DROP_Z];
    return { at: [lerp(CHEST[0], d[0], u), lerp(CHEST[1], d[1], u) + 0.06 * Math.sin(Math.PI * u), lerp(CHEST[2], d[2], u)], rot: [0, (Math.PI / 2) * u, 0] };
  }
  const p0 = t0 - 10; // reach 0-4, grab, carry 4-10 across his front (an arc over the gap)
  if (f < p0 + 4) return null;
  const u = smooth((f - p0 - 4) / 6), d: XYZ = [BELT_X, BELT_Y, DROP_Z + 0.04 * k];
  return { at: [lerp(slot.at[0], d[0], u), lerp(slot.at[1], d[1], u) + 0.22 * Math.sin(Math.PI * u), lerp(slot.at[2], d[2], u)], rot: [slot.rot[0] * (1 - u), lerp(slot.rot[1], beltRot[1], u), slot.rot[2] * (1 - u)] };
};
export const heroScale = (f: number) => (f < LIFT0 ? 1 : f < LIFT0 + 6 ? lerp(1, 1.8, smooth((f - LIFT0) / 6)) : f < PLACE0 ? 1.8 : f < PLACE1 ? lerp(1.8, 1, smooth((f - PLACE0) / (PLACE1 - PLACE0))) : 1);
const TAKEN_K = new Map(TAKEN.map((i, k) => [i, k]));

const packAt = (i: number, f: number): { at: XYZ; rot: XYZ } | null => {
  const w = wOf(f), trip = Math.floor(i / LOADN), j = i % LOADN, T = AISLE_TIMES[trip], t0 = T.pick + (j / LOADN) * HOLD;
  if (w < t0) return null; // still on a shelf
  const leave = T.dump + 1.2 + (LOADN - 1 - j) * 0.04; // the top of the tower goes first
  if (w < leave) {
    const p = new THREE.Vector3(...LOCAL[j].at).applyMatrix4(cartMatrix(w).m), inC: XYZ = [p.x, p.y, p.z], g = w - t0;
    if (g < 3) { const ax = posW(t0)[0], side = j % 2 ? 1 : -1, sh: XYZ = [ax + side * 1.0, F + 0.5 + (j % 3) * 0.36, p.z + ((j % 5) - 2) * 0.15]; return { at: flyTo(sh, inC, 3, g, 0.02), rot: spinR(i, g) }; } // raked off the shelf
    const cp = cartPose(w); return { at: inC, rot: [LOCAL[j].rot[0] + cp.pitch, LOCAL[j].rot[1] + cp.yaw, LOCAL[j].rot[2]] };
  }
  const tk = TAKEN_K.get(i);
  if (tk !== undefined && f >= (tk === 0 ? LIFT0 : LOADS[tk - 1] - 6)) return takenAt(tk, f);
  const s0v = new THREE.Vector3(...LOCAL[j].at).applyMatrix4(cartMatrix(leave).m), s0: XYZ = [s0v.x, s0v.y, s0v.z];
  const ps = PILE_SLOTS[i], Tp = 8 + (j % 3), g = w - leave;
  if (g < Tp) return { at: flyTo(s0, ps.at, Tp, g, 0.035), rot: spinR(i, g) }; // the slow-mo spill arcs high over the pile
  const h = g - Tp, q = smooth(h / 6), r = spinR(i, Tp);
  return { at: [ps.at[0], ps.at[1] + hop(h), ps.at[2]], rot: [lerp(r[0], ps.rot[0], q), lerp(r[1], ps.rot[1], q), lerp(r[2], ps.rot[2], q)] };
};

// ---------------- scene 2a "back the next day, and the next" (picture frames, a timelapse with the sky cycling outside) ----------------
type Pt = [number, number];
/** a route through points in [t0, t1] picture frames at constant speed; `holds` = {point index: frames to stand there} */
const route = (t0: number, t1: number, pts: Pt[], holds: Record<number, number> = {}) => {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = segs.reduce((a, b) => a + b, 0);
  const hold = Object.values(holds).reduce((a, b) => a + b, 0), k = (t1 - t0 - hold) / tot, K: [number, number, number][] = [[t0, ...pts[0]]];
  let t = t0 + (holds[0] ?? 0); if (holds[0]) K.push([t, ...pts[0]]);
  segs.forEach((d, i) => { t += d * k; K.push([t, ...pts[i + 1]]); if (holds[i + 1]) { t += holds[i + 1]; K.push([t, ...pts[i + 1]]); } });
  return K;
};
const LOAD_A0 = 263, LOAD_A1 = 268, B0 = 284;
const R2A = [...route(S2A, LOAD_A0, [[S[0], S[2]], [-3.6, -8.4]]), ...route(LOAD_A1, B0, [[-3.6, -8.4], [-3.6, -4.6], [6.5, 4.0], [10.5, 12.0]]).map((k, i) => (i === 0 ? [LOAD_A1, k[1], k[2]] as [number, number, number] : k)),
  ...route(B0, 338, [[10.5, 12.0], [6.5, 4.0], [1.8, -11.5], [1.8, -14.0], [1.8, -11.8], [-3.6, -8.4], [-3.6, -6.3], [-3.6, -4.4], [6.5, 4.0], [10.5, 12.0]], { 3: 2, 6: 5 })];
const at2a = (f: number): Pt => { let k = 1; while (k < R2A.length - 1 && R2A[k][0] < f) k++; const a = R2A[k - 1], b = R2A[k], u = clamp01((f - a[0]) / Math.max(1e-6, b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
const head2a = (f: number): Pt => { if (f < LOAD_A1 + 1) return [0, 1]; for (let s = 1; s < 12; s++) { const a = at2a(f - s), b = at2a(f + s), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l > 0.05) return [dx / l, dz / l]; } return [0, 1]; };
const DIP_F = R2A.find((k, i) => i > 0 && k[1] === 1.8 && k[2] === -14.0)![0]; // reaching the shelf (day 2)
const CTR = R2A.filter((k) => k[1] === -3.6 && k[2] === -6.3).map((k) => k[0]); // at the counter [arrive, leave]
const cart2a = (f: number) => {
  if (f < LOAD_A0) { const c = cartMatrix(W_END + 20); return c; } // parked where the 2nd load tipped
  const p = at2a(f), h = head2a(f), yaw = Math.atan2(h[0], h[1]); EU.set(0, yaw, 0); Q.setFromEuler(EU);
  M.compose(V3.set(p[0] + h[0] * CART_D, F, p[1] + h[1] * CART_D), Q, ONE); return { m: M.clone(), pos: [p[0] + h[0] * CART_D, F, p[1] + h[1] * CART_D] as XYZ, yaw, pitch: 0 };
};
const PILE_RANK = new Map<number, number>(); { let r = 0; for (let i = 0; i < NP; i++) if (!TAKEN_K.has(i)) PILE_RANK.set(i, r++); }
const pack2a = (i: number, f: number): { at: XYZ; rot: XYZ } | null => {
  const tk = TAKEN_K.get(i);
  if (tk !== undefined) return takenAt(tk, f); // bagged / on the belt
  const r = PILE_RANK.get(i)!, slot = LOCAL[r % LOADN], lift = 0.45 * Math.floor(r / LOADN), inCart = (c: { m: THREE.Matrix4; yaw: number }): { at: XYZ; rot: XYZ } => { const q = new THREE.Vector3(slot.at[0], slot.at[1] + lift, slot.at[2]).applyMatrix4(c.m); return { at: [q.x, q.y, q.z], rot: [slot.rot[0], slot.rot[1] + c.yaw, slot.rot[2]] }; };
  const out = (c: { pos: XYZ }) => c.pos[2] > 7.5; // past the doors into the lot: off frame
  if (f < DIP_F - 3) { // day 1: the pile goes into the cart (timelapse), out of the door with him
    const ts = S2A + 1 + (8 * r) / NP;
    if (f < ts) return { at: PILE_SLOTS[i].at, rot: PILE_SLOTS[i].rot };
    const c = cart2a(f); if (out(c) || f >= B0) return null;
    if (f < ts + 3) { const e = inCart(cart2a(ts + 3)); return { at: flyTo(PILE_SLOTS[i].at, e.at, 3, f - ts, 0.02), rot: spinR(i, f - ts) }; }
    return inCart(c);
  }
  if (r >= LOADN) return null; // day 2: one cart load raked off aisle 7
  const ts = DIP_F - 2 + (3 * r) / LOADN, c = cart2a(f); if (out(c) && f > DIP_F + 10) return null;
  if (f < ts) return null;
  if (f < ts + 3) { const sh: XYZ = [1.8 + (r % 2 ? 1 : -1), F + 0.5 + (r % 3) * 0.36, -14.4 + ((r % 5) - 2) * 0.15], e = inCart(cart2a(ts + 3)); return { at: flyTo(sh, e.at, 3, f - ts, 0.02), rot: spinR(i, f - ts) }; }
  return inCart(c);
};
const SM2A: Pt[] = Array.from({ length: NF - S2A + 1 }, (_, k) => { let x = 0, z = 0, n = 0; for (let g = S2A + k - 10; g <= S2A + k + 10; g++) { const p = at2a(Math.max(S2A, g)); x += p[0]; z += p[1]; n++; } return [x / n, z / n]; });
const SKY2A = (f: number): View["sky"] => (f < 270 ? "day" : f < 276 ? "golden" : f < 284 ? "night" : f < 288 ? "golden" : "day");

// ---------------- the lenses ----------------
type Cam = { p: XYZ; l: XYZ; fov: number };
const walkCam = (f: number): Cam => { const w = wOf(f), g = posW(w), h = headW(w); return { p: [g[0] + h[0] * 3.4 + h[1] * 0.9, 1.15, g[1] + h[1] * 3.4 - h[0] * 0.9], l: [g[0], 1.0, g[1]], fov: 50 }; }; // r2: 3.4 m ahead of him (r1 let him lunge past the lens)
const railCam = (f: number): Cam => { // timelapse: rides above the gondola tops, him centred (his path smoothed +-9 f)
  const i = Math.max(0, Math.min(NF, Math.round(f))), sx = SMX[i], sz = SMZ[i];
  return { p: [sx, 4.5, sz + 5.6], l: [sx, 0.3, sz - 1.2], fov: 56 }; // r3: under the roof (6.2 m = solid grey roof), steeper (r2: a gondola top filled the frame) // over the aisle he is in (v5a: over a gondola top)
};
const SPILL: Cam = { p: [-4.4, 2.6, -2.4], l: [-3.75, 0.85, -7.25], fov: 46 }; // r3: in front-left of him: the cart tips toward the lens (r2: behind = his back; r1: his body filled the frame)
const PROF: Cam = { p: [S[0], 1.35, S[2] - 4.4], l: [S[0], 1.15, S[2]], fov: 32 }; // r3: whole body at 4.4 m (r2: legs + head cut) // r2: head to waist at 2.6 m (r1: body only, head cut)
const C2A: Cam = { p: [-3.3, 3.9, -11.4], l: [0.5, 0.6, -1.0], fov: 56 }; // r3: TT rises and looks on down the store: lane 4 + pile mid-frame, the doors + glass front beyond, so his trips stay in frame (r2: he left the frame for 2 s)
const TT: Cam = { p: [-3.4, 2.1, -11.9], l: [-2.25, 1.25, -6.4], fov: 46 }; // r3: down the customer aisle, him + her 13.5 deg apart, the pile at the right edge (r2: 5 deg = his head on her face; 26 deg = both on the 9:16 edges; from x -7.9 lane 3's counter blocked)
const camAt = (f: number): Cam => {
  if (f <= 36) return walkCam(f);
  if (f <= 58) { // crane up onto the rail; the look stays on him
    const a = walkCam(f), b = railCam(f), g = posW(wOf(f)), me: XYZ = [g[0], 0.9, g[1]];
    const ry = ss((f - 36) / 20), rx = ss((f - 42) / 16), sl = ss((f - 48) / 10);
    return { p: [lerp(a.p[0], b.p[0], rx), lerp(a.p[1], b.p[1], ry), lerp(a.p[2], b.p[2], rx)], l: L3(me, b.l, sl), fov: lerp(50, 54, rx) };
  }
  if (f <= 62) return railCam(f);
  if (f <= 80) { const u = ss((f - 62) / 18), ul = ss(Math.min(1, (f - 62) / 10)), r = railCam(Math.min(f, 66)); return { p: L3(r.p, SPILL.p, u), l: L3(r.l, SPILL.l, ul), fov: lerp(r.fov, SPILL.fov, u) }; } // the look lands on the spill first (no floor-only frames)
  if (f <= 86) return SPILL;
  if (f <= 104) { // r3: orbit round the open-floor side (-x) to the profile lens (a straight move crossed the pile)
    const u = ss((f - 86) / 18), a0 = Math.atan2(SPILL.p[0] - S[0], SPILL.p[2] - S[2]), a1 = Math.atan2(PROF.p[0] - S[0], PROF.p[2] - S[2]);
    const r0 = Math.hypot(SPILL.p[0] - S[0], SPILL.p[2] - S[2]), r1 = Math.hypot(PROF.p[0] - S[0], PROF.p[2] - S[2]), a = lerp(a0 < 0 ? a0 + 2 * Math.PI : a0, a1, u), r = lerp(r0, r1, u);
    return { p: [S[0] + r * Math.sin(a), lerp(SPILL.p[1], PROF.p[1], u) + 1.3 * Math.sin(Math.PI * u), S[2] + r * Math.cos(a)], l: L3(SPILL.l, PROF.l, u), fov: lerp(SPILL.fov, PROF.fov, u) }; } // crane over lane 3's counter mid-orbit
  const push = (g: number) => { const u = clamp01((g - 104) / 36); return { p: L3(PROF.p, PROF.l, 0.05 * u), l: PROF.l, fov: 32 } as Cam; };
  if (f <= 140) return push(f);
  const P1 = push(140);
  if (f <= 188) { // r3: orbit round him on the open-floor side (-x) from the profile to the two-shot; he turns to the lens as it goes
    const u = ss((f - 140) / 48), a0 = Math.atan2(P1.p[0] - S[0], P1.p[2] - S[2]), a1 = Math.atan2(TT.p[0] - S[0], TT.p[2] - S[2]) + 2 * Math.PI;
    const r0 = Math.hypot(P1.p[0] - S[0], P1.p[2] - S[2]), r1 = Math.hypot(TT.p[0] - S[0], TT.p[2] - S[2]), a = lerp(a0, a1, u), r = lerp(r0, r1, u);
    return { p: [S[0] + r * Math.sin(a), lerp(P1.p[1], TT.p[1], u), S[2] + r * Math.cos(a)], l: L3(P1.l, TT.l, u), fov: lerp(P1.fov, TT.fov, u) };
  }
  const tt = (g: number): Cam => ({ p: L3(TT.p, TT.l, Math.min(0.1, (g - 188) * 0.0012)), l: TT.l, fov: TT.fov });
  if (f <= S2A) return tt(f);
  // r3: the 2a timelapse lens FOLLOWS him (LESSONS: a timelapse lens follows) from high on his -x side; his path smoothed +-10 f
  // r3c: a follow lens flew into the front wall twice: ONE fixed high lens inside by the front, looking back over lane 4, the pile and the aisles;
  // he loads the pile, walks out under the lens, comes back in from behind it into the aisles and returns to her lane (out of frame only outside)
  const fol: Cam = { p: [1.5, 3.6, -1.6], l: [-2.6, 0.9, -6.8], fov: 54 };
  const a = tt(S2A), u = ss((f - S2A) / 14), C: XYZ = [-5.4, 4.2, -4.6], q = L3(L3(a.p, C, u), L3(C, fol.p, u), u), lk = L3(a.l, fol.l, u); return { p: q, l: [lk[0], lk[1] + 0.5 * Math.sin(Math.PI * u), lk[2]], fov: lerp(a.fov, fol.fov, u) }; // r3d: round the customer side of lane 4 (a crane over the belt filled 6 f with its top)
};

// ---------------- the cast ----------------
const CA: XYZ = [-1.18, F, -5.4], CA_DIR: [number, number] = [-0.62, 0.78];
const LIFT_L = A([-0.3, 0.15], [-0.2, -0.15]), LIFT_R = mir(LIFT_L);
const LINE0 = 205, LINE1 = 259, SHOCK = 192;
const dirTo = (from: XYZ, to: XYZ): [number, number] => { const dx = to[0] - from[0], dz = to[2] - from[2], m = Math.hypot(dx, dz) || 1; return [dx / m, dz / m]; };
/** r2 store life (AUDIT R3: an empty store): cashiers on lanes 2-3, shoppers looping aisle mouth -> lane -> next aisle mouth */
const OTHER_CA: XYZ[] = [[-9.18, F, -5.4], [-5.18, F, -5.4]];
const SHOP = [{ a: [-12.2, -12.0], b: [-12.0, -3.4], c: [-11.2, -12.0], T: 150, o: 0 } /* between lanes 1 and 2 */, { a: [5.4, -12.0], b: [7.5, -3.0], c: [9.0, -12.0], T: 170, o: 60 }, { a: [12.6, -12.0], b: [14.0, -2.8], c: [16.2, -12.0], T: 190, o: 110 }];
const extras = (f: number, cam: CamInfo, out: Stage, t: number, fast: boolean) => {
  OTHER_CA.forEach((p, k) => put(out, cam, t, { ...CASHIER, hair: k ? "#2e2119" : "#c9a050", backHair: k ? "#2e2119" : "#c9a050" }, "ca" + k, 20 + k, p[0], p[1], p[2], { expr: "smile", arms: { l: REST_L, r: REST_R } }, [-0.6, 0.8]));
  SHOP.forEach((s, k) => {
    const rate = fast ? 6 : 1, u = (((f * rate + s.o) % s.T) + s.T) % s.T / s.T, seg = u < 0.4 ? 0 : u < 0.8 ? 1 : 2, v = seg === 0 ? u / 0.4 : seg === 1 ? (u - 0.4) / 0.4 : (u - 0.8) / 0.2;
    const P = [s.a, s.b, s.c, s.a][seg], Q = [s.a, s.b, s.c, s.a][seg + 1], x = lerp(P[0], Q[0], v), z = lerp(P[1], Q[1], v), d = dirTo([P[0], 0, P[1]], [Q[0], 0, Q[1]]);
    put(out, cam, t, volunteer(k + 1), "shop" + k, 30 + k, x, F, z, { expr: "neutral", mode: "stroll", phase: (f * rate / 14 + k * 0.3) % 1, stride: 1, arms: { l: REST_L, r: REST_R } }, d);
  });
};
const stage = (f: number) => (cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, sR = Math.sign(cam.right.x) || 1;
  extras(f, cam, out, t, f > S2A);
  if (f > S2A) return stage2a(f, cam, out, t, sR);
  const w = wOf(f), p = posW(w), v = distW(wOf(f + 1)) - distW(w), rate = wOf(f + 1) - w, vw = v / Math.max(rate, 0.01);
  const gt = rate > 1.6 ? { mode: "run" as const, phase: (f / 5) % 1, stride: 1 } : gait((g) => distW(wOf(g)), -1, f, vw > 0.09 ? "run" : "stroll", vw > 0.09 ? 0.16 : 0.06, 0.2);
  let l: ArmPose = PUSH_L, r: ArmPose = PUSH_R, crouch = 0;
  for (const { dump } of AISLE_TIMES) { const k = w - dump; if (k >= 0 && k <= DUMP + 2) { const u = k < 1 ? 0 : k < 3 ? easeOut((k - 1) / 2) : 1 - smooth((k - DUMP) / 2); l = mixA(PUSH_L, LIFT_L, u); r = mixA(PUSH_R, LIFT_R, u); crouch = k < 1 ? 0.25 * smooth(k) : 0.25 * (1 - u); } }
  if (w >= PARK_W) { const u = smooth((w - PARK_W) / 4); l = mixA(PUSH_L, REST_L, u); r = mixA(PUSH_R, REST_R, u); }
  const me: XYZ = [p[0], F, p[1]], rv = cam.right;
  const hand = (q: XYZ, hold: ArmPose["hold"], len = 1.0): ArmPose => ({ abs: true, e: [0, 0], h: toCard(cam, me, q), hold, front: true, len });
  // the hero: reach down to the pile flank, lift, hold at the chest (both hands on the flanks), set it on the belt
  const hero = takenAt(0, f);
  if (f >= LIFT0 - 8 && f < LIFT0) { const k = smooth((f - LIFT0 + 8) / 8); l = mixA(REST_L, tuck, k); r = mixA(REST_R, mir(tuck), k); crouch = 0.3 * k; }
  else if (hero && f < PLACE1) {
    const hw = 0.2 * heroScale(f), a = hero.at; // hands on the flanks of the 1.8x hero pack
    l = hand([a[0] - rv.x * hw, a[1] + 0.025, a[2] - rv.z * hw], "grab", 0.9); r = hand([a[0] + rv.x * hw, a[1] + 0.025, a[2] + rv.z * hw], "grab", 0.9);
    if (f < LIFT1) crouch = 0.3 * (1 - smooth((f - LIFT0) / (LIFT1 - LIFT0)));
    if (f >= PLACE0) crouch = 0.12 * Math.sin(Math.PI * (f - PLACE0) / (PLACE1 - PLACE0));
  } else if (f >= PLACE1 && f < LOADS[0] - 10) { const k = smooth((f - PLACE1) / 6); l = mixA(tuck, REST_L, k); r = mixA(mir(tuck), REST_R, k); }
  // cup after cup: the pile-side hand picks, carries across his front, sets it on the belt; the other hand rests
  const pileRight = (PILE[0] - S[0]) * rv.x + (PILE[2] - S[2]) * rv.z > 0;
  for (let k = 1; k <= LOADS.length; k++) {
    const t0 = LOADS[k - 1], p0 = t0 - 10, e = f - p0; if (e < 0 || e >= 13) continue;
    const slot = PILE_SLOTS[TAKEN[k]].at, q = takenAt(k, f);
    const wp: XYZ = e < 4 ? L3([S[0] - 0.15, F + 1.0, S[2] - 0.1], [slot[0], slot[1] + 0.05, slot[2]], ss(e / 4)) : e < 10 && q ? [q.at[0], q.at[1] + 0.05, q.at[2]] : L3([BELT_X, BELT_Y + 0.05, DROP_Z], [S[0] - 0.1, F + 0.95, S[2] - 0.1], ss((e - 10) / 3));
    const arm = hand(wp, e >= 4 && e < 10 ? "grab" : "open", 1.1);
    if (pileRight) { r = arm; l = REST_L; } else { l = arm; r = REST_R; }
    crouch = e < 5 ? 0.18 * Math.sin((Math.PI * e) / 5) : 0;
  }
  let dir: [number, number];
  const toTT = dirTo(S, TT.p);
  if (w < W_END + 1) dir = headW(w);
  else if (f < LIFT0 - 8) dir = turnTo(headW(W_END + 2), [-0.6, -0.8], (f - F_END) / 8); // stepping round, toward the pile flank
  else if (f < LIFT1) dir = turnTo([-0.6, -0.8], [1, 0], (f - LIFT0 - 2) / 8); // lifts it and turns to the counter: profile
  else if (f < 140) dir = [1, 0];
  else dir = f < 188 ? turnTo([1, 0], dirTo(S, cam.pos.toArray() as XYZ), (f - 140) / 8) : turnTo([1, 0], toTT, 1); // r3: turns to the orbiting lens
  const walking = w < W_END + 10.5 && v > 0.002;
  if (f >= LIFT1 && f < PLACE0) putSide(out, cam, t, GUY, "guy", 1, p[0], F, p[1], { mode: "stand", hold: "grab", up: 0, expr: "grin", mirror: cam.right.x < 0 }, [100 / FPS]); // "chocolate pudding": the profile hold
  else put(out, cam, t, GUY, "guy", 1, p[0], F, p[1], { expr: f < 100 ? "smile_closed" : "grin", swaps: [100 / FPS], mode: walking ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l, r }, crouch }, dir);
  // her: scans the belt packs, then the shock take and her line
  let sh: ArmPose = REST_R;
  for (let k = 0; k < SCANS.length; k++) {
    const s = SCANS[k], e = f - s; if (e < 0 || e >= 13) continue;
    const q = takenAt(k, f), from: XYZ = [BELT_X, BELT_Y, BELT_END];
    const wp: XYZ = e >= 3 && e < 9 && q ? [q.at[0], q.at[1] + 0.07, q.at[2]] : e < 3 ? L3([SCAN_P[0] + 0.12, SCAN_P[1] + 0.12, SCAN_P[2] - 0.1], [from[0], from[1] + 0.07, from[2]], smooth(e / 3)) : L3([SCAN_P[0], SCAN_P[1] + 0.07, SCAN_P[2]], [SCAN_P[0] + 0.12, SCAN_P[1] + 0.12, SCAN_P[2] - 0.1], smooth((e - 9) / 4));
    sh = { abs: true, e: [0, 0], h: toCard(cam, CA, wp), hold: e >= 3 && e < 9 ? "grab" : "open", front: true, len: 1.0 };
  }
  const ha = sR > 0 ? { l: sh, r: REST_R } : { l: REST_L, r: sh };
  const tk = take(f - SHOCK), talk = visemeAt(f, LINE0, LINE1);
  const toL = dirTo(CA, cam.pos.toArray() as XYZ), herDir = turnTo(CA_DIR, toL, 0.45);
  put(out, cam, t, CASHIER, "cashier", 2, CA[0], F, CA[2], {
    expr: f < SHOCK ? "smile" : f < LINE0 - 2 ? "shock" : "nervous", swaps: [SHOCK / FPS, (LINE0 - 2) / FPS], arms: ha,
    browUp: f >= SHOCK ? (f < LINE0 ? 4 * Math.min(1, tk) : 3) : 0, headUp: f >= SHOCK && f < SHOCK + 10 ? 0.05 * tk : 0,
    look: f >= SHOCK - 8 && f < SHOCK + 6 ? -0.9 : undefined, talk,
  }, herDir);
  return out;
};

/** 2a: he loads the pile into his cart and leaves; next day in again, a cart load off aisle 7, through her lane, out */
const SCAN2A = CTR.length ? [CTR[0] + 1, CTR[0] + 4] : [];
const stage2a = (f: number, cam: CamInfo, out: Stage, t: number, sR: number): Stage => {
  const p = at2a(f), mv = Math.hypot(at2a(f + 1)[0] - p[0], at2a(f + 1)[1] - p[1]) > 0.01, pushing = f >= LOAD_A0;
  const arms = pushing && f > LOAD_A1 - 1 ? { l: PUSH_L, r: PUSH_R } : { l: REST_L, r: REST_R };
  put(out, cam, t, GUY, "guy", 1, p[0], F, p[1], { expr: "grin", mode: mv ? "run" : "stand", phase: (f / 4) % 1, stride: 1, arms }, f < LOAD_A0 ? dirTo(S, [-3.6, F, -8.4]) : head2a(f));
  let sh: ArmPose = REST_R; for (const s of SCAN2A) { const e = f - s; if (e >= 0 && e < 3) sh = { abs: true, e: [0, 0], h: toCard(cam, CA, [SCAN_P[0] - 0.1, SCAN_P[1] + 0.1, SCAN_P[2] - 0.2]), hold: "grab", front: true, len: 1.0 }; }
  const SW = 300; // her face sinks: nervous -> dazed the next day
  put(out, cam, t, CASHIER, "cashier", 2, CA[0], F, CA[2], { expr: f < SW ? "nervous" : "dazed", swaps: [SW / FPS], arms: sR > 0 ? { l: sh, r: REST_R } : { l: REST_L, r: sh }, browUp: f < SW ? 3 : 0 }, turnTo(CA_DIR, dirTo(CA, cam.pos.toArray() as XYZ), 0.45));
  return out;
};

const VIEW: Omit<View, "pos" | "look" | "fov"> = { name: "scene1", light: "interior", sky: "day", over: STORE_POOLS, R: 26, cInf: 0, az: 150, el: 74 };
export const SCENE1_LENSES = Array.from({ length: Math.ceil(SCENE1_FRAMES / 6) + 1 }, (_, k) => { const c = camAt(Math.min(SCENE1_FRAMES, k * 6)); return { p: c.p, l: c.l }; });
export const scene1Shot = (f: number): Shot => {
  const g = Math.max(0, Math.min(f, SCENE1_FRAMES)), c = camAt(g);
  return { vi: 0, f: g, v: { ...VIEW, pos: c.p, look: c.l, fov: c.fov, sunFw: [0.15, -1], sky: g > S2A ? SKY2A(g) : "day", pud: g > S2A ? (g >= DIP_F || g < 276 ? "empty" : undefined) : wOf(g) >= AISLE_TIMES[0].pick + 2 ? "empty" : undefined, cInf: g >= 100 && g < 132 ? 1.2 : 0 } as View, stage: stage(g), data: { s1: g } };
};
/** scene 1's own 3D props (packs, cart, scanner flash); pose(null) hides them while another scene is on this canvas */
export const scene1Props = (root: THREE.Object3D, env: Parameters<NonNullable<StoryDef["setup"]>>[1]) => {
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).type === "MeshBasicMaterial") m.castShadow = false; });
  const set = new PackSet(root, NP);
  const heroM = makePack(); root.add(heroM);
  const cart = fittedCopy(env.props.trolley, { h: 1.02 }); cart.traverse((o) => { o.castShadow = true; }); root.add(cart);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4), new THREE.MeshBasicMaterial({ color: "#ff3a2a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  flash.rotation.x = -Math.PI / 2; flash.position.set(-2.0, 0.975, -4.52); root.add(flash);
  return (f: number | null) => {
    cart.visible = f !== null; flash.visible = f !== null; heroM.visible = false;
    if (f === null) { for (let i = 0; i < NP; i++) set.set(i, null); set.commit(); return; }
    const c = f > S2A ? cart2a(f) : cartMatrix(wOf(f)); cart.matrixAutoUpdate = false; cart.matrix.copy(c.m); cart.matrixWorldNeedsUpdate = true;
    cart.visible = c.pos[2] < 7.5; // out in the lot: off frame
    const hs = heroScale(f), hq = hs > 1.001 && f <= S2A ? packAt(HERO, f) : null; heroM.visible = !!hq;
    if (hq) { heroM.position.set(hq.at[0], hq.at[1], hq.at[2]); heroM.rotation.set(hq.rot[0], hq.rot[1], hq.rot[2]); heroM.scale.setScalar(hs); }
    for (let i = 0; i < NP; i++) { const q = f > S2A ? pack2a(i, f) : packAt(i, f); set.set(i, q && !(hq && i === HERO) ? q.at : null, q ? q.rot : undefined); } set.commit();
    const e = [...SCANS, ...SCAN2A.map((x) => x - 6)].map((s) => f - s).find((x) => x === 6 || x === 7);
    (flash.material as THREE.MeshBasicMaterial).opacity = e === 6 ? 0.9 : e === 7 ? 0.5 : 0;
  };
};
export const SCENE1: StoryDef = {
  views: [{ ...VIEW, pos: TT.p, look: TT.l, fov: 50 } as View, { ...VIEW, pos: railCam(56).p, look: railCam(56).l, fov: 54 } as View],
  lenses: SCENE1_LENSES,
  at: scene1Shot,
  setup: (root, env) => { const pose = scene1Props(root, env); return (Sh: Shot) => pose((Sh.data as { s1: number }).s1); },
};
export const SCENE1_DEBUG = { R, W_TIP, W_END, TIP_F, F_END, CLATTERS, HERO, TAKEN };
