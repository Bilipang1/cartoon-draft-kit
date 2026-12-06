// "The Five-Foot Farmer" (Simo Häyhä, Winter War 1939-40), v2: 32 shots timed to public/sniper/words.json.
// Shot plan: public/sniper/SHOTPLAN.md (each beat staged after reference 14, the storm-oil short this script mirrors).
// Grammar (ref2): a new picture ~5 f before its sentence, beats 0..-2 f from the word, 8 f dissolves at place/time
// changes, hard cuts inside one place, every hold creeps, impact kicks flip sign every frame for 7 f.
// Framing rules (v1 was rejected for cut-off faces and empty frames): heads always whole in frame, bodies waist-up or
// wider, cameras on the prone men sit ~1 m up looking down so the hands, rifle and snow in front of them read.
// World: the Finnish line at the origin facing +z across an open snow field; the Red Army camp 50-60 m up the field;
// the hook's hide at x = 10; Simo's farm at x = -60. Looking toward +z, screen right is -x; toward -z it is +x.
export const FPS = 30;
export const TOTAL = 1800;
export const D0 = 0; // ground height
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- places (the contract world.ts and cast.ts build on) ----------------
/** Simo lies on the snow facing +z, head at about [0, 0.5, 0] */
export const SIMO_P: V3 = [0, 0, 0];
/** the sergeant kneels in a foxhole beside him: a standing card sunk 0.62 m, a snow lip ring around the cut */
/** the payoff: his rifle's muzzle, out of the drift beside his face, aimed up the field (shot 30) */
export const RIFLE_TIP: V3 = [0.42, 0.3, 1.0];
export const SARGE_P: V3 = [-0.8, 0, -0.3];
export const SARGE_SINK = 0.75;
/** the men behind, sitting wrapped in whatever they found, by the lantern crate and the dugout */
export const HUDDLE: V3[] = [[-2.3, 0, -2.2], [-3.25, 0, -2.55], [-4.2, 0, -2.2]];
export const LANTERN: V3 = [-1.55, 0.62, -2.35]; // on an ammo crate; warm light
export const DUGOUT: V3 = [-6.2, 0, -4.4]; // log dugout, door facing +z, stovepipe smoke, a lantern by the door
/** the bough over the sergeant, broken by the bullet on "cracks"; it grows from the pine at PINE_HIDE */
export const PINE_HIDE: V3 = [1.7, 0, -1.8];
export const BRANCH: V3 = [-0.9, 2.35, -0.25];
export const BRANCH_HIT = 637;
/** the Red Army camp: a campfire with the laughing patrol behind it (facing -z), the officer, tents, a red banner */
export const FIRE: V3 = [-6.5, 0, 54];
export const PATROL: V3[] = [[-7.35, 0, 55.0], [-6.5, 0, 55.45], [-5.65, 0, 55.0]];
export const OFFICER: V3 = [-4.2, 0, 54.5];
export const TENTS: V3[] = [[-11, 0, 59], [-2.2, 0, 61], [5, 0, 60]];
export const BANNER: V3 = [1.8, 0, 57];
export const FROZEN: V3 = [7, 0, 66]; // the frosted stand behind the camp he points at
/** the Red snipers lie at the camp edge facing -z, then crawl in to 46 m (50 yards) from Simo */
export const SN_X = [-0.8, 0, 0.8];
export const SN_Z0 = 50.5, SN_Z1 = 46;
export const SN_ZC = 48.6; // where the crawl starts (shot 22)
export const snZ = (f: number) => SN_ZC + (SN_Z1 - SN_ZC) * clamp01((f - 1068) / 78); // under way from the first frame, ~3.3 cm/f
/** the hook (day): Simo's daytime hide, and the snow bank 25 m up the field where three ushankas peek over */
export const HIDE: V3 = [10, 0, 0];
export const HOOK_BANK_Z = 24.2;
export const HOOK_RED: V3[] = [[9.25, 0, 25.0], [10.0, 0, 25.25], [10.75, 0, 25.0]];
export const HOOK_SINK = 0.78;
export const HOOK_BANG = 14; // the shot, just before "sniper" (f17)
export const HAT_HITS = [44, 41, 46]; // the middle hat takes the slow-motion bullet, the other two follow
/** the hook's bullet: out of the muzzle beside the hide, to the middle ushanka; d(f) metres along the path.
 *  Ref 15 grammar: flash on the word, 2 f mix to beside the bullet, a slow ride (0.22 m/f), a 2 f whip to behind it
 *  (the path jumps ahead under the whip), then it races the last 5 m into the hat. */
