// "The Army of Cats" (Pelusium, 525 BC): the user's 34-shot storyboard on their VO (public/egyptcat/voice.wav, 60.1 s).
// Grammar from all 17 references (out/catarmy/PLAN.md): a new picture ~5 f before its words, 8 f dissolves at place /
// time changes, hard cuts inside one place, lines of one thought share ONE camera take (TAKES), every hold creeps in.
// World (metres, y up, ground y = 0): the Egyptian fortress wall faces +z at WALL_Z, archers on its walkway; the Persian
// army stands on the plain at +z facing -z; the temple court of Bastet sits at x = +300, the town street at x = -300.
export const FPS = 30;
// r11 (user: "the last scene is too slow, it's getting extended"): ~19 f after the last word ("in." @1790-1797)
export const MT_END = 240; // motion test r2 2026-11-05: one 8 s take (walk, a spoken line + listener, trip, laughs)
/** look test r7 (user 2026-11-05: "just one situation; we need different angles, time, indoors"): after the take, the
 *  pair is restaged in five situations of LT_LEN frames each (shots 41-45, cast.ts beat 501) */
export const LT_LEN = 75, LT_N = 6; // r12: + shot 46, the orbit turn (ref 13 hook)
/** r12c camera benchmark (user: "360 rotation, top down and down top to back, and while walking"): shots 47 (he stands,
 *  the lens circles him once, cranes over his back to near top-down, drops to a low angle) and 48 (the same circle round
 *  him while he walks), BM_LEN frames each, between the cart and the chest pile on the plain */
export const BM_LEN = 180;
export const TOTAL = MT_END + LT_N * LT_LEN + 2 * BM_LEN;
export const ltStart = (id: number) => MT_END + (id - 41) * LT_LEN;
export const bmStart = (id: number) => MT_END + LT_N * LT_LEN + (id - 47) * BM_LEN;
export const BM_HERO: V3 = [36.0, 0, 18.0]; // ~5.7 m from the cart, 6 m from the chests: they swing past behind him
/** shot 48 walker: 1.4 m/s along BM_DIR from BM_W0 (walks away from the cart, 3 m off at the start) */
export const BM_W0: V3 = [35.0, 0, 14.0], BM_DIR: [number, number] = [0.6, 0.8];
export const bmWalk = (f: number): V3 => { const d = (1.4 * Math.max(0, f - bmStart(48))) / 30; return [BM_W0[0] + BM_DIR[0] * d, 0, BM_W0[2] + BM_DIR[1] * d]; };
/** per situation: hero + friend ground spots, the side they face (world x, z), and the night walker's path */
export const LT: Record<number, { hero: V3; friend: V3; dir: [number, number] }> = {
  41: { hero: [-300.15, 0, -3.0], friend: [-301.15, 0, -3.25], dir: [0, 1] },   // day street, worm's-eye
  42: { hero: [8.0, 0, 26.0], friend: [7.0, 0, 25.7], dir: [0, 1] },            // golden plain, backlit
  43: { hero: [-300.2, 0, -12.0], friend: [-300.45, 0, -8.6], dir: [0, 1] },     // night street, hero walks across
  44: { hero: [0.45, 0, 38.3], friend: [-0.55, 0, 38.5], dir: [0, -1] },        // inside the king's pavilion
  45: { hero: [300.5, 0, 2.0], friend: [299.5, 0, 2.3], dir: [0, 1] },          // temple court, high angle
  46: { hero: [10.0, 0, 20.0], friend: [9.0, 0, 19.7], dir: [0, 1] },           // r12 open plain: the lens orbits him
};
/** night walker: strolls up the street (+z) past the friend, 1.4 m/s */
export const ltWalkZ = (f: number) => LT[43].hero[2] + (1.4 * Math.max(0, f - ltStart(43))) / 30;
export const D0 = 0; // ground height (kept for the shared engine files)
export type V3 = [number, number, number];
// ---- motion test timeline (frames) ----
/** hero walks along the street toward the lens, plants and stops on MT_STOP */
export const MT_X = -300.2, MT_Z0 = -7.6, MT_STOP = 40, MT_V = 1.6; // m/s, stroll stride 0.9: a 16 f cycle (ref 13 f492-517); he plants on a contact (2.5 cycles)
export const MT_STOP_Z = MT_Z0 + (MT_V * MT_STOP) / 30;
export const mtHeroZ = (f: number) => MT_Z0 + (MT_V * Math.min(f, MT_STOP)) / 30;
/** runner: diagonal behind the hero, back-left to front-right; trips at MT_TRIP, lands at MT_HIT */
export const MT_TRIP = 132, MT_HIT = 143;
/** r2: the hero's line is Cat Army voice frames 1146-1220 ("hey, you shoot first. Did you see the little one's face?"),
 *  played from picture frame MT_T0: voice frame = picture frame + MT_OFF */
export const MT_V0 = 1146, MT_V1 = 1220, MT_T0 = 52, MT_OFF = MT_V0 - MT_T0;
/** r2: the friend he talks to stands 1 m to his left, a little further back */
export const MT_FRIEND: V3 = [MT_X - 1.0, 0, MT_Z0 + (1.6 * 40) / 30 - 0.25];
/** the framing after the stop: hero at the left third (5 m), the runner's lane behind him on the right */
export const MT_CAM: V3 = [MT_X + 0.35, 1.3, MT_STOP_Z + 4.9], MT_LOOK: V3 = [MT_X - 0.5, 1.45, MT_STOP_Z - 2.0]; // r2 two-shot, the pair ~half the frame
/** the runner comes down the street at the lens from far back (in frame from f0: nobody spawns), trips at MT_TRIP */
export const MT_R1: V3 = [-300.59, 0, -20.63], MT_RV = 3.55; // m/s; r2: 20 m out at screen +0.42 (clear of the hero), so the whole fall stays in frame
export const MT_RDIR: [number, number] = [0.122, 0.992];
export const mtRunner = (f: number): V3 => { const d = (MT_RV * (Math.min(f, MT_TRIP) - MT_TRIP)) / 30; return [MT_R1[0] + MT_RDIR[0] * d, 0, MT_R1[2] + MT_RDIR[1] * d]; };
export const MT_LAUGH = 156, MT_SIT = 196;
/** r10: the pharaoh's throne in the kiosk (seat front centre) and the archery targets' centres (faces toward -z, the wall) */
export const THRONE: V3 = [-50, 10.95, -65.6];
export const TARGETS: V3[] = [[-19, 1.45, -42], [-21.6, 1.45, -42.6], [-16.4, 1.45, -41.6], [-24.2, 1.45, -43.2], [-13.8, 1.45, -41.2]];
import type { LightName } from "./lights";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);

