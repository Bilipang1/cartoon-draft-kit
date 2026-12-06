// Edison vs Tesla, take L (storyboard v2 card L + the user's note: "the zipper scene do a close up and show actual zipper
// closing scene. then zoom out and its a continuous shot as well"), f1798-1980, built 2026-11-13 overnight.
// VO: "So@1798 Tesla@1801 finishes@1811 gooning@1823-1837, zips@1844 his pants@1850-1864, and hands@1870 Edison@1878 the
// bulb@1894-1900, but he runs@1910 out@1918 before@1925 anyone@1933 can@1945 strap@1952 him in@1960-1967."
// One continuous shot after the 7 f dissolve back to the chamber:
//  (1) on Tesla finishing: a last big shudder, the relief face; he stands (1826-1838)
//  (2) the lens drops to a close-up of his fly: his fingers pinch the pull tab and a real 3D zipper closes (the slider climbs,
//      catches halfway, the teeth lock below it) 1844-1856
//  (3) ZOOM OUT into the two-shot with Edison (who strode over from the board during 1-2): Tesla holds out the glowing bulb,
//      Edison takes it in both hands on "Edison"/"the bulb", stunned
//  (4) Tesla runs for the back door; the lens cranes up over them and drops in ahead of him, backing through the door (he
//      bangs it open @1918) and down the corridor with him running at it; the guard, dusty from the wall, gets up and
//      reaches the doorway behind him with a strap @1945, too late
// REWORK 2026-11-13 (VideoHub notes 15 + 16): the dissolve lands on a FAR view so he stands up whole; a fast zoom with motion
// blur (WHIPS @1840) lands on his fly, hiding where the zipper comes in; the zipper is fixed to his fly, timed to "zips"@1844;
// EDISON (not Tesla) runs out with the bulb before anyone can strap him in; Tesla stays and watches him go, grinning.
import type { V3 } from "../../engine/math";
import { smooth, FPS } from "../../engine/math";
import { put, gait, turnTo, toCard, Stage, CamInfo } from "../../engine/act";
import { A, mir, mixA, REST_L, REST_R } from "../../engine/arms";
import { TESLA, EDISON, guard1890, ArmPose, FrontOpts } from "../../engine/toon";
import { SEAT_AT, SEAT_PULL } from "./takeA";
import { LEVER_SPOT } from "./takeF";
import { goonClock } from "./castLate";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const norm = (v: [number, number]): [number, number] => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const walkD = (f: number, a: number, b: number, L: number, ta = 6, tb = 8) => {
  const T = b - a, v = L / (T - (ta + tb) / 2), g = Math.max(0, Math.min(T, f - a));
  if (g < ta) return (v * g * g) / (2 * ta);
  if (g < T - tb) return (v * ta) / 2 + v * (g - ta);
  const r = T - g; return L - (v * r * r) / (2 * tb);
};

// ---------------- beats ----------------
export const L0 = 1798, SHUDDER = 1811, RELIEF = 1823, UP0 = 1823, UP1 = 1835, ZIP0 = 1845, ZIP1 = 1858, ZOOM = 1840;
export const OFFER = 1868, TAKE = 1880, RUN0 = 1906, DOOR_OPEN = 1912, DOOR_BANG = 1918, STRAP = 1945;
/** where he stands up to (between the chair and its leg rest, where take A's walk ended) */
export const STAND: [number, number] = [0.06, -2.72];
/** Edison's hand-off spot: to Tesla's right, clear of the witness */
export const E_TAKE: [number, number] = [1.0, -2.45];
const E_WALK: [number, number] = [1800, 1868];

