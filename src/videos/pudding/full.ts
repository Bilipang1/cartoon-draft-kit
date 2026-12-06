// Pudding short: THE WHOLE VIDEO on the VO (2026-11-10, user: "i need the whole video at once"). Plan out/pudding/PLAN_v2.md
// + the user's storyboard (pasted 2026-11-10) + their scene 1 notes. Scenes 1 + 2a come from scene1.ts (one continuous take);
// every other take is one continuous lens; 8 f dissolves only at place / time jumps. All characters go through the engine
// cast (cast.ts put / putSide: blinks, swaps, walk micro-motion, gait), quoted lines lip-synced to the VO (visemeAt).
import * as THREE from "three";
import type { View, Shot, StoryDef } from "./World";
import { NIGHT_OUT, STORE_LIGHT, STORE_POOLS } from "./World";
import { GUY, MANAGER, SALESMAN, NEIGHBOR_W, NEIGHBOR_M, DRIVER, volunteer, Outfit, ArmPose, Pen } from "./toon";
import { put, gait, turnTo, smooth, clamp01, lerp, take, toCard, Stage, CamInfo, FPS, Opt } from "./cast";
import type { FxPlace } from "./cast";
import { fittedCopy, Env } from "./env";
import { XYZ, F, ss, L3, G, A, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R } from "./hook";
import { PackSet, heapSlots } from "./packs";
import { visemeAt } from "./mouth";
import { keys, blend, Cam } from "./story";
import { scene1Shot, scene1Props, SCENE1_LENSES, SCENE1_FRAMES } from "./scene1";
import { DYN, GARAGE } from "./town";

export const FULL_FRAMES = 1900;
type V2 = [number, number];
const GF = 0.17; // garage slab
const dirTo = (a: XYZ | V2, b: XYZ | V2): V2 => { const ax = a[0], az = a.length === 3 ? a[2] : a[1], bx = b[0], bz = b.length === 3 ? (b as XYZ)[2] : b[1]; const dx = bx - ax, dz = bz - az, m = Math.hypot(dx, dz) || 1; return [dx / m, dz / m]; };
const deg = (d: number): V2 => [Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)];
/** timed waypoints [f, x, y, z], eased per leg (walks start and stop) */
const way = (P: [number, number, number, number][]) => (f: number): XYZ => {
  if (f <= P[0][0]) return [P[0][1], P[0][2], P[0][3]];
  for (let i = 0; i < P.length - 1; i++) if (f <= P[i + 1][0]) { const u = smooth((f - P[i][0]) / (P[i + 1][0] - P[i][0])); return [lerp(P[i][1], P[i + 1][1], u), lerp(P[i][2], P[i + 1][2], u), lerp(P[i][3], P[i + 1][3], u)]; }
  const l = P[P.length - 1]; return [l[1], l[2], l[3]];
};
/** linear waypoints (constant speed through the inner points: cars, sneaks) */
const lin = (P: [number, number, number, number][]) => (f: number): XYZ => {
  if (f <= P[0][0]) return [P[0][1], P[0][2], P[0][3]];
  for (let i = 0; i < P.length - 1; i++) if (f <= P[i + 1][0]) { const u = (f - P[i][0]) / (P[i + 1][0] - P[i][0]); return [lerp(P[i][1], P[i + 1][1], u), lerp(P[i][2], P[i + 1][2], u), lerp(P[i][3], P[i + 1][3], u)]; }
  const l = P[P.length - 1]; return [l[1], l[2], l[3]];
};
const camK = (K: [number, XYZ, XYZ, number?][]) => keys(K.map(([f, p, l, fov]) => ({ f, p, l, ...(fov ? { fov } : {}) })));

// ---------------- arm poses (card units) ----------------
const CROSS: { l: ArmPose; r: ArmPose } = { l: A([-0.3, 0.36], [0.16, 0.44]), r: A([0.3, 0.32], [-0.18, 0.42]) }; // arms crossed (smug)
const EAT: { l: ArmPose; r: ArmPose } = { l: REST_L, r: A([0.36, 0.22], [0.08, -0.22], "fist") }; // a sandwich to the mouth
const WHISPER: { l: ArmPose; r: ArmPose } = { l: REST_L, r: A([0.3, 0.15], [0.06, -0.4], "palm") };
const CUPM: { l: ArmPose; r: ArmPose } = { l: A([-0.3, 0.15], [-0.06, -0.42], "palm"), r: A([0.3, 0.15], [0.06, -0.42], "palm") };
const CARRY: { l: ArmPose; r: ArmPose } = { l: A([-0.3, 0.3], [-0.22, 0.18], "grab"), r: A([0.3, 0.3], [0.22, 0.18], "grab") };
const TABLE: { l: ArmPose; r: ArmPose } = { l: A([-0.32, 0.38], [-0.1, 0.58], "grab"), r: A([0.32, 0.38], [0.14, 0.6], "grab") };
const TABLE2: { l: ArmPose; r: ArmPose } = { l: A([-0.32, 0.4], [-0.18, 0.62], "grab"), r: A([0.32, 0.36], [0.22, 0.52], "grab") };
import { POINT } from "../../engine/arms";
const BELLY: { l: ArmPose; r: ArmPose } = { l: A([-0.34, 0.4], [0.16, 0.78], "palm"), r: A([0.34, 0.4], [-0.16, 0.78], "palm") };

// ---------------- takes ----------------
type Act = { key: string; o: Outfit; i: number; at: (f: number) => XYZ; dir?: (f: number) => V2; op?: (f: number, cam: CamInfo, me: XYZ) => Opt; walk?: "stroll" | "run"; vNom?: number };
type Take = { id: string; a: number; b: number; x: number; view: Omit<View, "pos" | "look" | "fov">; cam: (f: number) => Cam; creep?: number;
  set?: (f: number) => Partial<View>; acts?: Act[]; drives?: (f: number) => NonNullable<Shot["drives"]>; carts?: (f: number) => NonNullable<Shot["carts"]>;
  plane?: (f: number) => Shot["plane"]; heroHide?: boolean | ((f: number) => boolean); mem?: boolean; css?: string; fx?: (f: number, cam: CamInfo) => FxPlace[] };
const IN = { light: "interior" as const, sky: "day" as const, over: STORE_POOLS, R: 26 };
// r3 (AUDIT_r2 #17): softer, less royal-blue day shade for the street / lot takes (lights.ts day shade .24/.29/.60)
const DAY_OUT = { shade: [0.3, 0.32, 0.46] as [number, number, number], lift: [0.04, 0.045, 0.08] as [number, number, number] };
const DAY = { light: "day" as const, sky: "day" as const, over: DAY_OUT };
const NIGHT = { light: "night" as const, sky: "night" as const, over: NIGHT_OUT };

// fx drawings
const puff = (p: Pen) => { p.ell(64, 64, 52, 46, "rgba(236,234,240,0.85)", 0); p.ell(80, 52, 30, 26, "rgba(255,255,255,0.6)", 0); };
const spark = (p: Pen) => { p.line([[8, 32], [120, 32]], "#ffd84a", 9, false); p.line([[70, 32], [124, 32]], "#fff6c8", 5, false); };
const wisp = (p: Pen) => { p.ell(64, 70, 44, 34, "rgba(222,222,232,0.42)", 0); p.ell(78, 56, 26, 22, "rgba(240,240,248,0.3)", 0); }; // thin smoke (r1 balls read as cotton)
const streak = (p: Pen) => { p.line([[0, 16], [500, 16]], "rgba(255,255,255,0.75)", 5, false); };
const rippleFx = (key: string, x: number, y: number, z: number, s: number): FxPlace => ({ key: "ring|" + key, cw: 128, ch: 128, draw: (p) => p.ell(64, 64, 56, 56, null, 5), x, y, z, w: s, h: s, flat: true });

