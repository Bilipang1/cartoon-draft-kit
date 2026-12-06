// Edison vs Tesla, take G, f996-1134. REWORK 2026-11-13 (VideoHub notes 1 + 2): "the guards were to be near the wall and near
// the power switch lever ... two people talking with each other"; "make both the guard and death row sit together in the
// chair in the experiment room like they are the viewers ... while the camera moves continuously no hard cut or dissolve".
// VO: "A guard@998 leans@1004 in and asks@1022, Why@1036 isn't he dead@1051-1056? And the death-row guy@1065-1082 says@1082,
// He hasn't@1099 finished@1108 gooning@1118 yet@1125-1132."
// The guard sits down on a bentwood chair against the right wall (just behind the switchboard) during F's chest-up on Tesla;
// the death-row man has sat on the chair beside him since F0 (he came in with the dissolve), gooning. The lens glides off
// Tesla, past his right, onto the two of them by the wall: the guard leans over to him and asks, he answers, deadpan. Edison
// stomps over from the lever while he answers (in frame) and kicks the guard off his chair through the wall behind it (H).
import type { V3 } from "../../engine/math";
import { smooth } from "../../engine/math";
import { put, gait, turnTo, Stage, CamInfo } from "../../engine/act";
import { A, mir, mixA, REST_L, REST_R, MENACE_L } from "../../engine/arms";
import { EDISON, Outfit, FrontOpts, ArmPose } from "../../engine/toon";
import { LEVER_SPOT } from "./takeF";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const norm = (v: [number, number]): [number, number] => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; };
/** distance along a walk with a real start (6 f) and stop (8 f) */
const walkD = (f: number, a: number, b: number, L: number) => {
  const T = b - a, ta = 6, tb = 8, v = L / (T - (ta + tb) / 2), g = Math.max(0, Math.min(T, f - a));
  if (g < ta) return (v * g * g) / (2 * ta);
  if (g < T - tb) return (v * ta) / 2 + v * (g - ta);
  const r = T - g; return L - (v * r * r) / (2 * tb);
};

// ---------------- staging ----------------
export const GUARD0: [number, number] = [4.0, -3.25];
/** the two viewers' chairs against the right wall, behind the switchboard (its edge is at z -2.3), facing the room */
export const SEAT_G: [number, number] = [3.95, -2.85], SEAT_C: [number, number] = [3.95, -3.65];
export const SEAT_DIR: [number, number] = [-1, -0.08];
export const G1 = SEAT_G;
/** the wall's outward normal at the hole: the guard is kicked back through the right wall, right behind his chair */
export const WALL_N: [number, number] = [1, 0];
export const HOLE: V3 = [4.5, 1.2, SEAT_G[1]];
const KDIR: [number, number] = WALL_N;
/** Edison's kicking spot: in front of the seated guard (room side) */
export const E_KICK: [number, number] = [SEAT_G[0] - 0.85, SEAT_G[1]];
export const G = {
  WALK: [940, 954] as [number, number], SIT: [954, 966] as [number, number], LEAN: [1004, 1014] as [number, number],
  ASK: [1036, 1056] as [number, number], UP: [1060, 1070] as [number, number],
  EWALK0: 1104, EWALK1: 1131, ANSWER: [1098, 1132] as [number, number], KDIR,
};
const GL = Math.hypot(SEAT_G[0] - GUARD0[0], SEAT_G[1] - GUARD0[1]);
const guardD = (f: number) => walkD(f, G.WALK[0], G.WALK[1], GL);
const GDIR = norm([SEAT_G[0] - GUARD0[0], SEAT_G[1] - GUARD0[1]]);
const BEHIND: FrontOpts["arms"] = { l: { e: [-0.42, 0.42], h: [-0.2, 0.86], hold: "fist", front: false }, r: { e: [0.42, 0.42], h: [0.2, 0.86], hold: "fist", front: false } };
/** hands on the knees (seated) */
const KNEES_L = A([-0.36, 0.5], [-0.24, 1.05], "palm"), KNEES = { l: KNEES_L, r: mir(KNEES_L) };
/** the guard's state through F + G (H takes over at the kick): sit 0 standing .. 1 seated */
export const guardPos = (f: number): { x: number; z: number; dir: [number, number]; sit: number } => {
  const d = guardD(f), x = GUARD0[0] + GDIR[0] * d, z = GUARD0[1] + GDIR[1] * d;
  let dir: [number, number] = f < G.WALK[0] ? [-1, 0.05] : f < G.WALK[0] + 4 ? turnTo([-1, 0.05], GDIR, ss(f, G.WALK[0] - 2, G.WALK[0] + 4)) : GDIR;
  if (f >= G.WALK[1] - 4) dir = turnTo(GDIR, SEAT_DIR, ss(f, G.WALK[1] - 4, G.SIT[0] + 4));
  return { x, z, dir, sit: ss(f, G.SIT[0], G.SIT[1]) };
};
/** toward the other viewer (a 3/4 turn: they talk side by side, still facing the room) */
const TO_C = norm([SEAT_DIR[0] * 0.6, -0.8]), TO_G = norm([SEAT_DIR[0] * 0.6, 0.8]);
export const guardG = (out: Stage, cam: CamInfo, f: number, t: number, o: Outfit) => {
  const p = guardPos(f);
  let arms: FrontOpts["arms"] = BEHIND, mode: FrontOpts["mode"] = "stand", phase = 0, stride = 1;
  if (f >= G.WALK[0] && f < G.WALK[1]) { const g = gait(guardD, G.WALK[0] - 1, f, "stroll", 1.1); mode = g.mode; phase = g.phase; stride = g.stride; arms = undefined; }
  if (p.sit > 0) { mode = "sit"; arms = { l: mixA(REST_L, KNEES.l, p.sit), r: mixA(REST_R, KNEES.r, p.sit) }; }
  // he leans over to the death-row man and asks; straightens up after
  const lean = ss(f, G.LEAN[0], G.LEAN[1]) * (1 - ss(f, G.UP[0], G.UP[1]));
  const dir = p.sit < 1 ? p.dir : turnTo(SEAT_DIR, TO_C, lean);
  const expr = f < G.LEAN[0] ? "stern" : f < G.UP[0] ? "nervous" : "stern";
  put(out, cam, t, o, "guard", 3, p.x, 0, p.z, {
    expr, swaps: [G.LEAN[0] / 30, G.UP[0] / 30], arms, mode, phase, stride,
    seat: p.sit > 0 ? 1.4 - 0.42 * p.sit : undefined, chair: p.sit > 0 ? p.sit : undefined, pull: 0.4 * p.sit || undefined, // Tesla's SEAT_PULL: the chair sit draws the feet below the sole line; less pull sinks them in the floor
    tilt: 6 * lean || undefined, browUp: f >= G.ASK[0] - 4 && f < G.UP[0] ? 3 : undefined,
    speech: f >= G.ASK[0] - 1 && f < G.ASK[1] + 1 ? [G.ASK[0], G.ASK[1], 0] : undefined,
  }, dir);
};