// ---------------- the battlefield ----------------
export const WALL_Z = -60, WALL_H = 10, WALK_Z = -61.3; // outer wall face, walkway height, where the archers stand
export const WX = -50; // the pharaoh's kiosk on the wall walkway, between two bastions
export const W2 = -23; // the clear wall stretch left of the gate towers: the archer scenes (6, 7, 11, 33)
export const GATE_W = 4.5; // half width of the gate opening
export const EG_ROWS = [-36, -38.4]; // the Egyptian line after it marched out
export const TEMPLE: V3 = [300, 0, 0], STREET: V3 = [-300, 0, 0];
export const KING_CAMP: V3 = [0, 0, 34];
/** the king out in front of his army for the hook (shots 1-3), facing the fortress with his back to them */
export const KING_HOOK: V3 = [0, 0, 2.6];
/** z of the Persian front row: on the plain, the walk "right up to the front line" (shot 14), then dug in */
export const pFront = (f: number) => (f < 758 ? 6 : f < 835 ? lerp(-11.5, -16, (f - 758) / 77) : -16);
/** the cat that gets loose: hands -> sand (f478-490), then wanders out toward the fortress (f496-552) and sits there */
export const LOOSE_AT = 478, CAT_SIT: V3 = [1.1, 0, 2.1];
export const catWalk = (f: number): V3 => [lerp(0.7, 1.1, (f - 496) / 56), 0, lerp(4.6, 2.1, (f - 496) / 56)]; // ~1.3 m/s trot
/** bows fall: first archer, second, then the whole line (rippling from the near end) */
export const DROP1 = 921, DROP2 = 949, DROP_ALL = 993;
/** the pharaoh's run down the line (shot 20) and his shove back to the chariot (shot 23) */
export const runX = (f: number) => lerp(-6, 8.7, (f - 1010) / 92);
export const shoveX = (f: number) => lerp(0.0, -5.2, (f - 1220) / 64);
export const CHARIOT: V3 = [-5.6, 0, -34.6];
/** the gate doors: shut, opening f700-728, open from then on (open again for the walk-in) */
export const doorOpen = (f: number) => smooth((f - 710) / 24); // r13: the doors swing OUT from the dissolve, open by 734
/** r13 the column in the gate: front rank 0.5 m behind the door line, marches from 720 at 4.0 m/s (4 f ease-in) so it
 *  steps out of the passage mouth (-57.6) on "gates" (@757) and nears the lens by 768; metres marched at frame f */
export const GATE_FRONT = -62.0;
export const gateMarch = (f: number) => { const x = Math.max(0, f - 720); return (4.0 / FPS) * (x < 4 ? (x * x) / 8 : x - 2); };
/** the street accident: the man's foot comes down by the cat's tail */
export const TRIP = 1506;

// ---------------- shots ----------------
export type Light = LightName;
export type Place = "plain" | "temple" | "street";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place; sunAz?: number; sunEl?: number };
const SH = (id: number, a: number, b: number, light: Light, place: Place = "plain", sun?: [number, number]): ShotDef =>
  ({ id, a, b, light, place, ...(sun ? { sunAz: sun[0], sunEl: sun[1] } : {}) });
// One shot = one continuous take per thought (user 2026-11-04: "too many hard cuts, no continuous animation").
// Beats inside a take are staged by cast.ts BEATS; takes change only through 8 f dissolves (ref2: 61 % of changes).
// r9 (user: "pacing slow", "zoomed in", "not a 3D scene video"; skill ref2: a new picture every ~58 f): 35 setups, each
// one motivated camera move (skill motion.md: ~23-40 f symmetric eases + slow push-ins), joined by 7 f dissolves.
export const SHOTS: ShotDef[] = [
  // motion test (2026-11-05): ONE continuous take on the street; story.ts MT_* + cast.ts beat 500 stage it
  SH(1, 0, MT_END, "day", "street", [180, 58]), // LESSONS 5: high sun in narrow streets (no "lane dash" shadow strips)
  SH(41, ltStart(41), ltStart(42), "day", "street", [150, 58]),
  SH(42, ltStart(42), ltStart(43), "golden", "plain", [8, 9]),   // sun ahead of the lens: backlit pair
  SH(43, ltStart(43), ltStart(44), "night", "street"),
  SH(44, ltStart(44), ltStart(45), "day", "plain", [120, 50]),
  SH(45, ltStart(45), ltStart(46), "day", "temple", [130, 55]),
  SH(46, ltStart(46), bmStart(47), "day", "plain", [150, 55]),
  SH(47, bmStart(47), bmStart(48), "day", "plain", [150, 55]),
  SH(48, bmStart(48), TOTAL, "day", "plain", [150, 55]),
];
/** 8 f linear dissolves into every take (ref2 median 8 f) */
/** r11: whip pans (cut at the blur peak) where the next take is on the same plain: next shot id -> [previous id, frame] */
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(1).filter((s) => !WHIP_CUTS[s.id]).map((s) => [s.id, 7]));
/** r10 whip (ref2 whips: 4 f to the core, ~9 f of heavy blur): horizontal blur radius in px at 1080 wide */
export const WHIP_AT = 320;
const WHIPS: [number, number][] = []; // r11: + the argument -> kitten pan, the whip cuts
export const whipBlur = (f: number) => WHIPS.reduce((m, [c, a]) => { const n = f - c; return n < -5 || n > 5 ? m : Math.max(m, a * Math.exp(-((n + 0.5) ** 2) / 6)); }, 0);
/** extra lens yaw (rad) during the whip: accelerating out of shot 3, decelerating into shot 4 */
const whipYaw = (id: number, f: number) => {
  for (const [nx, [pv, W]] of Object.entries(WHIP_CUTS)) {
    if (id === pv && f > W - 6 && f < W + 4) return 0.9 * ((Math.min(f, W) - (W - 6)) / 6) ** 3;
    if (id === Number(nx) && f < W + 7) return -0.8 * (1 - Math.max(0, f - W) / 7) ** 3;
  }
  return 0;
};
export const FLASH_AT = -1000; // the reference has no full-screen white flash

export const shotOf = (id: number) => SHOTS.find((s) => s.id === id) ?? SHOTS[0];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a dissolve */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (let k = 1; k < SHOTS.length; k++) {
    const s = SHOTS[k], x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: SHOTS[k - 1].id, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 0.5) / x }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const dist = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const tanH = (fov: number) => Math.tan((fov * Math.PI) / 360);
/** perceived-uniform blend: image scale ~ 1/distance, so log(distance to the destination's look point) moves with k */
const mix = (a: Cam, b: Cam, k: number): Cam => {
  const dA = dist(a.pos, b.look), dB = dist(b.pos, b.look);
  const s = Math.abs(dA - dB) < 1e-6 ? k : (dA - dA ** (1 - k) * dB ** k) / (dA - dB);
  return {
    pos: a.pos.map((v, i) => v + (b.pos[i] - v) * s) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * s) as V3,
    fov: (360 / Math.PI) * Math.atan(tanH(a.fov) ** (1 - k) * tanH(b.fov) ** k), roll: a.roll + (b.roll - a.roll) * k,
  };
};
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 23)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a held framing that creeps in: pos -> look, fov, push rate from f0 (optional punch) */
const hold = (pos: V3, look: V3, fov: number, f0: number, rate = 0.0025, roll = 0, punch = 0) => (f: number): Shot =>
  dolly(pos, look, pushK(f, f0, rate, punch), { fov, roll });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- r9 framing solver ----------------
