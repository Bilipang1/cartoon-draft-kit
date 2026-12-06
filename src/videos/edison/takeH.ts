// Edison vs Tesla, take H (storyboard v2 card H + the user's note "edison just kicks the guard and they fly breaking the wall
// and yells here, still dynamic camera movement like we usually do"), f1133-1282, built 2026-11-13 overnight.
// VO: "Edison@1134 shoves@1142 the guard@1153-1158 aside@1162 and yells@1177, Nobody@1193 walks@1200 out@1208 of that
// chair@1220-1228, then slams@1234 the lever@1252 all the way up@1258-1279."
// REWORK 2026-11-13 (VideoHub notes 3 + 4): the guard is kicked off his chair by the wall (the G scene, one continuous lens)
// back through the wall right behind him; Edison's profile card wears his brown coat; a slower, readable kick; at the lever he
// stands on its LEFT and looks RIGHT (the lens is on the room-front side now, not the back corner of F).
// The take (r1 notes kept for the beats):
//  (1) 1129-1137 the dissolve back from the death house lands on Edison + the guard from their right side, both whole
//      (the card's whip came from the corner; the corner is now the death house, so a place-change dissolve: MINE)
//  (2) the KICK (Edison's true profile card): 6 f wind-up (knee chambered, arms out), 2 f strike landing @1142, a held impact
//      frame, follow-through. The guard flies in a spinning ballistic arc and smashes THROUGH the back wall @1158 ("guard"),
//      leaving a guard-shaped hole; plaster chunks fall, bounce and settle; dust rolls out. The lens follows his flight
//  (3) swings back onto Edison: he turns to the room, two stomping steps out, and yells his line (lip-synced) pointing back at
//      the chair on "chair"@1220
//  (4) he runs back to the board (1228-1256), both hands on the handle, and the lens drops to a ground lens under the lever:
//      the slam HALF -> FULL lands on "up"@1270 (kick)
import type { V3 } from "../../engine/math";
import { smooth, FPS } from "../../engine/math";
import { put, putSide, gait, turnTo, toCard, Stage, CamInfo, FxPlace } from "../../engine/act";
import { A, mir, mixA, REST_L, REST_R, MENACE_L, POINT } from "../../engine/arms";
import { EDISON, Outfit, FrontOpts, ArmPose } from "../../engine/toon";
import { G1, HOLE, E_KICK, G, WALL_N } from "./takeG";
import { leverGrip, SLAM_UP } from "./takeF";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const norm = (v: [number, number]): [number, number] => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; };
const walkD = (f: number, a: number, b: number, L: number, ta = 6, tb = 8) => {
  const T = b - a, v = L / (T - (ta + tb) / 2), g = Math.max(0, Math.min(T, f - a));
  if (g < ta) return (v * g * g) / (2 * ta);
  if (g < T - tb) return (v * ta) / 2 + v * (g - ta);
  const r = T - g; return L - (v * r * r) / (2 * tb);
};

// ---------------- beats ----------------
export const H0 = 1131, KICK = 1142, HIT = 1150;
const WIND0 = 1132, STRIKE0 = 1139;
/** after the kick he turns to the room and stomps two steps out (1162-1180), yells (his words 1193-1228) */
export const YELL_AT: [number, number] = [2.35, -1.95]; // rework: 1.1 m out from the new kick spot (2 m in 26 f read as "superflash") // r2 stills: 1.15 m right of the witness (he blocked the yell)
const STEP: [number, number] = [1160, 1186];
export const E_YELL: [number, number] = [1193, 1228];
/** the run back to the lever (1228-1256), the grab, the slam on "up" (takeF leverK: SLAM_UP 1270) */
const RUN: [number, number] = [1228, 1256];
const KD = G.KDIR;

