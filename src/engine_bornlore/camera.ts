// Camera grammar shared by every short (moved verbatim from catarmy/story.ts 2026-11-11): the framing solver (orbit),
// eased moves (move / line), the ref-13 flight (fly), push-ins, and timeline() which turns one story's SHOTS + CAMS +
// whips + kicks + DOF into the per-frame functions the engine reads (camAt, layersAt, dofAt, ...).
import type { LightName } from "./lights";
import { FPS, FRAME, V3, clamp01, smooth, lerp } from "./math";

export type Light = LightName;
/** sunW (Harald r1): a WORLD direction toward the sun, for a continuous take split over several shot ids */
export type ShotDef = { id: number; a: number; b: number; light: Light; place: string; sunAz?: number; sunEl?: number; sunW?: V3;
  /** named set groups (plug.GROUPS) hidden in this shot: the past vs the present, memory litter (Harald r1) */
  hide?: string[];
  /** a CSS filter on this shot's picture, e.g. "saturate(1.28) contrast(1.3) brightness(0.8)" (Pudding r5 per-take grade:
   *  night takes, washed or over-saturated rooms) */
  css?: string };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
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
export const pushK = (f: number, f0: number, rate: number, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a held framing that creeps in: pos -> look, fov, push rate from f0 (optional punch) */
export const hold = (pos: V3, look: V3, fov: number, f0: number, rate = 0.0025, roll = 0, punch = 0) => (f: number): Shot =>
  dolly(pos, look, pushK(f, f0, rate, punch), { fov, roll });
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- r9 framing solver ----------------
// User 2026-11-04: "there is always an issue with the framing: too zoomed in, or left, or right, or down". Every shot is
// now placed by numbers instead of hand-typed lens positions: the focal point P sits at screen (sx, sy) in ndc (+ = right
// / up), a subject H metres tall fills k of the frame height (skill: heroes ~35-55 %), seen from orbit azimuth az (deg,
// 0 = from +z, 90 = from +x) and elevation el (deg, + = from above). world.ts frames by lens shift with the look point
// FRAME_UP (0.16 ndc) above the centre; the look point is offset so P lands where asked.
export type Orb = { P: V3; az: number; el: number; fov: number; r?: number; H?: number; k?: number; sx?: number; sy?: number; roll?: number };
const FRAME_NDC = 0.16;
export const orbit = (o: Orb): Shot => {
  const tv = Math.tan((o.fov * Math.PI) / 360), th = (tv * FRAME.W) / FRAME.H;
  const r = o.r ?? (o.H ?? 1.7) / (2 * (o.k ?? 0.45) * tv);
  const a = (o.az * Math.PI) / 180, e = (o.el * Math.PI) / 180;
  const d: V3 = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const hl = Math.hypot(d[0], d[2]) || 1, R: V3 = [d[2] / hl, 0, -d[0] / hl]; // screen right, seen from the lens
  const sx = o.sx ?? 0, sy = o.sy ?? 0;
  return { pos: [o.P[0] + d[0] * r, o.P[1] + d[1] * r, o.P[2] + d[2] * r],
    look: [o.P[0] - R[0] * sx * r * th, o.P[1] - (sy - FRAME_NDC) * r * tv, o.P[2] - R[2] * sx * r * th], fov: o.fov, roll: o.roll ?? 0 };
};
/** skill: eased moves that never stop dead (about 60 % eased, 40 % linear) */
export const ez = (u: number) => { const x = clamp01(u); return 0.6 * glide(x) + 0.4 * x; };
/** Harald H1: a camera parameter easing through timed legs [from, to, value] (each leg blends from where the previous left it) */
export const tw = (v0: number, K: number[][], f: number) => K.reduce((v, [a, b, x]) => v + (x - v) * ez((f - a) / (b - a)), v0);
/** one shot = framing A easing to framing B over [g0, g1] (its one motivated move) plus a slow push-in from p0; `follow`
 *  makes P track a moving subject, the look trailing it by 3 f */
export const move = (A: Orb, B: Partial<Orb>, g0: number, g1: number, push = 0.0015, p0 = g0, follow?: (f: number) => V3) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), L = (x: number, y: number | undefined) => (y === undefined ? x : x + (y - x) * u);
  const P0 = follow ? follow(f - 3) : A.P, P: V3 = B.P && !follow ? [L(A.P[0], B.P[0]), L(A.P[1], B.P[1]), L(A.P[2], B.P[2])] : P0;
  const o: Orb = { P, az: L(A.az, B.az), el: L(A.el, B.el), fov: L(A.fov, B.fov), sx: L(A.sx ?? 0, B.sx), sy: L(A.sy ?? 0, B.sy), roll: L(A.roll ?? 0, B.roll) };
  const grow = Math.exp(push * Math.max(0, f - p0));
  if (A.r !== undefined) o.r = L(A.r, B.r) / grow; else { o.H = A.H; o.k = L(A.k ?? 0.45, B.k) * grow; }
  return orbit(o);
};
export type Pl = { pos: V3; look: V3; fov: number; roll?: number };
/** an explicit lens path (ground-level and gate shots): A eases to B over [g0, g1], plus a slow push from p0 */
export const line = (A: Pl, B: Partial<Pl>, g0: number, g1: number, push = 0.0012, p0 = g0) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), M = (x: V3, y?: V3): V3 => (y ? [x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u, x[2] + (y[2] - x[2]) * u] : x);
  return dolly(M(A.pos, B.pos), M(A.look, B.look), pushK(f, p0, push), { fov: A.fov + ((B.fov ?? A.fov) - A.fov) * u, roll: A.roll ?? 0 });
};

