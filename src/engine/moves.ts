// Camera-move library (pipeline v2, build-order item 4, 2026-11-20). The Planner names a move per shot from this list; the
// builder writes it as one CAMS key. Every move frames by the r9 solver (camera.ts orbit: subject P at a screen spot, a body
// H metres tall filling k of the frame) with the CORE §3/§4 bands built in, so framing is a number, not a hand-typed lens:
//   heads 35-45 % from the top (P = the head, sy 0.2), fov 52, a card >= 2.4 m from the lens, two-shots 11-14 deg apart
//   4.5-5.5 m out, aerials 35-70 deg down, ground lens 0.2-0.5 m, every hold creeps 0.15-0.35 %/f, punch 0.6 %/f.
// Speeds (glide <= 60 px/f, crane <= 90, drop <= 130) depend on the frames the plan gives a move. Safe rates, measured by
// scripts/moves_test.mjs on a 1.8 m subject at "full": pushIn / pullBack wide<->full in >= 30 f; orbit <= 1.25 deg/f; crane
// <= 1.2 deg/f; pan <= 0.8 deg/f; aerialDrop 55 -> 8 deg in >= 36 f; flyTo >= 75 f per 120 m; rideBeside <= 0.5 m/f of path speed at 3.5 m
// (a faster projectile: slow the picture clock, CORE speed ramps). camcheck checks every real use.
// MOVES (name: what it is, source):
//   creep        a held framing that creeps in (CORE: no dead stop > 10 f)
//   punch        a creep that jumps to 0.6 %/f for ~1 s on a punch word (ref2 timing)
//   pushIn       wide -> full on one subject (ref2: 61 % of setups ride a slow push)
//   pullBack     full -> wide reveal of where the subject is (rocket note #348 "zoom out to show he went up")
//   orbit        around a standing subject, size kept (bell hook orbit; ref 13 railroad f0-94)
//   crane        up or down round a subject, size kept (CORE: real changes of height every beat)
//   aerialDrop   from 35-70 deg above down onto a hero (CORE: one aerial per beat; drop <= 130 px/f)
//   ground       a 0.3 m lens looking up at a subject, level lens + shift (CORE: one ground lens per beat)
//   follow       a walker / runner from his front 3/4, whole body, centred, never passing the lens (CORE §3)
//   lead         backing away in front of walkers coming at the lens (heist hook: the four down the bank's runner)
//   twoShot      a dialogue 3/4 two-shot, speaker toward the lens, 11-14 deg apart (CORE §4)
//   overShoulder behind A's shoulder onto B, A >= 1 m from the lens (CORE §4 talks)
//   flyTo        a flight to a far place: destination small from frame 0, late speed peak, hard brake (ref 13 via fly())
//   objectFollow a thrown / falling object: 4 f to speed, ease out 10-12 f, held at 35-60 % W (ref2 transitions)
//   rideBeside   ride beside a projectile or vehicle, ~40 f, slow enough to follow (ref 15 via CORE §3)
//   pan          the lens stays, the look turns onto the next subject (rocket war room onto the doorway)
//   zoom         a real fov change on a held framing (rocket shot 24: 52 -> 38 on the blast)
//   bank         a roll ramp added to any move (CORE: 4-5 deg rolls; rocket ride)
// Refs 21/22 (Sniper, Train Sand; measured 2026-11-20, CORE §3 "Ref 21/22 moves"):
//   calm            a framed gag / reaction on a very slow creep (ref 21: holds of 0.3-2 s at <= ~0.1 %/f)
//   mechanismFollow the look slides along an object's path (sand pipe dome -> wheel) onto where it acts (ref 22 0-4 s)
//   passBy          a fixed low lens beside the path: the subject comes at it and passes out of frame (ref 22 16-19 s)
//   topDown         straight down on a route / race with a slow pull-back (ref 22 20-24 s)
//   toolPov         through iron sights / a scope at the eye, aiming in by fov (ref 21 4-6 s)
//   macro           the hero object big on a slow creep, minR waived for objects only (ref 22 45-49 s, ref 21 0-4 s)
//   factProp        a fact prop in the near foreground, the subject behind; rackFocus() pulls focus prop -> subject (ref 21 22-24 s)
//   timeDrift       drift along a growing line of objects while the sky changes (ref 21 34-38 s)
//   rideBeside      (above) with y ~0.4 = the ride-along at wheel / knee height (ref 22 24-28 s)
// A TAKE CHAINS LEGS: one take = several of these moves in a row, one CAMS key per leg (every approved take has 3-7).
import { V3 } from "./math";
import { Dof, L3, Orb, Shot, ez, fly, glide, move, orbit } from "./camera";