// =====================================================================================================================
// r2 (2026-11-10, AUDIT_r1.md + PLAN_v3.md): every lens >= 2.4 m from a card unless a framed face / insert, the look
// always on a subject, no take under 1.5 s, real set dressing, no pass-throughs (scripts/pudding_lenscheck.mjs).
// =====================================================================================================================
// ===== 2b: every store in town sells out (a grid of stores behind ours; roof signs flip to SOLD OUT) =====
const SIGN0: XYZ = [0, 6.45, -20]; // our store's roof sign (seen over the entrance gable)
const GRID: XYZ[] = [-70, -110, -150].flatMap((z) => [-60, -20, 20, 60].map((x) => [x, 0, z] as XYZ));
const B_END: Cam = { p: [0, 62, 18], l: [0, 0, -100], fov: 52 }; // r3: lower, so the 1.8x grid signs read (r2: 95 m up, signs unreadable)
const SIGNS: XYZ[] = [SIGN0, ...GRID.map((g) => [g[0], 7.0, g[2] + 2] as XYZ)];
const FLIP0 = [338, ...GRID.map((g, k) => 352 + Math.round(Math.hypot(g[0], g[2] + 20) / 9) + (k % 3))];
// ===== 2c: the loaded car scrapes =====
const CAR0: XYZ = [-9, 0, 15];
const carZ = (f: number) => CAR0[2] + (f < 412 ? 0 : f < 440 ? 0.0028 * (f - 412) ** 2 : 0.0028 * 28 * 28 + 0.157 * (f - 440));
const carAt = (f: number): XYZ => [CAR0[0], 0, carZ(f)];
const SCRAPE = 444;
const carPitch = (f: number) => -0.06 + (f >= SCRAPE - 2 ? -0.035 * Math.exp(-(f - SCRAPE + 2) / 6) * Math.cos((f - SCRAPE + 2) * 0.9) : 0);
// ===== 3: the manager =====
const MGR = lin([[486, 16.2, F, -26.0], [552, 16.2, F, -29.4], [560, 16.4, F, -30.6], [574, 17.6, F, -32.9], [584, 18.75, F, -33.45]]); // r2: a brisk 1.5 m/s walk (r1 ran 3.2 m/s in a walk cycle: crossed legs)
const MPH: XYZ = [18.95, F + 0.82, -34.38], PICK = 586;
const OFF_A: XYZ = [21.2, 1.6, -31.8]; // r3: the lens waits inside the office; he walks toward it to the desk (r2: 1 s of his back)
const mgrHand = (f: number): XYZ => { const me = MGR(f), d = dirTo(me, OFF_A), ear: XYZ = [me[0] - 0.36 * d[1], me[1] + 1.4, me[2] + 0.36 * d[0]]; /* r3: beside the head (r2: on the face) */ return f < PICK ? MPH : L3([MPH[0], MPH[1] + 0.05, MPH[2]], ear, ss((f - PICK) / 9)); };
const mh = (f: number) => dirTo(MGR(f - 4), MGR(f + 4));
const mFront = (f: number): Cam => { const m = MGR(f), h = mh(f); return { p: [m[0] + 3.0 * h[0], 1.55, m[2] + 3.0 * h[1]], l: [m[0], 1.25, m[2]], fov: 46 }; };
const mBehind = (f: number): Cam => { const m = MGR(f), h = mh(f); return { p: [m[0] - 3.2 * h[0], 1.7, m[2] - 3.2 * h[1]], l: [m[0] + 1.2 * h[0], 1.3, m[2] + 1.2 * h[1]], fov: 48 }; };
const M_END_A = -Math.PI + 0.75, M_END_R = 2.6;
// ===== 4: the salesman (between his desk and the window, the chair + monitor off his line) =====
const SALES: XYZ = [299.8, F, -6.2], SPH: XYZ = [299.62, 0.82, -4.88], DOWN0 = 766, DOWN1 = 778;
const salesHand = (f: number): XYZ => { const ear: XYZ = [SALES[0] - 0.4, SALES[1] + 1.38 - (f > 730 ? 0.1 : 0), SALES[2] + 0.04]; /* r3: beside the head (r2: the handset covered his eye) */ return f < DOWN0 ? ear : L3(ear, [SPH[0], SPH[1] + 0.05, SPH[2]], ss((f - DOWN0) / (DOWN1 - DOWN0))); };
// ===== 4b: the swimming pool (imagination): a backyard set out in the fields =====
const POOL: XYZ = [-300, 0, -120], POOL_R = 2.4, POOL_H = 1.1, POOL_GUY: XYZ = [-300 + 2.75, 0.45, -120];
const POURS = [698, 703, 708, 713, 718, 723];
// ===== 5a: trucks, lunch =====
const TRUCK: XYZ = [13, 0, 13], TRUCK2: XYZ = [12.5, 0, 19.2], LINE_GUY: XYZ = [5.4, F, 3.2];
const CLERK = way([[790, 12.0, F, 9.6], [838, 7.2, F, 4.6], [856, 6.4, F, 1.6], [880, 6.0, F, -2.6], [905, 6.0, F, -2.6]]); // r3: wheels the cartons in and stays inside (r2: came back past the lens)
const DRV1: XYZ = [17.0, 0, 10.6], DRV2: XYZ = [18.1, 0, 11.2];
// ===== 5b: garage full, park on the street (far lane: clear of the parked grey car at -318, 10) =====
const PARK: XYZ = [-300.5, 0, 9.5]; // r3: = World.tsx parked hero car
const carStreet = (f: number): XYZ => f < 928 ? lin([[905, -338, 0, 12.8], [928, -314, 0, 12.8]])(f) : way([[928, -314, 0, 12.8], [948, PARK[0], 0, PARK[2]]])(f);
const carYaw = (f: number) => { const a = carStreet(f - 2), b = carStreet(f + 2); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 0.02 ? Math.PI / 2 : Math.atan2(b[0] - a[0], b[2] - a[2]); };
const SWAP_F = 956;
const UNLOAD = lin([[956, -299.6, 0.0, 8.1], [972, -299.4, 0.21, 7.2], [1150, -296.6, 0.21, 2.8], [1200, -296.6, 0.21, 2.8]]); // r3: steps out of the driver's door as the car's driver card goes (SWAP_F) // r3: 1.3 m/s with a carton (r2: up to 4.5 m/s in a walk cycle)
// ===== 6: the neighbours' BBQ (their side yard, a deck along the fence) =====
const DECK_Y = 0.59, NW: XYZ = [-289.9, DECK_Y, -2.4], NM: XYZ = [-289.9, DECK_Y, -3.25], DAD: XYZ = [-288.75, DECK_Y, -5.4], GRILL: XYZ = [-289.05, DECK_Y, -6.35], DAD2: XYZ = [-289.95, DECK_Y, -4.3];
const dadAt = way([[1126, DAD[0], DAD[1], DAD[2]], [1142, DAD2[0], DAD2[1], DAD2[2]]]); // r3: he steps from the grill to the fence to yell (r2: his yell was never on screen)
// ===== 7: night =====
const redNight = (f: number): XYZ => f < 1226 ? lin([[1199, -338, 0, 12.4], [1226, -314, 0, 12.4]])(f) : way([[1226, -314, 0, 12.4], [1244, PARK[0], 0, PARK[2]]])(f);
const redYaw = (f: number) => { const a = redNight(f - 2), b = redNight(f + 2); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 0.02 ? Math.PI / 2 : Math.atan2(b[0] - a[0], b[2] - a[2]); };
const mgrCarX = way([[1199, -352, 0, 12.4], [1246, -327, 0, 12.4]]);
const SNEAK = lin([[1266, -323.0, 0.21, 5.6], [1278, -317.8, 0.21, 5.5], [1292, -317.8, 0.21, 5.5], [1305, -310.9, 0.21, 5.3], [1316, -310.9, 0.21, 5.3], [1332, -303.6, 0.21, 5.0], [1400, -303.6, 0.21, 5.0]]); // r3: 1.5 m in from the curb so a street-side lens clears the parked red car
const BIN: XYZ = [-310.0, 0.21, 4.6]; // r3: on the house side of his path: he crouches in front of it as seen from the street (r2: it hid him)
// ===== 8: the garage =====
const SEATS: [number, number][] = [[-296.0, -6.02], [-295.0, -6.02], [-296.0, -4.12], [-295.0, -4.12]];
const INS_CUP: XYZ = [-295.95, 0.752, -3.72]; // the peel insert: a big white cup on the table in front of v2's hands
const PEEL0 = 1394, PEEL1 = 1418;
const FB: XYZ = [-297.9, GF, -1.3]; // r2: clear of the blue label bin by the right wall
const DROPS = [1470, 1478, 1486, 1494, 1502, 1510, 1518];
const GUYG: XYZ = [-294.35, GF, -4.6], OFFER: XYZ = [-294.38, 1.22, -4.18]; // the offer cup held at his chest
// ===== 9: the mail, the airline counter =====
const ENV_IN = 1652;
const AGENT: XYZ = [631.8, 0.3, -323.3], CUST: XYZ = [632.4, 0.3, -321.3]; // r3b: 2 m apart across the counter // r3: 0.5 m nearer the counter
const envAt = (f: number): XYZ => L3([-283.45, 1.05, 7.15], [-283.5, 1.08, 6.55], ss((f - 1636) / (ENV_IN - 1636)));
const guyTAt = (_f: number): XYZ => CUST; // r3b: stays at the counter (r3a walked off with his back to the lens)
const ticketUp = (f: number): XYZ => { const g = guyTAt(f); return [g[0] - 0.55, 1.85, g[2] + 0.45]; }; // r3c: on the lens side of him, clear of his head (+x hid it behind his head)
const ticketAt = (f: number): XYZ => L3([AGENT[0] + 0.1, 1.28, AGENT[2] + 0.45], [CUST[0] - 0.1, 1.28, CUST[2] - 0.45], ss((f - 1712) / 16));
// ===== 10: the plane over a cloud layer =====
const planeAt = (f: number): XYZ => [-420 + 1.6 * (f - 1826), 150 + 0.2 * (f - 1826), -120];