/** r13 the reference's flight to a far place (ref 13 railroad f262-300: up out of the canyon, the far town level on the
 *  horizon, a rush with streaks, a hard brake into the new framing). ONE move A -> B over [f0, f1]: the look settles on
 *  the destination by `lookBy` of the move, the lens path bends through C, the image of B's look point grows at a
 *  log-uniform rate (perceived-uniform approach) on a smootherstep with a late peak; zoomAt adds the streaks. */
export const fly = (A: Shot, B: Shot, C: V3, f0: number, f1: number, lookBy = 0.4) => (f: number): Shot => {
  const x = clamp01((f - f0) / (f1 - f0)), u = glide(x ** 1.2);
  const dA = dist(A.pos, B.look), dB = dist(B.pos, B.look);
  const s = Math.abs(dA - dB) < 1e-6 ? u : (dA - dA ** (1 - u) * dB ** u) / (dA - dB);
  const q = (i: number) => (1 - s) ** 2 * A.pos[i] + 2 * (1 - s) * s * C[i] + s * s * B.pos[i];
  return { pos: [q(0), q(1), q(2)], look: L3(A.look, B.look, smooth(x / lookBy)), roll: lerp(A.roll ?? 0, B.roll ?? 0, u),
    fov: (360 / Math.PI) * Math.atan(tanH(A.fov ?? 40) ** (1 - u) * tanH(B.fov ?? 40) ** u) };
};
export const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const blendS = (a: Shot, b: Shot, k: number): Shot => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
/** turn a framing's look about its lens (the whip swing) */
const yawLook = (c: Shot, a: number): Shot => {
  if (!a) return c;
  const vx = c.look[0] - c.pos[0], vz = c.look[2] - c.pos[2];
  return { ...c, look: [c.pos[0] + vx * Math.cos(a) - vz * Math.sin(a), c.look[1], c.pos[2] + vx * Math.sin(a) + vz * Math.cos(a)] };
};
/** extra yaw (deg) about the look point, pushing the lens further off the army's z axis: the billboards always face the
 *  lens, so ranks only read 3/4 when the lens sits well off their axis (verifier 2). Takes share one value. */
const offAxis = (c: Cam, deg = 0): Cam => {
  if (!deg) return c;
  const vx = c.pos[0] - c.look[0], vz = c.pos[2] - c.look[2], th = (-Math.sign(vx * vz) * deg * Math.PI) / 180;
  return { ...c, pos: [c.look[0] + vx * Math.cos(th) - vz * Math.sin(th), c.pos[1], c.look[2] + vx * Math.sin(th) + vz * Math.cos(th)] };
};

