// V-2 ride — the film's timeline, BLOCKOUT of out/rocket/plan/PLAN_v1.md (2026-11-18, on the user's VO, 1668 f). Every
// camera here is MINE (the user asked me to plan it), for their verdict in VideoHub live. Five places far apart in one scene
// (moves.ts PL), each hidden outside its own shots. Every join is an 8 f dissolve whose anchor sits on the same screen spot
// both sides (the Samurai ref's eye-trace joins), several of them under a full-frame cover (dirt, cloud, fireball, the
// binocular glass) drawn by cast.ts.
import * as THREE from "three";
import { FPS, V3 } from "../../engine/math";
import { S2, leadAt, BOMBS, bombAt, ss2, runFront } from "./s2";
import { S3, H3, H3_DIR, bk, BUNKER, rocketA, rocketB, FARMER, HIT_F, farmRocket, S4, h4At, H4_DIR, h4Dist, alongBK, finAt, BUNDLE_BK, DOOR_SLOPE, H4_SPOT, H4_TOB } from "./s3";
import { timeline, knotPath, fly, Key, ShotDef, Dof, Shot, blendS } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { wr } from "./london2";
import { LIFT, liftAt, liftS, CLIMB_D, flightAt, campChurch, walkAt, CH_DIR, CH_FACE, RADIO, CH, GA_END, GB_END, genAt, DOT_N, PL, Place, W, B, rideLaunchM, TOTAL as T_ALL, churchRun, hitlerFly, flareAt, HIT_CITY, fired0, fired1, rideY, seatLaunch, pt, SEAT_FWD, SEAT_RIGHT, farmV2, CRATER, LAND, IMPACT, farmFall, seatSky, tumbleAt, ss, DIVE, diveFU, rollFall, rideSkyM } from "./moves";
export { FPS, PL };
export type { V3, Place };

export const GROUP: Record<Place, string> = { launch: "rkLaunch", city: "rkCity", london: "rkLondon", sky: "rkSky", farm: "rkFarm", camp: "rkCamp" };
const others = (p: Place) => (Object.keys(GROUP) as Place[]).filter((k) => k !== p).map((k) => GROUP[k]);
const SUN = { launch: [0.55, 0.62, 0.55] as V3, city: [-0.6, 0.55, 0.58] as V3, london: [-0.62, 0.6, 0.5] as V3, sky: [0.72, 0.42, 0.55] as V3, farm: [0.6, 0.62, 0.5] as V3, camp: [-0.55, 0.6, 0.6] as V3 };

/** the takes: id, frames, place, light (one continuous camera each; 8 f dissolves between them) */
type Def = { id: number; a: number; b: number; p: Place; light: ShotDef["light"]; css?: string; sun?: V3 };
const DEFS: Def[] = [
  { id: 1, a: 0, b: 131, p: "camp", light: "day" },       // hook r3 (#259): ONE take: the camp, the stuffing, the torch, the climb, Churchill chased
  { id: 2, a: 131, b: S2.GROUND, p: "city", light: "day" },   // S2 (#263): front-on lead bomber -> pull back to the stream -> the bombs -> ride down with the stick
  { id: 20, a: S2.GROUND, b: S2.END, p: "city", light: "day", sun: [-0.5, 0.55, -0.67] }, // S2 (#263): street level, people running at the lens, the hits behind them (no night); the sun behind the lens lights their faces
  { id: 4, a: S2.END, b: 304, p: "launch", light: "day" },  // r21 (PLAN_v5 A1): the press + the swing to low behind his shoulder, both rockets lifting in the window
  { id: 24, a: 304, b: S3.FARM, p: "launch", light: "day" }, // r21 (PLAN_v5 A2-A3): a ground lens craning up with B to the burst on "air", then onto A diving away  // S3: the firing desk, the launch, the burst, A tipping over   // L3a: a V-2 bursts in the air, another falls
  { id: 5, a: S3.FARM, b: S3.END, p: "farm", light: "day" },     // S3: the farmer, A lands beside him, no burst     // L3a: ... onto a farm (the crater for the ending)
  { id: 6, a: 388, b: 482, p: "launch", light: "day" },     // S4 r13: the rage at the desk -> the storm out of the door (one take)
  { id: 16, a: 482, b: 532, p: "london", light: "day", css: "saturate(1.35) sepia(0.12) brightness(1.06)" }, // S4 gag (#248): his fantasy    // S4: the storm-off + the bundle reveal (whip from 6: the lens must turn ~150 deg)   // L3b: he climbs to the seat, buckles in, points at London
  { id: 21, a: 532, b: 560, p: "london", light: "day", sun: [0.4, 0.6, -0.7] },  // r17 (#293): front-on from the forecourt gate  // r16 (#275 #288): the War Office from Whitehall (no Big Ben, no zoom)
  { id: 22, a: 560, b: 620, p: "london", light: "interior" /* r19 (#313): the warm interior preset (the outdoor violet shade filled the room) */ },  // r16 (#288): the war room under it: they hear it, scream, dash out
  { id: 7, a: 620, b: 826, p: "london", light: "day" },   // the roof: out of the hut door to Churchill gooning
  { id: 8, a: 826, b: 946, p: "launch", light: "day", sun: ((): V3 => { const a = pt(seatLaunch(840), 0, 0.6, 0), b = pt(seatLaunch(840), 12, 6, 16), d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(d[0], d[1]); return [0.75 * d[0] / l, 0.62, 0.75 * d[1] / l]; })() }, // r22 (#341 #342 #343): ONE take 826-922: a short binocular iris, the goggles + mask full frame, the launch ride + let-go (take 23 merged in: its dissolve inside one place ghosted at 886)
  { id: 9, a: 946, b: 1006, p: "sky", light: "day" },     // L6: the coast at the top: weightless, arms floating
  { id: 10, a: 1006, b: 1180, p: "london", light: "day", sun: [0.55, 0.6, -0.58] /* r18: lit from the lens side (south-east) */ },   // S8: "why isn't he steering?" + r18 (#306): Churchill's answer in the same take (take 19 and its whip removed)
  { id: 17, a: 1180, b: 1222, p: "sky", light: "day" },      // S8: "cuz up there the air's so thin": up through thinning air to him
  { id: 18, a: 1222, b: 1268, p: "sky", light: "day", css: "grayscale(1) sepia(1) hue-rotate(165deg) saturate(2.2) brightness(0.82) contrast(1.35)" }, // S8: the x-ray // L7-L8a: the general squints, Churchill explains
  { id: 11, a: 1268, b: 1530, p: "sky", light: "day" },   // L8b-L10a: thin air, blackout, the dive (-Gz), heat, the blow-up, out of the fireball
  { id: 12, a: 1530, b: T_ALL, p: "farm", light: "day" }, // L10b: face first into the cabbages, the wide
];
export const SHOTS: ShotDef[] = DEFS.map((d) => ({ id: d.id, a: d.a, b: d.b, light: d.light, place: "plain", hide: others(d.p), sunW: d.sun ?? SUN[d.p], ...(d.css ? { css: d.css } : {}) }));
export const TOTAL = T_ALL;
export const placeOf = (id: number): Place => (DEFS.find((d) => d.id === id) ?? DEFS[0]).p;

// ---------------- camera helpers ----------------
type Kn = { f: number; pos: V3; look: V3; fov: number };
const kn = (p: Place, K: [number, V3, V3, number?][]): Kn[] => K.map(([f, a, b, fov]) => ({ f, pos: W(p, a), look: W(p, b), fov: fov ?? 52 }));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sh = (pos: V3, look: V3, fov = 52): Shot => ({ pos, look, fov });
/** a take built from timed pieces; `bl` frames ease from the previous piece into the next (no stops) */
type Piece = { a: number; s: (f: number) => Shot; bl?: number };
const take = (P: Piece[]) => (f: number): Shot => {
  let i = 0; while (i < P.length - 1 && f >= P[i + 1].a) i++;
  const p = P[i], bl = p.bl ?? 0;
  if (i > 0 && bl && f < p.a + bl) return blendS(P[i - 1].s(f), p.s(f), ss(f, p.a, p.a + bl));
  return p.s(f);
};
const one = (s: (f: number) => Shot, a: number): Key[] => [{ f: a, s }];

// ---- 1 hook (user 2026-11-18: "the camera flies in from a little far and then show him", "show him properly rockets in his
// ass", a military camp): a ref-13 flight from ~38 m out, him small at frame centre from frame 0, late speed peak, hard brake
// at his right-front 3/4 (his seat + the growing fan of rockets on screen-left, his face turned to the lens); a slow creep
// round to the side while the handfuls go in; a push onto his wink; on "launched" the lens holds and tilts up after him
const HK = (deg: number, r: number, y: number): V3 => [Math.sin((deg * Math.PI) / 180) * r, y, Math.cos((deg * Math.PI) / 180) * r];
/** the fly-in: one bezier from ~32 m out (him small at frame centre from frame 0), fast at the start, braking hard into the
 *  side-on landing at f 26 (ease-out, no slow start: the hook moves from frame 0) */
const FLY_A = HK(-112, 32, 9), FLY_C = HK(-100, 12, 4.5), FLY_B = HK(-96, 3.6, 1.2);
/** #261: the look rides with him as he walks up to the crate in front of him (between him and the crate once he stops) */
const LOOK1 = (f: number): V3 => [0, 0.92, 0.25 + 0.85 * walkAt(f)[2]];
/** #262 the chase, one path of mine through timed knots: the lens follows from behind-left as he arcs over and dives onto
 *  Churchill's back (both heading +z), then swings round their left side to their front 3/4 and backs away at their pace.
 *  Knots sit on an orbit about a point just behind Churchill: azimuth from the run axis -150 (behind) -> -28 (front 3/4) */
const chaseK = (): Kn[] => { const D = CH_DIR, at = (f: number) => { const c = campChurch(f); return [c[0] - 0.9 * D[0], c[2] - 0.9 * D[1]]; };
  const K: Kn[] = [{ f: 80, pos: W("camp", HK(-95, 7.2, 1.78)), look: W("camp", [0.1, 2.13, 1.67]), fov: 50 }];
  for (const f of [88, 96, 104, 112, 120, 128, 136, 144]) { const k = ss(f, 90, 128), az = ((-150 + 122 * k) * Math.PI) / 180, r = 10 - 4 * ss(f, 90, 124), O = at(f);
    const x = D[0] * Math.cos(az) + D[1] * Math.sin(az), z = -D[0] * Math.sin(az) + D[1] * Math.cos(az); // the run axis turned by az (+ = toward +x)
    K.push({ f, pos: W("camp", [O[0] + r * x, 2.6 - 0.85 * ss(f, 92, 124) + 2.2 * ss(f, 80, 94) * (1 - ss(f, 98, 114)) /* rides up with his arc: a travel, not a tilt after him */, O[1] + r * z]), look: [0, 0, 0], fov: 50 }); }
  return K; };
