// Pudding scene 1, version A (2026-11-10, user: "the camera follows him from behind and the shot already should start from
// inside the store - then the camera moves side where it can show he is removing every single pudding from the shelf to
// his cart"). Plan: out/pudding/scene1/PLAN.md. One continuous take in aisle 7:
//   0-96    the lens rides 2.7 m behind him as he pushes the empty cart down the aisle (already moving on f0), he slows, stops;
//   84-138  one swing round his left side, up over the gondola top and down in front-left, the look locked on him; he lets
//           go, steps beside the cart on the shelf side and turns to the lens (shelf screen left, cart screen right);
//   140-186 two deliberate sweeps (hook v2 poses: anticipation dip, backOut reach, rake across), 4 packs each;
//   186-246 the flurry: shorter and shorter rakes, every pack on the 4 m section slides along its board to his hand and
//           flies into the cart (60 packs, ballistic + spin + damped hops on a heap that towers over the rim);
//   246-270 bare boards, the tower, his grin.
import * as THREE from "three";
import type { StoryDef, Shot, View } from "./World";
import { STORE_POOLS as STORE_LIGHT } from "./World";
import { GUY, ArmPose } from "./toon";
import { put, gait, turnTo, backOut, smooth, clamp01, lerp, easeOut, Stage, CamInfo, FPS } from "./cast";
import { fittedCopy } from "./env";
import { XYZ, F, ss, L3, G, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R, tuck, reachTo, across, catchL, yOf } from "./hook";
import { PackSet, heapSlots } from "./packs";

export const SCENE_A_FRAMES = 275;