const S8_P: XYZ = [-300.4, 2.3, 3.6], S8_L: XYZ = [-303.6, 1.55, 5.0]; // r3b: at his side, 2.8 m (r3a over his shoulder = his back + a street tree) // r3: s7b ends / s8 starts over the manager's shoulder (clear of the parked red car)
const INS_P: XYZ = [-296.0, 1.62, -2.0], INS_L: XYZ = [-295.97, 1.1, -3.95], /* r3: in front of v2 across the table, 1.9 m (r2: the lens sat inside v3) */ /* r2b: side-on, the case walls behind (r2: her torso filled the frame) */ FB_P2: XYZ = [-295.6, 1.9, 1.6], FB_L: XYZ = [-297.4, 1.2, -2.1]; // r3: 4.2 m, the volunteer whole (r2: box flaps + a headless body)
const TAKES: Take[] = [
  { id: "s12", a: 0, b: 322, x: 0, view: { ...IN, name: "s12" }, cam: () => ({ p: [0, 0, 0], l: [0, 0, -1], fov: 50 }) }, // scene1.ts draws it
  // ---------------- 2b: hold our store's sign (flips on "every store"), then pull back high over the grid of stores ----------------
  { id: "s2b", a: 322, b: 386, x: 8, view: { ...DAY, name: "s2b", az: 125, el: 40, R: 120, sunFw: [0.3, -1] },
    cam: camK([[318, [-4.5, 8.6, 27.0], [0, 7.9, -20], 26], [352, [-4.4, 8.7, 25.0], [0, 8.0, -20], 25], [386, B_END.p, B_END.l, 52]]) }, // r3: from the front lot over the store front, the sign against the sky (r2: lens over the grey roof read as a sign on a car park)
  // ---------------- 2c: down at 40 deg onto his loaded car; it pulls out, the rear bumper scrapes; swing to its back ----------------
  { id: "s2c", a: 386, b: 486, x: 0, view: { ...DAY, name: "s2c", az: 125, el: 40, R: 40, sunFw: [0.3, 1] },
    cam: (f) => {
      if (f < 424) { const k = camK([[386, B_END.p, B_END.l, 52], [406, [-3, 16, 40], [-9, 0.9, 17], 48], [424, [-7.4, 0.9, 22.0], [-9, 0.75, 15.6], 46]])(f), c = carAt(f); return { ...k, l: L3(k.l, [c[0], 0.8, c[2]], ss((f - 386) / 10)) }; } // r3: the look locks on the car (r2: 415 empty asphalt)
      const c = carAt(f), u = ss((f - 424) / 52), a = Math.PI * u, r = lerp(6.6, 6.2, u); // swing round the car from its front to its back, side-on at the scrape
      return { p: [c[0] + 1.6 * (1 - u) + Math.sin(a) * 5.0, lerp(0.9, 1.35, u), c[2] + Math.cos(a) * r], l: [c[0], lerp(0.75, 0.6, u), c[2] + 0.6 * u - 0.6 * Math.sin(a)], fov: lerp(46, 50, u) };
    },
    drives: (f) => [{ i: 0, at: carAt(f), yaw: 0, pitch: carPitch(f), expr: f < 420 ? "smile_closed" : "grin" }],
    fx: (f) => { const out: FxPlace[] = [], c = carAt(f); if (f >= SCRAPE - 1 && f < SCRAPE + 16) for (let k = 0; k < 12; k++) { const g = f - SCRAPE + 1 - k * 0.5; if (g < 0 || g > 9) continue; const a = ((k * 47) % 100) / 100; out.push({ key: "spark", cw: 128, ch: 64, draw: spark, x: c[0] + 0.5 + 0.35 * g * (0.5 + a), y: 0.05 + 0.16 * g * (1 - g / 10) * (0.6 + a), z: c[2] - 2.2 - 0.25 * g, w: 0.6, h: 0.13, rot: 0.3 + a }); }
      if (f >= SCRAPE && f < SCRAPE + 20) out.push({ key: "dust", cw: 128, ch: 128, draw: puff, soft: true, x: c[0], y: 0.3 + 0.025 * (f - SCRAPE), z: c[2] - 2.7, w: 0.4 + 0.025 * (f - SCRAPE), h: 0.32 + 0.02 * (f - SCRAPE) }); /* r3: smaller (r2: a white blob at the lens) */ return out; } },
  // ---------------- 3: front of him down the aisle; the lens rises aside as he passes, follows him in, the 180 at the phone ----------------
  { id: "s3", a: 486, b: 640, x: 8, view: { ...IN, name: "s3", over: STORE_LIGHT, R: 22, cInf: 1, pud: "empty" },
    cam: (f) => {
      const bl = (A: Cam, B: Cam, u: number): Cam => ({ p: L3(A.p, B.p, u), l: L3(A.l, B.l, u), fov: lerp(A.fov, B.fov, u) });
      if (f < 540) return mFront(f); // backing ahead of him, into the office through its door gap
      const m = MGR(f), look: XYZ = [m[0], 1.3, m[2]], P0 = mFront(540);
      if (f < 566) { const u = ss((f - 540) / 26); return { p: L3(P0.p, OFF_A, u), l: L3(P0.l, look, ss((f - 540) / 10)), fov: lerp(46, 44, u) }; } // r3: slides on into the office; he comes through the door toward it
      if (f < 600) return { p: L3(OFF_A, look, 0.004 * (f - 566)), l: look, fov: 44 };
      const e = MGR(640), A0 = L3(OFF_A, look, 0.136), end: XYZ = L3(OFF_A, [e[0], 1.45, e[2]], 0.18); // the phone beat: a waist-up push
      return { p: L3(A0, end, ss((f - 600) / 40)), l: [m[0], lerp(1.3, 1.45, ss((f - 600) / 20)), m[2]], fov: lerp(44, 40, ss((f - 600) / 40)) };
    },
    acts: [{ key: "mgr", o: MANAGER, i: 3, at: MGR, walk: "stroll", vNom: 0.11, dir: (f) => (f < 582 ? mh(f) : turnTo(mh(581), dirTo(MGR(584), OFF_A), (f - 582) / 6)),
      op: (f, cam, me) => ({ expr: f < 520 ? "stern" : f < 600 ? "nervous" : "stern", swaps: [520 / FPS, 600 / FPS], browUp: f > 598 && f < 614 ? 4 : 0, talk: f > 592 ? visemeAt(f, 592, 640) : undefined,
        arms: f < PICK - 6 ? undefined : { r: { abs: true, e: [0, 0], h: toCard(cam, me, mgrHand(f)), hold: "fist", front: true, len: 1.0 }, l: f > 598 && f < 616 ? POINT : REST_L } }) }] },
  // ---------------- 4: the salesman ----------------
  { id: "s4", a: 640, b: 694, x: 8, view: { ...IN, name: "s4", over: STORE_LIGHT, R: 20, cInf: 1, az: 160, el: 70 },
    cam: camK([[636, [300.9, 1.8, -1.0], [299.8, 1.5, -6.2], 40], [694, [299.4, 1.75, -1.6], [299.8, 1.55, -6.2], 38]]) },
  { id: "s4b", a: 694, b: 726, x: 8, mem: true, view: { ...DAY, name: "s4b", az: 120, el: 42, R: 30, cInf: 0.5 },
    cam: (f) => { const u = ss((f - 694) / 32), a = -Math.PI / 2 - 0.35 + 0.012 * (f - 690), r = lerp(4.6, 3.9, u); return { p: [POOL_GUY[0] + r * Math.sin(a), lerp(2.9, 2.4, u), POOL_GUY[2] + r * Math.cos(a)], l: [POOL_GUY[0], 1.45, POOL_GUY[2]], fov: 46 }; }, // r3: over the pool, 4 m from him: he pours toward the lens (r2 9.5 m tiny, r3a 8.5 m)
    acts: [{ key: "guyP", o: GUY, i: 1, at: () => POOL_GUY, dir: () => [-1, 0], op: (f) => ({ expr: "grin", arms: POURS.some((p) => f >= p - 3 && f < p + 1) ? { l: A([-0.3, 0.05], [-0.42, -0.3], "grab"), r: A([0.3, 0.05], [0.42, -0.3], "grab") } : CARRY }) }] },
  { id: "s4c", a: 726, b: 790, x: 8, view: { ...IN, name: "s4c", over: STORE_LIGHT, R: 20, cInf: 1, az: 160, el: 70 },
    cam: camK([[722, [299.6, 3.4, -2.4], [299.8, 2.2, -6.2], 44], [746, [299.5, 1.8, -1.8], [299.8, 1.45, -6.2], 40], [790, [299.3, 1.8, -1.5], [299.8, 1.4, -6.2], 40]]) },
  // ---------------- 5: two trucks at the front, a worker wheels cartons in, bearded drivers eat, he waits like a chad ----------------
  { id: "s5a", a: 790, b: 905, x: 8, view: { ...DAY, name: "s5a", az: 120, el: 50, R: 40, sunFw: [1, -0.2] },
    cam: (f) => { const g = camK([[786, [15.6, 1.8, 6.0], [17.5, 1.45, 10.9], 42], [826, [13.4, 1.8, 6.2], [17.4, 1.45, 10.9], 42], [862, [9.2, 1.75, 6.8], [6.6, 1.25, 3.0], 44], [884, [7.8, 1.7, 6.9], [5.4, 1.25, 3.2], 40], [905, [7.6, 1.7, 6.9], [5.4, 1.25, 3.2], 40]])(f);
      // r3: drivers eating by the cab (front 3/4, 5 m) -> glide along the store front past the worker wheeling the cartons in -> him at the doors (r2: back views, heads cut, an empty lot)
      if (f >= 818 && f < 864) { const w = Math.min(ss((f - 818) / 9), 1 - ss((f - 856) / 8)), c = CLERK(f); g.l = L3(g.l, [c[0], 1.25, c[2]], w); } // the worker carries the middle of the glide
      if (f < 898) return g; const u = ss((f - 898) / 7); return { ...g, l: L3(g.l, [g.p[0] - 6, 1.4, g.p[2] + 7], u) }; }, // the whip starts
    drives: () => [{ i: 2, at: TRUCK, yaw: Math.PI / 2, expr: "whistle" }],
    carts: (f) => { const c = CLERK(f), h = dirTo(CLERK(f - 3), CLERK(f + 3)); return [{ at: [c[0] + 0.72 * h[0], F, c[2] + 0.72 * h[1]], yaw: Math.atan2(h[0], h[1]) }]; },
    acts: [
      { key: "guy5", o: GUY, i: 1, at: () => LINE_GUY, dir: () => [0.35, 0.94], op: (f) => ({ expr: f < 884 ? "smile_closed" : "grin", swaps: [884 / FPS], arms: CROSS, headUp: 0.03 }) },
      { key: "drv1", o: { ...DRIVER, beard: "#3a2a2e", moustache: "#3a2a2e" }, i: 7, at: () => DRV1, dir: () => [-0.45, -0.89], op: (f) => ({ expr: f > 884 ? "shock" : "smile_closed", swaps: [884 / FPS], arms: (f + 7) % 40 < 14 ? EAT : { l: REST_L, r: REST_R } }) },
      { key: "drv2", o: { ...DRIVER, cap: "#a8322a", beard: "#5a3a26", moustache: "#5a3a26", build: "stout" }, i: 8, at: () => DRV2, dir: () => [-0.62, -0.78], op: (f) => ({ expr: f > 886 ? "shock" : "neutral", swaps: [886 / FPS], arms: (f + 23) % 46 < 16 ? EAT : { l: REST_L, r: REST_R } }) },
      { key: "clerk", o: { ...volunteer(2), cap: "#2f6a4a", hat: "cap" }, i: 9, at: CLERK, walk: "stroll", vNom: 0.07, op: () => ({ expr: "neutral", arms: { l: PUSH_L, r: PUSH_R } }) }],
    fx: (f) => [0, 1, 2].map((k) => { const g = ((f + k * 14) % 42) / 42; return { key: "cigar", cw: 128, ch: 128, draw: wisp, soft: true, x: DRV1[0] - 0.05 + 0.2 * g, y: 1.5 + 0.8 * g, z: DRV1[2] - 0.05, w: 0.08 + 0.25 * g, h: 0.1 + 0.3 * g }; }) },
  { id: "s5b", a: 905, b: 1000, x: 6, view: { ...DAY, name: "s5b", az: 120, el: 42, R: 30, garage: 1, fill: 2 },
    heroHide: (f) => f < SWAP_F,
    cam: (f) => { const c = carStreet(f), curb: XYZ = [-300.0, 2.0, 19.8], end: Cam = { p: [-299.8, 2.3, 19.4], l: [-300.4, 1.15, 3.6], fov: 52 };
      // r3: ONE curb lens across the street: pans with the car as it parks, then onto the drive: the garage stacked to the rafters + him carrying a carton up to it (r2: car side at 1 m, a mailbox, 1 s of cartons, nobody)
      const onCar: Cam = { p: curb, l: [c[0], 0.85, c[2]], fov: 44 };
      if (f < 912) { const u = ss((f - 905) / 7); return { p: curb, l: L3([c[0] - 9, 1.2, 15], onCar.l, u), fov: 44 }; } // the whip lands
      if (f < 950) return onCar;
      const u = ss((f - 950) / 30); return { p: L3(curb, end.p, u), l: L3(onCar.l, end.l, u), fov: lerp(44, 52, u) }; },
    drives: (f) => (f < SWAP_F ? [{ i: 0, at: carStreet(f), yaw: carYaw(f), pitch: -0.05, expr: "grin" }] : []),
    acts: [{ key: "guyU", o: GUY, i: 1, at: (f) => (f < SWAP_F ? [UNLOAD(SWAP_F)[0], -60, UNLOAD(SWAP_F)[2]] : UNLOAD(f)), walk: "stroll", vNom: 0.045, op: () => ({ expr: "smile_closed", arms: CARRY }) }] },
  // ---------------- 6: over the fence (front view from the driveway gap), then into their yard onto the dad ----------------
  { id: "s6", a: 1000, b: 1203, x: 0, view: { ...DAY, name: "s6", az: 100, el: 40, R: 24, garage: 1, fill: 2, sunFw: [-1, -0.2], cInf: 0.6 },
    cam: camK([[1000, [-299.8, 2.3, 19.4], [-300.4, 1.15, 3.6], 52], [1011, [-292.3, 3.0, 10.5], [-290.6, 2.0, -1.5], 36], [1024, [-291.5, 3.0, 5.2], [-289.9, 2.05, -3.0], 28], [1104, [-291.45, 2.95, 4.7], [-289.9, 2.05, -3.0], 27],
      [1136, [-291.8, 3.1, 5.6], [-289.85, 2.15, -4.0], 26], [1203, [-291.75, 3.05, 5.0], [-289.9, 2.2, -4.2], 23]]), /* r3b: 5 m out (r3a sat under the garage eave) */ // r3: one high lens on the hero side over the fence: heads + shoulders over it, wider as the dad comes to yell (r2: fence filled half the frame, the lens went through the dad)
    acts: [
      { key: "nw", o: NEIGHBOR_W, i: 5, at: () => NW, dir: (f) => (f > 1062 && f < 1080 ? deg(-60) : deg(-100)), op: (f) => ({ expr: f > 1096 && f < 1112 ? "shock" : "nervous", swaps: [1096 / FPS, 1112 / FPS], arms: WHISPER, look: f > 1062 && f < 1080 ? 0.8 : -0.9, headTilt: 6 }) },
      { key: "nm", o: { ...NEIGHBOR_M, cap: "#2a5aa8" }, i: 6, at: () => NM, dir: (f) => (f > 1070 && f < 1086 ? deg(40) : deg(-80)), op: (f) => ({ expr: f > 1100 ? "nervous" : "neutral", swaps: [1100 / FPS], arms: { l: REST_L, r: REST_R }, look: f > 1070 && f < 1086 ? -0.8 : -0.9, talk: f > 1040 && f < 1100 ? visemeAt(f, 1040, 1100) : undefined }) },
      { key: "dad", o: { ...NEIGHBOR_M, beard: "#6b4630" }, i: 4, at: dadAt, walk: "stroll", vNom: 0.05, dir: (f) => (f < 1126 ? deg(175) : f < 1142 ? turnTo(deg(175), dirTo(DAD, DAD2), (f - 1126) / 6) : turnTo(dirTo(DAD, DAD2), dirTo(DAD2, UNLOAD(1150)), (f - 1142) / 6)),
        op: (f) => ({ expr: f < 1132 ? "neutral" : "grin", swaps: [1132 / FPS], arms: f < 1126 ? { l: REST_L, r: A([0.4, 0.3], [0.62, 0.22], "fist") } : CUPM, talk: f >= 1146 ? visemeAt(f, 1146, 1194) : undefined, headUp: f > 1134 && f < 1144 ? 0.05 : 0 }) },
      { key: "guyN", o: GUY, i: 1, at: UNLOAD, walk: "stroll", vNom: 0.045, dir: (f) => (f > 1150 ? dirTo(UNLOAD(f), DAD) : dirTo(UNLOAD(f - 3), UNLOAD(f + 3))), op: (f) => ({ expr: f > 1150 ? "grin" : "smile_closed", swaps: [1150 / FPS], arms: CARRY }) }],
  }, // r3: no grill smoke cards (they read as white balls twice)
  // ---------------- 7: night: low at the curb as he parks and the white car creeps in; then the sneak, lens at his side ----------------
  { id: "s7a", a: 1203, b: 1266, x: 8, view: { ...NIGHT, name: "s7a", az: -40, el: 30, R: 40, garage: 1, fill: 1, peel: true, sunFw: [-1, 0] }, heroHide: true,
    cam: (f) => { const r = redNight(f), m = mgrCarX(f), A: XYZ = [-310.0, 1.3, 19.6], B: XYZ = [-321.0, 1.3, 16.6], e: Cam = { p: [-323.4, 1.3, 13.9], l: [-327.0, 1.15, 12.4], fov: 36 }; // r3: red car parks -> pan onto the white car -> his face (r2: 2 s static on one car)
      if (f < 1228) return { p: A, l: [r[0], 0.8, r[2]], fov: 44 };
      if (f < 1250) { const u = ss((f - 1228) / 22); return { p: L3(A, B, u), l: L3([r[0], 0.8, r[2]], [m[0] + 0.5, 0.95, m[2]], u), fov: 44 }; }
      const u = ss((f - 1250) / 16); return { p: L3(B, e.p, u), l: L3([m[0] + 0.5, 0.95, m[2]], e.l, u), fov: lerp(44, 36, u) }; },
    drives: (f) => [{ i: 0, at: redNight(f), yaw: redYaw(f), pitch: -0.05, expr: "smile_closed" }, { i: 1, at: mgrCarX(f), yaw: Math.PI / 2, expr: f < 1236 ? "stern" : "nervous" }] },
  { id: "s7b", a: 1266, b: 1340, x: 8, view: { ...NIGHT, name: "s7b", az: -40, el: 30, R: 30, garage: 1, fill: 1, peel: true, sunFw: [0, -1] },
    cam: (f) => { const m = SNEAK(Math.min(f, 1328)), b: Cam = { p: [m[0] + 2.4, 1.45, 8.1], l: [m[0], 1.0, m[2]], fov: 46 }; if (f < 1328) return b; // r3: 3/4 front from the street side (r2: from the house side the bin hid him)
      const u = ss((f - 1328) / 12); return { p: [lerp(b.p[0], S8_P[0], u), lerp(b.p[1], S8_P[1], u) + 0.5 * Math.sin(Math.PI * u), lerp(b.p[2], S8_P[2], u)], l: L3(b.l, S8_L, u), fov: lerp(46, 48, u) }; }, // over his shoulder onto the lit garage
    acts: [{ key: "mgrS", o: MANAGER, i: 3, at: SNEAK, walk: "stroll", vNom: 0.05,
      dir: (f) => { const back = (a: number, b: number) => (f < a ? 0 : f < a + 4 ? smooth((f - a) / 4) : f < b - 4 ? 1 : f < b ? 1 - smooth((f - b + 4) / 4) : 0); return turnTo([1, -0.05], [0.9, -0.43], Math.max(back(1280, 1292), back(1307, 1316))); }, // r3: he peeks toward the garage, face to the lens (r2: turned his back)
      op: (f) => ({ expr: "nervous", crouch: (f >= 1278 && f < 1292) || (f >= 1305 && f < 1316) ? 0.32 : 0.12, tilt: f >= 1278 && f < 1292 ? 6 : 0, look: 0.9, browUp: 2 }) }] },
  // ---------------- 8: fly into the garage; the peel insert across the table; case walls; the food-bank boxes ----------------
  { id: "s8", a: 1340, b: 1525, x: 0, css: "saturate(1.3) contrast(1.1)", view: { ...NIGHT, name: "s8", az: -40, el: 30, R: 20, garage: 1, fill: 1, peel: true, sunFw: [0, -1], cInf: 1 },
    cam: (f) => (f < 1390 ? INS_IN(f) : f < 1428 ? INS(f) : INS_OUT(f)) },
  { id: "s9a", a: 1525, b: 1612, x: 0, css: "saturate(1.3) contrast(1.1)", view: { ...NIGHT, name: "s9a", az: -40, el: 30, R: 14, garage: 1, fill: 1, peel: true, sunFw: [0, -1], cInf: 1.6 },
    cam: camK([[1525, FB_P2, FB_L, 42], [1537, [-295.0, 1.8, -0.4], [OFFER[0], 1.45, OFFER[2]], 42], [1552, [-294.2, 1.72, -1.6], [OFFER[0], 1.48, OFFER[2]], 40], [1572, [-294.15, 1.68, -1.75], [OFFER[0], 1.5, OFFER[2]], 39], [1612, [-294.1, 1.66, -1.9], [OFFER[0], 1.5, OFFER[2]], 38]]) }, // r3: waist-up at 2.8 m (r2: 2 m, face + body filled the frame)
  // ---------------- 9: the mailbox slot; the airline counter seen high over his shoulder, both full-body ----------------
  { id: "s9b", a: 1612, b: 1664, x: 8, view: { ...DAY, name: "s9b", az: 120, el: 42, R: 20, cInf: 1 },
    cam: camK([[1608, [-278.0, 1.6, 6.4], [-283.55, 1.05, 6.85], 44], [1640, [-278.3, 1.55, 6.25], [-283.55, 1.05, 6.85], 42], [1664, [-278.5, 1.5, 6.2], [-283.55, 1.05, 6.85], 40]]), /* r3c: on the box's line, the street pole out of frame */ // r3b: 5 m, him + the box (r3a: 3 m = him cut at the edge)
    acts: [{ key: "guyM", o: GUY, i: 1, at: () => [-283.65, 0.21, 7.45], dir: () => [0, -1], op: (f, cam, me) => ({ expr: "grin", arms: f < ENV_IN ? { r: { abs: true, e: [0, 0], h: toCard(cam, me, envAt(f)), hold: "grab", front: true, len: 1 }, l: REST_L } : { l: REST_L, r: REST_R } }) }] },
  { id: "s9c", a: 1664, b: 1830, x: 8, view: { ...IN, name: "s9c", over: STORE_LIGHT, R: 40, cInf: 0.6, az: 140, el: 60, inTerminal: true },
    cam: camK([[1660, [625.6, 2.7, -321.6], [632.0, 1.2, -322.3], 50], [1746, [626.0, 2.65, -321.7], [632.0, 1.2, -322.3], 49], [1790, [626.3, 2.6, -321.6], [632.0, 1.25, -322.3], 48], [1830, [626.6, 2.55, -321.5], [632.0, 1.25, -322.3], 48]]), /* r3c: 2.7 m up, over the desk box that hid the agent */ // r3b: 6.3 m down the queue lane, both 3/4 (r3a: 10 m, tiny)
    carts: () => [{ at: [633.5, 0.3, -320.3], yaw: Math.PI + 0.3 }], // r3: parked beside him (r2: rolled in by itself)
    acts: [
      { key: "agent", o: volunteer(4), i: 7, at: () => AGENT, dir: () => dirTo(AGENT, CUST), op: (f, cam, me) => ({ expr: "smile", arms: f > 1700 && f < 1730 ? { r: { abs: true, e: [0, 0], h: toCard(cam, me, ticketAt(f)), hold: "grab", front: true, len: 1 }, l: REST_L } : { l: REST_L, r: REST_R } }) },
      { key: "guyT", o: GUY, i: 1, at: guyTAt, dir: (f) => (f < 1772 ? dirTo(CUST, AGENT) : turnTo(dirTo(CUST, AGENT), [-0.9, 0.42], (f - 1772) / 8)),
        op: (f, cam, me) => ({ expr: f < 1730 ? "smile_closed" : "grin", swaps: [1730 / FPS], arms: f >= 1716 && f < 1760 ? { r: { abs: true, e: [0, 0], h: toCard(cam, me, ticketAt(Math.min(f, 1728))), hold: "grab", front: true, len: 1 }, l: REST_L } : f >= 1760 ? { l: REST_L, r: { abs: true, e: [0, 0], h: toCard(cam, me, L3(ticketAt(1728), ticketUp(f), ss((f - 1760) / 10))), hold: "grab", front: true, len: 1.1 } } : { l: REST_L, r: REST_R } }) }] },
  // ---------------- 10: the whole airliner over a cloud layer, banking on "again and again" ----------------
  { id: "s10", a: 1830, b: FULL_FRAMES, x: 8, view: { ...DAY, name: "s10", az: 120, el: 42, R: 60, sunFw: [0.2, -1] },
    cam: (f) => { const q = planeAt(f), u = ss((f - 1830) / 70); return { p: [q[0] + lerp(88, 58, u), q[1] + lerp(22, 13, u), q[2] + lerp(82, 74, u)], l: [q[0] + lerp(-6, 8, u), q[1] - 2, q[2]], fov: 50 }; }, // r3: 3/4 front, 110 m: the whole plane (r2: 62 m side-on, the wing cut)
    plane: (f) => ({ at: planeAt(f), rot: [0.04, 0, 0.05 + 0.3 * Math.sin(Math.PI * clamp01((f - 1856) / 34))] }),
    fx: (f) => Array.from({ length: 10 }, (_, k) => { const q = planeAt(f), g = ((f * 3 + k * 37) % 60) / 60; return { key: "streak", cw: 512, ch: 32, draw: streak, soft: true, x: q[0] + 34 - 80 * g, y: q[1] - 5 + ((k * 13) % 13), z: q[2] + 4 + ((k * 7) % 14), w: 11, h: 0.28 }; }) },
];
// the insert lens (s8) in three pieces: fly in, hold over the table, rise out to the case walls and down onto the boxes
const INS_IN = camK([[1340, S8_P, S8_L, 48], [1356, [-297.4, 2.5, 4.4], [-296.0, 1.3, -2.0], 48], [1372, [-296.6, 2.0, 0.9], [-296.0, 1.0, -4.2], 46], [1390, INS_P, INS_L, 42]]); // r3: round the manager (2.9 m), not through him
const INS = (f: number): Cam => ({ p: L3(INS_P, INS_L, 0.08 * smooth((f - 1390) / 38)), l: INS_L, fov: 42 });
const INS_OUT = camK([[1428, L3(INS_P, INS_L, 0.08), INS_L, 42], [1452, [-295.0, 2.1, -0.9], [-296.0, 2.0, -6.5], 50], [1470, [-294.8, 2.1, -0.4], [-295.5, 2.2, -7.0], 50],
  [1496, FB_P2, FB_L, 44], [1525, L3(FB_P2, FB_L, 0.06), FB_L, 42]]);

