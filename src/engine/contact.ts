// Anti-clip contact solver (V-2 ride, user 2026-11-18: "characters tend to clip inside things way more than we assumed,
// sitting, standing, walking, hands inside an object ... stretch, squeeze, side tilt or animate them avoiding objects").
// Opt-in: a short lists its solid objects (boxes / cylinders, world metres) and runs its put() options through fit() (or
// builds a walker's route with detour()). Nothing here runs unless a short calls it, so older shorts draw as before.
//
// What it does for one card each frame (every answer is a smooth function of the inputs, so it never pops):
//  - support: feet stand ON a box they are over (a step, a crate top), never sunk into it
//  - seat:    mode "sit" on a seat box: the hips land exactly on its top (op.seat from the seat height), knees at its edge
//  - body:    a body overlapping a solid is pushed out sideways (low things: tables, crates), leans away (things at chest /
//             head height: shelves, walls), ducks under (beams, low ceilings: crouch + a little squash) and squeezes
//             thinner through a gap narrower than the body (sx), always limited so it stays the same cartoon
//  - hands:   a hand that would sit inside a solid is moved onto its surface (the top for a hand coming down, else the face
//             toward the lens); the elbow follows half way, so the designed pose keeps its shape
//  - route:   detour() bends a walker's path round solids (inflated by the body radius) and smooths it, so the gait's
//             distance-driven step phase stays planted (no sliding)
import type { V3 } from "./math";
import type { ArmPose, FrontOpts, Outfit } from "./toon";
import { armRig } from "./toon";
import { SU } from "./act";
import type { CamInfo, Opt } from "./act";

export type Solid =
  | { kind: "box"; c: V3; h: V3; yaw?: number; seat?: boolean; name?: string }
  | { kind: "cyl"; c: V3; r: number; y1: number; seat?: boolean; name?: string }; // cyl: c = base centre, y1 = top height

/** the card's body: radius across, height by scale (adult 3.5 heads ~ 1.68 m at scale 1); fat / stout bodies are wider */
export const BODY_R = 0.24, BODY_H = 1.72;
const RADIUS: Record<string, number> = { fat: 0.34, stout: 0.3, tall: 0.22, kid: 0.2, adult: BODY_R };
export const radiusOf = (o?: Outfit, sc = 1) => (RADIUS[o?.build ?? "adult"] ?? BODY_R) * sc;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** a solid's vertical span */
const span = (s: Solid): [number, number] => (s.kind === "box" ? [s.c[1] - s.h[1], s.c[1] + s.h[1]] : [s.c[1], s.y1]);
/** the closest point of a solid's footprint to (x, z), and whether (x, z) is inside it; dist < 0 inside */
const near2D = (s: Solid, x: number, z: number): { px: number; pz: number; d: number; inside: boolean } => {
  if (s.kind === "cyl") { const dx = x - s.c[0], dz = z - s.c[2], L = Math.hypot(dx, dz) || 1e-6; return { px: s.c[0] + (dx / L) * s.r, pz: s.c[2] + (dz / L) * s.r, d: L - s.r, inside: L < s.r }; }
  const yw = s.yaw ?? 0, c = Math.cos(yw), sn = Math.sin(yw), lx = (x - s.c[0]) * c - (z - s.c[2]) * sn, lz = (x - s.c[0]) * sn + (z - s.c[2]) * c;
  const qx = clamp(lx, -s.h[0], s.h[0]), qz = clamp(lz, -s.h[2], s.h[2]), inside = Math.abs(lx) < s.h[0] && Math.abs(lz) < s.h[2];
  let ex = qx, ez = qz, d = Math.hypot(lx - qx, lz - qz);
  if (inside) { const mx = s.h[0] - Math.abs(lx), mz = s.h[2] - Math.abs(lz); if (mx < mz) { ex = Math.sign(lx) * s.h[0]; ez = lz; d = -mx; } else { ex = lx; ez = Math.sign(lz) * s.h[2]; d = -mz; } }
  return { px: s.c[0] + ex * c + ez * sn, pz: s.c[2] - ex * sn + ez * c, d, inside };
};
/** is the world point inside the solid (with a margin) */
export const inside = (s: Solid, p: V3, m = 0) => { const [y0, y1] = span(s); return p[1] > y0 - m && p[1] < y1 + m && near2D(s, p[0], p[2]).d < m; };

