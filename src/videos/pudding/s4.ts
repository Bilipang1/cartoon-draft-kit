// Pudding s4 (2026-11-11): "until his garage" -> the end (f912-1888), on the user's notes after s3c (frames: out/pudding/PLAN_s4.md).
// - garage: he heaves the roll-up door up, the cases fill it to the rafters, a carton falls, the lens turns round to his car on the street
// - nbr: the two whisperers side by side behind a picket fence, their house front flat behind (ref 08 framing)
// - drive: dissolve inside the truck-right move onto him stocking up more cartons; the move carries on to a DIFFERENT neighbour in the
//   next yard who yells his line; then a pull back to an aerial, and the sky goes day -> night on the same lens (16 f dissolve)
// - mgrcar: down onto the manager's white car rolling slowly, it brakes to a stop by the house; the lens rides alongside
// - inside: cut to his face through the side glass with the lit open garage beyond him; the lens rises over the car and flies into the
//   garage (one smooth take), down onto a real 3D label peel, up over the 12,000 cups, onto the packer, onto the deal cup in his hands
// - mail: one continuous take at his curb mailbox: ten labels stack, envelope, box, flag, time-lapse, the 1,000-miles letter
// - tickets: an airline courier hands him free tickets at his door; the lens goes from the side of the fan to above it
// - airport: he walks in with his suitcase, the lens rounds to his side profile; plane: his window seat, pull back to the plane flying
import * as THREE from "three";
import type { View, Shot } from "./World";
import { NIGHT_OUT, STORE_LIGHT } from "./World";
import type { LightPreset } from "../../engine/lights";
import { GUY, MANAGER, NEIGHBOR_W, NEIGHBOR_M, DRIVER, volunteer, Outfit, ArmPose, LIMB } from "./toon";
import type { Pen } from "./toon";
import { makeDriveCar } from "./drive";
import { NOINK } from "../../engine/ink";
import { twoTone } from "../../engine/shade";
import { put, putSide, gait, turnTo, clamp01, lerp, toCard, take, Stage, CamInfo, FPS } from "./cast";
import type { FxPlace } from "./cast";
import { fittedCopy, Env, carEnv, reflectify } from "./env";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { XYZ, ss, L3, A, mir, mixA, REST_L, REST_R } from "./hook";
import { SHRUG_L, SHRUG, WHISPER_R, WHISPER_L, CUPM, mix2 } from "../../engine/arms";
import { visemeAt } from "./mouth";
import { keys } from "./story";
import { DYN, makeTicketFan, townMat } from "./town";

type V2 = [number, number];
type Cam = { p: XYZ; l: XYZ; fov: number };
type C3 = [number, number, number];
export type S4Take = { id: string; a: number; b: number; x: number; view: Omit<View, "pos" | "look" | "fov">; cam: (f: number) => Cam;
  stage: (f: number, cam: CamInfo, out: Stage) => void; vset?: (f: number) => Partial<View>; plane?: (f: number) => { at: XYZ; rot: XYZ }; css?: string };

const G = 9.8 / (FPS * FPS);
const dirTo = (a: XYZ | V2, b: XYZ | V2): V2 => { const ax = a[0], az = a.length === 3 ? a[2] : a[1], bx = b[0], bz = b.length === 3 ? (b as XYZ)[2] : b[1]; const dx = bx - ax, dz = bz - az, m = Math.hypot(dx, dz) || 1; return [dx / m, dz / m]; };
const nrm = (v: V2): V2 => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
const rightOf = (d: V2): XYZ => [-d[1], 0, d[0]];
const add = (a: XYZ, b: XYZ, k = 1): XYZ => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const camK = (K: [number, XYZ, XYZ, number][]) => keys(K.map(([f, p, l, fov]) => ({ f, p, l, fov })));
/** timed waypoints [f, x, y, z], eased per leg (walks start and stop) */
const way = (P: [number, number, number, number][]) => (f: number): XYZ => {
  if (f <= P[0][0]) return [P[0][1], P[0][2], P[0][3]];
  for (let i = 0; i < P.length - 1; i++) if (f <= P[i + 1][0]) { const u = ss((f - P[i][0]) / (P[i + 1][0] - P[i][0])); return [lerp(P[i][1], P[i + 1][1], u), lerp(P[i][2], P[i + 1][2], u), lerp(P[i][3], P[i + 1][3], u)]; }
  const l = P[P.length - 1]; return [l[1], l[2], l[3]];
};
/** cumulative ground distance of a path, for gait() */
const distFn = (p: (f: number) => XYZ, f0: number, f1: number) => {
  const d = [0]; for (let f = f0 + 1; f <= f1; f++) { const a = p(f - 1), b = p(f); d.push(d[d.length - 1] + Math.hypot(b[0] - a[0], b[2] - a[2])); }
  return (g: number) => d[Math.max(0, Math.min(d.length - 1, Math.round(g - f0)))];
};
/** verifier r1 (s4 rest): toCard drops depth, so a prop in front of the card drew the hand above it under a raised lens (tickets, packer
 *  cup): the point is first slid along the lens ray onto the card's plane (vertical, facing the lens), where the eye sees it */
const onCard = (cam: CamInfo, me: XYZ, w: XYZ): XYZ => {
  const c = cam.pos, fx = me[0] - c.x, fz = me[2] - c.z, m = Math.hypot(fx, fz) || 1, nx = fx / m, nz = fz / m;
  const dw = (w[0] - c.x) * nx + (w[2] - c.z) * nz, dp = fx * nx + fz * nz;
  if (dw < 0.05) return w;
  const t = dp / dw; return [c.x + t * (w[0] - c.x), c.y + t * (w[1] - c.y), c.z + t * (w[2] - c.z)];
};
const absH = (cam: CamInfo, me: XYZ, w: XYZ, hold: ArmPose["hold"] = "grab", len = 1.0): ArmPose => ({ abs: true, e: [0, 0], h: toCard(cam, me, onCard(cam, me, w)), hold, front: true, len, natural: true } as ArmPose);
const walkOpt = (D: (g: number) => number, f0: number, f: number, vNom: number, moving: boolean) => { const gt = gait(D, f0, f, "stroll", vNom, 0.2); return moving ? { mode: gt.mode, phase: gt.phase, stride: gt.stride } : { mode: "stand" as const }; };

const DAY_OUT = { shade: [0.33, 0.37, 0.47] as C3, /* r4 lighting: the sidewalk shade read heavy violet */ lift: [0.04, 0.045, 0.08] as C3, charTint: [1.0, 0.98, 0.96] as C3 } as Partial<LightPreset>;
const DAY = { light: "day" as const, sky: "day" as const, over: DAY_OUT };
const NIGHT = { light: "night" as const, sky: "night" as const, over: NIGHT_OUT };
/** r4 factory hall: the store light, a touch cooler and less glaring (skylights + cool tubes) */
const FACT_LIGHT: Partial<LightPreset> = { ...STORE_LIGHT, lit: [0.95, 0.97, 1.0] as C3 /* r5: toon-shaded hall blew out white at 1.42 */, shade: [0.3, 0.36, 0.5] as C3, lift: [0.06, 0.07, 0.1] as C3, fogNear: 40, fogFar: 220 };

// arm poses (card units)
const HIPS = { l: A([-0.48, 0.32], [-0.22, 0.6], "fist"), r: A([0.48, 0.32], [0.22, 0.6], "fist") };
const CROSS = { l: A([-0.3, 0.36], [0.16, 0.44]), r: A([0.3, 0.32], [-0.18, 0.42]) };
const LAP = { l: A([-0.24, 0.5], [-0.08, 0.86], "fist", false), r: A([0.24, 0.5], [0.08, 0.86], "fist", false) };
const TABLE = { l: A([-0.32, 0.38], [-0.1, 0.58], "grab"), r: A([0.32, 0.38], [0.14, 0.6], "grab") };
const TABLE2 = { l: A([-0.32, 0.4], [-0.18, 0.62], "grab"), r: A([0.32, 0.36], [0.22, 0.52], "grab") };
const WAVE = (f: number) => ({ l: REST_L, r: A([0.5, -0.2], [0.62 + 0.12 * Math.sin(f * 0.6), -0.62], "open") });

// =====================================================================================================================
// garage (912-998): GD = his spot at the door; the door's bottom edge rises with his hands, then rolls on overhead
// =====================================================================================================================
// garage v2 (user: "he opens the garage and sees that full of boxes, then the camera turns around to show the car parked outside,
// dynamic camera"). Hands: designed shoulder poses only (lessons: world-pinned abs hands knot the arms on reaches). The door's bottom
// edge rides his heave, the springs roll it on overhead; a carton topples off the top (so full it spills); he hops back left;
// the lens orbits round his right side into the garage mouth: him on the right third, his red car parked on the street on the left.
const GD: XYZ = [-295.3, 0.21, 0.45], GD_HOP: XYZ = [-295.55, 0.21, 1.4], GD2: XYZ = [-296.2, 0.21, 2.6], G_END: XYZ = [-293.2, 1.55, 0.6];
export const BACK0 = 962, BACK1 = 992; // he backs down the drive, staring at the garage
export const LIFT0 = 919, LIFT1 = 930, TIP = 937, FALL0 = 940, HOP0 = 941, HOP1 = 955; // he steps back from the switch on: the front card starts mid-stride
const doorBottom = (f: number) => (f < 921 ? 0 : f < 933 ? 1.7 * ss((f - 921) / 12) : 1.7 + 3.65 * ss((f - 933) / 15)); // the hands lead, the door follows
const guyG = way([[HOP0, GD[0], GD[1], GD[2]], [HOP1, GD_HOP[0], GD_HOP[1], GD_HOP[2]], [BACK0, GD_HOP[0], GD_HOP[1], GD_HOP[2]], [BACK1, GD2[0], GD2[1], GD2[2]]]);
const D_G = distFn(guyG, 930, 1000);
const BOX0: XYZ = [-295.8, 1.8, -0.42]; // beyond him from the lens: it falls beside him, never across his face // top front row inside the opening (under the 2.15 m header)
export const LAND = FALL0 + Math.round(Math.sqrt((2 * (BOX0[1] - 0.17)) / G));
const fallAt = (f: number): { at: XYZ; rot: XYZ } | null => {
  if (f < TIP) return { at: BOX0, rot: [0, 0.1, 0] };
  if (f < FALL0) { const u = (f - TIP) / (FALL0 - TIP); return { at: [BOX0[0], BOX0[1] + 0.03 * u, BOX0[2] + 0.16 * u], rot: [0.35 * u * u, 0.1, 0] }; } // slides out over the edge
  const t = f - FALL0, yG = 0.17, y = BOX0[1] - 0.5 * G * t * t, tl = (LAND - FALL0);
  if (f < LAND) return { at: [BOX0[0] - 0.004 * t, y, BOX0[2] + 0.16 + 0.03 * t], rot: [0.35 + 0.075 * t, 0.1 + 0.01 * t, 0.02 * t] };
  const k = f - LAND, hop = k < 7 ? 0.08 * Math.sin((Math.PI * k) / 7) : 0; // one thud bounce, then it lies on its side
  return { at: [BOX0[0] - 0.004 * tl, yG + hop, BOX0[2] + 0.16 + 0.03 * tl + 0.012 * Math.min(k, 7)], rot: [Math.PI / 2, 0.1 + 0.01 * tl, 0] };
};
// lens: low ground lens behind his right (0.55 m) -> rises with the door into an over-the-shoulder crane onto the case wall ->
// orbits round his right (~90 deg, him centred) into the garage mouth, looking out at the street
const camGarage = camK([
  [900, [-292.0, 0.62, 1.55], [-295.2, 1.0, 0.35], 52], [918, [-292.1, 0.68, 1.5], [-295.2, 1.05, 0.3], 52], [934, [-292.2, 1.45, 1.75], [-295.05, 1.35, 0.2], 54],
  [950, [-292.35, 2.3, 2.45], [-295.35, 1.4, 0.75], 58], [962, [-292.6, 2.05, 3.3], [-295.6, 1.3, 1.6], 54], [978, [-292.65, 1.75, 1.75], [-295.95, 1.22, 2.55], 54],
  [997, G_END, [-296.74, 1.15, 4.14], 56], [1010, [-293.7, 1.53, 1.1], [-296.64, 1.15, 4.05], 54]]); // verifier r5: a real push to the end, the look drifts onto him so he stays in
// arm poses (card units: x out from the body, y down from the shoulder, in head heights)
const GRIP = { l: A([-0.32, 0.52], [-0.18, 0.98], "grab"), r: A([0.32, 0.52], [0.18, 0.98], "grab") };
const HEAVE = { l: A([-0.36, -0.32], [-0.24, -0.92], "open"), r: A([0.36, -0.32], [0.24, -0.92], "open") };
const WOW = { l: A([-0.5, 0.18], [-0.74, -0.12], "open"), r: A([0.5, 0.18], [0.74, -0.12], "open") };
const GUARD = { l: A([-0.42, 0.05], [-0.26, -0.42], "open"), r: A([0.42, 0.05], [0.26, -0.42], "open") };
const THUMB = { l: REST_L, r: A([0.42, 0.12], [0.2, -0.3], "point") };
const garageArms = (f: number) => {
  if (f < LIFT0) return GRIP;
  if (f < LIFT1 + 2) return mix2(GRIP, HEAVE, ss((f - LIFT0) / (LIFT1 - LIFT0)));
  if (f < 938) return HEAVE;
  if (f < TIP) return mix2(HEAVE, WOW, ss((f - 938) / 6));
  if (f < 962) return mix2({ l: A([-0.38, 0.3], [-0.2, 0.3], "open"), r: A([0.38, 0.3], [0.2, 0.3], "open") }, GUARD, ss((f - SIDE1) / 8)); // from the chest (where the side pose left them) up to a guard
  if (f < 978) return mix2(GUARD, { l: REST_L, r: REST_R }, ss((f - 962) / 9));
  return mix2({ l: REST_L, r: REST_R }, THUMB, ss((f - 978) / 7));
};
export const SIDE1 = 941; // the swap hides in the startle (shock face, hands fly up, the hop) // the lift is drawn on the profile body (push pose: hands on the door's bottom edge), then the front card
const stageGarage = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, me = guyG(f), hop = f > HOP0 && f < HOP1;
  if (f < SIDE1) {
    const edge = 0.21 + doorBottom(f) + 0.05, hy = f < 933 ? Math.min(edge, 1.95) : lerp(1.95, 1.3, ss((f - 933) / 4)), h = toCard(cam, me, [GD[0], hy, 0.03]); // lets go: hands drop to the chest before the swap
    const pose = f < 921 ? ss((f - 906) / 10) : f < 933 ? 1 : 1 - ss((f - 933) / 8); // reach down to the handle, hold on as it rises, then let go: the lean and the arms ease out before the swap
    putSide(out, cam, t, GUY, "guyG", 1, me[0], me[1], me[2], { mode: "push", pose, hand: h, phase: 0.3, expr: f < 933 ? "stern" : "shock", mirror: -cam.right.z < 0 }, [933 / FPS]); // shock as the wall shows
    return;
  }
  const dip = f < LIFT0 ? 0.42 + 0.12 * ss((f - 914) / 5) : f < LIFT1 + 2 ? 0.54 * (1 - ss((f - LIFT0) / (LIFT1 + 2 - LIFT0))) : 0; // anticipation dip, then he drives up
  const crouch = Math.max(f >= SIDE1 ? 0.57 * (1 - ss((f - SIDE1) / 10)) : 0, hop ? 0.18 * Math.sin((Math.PI * (f - HOP0)) / (HOP1 - HOP0)) : dip); // the recoil: a visible rise out of the heave crouch
  const PROF: V2 = nrm([0.5, -0.87]); // side-on to the lens at the swap: the front card draws the same profile as the side body
  const dir: V2 = f < HOP1 ? PROF : turnTo(PROF, dirTo(GD2, G_END), (f - HOP1) / 8); // faces the garage while he backs away
  put(out, cam, t, GUY, "guyG", 1, me[0], me[1], me[2], { expr: f < 958 ? "shock" : f < 976 ? "nervous" : "smile_closed", look: f >= 962 && f < 978 ? -0.7 : undefined, // eyes out to the street while the lens turns
    swaps: [SIDE1 / FPS, 958 / FPS, 976 / FPS], // a blink across the side -> front switch crouch, arms: garageArms(f), browUp: f >= TIP && f < 970 ? 4 : 0, headTilt: f >= 980 ? 9 : 0,
    headUp: f >= TIP && f < TIP + 4 ? 0.06 : 0, tilt: f >= LIFT0 && f < LIFT1 ? -2 : 0, ...((f >= HOP0 && f < HOP1) || (f > BACK0 && f < BACK1) ? walkOpt(D_G, 930, f, 0.07, true) : {}) }, dir);
};

// =====================================================================================================================
// nbr (994-1074): the neighbours' side yard (house 2), over the low front stretch of the side fence, a kettle grill; ref 08
// framing (side by side across the lens, their flat siding wall behind). He flips patties, she whispers in his ear, both look
// over at the hero's drive. User notes 2026-11-11: "dissolves again to the whispering neighbours ... cluttered ... bad
// composition ... copy one of their [ref] frames"; storyboard: "watching him from over the fence ... at their backyard ...
// doing barbeque ... dynamic and not boring".
// =====================================================================================================================
const PICKET_Z = 21.0; // the white picket in front of house 5 (set dressing across the street)
const NW: XYZ = [-290.2, 0.14, -2.35], NM: XYZ = [-289.53, 0.14, -2.03];
export const GRILL: XYZ = [-288.97, 0.14, -1.76]; // at his right hand, same depth (NM + 0.72 lens-right), whole in frame
const N_FACE: V2 = nrm([-0.44, 0.9]); // both face the lens side (the hero's drive is off to their right of frame-left)
const N_R: XYZ = [0.896, 0, 0.444]; // lens-right in the two-shot
const camNbr = camK([
  [994, [-292.6, 3.2, 3.6], [-289.6, 1.0, -2.1], 50], [1022, [-291.58, 1.5, 2.04], [-289.6, 1.28, -2.1], 47.5],
  [1058, [-291.45, 1.48, 1.75], [-289.6, 1.3, -2.1], 46.5], [1080, [-292.05, 1.48, 1.65], [-290.25, 1.28, -2.4], 46.5]]); // verifier r1: ref 08 = chest-height lens ~4.5 m, the pair waist-up across the frame
