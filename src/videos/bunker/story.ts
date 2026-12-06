// bunker (PLAN v3, 2026-11-20): 32 setups. BLEND (user): the side cutaway (square-on, labelled) only for the depth beats; every
// other beat a real 3D scene with varied angles, depth, glides, orbits and close-ups. Hard cuts between setups, except 5 > 6 (one
// wide move from the war room out over the lawn and down into the cutaway: shots 5 + 6 share one key list) and 30 > 31 (8 f
// dissolve, a time change at the same full-cutaway framing).
import { FPS, V3 } from "../../engine/math";
import { timeline, Key, ShotDef, Dof, Shot, Orb, ez, hold, orbit } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { BAND, frameOn, creep, punch, pushIn, orbitMove, pan, macro, factProp, rackFocus, lead, rideBeside, Size } from "../../engine/moves";
import { VENT, BACK, GEN_L, OPEN29, SEAT4, TOWER2 } from "./layout";
import { HATCH, VB, VB_MIDDLE, VB_STAND, DIG0, SHAFT, STUB, BURST, TOWER, SEAT_FRONT, SOFA_FRONT, STACKER, P, GROOM, HIT_WR, CHAIR_H, TABLE, BOMB_CRADLE, LB, lab, D, FILTER, STREET_Z, CH, GEN_A_AT, BUILD, SCI_A_4, SCI_B_4 } from "./layout";
import { ss, W, onWalk, digY, D3_X0, D3_END, D3_Z, d3X, hit28, STK29, C29, DIR29, H29 } from "./track";
import { COL17 as COL } from "./fire";
export { FPS };
export type { V3 };

export const TOTAL = 1900;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const subj = (at: V3, h = 1.8) => ({ at, h });
const Y = SHAFT.bot;
export const SUNW: V3 = [-0.35, 0.8, 0.5];
export const SUN12: V3 = [0.45, 0.75, -0.5]; // shots 1-2 (one take): a north-east sun, the doorway-side lens sees lit faces
export const SUN_HOOK: V3 = [-0.45, 0.8, 0.4];
export const SUN17: V3 = [0.15, 0.6, -0.75]; // row 17 looks south over the New Chancellery: the sun behind the lens (north) lights its garden front + the city
export const SUN18: V3 = [0.6, 0.6, 0.35]; // row 18 looks west down the street: the sun behind the lens // hook A (takes 1-2): a high south-west sun: the drop lens (west) sees lit walls + streets, the officers lit from the front

// ---- framings ----
type Fr = { pos: V3; look: V3; fov: number };
/** the cutaway axis: the lens straight out in front of the cut face, level (el 2 for the close ones) */
const axis = (x: number, y: number, dist: number, fov: number, el = 0, zLook = 0): Fr => ({ pos: [x, y + dist * Math.tan((el * Math.PI) / 180), zLook + dist], look: [x, y, zLook], fov });
export const FULL: Fr = axis(-2, -14, 89, 24); // the full cutaway: sky + lawn down to the chamber floor
export const TALL: Fr = axis(0.8, -15.2, 79, 24); // lawn to -32.5, tight on the shaft + chamber door
const Sx = (x: number, y: number, dist: number, zLook = -1.5) => axis(x, y, dist, BAND.fov, 2, zLook);
const creepF = (F: Fr, f0: number, rate = 0.0015) => hold(F.pos, F.look, F.fov, f0, rate);
const K = (f: number, s: (f: number) => Shot, dur = 10): Key => ({ f, s, dur });
const cut = (f: number, s: (f: number) => Shot): Key => ({ f, s, cut: true });
type OF = Orb | ((f: number) => Orb);
const atO = (o: OF, f: number) => (typeof o === "function" ? o(f) : o);
const glideO = (A: OF, B: OF, g0: number, g1: number, rate = BAND.creep) => (f: number): Shot => {
  const a = atO(A, f), b = atO(B, f), u = ez((f - g0) / Math.max(1, g1 - g0));
  return orbit({ P: L3(a.P, b.P, u), az: lerp(a.az, b.az, u), el: lerp(a.el, b.el, u), fov: lerp(a.fov, b.fov, u), sy: lerp(a.sy ?? 0, b.sy ?? 0, u),
    r: Math.exp(lerp(Math.log(a.r!), Math.log(b.r!), u)) * Math.exp(-rate * Math.max(0, f - g1)) }); };
const sizeR = (h: number, k: number) => h / (2 * k * Math.tan((BAND.fov * Math.PI) / 360));

// ---- the props the lens rides with ----
// ---- hook A (PLAN rows 1-2, 0-104, 2026-11-21) ----
// The toy B-29 (1:120, span 0.36 m) flies NOSE-FIRST west (-x) 0.53 m over the miniature (1:125: ~65 m up), 6 mm/f; the room,
// the garden and the street are hidden and a far city (places.ts bkHookCity) runs to a hazy horizon until HOOK.sw, so it reads
// as a real plane over a real city. The bomb hangs in the open bay, lets go on "launched" (24), falls under gravity (slow picture
// clock: 0.68 m in 37 f) and hits the roofs on "Hitler" (61). Off screen (58-82) GEN_A lifts the toy up into his raised fist.
export const PS = 0.36 / 43; // the toy B-29's scale
// r4 (9:16 recompose): the toy flies nose-first SOUTH (+z, toward the reveal lens) along x = HOOK.x, so the ride (lens ahead of the
// bay, looking up + back along the belly: the fuselage runs up the TALL frame), the drop (the lens swings over the falling bomb)
// and the pull-back onto the officers (az 0) all keep one heading: no swing round. It lands between Hitler and GEN_B on screen.
export const HOOK = { y: 1.36, x: -9.0, z0: -5.796, roof: 0.975, v: 0.006, drop: 24, hit: 61, sw: 66 };
const LINE1 = (f: number): V3 => [HOOK.x, HOOK.y + 0.004 * Math.sin(f * 0.13), HOOK.z0 + HOOK.v * f];
/** r4: GEN_A (right) holds the toy up in his OUTER (screen-right) fist at shoulder height, beside his body, from 72 (inside the
 *  cloud) to the end; the plane sits on his fist, nose turned 3/4 to the lens */
export const TOY_HELD = 2.5;
export const HAND1: V3 = [GEN_A_AT[0] - 0.17, 1.215, GEN_A_AT[2] + 0.4]; // r5: the belly sits on his inner fist (fist just under it) // on his drawn fist (r4 look: fist at shoulder level, 0.55 HH out)
const HOLDP = (f: number): V3 => [HAND1[0] + 0.01 * Math.sin((f - 80) * 0.11), HAND1[1] + 0.012 * Math.sin((f - 80) * 0.22) - 0.05 * ss(f, 94, 104), HAND1[2]]; // lowered a little, sheepish (94-104)
/** the toy: on its line to 60, then (hidden by the fireball filling the frame, 63-74) into GEN_A's fist by 72 */
export const TOY_UP = 72;
export const PLANE1 = (f: number): V3 => {
  if (f <= 60) return LINE1(f);
  if (f >= 105) { const h = HOLDP(f), w = onWalk(W.genAback, f); return [h[0] + w[0] - GEN_A_AT[0], h[1], h[2] + w[2] - GEN_A_AT[2]]; } // r7: the toy rides his fist as he steps back
  if (f >= TOY_UP) return HOLDP(f);
  const a = LINE1(60); return track([[58, LINE1(58)], [60, a], [66, [a[0] + 0.3, 1.9, a[2] - 0.9]], [TOY_UP, HOLDP(TOY_UP)], [TOY_UP + 2, HOLDP(TOY_UP + 2)]])(f); };
/** the toy's rotation (YXZ): nose +z in flight; held: nose up-right, 3/4 to the lens, banked */
export const toyRot = (f: number): V3 => { const held = ss(f, 62, TOY_UP), s = Math.sin((f - 80) * 0.11);
  return [-0.1 * held, held * (1.2 + 0.06 * s), 0.05 * Math.sin(f * 0.09) * (1 - held) + held * (0.12 + 0.05 * s)]; }; // r5 held: side-on, nose right, his fist under the rear fuselage
/** the toy Fat Man (1.3x the plane's scale): hangs in the bay (plane-local 0, -1.75, +1.0), lets go on "launched" (24) with the
 *  plane's speed, slows (drag), falls with gravity; its nose touches the roofs on "Hitler" (61) */
export const TOYBOMB_F0 = 24, TOYBOMB_F1 = 61, BOMB_S = PS * 1.3;
const bayAt = (f: number): V3 => { const p = LINE1(f); return [p[0], p[1] - 1.75 * PS, p[2] + 1.0 * PS]; };
export const toyBomb = (f: number): V3 => { if (f <= TOYBOMB_F0) return bayAt(f); const r = bayAt(TOYBOMB_F0), T = TOYBOMB_F1 - TOYBOMB_F0, t = Math.min(f, TOYBOMB_F1) - TOYBOMB_F0;
  const v0 = 0.007, a = (r[1] - HOOK.roof - v0 * T) / (T * T); // r5: pushed out of the bay ON 24 (clear of the doors by ~28), then gravity
  return [r[0], r[1] - v0 * t - a * t * t, r[2] + HOOK.v * t * (1 - (0.35 * t) / T)]; }; // it lands on the hero street's south row of roofs (z -5.9)
/** shot 8: the US bomb already falling, accelerating under gravity (v0 0.35 m/f, g 0.0165 m/f2, slow picture clock), onto the
 *  lawn right over the bunker, beside the hatch, on "backyard" (508) */
export const HIT8 = 508, TARGET8: V3 = [HATCH.x + 1.6, 1.0, HATCH.z - 0.9]; // r3: the bomb centre at the hit (nose on the lawn), clear of the hatch collar
export const bomb8 = (f: number): V3 => { const t = Math.min(Math.max(0, f - 466), HIT8 - 466), T = HIT8 - 466, v0 = 0.35, g = (2 * (30 - TARGET8[1] - v0 * T)) / (T * T);
  return [TARGET8[0] + 0.8 * (1 - t / T), 30 - v0 * t - 0.5 * g * t * t, TARGET8[2] - 0.3 * (1 - t / T)]; };
/** shot 28: the bomb's last seconds onto its burst high over the garden; bursts on "goes off" (1568) */
export const BURST_F = 1568;
export const bombLow = (f: number): V3 => { const n = Math.max(0, BURST_F - f); return [BURST[0] + 0.15 * n, BURST[1] + 3 * n, BURST[2] - 0.6 * n]; };
/** shot 4: the cradle rolled out (he pulls it toward the door side) */
/** row 8 (r6, the theft FAILS): the yank (279) jerks the cradle 5 cm toward him till the chain snaps taut (282); it holds while he
 *  strains (282-289), then settles back as he lets go */
/** fix lab r3: two heaves (276-283, 284-291): the chain snaps taut on each, slack between */
export const heave = (f: number) => ss(f, 276, 279) * (1 - ss(f, 281, 283)) + ss(f, 284, 287) * (1 - ss(f, 289, 291));
export const cradleAt = (f: number): V3 => [BOMB_CRADLE[0] + 0.05 * heave(f), LB[1], BOMB_CRADLE[2]];

