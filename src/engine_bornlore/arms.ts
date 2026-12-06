// Designed arm poses (moved from Pudding 2026-11-12, user-approved in Pudding s12 r2 -> r7: "the hands are looking goofy" fix).
// The rule they encode: never pin hands to 3D points (the elbow solver ties arms in knots). Stage the action ACROSS the
// picture plane with designed shoulder-relative poses. Units: head heights from the shoulder, +x = screen right, +y = down.
// e = elbow, h = hand. Blend between poses with mixA, mirror the left pose for the right arm with mir.
import type { ArmPose } from "./toon";
type P2 = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const A = (e: P2, h: P2, hold: ArmPose["hold"] = "fist", front = true): ArmPose => ({ e, h, hold, front });
export const mixA = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({ ...(k < 0.5 ? a : b), e: [lerp(a.e[0], b.e[0], k), lerp(a.e[1], b.e[1], k)], h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)] });
export const mir = (a: ArmPose): ArmPose => ({ ...a, e: [-a.e[0], a.e[1]], h: [-a.h[0], a.h[1]] });
/** both arms at once */
export const mix2 = (a: { l: ArmPose; r: ArmPose }, b: { l: ArmPose; r: ArmPose }, k: number) => ({ l: mixA(a.l, b.l, k), r: mixA(a.r, b.r, k) });

// ---- the approved library (Pudding) ----
/** pushing a cart: both hands forward-down on the handle bar, a shoulder-width apart */
export const PUSH_L = A([-0.27, 0.4], [-0.15, 0.66]), PUSH_R = mir(PUSH_L);
/** arms hanging relaxed at the sides */
export const REST_L = A([-0.42, 0.42], [-0.36, 0.86], "fist", false), REST_R = mir(REST_L);
/** a shelf sweep, for the arm on the shelf side (screen right; mirror for screen left) */
export const tuck = A([0.3, 0.35], [0.12, 0.4], "grab");
export const reachTo = (yH: number) => A([0.55, yH * 0.5 - 0.05], [1.05, yH], "grab"); // straight out sideways at level yH
export const across = A([0.15, 0.35], [-0.62, 0.42], "grab"); // raked across the front to the other side
export const catchL = A([-0.48, 0.18], [-0.78, 0.32], "open"); // the other hand waits open
/** menace (the villain take): fists low and out */
export const MENACE_L = A([-0.5, 0.3], [-0.6, 0.6], "fist"), MENACE_R = mir(MENACE_L);
/** talking: one finger up, a sweeping open hand, a palm-up offer */
export const ONE_UP = A([-0.42, 0.05], [-0.5, -0.5], "point"), SWEEP = A([-0.6, 0.15], [-1.0, 0.1], "open"), PALM_UP = A([0.5, 0.25], [0.75, 0.15], "open");
/** a hand on the belly while laughing */
export const LAUGH_BELLY = A([-0.34, 0.4], [0.16, 0.78], "palm");
/** pointing out to the side */
export const POINT = A([0.5, 0.0], [0.85, -0.12], "point");
/** shrug: both hands open, out and up */
export const SHRUG_L = A([-0.5, 0.28], [-0.78, 0.12], "open"), SHRUG = { l: SHRUG_L, r: mir(SHRUG_L) };
/** whisper: elbow down, palm at mouth height out toward the ear (user 11-11: not a raised wing) */
export const WHISPER_R = A([0.26, 0.36], [0.16, -0.16], "palm"), WHISPER_L = mir(WHISPER_R);
/** both palms cupped at the mouth (a yell) */
export const CUPM = { l: A([-0.3, 0.15], [-0.06, -0.42], "palm"), r: A([0.3, 0.15], [0.06, -0.42], "palm") };