export const BAND = { fov: 52, headSy: 0.2, minR: 2.4, creep: 0.0025, punch: 0.006, twoDeg: 12.5, twoMin: 4.5, twoMax: 5.5 };
/** framing sizes: the part of the frame height a 1.8 m body fills (face = a framed face, the only one allowed < 2.4 m) */
export const SIZE = { wide: 0.22, full: 0.45, medium: 0.7, face: 1.6 } as const;
export type Size = keyof typeof SIZE | number;
export type Subj = { at: V3; h?: number };
const kOf = (s: Size) => (typeof s === "number" ? s : SIZE[s]);
const head = (s: Subj): V3 => [s.at[0], s.at[1] + 0.86 * (s.h ?? 1.8), s.at[2]];
/** the framing of one subject from (az, el): head at the band's height, body filling `size`, never closer than minR */
export const frameOn = (s: Subj, az: number, el: number, size: Size = "full", fov = BAND.fov): Orb => {
  const H = s.h ?? 1.8, tv = Math.tan((fov * Math.PI) / 360);
  let r = H / (2 * kOf(size) * tv);
  if (size !== "face") r = Math.max(BAND.minR, r);
  return { P: head(s), az, el, fov, r, sy: BAND.headSy };
};
const at = (o: Orb) => orbit(o);
const lerpO = (A: Orb, B: Orb, u: number): Orb => ({ ...A, az: A.az + (B.az - A.az) * u, el: A.el + (B.el - A.el) * u,
  r: Math.exp(Math.log(A.r!) + (Math.log(B.r!) - Math.log(A.r!)) * u), P: [0, 1, 2].map((i) => A.P[i] + (B.P[i] - A.P[i]) * u) as V3, fov: A.fov + (B.fov - A.fov) * u });

/** creep: hold a framing, pushing in `rate` per frame from f0 */
export const creep = (o: Orb, f0: number, rate = BAND.creep) => (f: number): Shot => at({ ...o, r: o.r! * Math.exp(-rate * Math.max(0, f - f0)) });
/** punch: creep, then 0.6 %/f for n frames from the punch word's frame w (soft 8 f edges) */
export const punch = (o: Orb, f0: number, w: number, n = 30) => (f: number): Shot => {
  let s = BAND.creep * Math.max(0, f - f0);
  for (let i = 0; i < Math.min(Math.max(0, f - w), n); i++) s += (BAND.punch - BAND.creep) * Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8);
  return at({ ...o, r: o.r! * Math.exp(-s) });
};
/** A -> B over [g0, g1] (eased, never stops dead), then a creep */
const glideTo = (A: Orb, B: Orb, g0: number, g1: number) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), o = lerpO(A, B, u);
  return at({ ...o, r: o.r! * Math.exp(-BAND.creep * Math.max(0, f - g1)) });
};
export const pushIn = (s: Subj, az: number, el: number, g0: number, g1: number, from: Size = "wide", to: Size = "full") => glideTo(frameOn(s, az, el, from), frameOn(s, az, el, to), g0, g1);
export const pullBack = (s: Subj, az: number, el: number, g0: number, g1: number, from: Size = "full", to: Size = "wide") => glideTo(frameOn(s, az, el, from), frameOn(s, az, el, to), g0, g1);
export const orbitMove = (s: Subj, az0: number, az1: number, el: number, g0: number, g1: number, size: Size = "full") => glideTo(frameOn(s, az0, el, size), frameOn(s, az1, el, size), g0, g1);
export const crane = (s: Subj, az: number, el0: number, el1: number, g0: number, g1: number, size: Size = "full") => glideTo(frameOn(s, az, el0, size), frameOn(s, az, el1, size), g0, g1);
/** from 35-70 deg above (wide) down to a level full framing */
export const aerialDrop = (s: Subj, az: number, g0: number, g1: number, el0 = 55, el1 = 8) => glideTo(frameOn(s, az, el0, "wide"), frameOn(s, az, el1, "full"), g0, g1);
/** a 0.3 m lens looking up at the subject (level lens + shift up to 35 deg, real tilt past it, world.ts) */
export const ground = (s: Subj, az: number, f0: number, size: Size = "full") => {
  const o = frameOn(s, az, 0, size), lensY = s.at[1] + 0.3;
  const el = (Math.asin(Math.max(-1, Math.min(1, (lensY - o.P[1]) / o.r!))) * 180) / Math.PI; // negative: looking up
  return creep({ ...o, el }, f0);
};
/** follow a mover `path(f)` (feet) from its front 3/4 (`side` +1 = its right, -1 = its left), whole body, the look trailing
 *  3 f (move()'s follow); the azimuth turns with the walking direction, smoothed over +-8 f */