// ---------------- the walk (aisle 7 centre x 1.8; the pudding boards are gondola 3.6's -x side, x 3.0..3.6, z -21..-17) ----------------
// v4: an orbit round him can't fit the 2.4 m aisle (v2 over gondola 5 filled the frame with its top, v3 in the aisle put the
// cart in the lens). The lens trucks LEFT instead while he turns round to it; he stops at the START of the pudding section, so
// the whole stocked shelf recedes behind him on screen right, the cart beside him screen left.
const GX = 2.0, V = 0.05, STOP = 96, ZS = -16.58, Z0 = ZS + V * 83; // enters aisle 7 from the front cross aisle
const gz = (f: number) => f <= 70 ? Z0 - V * f : f <= STOP ? Z0 - V * 70 - V * ((f - 70) - (f - 70) ** 2 / 52) : ZS;
const CART_DZ = -0.72; // the cart rides ahead of him (-z) and stays where he stops
const cartAt = (f: number): XYZ => [GX, F, gz(Math.min(f, STOP)) + CART_DZ];
const STEP0 = 100, STEP1 = 118, SPOT: XYZ = [2.56, F, ZS + CART_DZ + 0.02]; // beside the cart on the shelf side
const guyAt = (f: number): XYZ => f < STEP0 ? [GX, F, gz(f)] : L3([GX, F, ZS], SPOT, ss((f - STEP0) / (STEP1 - STEP0)));
const STEP_DIR: [number, number] = (() => { const dx = SPOT[0] - GX, dz = SPOT[2] - ZS, l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
const END: XYZ = [0.95, 1.6, SPOT[2] + 3.75]; // v5: lower + closer (v4's hold was a third empty floor)
const FACE: [number, number] = (() => { const dx = END[0] - SPOT[0], dz = END[2] - SPOT[2], l = Math.hypot(dx, dz); const x = dx / l + 0.12, z = dz / l, n = Math.hypot(x, z); return [x / n, z / n]; })(); // to the lens, a hair toward the shelf
const headAt = (f: number): [number, number] => f < STEP0 ? [0, -1] : f < STEP1 - 6 ? turnTo([0, -1], STEP_DIR, (f - STEP0 + 1) / 6) : turnTo(STEP_DIR, FACE, (f - STEP1 + 6) / 12); // turns through the shelf side round to us
const SWAP = 124; // smile_closed -> grin under a blink once he faces the lens

// ---------------- the lens: follow from behind -> one truck to the left (a small rise and pull) -> creeping hold ----------------
type Cam = { p: XYZ; l: XYZ; fov: number };
const C: XYZ = [2.2, 1.08, SPOT[2] - 0.1];
const follow = (f: number): Cam => { const z = gz(Math.min(f, STOP)); return { p: [1.95, 1.9, z + 3.4], l: [2.15, 0.95, z - 3.0], fov: 52 }; };
const O0 = 84, O1 = 126;
const camAt = (f: number): Cam => {
  if (f <= O0) return follow(f);
  const fo = follow(f), s = ss((f - O0) / (O1 - O0)), w = smooth((f - O0) / 10);
  const tgt: XYZ = [lerp(fo.p[0], END[0], s), lerp(fo.p[1], END[1], s) + 0.35 * Math.sin(Math.PI * s), lerp(fo.p[2], END[2], s)];
  const p = L3(fo.p, tgt, w), l = L3(fo.l, C, s);
  const hold: Cam = { p: f > O1 ? L3(p, C, Math.min(0.3, (f - O1) * 0.0024)) : p, l, fov: lerp(52, 54, s) };
  if (f <= REVEAL) return hold;
  // the reveal: the lens cranes up so the bare pudding boards show over his head, the tower in front (one 24 f rise, then a creep)
  const u = ss((f - REVEAL) / 24);
  return { p: [hold.p[0], hold.p[1] + 1.15 * u + 0.004 * Math.max(0, f - REVEAL - 24), hold.p[2] + 0.4 * u], l: L3(hold.l, [2.75, 1.05, -18.9], u), fov: hold.fov };
};
const REVEAL = 232;

// ---------------- the packs: 3 boards x 20 on the 4 m section, front row ----------------
const LV = [F + 0.68, F + 1.04, F + 1.4]; // board tops
const PICK_Z = SPOT[2] - 0.08, PICK_X = 3.03; // where his hand rakes them off (the board edge, just lens-side of him)
type Pack = { p0: XYZ; lv: number; t0: number; slot: number };
const PACKS: Pack[] = [];
LV.forEach((y, lv) => { for (let k = 0; k < 20; k++) PACKS.push({ p0: [3.15, y + 0.002, -20.9 + k * 0.2], lv, t0: 0, slot: 0 }); });
// sweeps: [start, level] (2 deliberate, then the flurry of 8 f rakes, levels interleaved)
const SLOW: [number, number][] = [[130, 1], [153, 0]];
const FAST: [number, number][] = [[176, 1], [184, 0], [192, 2], [200, 1], [208, 0], [216, 2], [224, 2]];
const ANT = 4, REACH = 6, GRAB = 3, PULL = 8, fANT = 1, fREACH = 3, fGRAB = 1, fPULL = 3;
const pullAt = (s0: number, fast: boolean) => s0 + (fast ? fANT + fREACH + fGRAB : ANT + REACH + GRAB);
{ // release frames: nearest to the pick point first, each rake takes its level's next batch
  const left = [0, 1, 2].map((lv) => PACKS.filter((p) => p.lv === lv).sort((a, b) => Math.abs(a.p0[2] - PICK_Z) - Math.abs(b.p0[2] - PICK_Z)));
  for (const [s0, lv] of SLOW) left[lv].splice(0, 4).forEach((p, k) => (p.t0 = pullAt(s0, false) + k));
  const per = [0, 1, 2].map((lv) => FAST.filter((r) => r[1] === lv).length), cnt = [0, 0, 0];
  for (const [s0, lv] of FAST) { const n = Math.ceil(left[lv].length / (per[lv] - cnt[lv]++)); left[lv].splice(0, n).forEach((p, k) => (p.t0 = pullAt(s0, true) + Math.round(k * 0.6))); }
}
const BASKET: XYZ = [cartAt(STOP)[0], F + 0.46, cartAt(STOP)[2] - 0.04];
const SLOTS = heapSlots(BASKET, PACKS.length, 3);
[...PACKS].sort((a, b) => a.t0 - b.t0).forEach((p, i) => (p.slot = i));
const SLIDE_V = 0.13, FLY = 13;
const packAt = (p: Pack, f: number): { at: XYZ; rot: XYZ } => {
  const pick: XYZ = [PICK_X, p.p0[1], PICK_Z], d = Math.hypot(p.p0[0] - pick[0], p.p0[2] - pick[2]), ns = Math.max(3, Math.ceil(d / SLIDE_V) + 2);
  if (f < p.t0 - ns) return { at: p.p0, rot: [0, 0, 0] };
  if (f < p.t0) { const u = (f - (p.t0 - ns)) / ns; return { at: L3(p.p0, pick, u * u * (2 - u)), rot: [0, 0.4 * Math.sin(u * 3), 0] }; } // zips along the board edge to his hand
  const sl = SLOTS[p.slot], T = FLY + (p.slot % 3), g = f - p.t0, sp: XYZ = [((p.slot * 7) % 5) - 2, ((p.slot * 3) % 7) - 3, ((p.slot * 5) % 4) - 1.5];
  if (g < T) {
    const vx = (sl.at[0] - pick[0]) / T, vz = (sl.at[2] - pick[2]) / T, vy = (sl.at[1] - pick[1]) / T + 0.5 * G * T;
    return { at: [pick[0] + vx * g, pick[1] + vy * g - 0.5 * G * g * g, pick[2] + vz * g], rot: [sp[0] * 0.09 * g, sp[1] * 0.07 * g, sp[2] * 0.08 * g] };
  }
  const h = g - T, hop = 0.04 * Math.abs(Math.sin((Math.PI * h) / 5)) * Math.exp(-h / 4), k = smooth(h / 6);
  return { at: [sl.at[0], sl.at[1] + hop, sl.at[2]], rot: [lerp(sp[0] * 0.09 * T, sl.rot[0], k), lerp(sp[1] * 0.07 * T, sl.rot[1], k), lerp(sp[2] * 0.08 * T, sl.rot[2], k)] };
};

// ---------------- the stage ----------------
const stage = (f: number) => (cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, at = guyAt(f);
  const walked = (g: number) => { const q = guyAt(Math.max(g, 0)); return g < STEP0 ? Z0 - q[2] : Z0 - ZS + Math.hypot(q[0] - GX, q[2] - ZS); };
  const gt = gait(walked, -1, f, "stroll", 0.043, 0.15);
  const sR = Math.sign(cam.right.x) || 1;
  let l: ArmPose, r: ArmPose, tilt = 0, crouch = 0, look: number | undefined;
  if (f < STOP + 3) { l = PUSH_L; r = PUSH_R; }
  else if (f < SLOW[0][0]) { const u = smooth((f - STOP - 3) / 7); l = mixA(PUSH_L, REST_L, u); r = mixA(PUSH_R, REST_R, u); }
  else {
    const all = [...SLOW.map((s) => [...s, 0] as const), ...FAST.map((s) => [...s, 1] as const)];
    let s = 0; for (let k = 0; k < all.length; k++) if (f >= all[k][0]) s = k;
    const [s0, lv, fast] = all[s], g = f - s0, yH = yOf(LV[lv]);
    const a = fast ? fANT : ANT, re = fast ? fREACH : REACH, gr = fast ? fGRAB : GRAB, pu = fast ? fPULL : PULL;
    const kAnt = smooth(g / a) * (1 - smooth((g - a) / 2)), kReach = backOut((g - a) / re, 1.1), kPull = easeOut((g - a - re - gr) / pu);
    let arm = mixA(s === 0 ? REST_R : across, tuck, fast ? 0.5 * kAnt : kAnt); arm = mixA(arm, reachTo(yH), clamp01(kReach));
    if (kReach > 1) arm = { ...arm, h: [arm.h[0] + 0.12 * (kReach - 1), arm.h[1]] };
    arm = mixA(arm, across, kPull);
    const other = mixA(s === 0 ? REST_L : catchL, catchL, smooth(g / 6));
    const side = (x: ArmPose) => (sR > 0 ? x : mir(x));
    r = side(arm); l = side(other); if (sR < 0) [l, r] = [r, l];
    const amp = fast ? 1.4 : 1;
    tilt = sR * amp * (-3 * kAnt + 7 * Math.min(1, kReach) * (1 - kPull) - 6 * kPull);
    crouch = 0.1 * kAnt + (yH > 1.2 ? 0.5 : 0.04) * Math.min(1, kReach) * (1 - 0.5 * kPull);
    if (f > 236) { const u = smooth((f - 236) / 8); l = mixA(l, REST_L, u); r = mixA(r, REST_R, u); tilt *= 1 - u; crouch *= 1 - u; look = 0.6 * u; }
  }
  const walking = f < STOP + 2 || (f >= STEP0 && f < STEP1);
  put(out, cam, t, GUY, "guy", 1, at[0], at[1], at[2], { expr: f < SWAP ? "smile_closed" : "grin", swaps: [SWAP / FPS], mode: walking ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l, r }, tilt, crouch, look }, headAt(f));
  return out;
};

const VIEW: Omit<View, "pos" | "look" | "fov"> = { name: "sceneA", light: "interior", sky: "day", over: STORE_LIGHT, R: 18, cInf: 1, az: 150, el: 74, pud: "none" };
export const SCENE_A: StoryDef = {
  views: [{ ...VIEW, pos: END, look: C, fov: 54 } as View],
  lenses: Array.from({ length: 28 }, (_, k) => { const c = camAt(k * 10); return { p: c.p, l: c.l }; }),
  at: (f): Shot => { const c = camAt(f); return { vi: 0, f, v: { ...VIEW, pos: c.p, look: c.l, fov: c.fov, sunFw: [0.15, -1] } as View, stage: stage(f), data: f }; },
  setup: (root, env) => {
    root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).type === "MeshBasicMaterial") m.castShadow = false; }); // the hanging aisle signs threw big dark slabs on the floor
    const set = new PackSet(root, PACKS.length);
    const cart = fittedCopy(env.props.trolley, { h: 1.02 }); cart.traverse((o) => { o.castShadow = true; }); root.add(cart);
    return (S: Shot) => {
      const f = S.data as number; cart.position.set(...cartAt(f)); cart.rotation.y = Math.PI;
      PACKS.forEach((p, i) => { const q = packAt(p, f); set.set(i, q.at, q.rot); }); set.commit();
    };
  },
};