// ---------------- Tesla ----------------
/** the run: round the chair's right, past the coil, through the back door, down the corridor */
// fix 2026-11-13 (Studio 1926-1943): r2's diagonal into the door put the open leaf (hinge x 2.4) over him, and dead-on down the
// corridor his run read as stiff straight legs (front-on cards open the stride only at 3/4). Now a 35 deg run lines him up
// with the door centre, and in the corridor he drifts to its left side so the lens (right side) keeps him at ~3/4.
// note 16: Edison runs it now, from his hand-off spot (E_TAKE) on the same line through the door
const RUN_PATH: [number, number][] = [[1.0, -2.45], [2.3, -3.7], [2.95, -4.6], [2.95, -5.3], [2.45, -9.0]]; // verifier r2: ends 1.5 m short of the lens (r1 ran into it @1975)
const RSEG = RUN_PATH.slice(1).map((p, i) => Math.hypot(p[0] - RUN_PATH[i][0], p[1] - RUN_PATH[i][1]));
const RLEN = RSEG.reduce((a, b) => a + b, 0);
/** metres run: ~3.3 m/s (a 5 f start); he reaches the door ~1940, just before the guard lifts the strap */
// verifier r1: 3.3 m/s read as a walk + reached the door with the guard; 3.75 m/s passes him on the strap
const runD = (f: number) => { const g = f - RUN0, v = 0.125; if (g <= 0) return 0; return Math.min(RLEN, g < 5 ? (v * g * g) / 10 : v * 2.5 + v * (g - 5)); };
const runAt = (d: number): { x: number; z: number; dir: [number, number] } => {
  let i = 0; while (i < RSEG.length - 1 && d > RSEG[i]) { d -= RSEG[i]; i++; }
  const a = RUN_PATH[i], b = RUN_PATH[i + 1], k = Math.min(1, d / RSEG[i]);
  return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, dir: norm([b[0] - a[0], b[1] - a[1]]) };
};
export const teslaPosL = (f: number) => {
  if (f < UP0) return { x: SEAT_AT[0], z: SEAT_AT[1] };
  const k = ss(f, UP0, UP1); return { x: SEAT_AT[0] + (STAND[0] - SEAT_AT[0]) * k, z: SEAT_AT[1] + (STAND[1] - SEAT_AT[1]) * k };
};
/** the zipper's pull tab (world, in his card plane at the fly) and the slider 0 (bottom) .. 1 (top), with a catch halfway */
export const zipK = (f: number) => {
  if (f < ZIP0) return 0;
  const u = (f - ZIP0) / (ZIP1 - ZIP0);
  if (u < 0.42) return 0.5 * smooth(u / 0.42);
  if (u < 0.55) return 0.5 + 0.02 * Math.sin(((u - 0.42) / 0.13) * Math.PI); // the catch
  return Math.min(1, 0.5 + 0.5 * smooth((u - 0.55) / 0.45));
};
export const FLY_Y0 = 0.84, FLY_Y1 = 1.04; // verifier r1: the r3 0.72-0.94 hung half below his torso, between the legs
export const flyAt = (R: [number, number]): V3 => [STAND[0] + R[0] * 0.0, 0, STAND[1] + R[1] * 0.0];
const grip = (cam: CamInfo, at: V3, w: V3, hold: ArmPose["hold"], len = 1.15): ArmPose => ({ e: [0, 0], h: toCard(cam, at, w), abs: true, len, natural: true, hold, front: true });
const LAP: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist" };
const camR = (cam: CamInfo): [number, number] => { const r = cam.right, l = Math.hypot(r.x, r.z) || 1; return [r.x / l, r.z / l]; };