const chasePath = knotPath(chaseK());
const chasePos = (f: number): V3 => { const h = flightAt(f), rk = ss(f, 98, 112), q = chasePath(f).pos, rd = W("camp", [h[0] - 5.4, Math.max(1.6, h[1] - 0.6), h[2] - 3.4]);
  return [rd[0] + (q[0] - rd[0]) * rk, rd[1] + (q[1] - rd[1]) * rk, rd[2] + (q[2] - rd[2]) * rk]; };
/** the chase's subject: Hitler (hips) through the arc, then the pair's middle as he dives onto Churchill */
const chaseFocus = (f: number): V3 => { const h = flightAt(f), c = campChurch(f), m = 0.5 * ss(f, 97, 109);
  return W("camp", [h[0] + (c[0] - h[0]) * m, h[1] + 0.9 + (1.2 - h[1] - 0.9) * m, h[2] + (c[2] - h[2]) * m]); };
const cam1 = take([
  { a: 0, s: (f) => { const x = Math.min(1, f / 26), u = 1 - (1 - x) ** 2.4; const q = (k: number) => (1 - u) ** 2 * FLY_A[k] + 2 * (1 - u) * u * FLY_C[k] + u * u * FLY_B[k], L = LOOK1(f);
    return sh(W("camp", [q(0), q(1), q(2)]), W("camp", [L[0], L[1] + 0.3 * (1 - u), L[2]]), 44 + 6 * u); } },
  { a: 26, s: (f) => { const k = ss(f, 26, 58); return sh(W("camp", HK(-96 - 6 * k, 3.6 - 0.3 * k, 1.2)), W("camp", LOOK1(f)), 50); } },
  // r2 (#238): he stays side-on; the lens eases back + round a little so the soldier walking up behind him with the torch
  // comes into frame on the left, then creeps in while the fuses are lit
  { a: 56, bl: 8, s: (f) => { const k = ss(f, 56, 64), c = 0.012 * Math.max(0, f - 64); return sh(W("camp", HK(-102 + 7 * k, 3.3 + 1.5 * k - c, 1.2 + 0.1 * k)), W("camp", [0.2 * k, 0.92 - 0.07 * k, 0.25 - 0.75 * k]), 50); } },
  // as the fuses catch the lens eases back into a wide that holds the climb (#238: a 45-60 deg climb, not straight up)
  { a: 66, bl: 10, s: (f) => { const t = Math.max(0, f - LIFT), h = flightAt(f), k = ss(f, LIFT, LIFT + 9), L: V3 = [0.1, 1.5, 0.5]; // the look takes him up off the mark (no catch-up pan at the hand-over)
    return sh(W("camp", HK(-95, 7.2, 1.6 + 0.02 * t)), W("camp", [L[0] + (h[0] - L[0]) * k, L[1] + (h[1] + 0.9 - L[1]) * k, L[2] + (h[2] - L[2]) * k]), 50); } },
  // #262: follow him over (look on him), then swing round in front of the two runners (look on the pair)
  // the ride: beside + behind him at his speed through the climb and the arc (a lens left standing lunged after him at ~320 px/f).
  // As in S2's plane ride, the look rides the same ray out x4 while he flies (identical framing): camspeed + the engine's motion
  // blur then measure the far trees streaming, not a point at his depth; the DOF keeps focus on him (chaseFocus)
  { a: 80, bl: 8, s: (f) => { const p = chasePos(f), T = chaseFocus(f), x = 1 + 3 * (1 - ss(f, 100, 112)) * ss(f, 80, 88);
    return sh(p, [p[0] + x * (T[0] - p[0]), p[1] + x * (T[1] - p[1]), p[2] + x * (T[2] - p[2])], 50); } },
]);
// ---- 2 S2 (#263, user: "front facing of the plane then zoom out to show the planes properly, and then the bombs ... no night,
// continuous shows of destroying the cities ... right before the bomb hits a ground level pov ... people running towards the
// camera"). ONE path riding with the lead: in front of its nose (the pilot behind the glass) -> straight back + up until the
// stacked stream fills the frame -> down in front of the formation to bay level as the doors open and the sticks drop -> a
// dive after the lead's stick, the town rising; an 8 f dissolve (the falling bombs at the top of frame) to the street lens
/** where the lead's falling stick is (its live bombs' middle), else its impact zone */
const stickAt = (f: number): V3 => { const ps = BOMBS.filter((b) => b.plane === 0).map((b) => (f >= b.hit ? b.to : bombAt(b, Math.max(f, b.rel)).p)); // landed bombs count at their hit point: no jumps
  return [0, 1, 2].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length) as V3; };
const LD = (f: number, o: V3): V3 => W("city", add(leadAt(f), o));
// #265 ("super stiff ... robotic"): the lens rides its own smooth path off the lead's track while the planes heave, sway and bank
// on their own (s2.ts planeAt/planeRot); every leg eases each axis on its own clock (back first, then out, then up) so the path
// curves, with a slight bank into each swing; no leg is a straight locked dolly
const rollAt = (f: number) => 0.035 * Math.sin(((f - 131) / 60) * Math.PI) - 0.05 * ss(f, 178, 200) * (1 - ss(f, 214, 226));
const camS2 = take([
  // front-on: the lead closes on the lens (it flies 0.5 m/f, the lens backs at ~0.25), drifting a little across; the look on the
  // cockpit (the pilot faces the lens)
  { a: 131, s: (f) => { const d = f - 131; return { ...sh(LD(f, [1.4 - 0.05 * d, 2.7 - 0.03 * d, -28 + 0.26 * d]), LD(f, [0, 1.1, -6]), 50), roll: rollAt(f) }; } },
  // the zoom out ("British and American"): back first, then out to the left and up, the look easing onto the stream's middle
  { a: 146, bl: 8, s: (f) => { const kz = ss(f, 146, 180), kx = ss(f, 152, 186), ky = ss(f, 150, 188), kl = ss(f, 150, 186);
    return { ...sh(LD(f, [0.65 - 17 * kx, 2.25 + 10 * ky, -24.1 - 56 * kz]), LD(f, [-2 * kl, 1.1 + 0.9 * kl, -6 + 24 * kl]), 50 + 4 * kl), roll: rollAt(f) }; } },
  // the bombs: the lens sinks down the left side of the stream to below its belly line, the look sliding from the planes down
  // onto the sticks falling away from the bays toward the town
  { a: 182, bl: 10, s: (f) => { const ky = ss(f, 182, 214), kx = ss(f, 186, 214), kl = ss(f, 190, 212), st = W("city", stickAt(f)), lk = LD(f, [-2, 2, 18]);
    return { ...sh(LD(f, [-16.35 - 10 * kx, 12.25 - 22 * ky, -80.1 + 42 * kx]), [lk[0] + (st[0] - lk[0]) * kl, lk[1] + (st[1] - lk[1]) * kl, lk[2] + (st[2] - lk[2]) * kl], 54), roll: rollAt(f) }; } },
  // the dive after the lead's stick: the lens drops with it, the town rising beneath them
  { a: 210, bl: 8, s: (f) => { const k = ss2(f, 210, 234), st = stickAt(f); return { ...sh(LD(Math.min(f, 222), [-26.35, -9.75 - 22 * k, -38.1 + 4 * k]), W("city", st), 54), roll: rollAt(f) }; } },
]);
// ---- 20 S2 street level (#263): a low lens (0.6 m) in the street, backing away at the runners' pace ~7.5 m ahead of them with
// a slow drift across; the stick walks down the street behind them (fireballs, dust, houses folding); from 250 it cranes up
// and back over them so the whole street going down reads, still on the runners
const cam20 = (f: number): Shot => { const z = runFront(f), u = ss(f, 248, 272), d = f - S2.GROUND;
  return sh(W("city", [1.3 - 0.02 * d, 0.6 + 7.4 * u, z - 7.5 - 5 * u]), W("city", [0.2, 1.25 + 1.2 * u, z + 2 + 9 * u]), 52); };
// ---- 4 S3 (#271: inside the firing bunker, everything aligned to it): a 3/4 front lens inside the room on his left, his
// face looking down at the red button on the desk he faces; on the press the lens orbits round his left side to over his
// shoulder (the window + both rockets beyond him, igniting), pushes out through the window and rises after rocket B to the
// burst, then a longer lens on A tipping over and falling. All mine.
const BW = (x: number, y: number, z: number): V3 => W("launch", bk(x, y, z));
const ORB = (deg: number, r: number, y: number): V3 => { const a = (deg * Math.PI) / 180; return BW(Math.sin(a) * r, y, Math.cos(a) * r); };
const outPath = knotPath([
  // r13b: round his right side (>= 1.1 m from him), over the desk's front, out through the window's middle (the shutter struts
  // stand at x +-1.6: r13a's x -1.1 grazed one), up with B, then a flight with the fin out toward A (it ends ~17 m off A)
  { f: 297, pos: ORB(-148, 2.12, 2.6), look: [0, 0, 0], fov: 50 }, { f: 302, pos: BW(-1.1, 2.3, 0.2), look: [0, 0, 0], fov: 50 } /* r19 (#309): over his shoulder at 2.3 m (was beside his head at 1.45) */,
  { f: 305, pos: BW(-0.8, 2.12, 1.35), look: [0, 0, 0], fov: 50 } /* r19: level through the window (a dip then a jump popped at 306) */, { f: 309, pos: BW(-0.5, 2.2, 2.7), look: [0, 0, 0], fov: 50 },
  { f: 313, pos: BW(-0.6, 6, 4.4), look: [0, 0, 0], fov: 50 }, { f: 322, pos: BW(-1.3, 21, 4.8), look: [0, 0, 0], fov: 50 },
  { f: 334, pos: BW(-0.6, 24, 6.5), look: [0, 0, 0], fov: 50 }, { f: 348, pos: BW(0.4, 25, 9.5), look: [0, 0, 0], fov: 50 }]); // #272: drifts after A as it flies off // r13c: A comes to the frame's middle, the lens only drifts // above the pines (r13b: A fell behind them)