// ---- shots (PLAN v3 rows; b exclusive) ----
const row = (id: number, a: number, b: number, place: string): ShotDef => ({ id, a, b: b + 1, light: "day", place, sunW: SUNW });
export const SHOTS: ShotDef[] = [
  // hook A (PLAN rows 1-2): takes 1 (0-60) + 2 (61-104). Section 105-364 (r6): rows 3-6 = one take with the hook's take 2 (no cut,
  // the hook's sun), rows 7-8 = the lab (one take), rows 9-10 = the war room. The old cut's takes 6-10 (365-640) run as 206-210
  { ...row(1, 0, 60, "warroom"), sunW: SUN_HOOK }, { ...row(2, 61, 104, "warroom"), sunW: SUN_HOOK }, { ...row(3, 105, 121, "warroom"), sunW: SUN_HOOK }, { ...row(4, 122, 163, "backyard"), sunW: SUN_HOOK },
  { ...row(5, 164, 175, "backyard"), sunW: SUN_HOOK }, { ...row(6, 176, 196, "backyard"), sunW: SUN_HOOK }, row(7, 197, 249, "lab"), row(8, 250, 298, "lab"), row(9, 299, 324, "warroom"), row(10, 325, 364, "warroom"),
  // section 365-700 (r1): PLAN rows 11-16 = ids 11-16 (they run the old takes 6-11's set + cast code, oldId); the old cut's takes
  // 12-16 (701-955) run as 312-316 until their section is rebuilt
  row(11, 365, 420, "backyard"), row(12, 421, 465, "section"), row(13, 466, 522, "backyard"), row(14, 523, 579, "section"), row(15, 580, 640, "bunker"), row(16, 641, 700, "section"),
  // section 701-1001 (r1, 2026-11-21): PLAN rows 17-21 = ids 17-21 (code ids 117-121, oldId); the old cut's takes 18-32 (1002+)
  // run as 418-432 until their section is rebuilt
  { ...row(17, 701, 773, "backyard"), sunW: SUN17 }, { ...row(18, 774, 805, "city"), sunW: SUN18 }, row(19, 806, 824, "backyard"), row(20, 825, 909, "bunker"), { ...row(21, 910, 1001, "backyard"), sunW: SUN17 }, // fix fallout r1: looks south, the sun behind the lens
  // section 1002-1419 (r1, 2026-11-21): PLAN rows 22-29 = ids 22-29 (code ids 122-129, oldId); the old takes 418-424 are gone
  row(22, 1002, 1046, "bunker"), row(23, 1047, 1093, "backyard"), row(24, 1094, 1148, "bunker"), row(25, 1149, 1187, "bunker"), row(26, 1188, 1227, "bunker"), row(27, 1228, 1268, "section"),
  row(28, 1269, 1333, "bunker"), row(29, 1334, 1419, "bunker"),
  // section 1420-1899 (r1, 2026-11-21): PLAN rows 30-40 = ids 30-40 (code ids 130-140, oldId); the old takes 425-432 are gone
  row(30, 1420, 1466, "section"), row(31, 1467, 1513, "bunker"), row(32, 1514, 1546, "bunker"), row(33, 1547, 1558, "bunker"), row(34, 1559, 1613, "backyard"), row(35, 1614, 1636, "backyard"),
  row(36, 1637, 1668, "backyard"), row(37, 1669, 1730, "bunker"), row(38, 1731, 1792, "section"), row(39, 1793, 1841, "section1944"), row(40, 1842, 1899, "section1944"),
];

// ---- the setups ----
const WIDE_IN = 0.33; // "wide" inside the rooms (the band's 0.22 puts the lens through the walls)
// 1 + 2 (r3, ONE take 0-196): ride behind-above the nose-first toy B-29 on the table's SOUTH side (the officers' far side), the
// plane ~1/3 of the frame wide in the upper-middle, the city filling the frame below it (0-48) > pull straight up + back over
// the table onto the three officers, az 0 el 12 (48-100; the lens never passes a face) > creep > follow Hitler round the
// table end onto the doorway axis and out through the doors behind him (106-140; the look rides his smoothed chest) > orbit
// 200 -> 188 el 10 on the build (140-168) > crane el 10 -> 30 onto the hatch for the dive + the peek (168-186) > creep.
// The camera works from the doorway side, so shots 1-2 share a north-east sun (SUN12): faces + the hatch lit, never backlit.
// r4 hook (user: "too far to hook the viewers"): the lens rides CLOSE under the B-29's south wing, low 3/4 from below-behind
// (the plane fills ~2/3 of the frame width, banking over the sky), sees the bay doors open (34-42) and the bomb leave the bay on
// "bomb" (49) right past it, then tips down and drops with the bomb toward the city (49-60); the reveal pull-back runs 60-100.
// Hook A lens (PLAN rows 1-2): rideBeside the toy, close 3/4 under its belly from the nose side (az -60 -> -53, el -8,
// r 0.34 m), moving from frame 0 (0-24) > objectFollow the bomb: the lens swings onto its south-west side and over it (az -40,
// el 60, r 0.25), the bomb held mid-frame, then eases out over the last 11 f so the roofs rise at it (24-61) > the reveal pull-back:
// rising first, then back, onto az 0 el 12 on the three officers (61-100, x19 in r) > creep (100-104).
// r2 (notes: "too far"): CLOSE under the belly, 3/4 from the nose side (el -11 -> -9, r 0.24, banked 13 deg); the look point slides aft along the belly
// from the nose onto the open bay (0-22) while the lens swings round (az -45 -> -33), so the city streams toward the tail from frame 0
// r4 (9:16 recompose): ONE orbit 0-61, P = the bay, then the falling bomb. 0-24: the lens just ahead of the bay and under the belly
// (az 12 -> 6: a touch east, the near engines in), looking UP and back (el -30): the fuselage runs up the frame, nose at the top,
// wings across, the bay + bomb at ~42 % down; P creeps aft along the belly onto the bay. 24-61: the same orbit swings up OVER the
// falling bomb (el -30 -> +34, at most ~1.7 deg/f): the bomb drops at and past the lens, the city comes up under it; r 0.24 -> 0.2
// holds the bomb big. The lens stays level all the way (pitch <= 35: lens shift, world.ts), so the horizon never tilts.
const k1 = (keys: [number, number][]) => (f: number) => track(keys.map(([a, v]) => [a, [v, 0, 0]] as [number, V3]))(f)[0];
const EL = k1([[0, -30], [16, -27.5], [31, -10], [46, 14], [60, 33], [61, 34]]), AZ = k1([[0, 14], [24, 6], [61, 0]]), RR = k1([[0, 0.145], [24, 0.155], [40, 0.2], [61, 0.21]]);
const dropClock = (f: number) => (f <= 50 ? f : 50 + (Math.min(f, 61) - 50) * (1 - (0.3 * (Math.min(f, 61) - 50)) / 11));
const smin = (a: number, b: number, k = 0.03) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));
const rideP = (f: number): V3 => { const b = f > TOYBOMB_F0 ? toyBomb(dropClock(f)) : bayAt(f); return [b[0], b[1], b[2] + 0.095 - 0.015 * ez(f / TOYBOMB_F0) - 0.08 * ss(f, TOYBOMB_F0, 40)]; }; // r5: the frame sits nose-side so the nose clears the band and the tail fills the bottom // 0.055 m nose-side of the bay at 0 (bay ~45 % down), creeping aft onto the bay, onto the bomb by 40 // 0.06 m nose-side of the bay at 0: the glazed nose in frame, then the creep aft onto the bay
const dropS0 = (f: number): Shot => { const s = orbit({ P: rideP(f), az: AZ(f), el: EL(f), r: RR(f), fov: BAND.fov, sy: 0.16 }); s.pos[1] = smin(s.pos[1], LINE1(f)[1] - 0.075); return { ...s, roll: 0 }; };
/** the reveal (61-104, r4): the hit; the fireball fills the frame (63-74, set.ts) while the lens pulls back INSIDE it, south + up on the
 *  same heading; it shrinks + thins (74-88) as the lens settles onto the final framing: the three officers already in place, the
 *  board + the little mushroom in the lower half > creep */
const PU = k1([[61, 0], [64, 0.01], [70, 0.3], [78, 0.75], [86, 0.96], [92, 1]]), LU = k1([[61, 0], [64, 0.03], [70, 0.3], [77, 0.68], [84, 0.93], [92, 1]]); // r5: the pull starts on 64
const REV_POS: V3 = [-9.0, 1.9, -3.75], REV_LOOK: V3 = [-9.0, 1.1, -7.6]; // r5: centred on Hitler // caps under the VO band, the board to the bottom edge
const revS = (f: number): Shot => { const d = dropS0(61), k = Math.exp(-BAND.creep * Math.max(0, f - 92));
  // the look turns from the hit onto the officers as one slow turn (<= ~1.5 deg/f), its point kept >= 1.2 m out (the pull runs along the view axis)
  const pos = L3(d.pos, REV_POS, PU(f)), u = LU(f), n = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
  const d0 = n([d.look[0] - d.pos[0], d.look[1] - d.pos[1], d.look[2] - d.pos[2]]), d1v: V3 = [REV_LOOK[0] - REV_POS[0], REV_LOOK[1] - REV_POS[1], REV_LOOK[2] - REV_POS[2]], dir = n(L3(d0, n(d1v), u)), D = lerp(1.2, Math.hypot(...d1v), u);
  const look: V3 = [pos[0] + dir[0] * D, pos[1] + dir[1] * D, pos[2] + dir[2] * D];
  return { pos: L3(look, pos, k) as V3, look, fov: BAND.fov, roll: 0 }; };
/** the same picture with the look point pushed >= 1.2 m out along the view (the toy subject sits 0.25-0.35 m from the lens; the
 *  lens shift is set by the look's angle, world.ts, so the frame is unchanged; camcheck measures speed at the look point) */
const far = (s: Shot): Shot => { const d: V3 = [s.look[0] - s.pos[0], s.look[1] - s.pos[1], s.look[2] - s.pos[2]], L = Math.hypot(...d), k = Math.max(1, 1.2 / L);
  return { ...s, look: [s.pos[0] + d[0] * k, s.pos[1] + d[1] * k, s.pos[2] + d[2] * k] }; };
const dropS = (f: number): Shot => far(dropS0(f)), pull1 = (f: number): Shot => far(revS(f));
export const BUILD_S: V3 = L3(BUILD, [HATCH.x, 0, HATCH.z], 0.4); // the build framing's subject: Hitler a little right of centre, the hatch behind-left of him
const orb2a = frameOn(subj(BUILD_S), 196, 10, "full"); // r3b: 196 -> 182: the war room's outer wall stays out of the frame's right edge
/** Hitler's run smoothed over +-4 f (the follow looks at his chest, never twitching on his strides or the path's corners) */
const runS1 = (f: number): V3 => { const o: V3 = [0, 0, 0]; for (let k = -RUN_SM; k <= RUN_SM; k++) { const p = onWalk(W.run1, Math.min(Math.max(f + k, W.run1.a), W.run1.b)), n = 2 * RUN_SM + 1; o[0] += p[0] / n; o[1] += p[1] / n; o[2] += p[2] / n; } return o; };
const RUN_SM = 3; // r7: a tighter follow (he was half out of frame at f113)
const CH0 = 105, CH1 = 150; // hook A: the creep runs to 104, the old follow starts at 105 (a rough join until section 105-364) // the follow: from the creep to the orbit's first frame
/** a timed key track: Hermite through [frame, point] keys, finite-difference tangents (velocity continuous, no stop-start) */
const track = (keys: [number, V3][]) => (f: number): V3 => { const n = keys.length, t = Math.min(Math.max(f, keys[0][0]), keys[n - 1][0]); let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [f0, p0] = keys[i], [f1, p1] = keys[i + 1], h = f1 - f0, u = (t - f0) / h, tan = (j: number) => j <= 0 || j >= n - 1 ? [0, 0, 0] : [0, 1, 2].map((c) => ((keys[j + 1][1][c] - keys[j - 1][1][c]) / (keys[j + 1][0] - keys[j - 1][0])) * h);
  const m0 = tan(i), m1 = tan(i + 1), h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
  return [0, 1, 2].map((c) => h00 * p0[c] + h10 * m0[c] + h01 * p1[c] + h11 * m1[c]) as V3; };
// the lens path, 3-6 m behind him and high (3.6 m: looking down, the frame turns slower): south of the table > round its east end > on the doorway axis inside (he is out on the
// lawn, framed by the doorway) > through the doorway (z -5, 1.9 m up, the lintel at 2.6) > just outside, north of the doors
// (the leaves are flung flat against the wall, set.ts) > the orbit's first framing
const chasePos = track([[CH0, pull1(CH0).pos], [112, [-7.9, 3.85, -1.4]], [120, [-6.8, 2.95, -4.55]], [127, [-5.2, 2.3, -5.0]], [132, [-3.85, 2.15, -5.02]], [139, [-3.0, 2.2, -5.35]], [CH1, orbit(orb2a).pos]]);
/** the look: from the officers onto his chest as he bolts (106-116), with him through the doorway, onto the build framing (136-146) */
/** the look: from the officers onto his (smoothed) chest as he bolts (106-114), with him through the doorway, onto the build
 *  framing (136-146). A 10 m/s dash round the table at 3-6 m can't be followed under ~130 px/f: it reads as a whip-follow */
