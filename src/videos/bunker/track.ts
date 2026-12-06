// Hitler's paths (PLAN v2): each setup puts him on its own mark (hard cuts between setups); inside a setup every walk is a
// polyline routed round the PLAN solids by engine/contact.ts detour() and walked with a smooth start + stop (gait() drives the
// step phase from these metres, so the feet stay planted). Walks <= 1.4 m/s; the two dashes (rows 20, 26) use the run cycle.
import { detour } from "../../engine/contact";
import type { Solid } from "../../engine/contact";
import { HIDE28, WIPE28, OPEN29, STACKER, SEAT4, HAM } from "./layout";
import { H0, HATCH, VB_LAND, VB_MIDDLE, DIG0, BOTTOM, D, FOOT, P, GEN_G, SEAT_FRONT, GR, GR_IN, SHAFT, S, HIT_WR, DOORS, LABDOOR, HANDLE_4, LB, BUILD2, GEN_A_AT, GEN_B_AT, SCI_A_3, SCI_B_3, SCI_A_4, SCI_B_4 } from "./layout";
type V3 = [number, number, number];
type P2 = [number, number];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (f: number, a: number, b: number) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Walk = { a: number; b: number; y: number; at: (m: number) => P2; dir: (m: number) => P2; len: number; m: (f: number) => number; run?: boolean };
/** trapezoid timing: constant speed with e-frame ramps at both ends (a long dash keeps a sane peak speed; ss() doubles it) */
const trap = (f: number, a: number, b: number, e: number) => { const T = b - a, t = clamp(f - a, 0, T), v = 1 / (T - e);
  return t < e ? (0.5 * v * t * t) / e : t <= T - e ? v * (t - e / 2) : 1 - (0.5 * v * (T - t) * (T - t)) / e; };
const walk = (a: number, b: number, y: number, pts: P2[], solids: Solid[], run = false, e = 0): Walk => {
  const r = detour(pts, solids, y), A = r.at(0), B = r.at(r.len), p0 = pts[0], p1 = pts[pts.length - 1];
  // the route starts + ends exactly on the marks (a mark a hair inside a solid's inflated edge would shift the bent route's ends)
  const e0: P2 = [p0[0] - A[0], p0[1] - A[1]], e1: P2 = [p1[0] - B[0], p1[1] - B[1]];
  const at = (m: number): P2 => { const q = r.at(m), k = clamp(m / (r.len || 1)); return [q[0] + lerp(e0[0], e1[0], k), q[1] + lerp(e0[1], e1[1], k)]; };
  return { a, b, y, at, dir: r.dir, len: r.len, m: (f) => r.len * (e ? trap(f, a, b, e) : ss(f, a, b)), run };
};
const xz = (p: V3): P2 => [p[0], p[2]];
/** the generator's roll in row 20 (pops in on "puts a generator", 1188): pulled left along the front, then pushed back into the line */
export const GEN_START: V3 = [-0.1, SHAFT.bot, -1.75];
export const genAt = (f: number): V3 => { const k = ss(f, 1190, 1209), b = ss(f, 1209, 1215);
  return [lerp(GEN_START[0], GEN_G[0], k), SHAFT.bot, lerp(GEN_START[2], GEN_G[2], b)]; };