/** r15: B's ride: the window knots, then 14 m under B's middle as it climbs (slowing after the burst) */
const yB = (f: number) => rocketB(Math.min(f, S3.BURST))[1] + 7;
const rideP = (f: number): V3 => { const o = outPath(Math.min(f, 313)).pos, k = ss(f, 309, 316), up = Math.max(6, 6 + 0.45 * (yB(f) - 20)) + 0.04 * Math.max(0, f - S3.BURST) /* r17 (#290): the lens climbs at ~half B's speed, so B climbs up the frame */, q = BW(-1.2 + 0.03 * Math.max(0, f - 312), up, 4.6 + 0.08 * Math.max(0, f - 312));
  return [o[0] + (q[0] - o[0]) * k, o[1] + (q[1] - o[1]) * k, o[2] + (q[2] - o[2]) * k]; };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** a look that turns by DIRECTION from target a to target b (a point lerp between a near and a far point pops) */
const dirLook = (p: V3, a: V3, b: V3, k: number): V3 => { const u = (q: V3) => { const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; return d.map((x) => x / l) as V3; };
  const da = u(a), db = u(b), d = lerp3(da, db, k), l = Math.hypot(...d) || 1; return [p[0] + (40 * d[0]) / l, p[1] + (40 * d[1]) / l, p[2] + (40 * d[2]) / l]; };
const BMID = (f: number): V3 => { const q = rocketB(Math.min(f, S3.BURST)); return W("launch", [q[0], q[1] + 7, q[2]]); };
const AMID = (f: number): V3 => { const A3 = rocketA(f), a = A3.p, d = A3.dir; return W("launch", [a[0] + 7 * d[0], a[1] + 7 * d[1], a[2] + 7 * d[2]]); };
/** r19 (#309): the swing's look stays on him: from the button under his hand onto his chest (the old look onto the window showed
 *  only ground once he left the frame; from inside, rocket B stands above the window opening); the exit below turns it onto B */
const pressLook = (p: V3, m: number): V3 => dirLook(p, BW(0.1, 1.15, 0.35), BW(0, 1.35, 0), 0.6 * m);
/** the look above rocket B (r17 #290: it lags above B, rising from low in the frame into the burst at the centre) */
const BLf = (f: number): V3 => { const Bm = BMID(f), Bb = BMID(S3.BURST); return [Bm[0], Bm[1] + 0.25 * (Bb[1] - Bm[1]), Bm[2]]; };
/** r19: one look for the whole of take 4 after the dissolve: on him through the swing, easing onto the window top while the lens
 *  is behind him (a small turn: him low-left, the window ahead), and up onto B only once the lens is out of the window */
const angOf = (p: V3, q: V3): [number, number] => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; return [Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; };
const s3Look = (p: V3, f: number): V3 => { const L0 = dirLook(p, pressLook(p, ss(f, S3.A + 2, 296)), BW(-0.6, 3.4, 14), ss(f, 281, 304)) /* out through the window toward the pads (an aim point at the window itself flipped as the lens flew through it) */, k = ss(f, 298, 316);
  if (k <= 0) return L0;
  /* r19: the climb onto B in yaw/pitch (B passes right over the lens at the window: blending the vectors flipped the yaw 180 deg at 306) */
  const [y0, p0] = angOf(p, L0), p1 = angOf(p, BLf(f))[1], y1 = Math.atan2(H3_DIR[0], H3_DIR[1]); let dy = y1 - y0; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
  const yy = y0 + dy * k, pp = p0 + (Math.min(p1, 1.15) - p0) * k; /* the yaw settles on the window's facing (B passes right over the lens: its own yaw spun) and the lens only tilts up to B */ return [p[0] + 40 * Math.cos(pp) * Math.sin(yy), p[1] + 40 * Math.sin(pp), p[2] + 40 * Math.cos(pp) * Math.cos(yy)]; };
const LOOK_WIN = BW(0, 2.0, 6); // out through the window toward the pads (a near point: the swing interpolates sanely)
const cam4 = take([
  // r2: further back (2.7 m, he sat on the frame edge with his face cut) and the look on him, the button at his hand below
  // r3: near profile (he faces his desk, screen-right) and 1.95 m up, so his hands draw above the desk's near edge
  { a: S3.A - 4, s: (f) => { const d = f - (S3.A - 4); return sh(ORB(-72 + 0.25 * d, 2.7 - 0.01 * d, 1.95), BW(0.1, 1.15, 0.35), 50); } },
  // r21 (PLAN_v5 A1, #321 "the camera is broken and makes no sense"): ONE slow swing (272-299) round his right side, DOWN to a
  // low lens behind his right shoulder (0.95 m, near the back wall): his back on one side, the lit button, and through the window
  // both rockets whole; the look turns from the button onto the pads; no fly-through (the window frames ground + desk mid-way).
  // B then rises out of the top of the window and the dissolve at 304 carries it to the ground lens (take 24)
  { a: S3.A, bl: 6, s: (f) => { const k = ss(f, S3.A, 299), c = 0.01 * Math.max(0, f - 299), p = ORB(-71 - 80 * k, 2.69 - 0.44 * k + c, 1.95 - 0.75 * ss(f, S3.A + 4, 299)); /* v1 (r21f): -151 deg, 1.2 m up: his cap + shoulder on the left third, fist on the button */
    return sh(p, dirLook(p, pressLook(p, ss(f, S3.A + 2, 292)), BW(-1.0, 6.0, 31), 0.62 * ss(f, 279, 303)), 50); } }, /* v2: the look stays 38 % on him (his shoulder + cap on the left third) */
]);
// ---- 5 S3 on the farm: low in front of the farmer, the field + hedges behind him; the look starts high on the incoming
// rocket (the screen spot A left the launch take on) and comes down with it onto him; it lands on "farms"
// r13 (PLAN_v3): a ground lens (0.55 m) between the cabbage rows in front of the farmer, him knee-up on the left, the field and
// the hit point 4.6 m behind him on the right; the look starts up on the incoming rocket (top right) and settles on him; a creep
const cam5 = (f: number): Shot => { const d = f - S3.FARM, P = W("farm", [FARMER[0] - 0.6 + 0.008 * d, 1.75, FARMER[2] + 6.3 - 0.01 * d]) /* r18 (#297 #298): 6.3 m back, 1.75 up (4.4 put the pair on the frame edges) */, fr = farmRocket(Math.min(f, S3.HIT)),
    M: V3 = [fr.p[0] - 7 * Math.sin(fr.tilt), fr.p[1] + 7 * Math.cos(fr.tilt), fr.p[2]] /* its middle */, T = W("farm", [FARMER[0] - 0.6 + 0.008 * d, 1.3, FARMER[2] - 6]);
  void M; return sh(P, [T[0], T[1] + 1.1 - 1.1 * ss(f, S3.HIT, S3.HIT + 14), T[2]], 52); }; /* r22 (#340): opens on the farmers working (no shot riding the other rocket down), sky above them: the rocket slams in from the top on "farms" */ /* r21c: rides the incoming rocket down onto the pair (it lagged: empty sky at 361) */ // r15 (user: the dissolve looked weird): opens on the incoming rocket centred in the sky (A's spot at the end of take 4), follows it down onto the pair
// ---- 24 r21 (PLAN_v5 A2-A3, #327 "too far, framing issue"): the rockets from the ground. The lens stands 24 m from pad B on
// the line back to the bunker window (the anchor: B where it left the window), 1.6 m up, and cranes up with B (at ~0.62 of its
// climb) so B stays big and centred, A beside it veering off; B bursts on "air" (337) in the frame's middle; then the look swings
// onto A diving away (A centred at the farm dissolve, the farm take opens on it)
const L24 = (() => { const d = [H3[0] - 1.3 * H3_DIR[0] - (-2), H3[2] - 1.3 * H3_DIR[1] - (-34)], l = Math.hypot(d[0], d[1]); return { u: [d[0] / l, d[1] / l] as [number, number] }; })();
const cam24pos = (f: number): V3 => { const g = Math.min(f, S3.BURST), yb = rocketB(g)[1] + 7, d = 24 + 0.06 * Math.max(0, f - 304), side = 2.5 * ss(f, 304, 337), u = L24.u;
  return W("launch", [-2 + d * u[0] - side * u[1], 1.6 + 0.8 * Math.max(0, yb - 15) + 0.05 * Math.max(0, f - S3.BURST), -34 + d * u[1] + side * u[0]]); }; /* r21b: 0.8 of B's climb (0.62 let it shrink) */
const cam24 = (f: number): Shot => { const p = cam24pos(f), Bm = BMID(f), Bl: V3 = [Bm[0], Bm[1] + 1.5, Bm[2]];
  const A = AMID(f), dA = Math.hypot(A[0] - p[0], A[1] - p[1], A[2] - p[2]), fA = (2 * Math.atan(16 / dA) * 180) / Math.PI /* A ~40 % of the frame height */, f0 = 52 - 14 * ss(f, 308, 337); /* v1: a push in on B through the climb (320-336 read as a hold) */
  void A; void fA; return sh(p, Bl, f0); }; /* r22 (#340 "you just brought back the dissolve"): no swing or zoom onto A: the lens stays on the burst to the farm dissolve (as approved in r17b, #291) */ /* r21c: swing first (wide, A stays in frame), zoom after */ /* r21b: the fireball holds to "or" (342), then the swing + zoom onto A */ /* a real zoom onto A as it dives away (~100 m out): big + centred for the farm dissolve */