// User 2026-11-04: "there is always an issue with the framing: too zoomed in, or left, or right, or down". Every shot is
// now placed by numbers instead of hand-typed lens positions: the focal point P sits at screen (sx, sy) in ndc (+ = right
// / up), a subject H metres tall fills k of the frame height (skill: heroes ~35-55 %), seen from orbit azimuth az (deg,
// 0 = from +z, 90 = from +x) and elevation el (deg, + = from above). world.ts frames by lens shift with the look point
// FRAME_UP (0.16 ndc) above the centre; the look point is offset so P lands where asked.
type Orb = { P: V3; az: number; el: number; fov: number; r?: number; H?: number; k?: number; sx?: number; sy?: number; roll?: number };
const FRAME_NDC = 0.16;
const orbit = (o: Orb): Shot => {
  const tv = Math.tan((o.fov * Math.PI) / 360), th = (tv * 9) / 16;
  const r = o.r ?? (o.H ?? 1.7) / (2 * (o.k ?? 0.45) * tv);
  const a = (o.az * Math.PI) / 180, e = (o.el * Math.PI) / 180;
  const d: V3 = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const hl = Math.hypot(d[0], d[2]) || 1, R: V3 = [d[2] / hl, 0, -d[0] / hl]; // screen right, seen from the lens
  const sx = o.sx ?? 0, sy = o.sy ?? 0;
  return { pos: [o.P[0] + d[0] * r, o.P[1] + d[1] * r, o.P[2] + d[2] * r],
    look: [o.P[0] - R[0] * sx * r * th, o.P[1] - (sy - FRAME_NDC) * r * tv, o.P[2] - R[2] * sx * r * th], fov: o.fov, roll: o.roll ?? 0 };
};
/** skill: eased moves that never stop dead (about 60 % eased, 40 % linear) */
const ez = (u: number) => { const x = clamp01(u); return 0.6 * glide(x) + 0.4 * x; };
/** one shot = framing A easing to framing B over [g0, g1] (its one motivated move) plus a slow push-in from p0; `follow`
 *  makes P track a moving subject, the look trailing it by 3 f */
const move = (A: Orb, B: Partial<Orb>, g0: number, g1: number, push = 0.0015, p0 = g0, follow?: (f: number) => V3) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), L = (x: number, y: number | undefined) => (y === undefined ? x : x + (y - x) * u);
  const P0 = follow ? follow(f - 3) : A.P, P: V3 = B.P && !follow ? [L(A.P[0], B.P[0]), L(A.P[1], B.P[1]), L(A.P[2], B.P[2])] : P0;
  const o: Orb = { P, az: L(A.az, B.az), el: L(A.el, B.el), fov: L(A.fov, B.fov), sx: L(A.sx ?? 0, B.sx), sy: L(A.sy ?? 0, B.sy), roll: L(A.roll ?? 0, B.roll) };
  const grow = Math.exp(push * Math.max(0, f - p0));
  if (A.r !== undefined) o.r = L(A.r, B.r) / grow; else { o.H = A.H; o.k = L(A.k ?? 0.45, B.k) * grow; }
  return orbit(o);
};
type Pl = { pos: V3; look: V3; fov: number; roll?: number };
/** an explicit lens path (ground-level and gate shots): A eases to B over [g0, g1], plus a slow push from p0 */
const line = (A: Pl, B: Partial<Pl>, g0: number, g1: number, push = 0.0012, p0 = g0) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), M = (x: V3, y?: V3): V3 => (y ? [x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u, x[2] + (y[2] - x[2]) * u] : x);
  return dolly(M(A.pos, B.pos), M(A.look, B.look), pushK(f, p0, push), { fov: A.fov + ((B.fov ?? A.fov) - A.fov) * u, roll: A.roll ?? 0 });
};

/** r13 the reference's flight to a far place (ref 13 railroad f262-300: up out of the canyon, the far town level on the
 *  horizon, a rush with streaks, a hard brake into the new framing). ONE move A -> B over [f0, f1]: the look settles on
 *  the destination by `lookBy` of the move, the lens path bends through C, the image of B's look point grows at a
 *  log-uniform rate (perceived-uniform approach) on a smootherstep with a late peak; zoomAt adds the streaks. */
const fly = (A: Shot, B: Shot, C: V3, f0: number, f1: number, lookBy = 0.4) => (f: number): Shot => {
  const x = clamp01((f - f0) / (f1 - f0)), u = glide(x ** 1.2);
  const dA = dist(A.pos, B.look), dB = dist(B.pos, B.look);
  const s = Math.abs(dA - dB) < 1e-6 ? u : (dA - dA ** (1 - u) * dB ** u) / (dA - dB);
  const q = (i: number) => (1 - s) ** 2 * A.pos[i] + 2 * (1 - s) * s * C[i] + s * s * B.pos[i];
  return { pos: [q(0), q(1), q(2)], look: L3(A.look, B.look, smooth(x / lookBy)), roll: lerp(A.roll ?? 0, B.roll ?? 0, u),
    fov: (360 / Math.PI) * Math.atan(tanH(A.fov ?? 40) ** (1 - u) * tanH(B.fov ?? 40) ** u) };
};

