// Hitler vs the Ghost Army: the timeline, BLOCKOUT of out/ghost/PLAN_v4.md (2026-11-15), timed to the user's VO
// (public/ghost/words.json, 53.37 s; the music is in the VO). The whole plan is MINE, for the user's verdict in VideoHub live.
// v4 = v3's camera devices that stay ON a person (measured vs Edison / Pudding: scripts/camstats.py): lens 2-5 m from the
// hero, slower moves, short flights only where the story jumps across the river.
// Positions in metres, y up; the river runs along +x, the German bank is z > 0 (Hitler's bush at 0, 11), the American
// meadow z < -RIVER_W. One continuous take per place/time; whips: C -> the dolly zoom (1004), D -> the café (1266).
import { FPS, V3, smooth } from "../../engine/math";
import { timeline, knotPath, Key, ShotDef, Dof, Shot, blendS, onSph, sphOf } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { hAt, WATER_Y, CROSS_X, heroBarrel } from "./set";
import { BEAT, GUNS, HERO_GUN, gunYaw, boatAt, CRATE, CRATE_H, HERO_A, HERO_B_FLAT, CAFE, tankAt, PA, runA, runF, DIVE } from "./props";
export { FPS };
export type { V3 };

/** VO beats (frames), from words.json */
export const B = {
  AMERICAN: 69, POP: 72, OUT: 146, RUN_END: 204, YELL: [226, 279], CAP: [238, 256], LAUGH: 296, JAB: [328, 396], HALF: 343,
  OTHER: [398, 440], SNAP: 416,
  SPY_RUN: [468, 512], SPY_SAY: [526, 603], SWIG: [526, 542], SHOCK_B: 588,
  ZIP: 748, STEP: [730, 745], CLIMB: [756, 766], RAISE: [772, 786], CROUCH: 838, DIVE: [858, 880], SIR: [914, 1002], THOSE: 950,
  FREEZE: 1012, SEE: 1068, GHOST: 1146, PARKED: 1211, ACTORS: [1268, 1347], CLINK: 1290, WINK: 1318,
  RING: 1472, HEARS: 1484, SHOCK: 1528, DIVE_F: [1543, 1572],
} as const;
export const TOTAL = 1610; // last word ends 53.24 s (1597 f) + 12 f tail (CORE)

/** v7 (#43): ONE world sun for every day shot, so the sky photo (turned to the sun) is the same at frame 0 and the last frame */
const SUNW: V3 = [0.5, 0.68, 0.53];
export const SHOTS: ShotDef[] = [
  // v10 (#70 "the lighting is not the same to be used as a loop"): the engine aims each shot's light haze from the shot's MEAN view
  // direction, so both loop ends are their own bush-only shots (1 = the hook, 15 = the return) with the same view = the same light;
  // each split shares its take's camera keys (the 7 f dissolve only blends the haze)
  { id: 1, a: 0, b: 46, light: "day", place: "bush", sunW: SUNW },                     // A1: the Edison hook on the bush (zoom in)
  { id: 16, a: 46, b: 140, light: "day", place: "bush", sunW: SUNW },                  // A1b: the aerial over the river to the tanks
  { id: 2, a: 140, b: 398, light: "day", place: "bush", sunW: SUNW },                  // A2 (v7, user #23: dissolve in): the run, the yell, the laugh, his army
  { id: 13, a: 398, b: 442, light: "day", place: "bush", sunW: SUNW },                 // A3 (v10 #54): "Then move the other half too": him talking
  // v10 (#55 "That night: an aerial view and a day-to-night transition, then down to the spy"): the SAME aerial lens by day (14)
  // dissolving into it at night (3), then down onto the café door as the spy bursts out
  { id: 14, a: 442, b: 458, light: "day", place: "cafe", sunW: SUNW },               // B0 (v10): "That night": the aerial by day
  { id: 3, a: 458, b: 505, light: "night", place: "cafe", css: "saturate(1.1) brightness(0.84) contrast(1.06)" },                // B1: the same aerial at night, down to the café, the spy bursts out
  { id: 9, a: 505, b: 606, light: "nightin", place: "bush" },              // B2 (v10 #56): his CABIN at night: the spy bursts in, the thought bubble
  { id: 4, a: 606, b: 952, light: "golden", place: "bush", sunEl: 16 },    // C: the rifle line, the zip, the dive
  { id: 12, a: 952, b: 1004, light: "golden", place: "bush", sunEl: 16 },  // C4 (v9, dissolve in): "Those tanks": the flight to the bird on the barrel
  { id: 11, a: 1004, b: 1068, light: "golden", place: "bush", sunEl: 16 }, // C5 (whip in): the freeze, the dolly zoom
  { id: 5, a: 1068, b: 1165, light: "day", place: "hq", sunW: SUNW },     // D1 (v7, #35): the American HQ, the skull-masked Ghost Army marching out
  { id: 8, a: 1165, b: 1268, light: "day", place: "meadow", sunW: SUNW }, // D2-D3: pumping it up, carrying it into its slot
  { id: 10, a: 1268, b: 1352, light: "day", place: "cafe", sunW: SUNW },  // D4 (#39): the actors at the bar
  { id: 6, a: 1352, b: 1472, light: "day", place: "crossing", sunW: SUNW }, // E (#40): the real crossing
  { id: 7, a: 1472, b: 1596, light: "day", place: "bush", sunW: SUNW },   // F (#41-43): the phone at his table, the dash back
  { id: 15, a: 1596, b: TOTAL, light: "day", place: "bush", sunW: SUNW }, // F end (v10 #70): back on the bush = frame 0, frame 0's light
];
const gy = (x: number, z: number) => Math.max(hAt(x, z), WATER_Y);
const g = (x: number, z: number, up: number): V3 => [x, gy(x, z) + up, z];
const K = (f: number, pos: V3, look: V3, fov = 52) => ({ f, pos, look, fov });
/** one take built from timed pieces: each piece owns its frames; `blend` frames ease from the previous piece into it */
type Piece = { a: number; s: (f: number) => Shot; blend?: number };
const take = (P: Piece[]) => (f: number): Shot => {
  let i = 0; while (i < P.length - 1 && f >= P[i + 1].a) i++;
  const p = P[i], bl = p.blend ?? 0;
  if (i > 0 && bl && f < p.a + bl) return blendS(P[i - 1].s(f), p.s(f), smooth((f - p.a) / bl));
  return p.s(f);
};
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const L = (a: number, b: number, k: number) => a + (b - a) * k;
/** a look point d metres out on the line from p to a far target (same view; a near look point never swings the spline) */
const nearOn = (p: V3, far: V3, d: number): V3 => { const v: V3 = [far[0] - p[0], far[1] - p[1], far[2] - p[2]], l = Math.hypot(...v); return [p[0] + (v[0] / l) * d, p[1] + (v[1] / l) * d, p[2] + (v[2] / l) * d]; };

