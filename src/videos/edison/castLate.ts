// Edison vs Tesla: the cast from take F on (f >= 822), built 2026-11-13 overnight. cast.ts hands over to these functions
// from F0; takes A-E are untouched. One function per person, staged take by take (F, G, H, I, L); who stands where:
//  Tesla   in the chair, gooning, until he stands in L; from F his free hand holds the bulb beside his face
//  Edison  storms the lever (F), watches (G), walks over to the guard while the lens is in the death house (G), kicks him
//          through the back wall (H), yells, stomps back and slams the lever (H), watches (I), strides over for the bulb (L)
//  guard   walks over from his post (F, 930-1000), leans in and asks (G), kicked through the back wall (H), back at the
//          doorway with a strap (L)
import type { V3 } from "../../engine/math";
import { FPS, smooth } from "../../engine/math";
import { put, gait, turnTo, toCard, Stage, CamInfo } from "../../engine/act";
import { A, mir, mixA, REST_L, REST_R, POINT, MENACE_L } from "../../engine/arms";
import { TESLA, EDISON, guard1890, ArmPose, FrontOpts } from "../../engine/toon";
import { teslaAt, SEAT_PULL } from "./takeA";
import { ZAP, GO_AGAIN } from "./takeB";
import { F0, GRAB, WIND, YANK, HALF_AT, FASTER, POCKET, OUT, RAISED, GLOW, edisonF, edisonWalkD, leverGrip, LEVER_SPOT, WALK_F } from "./takeF";
import { G, guardG, edisonG } from "./takeG";
import { H0, edisonH, guardH } from "./takeH";
import { L0, teslaL, edisonL, guardL } from "./takeL";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const GOON0 = 117;
/** the approved seated lap arm (gooning) */
const LAP: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist" };
const HIPS: FrontOpts["arms"] = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
/** a hand gripping a world point in the card's plane (abs pin: the right tool for a grip, LESSONS Pudding) */
const grip = (cam: CamInfo, at: V3, w: V3, hold: ArmPose["hold"] = "grab", len = 1.15): ArmPose => ({ e: [0, 0], h: toCard(cam, at, w), abs: true, len, natural: true, hold, front: true });
const camRight = (cam: CamInfo): [number, number] => { const r = cam.right, l = Math.hypot(r.x, r.z) || 1; return [r.x / l, r.z / l]; };

// ---------------- Tesla in the chair ----------------
/** the goon clock (take B's: frozen on the zap, picks up again at GO_AGAIN) running FASTER from "goons"@923 */
export const goonClock = (f: number) => ZAP - GOON0 + (Math.min(f, FASTER) - GO_AGAIN) * 1.15 + Math.max(0, f - FASTER) * 2.1;
/** where his free hand (the screen-right one) holds the bulb, in the card's plane (world), and its state; the 3D bulb is
 *  drawn at the same spot pulled toward the lens like his card (fxLate.ts) */