// the garage crowd (s8, s9a): placed before the takes, nobody pops in
const crowd = (): Act[] => [
  ...SEATS.map(([x, z], k): Act => ({ key: "v" + k, o: volunteer(k), i: 10 + k, at: () => [x, GF, z], dir: () => (k % 2 ? deg(-12) : deg(12)), op: (f, cam, me) => {
    const held = k === 2 && f >= 1380 && f < 1440; // v2's hands peel the insert cup on the table
    const hc = (sgn: number): ArmPose => ({ abs: true, e: [0, 0], h: toCard(cam, me, [INS_CUP[0] + sgn * cam.right.x * 0.07, INS_CUP[1] + 0.07, INS_CUP[2] + sgn * cam.right.z * 0.07]), hold: "grab", front: true, len: 1.0 });
    return { expr: (["smile", "neutral", "smile_closed", "grin"] as const)[k], mode: "sit", seat: 0.85, arms: held ? { l: hc(-1), r: hc(1) } : Math.floor((f + k * 3) / 7) % 2 ? TABLE2 : TABLE }; } })),
  { key: "v4", o: volunteer(4), i: 14, at: () => [-297.3, GF, -2.3], dir: () => dirTo([-297.3, GF, -2.3], FB), op: (f) => ({ expr: "smile", arms: DROPS.some((d) => f >= d - 4 && f < d + 2) ? { l: A([-0.3, 0.2], [-0.5, 0.25], "grab"), r: A([0.3, 0.2], [0.5, 0.25], "grab") } : TABLE }) },
  { key: "v5", o: volunteer(5), i: 15, at: () => [-292.55, GF, -2.2], dir: () => deg(-60), op: (f) => ({ expr: "neutral", arms: Math.floor(f / 9) % 2 ? TABLE2 : TABLE }) },
  { key: "guyG", o: GUY, i: 1, at: () => GUYG, dir: (f) => (f >= 1530 ? [0.05, 1] : deg(-80)), op: (f, cam, me) => {
    const held = f >= 1530, hc = (sgn: number): ArmPose => ({ abs: true, e: [0, 0], h: toCard(cam, me, [OFFER[0] + sgn * cam.right.x * 0.12, OFFER[1] + 0.05, OFFER[2] + sgn * cam.right.z * 0.12]), hold: "grab", front: true, len: 0.9 });
    return { expr: f > 1540 ? "grin" : "smile_closed", swaps: [1540 / FPS], arms: held ? { l: hc(-1), r: hc(1) } : Math.floor(f / 6) % 2 ? TABLE2 : TABLE }; } },
];
for (const t of TAKES) if (["s8", "s9a"].includes(t.id)) t.acts = [...(t.acts ?? []), ...crowd()];
const MGR_DOOR: Act = { key: "mgrW", o: MANAGER, i: 3, at: SNEAK, dir: () => [0.3, -1], op: (f) => ({ expr: f < 1334 ? "nervous" : "shock", swaps: [1334 / FPS], browUp: f >= 1334 ? 4 : 0, look: 0.3 }) }; // his shock face stays at the door
TAKES.find((t) => t.id === "s8")!.acts!.push(MGR_DOOR);
// s4 / s4c: the salesman on the phone
const salesman = (laugh: boolean): Act => ({ key: "sales", o: SALESMAN, i: 4, at: () => SALES, dir: () => [0.05, 1],
  op: (f, cam, me) => {
    const hand: ArmPose = { abs: true, e: [0, 0], h: toCard(cam, me, salesHand(f)), hold: "fist", front: true, len: 1.0 };
    if (!laugh) return { expr: f < 664 ? "dazed" : "neutral", swaps: [664 / FPS], headTilt: f < 664 ? -8 : 0, talk: visemeAt(f, 666, 714), arms: { l: REST_L, r: hand } };
    const k = f - 728; return { expr: "laugh", swaps: [728 / FPS], tilt: -6 + 8 * Math.sin(k / 4.5), crouch: 0.15 + 0.08 * Math.abs(Math.sin(k / 4.5)), tears: f > 744 ? (f / 18) % 1 : -1, arms: { l: BELLY.l, r: hand } };
  } });
