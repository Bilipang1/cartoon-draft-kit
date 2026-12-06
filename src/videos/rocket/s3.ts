// V-2 ride, S3 (PLAN_v2, note #240): "but the rockets he fires at London keep blowing up in the air or landing on random
// farms". The command post at the launch site (launch-local metres): Hitler at his control desk inside the sandbag horseshoe,
// the two V-2s on firing tables 35 m behind him, so the press and the launch share one frame (ref Upload 8.6-12.3). Rocket B
// climbs and bursts in the air on "blowing up"; rocket A tips over and falls; a match dissolve on its screen spot takes it
// down onto a farm, where it slams nose-first into the field a metre from the farmer WITHOUT bursting, on "farms".
import type { V3 } from "../../engine/math";
import type { Solid } from "../../engine/contact";

const cl = (x: number) => Math.max(0, Math.min(1, x));
const ss = (f: number, a: number, b: number) => { const t = cl((f - a) / (b - a)); return t * t * (3 - 2 * t); };
/** VO: but 260, rockets 267, fires 280, at 289, London 295, keep 304, blowing 313, up 322, in 328, air 337, or 342,
 *  landing 349, random 366, farms 373, so 388 */
export const S3 = { A: 272, PRESS: 280, IGN: 284, LIFT: 290, BURST: 337, TIP: 318, FARM: 347 /* r22 (#340, = #291): back to 347: the burst holds, then straight to the farm (r21's swing + zoom onto A is gone) */, HIT: 371, END: 388 }; // r15 (user): B bursts on "air" (337); the farm from 352 // r13: the pop lands on "up" (322), A lands just before "farms" (373)
/** #271 (user: "inside a room where he can look at the button to push and align the things properly"): Hitler stands at his
 *  desk inside a concrete firing bunker, FACING the pads through its observation window (the desk + button between him and it).
 *  The bunker's frame: local +z = H3_DIR (toward the window), local +x = H3_SIDE (toward the door S4 walks out of) */
export const H3: V3 = [22, 0, -17.9]; // #274: ~10 m further from the ramp (at 12.2/-15.8 the 44 m ramp ran 12 m past the door: "put the rockets more far")
export const H3_DIR: [number, number] = (() => { const x = -8 - H3[0], z = -32 - H3[2], l = Math.hypot(x, z); return [x / l, z / l]; })();
export const H3_SIDE: [number, number] = [H3_DIR[1], -H3_DIR[0]];
/** a point in the bunker's frame -> launch-local metres */
export const bk = (x: number, y: number, z: number): V3 => [H3[0] + x * H3_SIDE[0] + z * H3_DIR[0], y, H3[2] + x * H3_SIDE[1] + z * H3_DIR[1]];
/** the bunker: inner walls x +-3.05, back z -2.25, window wall z 1.55 (opening x +-1.8, y 0.95-2.3), ceiling 2.8; the door in
 *  the +x wall at z -1.15..0 */
export const BUNKER = { X: 3.05, BACK: -2.25, WIN: 1.55, WX: 1.8, SILL: 0.95, TOP: 2.3, CEIL: 2.8, DOOR: [-1.15, 0] as const };
export const DESK: V3 = [H3[0] + 0.55 * H3_DIR[0], 0, H3[2] + 0.55 * H3_DIR[1]]; // r2: within arm's reach
/** the two firing tables behind him (A falls, B bursts) */
export const PAD_A: V3 = [-14, 0, -30], PAD_B: V3 = [-2, 0, -34];
/** rocket B: straight up, accelerating; bursts at ~46 m */
export const rocketB = (f: number): V3 => { const t = Math.max(0, f - S3.LIFT); return [PAD_B[0], 2.2 + 0.03 * t * t, PAD_B[2]]; }; // r15: slower, so the ride reaches "air" (~68 m)
/** #272 rocket A: up beside B, then its guidance goes: it wobbles, veers over to the right and flies away off course into the
 *  distance (it never comes back down here; it lands on the farm in take 5). tilt = from vertical, dir = its nose direction */
const A_HEAD: [number, number] = [0.45 * H3_SIDE[0] + 0.89 * H3_DIR[0], 0.45 * H3_SIDE[1] + 0.89 * H3_DIR[1]];
export const rocketA = (f: number): { p: V3; tilt: number; dir: V3 } => { const t0 = S3.LIFT + 2; let x = PAD_A[0], y = 2.2, z = PAD_A[2], d: V3 = [0, 1, 0];
  for (let g = t0 + 1; g <= f; g++) { const v = 0.07 * (g - t0), veer = ss(g, 304, 330), a = 1.2 * veer + 1.35 * ss(g, 338, 364) + 0.16 * Math.sin(g * 0.45) * veer; // r15: then it pitches over into a dive on the right (the farm take opens on the same dive)
    d = [Math.sin(a) * A_HEAD[0], Math.cos(a), Math.sin(a) * A_HEAD[1]]; x += d[0] * v; y += d[1] * v; z += d[2] * v; }
  return { p: [x, y, z], tilt: Math.acos(Math.max(-1, Math.min(1, d[1]))), dir: d }; };