/** the bulb from L on: beside his face (seated, pulled like his card) -> held out at the hand-off -> in Edison's hands */
export type BulbL = { w: V3; pull: number; glow: number; vis: boolean };
export const bulbL = (f: number, R: [number, number]): BulbL => {
  const t = teslaPosL(f), sit = 1 - ss(f, UP0, UP1);
  const face: V3 = [t.x + R[0] * 0.33, 1.14 + 0.38 * (1 - sit), t.z + R[1] * 0.33];
  const mid: V3 = [(STAND[0] + E_TAKE[0]) / 2 + 0.05, 1.22, (STAND[1] + E_TAKE[1]) / 2];
  const ed: V3 = [E_TAKE[0] - R[0] * 0.05, 1.18, E_TAKE[1] - R[1] * 0.05];
  let w = face;
  if (f >= OFFER) w = L3(face, mid, ss(f, OFFER, OFFER + 8));
  if (f >= TAKE) w = L3(mid, ed, ss(f, TAKE + 4, TAKE + 16));
  if (f >= RUN0) { const e = edisonPosL(f); w = [e[0] + R[0] * 0.02, 1.16, e[1] + R[1] * 0.02]; } // clutched to his chest as he runs
  return { w, pull: SEAT_PULL * sit, glow: 1, vis: true };
};
const SHAKE_L = A([-0.5, 0.2], [-0.72, -0.1], "open");
export const teslaL = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const R = camR(cam), p = teslaPosL(f), P: V3 = [p.x, 0, p.z], sit = 1 - ss(f, UP0, UP1), b = bulbL(f, R);
  let mode: FrontOpts["mode"] = sit > 0 ? "sit" : "stand", phase = 0, stride = 1, dir: [number, number] = [0, 1];
  const fast = f < SHUDDER ? 1 : 1 - ss(f, SHUDDER + 6, RELIEF);
  const gt = goonClock(f), lap = { ...LAP, smear: 0.9 * fast, pump: (gt * 0.21) % 1 };
  let l: ArmPose = f < RELIEF ? lap : mixA(LAP, REST_L, ss(f, RELIEF, UP0 + 2));
  let r: ArmPose | undefined = f < TAKE + 4 ? grip(cam, P, b.w, "grab") : mixA(A([0.4, 0.4], [0.5, 0.6], "open"), REST_R, ss(f, TAKE + 4, TAKE + 12));
  if (f >= ZIP0 - 4 && f < ZIP1 + 6) { // the zip: the left fingers pinch the pull tab and climb with it
    const y = FLY_Y0 + (FLY_Y1 - FLY_Y0) * zipK(f);
    l = grip(cam, P, [P[0] - R[0] * 0.035, y + 0.01, P[2] - R[1] * 0.035], "grab", 1.4); // verifier r1: the r1 hand fell short (len 1.1) and hid behind the slider; now it pinches the tab from beside it
  }
  if (f >= ZIP1 + 6 && f < RUN0) l = mixA(REST_L, A([-0.42, 0.5], [-0.3, 0.86], "fist"), ss(f, ZIP1 + 6, ZIP1 + 12)); // tugs the waistband straight
  if (f >= RUN0 + 4) { // note 16: he stays; turns to watch Edison bolt for the door, grinning
    const e = edisonPosL(f); dir = turnTo(norm([E_TAKE[0] - STAND[0], E_TAKE[1] - STAND[1]]), norm([e[0] - STAND[0], e[1] - STAND[1]]), ss(f, RUN0 + 4, RUN0 + 12));
  } else if (f >= OFFER - 4) dir = turnTo([0, 1], norm([E_TAKE[0] - STAND[0], E_TAKE[1] - STAND[1]]), ss(f, OFFER - 4, OFFER + 3));
  const shud = f >= SHUDDER && f < RELIEF ? Math.sin((f - SHUDDER) * 2.6) * (1 - (f - SHUDDER) / 12) : 0;
  const expr = f < SHUDDER ? "goon" : f < RELIEF ? "strain" : f < RUN0 ? "relief_open" : "grin";
  put(out, cam, t, TESLA, "tesla", 1, p.x, 0, p.z, {
    expr, swaps: [SHUDDER / FPS, RELIEF / FPS, RUN0 / FPS], mode, phase, stride,
    seat: sit > 0 ? 0.98 + 0.42 * (1 - sit) : undefined, chair: sit > 0 ? sit : undefined, pull: SEAT_PULL * sit || undefined,
    crouch: f >= UP0 && f < UP0 + 6 ? 0.12 : undefined,
    arms: { l, r: r ?? REST_R },
    tilt: 5 * shud + (fast > 0.5 && f < SHUDDER ? 2.2 * Math.sin(f * 1.4) : 0), headUp: f >= SHUDDER && f < RELIEF ? 0.04 * Math.abs(shud) : undefined,
    hairUp: f >= SHUDDER && f < RELIEF + 10 ? 0.6 * (1 - ss(f, RELIEF, RELIEF + 10)) : undefined,
  }, dir);
};

