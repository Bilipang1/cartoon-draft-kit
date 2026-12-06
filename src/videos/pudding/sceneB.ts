// Pudding scene 1, version B (2026-11-10, user: "The camera at first slowly shows him walking inside then the camera moves up
// to show him like in a timelapse where he is going in most of the shelves to unload the pudding all near the counter and
// then the camera moves down in a dynamic way to show he is standing and the counter girl is checking in the cups and
// reacting"). Plan: out/pudding/scene1/PLAN.md. One continuous take, no cuts:
//   0-60    low lens in the front of the store, backing slowly: he walks in from the doors with an empty cart;
//   56-108  one crane up to 4 m and a quarter turn to look west down the front cross aisle (aisle mouths right, checkouts
//           left); he turns into it and speeds up;
//   104-284 the timelapse (a slow drift): he zips into aisle 7, 6 and 5 and back out with a full cart each time, tips each
//           load onto a pile at the end of checkout 4's belt (54 packs), then loads the belt from the pile and zips round to
//           the bagging end; the cashier stands at her register all along;
//   268-298 the swoop down to a front two-shot of lane 4 (fly(): look leads, late speed peak, hard brake);
//   298-384 the belt brings pack after pack; she scans each (a red scanner flash), tosses it to the bagging pile, glances
//           at the pudding mountain, a shock take, brows up, and keeps scanning; he waits with a grin.
import * as THREE from "three";
import type { StoryDef, Shot, View } from "./World";
import { STORE_POOLS as STORE_LIGHT } from "./World";
import { GUY, CASHIER, ArmPose } from "./toon";
import { put, gait, turnTo, smooth, clamp01, lerp, easeOut, take, toCard, Stage, CamInfo, FPS } from "./cast";
import { fittedCopy } from "./env";
import { XYZ, F, ss, L3, G, A, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R, across, tuck } from "./hook";
import { PackSet, heapSlots } from "./packs";

export const SCENE_B_FRAMES = 410;
const N = SCENE_B_FRAMES + 8;