/** the farm (farm-local): the farmer in the cabbage rows, the lens low in front of him, the rocket's line down to its hit */
export const FARMER: V3 = [-2, 0.06, 12], HIT_F: V3 = [-1.0, 0.06, 4.0]; // #273: 8 m behind the working pair (the lens looks across the rows, -z) // r13: the rocket slams in ~4.6 m BEHIND him (the lens is in front of him, +z)
/** the falling rocket (its origin is the tail, the nose 14 m along +y; rotation.z = tilt). It comes in nose-first along its own
 *  axis from up-right and stops with the nose 2.5 m in the soil at HIT_F, on "farms" */
const TILT_F = Math.PI - 0.22, AX: V3 = [-Math.sin(TILT_F), Math.cos(TILT_F), 0];
export const farmRocket = (f: number): { p: V3; tilt: number } => { const u = cl((f - (S3.FARM - 8)) / (S3.HIT - (S3.FARM - 8))), d = 130 * (1 - u) ** 1.6 - 6.5; // r13d: 6.5 m in the soil, the 7.5 m that stand up fit the frame beside him
  return { p: [HIT_F[0] - AX[0] * (14 + d), HIT_F[1] - AX[1] * (14 + d), HIT_F[2]], tilt: TILT_F }; };

/** launch-local -> the bunker frame */
const toBK = (x: number, y: number, z: number): V3 => { const vx = x - H3[0], vz = z - H3[2]; return [vx * H3_SIDE[0] + vz * H3_SIDE[1], y, vx * H3_DIR[0] + vz * H3_DIR[1]]; };
/** the bundle's middle (rideLaunchM(0) + 7 m up the ramp = launch-local 0, 4.9, 7.9) in the bunker frame */
export const BUNDLE_BK: V3 = toBK(0, 4.9, 7.9);
/** the line from the bundle through the door's middle (x 3.05, z -0.6), as z at a bunker-frame x */
export const DOOR_SLOPE = (BUNDLE_BK[2] + 0.6) / (BUNDLE_BK[0] - 3.05); // r13d: its middle (3.2 put the bundle at the frame's top edge)
// ---------------- S4 (PLAN_v3, #246): "so Hitler decides he'll ride 50 of them himself". The rage at the desk (three fist
// slams, the face going red then purple, steam), on "decides" a sly look + grin; he turns to the door (his left, bunker +x) and
// storms out on the run cycle, stopping on the doorstep with the 50-rocket bundle 30 m ahead of him; on "himself" he turns back
// to the lens and thumbs his chest. Path in the bunker frame: his mark -> the door (x 3.05, z -0.6) -> the doorstep (x 4.6)
export const S4 = { A: 388, SLAMS: [391, 396, 401], SLY: 403, TURN: [403, 409] as const, RUN: [404, 443] as const, STOP: [443, 445] as const, MARCH: [445, 488] as const, END: 488 }; // r15: the aerial holds through "and steer them"
// #274: a step back to the door line, along it out of the door, then on across the yard toward the bundle
const W4: [number, number][] = (() => { const zl = (x: number) => -0.6 + DOOR_SLOPE * (x - 3.05), o: [number, number] = [4.0, zl(4.0)], d = [BUNDLE_BK[0] - o[0], BUNDLE_BK[2] - o[1]], l = Math.hypot(d[0], d[1]);
  return [[0, 0], [1.2, zl(1.2)], [3.05, -0.6], o, [o[0] + (6 * d[0]) / l, o[1] + (6 * d[1]) / l]]; })();
const W4L = W4.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - W4[i][0], p[1] - W4[i][1]), 0);
export const H4_WALK = W4L;
/** #274 metres along the path: a run (ramp 6 f, 4.3 m/s, braking 6 f) out through the door and on into the yard, a 3 f stop,
 *  then a strutting march (1.4 m/s) toward the bundle; a per-frame speed table summed once */
const H4V = (g: number) => { const [a, b] = S4.RUN, VR = 0.16, M = 0.047;
  if (g <= a) return 0; if (g < a + 6) return (VR * (g - a)) / 6; if (g < b - 6) return VR; if (g < b) return (VR * (b - g)) / 6;
  if (g < S4.MARCH[0]) return 0; return M * Math.min(1, (g - S4.MARCH[0]) / 4); };
