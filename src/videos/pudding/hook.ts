// Pudding hook, 6 s body-motion test (2026-11-10, user: "just a 6 second render with correct body motions from the updated
// cartoon skills"). Aisle 7: the guy pushes his cart in (distance-driven gait, hands pinned to the handle), brakes, turns to
// the shelf through profile, swaps to a grin under a blink with the accent pop, and rakes the chocolate pudding 4-packs off
// the shelf in four sweeps (anticipation dip, backOut reach, pull with a body take); the packs fly ballistic into the cart
// and bounce. Lens: ground-level backing away at his pace, one 26 f glide up to the front 3/4, then a creeping hold.
import * as THREE from "three";
import type { StoryDef, Shot, View } from "./World";
import { STORE_POOLS as STORE_LIGHT } from "./World";
import { GUY, ArmPose } from "./toon";
import { put, gait, toCard, turnTo, backOut, smooth, clamp01, lerp, easeOut, Stage, CamInfo, FPS } from "./cast";
import { twoTone } from "../../engine/shade";
import { fittedCopy, Env } from "./env";

export type XYZ = [number, number, number];
export const F = 0.15, ss = (x: number) => { const t = clamp01(x); return t * t * t * (t * (6 * t - 15) + 10); };
export const L3 = (a: XYZ, b: XYZ, t: number): XYZ => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const HOOK_FRAMES = 180;

// ---------------- staging (world metres; aisle 7 runs along z, the pudding face of gondola 6 at x 3.0) ----------------
// v2 (user on v1: "the hands are looking goofy"): v1 pinned the hands to 3D points (shelf, cart) and the elbow solver tied the
// arms in knots (loops on the handle, fists meeting at the belly, T-rex hands, elbows flaring, arms behind the cart). The refs
// stage an action ACROSS the picture plane with designed arm shapes. v2: he stops, lets go, steps beside his cart and faces the
// lens: shelf on one side, cart on the other. Every hand pose is a designed shoulder-relative pose (cast sheet units).
const STOP = 58, GX = 2.02, Z0 = -21.4, Z1 = -18.95; // he walks Z0 -> Z1 pushing, and brakes (ease-out)
const pushZ = (f: number) => (f >= STOP ? Z1 : lerp(Z0, Z1, 1 - (1 - f / STOP) ** 2));
const CART_DZ = 0.72; // the cart rides just ahead of him; he leaves it where he stops
const cartAt = (f: number): XYZ => [GX, F, pushZ(Math.min(f, STOP)) + CART_DZ];
const STEP0 = 64, STEP1 = 80, SPOT: XYZ = [2.48, F, -18.62]; // .42 m off the shelf face: the shelf packs clear his body on screen // after the stop: two short steps out to the right of the cart
const guyAt = (f: number): XYZ => f < STEP0 ? [GX, F, pushZ(f)] : L3([GX, F, Z1], SPOT, ss((f - STEP0) / (STEP1 - STEP0)));
const headAt = (f: number): [number, number] => f < STEP0 - 2 ? [0, 1] : f < STEP1 ? turnTo([0, 1], [0.55, 0.83], (f - STEP0 + 2) / 6) : turnTo([0.55, 0.83], [0.17, 0.98], (f - STEP1) / 7);
const SWAP = 82; // smile_closed -> grin under a blink, accent pop (cast.ts swaps)