// ---------------- r11 arrow (shot 4; user: "needs to be similar to the gun shooting scene from the reference") --------
// ref 15 grammar: the shooter whole in frame at full draw, he looses on a beat, the lens takes off after the projectile
// (4-5 f ramp) and rides beside it with a warm streak, a 3-4 f whip lifts it above and behind so the projectile points
// UP the frame at the target, it brakes ~1 m short and the arrow thunks in on "archers" @355; then it eases back
export const THRONE_P = THRONE;
const WX_K = -50;
/** the archer who shoots: on the walkway left of the gate towers, facing the targets on the plain */
export const SHOOTER: V3 = [-23.3, WALL_H, WALK_Z];
// r12 (user: "the shooting of the arrow is still super fast ... at the end of that clause the arrow hits"): he looses on
// "has" (@337) and the arrow flies 41 f in slow motion to thunk in at the end of "world" (375-385); one arrow only
export const LOOSE = 337, HIT = 378;
type Flight = { L: V3; T: V3; f0: number; f1: number; u0: number; arc: number };
export const FLIGHTS: Flight[] = [{ L: [-23.3, 11.5, -60.8], T: [TARGETS[0][0], TARGETS[0][1], TARGETS[0][2] - 0.08], f0: LOOSE, f1: HIT, u0: 0, arc: 2.2 }];
const fpos = (F: Flight, u: number): V3 => [F.L[0] + (F.T[0] - F.L[0]) * u, F.L[1] + (F.T[1] - F.L[1]) * u + F.arc * Math.sin(Math.PI * u), F.L[2] + (F.T[2] - F.L[2]) * u];
/** where an arrow is: pos, unit direction, flying / stuck, the stuck shaft's wobble (rad, decaying 18 f) */
export const arrowAt = (k: number, f: number) => {
  const F = FLIGHTS[k], u = F.u0 + (1 - F.u0) * clamp01((f - F.f0) / (F.f1 - F.f0));
  const a = fpos(F, Math.min(u, 0.998)), b = fpos(F, Math.min(1, Math.min(u, 0.998) + 0.002)), d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1;
  const g = f - F.f1, wob = g < 0 ? 0 : 0.12 * Math.exp(-g / 6) * Math.cos(g * 1.3);
  return { pos: (u >= 1 ? F.T : a) as V3, dir: [d[0] / n, d[1] / n, d[2] / n] as V3, flying: f >= F.f0 && u < 1, stuck: u >= 1, wob, show: f >= F.f0 };
};
const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const blendS = (a: Shot, b: Shot, k: number): Shot => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
const arrowCam = (f: number): Shot => {
  const F = FLIGHTS[0], d0 = arrowAt(0, F.f0 + 2).dir, hl = Math.hypot(d0[0], d0[2]) || 1;
  const hd: V3 = [d0[0] / hl, 0, d0[2] / hl], sv: V3 = [d0[2] / hl, 0, -d0[0] / hl]; // flight heading, its side (+x)
  // 1. the archer at full draw, whole body, side-on from the walkway; the flight side of the frame (screen left) open
  const sc: V3 = [SHOOTER[0], SHOOTER[1] + 1.0, SHOOTER[2]], R0 = 4.6 - 0.012 * Math.max(0, f - 316);
  const S: Shot = { pos: [sc[0] + sv[0] * R0, sc[1] + 0.3, sc[2] + sv[2] * R0], look: [sc[0] + hd[0] * 0.25, sc[1] - 0.1, sc[2] + hd[2] * 0.25], fov: 46, roll: -0.02 };
  if (f < F.f0) return S;
  // 2. riding beside it, a little behind, the arrow centre-right with room ahead (an 8 f take-off, rides 29 f)
  const ride = (g: number): Shot => {
    const A = arrowAt(0, g), d = A.dir, P = A.pos, r = lerp(3.4, 2.6, (g - F.f0) / 24);
    return { pos: [P[0] + sv[0] * r - d[0] * 0.9, P[1] + 0.35 + 0.8 * (1 - clamp01((g - F.f0) / 14)) - d[1] * 0.9, P[2] + sv[2] * r - d[2] * 0.9], look: [P[0] - d[0] * 0.55, P[1] - d[1] * 0.55, P[2] - d[2] * 0.55], fov: 48, roll: 0.03 };
  };
  // 3. above and behind (6 f swing): the arrow points up the frame at the target; the lens brakes ~2 m short 4 f before HIT
  const T = F.T, UP = HIT - 12;
  const behind = (g: number): Shot => {
    const A = arrowAt(0, Math.min(g, HIT - 4)), d = A.dir, P = A.pos;
    return { pos: [P[0] - d[0] * 2.7 + sv[0] * 0.25, P[1] - d[1] * 2.7 + 0.42, P[2] - d[2] * 2.7 + sv[2] * 0.25], look: [T[0], T[1] + 0.25, T[2]], fov: 58, roll: 0 };
  };
  if (f < UP) return blendS(S, ride(f), ez((f - F.f0) / 8));
  if (f <= HIT) return blendS(ride(f), behind(f), smooth((f - UP) / 6));
  // 4. it eases back off the target (toward the wall, up and to the side) until the whip to the pharaoh @391
  const B = behind(HIT), e = ez((f - HIT) / 20), M: V3 = [(TARGETS[0][0] + TARGETS[1][0]) / 2, 1.5, (TARGETS[0][2] + TARGETS[1][2]) / 2];
  return { pos: [B.pos[0] - hd[0] * 2.4 * e + sv[0] * 1.5 * e, B.pos[1] + 0.7 * e, B.pos[2] - hd[2] * 2.4 * e + sv[2] * 1.5 * e], look: L3(B.look, M, e), fov: lerp(60, 50, e), roll: 0 };
};
/** turn a framing's look about its lens (the whip swing) */
const yawLook = (c: Shot, a: number): Shot => {
  if (!a) return c;
  const vx = c.look[0] - c.pos[0], vz = c.look[2] - c.pos[2];
  return { ...c, look: [c.pos[0] + vx * Math.cos(a) - vz * Math.sin(a), c.look[1], c.pos[2] + vx * Math.sin(a) + vz * Math.cos(a)] };
};
/** the loose cat: in the soldier's hands, the leap (478-490), sitting by the puff, then the trot out */
export const catAt = (f: number): V3 => { if (f < 496) return [0.7, 0.28, 4.6]; const c = catWalk(f); return [c[0], 0.28, c[2]]; };

const W = WX, A = W2;
/** the soldier in front of the lens whose cat pops in on "cat" (@43) */
export const HOOK_SOLDIER: V3 = [-0.5, 0, 39.1]; // 1 m from the king (user: room so the hands never clip a body)
/** r7 (user 2026-11-04): the handover happens inside the king's pavilion (egypt.ts dressSets, throne at z ~41.7); the
 *  soldiers who laugh stand outside its open right side (screen right while the lens looks +z) */
