// V-2 ride, plan v1 (out/rocket/plan/PLAN_v1.md, all mine for the user's verdict): the moving things' paths in each place's
// LOCAL metres, shared by the cameras (story.ts), the cast (cast.ts) and the set (set.ts). VO frames from public/rocket/words.json.
import * as THREE from "three";
import type { V3 } from "../../engine/math";
import { SEAT_M, SEAT_DIR, BUNDLE_R } from "./props3d";

export const PL = { launch: [0, 0, 0] as V3, city: [3000, 0, 0] as V3, london: [-3000, 0, 0] as V3, sky: [0, 0, 3000] as V3, farm: [0, 0, -3000] as V3, camp: [3000, 0, 3000] as V3 };
export type Place = keyof typeof PL;
export const W = (p: Place, v: V3): V3 => [PL[p][0] + v[0], PL[p][1] + v[1], PL[p][2] + v[2]];

const cl = (x: number) => Math.max(0, Math.min(1, x));
export const ss = (f: number, a: number, b: number) => { const t = cl((f - a) / (b - a)); return t * t * (3 - 2 * t); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** VO beats (frames @30), from words.json */
export const B = {
  ASS: 59, LAUNCHED: 71, CHURCHILL1: 113, HOOK_END: 129,
  SEE: 131, BOMBERS: 198, DAY: 239, NIGHT: 252, BUT: 260, LONDON1: 295, BLOWING: 313, LANDING: 349, FARMS: 373,
  DECIDES: 388, RIDE: 426, STEER: 474, CHURCHILL2: 505, L3_END: 516,
  LONDON2: 539, GENERALS: 568, SCREAM: 598, SIR: [617, 663] as const, BUNKER: 663,
  GOON: 704, ROOF: 730, BINOC: 745, RELAX: [779, 822] as const,
  THROUGH: 821, PULLS: 850, MASK: [871, 894] as const, SHOOTS: 901, DOT: [930, 945] as const, FLOPPY: [949, 1002] as const,
  SQUINT: 1009, WHY: [1067, 1092] as const, CH_SAYS: 1096, CUZ: [1157, 1320] as const, THIN: 1186, LUNGS: 1261, BLACKS: 1285, SECONDS: [1307, 1320] as const,
  SCREAMING: 1330, DOWN: 1366, AIR: 1387, HOT: 1432, BLOW: [1454, 1466] as const /* r21: the burst lands on "blow" (1456) */,
  CART: 1473, FIREBALL: 1511, ASSFIRE: [1534, 1556] as const, FACE: [1567, 1584] as const, CABBAGE: 1606, OUTSIDE: [1631, 1656] as const,
};
export const TOTAL = 1668;

// ---------------- the hook (user 2026-11-18 rework, r2 on notes #235-#238): the camp, him stuffing 50 firework rockets into
// the seat of his trousers; he stays side-on (never turns to the lens); a soldier walks in from behind him with a torch and
// lights the fuses; on "launched" he shoots off at a ~50 deg climb; then (take 13) he chases Churchill down a country lane
/** #261 (user: "walk up to the rocket then pick it all up and shove it in his ass, not one by one"): ONE ram, all 50 at once,
 *  landing before "ass" (59) */
export const SHOVE = [55];
/** he walks up to the crate first: 1.2 m along +z (his facing) over 0-36, already walking at frame 0, easing into the stop
 *  (~1.4 m/s at the start); GRAB = his fists close on the bundle */
export const WALK = { a: 0, b: 36, d: 1.2 }, GRAB = 41;
export const walkD = (f: number) => WALK.d * (1 - (1 - cl((f - WALK.a) / (WALK.b - WALK.a))) ** 1.4);
/** his feet offset from his mark (camp-local) while he walks up */
export const walkAt = (f: number): V3 => [0, 0, walkD(f) - WALK.d];
/** the profile card's design points (600 x 1000 canvas, soles at y 975, facing screen-right): his seat, the crate IN FRONT
 *  of him (the bundle's paper tubes, ~0.95 m up), a rest by his knees. HHd = his head height in design units (~250). */
export const sidePts = (HHd: number) => { const hip = 975 - 9 - 0.87 * (1.52 * HHd - 9);
  return { butt: [300 - 0.36 * HHd, hip - 0.02 * HHd] as [number, number], crate: [300 + 0.7 * HHd, hip - 0.4 * HHd] as [number, number], rest: [300 + 0.3 * HHd, hip + 0.12 * HHd] as [number, number] }; };
type HK = { f: number; at: "rest" | "crate" | "lift" | "pre" | "ram"; arc?: number };
/** one continuous key list for the hands: rest while he walks -> down onto the bundle -> the grab -> the whole bundle swung up
 *  in front of him and round over his hip to the wind-up -> the ram -> a beat pushing in -> rest */
// #268: "lift" = straight up until the sticks clear the crate rim (the sticks hang 0.77 m under the tubes), only then round
const HAND_KEYS: HK[] = [{ f: 0, at: "rest" }, { f: 29, at: "rest" }, { f: 38, at: "crate" }, { f: GRAB, at: "crate" }, { f: 46, at: "lift" }, { f: 52, at: "pre", arc: 1.4 },
  { f: SHOVE[0], at: "ram" }, { f: SHOVE[0] + 3, at: "ram" }, { f: SHOVE[0] + 10, at: "rest" }];
/** where both hands are on the profile card at f, whether they carry a handful, and frames since the last ram */
export const handAt = (f: number, HHd: number) => {
  const P = sidePts(HHd), pos = (k: HK): [number, number] => k.at === "ram" ? [P.butt[0] + 0.1 * HHd, P.butt[1] + 0.01 * HHd] : k.at === "lift" ? [P.crate[0] - 0.15 * HHd, P.crate[1] - 1.25 * HHd] : k.at === "pre" ? [P.butt[0] - 0.24 * HHd, P.butt[1] - 0.04 * HHd] : P[k.at];
  let i = 0; while (i < HAND_KEYS.length - 1 && f >= HAND_KEYS[i + 1].f) i++;
  const A = HAND_KEYS[i], Bk = HAND_KEYS[Math.min(i + 1, HAND_KEYS.length - 1)], pa = pos(A), pb = pos(Bk);
  const u = Bk === A ? 0 : cl((f - A.f) / (Bk.f - A.f)), ram = Bk.at === "ram" && A.at === "pre";
  const k = ram ? 1 - (1 - u) ** 2.2 : u * u * (3 - 2 * u); // the ram snaps in (fast out of the wind-up), every other leg eases
  const lift = Bk.arc ? 0.22 * Bk.arc * HHd * Math.sin(Math.PI * k) : 0; // the bundle swings up and over his hip, not through it
  const last = SHOVE.filter((e) => e <= f).pop();
  return { h: [pa[0] + (pb[0] - pa[0]) * k, pa[1] + (pb[1] - pa[1]) * k - lift] as [number, number],
    hold: (A.at === "crate" && Bk.at !== "crate") || A.at === "lift" || A.at === "pre", ram: last === undefined ? -1 : f - last };
};
/** the soldier with the torch: waits behind him (deep, screen-left), walks up to his rear (~1.4 m/s), lights the fuses, stays */
export const LIGHTER = { a: [1.7, 0, -1.6] as V3, b: [0.62, 0, -1.08] as V3, walk: [32, 58] as const };
export const lighterAt = (f: number): V3 => L3(LIGHTER.a, LIGHTER.b, ss(f, LIGHTER.walk[0], LIGHTER.walk[1]));
export const lighterDist = (f: number) => Math.hypot(LIGHTER.b[0] - LIGHTER.a[0], LIGHTER.b[2] - LIGHTER.a[2]) * ss(f, LIGHTER.walk[0], LIGHTER.walk[1]);
/** ignition (the torch touches the fuses) and lift-off on "launched" */
export const IGNITE = 64, LIFT = B.LAUNCHED;
/** the climb: ~50 deg up along his facing (camp +z), accelerating from rest (no first-frame jump) */
export const CLIMB = (50 * Math.PI) / 180, CLIMB_D: V3 = [0, Math.sin(CLIMB), Math.cos(CLIMB)];
export const liftS = (f: number) => { const t = Math.max(0, f - LIFT); return 0.026 * t * t; };
export const liftAt = (f: number): V3 => { const s = liftS(f); return [0, s * CLIMB_D[1], s * CLIMB_D[2]]; };
// ---------------- the chase in the camp (#259: one take, no dissolve, Churchill in the camp): Churchill stands off to the
// right gooning at the launch through his binoculars; Hitler climbs, flies over his head, swoops round and comes at his back;
// Churchill runs toward the camp (and the lens)
// #262 (user: Churchill must run the SAME way Hitler flies, not back at the lens): he stands ahead on the climb line gooning
// back at the launch, sees him coming, turns and runs away (+z); Hitler arcs over and dives onto his back from behind
export const CH0: V3 = [0.4, 0, 16];
/** where he faces while gooning (back at the launch) */
export const CH_FACE0: [number, number] = [0.04, -1];
const CH_D = (() => { const x = -0.1, z = 1, l = Math.hypot(x, z); return [x / l, z / l] as [number, number]; })();
export const CH_DIR = CH_D, CH_V = 0.135, CH_GO = 96;
/** metres Churchill has run by f (eases into the run over 6 f, then ~4 m/s) */
export const chDist = (f: number) => { const t = Math.max(0, f - CH_GO); return CH_V * (t < 6 ? (t * t) / 12 : t - 3); };
export const campChurch = (f: number): V3 => { const d = chDist(f); return [CH0[0] + CH_D[0] * d, 0, CH0[2] + CH_D[1] * d]; };
/** Hitler's flight, as an offset from his mark: the 50 deg climb until 86, then one bezier (velocity-matched both ends: the
 *  climb's 0.78 m/f in, Churchill's run speed out) arcing over and diving onto Churchill's back by 112, no U-turn; then he
 *  stays on his tail, closing in */
const FL0 = 86, FL1 = 112;
const B3 = (a: V3, b: V3, c: V3, d: V3, u: number): V3 => { const v = 1 - u; return [0, 1, 2].map((k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]) as V3; };
const behind = (f: number): V3 => { const c = campChurch(f), k = 2.4 - 0.5 * ss(f, FL1, FL1 + 10); return [c[0] - CH_D[0] * k, 1.0, c[2] - CH_D[1] * k]; };
export const flightAt = (f: number): V3 => {
  if (f <= FL0) return liftAt(f);
  if (f >= FL1) return behind(f);
  const T = FL1 - FL0, v0 = 2 * 0.026 * (FL0 - LIFT), P0 = liftAt(FL0), P3 = behind(FL1), a = (v0 * T) / 3, b = (CH_V * T) / 3;
  const P1: V3 = [P0[0] + a * CLIMB_D[0], P0[1] + a * CLIMB_D[1], P0[2] + a * CLIMB_D[2]], P2: V3 = [P3[0] - b * CH_D[0], P3[1] + 0.25, P3[2] - b * CH_D[1]];
  return B3(P0, P1, P2, P3, (f - FL0) / T);
};

// ---------------- London: the hook chase on the roof (v1, replaced by the camp hook) ----------------
/** Churchill runs along the roof north of the glazed lantern, to the hatch hut's corner, where he ducks (crouch) */
const RUN: V3[] = [[-11, 0, 3.6], [-6, 0, 3.4], [-1, 0, 3.7], [3.6, 0, 3.2], [5.3, 0, 2.6]];
const runCurve = new THREE.CatmullRomCurve3(RUN.map((q) => new THREE.Vector3(...q)));
export const RUN_END = 112;
export const churchRun = (f: number): { p: V3; dir: [number, number]; v: number } => {
  const u = 0.06 + 0.94 * ss(f, -30, RUN_END) * 1.0, k = Math.min(1, u), p = runCurve.getPointAt(k), t = runCurve.getTangentAt(Math.min(0.999, k));
  const u2 = Math.min(1, 0.06 + 0.94 * ss(f + 1, -30, RUN_END)), p2 = runCurve.getPointAt(u2);
  return { p: [p.x, 0, p.z], dir: [t.x, t.z], v: p.distanceTo(p2) * 30 };
};
/** his lean on screen: the card's top tips toward where he flies (lens right R) */
export const flyRoll = (f: number, Rx: number, Rz: number) => { const d = churchRun(Math.min(f, RUN_END)).dir, k = hitlerFly(f).roll; return (d[0] * Rx + d[1] * Rz > 0 ? -1 : 1) * k; };
/** the distance Churchill has run by frame f (gait) */
export const churchDist = (f: number) => runCurve.getLength() * Math.min(1, 0.06 + 0.94 * ss(f, -30, RUN_END));
/** Hitler flying after him, hips ~1.3 m up, 2.4 m behind; on "launched" he surges in, at the duck he overshoots up and away */
export const hitlerFly = (f: number): { p: V3; roll: number } => {
  const back = 2.6 - 1.4 * ss(f, B.LAUNCHED, B.LAUNCHED + 18), c = churchRun(Math.min(f, RUN_END) - 0), d = c.dir, l = Math.hypot(d[0], d[1]) || 1;
  const base: V3 = [c.p[0] - (d[0] / l) * back, 1.15 + 0.12 * Math.sin(f * 0.35), c.p[2] - (d[1] / l) * back];
  const up = ss(f, 108, 132), over = ss(f, 104, 132);
  return { p: [base[0] + 4.5 * over, base[1] + 9 * up * up, base[2] - 1.2 * over], roll: 0.55 - 0.3 * up };
};

// ---------------- London: the roof marks (takes 7 + 10) ----------------
/** S5/S6 (PLAN_v2, #252 #253 #254): Churchill at the EAST balustrade gooning north-east (toward Germany): the lens sees his 3/4
 *  face from inside the roof, the balustrade beside him, never between. The generals start at the wireless set by the hatch hut
 *  (no spawn), jolt on "scream" and run ~6 m to him at ~4.4 m/s (a real run; r1 crossed 14.5 m at 11 m/s = frantic legs). */
export const CH: V3 = [12.6, 0, -4.2], CH_FACE: [number, number] = [0.7071, 0.7071], GA_END: V3 = [10.9, 0, -2.75] /* r19 (#314): in toward Churchill (at 10.5/-2.6 the lens's drift left A off the frame edge mid-beat; nearer, he stacked behind Churchill in the zoom) */, GB_END: V3 = [10.3, 0, -5.5];
export const RADIO: V3 = [5.0, 0, -0.6];
// r16 (#288): they come up the stairs from the war room and burst out of the hut's doorway (inside the hut they are hidden)
const HATCH_A: V3 = [7.7, 0, 2.3], HATCH_B: V3 = [7.9, 0, 2.6];
export const genRun = (w: 0 | 1) => { const from = w ? HATCH_B : HATCH_A, to = w ? GB_END : GA_END, a = w ? 627 : 622, b = w ? 657 : 650;
  return { from, to, a, b, len: Math.hypot(to[0] - from[0], to[2] - from[2]) }; };
export const genAt = (w: 0 | 1, f: number): V3 => { const R = genRun(w), k = ss(f, R.a, R.b); return [R.from[0] + (R.to[0] - R.from[0]) * k, 0, R.from[2] + (R.to[2] - R.from[2]) * k]; };
/** the ride as a dot in the sky north of the roof (take 10) */
export const DOT_N: V3 = [150, 130, 150]; // S8: north-east, the way Churchill goons (toward Germany)

// ---------------- the city: the incendiary flare falls into the street ----------------
export const HIT_CITY: V3 = [0.6, 0, 7.5];
export const flareAt = (f: number): V3 => L3([-5, 95, -40], [-6.5, 7, -6], ss(f, 131, 205) ** 1.4);

// ---------------- the launch place: the two fired V-2s, the ride on its ramp ----------------
/** rocket 0 climbs past the lens and bursts on "blowing up" */
export const fired0 = (f: number): V3 => [-60, 180 + 260 * ss(f, 250, B.BLOWING) ** 1.2, -40];
/** rocket 1 tumbles down nose-first past the lens (launch place, top-left to centre) */
export const fired1 = (f: number): V3 => [-75 + 20 * ss(f, 330, 362), 520 - 220 * ss(f, 330, 362), -50 + 10 * ss(f, 330, 362)];
export const pt = (m: THREE.Matrix4, x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyMatrix4(m); return [v.x, v.y, v.z]; };
// User sketch 2026-11-18 ("this is what i meant when i want him parallel"): the bundle flies LEVEL, nose first, and he sits
// upright ON TOP of it facing the nose; it launches from an inclined ramp (user's pick). The ride's own axis (rocket +y)
// points along the flight F, the seat's radial "up" (props3d SEAT_DIR) along U.
/** the ride's orientation: ride-local rocket axis -> F, the seat's radial -> U (both unit, perpendicular) */
export const rideOrient = (F: THREE.Vector3, U: THREE.Vector3) => {
  const A = new THREE.Matrix4().makeBasis(F, U, new THREE.Vector3().crossVectors(F, U));
  const y = new THREE.Vector3(0, 1, 0), Bm = new THREE.Matrix4().makeBasis(y, SEAT_DIR, new THREE.Vector3().crossVectors(y, SEAT_DIR));
  return A.multiply(Bm.transpose());
};
/** the ramp (launch-local): the rail surface from FOOT up at ANG toward -z, LEN long; the bundle rides on a sled AXIS_UP above it */
export const RAMP = { foot: new THREE.Vector3(0, 0.45, 16), ang: (16 * Math.PI) / 180, len: 44 };
export const RAMP_F = new THREE.Vector3(0, Math.sin(RAMP.ang), -Math.cos(RAMP.ang)), RAMP_U = new THREE.Vector3(0, Math.cos(RAMP.ang), Math.sin(RAMP.ang));
export const AXIS_UP = BUNDLE_R + 0.55, TAIL_AT = 2.0;
/** distance travelled up the ramp / along the flight (m) since ignition: it slides, leaves the ramp, climbs away */
const travel = (f: number) => { const t = Math.max(0, f - B.SHOOTS); return 0.14 * t * t + 0.012 * t * t * t; }; // S7: slow off the ramp (readable in the POV), then away to a dot while out of frame
/** the flight direction: the ramp's 16 deg, pitching up to 38 deg once it is off the rail */
const climbF = (f: number) => { const a = RAMP.ang + ((22 * Math.PI) / 180) * ss(f, 916, 940); return new THREE.Vector3(0, Math.sin(a), -Math.cos(a)); };
/** the ride's matrix (launch-local) at f: on the ramp until ignition, then sliding up it and flying off */
export const rideLaunchM = (f: number) => {
  let p = RAMP.foot.clone().addScaledVector(RAMP_F, TAIL_AT).addScaledVector(RAMP_U, AXIS_UP), F = RAMP_F.clone();
  for (let g = B.SHOOTS + 1; g <= f; g++) { F = climbF(g); p.addScaledVector(F, travel(g) - travel(g - 1)); }
  if (f > B.SHOOTS && f % 1) { F = climbF(f); p.addScaledVector(F, travel(f) - travel(Math.floor(f))); } // r16: continuous between frames (sub-frame samples stepped)
  const U = new THREE.Vector3(0, 1, 0).addScaledVector(F, -F.y).normalize();
  return new THREE.Matrix4().setPosition(p).multiply(rideOrient(F, U));
};
export const seatLaunch = (f: number) => rideLaunchM(f).multiply(SEAT_M);
/** the ride's height gain since ignition (the old pad name, kept for the exhaust cards) */
export const rideY = (f: number) => pt(rideLaunchM(f), 0, 0, 0)[1] - pt(rideLaunchM(0), 0, 0, 0)[1];
export const PAD_Y = 1.33;
/** his forward + right in the ground plane (the ramp heads -z; his right is +x) */
export const SEAT_FWD: [number, number] = [0, -1];
export const SEAT_RIGHT: [number, number] = [1, 0];

// ---------------- the farm: the first V-2 lands (line 3), the crater; he lands beside it at the end ----------------
export const CRATER: V3 = [4, 0, -2];
export const farmV2 = (f: number): V3 => L3([-40, 260, 70], [CRATER[0], 2, CRATER[2]], ss(f, 340, B.FARMS) ** 1.6);
export const LAND: V3 = [-4.6, 0.06, 5.2];
export const IMPACT = 1598;
/** him falling into the field from 140 m (cartwheeling), face first at IMPACT */
export const farmFall = (f: number): V3 => { const k = cl((f - 1520) / (IMPACT - 1520)); return [LAND[0] + 9 * (1 - k), LAND[1] + 1.46 + 140 * (1 - k ** 1.7), LAND[2] + 6 * (1 - k)]; }; // ends on the planted pose (soles up, head in the soil)

// ---------------- the sky: level flight, the coast, the blackout, the nose-down dive, the blow-up ----------------
/** the dome's altitude (km): 60 at the top; the dive brings it down to ~2 km by the time he tumbles out */
/** r20 (PLAN_v4 S9a/S9b): the blackout on "out" (1293), the tip over the top of the arc (1316-1354), the dive, the wake on
 *  "screaming" (1352). The dome drops 60 -> 10 km by 1378 (accelerating), then on to 2 km by 1530 (S9c-S10, not rebuilt yet) */
export const DIVE = { OUT: 1293, TIP0: 1316, TIP1: 1354, WAKE: 1352, DROP: 1322 };
export const altAt = (f: number) => { if (f < DIVE.DROP) return 60; if (f < 1378) return 60 - 50 * ((f - DIVE.DROP) / (1378 - DIVE.DROP)) ** 1.8; return 10 - 8 * (1 - (1 - cl((f - 1378) / 152)) ** 3); };
/** the nose-down pitch of the dive (rad) and the blow-apart k */
export const tipAt = (f: number) => ((62 * Math.PI) / 180) * ss(f, DIVE.TIP0, DIVE.TIP1);
/** the flight direction F and the seat's up U in sky-local axes (the ride pitches about his seat in the x = 0 plane) */
export const diveFU = (f: number) => { const t = tipAt(f); return { F: [0, -Math.sin(t), -Math.cos(t)] as V3, U: [0, Math.cos(t), -Math.sin(t)] as V3 }; };
/** r20: the ride's speed through the air (m/f): a cruise, then the dive's run-up. diveD = the distance flown since 1260 as a
 *  vector: the near cloud deck slides by -diveD (the ride stays put in sky-local space, the world streams past it) */
const diveV = (f: number) => 4 + 10 * ss(f, DIVE.TIP0 + 4, 1368); /* peak 14 m/f: a 40 m cloud takes ~3-4 f to pass (36 strobed) */
const DD: V3[] = (() => { const o: V3[] = [[0, 0, 0]]; for (let g = 1261; g <= 1700; g++) { const { F } = diveFU(g - 0.5), v = diveV(g - 0.5), q = o[o.length - 1]; o.push([q[0] + v * F[0], q[1] + v * F[1], q[2] + v * F[2]]); } return o; })();
export const diveD = (f: number): V3 => { const i = Math.max(0, Math.min(DD.length - 2, Math.floor(f - 1260))), u = Math.max(0, Math.min(1, f - 1260 - i)), a = DD[i], b = DD[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
export const blowAt = (f: number) => ss(f, B.BLOW[0], B.BLOW[1] + 6);
/** the cartwheel: his card's roll from the blow-up to the face-plant (head-down at IMPACT) */
export const rollFall = (f: number) => { const u = Math.max(0, Math.min(1, (f - B.BLOW[1]) / (IMPACT - B.BLOW[1]))); return Math.PI - 5 * Math.PI * (1 - (1 - (1 - u) ** 2)); };
/** the ride in sky-local space: flying level toward -z, pitching nose-down about his seat point in the dive */
const SKY_F = new THREE.Vector3(0, 0, -1);
export const rideSkyM = (f: number) => {
  const a = -tipAt(f), F = new THREE.Vector3(0, Math.sin(a), -Math.cos(a)), U = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
  const R = rideOrient(F, U), s0 = new THREE.Vector3().setFromMatrixPosition(rideOrient(SKY_F, new THREE.Vector3(0, 1, 0)).multiply(SEAT_M));
  const s = new THREE.Vector3().setFromMatrixPosition(R.clone().multiply(SEAT_M)); // keep his seat at the same spot while it pitches
  return new THREE.Matrix4().setPosition(s0.sub(s).add(new THREE.Vector3(0, 120, 0))).multiply(R); // S9: 120 m up, so his tumble never drops under the place floor
};
export const seatSky = (f: number) => rideSkyM(f).multiply(SEAT_M);
/** after the blow-up he tumbles out of the fireball: on along the flight, dropping (sky-local) */
export const tumbleAt = (f: number): V3 => { const s = pt(seatSky(B.BLOW[0]), 0, 0.3, 0.1), t = Math.max(0, f - B.BLOW[0]) / 30;
  return [s[0], s[1] - 3.2 * t * t - 2 * t, s[2] - 4 * t]; }; // S9: a fall the lens can follow
/** the roll that stands a card along the seat's up (+ = top to screen-left), for a lens with right R and up Up */
export const rollOf = (M: THREE.Matrix4, R: THREE.Vector3, Up: THREE.Vector3) => {
  const u = new THREE.Vector3(0, 1, 0).transformDirection(M); return Math.atan2(-u.dot(R), u.dot(Up));
};