const chase1 = (f: number): Shot => { const h = runS1(f), o = orbit(orb2a), a = pull1(CH0).look, hit: V3 = [h[0], 1.2, h[2]];
  const P = chasePos(f), door: V3 = [-4.0, 1.2, -5.0], lead = L3(hit, door, 0.35 * (1 - ss(f, 118, 126)));
  const T = L3(L3(a, lead, ss(f, CH0, 112)), o.look, ss(f, 134, CH1)), dx = T[0] - P[0], dz = T[2] - P[2], hl = Math.hypot(dx, dz);
  // through the doorway the look may turn right (toward him on the lawn) only as far as the south jamb allows: the jamb never
  // enters the frame (its angle from the axis minus the half frame width, 15 deg), so the turn opens up as the lens passes it
  let yaw = Math.atan2(dz, dx); if (P[0] > -7.5 && P[0] < -3.8 && yaw > 0) yaw = Math.min(yaw, Math.max(0, Math.atan2(0.85, Math.max(0.02, -3.85 - P[0])) - 0.27));
  const L: V3 = [P[0] + Math.cos(yaw) * hl, T[1], P[2] + Math.sin(yaw) * hl];
  return { pos: P, look: L, fov: BAND.fov, roll: 0 }; };
const HATCH_S: V3 = [HATCH.x, 0, HATCH.z]; void HATCH_S;
/** r4 (user note 4): high over the hatch looking down the deep shaft (he climbs down into the dark, gets tiny, peeks back up) */
const SHAFT_POS: V3 = [HATCH.x, 2.5, HATCH.z - 0.95], SHAFT_LOOK: V3 = [HATCH.x, -3.0, HATCH.z + 1.6];
// ---- rows 3-6 (r6, section 105-364): the hook's take goes on with no cut. creep (105-110) > lead: the lens backs out ahead of
// him round the table end, through the garden doors and down the lawn, the look on his smoothed chest so he stays whole + mid-frame
// (110-134) > the build framing from the south: him + the dust cloud + the hatch (130-136) > rise over the hatch, looking down the
// ladder shaft at el ~60 (136-160) > creep > the lid slams (169): pull back + crane down to a low lens, the hatch centred (169-188)
// > push in onto the shut lid till its steel fills the frame (190-196, the dissolve into the lab's bomb casing)
// the lead (105-138): the lens rides his smoothed path at an angle a (deg, 0 = south of him) and range R, a few metres ahead of
// him: south of him at the hook's end, round to his front 3/4 (ESE) as he runs east behind the table, out through the doorway
// ahead of him and back round to his south as he runs down the lawn (a never turns faster than ~5 deg/f)
const kv = (keys: [number, number][]) => (f: number) => track(keys.map(([g, v]) => [g, [v, 0, 0]] as [number, V3]))(f)[0];
const LA = kv([[105, 0], [108, 5], [115, 48], [119, 50], [124, 42], [129, 34], [134, 20], [138, 18]]), LR = kv([[105, 3.75], [110, 3.95], [112, 4.35], [113, 4.3], [115, 3.65], [121, 3.9], [127, 3.6], [138, 3.7]]), LY = kv([[105, 1.88], [111, 2.5], [113, 2.55], [117, 1.75], [138, 1.65]]); // fix runhide r1: further + higher in the dash (112-114 was 130 px/f) // r7: up over the heads as he passes the generals, through the doorway's middle, east of the war-room wall on the lawn
const leadP = (f: number): V3 => { const h = runS1(f), a = (LA(f) * Math.PI) / 180, R = LR(f); return [h[0] + R * Math.sin(a), LY(f), h[2] + R * Math.cos(a)]; };
// fix runhide r1: rise over the hatch (138-152, the look on the shaft mouth: the climb never leaves the frame), down over the
// shaft (158-161, he shrinks), back up + south to hold the whole hatch with its lid open (165-168) for the slam (169-171), crane low
const T1Q = track([[138, leadP(138)], [146, [-1.6, 2.45, 1.75]], [152, [-1.52, 2.6, 0.7]], [158, [-1.5, 1.6, -0.15]], [160, [-1.5, 1.72, 0.08]], [166, [-1.5, 2.4, 2.3]], [169, [-1.5, 2.4, 2.55]], [174, [-1.5, 1.95, 2.45]],
  [181, [-1.5, 1.45, 1.9]], [188, [-1.5, 1.35, 2.0]], [196, [-1.5, 1.45, 0.3]]]); // r7b: out of the hole + back to a low lens so the lid slam (167-170) is seen whole // r7: a slower crane; up + back as the lid slams (166-172) so the slam is in frame
const P0D = (() => { const p = pull1(CH0).pos, h = runS1(CH0), q = leadP(CH0); return [p[0] - q[0], p[1] - q[1], p[2] - q[2]] as V3; void h; })();
const T1P = (f: number): V3 => { if (f >= 138) return T1Q(f); const q = leadP(f), k = 1 - ss(f, CH0, 109); return [q[0] + P0D[0] * k, q[1] + P0D[1] * k, q[2] + P0D[2] * k]; }; // starts exactly on the hook's last lens
const MOUTH: V3 = [-1.5, 0.3, -0.55], LIDV: V3 = [-1.5, 0.75, -0.8];
const BLD_LOOK: V3 = [-2.2, 1.15, -0.7], SH_LOOK: V3 = [-1.5, -1.1, -0.9], HT_LOOK: V3 = [-1.5, 0.95, -0.6], LID_LOOK: V3 = [-1.5, 0.57, -0.68], LIDTOP: V3 = [-1.5, 0.5, -0.8];
const t1 = (f: number): Shot => { const h = runS1(f), chest: V3 = [h[0], 1.3, h[2]]; // r6b: the look a touch over his chest: his head clear of the VO band
  let L = L3(pull1(CH0).look, chest, ss(f, CH0, 114)); L = L3(L, BLD_LOOK, ss(f, 131, 139));
  // r6b: the look rides him onto the rim + into the hole (139-150), then settles on the shaft below the rim (150-158)
  L = L3(L, MOUTH, ss(f, 139, 153)); L = L3(L, LIDV, ss(f, 159, 166)); L = L3(L, HT_LOOK, ss(f, 172, 180)); L = L3(L, LID_LOOK, ss(f, 189, 196));
  L = [L[0], L[1] + 0.3 * ss(f, 136, 141) * (1 - ss(f, 148, 154)) + 0.35 * ss(f, 159, 164) * (1 - ss(f, 168, 174)), L[2]]; // fix edges r1: his hair (141-147) + the lid top (166) clear of the top band
  return { pos: T1P(f), look: L, fov: BAND.fov, roll: 0 }; };
const camA12: Key[] = [cut(0, dropS), K(61, pull1, 4), K(CH0, t1, 4)];
void SH_LOOK; void LIDTOP; void orb2a; void chase1; void SHAFT_POS; void SHAFT_LOOK; void CH1;
// ---- rows 7-8 (r6, one take 197-298, no cut at 250): the dissolve lands on the casing in the lid's spot: close on SCI_B riveting
// the nose casing (197-222) > on "built the bomb" (223) pull back + rise onto the whole bomb, SCI_A at the tail fins (223-244) >
// on "because" (244) up + back to a high 3/4 (el ~30, the 9:16 frame stacks in depth): the hug + the chalkboard low, the cradle,
// Hitler's theft and the back door above them (244-266) > creep
const lh = (x: number, y: number, z: number, lx: number, ly: number, lz: number, f0: number, rate = 0.0018) => hold(lab(x, z, y), lab(lx, lz, ly), BAND.fov, f0, rate);
const camLab: Key[] = [cut(197, lh(1.15, 1.75, -2.1, 1.55, 1.55, -4.5, 197, 0.002)), K(206, lh(-2.5, 2.7, 3.9, 0.2, 1.0, -4.3, 236), 30), K(244, lh(-1.05, 1.5, 2.7, -1.05, 1.0, -1.6, 266, 0.0015), 22), K(266, lh(0.45, 1.6, 3.4, 0.45, 0.95, -4.2, 274, 0.001), 9), K(274, lh(2.0, 1.5, 1.6, 2.05, 0.9, -4.2, 284, 0.0025), 10)]; // fix lab r1: mid = a front-left 3/4 wide enough for both scientists whole; row 8 = a high lens behind the hug (looking down ~38 deg): the hug low, the board upper-left, Hitler at the handle mid-right ~1/3 tall
//; // r7: mid = the whole bomb + SCI_A at the fins; row 8 closer: Hitler at the handle ~1/3 of the frame
// ---- rows 9-10 (r6): over Hitler's right shoulder (1.4 m) onto the wall map, GEN_B across the table; a slow zoom creep (299-325)
// > punch on "ready" (fov -0.6 %/f, 325-340) > orbit round his head 14 -> 50 deg, the look held on the map (340-362)
const W9P: V3 = [-6.1, 2.6, -1.0], W9L: V3 = [-8.2, 1.45, -9.0], H9: V3 = [-7.6, 1.3, -4.5], W10L: V3 = [-7.6, 1.1, -4.7];
const war = (f: number): Shot => { const fov = BAND.fov * Math.exp(-0.0008 * Math.max(0, f - 299) - 0.004 * Math.min(15, Math.max(0, f - 325))); // punch on "ready"
  const az0 = Math.atan2(W9P[0] - H9[0], W9P[2] - H9[2]), r = Math.hypot(W9P[0] - H9[0], W9P[2] - H9[2]), u = ez((f - 332) / 30), az = az0 + ((95 * Math.PI) / 180) * u; // r7b: round to his front 3/4 (the map side is behind the lens by 362) // r7: orbit round him from behind his right shoulder to his 3/4 face (334-362)
  const rr = Math.sin(az) > 0 ? Math.min(r, 3.15 / Math.sin(az)) : r; // fix r1: stay inside the war room's east wall (x -4; the lens left the room at f350)
  return { pos: [H9[0] + rr * Math.sin(az), lerp(W9P[1], 1.75, u), H9[2] + rr * Math.cos(az)], look: L3(W9L, W10L, ss(f, 334, 352)), fov, roll: 0 }; };
const camWar: Key[] = [cut(299, war)];
// 5: hard cut > pushIn wide -> full az 15 el 4 on him SEATED at the table, the map big behind him, GEN_B beside him > creep;
// an 8 f dissolve into 6
// r3: the wall map BIG over them: Berlin ~27 % down (under the VO band), Hitler seated mid-frame, GEN_B right, the paper + pen low;
// a slow 0.3 %/f push all through. (pushIn full on him put Berlin under the band and GEN_B out of frame.)
export const cam5: Key[] = [cut(299, hold([-6.95, 2.4, -2.45], [-7.1, 1.83, -7.25], BAND.fov, 299, 0.003))];
// 6: creep square-on cutaway, fov 50: lawn edge, hatch, ladder, the bunker room
const cam6: Key[] = [cut(365, creepF(axis(-1.2, -2.4, 7.6, 50), 365))];
// 7: the cutaway close on the ten feet of concrete over him (square-on, ~8 m tall)
const cam7: Key[] = [cut(421, creepF(Sx(0.4, -2.6, 8.6, -1.0), 421))];
// 8 (r3): ride down with the bomb from above-behind on the garden's east side: the whole bomb nose-down in the upper-middle
// (~25-45 % down, under the VO band), the lawn, the hatch, the trees and the war room's garden front (the Chancellery) below and
// behind it, rushing up; the lens brakes to a stop ~8.5 m up while the bomb drops the last metres onto the lawn by the hatch (508):
// a 4 f flash, the fireball + dust on the lawn, shake, then a creep on the blast (never a white-out). Its own sun (SUN12, from
// the north-east, behind the lens) lights the war room's garden front.
export const CAM8_OFF: V3 = [7.5, 9.5, 1.8], CAM8_STOP = 9, LOOK8_DROP = 1.0;
const sp = (x: number, k: number) => k * Math.log(1 + Math.exp(x / k));
const cam8At = (f: number): Shot => { const b = bomb8(Math.min(f, HIT8)), y = CAM8_STOP + sp(b[1] + CAM8_OFF[1] - CAM8_STOP, 1.8), ly = 0.6 + sp(b[1] - LOOK8_DROP - 0.6, 1.4), k = Math.exp(-BAND.creep * Math.max(0, f - HIT8));
  const pos: V3 = [b[0] + CAM8_OFF[0], y, b[2] + CAM8_OFF[2]], look: V3 = [b[0], ly, b[2]];
  return { pos: L3(look, pos, k) as V3, look, fov: BAND.fov, roll: 0.02 * Math.sin(f * 0.15) }; };
