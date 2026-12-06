// Longyearbyen: the whole 83.44 s on the engine's 30 fps clock (the Bodo A-roll is laid over the face moments later).
// Shot plan = out/longyearbyen/PLAN_v1.md (a PROPOSAL, every shot mine until the user's verdict). Sequence-sheet stage:
// cameras exist for the shots built so far; the rest hold a placeholder aerial.
import { FPS, V3 } from "../../engine/math";
import { timeline, line, Key, ShotDef, Dof } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { SPACE, EARTH_R } from "./space";
export { FPS };
export type { V3 };

const F = (s: number) => Math.round(s * FPS);
export const TOTAL = F(83.44);
type Sd = [number, number, number, ShotDef["light"], string];
const PLAN: Sd[] = [
  [1, 0, 2.92, "golden", "hookDusk"], [2, 2.92, 4.32, "night", "hookNight"],
  [3, 4.32, 7.3, "day", "clock10"], [4, 7.3, 11.92, "night", "kid"], [5, 11.92, 14.24, "night", "sign"],
  [6, 14.24, 17.2, "nightin", "space"], [7, 17.2, 18.8, "day", "square"], [8, 18.8, 24.88, "day", "india"],
  [9, 24.88, 28.0, "day", "shop"], [10, 28.0, 30.48, "day", "airport"], [11, 30.48, 35.44, "day", "arrivals"],
  [12, 35.44, 36.52, "day", "FACE"], [13, 36.52, 43.16, "night", "aurora"], [14, 43.16, 46.08, "day", "FACE"],
  [15, 46.08, 57.12, "nightin", "tilt"], [16, 57.12, 59.76, "day", "FACE"], [17, 59.76, 61.24, "day", "gun"],
  [18, 61.24, 64.32, "day", "bear"], [19, 64.32, 71.12, "day", "hospital"], [20, 71.12, 74.32, "nightin", "flight"],
  [21, 74.32, 78.44, "golden", "cemetery"], [22, 78.44, 83.44, "day", "FACE"],
];
export const SHOTS: ShotDef[] = PLAN.map(([id, a, b, light, place]) => ({ id, a: F(a), b: id === 22 ? TOTAL : F(b), light, place }));
// the square: sun behind the lens so the houses' shadows fall away (az 118 laid a big shadow across the foreground)
SHOTS[6].sunAz = 195;
// the Bodo village by day (golden turned the laterite lane orange): a 3/4 front light on the crowd and the cart
SHOTS[7].sunAz = 140; SHOTS[7].sunEl = 40;
// space shots: the engine's night sun (moon disc, halo, haze) sinks below the horizon, so deep space stays dark
for (const k of [5, 14, 19]) SHOTS[k].sunEl = -40;
const S = (id: number) => SHOTS[id - 1];

/** the kid's walk (shots 4-5): metres along the road toward the lens (+z), 1.1 m/s with a real start, easing to a stop */
export const KID_X = 1.3;
export const KID_Z = (f: number) => { const t = Math.max(0, f - S(4).a - 10) / FPS; return 3 + 1.1 * t - 0.25 * Math.max(0, t - 6.5) ** 2; };
/** the street clock (hours) per shot: 9 -> 10 on the words in shot 3; 11:00 in the polar-night shots */
export const CLOCK_AT = (id: number, f: number) => {
  if (id === 3) { const u = Math.min(1, Math.max(0, (f - S(3).a - 6) / (S(3).b - S(3).a - 20))); return 9 + u; }
  return id <= 2 ? 22.0 : 11.0;
};

const hold = (id: number, A: { pos: V3; look: V3; fov: number }, B: Partial<{ pos: V3; look: V3; fov: number }>, push = 0.0015): Key[] =>
  [{ f: S(id).a, cut: true, s: line(A, B, S(id).a, S(id).b, push) }];
