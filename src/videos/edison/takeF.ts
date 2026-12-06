// Edison vs Tesla, take F (storyboard v2 card F, approved 2026-11-12), f822-996, built 2026-11-13 overnight (user: "finish
// the rest of the video"). VO (public/edison/words.json): "Edison@822 yanks@831 the lever@848 halfway@854-865. The prison@872
// lights@879 flicker@886-895 and Tesla@904 just goons@923 faster@932 with a bulb@952 glowing@959 in his free hand@978-992."
// The take (the user's card, literally):
//  (1) 818-826 the 7 f dissolve from the convict to Edison at the board, LOW dramatic angle (he storms the 1 m to the lever
//      during the dissolve, 816-834)
//  (2) anime beat: both hands on the grip @836, the lens pushes in on the 6 f wind-up (840-846), 3 f yank (851-854), the lever
//      overshoots past HALF and springs back; lightning forks crack out of the board on "halfway"@854, the volts needle slams;
//      a short flip-sign shake (kick) + a 3 deg roll decaying over 7 f
//  (3) MINE (the card says "my call"): the lens rises to the wires on the right wall and rides them along the cornice to the
//      chair as the lamps stutter (3 dips 874-895) and sparks run along the wires; lands front 3/4 on Tesla ~920
//  (4) Tesla goons faster from "goons"@923; his free hand goes to his coat pocket, pulls out a bulb and raises it beside his
//      face; it glows on "glowing"@959; the lens pushes to chest-up
import type { V3 } from "../../engine/math";
import { smooth, clamp01 } from "../../engine/math";
import { BOARD, CHAIR, CEIL, ROOM } from "./set";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
/** a damped spring settling from 1 to 0 after frame a (n frames, ~2 swings) */
const ring = (f: number, a: number, n: number) => (f < a ? 0 : Math.exp(-((f - a) / n) * 3) * Math.cos(((f - a) / n) * Math.PI * 2.2));

// ---------------- beats ----------------
export const F0 = 822;
export const GRAB = 836, WIND = 840, YANK = 851, HALF_AT = 854;
export const FASTER = 923, POCKET = 934, OUT = 945, RAISED = 958, GLOW = 959;
/** H: the slam all the way up on "up"@1270 (takeH re-uses the lever) */
export const SLAM_UP = 1270;

// ---------------- the lever (0 OFF, 0.5 HALF, 1 FULL) ----------------
export const leverK = (f: number) => {
  if (f < WIND) return 0;
  if (f < YANK) return -0.03 * ss(f, WIND, WIND + 6); // the wind-up presses it down against its stop
  if (f < HALF_AT) return -0.03 + 0.65 * ss(f, YANK, HALF_AT); // the 3 f yank, overshooting to 0.62
  if (f < SLAM_UP - 8) return 0.5 + 0.12 * ring(f, HALF_AT, 14); // springs back to HALF
  if (f < SLAM_UP - 3) return 0.5 - 0.04 * ss(f, SLAM_UP - 8, SLAM_UP - 3); // H: the slam's wind-up
  if (f < SLAM_UP) return 0.46 + 0.62 * ss(f, SLAM_UP - 3, SLAM_UP); // 3 f slam, past FULL into the stop
  return 1 + 0.08 * ring(f, SLAM_UP, 10) - 0.08 * Math.exp(-(f - SLAM_UP) / 2);
};
const LEVER_HUB_W: V3 = [BOARD[0] - 0.16, 1.2, BOARD[2]];
const OFF = 2.2;
/** the lever's grip in world space at length L from the hub (0.82 = the grip's middle) */
export const leverGrip = (f: number, L = 0.8): V3 => { const rz = OFF * (1 - leverK(f)); return [LEVER_HUB_W[0] - 0.02, LEVER_HUB_W[1] + L * Math.cos(rz), LEVER_HUB_W[2] - L * Math.sin(rz)]; };

