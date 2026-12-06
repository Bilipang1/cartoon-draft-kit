// Shot recipes for the TALL frame (fast pipeline, 2026-11-21). Not engine code: shorts import it, the engine never does.
// Why: the bunker hook took 5 rounds because agents composed for a wide frame (a plane as a thin band across 1080 x 1920).
// A recipe takes the SUBJECT as a box + a few numbers and SOLVES the lens, so the framing is a number, not a guess:
//   the subject fills `k` of the frame height, its top stays under the top 8 % band, nothing is cut.
// Every recipe returns a Rec: the camera AND the subject it promises to show. `take(...)` turns Recs into CAMS keys;
// `node scripts/framecheck.mjs <short>` re-measures the promise on every frame of the real timeline (no render).
// The planner names ONE recipe per PLAN row; a scene agent fills the numbers, it does not invent a camera.
// A hand-written camera is allowed only through claim(): it still has to name its subject so the gate can measure it.
import type { V3 } from "../../engine/math";
import type { Key, Shot } from "../../engine/camera";
import { ez } from "../../engine/camera";

/** an upright box: centre + size (x wide, y tall, z deep), metres */
export type Box = { c: V3; s: V3 };
/** az / el = where the lens sits seen from the subject (deg; az 0 = from +z, 90 = from +x; el + = from above, - = from
 *  below); k = the part of the frame HEIGHT the subject fills (0.5 = half); cy = where its middle sits (ndc y, + = up;
 *  default keeps the top under the 8 % band); sides = it may run out of the frame's sides (a wing, a street, a city) */
export type View = { az: number; el: number; k: number; cy?: number; fov?: number; sides?: boolean;
  /** the most of the frame WIDTH the subject may take (default 0.92; sides = no limit) */
  wmax?: number };
export type Rec = {
  name: string; a: number; b: number; s: (f: number) => Shot;
  /** the subject the recipe promises to show, and the smallest part of the frame height it may fill */
  box: (f: number) => Box; min: number; sides?: boolean;
  /** the promise ends here (a thing that rushes past the lens); default b */
  until?: number;
  /** the size promise starts here (a crane that leaves a small near thing for a big far one); default a */
  from?: number;
  /** a face close-up: camcheck gets --face for this take (film.ts FACE) */
  face?: boolean;
  /** focus point per frame (a focus pull); film.ts turns it into the take's DOF */
  focus?: (f: number) => V3;
};
export const TOP = 0.84, FOV = 52; // ndc y of the lower edge of the top 8 % band; the library's lens
const ASPECT = 1080 / 1920, SHIFT_MAX = (35 * Math.PI) / 180, FRAME_UP = 0.16, RAD = Math.PI / 180;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const boxOf = (b: Box | ((f: number) => Box)) => (typeof b === "function" ? b : () => b);
export const lerpBox = (A: Box, B: Box, u: number): Box => ({ c: [0, 1, 2].map((i) => lerp(A.c[i], B.c[i], u)) as V3, s: [0, 1, 2].map((i) => lerp(A.s[i], B.s[i], u)) as V3 });
export const union = (A: Box, B: Box): Box => {
  const lo = [0, 1, 2].map((i) => Math.min(A.c[i] - A.s[i] / 2, B.c[i] - B.s[i] / 2)), hi = [0, 1, 2].map((i) => Math.max(A.c[i] + A.s[i] / 2, B.c[i] + B.s[i] / 2));
  return { c: [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2) as V3, s: [0, 1, 2].map((i) => hi[i] - lo[i]) as V3 };
};
/** a standing body (feet at p, h tall) / its head (the top 0.5 m at h 1.8) */
export const body = (p: V3, h = 1.8): Box => ({ c: [p[0], p[1] + h / 2, p[2]], s: [0.34 * h, h, 0.34 * h] });
export const headOf = (p: V3, h = 1.8): Box => ({ c: [p[0], p[1] + h * 0.86, p[2]], s: [0.26 * h, 0.28 * h, 0.26 * h] });

/** the engine's lens, mirrored from engine/world.ts update() (level lens + vertical shift up to 35 deg, real tilt past
 *  it, the look point at ndc y 0.16; roll left out): ndc x, y (-1..1) and depth of a world point */