const PLACEHOLDER = (id: number) => hold(id, { pos: [24, 26, 24], look: [-2, 2, -45], fov: 52 }, { pos: [16, 24, 14] });
export const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, PLACEHOLDER(s.id)]));
// H: high over the town looking down the valley at the plateau the sun sinks behind; same lens in both halves
CAMS[1] = hold(1, { pos: [6, 34, 62], look: [-4, 8, -160], fov: 50 }, { pos: [4, 31, 54] }, 0.001);
CAMS[2] = hold(2, { pos: [4, 31, 54], look: [-4, 8, -160], fov: 50 }, { pos: [3, 30, 50] }, 0.001);
// 1: ground lens looking up at the street clock
CAMS[3] = hold(3, { pos: [-2.6, 0.9, 21.5], look: [-5.2, 4.9, 14], fov: 52 }, { pos: [-2.9, 0.8, 20.4] }, 0.002);
// 2: same clock at 11:00 in the dark, crane down onto the kid walking toward the lens with his torch
CAMS[4] = [{ f: S(4).a, cut: true, s: (f) => {
  const u = Math.min(1, Math.max(0, (f - S(4).a) / 40)), e = u * u * (3 - 2 * u), kz = KID_Z(f);
  const A = { pos: [-2.9, 0.8, 20.4] as V3, look: [-5.2, 4.9, 14] as V3 }, B = { pos: [KID_X - 0.1, 1.1, kz + 2.7] as V3, look: [KID_X - 0.5, 0.95, kz - 4.5] as V3 }; // low, down the road: the kid on the right third, the walk to school behind him // low and close: the kid fills the lower half, the walk + street behind
  return { pos: A.pos.map((v, i) => v + (B.pos[i] - v) * e) as V3, look: A.look.map((v, i) => v + (B.look[i] - v) * e) as V3, fov: 52 };
} }];
// 3: the kid passes the town sign; the lens rises over his head onto LONGYEARBYEN
CAMS[5] = hold(5, { pos: [-0.6, 1.35, 22.5], look: [2.8, 1.5, 11.5], fov: 52 }, { pos: [-0.4, 2.2, 21.8], look: [3.6, 2.1, 11.5] }, 0.002);
// 10: the polar-night street, a resident in front; tilt up to the aurora over the roofs
CAMS[13] = hold(13, { pos: [1.4, 1.5, 10.5], look: [-0.4, 1.2, 2], fov: 52 }, { pos: [1.0, 1.3, 9.5], look: [-0.4, 24, -40] }, 0.001);