// ---------------- Edison ----------------
/** where Edison is: his walk over for the bulb, then (note 16) his run out through the back door */
export const edisonPosL = (f: number): [number, number] => {
  if (f >= RUN0) { const p = runAt(runD(f)); return [p.x, p.z]; }
  const d = eD(f); return [LEVER_SPOT[0] + EDIR[0] * d, LEVER_SPOT[1] + EDIR[1] * d];
};
const EL = Math.hypot(E_TAKE[0] - LEVER_SPOT[0], E_TAKE[1] - LEVER_SPOT[1]), EDIR = norm([E_TAKE[0] - LEVER_SPOT[0], E_TAKE[1] - LEVER_SPOT[1]]);
const eD = (f: number) => walkD(f, E_WALK[0], E_WALK[1], EL);
export const edisonL = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [x, z] = edisonPosL(f), P: V3 = [x, 0, z];
  const g = f >= RUN0 ? gait(runD, RUN0 - 1, f, "run", 3.75) : gait(eD, E_WALK[0] - 1, f, "march", 1.3);
  const toT = norm([STAND[0] - E_TAKE[0], STAND[1] - E_TAKE[1]]);
  let dir: [number, number] = f < E_WALK[0] + 6 ? turnTo([-0.95, -0.3], EDIR, ss(f, E_WALK[0], E_WALK[0] + 6)) : f < E_WALK[1] - 5 ? EDIR : turnTo(EDIR, toT, ss(f, E_WALK[1] - 5, E_WALK[1] + 3));
  if (f >= RUN0) dir = turnTo(toT, runAt(runD(f)).dir, ss(f, RUN0, RUN0 + 5)); // bolts for the door with the bulb
  let arms: FrontOpts["arms"] = g.mode === "stand" ? { l: REST_L, r: REST_R } : undefined;
  if (f >= TAKE - 2) { // both hands round the bulb
    const b = bulbL(f, camR(cam)).w;
    arms = { l: grip(cam, P, [b[0], b[1] + 0.03, b[2]], "grab", 1.0), r: grip(cam, P, [b[0], b[1] + 0.05, b[2]], "grab", 1.0) };
  }
  const expr = f < TAKE ? "stern" : f < RUN0 - 4 ? "shock" : "nervous";
  put(out, cam, t, EDISON, "edison", 2, x, 0, z, { expr, swaps: [TAKE / FPS, (RUN0 - 4) / FPS], mode: g.mode, phase: g.phase, stride: g.stride, arms, tilt: f >= RUN0 ? 9 * ss(f, RUN0, RUN0 + 6) : undefined }, dir);
};

// ---------------- the guard (in the corridor since H) ----------------
// MINE: he is the one who opens the back door from the corridor (1912-1918, the bang), dusty, a strap in his hand, coming to
// strap Tesla in; he sees Tesla running at him and steps aside (1922-1928); Tesla is out past him ~1940 and he lifts the strap
// on "can strap"@1945, too late. (He got up and reached the door behind the wall, unseen, after H.)
const G_OPEN: [number, number] = [3.25, -5.85], G_SIDE: [number, number] = [3.72, -5.8]; // verifier r2: further aside (at 3.55 his hand read as on Tesla's shoulder)
const G_LAND: [number, number] = [2.495, -6.006]; // takeH LAND
const gPos = (f: number): [number, number] => {
  if (f < 1906) { const k = ss(f, 1880, 1906); return [G_LAND[0] + (G_OPEN[0] - G_LAND[0]) * k, G_LAND[1] + (G_OPEN[1] - G_LAND[1]) * k]; }
  const k = ss(f, 1922, 1928); return [G_OPEN[0] + (G_SIDE[0] - G_OPEN[0]) * k, G_OPEN[1] + (G_SIDE[1] - G_OPEN[1]) * k];
};
/** the door: shut until the guard pulls it open into the corridor (1912-1918), a little bounce off the wall */
export const doorL = (f: number) => (f < DOOR_OPEN ? 0 : f < DOOR_BANG ? smooth((f - DOOR_OPEN) / (DOOR_BANG - DOOR_OPEN)) : 1 - 0.06 * Math.exp(-(f - DOOR_BANG) / 4) * Math.abs(Math.sin((f - DOOR_BANG) * 0.9)));
export const guardL = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < 1880) { put(out, cam, t, guard1890(0), "guard", 3, G_LAND[0], 0, G_LAND[1], { expr: "dazed", mode: "sit", seat: 0.3, splay: 1, hat: null, noBlob: true }, [0.3, -1]); return; }
  if (f < DOOR_OPEN) { // up and to the door, behind the wall
    const [x, z] = gPos(f), up = ss(f, 1880, 1890), d = (g: number) => Math.hypot(G_OPEN[0] - G_LAND[0], G_OPEN[1] - G_LAND[1]) * ss(g, 1880, 1906), gg = gait(d, 1879, f, "stroll", 1.0);
    put(out, cam, t, guard1890(0), "guard", 3, x, 0, z, { expr: "dazed", mode: up < 1 ? "sit" : gg.mode, phase: gg.phase, stride: gg.stride, seat: up < 1 ? 0.3 + 1.1 * up : undefined, hat: null, noBlob: true }, [0.6, 0.6]);
    return;
  }
  const [x, z] = gPos(f), strapUp = ss(f, STRAP - 4, STRAP + 2), pullK = 1 - ss(f, DOOR_BANG, DOOR_BANG + 4);
  const raised = A([0.42, -0.05], [0.62, -0.5], "grab"), pulling = A([-0.5, 0.2], [-0.85, 0.25], "grab");
  put(out, cam, t, guard1890(0), "guard", 3, x, 0, z, {
    expr: f < 1920 ? "stern" : f < STRAP ? "shock" : "dazed", swaps: [1920 / FPS, STRAP / FPS],
    arms: { l: mixA(REST_L, pulling, pullK), r: mixA(A([0.4, 0.35], [0.36, 0.7], "grab"), raised, strapUp) },
    tilt: 3 * Math.sin(f * 0.21), hat: null, // dusty and hatless: his kepi stayed in the wall
    crouch: f >= 1922 && f < 1928 ? 0.12 : undefined,
  }, f < 1924 ? [-0.45, 0.9] : turnTo([-0.45, 0.9], [-0.7, -0.7], ss(f, 1934, 1944)));
};
/** the strap in his screen-right hand (world, in his card plane) */
export const strapAt = (f: number, R: [number, number]): { w: V3; vis: boolean } => {
  const [x, z] = gPos(f), k = ss(f, STRAP - 4, STRAP + 2);
  return { w: [x + R[0] * (0.3 + 0.1 * k), 0.85 + 0.8 * k, z + R[1] * (0.3 + 0.1 * k)], vis: f >= DOOR_OPEN };
};