TAKES.find((t) => t.id === "s4")!.acts = [salesman(false)];
TAKES.find((t) => t.id === "s4c")!.acts = [salesman(true)];

export const FULL_TAKES = TAKES.map((t) => ({ id: t.id, a: t.a, b: t.b, x: t.x, mem: !!t.mem, css: t.css }));
export const takeAt = (f: number) => { let i = 0; while (i < TAKES.length - 1 && f >= TAKES[i].b) i++; return i; };
export const layersAt = (f: number): { ti: number; alpha: number }[] => {
  const i = takeAt(f), t = TAKES[i];
  if (t.x && f < t.a + t.x / 2 && i > 0) return [{ ti: i - 1, alpha: 1 }, { ti: i, alpha: clamp01((f - (t.a - t.x / 2)) / t.x) }];
  const n = TAKES[i + 1];
  if (n && n.x && f >= n.a - n.x / 2) return [{ ti: i, alpha: 1 }, { ti: i + 1, alpha: clamp01((f - (n.a - n.x / 2)) / n.x) }];
  return [{ ti: i, alpha: 1 }];
};

// ---------------- frame -> shot ----------------
const DIST = new Map<string, number[]>();
const distOf = (t: Take, a: Act) => (g: number) => {
  const k = t.id + a.key; let arr = DIST.get(k); if (!arr) { arr = [0]; DIST.set(k, arr); }
  const f0 = t.a - 12, n = Math.max(0, Math.round(g - f0));
  while (arr.length <= n + 1) { const j = arr.length, p = a.at(f0 + j - 1), q = a.at(f0 + j); arr.push(arr[j - 1] + Math.hypot(q[0] - p[0], q[2] - p[2])); }
  return arr[Math.min(arr.length - 1, n)];
};
const stageOf = (t: Take, f: number) => (cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: t.fx?.(f, cam) ?? [] }, tt = f / FPS;
  for (const a of t.acts ?? []) {
    const me = a.at(f), nx = a.at(f + 1), moving = Math.hypot(nx[0] - me[0], nx[2] - me[2]) > 0.003;
    const dir = a.dir ? a.dir(f) : moving ? dirTo(a.at(f - 2), a.at(f + 2)) : [0, 1] as V2;
    const op = a.op?.(f, cam, me) ?? {};
    const gt = a.walk && moving && op.mode !== "sit" ? gait(distOf(t, a), t.a - 12, f, a.walk, a.vNom ?? 0.06, 0.2) : null;
    put(out, cam, tt, a.o, a.key, a.i, me[0], me[1], me[2], { ...op, ...(gt ? { mode: gt.mode, phase: gt.phase, stride: gt.stride } : {}) }, dir);
  }
  return out;
};
const shotOf = (ti: number, f: number): Shot => {
  const t = TAKES[ti];
  if (t.id === "s12") { const s = scene1Shot(Math.min(f, SCENE1_FRAMES)); return { ...s, f, data: { s1: Math.min(f, SCENE1_FRAMES), ti, f } }; }
  const c = t.cam(f);
  let r = ti; while (r > 0 && !TAKES[r].x) r--;
  const creep = Math.min(0.08, (t.creep ?? 0.0007) * Math.max(0, f - TAKES[r].a)), p = L3(c.p, c.l, creep);
  const T0 = TAKES[r], k0 = T0.cam(T0.a), sunFw = T0.view.sunFw ?? ([k0.l[0] - k0.p[0], k0.l[2] - k0.p[2]] as [number, number]);
  const v: View = { ...t.view, ...(t.set?.(f) ?? {}), pos: p, look: c.l, fov: c.fov, sunFw, az: T0.view.az, el: T0.view.el } as View;
  const hh = typeof t.heroHide === "function" ? t.heroHide(f) : t.heroHide;
  return { vi: ti, f, v, stage: stageOf(t, f), drives: t.drives?.(f) ?? [], carts: t.carts?.(f) ?? [], plane: t.plane?.(f) ?? null, heroHide: hh, data: { s1: null, ti, f } };
};

