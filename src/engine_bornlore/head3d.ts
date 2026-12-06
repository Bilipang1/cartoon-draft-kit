// Born-lore heads: one analytic 3D head per character (skull slices + face relief, ears, short hair shell; no neck, the
// body supplies it), drawn by a small software z-buffer. Treatment from the user's style image: thick dark outline, soft
// painted shading with soft cast shadows (brow, nose) and a forehead light patch, two-tone lips, soft stubble. Likeness
// comes from each character's REAL references (MODELS below). ONE turn angle + lens height drive every part.
// Faces act: brows, lids (blinks, squints, wide eyes), pupil darts and the mouth (open / round / teeth / tongue / corners)
// follow the engine's expression names and voice flap levels (faceOf). Pure math into an RGBA buffer (Node or browser).
export type V3 = [number, number, number];
export type Img = { w: number; h: number; data: Uint8ClampedArray }; // RGBA, straight alpha

/** a face pose: brows [inner, outer] (head units, + = down), lid (x the model's opening), lower lid raise 0..1, pupil
 *  look -1..1, blink 0..1, mouth open 0..1, round 0..1, teeth 0 none / 1 top / 2 both, corner lift, smirk (+x corner lift),
 *  mouth width factor, squeeze (eyes shut tight) */
export type Face = { brow: [number, number]; lid: number; lower: number; look: number; blink: number; open: number; round: number;
  teeth: 0 | 1 | 2; corner: number; smirk: number; wide: number; squeeze: boolean };
export const NEUTRAL: Face = { brow: [0, 0], lid: 1, lower: 0, look: 0, blink: 0, open: 0, round: 0, teeth: 0, corner: 0, smirk: 0, wide: 1, squeeze: false };
/** neck: the head-space y the neck stub runs down to (e.g. -0.82; the body's collar hides its end); omit = no neck */
export type HeadOpts = { turn: number; elev?: number; S: number; light?: V3; ss?: number; model?: string; face?: Face; neck?: number };

const PI = Math.PI, rad = (d: number) => (d * PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const g = (t: number) => Math.exp(-t * t);
const flat = (t: number) => Math.exp(-(t ** 4)); // flat-topped bump
const sgnPow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const hex = (h: string): V3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixC = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mulC = (a: V3, m: V3): V3 => [a[0] * m[0], a[1] * m[1], a[2] * m[2]];
const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Catmull-Rom through rows [key, v1, v2, ...] sorted by key; clamps outside */
const spline = (rows: number[][]) => (x: number): number[] => {
  const n = rows.length;
  if (x <= rows[0][0]) return rows[0].slice(1);
  if (x >= rows[n - 1][0]) return rows[n - 1].slice(1);
  let i = 0; while (rows[i + 1][0] < x) i++;
  const p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(n - 1, i + 2)];
  const t = (x - p1[0]) / (p2[0] - p1[0]), t2 = t * t, t3 = t2 * t;
  return p1.slice(1).map((_, k) => { const a = p0[k + 1], b = p1[k + 1], c = p2[k + 1], d = p3[k + 1];
    return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); });
};

// ---------------- head models (likeness from the real references; niko-cartoon/ref/CAST_REFS.md) ----------------
/** halfw: [y, half width] (front view outline); depth: [y, slice centre z, front depth, back depth] (profile);
 *  hairline: [deg from the face front, y]; r = face relief knobs; eyes / brows / mouth / beard; colours */
export type Model = {
  halfw: number[][]; depth: number[][]; jawSquare: number; skullSquare?: number; hairline: number[][]; hairT: number; hairTop: number; hairSide: number; part?: number; sheen?: number;
  r: { browRidge: number; browY: number; socket: number; noseProj: number; noseTopY: number; noseTipY: number; noseW0: number; noseW1: number;
    wing: number; tip: number; bump: number; lipUp: number; lipLo: number; chin: number; chinW: number; cheekbone: number; hollow: number; cheekFat: number };
  eyes: { x: number; y: number; hw: number; hh: number; lid: number; droop: number; iris: string; puff?: number; bags?: number; lash?: number };
  brows: { p: number[][]; thick: [number, number]; col: string; frown: boolean };
  mouth: { y: number; hw: number; down: number; up: number; lo: number };
  stubble: number; moustache: number; goatee: number; scar: boolean;
  skin: string; hair: string; lipUp: string; lipLo: string;
  ear: { r: V3; c: V3; yaw: number };
  /** neck half width / depth (head units) */
  neck?: { rx: number; rz: number };
  /** cast round (2026-11-19): the upper edge of the hair [deg, y] (a bald top with hair round the sides); the hairline of
   *  the head's +x side (a side fringe); extra ellipsoids (buns, ponytails, braids, bob volume, dread bundles, earrings);
   *  ears under the hair; front-to-back hair lines (cornrows / dreads) per head unit; glasses; stubble colour, full beard,
   *  moustache thickness; a scar under the +x eye, moles and sores [x, y, r]; lash weight (women) */
  bald?: number[][]; hairlineR?: number[][]; blobs?: Blob3[]; earsHidden?: boolean; rows?: number;
  glasses?: { col: string; round?: boolean; tint?: string };
  stubCol?: string; beard?: boolean; mThick?: number; mCol?: string; cheekScar?: boolean; moles?: number[][]; sores?: number[][]; lash?: number;
};
/** an ellipsoid on the head: centre (+x side when mirrored), radii, yaw / tilt (deg), colour (default the hair), strand lines */
export type Blob3 = { c: V3; r: V3; yaw?: number; tilt?: number; col?: string; mirror?: boolean; strands?: number };
/** a model from a base with some fields replaced (r / eyes / brows / mouth / ear merge one level deep) */
type ModelPatch = Omit<Partial<Model>, "r" | "eyes" | "brows" | "mouth" | "ear"> & { r?: Partial<Model["r"]>; eyes?: Partial<Model["eyes"]>;
  brows?: Partial<Model["brows"]>; mouth?: Partial<Model["mouth"]>; ear?: Partial<Model["ear"]> };
const mk = (b: Model, p: ModelPatch): Model => ({ ...b, ...p, r: { ...b.r, ...p.r }, eyes: { ...b.eyes, ...p.eyes }, brows: { ...b.brows, ...p.brows },
  mouth: { ...b.mouth, ...p.mouth }, ear: { ...b.ear, ...p.ear } } as Model);
/** scale the half widths of an outline by k(y) */
const scaleW = (rows: number[][], k: (y: number) => number) => rows.map(([y, w]) => [y, w * k(y)]);
export const MODELS: Record<string, Model> = {
  // Niko Bellic (GTA IV portrait + profile): boxy head, wide cheekbones, square jaw with corners, heavy low brows, deep-set
  // tired eyes, long nose with a bridge bump and fleshy tip, wide flat mouth, five o'clock shadow, near-buzz cut receding
  niko: {
    halfw: [[-0.5, 0.0], [-0.498, 0.1], [-0.488, 0.135], [-0.465, 0.17], [-0.42, 0.21], [-0.35, 0.245], [-0.27, 0.265], [-0.16, 0.282],
      [-0.04, 0.292], [0.08, 0.29], [0.2, 0.285], [0.3, 0.278], [0.38, 0.265], [0.43, 0.248], [0.465, 0.215], [0.488, 0.158], [0.5, 0.0]],
    depth: [[-0.5, 0.12, 0.14, 0.06], [-0.47, 0.1, 0.18, 0.09], [-0.42, 0.07, 0.23, 0.14], [-0.33, 0.04, 0.275, 0.2], [-0.22, 0.02, 0.31, 0.27],
      [-0.1, 0.0, 0.335, 0.33], [0.02, -0.01, 0.345, 0.36], [0.14, -0.015, 0.345, 0.37], [0.26, -0.02, 0.32, 0.37], [0.36, -0.025, 0.28, 0.345],
      [0.44, -0.025, 0.215, 0.29], [0.48, -0.025, 0.15, 0.21], [0.5, -0.025, 0.09, 0.14]],
    jawSquare: 0.7,
    hairline: [[0, 0.322], [7, 0.335], [16, 0.35], [32, 0.405], [46, 0.37], [62, 0.26], [74, 0.14], [80, 0.04], [86, -0.01], [91, 0.07],
      [100, 0.1], [114, 0.1], [124, 0.03], [140, -0.17], [160, -0.22], [180, -0.225]],
    hairT: 0.011, hairTop: 0.012, hairSide: 0,
    r: { browRidge: 0.046, browY: 0.09, socket: 0.042, noseProj: 0.1, noseTopY: 0.07, noseTipY: -0.17, noseW0: 0.032, noseW1: 0.06, wing: 0.032,
      tip: 0.018, bump: 0.012, lipUp: 0.012, lipLo: 0.02, chin: 0.03, chinW: 0.09, cheekbone: 0.018, hollow: 0.012, cheekFat: 0 },
    eyes: { x: 0.13, y: 0.035, hw: 0.06, hh: 0.019, lid: 0.68, droop: 0.006, iris: "#6b4a2a" },
    brows: { p: [[0.032, 0.076], [0.12, 0.1], [0.245, 0.074]], thick: [0.058, 0.029], col: "#241812", frown: true },
    mouth: { y: -0.267, hw: 0.095, down: 0.012, up: 0.011, lo: 0.033 },
    stubble: 0.42, moustache: 0, goatee: 0, scar: true,
    skin: "#d3a27a", hair: "#2a201a", lipUp: "#8a4f3e", lipLo: "#b37a66",
    ear: { r: [0.028, 0.168, 0.088], c: [0.295, -0.015, -0.05], yaw: 38 },
  },
  // Roman Bellic (GTA IV portrait): round chubby face, full cheeks, soft round chin, dark hair slicked back and to the side
  // with volume, heavy arched brows, light eyes, broad nose with a round tip, chin-strip goatee + thin moustache, pale skin
  roman: {
    halfw: [[-0.5, 0.0], [-0.498, 0.165], [-0.485, 0.222], [-0.455, 0.268], [-0.4, 0.305], [-0.32, 0.325], [-0.22, 0.33], [-0.1, 0.322],
      [0.02, 0.305], [0.12, 0.29], [0.22, 0.274], [0.32, 0.252], [0.4, 0.222], [0.45, 0.188], [0.48, 0.14], [0.495, 0.08], [0.5, 0.0]],
    depth: [[-0.5, 0.1, 0.17, 0.1], [-0.47, 0.08, 0.23, 0.15], [-0.42, 0.055, 0.275, 0.2], [-0.33, 0.035, 0.31, 0.24], [-0.22, 0.02, 0.33, 0.29],
      [-0.1, 0.0, 0.34, 0.33], [0.02, -0.01, 0.345, 0.36], [0.14, -0.015, 0.345, 0.37], [0.26, -0.02, 0.325, 0.37], [0.36, -0.025, 0.285, 0.345],
      [0.44, -0.025, 0.22, 0.29], [0.48, -0.025, 0.155, 0.21], [0.5, -0.025, 0.09, 0.14]],
    jawSquare: 0.15, skullSquare: 0.1,
    hairline: [[0, 0.31], [18, 0.31], [34, 0.35], [48, 0.335], [62, 0.26], [74, 0.16], [80, 0.09], [86, 0.07], [91, 0.1], [100, 0.11],
      [114, 0.11], [124, 0.07], [140, -0.1], [160, -0.2], [180, -0.23]],
    hairT: 0.026, hairTop: 0.075, hairSide: 0.6, part: -1.0, sheen: 0.35,
    r: { browRidge: 0.028, browY: 0.1, socket: 0.026, noseProj: 0.06, noseTopY: 0.05, noseTipY: -0.13, noseW0: 0.042, noseW1: 0.092, wing: 0.06,
      tip: 0.06, bump: 0, lipUp: 0.02, lipLo: 0.028, chin: 0.018, chinW: 0.13, cheekbone: 0, hollow: 0, cheekFat: 0.048 },
    eyes: { x: 0.125, y: 0.04, hw: 0.054, hh: 0.018, lid: 0.6, droop: 0.004, iris: "#7a8676", puff: 0.4, bags: 2 },
    brows: { p: [[0.035, 0.088], [0.12, 0.13], [0.235, 0.092]], thick: [0.034, 0.018], col: "#2a1d16", frown: false },
    mouth: { y: -0.258, hw: 0.102, down: -0.008, up: 0.021, lo: 0.04 },
    stubble: 0.12, moustache: 0.85, goatee: 0.65, scar: false,
    skin: "#d8ab8c", hair: "#33251c", lipUp: "#99604f", lipLo: "#c08a76",
    ear: { r: [0.028, 0.16, 0.092], c: [0.305, -0.01, -0.05], yaw: 40 },
    neck: { rx: 0.185, rz: 0.165 },
  },
};