// ---------------- his path: [arrival frame, x, z, ease of the leg that ends here] ----------------
type Ease = "l" | "i" | "o" | "s";
const D: [number, number] = [0.0, -9.7]; // the dump spot: cart nose at the pile (pile centre -2.0, -9.55, checkout 4's belt end)
// v2: he enters from the doors past the lens's east side (3/4 front), the lens cranes up over the checkouts and looks down
// the store (pile at the bottom, aisle mouths mid-frame, the aisles going away), so the trips into aisles 7 / 6 / 5 show.
const KEYS: [number, number, number, Ease][] = [
  [0, 6.3, -1.6, "l"], [78, 4.9, -5.0, "l"], [104, 3.4, -9.6, "i"],
  [112, 1.8, -12.6, "l"], [120, 1.8, -16.8, "o"], [126, 1.8, -16.8, "l"], [134, 1.8, -12.6, "i"], [143, D[0], D[1], "o"], [157, D[0], D[1], "l"], // aisle 7
  [164, -1.8, -12.6, "i"], [172, -1.8, -16.8, "o"], [178, -1.8, -16.8, "l"], [186, -1.8, -12.6, "i"], [195, D[0], D[1], "o"], [209, D[0], D[1], "l"], // aisle 6
  [221, -5.4, -12.6, "i"], [229, -5.4, -16.8, "o"], [235, -5.4, -16.8, "l"], [243, -5.4, -12.6, "i"], [257, D[0], D[1], "o"], [271, D[0], D[1], "l"], // aisle 5 (off the frame's left edge and back)
  [275, -1.2, -10.9, "i"], [279, -3.3, -10.6, "l"], [283, -3.3, -8.6, "o"], [293, -3.3, -8.6, "l"], // round the pile to the belt start: loads the belt
  [300, -3.3, -5.1, "s"], [306, -2.8, -4.4, "o"], [N, -2.8, -4.4, "l"], // to the bagging end
];
const ez = (e: Ease, u: number) => e === "i" ? u * u : e === "o" ? 1 - (1 - u) ** 2 : e === "s" ? smooth(u) : u;
const POS: [number, number][] = [];
for (let f = 0; f <= N; f++) {
  let k = 1; while (k < KEYS.length - 1 && KEYS[k][0] < f) k++;
  const a = KEYS[k - 1], b = KEYS[k], u = clamp01((f - a[0]) / Math.max(1, b[0] - a[0])), e = ez(b[3], u);
  POS.push([lerp(a[1], b[1], e), lerp(a[2], b[2], e)]);
}
const DIST: number[] = [0]; for (let f = 1; f <= N; f++) DIST.push(DIST[f - 1] + Math.hypot(POS[f][0] - POS[f - 1][0], POS[f][1] - POS[f - 1][1]));
const HEAD: [number, number][] = [];
for (let f = 0; f <= N; f++) {
  const a = POS[Math.max(0, f - 3)], b = POS[Math.min(N, f + 3)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  HEAD.push(l > 0.02 ? [dx / l, dz / l] : f > 0 ? HEAD[f - 1] : [-0.27, -0.96]);
}
const DUMPS = [143, 195, 257], PICKS = [120, 172, 229], PARK = 271, LOADN = 100; // PICKS: the 6 f hold deep in each aisle where the load flies off the shelves // he leaves the cart at the pile after the 3rd dump
const at = (f: number) => POS[Math.max(0, Math.min(N, Math.round(f)))];
const headOf = (f: number) => HEAD[Math.max(0, Math.min(N, Math.round(f)))];

// ---------------- the cart (pushed 0.72 m ahead; tips its load on the pile about the front wheels) ----------------
const CART_D = 0.72, PIV = 0.38;
const cartPose = (f: number) => {
  const g = Math.min(f, PARK), p = at(g), h = headOf(g), yaw = Math.atan2(h[0], h[1]);
  let pitch = 0;
  for (const d of DUMPS) { const k = f - d; if (k < 0 || k > 14) continue; pitch = k < 3 ? -0.06 * smooth(k / 3) : k < 6 ? lerp(-0.06, 0.78, easeOut((k - 3) / 3)) : 0.78 * (1 - smooth((k - 11) / 3)); }
  return { pos: [p[0] + h[0] * CART_D, F, p[1] + h[1] * CART_D] as XYZ, yaw, pitch };
};
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(0, 0, 0, "YXZ"), V3 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
const cartMatrix = (f: number) => { // the pivot sits on the front axle: world = P + Ry (piv + Rx (local - piv))
  const c = cartPose(f); EU.set(c.pitch, c.yaw, 0); Q.setFromEuler(EU);
  M.compose(V3.set(0, 0, 0), Q, ONE);
  const off = new THREE.Vector3(0, 0, -PIV).applyMatrix4(M).add(new THREE.Vector3(0, 0, PIV).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw));
  M.setPosition(c.pos[0] + off.x, c.pos[1] + off.y, c.pos[2] + off.z); return { m: M.clone(), q: Q.clone(), ...c };
};
const LOCAL = heapSlots([0, 0.46, 0.04], LOADN, 5, true); // a teetering tower of 100 // one trip's load in the basket