// ---------------- the guard's flight ----------------
const FLY_T = HIT - KICK; // 16 f to the wall
/** feet position along the flight (ballistic: straight across, a parabola up), and on 6 f past the wall into the corridor */
export const guardFlight = (f: number): { x: number; y: number; z: number; roll: number } => {
  const n = f - KICK, u = n / FLY_T;
  const x0 = G1[0], z0 = G1[1], x1 = HOLE[0] + WALL_N[0] * 0.05, z1 = HOLE[2] + WALL_N[1] * 0.05;
  const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
  const y = 0.42 * Math.min(1, (n + 1) / 3) + 0.35 * Math.sin(Math.min(1.25, u) * Math.PI * 0.8) - 0.6 * Math.max(0, u - 1); // off the seat, up, into the wall at waist height, down behind it
  return { x, y: Math.max(0, y), z, roll: Math.PI * 2 * Math.pow(Math.max(0, u) / 1.375, 1.4) }; // one tumble backwards by HIT + 6 (rolls away from the kick)
};
/** where he ends up behind the wall (outside the right wall, hidden) = the flight's point at HIT + 6 */
export const LAND: [number, number] = [guardFlight(HIT + 6).x, guardFlight(HIT + 6).z];
export const guardH = (out: Stage, cam: CamInfo, f: number, t: number, o: Outfit) => {
  if (f >= HIT + 6) { // through the wall: he lies in the corridor behind it (hidden by the wall), back in L
    put(out, cam, t, o, "guard", 3, LAND[0], 0, LAND[1], { expr: "dazed", mode: "sit", seat: 0.3, splay: 1, hat: null, noBlob: true }, [0.3, -1]);
    return;
  }
  if (f < KICK) { // still seated, watching the chair; his eyes go wide as Edison winds up in front of him
    const KN = A([-0.36, 0.5], [-0.24, 1.05], "palm");
    put(out, cam, t, o, "guard", 3, G1[0], 0, G1[1], { expr: f < WIND0 ? "stern" : "shock", swaps: [WIND0 / 30], mode: "sit", seat: 0.98, chair: 1, pull: 0.4, arms: { l: KN, r: mir(KN) } }, [-1, -0.08]);
    return;
  }
  const p = guardFlight(f), R = cam.right, rl = Math.hypot(R.x, R.z) || 1, H = 0.9, cy = p.y + H;
  // the card rotates about its feet: put the feet where the spin keeps his middle on the arc
  p.x = p.x + (Math.sin(p.roll) * H * R.x) / rl; p.z = p.z + (Math.sin(p.roll) * H * R.z) / rl; p.y = cy - Math.cos(p.roll) * H;
  const flail = A([-0.55, -0.1], [-0.9, -0.45], "open");
  put(out, cam, t, o, "guard", 3, p.x, p.y, p.z, { expr: "shock", arms: { l: flail, r: mir(flail) }, mode: "run", phase: ((f - KICK) * 0.11) % 1, roll: p.roll, hat: [0.3 * (f - KICK) / FLY_T, -0.6 * (f - KICK) / FLY_T, 200 * (f - KICK) / FLY_T], noBlob: true }, [-KD[0], -KD[1]]); // kicked backwards: he faces the room as he flies
};

// ---------------- Edison ----------------
/** his profile card shows the jacket colour as the body: Edison's front card reads as his brown coat (the vest), so the side
 *  card wears the same brown (note 3: "edison clothing is wrong" - it was the white shirt-jacket) */
const EDISON_SIDE: Outfit = { ...EDISON, jacket: EDISON.vest ?? EDISON.jacket };
/** note 4: for the slam he stands on the lever's BACK side (the handle swings back toward him), so the front lens sees his face
 *  with the lever on his right (F's spot 3.85,-1.62 is on its front side) */