// ---------------- the rest of the cast (2026-11-19, from niko-cartoon/ref/CAST_REFS.md; Niko's family, Mila and the unit
// never appear in any game, so their looks are our own design: 1990s Yugoslav village) ----------------
{
  const N = MODELS.niko, R = MODELS.roman;
  const jaw = (k: number) => (y: number) => 1 + (k - 1) * sstep(-0.05, -0.42, y);
  const BALDH = [[0, 0.7], [180, 0.7]]; // no hair at all
  const WOMAN_HL = [[0, 0.34], [25, 0.345], [45, 0.33], [60, 0.27], [72, 0.17], [80, 0.07], [86, 0.03], [92, 0.08], [105, 0.1], [118, 0.06], [130, -0.05],
    [145, -0.2], [165, -0.27], [180, -0.29]];
  const BOB_HL = (front: number) => [[0, front], [30, front - 0.03], [52, 0.2], [62, 0.1], [68, -0.3], [90, -0.37], [180, -0.36]];
  const RECEDE = (front: number, temple: number) => [[0, front], [16, front + 0.02], [32, temple], [46, temple - 0.03], [62, 0.27], [74, 0.14], [80, 0.04], [86, -0.01],
    [91, 0.07], [100, 0.1], [114, 0.1], [124, 0.03], [140, -0.17], [160, -0.22], [180, -0.225]];
  // a woman's base head: narrower, soft jaw, smaller nose, fuller lips, bigger lashed eyes, no stubble
  const FEM = mk(N, {
    halfw: scaleW(N.halfw, (y) => 0.98 * (1 - 0.17 * sstep(-0.1, -0.48, y)) * (1 - 0.22 * sstep(0.36, 0.49, y))), jawSquare: 0.05, skullSquare: 0,
    hairline: WOMAN_HL, hairT: 0.028, hairTop: 0.045, hairSide: 0, part: -0.3, sheen: 0.18,
    r: { browRidge: 0.016, browY: 0.105, socket: 0.03, noseProj: 0.07, noseTopY: 0.06, noseTipY: -0.13, noseW0: 0.026, noseW1: 0.048, wing: 0.024, tip: 0.014,
      bump: 0, lipUp: 0.02, lipLo: 0.03, chin: 0.02, chinW: 0.07, cheekbone: 0.022, hollow: 0, cheekFat: 0.01 },
    eyes: { x: 0.125, y: 0.045, hw: 0.062, hh: 0.025, lid: 0.82, droop: 0, iris: "#5a3a22", lash: 1.5, bags: 0.5 },
    brows: { p: [[0.04, 0.105], [0.13, 0.133], [0.235, 0.11]], thick: [0.03, 0.012], col: "#3a271c", frown: false },
    mouth: { y: -0.235, hw: 0.082, down: 0.002, up: 0.02, lo: 0.036 },
    stubble: 0, moustache: 0, goatee: 0, scar: false, skin: "#e2b596", lipUp: "#a85a52", lipLo: "#c97a70",
    ear: { r: [0.024, 0.14, 0.075] }, neck: { rx: 0.145, rz: 0.135 },
  });
  const BUN: Blob3 = { c: [0, 0.06, -0.43], r: [0.1, 0.09, 0.08] };
  Object.assign(MODELS, {
    // ---- our own designs (never shown in the games) ----
    // Niko's father: Niko's face aged and heavier, jowls, receding grey-black hair, thick moustache, ruddy drinker's skin, scowl
    dad: mk(N, { halfw: scaleW(N.halfw, jaw(1.07)), hairline: RECEDE(0.4, 0.46), hair: "#3d3632", scar: false, stubble: 0.5, moustache: 0.95, mThick: 2.3,
      r: { cheekFat: 0.02, hollow: 0, tip: 0.03 }, eyes: { bags: 2.2, puff: 0.3, droop: 0.012, lid: 0.6 }, mouth: { down: 0.02 }, skin: "#cf957a",
      brows: { col: "#2e2622" } }),
    // Roman's father (Niko's uncle): Roman's round face aged, bald on top with a dark horseshoe, thick moustache, sour mouth
    uncle: mk(R, { hairline: [[0, 0.6], [60, 0.6], [68, 0.2], [80, 0.06], [86, 0.02], [91, 0.08], [100, 0.1], [114, 0.1], [124, 0.04], [140, -0.12], [160, -0.2], [180, -0.22]],
      bald: [[0, -1], [58, -1], [66, 0.26], [90, 0.28], [130, 0.32], [180, 0.34]], hairT: 0.012, hairTop: 0, sheen: 0, part: undefined, goatee: 0, moustache: 0.95, mThick: 2.2,
      stubble: 0.35, eyes: { bags: 2.5, puff: 0.45, lid: 0.55 }, mouth: { down: 0.018, up: 0.012 }, skin: "#d29e86", hair: "#2a221d" }),
    // Roman's mother (Niko's aunt, who raised him): a warm round village face under a dark red headscarf knotted at the nape
    aunt: mk(FEM, { halfw: scaleW(R.halfw, () => 0.95), jawSquare: 0.1, depth: R.depth, earsHidden: true,
      hairline: [[0, 0.3], [40, 0.31], [56, 0.22], [64, 0.0], [70, -0.36], [90, -0.42], [180, -0.42]], hairT: 0.05, hairTop: 0.03, hair: "#7c2c2a", part: undefined, sheen: 0,
      blobs: [{ c: [0, -0.3, -0.38], r: [0.09, 0.07, 0.07] }, { c: [0.04, -0.42, -0.36], r: [0.04, 0.1, 0.03], tilt: 15, mirror: true }],
      r: { cheekFat: 0.04, cheekbone: 0, noseW1: 0.058, tip: 0.03 }, eyes: { bags: 1.6, puff: 0.25, iris: "#6a5a42", lash: 1.1 }, mouth: { down: -0.01 },
      brows: { col: "#4a3a30", thick: [0.026, 0.012] }, skin: "#d9a88a", lipUp: "#9a5a50", lipLo: "#b87468", neck: { rx: 0.16, rz: 0.15 } }),
    // Mila: the village girl Niko and Roman both liked; long dark braid down her back, soft round face, bright eyes
    mila: mk(FEM, { halfw: scaleW(FEM.halfw, (y) => 1 + 0.03 * sstep(0, -0.3, y)), hair: "#3a2418", hairT: 0.024, hairTop: 0.04, part: 0,
      blobs: [{ c: [0, -0.02, -0.4], r: [0.07, 0.08, 0.06], strands: 6 }, { c: [0, -0.2, -0.38], r: [0.055, 0.1, 0.05], strands: 6 },
        { c: [0, -0.38, -0.35], r: [0.05, 0.1, 0.045], strands: 6 }, { c: [0, -0.56, -0.33], r: [0.045, 0.1, 0.04], strands: 6 }],
      eyes: { iris: "#4a6a8a", hh: 0.025, lid: 0.85 }, skin: "#e6b898", mouth: { down: -0.006 } }),
    // Niko's younger brother (the war): Niko's family face, younger and softer, no scar, a little more hair, light stubble
    brother: mk(N, { halfw: scaleW(N.halfw, () => 0.97), jawSquare: 0.45, scar: false, stubble: 0.15, hairT: 0.02, hairTop: 0.03, hairline: RECEDE(0.3, 0.33),
      eyes: { lid: 0.8, bags: 0.5 }, brows: { frown: false, thick: [0.048, 0.024] }, skin: "#d8a983" }),
    // the unit (fifteen boys from the town): two young soldier faces for the group shots
    unit: mk(N, { halfw: scaleW(N.halfw, () => 0.95), jawSquare: 0.4, scar: false, stubble: 0.08, hair: "#5a4030", brows: { frown: false, thick: [0.042, 0.02], col: "#4a3426" },
      r: { noseProj: 0.085, bump: 0, browRidge: 0.03 }, eyes: { lid: 0.82, bags: 0.4, iris: "#5a4a32" }, skin: "#dcae88" }),
    // ---- GTA IV cast ----
    // Mallorie Bardas: oval soft face, full lips, brown eyes, black rectangular glasses, light-brown hair pulled back + loose side strands
    mallorie: mk(FEM, { hair: "#7a5638", glasses: { col: "#1a1614" }, blobs: [BUN, { c: [0.262, -0.06, 0.07], r: [0.022, 0.15, 0.028], tilt: -8, mirror: true }],
      r: { lipUp: 0.024, lipLo: 0.034 }, mouth: { hw: 0.09 }, brows: { col: "#5a3e2a" }, skin: "#e0b090" }),
    // Little Jacob: dark skin, long black dreadlocks tied back, goatee + moustache, dark-blue glasses with orange lenses
    jacob: mk(N, { halfw: scaleW(N.halfw, () => 0.96), jawSquare: 0.45, scar: false, stubble: 0.1, stubCol: "#1a1210", hair: "#181210", hairT: 0.045, hairTop: 0.05, rows: 16,
      hairline: [[0, 0.33], [30, 0.34], [50, 0.32], [62, 0.25], [74, 0.14], [82, 0.02], [92, 0.05], [114, 0.06], [140, -0.12], [180, -0.2]],
      blobs: [{ c: [0, 0.06, -0.44], r: [0.14, 0.11, 0.1], strands: 9 }, { c: [0, -0.3, -0.38], r: [0.13, 0.3, 0.07], strands: 13 }],
      glasses: { col: "#26305a", tint: "#e8902a" }, moustache: 0.9, goatee: 0.85,
      r: { noseProj: 0.07, noseW0: 0.04, noseW1: 0.085, wing: 0.05, tip: 0.04, bump: 0, lipUp: 0.026, lipLo: 0.034, browRidge: 0.03 },
      eyes: { lid: 0.55, iris: "#2a1a12", bags: 1.2 }, brows: { col: "#141010", frown: false, thick: [0.04, 0.02] }, mouth: { hw: 0.1, up: 0.016, lo: 0.04 },
      skin: "#6a442e", lipUp: "#4e2e28", lipLo: "#6e423a" }),
    // Brucie Kibbutz: shaved bald, tanned, clean-shaven, big square jaw, strong brows, thick neck
    brucie: mk(N, { halfw: scaleW(N.halfw, jaw(1.1)), jawSquare: 0.95, hairline: BALDH, hairT: 0, hairTop: 0, scar: false, stubble: 0.06,
      r: { chin: 0.04, chinW: 0.11, cheekbone: 0.02, bump: 0.004 }, eyes: { iris: "#7a6a3a", lid: 0.72 }, brows: { col: "#4a3426", thick: [0.05, 0.026] },
      mouth: { down: 0.004 }, skin: "#cf9670", neck: { rx: 0.2, rz: 0.18 } }),
    // Vlad Glebov: bald top, dark short sides, thick ginger-brown moustache, heavy brows, big nose, jowly sallow face
    vlad: mk(N, { halfw: scaleW(N.halfw, jaw(1.08)), jawSquare: 0.5, scar: false, stubble: 0.3,
      hairline: [[0, 0.6], [58, 0.6], [66, 0.24], [80, 0.04], [86, -0.01], [91, 0.07], [100, 0.1], [114, 0.1], [124, 0.03], [140, -0.17], [160, -0.22], [180, -0.225]],
      bald: [[0, -1], [56, -1], [64, 0.24], [90, 0.26], [130, 0.3], [180, 0.32]], hair: "#2e2420", moustache: 1, mThick: 2.6, mCol: "#7a4a2a",
      r: { noseProj: 0.11, noseW1: 0.075, tip: 0.032, cheekFat: 0.03, bump: 0.008 }, eyes: { bags: 2, puff: 0.3, lid: 0.6 }, brows: { col: "#3a2a20", thick: [0.06, 0.03] },
      skin: "#d0a882" }),
    // Mikhail Faustin: gaunt lined face, hollow cheeks, receding dark hair, clean-shaven, furrowed brows, haunted stare, long nose
    faustin: mk(N, { halfw: scaleW(N.halfw, (y) => 0.93 * (1 - 0.04 * sstep(-0.1, -0.4, y))), jawSquare: 0.5, scar: false, stubble: 0.1, hairline: RECEDE(0.36, 0.44),
      hair: "#2a221e", r: { hollow: 0.035, cheekbone: 0.032, noseProj: 0.11, noseTipY: -0.19, bump: 0.006 }, eyes: { lid: 0.95, bags: 2.2, droop: 0, iris: "#4a3a2a" },
      brows: { frown: true, thick: [0.05, 0.024] }, mouth: { down: 0.014, up: 0.008 }, skin: "#cfa585" }),
    // Dimitri Rascalov: thinning light-brown receding hair, thin rectangular glasses, chin-strip goatee, droopy tired eyes, cheek moles, pale
    dimitri: mk(N, { halfw: scaleW(N.halfw, () => 0.96), jawSquare: 0.4, scar: false, stubble: 0.12, hairT: 0.008, hair: "#7a5a3e", hairline: RECEDE(0.4, 0.46),
      glasses: { col: "#4a443e" }, goatee: 0.75, moustache: 0, moles: [[-0.19, -0.1, 0.007], [-0.16, -0.15, 0.006]],
      eyes: { droop: 0.012, lid: 0.56, bags: 1.6, iris: "#5a5a4a" }, brows: { col: "#5a4230", frown: false, thick: [0.036, 0.018] }, skin: "#dcb497" }),
    // Ray Bulgarin: big squarish head, short cropped light-brown hair, thick moustache, high cheekbones, small eyes, bigger lips, scowl
    bulgarin: mk(N, { halfw: scaleW(N.halfw, () => 1.08), jawSquare: 0.85, skullSquare: 0.9, scar: false, stubble: 0.2, hair: "#8a6a48", hairT: 0.009,
      moustache: 1, mThick: 2.4, r: { cheekbone: 0.032, lipUp: 0.018, lipLo: 0.028 }, eyes: { hw: 0.05, hh: 0.016, lid: 0.6, iris: "#5a6a6a" },
      brows: { col: "#5a4230", thick: [0.056, 0.028] }, mouth: { down: 0.016 }, skin: "#d9ab88", neck: { rx: 0.2, rz: 0.18 } }),
    // Michelle / Karen: slim defined face, slim nose, prominent chin, gaunt cheeks, dark-brown bob with a side fringe, angular brows
    michelle: mk(FEM, { part: undefined, hair: "#3a271c", hairline: BOB_HL(0.16), hairlineR: BOB_HL(0.26), hairT: 0.055, hairTop: 0.04, earsHidden: true,
      r: { noseW1: 0.042, chin: 0.032, hollow: 0.016 }, brows: { p: [[0.04, 0.1], [0.15, 0.13], [0.235, 0.1]], thick: [0.038, 0.014] }, skin: "#e6bc9e" }),
    // Kenny Petrovic: dark slicked-back hair, short full beard, heavy brows, tanned, older
    kenny: mk(N, { halfw: scaleW(N.halfw, () => 1.04), jawSquare: 0.5, scar: false, hair: "#241a14", hairTop: 0.03, sheen: 0.25, stubble: 0.95, beard: true,
      stubCol: "#2a1e16", moustache: 1, mThick: 1.6, eyes: { bags: 2, lid: 0.6 }, brows: { thick: [0.06, 0.03] }, skin: "#c99168" }),
    // Elizabeta Torres: tan-brown skin, tight cornrows, gold studs, full lips, strong brows, hard look
    elizabeta: mk(FEM, { part: undefined, sheen: 0, hair: "#1a1210", hairT: 0.014, hairTop: 0.02, rows: 22, blobs: [{ c: [0.312, -0.17, -0.03], r: [0.02, 0.02, 0.02], col: "#d8a83e", mirror: true }],
      r: { lipUp: 0.026, lipLo: 0.036, noseW1: 0.058, wing: 0.032 }, mouth: { hw: 0.092, down: 0.012 }, eyes: { lid: 0.66, iris: "#3a2418" },
      brows: { col: "#1a1210", thick: [0.04, 0.016], p: [[0.04, 0.09], [0.13, 0.11], [0.235, 0.095]] }, skin: "#b07a52", lipUp: "#7a4038", lipLo: "#9a5a4e" }),
    // Packie McReary: pale, light-brown buzz cut + sideburns, long scar under the left eye, green-grey eyes, heavy brow
    packie: mk(N, { halfw: scaleW(N.halfw, () => 0.96), jawSquare: 0.5, scar: false, cheekScar: true, stubble: 0.08, hair: "#8a6440", hairT: 0.006,
      r: { browRidge: 0.04, bump: 0.006 }, eyes: { iris: "#6a7a62", lid: 0.7 }, brows: { col: "#7a5434", frown: false }, skin: "#e8c0a2", lipUp: "#a8645a", lipLo: "#c88478" }),
    // Kate McReary: fair, short auburn hair swept to one side, slim oval face, defined brows
    kate: mk(FEM, { hair: "#8a3f22", hairline: [[0, 0.24], [30, 0.22], [52, 0.2], [62, 0.12], [68, -0.08], [90, -0.12], [140, -0.2], [180, -0.24]],
      hairlineR: [[0, 0.3], [30, 0.32], [52, 0.26], [62, 0.14], [68, -0.08], [90, -0.12], [140, -0.2], [180, -0.24]], hairT: 0.04, hairTop: 0.05, hairSide: 0.4,
      earsHidden: true, eyes: { iris: "#4a6a5a" }, brows: { col: "#6a3420" }, skin: "#f0cdb4" }),
    // Francis McReary: long lined face, dark-brown hair combed back, thick brown moustache, long straight nose, tired eyes
    francis: mk(N, { halfw: scaleW(N.halfw, () => 0.92), scar: false, stubble: 0.12, hair: "#3a2a1e", hairTop: 0.03, moustache: 1, mThick: 2.2, mCol: "#4a3424",
      r: { noseProj: 0.11, noseTipY: -0.18, bump: 0 }, eyes: { droop: 0.01, bags: 2, lid: 0.6, iris: "#5a6a7a" }, brows: { frown: true }, skin: "#d6a888" }),
    // Derrick McReary: short grey-white hair, pale-blue eyes, darker brows, weathered pinkish skin, thin and worn
    derrick: mk(N, { halfw: scaleW(N.halfw, () => 0.94), scar: false, hair: "#bcb6ac", hairT: 0.008, stubble: 0.25, stubCol: "#8a8078",
      r: { hollow: 0.03, cheekbone: 0.03 }, eyes: { iris: "#7a9ab0", bags: 2.4, lid: 0.62, droop: 0.008 }, brows: { col: "#5a5048", frown: false }, skin: "#dba08a" }),
    // Playboy X: dark skin, short cropped hair, thin moustache + thin chin beard, stud earring, young
    playboy: mk(N, { halfw: scaleW(N.halfw, () => 0.95), jawSquare: 0.5, scar: false, stubble: 0.05, stubCol: "#1a1210", hair: "#141010", hairT: 0.006,
      moustache: 0.9, goatee: 0.6, blobs: [{ c: [0.31, -0.16, -0.03], r: [0.016, 0.016, 0.016], col: "#e6c860" }],
      r: { noseProj: 0.072, noseW0: 0.04, noseW1: 0.082, wing: 0.046, tip: 0.036, bump: 0, lipUp: 0.024, lipLo: 0.032 }, eyes: { lid: 0.62, iris: "#2a1a12", bags: 0.6 },
      brows: { col: "#141010", frown: false, thick: [0.04, 0.02] }, mouth: { hw: 0.1 }, skin: "#5e3c2a", lipUp: "#46281f", lipLo: "#664036" }),
    // Dwayne Forge: dark skin, bald, full black beard, sad heavy-lidded eyes, large
    dwayne: mk(N, { halfw: scaleW(N.halfw, () => 1.06), jawSquare: 0.6, scar: false, hairline: BALDH, hairT: 0, hairTop: 0, stubble: 0.95, beard: true, stubCol: "#140e0b",
      hair: "#140e0b", moustache: 1, mThick: 1.5, r: { noseProj: 0.075, noseW0: 0.042, noseW1: 0.085, wing: 0.05, tip: 0.04, bump: 0, lipLo: 0.03 },
      eyes: { lid: 0.48, droop: 0.012, bags: 2, iris: "#2a1a12" }, brows: { col: "#140e0b", frown: false, p: [[0.032, 0.088], [0.12, 0.106], [0.245, 0.07]] },
      mouth: { down: 0.014 }, skin: "#4e3326", lipUp: "#3a221a", lipLo: "#5a362c", neck: { rx: 0.2, rz: 0.18 } }),
    // Ray Boccino: long face, black slicked-back hair, green eyes, hooked nose, clean-shaven
    boccino: mk(N, { halfw: scaleW(N.halfw, () => 0.9), scar: false, stubble: 0.15, hair: "#141012", hairTop: 0.04, sheen: 0.3, hairline: RECEDE(0.33, 0.38),
      r: { noseProj: 0.115, bump: 0.022, tip: 0.012 }, eyes: { iris: "#4a6a3a", lid: 0.66 }, brows: { frown: false }, skin: "#d1a07a" }),
    // Bernie Crane (Florian Cravic): light-brown hair combed up, a scar through the left brow like Niko's, long nose, worried look
    bernie: mk(N, { halfw: scaleW(N.halfw, () => 0.94), jawSquare: 0.3, stubble: 0.04, hair: "#a5824e", hairT: 0.014, hairTop: 0.075,
      r: { noseProj: 0.1, bump: 0.004 }, eyes: { lid: 0.85, iris: "#6a5a3a", bags: 0.8 },
      brows: { col: "#7a5a36", frown: false, p: [[0.032, 0.098], [0.12, 0.11], [0.245, 0.072]], thick: [0.04, 0.02] }, mouth: { down: 0.008 }, skin: "#e3b99a" }),
    // Darko Brevic: looks a bit like Niko, stubble, pallid blotchy skin with sores, sunken tired eyes
    darko: mk(N, { scar: false, stubble: 0.5, hairT: 0.02, hair: "#2e2620", sores: [[0.17, -0.12, 0.02], [-0.09, 0.2, 0.015], [-0.2, -0.2, 0.017], [0.05, -0.36, 0.013]],
      r: { hollow: 0.03 }, eyes: { bags: 2.6, lid: 0.55, droop: 0.01 }, skin: "#c9b09a", lipUp: "#8a5a50", lipLo: "#a8786c" }),
    // Jimmy Pegorino: grey hair swept back with volume, deeply lined face, clean-shaven, scowl
    pegorino: mk(N, { halfw: scaleW(N.halfw, jaw(1.04)), scar: false, stubble: 0.1, hair: "#a8a39c", hairT: 0.02, hairTop: 0.08, sheen: 0.2,
      eyes: { bags: 2.6, lid: 0.6, iris: "#4a4030" }, brows: { col: "#6a645c" }, mouth: { down: 0.018 }, r: { cheekFat: 0.012 }, skin: "#d6a684" }),
    // Gracie Ancelotti: fair, hair pulled back in a low blonde ponytail
    gracie: mk(FEM, { hair: "#c9a46a", blobs: [{ c: [0, -0.06, -0.42], r: [0.07, 0.07, 0.06] }, { c: [0, -0.26, -0.42], r: [0.065, 0.19, 0.06], strands: 5 }],
      eyes: { iris: "#5a6a7a" }, brows: { col: "#8a6a44" }, skin: "#f0c8ac" }),
  });
  MODELS.unit2 = mk(MODELS.unit, { halfw: scaleW(MODELS.unit.halfw, () => 1.05), hair: "#a88a5a", brows: { col: "#7a6040" }, eyes: { iris: "#5a7a9a" }, r: { noseW1: 0.07, tip: 0.026 } });
}