export const BUL_M: V3 = [10.16, 0.43, 1.25], BUL_T: V3 = [10.0, 0.98, 25.15];
export const BUL_L = Math.hypot(BUL_T[0] - BUL_M[0], BUL_T[1] - BUL_M[1], BUL_T[2] - BUL_M[2]);
export const BUL_D: V3 = [(BUL_T[0] - BUL_M[0]) / BUL_L, (BUL_T[1] - BUL_M[1]) / BUL_L, (BUL_T[2] - BUL_M[2]) / BUL_L];
export const BUL_RIDE = 22, BUL_WHIP = 35;
const rideD = (u: number) => (u < 3 ? 0.035 + 0.04 * u : 0.115 + 0.22 * (u - 3)); // lingers at the muzzle 3 f, then the slow ride
export const bulletD = (f: number) => (f < BUL_RIDE ? 0 : f < BUL_WHIP ? rideD(f - BUL_RIDE) : Math.min(BUL_L, BUL_L - 0.75 * (HAT_HITS[1] - f)));
export const bulletAt = (f: number): V3 => { const d = bulletD(f); return [BUL_M[0] + BUL_D[0] * d, BUL_M[1] + BUL_D[1] * d, BUL_M[2] + BUL_D[2] * d]; };
/** the height gag (day, at the line): both standing */
export const GAG_SIMO: V3 = [0.35, 0, -1.0], GAG_SARGE: V3 = [-0.38, 0, -1.12];
/** Simo's farm: the house centre, its door (facing +z), Simo with the pitchfork, the villager of the breath analogy */
export const FARM: V3 = [-60, 0, -40];
export const DOOR: V3 = [-60, 0, -35.3];
export const FARM_SIMO: V3 = [-58.7, 0, -33.9];
/** montage spots for "every single hunt": a frozen lake shore by day, a birch grove at dusk, a rocky ridge at night */
export const HUNT_LAKE: V3 = [-40, 0, 30], HUNT_BIRCH: V3 = [30, 0, -30], HUNT_RIDGE: V3 = [60, 0, 40];
export const HUNT_B = HUNT_BIRCH;
/** rooms (built in rooms.ts, lit by the "room" preset): each faces +z, the lens looks in from the open +z side.
 *  OFFICE: a 1939 Finnish army recruiting office (desk, flag, height rod on the back wall at z = c - 2.35).
 *  DUGOUT_IN: inside a Soviet dugout (log walls, low ceiling, iron stove, samovar on a table, bunks, lantern). */