/** a lens in his seat frame M (place-local metres), looking at a seat-frame point */
const seatSh = (p: Place, M: THREE.Matrix4, pos: V3, look: V3, fov = 52): Shot => sh(W(p, pt(M, ...pos)), W(p, pt(M, ...look)), fov);
const knS = (p: Place, M: THREE.Matrix4, K: [number, V3, V3, number?][]): Kn[] => K.map(([f, a, b, fov]) => ({ f, pos: W(p, pt(M, ...a)), look: W(p, pt(M, ...b)), fov: fov ?? 52 }));
// ---- 6 S4: a low front 3/4 on him at the desk (0.45 m up, looking up, a 10 deg roll), pushing in through the slams; as he
// turns and storms off the lens swings round + cranes up behind his shoulder: on "50" the 50-rocket bundle on its ramp fills
// the frame ahead of him (ref Jar 14.0-17.5 crane reveal). All mine.
// ---- 6 S4 r13 (PLAN_v3, #246 "still angry, then walks over to the rockets, camera moving dynamically all the time"): ONE take.
// The rage: a low lens (0.85 m) on his left front inside the bunker, the desk in the lower foreground, slowly orbiting in;
// on "decides" it swings round in front of him to his right rear as he turns to the door, then follows him (1.8 m behind,
// a little to his right) as he storms out: the 50-rocket bundle sits framed in the bright doorway ahead of him; on the doorstep
// he turns back to the lens and thumbs his chest ("himself"). Mine.
/** the line from the bundle through the door's middle, carried back into the room (bunker frame z at a given x) */
const DOOR_LINE = (x: number) => -0.6 + DOOR_SLOPE * (x - 3.05);
const H4C = (f: number, y = 1.25): V3 => { const p = h4At(f); return W("launch", [p[0], y, p[2]]); };
/** 2.5 m behind him on the door line (stops inside the door at x 2.4) */
const followP = (f: number): V3 => { const hx = alongBK(h4Dist(f))[0], x = Math.min(hx - 2.5, 2.4); return BW(x, 1.45, Math.max(DOOR_LINE(x) + 0.25, -1.85)); }; // never in the back wall (z -2.25)
// r14b: holds inside the door till 452 (he marches away into the yard), out through the door, up the outside wall (x > 3.6, clear
// of the roof lip), then back over the roof: he stays >= 2 m off the lens and in frame the whole way
/** r14f: the aerial: d m behind him on his line to the bundle, h m up (him in the lower third, the bundle in the upper) */
const AER = (f: number, d: number, h: number): V3 => { const q = alongBK(h4Dist(f)), dx = BUNDLE_BK[0] - q[0], dz = BUNDLE_BK[2] - q[1], l = Math.hypot(dx, dz); return BW(q[0] - (d * dx) / l, h, q[1] - (d * dz) / l); };
const outK = knotPath([{ f: 452, pos: followP(452), look: [0, 0, 0], fov: 52 }, { f: 459, pos: BW(3.45, 1.9, -0.5), look: [0, 0, 0], fov: 52 },
  { f: 464, pos: BW(3.8, 5.2, -0.5), look: [0, 0, 0], fov: 52 }, { f: 470, pos: AER(470, 8.5, 7.0), look: [0, 0, 0], fov: 52 }, { f: 476, pos: AER(476, 10, 8), look: [0, 0, 0], fov: 52 },
  { f: 482, pos: AER(482, 10.5, 8.3), look: [0, 0, 0], fov: 52 }, { f: 490, pos: AER(490, 11, 8.6), look: [0, 0, 0], fov: 52 }]); // r15c: 10 m back, 8 m up: him low, the bundle high, the line to it clear of the ramp // r15b: high enough to see over the ramp's raised top end (12 m) to the bundle at its foot // r15: a slow drift back + up while he marches on (no dead hold)
// r18 (#299): S4 out in the open yard (s3.ts H4_SPOT), the 50-rocket bundle 12 m behind him on the screen's right. One move:
// a front 3/4 on the rage pushing in -> on "ride 50" a pull back + crane up that shows him and the whole bundle in the open ->
// back in on "himself" -> a slow push through "steer them". Mine.
const S4W = (x: number, y: number, z: number): V3 => W("launch", [H4_SPOT[0] + x, y, H4_SPOT[2] + z]);
const s4k = (f: number, R: number, L: number, h: number, toB: number, fov = 52): Kn => { const u = H4_TOB, r = [-u[1], u[0]];
  return { f, pos: S4W(-R * u[0] + L * r[0], h, -R * u[1] + L * r[1]), look: S4W(toB * 24.3 * u[0] + 0.25 * r[0], 1.25 + toB * 3.6, toB * 24.3 * u[1] + 0.25 * r[1]), fov }; };
// r19 (#310 "go more up"): the crane pulls back 14 m and up 9 m (was 9 / 6.6), the look onto the bundle. #311: it rises on his other side (L -5): the old path sat over
// the bunker (9.5 m behind him, 1.5 m to +L) and came down through its roof height = the flickering roof edge on the ground
// r21 (PLAN_v5 C, #328 "too far up and not centered", #322): on "ride 50" a moderate pull back + rise in FRONT of him (9 m out,
// 3.6 m up, centred on his line to the bundle): him in the lower middle, the whole bundle above him; back in on "himself"
const cam6 = knotPath([s4k(384, 4.8, 0.7, 1.45, 0.02), s4k(420, 4.2, 0.4, 1.4, 0.03), s4k(426, 4.7, -0.6, 1.8, 0.06), s4k(440, 5.0, -0.6, 2.6, 0.18), s4k(450, 5.1, -0.6, 2.8, 0.2) /* a crane straight up in front of him (the bunker is ~9.5 m back): him lower middle, the bundle over him */,
  s4k(462, 5.0, -0.6, 2.2, 0.1), s4k(472, 4.9, -0.6, 1.8, 0.05), s4k(486, 4.8, -0.6, 1.7, 0.04)]); /* v2: one side, no drift */
// ---- 7 London: Big Ben's dial at the fingertip's spot -> a flight across the river to the roof -> the generals burst out
// of the hatch and run to Churchill (depth two-shot) -> the arc round to Churchill gooning (3/4) -> push into his binoculars
/** a lens on a circle round Churchill: bearing (deg, 0 = from +z), radius, height */
const roundCH = (deg: number, r: number, y: number): V3 => [CH[0] + Math.sin((deg * Math.PI) / 180) * r, y, CH[2] + Math.cos((deg * Math.PI) / 180) * r];
const genMid = (f: number): V3 => { const a = genAt(0, f), b = genAt(1, f); return [(a[0] + b[0]) / 2, 1.4, (a[2] + b[2]) / 2]; };
const GROUPC: V3 = [(CH[0] + GA_END[0] + GB_END[0]) / 3, 1.45, (CH[2] + GA_END[2] + GB_END[2]) / 3];
// S5 + S6 (PLAN_v2, #249 #254 #255): a slow arc on the Elizabeth Tower's east dial, a 6 f punch-in on "London" (539) and out;
// then a flight up the river and over Whitehall onto the roof, landing on the generals at the wireless; it backs off as they
// run to Churchill at the east balustrade (the lens inside the roof: the balustrade beside him, never between); the two-shot
// of their yell; a 21 f push onto Churchill gooning; a slow drift round his front 3/4; a push to his face on "relax". Mine.
const DIAL: V3 = [35.3, 38.5, -385]; // the west dial: the sunlit side (the east face sat in shade, a dark blue box)
const cam7aOLD = fly(sh(W("london", [-12, 47, -350]), W("london", DIAL), 40), sh(W("london", [10.8, 2.3, 0.8]), W("london", [5.0, 1.25, -0.6]), 52), W("london", [10, 90, -170]), 548, 590, 0.6); // lands clear of the hatch hut (r1 flew into its wall)
/** r16 the War Office from Whitehall: a low street lens craning up its corner (the portico, the Royal Arms, the giant columns,
 *  a domed turret, the flag), easing in toward the upper windows; no zoom (#275) */
const cam21 = (f: number): Shot => { const k = ss(f, 528, 564); return sh(W("london", [0.6 - 0.6 * k, -16.5 - 1.5 * k, -60 + 10 * k]), W("london", [0, -8.6 + 0.5 * k, -16]), 52); }; /* r19 (#312): the look 1.4 m higher: the flagstaff + its flag over the roof stay whole in frame */ // r17b: 7.5 m up so the lawns + path read; the sun on the front (#293): front-on from the street through the open forecourt gates: the lawns, the path, the portico, the turrets; a slow push in // r16d: from above the street (over the opposite roofs): the facade, the domed turret + the flag in one frame, craning down
/** r16 the war room: a front lens on the wireless corner (the wall map behind), a slow creep; on the scream it pans left with
 *  them to the doorway as they dash out */
const WRW = (x: number, y: number, z: number): V3 => W("london", wr(x, y, z));
// r18 (#302 "bad framing again"): the look sat on B with A on the left edge and half the frame empty: now on the pair's middle, 5.5 m out
const cam22 = (f: number): Shot => { const c = ss(f, 552, 600), P = WRW(0.3 - 0.4 * c, 1.6 - 0.1 * c, 3.9 - 0.8 * c); /* x 0.3: clear of the side desk (at x 1.2 it smeared across the frame bottom) */
  return sh(P, dirLook(P, WRW(-2.55, 1.2, -0.77), WRW(-5.6, 1.2, -1.1), 0.75 * ss(f, 601, 616)), 52); };
/** r16 the roof (#277 "more dynamic"): from the south as they burst out of the hut door, panning with them to Churchill; a crane up
 *  over their shoulders onto him gooning; a slow descending arc round to his front 3/4; the push on "relax"; into the binoculars */
// r16b: from the south-east (they run across the frame, never at the lens), then round HIS east side (inside the balustrade) up and
// over to his front 3/4: his face reads, the generals panic behind him
// r16e: from his front-right OVER the street (the only spot that holds his face AND the hut door: 26 deg apart): they burst out
// and run up behind him; the lens comes in over the balustrade to his front 3/4 (#277: always moving)
/* r21 (PLAN_v5 E, #331 #329 #323 #324 "boring, too long, holds too long, bad framing"): one take, a new picture every ~1.5 s:
   E1 6.5 m up over the street on the hut door as they burst out, coming down and in WITH them to a three-shot front-right of
   Churchill (outside the x 15 balustrade); E2 a creep on "get in the bunker"; E3 on "But Churchill" a rising arc out over the street
   to an aerial (~40 deg down) of the whole roof, him calm in the middle, the generals flapping, London round them; E4 on
   "binoculars" a swoop down to a waist-up front 3/4 (lens 1.85 m, above the balustrade top), a slow orbit; E5 the relax push. Mine. */