// ---------------- Edison storms the lever ----------------
/** at the board (takes A-E) -> beside the lever (on its OFF side, 0.5 m out from the wall) */
export const EDISON_AT: [number, number] = [3.75, -1.45];
/** r1 stills: on the lever's room side (+z), facing it and the back corner, so a lens from the back corner sees him 3/4 front
 *  with the board face, and the guard (by the wall behind the board) stays out of frame */
export const LEVER_SPOT: [number, number] = [3.85, -1.62];
export const WALK_F: [number, number] = [816, 834];
export type EdF = { x: number; z: number; dir: [number, number]; walk: number; crouch: number; tilt: number; headUp: number; grip: number };
export const edisonF = (f: number): EdF => {
  const u = ss(f, WALK_F[0], WALK_F[1]);
  const x = EDISON_AT[0] + (LEVER_SPOT[0] - EDISON_AT[0]) * u, z = EDISON_AT[1] + (LEVER_SPOT[1] - EDISON_AT[1]) * u;
  // he faces the lever's grip (the wall side); before the walk he faced the room
  const g = leverGrip(Math.max(f, WIND)), d = [g[0] - LEVER_SPOT[0], g[2] - LEVER_SPOT[1]], n = Math.hypot(d[0], d[1]);
  const toGrip: [number, number] = [d[0] / n, d[1] / n];
  const k = ss(f, WALK_F[0] - 2, WALK_F[1] - 4), a0 = Math.atan2(-1, -0.45), a1 = Math.atan2(toGrip[0], toGrip[1]);
  let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const a = a0 + da * k;
  // the wind-up: a crouch toward the lever; the yank: thrown back (tilt -), head up; settle
  const wind = ss(f, WIND, WIND + 6) * (1 - ss(f, YANK, HALF_AT));
  const back = ss(f, YANK, HALF_AT) * (1 - ss(f, HALF_AT + 6, HALF_AT + 20));
  const grip = f < GRAB - 3 ? 0 : f < 880 ? ss(f, GRAB - 3, GRAB) : 1 - ss(f, 880, 886);
  return { x, z, dir: [Math.sin(a), Math.cos(a)], walk: u > 0 && u < 1 ? (WALK_F[1] - WALK_F[0]) : 0, crouch: 0.28 * wind + 0.12 * back, tilt: 7 * wind - 9 * back, headUp: -0.02 * wind + 0.05 * back, grip };
};
/** distance walked to the lever (feet planted: drives the gait) */
export const edisonWalkD = (f: number) => Math.hypot(LEVER_SPOT[0] - EDISON_AT[0], LEVER_SPOT[1] - EDISON_AT[1]) * ss(f, WALK_F[0], WALK_F[1]);

// ---------------- the room's lights ----------------
/** the pendant lamps' light multiplier for take F (the surge on the yank, 3 stutters on "flicker") */
export const lampF = (f: number, i: number) => {
  if (f < HALF_AT || f > 905) return 1;
  const surge = 1 + 0.9 * Math.exp(-Math.max(0, f - HALF_AT) / 5);
  const dips: [number, number][] = [[874, 878], [882, 885], [889, 895]];
  for (const [a, b] of dips) if (f >= a + i && f < b + i) return 0.1 + 0.15 * ((f * 7 + i) % 3 === 0 ? 1 : 0);
  return f < 870 ? surge : 1;
};