export const LEVER_H: [number, number] = [3.82, -2.05];
const RUN_L = Math.hypot(LEVER_H[0] - YELL_AT[0], LEVER_H[1] - YELL_AT[1]);
const STEP_L = Math.hypot(YELL_AT[0] - E_KICK[0], YELL_AT[1] - E_KICK[1]);
const stepD = (f: number) => walkD(f, STEP[0], STEP[1], STEP_L);
const runD = (f: number) => walkD(f, RUN[0], RUN[1], RUN_L, 4, 5);
const STEP_DIR = norm([YELL_AT[0] - E_KICK[0], YELL_AT[1] - E_KICK[1]]), RUN_DIR = norm([LEVER_H[0] - YELL_AT[0], LEVER_H[1] - YELL_AT[1]]);
/** to the room / the front lenses while he yells */
const ROOM: [number, number] = [0.2, 1];
const grip = (cam: CamInfo, at: V3, w: V3): ArmPose => ({ e: [0, 0], h: toCard(cam, at, w), abs: true, len: 1.05, natural: true, hold: "grab", front: true });
export const edisonH = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // (2) the kick, on his true profile card (facing the kick, screen right from the side lens)
  if (f < 1154) {
    const right = cam.right, rl = Math.hypot(right.x, right.z) || 1, toRight = (KD[0] * right.x + KD[1] * right.z) / rl > 0;
    // run-cycle phases: the near (kicking) leg comes up chambered, then shoots out forward on the strike, held, then drops
    const wind = ss(f, WIND0, STRIKE0), strike = ss(f, STRIKE0, KICK), down = ss(f, 1147, 1153); // 7 f wind-up, 3 f strike, a 5 f held impact
    // rework (note 3: the r1 phases put both feet in the air = a leap): a planted front kick. The far leg stands behind him
    // (stance), the near leg chambers knee-high under him (phase 0.648), then the foot shoots forward + up to the guard's
    // chest with a long stride (0.757, stride 3), held, then drops back to a stance
    const phase = 0.648 + 0.109 * strike - 0.148 * down, stride = Math.max(0.7, 0.4 + 0.9 * wind + 1.7 * strike - 2.2 * down);
    putSide(out, cam, t, EDISON_SIDE, "edison", 2, E_KICK[0], 0, E_KICK[1], { mode: f < WIND0 ? "stand" : "run", phase, stride, expr: f < KICK ? "angry" : "yell", mirror: !toRight }, [WIND0 / 30]);
    return;
  }
  const sd = stepD(f), rd = runD(f);
  let x = E_KICK[0] + STEP_DIR[0] * sd, z = E_KICK[1] + STEP_DIR[1] * sd;
  if (f >= RUN[0]) { x = YELL_AT[0] + RUN_DIR[0] * rd; z = YELL_AT[1] + RUN_DIR[1] * rd; }
  let dir: [number, number] = turnTo(KD, STEP_DIR, ss(f, 1152, 1162));
  let mode: FrontOpts["mode"] = "stand", phase = 0, stride = 1, arms: FrontOpts["arms"] = { l: MENACE_L, r: mir(MENACE_L) };
  if (f >= STEP[0] && f < STEP[1]) { const g = gait(stepD, STEP[0] - 1, f, "march", 0.9); mode = g.mode; phase = g.phase; stride = g.stride; dir = STEP_DIR; }
  if (f >= STEP[1] - 6) dir = turnTo(STEP_DIR, ROOM, ss(f, STEP[1] - 6, STEP[1] + 3));
  // the yell: the inhale, the lean, a jab back at the chair on "chair"@1220 (screen side from the lens)
  const yell = f >= E_YELL[0] - 4 && f < E_YELL[1] + 2;
  if (f >= 1186 && f < RUN[0]) {
    const pt = ss(f, 1213, 1219) * (1 - ss(f, 1226, 1230));
    const chairOnRight = ((0 - x) * cam.right.x + (-3.3 - z) * cam.right.z) > 0;
    const P = chairOnRight ? POINT : mir(POINT);
    arms = chairOnRight ? { l: MENACE_L, r: mixA(mir(MENACE_L), P, pt) } : { l: mixA(MENACE_L, P, pt), r: mir(MENACE_L) };
  }
  if (f >= RUN[0]) { // (4) the run back to the lever
    const g = gait(runD, RUN[0] - 1, f, "run", 2.8); mode = g.mode; phase = g.phase; stride = g.stride; arms = undefined;
    dir = f < RUN[0] + 5 ? turnTo(ROOM, RUN_DIR, ss(f, RUN[0], RUN[0] + 5)) : RUN_DIR;
    if (f >= RUN[1] - 4) { const g2 = leverGrip(SLAM_UP - 12), d2 = norm([g2[0] - LEVER_H[0], g2[2] - LEVER_H[1]]); dir = turnTo(RUN_DIR, d2, ss(f, RUN[1] - 4, RUN[1] + 2)); }
    if (f >= RUN[1] + 1) { const P0: V3 = [x, 0, z]; arms = { l: grip(cam, P0, leverGrip(f, 0.76)), r: grip(cam, P0, leverGrip(f, 0.9)) }; mode = "stand"; }
    if (f >= 1296) { // take I: lets go and turns to watch the chair go evil, fists clenched (stays here until L)
      const g2 = leverGrip(SLAM_UP - 12), d2 = norm([g2[0] - LEVER_H[0], g2[2] - LEVER_H[1]]);
      dir = turnTo(d2, [-0.95, -0.3], ss(f, 1296, 1305)); arms = { l: MENACE_L, r: mir(MENACE_L) };
    }
  }
  const slam = ss(f, SLAM_UP - 8, SLAM_UP - 3) * (1 - ss(f, SLAM_UP - 3, SLAM_UP)), heave = ss(f, SLAM_UP - 3, SLAM_UP) * (1 - ss(f, SLAM_UP + 6, SLAM_UP + 16));
  const expr = f < 1186 ? "angry" : f < RUN[0] ? (yell ? "yell" : "angry") : f < SLAM_UP - 3 ? "angry" : "yell";
  put(out, cam, t, EDISON, "edison", 2, x, 0, z, {
    expr, swaps: [1186 / FPS, RUN[0] / FPS], arms, mode, phase, stride,
    tilt: yell ? 5 * ss(f, 1190, 1196) : 6 * slam - 8 * heave, crouch: 0.25 * slam + 0.1 * heave || undefined, headUp: yell ? 0.03 : 0.05 * heave || undefined,
    speech: yell ? [E_YELL[0], E_YELL[1], 0] : undefined,
    hairUp: f >= SLAM_UP && f < SLAM_UP + 20 ? 0.9 * (1 - (f - SLAM_UP) / 20) : undefined,
  }, dir);
};
/** where Edison stands from the slam on (I watches; L strides over from here) */
export const EDISON_I: [number, number] = LEVER_H;