const roofK = knotPath([{ f: 618, pos: W("london", [18.4, 2.9, -0.2]), look: [0, 0, 0], fov: 52 }, { f: 640, pos: W("london", [18.6, 2.8, -1.8]), look: [0, 0, 0], fov: 52 }, /* r21b: across the roof to the hut door (16.6 / 1.4 put its wall over half the frame) */
  { f: 660, pos: W("london", [17.6, 2.5, -3.0]), look: [0, 0, 0], fov: 52 }, { f: 676, pos: W("london", [17.2, 2.4, -3.2]), look: [0, 0, 0], fov: 52 },
  /* r21b: on "But Churchill" a low push round to his front-left (on the roof, 3.6 m, looking up at him), a creep */
  { f: 700, pos: W("london", [13.9, 1.4, -0.8]), look: [0, 0, 0], fov: 52 }, { f: 720, pos: W("london", [14.8, 1.55, -1.6]), look: [0, 0, 0], fov: 52 },
  /* on "roof" a quick crane up + back over the balustrade: the roof, the generals flapping, London behind */
  { f: 731, pos: W("london", [16.4, 3.3, -0.9]), look: [0, 0, 0], fov: 52 }, { f: 744, pos: W("london", [18.2, 5.6, -0.2]), look: [0, 0, 0], fov: 52 }, /* v1: up on his north side (from the south-east B stood right behind his head) */
  /* on "binoculars" down onto his front-right, waist-up */
  { f: 766, pos: W("london", [15.65, 1.85, -4.55]), look: [0, 0, 0], fov: 52 }, { f: 779, pos: W("london", [15.5, 1.85, -4.3]), look: [0, 0, 0], fov: 52 }]); /* v2: A and B either side of him (from -3.1 B stood behind his head) */
const roofFov = (f: number) => 52 - 6 * ss(f, 746, 766) - 2 * ss(f, 766, 779);
const E7: V3 = [15.5, 1.85, -4.3]; // r21: where the orbit lands (the "relax" push starts there)
const GEN_MID = (f: number): V3 => { const a = genAt(0, f), b = genAt(1, f); return W("london", [(a[0] + b[0]) / 2, 1.3, (a[2] + b[2]) / 2]); };
const cam7 = take([
  { a: 618, s: (f) => { const p = roofK(Math.min(f, 778)).pos, door = W("london", [7.7, 1.3, 1.5]), grp = W("london", [11.6, 1.0, -4.0]), chH = W("london", [CH[0], 1.5, CH[2]]);
    const L1 = dirLook(p, door, GEN_MID(f), ss(f, 624, 648)), L2 = dirLook(p, L1, grp, ss(f, 646, 664)), L3 = dirLook(p, L2, chH, ss(f, 676, 698)), L4 = dirLook(p, L3, grp, ss(f, 724, 742) * (1 - ss(f, 748, 766)));
    return sh(p, L4, roofFov(f)); } },
  // the push into his face on "relax" (779), then on into his binocular lenses (the iris grows out of them)
  { a: 778, bl: 16 /* r19: eases out of the two-shot look */, s: (f) => { const k = ss(f, 778, 812), c = ss(f, 812, 826) ** 1.4, E = E7, Q: V3 = [CH[0] + 1.25 * CH_FACE[0] + 0.15, 1.62, CH[2] + 1.25 * CH_FACE[1] - 0.25] /* in front of his binoculars */, u = 0.45 * k + 0.55 * c;
    return sh(W("london", [E[0] + (Q[0] - E[0]) * u, E[1] + (Q[1] - E[1]) * u, E[2] + (Q[2] - E[2]) * u]), W("london", [CH[0] + 0.05 + 0.27 * c * CH_FACE[0], 1.4 + 0.18 * k + 0.04 * c, CH[2] + 0.27 * c * CH_FACE[1]]), roofFov(778) - 3 * k - 4 * c); } }, // r19: from the zoomed framing (32), ending at 25 // r17: the push on "relax" from the new east framing, on into his lenses
]);
// ---- 16 S4 gag (#248, "steer them right into Churchill"): his fantasy on the London roof: a low side two-shot from the roof
// side (Churchill gooning NE at the balustrade, Hitler creeping in behind him), a slow push; the ram lands before "Churchill"
// r13 (PLAN_v3): a front 3/4 two-shot away from the balustrade (#254: it hid his gooning): Churchill 2.6 m in from his
// balustrade mark, turned 3/4 to the lens, Hitler bent over beside him on the left (profile push card); a slow push; when
// Churchill shoots up out of the frame the lens stays on Hitler laughing. The spots are shared with cast.ts + set.ts.
export const gagSpots = () => { const G: V3 = [CH[0] - 2.6 * CH_FACE[0], 0, CH[2] - 2.6 * CH_FACE[1]], a = (30 * Math.PI) / 180,
  Lv: [number, number] = [-CH_FACE[0] * Math.cos(a) + CH_FACE[1] * Math.sin(a), -CH_FACE[0] * Math.sin(a) - CH_FACE[1] * Math.cos(a)] /* the lens side, inward */,
  R: [number, number] = [Lv[1], -Lv[0]] /* screen right seen from the lens */, fc = ((): [number, number] => { const x = 0.75 * Lv[0] + 0.66 * R[0], z = 0.75 * Lv[1] + 0.66 * R[1], l = Math.hypot(x, z); return [x / l, z / l]; })();
  const HP: V3 = [G[0] - 1.0 * R[0] - 0.15 * Lv[0], 0, G[2] - 1.0 * R[1] - 0.15 * Lv[1]]; /* r13b: beside him (r13a hid behind his body) */ return { G, Lv, R, fc, HP }; };
// r18 (#300 "revert this back when it was not zoomed in ... the camera movement is also bad"): the pre-r17 framing (3.5 m out,
// 1.3 m up, fov 50, the look panning onto Hitler as Churchill shoots off) with one even push over the longer 482-532 gag
const cam16 = (f: number): Shot => { const { G, Lv, R } = gagSpots(), c = 0.014 * (f - 482), up = 0.25 * ss(f, 503, 514);
  return sh(W("london", [G[0] + Lv[0] * (3.5 - c) + 0.25 * R[0], 1.3, G[2] + Lv[1] * (3.5 - c) + 0.25 * R[1]]), W("london", [G[0] - (0.3 + 0.45 * ss(f, 505, 516)) * R[0], 1.02 + up - 0.2 * ss(f, 508, 516), G[2] - (0.3 + 0.45 * ss(f, 505, 516)) * R[1]]), 50); };
// ---- 8 launch through the binoculars: the bundle on its ramp centred in the twin circles, a flight in onto him (the circles
// open out), mask + goggles, ignition; the lens rides with him up the ramp and off it (pushed back into the seat), then
// stops while he climbs away to a dot (centre)
const FAR8: V3 = [-26, 8, 34];
// S7 (PLAN_v2): Churchill's binocular POV = a FIXED far viewpoint that zooms (r1 rode along with an accelerating bundle and
// then stopped dead: 750-1000 px/f). Far on him (the iris opens), zoom in for the mask + goggles, hold through ignition, then
// the zoom eases out as he shoots up the ramp and away to a dot. The look rides the same ray out 6x (measured on the far sky).
const POV8 = (): V3 => W("launch", pt(seatLaunch(840), FAR8[0], FAR8[1], FAR8[2]));
const cam8OLD = (f: number): Shot => { const L = POV8(), hold = W("launch", pt(seatLaunch(Math.min(f, 904)), 0, 0.6, 0)), T = W("launch", pt(seatLaunch(936), 0, 0.6, 0)) /* where the dot will be: a smooth pan, not a chase */, d = Math.max(0, f - 826);
  void T; const fov = 22 - 16.5 * ss(f, 828, 848) - 0.015 * d + 2 * ss(f, 882, 892); /* r21b: him ~1/3 of the circle */ /* r21: the bundle on its ramp, then onto him by "Hitler pulls" (850-856), a creep through the mask, easing out as the circles open */ /* r17 (#276): the zoom onto him lands before "Hitler pulls" (850) */ // he blasts out of the circle; the iris opens onto the sky take (him as the dot)
  return sh(L, [L[0] + 2 * (hold[0] - L[0]), L[1] + 2 * (hold[1] - L[1]), L[2] + 2 * (hold[2] - L[2])], fov); };

// ---- 23 r16 (#279 "a scene where it shoots up and the camera dynamically shows him going up fast, at the end shining like a
// star"): a front-left lens beside his seat sweeping round to his right while he grips the stick (thumbs up); ignition shakes
// it; the lens rides up the ramp with him (he stays put, the world streams); then it lets go, brakes and tilts up after him as
// he climbs away to a twinkling star on "dot"
const RIDE_OFF: V3 = [2.4, 1.0, 1.4];
/** the S2 trick: the same framing with the look point 400 m out along the ray (camcheck measures the old look point; a near
 *  look point riding a 10 m/f rocket read as a 999 px/f pan while he held still on screen). id 23 has no DOF, so focus is moot */
const farLook = (q: Shot): Shot => { const d: V3 = [q.look[0] - q.pos[0], q.look[1] - q.pos[1], q.look[2] - q.pos[2]], l = Math.hypot(...d) || 1; return { ...q, look: [q.pos[0] + (400 * d[0]) / l, q.pos[1] + (400 * d[1]) / l, q.pos[2] + (400 * d[2]) / l] }; };
/** r17 (#279): ONE seat-attached orbit round him (seat coords: x side, y up off the seat, z forward along the flight; th = the
 *  angle from his front toward his right), the look always on him: front-left -> round his front to his right while the
 *  goggles + mask go on (face reads, R 3 m) -> on ignition, still riding, on round to straight behind him (R 4.4 m, above his
 *  head). The two eases overlap, so the orbit never stops. At the let-go he is already on the line of sight. */
const rideOff = (f: number): V3 => { const th = ((8 + 50 * ss(f, 890, 906) + 117 * ss(f, 900, 924)) * Math.PI) / 180, R = 3.0 + 2.6 * ss(f, 900, 924), h = 1.0 + 5.6 * ss(f, 900, 924); /* r21: starts at 890 out of the POV; v1: 6 m back, 4.6 m up at the let-go (the tail's exhaust filled the lens at 928) */ /* r17b: starts at his front (the ramp rail crossed him from the front-left), ends 2.3 m up behind him so the tail passes under the frame */
  return [R * Math.sin(th), h, R * Math.cos(th)]; };