// the current model + face (set by renderHead before any geometry or colour call)
let M = MODELS.niko, F = NEUTRAL;
type Geo = { halfw: (y: number) => number[]; depth: (y: number) => number[]; hairline: (d: number) => number[]; hairlineR?: (d: number) => number[]; bald?: (d: number) => number[] };
const GEO = new Map<Model, Geo>();
let G: Geo;
const useModel = (m: Model) => {
  M = m;
  let gg = GEO.get(m);
  if (!gg) { gg = { halfw: spline(m.halfw), depth: spline(m.depth), hairline: spline(m.hairline), ...(m.hairlineR ? { hairlineR: spline(m.hairlineR) } : {}),
    ...(m.bald ? { bald: spline(m.bald) } : {}) }; GEO.set(m, gg); }
  G = gg;
  ELL = m.earsHidden ? [] : [{ e: ear(-1), ear: true }, { e: ear(1), ear: true }];
  for (const b of m.blobs ?? []) for (const sg of b.mirror ? [-1, 1] : [1])
    ELL.push({ e: ellip(sg, [sg * b.c[0], b.c[1], b.c[2]], b.r, rad(-sg * (b.yaw ?? 0)), rad(b.tilt ?? 0)), ear: false, col: b.col, strands: b.strands });
};

// ---------------- skull: horizontal superellipse slices, y = -0.5 (chin) .. 0.5 (crown), head height = 1 ----------------
const SLICE = (y: number): [number, number, number, number] => { const [z0, df, db] = G.depth(y); return [G.halfw(y)[0], z0, df, db]; };
const Y0 = -0.5, Y1 = 0.5;
const expo = (y: number) => 2.3 + (M.skullSquare ?? 0.7) * sstep(0.1, 0.4, y) + M.jawSquare * sstep(-0.2, -0.38, y); // boxy cranium, jaw corners
const degOf = (phi: number) => ((phi * 180) / PI + 540) % 360 - 180;
const hairY = (phi: number) => { const d = degOf(phi), l = G.hairline(Math.abs(d))[0];
  return G.hairlineR ? l + (G.hairlineR(Math.abs(d))[0] - l) * sstep(-12, 12, d) : l; }; // a side fringe sweeps across the middle