const cam8: Key[] = [cut(466, cam8At)];
// 9: cutaway, frame ~20 m tall
const cam9: Key[] = [cut(523, creepF(axis(0, -4, 47, 24), 523))];
// 10: ground az 20 knee-up, lens 0.3 m on the room floor (the closed 3D room)
const cam10: Key[] = [cut(580, hold([DIG0[0] + 3.9 * Math.sin(0.35) - 0.3, VB.y0 + 0.6, DIG0[2] + 3.9 * Math.cos(0.35)], [DIG0[0] - 0.25, VB.y0 + 0.75, DIG0[2]], BAND.fov, 580, 0.0018))]; // low lens, his whole body as he sinks
// 11, 22, 25: cutaway, tall: lawn to -33
const cam11: Key[] = [cut(641, creepF(TALL, 641))];
void cam6; void cam7; void cam8; void cam9; void cam10; void cam11;
// 12: the city: crane el 25 -> 45 wide, rising over the street to the burning skyline > creep
const C12: V3 = [-38, 4, STREET_Z];
const cam12: Key[] = [cut(701, glideO({ P: C12, az: 80, el: 22, fov: BAND.fov, r: 34, sy: 0.1 }, { P: C12, az: 80, el: 42, fov: BAND.fov, r: 40, sy: 0.15 }, 701, 735))];
// 13: ground lens 0.3 m at a cellar window, the street receding to the fire
const cam13: Key[] = [cut(761, hold([-12.5, 0.35, STREET_Z + 7.5], [-40, 3.2, STREET_Z + 1.5], BAND.fov, 761, 0.0015))];
// 14: cutaway on the shaft foot + chamber
const cam14: Key[] = [cut(806, creepF(Sx(0.8, Y + 1.5, 9.5, -1.2), 806))];
// 15: orbit -40 -> -15 el 6 full on the door + him (3D chamber) > creep
const cam15: Key[] = [cut(861, orbitMove(subj([0.0, Y, -0.9]), -40, -15, 6, 861, 890, "full"))];
// 16: ground az 160, lens 0.3 m on the lawn by the hatch
const G16: V3 = [HATCH.x + 3 * Math.sin((160 * Math.PI) / 180), 0.3, HATCH.z + 3 * Math.cos((160 * Math.PI) / 180)];
const cam16: Key[] = [cut(910, hold(G16, [-1.1, 0.55, 1.6], BAND.fov, 910, 0.0015))];
// 17: crane el 30 -> 60 wide over the garden > creep
const cam17: Key[] = [cut(956, glideO(frameOn(subj([-4, 0, -5], 12), 20, 30, 0.35), frameOn(subj([-4, 0, -5], 12), 20, 60, 0.32), 956, 990))];
// 18: creep on his framed face, az 15 > punch on "long"
const H18: V3 = [-0.3, Y, -1.4];
const cam18: Key[] = [cut(1002, punch(frameOn(subj(H18), 15, 2, 1.1), 1002, 1035, 11))];
// 19: pan 12 deg down the street, lens 2 m at a corner by the burnt tram
const cam19: Key[] = [cut(1047, pan([-17, 2.0, STREET_Z + 5.8], [-44, 4, STREET_Z - 0.5], [-46, 4, STREET_Z - 6.2], 1047, 1093))];
// 20: cutaway on the pump + filter + the intake pipe coming down
const cam20: Key[] = [cut(1094, creepF(Sx(-1.6, Y + 1.6, 7.4, -2.0), 1094))];
// 21: orbit 10 -> 45 el 8 full on him at the pump (3D chamber) > pan onto the generator rolling in, 12 deg
// 21: the plan's 10 -> 45 swept the lens behind the landing partition; mirrored to the chamber side (-10 -> -45)
const cam21: Key[] = [cut(1149, orbitMove(subj(P), -10, -45, 8, 1149, 1185, "full")), K(1188, (f) => { const c = orbitMove(subj(P), -10, -45, 8, 1149, 1185, "full")(1188); return pan(c.pos, c.look, [-4.1, Y + 1.0, -1.8], 1188, 1215)(f); }, 4)];
// 23: passBy, a lens 0.3 m low 1.5 m beside the drums' lane: they roll at it and past it
const cam23: Key[] = [cut(1269, (f) => ({ pos: [-3.3 + 0.004 * (f - 1269), Y + 0.32, 0.9], look: [lerp(0.4, -1.2, ss(f, 1278, 1333)), Y + 0.6, -1.55], fov: BAND.fov, roll: 0 }))];
// 24: crane el 4 -> 25 full up with the growing crate tower > creep > factProp: an open tin of beans in the near foreground + rackFocus tin -> face
export const CAN24: V3 = [-0.75, Y + 0.62, -0.25];
const cam24: Key[] = [cut(1334, glideO(frameOn(subj(STACKER), 15, 4, "full"), frameOn(subj(STACKER), 15, 25, "full"), 1334, 1375)), K(1384, factProp(CAN24, subj(STACKER), 1, 1384), 14)];
// 26: orbit -30 -> 10 el 6 full (3D chamber) > punch on "crazy"
const cam26: Key[] = [cut(1467, orbitMove(subj(SEAT_FRONT), -30, 10, 6, 1467, 1500, "full")), K(1500, punch(frameOn(subj(SEAT_FRONT), 10, 6, "full"), 1500, 1501, 12), 4)];
// 27: pushIn wide -> full az -10 el 4 on the plank door > creep
const cam27: Key[] = [cut(1514, glideO(frameOn(subj([-6.6, Y, -1.6]), -10, 4, 0.3), frameOn(subj([GROOM.door, Y, GROOM.zf]), -10, 4, "full"), 1514, 1546))];
// 28: ground az 200, lens 0.3 m on the green lawn by the hatch, looking up: the burst high over the garden, the Chancellery roof low
const G28: V3 = [HATCH.x + 3 * Math.sin((200 * Math.PI) / 180), 0.3, HATCH.z + 3 * Math.cos((200 * Math.PI) / 180)];
const L28: V3 = (() => { const d = [BURST[0] - G28[0], BURST[1] - G28[1], BURST[2] - G28[2]], h = Math.hypot(d[0], d[2]), e = Math.atan2(d[1], h) - (4 * Math.PI) / 180;
  return [G28[0] + (d[0] / h) * 40, G28[1] + Math.tan(e) * 40, G28[2] + (d[2] / h) * 40] as V3; })();
const cam28: Key[] = [cut(1559, hold(G28, L28, BAND.fov, 1559, 0.0008))];
// 29: crane up high over the garden, the mushroom cloud above the untouched backyard > creep
const cam29: Key[] = [cut(1614, (f) => { const u = ez((f - 1614) / 36), c = 0.03 * Math.max(0, f - 1650); return { pos: [4, lerp(14, 30, u) - c, lerp(-30, -40, u) + c], look: [2, lerp(22, 15, u), 40], fov: BAND.fov, roll: 0 }; })];
// 30: macro on the bean tower (3D chamber, h 1.8, k 0.6) > custom: the slow pull-back out through the cut face to the full cutaway, fov 50 -> 24
const TOWER_C: V3 = [TOWER[0], Y + 0.95, TOWER[2]], rTower = sizeR(1.8, 0.6);
const pull30 = (f: number): Shot => { const a = macro(TOWER_C, 0, 4, 1669, 1.8, 0.6)(1700), u = ez((f - 1700) / 92), look = L3(a.look, FULL.look, u);
  const dA = a.pos[2] - a.look[2], dB = FULL.pos[2] - FULL.look[2], d = Math.exp(lerp(Math.log(dA), Math.log(dB), u));
  return { pos: [look[0], look[1] + lerp(a.pos[1] - a.look[1], 0, u), look[2] + d], look, fov: lerp(BAND.fov, FULL.fov, u), roll: 0 }; };
const cam30: Key[] = [cut(1669, macro(TOWER_C, 0, 4, 1669, 1.8, 0.6)), K(1700, pull30, 4)];
// 31: the full cutaway (1944), dissolved in > creep; 32: pushIn wide -> full az 20 el 4 on him on the sofa (3D study) > creep
const cam31: Key[] = [{ f: 1780, s: creepF(FULL, 1793) }];
const cam32: Key[] = [cut(1842, pushIn(subj(SOFA_FRONT), 20, 4, 1842, 1880, WIDE_IN, "full"))];

// ---- section 365-700 (PLAN rows 11-16, r1, 2026-11-21) ----
const n3 = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const add3 = (p: V3, d: V3, k: number): V3 => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
const orbAt = (L: V3, az: number, el: number, r: number): V3 => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return [L[0] + r * Math.sin(a) * Math.cos(e), L[1] + r * Math.sin(e), L[2] + r * Math.cos(a) * Math.cos(e)]; };
/** the lens distance (to the cut face) that frames H metres of the section at fov */
const HFOV = (H: number, fov = 50) => H / (2 * Math.tan((fov * Math.PI) / 360));
// T4 = rows 11-13, one take. 11: the dissolve lands on a high 3/4 of the lawn + the hatch (the near earth is cut away, so the
// section shows under the cut edge from the start: no pop when the lens goes under the lawn line); the lens cranes down
// el 35 -> 10, az 25 -> 0 with him down the ladder onto the section framing (365-401) > creep. 12: the same framing, ~8 m tall:
// the lawn at ~10 % (the arrow's top head clear of the top 8 %), his head at ~55 % (above the caption band) > punch on "concrete".
export const SEC12 = { C: [-0.3, -2.08, 0] as V3, el: 10, D: HFOV(7.7) }; // r3: 7.7 m tall, the lawn at ~15 % (the 10 ft arrow's top head clear of the page band), the floor at ~85 % // C = the look point: world.ts FRAME_UP puts it at 42 % from the top, so the frame centre is 0.08 H under it (-3.3)
const L11: V3 = [-1.5, 0.45, -0.6];
const t4a = (f: number): Shot => {
  const u = ez((f - 365) / 36), k = Math.exp(-0.0015 * Math.max(0, f - 401));
  const L = L3(L11, SEC12.C, u), az = lerp(25, 0, u), el = lerp(35, SEC12.el, u), r = Math.exp(lerp(Math.log(9.0), Math.log(SEC12.D / Math.cos((SEC12.el * Math.PI) / 180)), u));
  const pk = ss(f, 443, 462), Lp: V3 = [L[0], L[1] - 0.1 * pk, L[2]];
  return { pos: orbAt(Lp, az, el, r * k), look: Lp, fov: 50 * (1 - 0.035 * pk), roll: 0 };
};
// 13 (custom, PLAN row 13): from the section the lens tilts up past the hatch + the lawn line (it rises through the lawn only once
// it looks 45 deg up, so the ground never swaps under it), over the top through the east sky (sky only: the turn is not seen)
// and down to a ground lens 0.3 m on the lawn looking up 62 deg SOUTH: the New Chancellery's cornice + a lime low in the frame,
// the bomb coming straight down at the lens, whole and centred, growing; punch as it fills the frame on "backyard" (508)
// fix bombfall r1 (2026-11-21): a cut at 466 to the ground lens 2.4 m south of the open hatch lid, looking up north (+z) ~55 deg:
// the lid in the bottom ~15 %, the New Chancellery's roof line behind it, a lime crown on the right edge, the rest sky
export const P13: V3 = [HATCH.x + 0.6, 0.3, HATCH.z - 3.2];
const el13 = (f: number) => 50 + 3 * ez((f - 466) / 42); // a slow tilt up (deg)
const up13 = (e: number): V3 => { const t = (e * Math.PI) / 180; return [0, Math.sin(t), Math.cos(t)]; };
const tilt13 = (f: number) => 12 * ss(f, 484, 506); // fix edges r1: the lens tilts up as the bomb grows (its tail sat under the top band)
const t4b = (f: number): Shot => ({ pos: P13, look: add3(P13, up13(el13(f) + tilt13(f)), 30), fov: 62 * Math.exp(-0.0015 * (f - 466)) * (1 - 0.16 * ss(f, 503, 511)), roll: 0 });
/** row 13's bomb: on the frame's centre line, 8.5 deg over the look point at 466 sliding down to it on "backyard" (508), 3 m out
 *  there (83 m at 466, an even growth), 2.2 m at 512 under the flash */