const camRide = (f: number): Shot => farLook(seatSh("launch", seatLaunch(f), rideOff(f), [0, 0.85, 0], 52));
const LET_GO = 924;
const cam23OLD = take([
  { a: 890, s: (f) => camRide(f) },
  // let go: the lens keeps his speed for a frame and brakes (no pop); it holds its heading and eases onto him as the climb bends
  // up (16 -> 38 deg), so he stays centred, racing away to a dot that shines like a star on "dot" (930)
  { a: LET_GO, s: (f) => { const P0 = camRide(LET_GO).pos, P1 = camRide(LET_GO + 1).pos, v: V3 = [P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]], g = f - LET_GO, s = 10 * (1 - Math.exp(-g / 10));
    const p: V3 = [P0[0] + v[0] * s, P0[1] + v[1] * s, P0[2] + v[2] * s], L0 = camRide(LET_GO), him = W("launch", pt(seatLaunch(f), 0, 0.8, 0));
    const nrm = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, d0 = nrm([L0.look[0] - P0[0], L0.look[1] - P0[1], L0.look[2] - P0[2]]), d1 = nrm([him[0] - p[0], him[1] - p[1], him[2] - p[2]]), w = ss(f, LET_GO + 2, 936);
    const d = nrm([d0[0] * (1 - w) + d1[0] * w, d0[1] * (1 - w) + d1[1] * w, d0[2] * (1 - w) + d1[2] * w]); return sh(p, [p[0] + 400 * d[0], p[1] + 400 * d[1], p[2] + 400 * d[2]], 52); } },
]);
// ---- 8 r22 (#341 "why is the black binoculars stay here again", #342 "blurry buggy and glitchy", #343 "where is the shooting
// up scene"; #276 a SHORT binocular look; #279 "camera dynamically shows him going up fast ... shining like a star on dot"):
// ONE take. 826-846 the binocular iris (covers.ts) on a 7 m front-right lens (him + seat whole), opening out to full frame while
// it pushes in; 852-886 his front-right 3/4 at ~3.3 m for the goggles + mask + thumbs-up, a slow creep; 884-900 out to his right
// front, 3.2 m above the seat (above the bundle); from "shoots" (901) the lens rides WITH the ride (the ramp + ground rush away
// under him, he stays put); let go at 914: it brakes while he races off up the climb to a star on "dot". The look is always ON
// him (a near point), so the engine adds no smear. All mine.
const M8 = seatLaunch(826); // static until "shoots" (901)
const k8 = knotPath(knS("launch", M8, [[826, [3.0, 1.6, 6.4], [0, 0.8, 0]], [838, [2.7, 1.45, 5.6], [0, 0.8, 0]], [852, [1.4, 0.95, 3.3], [0, 0.8, 0]],
  [872, [1.15, 0.9, 3.05], [0, 0.8, 0]], [886, [1.6, 0.92, 3.0], [0, 0.8, 0]]]));
/* v2 (camcheck SNAP 916: a lens in FRONT of him gets passed when it lets go = a 180 deg snap): after the mask the lens cranes up
   and over him to above-behind (seat frame, his rear right), rides there up the ramp (he stays put, the ramp + forest drop away),
   then lets go and coasts on at its speed: he pulls away along the line of sight, shrinking to the star */
const CR8 = knotPath(([[860, [1.2, 0.9, 3.05]], [874, [2.2, 1.6, 2.7]], [888, [3.0, 3.4, 0.6]], [901, [5.2, 3.2, -1.0]] /* r23: ends at his rear right (was [2.9, 5.0, -3.6], straight behind: the pull-back saw the bundle tail-on) */, [914, [7.6, 4.2, -1.6]]] as [number, V3][]).map(([f, q]) => ({ f, pos: q, look: [0, 0, 0] as V3, fov: 50 })));
const off8 = (f: number): V3 => CR8(Math.max(860, Math.min(f, 914))).pos;
const ride8 = (f: number): Shot => farLook(seatSh("launch", seatLaunch(f), off8(f), [0, 0.7, 0], 50));
/* r23 (#348 "zoom out here to show he went up like a proper scene", #349 "a single sequence where he becomes a star dot"): the
   lens stops riding as he fires (the seat is still until 901) and pulls back + up to his rear right, ~30 m off, so the whole
   bundle blasts up the ramp in frame; the same move keeps creeping out while the look tracks him up the climb until he is
   the star on "tiny dot" (930-937). Take 8 now runs to 946 and the join to the sky take is dot on dot (same screen spot). */
/* v2 (camcheck 281 px/f at 898-904: a pull-back that also swung round him): a straight dolly back along the line of sight the
   lens has at 901 (out to ~4.4x, ~30 m), so only his own climb turns the look */
const H901 = W("launch", pt(seatLaunch(901), 0, 0.7, 0)), R901 = ride8(901).pos;
/** the crane (frozen at 901, when the seat starts moving) + the dolly back along its 901 line of sight */
const back8 = (f: number): V3 => { const R = ride8(Math.min(f, 901)).pos, K = 7 * ss(f, 893, 918) + 0.015 * Math.max(0, f - 918) /* v3 (verifier): starts earlier + further out, so the flame + first rise read on "shoots" and the bundle is whole by 910 */; return [R[0] + K * (R901[0] - H901[0]), R[1] + K * (R901[1] - H901[1]), R[2] + K * (R901[2] - H901[2])]; };
const cam8 = take([
  { a: 826, s: (f) => farLook(sh(k8(Math.min(f, 866)).pos, W("launch", pt(M8, 0, 0.8 - 0.05 * ss(f, 840, 852), 0)), 50)) }, /* every piece looks 400 m out along the ray through him (same picture; camcheck + the blend read a far point) */
  { a: 858, bl: 8, s: (f) => (f < 897 ? ride8(f) : farLook(sh(back8(f), W("launch", pt(seatLaunch(f), 0, 0.7, 0)), 50))) },
]);
// ---- 9 sky: the dot at centre, a ref-13 flight up to him (late speed peak), landing front 3/4; weightless coast
const M9 = seatSky(950);
// S7: the iris opens onto him as the dot dead centre far above, then the flight up to him (late speed peak, hard brake) for
// "his arms start to go floppy" (ref 13 flight grammar). A slow creep on the dot first (no dead start).
const cam9fly = fly(seatSh("sky", M9, [-60, -160, 700], [0, 0.5, 0]), seatSh("sky", M9, [-1.0, 0.92, 2.8], [0, 0.85, 0]), W("sky", pt(M9, -20, -10, 60)), 950, 978, 0.2);
const cam9 = take([{ a: 942, s: (f) => { if (f >= 950) return cam9fly(f); const k = 1 - 0.004 * (f - 946); return seatSh("sky", M9, [-60 * k, -160 * k, 700 * k], [0, 0.5, 0]); } },
  { a: 978, s: (f) => seatSh("sky", M9, [-1.0 + 0.006 * (f - 978), 0.92, 2.8 - 0.006 * (f - 978)], [0, 0.85, 0]) }]);
// ---- 10 London: under General B looking up past him at the dot; arc to Churchill; on "up there" the lens rises off the roof
// into the cloud (the cover in cast.ts)
const GB = GB_END;
const TO_DOT: [number, number] = (() => { const d = [DOT_N[0] - GB[0], DOT_N[2] - GB[2]], l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; })();
const L10: V3 = (() => { const a = (30 * Math.PI) / 180, px = TO_DOT[1], pz = -TO_DOT[0], rx = px * Math.cos(a) - pz * Math.sin(a), rz = px * Math.sin(a) + pz * Math.cos(a); return [GB[0] + 3.9 * rx, 1.45, GB[2] + 3.9 * rz]; })(); /* v1 (#332): 30 deg round toward the north: the old spot sat inside the SE cupola (its columns 0.13-0.7 m off the lens: the sweeping black line at 1013-1016) */ // 3.9 m (5 m put the SE turret wall in the frame) south-east of him, square to his look at the dot: his card draws facing screen right, the spyglass up-right into the open sky (from the west it pointed at the dome)
const take10K = knotPath([{ f: 1006, pos: W("london", L10), look: [0, 0, 0], fov: 50 }, { f: 1062, pos: W("london", [L10[0] - 0.5, 1.45, L10[2] + 0.45]), look: [0, 0, 0], fov: 50 },
  { f: 1080, pos: W("london", [L10[0] - 0.9, 1.5, L10[2] + 0.8]), look: [0, 0, 0], fov: 50 }, { f: 1093, pos: W("london", [15.9, 2.2, -4.8]), look: [0, 0, 0], fov: 50 } /* round outside the balustrade, 3.3 m clear of Churchill */,
  { f: 1106, pos: W("london", [13.9, 1.72, -1.6]), look: [0, 0, 0], fov: 50 }, { f: 1146, pos: W("london", [13.6, 1.66, -2.4]), look: [0, 0, 0], fov: 50 }]); /* v1: a slow push round him (it read as a hold) */
const EYE10: V3 = [CH[0], 1.62, CH[2]], GZ: V3 = (() => { const d = [DOT_N[0] - EYE10[0], DOT_N[1] - EYE10[1], DOT_N[2] - EYE10[2]], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; })(); // his line of sight
/* s7 (#256 #281 + verifier: the 1146-1168 swing ran ~600 px/f and smeared him mid-line; its look turned through the hut and
   chimneys): the swing starts on "and says" (1130), 42 f round to his right 3/4 profile, 2.7-3 m out, then flies out along his
   line of sight (#307 kept) */
const G0: V3 = [15.42, 2.9, -5.23]; /* 2.9 m up: the fly-out clears the chimney stacks on his line of sight */
const gazeK = knotPath([{ f: 1130, pos: take10K(1130).pos, look: [0, 0, 0], fov: 50 },
  { f: 1150, pos: W("london", [15.14, 2.1, -3.28]), look: [0, 0, 0], fov: 50 } /* az 70 deg off him, 2.7 m */,
  { f: 1170, pos: W("london", G0), look: [0, 0, 0], fov: 50 } /* az 110 deg, 3 m: his line of sight crosses the frame */]);
