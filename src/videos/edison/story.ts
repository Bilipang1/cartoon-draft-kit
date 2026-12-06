// Edison vs Tesla: the timeline (storyboard v2, approved 2026-11-12). Built take by take; TOTAL grows as takes are added.
// Take A (f0-148), one continuous take in the chamber, the user's four moves (storyboard v2 card A, literally):
//  (1) f0-22  ZOOM OUT: waist-up on Tesla (2.6 m, slightly low) at the chair's left side, cable in hand, dollies back and up
//             to a 3/4 wide of the room (chair, coil, Edison small at the board) — the interruption
//  (2) f22-90 MOVE IN, plug by plug: dives low (0.6 m) to the chair's side socket for the plug-in @31, then trucks along the
//             floor beside the cable as he walks it to the coil, landing on the coil terminal for the second plug-in @86
//  (3) f90-114 ZOOM OUT for the evil scene: a fast pull up and back to a high 3/4 (3.6 m, ~40 deg down, under the ceiling)
//  (4) f114-148 ZOOM IN: descends to a front 3/4 knee-up as he sits @122 and starts gooning @136; slow creep after
// Take B (f148-375, storyboard v2 card B, the same continuous take; rework after the user's notes 2026-11-12: wider, faster,
// a new picture every ~1-1.5 s, decluttered staging):
//  (5) @148 turns RIGHT in one quick leg onto Edison 3/4 at the board (~168), creeps, then drops to a low lens on the yell
//  (6) @204 "chair": follows his point across the room, landing on a side 3/4 of Tesla ~226
//  (7) @240 a quick ~30 deg arc + a flip kick on the zap ("kills"), creep through the freeze
//  (8) @269 a low orbit across his front as he goons on, then a crane up to a high 3/4 on "He just says"
//  (9) @342 round his right shoulder so he turns his back on Edison (soft, at the board behind him)
import { FPS, V3 } from "../../engine/math";
import { timeline, knotPath, Key, ShotDef, Dof } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { CHAIR, SQ_SUN } from "./set";
import { SQ, SHOP_CHAIR } from "./square";
import { C_KEYS } from "./takeC";
import { D_KEYS, FLOW_KEYS, AIR_KEYS } from "./takeD";
import { E_KEYS } from "./takeE";
import { F_KEYS, rollF, HALF_AT } from "./takeF";
import { G_KEYS } from "./takeG";
import { H_KEYS, H_DOF, KICK, HIT } from "./takeH";
import { I_KEYS, ARC } from "./takeI";
import { J_KEYS, J_FLY } from "./takeJ";
import { K_KEYS } from "./takeK";
import { L_KEYS } from "./takeL";
import { SLAM_UP } from "./takeF";
export { FPS };
export type { V3 };

export const TOTAL = 1980; // takes F-L blocked 2026-11-13 overnight: the whole short (VO ends 1967)
const SUN: V3 = [-0.62, 0.62, 0.48]; // through the yard windows (the left wall), as in the world tour
/** take E: the death house's sun, from the south behind the diving lens, in through his cell's back window */
const DH_SUN: V3 = [0.45, 0.8, -0.4]; // r3: el ~53 (at ~37 the yard wall threw a big flat blue slab over the yard)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 375, light: "interior", place: "plain", sunW: SUN },
  { id: 2, a: 375, b: 537, light: "day", place: "town", sunW: SQ_SUN },   // take C: the town square (8 f place + time dissolve in); runs on to the whip (note 18)
  { id: 3, a: 537, b: 605, light: "interior", place: "plain", sunW: SUN }, // note 19: a WHIP from the workshop straight onto the banker (no dissolve); take D
  // take D r4: the imagined man (memory look, plug.memAt) -> the current leaves the chair -> out of the window
  { id: 4, a: 605, b: 658, light: "interior", place: "plain", sunW: SUN },
  // outside the window, night (dissolve centred @654, the lens just out); the square + hall hidden under the city
  { id: 5, a: 658, b: 685, light: "night", place: "plain", hide: ["edSquare", "edHall"] },
  // take E r2: the dive goes on FORWARD and dissolves @685 into day over the death house (a separate place, deathrow.ts)...
  { id: 6, a: 685, b: 705, light: "day", place: "plain", sunW: DH_SUN },
  // ...and through the barred back window of his cell @705 (the interior light dissolves in at the pane)
  { id: 7, a: 705, b: 822, light: "interior", place: "plain", sunW: DH_SUN },
  // take F: the 7 f dissolve (a place change) from the convict back to Edison at the board; F, G, H and I are ONE continuous
  // take in the chamber (rework 2026-11-13, notes 1-2: no cut or dissolve to the death house; the convict sits by the wall)
  { id: 8, a: 822, b: 1409, light: "interior", place: "plain", sunW: SUN },
  // take J: out of the white blaze into the lecture hall (Tesla's stage dressing only)
  { id: 11, a: 1409, b: 1670, light: "interior", place: "plain", sunW: SUN, hide: ["stageEdison"] },
  // take K: the modern room at night
  { id: 12, a: 1670, b: 1798, light: "nightin", place: "plain" },
  // take L: the chamber again (one continuous shot to the end)
  { id: 13, a: 1798, b: TOTAL, light: "interior", place: "plain", sunW: SUN },
];
/** shot 3 = take C's lens carried by the chair-to-chair transform: the workshop chair faces -x, the chamber chair +z, so each
 *  point is turned +90 deg about the workshop chair, then moved onto the chamber chair; the chair stays locked on screen */
