// Goon test (adult comedy gag, 2026-11-11): ONE continuous 8 s take in the bedroom (room.ts). The guy pumps away at his
// desk, clothed, the act shown only as the forearm smear + his strained face (ref "What If Gooning Was an Olympic Sport");
// the door opens behind him, whip to his mum in the doorway, whip back: frozen fist, startle, innocent whistle, drumming
// fingers on the desk; she shuts the door. No VO yet (test), no captions.
export const FPS = 30;
export const TOTAL = 240;
export const D0 = 0; // ground height (kept for the shared engine files)
export type V3 = [number, number, number];
import type { LightName } from "./lights";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);

// ---------------- the gag's clock ----------------
/** door: creaks open 148-160 (he hasn't noticed), shut again 222-236 */
export const OPEN_AT = 148, SHUT_AT = 222;
export const doorOpen = (f: number) => (f < SHUT_AT ? smooth((f - OPEN_AT) / 12) : 1 - smooth((f - SHUT_AT) / 14));
/** whips: to the door (cut core @156), back to him (@184); the smear snaps off inside the second whip */
export const WHIP1 = 152, WHIP2 = 180, FREEZE = 183, STARTLE = 188, INNOCENT = 200;
/** the guy (card at the chair's front edge) and his mum in the hallway just behind the doorway */
export const GUY_P: V3 = [0.2, 0, 0.04];
/** she waits in the hallway behind the shut door, steps INTO the doorway (room side of the jambs, so the oblique lens
 *  never clips her) as it swings open (156-168, under the whip), then steps back out (SHUT_AT - 10 .. + 4) before it
 *  sweeps shut. The open leaf lies at z -1.15 .. -1.45, clear of her line at z -0.9. */
export const MUM_P: V3 = [-2.2 + 0.1, 0, -0.9];
export const MUM_HALL = -2.2 - 0.36;
export const mumX = (f: number) => lerp(MUM_HALL, MUM_P[0], smooth((f - 156) / 12)) - (MUM_P[0] - MUM_HALL) * smooth((f - (SHUT_AT - 10)) / 14); // room.ts X0 - 0.38, DOOR_Z (numbers: room.ts imports build -> story)

// ---------------- shots ----------------
export type Light = LightName;
export type Place = "room";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place; sunAz?: number; sunEl?: number; sunW?: V3 };
/** one take; the key is the desk lamp (camera-relative "sun": ahead-right, low) */
export const SHOTS: ShotDef[] = [{ id: 1, a: 0, b: TOTAL, light: "night", place: "room", sunAz: 62, sunEl: 26 }];
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const XFADE: Record<number, number> = {};
/** whip blur (ref2 whips: 4 f to the core, ~9 f heavy blur), horizontal radius in px at 1080 wide */
const WHIPS: [number, number][] = [[WHIP1 + 4, 60], [WHIP2 + 4, 60]];
export const whipBlur = (f: number) => WHIPS.reduce((m, [c, a]) => { const n = f - c; return n < -5 || n > 5 ? m : Math.max(m, a * Math.exp(-((n + 0.5) ** 2) / 6)); }, 0);
export const FLASH_AT = -1000;
export const shotOf = (id: number) => SHOTS.find((s) => s.id === id) ?? SHOTS[0];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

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
/** Harald H1: a camera parameter easing through timed legs [from, to, value] (each leg blends from where the previous left it) */
export const tw = (v0: number, K: number[][], f: number) => K.reduce((v, [a, b, x]) => v + (x - v) * ez((f - a) / (b - a)), v0);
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

const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
void fly; void line; void T; void add; void L3;

/** hook + escalation: a 3/4 waist-up of him from his right, creeping in (0.16 %/f, then 0.26 %/f on the escalation),
 *  drifting round 6 deg and rolling 3 deg as it gets frantic */
const HEAD: V3 = [GUY_P[0], 1.2, GUY_P[2]];
const hookCam = (f: number): Shot => {
  const g = Math.min(f, WHIP1), grow = Math.exp(0.0016 * Math.min(g, 75) + 0.0026 * Math.max(0, g - 75));
  // from his right side (the desk in front of him stays at screen right, clear of his lap); head at 42 % from the top,
  // a ~1.9 m tall frame at the start (him about half of it), drifting round 30 -> 24 deg
  return orbit({ P: HEAD, az: lerp(30, 24, g / WHIP1), el: 6, fov: 50, H: 1.0, k: 0.42 * grow, sy: 0.16, roll: (3 * Math.PI / 180) * smooth((g - 75) / 75) });
};
const LENS = hookCam(WHIP1).pos;
/** the whip lands on mum in the doorway (same lens: a true pan), tighter lens, creeping */
const MUM_HEAD: V3 = [MUM_P[0], 1.3, MUM_P[2]];
/** after the whip back: a 2-shot, him big in front, mum small in the doorway behind (screen left) */
const TWO: Pl = { pos: [1.9, 1.4, 2.5], look: [-0.85, 0.98, -0.6], fov: 52 }; // mum whole in the doorway at screen left
export const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: hookCam },
    { f: WHIP1, dur: 9, s: hold(LENS, MUM_HEAD, 34, WHIP1 + 9, 0.0035) },
    { f: WHIP2, dur: 9, s: hold(TWO.pos, TWO.look, TWO.fov, WHIP2 + 9, 0.0016) },
  ],
};

// impact kicks: [time s, gain] flipping sign every frame, decaying over 7 f (the startle)
const KICKS: [number, number][] = [[STARTLE / FPS, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) { const n = Math.floor((t - t0) * FPS + 1e-6); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id] ?? CAMS[1], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const zoomAt = (_id: number, _f: number) => 0;
export const keyEnd = (id: number, f: number) => { let e = 0; for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 23); return Math.max(f, e); };

// ---------------- lens ----------------
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 15, focus: () => HEAD },
  { id: 1, f: WHIP1 + 2, dur: 7, cInf: 14, focus: () => MUM_HEAD },
  { id: 1, f: WHIP2 + 2, dur: 7, cInf: 16, focus: () => HEAD },
  // rack to mum as she steps back and pulls the door shut (the payoff beat is hers)
  { id: 1, f: SHUT_AT - 10, dur: 10, cInf: 12, focus: () => [mumX(SHUT_AT - 4), 1.3, MUM_P[2]] },
];
export const dofAt = (f: number, id = shotAt(f).id) => {
  const L = DOF.filter((d) => d.id === id);
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => { const d = dofAt(f, id); return d.focus ? d.focus(f) : camAt(id, f).look; };

/** engine contracts kept from Cat Army (nothing flies, no foreground props in this test) */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
type Flight = { L: V3; T: V3; f0: number; f1: number; u0: number; arc: number };
export const FLIGHTS: Flight[] = [];
export const arrowAt = (_k: number, _f: number) => ({ pos: [0, 0, 0] as V3, dir: [0, 0, 1] as V3, show: false, stuck: false, flying: false, wob: 0 });
