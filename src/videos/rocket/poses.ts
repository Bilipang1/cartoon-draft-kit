// V-2 ride: the approved sheet poses (Sheet.tsx, sheets v2) as reusable arm poses for the film's cast, plus the ride's own.
import { armRig, ArmPose, Outfit } from "../../engine/toon";
import { A, mixA, mir, REST_L, REST_R } from "../../engine/arms";
import { HITLER_R, CHURCHILL_R, GENERAL_B_R } from "./people";

type P2 = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const BUILD_A: Record<string, number> = { adult: 118, fat: 122, tall: 112, stout: 118, kid: 112 };
const headW = (o: Outfit) => 2 * BUILD_A[o.build ?? "adult"];
/** a front-view arm pose whose hand lands on design point T (standing coords) */
export const poseTo = (o: Outfit, side: -1 | 1, T: P2, hold: ArmPose["hold"] = "fist", bow = 0.25, extra: Partial<ArmPose> = {}): ArmPose => {
  const rig = armRig(o, 1), S = rig.S(side), HH = rig.HH, h: P2 = [(T[0] - S[0]) / HH, (T[1] - S[1]) / HH];
  return { ...A([h[0] / 2 + side * bow, h[1] / 2 + 0.18], h, hold), ...extra };
};
const eyesAt = (o: Outfit): P2 => { const r = armRig(o, 1); return [300, r.chin - 0.55 * r.HH]; };
const mouthAt = (o: Outfit): P2 => { const r = armRig(o, 1); return [300, r.chin - 0.27 * r.HH]; };
export const RESTF_L: ArmPose = { ...REST_L, front: true }, RESTF_R: ArmPose = { ...REST_R, front: true };

// ---- Hitler on the seat
export const RH = armRig(HITLER_R, 1);
/** both hands on the stick between his knees (seated) */
export const STICK_L = A([-0.3, 0.42], [-0.06, 0.95], "fist"), STICK_R = A([0.3, 0.42], [0.04, 0.92], "fist");
/** both hands at the harness lock on his belly */
export const BUCKLE_L = A([-0.34, 0.36], [-0.05, 0.62], "grab"), BUCKLE_R = mir(BUCKLE_L);
/** pinned by the g: forearms flat on his thighs */
export const PINNED_L = A([-0.4, 0.5], [-0.3, 0.98], "fist"), PINNED_R = mir(PINNED_L);
/** weightless: arms drift up loose in front of him (wave = a slow drift -1..1) */
export const floatArms = (wave: number, k = 1) => ({ l: mixA(PINNED_L, A([-0.55, -0.02 + 0.04 * wave], [-0.72, -0.34 + 0.08 * wave], "open"), k), r: mixA(PINNED_R, A([0.55, 0.02 - 0.04 * wave], [0.7, -0.3 - 0.08 * wave], "open"), k) });
/** both hands at the mask's sides (k 0 at the chest .. 1 on the face), drawn over the head */
export const maskHands = (k: number) => { const m = mouthAt(HITLER_R), y = m[1] + (1 - k) * 0.95 * RH.HH + 0.06 * RH.HH, dx = 0.24 * headW(HITLER_R);
  return { l: poseTo(HITLER_R, -1, [m[0] - dx, y], "fist", 0.2, { over: true }), r: poseTo(HITLER_R, 1, [m[0] + dx, y], "fist", 0.2, { over: true }) }; };
