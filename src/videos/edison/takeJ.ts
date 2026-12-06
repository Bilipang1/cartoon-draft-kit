// Edison vs Tesla, take J (storyboard v2 card J + the user's note: "a science explainer properly in 2.5d with good high quality
// anatomy to show, first his actions then the science. and also show the heart like real heart give it a beating
// animation"), f1409-1670, the lecture hall (set.ts buildHall, the stageTesla dressing), built 2026-11-13 overnight.
// VO: "You see@1409, Tesla@1421 used to run@1439 hundreds@1443 of thousands@1463 of volts@1479 through his own body@1496-1505 on
// stage@1519-1529 because@1529 his current@1542 flips@1550 back and forth@1561-1580 so fast@1580-1600, it slides@1606 over your
// skin@1620-1634 instead of stopping@1650 your heart@1658-1670."
// The take:
//  (1) out of I's white blaze into the hall: a flight from the back of the hall (Tesla small on the stage ahead from the first
//      frame) down the aisle over the audience's heads, late speed peak, hard brake ~1452, whole body + the big coil
//  (2) 1440-1529 HIS ACTIONS: arcs from the coil's crown into his raised hand, through him, out into a glowing tube in his other
//      hand (it lights up); the lens drifts round to bring the coil in
//  (3) 1529-1670 THE SCIENCE (2.5D): a slow ~36 deg orbit closing to chest-up. On "because" he turns x-ray (the take-B look:
//      blue body, white bones, ink kept) with the user's REAL heart model in his chest, beating lub-dub (~70 bpm). "flips back
//      and forth": bright pulses run along his skin and reverse, faster and faster; "slides over your skin": a thin glowing
//      sheath hugs the outline; "instead of stopping your heart": the heart beats on, calm, and lights up on "heart"
import type { V3 } from "../../engine/math";
import { smooth } from "../../engine/math";
import { put, toCard, Stage, CamInfo } from "../../engine/act";
import { TESLA, witness, BANKER, ArmPose } from "../../engine/toon";
import { HALL } from "./set";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const hh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

// REWORK 2026-11-13 (VideoHub notes 9 + 10): the current's path is shown step by step: the arc hits his raised hand, a bright
// pulse runs down that arm, across his chest, out along the other arm, and the tube in that hand SWITCHES ON when it arrives
// (TUBE_ON); the lens frames him whole, centre-left, with the coil's crown behind him upper right (no empty middle).
export const TUBE_ON = 1458;
export const J0 = 1409, ARCS = 1439, BECAUSE = 1529, FLIPS = 1550, FAST = 1580, SLIDES = 1606, STOP = 1650, HEART = 1658, J1 = 1670;
const SY = HALL.stageY;
/** Tesla on the stage, in front of the lecture table, facing the audience; the big coil behind him to his left */
export const T_AT: V3 = [59.65, SY, -4.72];
export const COIL_CROWN: V3 = [HALL.cx + 2.7, SY + 1.8 * 1.6, HALL.stageZ - 2.2];
const camR = (cam: CamInfo): [number, number] => { const r = cam.right, l = Math.hypot(r.x, r.z) || 1; return [r.x / l, r.z / l]; };
const inCard = (R: [number, number], dx: number, y: number, fwd = 0, to: [number, number] = [0, 1]): V3 => [T_AT[0] + R[0] * dx + to[0] * fwd, SY + y, T_AT[2] + R[1] * dx + to[1] * fwd];
/** his hands in the card plane: the raised one (screen right, toward the coil) and the tube hand (screen left) */
export const handsJ = (f: number, R: [number, number]) => {
  const up = ss(f, 1428, 1440);
  return { raised: inCard(R, 0.34 + 0.12 * up, 1.25 + 0.75 * up), tube: inCard(R, -0.38 - 0.06 * up, 1.0 + 0.5 * up) };
};
/** the heart (in his chest, his left = screen right of centre), beat 0..1 squeeze (lub, then a smaller dub), ~70 bpm */
export const heartAt = (f: number, R: [number, number]) => {
  const per = 25.7, ph = ((f - BECAUSE) % per) / per;
  const bump = (c: number, w: number) => Math.exp(-(((ph - c) / w) ** 2));
  const beat = bump(0.06, 0.05) + 0.55 * bump(0.24, 0.05);
  return { w: inCard(R, 0.07, 1.2), vis: f >= BECAUSE + 2 && f < J1 + 8, beat, pop: Math.min(1, (f - BECAUSE - 2) / 6), lit: ss(f, HEART - 2, HEART + 6) };
};