// ---------------- the packs: 54 = 3 loads; each lives in the cart -> flies to the pile -> (top 12) belt -> scanner -> bag ----------------
const PILE: XYZ = [-2.0, F, -9.55];
const PILE_SLOTS: { at: XYZ; rot: XYZ }[] = (() => { // a steep cone of 300: base radius .62, ~1.8 m high (it must tower over the belt counter)
  const out: { at: XYZ; rot: XYZ }[] = [], hh = (i: number) => { const v = Math.sin(i * 57.3 + 9.1) * 43758.5453; return v - Math.floor(v); };
  for (let L = 0; out.length < 3 * LOADN; L++) {
    const r = Math.max(0.08, 0.62 - 0.024 * L), pts: [number, number][] = [];
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = (i + (j % 2) * 0.5 + (L % 2) * 0.25) * 0.2, z = j * 0.18; if (Math.hypot(x, z) <= r) pts.push([x, z]); }
    pts.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    for (const [x, z] of pts) { if (out.length >= 3 * LOADN) break; const n = out.length; out.push({ at: [PILE[0] + x + (hh(n) - 0.5) * 0.06, F + L * 0.078, PILE[2] + z + (hh(n + 3) - 0.5) * 0.06], rot: [(hh(n + 5) - 0.5) * 0.6, hh(n + 7) * 6.28, (hh(n + 9) - 0.5) * 0.6] }); }
  }
  return out;
})();
const NP = 3 * LOADN, BELT_N = 12, F0 = 314, CYC = 12; // the belt runs from F0; she scans one pack per CYC frames
const BELT_END = -5.45, BELT_GAP = 0.26, BELT_X = -2.0, BELT_Y = F + 0.9 + 0.002; // belt top 1.05
const beltZ = (k: number, f: number) => BELT_END - BELT_GAP * Math.max(0, k - Math.max(0, f - F0) / CYC);
const SCAN_P: XYZ = [-1.98, F + 0.98, -4.56], BAG = heapSlots([-2.02, F + 0.79, -4.02], BELT_N, 9).map((s, i) => ({ ...s, at: [s.at[0] + ((i % 4) - 1.5) * 0.06, s.at[1], s.at[2]] as XYZ }));
const LOAD0 = 283; // belt loading starts (from the pile top, slot ids 42..53)
const flyTo = (a: XYZ, b: XYZ, T: number, g: number, lift = 0): XYZ => { const vy = (b[1] - a[1]) / T + 0.5 * G * T + lift; return [lerp(a[0], b[0], g / T), a[1] + vy * g - 0.5 * G * g * g, lerp(a[2], b[2], g / T)]; };
const spinR = (i: number, g: number): XYZ => [(((i * 7) % 5) - 2) * 0.09 * g, (((i * 3) % 7) - 3) * 0.07 * g, (((i * 5) % 4) - 1.5) * 0.08 * g];
const hop = (h: number) => 0.035 * Math.abs(Math.sin((Math.PI * h) / 5)) * Math.exp(-h / 4);
const packAt = (i: number, f: number): { at: XYZ; rot: XYZ } | null => {
  const trip = Math.floor(i / LOADN), j = i % LOADN, t0 = PICKS[trip] + Math.floor(j / 17);
  if (f < t0) return null; // still on a shelf deep in the aisle
  const leave = DUMPS[trip] + 4 + Math.round((LOADN - 1 - j) * 0.08), Tp = 9 + (j % 3), ps = PILE_SLOTS[i]; // the top of the tower goes first
  if (f < leave) {
    const c = cartMatrix(f), p = new THREE.Vector3(...LOCAL[j].at).applyMatrix4(c.m), inC: XYZ = [p.x, p.y, p.z], g = f - t0;
    if (g < 4) { const ax = at(t0)[0], side = j % 2 ? 1 : -1, sh: XYZ = [ax + side * 1.0, F + 0.5 + (j % 3) * 0.36, p.z + ((j % 5) - 2) * 0.15]; return { at: flyTo(sh, inC, 4, g, 0.02), rot: spinR(i, g) }; } // raked off the shelf
    return { at: inC, rot: [LOCAL[j].rot[0] + c.pitch, LOCAL[j].rot[1] + c.yaw, LOCAL[j].rot[2]] };
  }
  const c0 = cartMatrix(leave), s0v = new THREE.Vector3(...LOCAL[j].at).applyMatrix4(c0.m), s0: XYZ = [s0v.x, s0v.y, s0v.z];
  const k = i - (NP - BELT_N), tb = LOAD0 + Math.round(Math.max(0, k) * 0.8); // belt pack k (0 = the one nearest the scanner)
  if (k < 0 || f < tb) {
    const g = f - leave; if (g < Tp) return { at: flyTo(s0, ps.at, Tp, g, 0.02), rot: spinR(i, g) };
    const h = g - Tp, q = smooth(h / 6), r = spinR(i, Tp); return { at: [ps.at[0], ps.at[1] + hop(h), ps.at[2]], rot: [lerp(r[0], ps.rot[0], q), lerp(r[1], ps.rot[1], q), lerp(r[2], ps.rot[2], q)] };
  }
  const bk = BELT_N - 1 - k, b0: XYZ = [BELT_X, BELT_Y, beltZ(bk, F0)], g = f - tb, Tb = 8; // the top of the pile goes to the far end of the queue first
  if (g < Tb) return { at: flyTo(ps.at, b0, Tb, g, 0.03), rot: spinR(i, g) };
  const s = F0 + CYC * bk; // her scan cycle for this pack
  if (f < s + 3) return { at: [BELT_X, BELT_Y + (g < Tb + 5 ? hop(g - Tb) : 0), beltZ(bk, f)], rot: [0, 0.1 * bk, 0] };
  const e = f - s;
  if (e < 8) { const u = smooth((e - 3) / 5); return { at: [lerp(BELT_X, SCAN_P[0], u), lerp(BELT_Y + 0.02, SCAN_P[1], u) + 0.1 * Math.sin(Math.PI * u), lerp(BELT_END, SCAN_P[2], u)], rot: [0, 0.1 * bk + 0.6 * u, 0.25 * Math.sin(Math.PI * u)] }; }
  const bs = BAG[bk], gg = e - 8, Tt = 6;
  if (gg < Tt) return { at: flyTo(SCAN_P, bs.at, Tt, gg, 0.02), rot: spinR(i + 3, gg) };
  return { at: [bs.at[0], bs.at[1] + hop(gg - Tt), bs.at[2]], rot: bs.rot };
};

