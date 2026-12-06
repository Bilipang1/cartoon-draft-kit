// Edison vs Tesla, take B (storyboard v2 card B, approved 2026-11-12): f148-375, "Edison turns red and yells, Get off my
// chair, you freak! That thing kills people! But Tesla doesn't even stop gooning. He just says, Pull the lever, I'm busy."
// Pure staging (no three.js): Edison's red face, yell, point and stomp; Tesla's goon, the shock, the freeze, the turn-away.
// Beats (VO frames): Edison@148 red@165 yells@179 Get@190 off@193 my@197 chair@204 you@217 freak@220 That@231 thing@235
// kills@241 people@251 But@265 Tesla@269 stop@294 gooning@307 says@331 Pull@342 lever@352 I'm@359 busy@365 (C: "You see"@375).
import { smooth, clamp01 } from "../../engine/math";
import type { V3 } from "../../engine/math";
import { CHAIR } from "./set";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
/** ease out with a small overshoot, 0 before the move (a jab / a jolt) */
const pop = (f: number, a: number, n: number) => { const u = clamp01((f - a) / n); return u <= 0 ? 0 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };

// ---- Edison (stands at the switchboard the whole take) ----
/** his face goes red on "red" (lands on the word) and stays hot through the yell, cooling a little after */
export const redAt = (f: number) => ss(f, 162, 167) * (1 - 0.3 * ss(f, 275, 310));
/** two steam puffs out of his head on "red" (+ the second 6 f later) */
export const STEAM = [165, 171];
/** his own words: "Get off my chair, you freak! That thing kills people!" (voice frames) */
export const YELL: [number, number] = [189, 264];
/** the stomp on "freak": knee up 213-218, slam 218-220 (contact on the word), dust on 220 */
export const STOMP = 220;
export const edisonAt = (f: number) => {
  const inhale = ss(f, 185, 189) * (1 - ss(f, 189, 193)); // 4 f inhale before "Get": chest up, lean back
  const lean = ss(f, 189, 197) * (1 - ss(f, 262, 285)); // then the forward lean toward the chair
  const point = f < 199 ? 0 : pop(f, 199, 5) * (1 - ss(f, 262, 276)); // the jab at the chair, landing on "chair"@204
  const lift = f < 213 ? 0 : f < 218 ? ss(f, 213, 218) : f < 220 ? 1 - ss(f, 218, 220) : 0; // the knee, 0..1
  const land = f >= STOMP && f < STOMP + 6 ? 1 - (f - STOMP) / 6 : 0; // the body sinks a little into the stomp
  return { tilt: -4 * inhale + 6 * lean, headUp: 0.035 * inhale, point, lift, crouch: 0.22 * land, red: redAt(f) };
};

// ---- Tesla (seated, gooning) ----
/** the zap on "kills" (-1 f): x-ray flashes 2 on / 2 off x4, a 3 f startle with 22 % overshoot, a 12 f freeze, 7 f settle */
export const ZAP = 240;
/** take D's imagined cutaway: a random man in the chair takes the same zap on "whoever" (sparks via takeA BURSTS) */
export const DREAM_ZAP = 610;
export const xrayAt = (f: number) => (f >= ZAP && f < ZAP + 14 && (f - ZAP) % 4 < 2 ? 1 : 0);
/** the startle body take: 0 before, 1.22 at +3, 1 through the freeze, settling to 0.35 by +22 */
export const shockAt = (f: number) => {
  const n = f - ZAP;
  if (n < 0) return 0;
  if (n < 3) return 1.22 * (1 - (1 - (n + 1) / 3) ** 2);
  if (n < 15) return 1 + 0.22 * (1 - smooth((n - 3) / 4));
  return 1 - 0.65 * smooth((n - 15) / 7);
};
/** the hair stands on end on the zap and sinks back while he recovers */
export const hairAt = (f: number) => (f < ZAP ? 0 : 1 - 0.7 * ss(f, 262, 282) - 0.3 * ss(f, 300, 330));
/** the goon: frozen from the zap, starting again on "Tesla doesn't even stop" (269) */
export const GO_AGAIN = 269;
export const gooningAt = (f: number) => (f < ZAP ? 1 : ss(f, GO_AGAIN, GO_AGAIN + 9));
/** "Pull the lever, I'm busy": his own words (voice frames) and the turn away from Edison: the head leads (338-345), the
 *  shoulders follow 2 f later over 7 f (340-347), chin up */
export const SAY: [number, number] = [341, 373];
export const turnAt = (f: number) => ss(f, 340, 347);
export const headLeadAt = (f: number) => ss(f, 338, 345);
/** facing away from the board (Edison is on the +x wall): his right, toward the back-left lens */
export const AWAY: [number, number] = [-0.87, 0.5];

/** smoke curling off his head after the zap */
export const SMOKE = 246;
/** sparks on the zap: strap buckles + the head electrode (fxA draws them with take A's bursts) */
const CH = CHAIR;
export const ZAP_SPARKS: { f: number; p: V3; n: number; v: number; up: number; seed: number }[] = [
  { f: ZAP, p: [CH[0], 1.755, CH[2] + 0.03], n: 40, v: 2.6, up: 0.6, seed: 61 },
  { f: ZAP, p: [CH[0] - 0.38, 0.83, CH[2] - 0.06], n: 26, v: 2.2, up: 0.5, seed: 62 },
  { f: ZAP + 1, p: [CH[0] + 0.38, 0.83, CH[2] + 0.16], n: 26, v: 2.2, up: 0.5, seed: 63 },
  { f: ZAP + 4, p: [CH[0] - 0.37, 0.72, CH[2] - 0.32], n: 18, v: 1.8, up: 0.5, seed: 64 },
  { f: ZAP + 8, p: [CH[0] + 0.37, 0.72, CH[2] - 0.32], n: 18, v: 1.8, up: 0.5, seed: 65 },
  { f: ZAP + 12, p: [CH[0], 1.755, CH[2] + 0.03], n: 14, v: 1.4, up: 0.5, seed: 66 },
];
/** bolts licking the seat during the zap (0..1) */
export const zapAt = (f: number) => (f < ZAP || f >= ZAP + 16 ? 0 : 1 - (f - ZAP) / 16);