export const OFFICE: V3 = [120, 0, 0], DUGOUT_IN: V3 = [-120, 0, 0];
export const OFFICE_SIMO: V3 = [120.55, 0, -1.75], OFFICE_CLERK: V3 = [119.35, 0, -0.55], HEIGHT_ROD: V3 = [121.05, 0, -2.35];
export const DUG_OFFICER: V3 = [-120.15, 0, -0.9], DUG_MEN: V3[] = [[-121.35, 0, -1.55], [-121.0, 0, -2.1]], SAMOVAR: V3 = [-120.85, 0.82, -1.2];
/** the cutaway insert: a painted card floating high above the world, filling the frame */
export const CUTAWAY: V3 = [0, 300, 0];

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "room";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const SH: [number, number, Light][] = [
  [0, BUL_RIDE, "day"], [BUL_RIDE, 52, "day"], [52, 52, "day"], [52, 100, "room"], // 1 BANG 2 the slow-motion bullet, three hats 3 (retired: the farm) 4 the recruiting office
  [100, 160, "night"], [160, 242, "night"], // 5 lying, chewing  6 glide to the laughing patrol
  [242, 338, "night"], [338, 367, "night"], [367, 400, "night"], // 7 collar grab 8 "a snack?" 9 doesn't look up
  [400, 446, "night"], [446, 469, "night"], [469, 541, "night"], [541, 609, "night"], // 10 the point 11 stay down 12 yell 13 trust the snow
  [609, 666, "night"], [666, 707, "night"], [707, 760, "night"], [760, 828, "room"], // 14 branch 15 drops flat 16 happy snipers 17 the dugout: the bullet
  [828, 856, "night"], [856, 913, "night"], [913, 973, "night"], [973, 1075, "night"], // 18 deeper 19 eyelashes 20 wrapped 21 still chewing
  [1075, 1142, "night"], [1142, 1223, "golden"], // 22 the crawl 23 sunrise
  [1223, 1262, "day"], [1262, 1279, "golden"], [1279, 1294, "night"], // 24-26 every single hunt
  [1294, 1407, "day"], [1407, 1506, "day"], // 27 breath clouds 28 the cutaway: snow in the mouth
  [1506, 1636, "golden"], [1636, 1777, "golden"], [1777, TOTAL, "golden"], // 29 clouds over heads 30 fifty yards 31 the button
];
export const SHOTS: ShotDef[] = SH.map(([a, b, light], i) => ({ id: i + 1, a, b, light }));
/** 8 f linear dissolves (reference median) at place / time changes, centred on the shot start */
export const XFADE: Record<number, number> = { 2: 2, 4: 12, 5: 8, 16: 8, 17: 8, 18: 8, 23: 8, 24: 8, 27: 8, 28: 8, 29: 8 };
/** shots filmed as one continuous take: one camera run, one frozen sun / moon, no auto foreground props */
export const TAKES: number[][] = [[5, 6], [7, 8, 9, 10, 11, 12, 13, 14, 15], [29, 30]];
export const takeOf = (id: number) => { const t = TAKES.find((g) => g.includes(id)); return t ? { lead: t[0], a: SHOTS[t[0] - 1].a, b: SHOTS[t[t.length - 1] - 1].b } : { lead: id, a: SHOTS[id - 1].a, b: SHOTS[id - 1].b }; };
/** no whips in v2 */
export const whipAt = (_f: number) => 0;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    const prev = SHOTS.find((t) => t.b === s.a && t.a < t.b); // the shot before it (skips a retired, empty one)
    if (x && prev && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: prev.id, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** the sun's elevation in the sunrise shot climbs over the tree line on "rises" */
export const sunElAt = (id: number, f: number) => (id === 23 ? 1 + 13 * smooth((f - 1150) / 56) : id === 29 ? 5 + 8 * smooth((f - 1508) / 36) : id >= 29 ? 13 : null); // 29: it clears their treeline on "hits the forest"

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (0.15-0.35 %/f creep); `punch` raises it with 8 f soft edges for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let v = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) v += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-v);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a slow sideways arc around `look` (metres of travel over the shot), on top of a push */
const orbit = (pos: V3, look: V3, f: number, f0: number, f1: number, side: number, k: number, rest: Partial<Cam> = {}): Shot => {
  const u = clamp01((f - f0) / (f1 - f0)) - 0.5, dx = pos[0] - look[0], dz = pos[2] - look[2], L = Math.hypot(dx, dz) || 1;
  const p: V3 = [pos[0] + (-dz / L) * side * u, pos[1], pos[2] + (dx / L) * side * u];
  return dolly(p, look, k, rest);
};
const S = (z: number): V3 => [0, 0.45, z]; // sniper line centre
const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** beside the bullet (lens on its left, so it flies screen-right and away), a 2 f whip to behind it, then the lens
 *  eases to a stop ~3 m short of the bank while the bullet races on into the hat */