// ---------------- the story's own props ----------------
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const lam = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
const logoTex = () => canvasTex(512, 200, (g) => { g.fillStyle = "#6b3420"; g.fillRect(0, 0, 512, 200); g.strokeStyle = "#f2e2c2"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 180);
  g.fillStyle = "#f2e2c2"; g.font = "bold italic 92px Georgia"; g.textAlign = "center"; g.fillText("Smooth", 256, 112); g.font = "bold 40px Arial"; g.fillText("PUDDING", 256, 166); });
const soldTex = () => canvasTex(512, 200, (g) => { g.fillStyle = "#d8322a"; g.fillRect(0, 0, 512, 200); g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 180);
  g.fillStyle = "#ffffff"; g.font = "bold 104px Arial"; g.textAlign = "center"; g.fillText("SOLD OUT", 256, 136); });
const offerTex = () => canvasTex(512, 256, (g) => { g.fillStyle = "#6b3420"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#f2e2c2"; g.font = "bold italic 52px Georgia"; g.fillText("Smooth", 22, 80);
  g.fillStyle = "#ffd84a"; g.fillRect(250, 18, 248, 220); g.fillStyle = "#2a2430"; g.textAlign = "center"; g.font = "bold 30px Arial"; g.fillText("MAIL IN", 374, 62); g.font = "bold 46px Arial"; g.fillText("10 LABELS", 374, 112);
  g.font = "bold 26px Arial"; g.fillText("= 1,000", 374, 152); g.font = "bold 28px Arial"; g.fillText("AIRLINE MILES", 374, 192); g.font = "18px Arial"; g.fillText("✈", 374, 222); });
const labelTex = () => canvasTex(256, 64, (g) => { g.fillStyle = "#6b3420"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#f2e2c2"; g.font = "bold italic 30px Georgia"; g.fillText("Smooth", 10, 42); g.fillText("Smooth", 138, 42); });
const envTex = () => canvasTex(256, 112, (g) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 256, 112); g.fillStyle = "#c8322a"; for (let x = 0; x < 256; x += 16) { g.fillRect(x, 0, 8, 6); g.fillRect(x + 8, 106, 8, 6); }
  g.fillStyle = "#2a2430"; g.font = "13px Courier New"; g.fillText("SMOOTH PUDDING CO.", 70, 50); g.fillText("AIRLINE MILES DEPT.", 70, 66); g.fillText("10 LABELS ENCLOSED", 12, 22); });