export const HIT13 = 508;
const off13 = (f: number) => 8.5 * (1 - ez((f - 466) / 42));
const d13 = (f: number) => (f <= HIT13 ? 3.0 * Math.exp(0.0788 * (HIT13 - f)) : 3.0 - 0.2 * (f - HIT13));
export const bomb13 = (f: number): V3 => add3(P13, up13(el13(f) + off13(f)), d13(f));
/** its nose: at the lens, turned 35 deg down the frame so the tail + box fins show above the body */
export const nose13 = (f: number): V3 => { const e = ((el13(f) + off13(f)) * Math.PI) / 180, a = (35 * Math.PI) / 180;
  return n3([0, -Math.sin(e) * Math.cos(a) - Math.cos(e) * Math.sin(a), -Math.cos(e) * Math.cos(a) + Math.sin(e) * Math.sin(a)]); };
const camT4: Key[] = [cut(357, t4a), cut(466, t4b)];
// T5 = rows 14-16, one take. 14: the blast section, ~19 m tall (the bowl, the bunker's outline inside it, him on the far rim),
// cut under the flash > creep. 15: the dust settles; the lens flies in through the room's open front down to a lens 0.35 m off the
// floor at az ~20, him 2 m away (580-610) > creep. 16: back out through the cut face onto the ~14 m section (641-656), then rides
// DOWN with him, his chest held at ~60 % (656-690) > creep.
const SEC14 = { C: [0.2, -0.3, 0] as V3, D: HFOV(19.4) };
const P14: V3 = [SEC14.C[0], SEC14.C[1], SEC14.D];
const FL: V3 = [2.13, -5.0, 1.88]; // r2: 3.6 m off him at az 20 (2 m filled the frame), 0.4 m off the floor
export const chest15 = (f: number): V3 => { const k = ss(f, 601, 617); return [lerp(0.9, DIG0[0], k), (f < 617 ? VB.y0 : digY(f)) + 1.25, lerp(-1.7, DIG0[2], k)]; };
export const D16 = HFOV(14), RIDE_K = 4.5, R16X = 2.6; // the look point 4.5 m over his feet: his chest (scale 2) at ~60 % from the top
const C16 = (f: number): V3 => [R16X, digY(f) + RIDE_K, 0];
const logq = (u: number) => (Math.exp(Math.log(0.01) * u) - 0.01) / 0.99; // 1 -> 0, an even zoom
const t5 = (f: number): Shot => {
  if (f < 580) { const k = Math.exp(-0.0012 * Math.max(0, f - 523)); return { pos: L3(SEC14.C, P14, k) as V3, look: SEC14.C, fov: 50, roll: 0 }; }
  const P14e = L3(SEC14.C, P14, Math.exp(-0.0012 * 57)) as V3;
  if (f < 641) { const u = ez((f - 582) / 28), q = logq(u), push = Math.exp(-0.0015 * Math.max(0, f - 610)), look = L3(SEC14.C, chest15(f), ez((f - 582) / 26));
    // r2: down to room height first (q^2), then in through the open front (at q it crossed the slab)
    const pos: V3 = [FL[0] + (P14e[0] - FL[0]) * q, FL[1] + (P14e[1] - FL[1]) * q * q * q, FL[2] + (P14e[2] - FL[2]) * q]; return { pos: L3(look, pos, push) as V3, look, fov: 50, roll: 0 }; }
  const u = ez((f - 641) / 16), q = 1 - logq(u), c = C16(f), p16: V3 = [c[0], c[1], D16 * Math.exp(-0.001 * Math.max(0, f - 690))];
  const a = chest15(640), aPos = L3(a, FL, Math.exp(-0.0015 * 30)) as V3;
  return { pos: [aPos[0] + (p16[0] - aPos[0]) * q, aPos[1] + (p16[1] - aPos[1]) * Math.sqrt(q), aPos[2] + (p16[2] - aPos[2]) * q], look: L3(a, c, u), fov: 50, roll: 0 }; };
const camT5: Key[] = [cut(523, t5)];

// ---- section 701-1001 (PLAN rows 17-21, r1, 2026-11-21) ----
// T6 = row 17: a hard cut onto the lawn north of the hatch, looking south at the New Chancellery; the lens rises up its garden
// front and over its roof (701-740) onto the city beyond, the wall of fire rolling at us (708-734), the near roofs + the
// Chancellery's own roof catching (734-750) > creep (740-760) > flies into a smoke column 40 m out (760-773), the cut under it
// r2: the lens stays north of the Chancellery (over the lawn), rising to 25 m: its roof low in the frame, the city beyond to the horizon
// fix r1 (2026-11-21): the cut lands already over the Chancellery roof line (its parapet only in the bottom ~15 %), cranes up to
// 37 m looking down over the whole city (roofs from the bottom edge to a high horizon, the river leading in), then pushes at the
// fire front as it reaches the first rows and fills the frame (760-773): no smoke murk
const P17 = track([[701, [0, 20, 6]], [712, [0, 25, 10]], [740, [0.5, 34, 15]], [760, [1, 37, 18]], [773, [COL[0] - 8, 31, 30]]]);
const L17 = track([[701, [0, 0, 200]], [740, [4, 0, 150]], [760, [5, 0, 140]], [773, [COL[0] - 2, 14, 95]]]);
const cam17n: Key[] = [cut(701, (f) => ({ pos: P17(f), look: L17(f), fov: BAND.fov, roll: 0 }))];
// T7 = row 18: a ground lens 0.42 m at the first cellar window of the burning street, looking west down it > creep
// fix air r1: 4.6 m off the south row, looking down the street at the fire wall at its end: the cellar windows recede bottom-left, their ribbons fan up into the fire
const cam18n: Key[] = [cut(774, hold([-17, 0.9, STREET_Z + 4.6], [-50, 10.5, STREET_Z + 8.4], BAND.fov, 774, 0.0018))]; // r2: 2.2 m off the house fronts, 12 deg toward them: the windows recede up the frame's left half
// T8 = rows 19-20, one take: the dissolve lands on a high lens (el 55) over his hatch, the air ribbon pouring up out of it > creep
// (806-818) > the dive down the hatch shaft (818-828; ~34 m) through the chamber ceiling, the brake (828-832), round + down onto
// the low 3/4 on him (832-840) > creep (840-865) > orbit az -40 -> -70 round toward the door's face (865-890) > creep > push into
// the door's wheel till the steel fills the frame (902-909; the match cut to the lid's wheel)
const HC: V3 = [HATCH.x, 0.3, HATCH.z], AZ19 = (15 * Math.PI) / 180, EL19 = (55 * Math.PI) / 180, R19 = 6.4;
// r2: a high 3/4 (lens 3.6 m up, 5.4 m off) instead of el 55: the hatch + the ribbon low, the war room, the garden wall and the
// burning city above it in the same frame
const P19: V3 = [-0.2, 3.0, 7.5], L19: V3 = [-3.3, 5.8, -11.9]; // r3: the hatch low, the north row's flames in the top third
const pa19 = (f: number): V3 => L3(HC, P19, Math.exp(-0.004 * Math.max(0, f - 806))) as V3; void AZ19; void EL19; void R19;
const S20: V3 = [-0.35, Y, -1.0], WHEEL20: V3 = [0.4, Y + 1.05, -1.05];
// r3: the look rides between him and the door (him a little left of centre, the doorway right), the lens 4.4 m out
const LKT = track([[825, [-0.45, Y + 1.15, -1.1]], [847, [-0.42, Y + 1.15, -1.1]], [862, [0.02, Y + 1.15, -0.8]], [870, [0.1, Y + 1.15, -0.75]], [898, [0.1, Y + 1.15, -0.75]], [909, [0.1, Y + 1.15, -0.9]]]); // r3: the look a little over his chest: his hair clear of the caption band
const LK20: V3 = LKT(840);
const low20 = (az: number, f: number): V3 => { const a = (az * Math.PI) / 180, r = 4.4 * Math.exp(-0.0025 * Math.max(0, f - 840)), c = LKT(f); return [c[0] + r * Math.sin(a), Y + 0.5, c[2] + r * Math.cos(a)]; };
const AZ20 = (f: number) => lerp(-40, -70, ez((f - 865) / 25));
const DIVE = track([[816, pa19(816)], [822, [HATCH.x + 0.02, 1.2, -0.38]], [824, [HATCH.x, -6, -0.38]], [826, [HATCH.x, -17, -0.38]], [828, [HATCH.x, -27.2, -0.38]], [830, [HATCH.x - 0.05, -28.5, -0.25]], [836, [-2.6, Y + 0.8, 1.6]], [846, low20(-40, 846)]]);
const DOWN: V3 = n3([0, -1, -0.12]); // straight down the shaft (a hair north: the lens's up stays defined), the look far below: the dive runs along the view axis
// fix air r1 (806-839): a high 3/4 from the south-west on his open hatch (the lid standing behind the hole, the garden + the burning
// city above) > the lens orbits up over the hole, its look sliding onto the hole (809-821) > the plunge straight down the shaft along
// the view axis, the look on his chest far below (821-830) > out of the ceiling it swings round him, the look held on his chest,
// onto DIVE(840) (the old take from 840 on)
const HC19: V3 = [HATCH.x, 0.35, HATCH.z], AIM19: V3 = [HATCH.x + 0.4, 1.1, HATCH.z - 2.4];
const DV19 = track([[806, [HATCH.x - 1.9, 2.4, HATCH.z + 3.4]], [812, [HATCH.x - 1.6, 2.6, HATCH.z + 2.9]], [818, [HATCH.x - 0.15, 3.0, HATCH.z + 0.35]], [822, [HATCH.x, 1.7, HATCH.z + 0.02]],
  [824, [HATCH.x, -8, HATCH.z + 0.02]], [827, [HATCH.x, Y + 4.4, HATCH.z + 0.02]], [828, [HATCH.x, Y + 2.6, HATCH.z + 0.05]], [832, [HATCH.x - 0.7, Y + 2.3, HATCH.z + 1.5]], [835, [HATCH.x - 1.1, Y + 1.5, HATCH.z + 2.3]], [838, DIVE(838)], [840, DIVE(840)], [842, DIVE(842)]]);
const dive19 = (f: number): Shot => { const p = DV19(f); if (f < 817) return { pos: p, look: L3(AIM19, HC19, ez((f - 806) / 11)), fov: BAND.fov, roll: 0 };
  // the look turns from the hole onto his chest far below by direction (no point sliding past the lens), before the lens reaches the hole
  const s = ss(f, 817, 823), a: V3 = [HC19[0] - p[0], HC19[1] - p[1], HC19[2] - p[2]], q = LKT(f), b: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  if (s >= 1) return { pos: p, look: q, fov: BAND.fov, roll: 0 };
  const lk = add3(p, n3(L3(n3(a), n3(b), s)), lerp(Math.hypot(...a), Math.hypot(...b), s));
  return { pos: p, look: lk, fov: BAND.fov, roll: 0 }; };