// four sweeps, one shelf level each: [start frame, level (board top y)]
const LVS = [F + 1.04, F + 0.68, F + 1.4, F + 0.32];
const SWEEPS: [number, number][] = [[86, LVS[0]], [109, LVS[1]], [132, LVS[3]], [154, LVS[1]]]; // v2c: no top-shelf row (at eye height it crossed his face)
const ANT = 4, REACH = 6, GRAB = 3, PULL = 8; // frames per phase
const PZ = -18.45; // the packs' row centre: just in front of him, so they fly across his front to the cart
type Pack = { p0: XYZ; sweep: number; k: number; land: XYZ; spin: XYZ };
const PACKS: Pack[] = [];
SWEEPS.forEach(([, y], s) => [-0.3, -0.1, 0.1, 0.3].forEach((dz, k) => {
  PACKS.push({ p0: [2.9, y + 0.002, PZ + dz - (s === 3 ? 0.8 : 0)], /* the 4th row sits further along the shelf (same board as row 2) */ sweep: s, k, land: [0, 0, 0], spin: [((s * 7 + k * 3) % 5) - 2, ((s + k * 5) % 7) - 3, ((s * 3 + k) % 4) - 1.5] });
}));
const basket = (): XYZ => { const c = cartAt(STOP); return [c[0], c[1] + 0.46, c[2] + 0.06]; };
PACKS.forEach((p, i) => { const b = basket(), lay = Math.floor(i / 6), j = i % 6; p.land = [b[0] + ((j % 2) - 0.5) * 0.17 + ((lay % 2) - 0.5) * 0.05, b[1] + lay * 0.07, b[2] + (Math.floor(j / 2) - 1) * 0.2]; }); // a heap inside the basket
const sweepK = (g: number) => ({ ant: smooth(g / ANT) * (1 - smooth((g - ANT) / 3)), reach: backOut((g - ANT) / REACH, 1.1), pull: easeOut((g - ANT - REACH - GRAB) / PULL) });
const PULL_AT = (s: number) => SWEEPS[s][0] + ANT + REACH + GRAB;
const FLY = 13;
export const G = 9.8 / (FPS * FPS);
const packAt = (p: Pack, f: number): { at: XYZ; rot: XYZ } => {
  const t0 = PULL_AT(p.sweep) + p.k;
  if (f < t0 - 3) return { at: p.p0, rot: [0, 0, 0] };
  if (f < t0) { const u = (f - (t0 - 3)) / 3; return { at: [p.p0[0] - 0.12 * u * u, p.p0[1], p.p0[2]], rot: [0, 0, 0] }; }
  const s0: XYZ = [p.p0[0] - 0.12, p.p0[1], p.p0[2]], T = FLY + (p.k % 2), g = f - t0;
  if (g < T) {
    const vx = (p.land[0] - s0[0]) / T, vz = (p.land[2] - s0[2]) / T, vy = (p.land[1] - s0[1]) / T + 0.5 * G * T;
    return { at: [s0[0] + vx * g, s0[1] + vy * g - 0.5 * G * g * g, s0[2] + vz * g], rot: [p.spin[0] * 0.09 * g, p.spin[1] * 0.07 * g, p.spin[2] * 0.08 * g] };
  }
  const h = g - T, hop = 0.045 * Math.abs(Math.sin((Math.PI * h) / 5)) * Math.exp(-h / 4);
  const r: XYZ = [p.spin[0] * 0.09 * T * (1 - smooth(h / 6)) + 0.18 * Math.sign(p.spin[0]), p.spin[1] * 0.07 * T, p.spin[2] * 0.08 * T * (1 - smooth(h / 6)) + 0.12 * Math.sign(p.spin[2])];
  return { at: [p.land[0], p.land[1] + hop, p.land[2]], rot: r };
};

// ---------------- the lens: ground level backing at his pace, one 26 f glide to a front hold (shelf one side, cart the other) ----------------
type Cam = { p: XYZ; l: XYZ; fov: number };
const leg1 = (f: number): Cam => { const z = pushZ(Math.min(f, STOP)); return { p: [2.05, 0.42 + 0.25 * (f / STOP), z + 5.0 - 0.4 * (f / STOP)], l: [2.35, 0.95, z - 6], fov: 50 }; };
const HOLD: Cam = { p: [1.95, 1.62, -15.55], l: [2.3, 1.0, -18.7], fov: 52 };
const camAt = (f: number): Cam => {
  if (f < 54) return leg1(f);
  const a = leg1(54), u = ss((f - 54) / 26);
  const c: Cam = { p: L3(a.p, HOLD.p, u), l: L3(a.l, HOLD.l, u), fov: lerp(a.fov, HOLD.fov, u) };
  return { ...c, p: L3(c.p, c.l, Math.min(0.3, Math.max(0, f - 80) * 0.0024)) };
};

// ---------------- arm poses (shoulder-relative, head heights, +x = screen right, +y = down; cast sheet units) ----------------
export type P2 = [number, number];
// the arm-pose helpers + library live in the shared engine since 2026-11-12
export { A, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R, tuck, reachTo, across, catchL } from "../../engine/arms";
import { A, mir, mixA, PUSH_L, PUSH_R, REST_L, REST_R, tuck, reachTo, across, catchL } from "../../engine/arms";
// pushing: both hands forward-down on the handle bar, a shoulder-width apart
// resting: relaxed at the sides, bowed (cast sheet r8: resting hands sit low, arms bowed)
// the sweep, for the arm on the SHELF side (screen right; mirrored when the shelf is screen left)
// shelf level (m) -> hand height in head heights from the shoulder (shoulders ~1.27 m over the soles, 1 HH ~ .49 m)
export const yOf = (lv: number) => (1.27 + F - (lv + 0.08)) / 0.49;