export const project = (c: Shot, p: V3): [number, number, number] => {
  const tv = Math.tan(((c.fov ?? FOV) * Math.PI) / 360);
  const dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], hz = Math.hypot(dx, dz) || 1e-6;
  const pitch = Math.atan2(dy, hz), tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SHIFT_MAX), shift = pitch - tilt;
  const hx = dx / hz, hzz = dz / hz, ct = Math.cos(tilt), st = Math.sin(tilt);
  const v = [p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]];
  const zc = v[0] * hx * ct + v[1] * st + v[2] * hzz * ct, xc = -v[0] * hzz + v[2] * hx, yc = -v[0] * hx * st + v[1] * ct - v[2] * hzz * st;
  return [xc / (zc * tv * ASPECT), yc / (zc * tv) - Math.tan(shift) / tv + FRAME_UP, zc];
};
/** the box on screen: ndc edges, and behind = a corner at or behind the lens */
export const bounds = (c: Shot, b: Box) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, behind = false;
  for (let i = 0; i < 8; i++) {
    const [x, y, z] = project(c, [b.c[0] + (i & 1 ? 0.5 : -0.5) * b.s[0], b.c[1] + (i & 2 ? 0.5 : -0.5) * b.s[1], b.c[2] + (i & 4 ? 0.5 : -0.5) * b.s[2]]);
    if (z < 0.05) { behind = true; continue; }
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x0, x1, y0, y1, behind, h: (y1 - y0) / 2, w: (x1 - x0) / 2 };
};

/** THE SOLVER: the lens position on the (az, el) ray from the box and the look height that put the box at `k` of the
 *  frame height with its middle on cy. A wide box is held to 92 % of the frame width unless v.sides. */
export const fit = (b: Box, v: View): Shot => {
  const fov = v.fov ?? FOV, cy = v.cy ?? Math.min(0.06, TOP - v.k), a = v.az * RAD, e = v.el * RAD;
  const d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  // lx = the look point slid sideways (across the view): perspective makes a box lopsided, this centres it left-right
  const hl = Math.hypot(d[0], d[2]) || 1, R = [d[2] / hl, 0, -d[0] / hl];
  const at = (r: number, ly: number, lx: number): Shot => ({ pos: [b.c[0] + d[0] * r, b.c[1] + d[1] * r, b.c[2] + d[2] * r], look: [b.c[0] + R[0] * lx, ly, b.c[2] + R[2] * lx], fov, roll: 0 });
  let ly = b.c[1], lx = 0, r = 1;
  for (let it = 0; it < 8; it++) {
    let lo = 1e-3, hi = 5000;
    for (let i = 0; i < 44; i++) {
      const mid = Math.sqrt(lo * hi), B = bounds(at(mid, ly, lx), b);
      if (B.behind || Math.max(B.h / v.k, v.sides ? 0 : B.w / (v.wmax ?? 0.92)) > 1) lo = mid; else hi = mid;
    }
    r = hi;
    const m0 = bounds(at(r, ly, lx), b), e2 = 0.01 * r, my = bounds(at(r, ly + e2, lx), b), mx = bounds(at(r, ly, lx + e2), b);
    const gy = ((my.y0 + my.y1) / 2 - (m0.y0 + m0.y1) / 2) / e2, gx = ((mx.x0 + mx.x1) / 2 - (m0.x0 + m0.x1) / 2) / e2;
    if (Math.abs(gy) > 1e-9) ly += (cy - (m0.y0 + m0.y1) / 2) / gy;
    if (Math.abs(gx) > 1e-9) lx += (0 - (m0.x0 + m0.x1) / 2) / gx;
  }
  return at(r, ly, lx);
};

const memo = (s: (f: number) => Shot) => { const M = new Map<number, Shot>(); return (f: number) => { let v = M.get(f); if (!v) { v = s(f); if (M.size > 4000) M.clear(); M.set(f, v); } return v; }; };
/** the base of every recipe: a (moving) box framed from a view that changes per frame; solved on EVERY frame */
export const framedBy = (name: string, box: Box | ((f: number) => Box), view: (f: number) => View, a: number, b: number, min: number, x: Partial<Rec> = {}): Rec => {
  const bx = boxOf(box);
  return { name, a, b, box: bx, min, s: memo((f) => fit(bx(f), view(f))), ...x };
};
/** a box framed from v0 gliding to v1 over [a, b] (never a dead stop); with no v1 the framing creeps in 0.2 % a frame */
export const framed = (name: string, box: Box | ((f: number) => Box), v0: View, v1: View | null, a: number, b: number, min = 0.3, x: Partial<Rec> = {}): Rec => {
  const cy0 = v0.cy ?? Math.min(0.06, TOP - Math.max(v0.k, v1?.k ?? v0.k * Math.exp(0.002 * (b - a))));
  const view = (f: number): View => {
    if (!v1) return { ...v0, cy: cy0, k: Math.min(TOP - cy0, v0.k * Math.exp(0.002 * Math.max(0, f - a))) };
    const u = ez((f - a) / Math.max(1, b - a));
    return { az: lerp(v0.az, v1.az, u), el: lerp(v0.el, v1.el, u), k: lerp(v0.k, v1.k, u), cy: lerp(cy0, v1.cy ?? cy0, u), fov: lerp(v0.fov ?? FOV, v1.fov ?? v0.fov ?? FOV, u), sides: v0.sides || v1.sides };
  };
  return framedBy(name, box, view, a, b, min, { sides: v0.sides || v1?.sides, ...x });
};
/** a hand-written camera (only when no recipe fits): it must still name its subject so framecheck can measure it */
export const claim = (name: string, a: number, b: number, s: (f: number) => Shot, box: Box | ((f: number) => Box), min: number, x: Partial<Rec> = {}): Rec => ({ name: "claim:" + name, a, b, s, box: boxOf(box), min, ...x });