const t8 = (f: number): Shot => {
  if (f < 840) return dive19(f);
  if (f < 816) return { pos: pa19(f), look: L19, fov: BAND.fov, roll: 0 };
  if (f < 846) { const p = DIVE(f);
    if (f < 828) { const T = L3(L19, HC, ss(f, 816, 821)), d = n3(L3(n3([T[0] - p[0], T[1] - p[1], T[2] - p[2]]), DOWN, ss(f, 820, 823))), D = lerp(Math.hypot(T[0] - p[0], T[1] - p[1], T[2] - p[2]), 30, ss(f, 820, 823)); return { pos: p, look: add3(p, d, D), fov: BAND.fov, roll: 0 }; }
    // the brake: the look turns from straight down onto him (direction blend, the look distance shrinking onto his chest)
    const u = ez((f - 828) / 12), lk = LKT(f), toB: V3 = [lk[0] - p[0], lk[1] - p[1], lk[2] - p[2]], d = n3(L3(DOWN, n3(toB), u));
    return { pos: p, look: add3(p, d, lerp(30, Math.hypot(...toB), u)), fov: BAND.fov, roll: 0 }; }
  const p = low20(AZ20(f), f); if (f < 900) return { pos: p, look: LKT(f), fov: BAND.fov, roll: 0 };
  const u = ss(f, 900, 909) ** 1.3, end: V3 = [WHEEL20[0] - 0.55, WHEEL20[1], WHEEL20[2] + 0.06];
  return { pos: L3(p, end, u), look: L3(LKT(f), WHEEL20, ss(f, 900, 906)), fov: BAND.fov, roll: 0 }; };
const camT8: Key[] = [cut(806, t8)];
// T9 = row 21: the cut lands close on the lid's handwheel (the door wheel's spot), eases back onto the macro of the lid + the
// flower pot as the green flakes snow onto them (910-937) > on "everything" (937) the lens pulls back + rises over the garden
// (937-985, x28) while the blanket spreads to the horizon > a slow drift (985-1001) as the sky flicks day-night-day-night (988)
// fix fallout r1 (2026-11-21): the macro looks SOUTH (lens north of the lid, the sun behind it) so ONE crane carries on up + back
// over the New Chancellery to the south city's roof rows (row 17's view) while the coat spreads; the radius grows geometrically
// (a steady picture speed), the look slides off the pot onto the city in step with it (always on a surface: always in focus)
const M21: V3 = [-1.28, 0.76, -0.48], LE21: V3 = [0, 0, 114], R0 = 1.2, RE = Math.hypot(36, 156); // the end: lens (0, 36, -42), el 13 (the horizon a quarter down)
const cam21n: Key[] = [cut(910, (f) => {
  const s = ramp(f, 933, 987, 9), r = R0 * (RE / R0) ** s * (1 + 0.0025 * Math.max(0, f - 987)) * (1 - 0.06 * ss(f, 910, 933)), w = (r - R0) / (RE - R0);
  const az = lerp(160, 180, ss(f, 935, 985)), el = lerp(24, (Math.atan2(36, 156) * 180) / Math.PI, ss(f, 937, 975)), L = L3(M21, LE21, Math.min(1, Math.max(0, w)));
  return { pos: orbAt(L, az, el, r), look: L, fov: BAND.fov, roll: 0 }; })];

// ---- section 1002-1419 (PLAN rows 22-29, r1, 2026-11-21) ----
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const ramp = (f: number, a: number, b: number, e: number) => { const T = b - a, t = Math.min(Math.max(f - a, 0), T), v = 1 / (T - e); return t < e ? (0.5 * v * t * t) / e : t <= T - e ? v * (t - e / 2) : 1 - (0.5 * v * (T - t) * (T - t)) / e; };
/** a point at share u (0..1) of a polyline's length */
export const polyAt = (pts: V3[]) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(...sub3(pts[i], pts[i - 1])));
  return (u: number): V3 => { const t = Math.max(0, Math.min(1, u)) * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; return L3(pts[i - 1], pts[i], (t - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); }; };
/** the air intake: the lawn vent, down through the slab into the old bunker, across, down his shaft's corner, along his ceiling to the filter */
export const INTAKE_PTS: V3[] = [[VENT[0], 0.5, VENT[2]], [VENT[0], VB.y1 - 0.25, VENT[2]], [1.05, VB.y1 - 0.25, -2.0], [1.05, CH.y1 - 0.15, -2.0], [0.6, CH.y1 - 0.15, -2.0], [0.2, CH.y1 - 0.15, -3.2], [FILTER[0], CH.y1 - 0.15, -3.2], [FILTER[0], Y + 1.3, BACK]];
/** rows 24-25: the crank angle (rad): 0.2 rad/f, slowing to a stop as he flops on "power" (1149-1169) */
export const crankA = (f: number) => { let a = 0; for (let g = 1094; g < Math.min(f, 1190); g++) a += 0.2 * (1 - ss(g, 1149, 1169)); return a; };
// marks
export const H22: V3 = [-1.5, Y, -0.6]; // right under the hatch hole: the tilt up off his face lands straight on it // under the hatch hole in his ceiling (holding his breath)
export const H26: V3 = [1.3, Y, -0.9]; // in front of the landed generator (the cord)
/** row 26: the generator's foot, lowered down his shaft on the rope (1188-1211, the rope slipping at the end), thumps down (1212) */
// fix pipes r1: already in the frame on the cut (5.2 m up), lowered faster and faster as the rope slips, thumps down on 1201
export const genY26 = (f: number) => f >= 1201 ? Y + 0.06 * Math.abs(Math.sin((f - 1201) * 1.3)) * Math.exp(-(f - 1201) / 3) : Y + 4.2 * (1 - Math.min(1, Math.max(0, (f - 1188) / 13)) ** 1.7);
// ---- fix barrels-beans r1 (2026-11-21): rows 28-29 restaged ----
/** row 28: drums 0-2 roll west along the lane (z -1.05, axis along z) through the doorway and past the low lens (1.45 m beside the
 *  lane) on DRUM_T[k], never waiting in view; drum 3 is shoved in by him and eased to a stop at x D3_END on 1322 */
export const DRUM_T = [1290, 1301, 1312], DRUM_V = 0.15, LENS28: V3 = [-3.2, Y + 0.3, 0.4];
export { D3_X0, D3_END, D3_Z, d3X, hit28, STK29, C29, DIR29, H29 };
export const drumX = (k: number, f: number) => k < 3 ? LENS28[0] + DRUM_V * (DRUM_T[k] - f) : d3X(f);
/** row 29: the tower's crates 4-6 wait on the pickup stack (PK29, top first) and are lifted onto the tower one by one */
export const C29_T = [1347, 1355, 1363], PK29: V3 = [-1.68, Y, -2.42]; // front-left of him
export const crate29 = (k: number, f: number): V3 => {
  const slot: V3 = [TOWER[0], Y + 0.3 * k, TOWER[2]]; if (k < 4) return slot;
  const c0 = C29_T[k - 4], t = Math.max(0, Math.min(1, (f - c0 - 2) / 6)), y0 = Y + 0.3 * (6 - k), top = Math.max(slot[1] + 0.35, Y + 1.95), w = ss(t, 0.3, 0.8);
  // straight up over his head first, across onto the tower, down into its slot
  return [lerp(PK29[0], slot[0], w), y0 + (top - y0) * ss(t, 0, 0.45) - (top - slot[1]) * ss(t, 0.7, 1), lerp(PK29[2], slot[2], w)]; };
/** row 29 end: the closed bean crate (base centre C29) near the lens; its lid swings up on "canned", one tin rises out of it */
export const PHI29 = Math.atan2(-DIR29[0], -DIR29[1]);
export const lid29 = (f: number) => -1.8 * ss(f, 1389, 1394);
export const TIN29 = 3.0, tinY29 = (f: number) => 0.4 + 0.05 * TIN29 - 0.1 * TIN29 * (1 - ss(f, 1392, 1398)); // the tin's centre over the crate base // the tin's centre over the crate base
/** a point in the crate's frame (local +z faces the lens) to world */
export const at29 = (l: V3): V3 => { const c = Math.cos(PHI29), s = Math.sin(PHI29); return [C29[0] + l[0] * c + l[2] * s, C29[1] + l[1], C29[2] - l[0] * s + l[2] * c]; };
export const lidEdge29 = (f: number): V3 => { const a = lid29(f); return at29([0, 0.4 + 0.035 * Math.cos(a) - 0.45 * Math.sin(a), -0.225 + 0.035 * Math.sin(a) + 0.45 * Math.cos(a)]); };
export const CAN29: V3 = at29([0, 0.4 + 0.05 * TIN29, 0.02]);
// T10 = rows 22-25, ONE take (PLAN joins). The dissolve (998-1006) lands low on his framed face from below, the hatch hole in his
// ceiling over his head (cheeks ballooned, red, purple, the burst on "long" 1040) > the look tilts up past him onto the hole
// (1039-1063) while the lens slips under it > the ride up the hatch column (1058-1072) and out of the hatch > the look tips down
// onto the burning blocks north of the garden (1066-1090), the flames shrinking > on "pumps air in" the look drops onto the intake
// vent and the lens backs out into the section framing (1088-1100) > rides DOWN the pipe with the air (1090-1124) > pushes in
// through the room's open front onto the filter + Hitler at the pump (1118-1134) > creep > row 25: up inside the room onto him
// from above (el ~48, never past 60: a card goes edge-on) as he flops over the pump (1149-1177) > creep
const HEAD22: V3 = [H22[0], Y + 1.5, H22[2]], V22 = n3([0.985, 0, 0.174]), LENS22: V3 = [H22[0] - 1.6 * V22[0], Y + 0.45, H22[2] - 1.6 * V22[2]];
const UPD = n3([0, 1, -0.1]), SK23: V3 = [0.5, 24, -38];
const pA22 = (f: number): V3 => { const g = Math.min(f, 1046), s = 0.0015 * Math.max(0, g - 998) + 0.0045 * Math.max(0, g - 1036); return L3(HEAD22, LENS22, Math.exp(-s)); };
// fix pipes r1: the air + specks dive to the shaft foot (1090-1116), then along the ceiling into the filter on "catch" (1126)
const r24 = (f: number) => 0.8 * ramp(f, 1104, 1120, 5);
export const u24 = (f: number) => r24(f) + 0.2 * ss(f, 1117, 1126);
// the dive: the lens hugs the glass intake from the shaft side, 1.25 m above the lead speck, looking straight down the pipe at the
// shaft foot (the frame centre moves along the view axis: the walls stream, the pipe, specks and arrows hold big near the lens)
const HUG24: V3 = [0.15, 1.6, 0.2], FOOT24: V3 = [1.1, Y + 0.2, -1.9], VENT24: V3 = [VENT[0], 0.55, VENT[2]];
const ride24 = (f: number): Shot => ({ pos: add3(polyAt(INTAKE_PTS)(r24(f)), HUG24, 1), look: FOOT24, fov: BAND.fov, roll: 0 });
const PF24: V3 = [-1.7, Y + 0.9, 3.5], LK24: V3 = [-1.7, Y + 2.0, -2.9], LK25: V3 = [-1.25, Y + 1.0, -2.75];
export const PUMP25: V3 = [-1.0, Y, -2.7]; // rows 24-25: at the pump's crank, beside it
const P10 = track([[1039, pA22(1039)], [1046, pA22(1046)], [1052, [-2.45, Y + 1.7, -0.77]], [1056, [-1.85, Y + 2.55, -0.66]], [1058, [-1.52, Y + 2.9, -0.6]], [1060, [-1.5, Y + 5.0, -0.6]], [1062, [-1.5, -16, -0.6]],
  [1064, [-1.5, -2.6, -0.6]], [1066, [-1.45, 0.9, -0.55]], [1073, [-0.8, 1.45, 0.3]], [1082, [0.6, 1.65, 1.9]], [1091, [1.6, 1.6, 3.4]], [1094, [1.75, 1.5, 4.3]]]);
// the crane out of the shaft front (z first) and down onto the filter + him at the pump (1112-1134), a level low lens > creep
const push24 = (f: number): Shot => { const r = ride24(f).pos, a = ss(f, 1114, 1124), b = ss(f, 1115, 1131), k = Math.exp(-0.002 * Math.max(0, f - 1131));
  const pos: V3 = [lerp(r[0], PF24[0], b), lerp(r[1], PF24[1], b), lerp(r[2], PF24[2], a)], look = L3(FOOT24, LK24, b);
  return { pos: L3(look, pos, k) as V3, look, fov: BAND.fov, roll: 0 }; };