/** the goggles pulled down: one hand at the goggle strap above the eyes */
export const GOGGLE_R = poseTo(HITLER_R, 1, [eyesAt(HITLER_R)[0] + 0.32 * headW(HITLER_R), eyesAt(HITLER_R)[1] - 0.2 * RH.HH], "grab", 0.4, { over: true });
/** pointing off screen-left (west, at London), arm high */
export const POINT_WEST = A([-0.52, -0.06], [-0.92, -0.34], "point");
/** flying in the hook: both hands grabbing forward (screen-left) */
export const GRAB_FWD = { l: A([-0.6, -0.1], [-0.95, -0.25], "grab"), r: A([-0.2, -0.05], [-0.7, -0.05], "grab") };
/** falling head-down / tumbling: arms flung out past the head, flapping (fl = -1..1) */
export const flung = (fl: number, fl2: number) => ({ l: A([-0.6, -0.1], [-0.84 + 0.1 * fl, -0.5 - 0.14 * fl], "open"), r: A([0.6, -0.1], [0.84 - 0.1 * fl2, -0.5 + 0.14 * fl2], "open") });
/** cowering in the street: arms over the head, cap held on */
export const COWER = { l: A([-0.42, -0.25], [-0.2, -0.82], "open"), r: A([0.42, -0.25], [0.24, -0.8], "palm") };
/** the fist shaken at the sky (s = shake -1..1) */
export const fistUp = (s: number) => A([0.42, -0.16], [0.34 + 0.05 * s, -0.88 + 0.04 * s], "fist");

// ---- Churchill
const RC = armRig(CHURCHILL_R, 1), CE = eyesAt(CHURCHILL_R), CW = headW(CHURCHILL_R);
/** the goon arm: the near forearm level across his fly under the belly (the Edison gag's smear), pumping */
export const goonArm = (f: number, k = 0.3): ArmPose => ({ ...poseTo(CHURCHILL_R, -1, [300 + 0.05 * CW, RC.hipY + 0.05 * RC.HH], "fist", 0.05), smear: k, pump: (f / 6) % 1 });
/** the binocular hand: c 1 = up at the eyes, 0 = lowered to the chest */
export const binocArm = (c: number): ArmPose => {
  const up: P2 = [CE[0] + 0.3 * CW, CE[1] + 0.03 * RC.HH], down: P2 = [300 + 0.3 * CW, RC.chin + 0.55 * RC.HH];
  return poseTo(CHURCHILL_R, 1, [lerp(down[0], up[0], c), lerp(down[1], up[1], c)], "binoc", lerp(0.24, 0.14, c), { coat: c, over: true });
};
/** his thumb jabbed up at the sky ("up there") */
export const THUMB_UP = A([0.44, -0.1], [0.4, -0.78], "point");

// ---- the generals
const RB = armRig(GENERAL_B_R, 1), BE = eyesAt(GENERAL_B_R), BW = headW(GENERAL_B_R);
export const CUP_B = poseTo(GENERAL_B_R, -1, [mouthAt(GENERAL_B_R)[0] - 0.34 * BW, mouthAt(GENERAL_B_R)[1] + 0.04 * RB.HH], "palm", 0.42, { over: true });
export const BROW = poseTo(GENERAL_B_R, 1, [BE[0] + 0.04 * BW, BE[1] - 0.2 * RB.HH], "palm", 0.48, { over: true });
export const ARMS_UP = A([-0.6, -0.1], [-0.7, -0.62], "open");
export const POINT_DOWN = A([0.3, 0.3], [0.28, 0.5], "point");
/** r17 (#296): General B's spyglass hand: c 1 = the eyepiece at his near eye (face tipped up at the sky), 0 = at the chest */
export const scopeArm = (c: number, side = -1): ArmPose => { // r18: side +1 = the grip on design +x (take 10 r18 lens: the card is not mirrored there)
  // r17c: an `abs` arm (a card point the body turn leaves alone): General B is turned nearly side-on, and a turned posed arm
  // collapsed onto the far side of his head whatever its target. The card is drawn mirrored here (design -x = screen right),
  // so the grip a third up the tube beside his near eye is design (300 - 0.42 W, eye - 0.13 HH)
  const up: P2 = [300 + side * 0.36 * BW, BE[1] - 0.21 * RB.HH] /* r22 (#344): on the barrel ~40 % along the tube (it runs up toward this hand) */, down: P2 = [300 + side * 0.3 * BW, RB.chin + 0.55 * RB.HH];
  return { e: [0, 0], h: [down[0] + (up[0] - down[0]) * c, down[1] + (up[1] - down[1]) * c], hold: "bottle", abs: true, natural: true, coat: c, front: true, over: true };
};
export { A, mixA, mir, REST_L, REST_R };