// ---------------- the cast ----------------
const grip = (cam: CamInfo, at: V3, w: V3, hold: ArmPose["hold"]): ArmPose => ({ e: [0, 0], h: toCard(cam, at, w), abs: true, len: 1.2, natural: true, hold, front: true });
/** the audience: seated in the front rows facing the stage (seen from behind in the flight) */
const AUD: [number, number, number][] = [[57.95, -2.0, 0], [59.1, -0.95, 1], [61.05, -2.0, 2], [62.2, -0.95, 3], [56.8, -0.95, 1], [61.05, 0.1, 0], [58.0, 0.1, 2]];
export const stageJ = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const R = camR(cam), h = handsJ(f, R), P: V3 = [T_AT[0], SY, T_AT[2]];
  const x = f >= BECAUSE ? 1 : 0;
  put(out, cam, t, TESLA, "teslaJ", 1, T_AT[0], SY, T_AT[2], {
    expr: f < ARCS ? "smile_closed" : f < BECAUSE ? "grin" : "smile", swaps: [ARCS / 30, BECAUSE / 30],
    arms: { l: grip(cam, P, h.tube, "grab"), r: grip(cam, P, h.raised, "open") },
    hairUp: f >= ARCS ? 0.5 + 0.15 * Math.sin(f * 0.6) : undefined, // his hair lifts in the field
    xray: x ? 0.45 : undefined, /* verifier r2: 0.62 left his face near-black navy */ /* verifier r1: full x-ray (skull face) read as the death flash; 0.62 = a translucent blue body, his face showing through */ tilt: f >= ARCS && f < BECAUSE ? 1.2 * Math.sin(f * 1.3) : 0,
  }, [0, 1]);
  AUD.forEach(([ax, az, v], i) => {
    const o = i === 5 ? BANKER : witness(v);
    put(out, cam, t, o, `aud${i}`, 30 + i, ax, 0, az, { expr: f >= ARCS && f < BECAUSE ? "shock" : "neutral", mode: "sit", seat: 0.98, chair: 1, pull: 0.4, swaps: [(ARCS + 2 + 3 * i) / 30] }, [0, -1]);
  });
};

// ---------------- the electricity ----------------
type BoltReq = { a: V3; b: V3; seed: number; amp: number; col: [number, number, number]; w: number };
/** his outline in the card plane (dx, height above the stage), from the raised hand / the tube hand down to the feet */
const SIDE_R: [number, number][] = [[0.46, 2.0], [0.24, 1.5], [0.2, 1.1], [0.17, 0.72], [0.1, 0.38], [0.1, 0.03]];
const SIDE_L: [number, number][] = [[-0.44, 1.5], [-0.24, 1.5], [-0.2, 1.1], [-0.17, 0.72], [-0.1, 0.38], [-0.1, 0.03]];
const along = (P: [number, number][], u: number): [number, number] => {
  const n = P.length - 1, x = Math.max(0, Math.min(0.9999, u)) * n, i = Math.floor(x), k = x - i;
  return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k];
};
export const jBolts = (f: number, R: [number, number] | null, out: BoltReq[]) => {
  if (f < 1405 || f > J1 + 6 || !R) return;
  const h = handsJ(f, R), to: [number, number] = [-R[1], R[0]]; // toward the lens (the card's front), so the glow sits on him
  const at = (p: [number, number], fwd = 0.04) => inCard(R, p[0], p[1], fwd, to);
  // (2) his actions: coil crown -> raised hand; a glow running through him; out into the tube
  if (f >= ARCS - 2 && f < BECAUSE + 4) {
    const k = ss(f, ARCS - 2, ARCS + 4) * (1 - ss(f, BECAUSE - 4, BECAUSE + 4));
    for (let s = 0; s < 3; s++) if (hh(f, s) > 0.25) out.push({ a: COIL_CROWN, b: h.raised, seed: f * 23 + s, amp: 0.5, col: [2.4 * k, 2.2 * k, 4.4 * k], w: s ? 0.006 : 0.012 });
    for (let s = 0; s < 4; s++) { const th = hh(f, s + 30) * 6.28, L = 0.3 + 0.5 * hh(f, s + 40); out.push({ a: COIL_CROWN, b: [COIL_CROWN[0] + Math.cos(th) * L, COIL_CROWN[1] + (hh(f, s + 50) - 0.3) * L, COIL_CROWN[2] + Math.sin(th) * L], seed: f * 29 + s, amp: 0.2, col: [1.9 * k, 1.6 * k, 3.4 * k], w: 0.005 }); }
    // through his body: hand -> shoulder -> across the chest -> the other shoulder -> the tube hand. The current's front runs
    // the path from ARCS + 3 to TUBE_ON (a bright head, the lit trail behind it), then the whole path stays lit and crackles
    const path = [h.raised, at([0.22, 1.5]), at([0, 1.35]), at([-0.22, 1.5]), h.tube], n = path.length - 1;
    const run = ss(f, ARCS + 3, TUBE_ON) * n;
    for (let i = 0; i < n; i++) {
      const lit = Math.max(0, Math.min(1, run - i)); if (lit <= 0) break;
      const a = path[i], b: V3 = [a[0] + (path[i + 1][0] - a[0]) * lit, a[1] + (path[i + 1][1] - a[1]) * lit, a[2] + (path[i + 1][2] - a[2]) * lit];
      const front = lit < 1, hot = front ? 1.6 : f < TUBE_ON + 6 ? 1.2 : 1;
      if (front || hh(f, i + 60) > 0.2) out.push({ a, b, seed: f * 41 + i, amp: 0.06, col: [2.6 * k * hot, 2.8 * k * hot, 4.2 * k * hot], w: front ? 0.016 : 0.008 });
    }
  }
  if (f < FLIPS - 4) return;
  // (3) "flips back and forth": pulses running along the skin on both sides, reversing; faster on "so fast"
  const per = f < FAST ? 14 : f < SLIDES ? 7 : 5, cyc = Math.floor((f - FLIPS) / per), u0 = ((f - FLIPS) % per) / per, dirUp = cyc % 2 === 0;
  const k = f < SLIDES ? 1 : 1 - 0.7 * ss(f, STOP - 6, STOP + 6);
  for (const S of [SIDE_R, SIDE_L]) for (let p = 0; p < 2; p++) {
    const u = (dirUp ? 1 - u0 : u0) * 0.5 + p * 0.5;
    const a = along(S, u - 0.05), b = along(S, u + 0.05);
    out.push({ a: at(a), b: at(b), seed: f * 7 + p, amp: 0.02, col: [3.6 * k, 3.4 * k, 1.6 * k], w: 0.014 });
  }
  // "slides over your skin": the sheath, short segments lit all along the outline, flickering
  if (f >= SLIDES - 2) {
    const s = ss(f, SLIDES - 2, SLIDES + 6) * (1 - 0.6 * ss(f, STOP, STOP + 10));
    for (const S of [SIDE_R, SIDE_L]) for (let i = 0; i < 14; i++) if (hh(f, i + (S === SIDE_R ? 0 : 50)) > 0.35) {
      const u = i / 14, a = along(S, u), b = along(S, u + 1 / 14);
      out.push({ a: at(a, 0.05), b: at(b, 0.05), seed: f * 13 + i, amp: 0.015, col: [1.6 * s, 2.6 * s, 3.6 * s], w: 0.007 });
    }
  }
};