// ---------------- the board's lightning + the wires ----------------
/** where forks leave the board (its slate face, x just proud of the wall) */
const BX = BOARD[0] - 0.12;
export type BoltReq = { a: V3; b: V3; seed: number; amp: number; col: [number, number, number]; w: number };
const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** the board's lightning on "halfway": forks crawl over the slate and lash out into the room (854-872) */
export const boardBolts = (f: number, out: BoltReq[]) => {
  const n = f - HALF_AT; if (n < -1 || n > 18) return;
  const k = n < 0 ? 0.6 : 1 - n / 19;
  const cnt = n < 6 ? 7 : 4;
  for (let i = 0; i < cnt; i++) {
    if (hsh(f, i + 3) < 0.25) continue;
    const y = 0.6 + 1.9 * hsh(f, i + 11), z = BOARD[2] - 0.7 + 1.4 * hsh(f, i + 17);
    const a: V3 = [BX, y, z];
    const out1 = 0.25 + 0.9 * hsh(f, i + 23) * k;
    const b: V3 = [BX - out1, y + (hsh(f, i + 29) - 0.5) * 0.9, z + (hsh(f, i + 31) - 0.5) * 1.1];
    out.push({ a, b, seed: f * 13 + i, amp: 0.22, col: [2.4 * k, 2.8 * k, 4.2 * k], w: 0.008 });
    // a crawl across the slate itself
    out.push({ a, b: [BX, y + (hsh(f, i + 41) - 0.5) * 0.6, z + (hsh(f, i + 43) - 0.5) * 0.7], seed: f * 7 + i, amp: 0.1, col: [2.0 * k, 2.4 * k, 3.6 * k], w: 0.005 });
  }
};
/** the cornice wires (the middle one): board -> right wall top -> back wall -> the chair's ceiling insulator */
const X1 = ROOM.x1, Z0 = ROOM.z0;
export const WIRE: V3[] = [[X1 - 0.08, 2.66, BOARD[2]], [X1 - 0.1, 3.22, BOARD[2]], [X1 - 0.1, 3.22, Z0 + 0.45], [X1 - 0.6, 3.22, Z0 + 0.12], [0.6, 3.22, Z0 + 0.12], [0.1, CEIL - 0.08, -4.2], [CHAIR[0], CEIL - 0.04, CHAIR[2] - 0.1]];
const SEGL = WIRE.slice(1).map((p, i) => Math.hypot(p[0] - WIRE[i][0], p[1] - WIRE[i][1], p[2] - WIRE[i][2]));
const WLEN = SEGL.reduce((a, b) => a + b, 0);
export const wireAt = (u: number): V3 => {
  let d = clamp01(u) * WLEN, i = 0; while (i < SEGL.length - 1 && d > SEGL[i]) { d -= SEGL[i]; i++; }
  const a = WIRE[i], b = WIRE[i + 1], k = clamp01(d / SEGL[i]);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
/** the current running along the wires (three pulses, 864-912), drawn as bright bolts hugging the wire */
export const WIRE_RUN: [number, number][] = [[864, 900], [874, 908], [884, 914]];
export const wireBolts = (f: number, out: BoltReq[]) => {
  WIRE_RUN.forEach(([a, b], j) => {
    if (f < a || f > b) return;
    const u = ss(f, a, b), L = 0.09;
    for (let s = 0; s < 3; s++) {
      const p = wireAt(u - s * L * 0.5), q = wireAt(u - (s + 1) * L * 0.5);
      const fade = 1 - s / 3;
      out.push({ a: p, b: q, seed: f * 5 + j * 3 + s, amp: 0.07, col: [4.2 * fade, 3.4 * fade, 1.8 * fade], w: 0.016 });
      if (s === 0) for (let k = 0; k < 2; k++) out.push({ a: p, b: [p[0] + (hsh(f, j + k) - 0.5) * 0.5, p[1] - 0.15 - 0.3 * hsh(f, j + k + 5), p[2] + (hsh(f, j + k + 9) - 0.5) * 0.5], seed: f * 11 + j + k, amp: 0.12, col: [2.6, 2.2, 3.6], w: 0.008 }); // arcs licking off the wire
    }
  });
};
/** sparks dropping off the porcelain knobs as each pulse passes (bursts for takeA's spark system) */
export const F_BURSTS = (() => {
  const out: { f: number; p: V3; n: number; v: number; up: number; seed: number }[] = [];
  out.push({ f: HALF_AT, p: [BX, 1.2, BOARD[2]], n: 50, v: 2.8, up: 0.5, seed: 301 });
  out.push({ f: HALF_AT + 1, p: [BX, 1.85, BOARD[2] - 0.5], n: 26, v: 2.2, up: 0.5, seed: 302 });
  out.push({ f: HALF_AT + 3, p: [BX, 0.68, BOARD[2] + 0.4], n: 22, v: 2.0, up: 0.5, seed: 303 });
  WIRE_RUN.forEach(([a, b], j) => { for (const u of [0.18, 0.42, 0.66, 0.97]) out.push({ f: Math.round(a + (b - a) * u), p: wireAt(u), n: 9 + j * 3, v: 1.4, up: 0.15, seed: 310 + j * 10 + Math.round(u * 9) }); });
  return out;
})();
/** the volts needle on the board: slams over on the yank (0..1) */
export const needleF = (f: number) => (f < HALF_AT - 1 ? 0 : 0.9 + 0.1 * ring(f, HALF_AT, 8));

// ---------------- the camera ----------------
const ED: V3 = [LEVER_SPOT[0], 1.3, LEVER_SPOT[1]];
export const F_KEYS = [
  K(808, [2.55, 0.5, -4.65], [3.95, 1.25, -1.75], 52),        // (under the dissolve) low from the back corner: Edison 3/4 front, the board face, the lever
  K(830, [2.62, 0.46, -4.45], [3.97, 1.3, -1.75], 50),        // he turns to the lever, both hands on the grip @836
  K(846, [2.95, 0.4, -3.95], [4.0, 1.38, -1.8], 47),          // (2) the push in on the wind-up, low, looking up at him (~2.5 m)
  K(856, [3.0, 0.4, -3.88], [4.02, 1.48, -1.82], 47),         //     the yank @851-854 + the shake
  K(868, [2.9, 0.55, -3.95], [4.05, 1.62, -1.85], 48),        //     creep through the lightning
  // verifier r2 (the wire ride stayed subject-less): ONE whip (the shot's only one) up to an aerial that holds the cornice
  // wires, Edison at the board AND Tesla in the chair, then down onto Tesla on "Tesla"@904
  K(874, [2.9, 2.0, -2.8], [4.4, 3.0, -1.6], 56),            // (3) MINE: the whip turns up onto the board's wires...
  K(879, [2.8, 3.0, -1.6], [4.4, 2.6, -3.6], 56),            //     ...along them to the back corner...
  K(884, [2.6, 3.6, -0.4], [1.6, 1.5, -4.0], 56),            //     ...round over the room...
  K(890, [2.4, 3.7, 0.2], [0.9, 1.0, -2.9], 56),             //     ...to the aerial: wires overhead, Edison at the board, Tesla in the chair
  K(897, [-0.5, 2.5, -0.3], [0.05, 1.0, -3.1], 54),           //     descending toward the chair
  // verifier r1 2026-11-13 (user: "camera stays a bit too still", "too zoomed in", "framing issues"): an arc round his front instead of a creep, ~2.7 m out
  K(905, [-1.5, 1.28, -0.8], [0, 0.98, -3.12], 52),           //     lands front 3/4 on Tesla
  K(940, [-0.85, 1.15, -0.4], [0.03, 1.0, -3.12], 52),         // (4) arcing low across his front while he goons faster
  K(966, [-0.6, 1.32, -0.4], [0.1, 1.15, -3.1], 52),          //     square on as the bulb comes up and lights (whole upper body + hands)
  K(996, [-0.3, 1.42, -0.5], [0.15, 1.18, -3.1], 51),      // kept left of the witness (W0 0.75,-1.25)
];
/** the anime shake: a roll that flips sign every frame and decays over 7 f (deg); the kick itself is in story KICKS */
export const rollF = (f: number) => { const n = f - HALF_AT; return n < 0 || n >= 8 ? 0 : 3.2 * (n % 2 ? -1 : 1) * (1 - n / 8) ** 1.5; };
export { ED as F_EDISON_LOOK };