// ---- the Earth in space (space.ts): C = its centre ----
const C: V3 = [SPACE.x, SPACE.y, SPACE.z];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mixV = (a: V3, b: V3, e: number): V3 => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
const ease = (u: number) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
/** camera through keyed (second, pos, look) stops relative to C, eased per segment */
const keyed = (id: number, keys: [number, V3, V3][], fov = 50, O: V3 = C): Key[] => [{ f: S(id).a, cut: true, s: (f) => {
  const s = (f - S(id).a) / FPS; let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
  const [s0, p0, l0] = keys[i], [s1, p1, l1] = keys[i + 1], e = ease((s - s0) / (s1 - s0));
  return { pos: add(O, mixV(p0, p1, e)), look: add(O, mixV(l0, l1, e)), fov };
} }];
const SV: V3 = [0, Math.sin(78.2 * Math.PI / 180), -Math.cos(78.2 * Math.PI / 180)]; // Svalbard, turned to the lens
const NO: V3 = [0, Math.sin(74 * Math.PI / 180), -Math.cos(74 * Math.PI / 180)];     // between Svalbard and Tromsø
const sc = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];
// MG 2 (4): the globe turns India away and Svalbard in, then the lens dives onto the red pin
CAMS[6] = keyed(6, [[0, [0, 6, -112], [0, 2, 0]], [0.9, [0, 9, -100], [0, 4, 0]], [2.96, sc(SV, EARTH_R * 1.95), sc(SV, EARTH_R)]]);
// 5: down into the square: the whole town gathered by the POPULATION board
CAMS[7] = hold(7, { pos: [5.5, 3.2, 55], look: [-3.3, 1.6, 42.5], fov: 50 }, { pos: [5.1, 3.0, 54] }, 0.0015);
// 6: India at golden hour: the juice cart, a slow push
// 6: the Bodo village lane full of people (more than all of Longyearbyen's square), then on "juice" (20.4) push onto the cart
CAMS[8] = keyed(8, [[0, [2398.9, 2.9, 16.5], [2400.3, 1.5, 0]], [1.4, [2399.2, 2.7, 15.6], [2400.5, 1.45, 0]], [2.6, [2401.0, 1.8, 15.0], [2403.0, 1.55, 8.8]], [6.08, [2401.2, 1.78, 14.3], [2403.0, 1.55, 8.8]]], 50, [0, 0, 0]);
// 7: the tax-free shop, a truck along the front past the crates
CAMS[9] = hold(9, { pos: [2.5, 1.7, 62], look: [-6.5, 2.2, 47], fov: 52 }, { pos: [2, 1.7, 59], look: [-7, 2.2, 46] }, 0.0012);
// 8: the airport, low lens: the NO VISA board, a newcomer walks out
CAMS[10] = hold(10, { pos: [156.5, 2.0, 95], look: [151.4, 2.3, 80], fov: 50 }, { pos: [156.2, 1.95, 94] }, 0.0015);
// 9: crane up over the arrivals: every third person a newcomer
CAMS[11] = hold(11, { pos: [154.5, 3.0, 93], look: [150.6, 1.2, 82.5], fov: 50 }, { pos: [156, 8, 98], look: [150.6, 0.8, 82.5] }, 0.001);
// MG 4 (11): the sun's glow from the left, the Earth lit on that side; the axis appears, leans 23.5° away; push onto the dark Arctic
CAMS[15] = keyed(15, [[0, [-22, 8, -175], [-10, 4, 0]], [7.6, [-8, 14, -128], [0, 8, 0]], [11.04, [4, 30, -96], [6, 16, 0]]]);
// 12: low lens at the town edge: the hunter shoulders his rifle by the polar-bear sign
CAMS[17] = hold(17, { pos: [3.0, 0.7, 70.5], look: [5.0, 1.9, 78], fov: 52 }, { pos: [3.2, 0.75, 71.2] }, 0.002);
// 13: slow crane over the bear between the houses, people frozen
CAMS[18] = hold(18, { pos: [-1.5, 2.0, 58.5], look: [-5.6, 1.1, 65], fov: 52 }, { pos: [-1.2, 3.4, 58] }, 0.001);
// 14: truck past the small yellow hospital
CAMS[19] = hold(19, { pos: [-1.0, 1.7, 62], look: [5.5, 2.4, 51], fov: 52 }, { pos: [-0.6, 1.7, 58.5] }, 0.0012);
// MG 5 (15): looking down on Scandinavia, the little plane flies Svalbard -> Tromsø; a slow drift south with it
CAMS[20] = keyed(20, [[0, sc(NO, EARTH_R * 1.95), sc(NO, EARTH_R)], [3.2, add(sc(NO, EARTH_R * 1.85), [0, -1.5, -2]), add(sc(NO, EARTH_R), [0, -1, -1.5])]]);
// 16: crane up the hillside cemetery
CAMS[21] = hold(21, { pos: [-68, 1.8, 0], look: [-70, 2.6, -18], fov: 52 }, { pos: [-68, 5, 3], look: [-70, 3.4, -22] }, 0.001);

export const WHIP_CUTS: Record<number, [number, number]> = {};
export const WHIPS: [number, number][] = [];
export const KICKS: [number, number][] = [];
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = {};
export const DOF: Dof[] = SHOTS.map((s) => ({ id: s.id, f: 0, cInf: 0 }));
export const FOREGROUND: Fg[] = [];
export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { shotOf, camAt } = TL;