// ---------------- the camera (shot 11) ----------------
const C: V3 = [T_AT[0], 2.05, T_AT[2]];
const orb = (az: number, r: number, y: number): V3 => [C[0] + r * Math.sin((az * Math.PI) / 180), y, C[2] + r * Math.cos((az * Math.PI) / 180)];
export const J_KEYS = [
  K(1400, [60.1, 3.4, 5.3], [59.8, 2.1, -4.7], 50),         // (1) back of the hall, high over the aisle: Tesla small on the stage ahead
  K(1418, [60.05, 3.25, 3.4], [59.75, 2.1, -4.72], 50),      //     the flight starts slow (out of the white)...
  K(1440, [59.75, 2.6, 0.0], [59.7, 2.1, -4.72], 50),        //     ...speeding over the heads (the late peak)...
  K(1454, [59.35, 2.25, -1.45], [59.85, 2.15, -4.8], 50),    //     ...hard brake: whole body + the coil's crown
  // note 10: the r1 lens put Tesla on the far left and the coil on the far right (an empty blackboard between): from his
  // front-left the coil's crown sits just behind his raised hand, upper right; both hands + the tube in frame (note 9)
  K(1472, [57.95, 2.12, -2.05], [60.15, 2.12, -4.95], 52),   // (2) round to his front-left: the current runs hand -> chest -> tube (TUBE_ON)
  K(1500, [57.2, 2.45, -3.4], [60.25, 2.15, -5.0], 52),       // verifier r1: a 25 deg arc + rise (it read as a hold)
  // user 2026-11-13: "the explainer scene camera is too static and boring": a ~100 deg orbit with a move on every beat
  K(1529, orb(-40, 2.9, 2.15), C, 52),                       // "because": the x-ray look comes on, whole body
  K(1550, orb(-12, 2.2, 2.6), [C[0], 1.95, C[2]], 50),        // "flips": rises + swings in, looking down on the pulses
  K(1568, orb(12, 2.5, 1.7), [C[0], 2.05, C[2]], 52),         // "back and forth": drops low and swings past his front
  K(1588, orb(34, 2.8, 2.25), [C[0] + 0.03, 2.4, C[2]], 54),  // verifier r1: wider (head was 10-20 % from the top, hands cut)   // "so fast": in tighter as the pulses speed up
  K(1612, orb(52, 3.0, 2.45), [C[0], 2.4, C[2]], 54),         // "slides over your skin": round his side, the sheath on his outline
  K(1640, orb(34, 2.8, 2.45), [C[0] + 0.04, 2.4, C[2]], 53), // "instead of stopping": pushing in toward his chest
  K(1660, orb(18, 2.6, 2.45), [C[0] + 0.05, 2.38, C[2]], 52), // "heart": chest-up on the beating heart as it lights
  K(1676, orb(12, 2.5, 2.45), [C[0] + 0.05, 2.38, C[2]], 52),
];
/** flight streaks only while the lens dives down the aisle */
export const J_FLY: [number, number, number] = [1412, 1452, 1.0];