// patty flips: [start frame, patty index]; the spatula slides under, the patty hops and turns over in 8 f
export const FLIPS: [number, number][] = [[1000, 0], [1024, 1]];
export const PATTY = (k: number): XYZ => [GRILL[0] - 0.1 + 0.11 * k, GRILL[1] + 0.86, GRILL[2] + 0.03 - 0.05 * k];
/** the spatula grip (world) for NM's right hand; null = resting at his side (pose arm) */
export const spatulaGrip = (f: number): XYZ => {
  const rest: XYZ = [NM[0] + 0.42 * N_R[0], 0.92, NM[2] + 0.42 * N_R[2]]; // user 11-11: hand low and out, arm nearly straight
  let g = rest;
  for (const [f0, k] of FLIPS) {
    const p = PATTY(k), over: XYZ = [p[0] - 0.2 * N_R[0], p[1] + 0.12, p[2] - 0.2 * N_R[2]];
    if (f >= f0 - 6 && f < f0 + 14) { const u = f < f0 ? ss((f - f0 + 6) / 6) : f < f0 + 8 ? 1 : 1 - ss((f - f0 - 8) / 6); g = L3(rest, over, u); if (f >= f0 && f < f0 + 8) g = [g[0], g[1] + 0.1 * Math.sin((Math.PI * (f - f0)) / 8), g[2]]; }
  }
  if (f >= 1040) g = L3(g, [NM[0] + 0.4 * N_R[0], 1.0, NM[2] + 0.4 * N_R[2]], ss((f - 1040) / 8)); // he freezes, spatula up, listening
  return g;
};
export const pattyAt = (k: number, f: number): { at: XYZ; flip: number } => {
  const p = PATTY(k), fl = FLIPS.find(([, j]) => j === k);
  if (!fl || f < fl[0]) return { at: p, flip: 0 };
  const u = clamp01((f - fl[0]) / 8); return { at: [p[0], p[1] + 0.13 * Math.sin(Math.PI * u), p[2]], flip: Math.PI * ss(u) };
};
const WHISPER0 = 1033, WHISPER1 = 1062, EYES = 1050;
const stageNbr = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, w = f >= WHISPER0 && f < WHISPER1, eyes = f >= EYES;
  // she: arms folded on the fence top, then a hand by her mouth, leaning into his ear
  const FOLD = { l: A([-0.34, 0.34], [0.12, 0.5], "fist"), r: A([0.34, 0.3], [-0.12, 0.48], "fist") };
  const lean = ss((f - WHISPER0 + 4) / 6) * (1 - ss((f - WHISPER1) / 8));
  put(out, cam, t, NEIGHBOR_W, "nw", 5, NW[0] + 0.04 * lean * N_R[0], NW[1], NW[2] + 0.04 * lean * N_R[2], {
    expr: eyes ? "nervous" : w ? "sly" : "neutral" /* verifier r2: the gossip face (closed eyes + talk read as laughing) */, swaps: [WHISPER0 / FPS, EYES / FPS],
    arms: lean > 0.5 ? { l: FOLD.l, r: WHISPER_R } : FOLD, tilt: 2 * lean, headTilt: 4 * lean, /* stills r6: a bigger lean put her head over his face */
    look: eyes ? -0.75 : w ? 0.6 : -0.55, talk: w && f >= 1036 ? visemeAt(f, 1035, 1063) ?? 0 : undefined, browUp: eyes ? 3 : 0 }, lean > 0 ? turnTo(N_FACE, dirTo(NW, NM), 0.55 * lean) : N_FACE); /* verifier r3: she turns her head and body toward his ear */
  // he: flips patties, freezes on her whisper, eyes go wide and over to the drive
  const g = spatulaGrip(f), listen = ss((f - 1036) / 6) * (1 - ss((f - WHISPER1) / 8));
  put(out, cam, t, { ...NEIGHBOR_M, cap: "#2a5aa8" }, "nm", 6, NM[0], NM[1], NM[2], {
    expr: eyes ? "shock" : listen > 0.5 ? "neutral" : "smile", swaps: [1036 / FPS, EYES / FPS],
    arms: { l: REST_L, r: absH(cam, NM, g, "fist", 0.8) },
    tilt: -2 * listen, headTilt: -4 * listen, look: eyes ? -0.75 : listen > 0.3 ? -0.6 : 0.5, browUp: eyes ? 4 : 0,
    headUp: f >= EYES && f < EYES + 4 ? 0.05 : 0 }, nrm([-0.3, 0.95]));
};

// =====================================================================================================================
// drive (1070-1207): "he's stocking up for the end of the world" = him walking the last carton up his drive from the red car on
// the street (profile, left -> right), heaving it onto the overflow stack in front of the full garage, turning to us with a
// grin; "one of them yells" = the lens flies along the front lawns onto a DIFFERENT neighbour, the other side's (house 3,
// sweeping the sidewalk), who plants his broom, cups a hand and yells (lip-synced)
// =====================================================================================================================
export const STK: XYZ = [-296.76, 0.21, 1.12]; // 3 cartons on the drive in front of the full garage, 0.7 m ahead of him across the picture plane (he heaves in profile)
const CB = 0.27; // a pudding case (0.4 x 0.27 x 0.3, the garage fill's own cases)
const HIM1: XYZ = [-297.0, 0.21, 1.78], HIM0: XYZ = [-298.58, 0.21, 5.88]; // walks along (0.36, -0.93): side-on to the stack lens
const WALK0 = 994, WALK1 = 1092, HV0 = 1093, HV1 = 1104, LET = 1106, FACE0 = 1108, FACE1 = 1116;
/** linear walk at speed, braking over the last Fd frames (he is already walking when the take dissolves in) */
const walkTo = (p0: XYZ, p1: XYZ, f0: number, f1: number, Fd = 14) => (f: number): XYZ => {
  const T = f1 - f0, D = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]), v = D / (T - Fd / 2), tt = Math.min(T, Math.max(0, f - f0));
  const s = tt < T - Fd ? v * tt : D - (v * (T - tt) * (T - tt)) / (2 * Fd), k = s / D;
  return [lerp(p0[0], p1[0], k), p0[1], lerp(p0[2], p1[2], k)];
};
const himAt = walkTo(HIM0, HIM1, WALK0, WALK1);
const D_H = distFn(himAt, WALK0 - 10, WALK1 + 6);
const H_DIR: V2 = dirTo(HIM0, HIM1);
/** the carried carton's centre: at his chest while he walks, the anticipation dip, the heave onto the stack top, set down */
export const cartonAt = (f: number): XYZ => {
  const me = himAt(Math.min(f, WALK1)), chest: XYZ = [me[0] + 0.34 * H_DIR[0], 1.18, me[2] + 0.34 * H_DIR[1]], top: XYZ = [STK[0], STK[1] + 3 * CB + CB / 2, STK[2]]; // 3 cases high = set down at chest height (verifier r1: a head-high set-down put the flaps through his face)
  if (f < WALK1 - 2) return chest;
  if (f < HV0) return [chest[0], chest[1] - 0.08 * ss((f - WALK1 + 2) / 3), chest[2]];
  if (f < HV1) { const u = ss((f - HV0) / (HV1 - HV0)), a: XYZ = [chest[0], chest[1] - 0.08, chest[2]]; return [lerp(a[0], top[0], u), lerp(a[1], top[1], u) + 0.16 * Math.sin(Math.PI * u), lerp(a[2], top[2], u)]; }
  return top;
};
// the yeller: the OTHER side's neighbour (house 3, west), sweeping the sidewalk in front of his lawn with a push broom
const YL: XYZ = [-316.5, 0.21, 6.6];
const Y_FACE: V2 = nrm([0.98, -0.2]); // toward the hero's drive
const YELLER: Outfit = { ...NEIGHBOR_M, jacket: "#e8a53a", buttons: "#5a3a22", hat: "hair", cap: undefined, hair: "#4a3a32", backHair: "#4a3a32", moustache: "#4a3a32", pants: "#2f4a7a", build: "stout" };
const Y_STOP = 1124, Y_CUP0 = 1138, Y_CUP1 = 1146, Y_SAY0 = 1148, Y_SAY1 = 1196;
/** the broom: grip points (upper, lower hand) + head centre; sweep strokes along his side, then planted upright on the yell */
export const broomAt = (f: number): { hi: XYZ; lo: XYZ; head: XYZ; up: number } => {
  const s: XYZ = [-Y_FACE[1], 0, Y_FACE[0]]; // his right
  const stroke = f < Y_STOP ? 0.22 * Math.sin((f - 1060) * 0.32) : 0, plant = ss((f - Y_STOP) / 10);
  const headSweep: XYZ = [YL[0] + (0.75 + stroke) * s[0] + 0.25 * Y_FACE[0], 0.24, YL[2] + (0.75 + stroke) * s[2] + 0.25 * Y_FACE[1]];
  const headPlant: XYZ = [YL[0] + 0.42 * s[0], 0.24, YL[2] + 0.42 * s[2]];
  const head = L3(headSweep, headPlant, plant), hand: XYZ = L3([YL[0] + 0.12 * s[0], 1.12, YL[2] + 0.12 * s[2]], [YL[0] + 0.4 * s[0], 1.28, YL[2] + 0.4 * s[2]], plant);
  const lo = L3(head, hand, 0.55);
  return { hi: hand, lo: [lo[0], lo[1], lo[2]], head, up: plant };
};
const camStack = camK([[1062, [-291.75, 1.56, 4.15], [-297.6, 1.85, 3.45], 48], /* verifier r1/r2: his face lands right of hers through the dissolve */ [1096, [-292.05, 1.55, 3.7], [-297.15, 1.3, 1.7], 48], [1120, [-292.2, 1.55, 3.55], [-297.2, 1.32, 1.85], 47], [1130, [-292.25, 1.55, 3.5], [-297.2, 1.32, 1.85], 47]]);
const Y_LENS: Cam = { p: [-312.2, 1.62, 9.6], l: [-316.5, 1.36, 6.6], fov: 50 }, FLY0 = 1108, FLY1 = 1158, PAN1 = 1142;
const camYell = camK([[FLY1, Y_LENS.p, Y_LENS.l, Y_LENS.fov], [1196, [-312.65, 1.6, 9.35], [-316.5, 1.38, 6.6], 48], [1214, [-312.75, 1.6, 9.3], [-316.5, 1.38, 6.6], 47.5]]);
/** ref-13 flight: the look pans onto the yeller first (he is small at the end of the lawns), then one dolly with a late speed peak
 *  and a hard brake; the lens rises a little mid-way (over the mailbox height) */
const camDrive = (f: number): Cam => {
  if (f <= FLY0) return camStack(f);
  if (f >= FLY1) return camYell(f);
  const a = camStack(FLY0), t = Math.max(0, (f - FLY0 - 10) / (FLY1 - FLY0 - 10)), u = ss(t), /* the dolly waits for the pan: early lens travel swept the near stack across the frame */ ul = ss(Math.min(1, (f - FLY0) / (PAN1 - FLY0)));
  const p = L3(a.p, Y_LENS.p, u); p[1] += 1.0 * Math.sin(Math.PI * u); p[2] += 1.8 * Math.sin(Math.PI * u); // out over the sidewalk: the street tree at (-304, 4.8) stays left of the sight line
  return { p, l: L3(a.l, Y_LENS.l, ul), fov: lerp(a.fov, Y_LENS.fov, u) };
};
const stageDrive = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, me = himAt(f), c = cartonAt(f), walking = f > WALK0 && f < WALK1;
  // him: profile walk with the carton at the chest (hands on its near side), heave, let go, turn to the lens with a grin
  const dir: V2 = f < LET ? H_DIR : turnTo(H_DIR, dirTo(me, [cam.pos.x, 0, cam.pos.z]), (f - LET) / 8);
  const hold = f < LET, hc = (dy: number) => absH(cam, me, [c[0], c[1] + dy, c[2]], "grab", 1.0);
  const crouch = f >= WALK1 - 2 && f < HV0 + 3 ? 0.22 * Math.sin((Math.PI * (f - WALK1 + 2)) / 8) : 0;
  const done = { l: mixA(A([-0.4, 0.2], [-0.24, 0.2], "open"), REST_L, ss((f - FACE1) / 8)), r: mixA(A([0.4, 0.2], [0.24, 0.2], "open"), REST_R, ss((f - FACE1) / 8)) };
  put(out, cam, t, GUY, "guyS", 1, me[0], me[1], me[2], { expr: f < HV1 ? "stern" : f < FACE0 ? "smile_closed" : "grin", swaps: [HV1 / FPS, FACE0 / FPS],
    arms: hold ? { l: hc(0.05), r: hc(-0.05) } : done, crouch, headUp: f >= FACE0 && f < FACE0 + 4 ? 0.05 : 0, browUp: f >= FACE0 && f < FACE1 + 6 ? 3 : 0,
    tilt: f >= HV0 && f < HV1 ? -4 * Math.sin((Math.PI * (f - HV0)) / (HV1 - HV0)) : 0, ...walkOpt(D_H, WALK0 - 10, f, 0.047, walking) }, dir);
  // the yeller: sweeping (both hands on the handle), stops, plants the broom, cups his right hand and yells his line
  const b = broomAt(f), yell = f >= Y_CUP0;
  /* r4 (user: the broom arm crossed his chest to the far shoulder): the hand on the broom's screen side holds it, the other cups the mouth */
  const bL = toCard(cam, YL, onCard(cam, YL, b.hi))[0] < 300, cupK = ss((f - Y_CUP0) / (Y_CUP1 - Y_CUP0));
  const cupL = mixA(A([-0.4, 0.42], [-0.34, 0.84], "fist", false), A([-0.28, 0.34], [-0.13, -0.2], "palm"), cupK), cupR = mixA(A([0.4, 0.42], [0.34, 0.84], "fist", false), A([0.28, 0.34], [0.13, -0.2], "palm"), cupK);
  const yArms = f < Y_CUP0 ? (bL ? { l: absH(cam, YL, b.hi, "grab", 0.85), r: absH(cam, YL, b.lo, "grab", 0.85) } : { l: absH(cam, YL, b.lo, "grab", 0.85), r: absH(cam, YL, b.hi, "grab", 0.85) })
    : bL ? { l: absH(cam, YL, b.hi, "grab", 0.85), r: cupR } : { r: absH(cam, YL, b.hi, "grab", 0.85), l: cupL }; /* user 11-11: elbow down, palm at the mouth corner */ /* verifier r2: the NEAR palm at his mouth corner, the broom in the other hand */
  put(out, cam, t, YELLER, "yell", 9, YL[0], YL[1], YL[2], { expr: f < Y_STOP ? "smile_closed" : yell ? "yell" : "neutral" /* verifier r2: the engine yell face (open mouth, brows up) */, swaps: [Y_STOP / FPS, Y_CUP0 / FPS],
    arms: yArms, talk: visemeAt(f, Y_SAY0, Y_SAY1) /* user 11-11: "the mouth doesnt even move" = was only ever 0 or undefined */, headUp: f >= Y_SAY0 - 3 && f < Y_SAY0 + 2 ? 0.05 : 0, tilt: yell ? -5 * ss((f - Y_CUP0) / 6) : 2 * Math.sin((f - 1060) * 0.32),
    browUp: yell ? 5 : 0, look: f >= Y_STOP && f < Y_CUP0 ? 0.6 : 0 }, Y_FACE);
};
// the old drive camera's aerial end, kept for the (not yet rebuilt) mgrcar take that blends out of it
const AIR: Cam = { p: [-304.0, 7.5, 27.0], l: [-305.5, 2.5, 6.0], fov: 54 }; // the car low in frame, the rooftops + night sky above // verifier r2: his car on the street in frame (between the parkway trees at x -311 / -297), pitch 24 deg: the sky in the top of frame
const camAir = camK([[1197, [-312.75, 1.6, 9.3], [-316.5, 1.38, 6.6], 47.5], [1236, AIR.p, AIR.l, AIR.fov], [1246, [-304.1, 7.4, 26.6], [-304.5, 2.4, 6.0], 54]]); // s4 r2: the pull-up to the aerial over "So one night" (was 9 f = 208 px/f)
/** r6 (user: motions not smooth): camAir started at full speed on 1197 (0 -> 22 px/f); ease in over 12 f, the rest 6 f later */
const camAirE = (f: number): Cam => {
  const c = camAir(f < 1209 ? 1197 + Math.max(0, f - 1197) ** 2 / 24 : f - 6);
  if (f >= 1209) return c;
  const y = camYell(Math.min(f, 1214)), k = ss((f - 1196) / 13); /* r6 verifier: camAir's first key sat 0.1 m / 0.5 deg off camYell (pop at 1197) */
  return { p: L3(y.p, c.p, k), l: L3(y.l, c.l, k), fov: lerp(y.fov, c.fov, k) };
};

/** lc = a look waypoint held at mid-leg (the fly-over keeps the car in view while the lens passes over it) */
type Leg = { f0: number; f1: number; p: XYZ; l: XYZ; fov: number; c?: XYZ; lc?: XYZ; creep?: number };
const ez = (u: number) => { const x = clamp01(u); return 0.7 * x * x * x * (x * (6 * x - 15) + 10) + 0.3 * x; };
const bz = (a: XYZ, c: XYZ, b: XYZ, t: number): XYZ => [0, 1, 2].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) as XYZ;
/** eased legs from a start pose; between legs the lens creeps toward its look (creep = share of the distance per frame) */
const legsCam = (start: Cam, LEGS: Leg[]) => (f: number): Cam => {
  let cur: Cam = { p: [...start.p] as XYZ, l: [...start.l] as XYZ, fov: start.fov }, t = Number.NEGATIVE_INFINITY, rate = 0.0015;
  const creepTo = (c: Cam, n: number): Cam => (n <= 0 || !isFinite(n) ? c : { ...c, p: L3(c.p, c.l, 1 - Math.pow(1 - rate, n)) });
  for (const g of LEGS) {
    if (f < g.f0) break;
    const from = creepTo(cur, g.f0 - t), u = ez((f - g.f0) / (g.f1 - g.f0));
    if (f < g.f1) return { p: g.c ? bz(from.p, g.c, g.p, u) : L3(from.p, g.p, u), l: g.lc ? (u < 0.5 ? L3(from.l, g.lc, ss(u / 0.5)) : L3(g.lc, g.l, ss((u - 0.5) / 0.5))) : L3(from.l, g.l, ss((f - g.f0) / (g.f1 - g.f0))), fov: lerp(from.fov, g.fov, u) };
    cur = { p: [...g.p] as XYZ, l: [...g.l] as XYZ, fov: g.fov }; t = g.f1; rate = g.creep ?? 0.0015;
  }
  return creepTo(cur, f - t);
};

