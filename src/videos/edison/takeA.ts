// Edison vs Tesla, take A (storyboard v2, approved 2026-11-12): "Nikola Tesla just plugs Edison's electric chair into his
// own humming coil and sits down to goon." f0-148. Pure staging (no three.js): who stands where on every frame, the two
// plug-ins, the evil-chair window and the spark events. cast.ts, set.ts (rope + sparks) and Bridge.tsx (grade) read it.
// Beats (VO frames): plugs@31  humming@90  coil@100  sits@114  down@122  goon@136.
import { smooth, clamp01, lerp, V3 } from "../../engine/math";
import { CHAIR, COIL } from "./set";
import { SOCKET } from "./props";
import { ZAP_SPARKS, ZAP, DREAM_ZAP } from "./takeB";
import { F_BURSTS } from "./takeF";
import { evilI, I_BURSTS } from "./takeI";

export type P2 = [number, number];
const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const norm = (v: P2): P2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** the coil (set.ts COIL): moved ~1 m behind the chair (storyboard v2), right of centre so the walk round fits the VO */
const COIL_A = COIL;
/** the coil's plug socket on a short ebonite post at its front-right (local x .24, z .36, y .86), plug pushed in from +z */
export const COIL_SOCK: V3 = [COIL_A[0] + 0.24, 0.86, COIL_A[2] + 0.415];
/** the chair's junction-box socket in world space; its plug is pushed in from -x */
export const CHAIR_SOCK: V3 = [CHAIR[0] + SOCKET[0], CHAIR[1] + SOCKET[1], CHAIR[2] + SOCKET[2]];
/** the cable ends sit at the plugs' tails (plug bodies are 0.14 m long) */
export const TAIL_A: V3 = [CHAIR_SOCK[0] - 0.14, CHAIR_SOCK[1], CHAIR_SOCK[2]];
export const TAIL_B: V3 = [COIL_SOCK[0], COIL_SOCK[1], COIL_SOCK[2] + 0.14];

// ---- Tesla's route ----
/** f0: at the chair's left side (by its back-left corner), holding the loose cable loop, 3/4 toward the lens */
const T0: P2 = [-0.88, -3.81];
/** walk 1 (33-78): behind the chair to the coil, standing just past the chair's right edge so a left lens sees him (1.9 m, ~1.2 m/s) */
const W1: P2[] = [T0, [-0.62, -3.95], [0.45, -3.95], [0.93, -3.82]];
/** walk 2 (87-110): down the chair's right side into the gap between the chair and the leg rest (1.4 m, ~1.6 m/s) */
const W2: P2[] = [[0.93, -3.82], [0.86, -3.3], [0.55, -2.86], [0.12, -2.73]]; // ends where his feet stay planted as he sits (engine chair pose: feet ~0.41 m in front of the hips)
/** the sitting spot: over the seat's front part (ref 04), his back to the chair, so in a 3/4 view the seat sits right behind
 *  him (v2 at z -2.94 read as hovering beside the chair). The card is drawn SEAT_PULL m nearer the lens (engine `pull`, same
 *  picture) so the chair's front rail, legs and arms never cut through his hips and shins (v1 at -3.07 did: user) */
export const SEAT_AT: P2 = [0.0, -3.14];
export const SEAT_PULL = 0.4;
const polyLen = (P: P2[]) => P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
/** the point d metres along a polyline (corners rounded by the walk's own heading blend) */
const along = (P: P2[], d: number): { p: P2; dir: P2 } => {
  let rest = Math.max(0, d);
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (rest <= L || i === P.length - 1) { const k = Math.min(1, rest / L); return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dir: norm([b[0] - a[0], b[1] - a[1]]) }; }
    rest -= L;
  }
  return { p: P[P.length - 1], dir: [1, 0] };
};
const L1 = polyLen(W1), L2 = polyLen(W2);
/** distance walked: a real start and stop (ease in 6 f, ease out 8 f), never a slide */
const walkD = (f: number, a: number, b: number, L: number) => {
  const T = b - a, ta = 6, tb = 8, v = L / (T - (ta + tb) / 2), g = Math.max(0, Math.min(T, f - a));
  if (g < ta) return (v * g * g) / (2 * ta);
  if (g < T - tb) return (v * ta) / 2 + v * (g - ta);
  const r = T - g; return L - (v * r * r) / (2 * tb);
};
export const WALK1 = (f: number) => walkD(f, 33, 78, L1);
export const WALK2 = (f: number) => walkD(f, 87, 110, L2);
/** smoothed heading along a route (looks ~0.25 m ahead so corners turn over a few frames, never a 1-frame flip) */
const headOn = (P: P2[], d: number): P2 => { const a = along(P, d - 0.12).p, b = along(P, d + 0.25).p; return norm([b[0] - a[0], b[1] - a[1]]); };