export type Fit = { x: number; y: number; z: number; op: Opt; sx: number; sy: number; why: string[] };
export type FitOpts = {
  /** body scale (Opt.scale) */ scale?: number;
  /** the outfit, for hand fitting (arm rig) */ o?: Outfit;
  /** limits: how far the solver may push the feet (m), lean (deg), squash (sy), squeeze (sx) */ maxPush?: number; maxLean?: number; minSy?: number; minSx?: number;
  /** the solid the character sits on (mode "sit"); default = the seat-flagged solid under the hips */ seat?: Solid;
  /** hands resting on this solid's top (a counter, a table, a rail): both hands come to its top height */ restOn?: Solid;
  /** an overhead solid (beam, low ceiling): "duck" under it (walkers, someone who must stay put) or "step" out from under it
   *  (default: walkers duck, everyone else steps) */ overhead?: "duck" | "step";
};

/**
 * Fit one card into the world: x, y, z = where the story wants the feet, op = its put() options. Returns adjusted feet + options
 * (tilt, crouch, seat, lift, arms) and a card squash/squeeze (sx, sy: pass through op.sx / op.sy). `why` lists what it did
 * (for the sheet labels / logs).
 */
export const fit = (cam: CamInfo, x: number, y: number, z: number, op: Opt, solids: Solid[], fo0: FitOpts = {}): Fit => {
  let fo = fo0;
  const sc = fo.scale ?? op.scale ?? 1, R = radiusOf(fo.o, sc), sit = op.mode === "sit", why: string[] = [];
  const walking = op.mode === "march" || op.mode === "stroll" || op.mode === "run", duck = (fo.overhead ?? (walking ? "duck" : "step")) === "duck";
  const maxPush = fo.maxPush ?? 0.6, maxLean = fo.maxLean ?? 11, minSy = fo.minSy ?? 0.86, minSx = fo.minSx ?? 0.78;
  let X = x, Y = y, Z = z, tilt = op.tilt ?? 0, crouch = op.crouch ?? 0, sx = 1, sy = 1, seat = op.seat;
  const H = BODY_H * sc * (sit ? 0.78 : 1);
  // ---- support: stand ON the top of a low solid under the feet (a step, a crate), eased in over its edge
  if (!sit) {
    let top = Y;
    for (const s of solids) { const [y0, y1] = span(s); if (y1 <= Y + 0.005 || y1 > Y + 0.55 || y0 > Y + 0.1) continue;
      const n = near2D(s, X, Z), k = 1 - sstep(-0.04, 0.06, n.d); if (k > 0) top = Math.max(top, Y + (y1 - Y) * k); }
    if (top > Y + 1e-3) { why.push(`stands on top (+${(top - Y).toFixed(2)} m)`); Y = top; }
  }
  // ---- seat: hips exactly on the seat top (seat in head heights; HH = 0.48 m x scale)
  if (sit) {
    const s = fo.seat ?? solids.find((q) => q.seat && near2D(q, X, Z).d < 0.25);
    if (s) { const top = span(s)[1], HHm = 0.4797 * sc; seat = clamp((top - Y) / HHm, 0.15, 1.6);
      const e = near2D(s, cam.pos.x, cam.pos.z), tx = cam.pos.x - e.px, tz = cam.pos.z - e.pz, tl = Math.hypot(tx, tz) || 1; // the edge toward the lens (ref 04)
      X = e.px + (tx / tl) * 0.03; Z = e.pz + (tz / tl) * 0.03; fo = { ...fo, seat: s };
      why.push(`sits on the front edge of ${s.name ?? "seat"} (${seat.toFixed(2)} HH)`); }
  }
  // ---- body vs solids: push (low), lean (chest / head height), duck (overhead), squeeze (both sides)
  let px = 0, pz = 0;
  const lat = { l: 0, r: 0 }; // penetration from the lens-left / lens-right
  const Rx = cam.right.x, Rz = cam.right.z, rl = Math.hypot(Rx, Rz) || 1;
  for (const s of solids) {
    if (sit && (s === fo.seat || s.seat)) continue;
    const [y0, y1] = span(s); if (y1 <= Y + 0.02 || y0 >= Y + H) continue; // no vertical overlap (or it is under the feet)
    const n = near2D(s, X, Z), pen = R - n.d; if (pen <= 0) continue;
    const dx = X - n.px, dz = Z - n.pz, L = Math.hypot(dx, dz) || 1e-6, ux = n.inside ? -dx / L : dx / L, uz = n.inside ? -dz / L : dz / L;
    const side = (ux * Rx + uz * Rz) / rl; // + = the push goes lens-right (the solid is on his left)
    if (y0 > Y + 0.72 * H && duck) { // overhead (a beam) and he must pass under it: duck: a deep crouch, then squash the rest
      const need = Y + H - y0 + 0.05, cr = 0.16 * sc; crouch = Math.max(crouch, clamp(need / cr, 0, 2)); const rest = need - 2 * cr;
      if (rest > 0) sy = Math.min(sy, Math.max(minSy, 1 - rest / H)); why.push(`ducks under ${s.name ?? "it"}`); continue; }
    if (y0 > Y + 0.55 * H) { // at chest / head height (a shelf, an overhang, a beam he can step out from): step clear + lean away
      tilt += -Math.sign(side || 1) * Math.min(maxLean, (pen / R) * maxLean * 0.7); why.push(`steps + leans away from ${s.name ?? "it"}`); }
    if (Math.abs(side) > 0.55) { if (side > 0) lat.r = Math.max(lat.r, pen); else lat.l = Math.max(lat.l, pen); }
    px += ux * pen; pz += uz * pen; why.push(`pushed off ${s.name ?? "it"} ${pen.toFixed(2)} m`);
  }
  // both sides pressing (a gap narrower than the body): squeeze thinner instead of pushing one way, then shuffle sideways
  if (lat.l > 0 && lat.r > 0) { const tot = lat.l + lat.r; sx = Math.max(minSx, 1 - tot / (2 * R)); const left = Math.max(0, tot - 2 * R * (1 - sx));
    const net = (lat.r - lat.l) / 2; px = (Rx / rl) * -net * (left > 0 ? 1 : 0.5); pz = (Rz / rl) * -net * (left > 0 ? 1 : 0.5); why.push(`squeezes (sx ${sx.toFixed(2)})`); }
  const pl = Math.hypot(px, pz); if (pl > maxPush) { px *= maxPush / pl; pz *= maxPush / pl; }
  X += px; Z += pz;
  // ---- hands: off the inside of solids, onto their surface
  let arms = op.arms;
  if (arms && fo.o && fo.restOn) arms = restHands(fo.o, Y, sc, arms, span(fo.restOn)[1], sit ? seat : undefined, why, fo.restOn.name);
  const rest = fo.restOn;
  if (arms && fo.o) arms = fitHands(cam, fo.o, X, Y, Z, sc, arms, solids.filter((q) => q !== rest), sit ? seat : undefined, why);
  const out: Opt = { ...op, tilt, crouch: crouch || op.crouch, seat, arms, ...(sx !== 1 ? { sx } : {}), ...(sy !== 1 ? { sy } : {}) };
  return { x: X, y: Y, z: Z, op: out, sx, sy, why };
};