/** one take from recipes in order: the first cuts in at its `a`, each later one blends in over `dur` frames */
export const take = (...recs: Rec[]): Key[] & { recs: Rec[] } =>
  Object.assign(recs.map((r, i): Key => ({ f: r.a, s: r.s, ...(i ? { dur: 12 } : { cut: true }) })), { recs });

type O = Partial<View> & { k0?: number; k1?: number; el0?: number; el1?: number };
const heading = (path: (f: number) => V3, f: number) => { const p = path(f - 6), q = path(f + 6); return Math.atan2(q[0] - p[0], q[2] - p[2]) / RAD; };

// ---------------------------------------------------------------- THE RECIPES ----------------------------------------------------------------
/** 1. underLook: the lens UNDER a long object, looking up along it, so it runs up the frame's height (bunker hook f0-24:
 *  "fuselage along the frame's height, lens under the belly"). axis = the yaw its long side points along (deg, 0 = +z);
 *  the lens sits on the nose side looking back, so the nose (axis end) lands at the top. Wings / width may leave the sides. */
export const underLook = (obj: Box, axis: number, a: number, b: number, o: O & { swing?: number } = {}): Rec =>
  framed("underLook", obj, { az: axis + (o.swing ?? 12), el: o.el0 ?? -30, k: o.k ?? 0.8, sides: true, cy: o.cy }, { az: axis + 3, el: o.el1 ?? -24, k: o.k ?? 0.8, sides: true }, a, b, 0.55);
/** 2. followDown: a falling thing held big while the lens swings from under it to over it, so the ground comes up
 *  beneath it (bunker hook f24-61, bomb fall f466-531). path = its centre per frame, size = its box. */
export const followDown = (path: (f: number) => V3, size: V3, a: number, b: number, o: O = {}): Rec =>
  framed("followDown", (f) => ({ c: path(f), s: size }), { az: o.az ?? 10, el: o.el0 ?? -24, k: o.k0 ?? 0.42 }, { az: (o.az ?? 10) - 8, el: o.el1 ?? 36, k: o.k1 ?? 0.3 }, a, b, 0.22);
/** 3. backOut: the lens backing out ahead of a runner / walker coming at it, whole body, head under the band (heist
 *  hook; bunker run f105-138). path = the feet per frame. */
export const backOut = (path: (f: number) => V3, a: number, b: number, o: O & { h?: number } = {}): Rec =>
  framedBy("backOut", (f) => body(path(f), o.h), (f) => ({ az: heading(path, f) + (o.az ?? 0), el: o.el ?? 5, k: o.k ?? 0.62, cy: o.cy ?? -0.04 }), a, b, 0.45); // toy wave 1: at k 0.52 the lower third was empty lawn
/** 4. overShoulder: past someone's head and shoulder onto a wall thing (a map, a board, a door), the wall thing BIG:
 *  it fills the height and may run out of the frame's sides (a 2.4 m wide map shown whole is only 1/3 of a tall frame).
 *  who = feet, side = which shoulder (+1 right, -1 left). */
export const overShoulder = (who: V3, wall: Box, a: number, b: number, o: O & { side?: 1 | -1 } = {}): Rec => {
  // the WALL THING is the subject, in the upper half; the lens sits a little high, so the nearer head lands low in the
  // frame (demo look 2026-11-21: with the pair framed as one, his back filled the lower half)
  const az = Math.atan2(who[0] - wall.c[0], who[2] - wall.c[2]) / RAD + (o.side ?? 1) * 12;
  return framed("overShoulder", wall, { az, el: o.el ?? 10, k: o.k0 ?? 0.36, cy: 0.34, sides: true }, { az: az - (o.side ?? 1) * 4, el: o.el ?? 10, k: o.k1 ?? 0.42, cy: 0.34, sides: true }, a, b, 0.3);
};
/** 5. pushFace: a push in on one face (the only framing allowed nearer than 2.4 m). who = feet. */
export const pushFace = (who: V3, a: number, b: number, o: O & { h?: number } = {}): Rec =>
  framed("pushFace", headOf(who, o.h), { az: o.az ?? 12, el: o.el ?? 3, k: o.k0 ?? 0.14, cy: 0.2 }, { az: (o.az ?? 12) - 6, el: o.el ?? 3, k: o.k1 ?? 0.28, cy: 0.2 }, a, b, 0.12, { face: true });