const C25 = track([[1149, push24(1149).pos], [1163, [-1.75, Y + 2.3, 0.4]], [1177, [-1.55, Y + 2.85, -1.05]], [1187, [-1.53, Y + 2.86, -1.12]]]);
const D22 = n3(sub3(HEAD22, pA22(1039)));
const OLDR24: Shot = { pos: [VENT[0], 0.5, 20.8], look: [VENT[0], 0.5, 0.3] }; // the r1 ride's start (frames <= 1087 stay as they were)
const t10 = (f: number): Shot => {
  if (f < 1034) return { pos: pA22(f), look: HEAD22, fov: BAND.fov, roll: 0 };
  if (f < 1088) { const r = OLDR24, u3 = ss(f, 1086, 1106), w = ez((f - 1086) / 22), P = L3(add3(f < 1039 ? pA22(f) : P10(Math.min(f, 1094)), [0.03, -0.02, 0.3], Math.max(0, f - 1094)), r.pos, w);
    // D22 = the first view axis (not the live line to his head: the lens passes over it)
    let d = n3(L3(D22, UPD, ss(f, 1034, 1062))); d = n3(L3(d, n3(sub3(SK23, P)), ss(f, 1060, 1084))); d = n3(L3(d, n3(sub3(r.look, P)), u3));
    const D = lerp(lerp(Math.hypot(...sub3(HEAD22, P)), 30, ss(f, 1039, 1052)), Math.hypot(...sub3(r.look, P)), u3);
    return { pos: P, look: add3(P, d, D), fov: BAND.fov, roll: 0 }; }
  if (f < 1114) { // fix pipes r1: from the skyline the look tips down onto the vent while the lens drops over it (1088-1106), then dives
    const a = t10(1087), a0 = t10(1086), s = ramp(f, 1087, 1108, 2), tl = L3(add3(VENT24, n3(HUG24), -4), FOOT24, ss(f, 1100, 1112)) /* far down the line through the vent: no near look point to rush past */, d87 = n3(sub3(a.look, a.pos));
    const P = add3(L3(add3(a.pos, sub3(a.pos, a0.pos), f - 1087), ride24(f).pos, s), [0, 1, 0], 1.4 * Math.sin(Math.PI * s)) /* arc over the lawn, not down the cut face */, d = n3(L3(d87, n3(sub3(tl, P)), s)), D = lerp(Math.hypot(...sub3(a.look, a.pos)), Math.hypot(...sub3(tl, P)), s);
    return { pos: P, look: add3(P, d, D), fov: BAND.fov, roll: 0 }; }
  if (f < 1149) return push24(f);
  return { pos: C25(f), look: L3(push24(1149).look, LK25, ss(f, 1149, 1177)), fov: BAND.fov, roll: 0 }; };
const camT10: Key[] = [cut(1002, t10)];
// T11 = row 26: hard cut into his POV at the shaft foot, a real tilt up 60 deg: the generator comes down the shaft on its rope at
// the lens, filling the frame (1188-1211) > the cut under it as it thumps down (1212) > a ground lens 0.4 m on him + the generator:
// he yanks the starter cord (1218), it chugs > creep
// fix pipes r1: ONE take from a low lens in front of the shaft foot: looking up the shaft at the generator coming down on its rope,
// the look settles with it onto him + the landed generator (1192-1210); he yanks the cord (1213-1219) > creep
const L26: V3 = [2.9, Y + 0.35, 3.6], LK26a: V3 = [1.9, Y + 2.9, -1.7], LK26b: V3 = [1.6, Y + 1.15, -1.35];
const camT11: Key[] = [cut(1188, (f) => { const look = L3(LK26a, LK26b, ss(f, 1192, 1210)); return { pos: L3(look, L26, Math.exp(-0.0015 * Math.max(0, f - 1188))) as V3, look, fov: BAND.fov, roll: 0 }; })];
// T12 = row 27: hard cut into the cutaway, square-on, fov 24, on the chugging generator + him at the shaft foot; the pipe's outline
// draws up from it (1228-1240) > the lens rides UP beside a smoke puff in the outlined pipe (1232-1257), the frame widening to ~15 m
// so the walls never stream past too fast > onto the stub on the lawn: black smoke rings puff out on "outside" (1258) > creep
export const u27 = (f: number) => ramp(f, 1230, 1262, 8);
export const q27 = (f: number) => polyAt(EXHAUST_PTS)(u27(f));
const H27 = k1([[1228, 9], [1231, 9.6], [1242, 22], [1250, 22], [1261, 10], [1268, 9.2]]), T12 = Math.tan((12 * Math.PI) / 180);
const t12s = (f: number): Shot => { const q = q27(f), u = ss(f, 1229, 1238), x = lerp(GEN_L[0] - 0.1, q[0], u), y = lerp(Y + 2.6, q[1], u) - 0.25 * ss(f, 1252, 1260), H = H27(f);
  return { pos: [x, y, 0.3 + H / (2 * T12)], look: [x, y, 0.3], fov: 24, roll: 0 }; };
// fix pipes r1: the ride UP the exhaust from beside the generator: the lens 1.1 m under the smoke puff on the pipe's shaft side,
// looking up the pipe (frame centre on the view axis), then craning out of the shaft front onto the section's lawn stub (1246-1258)
const R27 = (f: number): V3 => [2.9, Math.max(q27(f)[1] - 1.1, Y + 0.35), -1.3]; // clear of the generator (x <= 2.7, z <= -1.45)
const t12 = (f: number): Shot => { const w = ss(f, 1240, 1260); if (w >= 1) return t12s(f);
  const p = R27(f), up: V3 = [2.95, 0.0, -2.05] /* the pipe's line at the lawn: the lens rises along the view axis */, s = t12s(Math.max(f, 1260)); return { pos: L3(p, s.pos, w), look: L3(up, s.look, w), fov: lerp(BAND.fov, 24, w), roll: 0 }; };
const camT12: Key[] = [cut(1228, t12)];
// T13 = rows 28-29, one take: hard cut out of the cutaway onto a low lens on his floor (0.3 m), 1 m beside the drums' lane: the
// drums roll in through the doorway at the lens and past it (1288, 1299, 1310, 1324), Hitler running the last one in, a last
// shove, a wipe of the brow (1269-1333) > the lens rises with the crate tower he stacks (1334-1376) > drops in behind the open
// crate: the tin big in the near foreground, him behind it; focus tin -> face (1384-1419)
const P29: V3 = [C29[0] - 1.75 * DIR29[0], Y + 1.3, C29[2] - 1.75 * DIR29[1]], L29: V3 = [H29[0], Y + 1.01, H29[2]];
const PT13 = track([[1269, LENS28], [1300, [-3.25, Y + 0.3, 0.42]], [1316, [-4.6, Y + 0.75, 0.5]], [1335, [-7.0, Y + 1.05, 0.6]], [1358, [-4.6, Y + 1.8, 0.8]], [1372, [-4.5, Y + 2.55, 0.75]], [1376, [-4.45, Y + 2.6, 0.72]],
  [1398, P29], [1419, [P29[0] + 0.08 * DIR29[0], P29[1], P29[2] + 0.08 * DIR29[1]]]]);
const L13 = track([[1269, [0.6, Y + 0.95, -1.05]], [1300, [0.4, Y + 0.9, -1.0]], [1316, [-2.0, Y + 1.05, -0.85]], [1335, [-3.3, Y + 1.0, -0.8]], [1358, [-0.85, Y + 1.25, -2.3]], [1372, [-0.7, Y + 1.8, -2.5]], [1376, [-0.7, Y + 1.82, -2.5]],
  [1398, L29], [1419, L29]]);
const up13b = (f: number) => 0.45 * ss(f, 1296, 1305) * (1 - ss(f, 1322, 1332)) + 0.32 * ss(f, 1388, 1396); // fix edges r1: the aim a little higher, his head clear of the top band (1304-1322, 1394-1418)
const camT13: Key[] = [cut(1269, (f) => { const l = L13(f); return { pos: PT13(f), look: [l[0], l[1] + up13b(f), l[2]] as V3, fov: BAND.fov, roll: 0 }; })];

// ---- section 1420-1899 (PLAN rows 30-40, r1, 2026-11-21) ----
/** a square-on section framing: H metres of the plane z = zr fill the frame height, its centre at (cx, cy); the look point sits
 *  at 42 % from the top (world.ts FRAME_UP), so it is 0.08 H over the centre; fov 24 = the long section lens */
type SecF = { cx: number; cy: number; H: number; zr: number; fov: number };
const secShot = (F: SecF): Shot => { const ly = F.cy + 0.08 * F.H; return { pos: [F.cx, ly, F.zr + F.H / (2 * Math.tan((F.fov * Math.PI) / 360))], look: [F.cx, ly, F.zr], fov: F.fov, roll: 0 }; };
/** A -> B at share u, zooming about the subject P: its screen offset (P - centre) / H runs linearly, H in log space (an even zoom) */
const secMix = (A: SecF, B: SecF, u: number, P: [number, number]): SecF => { const H = Math.exp(lerp(Math.log(A.H), Math.log(B.H), u));
  const ox = lerp((P[0] - A.cx) / A.H, (P[0] - B.cx) / B.H, u), oy = lerp((P[1] - A.cy) / A.H, (P[1] - B.cy) / B.H, u);
  return { cx: P[0] - ox * H, cy: P[1] - oy * H, H, zr: lerp(A.zr, B.zr, u), fov: lerp(A.fov, B.fov, u) }; };
const creepS = (F: SecF, f0: number, f: number, rate = 0.0015): SecF => ({ ...F, H: F.H * Math.exp(-rate * Math.max(0, f - f0)) });
// T14 = row 30: hard cut into the section square-on on him on the 4th barrel in the bulb's pool, the lens pulls straight back
// (fov 50 -> 24) till the whole 100 ft shaft stands in the frame, him a dot at the bottom-left, the lawn at the top (1420-1462) > creep
const P30: [number, number] = [SEAT4[0], Y + 0.75];
export const S30A: SecF = { cx: SEAT4[0], cy: Y + 0.95, H: 4.2, zr: SEAT4[2], fov: 50 }, S30B: SecF = { cx: -2.0, cy: -14.2, H: 34.5, zr: 0, fov: 50 };
const camT14: Key[] = [cut(1420, (f) => secShot(f < 1462 ? secMix(S30A, S30B, ramp(f, 1420, 1462, 12), P30) : creepS(S30B, 1462, f)))];
// T15 = rows 31-33, one take: hard cut out of the cutaway onto a low orbit round him on the barrel, az 10 -> -30 el 6 full (1467-1500;
// mirrored from the plan's -30 -> 10 so it ends on the gooning-room side) > punch on "crazy" (1500-1513) > he dashes to the room
// spot, the lens backs off + turns onto the plank front, az -10 el 4 (1514-1540) > creep through the sign + the door
export const SEAT_S = subj(SEAT4, 1.45), DOOR_S = subj([-8.55, Y, GROOM.zf], 1.8);
const O31b = frameOn(SEAT_S, -10, 12, "full"), O32: Orb = { ...frameOn(DOOR_S, 5, 4, 0.4), P: [-8.55, Y + 1.75, GROOM.zf] };
const p31 = punch(O31b, 1500, 1501, 12);
const camT15: Key[] = [cut(1467, (f) => { if (f <= 1500) return orbitMove(SEAT_S, 25, -10, 12, 1467, 1500, "full")(f);
  const pb = p31(Math.min(f, 1513)); if (f <= 1513) return pb;
  const A: Orb = { ...O31b, r: Math.hypot(...sub3(pb.pos, O31b.P)) }; return glideO(A, O32, 1514, 1540, 0.0015)(f); })];