/** both hands brought to a surface height (world y) on the card: the hand's height changes, its reach across stays; the elbow
 *  follows half way */
export const restHands = (o: Outfit, y: number, sc: number, arms: NonNullable<FrontOpts["arms"]>, top: number, seat?: number, why: string[] = [], name = "it") => {
  const rig = armRig(o, 1), HH = rig.HH, out = { ...arms }, drop = seat !== undefined ? (1.4 - seat) * HH * 0.98 : 0, yD = 975 - (top + 0.03 * sc - y) / (SU * sc);
  for (const sd of ["l", "r"] as const) { const a = arms[sd]; if (!a || a.abs) continue;
    const S = rig.S(sd === "l" ? -1 : 1), hy = S[1] + drop + a.h[1] * HH, dy = (yD - hy) / HH;
    out[sd] = { ...a, h: [a.h[0], a.h[1] + dy], e: [a.e[0], a.e[1] + dy / 2] }; }
  why.push("hands rest on " + name);
  return out;
};
/** design point (600 x 1000 canvas) of a world point on a front card standing at (x, y, z) */
const toDesign = (cam: CamInfo, x: number, y: number, z: number, sc: number, w: V3): [number, number] => {
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1;
  return [300 + ((w[0] - x) * R.x / rl + (w[2] - z) * R.z / rl) / (SU * sc), 975 - (w[1] - y) / (SU * sc)];
};
/** world point of a design point on a front card, `fwd` metres toward the lens off the card plane (hands in front of the body) */
const toWorld = (cam: CamInfo, x: number, y: number, z: number, sc: number, d: [number, number], fwd: number): V3 => {
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl, tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const a = (d[0] - 300) * SU * sc;
  return [x + rx * a + (tx / tl) * fwd, y + (975 - d[1]) * SU * sc, z + rz * a + (tz / tl) * fwd];
};