// ---- the walks (frames from PLAN v2 rows) ----
// ---- fix barrels-beans r1 (rows 28-29): the last drum's run in, his marks (story.ts re-exports these) ----
const Yb = SHAFT.bot;
export const D3_X0 = 6, D3_END = -3.6, D3_Z = -1.05;
/** drum 3's x: shoved west along the lane, eased to a stop at D3_END on 1322 */
export const d3X = (f: number) => { const u = Math.max(0, 1322 - f); return D3_END + 0.165 * (u >= 6 ? u - 3 : (u * u) / 12); };
/** him behind drum 3: 0.62 m behind it, stepping out 0.55 m to its near (lens-side) end once through the doorway (legs seen) */
export const hit28 = (x: number): V3 => [x + 0.62, Yb, D3_Z + 0.55 * ss(-x, 0.2, 1.4)];
export const STK29: V3 = [-0.95, Yb, -2.25]; // stacking: at the tower's front-left corner, the pickup stack on his left
export const C29: V3 = [-1.8, Yb, -0.28], DIR29: P2 = [0.361, -0.933]; // the bean crate's base centre; the lens looks along DIR29
export const H29: V3 = [C29[0] + 0.45 * DIR29[0], Yb, C29[2] + 0.45 * DIR29[1]]; // him right behind it
export const W: Record<string, Walk> = {
  vbStep: walk(402, 418, VB_LAND[1], [xz(VB_LAND), xz(VB_MIDDLE)], [S.vtable]),
  toDig: walk(601, 617, VB_LAND[1], [[0.9, -1.7], xz(DIG0)], []),
  toDoor: walk(825, 845, D[1], [xz(FOOT), [0.6, -1.05], xz(D)], [S.partitionA, S.partitionB]),
  // PLAN v4 rows 1-2: on "decides" he bolts behind the officers, round the table's east end, out through the garden doors and
  // across the lawn to the build spot by the hatch (one take, 108-140)
  // rows 3-4 (r6, one take): on "decides" he bolts round the table's east end (north of his chair), out through the garden
  // doors on "hide" (122) and down the lawn to the build spot west of the hatch (110-134, the lens backing out ahead of him)
  run1: walk(108, 138, 0, [xz(HIT_WR), [-8.3, -7.65], [-7.45, -7.88], [-6.6, -7.35], xz(DOORS), [-2.75, -4.9], xz(BUILD2)], [S.wartable], true, 3),
  // r7: the generals step back from the table as he bolts (no head overlap as he passes in front of GEN_A)
  genAback: walk(105, 111, 0, [xz(GEN_A_AT), [GEN_A_AT[0] + 0.65, GEN_A_AT[2] - 1.2]], []), // fix runhide r1: back + east, off his line of sight
  genBback: walk(105, 110, 0, [xz(GEN_B_AT), [GEN_B_AT[0] - 0.3, GEN_B_AT[2] - 0.7]], []),
  // row 8 (r6): tiptoes in through the back door to the cradle's handle (252-270); after the failed yank, tiptoes back out (290-299)
  tiptoe: walk(252, 270, LB[1], [[LABDOOR[0], LABDOOR[2] - 0.6], [LABDOOR[0], LABDOOR[2] + 0.6], xz(HANDLE_4)], []),
  tipout: walk(290, 299, LB[1], [xz(HANDLE_4), [LB[0] + 4.6, LB[2] - 3.9]], []), // fix lab r3: tiptoes out of frame right by 296
  // row 7: the scientists step back to admire (223-231); on "because" (244) they hurry round the bomb's ends to their front marks
  sciAback: walk(230, 238, LB[1], [xz(SCI_A_3), [SCI_A_3[0] + 0.05, SCI_A_3[2] + 0.35]], []), // fix lab r1: back toward the lens, not off the left edge
  sciBback: walk(230, 238, LB[1], [xz(SCI_B_3), [SCI_B_3[0] + 0.25, SCI_B_3[2] + 0.35]], []), // fix lab r1: out beside the nose, seen from the pull-back lens
  sciAfront: walk(240, 262, LB[1], [[SCI_A_3[0] + 0.05, SCI_A_3[2] + 0.35], [LB[0] - 0.6, LB[2] - 2.2], xz(SCI_A_4)], [S.cradle, S.chalkboard], true, 5),
  sciBfront: walk(240, 262, LB[1], [[SCI_B_3[0] + 0.25, SCI_B_3[2] + 0.35], [LB[0] + 2.3, LB[2] - 3.0], xz(SCI_B_4)], [S.cradle, S.chalkboard], true, 5),
  pullGen: walk(1190, 1209, D[1], [[P[0], -1.75], [GEN_G[0] - 1.05, -1.75]], [], true),
  toRoom: walk(1520, 1540, D[1], [xz(SEAT_FRONT), [-6.5, -1.4], xz(GR)], [S.barrel, S.posts[0], S.posts[1]], true),
  inRoom: walk(1544, 1552, D[1], [xz(GR), xz(GR_IN)], []),
};
// ---- row 20 (section 701-1001): he heaves the steel door shut. The leaf hangs on the doorway's back jamb (0.5, -1.5), open = lying
// along z -1.5 into the chamber (rot -90 deg), shut = in the doorway (0). He walks its free edge round (847-862, shut 0.55), shoves
// it on (862-866) and it slams on "door" (869); he steps to its wheel (870-877), spins it (875-895), backs off relieved (900-909) ----
export const doorShut = (f: number) => f < 847 ? 0 : f < 862 ? 0.55 * ss(f, 847, 862) : f < 866 ? 0.55 + 0.25 * ((f - 862) / 4) : f < 869 ? 0.8 + 0.2 * ((f - 866) / 3) ** 2 : 1;
const heaveAt = (k: number): P2 => { const th = -Math.PI / 2 * (1 - k); return [0.5 + 1.15 * Math.sin(th) + 0.3 * Math.cos(th), -1.5 + 1.15 * Math.cos(th) - 0.3 * Math.sin(th)]; };
// fix r1: he heaves from just past the free edge's END (radius 1.5), not 0.3 m in front of the leaf: beside the door, it stays seen
const edgeAt = (k: number): P2 => { const th = -Math.PI / 2 * (1 - k); return [0.5 + 1.5 * Math.sin(th), -1.5 + 1.5 * Math.cos(th)]; };
export const A20: V3 = [heaveAt(0)[0], SHAFT.bot, heaveAt(0)[1]], HEAVE_END: V3 = [edgeAt(0.8)[0], SHAFT.bot, edgeAt(0.8)[1]], WHEEL_AT: V3 = [-0.15, SHAFT.bot, -0.25], BACK20: V3 = [-0.95, SHAFT.bot, -1.95];
// fix runhide r1: run1 slower behind the table (~0.27 m/f, the lens sees that leg side-on) and faster where the lens leads
// along his line (doors + lawn): speed keys [frame, m/f], integrated and scaled to the route (ends on its marks at 108 / 138)
{ const w = W.run1, K: [number, number][] = [[108, 0], [111, 0.3], [115, 0.3], [118, 0.55], [134, 0.55], [138, 0]], v = (g: number) => { for (let i = 0; i < K.length - 1; i++) if (g <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (g - K[i][0]) / (K[i + 1][0] - K[i][0])); return 0; };
  const S = [0]; for (let g = w.a; g < w.b; g += 0.25) S.push(S[S.length - 1] + 0.25 * v(g + 0.125)); const tot = S[S.length - 1];
  w.m = (f) => { const x = clamp((f - w.a) / 0.25, 0, S.length - 1), i = Math.floor(x); return (w.len * lerp(S[i], S[Math.min(i + 1, S.length - 1)], x - i)) / tot; }; }