const bulletCam = (f: number): Shot => {
  const sd: V3 = [-BUL_D[2], 0, BUL_D[0]], up: V3 = [0, 1, 0]; // the bullet's left
  const at = (d: number): V3 => add3(BUL_M, BUL_D, d), tgt = at(BUL_L);
  // beside it, starting wide on the barrel and pushing in; 3/4 behind it, the target ahead
  const sideOff = (f: number) => { const w = 0.3 + 0.32 * (1 - smooth((f - BUL_RIDE) / 8)); return { p: add3(add3(add3([0, 0, 0], sd, w), BUL_D, -0.1 - 0.9 * (w - 0.3)), up, 0.09 + 0.2 * (w - 0.3)), l: add3(add3([0, 0, 0], up, -0.02), BUL_D, -0.3 * (w - 0.3)) }; }; // 3/4 behind the barrel at first, so it reads diagonal
  const backP: V3 = add3(add3(add3([0, 0, 0], sd, 0.12), BUL_D, -0.25), up, 0.23); // above and behind, looking down the path: the bullet points up the frame at the soldiers (ref 15 f56)
  const shot = (b: V3, k: number, fs: number): Shot => {
    const so = sideOff(fs), p = so.p.map((v, i) => v + (backP[i] - v) * k) as V3, ls = add3(b, so.l), lb = add3(add3(b, BUL_D, 0.67), up, -0.13), l = ls.map((v, i) => v + (lb[i] - v) * k) as V3;
    return { pos: add3(b, p), look: l, fov: 40 + 30 * k, roll: 0.06 - 0.04 * k };
  };
  if (f < BUL_WHIP - 1) return shot(at(bulletD(f)), 0, f);
  if (f < BUL_WHIP + 1) return shot(at(bulletD(f)), f === BUL_WHIP - 1 ? 0.4 : 0.85, BUL_WHIP - 1); // the 2 f whip round behind it
  // chase it at its own speed, brake over the last 3 f before the hit, then ease back to show all three heads
  // chase it close until 1 m short of the bank, brake over 2 f, then ease back with the heads above the caption line
  const h = HAT_HITS[1], f0 = h - 2, t = Math.min(2, Math.max(0, f - f0)), d0 = bulletD(Math.min(f, f0));
  const dc = d0 + 0.75 * (t - (t * t) / 4), back = smooth((f - h) / 9);
  if (f <= f0) return shot(at(dc), 1, BUL_WHIP);
  const c = add3(at(dc), backP), cam = add3(c, BUL_D, -2.0 * back), lk = add3(tgt, up, -0.45 * back);
  const sh = shot(at(dc), 1, BUL_WHIP);
  return { pos: add3(cam, up, 0.12 * back), look: sh.look.map((v, i) => v + (lk[i] - v) * smooth((f - f0) / 4)) as V3, fov: 70 - 26 * back, roll: 0.02 };
};