/** 6. floorLens: a lens 0.3 m off the floor that stays put while things come AT it and rush past (drums, boots, a
 *  train). path = the thing's centre per frame; it passes the lens at frame `pass`, `off` m to its side. The promise
 *  (thing whole, >= 12 % tall) holds until 8 f before the pass: the lens starts long (a far thing is never a dot)
 *  and widens to 52 as the thing arrives. */
export const floorLens = (path: (f: number) => V3, size: V3, a: number, b: number, pass: number, o: { off?: number; side?: 1 | -1; floor?: number } = {}): Rec => {
  const p = path(pass), hd = heading(path, pass) * RAD, sd = o.side ?? 1, off = o.off ?? 0.9;
  const pos: V3 = [p[0] + sd * Math.cos(hd) * off, (o.floor ?? p[1] - size[1] / 2) + 0.3, p[2] - sd * Math.sin(hd) * off];
  return { name: "floorLens", a, b, min: 0.12, until: pass - 8, box: (f) => ({ c: path(f), s: size }),
    s: (f) => { const q = path(f <= pass - 8 ? f : pass - 8 + 0.15 * (f - pass + 8)), dd = Math.hypot(q[0] - pos[0], q[1] - pos[1], q[2] - pos[2]);
      return { pos, look: [q[0], q[1], q[2]], fov: Math.min(FOV, (2 * Math.atan(size[1] / (2 * dd * 0.15))) / RAD), roll: 0 }; } };
};
/** 7. craneUp: off a near thing and up over it onto a far ground area that then fills the frame top to bottom (bunker
 *  fire crane f708-760). far = the AREA on the ground (wide x low x deep): seen from above its depth runs up the tall
 *  frame; its sides may leave the frame. */
export const craneUp = (near: Box, far: Box, a: number, b: number, o: O = {}): Rec =>
  framedBy("craneUp", (f) => lerpBox(near, far, ez(Math.min(1, (1.7 * (f - a)) / Math.max(1, b - a)))), (f) => { const u = ez((f - a) / Math.max(1, b - a)), ub = ez(Math.min(1, (1.7 * (f - a)) / Math.max(1, b - a)));
    return { az: o.az ?? 0, el: lerp(o.el0 ?? 8, o.el1 ?? 30, ub), k: lerp(o.k0 ?? 0.4, o.k1 ?? 0.7, u), cy: lerp(0.06, -0.14, u), wmax: 0.92 * Math.exp(4 * ub) }; }, a, b, 0.35, { sides: true, from: a + 0.45 * (b - a) });
/** 8. macroPull: a small hero object big in the lower half, the person / place it is about behind it; the focus pulls
 *  from the object to `behind` over [pull0, pull1] (bunker pot macro f928-937). */
export const macroPull = (obj: Box, behind: V3, a: number, b: number, o: O & { pull?: [number, number] } = {}): Rec => {
  const az = Math.atan2(obj.c[0] - behind[0], obj.c[2] - behind[2]) / RAD, [p0, p1] = o.pull ?? [a + (b - a) * 0.5, a + (b - a) * 0.75];
  return framed("macroPull", obj, { az: az + 8, el: o.el ?? 6, k: o.k ?? 0.3, cy: -0.42 }, { az: az - 4, el: o.el ?? 6, k: (o.k ?? 0.3) * 1.12, cy: -0.42 }, a, b, 0.25,
    { focus: (f) => { const u = ez((f - p0) / Math.max(1, p1 - p0)); return [0, 1, 2].map((i) => lerp(obj.c[i], behind[i], u)) as V3; } });
};
/** 9. sideSection: the flat side view of a cutaway (a shaft, a bunker under a lawn). RARE: at most once a film, never
 *  twice in a row, never the last shot (bunker notes: "the tall brown side view is back"). */
export const sideSection = (sec: Box, a: number, b: number, o: O = {}): Rec => framed("sideSection", sec, { az: o.az ?? 0, el: 0, k: o.k ?? 0.78 }, null, a, b, 0.7);
/** 10. keepWhole: a thing that grows or moves (a shock ring, a spreading coat, an outline + its label) kept whole in
 *  frame on every frame (bunker shock ring, the filter outline shot). The lens is HIGH by default (el 55): a flat wide
 *  thing shows its depth up the tall frame; even so a whole ring tops out near 45 % of the height. */
export const keepWhole = (box: (f: number) => Box, a: number, b: number, o: O = {}): Rec =>
  framedBy("keepWhole", box, (f) => ({ az: (o.az ?? 20) - 6 * ez((f - a) / Math.max(1, b - a)), el: o.el ?? 55, k: o.k ?? 0.6 }), a, b, 0.35);

export const RECIPES = ["underLook", "followDown", "backOut", "overShoulder", "pushFace", "floorLens", "craneUp", "macroPull", "sideSection", "keepWhole"] as const;