// =====================================================================================================================
/** an accent head bob: up in 1 f, eased back (a binary on/off headUp popped the whole head) */
const nod = (f: number, a: number, b: number, h: number) => (f < a || f >= b + 4 ? 0 : h * (f - a < 1 ? f - a + 1 : 1 - ss((f - a - 1) / (b + 3 - a))));
// night (1214-1606), s4 r3 (user 11-11: "hard cut on the manager is not what i asked i wanted the camera to end on his face timely
// till he stops and turns his head to look at the same time timely the camera also moves towards the garage"): ONE camera from the
// aerial down alongside the rolling car, round its nose onto his face as it stops; he turns his head to the garage on the frame the
// lens moves off toward it, then the flight in under the door onto the peel, the packing and the deal cup. Two take ids
// (mgrcar | inside) only split the dissolve from the day; the lens never jumps between them.
// =====================================================================================================================
export const XSTOP = -296.4, MZ = 13.6, CAR_STOP = 1286;
export const mgrX = (f: number) => { const u = clamp01((f - 1196) / (CAR_STOP - 1196)); return XSTOP - 26 * Math.pow(1 - u, 1.6); };
export const mgrPitch = (f: number) => 0.022 * ss((f - 1262) / 14) * (1 - ss((f - CAR_STOP - 2) / 6)) - 0.008 * Math.exp(-Math.max(0, f - CAR_STOP) / 4) * Math.sin(Math.max(0, f - CAR_STOP) * 0.9);
export const HEAD0 = 1296, HEAD1 = 1305; // his head turns to the garage (deg of lens yaw added to the driver card)
export const headTurn = (f: number) => 62 * ss((f - HEAD0) / (HEAD1 - HEAD0));
export const mgrExpr = (f: number) => (f < 1290 ? "stern" : f < HEAD0 + 3 ? "nervous" : "shock") as "stern" | "nervous" | "shock";
const along = (f: number): Cam => { const x = mgrX(Math.min(f, 1300)); return { p: [x + 3.5, 1.28, 16.75], l: [x - 0.2, 0.95, MZ], fov: 46 }; };
const R0 = Math.hypot(3.5, 16.75 - MZ), A0 = Math.atan2(16.75 - MZ, 3.5), R1 = Math.hypot(3.0, -0.72), A1 = Math.atan2(-0.72, 3.0);
/** 1236-1288: down onto the rolling car (rides alongside), then round its nose onto his face through the windshield as it stops */
const camRide = (f: number): Cam => {
  if (f <= 1236) return camAirE(f);
  if (f < 1266) { const a = camAirE(1236), b = along(f), u = ss((f - 1236) / 30); const p = L3(a.p, b.p, u); p[1] = lerp(a.p[1], b.p[1], ss((f - 1238) / 28)); return { p, l: L3(a.l, b.l, ss((f - 1236) / 26)), fov: lerp(a.fov, b.fov, u) }; }
  const x = mgrX(f), q = ss((f - 1266) / 22), r = lerp(R0, R1, q), an = lerp(A0, A1, q);
  return { p: [x + r * Math.cos(an), lerp(1.28, 1.42, q), MZ + r * Math.sin(an)], l: L3([x - 0.2, 0.95, MZ], [x - 0.2, 1.22, MZ - 0.4], q), fov: lerp(46, 40, q) };
};