const topY = (phi: number) => (G.bald ? G.bald(Math.abs(degOf(phi)))[0] : 9);
const hairK = (phi: number, y: number) => 1 + (M.hairT + M.hairTop * sstep(0.28, 0.45, y) * (1 + M.hairSide * Math.sin(phi))) * sstep(0, 0.02, y - hairY(phi)) * sstep(0, 0.02, topY(phi) - y);

/** face relief pushed forward (head units), x/y on the face front */
const relief = (x: number, y: number) => {
  const X = Math.abs(x), r = M.r, ex = M.eyes.x;
  let d = 0;
  d += r.browRidge * g((y - r.browY) / 0.03) * sstep(0.26, 0.17, X);                    // brow ridge
  d -= r.socket * g((X - ex) / 0.06) * g((y - M.eyes.y) / 0.04);                        // eye sockets
  d += 0.014 * g((X - ex) / 0.04) * g((y - M.eyes.y) / 0.025);                          // eyeballs under the lids
  if (y < r.noseTopY + 0.03 && y > r.noseTipY - 0.05) {                                // the nose, tip at noseTipY
    const yT = r.noseTipY, p = y > yT ? r.noseProj * clamp((r.noseTopY - y) / (r.noseTopY - yT), 0, 1) ** 1.05 : r.noseProj * sstep(yT - 0.028, yT, y) ** 0.6;
    d += p * flat(x / (r.noseW0 + (r.noseW1 - r.noseW0) * sstep(0.0, yT, y)));
  }
  d += r.wing * g((X - 0.047) / 0.024) * g((y - r.noseTipY + 0.01) / 0.022);          // rounded nostril wings
  d += r.tip * g(x / 0.032) * g((y - r.noseTipY - 0.015) / 0.025);                     // fleshy tip
  d += r.bump * g(x / 0.025) * g((y + 0.03) / 0.03);                                   // bump on the bridge
  const my = M.mouth.y, mw = M.mouth.hw;
  d += r.lipUp * g((y - my - 0.009) / 0.016) * flat(x / mw);                            // upper lip
  d += r.lipLo * g((y - my + 0.018) / 0.018) * flat(x / (0.9 * mw));                    // lower lip
  d -= 0.01 * g((X - mw - 0.005) / 0.016) * g((y - my + 0.008) / 0.016);                // mouth corners
  d -= 0.012 * g((y - my + 0.068) / 0.02) * flat(x / 0.07);                            // groove under the lower lip
  d += r.chin * g((y + 0.43) / 0.045) * flat(x / r.chinW);                             // chin
  d += r.cheekbone * g((X - 0.21) / 0.05) * g(y / 0.05);                                // cheekbones
  d -= r.hollow * g((X - 0.19) / 0.05) * g((y + 0.17) / 0.05);                         // hollow cheeks
  d += r.cheekFat * g((X - 0.17) / 0.07) * g((y + 0.16) / 0.07);                       // full round cheeks
  return d;
};