export type TeslaState = { x: number; z: number; dir: P2; walk: 0 | 1 | 2; crouch: number; seat: number; sitK: number; pull: number };
const D0: P2 = norm([-0.55, 1]); // 3/4 toward the opening lens
const D_SOCK: P2 = norm([CHAIR[0] + SOCKET[0] - T0[0], CHAIR[2] + SOCKET[2] - T0[1]]); // facing the chair's socket
const D_COIL: P2 = [0, -1];
const D_FRONT: P2 = [0, 1];
const turn = (a: P2, b: P2, k: number): P2 => {
  const A = Math.atan2(a[0], a[1]); let B = Math.atan2(b[0], b[1]); while (B - A > Math.PI) B -= 2 * Math.PI; while (B - A < -Math.PI) B += 2 * Math.PI;
  const t = A + (B - A) * smooth(k); return [Math.sin(t), Math.cos(t)];
};
export const teslaAt = (f: number): TeslaState => {
  if (f < 33) { // turns from the lens to the socket (18-26), plugs in (pull 25-29, thrust 29-31)
    const dir = turn(D0, D_SOCK, (f - 18) / 8), lean = f < 25 ? 0 : f < 29 ? -ss(f, 25, 29) : f < 31 ? -1 + 2 * ss(f, 29, 31) : 1 - ss(f, 31, 36);
    return { x: T0[0] + 0.05 * lean * dir[0], z: T0[1] + 0.05 * lean * dir[1], dir, walk: 0, crouch: 0.25 * ss(f, 22, 29) * (1 - ss(f, 32, 40)), seat: 0, sitK: 0, pull: 0 };
  }
  if (f < 87) { // walk 1 to the coil, turn to it (77-83), crouch + plug in (pull 80-84, thrust 84-86, recoil 86-87)
    const d = WALK1(f), p = along(W1, d).p, h = f < 78 ? headOn(W1, d) : turn(headOn(W1, L1), D_COIL, (f - 77) / 6);
    const startTurn = turn(D_SOCK, h, (f - 33) / 6);
    return { x: p[0], z: p[1], dir: f < 39 ? startTurn : h, walk: f < 78 ? 1 : 0, crouch: 0.35 * ss(f, 78, 84) + 0.1 * (f >= 84 && f < 87 ? 1 : 0), seat: 0, sitK: 0, pull: 0 };
  }
  // walk 2 round the right side (87-110), turn his back to the chair (105-114), lower onto the seat (114-122), settle
  const d = WALK2(f), p = along(W2, d).p, h = turn(D_COIL, headOn(W2, d), (f - 87) / 5);
  const dir = f < 105 ? h : turn(headOn(W2, L2), D_FRONT, (f - 105) / 9);
  const sitK = ss(f, 114, 122), x = lerp(p[0], SEAT_AT[0], sitK), z = lerp(p[1], SEAT_AT[1], sitK);
  // seat: 1.4 HH = standing hip height, 0.98 = on the 0.5 m seat (goon sheet SIT); a 2 f settle bounce after landing (122-125)
  const settle = f >= 122 && f < 126 ? 0.035 * Math.sin(((f - 122) / 4) * Math.PI) : 0;
  return { x, z, dir, walk: f < 111 ? 2 : 0, crouch: 0.15 * ss(f, 87, 90) * (1 - ss(f, 90, 96)), seat: lerp(1.4, 0.98, sitK) - settle, sitK, pull: SEAT_PULL * ss(f, 108, 116) };
};
/** the world points his two hands grip (right = the chair plug end until 31, left = the coil plug end until 86) */
export const handsAt = (f: number): { l: V3; r: V3 } => {
  const s = teslaAt(f), d = s.dir, right: P2 = [-d[1], d[0]], y = 0.95 - 0.28 * s.crouch;
  // a plug in each hand, out beside the hips so hands + arms read outside the body (the cable hangs from both)
  const hand = (side: number, fwd = 0.2): V3 => [s.x + d[0] * fwd + right[0] * 0.24 * side, y, s.z + d[1] * fwd + right[1] * 0.24 * side];
  return { l: hand(-1), r: hand(1) };
};
/** how a held plug sits in the hand: tip up and a little out + forward (shown off), as a world direction */
export const heldDir = (f: number, side: number): V3 => {
  const s = teslaAt(f), d = s.dir, right: P2 = [-d[1], d[0]], x = d[0] * 0.35 + right[0] * 0.55 * side, z = d[1] * 0.35 + right[1] * 0.55 * side, l = Math.hypot(x, 1, z);
  return [x / l, 1 / l, z / l];
};
/** a plug's world end point (the cable end): in the hand, pulled back (anticipation), thrust into the socket, then fixed */
const plugEnd = (f: number, hand: V3, tail: V3, axis: V3, t0: number): V3 => {
  // pull 4 f -> thrust 2 f -> contact on t0 (+ a 1 f recoil of the hand only)
  if (f >= t0) return tail;
  const back: V3 = [hand[0] - axis[0] * 0.08, hand[1], hand[2] - axis[2] * 0.08];
  if (f < t0 - 6) return hand;
  if (f < t0 - 2) { const k = ss(f, t0 - 6, t0 - 2); return [lerp(hand[0], back[0], k), lerp(hand[1], tail[1], k * 0.5), lerp(hand[2], back[2], k)]; }
  const k = clamp01((f - (t0 - 2)) / 2); return [lerp(back[0], tail[0], k), lerp(lerp(hand[1], tail[1], 0.5), tail[1], k), lerp(back[2], tail[2], k)];
};
export const PLUG_A = 31, PLUG_B = 86;
/** the two cable ends at frame f (the rope's pinned points), and each plug's push axis (into its socket) */
export const AX_A: V3 = [1, 0, 0], AX_B: V3 = [0, 0, -1];
export const endsAt = (f: number): { a: V3; b: V3; aIn: boolean; bIn: boolean } => {
  const h = handsAt(f);
  return { a: plugEnd(f, h.r, TAIL_A, AX_A, PLUG_A), b: plugEnd(f, h.l, TAIL_B, AX_B, PLUG_B), aIn: f >= PLUG_A, bIn: f >= PLUG_B };
};