export type BulbHeld = { w: V3; vis: boolean; glow: number; tilt: number; pop: number };
export const teslaBulbAt = (f: number, right: [number, number]): BulbHeld => {
  const s = teslaAt(Math.max(f, 130)), P: V3 = [s.x, 0, s.z];
  const at = (dx: number, y: number): V3 => [P[0] + right[0] * dx, y, P[2] + right[1] * dx];
  const REST = at(0.36, 0.66), PKT = at(0.17, 0.74), UP = at(0.33, 1.14);
  const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  let w = REST;
  if (f >= POCKET && f < OUT) w = L3(REST, PKT, ss(f, POCKET, POCKET + 7));
  else if (f >= OUT) {
    const u = (f - OUT) / (RAISED - OUT), k = u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; // up with a small overshoot
    w = L3(PKT, UP, k);
    if (f > RAISED) w = [w[0], w[1] + 0.012 * Math.sin((f - RAISED) * 0.5), w[2]]; // bobs with the goon
  }
  return { w, vis: f >= OUT, glow: f < GLOW ? 0 : Math.min(1, ss(f, GLOW, GLOW + 7)) * (1 + 0.06 * Math.sin(f * 0.8)), tilt: f >= OUT ? 0.18 * (1 - ss(f, OUT, RAISED)) + 0.05 * Math.sin(f * 0.37) : 0, pop: f < OUT ? 0 : Math.min(1, (f - OUT + 1) / 3) };
};
export const teslaLate = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f >= L0) return teslaL(out, cam, f, t);
  const s = teslaAt(Math.max(f, 130)), gt = goonClock(f), fast = ss(f, FASTER, FASTER + 8);
  const lap = { ...LAP, smear: 0.6 + 0.3 * fast, pump: (gt * 0.21) % 1 };
  const b = teslaBulbAt(f, camRight(cam));
  const r = grip(cam, [s.x, 0, s.z], [b.w[0], b.w[1] + 0.02, b.w[2]], b.vis ? "grab" : "open");
  put(out, cam, t, TESLA, "tesla", 1, s.x, 0, s.z, {
    expr: "goon", mode: "sit", seat: s.seat, chair: 1, arms: { l: lap, r }, pull: SEAT_PULL,
    tilt: (1.2 + 1.3 * fast) * Math.sin(f * (0.9 + 0.5 * fast)), headTilt: (2.5 + 2 * fast) * Math.sin(f * 0.37),
    headUp: f >= GLOW && f < GLOW + 8 ? 0.04 * Math.sin(((f - GLOW) / 8) * Math.PI) : undefined, // a little lift as it lights
  }, [0, 1]);
};

// ---------------- Edison ----------------
export const edisonLate = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f >= L0) return edisonL(out, cam, f, t);
  if (f >= H0) return edisonH(out, cam, f, t);
  if (f >= G.EWALK0) return edisonG(out, cam, f, t);
  const e = edisonF(f), P: V3 = [e.x, 0, e.z];
  let arms: FrontOpts["arms"] = HIPS, mode: FrontOpts["mode"] = "stand", phase = 0, stride = 1;
  if (f >= WALK_F[0] && f < WALK_F[1] - 1) { const g = gait(edisonWalkD, WALK_F[0], f, "march", 1.6); mode = g.mode; phase = g.phase; stride = g.stride; arms = undefined; }
  if (e.grip > 0) {
    // both hands on the grip (one above the other along the lever), the arms going taut on the yank
    const g1 = leverGrip(f, 0.76), g2 = leverGrip(f, 0.9);
    arms = { l: grip(cam, P, g1, "grab", 1.05), r: grip(cam, P, g2, "grab", 1.05) };
  }
  if (f >= 886) { // lets go and turns to watch the chair, fists clenched
    const k = ss(f, 886, 894);
    arms = { l: mixA(REST_L, MENACE_L, k), r: mixA(REST_R, mir(MENACE_L), k) };
  }
  const dir = f < 886 ? e.dir : turnTo(e.dir, [-0.95, -0.3], ss(f, 886, 895));
  const expr = f < WIND ? "angry" : f < HALF_AT + 10 ? "yell" : f < 886 ? "evil" : "angry";
  put(out, cam, t, EDISON, "edison", 2, e.x, 0, e.z, {
    expr, swaps: [WIND / FPS, (HALF_AT + 10) / FPS, 886 / FPS], arms, mode, phase, stride, crouch: e.crouch || undefined, tilt: e.tilt, headUp: e.headUp,
    hairUp: f >= HALF_AT && f < HALF_AT + 16 ? 0.6 * (1 - (f - HALF_AT) / 16) : undefined, // the board's jolt stands his hair up
  }, dir);
};

// ---------------- the guard ----------------
export const guardLate = (out: Stage, cam: CamInfo, f: number, t: number) => (f >= L0 ? guardL(out, cam, f, t) : f >= H0 ? guardH(out, cam, f, t, guard1890(0)) : guardG(out, cam, f, t, guard1890(0)));

export { GRAB, F0 };