const H4S: number[] = (() => { const o = [0]; for (let g = 1; g <= 140; g++) o.push(o[g - 1] + H4V(S4.A + g)); return o; })();
/** #274 r14g: while the crane looks up at the bundle (he is below the frame, 463-469) he is carried 3.5 m on across the yard,
 *  so the aerial finds him out in the open (from behind the bunker roof hid him 2 m from the wall) */
export const H4_SKIP = { a: 463, b: 469, d: 3.5 }; // he is out of the frame 464-468
export const h4Dist = (f: number) => { const k = Math.max(0, Math.min(140, f - S4.A)), i = Math.floor(k), u = k - i; return H4S[i] + (H4S[Math.min(140, i + 1)] - H4S[i]) * u + H4_SKIP.d * ss(f, H4_SKIP.a, H4_SKIP.b); };
const along = (d: number): { p: [number, number]; dir: [number, number] } => { let r = d;
  for (let i = 0; i < W4.length - 1; i++) { const a = W4[i], b = W4[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: [number, number] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (r <= l || i === W4.length - 2) { const k = i === W4.length - 2 ? r : Math.min(r, l); /* the last leg extends (lens paths past the doorstep) */ return { p: [a[0] + u[0] * k, a[1] + u[1] * k], dir: u }; } r -= l; }
  return { p: W4[0], dir: [1, 0] }; };
/** his feet (launch-local) and his walking heading (world xz) */
export const h4At = (f: number): V3 => { const q = along(h4Dist(f)).p; return bk(q[0], 0, q[1]); };
export const h4Dir = (f: number): [number, number] => { const d = along(Math.max(0.01, h4Dist(f))).dir; return [d[0] * H3_SIDE[0] + d[1] * H3_DIR[0], d[0] * H3_SIDE[1] + d[1] * H3_DIR[1]]; };
/** the bundle seen from the doorstep (bunker frame), for the reveal look */
export const H4_DIR = h4Dir(S4.END);
/** a point d metres along his path (bunker frame [x, z]), extending past the doorstep */
export const alongBK = (d: number): [number, number] => along(d).p;
/** r13 S3b: one burning fin from B's burst, arcing down onto rocket A's body (the eye follows it from the burst to A) */
export const finAt = (f: number): { p: V3; spin: number } => { const c = rocketB(S3.BURST), C: V3 = [c[0], c[1] + 7, c[2]], A3 = rocketA(342), a = A3.p,
  T: V3 = [a[0] - 9 * Math.sin(A3.tilt), a[1] + 9 * Math.cos(A3.tilt), a[2]], k = ss(f, S3.BURST + 1, 342) ** 1.15;
  return { p: [C[0] + (T[0] - C[0]) * k, C[1] + (T[1] - C[1]) * k + 7 * Math.sin(Math.PI * k), C[2] + (T[2] - C[2]) * k], spin: 0.45 * (f - S3.BURST) }; };
/** r18 (#299 "start from the angry scene ... not inside the house but at the rocket site, open space to show it clearly"):
 *  S4 is played out in the open yard: he stands 12 m in front of the 50-rocket bundle (launch-local feet), the bundle behind him */
export const H4_SPOT: V3 = (() => { const o = h4At(482); return [o[0], 0, o[2]]; })(); // the open yard where r15's aerial found him: the one spot with a clear line to the bundle over the ramp (r18 tries under the ramp / behind the tower, tanker, blast wall all failed)
export const H4_TOB: [number, number] = (() => { const d = [0 - H4_SPOT[0], 7.9 - H4_SPOT[2]], l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; })();
/** r18 (user: "no collision"): the launch yard's solids round S4's spot (launch-local, ground at y 0) for fit() / detour() */
export const LAUNCH_SOLIDS: Solid[] = [
  { kind: "box", c: [0, 2.1, 17.8], h: [6, 2.1, 0.6], name: "blast wall" }, { kind: "box", c: [0, 1.5, 12], h: [3.2, 1.5, 4.2], name: "ramp foot + rails" },
  { kind: "box", c: [-13, 0.6, 15], h: [0.4, 0.6, 0.4], name: "crate" }, { kind: "box", c: [-14.6, 0.7, 14.2], h: [0.4, 0.7, 0.4], name: "crate" },
  { kind: "box", c: [-9.2, 0.7, 10.6], h: [0.5, 0.7, 0.5], name: "crate" }, { kind: "box", c: [-10.3, 0.7, 5.2], h: [0.5, 0.7, 0.5], name: "crate" },
  { kind: "box", c: [-6, 1.2, 31], h: [1.3, 1.2, 3.2], yaw: 2.95, name: "Blitz cargo" }, { kind: "box", c: [15, 1.2, 21], h: [1.3, 1.2, 3.2], yaw: -2.55, name: "Blitz tanker" },
];