/** then out along his line of sight, an ease-in from rest (no speed next to him) */
const gazeP = (f: number): V3 => { const p = gazeK(Math.min(f, 1170)).pos, d = 30 * ss(f, 1168, 1200) ** 1.8; return [p[0] + d * GZ[0], p[1] + d * GZ[1], p[2] + d * GZ[2]]; };
const cam10 = take([
  // r18 (#305 "bugged ... useless camera angle", #306 "laggy and weird whip"): General B side-on from the west, facing screen right,
  // the spyglass raised up-right at the dot; a creep in on "why isn't he steering?"; then ONE glide (no whip) up over General A
  // and round to Churchill's 3/4 as he answers. Mine.
  { a: 1006, s: (f) => { const p = take10K(f).pos, Bf = W("london", [GB[0], 1.5, GB[2]]), sky = W("london", [GB[0] - 0.9 * TO_DOT[0], 2.0, GB[2] - 0.9 * TO_DOT[1]]) /* the sky he looks into (screen right) */,
    ch = W("london", [CH[0], 1.55, CH[2]]), onB = dirLook(p, Bf, sky, 0.12 * (1 - ss(f, 1056, 1072))); /* r21 (#333 "too far left"): B centred (0.45 toward the sky pushed him left) */ return sh(p, dirLook(p, onB, ch, ss(f, 1082, 1104)), 50); } },
  // r18 (#307 "look at the angle Churchill is looking, use that angle to move the camera towards the sky"): the lens slides in
  // behind his binoculars and flies out along his line of sight up into the north-east sky (no straight-up rise)
  { a: 1130, s: (f) => { const p = gazeP(f), face = W("london", [CH[0], 1.55, CH[2]]), far = W("london", [EYE10[0] + 80 * GZ[0], EYE10[1] + 80 * GZ[1], EYE10[2] + 80 * GZ[2]]);
    const [y0, p0] = angOf(p, face), [y1, p1] = angOf(p, far), kp = ss(f, 1160, 1182), ky = ss(f, 1163, 1184); /* the dot reaches the centre by the dissolve (dot on bundle) */ let dy = y1 - y0; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    const yy = y0 + dy * ky, pp = p0 + (p1 - p0) * kp; /* pitch first, yaw after: a straight blend swept the roof hut + chimneys (they sit on his line of sight at roof level) */
    return sh(p, [p[0] + 40 * Math.cos(pp) * Math.sin(yy), p[1] + 40 * Math.sin(pp), p[2] + 40 * Math.cos(pp) * Math.cos(yy)], 50); } }, /* s7: on him through "up there", then a tilt up off him into the sky and round onto his line of sight to the dot */ // r18b: a 28 f swing + a slower arc (11 f popped: camcheck SNAP 1155)
]);
// ---- 17 S8 "cuz up there the air's so thin": the lens rises from far under him up to him through air particles that thin out
// (thick below, a few left round him at the top: ref Idea Zone 23.9-28.5 layered rise); lands on his front 3/4
// r18 (#307 #308): the lens arrives along the same climbing line Churchill looks up (from below-front, ~30 deg), not straight up;
// it lands on his front 3/4 by "thin" and pushes on to the x-ray framing, so the x-ray dissolve keeps him in the same spot
const cam17 = (f: number): Shot => { const k = ss(f, 1172, 1206), D = 220 * (1 - k) ** 2.2 /* s7 (#281): opens with the bundle a dot at the frame centre (dot on dot from take 10), then the flight up to him */, u = ss(f, 1204, 1224), M = seatSky(f);
  const E1: V3 = [-1.4 - 0.5 * D, 0.95 - 0.3 * D, 3.0 + 0.81 * D] /* shallow enough to see him over the bundle */, C18: V3 = [-0.75, 1.0, 3.6]; /* r21: the new x-ray framing */
  return seatSh("sky", M, [E1[0] + (C18[0] - E1[0]) * u, E1[1] + (C18[1] - E1[1]) * u, E1[2] + (C18[2] - E1[2]) * u], [0, 0.85 - 0.07 * u, 0], 52 - 2 * u); };
// ---- 18 S8 the x-ray ("his mask can't push enough oxygen into his lungs"): his front, chest + mask in frame, a slow push
/* x-ray fix (2026-11-20): one lens through 17 > 18 > 11, so both dissolves only fade the x-ray (two lenses ghosted his head + arms).
   18 rides cam17 until it lands on the x-ray framing (1224); 11 starts from 18's push, then pushes to his face as before (k). */
const xrayCam = (f: number): Shot => { const c = 0.0045 * (f - 1224) + 0.3 * ss(f, 1224, 1262) /* v1: a real push (it read frozen) */, k = ss(f, 1266, DIVE.OUT), z0 = 3.6 - c * 1.6, z1 = 3.6 - 0.0048 * (f - 1224) - 1.95;
  return seatSh("sky", seatSky(f), [-0.75 + 0.45 * k, 1.0, z0 + (z1 - z0) * k], [0, 0.78 + 0.2 * k, 0], 50); }; /* r21 (#334 "too much zoomed in"): 3.6 m out (was 2.3) */
const cam18 = (f: number): Shot => (f < 1224 ? cam17(f) : xrayCam(f));
// ---- 11 sky: above the cloud, a slow orbit on him (the regulator in frame), creep in on the blackout; on "screaming" the
// noses pitch down: the lens holds at his side-front so the dive reads; the blow-up; he tumbles out, followed (front 3/4)
// r20 (PLAN_v4 S9a + S9b, user yes 2026-11-19; every camera mine): him fixed at the seat point S0 (sky-local), the bundle
// pitching about it. A: from the x-ray framing (cam18 carried on) a slow push onto his face while he fights the blackout.
// B: on "out" (1293) a fast pull straight back + up (26 f ease-out) to 30 m: him limp on top, the whole bundle, the Earth's
// curve in the top third; then one slow swing round to his right side (az 25 -> 70 deg, <= ~2 deg/f) while the noses tip over the
// top of the arc against the cloud deck below. C: from "comes" (1340) the lens drops ahead of + below him (19 m down the dive
// line, 9 m to his right, 4 m off the bundle so it never hides him) and rides there looking back up as he dives at it, the
// deck's clouds streaming past behind him; it creeps in. 1378-1400 still blends into the old S9c blockout (next section).
const S0 = pt(seatSky(1268), 0, 0, 0), SKY_X: V3 = [1, 0, 0];
const axpy = (a: V3, k: number, b: V3): V3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const himAt = (f: number): V3 => axpy(S0, 0.95, diveFU(f).U);
/* r20b (my check in the live page: r20a jumped from his face to 15 m in 4 f and landed in front of the noses: the spiky bundle
   filled the frame, him a speck behind it): an eased pull up to his front-right (13 m, 28 deg up, az 50), then one slow swing on to
   his right side (az 88, 12 deg up, 15 m) while it tips; the look sits between him and the noses so the tip-over reads */
const s9e = (f: number) => ss(f, DIVE.OUT, DIVE.OUT + 25);
const s9Pos = (f: number): V3 => { const e = s9e(f), w = ss(f, 1314, 1346), r = 1.66 + 7.34 * e + 1.2 * w + 0.03 * Math.max(0, f - 1346);
  const el = ((37 - 23 * e - 6 * w) * Math.PI) / 180, az = ((13 + 42 * e + 33 * w + 0.12 * Math.max(0, f - 1346)) * Math.PI) / 180; /* r20c: 9 m, 14 deg up: him against the limb, the bundle below him */
  return [S0[0] + r * Math.cos(el) * Math.sin(az), S0[1] + r * Math.sin(el), S0[2] - r * Math.cos(el) * Math.cos(az)]; };
const s9Look = (f: number): V3 => { const e = s9e(f), { F, U } = diveFU(f); return axpy(axpy(S0, 0.98 - 0.55 * e, U), 0.4 * e, F); }; /* r20i: him near the frame centre (he sat in the top-left corner) */
const s9Q = (f: number): V3 => { const { F, U } = diveFU(f), d = 8.5 - 2 * ss(f, 1356, 1380) - 0.04 * Math.max(0, f - 1376); return axpy(axpy(axpy(S0, d, F), 1.15, U), 0.6, SKY_X); }; /* r20g: nearly frontal like the x-ray lens (2 m to his right drew the seat back beside him, over his body) */ /* r20f: at his chest height in front of him, past the nose tips: 13 m left his face ~3 % of the frame, 4.5 m up drew the 3D seat back over his leaning card; the noses now dive at the lens under him */ /* r20d: 6 m off the bundle on his chest side (3.5 let the rocket bodies hide him) */ /* r20b: 14 -> 9 m (19 m left him TINY) */
/** r21 (PLAN_v5 I2): the dive lens, riding with the ride at his right-front 3/4 (sky-local, the ride's own axes: X side, U up, F ahead) */
/** r21b: the middle of his tumbling card (it rolls about its soles, so a lens on the soles let him swing to the frame edge) */
export const bodyC = (t: V3, p: V3, f: number): V3 => { const d = [t[0] - p[0], t[2] - p[2]], l = Math.hypot(d[0], d[1]) || 1, Rx = -d[1] / l, Rz = d[0] / l, r = rollFall(f);
  return [t[0] - Rx * Math.sin(r) * 0.85, t[1] + Math.cos(r) * 0.85, t[2] - Rz * Math.sin(r) * 0.85]; };