// garage interior r4 (user 11-11: "keep the cup on the center then make the handing over animation from the first to the second
// person packing it till that the camera moves dynamically following the cup with also changing proper angles"): the peeled cup is
// the subject from the peel to the box. The peeler (seated, table middle) peels it at her chest, hands it across the gap to the packer
// (standing at the table's right end), who takes it by the rim, carries it over and sets it into the top layer of the food-bank box.
// Lens: front on the cup (centred) -> back + up into the two-shot over the rows of cups -> round to the packer's side with the cup ->
// up over the box -> back to the wide of the table, the packed box and the stack of closed food-bank boxes.
const PEELER: XYZ = [-296.0, 0.17, -4.12];
const PEELER_O: Outfit = { ...volunteer(2), jacket: "#2f9a94" }; // r4 (user: "contrast issue"): teal behind the brown label + white cup (the red top read muddy)
export const CUP_P: XYZ = [-296.0, 0.99, -3.8];
export const PEEL0 = 1388, PEEL1 = 1424;
const PACKER: XYZ = [-295.24, 0.17, -3.97]; /* r4 verifier 2: still a long arm at -295.0 */ /* r4 stills: 1.14 m from the peeler made the hand-over arm a stick across the frame */
export const BOXC: XYZ = [-294.84, 0.755, -3.5];
export const PS = 1.35; // every cup of the garage take (the peeled hero + the box layer): one size
export const SLOT_D = 0.112, BOX_W = 0.5, BOX_D = 0.38, BOX_H = 0.3, BOX_FLOOR = 0.165; // the top layer sits on the full lower layer (a false floor): seen over the front wall
export const SLOT_AT = (n: number): XYZ => [BOXC[0] - 1.5 * SLOT_D + SLOT_D * (n % 4), BOXC[1] + BOX_FLOOR, BOXC[2] - SLOT_D + SLOT_D * Math.floor(n / 4)];
export const HERO_N = 9; // front row, second from the left
const HAND_PT: XYZ = [-295.62, 1.06, -3.86]; /* r4 verifier: her arm stretched into a noodle */
export const HO0 = 1426, HO1 = 1440, LETGO = 1447, CARRY0 = 1450, CARRY1 = 1468, DROP1 = 1488, RELEASE = 1491;
/** the hero cup's centre: at her chest, across to the gap, carried over the box, lowered into its slot */
export const heroCup = (f: number): XYZ => {
  const hh = (CUP_H * PS) / 2, s = SLOT_AT(HERO_N), up: XYZ = [s[0], BOXC[1] + 0.44, s[2]], rest: XYZ = [s[0], s[1] + hh, s[2]];
  if (f < HO0) return CUP_P;
  if (f < HO1) { const u = ss((f - HO0) / (HO1 - HO0)), p = L3(CUP_P, HAND_PT, u); p[1] += 0.04 * Math.sin(Math.PI * u); return p; }
  if (f < CARRY0) return HAND_PT;
  if (f < CARRY1) { const u = ss((f - CARRY0) / (CARRY1 - CARRY0)), p = L3(HAND_PT, up, u); p[1] += 0.06 * Math.sin(Math.PI * u); return p; }
  if (f < DROP1) return L3(up, rest, ss((f - CARRY1) / (DROP1 - CARRY1)));
  return rest;
};
/** where a hand sits on the cup as the lens sees it: side -1 / 1 = the screen-left / -right flank, 0 = on the rim (from above) */
const flank = (cam: CamInfo, c: XYZ, side: number, dy = 0): XYZ => {
  const r = cam.right, rl = Math.hypot(r.x, r.z) || 1, R = CUP_R * PS + 0.012;
  return side ? [c[0] + (side * R * r.x) / rl, c[1] + dy, c[2] + (side * R * r.z) / rl] : [c[0], c[1] + (CUP_H * PS) / 2 + 0.02, c[2]];
};
export const PEEL_FRONT = -0.9; // the peel line sits front-left of the cup (rad from the lens direction): the strip comes off screen-left
/** the peel strip's free end in cup-local metres for peeled share s (same curl as makePeel's column 0) */
const flapLocal = (s: number): XYZ => {
  const R = CUP_R * 0.965 + 0.0015, psi = Math.max(0.03, s * 0.97) * Math.PI * 2 * 0.97, y = (LAB_Y0 + LAB_Y1) / 2;
  const px = R * Math.sin(psi), pz = R * Math.cos(psi), tx = -Math.cos(psi), tz = Math.sin(psi), nx = Math.sin(psi), nz = Math.cos(psi), d = R * psi;
  let a = 0, ox = 0, oz = 0; for (let k = 0; k < 12; k++) { const dd = d / 12, rc = 0.018 + 0.3 * (k / 12) * d; a += (dd / rc) * 0.85; ox += dd * Math.cos(a); oz += dd * Math.sin(a); }
  return [px + tx * ox + nx * oz, y, pz + tz * ox + nz * oz];
};
/** the peel per frame (pure: props and card arms both read it). The cup turns under the pull so the peel line stays front-left */
export const peelPose = (f: number, lens: XYZ) => {
  const g = Math.min(f, PEEL1), s = ss((g - PEEL0) / (PEEL1 - PEEL0)), toLens = Math.atan2(lens[0] - CUP_P[0], lens[2] - CUP_P[2]), psi = Math.max(0.03, s * 0.97) * Math.PI * 2 * 0.97;
  const rotY = toLens + PEEL_FRONT - psi;
  const base: XYZ = [CUP_P[0], CUP_P[1] - (CUP_H * PS) / 2, CUP_P[2]];
  const w = (q: XYZ): XYZ => [base[0] + PS * (q[0] * Math.cos(rotY) + q[2] * Math.sin(rotY)), base[1] + PS * q[1], base[2] + PS * (-q[0] * Math.sin(rotY) + q[2] * Math.cos(rotY))];
  return { s, rotY, base, pinch: w(flapLocal(s)) };
};
const PEEL_LENS: XYZ = [-295.98, 1.13, -2.36], PEEL_LOOK: XYZ = [-296.0, 1.1, -3.8];
const camNight0 = (() => {
  const tail = legsCam(camRide(1288), [
    { f0: 1288, f1: 1296, p: [XSTOP + 2.86, 1.41, MZ - 0.68], l: [XSTOP - 0.2, 1.22, MZ - 0.4], fov: 38 }, // his face as the car settles
    { f0: 1296, f1: 1362, p: [-295.35, 1.62, 3.9], l: [-295.6, 1.32, -4.0], fov: 48, c: [XSTOP + 2.3, 1.85, 10.4], creep: 0.003 }, // moves off with his head turn onto the open garage
    { f0: 1362, f1: 1390, p: PEEL_LENS, l: PEEL_LOOK, fov: 55, c: [-295.6, 1.65, 1.4], creep: 0.0014 }, // in under the door, down onto the cup at her chest
    { f0: 1426, f1: 1452, p: [-295.42, 1.62, -1.12], l: [-295.46, 1.12, -3.84], fov: 58 }, /* r5: was 52 */ // back + up: the hand-over in the gap over the rows of cups
    { f0: 1452, f1: 1474, p: [-294.12, 1.4, -2.28], l: [-294.9, 1.12, -3.5], fov: 55, c: [-294.55, 1.52, -1.6] } /* r5: was 50 */, // round to the packer's side with the cup
    { f0: 1474, f1: 1494, p: [-294.45, 1.95, -2.2], l: [-294.88, 0.98, -3.45], fov: 57 }, /* r5: was 52 */ // up over the box as it goes in
    { f0: 1494, f1: 1524, p: [-295.05, 2.38, -0.6], l: [-295.15, 0.86, -3.6], fov: 54, creep: 0.001 }, // back + up: the table, the packed box, the food-bank stack
  ]);
  return (f: number): Cam => (f < 1288 ? camRide(f) : tail(f));
})();
/** the lens looks at the cup while it travels (the legs' own look takes over before and after) */
const camNight = (f: number): Cam => {
  const c = camNight0(f), w = ss((f - 1380) / 10) * (1 - ss((f - 1488) / 12));
  if (w <= 0) return c;
  const h = heroCup(f), at: XYZ = [h[0], h[1] + lerp(0.1, 0.04, ss((f - 1462) / 14)), h[2]]; /* r6: the step at 1470 snapped the lens 79 px/f */
  return { ...c, l: L3(c.l, at, w) };
};
const inCInf = (f: number) => (f < 1384 ? 0 : f < 1426 ? 1.1 * ss((f - 1384) / 10) : f < 1494 ? 1.1 - 0.4 * ss((f - 1426) / 20) : 0.7 * (1 - ss((f - 1494) / 20)));
const stageInside = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, lens: XYZ = [cam.pos.x, cam.pos.y, cam.pos.z], c = heroCup(f);
  // the back table (placed for the whole take, nobody pops in)
  const seats: [number, number, number][] = [[-296.0, -6.02, 0], [-295.0, -6.02, 1]];
  seats.forEach(([x, z, k]) => put(out, cam, t, volunteer(k), "v" + k, 10 + k, x, 0.17, z, { expr: (["smile", "neutral"] as const)[k], mode: "sit", seat: 0.85, arms: Math.floor((f + k * 3) / 7) % 2 ? TABLE2 : TABLE }, k ? nrm([-0.2, 1]) : nrm([0.2, 1])));
  put(out, cam, t, volunteer(5), "v5", 15, -293.7, 0.17, -5.3, /* r4 verifier: out of the hand-over line */ { expr: "smile", arms: TABLE }, nrm([-0.6, 1]));
  // the peeler: her screen-right hand holds the cup's right flank all along (peel, hand-over); the screen-left hand pinches the strip
  // and pulls it off, then rests on the table; after the packer has the cup her hand goes down to the table too
  const pp = peelPose(f, lens), tableL: XYZ = [PEELER[0] - 0.17, 0.79, PEELER[2] + 0.42], tableR: XYZ = [PEELER[0] + 0.17, 0.79, PEELER[2] + 0.42];
  const pinchEnd = peelPose(PEEL1 - 1, lens).pinch;
  const pinchH: XYZ = f < PEEL0 ? L3(tableL, pp.pinch, ss((f - PEEL0 + 14) / 10)) : f < PEEL1 ? pp.pinch : L3(pinchEnd, tableL, ss((f - PEEL1) / 10));
  const holdH: XYZ = f < LETGO ? flank(cam, c, 1, -0.025) : L3(flank(cam, heroCup(LETGO), 1, -0.025), tableR, ss((f - LETGO) / 10));
  const peeling = f >= PEEL0 - 4 && f < PEEL1 + 4;
  put(out, cam, t, PEELER_O, "peeler", 12, PEELER[0], PEELER[1], PEELER[2], { expr: f >= PEEL1 - 2 && f < LETGO + 10 ? "grin" : f >= PEEL0 ? "smile_closed" : "smile", swaps: [PEEL0 / FPS, (PEEL1 - 2) / FPS, (LETGO + 10) / FPS], mode: "sit", seat: 0.85,
    arms: { r: absH(cam, PEELER, holdH, "grab", 0.9), l: absH(cam, PEELER, pinchH, peeling ? "fist" : "grab", 0.9) },
    look: f >= PEEL0 && f < PEEL1 ? -0.35 * ss((f - PEEL0) / 12) : f >= HO0 && f < LETGO + 6 ? 0.45 : 0, headTilt: peeling ? 5 : 0, headUp: nod(f, PEEL1 - 2, PEEL1 + 4, 0.04) }, [0, 1]);
  // the packer: her screen-left (near) hand reaches for the rim, carries the cup over and sets it into its slot, then lifts away;
  // the other hand steadies the box's far corner
  const restL: XYZ = [PACKER[0] - 0.2, 0.93, PACKER[2] + 0.14], relTop = flank(cam, heroCup(RELEASE), 0);
  const pL: XYZ = f < HO0 + 2 ? restL : f < HO1 ? L3(restL, flank(cam, c, 0), ss((f - HO0 - 2) / (HO1 - HO0 - 2))) : f < RELEASE ? flank(cam, c, 0)
    : bz(relTop, [relTop[0], relTop[1] + 0.26, relTop[2]], restL, ss((f - RELEASE) / 14));
  const lean = 0.1 * ss((f - CARRY1 + 4) / 12) * (1 - ss((f - RELEASE) / 12));
  put(out, cam, t, volunteer(4), "packer", 14, PACKER[0], PACKER[1], PACKER[2], { expr: f >= RELEASE && f < RELEASE + 30 ? "grin" : "smile", swaps: [RELEASE / FPS], crouch: 0.04 + lean,
    arms: { l: absH(cam, PACKER, pL, "grab", 0.95), r: absH(cam, PACKER, [BOXC[0] - 0.14, BOXC[1] + BOX_H + 0.01, BOXC[2] - 0.12], "grab", 0.95) },
    look: f >= HO0 - 4 && f < CARRY0 ? -0.45 : f < DROP1 ? -0.2 : 0, headUp: nod(f, RELEASE, RELEASE + 6, 0.04) }, [0, 1]);
};
// =====================================================================================================================
// factory (1521-1606, interior), r4 (user 11-11: "in the scene where it says deal printed on every cup thats a very long scene so
// maybe you can comeup with something else from the you see sentence till the every cup with changing camera movements and a better
// scene or a differnet scene"): the Smooth Pudding Co. line (the company the manager called): cups stream down a conveyor through the
// deal printer; one comes out with the yellow offer panel, a gold trace runs round it on "printed", the crane rises over both lines
// of printed cups on "every cup". Lens: ground lens beside the belt (cups coming at us, the company sign at the far end) -> up the
// belt to the printer's exit -> alongside the hero cup -> crane up and back.
// =====================================================================================================================
export const FO: XYZ = [520, 0, 300];
const fo = (x: number, y: number, z: number): XYZ => [FO[0] + x, y, FO[2] + z];
export const F_S = 1.6, BELT_V = 0.012, CUP_GAP = 0.24, BELT_X0 = -9, BELT_L = 18, BELT_N = 75, BELT_TOP = 0.93, HOOD_X = 0.5;
export const BELTS_Z = [0, -2.2];
export const FH_K = 40, FH_EXIT = 1562; // the hero cup (belt 0, cup 40) leaves the printer hood
const FC0 = HOOD_X - BELT_X0 - FH_K * CUP_GAP - BELT_V * FH_EXIT;
/** x (factory-local) of cup k on belt b */
export const beltX = (k: number, f: number, b: number) => { const s = k * CUP_GAP + BELT_V * f + FC0 + b * 0.11; return BELT_X0 + (((s % BELT_L) + BELT_L) % BELT_L); };
export const heroF = (f: number): XYZ => fo(beltX(FH_K, f, 0), BELT_TOP + (CUP_H * F_S) / 2, BELTS_Z[0]);
export const FTR0 = 1570, FTR1 = 1583, FPULSE = 1585;
/** every factory cup turns its offer panel (label u .76) toward the alongside lens of the trace beat: fixed, never spun with the lens */
const FACE_Y = Math.atan2(fo(1.5, 0, 0.9)[0] - fo(beltX(FH_K, FTR0, 0), 0, 0)[0], 0.9) - 2 * Math.PI * 0.76;
const camFactory0 = legsCam({ p: fo(7.4, 1.13, 0.62), l: fo(-6, 1.75, -0.5), fov: 50 }, [
  { f0: 1517, f1: 1542, p: fo(5.2, 1.2, 0.62), l: fo(-6, 1.85, -0.5), fov: 50 }, // ground lens beside belt A creeping up it: the cups come at us, the company sign far ahead
  { f0: 1542, f1: 1572, p: fo(1.25, 1.3, 1.0) /* r6: 20 f swing read as a snap (video 278 px/f behind the cup) */, l: fo(0.5, 1.02, 0), fov: 48, c: fo(3.2, 1.35, 1.2) }, // up the belt to the printer's exit, swinging side-on
  { f0: 1572, f1: 1586, p: fo(1.5, 1.26, 0.9), l: fo(0.75, 1.0, 0), fov: 46 }, // alongside the hero cup at belt speed
  { f0: 1586, f1: 1612, p: fo(4.6, 4.4, 4.9), l: fo(-0.4, 0.9, -1.1), fov: 54, c: fo(2.0, 2.4, 2.6), creep: 0.0008 }, // crane up + back over both lines
]);
const camFactory = (f: number): Cam => { const c = camFactory0(f), w = ss((f - 1542) / 28) * (1 - ss((f - 1586) / 14)); if (w <= 0) return c; const h = heroF(f); return { ...c, l: L3(c.l, [h[0], h[1] + 0.05, h[2]], w) }; };
const WK1: Outfit = { ...volunteer(0), jacket: "#f4f2ea", cap: "#f4f2ea", hat: "cap" }, WK2: Outfit = { ...volunteer(5) };
const stageFactory = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, w1 = fo(-1.7, 0.02, -1.1), w2 = fo(-3.4, 0.02, -1.1); /* r4 verifier: w1 at 1.95 sat cut at the right edge */
  put(out, cam, t, WK1, "fw1", 40, w1[0], w1[1], w1[2], { expr: f >= FPULSE && f < FPULSE + 24 ? "grin" : "smile", swaps: [FPULSE / FPS], arms: f >= FTR0 - 6 ? { l: HIPS.l, r: A([0.42, 0.18], [0.62, 0.02], "point") } : HIPS, look: -0.4, headUp: nod(f, FPULSE, FPULSE + 6, 0.04) }, nrm([-0.35, 1]));
  put(out, cam, t, WK2, "fw2", 41, w2[0], w2[1], w2[2], { expr: "smile", arms: TABLE, look: 0.3 }, nrm([0.25, 1]));
};
// =====================================================================================================================
// mail (1606-1683, day), r4 (user 11-11: "the mail scene looks stupid from that angle just create a side profile scene where he puts
// the mail inside the box then the box shines and then he gets thousand credits or coins or airline credits whatever it was while the
// camera dynamically follows his putting inside the mail scene and then comes back at the side profile where the mail scene shining
// takes place, learn from the harrald scenes of shining the character and following camera movements and the lighting"):
// side profile at his curb mailbox (the box screen-right, its door open toward him). He slides the ten labels into the envelope and
// posts it; the lens moves in low with the envelope to the box mouth, then back out to the profile as he shuts the door and flags
// it. The box glows (Harald's hero back-glow + rays), shakes, bursts open: gold miles coins + the 1,000-miles letter fly out to him;
// he catches the letter and glows like Harald's chief. Profile body = putSide push (both hands on one target, the approved garage
// method), lean set per beat.
// =====================================================================================================================
export const MBOX: XYZ = [-299.6, 0.21, 7.55];
export const GM: XYZ = [-299.6, 0.21, 8.2]; /* r4 stills: 8.36 stretched his arms to the flag */ export const GM_DIR: V2 = [0, -1]; // straight at the box's door end (door at z 7.84)
export const MB_DOOR: XYZ = [MBOX[0], 1.12, MBOX[2] + 0.3];
export const M_ENV = [1610, 1617], M_IN = [1618, 1628], DOOR_UP = [1629, 1633], FLAG_UP = [1635, 1640], SHINE0 = 1645, SHAKE = [1651, 1660], BURST = 1660, LETTER = [1661, 1671];
/** the envelope: at his chest, its end into the door mouth, slid inside */
const ENV_HOLD: XYZ = [GM[0], 1.16, GM[2] - 0.3];
export const envAt = (f: number): XYZ => { if (f < M_IN[0]) return ENV_HOLD; const u = ss((f - M_IN[0]) / (M_IN[1] - M_IN[0])), into: XYZ = [MBOX[0], 1.12, MBOX[2] + 0.02]; return u < 0.55 ? L3(ENV_HOLD, [MB_DOOR[0], 1.13, MB_DOOR[2] + 0.12], u / 0.55) : L3([MB_DOOR[0], 1.13, MB_DOOR[2] + 0.12], into, (u - 0.55) / 0.45); };
/** the door: open (hanging down) until he pushes it up shut, then bursts open on the miles */
export const doorOpen = (f: number) => (f < DOOR_UP[0] ? 1 : f < BURST ? 1 - ss((f - DOOR_UP[0]) / (DOOR_UP[1] - DOOR_UP[0])) : Math.min(1.12, 1.12 * ss((f - BURST) / 3)) - 0.12 * ss((f - BURST - 3) / 6));
export const flagUp = (f: number) => ss((f - FLAG_UP[0] - 1) / (FLAG_UP[1] - FLAG_UP[0] - 1));
/** the shine on the box: builds from SHINE0, peaks on the burst, fades as the letter reaches him */
export const shineK = (f: number) => (f < SHINE0 ? 0 : f < BURST ? ss((f - SHINE0) / (BURST - SHINE0)) : 1 - 0.7 * ss((f - BURST) / 18));
export const shakeAt = (f: number) => (f >= SHAKE[0] && f < SHAKE[1] + 2 ? 0.012 * Math.sin((f - SHAKE[0]) * 2.4) * ss((f - SHAKE[0]) / 5) : 0);
const LET_HAND: XYZ = [GM[0] + 0.16, 1.16, GM[2] - 0.3], LET_UP: XYZ = [GM[0] + 0.16, 1.32, GM[2] - 0.3]; /* r4 verifier 2: in front of him (lens side), below his face */
export const letterAt = (f: number): XYZ => {
  const m: XYZ = [MB_DOOR[0], 1.14, MB_DOOR[2]];
  if (f < LETTER[0]) return m;
  if (f < LETTER[1]) { const u = ss((f - LETTER[0]) / (LETTER[1] - LETTER[0])), p = L3(m, LET_HAND, u); p[1] += 0.42 * Math.sin(Math.PI * u); return p; }
  return L3(LET_HAND, LET_UP, ss((f - LETTER[1] - 3) / 9));
};
/** gold miles coins: ballistic from the door mouth, spinning, settling on the walk round him */
export const COIN_N = 26;
export const coinAt = (i: number, f: number): { at: XYZ; spin: number } | null => {
  const g0 = BURST + (i % 9) * 0.6; if (f < g0) return null;
  const h = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const vx = (h(1) - 0.5) * 0.04, vz = -0.018 - 0.022 * h(2), vy = 0.06 + 0.03 * h(3) /* r4 verifier 2: arc away from him over the box */ /* r4 verifier: a fountain out of the box mouth landing round the post, not through him */, gnd = 0.215 + 0.004 * (i % 3);
  const o: XYZ = [MB_DOOR[0], 1.18, MB_DOOR[2] - 0.02], t = f - g0, tHit = (vy + Math.sqrt(vy * vy + 2 * G * (o[1] - gnd))) / G;
  if (t < tHit) return { at: [o[0] + vx * t, o[1] + vy * t - 0.5 * G * t * t, o[2] + vz * t], spin: t * (0.35 + 0.3 * h(4)) };
  const sl = Math.min(t - tHit, 5) * 0.35; return { at: [o[0] + vx * (tHit + sl), gnd, o[2] + vz * (tHit + sl)], spin: -1 }; // lands flat, a short slide
};
const MP_SIDE: XYZ = [-296.35, 1.28, 8.02], MP_LOOK: XYZ = [-299.62, 1.2, 7.98];
const camMail = legsCam({ p: [-296.15, 1.3, 8.0], l: MP_LOOK, fov: 50 }, [
  { f0: 1606, f1: 1617, p: [-296.5, 1.27, 8.05], l: MP_LOOK, fov: 50 }, // the side profile: him + his box, labels into the envelope
  { f0: 1617, f1: 1630, p: [-297.75, 1.62, 8.75], l: [-299.55, 1.15, 7.98], fov: 50, c: [-297.0, 1.45, 8.7] } /* r4 verifier: from 1.22 m the envelope crossed his face; above it now */, // in low beside him with the envelope to the box mouth
  { f0: 1630, f1: 1650, p: MP_SIDE, l: MP_LOOK, fov: 50, c: [-297.3, 1.45, 8.25], creep: 0.0012 }, // back out to the profile: door up, flag up, the glow
  { f0: 1658, f1: 1690, p: [-296.75, 1.16, 8.12], l: [-299.66, 1.28, 8.06], fov: 50, creep: 0.001 }, // a slow low push as the miles burst out to him
]);
const stageMail = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, me = GM, mirror = GM_DIR[0] * cam.right.x + GM_DIR[1] * cam.right.z < 0;
  // one target for both hands per beat (blended at the joins so the hands travel, never jump)
  const flagP: XYZ = [MBOX[0] + 0.17, 1.2 + 0.1 * flagUp(f), MBOX[2] + 0.12], doorTop = (k: number): XYZ => [MB_DOOR[0], 1.12 + 0.26 * (1 - k) * 0.4 + 0.03, MB_DOOR[2] + 0.2 * k];
  const env = envAt(f), lt = letterAt(f);
  const tgt: XYZ = f < M_IN[1] ? env : f < DOOR_UP[0] ? L3(env, doorTop(1), ss((f - M_IN[1]) / 2)) : f < DOOR_UP[1] + 1 ? doorTop(doorOpen(f))
    : f < FLAG_UP[0] ? L3(doorTop(0), flagP, ss((f - DOOR_UP[1] - 1) / (FLAG_UP[0] - DOOR_UP[1] - 1))) : f < FLAG_UP[1] + 2 ? flagP
    : f < LETTER[0] + 2 ? L3(flagP, ENV_HOLD, ss((f - FLAG_UP[1] - 2) / 8)) : f < LETTER[1] ? L3(ENV_HOLD, lt, ss((f - LETTER[0] - 2) / (LETTER[1] - LETTER[0] - 2))) : lt;
  const reachLean = f < M_IN[0] ? 3 : f < M_IN[1] ? 3 + 9 * Math.sin(Math.PI * ss((f - M_IN[0]) / (M_IN[1] - M_IN[0]))) : f < FLAG_UP[1] + 2 ? 6 : 3;
  const back = f >= SHINE0 + 2 && f < BURST + 4 ? -7 * ss((f - SHINE0 - 2) / 5) : f >= BURST + 4 && f < LETTER[1] + 6 ? -7 + 9 * ss((f - BURST - 4) / 8) : 0; // he leans back from the glow, then into the catch
  const expr = f < SHINE0 + 2 ? "smile_closed" : f < LETTER[1] ? "shock" : "grin";
  putSide(out, cam, t, GUY, "guyM", 1, me[0], me[1], me[2], { mode: "push", pose: 0.15, phase: 0.3, /* r4 verifier: pose 1 = a goofy deep crouch */ hand: toCard(cam, me, onCard(cam, me, tgt)), leanDeg: reachLean + back, expr, mirror }, [(SHINE0 + 2) / FPS, LETTER[1] / FPS]);
  // the box's back-glow + rays (Harald heroGlowDraw) behind the box from the lens, then behind him once the letter is his
  const sk = shineK(f), toL = (p: XYZ, d: number): XYZ => { const v = new THREE.Vector3(p[0] - cam.pos.x, 0, p[2] - cam.pos.z).normalize(); return [p[0] + v.x * d, p[1], p[2] + v.z * d]; };
  if (sk > 0.01) { const q = toL([MBOX[0], 1.18, MBOX[2]], 0.12), /* r4 verifier 2: at the box, not out over the road */ br = (1 + 0.06 * Math.sin(f / 4)) * sk; out.fx.push({ key: "glowBackBox", cw: 512, ch: 512, draw: heroGlowDraw, x: q[0], y: q[1], z: q[2], w: 1.15 * br, h: 1.15 * br, /* r4 verifier: 1.9 m wide it lit his chest, not the box */ soft: true, rot: f * 0.01 }); }
  const hk = f < LETTER[1] - 4 ? 0 : ss((f - LETTER[1] + 4) / 8);
  if (hk > 0.01) { const q = toL([me[0], 1.25, me[2]], 0.45), br = (1 + 0.05 * Math.sin(f / 7)) * hk; out.fx.push({ key: "glowBackHero", cw: 512, ch: 512, draw: heroGlowDraw, x: q[0], y: q[1], z: q[2], w: 2.6 * br, h: 2.6 * br, soft: true, rot: f * 0.004 }); }
  // sparkles round the box while it shines, then round him
  for (let k = 0; k < 7; k++) { const g = (f - SHINE0 - k * 3) % 14; if (f < SHINE0 + k * 3 || f > LETTER[1] + 12 || g > 9) continue; const a = k * 2.1 + Math.floor((f - SHINE0 - k * 3) / 14) * 1.3, cx = f < BURST ? MBOX : me, r = f < BURST ? 0.36 : 0.5;
    const s = Math.sin((Math.PI * g) / 9); out.fx.push({ key: "spark4", cw: 64, ch: 64, draw: sparkDraw, x: cx[0] + r * Math.cos(a) * 0.4, y: (f < BURST ? 1.1 : 0.95) + r * Math.sin(a), z: cx[2] + r * Math.cos(a) * 0.9, w: 0.16 * s, h: 0.16 * s, soft: true }); }
};
const heroGlowDraw = (p: Pen) => { // Harald cast.ts heroGlowDraw (the chief's reveal): a soft warm disc + 14 tapering rays
  const g = p.g, c = 256, gr = g.createRadialGradient(c, c, 0, c, c, c);
  gr.addColorStop(0, "rgba(255,236,170,0.75)"); gr.addColorStop(0.22, "rgba(255,210,120,0.45)"); gr.addColorStop(0.55, "rgba(255,170,80,0.12)"); gr.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.09, w = i % 2 ? 0.05 : 0.085, L = c * (i % 2 ? 0.8 : 0.98);
    const rg = g.createLinearGradient(c, c, c + Math.cos(a) * L, c + Math.sin(a) * L); rg.addColorStop(0, "rgba(255,230,160,0.4)"); rg.addColorStop(1, "rgba(255,200,110,0)");
    g.fillStyle = rg; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a - w) * L, c + Math.sin(a - w) * L); g.lineTo(c + Math.cos(a + w) * L, c + Math.sin(a + w) * L); g.closePath(); g.fill();
  }
};
const sparkDraw = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(255,246,200,0.95)"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 6 : 31; g.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a)); } g.closePath(); g.fill(); };
// =====================================================================================================================
// tickets (1683-1761, day), s4 r3 (user: "the person handing it over has like some outline instead of the tickets so make him walk
// first then hand it over to the person then the dissolve"): the courier walks up his front walk with the ticket fan held flat to
// the lens, stops, hands it over in the gap; he takes it in both hands; the lens goes from the side of the fan to above it
// =====================================================================================================================
const GT: XYZ = [-306.1, 0.28, -0.4], CR: XYZ = [-305.1, 0.21, 0.12], CR_IN: XYZ = [-303.35, 0.21, 0.5], CR_OUT: XYZ = [-302.4, 0.21, 0.35]; // r3 grid: back the way he came (toward the lens he crossed it, head cut 1734-1742)
const GT_DIR: V2 = nrm([0.85, 0.5]);
export const CR_STOP = 1720, HAND0 = 1722, HAND1 = 1732, FLAT0 = 1738, FLAT1 = 1750, CR_GO = 1742; /* r5 (user: timing): the hand-over lands on "free plane tickets" (1729-1745), was on "those points" */
const crAt = way([[1688, CR_IN[0], CR_IN[1], CR_IN[2]], [CR_STOP, CR[0], CR[1], CR[2]], [CR_GO, CR[0], CR[1], CR[2]], [1768, CR_OUT[0], CR_OUT[1], CR_OUT[2]]]), D_CR = distFn(crAt, 1670, 1775);
const COURIER: Outfit = { ...DRIVER, jacket: "#2a3a6e", buttons: "#e8c25a", pants: "#2a3a6e", cap: "#2a3a6e", tie: "#c8322a", badge: "#e8c25a", skin: "#f1d2b4" } as Outfit;
export { COURIER };
/** the fan: at the courier's near hand while he walks (flat to the lens), held out into the gap, then in his two hands, laid flat */
export const fanAt = (f: number, lens: XYZ): { at: XYZ; tilt: number; yaw: number } => {
  const cp = crAt(Math.min(f, HAND1)), d = dirTo(cp, GT), carry: XYZ = [cp[0] + 0.3 * d[0], 1.12, cp[2] + 0.3 * d[1]], gap: XYZ = [(CR[0] + GT[0]) / 2 + 0.05, 1.18, (CR[2] + GT[2]) / 2 + 0.08];
  const his: XYZ = [GT[0] + 0.32 * GT_DIR[0], 1.16, GT[2] + 0.32 * GT_DIR[1]];
  const at = f < CR_STOP ? carry : f < HAND0 ? L3(carry, gap, ss((f - CR_STOP + 2) / 4)) : f < HAND1 ? L3(gap, his, ss((f - HAND0) / (HAND1 - HAND0))) : his;
  const k = ss((f - FLAT0) / (FLAT1 - FLAT0)), toLens = Math.atan2(lens[0] - at[0], lens[2] - at[2]);
  return { at, tilt: (1 - k) * (Math.PI / 2), yaw: toLens + 0.25 * k };
};
const camTickets = legsCam({ p: [-304.55, 1.55, 4.7], l: [-305.0, 1.15, -0.05], fov: 50 }, [
  { f0: 1683, f1: 1724, p: [-304.85, 1.5, 3.85], l: [-305.55, 1.18, -0.12], fov: 48, creep: 0.001 }, // with the courier up the walk onto the two-shot
  { f0: 1732, f1: 1746, p: [-305.0, 1.66, 2.05], l: [-305.72, 1.34, -0.08], fov: 46 }, // r3 stills: his head was cut at the start of the rise // the side of the fan in his hands
  { f0: 1746, f1: 1760, p: [-305.4, 2.55, 1.95], l: [-305.75, 1.48, -0.2], fov: 46, creep: 0.001 }, // verifier r3: his head was cut // up above it (camcheck: further back, his face stays in)
]);
const stageTickets = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, lens: XYZ = [cam.pos.x, cam.pos.y, cam.pos.z], fa = fanAt(f, lens), cp = crAt(f), gr = rightOf(GT_DIR);
  const cMove = (f > 1688 && f < CR_STOP) || f > CR_GO, TALK: V2 = turnTo(dirTo(CR, GT), [0, 1], 0.55), cDir: V2 = f < CR_STOP ? turnTo(dirTo(CR_IN, CR), TALK, (f - CR_STOP + 8) / 8) : f < CR_GO ? TALK : turnTo(TALK, dirTo(CR, CR_OUT), (f - CR_GO) / 8);
  const cArms = f < HAND1 ? { l: absH(cam, cp, fa.at, "grab"), r: REST_R } : f < CR_GO + 6 ? { l: REST_L, r: A([0.3, 0.05], [0.14, -0.62], "point") } : { l: REST_L, r: REST_R }; // a salute off the cap peak
  put(out, cam, t, COURIER, "courier", 16, cp[0], cp[1], cp[2], { expr: "smile", arms: cArms, talk: f > CR_STOP - 6 && f < HAND0 + 4 && (f >> 2) % 2 ? 2 : undefined, headUp: f > CR_STOP - 2 && f < CR_STOP + 4 ? 0.03 : 0, ...walkOpt(D_CR, 1670, f, 0.05, cMove) }, cDir);
  const gArms = f < HAND0 + 2 ? { l: REST_L, r: REST_R } : { l: absH(cam, GT, add(fa.at, gr, 0.12)), r: absH(cam, GT, add(fa.at, gr, -0.12)) };
  put(out, cam, t, GUY, "guyT", 1, GT[0], GT[1], GT[2], { expr: f < HAND1 ? "smile_closed" : "grin", swaps: [HAND1 / FPS], arms: gArms, browUp: f >= HAND1 && f < HAND1 + 14 ? 4 : 0, headUp: nod(f, HAND1, HAND1 + 6, 0.05), look: f < HAND0 ? 0.4 : 0 }, f < HAND1 ? dirTo(GT, CR) : GT_DIR);
};