// ---------------- the hole, the chunks, the dust ----------------
const hh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export type Chunk = { p0: V3; v: V3; s: number; spin: V3; seed: number; f0: number };
/** plaster + plank chunks blown out of the wall at the hit: most into the corridor, the rest falling back into the room */
export const CHUNKS: Chunk[] = Array.from({ length: 22 }, (_, i) => {
  const back = i % 3 !== 0, a = hh(i, 1), b = hh(i, 2), c = hh(i, 3), N = WALL_N, T: [number, number] = [-N[1], N[0]];
  const along = (a - 0.5) * 0.6, out_ = back ? 0.08 : -0.03, side = (c - 0.5) * 2.2, sp = back ? 1.6 + 2.2 * hh(i, 5) : -(0.6 + 1.3 * hh(i, 5));
  const p0: V3 = [HOLE[0] + T[0] * along + N[0] * out_, 0.5 + 1.5 * b, HOLE[2] + T[1] * along + N[1] * out_];
  const v: V3 = [T[0] * side + N[0] * sp, 0.6 + 1.6 * hh(i, 4), T[1] * side + N[1] * sp];
  return { p0, v, s: 0.05 + 0.13 * hh(i, 6), spin: [8 * (hh(i, 7) - 0.5), 8 * (hh(i, 8) - 0.5), 8 * (hh(i, 9) - 0.5)], seed: i, f0: HIT + (i % 4 === 0 ? 1 : 0) };
});
/** a chunk at frame f: ballistic, bouncing on the floor (y 0) with restitution 0.3 + friction, settling; spin slows on the floor */
export const chunkAt = (c: Chunk, f: number): { p: V3; r: V3; vis: boolean } => {
  if (f < c.f0) return { p: c.p0, r: [0, 0, 0], vis: false };
  let p: V3 = [...c.p0], v: V3 = [...c.v], r: V3 = [0, 0, 0], spin: V3 = [...c.spin];
  const dt = 1 / FPS / 2, n = Math.min(240, (f - c.f0) * 2);
  for (let k = 0; k < n; k++) {
    v[1] -= 9.81 * dt; p = [p[0] + v[0] * dt, p[1] + v[1] * dt, p[2] + v[2] * dt]; r = [r[0] + spin[0] * dt, r[1] + spin[1] * dt, r[2] + spin[2] * dt];
    const half = c.s * 0.35;
    if (p[1] < half) { p[1] = half; if (v[1] < 0) v[1] = -v[1] * 0.3; v[0] *= 0.7; v[2] *= 0.7; spin = spin.map((s) => s * 0.6) as V3; if (Math.abs(v[1]) < 0.25) v[1] = 0; }
  }
  return { p, r, vis: true };
};
/** the dust rolling out of the hole (room side) + a puff where he went through */
export const dustH = (f: number): FxPlace[] => {
  const out: FxPlace[] = [];
  for (let i = 0; i < 6; i++) {
    const g = f - HIT - i * 2; if (g < 0 || g >= 40) continue;
    const k = g / 40, a = 0.75 * (1 - k) ** 1.3, w = 0.4 + 1.1 * Math.sqrt(k), q = Math.round(k * 16);
    const sd = (hh(i, 11) - 0.5) * 0.9 * (0.3 + k), inn = 0.15 + 0.9 * k * (0.5 + hh(i, 13)), N = WALL_N; // along the wall / into the room
    const x = HOLE[0] - N[1] * sd - N[0] * inn, y = 0.4 + 1.4 * hh(i, 12) + 0.25 * k, z = HOLE[2] + N[0] * sd - N[1] * inn;
    out.push({ key: `hdust|${i}|${q}`, cw: 256, ch: 256, draw: (p) => {
      for (const [dx, dy, r] of [[-38, 14, 62], [30, 22, 54], [0, -18, 70], [-12, 40, 46], [42, -10, 40]] as const) p.ell(128 + dx, 128 + dy, r, r * 0.86, `rgba(214,206,192,${(a * 0.55).toFixed(3)})`, 0);
    }, x, y, z, w, h: w });
  }
  return out;
};