/** the cabin floor (dressing.ts dressCabin) */
export const CABY = Math.max(hAt(57.5, 25), hAt(62.5, 25), hAt(57.5, 29), hAt(62.5, 29)) + 0.06;
const Y0 = gy(0, 12.6), YC = gy(...CRATE) + CRATE_H, YA = gy(...HERO_A), YF = gy(-1.5, -64.4);
/** frame 0 = the loop's last frame. v8 (user #44 "just a zoom in, no zoom out"): the bush by the river, him in it (wide),
 *  then one move IN to waist-up as the halves part */
const OPEN = K(0, g(1.5, 19.4, 2.2), [0, Y0 + 1.05, 12.5], 52);

// ---- C: a point in the hero gun's own frame (x right of the barrel, z back along it), world space
const gunPt = (f: number, lx: number, ly: number, lz: number): V3 => {
  const [gx, gz] = GUNS[HERO_GUN], th = gunYaw(HERO_GUN, f), c = Math.cos(th), s = Math.sin(th);
  return [gx + lx * c + lz * s, hAt(gx, gz) + ly, gz - lx * s + lz * c];
};
/** C5: where the two stand up again after the fall, staring at the far bank (v13: the soldier a step behind him, so the
 *  over-the-shoulder opening and the front 3/4 both keep them apart) */
export const H11: [number, number] = [3.0, 13.3];
/** E: the lens on the lead tank's deck, framed on the GI riding its turret (waist-up, 2 m), the column behind him */
const LEAD: [number, number, number] = [CROSS_X, -45, -Math.PI / 2];
const leadAt = (f: number) => { let y = 0; for (let d = -4; d <= 4; d++) y += tankAt(12, LEAD, f + d)[1] / 9; const [x, , z] = tankAt(12, LEAD, f); return [x, y, z] as V3; }; // y smoothed over the ramp -> bridge step
const rideTank = (f: number): Shot => { const [x, y, z] = leadAt(f), a = 0.18 * Math.sin((f - 1352) / 50); return { pos: [x + 4.6 * Math.sin(0.4 + a), y + 3.9, z + 2.2 + 4.6 * Math.cos(0.4 + a)], look: [x, y + 3.0, z + 2.2], fov: 52 }; }; // the GI rides the front deck, the turret behind him // 5 m back + a longer lens: the GI stays waist-up, the ground slides slower
/** E (v14 #95): the GI's seat on the lead tank, off its centre [dx, dy, dz]: the lens-side (+x) track guard beside the turret,
 *  outside the hull (scan 7.45 x 3.25 x 3.71 m), so no card crosses a mesh (it goes to Blender as is) */