/** move hands that land inside a solid onto its surface; the elbow follows half way (the pose keeps its shape) */
export const fitHands = (cam: CamInfo, o: Outfit, x: number, y: number, z: number, sc: number, arms: NonNullable<FrontOpts["arms"]>, solids: Solid[], seat?: number, why: string[] = []) => {
  const rig = armRig(o, 1), HH = rig.HH, out = { ...arms };
  const drop = seat !== undefined ? (1.4 - seat) * HH * 0.98 : 0; // a seated card's shoulders sit lower on the canvas
  for (const sd of ["l", "r"] as const) {
    const a: ArmPose | undefined = arms[sd]; if (!a || a.abs) continue;
    const S = rig.S(sd === "l" ? -1 : 1), hD: [number, number] = [S[0] + a.h[0] * HH, S[1] + drop + a.h[1] * HH];
    const W0 = toWorld(cam, x, y, z, sc, hD, a.front ? 0.18 * sc : 0);
    let best: V3 | null = null;
    for (const s of solids) {
      if (!inside(s, W0, 0.02)) continue;
      const [, y1] = span(s), n = near2D(s, W0[0], W0[2]);
      // coming down onto it (the hand within 0.25 m of its top): rest on the top; else out of the face nearest the lens side
      const onTop = y1 - W0[1] < 0.25;
      const P: V3 = onTop ? [W0[0], y1 + 0.03 * sc, W0[2]] : [n.px + (n.px - W0[0]) * 0.02, W0[1], n.pz + (n.pz - W0[2]) * 0.02];
      best = P; why.push(`${sd} hand ${onTop ? "on top of" : "against"} ${s.name ?? "it"}`); break;
    }
    if (!best) continue;
    const nd = toDesign(cam, x, y, z, sc, best), dx = (nd[0] - hD[0]) / HH, dy = (nd[1] - hD[1]) / HH;
    out[sd] = { ...a, h: [a.h[0] + dx, a.h[1] + dy], e: [a.e[0] + dx / 2, a.e[1] + dy / 2] };
  }
  return out;
};

/**
 * A walker's route bent round solids: the polyline `pts` (x, z) is resampled every 5 cm, each sample pushed out of every
 * solid it passes within `r` of (only solids that reach above `y + 0.3`: no detour round a kerb), then smoothed twice so
 * the bend is a curve, not a corner. Returns at(m) = [x, z] at m metres along the NEW route and its length, so a gait
 * driven by those metres keeps the feet planted.
 */