const fbTex = () => canvasTex(256, 128, (g) => { g.fillStyle = "#c89a62"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#2a5a3a"; g.font = "bold 40px Arial"; g.textAlign = "center"; g.fillText("FOOD", 128, 56); g.fillText("BANK", 128, 102); });
/** a pudding cup (lathe): 6 cm tall, foil lid */
const cupGeo = new THREE.LatheGeometry([[0, 0], [0.026, 0], [0.028, 0.005], [0.035, 0.058], [0.037, 0.062], [0.0, 0.062]].map(([x, y]) => new THREE.Vector2(x, y)), 24);

const storeFaceTex = (k: number) => canvasTex(512, 192, (g) => { const walls = ["#e6b07c", "#d8c49a", "#c8a07a", "#e2c8a0"], bands = ["#2f8a7a", "#c8322a", "#2a5aa8", "#e3a23c"], names = ["FOODS", "MARKET", "GROCER", "SAVE-MART"];
  g.fillStyle = walls[k % 4]; g.fillRect(0, 0, 512, 192); g.fillStyle = bands[k % 4]; g.fillRect(0, 18, 512, 44); g.fillStyle = "#ffffff"; g.font = "bold 34px Arial"; g.textAlign = "center"; g.fillText(names[k % 4], 256, 52);
  g.fillStyle = "#3a5a7a"; for (let x = 24; x < 490; x += 70) g.fillRect(x, 84, 58, 92); g.fillStyle = "rgba(255,255,255,0.35)"; for (let x = 24; x < 490; x += 70) g.fillRect(x + 4, 88, 14, 84); });
const plankTex = (col: string, line: string, n: number) => canvasTex(256, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.fillStyle = line; for (let i = 0; i < n; i++) g.fillRect(0, Math.round((i * 256) / n), 256, 3); });
const ribTex = () => canvasTex(256, 64, (g) => { g.fillStyle = "#3f86c8"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#2f6aa8"; for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 5, 64); g.fillStyle = "#f2ece0"; g.fillRect(0, 0, 256, 6); });
const houseTex = () => canvasTex(512, 160, (g) => { g.fillStyle = "#d9c7a4"; g.fillRect(0, 0, 512, 160); g.fillStyle = "#6b5a4e"; g.fillRect(0, 0, 512, 22); g.fillStyle = "#3a5a7a"; for (const x of [60, 200, 380]) g.fillRect(x, 50, 70, 60); g.fillStyle = "#f2ece0"; for (const x of [60, 200, 380]) { g.fillRect(x - 4, 46, 78, 4); g.fillRect(x - 4, 110, 78, 4); } g.fillStyle = "#7a4a32"; g.fillRect(290, 60, 46, 100); });
const cloudTex = () => canvasTex(256, 128, (g) => { const gr = g.createRadialGradient(128, 70, 10, 128, 70, 120); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.6, "rgba(246,248,255,0.7)"); gr.addColorStop(1, "rgba(240,244,255,0)"); g.fillStyle = gr; for (const [x, y, r] of [[80, 76, 52], [130, 60, 62], [182, 78, 48], [128, 86, 70]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } });

const fullProps = (root: THREE.Object3D, env: Env) => {
  const all: Record<string, THREE.Object3D[]> = {};
  const add = (ids: string[], o: THREE.Object3D) => { root.add(o); for (const id of ids) (all[id] ??= []).push(o); return o; };
  const box = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[]) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  // 2b: the grid of stores (painted facades, flat roofs, parking aprons) + every roof sign (logo front, SOLD OUT back)
  const roofM = lam({ color: "#9a9ca4" }), apronM = lam({ map: plankTex("#4a4e5a", "#e8e4d8", 8) });
  GRID.forEach((p, k) => { const face = lam({ map: storeFaceTex(k) }), side = lam({ color: ["#e6b07c", "#d8c49a", "#c8a07a", "#e2c8a0"][k % 4] });
    const b = box(22, 7, 16, [side, side, roofM, roofM, face, side]); b.position.set(p[0], 3.5, p[2]); add(["s2b", "s2c"], b);
    const ap = box(22, 0.04, 12, apronM); ap.position.set(p[0], 0.02, p[2] + 14); add(["s2b", "s2c"], ap); });
  const logoM = lam({ map: logoTex() }), soldM = lam({ map: soldTex() }), postM = lam({ color: "#3a3c44" });
  const boards = SIGNS.map((p) => {
    const g = new THREE.Group(), board = new THREE.Group(); g.position.set(...p);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.5), logoM), bk = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.5), soldM); bk.rotation.y = Math.PI; fr.position.z = 0.03; bk.position.z = -0.03;
    board.add(fr, bk, box(6.6, 2.7, 0.05, postM)); board.position.y = 1.4; g.add(board);
    for (const x of [-2.2, 2.2]) { const post = box(0.16, 1.4, 0.16, postM); post.position.set(x, 0.7, 0); g.add(post); }
    g.lookAt(B_END.p[0], p[1], B_END.p[2]); if (p !== SIGN0) g.scale.setScalar(1.8); add(["s2b", "s2c"], g); return board;
  });
  // 2c: cartons on the car roof
  const roofBoxes = [0, 1, 2].map(() => add(["s2c"], fittedCopy(env.props.cbox, { h: 0.42 })));
  // 4b: the backyard pool set (lawn, redwood fence, house backdrop, a ribbed above-ground pool of glossy pudding, ladder, chairs)
  const pool = new THREE.Group(); pool.position.set(...POOL);
  const lawn = box(20, 0.04, 18, lam({ color: "#5a9a4a" })); lawn.position.set(1, 0.02, 0); pool.add(lawn);
  const fenceM = lam({ map: plankTex("#9a5a3a", "#5a3020", 1) }); fenceM.map!.rotation = Math.PI / 2;
  for (const [x, z, w, yaw] of [[9.5, 0, 18, Math.PI / 2], [1, 9, 17, 0]] as [number, number, number, number][]) { const fe = box(w, 1.8, 0.08, fenceM); fe.position.set(x, 0.9, z); fe.rotation.y = yaw; pool.add(fe); }
  const house = box(17, 3.4, 0.4, [lam({ color: "#d9c7a4" }), lam({ color: "#d9c7a4" }), lam({ color: "#6b5a4e" }), lam({ color: "#6b5a4e" }), lam({ map: houseTex() }), lam({ color: "#d9c7a4" })]); house.position.set(1, 1.7, -8.8); pool.add(house);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(POOL_R, POOL_R, POOL_H, 48, 1, true), lam({ map: ribTex(), side: THREE.DoubleSide })); (wall.material as THREE.MeshLambertMaterial).map!.wrapS = THREE.RepeatWrapping; (wall.material as THREE.MeshLambertMaterial).map!.repeat.set(8, 1); wall.position.y = POOL_H / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(POOL_R, 0.08, 8, 48), lam({ color: "#f2ece0" })); rim.rotation.x = Math.PI / 2; rim.position.y = POOL_H;
  const pud = new THREE.Mesh(new THREE.CircleGeometry(POOL_R - 0.02, 48), new THREE.MeshPhongMaterial({ color: "#6b3a1f", shininess: 80, specular: "#a07850" })); pud.rotation.x = -Math.PI / 2; pud.position.y = POOL_H - 0.1;
  const railM = lam({ color: "#c8ccd2" });
  for (const dz of [-0.28, 0.28]) { const r = box(0.05, 1.5, 0.05, railM); r.position.set(2.62, 0.75, dz); pool.add(r); }
  for (let k = 0; k < 3; k++) { const st = box(0.3, 0.04, 0.56, railM); st.position.set(2.72, 0.15 + 0.15 * k, 0); pool.add(st); }
  for (const [x, z] of [[-4, 5], [-2.6, 5.6]]) { const ch = box(0.6, 0.08, 1.5, lam({ color: "#e8e2d4" })); ch.position.set(x, 0.38, z); ch.rotation.y = 0.4; pool.add(ch); }
  pool.add(wall, rim, pud); add(["s4b"], pool);
  const poolCart = fittedCopy(env.props.trolley, { h: 1.02 }); poolCart.position.set(POOL_GUY[0] + 0.8, 0, POOL_GUY[2] + 1.0); poolCart.rotation.y = -0.4; add(["s4b"], poolCart);
  // 5a: the second truck, the worker's cart of cartons
  const truck2 = fittedCopy(env.props.truck, { len: 6.6 }); truck2.position.set(...TRUCK2); truck2.rotation.y = Math.PI / 2; add(["s5a"], truck2);
  const cartBoxes = [0, 1, 2, 3].map(() => add(["s5a"], fittedCopy(env.props.cbox, { h: 0.42 })));
  // 6: the neighbours' deck along the fence, grill, umbrella, string lights, cooler
  const nb = new THREE.Group(), deckM = lam({ map: plankTex("#a8784a", "#5a3a22", 10) });
  const nDeck = box(2.4, 0.45, 6.6, deckM); nDeck.position.set(-289.3, 0.14 + 0.225, -3.9); nb.add(nDeck);
  const kM = lam({ color: "#2a2a30" }), kettle = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62), kM); kettle.position.set(GRILL[0], GRILL[1] + 0.82, GRILL[2]);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), kM); lid.position.set(GRILL[0] + 0.3, GRILL[1] + 0.92, GRILL[2]); lid.rotation.z = -1.2; nb.add(kettle, lid);
  for (let k = 0; k < 3; k++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.78), lam({ color: "#4a4a52" })); const a = (k / 3) * Math.PI * 2; leg.position.set(GRILL[0] + 0.18 * Math.cos(a), GRILL[1] + 0.39, GRILL[2] + 0.18 * Math.sin(a)); nb.add(leg); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4), lam({ color: "#e8e2d4" })); pole.position.set(-288.6, DECK_Y + 1.2, -7.4); nb.add(pole);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.5, 8, 1, true), lam({ color: "#d8322a", side: THREE.DoubleSide })); canopy.position.set(-288.6, DECK_Y + 2.3, -7.4); nb.add(canopy);
  const cooler = box(0.55, 0.38, 0.35, [lam({ color: "#2a6ab8" }), lam({ color: "#2a6ab8" }), lam({ color: "#f2ece0" }), lam({ color: "#2a6ab8" }), lam({ color: "#2a6ab8" }), lam({ color: "#2a6ab8" })]); cooler.position.set(-288.6, DECK_Y + 0.19, -1.2); nb.add(cooler);
  const bulbM = new THREE.MeshBasicMaterial({ color: "#ffe08a" });
  for (let k = 0; k <= 14; k++) { const u = k / 14, b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), bulbM); b.position.set(-288.1, 2.55 - 0.25 * Math.sin(Math.PI * ((u * 3) % 1)), -0.9 - 6.4 * u); nb.add(b); }
  add(["s6"], nb);
  // desk phones: our own base + a real-size handset + a sagging cord (the glb phones hide in these takes)
  const phone = (col: string) => { const g = new THREE.Group(), m = lam({ color: col }); const base = box(0.2, 0.07, 0.22, m); base.position.y = 0.035; g.add(base);
    const hs = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 8), m); const cord = new THREE.Mesh(new THREE.BufferGeometry(), lam({ color: col })); return { g, hs, cord }; };
  const ph = { s3: phone("#2a2c34"), s4: phone("#e8e0cc"), s4c: phone("#e8e0cc") };
  ph.s3.g.position.set(MPH[0], MPH[1] - 0.04, MPH[2]); ph.s4.g.position.set(SPH[0], SPH[1] - 0.04, SPH[2]); ph.s4c.g.position.copy(ph.s4.g.position);
  for (const [id, p] of Object.entries(ph)) { add([id], p.g); add([id], p.hs); add([id], p.cord); }
  // cartons he carries + the stack by the garage (5b, 6), the food-bank boxes (8, 9a), the bin he hides behind (7b, 8)
  const carry = add(["s5b", "s6"], fittedCopy(env.props.cbox, { h: 0.42 }));
  /* r3: the 3-carton stack by the garage is gone (it read as a hand truck floating on the lawn) */
  const fbM = new THREE.MeshBasicMaterial({ map: fbTex() });
  for (const [x, y, z, r] of [[FB[0], FB[1], FB[2], 0.3], [FB[0] - 0.55, FB[1], FB[2] - 0.35, -0.1], [FB[0] - 0.55, FB[1] + 0.42, FB[2] - 0.35, 0.15], [FB[0] + 0.1, FB[1], FB[2] - 0.75, 0.05]] as [number, number, number, number][]) {
    const c = fittedCopy(env.props.cbox, { h: 0.42 }); c.position.set(x, y, z); c.rotation.y = r; add(["s8", "s9a"], c);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), fbM); l.position.set(x + 0.27 * Math.sin(r + 0.9), y + 0.22, z + 0.27 * Math.cos(r + 0.9)); l.rotation.y = r + 0.9; add(["s8", "s9a"], l); }
  add(["s7b", "s8"], (() => { const b = fittedCopy(env.props.bin, { h: 1.05 }); b.position.set(...BIN); return b; })());
  // the insert cup (peels live), the offer cup (2.5x), cups dropping into the box: unlit-bright so they read at night
  const cupW = new THREE.MeshBasicMaterial({ color: "#f2eee6" }), labM = new THREE.MeshBasicMaterial({ map: labelTex(), side: THREE.DoubleSide }), offM = new THREE.MeshBasicMaterial({ map: offerTex() });
  offM.map!.wrapS = THREE.RepeatWrapping; offM.map!.repeat.set(2, 1);
  const cupA = new THREE.Mesh(cupGeo, cupW); cupA.scale.setScalar(2.0); add(["s8"], cupA);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0362, 0.0332, 0.034, 24, 1, true, 0, Math.PI * 1.85), labM); add(["s8"], label);
  const cupO = new THREE.Group(); { const c = new THREE.Mesh(cupGeo, cupW), band = new THREE.Mesh(new THREE.CylinderGeometry(0.0364, 0.0334, 0.04, 32, 1, true), offM); band.position.y = 0.032; cupO.add(c, band); cupO.scale.setScalar(2.6); } add(["s9a"], cupO);
  const drops = DROPS.map(() => add(["s8"], new THREE.Mesh(cupGeo, cupW)));
  // the envelope, the ticket fan, the label-bundle cart load
  const envM = lam({ map: envTex() }), paper = lam({ color: "#f4ecd8" }), envl = box(0.24, 0.105, 0.02, [paper, paper, paper, paper, envM, envM]); add(["s9b"], envl);
  // r3d: our own ticket fan (unlit cards like the envelope): town.ts makeTicketFan never showed on screen in any round
  const tkM = new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (g) => { g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#d8322a"; g.fillRect(0, 0, 256, 30); g.fillStyle = "#ffffff"; g.font = "bold 22px Arial"; g.textAlign = "center"; g.fillText("AIRLINE TICKET", 128, 22); g.fillStyle = "#2a2430"; g.font = "bold 30px Arial"; g.fillText("✈ FREE", 128, 78); g.font = "16px Courier New"; g.fillText("ADMIT ONE", 128, 108); g.strokeStyle = "#2a2430"; g.lineWidth = 4; g.strokeRect(2, 2, 252, 124); }), side: THREE.DoubleSide });
  const fan = new THREE.Group(); for (let k = 0; k < 5; k++) { const pv = new THREE.Group(), t = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.095), tkM); t.position.set(0.0, 0.07, 0.002 * k); pv.add(t); pv.rotation.z = 0.5 - 0.25 * k; fan.add(pv); } add(["s9c"], fan);
  const bundles = new THREE.Group(); for (let k = 0; k < 18; k++) { const b = box(0.24, 0.07, 0.105, [paper, paper, envM, envM, paper, paper]); b.position.set(((k % 2) - 0.5) * 0.26, 0.5 + 0.075 * Math.floor(k / 4), ((Math.floor(k / 2) % 2) - 0.5) * 0.14); b.rotation.y = (k % 3) * 0.08; bundles.add(b); } add(["s9c"], bundles);
  // 10: a cloud layer under the plane
  const cloudM = new THREE.MeshBasicMaterial({ map: cloudTex(), transparent: true, depthWrite: false, fog: false });
  { const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshBasicMaterial({ color: "#e6ecf6", fog: false })); floor.rotation.x = -Math.PI / 2; floor.position.set(-300, 112, -120); add(["s10"], floor); } // r3: a cloud floor (r2: green ground blobs between the cards)
  for (let k = 0; k < 26; k++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), cloudM), r = (n: number) => { const v = Math.sin(k * 91.7 + n * 13.1) * 43758.5; return v - Math.floor(v); };
    c.position.set(-420 + 150 * r(1), 118 + 10 * r(2), -260 + 200 * r(3)); c.rotation.x = -Math.PI / 2 + 0.25; c.scale.setScalar(0.8 + 0.8 * r(4)); add(["s10"], c); }
  // 4-packs: the pool pours + the pool cart heap
  const packs = new PackSet(root, 6 + 24); const HEAP = heapSlots([0, 0.46, 0.04], 24, 3, false);
  const dyn = { phoneMgr: DYN.phoneMgr, phoneSales: DYN.phoneSales };
  const handsetAt = (o: { hs: THREE.Mesh; cord: THREE.Mesh; g: THREE.Object3D }, p: XYZ, up: number) => {
    o.hs.position.set(...p); o.hs.rotation.set(0, 0.4, Math.PI / 2 + 1.1 * up);
    const a = o.g.position.clone().add(new THREE.Vector3(-0.08, 0.04, 0)), b = new THREE.Vector3(...p), mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - 0.2; // catenary sag
    o.cord.geometry.dispose(); o.cord.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 16, 0.005, 5);
  };
  const onCart = (c: XYZ, yaw: number, s: XYZ): XYZ => { const cs = Math.cos(yaw), sn = Math.sin(yaw); return [c[0] + s[0] * cs + s[2] * sn, c[1] + s[1], c[2] - s[0] * sn + s[2] * cs]; };
  return (ti: number, f: number) => {
    const id = ti >= 0 ? TAKES[ti].id : "", on = new Set(all[id] ?? []);
    for (const list of Object.values(all)) for (const o of list) o.visible = on.has(o);
    if (dyn.phoneMgr) dyn.phoneMgr.visible = id !== "s3"; if (dyn.phoneSales) dyn.phoneSales.visible = id !== "s4" && id !== "s4c";
    boards.forEach((b, k) => { b.rotation.y = Math.PI * ss((f - FLIP0[k]) / 7) + (f > FLIP0[k] + 7 ? 0.05 * Math.exp(-(f - FLIP0[k] - 7) / 4) * Math.cos(f - FLIP0[k]) : 0); });
    if (id === "s2c") { const c = carAt(f), p = carPitch(f); roofBoxes.forEach((b, k) => { const dz = -0.55 + 0.5 * k; b.position.set(c[0] + (k === 1 ? 0.15 : -0.1), 1.42 - p * dz, c[2] + dz); b.rotation.set(-p, 0.1 * k, 0); }); }
    if (id === "s3") handsetAt(ph.s3, mgrHand(f), clamp01((f - PICK) / 9));
    if (id === "s4" || id === "s4c") handsetAt(id === "s4" ? ph.s4 : ph.s4c, salesHand(f), f < DOWN0 ? 1 : 1 - clamp01((f - DOWN0) / (DOWN1 - DOWN0)));
    if (id === "s5a") { const c = CLERK(f), h = dirTo(CLERK(f - 3), CLERK(f + 3)), yaw = Math.atan2(h[0], h[1]), full = f < 850 || f > 896, cc: XYZ = [c[0] + 0.72 * h[0], F, c[2] + 0.72 * h[1]];
      cartBoxes.forEach((b, k) => { b.visible = full || k < 1; b.position.set(...onCart(cc, yaw, [((k % 2) - 0.5) * 0.3, 0.42 + 0.42 * Math.floor(k / 2), ((k % 2) - 0.5) * 0.05])); b.rotation.y = yaw + 0.1 * k; }); }
    if (id === "s5b" || id === "s6") { const me = UNLOAD(f), d = dirTo(UNLOAD(f - 3), UNLOAD(f + 3)), carrying = f >= SWAP_F && f < 1150; carry.visible = carrying; carry.position.set(me[0] + 0.25 * d[0], me[1] + 0.82, me[2] + 0.25 * d[1]); carry.rotation.y = Math.atan2(d[0], d[1]); }
    if (id === "s8") {
      cupA.position.set(...INS_CUP); cupA.rotation.set(0, 0.8 * ss((f - PEEL0) / 20), 0);
      const u = clamp01((f - PEEL0) / (PEEL1 - PEEL0)), g = Math.max(0, f - PEEL1);
      label.position.set(INS_CUP[0] + 0.08 * u + 0.006 * g, INS_CUP[1] + 0.07 + 0.08 * u - 0.5 * G * g * g * 0.25, INS_CUP[2] + 0.03 * u); label.rotation.set(0.4 * u + 0.1 * Math.sin(g * 0.7), 0.8 * ss((f - PEEL0) / 20) + 2.4 * u, 0.6 * u + 0.15 * Math.sin(g * 0.5));
      label.scale.set(2.0 * (1 + 0.6 * u), 2.0, 2.0 * (1 + 0.6 * u)); label.visible = f < PEEL1 + 26;
      drops.forEach((c, k) => { const d = f - DROPS[k], s: XYZ = [FB[0] + 0.35, GF + 0.95, FB[2] - 0.7], e: XYZ = [FB[0] + ((k % 3) - 1) * 0.08, GF + 0.25 + 0.01 * k, FB[2] + ((k % 2) - 0.5) * 0.08];
        c.visible = d >= 0; if (d < 0) return; const T = 7; if (d < T) { const vy = (e[1] - s[1]) / T + 0.5 * G * T; c.position.set(lerp(s[0], e[0], d / T), s[1] + vy * d - 0.5 * G * d * d, lerp(s[2], e[2], d / T)); c.rotation.set(0.3 * d, 0, 0.2 * d); }
        else { const h = d - T; c.position.set(e[0], e[1] + 0.03 * Math.abs(Math.sin(h)) * Math.exp(-h / 3), e[2]); c.rotation.set(0, k, 0); } });
    }
    if (id === "s9a") { cupO.position.set(OFFER[0], OFFER[1] - 0.05 + 0.012 * Math.sin(f * 0.05), OFFER[2]); cupO.rotation.set(0, -0.31 + 2.0 * ss((f - 1560) / 34), 0); }
    if (id === "s9b") { const e = f < ENV_IN ? envAt(f) : L3(envAt(ENV_IN), [-283.5, 1.08, 6.25], clamp01((f - ENV_IN) / 6)); envl.position.set(...e); envl.visible = f < ENV_IN + 6; }
    if (id === "s9c") { const fp = f < 1712 ? null : f < 1760 ? ticketAt(Math.min(f, 1728)) : L3(ticketAt(1728), ticketUp(f), ss((f - 1760) / 10)); /* held up high after the counter (r3: this was a // comment that swallowed the fan code: no ticket in r1/r2) */
      fan.visible = !!fp; if (fp) { fan.position.set(...fp); fan.rotation.set(0, -Math.PI / 2 + 0.25, 0); /* r3d: upright, face to the lens down the lane */ /* r3c: held up it stands, face to the lens (flat it was a sliver) */ fan.scale.setScalar(f > 1760 ? 1.3 + 2.4 * ss((f - 1760) / 12) : f > 1729 ? 1.3 : 0.4 + 0.9 * clamp01((f - 1712) / 17)); }
      bundles.position.set(633.5, 0.3, -320.3); bundles.rotation.y = Math.PI + 0.3; }
    for (let k = 0; k < 6; k++) { let q: XYZ | null = null; const d = f - POURS[k];
      if (id === "s4b" && d >= 0 && d < 8) { const s: XYZ = [POOL_GUY[0] - 0.4, 1.75, POOL_GUY[2]], e: XYZ = [POOL[0] + 1.2 - 0.25 * k, POOL_H - 0.1, POOL[2] + 0.3 - 0.12 * k]; const vy = (e[1] - s[1]) / 8 + 0.5 * G * 8; q = [lerp(s[0], e[0], d / 8), s[1] + vy * d - 0.5 * G * d * d, lerp(s[2], e[2], d / 8)]; }
      packs.set(k, q, [0.3 * d, 0.5 * k, 0.2 * d]); }
    for (let k = 0; k < 24; k++) packs.set(6 + k, id === "s4b" ? onCart([POOL_GUY[0] + 0.8, 0, POOL_GUY[2] + 1.0], -0.4, HEAP[k].at) : null, HEAP[k].rot);
    packs.commit();
  };
};