W.heave = walk(847, 866, SHAFT.bot, [xz(A20), ...Array.from({ length: 8 }, (_, i) => edgeAt(0.08 + (0.72 * i) / 7))], []);
W.toWheel = walk(870, 877, SHAFT.bot, [xz(HEAVE_END), xz(WHEEL_AT)], []);
W.backOff = walk(900, 909, SHAFT.bot, [xz(WHEEL_AT), xz(BACK20)], [S.pump]);
// ---- section 1002-1419 (rows 28-29): he runs the last drum in through the doorway (1267-1314, the drum 0.6 m ahead), steps
// aside (1316-1324), back to the crates (1334-1343), round in behind the open crate (1378-1390) ----
// fix barrels-beans r1: he runs in behind the last drum, shoving it (metres = the drum's own travel, so the feet keep pace),
// runs back to the crates, walks round behind the bean crate
{ const len = D3_X0 - D3_END; W.push28 = { a: 1269, b: 1323, y: SHAFT.bot, len, run: true, at: (m) => xz(hit28(D3_X0 - m)), dir: () => [-1, 0], m: (f) => D3_X0 - d3X(f) }; }
W.toStack = walk(1331, 1347, SHAFT.bot, [xz(hit28(D3_END)), xz(STK29)], [], true, 3);
W.toOpen29 = walk(1371, 1388, SHAFT.bot, [xz(STK29), xz(H29)], []);
void HIDE28; void WIPE28; void OPEN29; void STACKER;
// ---- section 1420-1899 (rows 32-33): the dash from his barrel to the room spot (in front of the tower), to the door, in through it ----
W.dash32 = walk(1516, 1528, SHAFT.bot, [[-5.97, -2.03], [-6.5, -1.3], xz(HAM)], [S.beans2], true, 3);
W.toDoor33 = walk(1542, 1547, SHAFT.bot, [xz(HAM), xz(GR)], []);
W.in33 = walk(1549, 1554, SHAFT.bot, [xz(GR), xz(GR_IN)], []);
export const onWalk = (w: Walk, f: number): V3 => { const q = w.at(w.m(f)); return [q[0], w.y, q[1]]; };
/** the walk (if any) he is on at f */
export const walkAt = (f: number) => Object.values(W).find((w) => f >= w.a && f < w.b + 2);

/** dig depth: row 11 opens the hole under him (617-640), row 12 digs the shaft down to -30.5 (641-686) */
export const DIG_A = 617, DIG_B = 686;
// r1 (section 365-700): 617-640 the hole opens under him, 640-656 a little deeper, 656-690 down to the bottom at ~0.8 m/f (the ride)
export const digY = (f: number) => f < 640 ? lerp(SHAFT.top, SHAFT.top - 0.8, ss(f, 617, 640)) : f < 656 ? lerp(SHAFT.top - 0.8, SHAFT.top - 2.0, ss(f, 640, 656) * 0.5 + clamp((f - 640) / 16) * 0.5) : lerp(SHAFT.top - 2.0, SHAFT.bot, trap(f, 656, 690, 6));
/** PLAN v4 row 6: hand over hand down the hatch ladder (365-398), a beat per rung (8 rungs), then the ladder foot */
export const CLIMB_A = 365, CLIMB_B = 398, RUNGS = 8;
export const climbU = (f: number) => { const u = ss(f, CLIMB_A - 4, CLIMB_B); return clamp(u - Math.sin(2 * Math.PI * RUNGS * u) / (2 * Math.PI * RUNGS) * 0.6); };
export const climbPos = (f: number): V3 => [HATCH.x, lerp(HATCH.h - 0.15, VB_LAND[1], climbU(f)), HATCH.z - 0.2];
/** row 12: down the shaft with the dig, from his first hole to the bottom */
export const digPos = (f: number): V3 => { const k = ss(f, 641, 690); return [lerp(DIG0[0], BOTTOM[0], k), digY(f), lerp(DIG0[2], BOTTOM[2], k)]; };