export const follow = (path: (f: number) => V3, side: 1 | -1, f0: number, size: Size = "full", el = 6, off = 40) => {
  const dirAz = (f: number) => { const a = path(f - 8), b = path(f + 8); return (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI; };
  return (f: number): Shot => { const o = frameOn({ at: path(f) }, dirAz(f) + side * off, el, size);
    return move(o, {}, f0, f0 + 1, 0, f0, (g) => head({ at: path(g) }))(f); };
};
/** lead: backing away in front of walkers coming at the lens (straight down their path, slightly low) */
export const lead = (path: (f: number) => V3, f0: number, size: Size = "full") => follow(path, 1, f0, size, 4, 0);
/** a dialogue two-shot of A (speaker, toward the lens) and B: lens 35-65 deg off their axis on A's side, the pair 11-14 deg
 *  apart, 4.5-5.5 m out, aimed between them */
export const twoShot = (A: Subj, B: Subj, f0: number, el = 6) => {
  const ax = B.at[0] - A.at[0], az_ = B.at[2] - A.at[2], d = Math.hypot(ax, az_) || 1;
  const axisAz = (Math.atan2(ax, az_) * 180) / Math.PI; // from A toward B
  const M: V3 = [(A.at[0] + B.at[0]) / 2, A.at[1], (A.at[2] + B.at[2]) / 2];
  // A's side: the lens sits off A's end of the axis, 55 deg from it, so A is nearer and turned toward the lens
  let best: Orb | null = null;
  for (const off of [55, 45, 65, 35]) for (const sg of [1, -1]) {
    const az = axisAz + 180 - sg * off, sep = (r: number) => (2 * Math.atan2((d / 2) * Math.sin((off * Math.PI) / 180), r) * 180) / Math.PI;
    const r = Math.min(BAND.twoMax, Math.max(BAND.twoMin, ((d / 2) * Math.sin((off * Math.PI) / 180)) / Math.tan(((BAND.twoDeg / 2) * Math.PI) / 180)));
    if (sep(r) >= 11 && sep(r) <= 14 && !best) best = { P: head({ at: M, h: Math.max(A.h ?? 1.8, B.h ?? 1.8) }), az, el, fov: BAND.fov, r, sy: BAND.headSy };
  }
  best ??= { P: head({ at: M }), az: axisAz + 125, el, fov: BAND.fov, r: BAND.twoMax, sy: BAND.headSy };
  return creep(best, f0, 0.0018);
};
/** over A's shoulder onto B: the lens 1.2 m behind A and 0.4 m to the side, aimed at B's head */
export const overShoulder = (A: Subj, B: Subj, f0: number, side: 1 | -1 = 1) => {
  const dx = B.at[0] - A.at[0], dz = B.at[2] - A.at[2], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const hA = head(A), hB = head(B);
  const pos: V3 = [hA[0] - ux * 1.2 + side * uz * 0.4, hA[1] + 0.05, hA[2] - uz * 1.2 - side * ux * 0.4];
  return (f: number): Shot => { const k = Math.exp(-0.0018 * Math.max(0, f - f0)); return { pos: [hB[0] + (pos[0] - hB[0]) * k, pos[1], hB[2] + (pos[2] - hB[2]) * k], look: hB, fov: BAND.fov, roll: 0 }; };
};
/** a flight from framing A to framing B over [f0, f1], the path bending through C (default: 40 % up over the midpoint) */
export const flyTo = (A: Orb, B: Orb, f0: number, f1: number, C?: V3) => {
  const a = orbit(A), b = orbit(B), c: V3 = C ?? [(a.pos[0] + b.pos[0]) / 2, Math.max(a.pos[1], b.pos[1]) + 0.4 * Math.hypot(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]), (a.pos[2] + b.pos[2]) / 2];
  return fly(a, b, c, f0, f1);
};
/** an object on `path(f)`: the lens accelerates over 4 f, keeps it at sx (35-60 % W -> ndc -0.3..0.2), eases out over 11 f */
export const objectFollow = (path: (f: number) => V3, az: number, el: number, f0: number, f1: number, size: Size = 0.12) => (f: number): Shot => {
  // the lens' own clock: 3 f behind at the start, catching up over 4 f; over the last 11 f it slows to half speed
  const e = f1 - 11, tc = f < f0 + 4 ? f - 3 * (1 - glide((f - f0) / 4)) : f <= e ? f : e + (Math.min(f, f1) - e) * (1 - 0.25 * ((Math.min(f, f1) - e) / 11));
  return at({ ...frameOn({ at: path(tc), h: 0.6 }, az, el, size), sx: -0.1 });
};
/** ride beside a projectile / vehicle on `path(f)` at `r` m on its `side`, a little behind, looking at it */
export const rideBeside = (path: (f: number) => V3, side: 1 | -1, r = 3.5, y = 0.4) => (f: number): Shot => {
  const a = path(f - 2), b = path(f + 2), d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / d, uz = (b[2] - a[2]) / d, p = path(f);
  return { pos: [p[0] + side * uz * r - ux * 1.2, p[1] + y, p[2] - side * ux * r - uz * 1.2], look: p, fov: BAND.fov, roll: 0 };
};