export const TURRET_GI: V3 = [1.95, 1.12, 0.7]; // dx, the guard top (his hip), dz
/** E (v10 #66): from the bird's-eye down onto the GI on the lead tank (waist-up, ~3.7 m) by 1460 */
const toTurret = (f: number): Shot => { const [x, y, z] = leadAt(f), k = smooth((f - 1420) / 40), A0: V3 = [CROSS_X + 24, WATER_Y + 15, -21], A1: V3 = [CROSS_X - 22, WATER_Y, -24];
  const [gx, gy0, gz] = TURRET_GI;
  return { pos: [L(A0[0], x + gx + 3.0, k), L(A0[1], y + gy0 + 1.5, k), L(A0[2], z + gz + 1.7, k)], /* v15: ~50 deg off his facing: the seated pose reads (front-on the thighs foreshorten) */ look: [L(A1[0], x + gx * 0.75, k), L(A1[1], y + gy0 + 0.75, k), L(A1[2], z + gz, k)], fov: 52 }; };
/** E (v9): low beside the pontoon, AHEAD of the lead tank and backing away (9 -> 6 m off its nose): it stays big */
const aheadLead = (f: number): Shot => { const [x, y, z] = leadAt(f), k = smooth((f - 1346) / 62), d = L(9, 6, k), s = L(4.2, 3.4, k);
  return { pos: [x + s, Math.max(y + 1.5, WATER_Y + 1.1), z + d], look: [x + 0.3, y + 1.5, z], fov: 52 }; };
/** F (v9): the dash back to the bush, the lens low behind his shoulder (~2.7 m), so he stays big (was a tiny side run) */
const chaseF = (f: number): Shot => { const [x, z] = runF(f).at, k = smooth((f - 1543) / 35), p = g(L(-6.9, -6.4, k), L(14.9, 14.2, k), L(1.55, 2.0, k)); // ~4 m off: the pan stays under 130 px/f
  return { pos: p, look: [x, gy(x, z) + 1.05, z], fov: 52 }; }; // beside the route (never on it), panning with him into the bush
/** B: the lens skims the water beside the rowboat, 2.4 m from the spy, the café's lit windows behind him */
const rideBoat = (f: number): Shot => { const [x, y, z] = boatAt(f); return { pos: [x - 1.4, Math.max(y + 1.15, hAt(x - 1.4, z + 2.3) + 0.45), z + 2.3], look: [x + 0.05, y + 1.3, z - 0.2], fov: 52 }; };
const nestAt = (f: number): V3 => { const [x, y, z] = heroBarrel(f); return [x, y + 0.3, z]; };
/** A2 (#24): the hop-run, whole body, a lens that keeps changing angle round him
 *  (never locked to him at one offset) */
const runCam = (f: number): Shot => {
  // v10: his FRONT 3/4 the whole hop-run (v7's world swing showed his back on this route, sheet 184-200), backing away
  const { p } = runA(f), k1 = smooth((f - 156) / 30), a = ((75 + 20 * k1) * Math.PI) / 180, r = 3.7, y = gy(p[0], p[1]);
  return { pos: [p[0] + Math.cos(a) * r, y + 1.0, p[1] + Math.sin(a) * r], look: [p[0], y + 1.05, p[1]], fov: 52 };
};
/** v8 (#46): the desk two-shot: Hitler at the desk front, the general behind it, the lens over the general's shoulder, both 3/4 */
const DESK_M: V3 = [-5.3, gy(-5.3, 18.6) + 1.2, 18.6];
const deskOrb = (aDeg: number, r: number, up: number, look: V3 = DESK_M) => { const a = (aDeg * Math.PI) / 180; return { pos: [DESK_M[0] + Math.cos(a) * r, gy(DESK_M[0] + Math.cos(a) * r, DESK_M[2] + Math.sin(a) * r) + up, DESK_M[2] + Math.sin(a) * r] as V3, look }; };
/** the bush's front halves: closed, parting as the hook's lens moves in (22-40), open through A; closed again from B */
export const bushOpen = (id: number, f: number) => (id === 1 || id === 16 || id === 2 || id === 13 ? smooth((f - 4) / 20) : 0); // F: closed (he runs round them), = frame 0
/** v10 (#59): his bush fades away while he zips up (we see him do it, in place) and back once he is up on the crate */
export const bushFade = (id: number, f: number) => (id === 4 ? 1 - smooth((f - 728) / 32) : id === 12 || id === 11 ? 0 : 1); // v11 (#79 #80): the front halves only, a slow ease, and they stay gone (no fade back = no teleport)
/** his army (crowd.ts): on the meadow for "half of Germany"; v10 (#58): behind the gun line all through C too */
export const armyShown = (id: number, f: number) => (id === 2 && f >= 280) || id === 4 || id === 12;
/** C5 (v14 #96): one orbit round Hitler (H11). The angle, radius, height, lens and look all ride ONE smootherstep 1004 -> 1064
 *  (slow start = the far bank reads over his shoulder, a single speed peak, a soft landing on his squint), then a slow creep on.
 *  The look stays ON him, turned up to 4.5 deg toward the far bank while it is in view (him in the near third, the bank
 *  beside him), easing to dead-centre on his squint: he never leaves the frame. */