// =====================================================================================================================
// airport (1757-1830): he walks in with his suitcase; the lens rounds from his 3/4 front to his side profile. s4 r3 (user: "the
// airport is empty the luggage is a square and not high detailed 3d"): travellers with their own cases cross behind him, a pair
// talks by the glass; every case is the detailed spinner model (s4Props `makeCase`)
// =====================================================================================================================
const AP0: XYZ = [636.5, 0.3, -304.5], AP1: XYZ = [634.5, 0.3, -307.3];
const AD: V2 = dirTo(AP0, AP1), AR = rightOf(AD);
const apAt = (f: number): XYZ => L3(AP0, AP1, clamp01((f - 1748) / 84));
const D_AP = distFn(apAt, 1740, 1840);
export const CASE_S = 0.85, CASE_TILT = 0.35; // rolled behind him on his right (the lens side), the top leaning in to his hand
export const caseAt = (f: number): { at: XYZ; yaw: number } => { const me = apAt(f); return { at: [me[0] - 0.55 * AD[0] + 0.3 * AR[0], 0.3, me[2] - 0.55 * AD[1] + 0.3 * AR[2]], yaw: Math.atan2(AD[0], AD[1]) }; };
const caseHandle = (f: number): XYZ => { const c = caseAt(f), y = 1.08 * CASE_S, z = -0.1 * CASE_S, yy = y * Math.cos(CASE_TILT) - z * Math.sin(CASE_TILT), zz = y * Math.sin(CASE_TILT) + z * Math.cos(CASE_TILT);
  return [c.at[0] + zz * AD[0], c.at[1] + yy, c.at[2] + zz * AD[1]]; };
/** background travellers in his (AD, AR) frame behind him from both lenses (the -AD, -AR quadrant): [along AD, along AR] start/end, frames, outfit, case colour */
const MID = L3(AP0, AP1, 0.5);
const apW = (a: number, r: number): XYZ => [MID[0] + a * AD[0] + r * AR[0], 0.3, MID[2] + a * AD[1] + r * AR[2]];
export const AP_EXTRAS: { p0: XYZ; p1: XYZ; f0: number; f1: number; k: number; caseCol: string; walk: boolean }[] = [
  { p0: apW(-4.5, 4.0), p1: apW(-4.5, -9.0), f0: 1740, f1: 1840, k: 6, caseCol: "#2a5a9a", walk: true },
  { p0: apW(-7.5, -8.5), p1: apW(-7.5, 5.0), f0: 1740, f1: 1840, k: 7, caseCol: "#2f8a7a", walk: true },
  { p0: apW(-2.5, -11.0), p1: apW(-11.0, -11.0), f0: 1740, f1: 1840, k: 8, caseCol: "#8a8f98", walk: true },
  { p0: apW(-12.5, 6.0), p1: apW(-12.5, -12.0), f0: 1740, f1: 1840, k: 11, caseCol: "#b8323a", walk: true },
  { p0: apW(-5.5, -14.0), p1: apW(-5.5, -4.5), f0: 1740, f1: 1840, k: 12, caseCol: "#3a3a48", walk: true },
  { p0: apW(-9.5, -3.2), p1: apW(-9.5, -3.2), f0: 0, f1: 1, k: 9, caseCol: "#c87a2a", walk: false },
  { p0: apW(-9.9, -2.2), p1: apW(-9.9, -2.2), f0: 0, f1: 1, k: 10, caseCol: "#6a3a8a", walk: false },
];
export const extraAt = (i: number, f: number) => { const e = AP_EXTRAS[i]; const p = L3(e.p0, e.p1, clamp01((f - e.f0) / (e.f1 - e.f0))); const d = e.walk ? dirTo(e.p0, e.p1) : i === 5 ? dirTo(e.p0, AP_EXTRAS[6].p0) : dirTo(e.p0, AP_EXTRAS[5].p0); return { p, d }; };
const D_EX = AP_EXTRAS.map((_, i) => distFn((f) => extraAt(i, f).p, 1740, 1840));
/** an extra's case: rolled behind on his lens-free side, top leaning to the hand */
export const extraCase = (i: number, f: number) => { const { p, d } = extraAt(i, f), r = rightOf(d), w = AP_EXTRAS[i].walk; return { at: [p[0] - (w ? 0.5 : -0.05) * d[0] - 0.3 * r[0], 0.3, p[2] - (w ? 0.5 : -0.05) * d[1] - 0.3 * r[2]] as XYZ, yaw: Math.atan2(d[0], d[1]), tilt: w ? CASE_TILT : 0 }; };
const camAirport = (f: number): Cam => {
  const me = apAt(f), u = ss((f - 1752) / 70);
  const front = add(add(me, [AD[0], 0, AD[1]], 4.2), AR, 2.0), side = add(add(me, AR, 4.1), [AD[0], 0, AD[1]], 0.2);
  const p = L3(front, side, u); p[1] = lerp(1.6, 1.45, u);
  return { p, l: [me[0] + 0.1 * AD[0] - 0.2 * AD[0] * u + 0.15 * AR[0], 1.25, me[2] + 0.1 * AD[1] - 0.2 * AD[1] * u + 0.15 * AR[2]], fov: lerp(52, 50, u) };
};
const stageAirport = (f: number, cam: CamInfo, out: Stage) => {
  const t = f / FPS, me = apAt(f);
  put(out, cam, t, GUY, "guyA", 1, me[0], me[1], me[2], { expr: "grin", arms: { r: REST_R, l: absH(cam, me, caseHandle(f), "fist") }, ...walkOpt(D_AP, 1740, f, 0.04, f > 1748 && f < 1832) }, AD);
  AP_EXTRAS.forEach((e, i) => { const { p, d } = extraAt(i, f), c = extraCase(i, f), r = rightOf(d);
    const hand: XYZ = e.walk ? [c.at[0] + 0.12 * d[0] + 0.3 * r[0] * 0, 0.3 + 1.0 * CASE_S, c.at[2] + 0.12 * d[1]] : [c.at[0], 0.3 + 0.9 * CASE_S, c.at[2]];
    put(out, cam, t, volunteer(e.k), "apx" + i, 30 + i, p[0], p[1], p[2], { expr: e.walk ? "neutral" : i === 5 ? "smile" : "grin", arms: { l: absH(cam, p, hand, "fist"), r: REST_R }, talk: !e.walk && i === 5 && (f >> 3) % 2 ? 2 : undefined, ...walkOpt(D_EX[i], 1740, f, 0.045, e.walk && f > e.f0 && f < e.f1) }, d); });
};

// =====================================================================================================================
// plane (1822-1888): his window seat, then the lens pulls back to the airliner flying over the clouds. s4 r3 (user: "the window on
// the place its kind of a pretty big window which is unrealistic, and also it stays still for a while"): a real-size window (34 x 46
// cm), the pull-back starts as the dissolve ends
// =====================================================================================================================
export const planeAt = (f: number): XYZ => [-420 + 1.6 * (f - 1826), 150 + 0.2 * (f - 1826), -120];
export const planeRot = (f: number): XYZ => [0.04, 0, 0.05 + 0.26 * Math.sin(Math.PI * clamp01((f - 1856) / 32))];
// shortcut: measured on the user's A340 (forward fuselage side, x = nose - 20 %, window line 0.45 m over the widest point); the ray scan in
// bump() is skipped while WIN_PINNED. Re-measure if the plane model or its fitted length changes.
const WIN_PINNED = true;
export const WIN = { p: new THREE.Vector3(17.42, 5.1, 2.862), n: new THREE.Vector3(0, 0, 1), ok: true };
export const WIN_A = 0.17, WIN_B = 0.23;
const HOLE = { uWinInv: { value: new THREE.Matrix4() }, uWinOn: { value: 0 } }; // window half-axes (m): a real cabin window
const planeM = (f: number) => { const o = new THREE.Object3D(); o.position.set(...planeAt(f)); o.rotation.set(...planeRot(f)); o.updateMatrixWorld(); return o.matrixWorld; };
const winWorld = (f: number) => { const M = planeM(f), p = WIN.p.clone().applyMatrix4(M), n = WIN.n.clone().transformDirection(M); return { p, n }; };
const camPlane = (f: number): Cam => {
  const w = winWorld(f), q = planeAt(f), u = ss((f - 1829) / 55);
  const end = new THREE.Vector3(q[0] + 2, q[1] - 2, q[2]), endP = new THREE.Vector3(q[0] + 74, q[1] + 18, q[2] + 92);
  const anchor = w.p.clone().lerp(end, u * u) /* stills r3: the look left the window in the first frames */, d0 = w.n.clone(), d1 = endP.clone().sub(end).normalize();
  const near = f < 1829 ? lerp(1.4, 1.3, ss((f - 1822) / 7)) : 1.3; // the whole window + him in it (34 x 46 cm)
  const dir = d0.lerp(d1, Math.pow(u, 0.8)).normalize(), dist = Math.exp(lerp(Math.log(near), Math.log(endP.distanceTo(end)), 1 - Math.pow(1 - u, 1.8)));
  const p = anchor.clone().add(dir.multiplyScalar(dist));
  return { p: [p.x, p.y, p.z], l: [anchor.x, anchor.y, anchor.z], fov: lerp(40, 50, u) };
};
const stagePlane = (f: number, cam: CamInfo, out: Stage) => {
  const w = winWorld(f), up = new THREE.Vector3(0, 1, 0), at = w.p.clone().addScaledVector(w.n, -0.4).addScaledVector(up, -0.5); // inside the hull, in front of his seat; the skin hides his body
  put(out, cam, f / FPS, GUY, "guyW", 1, at.x, at.y, at.z, { expr: "grin", mode: "sit", seat: 0.85, scale: 0.45, arms: { l: REST_L, r: A([0.45, 0.1], [0.55, -0.35], "open") }, headUp: nod(f, 1834, 1840, 0.04) }, [w.n.x, w.n.z]);
  const q = planeAt(f);
  out.fx.push(...Array.from({ length: 12 }, (_, k): FxPlace => { const g = ((f * 3 + k * 37) % 60) / 60; return { key: "streak", cw: 512, ch: 32, draw: (p) => p.line([[0, 16], [500, 16]], "rgba(255,255,255,0.75)", 5, false), soft: true, x: q[0] + 40 - 90 * g, y: q[1] - 6 + ((k * 13) % 15), z: q[2] + 6 + ((k * 7) % 16), w: 12, h: 0.3 }; }));
};

// =====================================================================================================================
export const S4_TAKES: S4Take[] = [
  { id: "garage", a: 912, b: 998, x: 8, view: { ...DAY, name: "garage", az: 125, el: 42, R: 26, fill: 2, cInf: 0.5, sunFw: [0.2, -1] }, cam: camGarage, stage: stageGarage, vset: (f) => ({ garage: doorBottom(f) / 5.35 }) },
  { id: "nbr", a: 998, b: 1070, x: 8, css: "saturate(0.84)" /* r5 look audit: green share .55, sat .72 (neon yard) */, view: { ...DAY, name: "nbr", az: 125, el: 42, R: 24, garage: 1, fill: 2, cInf: 0.5, sunFw: [0.44, -0.9] }, cam: camNbr, stage: stageNbr },
  { id: "drive", a: 1070, b: 1214, x: 8, view: { ...DAY, name: "drive", az: 125, el: 42, R: 30, garage: 1, fill: 2, cInf: 0.4, sunFw: [-0.93, -0.36] }, cam: (f) => (f < 1197 ? camDrive(f) : camAirE(f)), stage: stageDrive, vset: (f) => ({ cInf: f > FLY0 && f < FLY1 ? 0 : 0.4 }) },
  { id: "mgrcar", a: 1214, b: 1266, x: 20, css: "saturate(1.28) contrast(1.3) brightness(0.8)" /* r5 sbs: ref nights are deep navy, ours read lilac */ /* r4 (user: lighting): night measured median luma .48, lifted darks = milky lilac */, /* same grade as inside: no pop at the id switch */ view: { ...NIGHT, name: "mgrcar", az: -40, el: 30, R: 34, garage: 1, fill: 1, peel: true, cInf: 0, sunFw: [0, -1] }, cam: camNight, stage: stageInside },
  { id: "inside", a: 1266, b: 1521, x: 0, /* s4 r3: the lens runs on through the id change (no cut) */ css: "saturate(1.28) contrast(1.3) brightness(0.8)" /* r5 sbs: ref nights are deep navy, ours read lilac */ /* r4 (user: lighting): night measured median luma .48, lifted darks = milky lilac */, view: { ...NIGHT, name: "inside", az: -40, el: 30, R: 34, garage: 1, fill: 1, peel: true, cInf: 0, sunFw: [0, -1] }, cam: camNight, stage: stageInside, vset: (f) => ({ cInf: inCInf(f) }) },
  { id: "factory", a: 1521, b: 1606, x: 8, css: "brightness(0.86) contrast(1.12) saturate(1.18)" /* r5 look audit: hall median luma .78 vs refs .43 */, view: { light: "interior", sky: "day", over: FACT_LIGHT, name: "factory", R: 26, cInf: 0.5, az: 150, el: 58, sunFw: [-1, 0] }, cam: camFactory, stage: stageFactory, vset: (f) => ({ cInf: f > 1586 ? 0.5 * (1 - ss((f - 1586) / 12)) : f > 1552 ? 0.9 : 0.5 }) },
  { id: "mail", a: 1606, b: 1683, x: 8, view: { ...DAY, name: "mail", az: 140, el: 40, R: 20, cInf: 0.5, sunFw: [-1, 0] }, cam: camMail, stage: stageMail },
  { id: "tickets", a: 1683, b: 1761, x: 8, view: { ...DAY, name: "tickets", az: 125, el: 42, R: 24, cInf: 0.6, sunFw: [-0.6, -0.8] }, cam: camTickets, stage: stageTickets, vset: (f) => ({ cInf: f > 1724 ? 1.2 : 0.6 }) },
  { id: "airport", a: 1761, b: 1826, x: 8, css: "saturate(1.22) contrast(1.1) brightness(0.92)" /* r5 look audit: median luma .80, sat .25 (washed white hall) */, view: { light: "interior", sky: "day", over: STORE_LIGHT, name: "airport", R: 40, cInf: 0.8, az: 140, el: 60, inTerminal: true, sunFw: [-0.6, -0.8] }, cam: camAirport, stage: stageAirport },
  { id: "plane", a: 1826, b: 1888, x: 8, css: "saturate(1.2) contrast(1.12) brightness(0.86)" /* r5 verifier: the white hull bloomed cream at the pull-back */ /* r5 look audit: p5 .45, sat .23 (flat) */, view: { ...DAY, name: "plane", az: 120, el: 42, R: 60, cInf: 0, sunFw: [0.2, -1] }, cam: camPlane, stage: stagePlane, plane: (f) => ({ at: planeAt(f), rot: planeRot(f) }) },
];

// =====================================================================================================================
// props
// =====================================================================================================================
const canvasT = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const lam = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
const labelTex = (deal: boolean) => canvasT(1024, 256, (g) => {
  g.fillStyle = "#6b3a22"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#8a4a2a"; g.fillRect(0, 196, 1024, 60);
  g.fillStyle = "#f6e6c6"; g.font = "bold italic 92px Georgia"; g.fillText("Smooth", 40, 120); g.font = "bold 40px Arial"; g.fillText("CHOCOLATE PUDDING", 40, 176);
  g.fillStyle = "#4a2414"; g.beginPath(); g.ellipse(460, 110, 70, 56, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f6e6c6"; g.beginPath(); g.ellipse(445, 92, 20, 12, -0.4, 0, Math.PI * 2); g.fill();
  if (deal) { // the printed offer panel (faces the lens when the cup has turned)
    g.fillStyle = "#f8d84a"; g.fillRect(560, 14, 440, 228); g.strokeStyle = "#c8322a"; g.lineWidth = 10; g.strokeRect(566, 20, 428, 216);
    g.fillStyle = "#c8322a"; g.font = "bold 44px Arial"; g.fillText("MAIL IN", 690, 70); g.font = "bold 50px Arial"; g.fillText("10 LABELS", 650, 126);
    g.fillStyle = "#2a2a6a"; g.font = "bold 40px Arial"; g.fillText("= 1,000 AIRLINE", 600, 178); g.fillText("MILES", 722, 222);
  } else { g.fillStyle = "#ffffff"; g.fillRect(760, 40, 160, 120); g.fillStyle = "#2a2430"; for (let k = 0; k < 18; k++) g.fillRect(770 + k * 8, 50, k % 3 ? 3 : 5, 90); }
});
/** a pudding cup (plastic, slightly tapered, foil top), label band child; local origin = bottom centre, label angle 0 = +z */
const CUP_R = 0.04, CUP_H = 0.09, LAB_Y0 = 0.018, LAB_Y1 = 0.072;
const makeCup = (labelMat: THREE.Material | null) => {
  const g = new THREE.Group();
  const prof = [new THREE.Vector2(0, 0), new THREE.Vector2(CUP_R * 0.86, 0), new THREE.Vector2(CUP_R, CUP_H - 0.006), new THREE.Vector2(CUP_R + 0.004, CUP_H - 0.004), new THREE.Vector2(CUP_R + 0.004, CUP_H), new THREE.Vector2(0, CUP_H)];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), lam({ color: "#f4f1ea", emissive: "#7c7972" }))); /* r5: cups in shade read grey (was #3a3834) */ /* stills r3: backlit by the garage panel the cup read black */
  const foil = new THREE.Mesh(new THREE.CircleGeometry(CUP_R + 0.004, 40), lam({ color: "#d8c8b0" })); foil.rotation.x = -Math.PI / 2; foil.position.y = CUP_H + 0.0005; g.add(foil);
  if (labelMat) { const band = new THREE.Mesh(new THREE.CylinderGeometry(CUP_R * 0.985 + 0.0012, CUP_R * 0.94 + 0.0012, LAB_Y1 - LAB_Y0, 48, 1, true), labelMat); band.position.y = (LAB_Y0 + LAB_Y1) / 2; g.add(band); }
  g.traverse((o) => { o.castShadow = true; }); return g;
};

/** the peel strip: NC columns round the label, the peeled part curls off the peel line along the tangent (radius grows with the
 *  distance from the line, like a real paper label), the flap end rides the pulling hand */
