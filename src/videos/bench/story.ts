// 3-shot benchmark (180 f @ 30 fps) for the Golden Master engine, built on the bridge world:
//   shot 1 (0-59)    daylight setup: strollers on the bridge, slow push-in
//   shot 2 (60-119)  sunset escalation: the column marches in step, deck bouncing; one 23 f symmetric glide wide -> MS
//   shot 3 (120-179) "You see..." pivot: the column has halted, deep night-blue, CU push with a punch and a 4 deg roll
// Camera rules (CLAUDE.md): moves and shot changes are ~23 f symmetric smootherstep eases, never 3 f snaps; every hold
// creeps in (push-in on >= 65 % of frames); no hand-held float.
export const FPS = 30;
export const TOTAL = 180;
export const D0 = 6.0; // bank top + deck height (m)
export const HALF = 27; // towers at z = +-27, span 54 m
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75]; // swing pivot base (x, ground y, z)
export type V3 = [number, number, number];
import type { LightName } from "./lights";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (tau = story time in seconds) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4); // z of the front row, marching toward -z
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1; // 1 Hz cycle = 2 steps/s, footfalls at 0 and 0.5
export const SNAP = 34.62, DROP0 = 36.35, DROP1 = 36.95;
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau); // "a little harder every step"
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26); // 1 on the near half, 0 at the far tower
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;

export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "march" | "fall" | "water" | "bank" | "tourists" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 60, light: "day", crowd: "tourists", tau: (t) => t, towns: true },
  { id: 2, a: 60, b: 120, light: "golden", crowd: "march", tau: (t) => 28 + (t - 2) }, // amp 0.28 -> 0.37 m: the escalation
  { id: 3, a: 120, b: 180, light: "night", crowd: "march", tau: () => 31.6 }, // halted column (cast.ts: HALT_ID stands)
];
/** shot changes: 24 f dissolves eased with the same symmetric smootherstep as the camera (no snaps, no white flash) */
export const XFADE: Record<number, number> = { 2: 24, 3: 24 };
export const FLASH_AT = -1000; // the reference has no full-screen white flash
/** the shot where the column has halted (cast.ts poses it standing) */
export const HALT_ID = 3;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in (eased) during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    // smootherstep of a smootherstep: still a symmetric eased 24 f dissolve, but the see-through middle (alpha 0.15-0.85) is ~6 f, not ~10
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: glide(glide((f - (s.a - x / 2) + 1) / (x + 1))) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export const bridgeState = (id: number, t: number): BridgeState => {
  const tau = SHOTS[id - 1].tau(t);
  if (id === 1) return { bounce: 0, drop: 0, snap: 0, collapsed: false };
  if (id === HALT_ID) return { bounce: 0.06 * Math.sin(2 * Math.PI * 0.7 * t), drop: 0, snap: 0, collapsed: false }; // residual sway
  return { bounce: -amp(tau) * Math.cos(4 * Math.PI * marchPhase(tau)), drop: 0, snap: 0, collapsed: false };
};

// ---------------- camera ----------------
// Every move is a symmetric smootherstep glide (attack = release); the benchmark uses 23 f. Holds push in 0.2-0.35 %/f,
// 0.7 %/f for ~25 f on the punch ("You see..."). Rolls of 2-4 deg over 23 f. Cameras stay put in the world (no tracking
// with the column), so the column walks into the lens and the push reads as a push in every tile of the frame.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const dist = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const tanH = (fov: number) => Math.tan((fov * Math.PI) / 360);
/** Perceived-uniform blend: image scale ~ 1/distance, so the path is travelled such that log(distance to the destination's
 *  look point) and log(tan fov/2) move with k. A linear lerp toward a close subject bunches the visible speed at the end. */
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
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// kept for world.ts (the bolt / snapped-stay geometry of the bridge; it never snaps in the benchmark)
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};