// T16 = rows 34-36, one take: the dissolve lands on a ground lens 0.3 m on the lawn by the hatch + the smoking exhaust stub, looking
// up south (lens shift, no tilt): the bomb's glint falls, bursts on "goes off" (1568): the fireball over the hatch, the white ring
// spreading > creep > crane up + back (1606-1645): the lawn + the hatch low, the cloud rising, the dashed 1,900 FT measure > creep
// fix burst r1: the lens 8.4 m back from the hatch (small + whole; further back the war room's east wall fills the right edge), the
// ground in the frame foot; the crane rises to 5 m + backs off,
// swings the burst right of centre (the measure on it, its label on the clear sky left of the cloud)
// round 3: the crane ends 2.5 m up, the ray to the burst passing just left of the hatch (the measure lands on the lawn by it)
export const G34: V3 = [-1.5, 0.35, -9.0], E36: V3 = [-1.5, 2.5, -13.0], AIM34 = 26, AIM36 = 39;
const lookAt = (pos: V3, tanL: number, D = 40, ax = BURST[0]): V3 => { const dx = ax - pos[0], dz = BURST[2] - pos[2], h = Math.hypot(dx, dz); return [pos[0] + (dx / h) * D, pos[1] + tanL * D, pos[2] + (dz / h) * D]; };
const camT16: Key[] = [cut(1555, (f) => { const u = ez((f - 1606) / 39), pos0 = L3(G34, E36, u), tl = lerp(0.36, 0.12, u);
  const k = f < 1606 ? Math.exp(-0.0008 * Math.max(0, f - 1555)) : Math.exp(-0.0012 * Math.max(0, f - 1645)), look = lookAt(pos0, tl, 40, lerp(AIM34, AIM36, u)); return { pos: L3(look, pos0, k) as V3, look, fov: BAND.fov, roll: 0 }; })];
// T17 = rows 37-38, one take: the dissolve lands on a macro of the bean-tin column on the tower (the bulb swinging, the gooning room's
// curtain + sign behind the tins) > creep > the pull-back: the lens backs off the tins, turns + rides out through the cut face, the
// fov 52 -> 24, onto the full section with its labels (1720-1785) > creep (the dissolve 1789-1797)
export const TINS: V3 = [TOWER2[0], Y + 1.5, TOWER2[2]];
// the macro = a square-on framing of the tower top swung 20 deg round it (h 1.8, k 0.6: 3.0 m tall), so the pull-back is one zoom about the tins
const S37: SecF = { cx: TINS[0], cy: TINS[1] - 0.08 * 3.0, H: 3.0, zr: TINS[2], fov: BAND.fov };
const swing = (s: Shot, az: number): Shot => { const a = (az * Math.PI) / 180, dz = s.pos[2] - s.look[2]; return { ...s, pos: [s.look[0] + dz * Math.sin(a), s.pos[1], s.look[2] + dz * Math.cos(a)] }; };
const M37 = (f: number): Shot => swing(secShot(creepS(S37, 1665, f, 0.0012)), 20);
export const S38: SecF = { cx: -2.6, cy: -14.6, H: 35.0, zr: 0, fov: 50 };
// fix end r1: the full section ends taller + lower (S38N: the lawn line ~1.2 m under the top band, the chamber floor 1.4 m over the
// frame foot) and, from 1731 on, the frame slides left early so the GOONING ROOM sign is never cut (row 37's frames <= 1730 unchanged)
export const S38N: SecF = { cx: -2.6, cy: -13.66, H: 38.0, zr: 0, fov: 50 };
const mixF = (A: SecF, B: SecF, k: number): SecF => ({ cx: lerp(A.cx, B.cx, k), cy: lerp(A.cy, B.cy, k), H: Math.exp(lerp(Math.log(A.H), Math.log(B.H), k)), zr: lerp(A.zr, B.zr, k), fov: lerp(A.fov, B.fov, k) });
const pull38 = (f: number): Shot => { const u = ramp(f, 1720, 1785, 18), F = secMix(creepS(S37, 1665, 1720, 0.0012), f <= 1730 ? S38 : mixF(S38, S38N, ss(f, 1730, 1770)), u, [TINS[0], TINS[1]]);
  const sl = F.H * (9 / 16) * ss(f, 1721, 1731) * (0.3 * (1 - ss(f, 1752, 1775)) + 0.1 * (1 - ss(f, 1731, 1745))); /* fix edges r1: slid before the cut, so the sign is whole on 1731 */ return swing(secShot({ ...F, cx: F.cx - sl }), 20 * (1 - ss(u, 0, 0.55))); };
const camT17: Key[] = [cut(1665, (f) => (f < 1720 ? M37(f) : f < 1785 ? pull38(f) : secShot(creepS(S38N, 1785, f))))];
// T18 = rows 39-40, one take: the dissolve at the full framing (1789-1797) > the lens rises + closes onto the 1944 bunker, the lawn +
// the exit tower above it (1797-1824) > creep > push in square-on through the cut face onto him on the sofa (1836-1866) > creep >
// on "end of the war" back + up through the concrete to the quiet lawn + the cone tower, him small below (1868-1893) > creep
export const S39: SecF = { cx: -3.35, cy: -4.2, H: 25.4, zr: 0, fov: 50 }, S40A: SecF = { cx: -8.0, cy: -11.1, H: 4.0, zr: -2.6, fov: 50 }, S40B: SecF = { cx: -4.8, cy: -3.0, H: 22, zr: 0, fov: 50 };
const P40: [number, number] = [-7.6, -11.35];
// fix end r1: row 39 = a tighter 3/4 view swung 22 deg (the 1944 study + the exit blockhouse + cone tower over it, the first bunker's
// hatch at the right), not the full section again; row 40 pushes in square-on as before, then (1868-1887) the lens backs off and rises
// out over the lawn into a 3D exterior (lawn, hatch, blockhouse, cone tower, the Chancellery behind) and holds it (1887-1899)
export const S39N: SecF = { cx: -4.3, cy: -3.1, H: 25.6, zr: 0, fov: 50 }; const AZ39 = -15;
export const END_POS: V3 = [0.8, 4.8, 20.5], END_LOOK: V3 = [-1.1, 4.0, -3.5];
const rise40 = (f: number): Shot => { const a = secShot(creepS(S40A, 1866, 1868, 0.001)), r = ss(f, 1869, 1886) ** 1.5; // the look climbs late, once the lens is well back (picture speed)
  const look: V3 = [lerp(a.look[0], END_LOOK[0], r), lerp(a.look[1], END_LOOK[1], r), lerp(a.look[2], END_LOOK[2], r)];
  const D0 = Math.log(a.pos[2] - a.look[2]), D = Math.exp(lerp(D0, Math.log(END_POS[2] - END_LOOK[2]), ss(f, 1868, 1880)));
  const fov = 50 + 22 * ss(f, 1869, 1877) * (1 - ss(f, 1879, 1887)); // the lens widens through the climb and settles back to 50 (the lens never passes z 20.5: past it a dark mesh fills the frame)
  const pos: V3 = [lerp(a.pos[0], END_POS[0], r), lerp(a.pos[1], END_POS[1], r), look[2] + D];
  return { pos: L3(look, pos, Math.exp(-0.0008 * Math.max(0, f - 1887))) as V3, look, fov, roll: 0 }; };
const camT18: Key[] = [cut(1785, (f) => { if (f < 1797) return secShot(creepS(S38N, 1785, f));
  if (f < 1836) { const u = ramp(f, 1797, 1824, 8); return swing(secShot(creepS(mixF(creepS(S38N, 1785, 1797), S39N, u), 1824, f)), AZ39 * u); }
  const s39 = creepS(S39N, 1824, 1836); if (f < 1868) { const u = ramp(f, 1836, 1866, 9); return swing(secShot(creepS(secMix(s39, S40A, u, P40), 1866, f, 0.001)), AZ39 * (1 - u)); }
  return rise40(f); })];
void S39; void S40B;

export const CAMS: Record<number, Key[]> = { 1: camA12, 2: camA12, 3: camA12, 4: camA12, 5: camA12, 6: camA12, 7: camLab, 8: camLab, 9: camWar, 10: camWar, 11: camT4, 12: camT4, 13: camT4, 14: camT5, 15: camT5, 16: camT5,
  17: cam17n, 18: cam18n, 19: camT8, 20: camT8, 21: cam21n,
  22: camT10, 23: camT10, 24: camT10, 25: camT10, 26: camT11, 27: camT12, 28: camT13, 29: camT13, 30: camT14, 31: camT15, 32: camT15, 33: camT15, 34: camT16, 35: camT16, 36: camT16, 37: camT17, 38: camT17, 39: camT18, 40: camT18 };
void cam26; void cam27; void cam28; void cam29; void cam30; void cam31; void cam32;
void cam12; void cam13; void cam14; void cam15; void cam16; void cam17; void cam18; void cam19; void cam20; void cam21; void cam23; void cam24;
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const WHIPS: [number, number][] = [];
/** impact kicks [s, gain]: the miniature blast (72), the slab slams on (140), the bomb icon (325), the hit (508), the blast (523-537),
 *  the door (869), the burst (1568), the shock wave (1620) */
export const KICKS: [number, number][] = [[61 / FPS, 1.0], [134 / FPS, 2.5], [171 / FPS, 1.4], [191 / FPS, 1.0], [325 / FPS, 2], [HIT8 / FPS, 4], [523 / FPS, 4], [530 / FPS, 3], [537 / FPS, 2], [869 / FPS, 2.5], [1201 / FPS, 2], [1169 / FPS, 0.7], [BURST_F / FPS, 3], [1620 / FPS, 3]];
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = { 17: [760, 773, 1], 19: [818, 828, 1], 23: [1057, 1066, 1] }; // the flight into the smoke column, the dive down the shaft
// hook A: no lens blur (a real plane over a real city is deep focus; a blurred background reads as a tabletop)
export const DOF: Dof[] = [...SHOTS.filter((s) => s.id !== 29).map((s) => ({ id: s.id, f: s.a, cInf: 0 })), { id: 29, f: 1334, cInf: 0 }, rackFocus(29, 1398, 1405, CAN29, [H29[0], Y + 1.45, H29[2]])];
export const FOREGROUND: Fg[] = [];

const TL0 = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF, xfade: 8 });
for (const k of Object.keys(TL0.XFADE)) if (![7, 9, 11, 19, 22, 34, 37, 39].includes(Number(k))) TL0.XFADE[Number(k)] = 0; // dissolves (PLAN joins): 6 > 7 (193-201), 8 > 9 (295-303), 10 > 11 (357-365, user r2), 30 > 31
export const TL = TL0;
export const { shotOf, camAt } = TL;
export const memAt = (_id: number, _f: number) => 0;
/** camcheck UNDER: the lowest floor each take stands on */
/** hook A re-cut: takes 2 + 101 run the old take 1's code (war room), 102 the old take 2's (backyard) */
export const oldId = (id: number) => (id === 2 || id === 3 ? 1 : id >= 4 && id <= 6 ? 2 : id === 7 || id === 8 ? 3 : id === 9 || id === 10 ? 5 : id >= 11 && id <= 16 ? id - 5 : id === 226 ? 126 : id >= 17 && id <= 40 ? id + 100 : id >= 418 && id <= 432 ? id - 400 : id);
export const floorOf = (id0: number) => { const id = oldId(id0); if (id >= 130 && id <= 140) return id >= 134 && id <= 136 ? 0 : id >= 139 ? -12 : Y; if (id0 >= 4 && id0 <= 6) return -20; if (id >= 117 && id <= 121) return id === 119 || id === 120 ? Y : 0; if (id >= 122 && id <= 129) return Y; /* r7: rows 4-6 go down the 20 m hatch shaft */ return ([1, 3, 4, 5, 8, 12, 13, 16, 17, 19, 28, 29].includes(id) ? (id === 3 || id === 4 ? LB[1] : 0) : id === 2 || id === 6 || id === 7 || id === 9 ? VB.y0 : id === 10 ? VB.y0 - 0.85 : id >= 31 ? -12 : Y); };
/** the exhaust pipe from the generator up the shaft, along the old bunker's ceiling, up through the slab to its stub */
// section 1002-1419: the generator stands at his shaft's foot (GEN_L, row 26), so the pipe runs straight up the shaft's corner
export const EXHAUST_PTS: V3[] = [[GEN_L[0] + 0.3, Y + 1.1, GEN_L[2] - 0.2], [2.95, Y + 1.5, -2.05], [2.95, VB.y1 - 0.25, -2.05], [STUB[0], VB.y1 - 0.25, -2.05], [STUB[0], VB.y1 - 0.25, STUB[2]], [STUB[0], 0.55, STUB[2]]];
void VB_STAND; void D; void FILTER; void CH; void rTower; void ss; void TABLE; void lead; void VB_MIDDLE; void lab;
export type { Size };