const NC = 64;
const makePeel = (tex: THREE.Texture) => {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NC + 1) * 2 * 3), uv = new Float32Array((NC + 1) * 2 * 2), idx: number[] = [];
  for (let j = 0; j <= NC; j++) { uv.set([j / NC, 0], (2 * j) * 2); uv.set([j / NC, 1], (2 * j + 1) * 2); if (j < NC) idx.push(2 * j, 2 * j + 2, 2 * j + 1, 2 * j + 1, 2 * j + 2, 2 * j + 3); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.5 }) /* r6 verifier: the peeled strip read as a dark slab (was .12) */); m.castShadow = true; m.frustumCulled = false;
  const R = CUP_R * 0.965 + 0.0015, SPAN = Math.PI * 2 * 0.97;
  /** s = peeled share 0..1; returns the flap end (local) */
  const set = (s: number): THREE.Vector3 => {
    const psi = s * SPAN, end = new THREE.Vector3();
    for (let j = 0; j <= NC; j++) {
      const phi = (j / NC) * SPAN; let x: number, z: number;
      if (phi >= psi) { x = R * Math.sin(phi); z = R * Math.cos(phi); } else {
        const d = R * (psi - phi), px = R * Math.sin(psi), pz = R * Math.cos(psi), tx = -Math.cos(psi), tz = Math.sin(psi), nx = Math.sin(psi), nz = Math.cos(psi); // T: back toward the seam
        let a = 0, ox = 0, oz = 0; const steps = 12;
        for (let k = 0; k < steps; k++) { const dd = d / steps, rc = 0.018 + 0.3 * (k / steps) * d; a += dd / rc * 0.85; ox += dd * Math.cos(a); oz += dd * Math.sin(a); }
        x = px + tx * ox + nx * oz; z = pz + tz * ox + nz * oz;
      }
      for (const [r, y] of [[0, LAB_Y0], [1, LAB_Y1]] as [number, number][]) pos.set([x, y, z], (2 * j + r) * 3);
      if (j === 0) end.set(x, (LAB_Y0 + LAB_Y1) / 2, z);
    }
    (geo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    return end;
  };
  return { mesh: m, set };
};