/** a point on the skull from (phi = angle from the face front, +90 = head's +x side; y) */
const headP = (phi: number, y: number, rk = 1): V3 => {
  const [ax, z0, df, db] = SLICE(y), n = expo(y), S = sgnPow(Math.sin(phi), 2 / n), C = sgnPow(Math.cos(phi), 2 / n), k = hairK(phi, y);
  const x = ax * S * k;
  let z = z0 + (C > 0 ? df : db) * C * k;
  if (C > 0) z += rk * relief(x, y) * (1 - S ** 8);
  return [x, y, z];
};
const insideHead = (q: V3) => {
  const [x, y, z] = q;
  if (y < Y0 || y > Y1) return false;
  const [ax, z0, df, db] = SLICE(y), n = expo(y);
  if (ax < 1e-4) return false;
  const phi = Math.atan2(x / ax, (z - z0) / (z > z0 ? df : db)), k = hairK(phi, y);
  const S = x / (ax * k);
  if (Math.abs(S) >= 1) return false;
  const C = (1 - Math.abs(S) ** n) ** (1 / n);
  return z < z0 + df * C * k + relief(x, y) * (1 - S ** 8) && z > z0 - db * C * k;
};

// ---------------- ears: flattened ellipsoids that stick out, facing out and forward, tilted back at the top ----------------
type Ear = { sg: number; R0: V3; toW: (l: V3) => V3; local: (a: number, b: number) => V3; nrm: (l: V3) => V3; inside: (q: V3) => boolean };
const ear = (sg: number): Ear => ellip(sg, [sg * M.ear.c[0], M.ear.c[1], M.ear.c[2]], M.ear.r, rad(-sg * M.ear.yaw), rad(-12));
/** an ellipsoid at c with radii R0, turned by yaw (about y) then tilt (about x) */
const ellip = (sg: number, c: V3, R0: V3, ya: number, ta: number): Ear => {
  const cy = Math.cos(ya), sy = Math.sin(ya), ct = Math.cos(ta), st = Math.sin(ta);
  const R = [[cy, sy * st, sy * ct], [0, ct, -st], [-sy, cy * st, cy * ct]]; // Ry(ya) * Rx(ta)
  const toW = (l: V3): V3 => [c[0] + R[0][0] * l[0] + R[0][1] * l[1] + R[0][2] * l[2], c[1] + R[1][0] * l[0] + R[1][1] * l[1] + R[1][2] * l[2], c[2] + R[2][0] * l[0] + R[2][1] * l[1] + R[2][2] * l[2]];
  const toL = (q: V3): V3 => { const d: V3 = [q[0] - c[0], q[1] - c[1], q[2] - c[2]];
    return [R[0][0] * d[0] + R[1][0] * d[1] + R[2][0] * d[2], R[0][1] * d[0] + R[1][1] * d[1] + R[2][1] * d[2], R[0][2] * d[0] + R[1][2] * d[1] + R[2][2] * d[2]]; };
  const local = (a: number, b: number): V3 => [R0[0] * Math.cos(b) * Math.cos(a), R0[1] * Math.sin(b), R0[2] * Math.cos(b) * Math.sin(a)];
  const nrm = (l: V3): V3 => { const n: V3 = [l[0] / R0[0] ** 2, l[1] / R0[1] ** 2, l[2] / R0[2] ** 2]; const w = toW(n); return norm([w[0] - c[0], w[1] - c[1], w[2] - c[2]]); };
  const inside = (q: V3) => { const l = toL(q); return (l[0] / R0[0]) ** 2 + (l[1] / R0[1]) ** 2 + (l[2] / R0[2]) ** 2 < 1; };
  return { sg, R0, toW, local, nrm, inside };
};
/** the ears + the model's blobs, rendered as meshes 2.. */
let ELL: { e: Ear; ear: boolean; col?: string; strands?: number }[] = [];

// ---------------- neck: an elliptic tube from inside the skull down to the collar, leaning forward ----------------
// cast round fix (user 2026-11-19 "the neck positions have some issues"): the neck was a thin stalk under the chin whose top
// poked out of the back of the skull. Now it is deeper (rz x 1.3) and set back, so its back line runs on from the base of the
// skull (nape) and its front tucks under the jaw, then leans forward to the collar.
const neckC = (y: number) => -0.055 + 0.05 * sstep(-0.3, -0.85, y);
const neckP = (phi: number, y: number): V3 => {
  const rx = (M.neck?.rx ?? 0.165) * (1 + 0.08 * sstep(-0.7, -0.85, y)), rz = 1.3 * (M.neck?.rz ?? 0.15), s = Math.sin(phi), c = Math.cos(phi);
  let z = neckC(y) + rz * c;
  if (c > 0) z += 0.008 * g((y + 0.62) / 0.04) * g((rx * s) / 0.035); // Adam's apple
  return [rx * s, y, z];
};

// ---------------- faces: engine expression names -> a Face (brow offsets in the engine's u, x 0.0035 head units) ----------------
type EyeK = "lid" | "dot" | "small" | "slit" | "happy" | "dash" | "squeeze" | "shock";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick" | "yell";
const EXPR: Record<string, [number, number, EyeK, MouthK]> = {
  neutral: [0, -1, "lid", "dash"], stern: [3, -2, "lid", "frown"], grin: [-3, -3, "happy", "grin"], laugh: [-4, -4, "squeeze", "laugh"],
  whistle: [-2, -4, "lid", "o"], nervous: [-3, 2, "small", "wave"], shock: [-7, -6, "shock", "O"], relief: [-2, 1, "happy", "smileWide"],
  relief_open: [-2, 1, "happy", "grin"], dazed: [-3, 2, "slit", "wave"], pained: [-3, 2, "squeeze", "teeth"], smile: [0, -1, "dot", "smirk"],
  smile_closed: [0, -1, "happy", "smile"], lick: [0, -1, "dot", "lick"], angry: [7, -4, "lid", "teeth"], yell: [7, -4, "small", "yell"],
  smug: [-3, -1, "lid", "smirk"], dead: [0, 0, "dash", "lick"], yawn: [-4, 2, "squeeze", "O"], holdin: [-2, -2, "happy", "wave"],
  annoyed: [6, -3, "slit", "frown"], wink: [-3, 2, "lid", "smirk"], sly: [7, -5, "slit", "grin"], beg: [-7, 5, "small", "wave"],
  swoon: [-5, 3, "happy", "smile"], sad: [-5, 3, "lid", "frown"], puff: [-3, -2, "squeeze", "o"], evil: [9, -6, "slit", "grin"],
  innocent: [-6, -5, "dot", "o"], strain: [6, -3, "squeeze", "teeth"], goon: [-6, -2, "slit", "lick"],
};
const EYES: Record<EyeK, Partial<Face>> = {
  lid: {}, dot: { lid: 1.2 }, small: { lid: 1.05 }, slit: { lid: 0.5 }, happy: { lid: 0.9, lower: 0.6 }, dash: { blink: 1 },
  squeeze: { blink: 1, squeeze: true }, shock: { lid: 1.55 },
};
const MOUTHS: Record<MouthK, Partial<Face>> = {
  dash: {}, frown: { corner: -0.012 }, smirk: { smirk: 0.014 }, smile: { corner: 0.012 }, smileWide: { open: 0.3, teeth: 1, corner: 0.016, wide: 1.1 },
  grin: { open: 0.4, teeth: 1, corner: 0.016, wide: 1.1 }, laugh: { open: 0.85, teeth: 1, corner: 0.016, wide: 1.1 }, o: { open: 0.35, round: 1, wide: 0.5 },
  O: { open: 0.85, round: 1, wide: 0.62 }, wave: { corner: -0.005 }, teeth: { open: 0.22, teeth: 2, corner: -0.006, wide: 1.05 },
  lick: { open: 0.35 }, yell: { open: 0.95, teeth: 1, corner: -0.01, wide: 1.05 },
};
/** the Face for an engine expression, voice flap level (talk 0-4, -1 = the expression's own mouth), blink 0..1, look, brows up 0..1 */
export const faceOf = (expr = "neutral", talk = -1, blink = 0, look = 0, browUp = 0): Face => {
  const [bi, bo, ek, mk] = EXPR[expr] ?? EXPR.neutral;
  const f: Face = { ...NEUTRAL, ...EYES[ek], ...MOUTHS[mk], brow: [bi * 0.0075 - 0.015 * browUp, bo * 0.0075 - 0.015 * browUp], look: clamp(look, -1, 1) };
  if (talk >= 0) {
    const T: Partial<Face>[] = [{ open: 0 }, { open: 0.22, round: 0 }, { open: 0.45, round: 0 }, { open: 0.75, round: 0 }, { open: 0.5, round: 1, wide: 0.6 }];
    Object.assign(f, T[Math.min(4, Math.round(talk))]);
    if (f.open > 0 && !f.teeth) f.teeth = 1;
  }
  f.blink = Math.max(f.blink, clamp(blink, 0, 1));
  return f;
};