// ---------------- the lens ----------------
type Cam = { p: XYZ; l: XYZ; fov: number };
const TL: XYZ = [-0.6, 4.2, -4.0], TL_LOOK: XYZ = [-0.6, 0.0, -13.2]; // v3: over the open floor beside lane 4 (v2 sat behind the cashier: her head + the belt filled the bottom) // the timelapse lens: high over the checkouts, looking down the store
const TS: XYZ = [-2.25, 2.05, -0.6], TS_LOOK: XYZ = [-2.1, 1.12, -6.4]; // the lane-4 two-shot from the bagging end
const SW0 = 290, SW1 = 316;
const camAt = (f: number): Cam => {
  const g = at(Math.min(f, 122)), me: XYZ = [g[0], 1.05, g[1]];
  const b1: Cam = { p: L3([2.3, 1.25, -5.6], [2.6, 1.3, -5.0], smooth(f / 60)), l: me, fov: 50 };
  if (f <= 56) return b1;
  if (f <= 122) { // crane: rise first, then west over the checkouts; the look stays on him until he reaches aisle 7 (v3: an early hand-over left 15 f of bare floor)
    const ry = ss((f - 58) / 52), rx = ss((f - 86) / 32), sl = ss((f - 98) / 24);
    return { p: [lerp(b1.p[0], TL[0], rx), lerp(b1.p[1], TL[1], ry), lerp(b1.p[2], TL[2], rx)], l: L3(me, TL_LOOK, sl), fov: lerp(50, 66, ss((f - 86) / 36)) };
  }
  const drift = L3(TL, [-0.6, 4.1, -4.6], (f - 122) / (SW0 - 122)); // the timelapse drift (a slow push)
  if (f <= SW0) return { p: drift, l: TL_LOOK, fov: 66 };
  // the drop: down and back onto the two-shot, a late speed peak, a small overshoot settling (backOut)
  const u = (f - SW0) / (SW1 - SW0), k = u < 1 ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 1;
  const p = L3(drift, TS, k), creep = Math.max(0, f - SW1);
  return { p: creep > 0 ? L3(TS, TS_LOOK, Math.min(0.06, creep * 0.0008)) : p, l: L3(TL_LOOK, TS_LOOK, smooth(Math.min(1, u * 1.2))), fov: lerp(66, 54, smooth(Math.min(1, u * 1.2))) };
};

