// "The Army of Cats" (Pelusium, 525 BC): 32 shots on the user's VO (public/egyptcat/voice.wav, 60.1 s, words.json).
// Staging mirrors ref 07 (the dragon jar) beat for beat; grammar from the ref2 reports: a new picture ~5 f before its
// sentence, 8 f dissolves at place / time changes, hard cuts inside one place, every hold creeps in.
// World layout (metres, y up, ground y = 0): the Egyptian fortress wall faces +z at WALL_Z, archers on its walkway;
// the Persian army stands on the plain at +z facing -z; the temple court sits at x = +300, the night street at x = -300.
// Camera rules (CLAUDE.md): moves are symmetric smootherstep glides, no snaps; every hold pushes in; no hand-held float.
export const FPS = 30;
export const TOTAL = 1804;
export const D0 = 0; // ground height (kept for the shared engine files)
export type V3 = [number, number, number];
import type { LightName } from "./lights";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);

// ---------------- the battlefield ----------------
export const WALL_Z = -60, WALL_H = 10, WALK_Z = -61.3; // outer wall face, walkway height, where the archers stand
export const WX = -50; // the wall-top scenes play here (between two bastions, clear of the gate pylon)
export const GATE_W = 4.5; // half width of the gate opening
export const EG_ROWS = [-36, -38.4]; // the Egyptian line after it marched out
export const TEMPLE: V3 = [300, 0, 0], STREET: V3 = [-300, 0, 0];
export const KING_CAMP: V3 = [0, 0, 34];
/** z of the Persian front row at frame f: on the plain, then the walk "right up to the front line", then dug in */
export const pFront = (f: number) => (f < 768 ? 6 : f < 865 ? lerp(6, -2, (f - 768) / 80) : -18);
/** the cat that gets loose: hands -> sand (f478-492), then wanders off toward the fortress and sits (f505-560) */
export const LOOSE_AT = 478, CAT_SIT: V3 = [1.5, 0, -8];
/** bows fall: first archer, second, then the whole line (rippling from the near end) */
export const DROP1 = 921, DROP2 = 949, DROP_ALL = 993;
/** the pharaoh's run down the line (shot 20) and his shove back to the chariot (shot 23) */
export const runX = (f: number) => lerp(-8, 8.2, (f - 1018) / 88);
export const shoveX = (f: number) => lerp(8.2, -3.2, (f - 1226) / 62);
export const CHARIOT: V3 = [-5.6, 0, -34.6];
/** the gate doors: shut, opening f700-728, open from then on */
export const doorOpen = (f: number) => smooth((f - 700) / 28);

// ---------------- shots ----------------
export type Light = LightName;
export type Place = "plain" | "temple" | "street";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place; sunAz?: number; sunEl?: number };
const SH = (id: number, a: number, b: number, light: Light, place: Place = "plain", sun?: [number, number]): ShotDef =>
  ({ id, a, b, light, place, ...(sun ? { sunAz: sun[0], sunEl: sun[1] } : {}) });
export const SHOTS: ShotDef[] = [
  SH(1, 0, 40, "day", "plain", [175, 20]), SH(2, 40, 94, "day", "plain", [175, 20]), SH(3, 94, 145, "day"), SH(4, 145, 268, "day"), SH(5, 268, 325, "day"),
  SH(6, 325, 388, "day"), SH(7, 388, 448, "day"), SH(8, 448, 505, "day"), SH(9, 505, 560, "day"), SH(10, 560, 599, "day"),
  SH(11, 599, 641, "day"), SH(12, 641, 698, "day"), SH(13, 698, 768, "day"), SH(14, 768, 840, "day"), SH(15, 840, 865, "day"),
  SH(16, 865, 905, "golden", "plain", [12, 8]), SH(17, 905, 945, "golden", "plain", [118, 15]), SH(18, 945, 962, "golden", "plain", [-115, 15]),
  SH(19, 962, 1018, "golden", "plain", [120, 15]), SH(20, 1018, 1110, "golden", "plain", [122, 15]), SH(21, 1110, 1181, "golden", "plain", [118, 15]),
  SH(22, 1181, 1222, "golden", "plain", [10, 15]), SH(23, 1222, 1297, "golden", "plain", [120, 15]),
  SH(24, 1297, 1352, "golden", "plain", [70, 15]), SH(25, 1352, 1409, "golden", "plain", [20, 15]),
  SH(26, 1409, 1458, "day", "temple"), SH(27, 1458, 1492, "day", "temple"),
  SH(28, 1492, 1530, "night", "street"), SH(29, 1530, 1604, "night", "street"),
  SH(30, 1604, 1678, "golden", "plain", [20, 15]), SH(31, 1678, 1746, "golden", "plain", [30, 15]), SH(32, 1746, TOTAL, "golden", "plain", [40, 15]),
];
/** 8 f dissolves at place / time changes (ref2: median 8 f linear); everything else is a hard cut */
export const XFADE: Record<number, number> = { 4: 8, 16: 8, 24: 8, 26: 8, 28: 8, 30: 8 };
export const FLASH_AT = -1000; // the reference has no full-screen white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a dissolve */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 0.5) / x }];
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