const SC_W: V3 = [SQ[0] + SHOP_CHAIR[0], 0, SQ[2] + SHOP_CHAIR[2]];
const toChamber = (p: V3): V3 => { const x = p[0] - SC_W[0], z = p[2] - SC_W[2]; return [CHAIR[0] + z, p[1], CHAIR[2] - x]; };
// take C's matched keys up to the dissolve, then take D's (one path for shots 3 + 4: the night dissolve keeps the lens moving)
const C_MATCH = C_KEYS.filter((k) => k.f <= 520).map((k) => ({ ...k, pos: toChamber(k.pos), look: toChamber(k.look) }));
// take E r2: the night aerial dives on forward through the dissolve (692); the death house has its own path (shots 6-7)
void C_MATCH; // notes 18-19: shot 3 no longer matches C's chair (the whip cut replaced the match dissolve)
// user 2026-11-13 (after note 20): "i need the previous version ... the trajectory of the camera should follow the same line":
// the lens flies the r6 line out of the window to the aerial again; only the travelling light along it is gone (flow.ts)
const CD = knotPath(D_KEYS), FLOW = knotPath(FLOW_KEYS), DHP = knotPath(E_KEYS);
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: knotPath([
    K(-8, [-1.9, 1.02, -1.75], [-0.88, 1.32, -3.81], 43),
    K(0, [-2.05, 1.05, -1.45], [-0.88, 1.32, -3.81], 44),     // (1) waist-up on Tesla (2.6 m, long lens), front 3/4, lens a little under his eyes
    K(14, [-2.62, 2.25, -0.33], [-0.88, 1.05, -3.81], 58),     //     ZOOM OUT straight back + up along his line, Tesla kept centred (user 2026-11-12)
    K(26, [-1.05, 0.6, -0.85], [-0.66, 1.36, -3.72], 54),        // (2) low (0.6 m) on the chair's socket, landed before the pull-back (25) + plug-in @31
    K(40, [-1.45, 0.62, -0.98], [-0.5, 1.34, -3.8], 54),         //     creep while the plug seats and the sparks die
    K(60, [-2.95, 0.65, -3.7], [0.2, 1.2, -3.95], 54),         //     trucking along the floor beside the cable as he walks it round
    K(86, [-2.5, 0.65, -3.9], [0.78, 0.9, -3.95], 50),      //     on the coil terminal: plug-in @86
    K(106, [-2.6, 3.6, -0.65], [0.42, 0.75, -3.35], 56),         // (3) high 3/4, ~40 deg down: chair, floor veins, his walk round the right
    K(128, [-1.4, 1.15, -0.95], [0, 0.92, -3.12], 50),         // (4) front 3/4 knee-up as he sits @122
    K(144, [-1.35, 1.14, -1.035], [0, 0.92, -3.12], 50),     //     slow creep while he starts gooning (take A's approved line)
    K(148, [-1.338, 1.138, -1.056], [0, 0.92, -3.12], 50),
    K(160, [-0.9, 2.45, -0.15], [1.6, 1.55, -2.1], 51),       // (5) @148 the turn RIGHT onto Edison (one quick leg), passing high over the witness
    K(172, [0.8, 1.55, -0.15], [3.75, 1.3, -1.45], 52),          //     Edison 3/4 from his front-right, the whole board + lever: he goes red @165
    K(186, [1.0, 1.5, -0.22], [3.75, 1.32, -1.45], 51),      //     creeping in on the steam
    K(199, [1.41, 0.55, -0.1], [3.75, 1.45, -1.5], 50),       //     "Get off my chair": drops to a low lens as he leans in and yells
    K(211, [-0.6, 1.5, -0.35], [0.6, 1.1, -2.9], 50),           // (6) @204 "chair": follows his point across the room to the chair (the take's one whip, blur 208)
    K(223, [-2.74, 1.45, -1.69], [0.05, 0.98, -3.0], 48),      //     landing on a side 3/4 of Tesla from his right, ~3 m out
    K(240, [-2.78, 1.44, -1.76], [0.05, 0.98, -3.0], 48),      //     creep into the zap
    K(250, [-1.59, 1.35, -0.6], [0.03, 1.0, -3.0], 48),        // (7) quick ~30 deg arc toward his front on the zap ("kills") + the kick
    K(266, [-1.5, 1.3, -0.52], [0.03, 0.98, -3.0], 48),        //     creep through the freeze
    K(286, [-1.4, 0.95, -0.6], [0.0, 1.0, -3.0], 50),        //     (verifier r1: a wider sweep, it read as a hold)        // (8) "Tesla doesn't even stop": a low orbit across his front while he goons on
    K(304, [-0.1, 0.65, -0.15], [0.0, 1.0, -3.0], 50),         //     (low front 3/4, 0.7 m)
    K(326, [-2.6, 3.1, -1.5], [0.2, 0.9, -3.1], 52),           //     "gooning. He just says": cranes up to a high 3/4 (~40 deg down)
    K(350, [-2.84, 1.6, -3.39], [0.7, 1.15, -2.72], 50),       // (9) @342 round his right shoulder: he turns away, Edison soft at the board behind him
    K(380, [-2.8, 1.59, -3.33], [0.7, 1.15, -2.72], 49),       //     creep to the end of the take
  ]) }],
  2: [{ f: 364, s: knotPath(C_KEYS) }],
  3: [{ f: 364, s: CD }],
  4: [{ f: 364, s: FLOW }],
  5: [{ f: 364, s: knotPath(AIR_KEYS) }], // retime 2026-11-13: its own slow aerial (was the window flight)
  6: [{ f: 680, s: DHP }],
  7: [{ f: 680, s: DHP }],
  // take F + G (chamber): the anime yank with its roll shake, the ride along the wires, Tesla + the bulb, the two-shot
  8: [{ f: 800, s: ((p) => (f: number) => ({ ...p(f), roll: (rollF(f) * Math.PI) / 180 }))(knotPath([...F_KEYS, ...G_KEYS, ...H_KEYS, ...I_KEYS])) }],
  11: [{ f: 1400, s: knotPath(J_KEYS) }],
  12: [{ f: 1660, s: knotPath(K_KEYS) }],
  13: [{ f: 1788, s: knotPath(L_KEYS) }],
};
export const WHIP_CUTS: Record<number, [number, number]> = { 3: [2, 537] }; // note 19: the workshop whips straight onto the banker
// take B (6): following Edison's point to the chair, the one whip of the take; take D: the turn onto the banker (its one whip)
export const WHIPS: [number, number][] = [[208, 48], [537, 48], [1840, 34]]; // + L: the zoom onto his fly (note 15: motion blur hides the zipper coming in) // take I's whip off the lever is now a zoom out (note 5)
export const KICKS: [number, number][] = [[220 / FPS, 0.2], [240 / FPS, 0.85], [558 / FPS, 0.45], [610 / FPS, 0.6], [HALF_AT / FPS, 1.1], [KICK / FPS, 0.35], [HIT / FPS, 0.55], [SLAM_UP / FPS, 0.9], [ARC / FPS, 0.5]]; // + F: the anime yank; H: the kick, the wall, the slam; I: the arc // + take D: the contract slam, the imagined zap // Edison's stomp (heard, the lens is on the move), the zap
export const YAW: Record<number, number> = {};
// take E r2: forward-dive streaks only while the lens approaches the death house window (ref 13 flight)
export const FLY_WIN: Record<number, [number, number, number]> = { 6: [682, 705, 1.2], 7: [701, 705, 1.2], 11: J_FLY }; // + J: the flight down the hall
// light blur on people (cInf <= 2), none on the wide and the high 3/4
export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 1.5 }, { id: 1, f: 6, dur: 8, cInf: 0 }, { id: 1, f: 18, dur: 8, cInf: 1.5 },
  { id: 1, f: 92, dur: 8, cInf: 0 }, { id: 1, f: 114, dur: 10, cInf: 1.5 },
  { id: 1, f: 150, dur: 10, cInf: 0 }, { id: 1, f: 166, dur: 6, cInf: 1.2 }, { id: 1, f: 204, dur: 8, cInf: 0 }, { id: 1, f: 222, dur: 8, cInf: 1.5 },
  { id: 1, f: 270, dur: 8, cInf: 1 }, { id: 1, f: 306, dur: 10, cInf: 0 }, { id: 1, f: 336, dur: 12, cInf: 2 },
  // take C: sharp on the ground lens + crane, light on the waist-up and the reveal, sharp through the arc, light in the workshop
  { id: 2, f: 364, cInf: 0 }, { id: 2, f: 414, dur: 8, cInf: 1.2 }, { id: 2, f: 466, dur: 6, cInf: 0 }, { id: 2, f: 496, dur: 8, cInf: 1.2 },
  { id: 3, f: 364, cInf: 1.2 }, { id: 3, f: 531, dur: 6, cInf: 0 }, { id: 3, f: 543, dur: 6, cInf: 1.2 }, { id: 3, f: 555, dur: 3, cInf: 1.8 },
  { id: 3, f: 586, dur: 8, cInf: 1.5 },
  { id: 4, f: 364, cInf: 1.2 }, { id: 4, f: 634, dur: 6, cInf: 0.6 }, { id: 4, f: 646, dur: 4, cInf: 0 }, { id: 5, f: 364, cInf: 0 },
  { id: 6, f: 680, cInf: 0 }, { id: 7, f: 680, cInf: 0 }, { id: 7, f: 708, dur: 5, cInf: 1.0 }, { id: 7, f: 766, dur: 8, cInf: 1.2 }, { id: 7, f: 786, dur: 12, cInf: 0.8 },
  // take F: light on Edison, sharp on the wire ride, light on Tesla; G: light on the two-shot + the cell
  { id: 8, f: 800, cInf: 1.0 }, { id: 8, f: 868, dur: 8, cInf: 0 }, { id: 8, f: 912, dur: 10, cInf: 1.2 }, { id: 8, f: 996, dur: 14, cInf: 0.8 },
  ...H_DOF.map((d) => ({ id: 8, ...d })), { id: 8, f: 1290, dur: 10, cInf: 0 }, { id: 8, f: 1334, dur: 6, cInf: 0.8 }, { id: 8, f: 1378, dur: 6, cInf: 1.4 },
  { id: 11, f: 1400, cInf: 0 }, { id: 11, f: 1456, dur: 10, cInf: 0.8 }, { id: 11, f: 1600, dur: 20, cInf: 1.4 },
  { id: 12, f: 1660, cInf: 2.2 }, { id: 12, f: 1760, dur: 14, cInf: 1.2 },
  { id: 13, f: 1788, cInf: 1.0 }, { id: 13, f: 1842, dur: 6, cInf: 2.0 }, { id: 13, f: 1866, dur: 8, cInf: 0.9 }, { id: 13, f: 1912, dur: 6, cInf: 0.6 },
];
export const FOREGROUND: Fg[] = [];

export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { shotOf, camAt } = TL;