/** pan: the lens stays at `pos`, the look eases from look0 to look1 over [g0, g1], then creeps */
export const pan = (pos: V3, look0: V3, look1: V3, g0: number, g1: number, fov = BAND.fov) => (f: number): Shot => {
  const k = Math.exp(-BAND.creep * Math.max(0, f - g1)), L = L3(look0, look1, ez((f - g0) / Math.max(1, g1 - g0)));
  return { pos: [L[0] + (pos[0] - L[0]) * k, L[1] + (pos[1] - L[1]) * k, L[2] + (pos[2] - L[2]) * k], look: L, fov, roll: 0 };
};
/** zoom: framing `o` with its fov easing to fov1 over [g0, g1] (the lens stays where `o` puts it) */
export const zoom = (o: Orb, fov1: number, g0: number, g1: number) => (f: number): Shot => {
  const s = orbit(o), u = ez((f - g0) / Math.max(1, g1 - g0));
  return { ...s, fov: o.fov + (fov1 - o.fov) * u };
};
/** bank: any move with a roll easing from deg0 to deg1 over [g0, g1] */
export const bank = (m: (f: number) => Shot, deg0: number, deg1: number, g0: number, g1: number) => (f: number): Shot =>
  ({ ...m(f), roll: ((deg0 + (deg1 - deg0) * ez((f - g0) / Math.max(1, g1 - g0))) * Math.PI) / 180 });

// ---- refs 21/22 moves (2026-11-20, user yes; CORE §3 "Ref 21/22 moves") ----
/** calm: a framed gag / reaction held on a very slow creep (ref 21: 19 holds of 0.3-2 s at <= ~0.1 %/f) */
export const calm = (o: Orb, f0: number) => creep(o, f0, 0.001);
/** mechanismFollow: the look slides along an object's path `path(u)` (u 0..1, e.g. a pipe from the dome down to the wheel),
 *  an `h` m object filling size0 -> size1 of the frame height, eased over [g0, g1], then a creep (ref 22 0-4 s).
 *  Objects only: keep cards >= 1 m from the lens. */
export const mechanismFollow = (path: (u: number) => V3, az: number, el: number, g0: number, g1: number, h = 0.6, size0: Size = 0.5, size1: Size = 0.9) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), k = kOf(size0) + (kOf(size1) - kOf(size0)) * u;
  const r = (h / (2 * k * Math.tan((BAND.fov * Math.PI) / 360))) * Math.exp(-BAND.creep * Math.max(0, f - g1));
  return at({ P: path(u), az, el, fov: BAND.fov, r, sy: 0 });
};
/** passBy: a fixed lens 0.3 m up, `off` m to the `side` of the subject's path at frame `atF`; the look holds the subject
 *  as it comes at the lens and stops turning while it is still far enough that the look turns <= 0.8 deg/f (pan's safe
 *  rate; at 0.4 m/f and 3 m off that is ~9 m out), so the subject then rushes past out of frame (ref 22 16-19 s) */