const K = KING_CAMP;
const CAMS: Record<number, Key[]> = {
  // hook: the king hands a soldier a cat (camera already moving: a push from the first frame)
  1: [{ f: 0, s: hold([-1.6, 1.5, 30.6], [0.3, 1.6, 34.2], 38, 0, 0.004) }],
  2: [{ f: 40, s: hold([0.9, 1.25, 29.6], [0.7, 1.9, 33.8], 44, 40, 0.0025, 0.03) }, { f: 70, dur: 24, s: hold([0.9, 1.1, 30.2], [0.75, 2.2, 33.8], 44, 70, 0.0025, -0.02) }],
  // the whole army laughs: low along the front rank, trucking right
  3: [{ f: 94, s: hold([-7, 1.25, -1.2], [1, 1.5, 9], 44, 94, 0.002) }, { f: 100, dur: 44, s: hold([-3, 1.25, -1.2], [5, 1.5, 9], 44, 100, 0.002) }],
  // "You see": over the back rank, crane up to the whole army in front of the fortress
  4: [{ f: 141, s: hold([2, 1.75, 29.5], [0, 2.1, 16], 40, 141, 0.002) }, { f: 160, dur: 70, s: hold([0, 24, 46], [0, 0, -26], 48, 160, 0.0015) }],
  // a row of soldiers, cats held over their shields
  5: [{ f: 268, s: hold([-4.2, 1.6, -1.6], [-2.6, 1.95, 6], 40, 268, 0.002) }, { f: 272, dur: 50, s: hold([0.6, 1.6, -1.6], [2.2, 1.95, 6], 40, 272, 0.002) }],
  // the best archers in the world: along the wall walkway
  6: [{ f: 325, s: hold([WX - 6, 11.9, -59.4], [WX + 1, 11.2, -62], 42, 325, 0.003, 0.03) }],
  // the pharaoh at the parapet, not about to run from cats
  // (lenses sit ~40-50 deg off a hero's heading so the face turns 3/4 toward what he looks at, not into the lens)
  7: [{ f: 388, s: hold([WX + 3.0, 11.65, -58.9], [WX + 0.6, 11.6, -61.4], 38, 388, 0.0025) }],
  // one cat gets loose
  8: [{ f: 448, s: hold([2.3, 1.55, 2.4], [1.0, 1.75, 6], 40, 448, 0.0025) }, { f: 476, dur: 22, s: hold([2.0, 1.1, 2.2], [0.6, 0.9, 5], 42, 476, 0.002) }],
  // wanders onto the battlefield: the lens on the sand behind it, tilted up, so a tiny cat walks at a towering fortress
  // whose whole parapet of archers watches it come
  9: [{ f: 505, s: hold([0.9, 0.22, 0.2], [1.3, 5.2, -40], 52, 505, 0.0018) }],
  // and just sits there licking its paw: cat-eye height, looking up past it at the wall and the archers
  10: [{ f: 560, s: hold([2.2, 0.28, -5.7], [1.45, 0.95, -9.2], 44, 560, 0.003) }],
  // the archers laugh even harder
  11: [{ f: 599, s: hold([WX + 3.2, 12.0, -59.2], [WX - 0.5, 11.3, -61.5], 42, 599, 0.0025, -0.03) }],
  // the world's fluffiest army
  12: [{ f: 641, s: hold([WX + 1.75, 11.72, -59.7], [WX + 0.5, 11.68, -61.3], 34, 641, 0.0025, 0, 0.006) }],
  // every man out of the gates: low on the sand off the gate axis, the column marching at the lens between the
  // colossi, the obelisks and the pylon towering over it
  13: [{ f: 698, s: hold([2.6, 0.8, -41.2], [-0.3, 3.4, -56], 48, 698, 0.0018) }],
  // the king walks his cats up to the front line: tracking backward in front of the walking line
  14: [{ f: 768, s: (f) => ({ pos: [5.2, 1.75, pFront(f) - 7.2], look: [-0.6, 1.25, pFront(f) + 1.2], fov: 44, roll: 0.02 }) }],
  // and just waits
  15: [{ f: 840, s: hold([-0.2, 1.55, -6.1], [-2.4, 1.62, -3.5], 36, 840, 0.003) }],
  // at sunrise: from inside the Persian front rank, their backs framing the strip of sand to the Egyptian line, the
  // low sun behind the fortress
  16: [{ f: 861, s: hold([0.7, 2.5, -14.4], [0.2, 1.4, -40], 46, 861, 0.0018) }],
  // one archer drops his bow: a low hero angle from the sand, sky and pylon top behind him
  17: [{ f: 905, s: hold([2.0, 0.6, -33.2], [1.2, 1.3, -36], 42, 905, 0.003) }],
  // then another: down the line, the row of archers receding as a diagonal
  18: [{ f: 945, s: hold([-3.7, 1.45, -34.1], [1.6, 1.5, -36.7], 40, 945, 0.004) }],
  // then the whole Egyptian line at once
  19: [{ f: 962, s: hold([15, 2.3, -30.5], [-4, 1.25, -37], 44, 962, 0.0022) }],
  // the pharaoh runs down the line, screaming: the lens runs with him
  20: [{ f: 1018, s: (f) => ({ pos: [runX(f) + 2.3, 1.6, -28.6], look: [runX(f) + 0.3, 1.5, -34], fov: 42, roll: -0.02 }) }],
  // one archer yells back: over the pharaoh's shoulder onto the archer, then around to the pharaoh's face as it drops
  21: [{ f: 1110, s: hold([7.65, 1.9, -30.85], [9.3, 1.55, -36], 38, 1110, 0.0025) },
    { f: 1142, dur: 20, s: hold([10.6, 1.55, -33.1], [8.3, 1.65, -34.4], 36, 1142, 0.003) }],
  // did you see the little one's face?
  22: [{ f: 1181, s: hold([0.35, 2.25, -21.1], [-0.05, 2.5, -18.05], 36, 1181, 0.004, 0, 0.008) }], // the cat's face, not the hat
  // his own archers shove him back to his chariot
  23: [{ f: 1222, s: hold([6, 2.1, -25], [3, 1.3, -34.5], 44, 1222, 0.002) }, { f: 1240, dur: 45, s: hold([0, 2.1, -25], [-3, 1.3, -34.5], 44, 1240, 0.002) }],
  // by sunset the Egyptian army is running (side view, toward the fortress on screen right)
  24: [{ f: 1293, s: hold([17, 2.2, -44], [0, 1.6, -46], 46, 1293, 0.0018) }],
  // and the king hasn't lost a single man
  25: [{ f: 1352, s: hold([2.1, 1.6, -23.1], [0, 1.75, -20.1], 40, 1352, 0.0025, 0.03) }],
  // in Egypt, cats were holy: the temple court, then the goddess
  // diagonal down the colonnade over the lotus pool: the columns are the leading line to Bastet
  26: [{ f: 1405, s: hold(add(TEMPLE, [5.3, 2.2, 18.5]), add(TEMPLE, [-0.8, 3.2, -18]), 46, 1405, 0.002) }, { f: 1412, dur: 44, s: hold(add(TEMPLE, [1.2, 2.0, 6]), add(TEMPLE, [-0.3, 3.4, -20]), 46, 1412, 0.002) }],
  27: [{ f: 1458, s: hold(add(TEMPLE, [1.8, 1.0, -13.5]), add(TEMPLE, [0, 4.6, -22]), 42, 1458, 0.0035) }],
  // hurt one, even by accident: the night street
  // low beside the cat as the whistling man strolls up the torch-lit street toward it
  28: [{ f: 1488, s: hold(add(STREET, [0.9, 0.45, -0.9]), add(STREET, [-0.25, 0.8, -6]), 44, 1488, 0.0025) }],
  29: [{ f: 1530, s: hold(add(STREET, [2.2, 2.3, 1.4]), add(STREET, [-0.4, 1.4, -9]), 42, 1530, 0.0025, 0.02) }],
  // one cat meant one soldier nobody could shoot
  30: [{ f: 1600, s: hold([-0.5, 1.65, -23.8], [0.2, 2.0, -18], 40, 1600, 0.0025) }],
  // twenty thousand: the pull-back over everything
  31: [{ f: 1678, s: hold([0, 6, -27], [0, 1.5, -15], 44, 1678, 0.002) }, { f: 1686, dur: 56, s: hold([6, 38, -78], [0, 0, 6], 48, 1686, 0.0012) }],
  // could only watch the enemy walk right in
  32: [{ f: 1746, s: hold([3.5, 4.2, -15], [0, 3, -58], 44, 1746, 0.0022) }],
};