export const s4Props = (root: THREE.Object3D, env: Env, src: THREE.Group) => {
  // r5 (user: "I need raytracing"): fresnel reflections on glass + metal (sky) and a polished grazing sheen on the interior floors (room)
  for (const [key, mode, k] of [["pGlass", "sky", 0.9], ["pAlu", "sky", 0.55], ["pSteel", "sky", 0.55], ["pTermSteel", "sky", 0.55], ["pDarkMetal", "sky", 0.45],
    ["pVinyl", "room", 0.4], ["pVinylM", "room", 0.4], ["pTerrazzo", "room", 0.45], ["pTerrazzoM", "room", 0.45], ["pGarFloor", "room", 0.32], ["pLaminate", "room", 0.3]] as [string, "sky" | "room", number][]) reflectify(townMat(key), mode, k);
  const limbM = lam({ color: LIMB });
  const ball = (r: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), limbM); root.add(m); return m; };
  const stickM = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 8), limbM); root.add(m); return m; };
  const stick = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { m.position.copy(a).lerp(b, 0.5); m.scale.set(1, Math.max(0.001, a.distanceTo(b)), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
  const carton = () => { const c = fittedCopy(env.props.cbox, { h: CB }); c.traverse((o) => { o.castShadow = true; }); root.add(c); return c; };
  // ---- picket fence in front of house 5 (the whisperers' yard), white, pointed boards
  const fence = new THREE.Group(); { const m = lam({ color: "#f4f2ec" }), sh = new THREE.Shape([new THREE.Vector2(-0.045, 0), new THREE.Vector2(0.045, 0), new THREE.Vector2(0.045, 0.9), new THREE.Vector2(0, 0.98), new THREE.Vector2(-0.045, 0.9)]);
    const board = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false });
    for (let x = -297.2; x <= -288.6; x += 0.14) { const b = new THREE.Mesh(board, m); b.position.set(x, 0.14, PICKET_Z); b.castShadow = true; fence.add(b); }
    for (const y of [0.3, 0.72]) { const r = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.07, 0.03), m); r.position.set(-292.9, 0.14 + y, PICKET_Z - 0.02); fence.add(r); }
    for (let x = -297.2; x <= -288.6; x += 2.1) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.08, 0.09), m); p.position.set(x, 0.14 + 0.54, PICKET_Z - 0.03); p.castShadow = true; fence.add(p); } }
  root.add(fence);
  // ---- garage: the falling carton; the driveway stack + the carried carton
  const fallBox = fittedCopy(env.props.cbox, { h: 0.28 }); fallBox.traverse((o) => { o.castShadow = true; const m = o as THREE.Mesh; if (m.isMesh) { const mm = (m.material as THREE.MeshLambertMaterial).clone(); if (mm.emissive) mm.emissive.setRGB(0.32, 0.26, 0.16); m.material = mm; } }); root.add(fallBox); // lifted off the brown stack
  /* the stack + his carried case are the garage fill's own "Smooth chocolate pudding" cases (plain carton boxes read as any boxes) */
  const caseMats: THREE.Material[] = []; DYN.garageFill?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !Array.isArray(m.material) && caseMats.length < 3) caseMats.push(m.material); });
  const pcase = (k: number) => { if (!caseMats.length) return carton(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, CB, 0.3).translate(0, CB / 2, 0), caseMats[k % caseMats.length]); m.castShadow = true; root.add(m); return m; };
  const stackBoxes = [pcase(0), pcase(1), pcase(2)], carried = pcase(1);
  // ---- the neighbours' kettle grill (coals glow, three patties), his spatula; the yeller's push broom
  const grill = new THREE.Group(); { const kM = lam({ color: "#b8382c" });
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), kM); bowl.position.y = 0.84; grill.add(bowl);
    const coals = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshBasicMaterial({ color: "#ff7a2a" })); coals.rotation.x = -Math.PI / 2; coals.position.y = 0.8; grill.add(coals);
    const grate = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.008, 6, 32), lam({ color: "#9a9aa2" })); grate.rotation.x = Math.PI / 2; grate.position.y = 0.845; grill.add(grate);
    for (let k = 0; k < 3; k++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.74), lam({ color: "#4a4a52" })); const a = (k / 3) * Math.PI * 2 + 0.4; leg.position.set(0.2 * Math.cos(a), 0.37, 0.2 * Math.sin(a)); leg.rotation.set(0.25 * Math.sin(a), 0, -0.25 * Math.cos(a)); grill.add(leg); }
    grill.position.set(...GRILL); grill.traverse((o) => { o.castShadow = true; }); root.add(grill); }
  const patties = [0, 1, 2].map(() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.022, 16), lam({ color: "#6a3a22" })), top = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.004, 16), lam({ color: "#4a2414" })); top.position.y = 0.012; g.add(m, top); root.add(g); return g; });
  const spat = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), lam({ color: "#3a2a22" })); h.position.y = 0.15; const bl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.008), lam({ color: "#c8ccd4" })); bl.position.set(0, 0.36, 0); /* the blade continues the handle; its face turns to the lens */ spat.add(h, bl); spat.traverse((o) => { o.castShadow = true; }); root.add(spat); }
  const broom = new THREE.Group(), bHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 8), lam({ color: "#a8784a" })); broom.add(bHandle);
  const bHead = new THREE.Group(); { const blk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.07), lam({ color: "#5a3a26" })); blk.position.y = 0.06; const br = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.06), lam({ color: "#2a2a2e" })); br.position.y = 0.0; bHead.add(blk, br); }
  root.add(broom, bHead); broom.traverse((o) => { o.castShadow = true; }); bHead.traverse((o) => { o.castShadow = true; });
  // ---- the manager's car (white), headlights + tail lights (bloom)
  const mcar = makeDriveCar(src, env.carTex, "#f0eee8", MANAGER); mcar.root.rotation.order = "YXZ"; root.add(mcar.root);
  const carGlass: THREE.Object3D[] = []; mcar.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).customProgramCacheKey?.().startsWith("glassLayer")) carGlass.push(m); });
  const glowT = canvasT(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,240,200,0.7)"); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const lamp = (c: THREE.Color, s: number, x: number, y: number, z: number) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: c, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); sp.scale.setScalar(s); sp.position.set(x, y, z); sp.layers.set(NOINK); mcar.root.add(sp); return sp; };
  for (const sx of [-0.62, 0.62]) { lamp(new THREE.Color(2.4, 2.2, 1.8), 0.55, sx, 0.68, 2.3); lamp(new THREE.Color(2.0, 0.2, 0.15), 0.3, sx, 0.78, -2.32); }
  const beam = new THREE.SpotLight("#fff2d8", 0, 26, 0.5, 0.6, 1.4); beam.position.set(0, 0.7, 2.2); beam.target.position.set(0, 0, 12); mcar.root.add(beam, beam.target);
  // ---- inside (r4): the peeled hero cup (peel strip + pinch ball), the food-bank box with its top layer, a stack of closed boxes
  const labelT = labelTex(false), dealT = labelTex(true);
  const peelCup = makeCup(null); peelCup.scale.setScalar(PS); root.add(peelCup); ((peelCup.children[0] as THREE.Mesh).material as THREE.MeshLambertMaterial).emissive.set("#c4c0b5"); /* r6 (user: "the cup is too dark"): was #7a776e */ /* r4 (user: contrast): backlit by the panel the bare hero cup read dark grey on her teal top */
  const peel = makePeel(labelT); peelCup.add(peel.mesh);
  const fallStrip = peel.mesh.clone(); fallStrip.geometry = peel.mesh.geometry.clone(); root.add(fallStrip);
  void ball; void stickM; void stick;
  const dealMat = new THREE.MeshLambertMaterial({ map: dealT, emissive: new THREE.Color("#ffffff"), emissiveMap: dealT, emissiveIntensity: 0.15 });
  const dealCup = makeCup(dealMat); dealCup.scale.setScalar(F_S); root.add(dealCup); // r4: the factory's hero cup
  // s4 r3 (user: "the label should highlight on the edges like animated highlight like the walls golden highlight of sicilia"): a gold
  // line runs round the printed offer panel (a bright running head), closes, then the whole border pulses
  const trC = document.createElement("canvas"); trC.width = 1024; trC.height = 256; const trT = new THREE.CanvasTexture(trC); trT.colorSpace = THREE.SRGBColorSpace;
  const trace = new THREE.Mesh(new THREE.CylinderGeometry(CUP_R * 0.985 + 0.0026, CUP_R * 0.94 + 0.0026, LAB_Y1 - LAB_Y0, 64, 1, true), new THREE.MeshBasicMaterial({ map: trT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: new THREE.Color(1.7, 1.55, 1.25) }));
  trace.position.y = (LAB_Y0 + LAB_Y1) / 2; trace.layers.set(NOINK); trace.renderOrder = 6; dealCup.add(trace);
  const RX0 = 566, RY0 = 20, RX1 = 994, RY1 = 236, PER = 2 * (RX1 - RX0 + RY1 - RY0); let trKey = "";
  const ptAt = (d: number): [number, number] => { const w = RX1 - RX0, h = RY1 - RY0; d = ((d % PER) + PER) % PER; if (d < w) return [RX0 + d, RY0]; if (d < w + h) return [RX1, RY0 + d - w]; if (d < 2 * w + h) return [RX1 - (d - w - h), RY1]; return [RX0, RY1 - (d - 2 * w - h)]; };
  const drawTrace = (pr: number, glow: number) => {
    const k = pr.toFixed(3) + "|" + glow.toFixed(3); if (k === trKey) return; trKey = k;
    const g = trC.getContext("2d")!; g.clearRect(0, 0, 1024, 256);
    const line = (w: number, col: string, blur: number) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.shadowColor = "rgba(255,190,60,1)"; g.shadowBlur = blur;
      g.beginPath(); const n = Math.max(2, Math.ceil(pr * 120)); for (let i = 0; i <= n; i++) { const q = ptAt((i / n) * pr * PER); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke(); g.restore(); };
    if (pr > 0) { const a = 0.75 + 0.25 * glow; line(18, `rgba(255,190,60,${a})`, 18); line(7, `rgba(255,248,210,${a})`, 4); /* r4: 9 px vanished at the factory close-up */ }
    if (pr > 0 && pr < 1) { const [hx, hy] = ptAt(pr * PER), gr = g.createRadialGradient(hx, hy, 0, hx, hy, 34); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.4, "rgba(255,210,90,0.8)"); gr.addColorStop(1, "rgba(255,180,40,0)"); g.fillStyle = gr; g.fillRect(hx - 34, hy - 34, 68, 68); }
    trT.needsUpdate = true;
  };
  const preCups = Array.from({ length: 12 }, (_, n) => { const c = makeCup(null); c.scale.setScalar(PS); c.position.set(...SLOT_AT(n)); c.rotation.y = n * 0.9; root.add(c); return c; });
  const fbT = canvasT(512, 320, (g) => { g.fillStyle = "#c89a62"; g.fillRect(0, 0, 512, 320); g.fillStyle = "#b4834e"; g.fillRect(0, 0, 512, 22); g.fillStyle = "#2a3a6a"; g.font = "bold 84px Arial"; g.textAlign = "center"; g.fillText("FOOD", 256, 150); g.fillText("BANK", 256, 240); g.fillStyle = "#c8322a"; g.beginPath(); g.moveTo(256, 300); g.bezierCurveTo(200, 262, 214, 232, 240, 240); g.bezierCurveTo(250, 244, 256, 252, 256, 258); g.bezierCurveTo(256, 252, 262, 244, 272, 240); g.bezierCurveTo(298, 232, 312, 262, 256, 300); g.fill(); });
  const fbSide = lam({ map: fbT, emissive: "#ffffff", emissiveMap: fbT, emissiveIntensity: 0.34 }), fbPlain = lam({ color: "#c89a62", emissive: "#5a4024" }), fbIn = lam({ color: "#b8875a", emissive: "#4e3820", side: THREE.DoubleSide }); /* r5 (user: the box is dark): self-lit cardboard */
  const box = new THREE.Group(); {
    const W = BOX_W, D = BOX_D, H = BOX_H;
    const wall = (w: number, m: THREE.Material, x: number, z: number, ry: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, H), m); p.position.set(x, H / 2, z); p.rotation.y = ry; box.add(p); const q = new THREE.Mesh(new THREE.PlaneGeometry(w, H), fbIn); q.position.set(x * 0.985, H / 2, z * 0.985); q.rotation.y = ry + Math.PI; box.add(q); };
    wall(W, fbSide, 0, D / 2, 0); wall(W, fbPlain, 0, -D / 2, Math.PI); wall(D, fbPlain, W / 2, 0, Math.PI / 2); wall(D, fbPlain, -W / 2, 0, -Math.PI / 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.01, D - 0.01), fbIn); floor.rotation.x = -Math.PI / 2; floor.position.y = BOX_FLOOR; box.add(floor); // the full lower layer under it
    for (const s of [-1, 1]) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D * 0.5), fbIn); fl.position.set(0, H + 0.075 * Math.cos(0.9), s * (D / 2 + 0.095 * Math.sin(0.9))); fl.rotation.x = s * 0.9 + (s > 0 ? 0 : 0); box.add(fl); }
    box.position.set(...BOXC); box.traverse((o) => { o.castShadow = true; }); root.add(box); }
  /** closed, taped food-bank boxes stacked beside the table's right end */
  const closedBox = () => { const g = new THREE.Group(), W = BOX_W, D = BOX_D, H = BOX_H;
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [fbPlain, fbPlain, fbPlain, fbPlain, fbSide, fbPlain]); body.position.y = H / 2; g.add(body);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, D + 0.004), lam({ color: "#d8c49a" })); tape.position.y = H + 0.002; g.add(tape);
    g.traverse((o) => { o.castShadow = true; }); root.add(g); return g; };
  const stackB = [[-294.02, 0.17, -3.3, 0.04], [-294.02, 0.17 + BOX_H, -3.3, -0.05], [-294.0, 0.17, -2.76, 0.08]].map(([x, y, z, r]) => { const b = closedBox(); b.position.set(x, y, z); b.rotation.y = r; return b; });
  const GLT: { gar?: THREE.PointLight; spill?: THREE.PointLight } = {}; root.traverse((o) => { const l = o as THREE.PointLight; if (!l.isPointLight) return; if (l.userData.k === 1.6 && Math.abs(l.distance - 7) < 0.01) GLT.gar = l; if (l.userData.k === 0.15 && Math.abs(l.distance - 9) < 0.01) GLT.spill = l; });
  const garL = GLT.gar, spillL = GLT.spill, garK = garL?.userData.k ?? 1.6, spillK = spillL?.userData.k ?? 0.15;
  const ledPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.3, 1.25), toneMapped: false, side: THREE.DoubleSide }) /* r4 verifier: the panel bloom hazed the whole garage */);
  ledPanel.rotation.x = Math.PI / 2; ledPanel.layers.set(NOINK); if (garL) { const gp = garL.getWorldPosition(new THREE.Vector3()); ledPanel.position.set(gp.x, gp.y + 0.27, gp.z); } root.add(ledPanel);
  const nightIds = new Set(["mgrcar", "inside"]);
  const fillL = new THREE.PointLight("#fff4e6", 0, 6, 1.2); fillL.position.set(-295.6, 2.1, -1.2); root.add(fillL); // a front fill on the tables (the panel alone back-lit every cup)
  const pinchBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshBasicMaterial({ color: LIMB })); root.add(pinchBall);
  // ---- mail: my own curb mailbox over the prop (rounded top, door at the street end, red flag), envelope, label stack, letter
  const mb = new THREE.Group(), door = new THREE.Group(), flag = new THREE.Group(); {
    const grey = lam({ color: "#b8c0ca", emissive: "#4e545c" }), post = lam({ color: "#f2efe6" }), L = 0.58, Wd = 0.3, Hb = 0.2;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.98, 0.1), post); p.position.y = 0.49; mb.add(p);
    const base = new THREE.Mesh(new THREE.BoxGeometry(Wd, Hb, L), grey); base.position.set(0, 0.98 + Hb / 2, 0); mb.add(base);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(Wd / 2, Wd / 2, L, 24, 1, false, -Math.PI / 2, Math.PI), grey); roof.rotation.x = Math.PI / 2; roof.position.set(0, 0.98 + Hb, 0); mb.add(roof);
    const dshape = new THREE.Shape(); dshape.moveTo(-Wd / 2, 0); dshape.lineTo(Wd / 2, 0); dshape.lineTo(Wd / 2, Hb); dshape.absarc(0, Hb, Wd / 2, 0, Math.PI, false); dshape.lineTo(-Wd / 2, 0);
    const dm = new THREE.Mesh(new THREE.ExtrudeGeometry(dshape, { depth: 0.015, bevelEnabled: false }), lam({ color: "#5a5e68" })); door.add(dm); door.position.set(0, 0.98, L / 2); (dm.material as THREE.MeshLambertMaterial).color.set("#8e96a0"); mb.add(door);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.24, 0.03), lam({ color: "#d8322a" })); arm.position.y = 0.12; const plate = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.1), lam({ color: "#d8322a" })); plate.position.set(0, 0.2, 0.05); flag.add(arm, plate);
    flag.position.set(Wd / 2 + 0.01, 0.98 + 0.12, 0.1); /* s4 r2: front half, in reach from the street side */ mb.add(flag);
    mb.position.set(...MBOX); mb.traverse((o) => { o.castShadow = true; }); root.add(mb); }
  const mbGrey = (mb.children[1] as THREE.Mesh).material as THREE.MeshLambertMaterial, mbE0 = mbGrey.emissive.clone(); /* r4: the box itself lights up gold with the shine */
  const envT = canvasT(256, 128, (g) => { g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#c8bca4"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 70); g.lineTo(256, 0); g.stroke(); g.fillStyle = "#3a3a5a"; g.font = "16px Arial"; g.fillText("SMOOTH PUDDING CO.", 60, 100); g.fillStyle = "#c8322a"; g.fillRect(212, 12, 30, 34); });
  const env3 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.008), [lam({ color: "#f4efe2" }), lam({ color: "#f4efe2" }), lam({ color: "#f4efe2" }), lam({ color: "#f4efe2" }), lam({ map: envT }), lam({ color: "#f4efe2" })]); env3.castShadow = true; root.add(env3);
  const letT = canvasT(512, 360, (g) => { g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, 512, 360); g.fillStyle = "#2a4a8a"; g.fillRect(0, 0, 512, 70); g.fillStyle = "#ffffff"; g.font = "bold 40px Arial"; g.fillText("SKYMILES", 24, 50);
    g.fillStyle = "#c8322a"; g.font = "bold 104px Arial"; g.fillText("1,000", 100, 196); g.fillStyle = "#2a2a3a"; g.font = "bold 44px Arial"; g.fillText("AIRLINE MILES", 96, 262); g.font = "26px Arial"; g.fillText("credited to your account", 112, 314); });
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.225), new THREE.MeshLambertMaterial({ map: letT, side: THREE.DoubleSide })); letter.castShadow = true; root.add(letter);
  // ---- mail r4: gold miles coins (a plane over the "M" on each face), Phong gold like the GLOSS table's gold band
  const coinT = canvasT(128, 128, (g) => { g.fillStyle = "#f2c14e"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#b8862a"; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#9a6a1a"; g.beginPath(); g.moveTo(26, 70); g.lineTo(102, 58); g.lineTo(106, 64); g.lineTo(30, 78); g.closePath(); g.fill(); g.beginPath(); g.moveTo(58, 64); g.lineTo(76, 34); g.lineTo(84, 36); g.lineTo(74, 66); g.closePath(); g.fill(); g.beginPath(); g.moveTo(62, 72); g.lineTo(78, 96); g.lineTo(86, 94); g.lineTo(74, 70); g.closePath(); g.fill(); });
  const coinFace = new THREE.MeshPhongMaterial({ map: coinT, color: "#ffffff", specular: "#fff0b4", shininess: 44, emissive: "#5a3a08" }), coinRim = new THREE.MeshPhongMaterial({ color: "#d8a838", specular: "#fff0b4", shininess: 44, emissive: "#4a3006" });
  const coins = Array.from({ length: COIN_N }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.009, 24), [coinRim, coinFace, coinFace]); m.castShadow = true; root.add(m); return m; });
  // ---- factory r4 (FO): a pudding plant hall: two conveyor lines through deal printers, the company sign, tanks, pallets, lamps
  const fact = new THREE.Group(); fact.position.set(...FO); root.add(fact);
  const beltMap = canvasT(256, 64, (g) => { g.fillStyle = "#56606c"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#68737f"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 4, 64); });
  beltMap.wrapS = beltMap.wrapT = THREE.RepeatWrapping; beltMap.repeat.set(BELT_L / 0.5, 1);
  const factCups: { body: THREE.InstancedMesh; foil: THREE.InstancedMesh; plain: THREE.InstancedMesh; deal: THREE.InstancedMesh } = (() => {
    const N = BELT_N * BELTS_Z.length, prof = [new THREE.Vector2(0, 0), new THREE.Vector2(CUP_R * 0.86, 0), new THREE.Vector2(CUP_R, CUP_H - 0.006), new THREE.Vector2(CUP_R + 0.004, CUP_H - 0.004), new THREE.Vector2(CUP_R + 0.004, CUP_H), new THREE.Vector2(0, CUP_H)];
    const band = new THREE.CylinderGeometry(CUP_R * 0.985 + 0.0012, CUP_R * 0.94 + 0.0012, LAB_Y1 - LAB_Y0, 40, 1, true).translate(0, (LAB_Y0 + LAB_Y1) / 2, 0), foil = new THREE.CircleGeometry(CUP_R + 0.004, 32).rotateX(-Math.PI / 2).translate(0, CUP_H + 0.0005, 0);
    const mk = (g: THREE.BufferGeometry, m: THREE.Material) => { const im = new THREE.InstancedMesh(g, m, N); im.castShadow = true; im.frustumCulled = false; fact.add(im); return im; };
    return { body: mk(new THREE.LatheGeometry(prof, 32), lam({ color: "#f4f1ea", emissive: "#62605a" })), foil: mk(foil, lam({ color: "#d8c8b0" })), plain: mk(band, new THREE.MeshLambertMaterial({ map: labelT })), deal: mk(band, dealMat) };
  })();
  const beacons: THREE.MeshBasicMaterial[] = [];
  {
    /* r5 (user: textures, raytracing): the hall takes the world's toon shading + painted detail (twoTone) and the reflection pass */
    const tl = (o: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(o));
    const M = (c: string, e = "#000000") => tl({ color: c, emissive: e }), steel = twoTone(new THREE.MeshPhongMaterial({ color: "#8a94a2", specular: "#dfe6ee", shininess: 60 })) /* r5: #c4ccd4 read white */, dark = M("#4a5463"); /* r5: was #2e343c (dull black belts) */
    reflectify(steel, "sky", 0.35);
    const B3 = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; fact.add(o); return o; };
    // hall: epoxy floor with yellow walkway lines, teal dado + cream walls, high windows, a ceiling with skylights + trusses
    const floorT = canvasT(1024, 600, (g) => { g.fillStyle = "#73867f"; g.fillRect(0, 0, 1024, 600); for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${i % 2 ? 40 : 230},${i % 2 ? 50 : 240},${i % 2 ? 48 : 236},0.07)`; g.beginPath(); g.ellipse((i * 263) % 1024, (i * 131) % 600, 40 + (i % 9) * 14, 14 + (i % 4) * 8, (i % 5) * 0.6, 0, 6.3); g.fill(); } g.fillStyle = "#5e6f69"; for (let x = 0; x < 1024; x += 85) g.fillRect(x, 0, 3, 600); for (let y = 0; y < 600; y += 85) g.fillRect(0, y, 1024, 3); /* r5 verifier: 2 m epoxy panels + scuffs (the floor was one flat mint) */ for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 40},${i % 2 ? 255 : 50},${i % 2 ? 255 : 50},0.035)`; g.fillRect((i * 97) % 1024, (i * 61) % 600, 6, 6); }
      g.fillStyle = "#e8c23a"; for (const z of [150, 470]) g.fillRect(0, z, 1024, 12); for (let x = 20; x < 1024; x += 60) { g.save(); g.translate(x, 560); g.rotate(-0.6); g.fillRect(0, 0, 30, 10); g.restore(); } });
    const flM = tl({ map: floorT }); reflectify(flM, "room", 0.22); const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), flM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; fl.receiveShadow = true; fact.add(fl);
    /* r5 verifier (plain walls): steel-clad wall panels, 1.2 m seams, bolt rows, soft stains */
    const panelT = canvasT(1024, 512, (g) => { g.fillStyle = "#e4ddcd"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 3 ? 120 : 255},${i % 3 ? 100 : 250},${i % 3 ? 80 : 240},0.05)`; g.beginPath(); g.ellipse((i * 211) % 1024, (i * 97) % 512, 30 + (i % 7) * 12, 18 + (i % 5) * 10, 0, 0, 6.3); g.fill(); }
      g.fillStyle = "#b8ae9a"; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 5, 512); g.fillStyle = "#c9bfaa"; for (let x = 0; x < 1024; x += 128) for (let y = 30; y < 512; y += 60) { g.beginPath(); g.arc(x + 12, y, 3, 0, 6.3); g.fill(); g.beginPath(); g.arc(x + 116, y, 3, 0, 6.3); g.fill(); } });
    panelT.wrapS = panelT.wrapT = THREE.RepeatWrapping; panelT.repeat.set(3, 1);
    const tealT = canvasT(512, 128, (g) => { g.fillStyle = "#4f8f8a"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#47827d"; for (let x = 0; x < 512; x += 16) g.fillRect(x, 0, 7, 128); g.fillStyle = "#3a6a66"; g.fillRect(0, 118, 512, 10); });
    tealT.wrapS = THREE.RepeatWrapping; tealT.repeat.set(12, 1);
    const teal = tl({ map: tealT }), cream = tl({ map: panelT }), win = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.4, 1.55), toneMapped: false });
    for (const [x, z, w, ry] of [[0, -7, 24, 0], [0, 7, 24, Math.PI], [-12, 0, 14, Math.PI / 2], [12, 0, 14, -Math.PI / 2]] as number[][]) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; fact.add(g);
      const lo = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.4), teal); lo.position.y = 0.72; g.add(lo); const hi = new THREE.Mesh(new THREE.PlaneGeometry(w, 5.6), cream); hi.position.y = 4.2; g.add(hi);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.06), M("#3a6a66")); rail.position.set(0, 1.43, 0.03); g.add(rail);
      if (Math.abs(z) > 1) for (let k = -w / 2 + 2; k < w / 2 - 1; k += 3) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), win); p.position.set(k + 1.1, 5.0, 0.02); g.add(p); const fr = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.06), M("#5a646e")); fr.position.set(k + 1.1, 5.0, 0.04); g.add(fr); }
    }
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), M("#d4d6d2")); ceil.rotation.x = Math.PI / 2; ceil.position.y = 7; fact.add(ceil);
    for (let x = -10.5; x <= 10.5; x += 3) { B3(0.16, 0.3, 14, M("#6a7480"), x, 6.8, 0, false); }
    for (const z of [-3.4, 1.4]) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(22, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.36, 1.4), toneMapped: false })); sk.rotation.x = Math.PI / 2; sk.position.set(0, 6.98, z); fact.add(sk); }
    // the company sign on the far (upstream) wall: the label's chocolate oval + the name
    const signT = canvasT(1024, 320, (g) => { g.fillStyle = "#5a2e1a"; g.fillRect(0, 0, 1024, 320); g.fillStyle = "#f6e6c6"; g.fillRect(10, 10, 1004, 300); g.fillStyle = "#6b3a22"; g.fillRect(22, 22, 980, 276);
      g.fillStyle = "#4a2414"; g.beginPath(); g.ellipse(170, 160, 120, 100, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f6e6c6"; g.font = "bold italic 84px Georgia"; g.textAlign = "center"; g.fillText("Smooth", 170, 186);
      g.font = "bold 92px Arial"; g.textAlign = "left"; g.fillText("SMOOTH", 330, 140); g.fillText("PUDDING CO.", 330, 250); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.25), new THREE.MeshBasicMaterial({ map: signT, toneMapped: true })); sign.rotation.y = Math.PI / 2; sign.position.set(-11.95, 4.3, -1.1); sign.layers.set(NOINK); fact.add(sign);
    // two conveyor lines (belt top BELT_TOP): steel frame + rails, legs every 1.5 m, a scrolling belt, end rollers; a filler machine
    // feeds them (cups come out of it), a packer machine swallows them, a deal printer hood sits over each at x 0
    for (const bz of BELTS_Z) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(BELT_L, 0.02, 0.5), [dark, dark, lam({ map: beltMap }), dark, dark, dark]); belt.position.set(0, BELT_TOP - 0.01, bz); belt.receiveShadow = true; fact.add(belt); belt.userData.belt = true;
      for (const s of [-1, 1]) B3(BELT_L, 0.11, 0.05, steel, 0, BELT_TOP - 0.02, bz + s * 0.29);
      for (let x = BELT_X0 + 0.6; x < BELT_X0 + BELT_L; x += 1.5) for (const s of [-1, 1]) B3(0.05, BELT_TOP - 0.06, 0.05, steel, x, (BELT_TOP - 0.06) / 2 + 0.02, bz + s * 0.26);
      for (let x = BELT_X0 + 0.6; x < BELT_X0 + BELT_L; x += 1.5) B3(0.04, 0.04, 0.52, steel, x, 0.3, bz);
      // the deal printer hood: a stainless body, red band, a little screen, dark rubber curtains at both mouths, an amber beacon
      const hood = new THREE.Group(); hood.position.set(0, BELT_TOP, bz); fact.add(hood);
      const hb = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; hood.add(o); };
      hb(1.0, 0.06, 0.78, steel, 0, 0.5, 0); for (const s of [-1, 1]) hb(1.0, 0.5, 0.05, steel, 0, 0.25, s * 0.37);
      hb(1.02, 0.1, 0.8, lam({ color: "#c0392b", emissive: "#3a0e0a" }), 0, 0.42, 0); hb(0.3, 0.2, 0.02, lam({ color: "#1a2a3a", emissive: "#2a6a8a" }), 0.15, 0.24, 0.4);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.44, 0.7), new THREE.MeshBasicMaterial({ color: "#3a424c", side: THREE.BackSide }) /* r5: a black hole behind the curtains */); inner.position.y = 0.24; hood.add(inner);
      const curtT = canvasT(64, 64, (g) => { g.fillStyle = "#1c2026"; for (let x = 0; x < 64; x += 8) g.fillRect(x, 0, 6, 64); });
      for (const s of [-1, 1]) { const cu = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshLambertMaterial({ map: curtT, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, color: "#2a2e34" })); cu.rotation.y = Math.PI / 2; cu.position.set(s * 0.5, 0.25, 0); hood.add(cu); }
      const bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.9, 0.2), toneMapped: false }); beacons.push(bm); const bc = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), bm); bc.position.set(-0.3, 0.6, 0.2); bc.layers.set(NOINK); hood.add(bc);
      // filler (upstream) + packer (downstream) machines the line runs through
      for (const [x, w, c] of [[BELT_X0 - 0.4, 1.6, "#d8dde2"], [BELT_X0 + BELT_L + 0.4, 1.6, "#d8dde2"]] as [number, number, string][]) {
        B3(w, 1.9, 1.1, new THREE.MeshPhongMaterial({ color: c, specular: "#ffffff", shininess: 40 }), x, 0.97, bz); B3(w + 0.04, 0.16, 1.14, lam({ color: "#c0392b" }), x, 1.6, bz);
        B3(0.6, 0.06, 0.62, dark, x + (x < 0 ? 0.52 : -0.52), BELT_TOP + 0.34, bz); }
    }
    // stainless tanks behind the filler, pallets of shipping cases along the far wall, pendant lamps over the lines
    for (const [x, z] of [[-10.3, -4.8], [-10.3, 3.2], [-7.9, -5.4]]) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.6, 32), steel); tk.position.set(x, 2.0, z); tk.castShadow = true; fact.add(tk); const dm = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), steel); dm.position.set(x, 3.8, z); fact.add(dm); for (const a of [0, 2.1, 4.2]) B3(0.08, 0.3, 0.08, steel, x + 0.8 * Math.cos(a), 0.15, z + 0.8 * Math.sin(a)); }
    const caseM = caseMats.length ? caseMats : [lam({ color: "#c89a62" })];
    for (let p = 0; p < 6; p++) { const px = -7 + p * 2.6, pz = -5.9; B3(1.2, 0.14, 1.0, M("#a8865a"), px, 0.09, pz);
      for (let l = 0; l < 3 + (p % 2); l++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.27, 0.3), caseM[(p + l + i) % caseM.length]); m.position.set(px - 0.4 + i * 0.4, 0.16 + 0.135 + l * 0.27, pz - 0.3 + j * 0.3); m.castShadow = true; fact.add(m); } }
    for (const bz of BELTS_Z) for (let x = -7.5; x <= 7.5; x += 3) { const sh = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.3, 20, 1, true), M("#2f6a74")); sh.position.set(x, 3.6, bz); fact.add(sh); const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.7, 1.5), toneMapped: false })); bulb.rotation.x = Math.PI / 2; bulb.position.set(x, 3.46, bz); bulb.layers.set(NOINK); fact.add(bulb); B3(0.012, 3.3, 0.012, dark, x, 5.4, bz, false); }
    const fk = new THREE.PointLight("#fff2e2", 0, 16, 1.4); fk.position.set(2, 3.2, 1.6); fact.add(fk); fk.userData.factKey = true;
  }
  const factKey = fact.children.find((o) => o.userData.factKey) as THREE.PointLight;
  const beltTexs = fact.children.filter((o) => o.userData.belt).map((o) => (((o as THREE.Mesh).material as THREE.Material[])[2] as THREE.MeshLambertMaterial).map!);
  // ---- tickets, suitcase
  const fan = makeTicketFan(5), fanG = new THREE.Group(); fan.scale.setScalar(1.5); fan.position.set(-0.14, 0, 0); fanG.add(fan); root.add(fanG);
  /** s4 r3 (user: "the luggage is a square and not high detailed 3d"): a hard-shell spinner (rounded shell, ribbed faces, zip seam,
   *  corner guards, telescopic handle + top grip, four spinner wheels on casters); origin = floor centre, front = +z, handle at -z */
  const makeCase = (col: string) => {
    const g = new THREE.Group(), shellM = new THREE.MeshPhongMaterial({ color: col, specular: "#8a8a92", shininess: 60 }), dk = new THREE.MeshPhongMaterial({ color: "#26262e", specular: "#55555e", shininess: 40 }), al = new THREE.MeshPhongMaterial({ color: "#b8bcc6", specular: "#ffffff", shininess: 80 });
    const W = 0.42, H = 0.62, D = 0.26, y0 = 0.07;
    const shell = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 4, 0.045), shellM); shell.position.y = y0 + H / 2; g.add(shell);
    for (const sz of [-1, 1]) for (const x of [-0.12, -0.04, 0.04, 0.12]) { const r = new THREE.Mesh(new RoundedBoxGeometry(0.03, H - 0.1, 0.014, 2, 0.006), shellM); r.position.set(x, y0 + H / 2, sz * (D / 2 + 0.002)); g.add(r); }
    const zip = new THREE.Mesh(new RoundedBoxGeometry(W + 0.008, H + 0.008, 0.022, 3, 0.03), dk); zip.position.y = y0 + H / 2; g.add(zip);
    for (const sx of [-1, 1]) for (const sy of [0, 1]) { const c = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.07, D + 0.012, 2, 0.02), dk); c.position.set(sx * (W / 2 - 0.03), y0 + (sy ? H - 0.03 : 0.03), 0); g.add(c); }
    const top = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.03, 0.04, 2, 0.012), dk); top.position.set(0, y0 + H + 0.02, 0); g.add(top);
    for (const x of [-0.1, 0.1]) { const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.44, 10), al); tube.position.set(x, y0 + H + 0.2, -D / 2 + 0.03); g.add(tube); }
    const grip = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.04, 0.045, 3, 0.015), dk); grip.position.set(0, 1.08, -0.1); g.add(grip);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const cs = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04), dk); cs.position.set(sx * (W / 2 - 0.05), y0 - 0.005, sz * (D / 2 - 0.05)); g.add(cs);
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 14), dk); wh.rotation.z = Math.PI / 2; wh.position.set(sx * (W / 2 - 0.05), 0.027, sz * (D / 2 - 0.05)); g.add(wh); }
    g.traverse((o) => { o.castShadow = true; }); return g;
  };
  const suit = makeCase("#c8322a"); root.add(suit);
  const exCases = AP_EXTRAS.map((e) => { const c = makeCase(e.caseCol); root.add(c); return c; });
  // ---- the plane window bump (built lazily on the live plane: a ray finds the fuselage side)
  const winBump = new THREE.Group(); { const hull = lam({ color: "#f2f2f0" }), cabin = lam({ color: "#e8dcc4" }), seatM = lam({ color: "#2a4a8a" });
    const sh = new THREE.Shape(); sh.moveTo(-0.75, -0.75); sh.lineTo(0.75, -0.75); sh.lineTo(0.75, 0.75); sh.lineTo(-0.75, 0.75); sh.lineTo(-0.75, -0.75);
    const hole = new THREE.Path(); hole.absellipse(0, 0.04, 0.3, 0.4, 0, Math.PI * 2, true); sh.holes.push(hole);
    void sh; // s4 r2: the shape-with-hole triangulated to nothing; a plate with a cut-out (alpha) window instead
    const holeT = canvasT(512, 512, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.ellipse(256, 256, (WIN_A / 1.6) * 512, (WIN_B / 1.6) * 512, 0, 0, Math.PI * 2); g.fill(); });
    const panel = new THREE.Mesh(new THREE.CircleGeometry(0.01, 8), new THREE.MeshLambertMaterial({ color: "#f2f2f0", emissive: "#8a8a88", alphaMap: holeT, alphaTest: 0.5 })); /* verifier r3: a round plate (the 1.6 m square read as a patch) */ /* lifted to the fuselage white (Lambert alone read tan) */ panel.position.z = 0.25; winBump.add(panel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(WIN_A + 0.02, 0.022, 10, 40), lam({ color: "#d8dce4" })); rim.scale.set(1, (WIN_B + 0.02) / (WIN_A + 0.02), 1); rim.position.set(0, 0, -0.02); winBump.add(rim); /* the window frame on the skin */
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), cabin); back.position.z = -0.72; winBump.add(back);
    for (const [x, y, w, h, ry, rx] of [[0.35, 0, 0.25, 0.7, Math.PI / 2, 0], [-0.35, 0, 0.25, 0.7, -Math.PI / 2, 0], [0, 0.35, 0.7, 0.25, 0, -Math.PI / 2], [0, -0.35, 0.7, 0.25, 0, Math.PI / 2]] as number[][]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 2.8), cabin); p.position.set(x, y, -0.37); p.rotation.set(rx, ry, 0); winBump.add(p); } /* a cabin tunnel behind the hole */
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.06), seatM); seat.position.set(0.05, -0.12, -0.66); winBump.add(seat); void hull; panel.visible = false; }
  const BUMPED = new WeakSet<THREE.Object3D>();
  const bump = (pl: THREE.Object3D) => {
    if (BUMPED.has(pl)) return;
    if (WIN_PINNED) { BUMPED.add(pl); winBump.position.copy(WIN.p); winBump.quaternion.identity(); pl.add(winBump); return; }
    const saveP = pl.position.clone(), saveR = pl.rotation.clone(); pl.position.set(0, 0, 0); pl.rotation.set(0, 0, 0); pl.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(pl);
    if (!bb.isEmpty()) {
      // s4 r2: the A340 lies along local x (nose +x, the way it flies; fuselage radius 2.84 m). One ray at the box middle went over the
      // fuselage (the box includes the tail fin): scan heights at the forward fuselage for the widest side point, the window line 0.45 m above it
      const hitAt = (o: THREE.Vector3) => new THREE.Raycaster(o, new THREE.Vector3(0, 0, -1)).intersectObject(pl, true).find((q) => q.face);
      const xs = bb.max.x - 0.2 * (bb.max.x - bb.min.x); let hit: THREE.Intersection | undefined;
      for (let y = bb.min.y; y < bb.max.y; y += 0.2) { const h = hitAt(new THREE.Vector3(xs, y, bb.max.z + 5)); if (h && (!hit || h.point.z > hit.point.z + 1e-3)) hit = h; }
      if (hit) { const u2 = hitAt(new THREE.Vector3(xs, hit.point.y + 0.45, bb.max.z + 5)); if (u2) hit = u2; }
      if (hit) { BUMPED.add(pl);
        const n = new THREE.Vector3(0, 0, 1); WIN.p.copy(hit.point).addScaledVector(n, 0.02); WIN.n.copy(n); WIN.ok = true;
        winBump.position.copy(WIN.p); /* proud of the hull: sunk, the fuselage skin hid the seat + him */ winBump.quaternion.identity(); pl.add(winBump); }
    }
    pl.position.copy(saveP); pl.rotation.copy(saveR); pl.updateMatrixWorld(true);
  };

  // the user's curb mailbox model: in the garage take its red box sat on the red car's roofline (read as a roof sign); that one
  // instance is hidden in the garage take only (zero scale) and restored for every other take (the curb is next seen in the mail take)
  const MB_INST: { im: THREE.InstancedMesh; i: number; m: THREE.Matrix4; take: string }[] = []; {
    const M = new THREE.Matrix4(), P = new THREE.Vector3();
    root.traverse((o) => { const im = o as THREE.InstancedMesh; if (!im.isInstancedMesh) return;
      for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); P.setFromMatrixPosition(M); for (const [mx, mz, take] of [[MBOX[0], MBOX[2], "garage"], [-319, 7.55, "drive"], [MBOX[0], MBOX[2], "drive"], [MBOX[0], MBOX[2], "mail"]] as [number, number, string][]) if (Math.abs(P.x - mx) < 1.0 && Math.abs(P.z - mz) < 1.0 && P.y < 1.6) MB_INST.push({ im, i, m: M.clone(), take }); } }); }
  /* the hull hole: every A340 material discards an ellipse of WIN_A x WIN_B round the window (window-local, |z| < 1 m) */
  DYN.plane?.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) { if (mt.userData.winHole) continue; mt.userData.winHole = true;
    const prev = mt.onBeforeCompile, key = mt.customProgramCacheKey.bind(mt);
    mt.onBeforeCompile = (sh, r) => { prev.call(mt, sh, r); Object.assign(sh.uniforms, HOLE);
      if (!sh.fragmentShader.includes("varying vec3 vWPos")) { console.warn("winHole: no vWPos"); return; }
      sh.fragmentShader = "uniform mat4 uWinInv; uniform float uWinOn;\n" + sh.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
if ( uWinOn > 0.5 ) { vec3 wq = ( uWinInv * vec4( vWPos, 1.0 ) ).xyz; if ( abs( wq.z ) < 1.0 && pow( wq.x / ${WIN_A.toFixed(3)}, 2.0 ) + pow( wq.y / ${WIN_B.toFixed(3)}, 2.0 ) < 1.0 ) discard; }`); };
    mt.customProgramCacheKey = () => key() + "_winHole"; mt.needsUpdate = true; } });
  if (DYN.plane) bump(DYN.plane); // s4 r2: at setup: the plane take's camera reads WIN before the per-frame props pass
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0); let mbHidden = "";
  return (id: string, f: number, S: Shot) => {
    const C = new THREE.Vector3(...S.v.pos);
    void C;
    // garage
    const g = id === "garage", fa = g && doorBottom(f) > 1.9 ? fallAt(f) : null;
    fallBox.visible = !!fa; if (fa) { fallBox.position.set(...fa.at); fallBox.rotation.set(...fa.rot); }
    const dr = id === "drive" || id === "garage";
    const nd = id === "nbr" || id === "drive";
    stackBoxes.forEach((b, k) => { b.visible = nd; b.position.set(STK[0] + 0.02 * (k % 2), STK[1] + k * CB, STK[2] - 0.015 * k); b.rotation.y = 0.06 - 0.09 * k; });
    carried.visible = nd; if (nd) { const c = cartonAt(f); carried.position.set(c[0], c[1] - CB / 2, c[2]); carried.rotation.y = Math.atan2(HIM1[0] - HIM0[0], HIM1[2] - HIM0[2]) * (1 - ss((f - HV0) / (HV1 - HV0))) + 0.04 * ss((f - HV0) / (HV1 - HV0)); }
    grill.visible = nd; patties.forEach((pt, k) => { pt.visible = nd; const q = pattyAt(k, f); pt.position.set(...q.at); pt.rotation.set(q.flip, 0, 0); });
    spat.visible = nd; if (nd) { const g = spatulaGrip(f), flipping = FLIPS.some(([f0]) => f >= f0 - 6 && f < f0 + 14), tip = new THREE.Vector3(...GRILL).sub(new THREE.Vector3(...g)); tip.y = 0; tip.normalize();
      spat.position.set(...g); const up = new THREE.Vector3(0, 1, 0), dirV = flipping && f < 1040 ? tip.clone().multiplyScalar(0.95).add(new THREE.Vector3(0, 0.3, 0)).normalize() : new THREE.Vector3(0.15, 1, 0.05).normalize(); const toL = new THREE.Vector3(S.v.pos[0] - g[0], 0, S.v.pos[2] - g[2]).normalize(), zA = toL.clone().addScaledVector(dirV, -toL.dot(dirV)).normalize(), xA = new THREE.Vector3().crossVectors(dirV, zA); void up;
      spat.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, dirV, zA)); }
    broom.visible = bHead.visible = id === "drive"; if (id === "drive") { const bb = broomAt(f), hi = new THREE.Vector3(...bb.hi).addScaledVector(new THREE.Vector3(...bb.hi).sub(new THREE.Vector3(...bb.head)).normalize(), 0.25), hd = new THREE.Vector3(...bb.head);
      bHandle.position.copy(hi).lerp(hd, 0.5); bHandle.scale.set(1, hi.distanceTo(hd), 1); bHandle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hi.clone().sub(hd).normalize());
      bHead.position.set(bb.head[0], 0.24, bb.head[2]); bHead.rotation.set(0, Math.atan2(-Y_FACE[1], Y_FACE[0]) + Math.PI / 2, 0); }
    void dr;
    // manager's car
    const mc = id === "mgrcar" || id === "inside";
    carEnv(nightIds.has(id));
    mcar.root.visible = mc; beam.intensity = mc ? 30 : 0;
    if (mc) { mcar.root.position.set(mgrX(f), 0, MZ); mcar.root.rotation.set(mgrPitch(f), Math.PI / 2, 0); mcar.update(lensCam(S), mgrExpr(f), headTurn(f)); /* + = his left (the garage side); checked on the full-size still */ }
    if (garL) { garL.userData.k = mc ? 1.35 : garK; /* r4: the night garage read flat cream (median luma .75) */ garL.color.set(mc ? "#ffd49a" /* r5: a warm bulb pool like the refs' night interiors */ : "#ffcf8a"); } if (spillL) spillL.userData.k = mc ? 0.32 : spillK; ledPanel.visible = mc;
    // r4 garage interior: the hero cup rides heroCup() from the peel to its slot in the food-bank box
    const ins = id === "inside";
    carGlass.forEach((o) => { o.visible = !mc; });
    peelCup.visible = ins; fallStrip.visible = false;
    fillL.intensity = ins ? 0.7 : 0; /* r4 lighting: the tables + front cups blew out milky white */
    pinchBall.visible = ins && f >= PEEL0 - 6 && f < PEEL1;
    if (ins) {
      const pp = f < PEEL1 ? peelPose(f, S.v.pos) : peelPose(PEEL1, camNight(PEEL1).p); /* the cup keeps the turn it ended the peel with (no spin with the lens) */
      if (pinchBall.visible) pinchBall.position.set(...pp.pinch);
      const hc = heroCup(f); peelCup.position.set(hc[0], hc[1] - (CUP_H * PS) / 2, hc[2]); peelCup.rotation.set(0, pp.rotY, 0); peelCup.updateMatrixWorld();
      peel.set(f < PEEL1 ? Math.max(0.03, pp.s * 0.97) : 0.03); peel.mesh.visible = f < PEEL1;
      if (f >= PEEL1) { fallStrip.visible = true; peel.set(0.97); fallStrip.geometry.copy(peel.mesh.geometry); peel.set(0.03); /* the released strip drops onto the label heap on the table */
        const k = f - PEEL1, drop = Math.min(CUP_P[1] - 0.76 - 0.03, 0.5 * G * k * k); fallStrip.position.set(CUP_P[0] - 0.12 * Math.min(1, k / 8), CUP_P[1] - (CUP_H * PS) / 2 - drop, CUP_P[2] + 0.04); fallStrip.rotation.set(0, pp.rotY, Math.min(1, k / 8) * 1.2); fallStrip.scale.setScalar(PS); }
    }
    preCups.forEach((c, n) => { c.visible = ins && n !== HERO_N; }); box.visible = ins; stackB.forEach((b) => { b.visible = ins; });
    // r4 factory: two lines of cups through the deal printers; the hero cup (belt 0) is its own mesh with the gold trace
    const fc = id === "factory"; fact.visible = fc;
    dealCup.visible = fc && beltX(FH_K, f, 0) > 0; /* printed from the hood's middle on (the hood hides the swap) */
    if (fc) {
      const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3(F_S, F_S, F_S), Y = new THREE.Vector3(0, 1, 0); let n = 0;
      for (let b = 0; b < BELTS_Z.length; b++) for (let k = 0; k < BELT_N; k++, n++) {
        const x = beltX(k, f, b), printed = x > 0, hide = b === 0 && k === FH_K && dealCup.visible, wrap = x < BELT_X0 + 0.15 || x > BELT_X0 + BELT_L - 0.15; /* cups enter / leave inside the machines */
        P.set(x, BELT_TOP, BELTS_Z[b]); /* instances live in the fact group (already at FO) */ Q.setFromAxisAngle(Y, FACE_Y + 0.35 * Math.sin(k * 2.3 + b)); M4.compose(P, Q, Sc);
        const m = hide || wrap ? ZERO : M4;
        factCups.body.setMatrixAt(n, m); factCups.foil.setMatrixAt(n, m); factCups.plain.setMatrixAt(n, printed ? ZERO : m); factCups.deal.setMatrixAt(n, printed ? m : ZERO);
      }
      for (const im of Object.values(factCups)) im.instanceMatrix.needsUpdate = true;
      beltTexs.forEach((t) => { t.offset.x = -((BELT_V * f) / 0.5) % 1; });
      const blink = 0.55 + 0.45 * Math.max(0, Math.sin(f * 0.5)); beacons.forEach((m) => m.color.setRGB(1.6 * blink, 0.9 * blink, 0.2 * blink));
      factKey.intensity = 1.6;
      if (dealCup.visible) { const h = heroF(f); dealCup.position.set(h[0], h[1] - (CUP_H * F_S) / 2, h[2]); dealCup.rotation.set(0, FACE_Y, 0);
        const pr = ss((f - FTR0) / (FTR1 - FTR0)), glow = f < FPULSE - 4 ? 0 : f < FPULSE + 4 ? ss((f - FPULSE + 4) / 4) * (1 + 0.6 * Math.sin((Math.PI * (f - FPULSE)) / 8)) : 1 - 0.5 * ss((f - FPULSE - 4) / 18);
        drawTrace(f < FTR0 ? 0 : pr, f < FTR1 ? 0 : glow * (1 - ss((f - 1598) / 8))); trace.visible = f >= FTR0; }
    } else factKey.intensity = 0;
    // mail
    const ml = id === "mail";
    mb.visible = ml;
    if (id !== mbHidden) { mbHidden = id; for (const q of MB_INST) { q.im.setMatrixAt(q.i, MB_INST.some((r) => r.im === q.im && r.i === q.i && r.take === id) ? ZERO : q.m); /* one instance may be listed for two takes */ q.im.instanceMatrix.needsUpdate = true; } } /* each curb mailbox hidden in its one take (garage: sat on the red car roofline; drive: beside the yeller) */ env3.visible = ml; letter.visible = ml; /* r4: per-frame visibility in the mail block below */
    if (ml) {
      { const k = shineK(f); mbGrey.emissive.setRGB(mbE0.r + (1.0 - mbE0.r) * k, mbE0.g + (0.78 - mbE0.g) * k, mbE0.b + (0.32 - mbE0.b) * k); }
      const sh = shakeAt(f); mb.position.set(MBOX[0] + sh, MBOX[1], MBOX[2]); mb.rotation.set(0, 0, sh * 5);
      door.rotation.x = 1.45 * doorOpen(f); flag.rotation.z = -Math.PI / 2 * flagUp(f);
      const e = envAt(f), toL = (p: XYZ) => Math.atan2(S.v.pos[0] - p[0], S.v.pos[2] - p[2]);
      env3.visible = f < M_IN[1] + 2; env3.position.set(...e); env3.rotation.set(0, Math.PI / 2, f < M_IN[0] ? 0.06 : 0); /* long side along the box, address face to the street-side lens */
      const lt = letterAt(f); letter.visible = f >= BURST; letter.position.set(...lt); letter.rotation.set(0, toL(lt), f < LETTER[1] ? 0.5 * (1 - ss((f - LETTER[0]) / 10)) : 0.04 * Math.sin(f * 0.2));
      coins.forEach((c, i) => { const q = coinAt(i, f); c.visible = !!q; if (!q) return; c.position.set(...q.at); if (q.spin < 0) c.rotation.set(0, i, 0); else c.rotation.set(q.spin * 3, i, q.spin * 1.7); });
    } else coins.forEach((c) => { c.visible = false; });
    // tickets
    fanG.visible = id === "tickets"; if (fanG.visible) { const fa2 = fanAt(f, S.v.pos); fanG.position.set(...fa2.at); fanG.rotation.set(fa2.tilt, fa2.yaw, 0, "YXZ"); }
    // suitcase
    suit.visible = id === "airport"; if (suit.visible) { const c = caseAt(f); suit.position.set(...c.at); suit.scale.setScalar(CASE_S); suit.rotation.set(CASE_TILT, c.yaw, 0, "YXZ"); }
    exCases.forEach((c, i) => { c.visible = id === "airport"; if (c.visible) { const q = extraCase(i, f); c.position.set(...q.at); c.scale.setScalar(CASE_S); c.rotation.set(q.tilt, q.yaw, 0, "YXZ"); } });
    // plane bump
    void bump; // final render: parented to the plane group the window vanished after the first frame of a tab; it lives in the world now, posed from the same plane matrix as him and the lens
    if (id === "plane") { if (winBump.parent !== root) root.add(winBump); const M = planeM(f); winBump.position.copy(WIN.p).applyMatrix4(M); HOLE.uWinInv.value.copy(M).multiply(new THREE.Matrix4().makeTranslation(WIN.p.x, WIN.p.y, WIN.p.z)).invert(); /* verifier r3: the bump sinks into the hull as the lens pulls back (read as a white box on the fuselage) */ winBump.quaternion.setFromRotationMatrix(M); winBump.updateMatrixWorld(true); }
    winBump.visible = id === "plane"; HOLE.uWinOn.value = id === "plane" ? 1 : 0;
  };
};
const lensCam = (S: Shot) => { const c = new THREE.PerspectiveCamera(S.v.fov ?? 50, 9 / 16, 0.05, 2000); c.position.set(...S.v.pos); c.lookAt(...S.v.look); c.updateMatrixWorld(); return c; };