// ---------------- colours ----------------
const SH_MUL: V3 = [0.7, 0.58, 0.56];
const INKC = hex("#1c110d"), WHITE = hex("#eee5da"), PUPIL = hex("#140d0a"), SCAR = hex("#efc7aa");
const MOUTH_IN = hex("#3a1714"), TEETH = hex("#ece4d6"), TONGUE = hex("#a8504a");

const BROWS = new Map<string, (X: number, y: number) => boolean>();
/** quadratic bezier centreline per side (x >= 0), thick inner end, moved by the face's [inner, outer] offsets */
const browFn = (bi: number, bo: number) => {
  const key = `${M.brows.p.join()}|${bi.toFixed(4)}|${bo.toFixed(4)}`;
  let f = BROWS.get(key);
  if (f) return f;
  const [[x0, y0], [x1, y1], [x2, y2]] = M.brows.p, P0 = [x0, y0 - bi], P1 = [x1, y1 - (bi + bo) / 2], P2 = [x2, y2 - bo], pts: number[][] = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; pts.push([a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1], t]); }
  const [t0, t1] = M.brows.thick;
  f = (X: number, y: number) => {
    let best = 1, bt = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [xa, ya] = pts[i], [xb, yb] = pts[i + 1], vx = xb - xa, vy = yb - ya, u = clamp(((X - xa) * vx + (y - ya) * vy) / (vx * vx + vy * vy), 0, 1);
      const d = Math.hypot(X - xa - u * vx, y - ya - u * vy);
      if (d < best) { best = d; bt = pts[i][2] + u * (pts[i + 1][2] - pts[i][2]); }
    }
    return best < (t0 * (1 - bt) + t1 * bt) / 2;
  };
  BROWS.set(key, f);
  return f;
};
const segDist = (x: number, y: number, a: number[], b: number[]) => { const vx = b[0] - a[0], vy = b[1] - a[1], u = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(x - a[0] - u * vx, y - a[1] - u * vy); };

/** col = lit colour, sh = shadow colour, hi = may take the soft highlight, flat = ink/features (not shaded) */
type Mat = { col: V3; sh: V3; hi: number; flat?: boolean };
const skinMat = (col: V3, hi = 0): Mat => ({ col, sh: mulC(col, SH_MUL), hi });
const inkMat: Mat = { col: INKC, sh: INKC, hi: 0, flat: true };
const flatMat = (c: V3, k: V3 = [0.82, 0.8, 0.82]): Mat => ({ col: c, sh: mulC(c, k), hi: 0, flat: true });