/** the whole video: one StoryDef; a canvas shows take `pick(f)` */
export const makeFull = (pick: (f: number) => number): StoryDef => ({
  views: [...TAKES.slice(1).map((t) => { const c = t.cam((t.a + t.b) / 2); return { ...t.view, pos: c.p, look: c.l, fov: c.fov } as View; }), { name: "s1", light: "interior", sky: "day", pos: [-6.4, 2.1, -8.4], look: [-2.0, 1.3, -6.1], fov: 40 } as View],
  lenses: [...SCENE1_LENSES, ...TAKES.slice(1).flatMap((t) => Array.from({ length: Math.ceil((t.b - t.a) / 8) + 1 }, (_, k) => { const c = t.cam(Math.min(t.b, t.a + k * 8)); return { p: c.p, l: c.l }; }))],
  at: (f) => shotOf(pick(f), f),
  setup: (root, env) => { const s1 = scene1Props(root, env), P = fullProps(root, env);
    return (Sh: Shot) => { const d = Sh.data as { s1: number | null; ti: number; f: number }; s1(d.s1); P(d.s1 !== null ? -1 : d.ti, d.f); }; },
});
// the pool (imagination) ripples: rings on the pudding where each pour lands
export const poolRipples = (f: number): FxPlace[] => POURS.map((p, k) => { const d = f - p - 8; if (d < 0 || d > 14) return null; return rippleFx("p" + k, POOL[0] + 1.2 - 0.25 * k, POOL_H - 0.09, POOL[2] + 0.3 - 0.12 * k, 0.2 + 0.07 * d); }).filter((x): x is FxPlace => !!x);
TAKES.find((t) => t.id === "s4b")!.fx = poolRipples;