const squintOrbit = (f: number): Shot => {
  const u = Math.min(1, Math.max(0, (f - 1004) / 60)), k = u * u * u * (u * (u * 6 - 15) + 10), drift = Math.max(0, f - 1064) / 60;
  const c: V3 = [H11[0], Y0 + 1.33, H11[1]], a = (76 + (-9 - 76) * k - 4 * drift) * (Math.PI / 180), r = L(6.8, 4.6, k) - 0.25 * drift;
  const px = c[0] + Math.cos(a) * r, pz = c[2] + Math.sin(a) * r, pos: V3 = [px, gy(px, pz) + L(2.55, 1.85, k), pz];
  const dx = c[0] - px, dz = c[2] - pz, him = Math.atan2(dx, dz), bank = Math.atan2(-7.2 - px, -56.3 - pz);
  let d = bank - him; d = Math.atan2(Math.sin(d), Math.cos(d));
  const yaw = him + Math.max(-0.0785, Math.min(0.0785, d)) * (1 - k), h = Math.hypot(dx, dz);
  return { pos, look: [px + Math.sin(yaw) * h, c[1] + 1.1 * (1 - k), pz + Math.cos(yaw) * h], fov: L(30, 46, k) }; // aimed high at first: his head low in frame, the bank above it (as v13)
};
/** a knotPath built on first use (its keys read the tank scan's size, loaded after this module) */
const lazy = (mk: () => (f: number) => Shot) => { let fn: ((f: number) => Shot) | null = null; return (f: number) => (fn ??= mk())(f); };

