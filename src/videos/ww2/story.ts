// Silent WW2 timeline test: six chronological shots, one set per place, no voice. Camera grammar as in the bridge short:
// every hold pushes in, big reframes are cuts, impacts are 7-frame kicks that flip sign every frame.
export const FPS = 30;
export const TOTAL = 690;
export const D0 = 6.0; // ground height in every set (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export const F1 = (t: number) => -90 + 1.6 * t; // 1939: front row of the column, marching toward +z
export const F4 = (t: number) => -44 + 1.6 * (t - 11); // 1943

export type Light = "day" | "golden";
export type SetName = "town" | "shore" | "harbor" | "snow";
/** sign: where the year board stands relative to the opening camera: metres ahead, right, above the view axis */
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; year: string; signEnd: number; sign: V3 };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 110, light: "day", set: "town", year: "1939", signEnd: 58, sign: [6.5, -0.45, 1.05] },
  { id: 2, a: 110, b: 220, light: "day", set: "shore", year: "1940", signEnd: 165, sign: [6.5, -0.5, 1.2] },
  { id: 3, a: 220, b: 330, light: "day", set: "harbor", year: "1941", signEnd: 275, sign: [6.5, -0.45, -0.1] },
  { id: 4, a: 330, b: 440, light: "day", set: "snow", year: "1943", signEnd: 385, sign: [6.5, -0.5, 0.75] },
  { id: 5, a: 440, b: 550, light: "day", set: "shore", year: "1944", signEnd: 495, sign: [6.5, -0.5, 1.0] },
  { id: 6, a: 550, b: TOTAL, light: "golden", set: "town", year: "1945", signEnd: 610, sign: [6.5, -0.45, 1.05] },
];
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8 };
export const FLASH_AT = -99; // no hook flash in this test

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => { const F = F1(T(f)); return dolly([1.2, D0 + 1.9, F + 10], [0, D0 + 1.7, F - 4], pushK(f, 0, 0.0025), { fov: 44 }); } },
    { f: 58, cut: true, s: (f) => { const F = F1(T(f)); return dolly([0.9, D0 + 1.5, F + 4.4], [0, D0 + 1.55, F], pushK(f, 58, 0.0025), { fov: 38, roll: -0.04 }); } },
  ],
  2: [
    { f: 102, s: (f) => dolly([6, D0 + 3.2, -13], [0, D0 + 1.2, 22], pushK(f, 102, 0.002), { fov: 44 }) },
    { f: 165, cut: true, s: (f) => dolly([3.2, D0 + 1.3, 5.5], [0, D0 + 0.8, 13], pushK(f, 165, 0.002), { fov: 38, roll: 0.03 }) },
  ],
  3: [
    { f: 212, s: (f) => dolly([1.5, D0 + 2, -12], [3, D0 + 7, 60], pushK(f, 212, 0.002), { fov: 44 }) },
    { f: 275, cut: true, s: (f) => dolly([0.4, D0 + 1.6, -8.5], [0.4, D0 + 1.75, -4], pushK(f, 275, 0.003), { fov: 38 }) },
  ],
  4: [
    { f: 322, s: (f) => { const F = F4(T(f)); return dolly([3.5, D0 + 2, F + 11], [0, D0 + 3, F - 6], pushK(f, 322, 0.0025), { fov: 46 }); } },
    { f: 385, cut: true, s: (f) => { const F = F4(T(f)); return dolly([0.8, D0 + 1.5, F + 4.4], [0, D0 + 1.55, F], pushK(f, 385, 0.0025), { fov: 38, roll: 0.04 }); } },
  ],
  5: [
    { f: 432, s: (f) => dolly([3, D0 + 1.1, -11], [0, D0 + 1.5, 10], pushK(f, 432, 0.002), { fov: 42 }) },
    { f: 495, cut: true, s: (f) => dolly([-1.2, D0 + 1.3, -6.5], [0.4, D0 + 1.5, -2], pushK(f, 495, 0.002), { fov: 38, roll: -0.04 }) },
  ],
  6: [
    { f: 542, s: (f) => dolly([1.2, D0 + 2.2, -106], [0, D0 + 1.7, -90], pushK(f, 542, 0.002), { fov: 42 }) },
    { f: 610, cut: true, s: (f) => dolly([0.7, D0 + 1.6, -93.5], [0, D0 + 1.6, -89], pushK(f, 610, 0.002), { fov: 36, roll: 0.03 }) },
    { f: 650, dur: 40, s: () => ({ pos: [0, D0 + 11, -112], look: [0, D0 + 3, -80], fov: 44, roll: 0 }) },
  ],
};

/** shell and bomb impacts: frame, size */
export const BLASTS: { f: number; pos: V3; w: number; sand?: boolean }[] = [
  { f: 240, pos: [8, D0 + 9, 88], w: 26 },
  { f: 296, pos: [8, D0 + 9, 88], w: 30 },
  { f: 470, pos: [-0.5, D0 + 0.8, -1], w: 5, sand: true },
  { f: 522, pos: [1.5, D0 + 0.8, 2], w: 5, sand: true },
];
const KICKS: [number, number][] = [[240 / FPS, 0.6], [296 / FPS, 0.8], [470 / FPS, 1.2], [522 / FPS, 1.4]];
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

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 58, cInf: 13 },
  { f: 106, cInf: 0 },
  { f: 165, cInf: 13 },
  { f: 216, cInf: 0 },
  { f: 275, cInf: 12 },
  { f: 326, cInf: 0 },
  { f: 385, cInf: 13 },
  { f: 436, cInf: 0 },
  { f: 495, cInf: 12 },
  { f: 546, cInf: 0 },
  { f: 610, cInf: 12 },
  { f: 650, dur: 40, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