// ---------------- the death-row man, seated beside him (F0 .. the end) ----------------
const LAP: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist" };
export const convictG = (out: Stage, cam: CamInfo, f: number, t: number, o: Outfit) => {
  const talk = ss(f, 1084, 1094) * (1 - ss(f, 1136, 1146)); // turns to the guard to answer, back to the show after
  const answering = f >= G.ANSWER[0] - 4 && f < G.ANSWER[1] + 4;
  put(out, cam, t, o, "convict", 6, SEAT_C[0], 0, SEAT_C[1], {
    expr: answering ? "annoyed" : "goon", swaps: [(G.ANSWER[0] - 4) / 30, (G.ANSWER[1] + 4) / 30], mode: "sit", seat: 0.98, chair: 1, pull: 0.4,
    arms: { l: { ...LAP, smear: 0.7, pump: (f * 0.19) % 1 }, r: mir(KNEES_L) }, browUp: answering ? 4 : undefined,
    tilt: 1.2 * Math.sin(f * 0.9), speech: f >= G.ANSWER[0] - 1 && f < G.ANSWER[1] + 1 ? [G.ANSWER[0], G.ANSWER[1], 0] : undefined,
  }, turnTo(SEAT_DIR, TO_G, talk));
};

// ---------------- Edison stomps over (1104-1131) while the convict answers ----------------
const EL = Math.hypot(E_KICK[0] - LEVER_SPOT[0], E_KICK[1] - LEVER_SPOT[1]);
export const edisonGD = (f: number) => walkD(f, G.EWALK0, G.EWALK1, EL);
const EDIR = norm([E_KICK[0] - LEVER_SPOT[0], E_KICK[1] - LEVER_SPOT[1]]);
export const edisonGPos = (f: number): [number, number] => { const d = edisonGD(f); return [LEVER_SPOT[0] + EDIR[0] * d, LEVER_SPOT[1] + EDIR[1] * d]; };
export const edisonG = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [x, z] = edisonGPos(f), g = gait(edisonGD, G.EWALK0 - 1, f, "march", 1.1);
  const watch: [number, number] = [-0.95, -0.3];
  const dir = f < G.EWALK0 + 6 ? turnTo(watch, EDIR, ss(f, G.EWALK0, G.EWALK0 + 6)) : f < G.EWALK1 - 4 ? EDIR : turnTo(EDIR, KDIR, ss(f, G.EWALK1 - 4, G.EWALK1 + 3));
  const fists = { l: MENACE_L, r: mir(MENACE_L) };
  put(out, cam, t, EDISON, "edison", 2, x, 0, z, { expr: "angry", mode: g.mode, phase: g.phase, stride: g.stride, arms: g.mode === "stand" ? fists : undefined }, dir);
};

// ---------------- the camera ----------------
/** shot 8 continues from F's chest-up on Tesla: one glide past his right onto the two viewers by the wall (guard right,
 *  death-row man left, 3/4 each), a slow creep while they talk; H carries it on into the kick (no cut, no dissolve) */
export const G_KEYS = [
  // verifier r1 2026-11-13 (user: "camera stays a bit too still", "too zoomed in", "framing issues"): Tesla fully out of frame (r0 cut his face at the left
  // edge @1000), and a crane up + truck on the seated pair instead of a level push
  K(1010, [0.05, 1.6, -2.0], [2.8, 1.0, -3.1], 54),
  K(1026, [1.15, 1.35, -1.85], [3.95, 0.98, -3.2], 56),     // wide enough for the board + lever at the right edge
  K(1062, [1.3, 1.5, -2.05], [3.95, 0.98, -3.2], 56),
  K(1100, [1.5, 1.8, -2.3], [3.95, 1.0, -3.2], 54),
];