/** glasses at a face point: 0 none, 1 in a lens, 2 on the frame or the bridge */
const lensAt = (x: number, y: number): number => {
  const GL = M.glasses; if (!GL) return 0;
  const E = M.eyes, gw = E.hw * 1.55, gh = GL.round ? 0.05 : 0.04, gy = E.y + 0.006, X = Math.abs(x), t = 0.0062;
  const dx = Math.abs(X - E.x) / gw, dy = Math.abs(y - gy) / gh;
  const d = GL.round ? Math.hypot(dx, dy) : Math.max(dx ** 6 + dy ** 6, 0) ** (1 / 6); // superellipse ~ rounded rectangle
  const ring = Math.abs(d - 1) * Math.min(gw, gh) < t;
  if (ring) return 2;
  if (X < E.x - gw + 0.004 && Math.abs(y - gy - 0.014) < 0.005) return 2; // the bridge
  return d < 1 ? 1 : 0;
};
/** surface colour at a skull point (phi, the point P) for the current model M and face F */
const headMat = (phi: number, P: V3): Mat => {
  const [x, y] = P, X = Math.abs(x), front = Math.cos(phi) > 0.15, sg = Math.sign(x) || 1;
  const SKIN = hex(M.skin), HAIR = hex(M.hair);
  if (y > hairY(phi) && y < topY(phi)) {
    let hc = HAIR;
    if (M.rows && Math.abs(((x * M.rows) % 1 + 1) % 1 - 0.5) > 0.36) hc = mulC(HAIR, [0.55, 0.55, 0.58]);                      // cornrow / dread partings
    if (M.sheen) hc = mixC(hc, [150, 128, 110], M.sheen * sstep(0.3, 0.42, y) * g((phi - 0.35) / 0.12) * g((y - 0.43) / 0.05));   // one pomade shine on the swoop
    if (M.part !== undefined && Math.abs(phi - M.part) < 0.025 && y > 0.36) hc = mulC(HAIR, [0.55, 0.55, 0.58]);            // the side part (a dark groove)
    return { col: hc, sh: mulC(hc, [0.62, 0.6, 0.62]), hi: 0.2 };
  }
  let col = SKIN;
  const my = M.mouth.y, mw = M.mouth.hw * F.wide, Xm = X / mw;
  // soft stubble (lip, chin, jaw up to the ear; fades out round the side, no seam), moustache, chin-strip goatee
  const yTop = -0.2 + clamp((X - 0.06) / 0.22, 0, 1) * 0.18, fade = sstep(-0.35, 0.2, Math.cos(phi));
  let st = M.stubble * sstep(yTop + 0.05, yTop - 0.11, y) * fade;
  st *= 1 - flat((y - my + 0.013) / 0.028) * sstep(mw + 0.005, mw - 0.01, X);          // not on the lips
  col = mixC(col, hex(M.stubCol ?? "#5a3a2a"), clamp(st, 0, M.beard ? 0.95 : 0.6));
  // glasses: the temple arms run back to the ears (also on the side of the head)
  const GL = M.glasses, gw = M.eyes.hw * 1.55, gy = M.eyes.y + 0.006;
  if (GL && X > M.eyes.x + gw - 0.004 && Math.abs(degOf(phi)) < 100 && Math.abs(y - gy - 0.02 + 0.03 * clamp((X - M.eyes.x - gw) / 0.1, 0, 1)) < 0.005) return flatMat(hex(GL.col));
  if (!front) return skinMat(col);
  const mT = M.mThick ?? 1, mX = 0.085 * (mT > 1 ? 1.12 : 1);
  if (M.moustache > 0 && X < mX && Math.abs(y - (my + 0.036 + 0.004 * (mT - 1) - 0.018 * (X / mX) ** 2)) < 0.006 * mT * (1 - (X / (mX + 0.01)) ** 2)) col = mixC(col, M.mCol ? hex(M.mCol) : HAIR, M.moustache);
  if (M.cheekScar && sg > 0 && segDist(x, y, [0.135, -0.005], [0.185, -0.13]) < 0.0045) col = SCAR;   // Packie: the long scar under his left eye
  for (const [mx0, my0, mr = 0.008] of M.moles ?? []) if (Math.hypot(x - mx0, y - my0) < mr) col = mulC(SKIN, [0.5, 0.38, 0.34]);
  for (const [sx0, sy0, sr] of M.sores ?? []) col = mixC(col, hex("#a24e46"), 0.65 * sstep(sr, sr * 0.4, Math.hypot(x - sx0, y - sy0)));
  if (M.goatee > 0) { // a soft chin patch from under the lower lip round the chin, joined to the moustache down the mouth corners
    const gw = 0.032 + 0.058 * sstep(my - 0.05, -0.47, y), gk = sstep(gw + 0.012, gw - 0.012, X) * sstep(my - 0.04, my - 0.06, y) * sstep(-0.505, -0.48, y);
    const wrap = segDist(X, y, [mw + 0.004, my + 0.03], [mw - 0.012, my - 0.05]), wk = sstep(0.008, 0.002, wrap) + sstep(0.008, 0.002, segDist(X, y, [mw - 0.012, my - 0.05], [gw + 0.004, my - 0.075]));
    col = mixC(col, HAIR, M.goatee * clamp(Math.max(gk, 0.45 * wk), 0, 1));
    if (M.r.cheekFat > 0.03 && X < 0.16 && Math.abs(y - (-0.462 + 0.025 * (X / 0.16) ** 2)) < 0.0035) col = mulC(col, [0.8, 0.7, 0.68]); // double chin crease
  }
  // highlight zones (ref: a soft light patch on the forehead, the nose bridge, the top of the cheekbones)
  const hi = Math.max(sstep(0.12, 0.2, y), flat(x / 0.022) * sstep(-0.12, -0.04, y) * sstep(0.1, 0.04, y), g((X - 0.2) / 0.04) * g((y + 0.02) / 0.035));
  // frown lines between the brows (deeper when the brows knot down)
  const knot = clamp(F.brow[0] / 0.02, 0, 1);
  if ((M.brows.frown || knot > 0.3) && Math.abs(X - 0.014) < 0.0022 + 0.001 * knot && y > 0.045 && y < 0.1 + 0.01 * knot) col = mulC(col, [0.78, 0.66, 0.64]);
  // eye area: soft darker skin round each eye (sockets)
  col = mixC(col, mulC(SKIN, [0.55, 0.45, 0.43]), 0.5 * g((X - M.eyes.x) / 0.075) * g((y - M.eyes.y - 0.015) / 0.035));
  // mouth: the line (closed) or the opening (interior, teeth, tongue), the upper lip above it, the lower lip below
  const lift = 2.6 * (F.corner + F.smirk * (x > 0 ? 1 : 0)) * Math.min(1, Xm) ** 2;
  const yT = my - M.mouth.down * Xm ** 2 + lift;
  const dOpen = Xm < 1 ? 0.095 * F.open * (F.round ? Math.sqrt(1 - Xm * Xm) : (1 - Xm * Xm) ** 0.6) : 0, yB = yT - dOpen;
  const yU = yT + M.mouth.up * Math.sqrt(Math.max(0, 1 - Xm * Xm)) + 0.003 * g((X - 0.016) / 0.01) * (F.round ? 0 : 1);
  const yL = yB - M.mouth.lo * Math.max(0, 1 - (X / (0.9 * mw)) ** 2) ** 0.6;
  if (dOpen > 0.003 && y < yT && y > yB) {
    if (Math.abs(y - yT) < 0.003 || Math.abs(y - yB) < 0.003 || Xm > 0.97) return inkMat;
    if (F.teeth >= 1 && y > yT - Math.min(0.018, 0.45 * dOpen)) return flatMat(TEETH);
    if (F.teeth >= 2 && y < yB + Math.min(0.014, 0.4 * dOpen)) return flatMat(TEETH);
    if (F.open > 0.45 && y < yB + 0.03 * F.open && X < 0.6 * mw) return flatMat(TONGUE);
    return flatMat(MOUTH_IN, [0.9, 0.9, 0.9]);
  }
  if (Xm < 1.03 && Math.abs(y - yT) < 0.0045 * Math.max(0, 1 - (Xm / 1.05) ** 2) + 0.0012) return inkMat;
  if (Xm < 1 && y > yT && y < yU) return skinMat(hex(M.lipUp));
  if (X < 0.9 * mw && y < yB && y > yL) return skinMat(mixC(hex(M.lipLo), mixC(hex(M.lipLo), [255, 235, 220], 0.35), 0.75 * sstep(0.04, 0.01, X) * g((y - yB + 0.017) / 0.007)));
  // painted nose: darker sides along the bridge, round wings, shade under the tip; the bridge stays light
  {
    const r = M.r, w = r.noseW0 - 0.006 + 0.03 * sstep(0.0, r.noseTipY, y), side = g((X - w) / 0.012) * sstep(r.noseTopY + 0.01, r.noseTopY - 0.05, y) * sstep(r.noseTipY - 0.02, r.noseTipY + 0.02, y);
    const dw = Math.hypot((X - 0.045) / 0.024, (y - r.noseTipY + 0.002) / 0.022), wing = sstep(1.3, 0.8, dw) * (1 - sstep(0.7, 0.4, dw));
    col = mixC(col, mulC(SKIN, SH_MUL), clamp(0.45 * side + 0.4 * wing + 0.35 * g((y - r.noseTipY + 0.02) / 0.01) * flat(x / 0.05), 0, 0.6));
    col = mixC(col, mulC(col, [0.62, 0.5, 0.48]), sstep(1.4, 0.6, ((X - 0.026) / 0.012) ** 2 + ((y - r.noseTipY + 0.013) / 0.006) ** 2)); // nostrils
  }
  // eyes: almonds with a heavy inked upper lid; lids open / squint / blink / go wide; pupils dart (F.look)
  const E = M.eyes, ex = sg * E.x, ey = E.y - E.droop * Math.max(0, ((x - ex) * sg) / E.hw), u = ((x - ex) * sg) / E.hw, v = (y - ey) / E.hh;
  if (Math.abs(u) < 1.25) {
    const s = Math.max(0, 1 - u * u), open = E.lid * F.lid * (1 - F.blink);
    const vb = -0.62 * (1 - clamp(F.lower + (E.puff ?? 0), 0, 0.9)) * s ** 0.9 * (1 - F.blink), vt = Math.max(vb, open * s ** 0.7 - 0.06 * F.blink * s);
    const lidY = ey + E.hh * vt, lw = 0.0068 * (E.lash ?? 1) * (u > 0.95 ? Math.max(0, 1 - (u - 0.95) / 0.23) : 1) * (F.squeeze ? 1.3 : 1);
    if (u > -1.0 && u < 1.18 && Math.abs(y - lidY) < lw) return inkMat;
    if (E.lash && u > 0.9 && u < 1.25 && open > 0.2 && Math.abs(y - (ey + E.hh * 0.25 + 0.03 * (u - 0.9))) < 0.0035) return inkMat; // the lash flick at the outer corner
    if (Math.abs(u) < 1 && v < vt && v > vb && vt - vb > 0.05) {
      const dI = Math.hypot(x - ex - 0.028 * F.look + sg * 0.002, y - ey + 0.002), small = F.lid > 1.3 ? 0.8 : 1;
      const c = dI < 0.0095 * small ? PUPIL : dI < 0.022 * small ? hex(E.iris) : WHITE;
      return { col: c, sh: mulC(c, [0.82, 0.8, 0.82]), hi: 0, flat: c !== WHITE };
    }
    if (F.squeeze && u > 0.4 && u < 1.1) for (const k of [-1, 1]) if (Math.abs(y - (ey + k * 0.012 * s - 0.004)) < 0.0018) col = mulC(col, [0.74, 0.62, 0.6]); // squeeze creases
    if (u > -0.7 && u < 0.9 && Math.abs(y - (ey + E.hh * vb)) < 0.002 && vt - vb > 0.05) col = mulC(col, [0.76, 0.64, 0.62]);                           // lower lid
    if (u > -0.6 && u < 0.95 && Math.abs(y - (lidY + 0.012 * Math.sqrt(s) * (F.blink > 0.5 ? 0.6 : 1))) < 0.0024) col = mulC(col, [0.74, 0.62, 0.6]);  // lid crease
    if (u > -0.55 && u < 0.75 && Math.abs(y - (ey - 0.032 - 0.005 * u * u + 0.012 * F.lower)) < 0.0022 * (E.bags ?? 1)) col = mulC(col, [0.74, 0.62, 0.6]);          // under-eye line
  }
  // brows (+ Niko's scar notch through the left brow, +x side)
  const bmid = (F.brow[0] + F.brow[1]) / 2;
  const scar = M.scar && sg > 0 && Math.abs(x - 0.16 - 0.25 * (y - 0.095 + bmid)) < 0.01;
  if (!scar && browFn(F.brow[0], F.brow[1])(X, y)) return flatMat(hex(M.brows.col), [0.7, 0.7, 0.7]);
  if (GL) { // glasses frames (rectangular or round) + the bridge over the nose; lenses tinted in renderHead (lensAt)
    const L = lensAt(x, y);
    if (L === 2) return flatMat(hex(GL.col));
  }
  if (M.scar && sg > 0 && segDist(x, y + bmid, [0.153, 0.135], [0.17, 0.068]) < 0.0045) col = SCAR;
  return skinMat(col, hi);
};

// ---------------- rendering ----------------
const NECK_ID = 250;
type Mesh = { id: number; nu: number; nv: number; at: (i: number, j: number) => [number, number] };