// ---- the evil chair (Pudding s12 look): 90 humming -> peak -> fades over ~15 f as he sits ----
export const EVIL0 = 90;
export const evilAt = (f: number) => (f < EVIL0 ? 0 : f >= 1200 ? evilI(f) : ss(f, EVIL0, EVIL0 + 8) * (1 - ss(f, 116, 131))); // + take I's return of the evil chair

// ---- sparks: [frame, world point, count, speed m/s, spread up-bias] (realistic streaks, set.ts draws them) ----
export type SparkBurst = { f: number; p: V3; n: number; v: number; up: number; seed: number };
const CH = CHAIR;
const BUCKLES: V3[] = [[CH[0] - 0.38, 0.83, CH[2] - 0.06], [CH[0] - 0.38, 0.83, CH[2] + 0.16], [CH[0] + 0.38, 0.83, CH[2] - 0.06], [CH[0] + 0.38, 0.83, CH[2] + 0.16],
  [CH[0] - 0.37, 0.72, CH[2] - 0.32], [CH[0] + 0.37, 0.72, CH[2] - 0.32], [CH[0], 1.755, CH[2] + 0.03], [CH[0] - 0.12, 0.68, CH[2] - 0.31], [CH[0] + 0.12, 0.68, CH[2] - 0.31]];
export const BURSTS: SparkBurst[] = (() => {
  const out: SparkBurst[] = [
    { f: PLUG_A, p: CHAIR_SOCK, n: 46, v: 2.6, up: 0.5, seed: 1 },
    { f: PLUG_A + 2, p: CHAIR_SOCK, n: 14, v: 1.6, up: 0.4, seed: 2 },
    { f: PLUG_B, p: COIL_SOCK, n: 46, v: 2.6, up: 0.5, seed: 3 },
    { f: PLUG_B + 2, p: COIL_SOCK, n: 14, v: 1.6, up: 0.4, seed: 4 },
  ];
  // the evil window: the electrodes and strap buckles spit (one every ~2 f, strongest at the peak)
  for (let f = 92, k = 0; f < 128; f += 2 + (k % 3 === 0 ? 1 : 0), k++) out.push({ f, p: BUCKLES[(k * 5 + 3) % BUCKLES.length], n: 10 + ((k * 7) % 9), v: 1.8 + ((k * 3) % 5) * 0.25, up: 0.6, seed: 10 + k });
  out.push(...ZAP_SPARKS); // take B: the zap on "kills"
  out.push(...F_BURSTS); // take F: the board on "halfway" + sparks off the wire knobs
  out.push(...I_BURSTS); // take I: his fingertips, the banker, the lamp, the rack
  out.push(...ZAP_SPARKS.map((b) => ({ ...b, f: b.f - ZAP + DREAM_ZAP, seed: b.seed + 100 }))); // take D: the imagined man's zap
  return out;
})();
/** small bolts licking the seat in the evil window: [from, to], re-drawn every 2 f, flickering */
export const BOLTS: [V3, V3][] = [
  [BUCKLES[0], [CH[0] - 0.2, 0.52, CH[2] - 0.1]], [BUCKLES[3], [CH[0] + 0.18, 0.52, CH[2] + 0.05]],
  [BUCKLES[6], [CH[0] + 0.05, 1.45, CH[2] - 0.33]], [BUCKLES[4], [CH[0] - 0.05, 0.52, CH[2] - 0.2]], [BUCKLES[5], [CH[0] + 0.25, 0.9, CH[2] - 0.34]],
];
/** the coil's sphere (streamers from 90 on: the coil keeps humming) */
export const COIL_TOP: V3 = [COIL_A[0], 1.8, COIL_A[2]];