// one continuous take per thought (user, 2026-11-03): shots in a TAKE share one key list, so the lens never jumps
const TAKE_A: Key[] = [ // 5-6: craning down to him lying in the snow, in on the chewing, then up and over 50 m into the Red camp
  { f: 96, s: (f) => dolly([3.6, 2.7, 3.2], [0, 0.4, 0.2], pushK(f, 96, 0.002), { fov: 44, roll: 0.02 }) },
  { f: 104, dur: 34, s: (f) => dolly([4.2, 1.25, 1.4], [0, 0.42, 0.75], pushK(f, 138, 0.0025, 0.005, 16), { fov: 44, roll: 0.03 }) },
  // he looks up the field: the lens tilts up off him to the camp's firelight, then flies the 50 m in an arc; push on "laughing"
  { f: 158, dur: 14, s: () => ({ pos: [3.2, 1.7, 0.6], look: [-5.5, 1.3, 50], fov: 44, roll: 0.01 }) },
  { f: 170, dur: 40, s: (f) => { const u = clamp01((f - 170) / 40), arc = 2.6 * Math.sin(Math.PI * u); const c = dolly([-5.6, 1.15, 49.6], [-6.5, 1.25, 55.3], pushK(f, 210, 0.0022, 0.005, 20)); return { pos: [c.pos[0], c.pos[1] + arc, c.pos[2]], look: [c.look[0], c.look[1] + 0.4 * arc, c.look[2]], fov: 48, roll: 0.03 }; } },
];
const TAKE_B: Key[] = [ // 7-10: the grab, in on the sergeant's yell, over to Simo who never looks up, then up his arm to the trees
  { f: 242, s: (f) => dolly([-2.0, 1.4, 4.2], [-0.5, 0.62, 0.25], pushK(f, 242, 0.002), { fov: 46, roll: 0.02 }) },
  { f: 300, dur: 22, s: (f) => dolly([-1.9, 1.35, 4.0], [-0.55, 0.66, 0.2], pushK(f, 322, 0.0025, 0.005, 16), { fov: 46, roll: -0.03 }) },
  { f: 334, dur: 12, s: (f) => dolly([-0.75, 1.05, 2.5], [-0.65, 0.8, -0.2], pushK(f, 346, 0.0025, 0.006, 12), { fov: 46, roll: 0.05 }) },
  { f: 366, dur: 20, s: (f) => orbit([-3.4, 1.45, 4.2], [-0.62, 0.58, 0.2], f, 366, 414, 0.3, pushK(f, 386, 0.0025), { fov: 46, roll: -0.03 }) },
  // he points (arm up from f405): held a beat, then the lens rises behind his shoulder and follows the arm up the field
  // (look aimed 10 m out along the line to the frozen stand: same framing, but the glide back turns evenly instead of whipping)
  { f: 414, dur: 18, s: (f) => dolly([0.85, 1.45, -1.6], [1.61, 2.05, 8.34], pushK(f, 432, 0.002), { fov: 42, roll: 0.02 }) },
  // 11 "stay down and wait": round to their side, a 90° turn, so the look never passes the lens
  { f: 432, dur: 24, s: (f) => dolly([4.0, 1.3, 1.9], [-0.3, 0.55, 0.45], pushK(f, 456, 0.0022), { fov: 46, roll: -0.03 }) },
  // 12 the sergeant yells: in to waist-up, punch on "freeze to death"
  { f: 466, dur: 16, s: (f) => dolly([-0.05, 1.15, 3.1], [-0.45, 0.68, -0.1], pushK(f, 482, 0.0022, 0.005, 26), { fov: 46, roll: -0.05 }) },
  // 13 "trust the snow": round in front of them to Simo and his fist of snow, the sergeant gaping behind
  { f: 536, dur: 22, s: (f) => orbit([3.9, 1.2, 1.9], [-0.15, 0.35, 0.45], f, 558, 606, 0.4, pushK(f, 558, 0.0025, 0.006, 24), { fov: 46, roll: 0.05 }) },
  // 14 "But then": back and up so the bough hangs over both men; the bullet hits it in the same frame
  { f: 604, dur: 24, s: (f) => dolly([2.6, 1.3, 4.6], [-0.5, 1.0, -0.2], pushK(f, 628, 0.0025, 0.005, 10), { fov: 52, roll: 0.03 }) },
  // 15 down with the falling snow onto the sergeant as he drops flat
  { f: 648, dur: 26, s: (f) => dolly([1.4, 1.5, 3.6], [-0.45, 0.55, 0.15], pushK(f, 674, 0.0025), { fov: 46, roll: -0.03 }) },
];
const TAKE_C: Key[] = [ // 29-30: along the snipers and their clouds, then back low across the 50 yards to the drift with the rifle
  // "So when the sun hits the forest": high and wide on their treeline as the sun climbs over it, drifting right
  { f: 1502, s: (f) => { const u = (f - 1502) / 50; return { pos: [-1.2 + 0.8 * u, 1.8 - 0.3 * u, SN_Z1 - 8.5 + 2.2 * u], look: [-0.2 + 0.5 * u, 0.9, SN_Z1 + 12], fov: 50, roll: 0.03 }; } },
  // "every enemy sniper": crane down and in to the three of them, landing on "sniper"
  { f: 1546, dur: 24, s: (f) => orbit([-0.2, 0.8, SN_Z1 - 4.2], [0, 0.55, SN_Z1], f, 1570, 1640, 0.6, pushK(f, 1570, 0.0025), { fov: 50, roll: 0.03 }) },
  // "a white cloud floating over his head": tilt up with the clouds as they rise
  { f: 1588, dur: 30, s: (f) => orbit([0.1, 0.95, SN_Z1 - 4.4], [0, 0.85, SN_Z1], f, 1588, 1640, 0.5, pushK(f, 1618, 0.002), { fov: 50, roll: -0.02 }) },
  { f: 1638, dur: 24, s: () => ({ pos: [0.8, 2.4, 26], look: [0.1, 1.0, 0], fov: 46, roll: 0 }) }, // the horizon and the Finn line stay in frame
  { f: 1656, dur: 28, s: (f) => dolly([1.9, 1.0, 3.1], [0.25, 0.32, 0.35], pushK(f, 1684, 0.0018, 0.004, 30), { fov: 40, roll: 0.02 }) },
];
const CAMS: Record<number, Key[]> = {
  // 1 HOOK: low 3/4 front-left of him at the daytime hide, the rifle aimed screen-right; BANG on "deadliest" (f4)
  1: [{ f: 0, s: (f) => dolly([6.5, 0.5, 0.62], [10.0, 0.42, 0.62], pushK(f, 0, 0.006) * pushK(f, HOOK_BANG, 0, 0.012, 8), { fov: 44, roll: -0.05 }) }],
  // 2 the slow-motion bullet: ride beside it, whip round behind it, the middle head is hit, then a push on him into the dissolve
  2: [{ f: BUL_RIDE, s: (f) => { const h6 = HAT_HITS[1] + 6, c = full(bulletCam(f)); return f < h6 ? c : dolly(c.pos, add3(c.look, [0, 0.12, 0]), pushK(f, h6, 0.004, 0.012, 12), { fov: c.fov, roll: c.roll }); } }],
  3: [{ f: 0, s: () => ({ pos: [-55.6, 1.4, -27.8], look: [-58.6, 1.3, -33.9] }) }], // retired
  // 4 "a farmer barely five feet tall": in on the farmer's face (matching the hit head), back and up to the rod on "tall"
  4: [
    { f: 46, s: (f) => { const c = dolly([120.5, 1.25, 0.75], [120.55, 1.1, -1.75], pushK(f, 46, -0.006)); return { ...c, pos: [c.pos[0] + 0.012 * (f - 46), c.pos[1], c.pos[2]], fov: 44, roll: 0.02 }; } }, // backs off and drifts: no held frames
    { f: 58, dur: 30, s: (f) => dolly([120.7, 1.2, 2.2], [120.8, 1.2, -1.9], pushK(f, 88, 0.003), { fov: 46, roll: -0.03 }) },
  ],
  5: TAKE_A, 6: TAKE_A,
  7: TAKE_B, 8: TAKE_B, 9: TAKE_B, 10: TAKE_B, 11: TAKE_B, 12: TAKE_B, 13: TAKE_B, 14: TAKE_B, 15: TAKE_B,
  // 16 the Red snipers at their camp edge, grinning, then laughing
  16: [{ f: 707, s: (f) => dolly([0.2, 1.9, SN_Z0 - 4.4], [0.0, 0.25, SN_Z0], pushK(f, 707, 0.0025, 0.006, 20), { fov: 50, roll: 0.03 }) }],
  // 17 the officer by the fire: the bullet up between two fingers, pocketed, a sip of tea
  17: [{ f: 756, s: (f) => orbit([-119.4, 1.45, 2.1], [-120.45, 1.2, -1.1], f, 756, 828, -0.4, pushK(f, 756, 0.003, 0.006, 20), { fov: 52, roll: -0.03 }) }],
  // 18 deeper into the night: high and wide over the line in the falling snow, craning down
  18: [{ f: 824, s: (f) => { const u = smooth((f - 824) / 36); return { pos: [5.5 - 1.2 * u, 7.5 - 2.6 * u, -8.5 + 1.5 * u], look: [-2.2, 0.4, -0.8], fov: 44, roll: 0 }; } }],
  // 19 the sergeant's frozen lashes: head and shoulders, the frost on his face reads without a face fill
  19: [{ f: 856, s: (f) => dolly([-1.05, 1.08, 1.7], [-0.8, 0.92, -0.3], pushK(f, 856, 0.003, 0.005, 20), { fov: 42, roll: 0.03 }) }],
  // 20 the men behind, wrapped in a blanket, a sack, a tablecloth; trucks along the row
  20: [{ f: 913, s: (f) => { const u = (f - 913) / 60; return { pos: [-1.9 - 0.6 * u, 1.25, 1.5], look: [-3.25 - 0.3 * u, 0.6, -2.4], fov: 52, roll: 0.04 }; } }],
  // 21 still chewing: a pinch on "a little", nothing on "breathes" while the sergeant behind puffs a cloud
  21: [{ f: 973, s: (f) => orbit([3.9, 1.25, 1.9], [-0.25, 0.55, 0.45], f, 973, 1075, 0.8, pushK(f, 973, 0.0022, 0.004, 30), { fov: 46, roll: 0.03 }) }],
  // 22 the crawl: low and 3/4 in front of them as they come on; the lens backs off slower than they crawl and arcs round
  22: [{ f: 1071, s: (f) => { const u = smooth((f - 1071) / 71), z = SN_ZC - 1.4 * u, a = 1.2 - 0.3 * u, D = 6.9 - 1.1 * u; return { pos: [-D * Math.sin(a), 2.9 - 0.9 * u, z - D * Math.cos(a)], look: [0.0, 0.3, z - 0.35], fov: 44, roll: 0.03 }; } }],
  // 23 sunrise: from behind the line up the field, the sun clears the far trees; a slow crane up
  23: [{ f: 1138, s: (f) => { const u = smooth((f - 1138) / 85); return { pos: [1.2, 0.9 + 0.6 * u, -3.2], look: [0, 3.2 + 1.5 * u, 60], fov: 46, roll: 0 }; } }],
  // 24-26 every single hunt: three hides, three times of day
  24: [{ f: 1219, s: (f) => dolly([-37.2, 1.15, 32.0], [-40, 0.45, 30.3], pushK(f, 1219, 0.004), { fov: 48, roll: -0.04 }) }],
  25: [{ f: 1262, s: (f) => dolly([33.0, 1.4, -28.6], [30, 0.5, -29.8], pushK(f, 1262, 0.005), { fov: 52, roll: 0.05 }) }],
  26: [{ f: 1279, s: (f) => dolly([62.8, 1.35, 41.2], [60, 0.35, 40.2], pushK(f, 1279, 0.006), { fov: 52, roll: -0.04 }) }],
  // 27 a freezing morning at the farm: the villager steps out and breathes clouds; closer, so the clouds read
  27: [{ f: 1290, s: (f) => dolly([-58.9, 1.45, -31.9], [-59.8, 1.05, -34.6], pushK(f, 1290, 0.0025), { fov: 46, roll: -0.02 }) }],
  // 28 the cutaway: the whole head in frame, snow in the mouth, a breath, nothing
  28: [{ f: 1403, s: (f) => dolly([0, 300, 3.5], [0, 300, 0], pushK(f, 1403, 0.0015, 0.003, 30), { fov: 40, roll: 0.0 }) }],
  29: TAKE_C, 30: TAKE_C,
  // 31 the button: far up the field, the smug one's ushanka flies off
  31: [{ f: 1777, s: (f) => dolly([0.3, 0.75, SN_Z1 - 3.0], [0, 0.6, SN_Z1], pushK(f, 1777, 0.004), { fov: 44, roll: -0.05 }) }],
};