// ---------------- the stage (cast.ts put(): blinks, swaps, gait, turn + elDeg) ----------------
const stage = (f: number) => (cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, at = guyAt(f);
  const walked = (g: number) => { const q = guyAt(Math.max(g, 0)); return g < STEP0 ? q[2] - Z0 : Z1 - Z0 + Math.hypot(q[0] - GX, q[2] - Z1); }; // metres along his path
  const gt = gait(walked, -1, f, "stroll", 0.045, 0.15);
  // the screen side the shelf is on (shelf = +x of him); designed poses are written for screen right
  const sR = Math.sign(cam.right.x) || 1, side = (a: ArmPose) => (sR > 0 ? a : mir(a));
  let l: ArmPose, r: ArmPose, tilt = 0, crouch = 0, look: number | undefined;
  if (f < STOP + 3) { l = PUSH_L; r = PUSH_R; } // hands on the bar the whole push
  else if (f < SWEEPS[0][0]) { const u = smooth((f - STOP - 3) / 7); l = mixA(PUSH_L, REST_L, u); r = mixA(PUSH_R, REST_R, u); } // let go, arms down for the step
  else {
    let s = 0; for (let k = 0; k < SWEEPS.length; k++) if (f >= SWEEPS[k][0]) s = k;
    const g = f - SWEEPS[s][0], k = sweepK(g), yH = yOf(SWEEPS[s][1]);
    const start = s === 0 ? REST_R : across;
    let arm = mixA(start, tuck, k.ant); arm = mixA(arm, reachTo(yH), clamp01(k.reach)); if (k.reach > 1) arm = { ...arm, h: [arm.h[0] + 0.12 * (k.reach - 1), arm.h[1]] }; arm = mixA(arm, across, k.pull);
    const other = mixA(s === 0 ? REST_L : catchL, catchL, smooth(g / 6));
    r = side(arm); l = side(other); if (sR < 0) [l, r] = [r, l];
    tilt = sR * (-3 * k.ant + 7 * Math.min(1, k.reach) * (1 - k.pull) - 6 * k.pull); // body take: away on the dip, into the reach, round to the cart
    crouch = 0.1 * k.ant + (yH > 1.2 ? 0.55 : 0.05) * Math.min(1, k.reach) * (1 - 0.5 * k.pull); // the bottom shelf: he squats for it
    if (f > 170) look = 0.8;
  }
  put(out, cam, t, GUY, "guy", 1, at[0], at[1], at[2], { expr: f < SWAP ? "smile_closed" : "grin", swaps: [SWAP / FPS], mode: f < STOP + 2 || (f >= STEP0 && f < STEP1) ? gt.mode : "stand", phase: gt.phase, stride: gt.stride, arms: { l, r }, tilt, crouch, look }, headAt(f));
  return out;
};

// ---------------- 3D props: the pudding 4-packs + the cart ----------------
const labelT = (() => { let t: THREE.Texture | null = null; return () => t ??= (() => {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d")!;
  g.fillStyle = "#6a3a22"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#8a5232"; g.fillRect(0, 0, 256, 10); g.fillStyle = "#f1e2c4";
  g.font = "bold italic 30px Georgia"; for (const x of [6, 134]) g.fillText("Smooth", x, 42); g.fillStyle = "#e8b84a"; g.fillRect(0, 54, 256, 4);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; return tx; })(); })();
const PACK_GEO = (() => {
  const cup = new THREE.CylinderGeometry(0.043, 0.036, 0.075, 18, 1, false);
  const lid = new THREE.CylinderGeometry(0.046, 0.046, 0.006, 18);
  return { cup, lid, sleeve: new THREE.BoxGeometry(0.198, 0.022, 0.198) };
})();
export const makePack = () => {
  const g = new THREE.Group();
  const cupM = twoTone(new THREE.MeshLambertMaterial({ map: labelT() })), lidM = twoTone(new THREE.MeshLambertMaterial({ color: "#d8dbe4" })), slM = twoTone(new THREE.MeshLambertMaterial({ color: "#7a4a2c" }));
  for (const [x, z] of [[-0.049, -0.049], [0.049, -0.049], [-0.049, 0.049], [0.049, 0.049]]) {
    const c = new THREE.Mesh(PACK_GEO.cup, cupM); c.position.set(x, 0.0375, z); c.castShadow = true; g.add(c);
    const l = new THREE.Mesh(PACK_GEO.lid, lidM); l.position.set(x, 0.078, z); g.add(l);
  }
  const s = new THREE.Mesh(PACK_GEO.sleeve, slM); s.position.y = 0.012; s.castShadow = true; g.add(s); /* a low card tray: the cups read above it */
  return g;
};

const VIEW: Omit<View, "pos" | "look" | "fov"> = { name: "hook", light: "interior", sky: "day", over: STORE_LIGHT, R: 18, cInf: 1, az: 150, el: 74, pud: "empty" };
export const HOOK: StoryDef = {
  views: [{ ...VIEW, pos: HOLD.p, look: HOLD.l, fov: HOLD.fov } as View],
  lenses: Array.from({ length: 19 }, (_, k) => { const c = camAt(k * 10); return { p: c.p, l: c.l }; }),
  at: (f): Shot => { const c = camAt(f); return { vi: 0, f, v: { ...VIEW, pos: c.p, look: c.l, fov: c.fov, sunFw: [0.15, -1] } as View, stage: stage(f), data: f }; },
  setup: (root: THREE.Object3D, env: Env) => {
    const packs = PACKS.map(() => { const m = makePack(); root.add(m); return m; });
    const cart = fittedCopy(env.props.trolley, { h: 1.02 }); cart.traverse((o) => { o.castShadow = true; }); root.add(cart);
    return (S: Shot) => {
      const f = S.data as number, c = cartAt(f); cart.position.set(...c); cart.rotation.y = 0;
      PACKS.forEach((p, i) => { const q = packAt(p, f); packs[i].position.set(...q.at); packs[i].rotation.set(...q.rot); });
    };
  },
};