export const HOOK_Z = 39.1, HOOK_CROWD: V3 = [-5.0, 0, 40.2];
/** r13 shot 2: the aerial over the 20,000 and the fortress landing (front-on, centred, whole pylon + obelisks) */
// r13b (verifier: the fortress was off-screen during the aerial, then filled the frame 6 f later): the aerial sits behind
// the army, the ranks filling the lower two thirds and the fortress small on the top-third horizon from the start
// r14 (user: "slow down the aerial view, I can't see the soldiers on 20,000"): the aerial is lower (10 m) and drifts
// slowly forward over the ranks for 30 f before the flight; the fortress stays small on the top-third horizon
const ARMY_AER: Shot = { pos: [12, 10, 38], look: [0.1, 2.8, -59.3], fov: 50 };
const ARMY_DRIFT: Shot = { pos: [10.6, 9.0, 30], look: [0.1, 2.8, -59.3], fov: 50 };
// landing past the army front and the king, 2.6 m up (sand <= 20 %), the whole pylon + both obelisks in frame
const FORT_LAND: Shot = { pos: [0, 6, -3], look: [0, 3, -60], fov: 64 }; // r14b: over the front ranks (they line the bottom), obelisks whole
/** r13 shot 6: the lens orbits the sitting cat round to the wall side (the archers right behind it), then flies there */
const CAT_ORBIT = move({ P: [1.1, 0.25, 2.1], az: 118, el: 18, r: 4.6, fov: 46 }, { az: 42, el: 20, r: 6, sy: -0.35 }, 556, 586, 0); // r13b: cat low in frame, the wall behind it
const ARCH_LAND: Shot = { pos: [-58.1, 14.6, -51.6], look: [-58.0, 10.9, -61.5], fov: 47 }; // r14b: high enough that the walkway, not the wall face, fills the bottom // r14 (user: top-down + merlon domes): front-on, level, the laughers whole in an open stretch of the battlement // r13b: higher, looking down onto the walkway: the merlons stay small bumps
/** r14 shot 9: the fortress wide (rising slowly while the doors swing out) and the end framing 8 m outside the mouth */
const GATE_WIDE = line({ pos: [0, 6, -13], look: [0, 9, -60], fov: 64 }, { pos: [0, 6.5, -13] }, 708, 734, 0);
const GATE_END: Shot = { pos: [1.2, 4.0, -49.0], look: [0, 1.5, -62], fov: 50 };
const ltCam = (id: number, A: Pl, B: Partial<Pl>, push = 0.0009) => [{ f: ltStart(id), s: line(A, B, ltStart(id), ltStart(id) + LT_LEN, push) }];
const CAMS: Record<number, Key[]> = {
  // look test r7: one slow move each (skill motion.md), heads ~35-45 % down the frame
  41: ltCam(41, { pos: [-300.0, 0.32, 1.4], look: [-300.7, 1.75, -3.2], fov: 44 }, { pos: [-300.1, 0.3, 0.9] }),           // worm's-eye, looking up
  42: ltCam(42, { pos: [9.2, 1.25, 30.6], look: [7.4, 1.35, 25.6], fov: 40 }, { pos: [9.0, 1.25, 30.2] }),                 // golden, sun behind them
  43: [{ f: ltStart(43), s: (f) => { const z = Math.min(ltWalkZ(f), -9.1); return { pos: [-296.2, 1.35, z + 0.5], look: [-300.4, 1.3, z + 0.3], fov: 48 }; } }], // tracks the walker side-on
  44: ltCam(44, { pos: [0.2, 1.3, 33.6], look: [-0.05, 1.45, 38.6], fov: 42 }, { pos: [0.2, 1.3, 34.1] }),                // inside the pavilion
  45: ltCam(45, { pos: [302.7, 5.0, 6.6], look: [300.05, 0.75, 2.2], fov: 42 }, { pos: [302.5, 4.7, 6.2] }),                  // high angle (real tilt > 35 deg)
  // r12 (ref 13 f56-94: the lens swings round the standing man ~110 deg in ~38 f): one eased orbit from 70 deg on his
  // left to 85 deg on his right, slightly low, full figure; the card turns with it (cast.ts put)
  // r12c benchmark 47: one full circle (az 0 -> 360, front first), the lens rising to 78 deg over his back (az ~180), then
  // dropping to -6 deg (looking up at him) at az ~290 and back to eye level; ~3.4 m out, he stays ~45 % of the height
  47: [{ f: bmStart(47), s: (f) => { const u = clamp01((f - bmStart(47)) / (BM_LEN - 1)), a = 360 * (0.5 * glide(u) + 0.5 * u);
    const el = a < 180 ? 5 + 73 * glide(a / 180) : a < 290 ? 78 - 84 * glide((a - 180) / 110) : -6 + 11 * glide((a - 290) / 70);
    return orbit({ P: [BM_HERO[0], 0.95, BM_HERO[2]], az: a, el, fov: 46, r: 3.4 }); } }],
  // benchmark 48: he strolls; the lens circles him once (from his front), rising to 50 deg on the far side, the look on him
  48: [{ f: bmStart(48), s: (f) => { const u = clamp01((f - bmStart(48)) / (BM_LEN - 1)), h = (Math.atan2(BM_DIR[0], BM_DIR[1]) * 180) / Math.PI;
    const a = h + 360 * (0.5 * glide(u) + 0.5 * u), el = 8 + 42 * Math.sin(Math.PI * glide(u)) ** 2, w = bmWalk(f - 3);
    return orbit({ P: [w[0], 0.95, w[2]], az: a, el, fov: 46, r: 3.6 }); } }],
  46: [{ f: ltStart(46), s: move({ P: [10.0, 0.95, 20.0], az: -70, el: 6, fov: 40, H: 1.75, k: 0.5 }, { az: 85, el: 9 }, ltStart(46) + 2, ltStart(46) + 70, 0.0008) }],
  // motion test: the lens backs away in front of the walker (ref 13), eases into a 3/4 low two-plane framing as he stops
  // (the runner's lane behind him), creeps in on the laugh, then sinks with him as he collapses onto the ground
  1: [{ f: 0, s: (f) => { const z = mtHeroZ(f); return { pos: [MT_X + 0.9, 1.35, z + 5.4], look: [MT_X - 0.5, 1.45, z], fov: 40 }; } }, // r2: the friend waits at screen left; heads ~40 % down (LESSONS 3)
    { f: 36, dur: 34, s: line({ pos: MT_CAM, look: MT_LOOK, fov: 40 }, {}, 0, 1, 0.0009, 70) },
    { f: MT_SIT - 2, dur: 26, s: line({ pos: [MT_X + 0.35, 1.05, MT_STOP_Z + 4.6], look: [MT_X - 0.5, 1.2, MT_STOP_Z - 2.0], fov: 40 }, {}, 0, 1, 0.0012, MT_SIT + 24) }],
  // ---- r10 2: "You see, 20,000 soldiers are lined up outside a giant Egyptian fortress": ONE move. Side-on and
  // zoomed out on the whole army (ref 02 "marched"), crane up and back into an aerial over the ranks, then fly on over
  // them to the giant fortress (archers on the walls, gates shut) and end low at the gate with the walls towering
  // r13 (user: "the fortress animation sits way too long whereas the 20k soldiers stays little"): the army holds to @216
  // (low side-on to @182, the crane up over the ranks, a drift), then ONE ref-13 flight skims low over the ranks and
  // rushes at the fortress, braking into the same front-on landing @246; 11 f on the gate before the whip @257
  2: [{ f: 140, s: line({ pos: [58, 2.4, 16], look: [0, 2.2, 12], fov: 40 }, { pos: [56.5, 2.7, 9], look: [0, 2.4, 8.5] }, 140, 168, 0) },
    { f: 160, dur: 34, s: (f) => ({ ...ARMY_AER, pos: L3(ARMY_AER.pos, ARMY_DRIFT.pos, smooth((f - 194) / 30)) }) },
    { f: 224, cut: true, s: fly(ARMY_DRIFT, FORT_LAND, [3, 6.5, 6], 224, 250, 0.9) },
    { f: 250, cut: true, s: (f) => dolly(FORT_LAND.pos, FORT_LAND.look, pushK(f, 250, 0.0025), { fov: 64 }) }],
  // "each holding a cat over his shield": three soldiers clear in front, the ranks behind blurred, a slow truck
  3: [{ f: 259, s: move({ P: [-1.4, 1.05, 6], az: 212, el: 6, H: 1.75, k: 0.4, fov: 44, sy: -0.06 }, { P: [0.9, 1.05, 6], az: 198 }, 263, 320, 0.0012) }],
  // "But Egypt has the best archers in the world": whip in beside an arrow in slow motion, ride with it, brake short of the
  // target, it thunks into the gold; ease back to the target row, every bullseye already hit, the archers on the wall
  4: [{ f: 316, s: arrowCam }],
  // "and they aren't about to run from a bunch of cats": the pharaoh on his throne, petting his cat; the lens arcs round
  5: [{ f: 382, s: move({ P: [THRONE_P[0], THRONE_P[1] + 0.35, THRONE_P[2] + 0.5], az: 16, el: 1, H: 1.6, k: 0.42, fov: 40, sy: -0.04 }, { az: -12 }, 386, 443, 0.0012) }],
  // ---- r11 6: ONE take (user: "from the cat licking paw to the archer laughing make it a single camera movement, like
  // the railroad scene where the camera moves to the far place"): the soldier and his cat (medium) -> it drops, the lens
  // follows it at cat height -> it sits and licks, the lens cranes up -> the lens flies off over the plain to the wall
  // (ref 13: a fast fly to a far place) and lands high outside the parapet on the archers bursting out laughing -> trucks
  // left along the wall and drops in front of the kiosk as the pharaoh mocks the cats
  6: [{ f: 439, s: move({ P: [1.0, 1.0, 6], az: 204, el: 5, H: 1.7, k: 0.42, fov: 44, sy: -0.05 }, { az: 196 }, 443, 482, 0.0015) },
    { f: 480, dur: 24, s: move({ P: [0.9, 0.28, 4.6], az: 100, el: 4, r: 2.4, fov: 48 }, { az: 118 }, 496, 552, 0, 496, (f) => catAt(f)) },
    // r13 (user: camera moves should flow like the railroad fly to a far place): orbit the licking cat round until the wall
    // sits right behind it, then ONE flight up and over the plain straight at the laughing archers (no swing, no chain)
    { f: 554, dur: 26, s: CAT_ORBIT },
    { f: 588, cut: true, s: fly(CAT_ORBIT(588), ARCH_LAND, [-44, 17, -24], 588, 618, 0.55) }, // rises over the wall top early: the archers in view from ~600
    { f: 618, cut: true, s: (f) => dolly(ARCH_LAND.pos, ARCH_LAND.look, pushK(f, 618, 0.0015), { fov: 47 }) },
    // r12 (user: "the pharaoh scene needs to hold a little more"): on him until the dissolve @712 (was 693)
    { f: 634, dur: 26, s: move({ P: [WX_K, WALL_H + 1.45, -64.5], az: 15, el: 3, r: 3.9, fov: 54 }, { az: 34, el: 8, r: 4.3, sx: 0.12 }, 650, 712, 0) }],
  // r13 (user: "this scene needs a rework"; r12 sat a 0.5 m lens under the lintel, the soldiers tiny in a brick box): ONE
  // take. Front-on and centred on the pylon (obelisks wholly out of frame) as the doors swing out on the column; on "he
  // has" the lens cranes in, down and a little right to 5 m up before the mouth (the soffit only a thin band, never a
  // brick ceiling), the column marching out straight at it
  // r13b (verifier): opens on the shot-2 fortress wide (cornices, flagpoles and obelisks whole) as the doors swing out,
  // then ONE dolly straight in that brakes 8 m outside the mouth with the lintel above the frame: the column fills it
  9: [{ f: 708, s: GATE_WIDE }, // a slow rise, no push: the obelisks stay whole
    // r13c (verifier 2: the dolly still passed through a lintel / brick-box view at 746-752): tilt down onto the gate
    // mouth first while still far out (the lintel leaves the top of the frame), then dolly in to the final framing
    { f: 720, cut: true, s: fly(GATE_WIDE(720), GATE_END, [0.6, 5.4, -30], 720, 762, 0.45) },
    { f: 762, cut: true, s: line(GATE_END as Pl, { pos: [1.1, 4.05, -48.7] }, 762, 772, 0) }], // a slight drift back: the files never hit the frame edge
  // "So the king walks his cats right up to the front line, and just waits": front 3/4 at ground level, the lens backing
  // away at his speed (ref 13 walk), his army behind him; a crane up to the side shows the Egyptian line ahead
  10: [{ f: 764, s: (f) => { const z = pFront(Math.max(f, 758)) - 1.0; return { pos: [2.5, 1.35, z - 4.8], look: [0.15, 1.05, z], fov: 44 }; } },
    { f: 818, dur: 26, s: move({ P: [0, 1.2, -17], az: 152, el: 4, r: 5.4, fov: 44 }, { az: 24, el: 34, r: 10, sy: -0.25 }, 822, 860, 0) }],
  // ---- r11 11: ONE take on the line at sunrise (was 8 takes): from the Persian side up to the line -> the first archer
  // drops his bow -> a truck to the second -> crane up over the whole line as the bows ripple down -> the pharaoh starts
  // running, the lens swoops down and runs with him -> the two archers arguing -> (user: "the talking scene ... to 'you
  // see ... face' make one continuous camera movement, not a transition") a craning swing over the sand between the two
  // armies round to the kitten in the Persian front rank
  11: [{ f: 856, s: line({ pos: [0.6, 3.0, -20.5], look: [0, 3.8, -62], fov: 44 }, { pos: [0.4, 4.2, -21.5], look: [0, 4.8, -62] }, 856, 905, 0.0015) },
    { f: 899, dur: 24, s: move({ P: [0.5, 1.0, -36], az: -14, el: 3, H: 1.7, k: 0.42, fov: 44, sy: -0.05 }, { az: -5 }, 905, 945, 0.0018) },
    { f: 939, dur: 18, s: move({ P: [-1.0, 1.0, -36], az: 12, el: 3, H: 1.7, k: 0.42, fov: 44, sy: -0.05 }, { az: 6 }, 945, 965, 0.002) },
    { f: 962, dur: 28, s: move({ P: [2, 1.0, -37.5], az: 38, el: 18, r: 18, fov: 48 }, { P: [-4, 1.0, -37.5], az: 16, el: 14 }, 965, 1012, 0) },
    // r12 (user: "the pharaoh running is a bit out of the screen and suddenly teleports to the back"): the lens runs with
    // him the whole way, whole body centred (k .40, never closer), swinging round in front of him as he slows; then it
    // backs off along the same side, so he stays centred between the two archers who step out (no swing, no jump)
    { f: 994, dur: 26, s: move({ P: [-6, 1.1, -33.6], az: 48, el: 4, H: 1.9, k: 0.4, fov: 44, sy: -0.04 }, { az: 30 }, 1020, 1060, 0, 1006, (f) => [runX(Math.max(f, 1010)), 1.1, -33.6]) },
    { f: 1054, dur: 22, s: move({ P: [0, 1.1, -33.6], az: 30, el: 3, H: 1.9, k: 0.4, fov: 44, sy: -0.04 }, { az: 12 }, 1060, 1100, 0, 1060,
      (f) => [runX(Math.min(f, 1102)), 1.1, f < 1095 ? -33.6 : lerp(-33.6, -33.0, (f - 1095) / 12)]) },
    { f: 1100, dur: 18, s: move({ P: [9.3, 1.3, -31.75], az: -26, el: 4, r: 5.7, fov: 40, sy: -0.05 }, { az: -21, r: 5.4 }, 1112, 1166, 0) }, // r15: both archers whole, the anger mark inside the frame // r14: a 3/4 two-shot on the pair
    { f: 1170, dur: 14, s: move({ P: [0, 0.95, -16], az: 200, el: 5, H: 1.6, k: 0.5, fov: 40 }, { az: 190 }, 1184, 1217, 0.002) }],
  // "His own archers shove him all the way back to his chariot.": r11 (user: "framing issue where he can't even be seen"):
  // a side-on truck at 9 m that keeps him and both archers whole on screen right, room ahead (screen left) for the chariot
  19: [{ f: 1213, s: (f) => { const x = Math.max(shoveX(f), CHARIOT[0] + 0.45); return dolly([x + 0.7, 1.25, -28.6], [x + 0.45, 0.75, -34.4], pushK(f, 1217, 0.0012), { fov: 46 }); } }],
  20: [{ f: 1288, s: line({ pos: [1.2, 0.8, -28], look: [0, 2.2, -62], fov: 50 }, { pos: [0.6, 1.0, -41] }, 1292, 1347, 0) }],
  21: [{ f: 1343, s: (f) => { const u = smooth((f - 1343) / 61); return dolly([lerp(3.6, -0.6, u), 1.6, lerp(-24.6, -24.6, u)], [-0.2, 1.3, -19.3], pushK(f, 1343, 0.0035), { fov: 40 }); } }],
  // r11: the temple fly-in and the crane down onto the kneelers are one move
  22: [{ f: 1400, s: line({ pos: [300.6, 8.0, 22], look: [300, 1.5, -12], fov: 48 }, { pos: [300.6, 4.2, 13], look: [300, 3, -21] }, 1404, 1440, 0) },
    { f: 1434, dur: 30, s: line({ pos: [306.4, 1.1, -10.5], look: [300.2, 2.3, -21], fov: 52 }, { pos: [305.6, 1.2, -12.6], look: [300.4, 1.6, -19.5] }, 1440, 1487, 0.0015) }],
  // r11: the street is one move: close on the trip, then the lens cranes up and back over the crowd for the drag
  24: [{ f: 1483, s: hold([-297.65, 1.0, -1.0], [-300.15, 0.84, -4.0], 44, 1483, 0.0025) },
    { f: 1522, dur: 26, s: (f) => { const u = clamp01((f - 1545) / 27), L: V3 = [STREET[0] - 0.3 + 0.8 * u, 1.25, -4.98 - 2.4 * u];
      return dolly(add(L, [1.6, 3.0, 6.2]), L, pushK(f, 1526, 0.0018), { fov: 46, roll: 0 }); } }],
  // ---- r11 26: ONE take to the end. "One cat meant one soldier nobody could shoot" (user: "needs a re-work concept"):
  // an Egyptian archer draws on a Persian soldier, the soldier lifts his cat, the archer freezes and lowers his bow, the
  // archers behind him too; "20,000 meant the biggest army" the lens cranes up to look down the whole front rank, every
  // cat raised; "in Egypt could only watch" it flies to the battlements, the archers dazed; "the enemy walk right in"
  // it rises over the gate tower and looks down into the city as the army pours in
  26: [{ f: 1595, s: move({ P: [-0.3, 1.0, -18.85], az: 172, el: 4, r: 5.6, fov: 44, sy: -0.02 }, { az: 184, r: 4.6 }, 1599, 1672, 0) },
    // r12 (user: "the last scene from 20,000 needs a rework, weirdly framed, the camera movement is weird"): "20,000" =
    // the lens cranes straight up and back over the archer's shoulder (same direction, no swing) until the whole cat army
    // fills the frame, the two-shot small at the bottom; it holds with a push, then whips to the battlements (shot 27)
    { f: 1672, dur: 30, s: (f) => dolly([0.4, 9.5, -34], [0, 2.2, 2], pushK(f, 1702, 0.0018), { fov: 52 }) }],
  // "in Egypt could only watch": the dazed archers and the pharaoh on the walkway, front-on from outside the wall; "the
  // enemy walk right in": the lens cranes up and right (staying outside the wall, clear of the obelisks) to high over the
  // gate, looking down the column marching in between the towers into the packed city; it holds with a push to the end
  27: [{ f: 1718, s: move({ P: [A + 0.6, 11.3, -62.2], az: 8, el: 10, r: 10.5, fov: 36, sy: 0.02 }, { az: 2, r: 9.8 }, 1722, 1762, 0) },
    // (r12b: from above, the gate lintel filled the frame) high out on the plain behind the column, the open gate between
    // the towers, the army's backs streaming in through it
    // (r12c: the straight glide passed 8 m from the left tower, its carving filled the frame) back out first, then right
    { f: 1762, dur: 16, s: () => ({ pos: [-21, 22, -30], look: [-20, 10, -62], fov: 48 }) }, // up and back, still on the walkway
    { f: 1774, dur: 24, s: (f) => dolly([0, 16, -26], [0, 7, -66], pushK(f, 1798, 0.0018), { fov: 58 }) }],
};
/** the king's z as he walks in through the gate (shot 16) */
export const kingInZ = (f: number) => { const t = Math.max(0, f - 1758) / FPS, T = 1.1, u = Math.min(1, Math.max(0, t - T) / 0.5);
  return -57 - 1.4 * (Math.min(t, T) + 0.25 * (1 - (1 - u) ** 2)); }; // walks, then eases to a stop on "in"