/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp. focus defaults to the look point. */
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export type TimelineCfg = {
  SHOTS: ShotDef[]; CAMS: Record<number, Key[]>;
  /** whip pans (cut at the blur peak): next shot id -> [previous id, frame] */
  WHIP_CUTS: Record<number, [number, number]>;
  /** [frame, horizontal blur px at 1080 wide] */
  WHIPS: [number, number][];
  /** impact kicks: [time s, gain] flipping sign every frame, decaying over 7 f */
  KICKS: [number, number][];
  YAW: Record<number, number>;
  /** forward-flight streak windows: shot id -> [from, to, streak gain] */
  FLY_WIN: Record<number, [number, number, number]>;
  DOF: Dof[];
  /** dissolve length into every take that is not a whip cut (8 f linear dissolves, ref2) */
  xfade?: number;
};
/** one story's timeline: every per-frame camera / layer / lens function the engine reads */
export const timeline = (c: TimelineCfg) => {
  const { SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF } = c;
  const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(1).filter((s) => !WHIP_CUTS[s.id]).map((s) => [s.id, c.xfade ?? 7]));
  const whipBlur = (f: number) => WHIPS.reduce((m, [cf, a]) => { const n = f - cf; return n < -5 || n > 5 ? m : Math.max(m, a * Math.exp(-((n + 0.5) ** 2) / 6)); }, 0);
  /** extra lens yaw (rad) during the whip: accelerating out of the previous shot, decelerating into the next */
  const whipYaw = (id: number, f: number) => {
    for (const [nx, [pv, W]] of Object.entries(WHIP_CUTS)) {
      if (id === pv && f > W - 6 && f < W + 4) return 0.9 * ((Math.min(f, W) - (W - 6)) / 6) ** 3;
      if (id === Number(nx) && f < W + 7) return -0.8 * (1 - Math.max(0, f - W) / 7) ** 3;
    }
    return 0;
  };
  const shotOf = (id: number) => SHOTS.find((s) => s.id === id) ?? SHOTS[0];
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  /** layers to draw at frame f: base shot, plus the next shot fading in during a dissolve */
  const layersAt = (f: number): { id: number; alpha: number }[] => {
    for (let k = 1; k < SHOTS.length; k++) {
      const s = SHOTS[k], x = XFADE[s.id];
      if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: SHOTS[k - 1].id, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 0.5) / x }];
    }
    return [{ id: shotAt(f).id, alpha: 1 }];
  };
  const kickAt = (t: number) => {
    let a = 0;
    for (const [t0, g] of KICKS) {
      const n = Math.floor((t - t0) * FPS + 1e-6);
      if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
    }
    return a;
  };
  const camAt = (id: number, f: number): Cam => {
    const w = whipYaw(id, f), c0 = offAxis(run(CAMS[id], f), YAW[id]), cc = w ? (yawLook(c0, w) as Cam) : c0, a = kickAt(T(f));
    if (!a) return cc;
    const d: V3 = [cc.look[0] - cc.pos[0], cc.look[1] - cc.pos[1], cc.look[2] - cc.pos[2]];
    const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
    const m = (3 / 640) * Math.tan((cc.fov * Math.PI) / 360) * L * a;
    return { ...cc, look: [cc.look[0] - (d[2] / h) * m, cc.look[1] + 0.6 * m, cc.look[2] + (d[0] / h) * m], roll: cc.roll + a * 0.004 };
  };
  /** r13 forward-flight streak strength for lensblur ZoomBlurEffect: the image of the look point grows by `rate` per frame;
   *  only inside the fly() windows (cranes and pushes stay clean) (ref 13: ~10 f of heavy blur at the peak) */
  const zoomAt = (id: number, f: number) => {
    const w = FLY_WIN[id];
    if (!w || f < w[0] || f > w[1]) return 0;
    const a = camAt(id, f), b = camAt(id, f + 1);
    const d: V3 = [a.look[0] - a.pos[0], a.look[1] - a.pos[1], a.look[2] - a.pos[2]], L = Math.hypot(...d) || 1;
    const v = ((b.pos[0] - a.pos[0]) * d[0] + (b.pos[1] - a.pos[1]) * d[1] + (b.pos[2] - a.pos[2]) * d[2]) / L;
    return Math.min(0.1, Math.max(0, v / L - 0.008) * w[2]); // approaching only: pull-backs never streak
  };
  /** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
  const keyEnd = (id: number, f: number) => {
    let e = 0;
    for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 23);
    return Math.max(f, e);
  };
  const dofAt = (f: number, id = shotAt(f).id) => {
    const L = DOF.filter((d) => d.id === id);
    let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
    const d = L[i], p = L[Math.max(0, i - 1)];
    const k = d.dur ? glide((f - d.f) / d.dur) : 1;
    return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
  };
  const focusAt = (id: number, f: number): V3 => {
    const d = dofAt(f, id);
    return d.focus ? d.focus(f) : camAt(id, f).look;
  };
  /** Harald scene A v3: camera motion blur [x px, y px] at 1080 wide from how fast the look point sweeps the frame; light
   *  (> 40 px/f, <= 9 px; user v4: "too much blur on the talker"); none across a cut */
  const motionBlur = (f: number): [number, number] => {
    const sa = shotAt(f); if (shotAt(f + 1).id !== sa.id) return [0, 0];
    const a = camAt(sa.id, f), b = camAt(sa.id, f + 1);
    const fw = [b.look[0] - b.pos[0], b.look[1] - b.pos[1], b.look[2] - b.pos[2]], L = Math.hypot(fw[0], fw[1], fw[2]) || 1;
    const F = [fw[0] / L, fw[1] / L, fw[2] / L], rl = Math.hypot(F[0], F[2]) || 1, R = [-F[2] / rl, 0, F[0] / rl];
    const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const v = [a.look[0] - b.pos[0], a.look[1] - b.pos[1], a.look[2] - b.pos[2]], z = v[0] * F[0] + v[1] * F[1] + v[2] * F[2];
    if (z < 0.3) return [0, 0];
    const fpx = 960 / Math.tan((b.fov * Math.PI) / 360), dx = Math.abs(((v[0] * R[0] + v[2] * R[2]) / z) * fpx), dy = Math.abs(((v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / z) * fpx);
    const mb = (s: number) => (s > 40 ? Math.min(9, 0.1 * (s - 30)) : 0);
    return [mb(dx), mb(dy)];
  };
  return { XFADE, whipBlur, motionBlur, shotOf, shotAt, layersAt, kickAt, camAt, zoomAt, keyEnd, dofAt, focusAt };
};
export type Timeline = ReturnType<typeof timeline>;