// ---------------- the camera (shot 13) ----------------
export const L_KEYS = [
  K(1790, [-2.45, 1.75, 0.55], [0.05, 1.0, -3.0], 50),       // (under the dissolve) a FAR front 3/4: the chair, Tesla whole (note 15)
  K(1822, [-2.3, 1.72, 0.4], [0.05, 1.02, -3.0], 49),         // (1) slow creep through the shudder + relief
  K(1836, [-2.15, 1.68, 0.25], [0.06, 1.0, -2.8], 49),        //     he stands, whole
  K(1846, [-0.38, 0.92, -1.76], [0.06, 0.9, -2.72], 42),      // (2) the fast zoom (motion blur @1840) lands on his fly: the zipper close-up
  K(1860, [-0.35, 0.93, -1.8], [0.06, 0.91, -2.72], 42),
  // verifier r1: the r1 two-shot lens cut the witness at the right edge (1882-1902) and its crane passed through Edison's head (1912)
  K(1878, [-1.9, 1.55, -0.1], [0.4, 1.2, -2.62], 54),         // (3) ZOOM OUT into the two-shot with Edison (Tesla left, Edison right), witness out
  K(1898, [-1.75, 1.52, -0.25], [0.4, 1.2, -2.62], 54),        // verifier r1: wider (Tesla cut left + top @1875-1890)        //     the hand-off
  // fix 2026-11-13 (Studio 1912: the r2 crane went straight over them = a blurred, tilted floor frame, his face cut): it now
  // swings round the ROOM side, high over the witness, keeping both in frame, then drops in ahead of him on his way to the door
  K(1906, [0.0, 3.3, 0.4], [0.5, 1.2, -2.8], 52),            // (4) up and right, high over the witness (>= 2 m off his head), as he turns to run...
  K(1914, [3.7, 3.4, -1.6], [0.9, 1.2, -3.2], 52),            //     ...round the board side, high (Edison 2.9 m off, small, beside Tesla, not over him) as he watches him go...
  K(1922, [3.0, 1.5, -5.2], [2.0, 1.2, -3.6], 51),            //     ...dropping in through the door ahead of him (>= 2 m), looking back at him running at us
  K(1930, [3.05, 1.42, -6.05], [2.6, 1.2, -4.2], 51),         //     backing out into the corridor (he bangs it open @1918), staying ~2 m ahead
  K(1950, [3.5, 1.38, -8.5], [3.15, 1.15, -5.8], 52),          //     down the corridor on its right side (he drifts left: a 3/4 run), the guard at the doorway behind him lifting the strap @1945
  // verifier r2: he caught the lens up at the corridor's end (face cut @1975): his run now ends at z -9.0, the lens backs to
  // the corridor's far end ahead of him
  K(1966, [3.35, 1.6, -10.6], [2.6, 1.2, -8.0], 56),
  K(1982, [3.3, 1.72, -11.1], [2.45, 1.22, -9.0], 58),
];