export const renderHead = (o: HeadOpts): Img => {
  useModel(MODELS[o.model ?? "niko"] ?? MODELS.niko); F = o.face ?? NEUTRAL;
  const SKIN = hex(M.skin), SKIN_HI = mixC(SKIN, [255, 238, 214], 0.4), HAIR = hex(M.hair), HAIR_HI = mixC(HAIR, [150, 130, 115], 0.3), EAR_R = M.ear.r;
  const ss = o.ss ?? 2, S = o.S * ss, W = Math.round(o.S * 1.15) * ss, H = Math.round(o.S * (o.neck !== undefined ? 0.66 - o.neck : 1.25)) * ss;
  const cx = W / 2, cy = 0.6 * S;
  const th = rad(o.turn), el = rad(o.elev ?? 0), ct = Math.cos(th), st = Math.sin(th), ce = Math.cos(el), se = Math.sin(el);
  const view = (p: V3): V3 => { const x1 = p[0] * ct + p[2] * st, z1 = -p[0] * st + p[2] * ct; return [x1, p[1] * ce - z1 * se, p[1] * se + z1 * ce]; };
  const unview = (v: V3): V3 => { const y = v[1] * ce + v[2] * se, z1 = -v[1] * se + v[2] * ce; return [v[0] * ct - z1 * st, y, v[0] * st + z1 * ct]; };
  const Lv = norm(o.light ?? [-0.5, 0.866, 0.9]), Lh = unview(Lv);

  const N = W * H, zb = new Float32Array(N).fill(-1e9), id = new Uint8Array(N), pa = new Float32Array(N), pb = new Float32Array(N);
  const meshes: Mesh[] = [
    { id: 1, nu: 220, nv: 180, at: (i, j) => [-PI + (2 * PI * i) / 220, Y1 - ((Y1 - Y0) * j) / 180] },
    ...ELL.map((_, i) => ({ id: 2 + i, nu: 56, nv: 36, at: (i: number, j: number): [number, number] => [(2 * PI * i) / 56, -PI / 2 + (PI * j) / 36] })),
    ...(o.neck !== undefined ? [{ id: NECK_ID, nu: 96, nv: 40, at: (i: number, j: number): [number, number] => [-PI + (2 * PI * i) / 96, -0.25 - ((-0.25 - o.neck!) * j) / 40] }] : []),
  ];
  const pointOf = (mid: number, a: number, b: number): V3 => mid === 1 ? headP(a, b) : mid === NECK_ID ? neckP(a, b) : ELL[mid - 2].e.toW(ELL[mid - 2].e.local(a, b));

  for (const m of meshes) {
    const cols = m.nu + 1, rows = m.nv + 1, sx = new Float32Array(cols * rows), sy = new Float32Array(cols * rows), sz = new Float32Array(cols * rows), A = new Float32Array(cols * rows), B = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const [a, b] = m.at(i, j), v = view(pointOf(m.id, a, b)), k = j * cols + i;
      sx[k] = cx + v[0] * S; sy[k] = cy - v[1] * S; sz[k] = v[2]; A[k] = a; B[k] = b;
    }
    const tri = (p: number, q: number, r: number) => {
      const x0 = sx[p], y0 = sy[p], x1 = sx[q], y1 = sy[q], x2 = sx[r], y2 = sy[r];
      const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (Math.abs(area) < 1e-9) return;
      const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
      const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
      for (let py = minY; py <= maxY; py++) for (let px = minX; px <= maxX; px++) {
        const X = px + 0.5, Y = py + 0.5;
        const w0 = ((x1 - X) * (y2 - Y) - (x2 - X) * (y1 - Y)) / area, w1 = ((x2 - X) * (y0 - Y) - (x0 - X) * (y2 - Y)) / area, w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const z = w0 * sz[p] + w1 * sz[q] + w2 * sz[r], k = py * W + px;
        if (z <= zb[k]) continue;
        zb[k] = z; id[k] = m.id; pa[k] = w0 * A[p] + w1 * A[q] + w2 * A[r]; pb[k] = w0 * B[p] + w1 * B[q] + w2 * B[r];
      }
    };
    for (let j = 0; j < m.nv; j++) for (let i = 0; i < m.nu; i++) { const k = j * cols + i; tri(k, k + 1, k + cols + 1); tri(k, k + cols + 1, k + cols); }
  }

  const occluded = (P: V3, Nn: V3) => {
    const o0: V3 = [P[0] + Nn[0] * 0.006, P[1] + Nn[1] * 0.006, P[2] + Nn[2] * 0.006];
    for (let t = 0.01; t < 0.6; t += 0.008 + 0.15 * t) {
      const q: V3 = [o0[0] + Lh[0] * t, o0[1] + Lh[1] * t, o0[2] + Lh[2] * t];
      if (insideHead(q) || ELL.some((E) => E.e.inside(q))) return true;
    }
    return false;
  };
  const fdNormal = (f: (a: number, b: number) => V3, a: number, b: number, P: V3, ref: V3): V3 => {
    const e = 1e-3, pu = f(a + e, b), pv = f(a, Math.min(b, Y1 - 2e-3) - e);
    let n = norm(cross([pu[0] - P[0], pu[1] - P[1], pu[2] - P[2]], [pv[0] - P[0], pv[1] - P[1], pv[2] - P[2]]));
    if (dot(n, [P[0] - ref[0], P[1] - ref[1], P[2] - ref[2]]) < 0) n = [-n[0], -n[1], -n[2]];
    return n;
  };
  const f0 = (u: number, v: number) => headP(u, v, 0);

  // pass 1: material + raw light per pixel; light = soft lambert x (soft) cast shadow
  const mats: (Mat | null)[] = new Array(N).fill(null), Lr = new Float32Array(N), Hb = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const m = id[k];
    if (!m) continue;
    const a = pa[k], b = pb[k];
    let P: V3, Nn: V3, Nb: V3, mat: Mat;
    if (m === 1) { P = headP(a, b); const ref: V3 = [0, b, SLICE(b)[1]]; Nn = fdNormal(headP, a, b, P, ref); Nb = fdNormal(f0, a, b, f0(a, b), ref); mat = headMat(a, P);
      if (M.glasses?.tint && Math.cos(a) > 0.15 && lensAt(P[0], P[1]) === 1) mat = { ...mat, col: mixC(mat.col, hex(M.glasses.tint), 0.42), sh: mixC(mat.sh, hex(M.glasses.tint), 0.42) }; }
    else if (m === NECK_ID) {
      P = neckP(a, b); Nn = fdNormal(neckP, a, b, P, [0, b, neckC(b)]); Nb = Nn;
      const nc = mixC(SKIN, hex(M.stubCol ?? "#5a3a2a"), M.stubble * 0.5 * sstep(-0.64, -0.5, b) * sstep(0, 0.6, Math.cos(a)));
      const fr = sstep(-0.2, 0.4, Math.cos(a)); // the throat under the jaw takes the deep shade; the nape shades like the skull (no seam)
      mat = { col: nc, sh: mixC(mulC(nc, SH_MUL), mulC(nc, [0.6, 0.47, 0.45]), fr), hi: 0 };
      if (b > hairY(a) && b < topY(a)) { const hc = hex(M.hair); mat = { col: hc, sh: mulC(hc, [0.62, 0.6, 0.62]), hi: 0.2 }; } // long hair / scarf over the nape
    } else {
      const EL = ELL[m - 2], E = EL.e, l = E.local(a, b); P = E.toW(l); Nn = E.nrm(l); Nb = Nn;
      if (!EL.ear) { // a hair / scarf blob (strand lines run round it), or an earring
        const bc = hex(EL.col ?? M.hair), sk = EL.strands ? 1 - 0.3 * sstep(0.55, 0.85, Math.abs(Math.cos(a * EL.strands))) : 1, c0 = mulC(bc, [sk, sk, sk]);
        mat = { col: c0, sh: mulC(c0, [0.62, 0.6, 0.62]), hi: 0.2 };
      } else {
      const u = l[1] / EAR_R[1], w = l[2] / EAR_R[2], rr = Math.hypot(u, w), ang = (Math.atan2(u, w) * 180) / PI, outward = l[0] * E.sg > 0;
      if (outward && Math.abs(rr - 0.74) < 0.05 && ang > 20 && ang < 150) mat = skinMat(mulC(SKIN, [0.66, 0.54, 0.52]));
      else mat = skinMat(outward && Math.hypot(u * 1.15, (w + 0.12) * 1.3) < 0.55 ? mulC(SKIN, [0.78, 0.66, 0.64]) : SKIN);
      }
    }
    const l = dot(view(Nn), Lv);
    Lr[k] = sstep(0.02, 0.38, l) * (occluded(P, Nn) ? 0.12 : 1) * (m === NECK_ID ? 1 - 0.8 * sstep(-0.72, -0.53, b) * sstep(-0.3, 0.3, Math.cos(a)) : 1); // the neck: deep shade under the jaw (style ref)
    Hb[k] = sstep(0.78, 0.95, dot(view(Nb), Lv));
    mats[k] = mat;
  }
  // soften the light like the ref's painted shading: masked box blur (2 passes) inside the head only
  const rb = Math.max(1, Math.round(0.013 * S));
  const blur = (src: Float32Array) => {
    const tmp = new Float32Array(N), out = new Float32Array(N);
    for (let y = 0; y < H; y++) { let s = 0, c = 0; const row = y * W;
      for (let x = -rb; x < W + rb; x++) {
        const xa = x + rb, xr = x - rb - 1;
        if (xa < W && id[row + xa]) { s += src[row + xa]; c++; }
        if (xr >= 0 && id[row + xr]) { s -= src[row + xr]; c--; }
        if (x >= 0 && x < W) tmp[row + x] = c ? s / c : 0;
      } }
    for (let x = 0; x < W; x++) { let s = 0, c = 0;
      for (let y = -rb; y < H + rb; y++) {
        const ya = y + rb, yr = y - rb - 1;
        if (ya < H && id[ya * W + x]) { s += tmp[ya * W + x]; c++; }
        if (yr >= 0 && id[yr * W + x]) { s -= tmp[yr * W + x]; c--; }
        if (y >= 0 && y < H) out[y * W + x] = c ? s / c : 0;
      } }
    return out;
  };
  const Ls = blur(blur(Lr));

  const out = new Uint8ClampedArray(N * 4);
  for (let k = 0; k < N; k++) {
    const mat = mats[k];
    if (!mat) continue;
    let c: V3;
    if (mat.flat) c = mixC(mat.sh, mat.col, 0.4 + 0.6 * Ls[k]);
    else {
      c = mixC(mat.sh, mat.col, Ls[k]);
      if (mat.hi > 0) c = mixC(c, mat.col === HAIR ? HAIR_HI : SKIN_HI, mat.hi * Hb[k] * Ls[k]);
    }
    out[4 * k] = c[0]; out[4 * k + 1] = c[1]; out[4 * k + 2] = c[2]; out[4 * k + 3] = 255;
  }

  // ink: a thick outline on the silhouette (ref), thinner lines on inner depth jumps (nose over cheek, ears)
  const seeds: [number, boolean][] = [], thr = 0.05;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (!id[k]) continue;
    let outer = false, inner = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, n = X < 0 || Y < 0 || X >= W || Y >= H ? -1 : Y * W + X;
      if (n < 0 || !id[n]) outer = true; else if (zb[n] < zb[k] - thr) inner = true;
    }
    if (outer || inner) seeds.push([k, outer]);
  }
  const rOut = 0.012 * S, rIn = 0.0065 * S;
  for (const [k, outer] of seeds) {
    const x = k % W, y = (k / W) | 0, r = outer ? rOut : rIn, R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const X = x + dx, Y = y + dy;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const n = Y * W + X;
      if (id[n] && zb[n] > zb[k] + 0.002) continue; // never ink over something nearer
      out[4 * n] = INKC[0]; out[4 * n + 1] = INKC[1]; out[4 * n + 2] = INKC[2]; out[4 * n + 3] = 255;
    }
  }

  // box-downsample the supersampled buffer (premultiplied average)
  const w = W / ss, h = H / ss, res = new Uint8ClampedArray(w * h * 4), n2 = ss * ss;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, gg = 0, bb = 0, aa = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
      const k = 4 * ((y * ss + j) * W + x * ss + i), al = out[k + 3] / 255;
      r += out[k] * al; gg += out[k + 1] * al; bb += out[k + 2] * al; aa += al;
    }
    const k = 4 * (y * w + x);
    if (aa > 0) { res[k] = r / aa; res[k + 1] = gg / aa; res[k + 2] = bb / aa; res[k + 3] = (255 * aa) / n2; }
  }
  return { w, h, data: res };
};