const diveLens = (f: number): V3 => { const { F, U } = diveFU(f), h = himAt(f), c = ss(f, 1350, 1400); return axpy(axpy(axpy(h, 3.1 - 0.7 * c, SKY_X), 0.35 + 0.2 * c, U), 2.7 + 0.5 * c, F); }; /* r21b: creeps round toward his front (no dead hold) */
const cam11 = take([
  { a: 1264, s: xrayCam }, // r21: from the x-ray framing a push to his face (1.32 m by "out"); x-ray fix: starts on 18's lens
  { a: DIVE.OUT, bl: 4, s: (f) => sh(W("sky", s9Pos(f)), W("sky", s9Look(f)), 50) },
  // r21 (PLAN_v5 I2, #336 #335): on "comes" the lens comes in to ride WITH the dive at his right front 3/4 (4.3 m, his lit side), the
  // ride steady in the frame, the cloud deck streaming up past: the nose-down dive and him (floating, then blasted) both read
  { a: 1326, s: (f) => { const k = ss(f, 1326, 1354), p = lerp3(s9Pos(f), diveLens(f), k); return sh(W("sky", p), W("sky", dirLook(p, s9Look(f), himAt(f), k)), 50); } },
  // I3 "the air smashing into him gets so hot": over his right shoulder onto the heating noses, then round to his front for the panic
  { a: 1386, bl: 26, s: (f) => { const { F, U } = diveFU(f), h = himAt(f), c = ss(f, 1388, 1440), C = axpy(h, -7.5, U) /* the bundle's middle (its axis ~7.5 m under his seat, he sits halfway along it) */, p = axpy(axpy(axpy(C, 19 + 2 * c, SKY_X), 7.0 + 1.0 * c, U), 3.5 - 0.5 * c, F); /* r22 (#345 "zoom out here to show the rockets properly"): ~20 m off the bundle's side: the whole bundle, its heating noses and him on top */ /* v1: his front 3/4 ~3.5 m, rising so the heating noses show below him */
    return sh(W("sky", p), W("sky", dirLook(p, h, axpy(axpy(C, 4.5, U), 1.0, F), ss(f, 1398, 1418))), 52); } }, /* r22: the look stays on him while the lens pulls out (at 1400 it swept across the tubes), then settles on the bundle's upper middle */ /* v2: his head no longer on the top edge */ /* r21e: him whole at the top (0.55 cut him at the edge) */ /* r21d: 7.7 m off his right front: him + the heating noses in one frame (behind his shoulder the cones filled the lens) */ /* r21c: behind his right shoulder, him in the foreground, the heating noses beyond him; a slow creep in (he looks down at them, panics) */
  // I4 "the rockets blow up": back off to ~13 m, the whole white-hot bundle; the burst on "blow" fills ~2/3 of the frame
  { a: 1440, bl: 16, s: (f) => { const { F, U } = diveFU(f), h = himAt(f), k = ss(f, 1440, 1462), C = pt(rideSkyM(B.BLOW[0]), 0, 6, 0), C0 = axpy(h, -7.5, U), p = axpy(axpy(axpy(C0, 21 + 4 * k, SKY_X), 8.0 + 2 * k, U), 3.0 - 1.0 * k, F); /* r22: carries on out from the wider heat shot (no push back in) */ /* v2: ~11 m (20 m left him a speck) */ /* r21d: ~28 m out: the whole bundle, the burst ~1/3 of the frame */
    return sh(W("sky", p), W("sky", dirLook(p, axpy(axpy(C0, 4.5, U), 1.0, F), C, 0.5 * k)), 52); } }, /* him + the burst both in frame */ /* r21c: straight out to his side + up (~16 m): the whole white-hot bundle, then the burst centred (the r21b path flew into the flung noses) */
  // J1 "Then he cartwheels out of the fireball": in front of him, backing away at his speed, the fireball + smoke behind him
  { a: 1464, bl: 14, s: (f) => { const t = tumbleAt(f), p: V3 = [t[0] + 2.9, t[1] + 0.7, t[2] - 4.2] /* v2: 5.2 m (7.5 left him a speck) */, c = lerp3(t, bodyC(t, p, f), ss(f, 1466, 1478)), x = 1 + 9 * ss(f, 1466, 1478); return sh(W("sky", p), W("sky", [p[0] + x * (c[0] - p[0]), p[1] + x * (c[1] - p[1]), p[2] + x * (c[2] - p[2])]), 52); } }, /* v2: on his body centre (the feet pivot let his head swing out of frame), 10x along the ray */ /* r21b: 7.5 m out, the look on his roll pivot along the ray: his body swings round the frame centre, the world streams */
]);
// ---- 12 farm: falling with him (the field rising), impact before "cabbage", then the crane up and back to the wide: him
// planted, the L3 crater beside him, the barrage balloons toward London; end 12 f after the last word
// S10 (PLAN_v2, ref Draw 16.9-20 faceplant, Cart 63.6-66.9 ending): ride beside his flaming tumble (the look rides the ray
// out: the world streams, he stays sharp), brake into a still high 3/4 over the rows as he drops past into them (the faceplant
// at IMPACT), a held beat on him planted legs-up, then the slow pull-back + rise north to London on the horizon on "London".
const LANDW = (v: V3) => W("farm", [LAND[0] + v[0], v[1], LAND[2] + v[2]]);
/** r21b (J2-J3): riding beside his fall, the lens eases to a stop ~4 m over the field as he nears it (a soft floor), so he drops
 *  past it into the rows on IMPACT and it looks down onto the hit */
/** r21b (J2-J3): riding beside his fall 6.9 m out (the look on his roll pivot, along the ray while he is high: the world streams);
 *  from 1566 the lens eases to a stop over the field (zero speed at 1600), he drops past it into the rows on IMPACT */
const FARM_STOP: V3 = [LAND[0] + 0.5, 2.1, LAND[2] + 6.6]; /* v2: closer: the slam reads */ /* v1: behind the farmer: he is in the foreground from the impact on */
const farmRide = (f: number): V3 => { const h = farmFall(Math.min(f, IMPACT)), k = ss(f, 1582, 1602); /* r21d: rides with him to ~40 m, then brakes (he stayed a speck when it braked at 1566) */ return lerp3([h[0] + 2.4, h[1] + 0.9, h[2] + 3.9], FARM_STOP, k); }; /* v2: 4.7 m beside him */
const cam12 = take([
  { a: 1530, s: (f) => { const hs = (g: number) => farmFall(Math.min(g, IMPACT)), p = farmRide(f), h: V3 = [0, 1, 2].map((k) => (hs(f - 2)[k] + hs(f - 1)[k] + hs(f)[k] + hs(f + 1)[k] + hs(f + 2)[k]) / 5) as V3 /* r21c: on him all the way down (5 f mean: the face-plant's dead stop no longer pops the lens) */;
    const c = f < IMPACT ? lerp3(bodyC(h, p, f), h, ss(f, IMPACT - 10, IMPACT)) : h; return sh(W("farm", p), W("farm", [p[0] + 10 * (c[0] - p[0]), p[1] + 10 * (c[1] - p[1]), p[2] + 10 * (c[2] - p[2])]), 52); } }, /* v2: on his body centre while he cartwheels */ /* the look 10x out on the same ray (same picture; camcheck reads the far point) */
  // down to a ground lens: the farmer big in the right foreground facing the lens, Hitler planted legs-up behind him on the left
  { a: 1606, bl: 18, s: (f) => sh(LANDW([1.6 + 0.004 * (f - 1606), 0.95, 7.8 + 0.01 * (f - 1606)]), LANDW([1.1, 0.95, 1.8]), 52) },
  // "just outside London": a pull back + rise with a zoom onto the northern horizon: London's skyline behind them on "London" (1643)
  { a: 1630, bl: 18, s: (f) => { const k = ss(f, 1630, 1664); return sh(LANDW([1.7 - 0.4 * k, 0.95 + 1.2 * k, 8.1 + 3.0 * k]), LANDW([0.9 - 0.3 * k, 0.95 + 0.3 * k, 1.8 - 42 * k]), 52 - 12 * k); } }, /* v1: a shorter pull back: Hitler stays readable */
]);


export const CAMS: Record<number, Key[]> = {
  1: one(cam1, 0), 2: one(camS2, 131), 20: one(cam20, S2.GROUND), 4: one(cam4, S2.END), 24: one(cam24, 304), 5: one(cam5, S3.FARM), 6: one(cam6, S4.A), 16: one(cam16, 482), 21: one(cam21, 532), 22: one(cam22, 560), 7: one(cam7, 620),
  8: one(cam8, 826), 9: one(cam9, 946), 10: one(cam10, 1006), 17: one(cam17, 1180), 18: one(cam18, 1222), 11: one(cam11, 1268), 12: one(cam12, 1530),
};
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const WHIPS: [number, number][] = []; // r18 (#306): the 10 -> 19 whip removed
/** impact kicks [time s, gain]: the flare's hit, the farm impact, ignition, the blow-up, the face-plant */
/** #266: the street lens shakes on the lead stick's hits (they walk toward it, so later = nearer = harder) */
const STREET_KICKS: [number, number][] = BOMBS.filter((b) => b.plane === 0 && b.hit > S2.GROUND).filter((_, i) => i % 2 === 0).map((b, i) => [b.hit / FPS, 1 + 0.25 * i]);
export const KICKS: [number, number][] = [...STREET_KICKS, [(LIFT + 1) / FPS, 4], [B.FARMS / FPS, 4], [S3.BURST / FPS, 2] /* r21: the burst shakes the ground lens */, [894 / FPS, 2], [901 / FPS, 3], [B.BLOW[0] / FPS, 4], [IMPACT / FPS, 4]];
export const YAW: Record<number, number> = {};
/** forward-flight streaks: the flight to the roof (7), onto him through the binoculars (8), up to him (9) */
export const FLY_WIN: Record<number, [number, number, number]> = { 7: [552, 586, 1], 9: [936, 966, 1] };
export const DOF: Dof[] = SHOTS.map((s) => ({ id: s.id, f: s.a, cInf: [1, 20].includes(s.id) /* r22 (#342 #346): no lens blur on 8 (launch) or 11 (the dive + blast) */ /* r18 (#304 #305): no blur on the roof takes 7 + 10 (Churchill went soft) */ ? 1.5 : 0 /* #274: no background blur in S4 */, ...(s.id === 1 ? { focus: (f: number) => (f >= 80 ? chaseFocus(f) : cam1(f).look) } : {}) }));
export const FOREGROUND: Fg[] = [];
const TL0 = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF, xfade: 8 });
/** r22 (#342 #343): the launch ride + let-go keep the look ON him while he moves ~10 m/f; the engine's blur reads the subject's own
 *  travel as a camera sweep and smeared the whole frame (903-920), so the short switches it off on those frames */
/** s7 (#349-style: no dissolve inside one place): take 2 -> 20 (the same city, the same moment) is a straight cut at S2.GROUND */
const CUT_AT: Record<number, number> = { 20: S2.GROUND };
const layersAt = (f: number) => { const L = TL0.layersAt(f); if (L.length < 2 || CUT_AT[L[1].id] === undefined) return L; return [{ id: f < CUT_AT[L[1].id] ? L[0].id : L[1].id, alpha: 1 }]; };
const XFADE = Object.fromEntries(Object.entries(TL0.XFADE).filter(([id]) => CUT_AT[Number(id)] === undefined)); /* tools (plan_check) read the joins here */
export const TL = { ...TL0, XFADE, layersAt, motionBlur: (f: number): [number, number] => (f >= 880 && f < 950 ? [0, 0] : TL0.motionBlur(f)) };
export const { shotOf, camAt } = TL;
void THREE; void cam8OLD; void cam23OLD; void s9Q; void rideP; void outPath; void LOOK_WIN; void CRATER; void fired1; void rideY; void HIT_CITY;