export const CAMS: Record<number, Key[]> = {
  // ---- A1 (PLAN_v7, user #21 + #22): the Edison hook (waist-up -> ZOOM OUT back + up -> MOVE IN while the bush's two front
  // halves step aside), then on "river" a crane up over the river and across it, landing low on the tank army rolling up
  1: [{ f: 0, s: knotPath([
    { ...OPEN, f: -8, pos: g(1.6, 19.7, 2.25) },
    OPEN,                                                           // the bush by the river, him gooning in it
    K(30, g(0.55, 15.4, 1.42), [0, Y0 + 1.24, 12.6], 50),           // ONE move in to waist-up on "bush" (31); the halves part 4-24
    K(44, g(0.5, 15.25, 1.43), [0, Y0 + 1.25, 12.6], 50),
    // (look keys move at a steady rate: knotPath's tangents overshoot a look that jumps far, v8 frame 40 looked back at the desk)
    K(52, g(0.6, 15.6, 2.0), [0.1, Y0 + 1.0, 9.5], 50),             // "river" (47): crane up behind him...
    K(62, [1.0, Y0 + 3.6, 17.0], [0.6, Y0, 0], 50),                 // ...the river opening up past him
    K(78, [2.0, Y0 + 3.0, -4], [3, 1.0, -45], 52),                  // v9 (verifier 12): low + fast over the water, the far bank big on "American" (69)
    K(94, [4.0, 3.0, -26], [5, 1.2, -62], 52),                      // the whole tank army rolling down on "tank army" (84-94)
    K(116, [11.5, 3.8, -40], [7, 1.0, -60], 52),                    // "rolls up": dropping toward them
    K(130, [14.4, gy(14.4, -48.6) + 1.9, -48.6], [7, gy(7, -58) + 1.5, -58], 52), // low between two lanes as they stop on "bank" (130)
    K(146, [14.2, gy(14.2, -48.3) + 1.85, -48.3], [7, gy(7, -58) + 1.5, -58], 52),
  ]) }],
  // ---- A2 (user #23 dissolve in; #24 a camera that keeps changing angle; #25 depth staging, never squared to the lens)
  2: [{ f: 140, s: take([
    { a: 140, s: knotPath([                                        // (#45) low behind him: he peeks over the bush at the tanks across the river
      K(134, g(4.3, 15.5, 1.3), [1.6, Y0 + 1.0, 9], 50),
      K(156, g(3.5, 16.2, 1.25), [2.2, Y0 + 1.15, 12.9], 50),       //    ...he turns round to the lens and bursts out at it
    ]) },
    { a: 156, blend: 8, s: runCam },                               // v10 (#51): v7's run lens back: across his front, backing away, rising
    { a: 198, blend: 18, s: knotPath([                             // v10 (#51): v7's depth two-shot from the meadow side, him AT the desk now
      K(198, runCam(198).pos, runCam(198).look, 52),
      K(210, g(0.0, 19.2, 1.45), [-4.5, gy(-4.5, 18.2) + 1.3, 18.2], 52),     // v13 (#92): round his EAST side, >= 2.4 m off his face (v12 passed 2.2 m)
      K(222, g(-3.2, 14.6, 1.45), [-4.85, gy(-4.85, 18.6) + 1.25, 18.6], 50),   // v12: Hitler, the desk + the general ~13 deg apart (no one hidden)   //    the slam (214) + the yell: Hitler near, the general deeper
      K(272, g(-3.0, 14.9, 1.42), [-4.9, gy(-4.9, 18.65) + 1.28, 18.65], 50),  //    a slow arc out (kick on "BUSH")
      K(300, g(-4.3, 15.5, 1.45), [-5.6, gy(-5.65, 19.45) + 1.4, 19.42], 46), //    the laugh: round onto the general
      K(328, g(-4.7, 15.9, 1.45), [-5.62, gy(-5.65, 19.45) + 1.42, 19.44], 44), // (#53) "but sir": pushing in + arcing on HIM
      K(343, g(-5.0, 16.4, 1.5), [-5.64, gy(-5.65, 19.45) + 1.44, 19.44], 40),
    ]) },
    { a: 343, blend: 6, s: knotPath([                              // "half of Germany": v7's crane up + back over them, his army beyond
      K(343, g(-5.0, 16.4, 1.5), [-5.64, gy(-5.65, 19.45) + 1.44, 19.44], 40),
      K(360, g(-3.6, 15.8, 4.2), [-10, gy(-10, 25) + 1.0, 25], 46),            // v12: an in-between key (the pan up off the general whipped at 198 px/f)
      K(374, [1.0, Y0 + 11, 12.5], [-30, gy(-30, 40) + 0.5, 40], 52),     // v10: high over the command tent (it filled the frame), the whole army beyond
      K(386, [3.0, Y0 + 15, 8.0], [-34, gy(-34, 44) + 0.5, 44], 52),
      K(402, [3.1, Y0 + 15.2, 7.8], [-35, gy(-35, 45) + 0.5, 45], 52),
    ]) },
  ]) }],
  // ---- A3 (v10 #54): "Then move the other half too": a steady medium shot of HIM talking (the refs' dialogue shot), a slow push
  // v13 (#92: the general's head sat right behind Hitler's, 4 deg apart): the slam lens's side (south), so the two stand ~12 deg
  // apart (CORE 4: 11-14 deg), Hitler the near speaker 3/4 to the lens, the general deeper beside the broken desk; a slow push
  13: [{ f: 390, s: knotPath([
    K(390, g(-3.0, 14.3, 1.45), [-4.75, gy(-4.75, 18.8) + 1.38, 18.8], 46),
    K(446, g(-3.1, 14.7, 1.45), [-4.75, gy(-4.75, 18.8) + 1.4, 18.8], 44),
  ]) }],
  // ---- B1 (#32): a slow push on the lit café front (the generals toasting in its window), the spy bursts out of the door at
  // "runs" and the lens backs away ahead of him (front 3/4, whole body)
  3: [{ f: 436, s: knotPath([                                     // v10 (#55): high over the river by day -> (dissolve) the same at night -> down to the café door
    K(436, [CAFE[0] + 9, gy(...CAFE) + 26, CAFE[1] + 34], [CAFE[0] - 2, gy(...CAFE) + 7, CAFE[1] - 4], 52), // v13 r2: the café low in frame, clear of the heads it dissolves over
    K(458, [CAFE[0] + 5, gy(...CAFE) + 17, CAFE[1] + 25], [CAFE[0], gy(...CAFE) + 0.5, CAFE[1] - 1], 52),
    K(486, g(CAFE[0] - 2.3, CAFE[1] + 13.5, 1.9), [CAFE[0] + 0.4, gy(...CAFE) + 1.3, CAFE[1] + 5.4], 52), //    landing as the spy bursts out (468), the lit sign over him
    K(512, g(CAFE[0] - 2.2, CAFE[1] + 13.8, 1.65), [CAFE[0] + 0.9, gy(...CAFE) + 1.2, CAFE[1] + 8.4], 52),
  ]) }],
  // ---- B2 (v10 #56 #57): inside his cabin at night: the lens in the back corner, the door beyond him; the spy bursts in, runs up,
  // tells him; a slow push in on the pair, rising for the thought bubble over his head on "attack your bush tomorrow"
  9: [{ f: 498, s: knotPath([
    K(498, [57.85, CABY + 1.55, 28.6], [61.2, CABY + 1.2, 25.4], 56),     // the door beyond him: the spy bursts in
    K(528, [57.9, CABY + 1.52, 28.6], [61.2, CABY + 1.3, 26.6], 54),
    K(562, [58.15, CABY + 1.5, 28.55], [61.0, CABY + 1.35, 26.7], 52),
    K(592, [58.35, CABY + 1.6, 28.5], [60.8, CABY + 1.6, 26.7], 50),      //    up a little for the thought bubble over his head
    K(612, [58.4, CABY + 1.62, 28.48], [60.8, CABY + 1.62, 26.7], 50),
  ]) }],
  // ---- C (v11, user #77 #80-#83 + "no weird camera moves, they go to Blender as they are"): ONE continuous spline, no cuts.
  // C1: the rifle line from the water in 3/4 (the barrels read in profile), tracking east along the ranks; in round the east side
  // of the bush onto him gooning; C2: the zip (the front halves fade), round to his front as he walks to the crate; the low hero
  // angle (the battery lifting its barrels behind him); C3: the soldier sprints in from deep behind-left, LEAPS onto the fist,
  // both topple off the crate; the lens trucks right with the fall onto a new, lower angle on the heap for "Sir! Stop!"
  4: [{ f: 600, s: knotPath([
    K(592, [-24.0, WATER_Y + 2.3, 2.4], [-16.0, gy(-16.0, 7.4) + 1.1, 7.4], 52),
    K(650, [-13.0, WATER_Y + 2.35, 2.6], [-6.6, gy(-6.6, 7.6) + 1.15, 7.6], 52),   //    along the ranks through "every German gun points across"
    K(674, [-2.0, WATER_Y + 1.9, 3.2], [1.0, Y0 + 1.0, 11.0], 52),               //    out along the shore (clear of the ranks + the bush)...
    K(694, [5.4, Y0 + 2.0, 10.4], [0.3, Y0 + 1.15, 12.7], 52),                   //    ...up the bank to the EAST side of his bush (never his back)
    K(706, [4.6, Y0 + 1.9, 13.4], [0.3, Y0 + 1.2, 12.8], 52),
    K(718, g(1.4, 16.6, 1.62), [0, Y0 + 1.25, 12.6], 50),                        //    ...behind it onto him gooning ("Hitler goons", 689)
    K(734, g(1.95, 16.4, 1.55), [0.1, Y0 + 1.2, 12.7], 50),
    K(754, g(2.4, 16.6, 1.4), [0.4, Y0 + 1.05, 12.9], 52),                       // C2 "zips up" (the front halves fade)
    K(772, g(4.6, 15.4, 1.15), [1.4, Y0 + 1.0, 13.3], 52),                       //    round his east side as he walks to the crate
    K(790, g(4.8, 10.9, 0.8), [2.0, YC + 1.1, 13.6], 52),                        //    to his front as he steps up + punches the fist up
    K(808, g(3.5, 9.0, 0.6), [2.2, YC + 1.2, 13.7], 52),                         //    the low hero angle: the battery behind him lifts its barrels
    K(820, g(3.25, 8.7, 0.6), [2.5, YC + 1.05, 13.95], 52),                      //    "Suddenly": (v12 #88) the lens trucks TOWARD the soldier...
    K(846, g(4.6, 11.4, 0.95), [4.35, gy(4.35, 18.4) + 1.05, 18.4], 50),         //    ...in on him (the shock, the crouch, the first strides), a small pan
    K(866, g(3.6, 9.6, 0.75), [2.35, YC + 1.0, 14.1], 52),                       //    ...and comes back with his sprint onto the crate
    K(878, g(3.35, 8.65, 0.6), [2.65, YC + 1.0, 13.9], 52),                      //    the catch
    // v13 (user: "the direction of fall isn't matching"): the dive carries him over to screen-RIGHT (west), so the lens stays put
    // and pans right with the fall onto the heap, rising a little (it used to truck east, the old fall side)
    K(900, g(3.1, 8.8, 0.9), [1.2, gy(1.2, 13.75) + 0.8, 13.75], 54),
    K(924, g(2.95, 8.9, 1.45), [0.75, gy(0.75, 14.0) + 1.0, 14.0], 56)  /* wider, not a pan: panning right brought the big bush in */,
    K(964, g(2.9, 9.1, 1.5), [0.75, gy(0.75, 14.1) + 1.05, 14.1], 54),      //    a creep in through "Sir! Stop!"
  ]) }],
  // ---- C4 (v11 #84 "too zoomed in, the bird can't be read; just a dissolve and the tanks with a smooth move"): from over the water
  // near the far bank, a slow truck past hero A (the bird nesting on its barrel, in profile) and the rows behind it
  // v13 (#93 "framing issue": the hull filled half the frame, cut by the left edge): back to ~14 m off and wider, the WHOLE
  // tank (hull, barrel tip, the bird on it) centred, the rows behind it; the same slow truck right
  12: [{ f: 944, s: lazy(() => knotPath([
    K(944, [-9.8, WATER_Y + 1.4, -43.6], [-1.6, YA + 1.9, -56.4], 50),  // low over the water, looking UP at the bank: the whole tank + the bird on the sky
    K(1010, [-7.4, WATER_Y + 1.4, -45.0], [-1.5, YA + 1.9, -56.4], 47), // v13 r2: a slow push in (it read static), the look on the hull's middle
  ])) }],
  // v13 (#94 "squinting at the other bank but where is the bank?"): open over their shoulders on what they stare at (the far bank,
  // the tank army across the water), then one crane round their east side to the front 3/4 for the squinting faces
  // v14 (#96 "laggy and not smooth"; verifier: a 30 f dead creep then a 90 deg orbit in 30 f = stop-start): ONE eased orbit
  // round him from the whip's landing to the end: over his shoulder on the far bank -> round his east side -> his squint (3/4)
  11: [{ f: 996, s: squintOrbit }],
  // ---- D1 (#35): high over the HQ, down to the generals sending them off, round onto the skull-masked column marching past
  5: [{ f: 1062, s: knotPath([
    K(1062, g(13.5, -122.5, 5.2), [5, gy(5, -139) + 1.0, -139], 50),
    K(1100, g(6.8, -131.6, 1.7), [2.6, gy(2.6, -136.9) + 1.45, -136.9], 50),            // v11 (#86): closer, the generals read
    K(1124, g(7.2, -131.2, 1.75), [2.7, gy(2.7, -136.9) + 1.45, -136.9], 50),
    K(1152, g(11.0, -121.6, 2.5), [12.2, gy(12.2, -127) + 1.3, -127], 52),   // v11: one calm move round the column's head (was a 260 px/f whip)...
    K(1168, g(14.5, -118.8, 2.2), [12.8, gy(12.8, -127) + 1.35, -127], 52),  // ...to AHEAD of it: the skull masks march at the lens
    K(1176, g(14.8, -118.4, 1.9), [12.8, gy(12.8, -126.5) + 1.4, -126.5], 50),
  ]) }],
  // ---- D2-D3 (#36-38): low 3/4 on the pumper, the tank swelling behind him; rising + back as four of them jog it into its slot;
  // up over the row looking across the water at Hitler's bush on "Hitler's bush"
  8: [{ f: 1160, s: knotPath([
    K(1160, g(6.6, -54.6, 1.3), [4.9, gy(4.9, -61.0) + 1.1, -61.0], 54),    // v9: from the sun side (north-east): the hull lit, the pumper 3/4
    K(1196, g(9.5, -54.5, 1.6), [5.0, gy(5.0, -61.0) + 1.25, -61.0], 54),
    // v9 (verifier 2): out round the tank's lit EAST side ~10 m off (in 9:16 a 6 m hull needs that to fit; closer it filled the
    // frame), then behind the slot: up over the row onto Hitler's bush across the water on "Hitler's bush" (1247-1258)
    K(1212, g(14.0, -57.0, 2.4), [7, gy(7, -61) + 1.6, -61], 52),
    K(1226, g(16.5, -62.5, 3.0), [7, gy(7, -60.5) + 1.7, -60.5], 52),
    K(1238, g(18.0, -64.5, 3.6), [7, gy(7, -59) + 1.7, -59], 52),         // v9: 3.5 m clear of the row-1 tank at (13, -68)
    K(1248, g(12.5, -64.2, 5.2), [5, gy(5, -40) + 2.2, -40], 52),          //    up over the row (tanks ~3 m tall)...
    K(1258, g(7.8, -64.0, 5.6), [2.5, 0.8, -2], 52),                       //    ...behind the hero slot (tank centred), across the water at his bush
    K(1272, g(7.6, -63.8, 5.7), [2.0, 0.8, 0], 52),
  ]) }],
  // ---- D4: inside the café, a slow arc on the two at the bar
  10: [{ f: 1262, s: knotPath([
    // v8 (verifier 10: an 80 f dead hold): an arc across the bar, left -> front, pushing in on "actors" (1301) for the wink (1318)
    K(1262, [CAFE[0] - 2.4, gy(...CAFE) + 1.8, CAFE[1] + 2.6], [CAFE[0] + 1.0, gy(...CAFE) + 1.55, CAFE[1] - 1.9], 52),  // v10 (#64): wider, the café round them
    K(1300, [CAFE[0] - 0.8, gy(...CAFE) + 1.7, CAFE[1] + 2.1], [CAFE[0] + 1.0, gy(...CAFE) + 1.5, CAFE[1] - 1.9], 52),
    K(1330, [CAFE[0] + 0.6, gy(...CAFE) + 1.65, CAFE[1] + 0.9], [CAFE[0] + 0.9, gy(...CAFE) + 1.62, CAFE[1] - 1.9], 50),  // v9: heads in frame
    K(1352, [CAFE[0] + 0.9, gy(...CAFE) + 1.65, CAFE[1] + 0.75], [CAFE[0] + 0.9, gy(...CAFE) + 1.62, CAFE[1] - 1.9], 50),
  ]) }],
  // ---- E (#40): low at the pontoon's edge as the lead tank passes the lens, then a crane up to the whole column crossing
  6: [{ f: 1346, s: take([
    { a: 1346, s: knotPath([                                       // v10 (#67): bird's-eye DOWN the river: the three pontoon bridges stack up
      K(1346, [CROSS_X + 46, WATER_Y + 20, -27], [CROSS_X - 16, WATER_Y, -25], 52), //    the frame, the columns rolling over them (moving from frame 1)
      K(1420, [CROSS_X + 24, WATER_Y + 15, -21], [CROSS_X - 22, WATER_Y, -24], 52), //    drifting in along the river
    ]) },
    { a: 1420, blend: 8, s: toTurret },                            // (#66) "miles away": fly down onto the GI riding the lead tank, gooning
  ]) }],
  // ---- F (#41-43): at his field table, the phone; the lens clears his dash and lands on the loop frame = frame 0
  7: [{ f: 1466, s: take([
    { a: 1466, s: knotPath([                                       // v9 (verifier 10): a slow arc round him at the table, a push on the shock (1528)
      K(1448, g(-2.3, 16.5, 1.2), [-4.7, gy(-4.7, 18.1) + 1.0, 18.1], 50),        // v10: already moving as the shot fades in (it started dead)
      K(1500, g(-3.1, 15.6, 1.35), [-4.4, Y0 + 1.3, 17.8], 50),
      K(1526, g(-4.3, 15.1, 1.45), [-4.4, Y0 + 1.38, 17.8], 50),      // v9: round to his front, OFF the dash route (1.7 m west of it)
      K(1544, g(-6.9, 14.9, 1.55), [-4.4, Y0 + 1.3, 17.8], 50),
    ]) },
    { a: 1544, blend: 10, s: chaseF },                             // v9 (verifier 15): the dash: low behind his shoulder, him big
    // back up behind the bush as the halves close, ARRIVING at frame 0 with frame 0's own inward drift (no dead stop on the loop)
    { a: 1576, blend: 8, s: knotPath([K(1576, g(-6.4, 14.2, 2.0), OPEN.look, 52), K(1586, g(-3.0, 18.6, 2.15), OPEN.look, 52), K(1596, g(1.85, 20.95, 2.3), OPEN.look, 52), /* from 1596 ON frame 0's own sight line (#70: the same light) */ { ...OPEN, f: TOTAL - 8, pos: g(1.6, 19.7, 2.25) }, { ...OPEN, f: TOTAL }, { ...OPEN, f: TOTAL + 8, pos: g(1.4, 19.0, 2.15) }]) },
  ]) }],
};
CAMS[16] = [...CAMS[1]]; CAMS[15] = [...CAMS[7]]; CAMS[14] = CAMS[3]; // the loop-end splits (#70) ride their take's lens keys, as COPIES (the engine sizes the shadow box per key array: shared, the hook got the river flight's huge soft one)
export const WHIP_CUTS: Record<number, [number, number]> = { 11: [12, 1004] };
export const WHIPS: [number, number][] = [[1004, 70]];
export const KICKS: [number, number][] = [[PA.SLAM / FPS, 0.6], [B.YELL[1] / FPS - 0.25, 0.35], [BEAT.SHELL[1] / FPS, 0.4], [B.DIVE[1] / FPS, 0.45], [BEAT.DOWN / FPS, 0.25]];
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = { 16: [64, 94, 0.5], 6: [1426, 1452, 0.4] };
export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 0.6 }, { id: 16, f: 40, cInf: 0.6 }, { id: 16, f: 46, dur: 14, cInf: 0 }, { id: 16, f: 118, dur: 12, cInf: 0.8 },
  { id: 2, f: 140, cInf: 1.0 }, { id: 2, f: 343, dur: 14, cInf: 0 }, { id: 13, f: 390, cInf: 1.4 },
  { id: 14, f: 436, cInf: 0 }, { id: 3, f: 452, cInf: 0 }, { id: 3, f: 480, dur: 10, cInf: 0.8 }, { id: 9, f: 498, cInf: 0.6 },
  { id: 4, f: 600, cInf: 0.6 }, { id: 4, f: 676, dur: 14, cInf: 1.2 }, { id: 4, f: 796, dur: 14, cInf: 0.3 }, { id: 4, f: 892, dur: 20, cInf: 1.1 }, { id: 12, f: 944, cInf: 0 },
  { id: 11, f: 1000, cInf: 1.0 },
  { id: 5, f: 1062, cInf: 0 }, { id: 5, f: 1096, dur: 10, cInf: 1.2 },
  { id: 8, f: 1160, cInf: 1.2 }, { id: 8, f: 1228, dur: 12, cInf: 0 },
  { id: 10, f: 1262, cInf: 1.4 },
  { id: 6, f: 1346, cInf: 0.6 }, { id: 6, f: 1420, dur: 12, cInf: 0 },
  { id: 7, f: 1466, cInf: 1.2 }, { id: 7, f: 1566, dur: 10, cInf: 1.2 }, { id: 15, f: 1586, cInf: 0.6 },
];
export const FOREGROUND: Fg[] = [];

export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { shotOf, camAt } = TL;
