// Pudding short: TEST RUN timeline (2026-11-10, user: "without the vo do me a test video run assuming the timestamps").
// out/pudding/STORYBOARD_v1.md as takes: word frames are estimates at 3.7 words/s until the VO's words.json exists.
// Each take = one continuous lens (Catmull-Rom through keys + a slow creep), its set toggles, cards, rigs and carts.
// `x` = the dissolve length INTO a take (place / time changes only); 0 = the take continues the previous lens.
// shortcut: animatic level (poses switch per beat, no props in hands, no sparks / shelf rows / sound); full acting comes
// after the VO re-time and the sequence-sheet approval.
import * as THREE from "three";
import type { View, Shot, CardState, StoryDef } from "./World";
import { NIGHT_OUT, STORE_LIGHT } from "./World";
import { GUY, CASHIER, MANAGER, SALESMAN, NEIGHBOR_W, NEIGHBOR_M, volunteer, Outfit, FrontOpts } from "./toon";

type XYZ = [number, number, number];
export type Cam = { p: XYZ; l: XYZ; fov: number };
export type Key = { f: number; p: XYZ; l: XYZ; fov?: number };
type Arms = FrontOpts["arms"];
const F = 0.15; // store floor, sidewalks, lawns
const GF = 0.17; // garage slab
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => { const t = clamp01(x); return t * t * t * (t * (6 * t - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: XYZ, b: XYZ, t: number): XYZ => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** a lens through timed keys: Catmull-Rom (no dead stops at inner keys), eased into the first and out of the last key */
export const keys = (K: Key[]) => {
  const fov0 = K[0].fov ?? 52; let fv = fov0; const KK = K.map((k) => ({ ...k, fov: (fv = k.fov ?? fv) }));
  const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  return (f: number): Cam => {
    if (f <= KK[0].f) return { p: KK[0].p, l: KK[0].l, fov: KK[0].fov };
    const n = KK.length - 1;
    if (f >= KK[n].f) return { p: KK[n].p, l: KK[n].l, fov: KK[n].fov };
    let i = 0; while (KK[i + 1].f < f) i++;
    let t = (f - KK[i].f) / (KK[i + 1].f - KK[i].f);
    if (n === 1) t = ss(t); else if (i === 0 || i === n - 1) t = ss(t) * 0.5 + t * 0.5; // soft ease into the first / out of the last key
    const P = (k: number) => KK[Math.max(0, Math.min(n, k))];
    const c3 = (g: (k: Key & { fov: number }) => XYZ): XYZ => [0, 1, 2].map((a) => cr(g(P(i - 1))[a], g(P(i))[a], g(P(i + 1))[a], g(P(i + 2))[a], t)) as XYZ;
    return { p: c3((k) => k.p), l: c3((k) => k.l), fov: lerp(KK[i].fov, KK[i + 1].fov, ss(t)) };
  };
};
/** blend two lens functions over [f0, f1] (smootherstep) */
export const blend = (A: (f: number) => Cam, B: (f: number) => Cam, f0: number, f1: number) => (f: number): Cam => {
  const t = ss((f - f0) / (f1 - f0)); if (t <= 0) return A(f); if (t >= 1) return B(f);
  const a = A(f), b = B(f); return { p: lerp3(a.p, b.p, t), l: lerp3(a.l, b.l, t), fov: lerp(a.fov, b.fov, t) };
};
/** piecewise path through timed points, eased per leg (walks start and stop) */
export const path = (P: [number, XYZ][]) => (f: number): XYZ => {
  if (f <= P[0][0]) return P[0][1];
  for (let i = 0; i < P.length - 1; i++) if (f <= P[i + 1][0]) return lerp3(P[i][1], P[i + 1][1], ss((f - P[i][0]) / (P[i + 1][0] - P[i][0])));
  return P[P.length - 1][1];
};
/** a value that steps through timed states, each blended in over `d` frames */
export const steps = (S: [number, number][], d = 7) => (f: number) => { let v = S[0][1]; for (let i = 1; i < S.length; i++) v = lerp(v, S[i][1], ss((f - S[i][0]) / d)); return v; };
/** pick the last state whose frame has passed */
const at = <T,>(S: [number, T][]) => (f: number): T => { let v = S[0][1]; for (const [k, x] of S) if (f >= k) v = x; return v; };
/** lip flaps inside [a, b] windows (only the quoted lines) */
const TALK = [1, 3, 2, 0, 2, 3, 1, 2];
const talkAt = (W: [number, number][]) => (f: number) => (W.some(([a, b]) => f >= a && f <= b) ? TALK[Math.floor(f / 3) % TALK.length] : undefined);

// arm poses (card units as the cast sheet)
const EAR_R: Arms = { r: { e: [0.48, 0.12], h: [0.3, -0.5], hold: "fist", front: true } };
const BELLY: Arms = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const HIPS: Arms = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
const WHISPER: Arms = { r: { e: [0.3, 0.15], h: [0.06, -0.4], hold: "palm", front: true } };
const CUP: Arms = { l: { e: [-0.3, 0.15], h: [-0.06, -0.42], hold: "palm", front: true }, r: { e: [0.3, 0.15], h: [0.06, -0.42], hold: "palm", front: true } };
const PUSH: Arms = { l: { e: [-0.3, 0.35], h: [-0.12, 0.55], hold: "fist", front: true }, r: { e: [0.3, 0.35], h: [0.12, 0.55], hold: "fist", front: true } };
const REACH_R: Arms = { l: { e: [0.25, 0.1], h: [0.75, -0.02], hold: "grab", front: true }, r: { e: [0.6, -0.05], h: [1.0, -0.12], hold: "grab", front: true } };
const PULL: Arms = { l: { e: [-0.4, 0.25], h: [-0.55, 0.42], hold: "grab", front: true }, r: { e: [0.05, 0.3], h: [-0.25, 0.45], hold: "grab", front: true } };
const TABLE: Arms = { l: { e: [-0.32, 0.38], h: [-0.1, 0.58], hold: "grab", front: true }, r: { e: [0.32, 0.38], h: [0.14, 0.6], hold: "grab", front: true } };
const TABLE2: Arms = { l: { e: [-0.32, 0.4], h: [-0.18, 0.62], hold: "grab", front: true }, r: { e: [0.32, 0.36], h: [0.22, 0.52], hold: "grab", front: true } };
const SCAN: Arms = { l: { e: [-0.45, 0.3], h: [-0.7, 0.32], hold: "grab", front: true }, r: { e: [0.3, 0.35], h: [0.1, 0.5], hold: "fist", front: true } };
const SCAN2: Arms = { l: { e: [-0.4, 0.3], h: [-0.3, 0.45], hold: "grab", front: true }, r: { e: [0.3, 0.35], h: [0.1, 0.5], hold: "fist", front: true } };
const OPEN: Arms = { l: { e: [-0.5, 0.1], h: [-0.7, -0.15], hold: "open" }, r: { e: [0.5, 0.1], h: [0.7, -0.15], hold: "open" } };
const DROP: Arms = { l: { e: [-0.3, 0.45], h: [-0.15, 0.85], hold: "grab", front: true }, r: { e: [0.3, 0.45], h: [0.15, 0.85], hold: "grab", front: true } };
const FAN: Arms = { r: { e: [0.45, 0.0], h: [0.55, -0.45], hold: "fan", front: true } };
const alt = (A: Arms, B: Arms, f0: number, f1: number, per = 12) => (f: number) => (f >= f0 && f < f1 && Math.floor((f - f0) / per) % 2 ? B : A);

/** a character in a take: where its soles are, where it faces (deg, 0 = +z, 90 = +x; default = its walking direction),
 *  and its per-frame drawing options */
type Actor = { key: string; o: Outfit; seed: number; at: (f: number) => XYZ; dir?: (f: number) => number; opts?: (f: number) => FrontOpts; mode?: FrontOpts["mode"]; k?: number };
type Take = { id: string; a: number; b: number; x: number; view: Omit<View, "pos" | "look" | "fov">; cam: (f: number) => Cam; creep?: number;
  set?: (f: number) => Partial<View>; actors?: Actor[]; drives?: (f: number) => NonNullable<Shot["drives"]>; carts?: (f: number) => NonNullable<Shot["carts"]>;
  plane?: (f: number) => Shot["plane"]; heroHide?: boolean };

const stand = (p: XYZ) => () => p;
const fixed = (d: number) => () => d;
const blink = (seed: number) => (f: number) => ((f + seed * 23) % 67 < 3 ? 1 : 0);
const actor = (key: string, o: Outfit, seed: number, a: (f: number) => XYZ, dir: ((f: number) => number) | undefined, opts: (f: number) => FrontOpts, mode?: FrontOpts["mode"], k?: number): Actor =>
  ({ key, o, seed, at: a, dir, opts: (f) => ({ blink: blink(seed)(f), seed, ...opts(f) }), mode, k });

// ================================ the takes ================================
const IN = { light: "interior" as const, sky: "day" as const, over: STORE_LIGHT, R: 24 };
const DAY = { light: "day" as const, sky: "day" as const };
const NIGHT = { light: "night" as const, sky: "night" as const, over: NIGHT_OUT };

// A hook (0-150): ground-level down aisle 7, the guy pushes his cart in, sweeps the pudding shelf bare
const guyA = path([[0, [2.2, F, -27.0]], [55, [2.25, F, -19.6]]]);
// B checkout (150-292): backward fly-over the gondolas onto lane 2
// C front / every store / bumper (292-540)
const guyC1 = path([[288, [6.0, F, 0.4]], [342, [6.2, F, 2.6]]]);
const guyC1b = path([[334, [5.6, F, 0.4]], [384, [5.8, F, 2.8]]]);
const redRoad = (f: number): XYZ => [-6 - 0.75 * (f - 380), 0, 59.2];
const redLot = (f: number): XYZ => [-3.4, 0, -1 + 0.38 * (f - 478)];
// E trucks (882-1050)
const truckX = (f: number) => -42 + 0.4 * (f - 882);
const guyE2 = path([[1012, [6.0, F, 0.3]], [1050, [6.1, F, 2.4]]]);
// E3 driveway: in, nose to the cases, reverse out onto the street
const redDrive = path([[1046, [-295.5, 0.0, 9.5]], [1080, [-295.5, 0.21, 1.9]], [1092, [-295.5, 0.21, 1.9]], [1124, [-295.5, 0.0, 10.4]]]);
// G1 the manager's night drive (west along the hero street)
const mgrX = (f: number) => -266 - 0.27 * (f - 1392);
const mgrCar = (f: number): XYZ => [mgrX(f), 0, 11.2];
const followMgr = (f: number): Cam => { const c = mgrCar(Math.min(f, 1525)); return { p: [c[0] - 4.2, 1.35, c[2] + 3.4], l: [c[0] - 0.2, 1.05, c[2] + 0.2], fov: 46 }; };
// I2: the airliner climbing east over the hero street
const planeAt = (f: number): XYZ => [-360 + 1.1 * (f - 2047), 105 + 0.3 * (f - 2047), -95 - 0.3 * (f - 2047)];

const TAKES: Take[] = [
  { id: "A hook", a: 0, b: 150, x: 0, view: { ...IN, name: "A", cInf: 1, az: 150, el: 74 },
    cam: keys([{ f: 0, p: [1.85, 0.42, -12.4], l: [2.0, 0.75, -24], fov: 52 }, { f: 45, p: [2.0, 0.95, -13.4], l: [2.15, 1.0, -21.5] }, { f: 80, p: [2.45, 1.35, -15.2], l: [2.55, 1.0, -19.8] },
      { f: 125, p: [2.35, 1.45, -15.0], l: [2.6, 1.0, -19.7] }, { f: 150, p: [2.0, 1.95, -14.4], l: [2.3, 1.1, -19.4] }]),
    set: (f) => ({ pud: f >= 128 ? "empty" : undefined }),
    actors: [actor("guyA", GUY, 1, guyA, steps([[0, 0], [58, 55]], 8), (f) => ({ expr: f < 130 ? "smile_closed" : "grin", arms: f < 60 ? PUSH : alt(REACH_R, PULL, 64, 140, 12)(f) }))],
    carts: (f) => { const g = guyA(f); return [{ at: [g[0] - 0.15, F, g[2] + 0.95], yaw: 0 }]; } },
  { id: "B checkout", a: 150, b: 292, x: 0, view: { ...IN, name: "B", cInf: 1, az: 140, el: 72, R: 28, pud: "empty" },
    cam: keys([{ f: 150, p: [2.0, 1.95, -14.4], l: [2.3, 1.1, -19.4], fov: 52 }, { f: 170, p: [0.6, 3.5, -13.0], l: [-5, 2.4, -7.5] }, { f: 195, p: [-7.5, 3.4, -1.6], l: [-10.3, 1.4, -5.6] },
      { f: 215, p: [-12.3, 1.95, -0.6], l: [-10.3, 1.1, -5.4], fov: 54 }, { f: 292, p: [-12.0, 1.85, -1.3], l: [-10.3, 1.15, -5.4] }]),
    actors: [
      actor("cashB", CASHIER, 2, stand([-9.2, F, -5.75]), fixed(-60), (f) => ({ expr: f < 222 ? "neutral" : "nervous", talk: talkAt([[222, 285]])(f), browUp: f > 230 ? 3 : 0, arms: f < 222 ? alt(SCAN, SCAN2, 150, 222, 6)(f) : OPEN })),
      actor("guyB", GUY, 1, stand([-11.3, F, -4.9]), fixed(60), (f) => ({ expr: "smile_closed", pitch: f > 280 && f < 288 ? 0.6 : 0, arms: PUSH }))],
    carts: () => [{ at: [-11.4, F, -6.1], yaw: 0 }] },
  { id: "C1 day 2", a: 292, b: 338, x: 8, view: { ...DAY, name: "C1", az: 125, el: 40, R: 30 },
    cam: keys([{ f: 288, p: [9.4, 1.5, 8.4], l: [6.3, 1.3, 1.8], fov: 54 }, { f: 342, p: [9.0, 1.5, 7.8], l: [6.3, 1.3, 1.8] }]),
    actors: [actor("guyC1", GUY, 1, guyC1, undefined, () => ({ expr: "smile_closed", arms: PUSH }), "stroll")],
    carts: (f) => { const g = guyC1(f); return [{ at: [g[0], F, g[2] + 0.95], yaw: 0 }, { at: [g[0], F, g[2] + 1.9], yaw: 0 }]; } },
  { id: "C1 day 3", a: 338, b: 382, x: 8, view: { light: "golden", sky: "golden", name: "C1b", az: 40, el: 24, R: 30 },
    cam: keys([{ f: 334, p: [9.2, 1.5, 8.2], l: [5.9, 1.3, 1.8], fov: 54 }, { f: 382, p: [9.6, 2.6, 10.6], l: [5.0, 2.0, 3.0] }]),
    actors: [actor("guyC1b", GUY, 1, guyC1b, undefined, () => ({ expr: "grin", arms: PUSH }), "stroll")],
    carts: (f) => { const g = guyC1b(f); return [0.95, 1.9, 2.85].map((d) => ({ at: [g[0], F, g[2] + d] as XYZ, yaw: 0 })); } },
  { id: "C2 every store", a: 382, b: 450, x: 0, view: { light: "golden", sky: "golden", name: "C2", az: 40, el: 24, R: 90, sunFw: [-0.4, -1] },
    cam: keys([{ f: 382, p: [9.6, 2.6, 10.6], l: [5.0, 2.0, 3.0], fov: 54 }, { f: 415, p: [-2, 22, 36], l: [-55, 0, 60], fov: 50 }, { f: 450, p: [-62, 24, 82], l: [-118, 2, 40] }]),
    drives: (f) => [{ i: 0, at: redRoad(f), yaw: -Math.PI / 2, expr: "smile_closed" }] },
  { id: "C2 out of pudding", a: 450, b: 482, x: 8, view: { ...IN, name: "C2b", cInf: 2, az: 150, el: 74, R: 18, pud: "empty" },
    cam: keys([{ f: 446, p: [0.6, 1.45, -16.6], l: [3.05, 1.15, -19.6], fov: 50 }, { f: 486, p: [0.9, 1.4, -17.1], l: [3.05, 1.15, -19.6] }]) },
  { id: "C3 bumper", a: 482, b: 540, x: 8, view: { ...DAY, name: "C3", az: 110, el: 40, R: 30, cInf: 0 },
    cam: keys([{ f: 478, p: [4.0, 0.35, 14.0], l: [-3.4, 0.55, 8.0], fov: 52 }, { f: 515, p: [3.9, 0.5, 14.2], l: [-3.4, 0.6, 12.5] }, { f: 540, p: [3.6, 1.2, 14.6], l: [-3.6, 0.8, 20.5] }]),
    drives: (f) => [{ i: 0, at: redLot(f), yaw: 0, pitch: -0.05, expr: "smile_closed" }] },
  { id: "D1 manager", a: 540, b: 625, x: 8, view: { ...IN, name: "D1", cInf: 1, az: 130, el: 74, R: 18 },
    cam: keys([{ f: 536, p: [16.0, 1.5, -30.8], l: [18.6, 1.15, -34.9], fov: 54 }, { f: 598, p: [16.5, 1.45, -31.5], l: [18.6, 1.1, -34.9] }, { f: 628, p: [18.55, 1.15, -33.6], l: [18.95, 1.0, -34.4], fov: 44 }]),
    actors: [actor("mgrD", MANAGER, 3, stand([18.6, F, -35.1]), fixed(0), (f) => ({ expr: "stern", arms: f < 556 ? HIPS : EAR_R, browUp: f > 586 && f < 596 ? 3 : 0 }))] },
  { id: "D2 salesman", a: 625, b: 800, x: 10, view: { ...IN, name: "D2", cInf: 1, az: 160, el: 70, R: 20 },
    cam: keys([{ f: 615, p: [298.6, 1.35, -2.2], l: [299.9, 0.95, -4.9], fov: 50 }, { f: 650, p: [302.3, 1.6, -2.4], l: [300.9, 1.05, -5.3], fov: 52 }, { f: 700, p: [303.8, 1.6, -0.8], l: [300.9, 1.25, -4.2], fov: 54 }, { f: 800, p: [303.5, 1.6, -1.1], l: [300.9, 1.25, -4.2] }]),
    actors: [actor("salesD", SALESMAN, 4, stand([301.0, F, -3.9]), steps([[615, 180], [682, 25]], 8), (f) => ({ expr: f < 690 ? "neutral" : f < 760 ? "shock" : "grin", talk: talkAt([[690, 790]])(f), browUp: f > 760 ? 4 : 0, arms: EAR_R }))] },
  { id: "D3 laugh", a: 800, b: 890, x: 0, view: { ...IN, name: "D3", cInf: 1, az: 160, el: 70, R: 20 },
    cam: keys([{ f: 800, p: [303.5, 1.6, -1.1], l: [300.9, 1.25, -4.2], fov: 54 }, { f: 830, p: [304.4, 2.1, 0.6], l: [301.0, 1.05, -4.0] }, { f: 894, p: [304.6, 2.2, 0.9], l: [301.0, 1.0, -4.0] }]),
    actors: [actor("salesD", SALESMAN, 4, stand([301.0, F, -3.9]), fixed(25), (f) => ({ expr: f < 806 ? "grin" : "laugh", tilt: f < 806 ? 0 : -8 + 10 * Math.sin((f - 806) / 4.5), crouch: f < 806 ? 0 : 0.15, tears: f > 840 ? ((f / 18) % 1) : -1, arms: f < 872 ? (f < 806 ? EAR_R : { ...BELLY, ...EAR_R }) : BELLY }))] },
  { id: "E1 truckloads", a: 890, b: 985, x: 8, view: { ...DAY, name: "E1", az: 120, el: 42, R: 60, cInf: 0, sunFw: [1, 0] },
    cam: blend((f) => { const x = truckX(Math.min(f, 935)); return { p: [x + 1.6, 2.5, 57.6], l: [x + 1.9, 2.3, 63.5], fov: 48 }; },
      keys([{ f: 935, p: [truckX(935) + 1.6, 2.5, 57.6], l: [truckX(935) + 1.9, 2.3, 63.5], fov: 48 }, { f: 962, p: [-6, 9, 54], l: [18, 2, -10], fov: 50 }, { f: 985, p: [6, 12, 30], l: [24, 3, -16] }]), 930, 950),
    drives: (f) => [{ i: 2, at: [truckX(f), 0, 64], yaw: Math.PI / 2, expr: "whistle" }] },
  { id: "E2 gone by lunch", a: 985, b: 1050, x: 0, view: { ...DAY, name: "E2", az: 120, el: 70, R: 40, sunFw: [0, -1] },
    cam: keys([{ f: 985, p: [6, 12, 30], l: [24, 3, -16], fov: 50 }, { f: 1003, p: [16, 11, -8], l: [10, 6.4, -2] }, { f: 1027, p: [9, 5.5, 14], l: [6, 2, 2] }, { f: 1050, p: [9.2, 3.2, 12.4], l: [6, 1.3, 2] }]),
    actors: [actor("guyE", GUY, 1, guyE2, undefined, () => ({ expr: "smile_closed", arms: PUSH }), "stroll"),
      actor("cashE", CASHIER, 2, stand([3.0, F, 1.2]), fixed(70), () => ({ expr: "shock", arms: HIPS })),
      actor("mgrE", MANAGER, 3, stand([3.9, F, 1.7]), fixed(80), () => ({ expr: "stern", arms: HIPS }))],
    carts: (f) => { const g = guyE2(f); return [0.95, 1.9, 2.85, 3.8].map((d) => ({ at: [g[0], F, g[2] + d] as XYZ, yaw: 0 })); } },
  { id: "E3 park on street", a: 1050, b: 1130, x: 8, view: { ...DAY, name: "E3", az: 120, el: 42, R: 30, garage: 1, fill: 2 }, heroHide: true,
    cam: keys([{ f: 1046, p: [-295.0, 0.55, 16.5], l: [-295.5, 0.9, 2.0], fov: 52 }, { f: 1090, p: [-292.4, 3.6, 15.0], l: [-295.6, 0.9, 2.0] }, { f: 1130, p: [-289.6, 5.4, 18.0], l: [-295.4, 0.9, 6.0] }]),
    drives: (f) => [{ i: 0, at: redDrive(f), yaw: Math.PI, expr: f < 1082 ? "smile_closed" : "shock" }] },
  { id: "F neighbours", a: 1130, b: 1400, x: 0, view: { ...DAY, name: "F", az: 100, el: 40, R: 24, garage: 1, fill: 2, sunFw: [-1, -0.2] }, heroHide: true,
    cam: keys([{ f: 1130, p: [-289.6, 5.4, 18.0], l: [-295.4, 0.9, 6.0], fov: 52 }, { f: 1168, p: [-285.2, 1.8, 8.4], l: [-291.8, 1.25, 2.6] }, { f: 1250, p: [-285.3, 1.75, 7.6], l: [-292.0, 1.25, 2.7] },
      { f: 1335, p: [-285.4, 1.75, 7.3], l: [-292.2, 1.25, 2.9] }, { f: 1365, p: [-285.6, 1.7, 7.0], l: [-291.2, 1.35, 3.8] }, { f: 1404, p: [-285.8, 1.7, 7.0], l: [-291.2, 1.35, 3.8] }]),
    drives: () => [{ i: 0, at: [-295.5, 0, 10.4], yaw: Math.PI }],
    actors: [
      actor("nw", NEIGHBOR_W, 5, stand([-289.9, F, 2.6]), at([[1130, 45], [1290, -60], [1312, 45]]), (f) => ({ expr: f > 1290 && f < 1312 ? "shock" : "sly", arms: f < 1300 ? WHISPER : undefined })),
      actor("nm", NEIGHBOR_M, 6, stand([-289.7, F, 3.7]), steps([[1130, 135], [1330, 5]], 7), (f) => ({ expr: f < 1335 ? (f > 1200 && f < 1215 ? "shock" : "neutral") : "yell", talk: talkAt([[1338, 1395]])(f), pitch: f > 1250 && f < 1262 ? 0.5 : 0, arms: f >= 1335 ? CUP : undefined })),
      actor("guyF", GUY, 1, path([[1170, [-295.0, 0.0, 9.0]], [1260, [-297.0, 0.21, 4.0]], [1330, [-298.6, 0.21, 1.4]]]), undefined, () => ({ expr: "smile_closed", arms: PUSH }), "stroll")] },
  { id: "G1 night drive", a: 1400, b: 1580, x: 8, view: { ...NIGHT, name: "G1", az: -40, el: 30, R: 50, garage: 1, fill: 1, peel: true, sunFw: [-1, 0] },
    cam: (() => { const aerial = keys([{ f: 1392, p: [-262, 24, 32], l: [-280, 1, 10], fov: 50 }, { f: 1440, p: [-268, 6, 20], l: [-281, 1, 11] }]);
      const pan = keys([{ f: 1525, p: followMgr(1525).p, l: followMgr(1525).l, fov: 46 }, { f: 1545, p: [-295.8, 1.55, 14.8], l: [-303, 1.0, 11.2], fov: 48 }, { f: 1580, p: [-295.8, 1.6, 14.4], l: [-295.5, 1.2, -2], fov: 50 }]);
      return blend(blend(aerial, followMgr, 1425, 1462), pan, 1520, 1530); })(),
    drives: (f) => [{ i: 1, at: mgrCar(f), yaw: -Math.PI / 2, expr: f < 1470 ? "neutral" : f < 1555 ? "nervous" : "shock" }] },
  { id: "G2 strangers", a: 1580, b: 1780, x: 0, view: { ...NIGHT, name: "G2", az: -40, el: 30, R: 30, garage: 1, fill: 1, peel: true, cInf: 1, sunFw: [0, -1] },
    cam: keys([{ f: 1580, p: [-295.8, 1.6, 14.4], l: [-295.5, 1.2, -2], fov: 50 }, { f: 1615, p: [-295.5, 2.0, 3.0], l: [-295.5, 0.9, -5.5] }, { f: 1640, p: [-295.5, 2.02, -1.0], l: [-295.6, 0.75, -5.0] },
      { f: 1690, p: [-293.0, 2.02, -0.6], l: [-296.4, 0.9, -5.6] }, { f: 1735, p: [-293.9, 1.3, 0.4], l: [-296.8, 0.85, -2.0] }, { f: 1780, p: [-294.3, 1.3, 0.2], l: [-296.8, 0.85, -2.0] }]) },
  { id: "H1 you see", a: 1780, b: 1880, x: 0, view: { ...NIGHT, name: "H1", az: -40, el: 30, R: 14, garage: 1, fill: 1, peel: true, payoff: true, cInf: 2, sunFw: [0, -1] },
    cam: keys([{ f: 1780, p: [-294.3, 1.3, 0.2], l: [-296.8, 0.85, -2.0], fov: 50 }, { f: 1802, p: [-295.2, 1.25, -2.45], l: [-295.4, 0.78, -3.35] }, { f: 1855, p: [-295.25, 1.22, -2.6], l: [-295.4, 0.76, -3.35] }, { f: 1884, p: [-295.2, 1.45, -2.5], l: [-295.0, 1.35, -3.6] }]) },
  { id: "H2 mailbox", a: 1880, b: 1950, x: 8, view: { ...DAY, name: "H2", az: 120, el: 42, R: 20, cInf: 1, mail: true },
    cam: keys([{ f: 1872, p: [-297.6, 1.45, 9.4], l: [-300.0, 1.1, 7.6], fov: 50 }, { f: 1915, p: [-297.3, 1.5, 9.9], l: [-300.0, 1.1, 7.6] }, { f: 1954, p: [-296.4, 2.4, 11.8], l: [-300.0, 1.2, 7.6], fov: 52 }]),
    actors: [actor("guyH2", GUY, 1, stand([-300.5, 0.21, 7.9]), fixed(90), (f) => ({ expr: f < 1905 ? "smile_closed" : "grin", arms: f < 1900 ? { r: { e: [0.45, 0.1], h: [0.75, -0.1], hold: "grab", front: true } } : HIPS }))] },
  { id: "H2 tickets", a: 1950, b: 1985, x: 8, view: { ...IN, name: "H2b", cInf: 1, az: 140, el: 60, R: 40, inTerminal: true },
    cam: keys([{ f: 1942, p: [635.6, 1.65, -315.2], l: [631.6, 1.45, -322.4], fov: 54 }, { f: 1990, p: [635.0, 1.6, -316.2], l: [631.6, 1.4, -322.4] }]),
    actors: [actor("guyH2b", GUY, 1, stand([632.4, 0.3, -320.8]), fixed(200), () => ({ expr: "grin", arms: FAN })),
      actor("agent", volunteer(4), 7, stand([631.6, 0.3, -324.0]), fixed(20), (f) => ({ expr: "smile", arms: f > 1965 ? { r: { e: [0.4, 0.1], h: [0.7, -0.05], hold: "open", front: true } } : HIPS }))] },
  { id: "I1 fly", a: 1985, b: 2055, x: 8, view: { ...DAY, name: "I1", az: 120, el: 42, R: 70 },
    cam: keys([{ f: 1977, p: [666, 1.7, -252], l: [636, 7.5, -284], fov: 56 }, { f: 2059, p: [664, 2.6, -255], l: [636, 8.5, -284] }]),
    actors: [actor("guyI", GUY, 1, path([[1977, [654.5, 0.3, -266.0]], [2059, [657.5, 0.3, -260.0]]]), undefined, () => ({ expr: "grin", arms: FAN }), "stroll")] },
  { id: "I2 around the world", a: 2055, b: 2140, x: 8, view: { ...DAY, name: "I2", az: 120, el: 42, R: 40, sunFw: [0.2, -1] },
    cam: (f) => { const c = keys([{ f: 2047, p: [-300, 1.6, 12], l: [0, 0, 0], fov: 52 }, { f: 2140, p: [-300, 2.4, 13.5], l: [0, 0, 0], fov: 54 }])(f), q = planeAt(f); return { ...c, l: [q[0] - 6, q[1] - 14, q[2]] }; }, // the lens rides the airliner
    plane: (f) => ({ at: planeAt(f), rot: [0.05, 0.25, 0.08] }) },
];

// G2 / H1 share the night garage cast (placed before the take, nobody pops in)
const peel = (f: number) => alt(TABLE, TABLE2, 1560, 2000, 7)(f);
const garageCast = (pre: string): Actor[] => [
  ...([[-296.0, -6.02], [-295.0, -6.02], [-296.0, -4.12], [-295.0, -4.12]] as const).map(([x, z], i) =>
    actor(pre + "v" + i, volunteer(i), 10 + i, stand([x, GF, z]), fixed(i % 2 ? -12 : 12), (f) => ({ expr: (["smile", "neutral", "smile_closed", "grin"] as const)[i], seat: 0.85, arms: alt(TABLE, TABLE2, 1560 + i * 3, 2000, 7)(f) }), "sit")),
  actor(pre + "v4", volunteer(4), 14, stand([-297.3, GF, -2.3]), fixed(15), (f) => ({ expr: "smile", arms: f % 28 < 14 ? DROP : TABLE })),
  actor(pre + "v5", volunteer(5), 15, stand([-296.2, GF, -2.45]), fixed(-15), (f) => ({ expr: "neutral", arms: (f + 9) % 28 < 14 ? DROP : TABLE })),
  actor(pre + "guy", GUY, 1, stand([-294.35, GF, -3.5]), fixed(-90), (f) => ({ expr: f > 1780 ? "sly" : "smile_closed", arms: f > 1800 && f < 1860 ? alt(TABLE, TABLE2, 1800, 1860, 5)(f) : peel(f) }))];
for (const t of TAKES) if (t.id.startsWith("G1") || t.id.startsWith("G2") || t.id.startsWith("H1")) t.actors = [...(t.actors ?? []), ...garageCast("g")];

export const STORY_FRAMES = TAKES[TAKES.length - 1].b;
export const TAKE_LIST = TAKES.map((t) => ({ id: t.id, a: t.a, b: t.b, x: t.x }));

// ---------------- frame -> shot ----------------
const walkDist = (a: Actor, f0: number, f: number) => { let d = 0, p = a.at(f0); for (let t = f0 + 1; t <= f; t++) { const q = a.at(t); d += Math.hypot(q[0] - p[0], q[2] - p[2]); p = q; } return d; };
const shotOf = (ti: number, f: number): Shot => {
  const t = TAKES[ti], c = t.cam(f);
  // one sun per continuous chain (takes joined with x = 0): a per-take sun swung the shadows at every take boundary
  let r = ti; while (r > 0 && !TAKES[r].x) r--;
  const creep = Math.min(0.12, (t.creep ?? 0.0009) * Math.max(0, f - TAKES[r].a)); // every hold pushes in slowly, counted from the chain's start (no jump at a take boundary)
  const p = lerp3(c.p, c.l, creep);
  const T0 = TAKES[r], k0 = T0.cam(T0.a), sunFw = T0.view.sunFw ?? ([k0.l[0] - k0.p[0], k0.l[2] - k0.p[2]] as [number, number]);
  const v: View = { ...t.view, ...(t.set?.(f) ?? {}), pos: p, look: c.l, fov: c.fov, sunFw, az: T0.view.az, el: T0.view.el };
  const cards: CardState[] = (t.actors ?? []).map((a) => {
    const here = a.at(f), prev = a.at(f - 1), sp = Math.hypot(here[0] - prev[0], here[2] - prev[2]);
    const moving = a.mode !== "sit" && sp > 0.002;
    const dir = a.dir ? a.dir(f) : (() => { const n = a.at(f + 2), b = a.at(f - 2); return Math.hypot(n[0] - b[0], n[2] - b[2]) > 1e-4 ? THREE.MathUtils.radToDeg(Math.atan2(n[0] - b[0], n[2] - b[2])) : 0; })();
    return { key: a.key, o: a.o, at: here, dir, walk: walkDist(a, t.a - 12, f), mode: a.mode === "sit" ? "sit" : moving ? (a.mode ?? "stroll") : "stand", opts: a.opts?.(f) ?? {}, k: a.k };
  });
  return { vi: ti, f, v, cards, drives: t.drives?.(f) ?? [], carts: t.carts?.(f) ?? [], plane: t.plane?.(f) ?? null, heroHide: t.heroHide };
};
/** the take index at f (a <= f < b) */
export const takeAt = (f: number) => { let i = 0; while (i < TAKES.length - 1 && f >= TAKES[i].b) i++; return i; };
/** what is on screen at f: one take, or two during a dissolve (`alpha` of the upper one) */
export const layersAt = (f: number): { ti: number; alpha: number }[] => {
  const i = takeAt(f), t = TAKES[i];
  if (t.x && f < t.a + t.x / 2 && i > 0) return [{ ti: i - 1, alpha: 1 }, { ti: i, alpha: clamp01((f - (t.a - t.x / 2)) / t.x) }];
  const n = TAKES[i + 1];
  if (n && n.x && f >= n.a - n.x / 2) return [{ ti: i, alpha: 1 }, { ti: i + 1, alpha: clamp01((f - (n.a - n.x / 2)) / n.x) }];
  return [{ ti: i, alpha: 1 }];
};
/** one StoryDef per layer slot is not needed: a canvas shows take `ti` through this def's `at`, picked per frame */
export const makeStory = (pick: (f: number) => number): StoryDef => ({
  views: TAKES.map((t) => { const c = t.cam((t.a + t.b) / 2); return { ...t.view, pos: c.p, look: c.l, fov: c.fov } as View; }),
  lenses: TAKES.flatMap((t) => Array.from({ length: Math.ceil((t.b - t.a) / 10) + 1 }, (_, k) => { const c = t.cam(Math.min(t.b, t.a + k * 10)); return { p: c.p, l: c.l }; })),
  at: (f) => shotOf(pick(f), f),
});