// impact kicks: [time s, gain] flipping sign every frame, decaying over 7 f
const KICKS: [number, number][] = [[(MT_HIT + 1) / FPS, 0.35]]; // the runner hits the ground // r10: the arrow hits, the beating
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
/** extra yaw (deg) about the look point, pushing the lens further off the army's z axis: the billboards always face the
 *  lens, so ranks only read 3/4 when the lens sits well off their axis (verifier 2). Takes share one value. */
const YAW: Record<number, number> = {}; // r9: the framing solver sets every angle
const offAxis = (c: Cam, deg = 0): Cam => {
  if (!deg) return c;
  const vx = c.pos[0] - c.look[0], vz = c.pos[2] - c.look[2], th = (-Math.sign(vx * vz) * deg * Math.PI) / 180;
  return { ...c, pos: [c.look[0] + vx * Math.cos(th) - vz * Math.sin(th), c.pos[1], c.look[2] + vx * Math.sin(th) + vz * Math.cos(th)] };
};
export const camAt = (id: number, f: number): Cam => {
  const w = whipYaw(id, f), c0 = offAxis(run(CAMS[id], f), YAW[id]), c = w ? (yawLook(c0, w) as Cam) : c0, a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** r13 forward-flight streak strength for lensblur ZoomBlurEffect: the image of the look point grows by `rate` per frame;
 *  only inside the fly() windows (cranes and pushes stay clean) (ref 13: ~10 f of heavy blur at the peak) */
const FLY_WIN: Record<number, [number, number, number]> = {}; // [from, to, streak gain] (r13c: 6 was mush)
export const zoomAt = (id: number, f: number) => {
  const w = FLY_WIN[id];
  if (!w || f < w[0] || f > w[1]) return 0;
  const a = camAt(id, f), b = camAt(id, f + 1);
  const d: V3 = [a.look[0] - a.pos[0], a.look[1] - a.pos[1], a.look[2] - a.pos[2]], L = Math.hypot(...d) || 1;
  const v = ((b.pos[0] - a.pos[0]) * d[0] + (b.pos[1] - a.pos[1]) * d[1] + (b.pos[2] - a.pos[2]) * d[2]) / L;
  return Math.min(0.1, Math.max(0, v / L - 0.008) * w[2]); // approaching only: pull-backs never streak
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 23);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp. focus defaults to the look point. */
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { id: 41, f: 0, cInf: 5 }, { id: 42, f: 0, cInf: 6 }, { id: 43, f: 0, cInf: 5, focus: (f) => [-300.3, 1.2, Math.min(ltWalkZ(f), -9.1)] },
  { id: 44, f: 0, cInf: 4 }, { id: 45, f: 0, cInf: 3 }, { id: 46, f: 0, cInf: 6, focus: () => [10.0, 1.2, 20.0] },
  { id: 47, f: 0, cInf: 5, focus: () => [BM_HERO[0], 1.1, BM_HERO[2]] }, { id: 48, f: 0, cInf: 5, focus: (f) => { const w = bmWalk(f); return [w[0], 1.1, w[2]]; } },
  // r10/r11: wides and aerials sharp, mediums focused on their subject; flights sharp
  { id: 1, f: 0, cInf: 7, focus: (f) => [MT_X, 1.25, mtHeroZ(f)] }, { id: 1, f: 36, dur: 30, cInf: 6, focus: () => [MT_X - 0.5, 1.25, MT_STOP_Z - 0.1] },
  { id: 2, f: 140, cInf: 0 }, { id: 2, f: 230, dur: 30, cInf: 1.5 },
  { id: 3, f: 259, cInf: 10, focus: (f) => [lerp(-1.4, 0.9, (f - 263) / 57), 1.05, 6] },
  { id: 4, f: 316, cInf: 8, focus: () => [SHOOTER[0], SHOOTER[1] + 1.0, SHOOTER[2]] }, { id: 4, f: LOOSE + 1, dur: 7, cInf: 10, focus: (f) => arrowAt(0, Math.min(f, HIT)).pos },
  { id: 4, f: HIT + 2, dur: 12, cInf: 4, focus: () => TARGETS[0] },
  { id: 5, f: 382, cInf: 8, focus: () => [THRONE[0], THRONE[1] + 0.5, THRONE[2] + 0.55] },
  { id: 6, f: 439, cInf: 7, focus: () => [1.0, 1.0, 6] }, { id: 6, f: 484, dur: 16, cInf: 6, focus: (f) => catAt(f) }, { id: 6, f: 556, dur: 22, cInf: 0 },
  { id: 6, f: 614, dur: 8, cInf: 6, focus: () => [-58.0, 11.4, -61.5] }, { id: 6, f: 646, dur: 16, cInf: 8, focus: () => [WX_K, WALL_H + 1.45, -64.5] },
  { id: 9, f: 708, cInf: 0 }, { id: 9, f: 740, dur: 22, cInf: 5, focus: (f) => [0, 1.4, GATE_FRONT + gateMarch(f)] },
  { id: 10, f: 764, cInf: 7, focus: (f) => [0, 1.05, pFront(Math.max(f, 758)) - 1.0] }, { id: 10, f: 824, dur: 30, cInf: 0 },
  { id: 11, f: 856, cInf: 0 }, { id: 11, f: 899, dur: 20, cInf: 7, focus: () => [0.5, 1.0, -36] }, { id: 11, f: 939, dur: 14, cInf: 7, focus: () => [-1.0, 1.0, -36] },
  { id: 11, f: 962, dur: 20, cInf: 2 }, { id: 11, f: 1006, dur: 20, cInf: 6, focus: (f) => [runX(Math.max(f, 1010)), 1.1, -33.6] },
  { id: 11, f: 1054, dur: 10, cInf: 7, focus: (f) => [runX(Math.min(f, 1102)), 1.25, -34] }, { id: 11, f: 1100, dur: 14, cInf: 20, focus: () => [9.95, 1.5, -31.8] },
  { id: 11, f: 1172, dur: 6, cInf: 1 }, { id: 11, f: 1180, dur: 8, cInf: 8, focus: () => [0, 0.95, -16] },
  { id: 19, f: 1213, cInf: 5, focus: (f) => [Math.max(shoveX(f), CHARIOT[0] + 0.45) + 0.4, 1.0, -34.4] },
  { id: 20, f: 1288, cInf: 4, focus: () => [0, 1.2, -42] }, { id: 21, f: 1343, cInf: 6 },
  { id: 22, f: 1400, cInf: 0 }, { id: 22, f: 1436, dur: 24, cInf: 3, focus: () => [TEMPLE[0], 1.2, -17.3] },
  { id: 24, f: 1483, cInf: 4, focus: () => [STREET[0] - 0.2, 0.7, -4.3] }, { id: 24, f: 1524, dur: 20, cInf: 7, focus: (f) => [STREET[0] - 0.3 + 0.8 * clamp01((f - 1545) / 27), 1.0, -4.98 - 2.4 * clamp01((f - 1545) / 27)] },
  { id: 26, f: 1595, cInf: 8, focus: () => [-0.4, 1.2, -18.9] }, { id: 26, f: 1672, dur: 24, cInf: 0 },
  { id: 27, f: 1718, cInf: 3, focus: () => [A + 0.6, 11.3, -62.2] }, { id: 27, f: 1764, dur: 22, cInf: 0 },
];

export const dofAt = (f: number, id = shotAt(f).id) => {
  const L = DOF.filter((d) => d.id === id);
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f, id);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts kitClone() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