// ---------------- the cast ----------------
const CA: XYZ = [-1.18, F, -5.4], CA_DIR: [number, number] = [-0.62, 0.78]; // the cashier at her register, toward the belt and the front
const GS_DIR: [number, number] = [0.6, 0.8]; // 3/4 between her and the lens (v2 faced her: a back view) // him at the bagging end, toward her
const LOOK0 = 348, SHOCK = 356; // her glance at the pudding mountain, then the take
const LIFT_L = A([-0.3, 0.15], [-0.2, -0.15]), LIFT_R = mir(LIFT_L); // tipping the cart: hands up on the handle
const stage = (f: number) => (cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, p = at(f), sR = Math.sign(cam.right.x) || 1;
  // him
  const v = DIST[Math.min(N, f + 1)] - DIST[f], fast = v > 0.09;
  const gt = gait((g) => DIST[Math.max(0, Math.min(N, g))], -1, f, fast ? "run" : "stroll", fast ? 0.4 : 0.045, 0.2);
  let l: ArmPose = PUSH_L, r: ArmPose = PUSH_R, tilt = 0, crouch = 0;
  for (const d of DUMPS) { const k = f - d; if (k >= 0 && k <= 10) { const u = k < 3 ? 0 : k < 6 ? easeOut((k - 3) / 3) : 1 - smooth((k - 7) / 3); l = mixA(PUSH_L, LIFT_L, u); r = mixA(PUSH_R, LIFT_R, u); crouch = k < 3 ? 0.25 * smooth(k / 3) : 0.25 * (1 - u); } }
  if (f >= PARK + 2) {
    const u = smooth((f - PARK - 2) / 4); l = mixA(PUSH_L, REST_L, u); r = mixA(PUSH_R, REST_R, u);
    if (f >= LOAD0 && f < LOAD0 + 11) { const k = (f - LOAD0) % 4, arm = k < 2 ? tuck : across; l = sR > 0 ? mir(arm) : arm; tilt = 5 * Math.sin(f); } // flinging packs onto the belt
  }
  const atSpot = f >= 306, dir = atSpot ? turnTo(headOf(305), GS_DIR, (f - 305) / 8) : headOf(f);
  put(out, cam, t, GUY, "guy", 1, p[0], F, p[1], { expr: f < 322 ? "smile_closed" : "grin", swaps: [322 / FPS], mode: v > 0.002 ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l, r }, tilt, crouch, look: f > SHOCK ? -0.3 : undefined }, dir);
  // her: one hand pinned to the pack she scans (abs), the other at rest; a glance, then the take
  let hand: ArmPose = REST_R;
  if (f >= F0) {
    const bk = Math.floor((f - F0) / CYC), e = (f - F0) % CYC, i = NP - BELT_N + (BELT_N - 1 - bk);
    const end: XYZ = [BELT_X, BELT_Y + 0.07, BELT_END], q = packAt(i, f), wp: XYZ = e >= 3 && e < 8 && q ? [q.at[0], q.at[1] + 0.07, q.at[2]] : e < 3 ? L3([SCAN_P[0] + 0.12, SCAN_P[1] + 0.12, SCAN_P[2] - 0.1], end, smooth(e / 3)) : L3([SCAN_P[0], SCAN_P[1] + 0.07, SCAN_P[2]], [SCAN_P[0] + 0.12, SCAN_P[1] + 0.12, SCAN_P[2] - 0.1], smooth((e - 8) / 4));
    hand = { abs: true, e: [0, 0], h: toCard(cam, CA, wp), hold: e >= 3 && e < 8 ? "grab" : "open", front: true, len: 1.05 };
  }
  const ha = sR > 0 ? { l: hand, r: REST_R } : { l: REST_L, r: hand };
  const shocked = f >= SHOCK, tk = take(f - SHOCK);
  put(out, cam, t, CASHIER, "cashier", 2, CA[0], F, CA[2], { expr: f < SHOCK ? "smile" : f < SHOCK + 30 ? "shock" : "nervous", swaps: [SHOCK / FPS, (SHOCK + 30) / FPS], arms: ha, browUp: shocked ? 4 * Math.min(1, tk) : 0, headUp: shocked ? 0.05 * (tk - 1 + 1) * (f < SHOCK + 10 ? 1 : 0) : 0, look: f >= LOOK0 && f < SHOCK + 4 ? -0.9 : undefined }, CA_DIR);
  return out;
};

const VIEW: Omit<View, "pos" | "look" | "fov"> = { name: "sceneB", light: "interior", sky: "day", over: STORE_LIGHT, R: 26, cInf: 0, az: 150, el: 74 };
export const SCENE_B: StoryDef = {
  views: [{ ...VIEW, pos: TS, look: TS_LOOK, fov: 54 } as View, { ...VIEW, pos: TL, look: TL_LOOK, fov: 66 } as View],
  lenses: Array.from({ length: 42 }, (_, k) => { const c = camAt(k * 10); return { p: c.p, l: c.l }; }),
  at: (f): Shot => { const c = camAt(f); return { vi: 0, f, v: { ...VIEW, pos: c.p, look: c.l, fov: c.fov, sunFw: [0.15, -1], pud: f >= PICKS[0] + 3 ? "empty" : undefined } as View, stage: stage(f), data: f }; },
  setup: (root, env) => {
    root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).type === "MeshBasicMaterial") m.castShadow = false; }); // hanging signs: no floor slabs
    const set = new PackSet(root, NP);
    const cart = fittedCopy(env.props.trolley, { h: 1.02 }); cart.traverse((o) => { o.castShadow = true; }); root.add(cart);
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4), new THREE.MeshBasicMaterial({ color: "#ff3a2a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    flash.rotation.x = -Math.PI / 2; flash.position.set(-2.0, F + 0.83, -4.52); root.add(flash);
    return (S: Shot) => {
      const f = S.data as number, c = cartMatrix(f); cart.matrixAutoUpdate = false; cart.matrix.copy(c.m); cart.matrixWorldNeedsUpdate = true;
      for (let i = 0; i < NP; i++) { const q = packAt(i, f); set.set(i, q ? q.at : null, q ? q.rot : undefined); } set.commit();
      const e = f >= F0 ? (f - F0) % CYC : -1; (flash.material as THREE.MeshBasicMaterial).opacity = e === 6 ? 0.9 : e === 7 ? 0.5 : 0;
    };
  },
};