/** impacts: frame, strength (flip sign every frame, decay over 7 f) */
const KICKS: [number, number][] = [[HOOK_BANG, 0.9], [HAT_HITS[0], 0.5], [HAT_HITS[1], 0.5], [HAT_HITS[2], 0.6], [257, 0.5], [BRANCH_HIT, 1.0], [690, 0.7], [1771, 0.8], [1781, 0.6]];
export const kickAt = (f: number) => {
  let a = 0;
  for (const [f0, g] of KICKS) { const n = f - f0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const simoHead = (): V3 => [0, 0.5, 0.1], sargeHead = (): V3 => [-0.8, 0.95, -0.25];
export const DOF: Dof[] = [
  { f: 0, cInf: 10, focus: () => [10.0, 0.48, 0.3] }, { f: BUL_RIDE, cInf: 12, focus: bulletAt }, { f: HAT_HITS[1] + 1, dur: 5, cInf: 9, focus: () => BUL_T },
  { f: 46, cInf: 10, focus: () => [120.55, 1.22, -1.75] }, { f: 62, dur: 26, cInf: 9, focus: () => [120.5, 1.3, -1.8] },
  { f: 96, cInf: 5, focus: simoHead }, { f: 104, dur: 34, cInf: 10, focus: simoHead }, { f: 160, dur: 48, cInf: 9, focus: () => PATROL[1] },
  { f: 242, cInf: 9, focus: () => [-0.5, 0.75, -0.15] }, { f: 334, dur: 12, cInf: 11, focus: sargeHead }, { f: 366, dur: 20, cInf: 10, focus: simoHead },
  { f: 414, dur: 18, cInf: 0 }, { f: 432, dur: 24, cInf: 9, focus: () => [-0.45, 0.7, -0.1] },
  { f: 466, dur: 16, cInf: 11, focus: sargeHead }, { f: 536, dur: 22, cInf: 10, focus: simoHead },
  { f: 604, dur: 24, cInf: 3, focus: () => [-0.6, 1.4, -0.2] }, { f: 648, dur: 26, cInf: 10, focus: sargeHead },
  { f: 707, cInf: 9, focus: () => [0, 0.5, SN_Z0] }, { f: 760, cInf: 11, focus: () => [DUG_OFFICER[0], 1.4, DUG_OFFICER[2]] },
  { f: 828, cInf: 0 }, { f: 856, cInf: 12, focus: sargeHead }, { f: 913, cInf: 8, focus: () => [-3.2, 0.7, -2.35] },
  { f: 973, cInf: 10, focus: simoHead },
  { f: 1075, cInf: 7, focus: (f) => [0, 0.4, snZ(f)] }, { f: 1142, cInf: 0 },
  { f: 1223, cInf: 10, focus: () => [-40, 0.45, 30] }, { f: 1262, cInf: 10, focus: () => [30, 0.45, -29.95] }, { f: 1279, cInf: 10, focus: () => [60, 0.45, 40.05] },
  { f: 1294, cInf: 9, focus: () => [-60, 1.4, -35.1] }, { f: 1407, cInf: 0 },
  { f: 1506, cInf: 0 }, { f: 1546, dur: 24, cInf: 8, focus: () => S(SN_Z1) },
  { f: 1638, dur: 24, cInf: 0 }, { f: 1658, dur: 26, cInf: 10, focus: () => [0.15, 0.4, 0.1] }, { f: 1777, cInf: 10, focus: () => S(SN_Z1) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