/** Harald scene D v1 (ported 2026-11-11): a Hermite glide through timed knots (velocity from the neighbours, zero at the
 *  ends). The camera has its own path and never copies an actor's stops and starts (CORE §3). */
export const knotPath = (K: { f: number; pos: V3; look: V3; fov: number }[]) => (f: number): Shot => {
  const ff = Math.max(K[0].f, Math.min(K[K.length - 1].f, f)); let i = 0; while (i < K.length - 2 && ff > K[i + 1].f) i++;
  const a = K[i], b = K[i + 1], T = b.f - a.f, u = (ff - a.f) / T, u2 = u * u, u3 = u2 * u;
  const vel = (j: number, key: "pos" | "look"): V3 => (j === 0 || j === K.length - 1 ? [0, 0, 0] : ([0, 1, 2].map((c) => (K[j + 1][key][c] - K[j - 1][key][c]) / (K[j + 1].f - K[j - 1].f)) as V3));
  const h = (key: "pos" | "look"): V3 => { const va = vel(i, key), vb = vel(i + 1, key); return [0, 1, 2].map((c) => (2 * u3 - 3 * u2 + 1) * a[key][c] + (u3 - 2 * u2 + u) * T * va[c] + (-2 * u3 + 3 * u2) * b[key][c] + (u3 - u2) * T * vb[c]) as V3; };
  return { pos: h("pos"), look: h("look"), fov: lerp(a.fov, b.fov, smooth(u)) };
};

// ---------------- Harald helpers (ported 2026-11-11) ----------------
/** a point on a sphere round c: azimuth (deg, 0 = from +z), elevation (deg), radius */
export const onSph = (az: number, el: number, r: number, c: V3): V3 => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return [c[0] + Math.sin(a) * Math.cos(e) * r, c[1] + Math.sin(e) * r, c[2] + Math.cos(a) * Math.cos(e) * r]; };
/** the azimuth / elevation / radius of p seen from c (inverse of onSph): orbit a crane from wherever the last key left the lens */
export const sphOf = (p: V3, c: V3) => { const d: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], r = Math.hypot(...d); return { az: (Math.atan2(d[0], d[2]) * 180) / Math.PI, el: (Math.asin(d[1] / r) * 180) / Math.PI, r }; };
/** quadratic bezier a -> b bent toward c (a lens path that rises first, then goes back, CORE §3) */
export const bez3 = (a: V3, c: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) as V3;