export const passBy = (path: (f: number) => V3, atF: number, side: 1 | -1, off = 3, lookUp = 1.2) => {
  const a = path(atF - 2), b = path(atF + 2), d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / d, uz = (b[2] - a[2]) / d, p = path(atF);
  const pos: V3 = [p[0] + side * uz * off, p[1] + 0.3, p[2] - side * ux * off];
  const v = d / 4, maxRate = (0.8 * Math.PI) / 180, x = Math.sqrt(Math.max(0, (v * off) / maxRate - off * off)), lead = Math.ceil(x / Math.max(1e-6, v));
  return (f: number): Shot => { const q = path(Math.min(f, atF - lead)); return { pos, look: [q[0], q[1] + lookUp, q[2]], fov: BAND.fov, roll: 0 }; };
};
/** topDown: straight down (84 deg) on a route / race; s.h = the length the frame height covers; a slow pull-back
 *  `rate` per frame from f0 (ref 22 20-24 s: ~0.1 %/f) */
export const topDown = (s: Subj, az: number, f0: number, size: Size = "wide", rate = 0.001) => (f: number): Shot => {
  const o = frameOn(s, az, 84, size);
  return at({ ...o, sy: 0, r: o.r! * Math.exp(rate * Math.max(0, f - f0)) });
};
/** toolPov: through a tool at the eye (the builder puts the iron sights / scope prop just in front of the lens), looking
 *  at `target`, aiming in by narrowing the fov fov0 -> fov1 over [g0, g1] (ref 21 4-6 s, up to ~1.4 %/f) */
export const toolPov = (eye: V3, target: V3, g0: number, g1: number, fov0 = BAND.fov, fov1 = 40) => (f: number): Shot =>
  ({ pos: eye, look: target, fov: fov0 + (fov1 - fov0) * ez((f - g0) / Math.max(1, g1 - g0)), roll: 0 });
/** macro: the hero object big (an `h` m object filling `k` of the frame height) on a slow creep; minR is waived for
 *  objects only (never a card nearer than 1 m). Slow motion is the picture clock's job (CORE speed ramps). */
export const macro = (obj: V3, az: number, el: number, f0: number, h = 0.3, k = 0.6, rate = BAND.creep) =>
  creep({ P: obj, az, el, fov: BAND.fov, r: h / (2 * k * Math.tan((BAND.fov * Math.PI) / 360)), sy: 0 }, f0, rate);
/** factProp: a fact prop (thermometer, map) in the near foreground `near` m past it from the subject, 0.45 m to `side`
 *  so it sits off-centre, the subject behind it; pair with rackFocus (ref 21 22-24 s) */
export const factProp = (prop: V3, s: Subj, side: 1 | -1, f0: number, near = 1.3) => {
  const hd = head(s), dx = prop[0] - hd[0], dz = prop[2] - hd[2], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const pos: V3 = [prop[0] + ux * near + side * uz * 0.45, prop[1] + 0.1, prop[2] + uz * near - side * ux * 0.45];
  return (f: number): Shot => { const k = Math.exp(-BAND.creep * Math.max(0, f - f0));
    return { pos: [hd[0] + (pos[0] - hd[0]) * k, pos[1], hd[2] + (pos[2] - hd[2]) * k], look: hd, fov: BAND.fov, roll: 0 }; };
};
/** rackFocus: one DOF key for take `id` that pulls the focus from `a` (the fact prop) to `b` (the subject) over [f0, f1] */
export const rackFocus = (id: number, f0: number, f1: number, a: V3, b: V3, cInf = 2): Dof =>
  ({ id, f: f0, cInf, focus: (f: number) => L3(a, b, ez((f - f0) / Math.max(1, f1 - f0))) });
/** timeDrift: the lens drifts along a line of objects a -> b `off` m to its `side`, `y` m up, looking `lead` of the line
 *  ahead, over [g0, g1]; the sky change day -> sunset -> night is the look's job (painted sky, CORE §6) (ref 21 34-38 s) */
export const timeDrift = (a: V3, b: V3, g0: number, g1: number, side: 1 | -1 = 1, off = 3, y = 1.4, lead = 0.25) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1;
  const p = L3(a, b, u), q = L3(a, b, Math.min(1, u + lead));
  return { pos: [p[0] + (dz / d) * side * off, a[1] + y, p[2] - (dx / d) * side * off], look: [q[0], q[1] + 0.5, q[2]], fov: BAND.fov, roll: 0 };
};