/** front-row z at the start of shot 2, at the end of its glide, and where the column halts (shot 3) */
const F2 = front(SHOTS[1].tau(T(60))), FM = front(SHOTS[1].tau(T(101))), F3 = front(SHOTS[2].tau(0));
// shot 1: MS of the strollers walking toward the lens on the deck
const S1a = (f: number) => dolly([1.7, D0 + 1.75, -11], [0, D0 + 1.5, -4], pushK(f, 0, 0.0028), { fov: 40 });
// shot 2: high frontal wide of the marching column (inside the hangers) -> 23 f glide to an eye-level MS of the front row
// x near the deck centre: from x = 2.2 the screen-left hanger plane (x = +2.7, screen left looks toward +x) sat 0.5 m off the lens
const S2a = (f: number) => dolly([-0.5, D0 + 3.2, F2 - 14], [0, D0 + 1.4, F2 + 5], pushK(f, 60, 0.0025), { fov: 46 });
const S2b = (f: number) => dolly([1.4, D0 + 1.5, FM - 6.2], [0, D0 + 1.6, FM + 1.0], pushK(f, 78, 0.002), { fov: 40, roll: -0.035 });
// shot 3: CU on a front-row face, punch on "You see", then a 4 deg roll through level
const S3a = (f: number) => dolly([0.35, D0 + 1.65, F3 - 3.4], [0.5, D0 + 1.55, F3], pushK(f, 120, 0.0025, 0.007, 25), { fov: 36, roll: 0.035 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 20, dur: 23, s: rolled(S1a, 0.035) }, // 23 f roll (2 deg) riding the push
  ],
  2: [
    { f: 60, s: S2a },
    { f: 78, dur: 23, s: S2b }, // THE 23 f glide: wide -> MS, symmetric smootherstep
  ],
  3: [
    { f: 120, s: S3a },
    { f: 140, dur: 23, s: rolled(S3a, -0.035) }, // 4 deg roll through level after the punch
  ],
};

// impact kicks: none in the benchmark (kept so the world.ts/cast.ts contracts stay unchanged)
const KICKS: [number, number][] = [];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
/** shot 2: the camera rides the deck bounce under the front row (a crew on the bridge), so the 2 Hz bounce reads as the
 *  column rippling behind a steady hero row instead of a whole-frame vertical shake that swamps the glide */
const ride = (id: number, f: number, c: Cam): Cam => {
  if (id !== 2) return c;
  const dy = bridgeState(2, T(f)).bounce * shapeZ(front(SHOTS[1].tau(T(f))) + 3); // ~3 rows in: where the card mass in frame is
  return { ...c, pos: [c.pos[0], c.pos[1] + dy, c.pos[2]], look: [c.look[0], c.look[1] + dy, c.look[2]] };
};
export const camAt = (id: number, f: number): Cam => {
  const c = ride(id, f, run(CAMS[id], f)), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 23);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Entries belong to one shot (`id`), so a crossfade layer keeps its own shot's lens. Ramps share f/dur with the glide. */
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyes = (id: number) => (f: number): V3 => [0, D0 + 1.6, front(SHOTS[id - 1].tau(T(f)))];
// shortcut: copies cast.ts hh() + tourists() stroller 0 (the nearest one); update both if the stroll changes
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const stroller = (i: number) => (f: number): V3 =>
  [(hh(i, 3) - 0.5) * 4.0, D0 + 1.55, -4 + (i / 24) * 28 + hh(i, 2) * 1.5 - (0.55 + hh(i) * 0.5) * T(f)];export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 16, focus: stroller(0) }, // strollers MS: focus tracks the nearest stroller's eyes
  { id: 2, f: 60, cInf: 8, focus: eyes(2) }, // high wide of the column: mild
  { id: 2, f: 78, dur: 23, cInf: 13, focus: eyes(2) }, // MS front row: ramps with the glide
  { id: 3, f: 120, cInf: 9 }, // night CU, focus = look (the face); mild so roofs and windows still read
];
export const dofAt = (f: number, id = shotAt(f).id) => {
  const L = DOF.filter((d) => d.id === id);
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f, id);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