// ---------------- the camera ----------------
export const H_KEYS = [
  // rework 2026-11-13: one lens from G's two-shot (no dissolve); round to the room-front side as Edison stomps in, so the kick
  // runs across the frame (Edison left, the guard right, flying screen right into the wall)
  K(1122, [1.6, 1.45, -1.2], [3.6, 1.1, -2.9], 54),         // verifier r1: back off Edison walking over (face was cut top/right @1120)
  K(1134, [2.15, 1.45, 0.1], [3.45, 1.0, -2.85], 54),       // (2) the kick, side-on, 3 m out: whole bodies
  K(1143, [2.2, 1.45, 0.05], [3.55, 1.02, -2.85], 54),
  K(1151, [2.6, 1.45, -0.75], [4.25, 1.15, -2.85], 49),     //     follows him into the wall @1150 (debris, dust)
  K(1172, [2.65, 1.45, -0.85], [4.4, 1.18, -2.85], 49),
  K(1194, [1.95, 1.45, 0.7], [2.35, 1.3, -1.95], 50),       // (3) swings back onto Edison, front 3/4, as he turns to yell
  K(1222, [1.92, 1.4, 0.5], [2.35, 1.32, -1.95], 49),       //     creep through the yell
  K(1238, [2.0, 1.1, -0.2], [3.3, 1.2, -1.5], 52),          // (4) drops and runs alongside him to the board (behind the table)...
  K(1254, [3.62, 0.45, -0.05], [3.92, 1.45, -1.95], 58),      //     ...a low lens looking ALONG the wall from beside it (his face 3/4): he is LEFT of the lever, facing right, the
                                                            //     handle slams up in the frame plane (note 4: r1's back-corner lens repeated F)
];
export const H_DOF = [{ f: 1124, cInf: 0.8 }, { f: 1146, dur: 6, cInf: 0 }, { f: 1186, dur: 8, cInf: 1.2 }, { f: 1236, dur: 8, cInf: 0.8 }];