export const detour = (pts: [number, number][], solids: Solid[], y = 0, r = BODY_R + 0.12) => { // wide bodies: pass radiusOf(o) + 0.12
  // samples every 5 cm along the story's polyline, each with its sideways normal
  const S: { x: number; z: number; nx: number; nz: number }[] = [];
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.ceil(L / 0.05));
    for (let k = 0; k < n; k++) S.push({ x: a[0] + ((b[0] - a[0]) * k) / n, z: a[1] + ((b[1] - a[1]) * k) / n, nx: -(b[1] - a[1]) / L, nz: (b[0] - a[0]) / L }); }
  { const l = S[S.length - 1], q = pts[pts.length - 1]; S.push({ x: q[0], z: q[1], nx: l.nx, nz: l.nz }); }
  const tall = solids.filter((s) => span(s)[1] > y + 0.3 && span(s)[0] < y + BODY_H);
  const clear = (x: number, z: number) => tall.every((s) => near2D(s, x, z).d >= r);
  // the smallest SIDEWAYS step that clears every solid (searched both ways, 2 cm steps up to 3 m); the side is chosen once
  // per obstacle (the side of the first blocked sample), so the route never zig-zags through it
  const off = S.map(() => 0); let side = 0;
  S.forEach((q, i) => { if (clear(q.x, q.z)) { side = 0; return; }
    let best = 0; for (let k = 1; k <= 150; k++) { const d = 0.02 * k; const tryS = side ? [side] : [1, -1];
      const hit = tryS.find((sg) => clear(q.x + q.nx * d * sg, q.z + q.nz * d * sg)); if (hit) { best = d * hit; if (!side) side = hit; break; } }
    off[i] = best; });
  // grow each offset over ~0.9 m before and after (a running max), then smooth it (a moving average): a curve that starts
  // turning early and is never closer than the cleared line
  const W = 18, grow = off.map((_, i) => { let m = 0; for (let j = Math.max(0, i - W); j <= Math.min(off.length - 1, i + W); j++) if (Math.abs(off[j]) > Math.abs(m)) m = off[j]; return m; });
  const sm = grow.map((_, i) => { let a = 0, c = 0; for (let j = Math.max(0, i - W); j <= Math.min(grow.length - 1, i + W); j++) { a += grow[j]; c++; } return a / c; });
  const P2s: [number, number][] = S.map((q, i) => [q.x + q.nx * Math.max(Math.abs(sm[i]), Math.abs(off[i])) * Math.sign(sm[i] || off[i]), q.z + q.nz * Math.max(Math.abs(sm[i]), Math.abs(off[i])) * Math.sign(sm[i] || off[i])]);
  const cum = [0]; for (let i = 1; i < P2s.length; i++) cum.push(cum[i - 1] + Math.hypot(P2s[i][0] - P2s[i - 1][0], P2s[i][1] - P2s[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (m: number): [number, number] => { const t = clamp(m, 0, len); let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const k = (t - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [P2s[i - 1][0] + (P2s[i][0] - P2s[i - 1][0]) * k, P2s[i - 1][1] + (P2s[i][1] - P2s[i - 1][1]) * k]; };
  /** walking direction at m (for put's dir) */
  const dir = (m: number): [number, number] => { const a = at(m - 0.15), b = at(m + 0.15), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  return { at, dir, len };
};

/** solids from boxes in a built world: every mesh whose name starts with `prefix` (its world bounding box, axis-aligned) */
export const solidsFrom = (root: { traverse: (f: (o: unknown) => void) => void }, prefix: string, boxOf: (o: unknown) => { min: V3; max: V3 } | null): Solid[] => {
  const out: Solid[] = [];
  root.traverse((o) => { const n = (o as { name?: string }).name; if (!n || !n.startsWith(prefix)) return; const b = boxOf(o); if (!b) return;
    out.push({ kind: "box", name: n, c: [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2], h: [(b.max[0] - b.min[0]) / 2, (b.max[1] - b.min[1]) / 2, (b.max[2] - b.min[2]) / 2] }); });
  return out;
};