// impact kicks: [time s, gain] flipping sign every frame, decaying over 7 f
const KICKS: [number, number][] = [[(DROP_ALL + 6) / FPS, 1.0], [1284 / FPS, 1.3], [1512 / FPS, 1.2]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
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
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp. focus defaults to the look point. */
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 14 }, { id: 2, f: 40, cInf: 11 }, { id: 3, f: 94, cInf: 8 }, { id: 4, f: 141, cInf: 6 }, { id: 4, f: 160, dur: 70, cInf: 0 },
  { id: 5, f: 268, cInf: 10 }, { id: 6, f: 325, cInf: 8 }, { id: 7, f: 388, cInf: 12 }, { id: 8, f: 448, cInf: 11 }, { id: 9, f: 505, cInf: 7, focus: (f) => [lerp(0.3, CAT_SIT[0], (f - 505) / 50), 0.3, lerp(-1.5, CAT_SIT[2], (f - 505) / 50)] },
  { id: 10, f: 560, cInf: 16, focus: () => [CAT_SIT[0], 0.4, CAT_SIT[2]] }, { id: 11, f: 599, cInf: 9 }, { id: 12, f: 641, cInf: 13 }, { id: 13, f: 698, cInf: 0 }, { id: 14, f: 768, cInf: 9 },
  { id: 15, f: 840, cInf: 12 }, { id: 16, f: 861, cInf: 0 }, { id: 17, f: 905, cInf: 12, focus: () => [1.2, 1.6, -36] }, { id: 18, f: 945, cInf: 10, focus: () => [-1.5, 1.6, -36] }, { id: 19, f: 962, cInf: 4 },
  { id: 20, f: 1018, cInf: 10 }, { id: 21, f: 1110, cInf: 11 }, { id: 22, f: 1181, cInf: 15 }, { id: 23, f: 1222, cInf: 6 }, { id: 24, f: 1293, cInf: 0 },
  { id: 25, f: 1352, cInf: 12 }, { id: 26, f: 1405, cInf: 0 }, { id: 27, f: 1458, cInf: 7 }, { id: 28, f: 1488, cInf: 8, focus: () => [STREET[0], 1.2, -6] }, { id: 29, f: 1530, cInf: 8 },
  { id: 30, f: 1600, cInf: 12, focus: () => [0.2, 2.0, -18] }, { id: 31, f: 1678, cInf: 6 }, { id: 31, f: 1686, dur: 56, cInf: 0 }, { id: 32, f: 1746, cInf: 5 },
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
