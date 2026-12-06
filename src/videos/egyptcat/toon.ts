// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** Egypt short: white kilt over the hips, broad bead collar, beard ("false" = the pharaoh's plaited one, else a
   *  full curled beard of that colour), hood/crown cloth colour, tunic trim colour */
  kilt?: string; collar?: string; beard?: string; cloth?: string; trim?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

// ---- Egypt short cast (Pelusium, 525 BC): Persian soldiers in long tunics + felt hoods, Egyptian archers in kilts and
// black bob wigs, the pharaoh in the striped nemes, the Persian king in a tall gold crown ----
export const DARK_SKINS = ["#d9a273", "#c98d5e", "#b97c4f", "#e3b58a"];
export const persian = (v = 0): Outfit => {
  const tun = ["#d9a33a", "#3f6fb5", "#8c3b8f", "#c8553a", "#2f8a6a", "#e0c25a"][v % 6], hood = ["#efe0b8", "#e6c98f", "#f3ead2", "#d9b27a"][v % 4];
  return { jacket: tun, dress: tun, pants: ["#5a3b6a", "#3b4a6a", "#6a4a2a"][v % 3], boots: "#6b4228", hat: "fluted", cloth: hood, hair: "#2e2119",
    skin: SKINS[(v + 1) % 4], beard: v % 3 === 2 ? undefined : "#2e2119", trim: ["#f3d35a", "#f7f1e1", "#e2453c"][v % 3] };
};
export const archer = (v = 0): Outfit => ({ jacket: DARK_SKINS[v % 4], pants: DARK_SKINS[v % 4], boots: DARK_SKINS[v % 4], hat: "wig", hair: "#1d1a24",
  skin: DARK_SKINS[v % 4], kilt: "#f6f1e4", collar: ["#3f8fd0", "#2f9a8a", "#d9a33a"][v % 3], belt: null });
export const PHARAOH: Outfit = { jacket: "#d9a273", pants: "#d9a273", boots: "#d9a273", hat: "nemes", skin: "#d9a273", kilt: "#fbf6ea", collar: "#2f6fd0",
  beard: "false", build: "stout" };
export const KING: Outfit = { jacket: "#6a2f8f", dress: "#6a2f8f", pants: "#3b2a55", boots: "#7a4a2a", hat: "crown", skin: "#f5c9a0", beard: "#1f1712",
  trim: "#f3d35a", build: "stout" };
export const PRIEST: Outfit = { jacket: "#e3b58a", pants: "#e3b58a", boots: "#e3b58a", hat: null, skin: "#e3b58a", kilt: "#fbf6ea", collar: "#f3d35a", belt: null };
export const villager = (v = 0): Outfit => {
  const d = ["#f2ead8", "#e6d2a8", "#d9c4a0", "#efe4cf"][v % 4];
  return v % 2 ? { jacket: d, dress: d, pants: DARK_SKINS[v % 4], boots: "#8a5a34", hat: "wig", hair: "#241c26", skin: DARK_SKINS[(v + 1) % 4], collar: v % 4 === 1 ? "#d9a33a" : undefined }
    : { jacket: DARK_SKINS[v % 4], pants: DARK_SKINS[v % 4], boots: DARK_SKINS[v % 4], hat: "wig", hair: "#241c26", skin: DARK_SKINS[v % 4], kilt: d };
};

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "angry" | "yell" | "smug";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick" | "yell";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  angry: { eye: ["lid", "lid"], brow: [7, -4], mouth: "teeth" },
  yell: { eye: ["small", "small"], brow: [7, -4], mouth: "yell" },
  smug: { eye: ["lid", "lid"], brow: [-3, -1], mouth: "smirk" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    case "yell": dmouth(p, mx, my - 2 * u, 15 * u * k, 13 * u, u, true); break;
  }
};

/** lip flap from the voice: 0 shut, 1 small, 2 mid, 3 wide open (k widens it, e.g. for a yell) */
export const talkMouth = (p: Pen, lv: number, mx: number, my: number, u: number, k = 1) => {
  if (lv <= 0) { p.arc(mx, my - 2 * u, 6 * u * k, 2.5 * u, 15, 165, 4 * u); return; }
  const open = (rx: number, ryT: number, ryB: number, tongue: boolean) => { // a soft lemon shape: flatter top lip, rounder jaw
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); pts.push([mx + rx * c * (1 - 0.12 * Math.abs(sn)), my + (sn > 0 ? ryB : ryT) * sn]); }
    p.poly(pts, MOUTH, 0);
    p.clip(pts, () => { p.ell(mx, my - ryT, rx * 0.8, 2.6 * u + ryT * 0.35, WHITE, 0); if (tongue) p.ell(mx + 1.5 * u, my + ryB * 0.95, rx * 0.55, ryB * 0.5, TONGUE, 0); });
    p.poly(pts, null, 3 * u);
  };
  if (lv === 1) open(6.5 * u * k, 2.2 * u, 4.5 * u, false);
  else if (lv === 2) open(9 * u * k, 3 * u, 8 * u, true);
  else open(11.5 * u * k, 4 * u, 12 * u, true);
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, talk = -1) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    // raised shock brows sit at ey - 23u, on top of a brim's peak (bottom ~ey - 17.5u): hidden under the brim instead
    if (kind === "shock" || kind === "shockHalf") { if (!brim) p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u); }
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (talk >= 0) talkMouth(p, talk, mx, my, u, expr === "yell" || expr === "angry" ? 1.3 : 1); else mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - (brim ? 8 : 22) * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, talk = -1) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") { if (!brim) p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u); }
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (talk >= 0) talkMouth(p, talk, hx + 33 * u, hy + 21 * u, u, 0.62); else mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - (brim ? 10 : 24) * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "wig" || o.hat === "nemes" || o.hat === "hood") {
    // Egypt short: a cloth/hair cap over the crown with a straight fringe, plus side panels down past the jaw
    const fringe = crown + (o.hat === "hood" ? 0.25 : 0.27) * HH;
    const n = hp.length, keep = (y: number) => y < fringe;
    const st = Math.max(0, hp.findIndex(([, y], i) => keep(y) && !keep(hp[(i + n - 1) % n][1])));
    const cap = [...hp.slice(st), ...hp.slice(0, st)].filter(([, y]) => keep(y)).map(([x, y]) => [cx + (x - cx) * 1.06, hc + (y - hc) * 1.06 - (o.hat === "nemes" ? 4 * u : 0)] as P2);
    const col = o.hat === "wig" ? o.hair ?? "#1d1a24" : o.hat === "nemes" ? "#f3c84a" : o.cloth ?? "#efe0b8";
    const sh2 = mul(col, SH_FELT), bot = hc + (o.hat === "nemes" ? 1.25 : o.hat === "hood" ? 0.95 : 0.62) * H.b;
    const sides: P2[][] = (side ? [1] : [-1, 1]).map((sx) => {
      const xo = side ? cx - 0.95 * H.a : cx + sx * 1.08 * H.a, xi = side ? cx - 0.2 * H.a : cx + sx * (o.hat === "hood" ? 0.72 : 0.6) * H.a;
      const flare = o.hat === "nemes" ? sx * 0.22 * H.a : 0;
      return o.hat === "hood"
        ? [[xi, fringe - 2 * u], [xo, fringe - 6 * u], [xo + flare - sx * 2 * u, bot - 10 * u], [xo - sx * 10 * u, bot], [xi + sx * 2 * u, bot - 14 * u]]
        : [[xi, fringe - 2 * u], [xo, fringe - 2 * u], [xo + flare, bot], [xi + flare * 0.5, bot]];
    });
    for (const sp of sides) {
      const pts = R(sp);
      p.shadedFill(pts, col, sh2, light, H.a, 0.35);
      if (o.hat === "nemes") p.clip(pts, () => { for (let k = 0; k < 9; k++) { const yy = fringe + k * 0.14 * HH; p.band(R([[cx - 2 * H.a, yy], [cx + 2 * H.a, yy]]), "#2f5fc0", 0.06 * HH, 0); } });
      p.poly(pts, null, ow * 0.9);
    }
    if (cap.length > 2) {
      const cp = cap;
      p.shadedFill(cp, col, sh2, light, H.a, 0.35);
      if (o.hat === "nemes") p.clip(cp, () => { for (let k = -6; k <= 6; k++) p.band(R([[cx + k * 0.16 * H.a * 1.7, crown - 20 * u], [cx + k * 0.12 * H.a * 1.7, fringe]]), "#2f5fc0", 0.055 * HH, 0); });
      p.poly(cp, null, ow);
      if (o.hat === "wig") for (let k = -3; k <= 3; k++) if (!side || k > -1) p.stroke(R([[cx + k * 12 * u, fringe - 18 * u], [cx + k * 12 * u + 2 * u, fringe - 1 * u]]), 1.4 * u, "#3a3442");
      if (o.hat === "nemes") { // gold brow band + the cobra on the forehead
        p.band(R([[cx - 1.02 * H.a, fringe - 3 * u], [cx + 1.02 * H.a, fringe - 3 * u]]), "#f3c84a", 0.05 * HH, 1.5 * u);
        const [ux, uy] = R([[cx + (side ? 34 * u : 2 * u * facing), fringe - 8 * u]])[0];
        p.ell(ux, uy, 5 * u, 7 * u, "#e8b33a", 2 * u);
        p.ell(ux, uy - 8 * u, 3.5 * u, 3.5 * u, "#d8473a", 1.6 * u);
      }
      if (o.hat === "hood") { // the soft point of the felt hood flops back
        p.band(R([[cx - 1.04 * H.a, fringe - 1 * u], [cx + 1.04 * H.a, fringe - 1 * u]]), shade(col, 0.82), 0.035 * HH, 1.2 * u);
      }
    }
  } else if (o.hat === "fluted") {
    // Persian soldier: curly dark hair puffed out at the sides, a short fluted felt cap with a ribbon band
    const hairC = o.hair ?? "#2e2119";
    for (const sx of side ? [-1] : [-1, 1]) for (let k = 0; k < 3; k++) {
      const [qx, qy] = R([[cx + sx * (0.98 * H.a - k * 3 * u), crown + (0.36 + k * 0.13) * HH]])[0];
      p.ell(qx, qy, 9 * u, 8 * u, hairC, 2.2 * u);
    }
    const yb = crown + 0.3 * HH, ht = 0.34 * HH, wb = 0.47 * W, wt = 0.5 * W, col = o.cloth ?? "#e8c46a";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => {
      for (let k = -6; k <= 6; k++) p.stroke(R([[cx + k * 0.075 * W, yb + 2 * u], [cx + k * 0.08 * W, yb - ht]]), 1.5 * u, shade(col, 0.8));
      p.band(R([[cx - wt - 5 * u, yb - 0.07 * HH], [cx + wt + 5 * u, yb - 0.07 * HH]]), o.trim ?? "#e2453c", 0.06 * HH, 1.2 * u);
    });
    p.poly(body, null, ow);
  } else if (o.hat === "crown") {
    // the Persian king: tall fluted gold crown, flaring a little, crenellated rim
    const yb = crown + 0.2 * HH, ht = 0.62 * HH, wb = 0.36 * W, wt = 0.42 * W, col = "#f0c24a";
    const top: P2[] = [];
    for (let k = 0; k <= 8; k++) { const x = cx + wt * (1 - (2 * k) / 8); top.push([x, yb - ht - (k % 2 ? 0 : 9 * u)]); if (k < 8) top.push([x - wt / 8, yb - ht - (k % 2 ? 0 : 9 * u)]); }
    const body = R([...sag(yb, wb).reverse(), ...top.reverse()]);
    p.shadedFill(body, col, "#b8842a", light, wt, 0.4);
    p.clip(body, () => {
      for (let k = -4; k <= 4; k++) p.stroke(R([[cx + k * 0.1 * W, yb], [cx + k * 0.115 * W, yb - ht]]), 1.6 * u, "#c9962e");
      p.band(R([[cx - wt - 5 * u, yb - 0.12 * HH], [cx + wt + 5 * u, yb - 0.12 * HH]]), "#3f6fb5", 0.07 * HH, 1.2 * u);
      for (let k = -2; k <= 2; k++) { const [jx, jy] = R([[cx + k * 0.16 * W, yb - 0.12 * HH]])[0]; p.ell(jx, jy, 3.2 * u, 3.2 * u, k % 2 ? "#e2453c" : "#f7f1e1", 1.2 * u); }
    });
    p.poly(body, null, ow);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

/** hats that leave the brows where they are (no peak over the eyes) */
const NOBRIM = new Set(["hair", "bonnet", "cap", "wig", "nemes", "hood"]);
/** beard under the mouth: the pharaoh's narrow plaited false beard, or a full squared Persian beard with curl rows */
const beardOn = (p: Pen, o: Outfit, bx: number, hc: number, H: Blob, u: number, HH: number, light: number, thick: number, side: boolean) => {
  if (!o.beard) return;
  if (o.beard === "false") {
    const y0 = hc + 0.88 * H.b, x = bx + (side ? 4 * u : 0), pts: P2[] = [[x - 6 * u, y0], [x + 6 * u, y0], [x + 7 * u, y0 + 0.26 * HH], [x - 7 * u, y0 + 0.26 * HH]];
    p.poly(pts, "#2f5fc0", 2.2 * u);
    p.clip(pts, () => { for (let k = 1; k < 6; k++) p.band([[x - 9 * u, y0 + k * 0.045 * HH], [x + 9 * u, y0 + k * 0.045 * HH]], "#f3c84a", 1.6 * u, 0); });
    p.stroke([[x - 7 * u, y0 + 0.26 * HH], [x + 7 * u, y0 + 0.26 * HH]], 2.6 * u);
    return;
  }
  const w = side ? 20 : 27, x = bx + (side ? 6 * u : 0), y0 = hc + 0.6 * H.b, y1 = hc + H.b + 0.2 * HH;
  const pts: P2[] = [[x - w * u, y0], [x - (w - 4) * u, y0 + 0.5 * (y1 - y0)], [x - (w - 8) * u, y1], [x + (w - 8) * u, y1], [x + (w - 4) * u, y0 + 0.5 * (y1 - y0)], [x + w * u, y0],
    [x + 10 * u, y0 + 14 * u], [x - 10 * u, y0 + 14 * u]];
  p.shadedFill(pts, o.beard!, shade(o.beard!, 0.7), light, w * u, 0.3);
  p.clip(pts, () => { for (let r = 0; r < 4; r++) for (let k = -3; k <= 3; k++) p.arc(x + k * 9 * u + (r % 2) * 4.5 * u, y0 + 16 * u + r * 0.075 * HH, 4 * u, 3 * u, 20, 160, 1.4 * u, shade(o.beard!, 1.6)); });
  p.inkRing(pts, 4 * u, thick);
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** stand only: breathing cycle position 0..1 (0 = rest pose, so the model sheet is unchanged) */
  breath?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** seen from behind: no face, the hair / hood / headcloth wraps the whole head */
  back?: boolean;
  /** posed arms (l = screen left, r = screen right) */
  arms?: { l?: ArmPose; r?: ArmPose };
  /** lip flap level 0-3 (from the voice) replacing the expression's mouth; -1 / undefined = the expression's own */
  talk?: number;
};

/** what a posed hand holds or does */
export type Hold = "fist" | "palm" | "point" | "grab" | "open" | "bow" | "cat" | "cat1" | "shield" | "torch" | "whip" | "fan";
/** a posed arm: elbow and hand as offsets from its shoulder in head heights (+x screen right, +y down) */
export type ArmPose = { e: P2; h: P2; front?: boolean; hold?: Hold; coat?: number; cat?: CatOpts };

/** a held thing at hand h; d = the forearm direction (elbow -> hand) */
export const drawHold = (p: Pen, k: Hold, h: P2, d: P2, u: number, HH: number, coat = 0, act: CatOpts = {}) => {
  const [hx, hy] = h, L = Math.hypot(d[0], d[1]) || 1, dx = d[0] / L, dy = d[1] / L;
  switch (k) {
    case "fist": p.dot(hx, hy, 7.5 * u); break;
    case "palm": p.ell(hx, hy, 11 * u, 5 * u, INK, 0, 0, 360, rad(Math.atan2(dy, dx) * 57.3 * 0.2)); p.stroke([[hx - 9 * u, hy - 2 * u], [hx - 14 * u, hy - 7 * u]], 3 * u); break;
    case "open": p.dot(hx, hy, 6 * u); for (const a of [-50, -20, 10, 40]) { const b = Math.atan2(dy, dx) + rad(a); p.stroke([[hx, hy], [hx + Math.cos(b) * 11 * u, hy + Math.sin(b) * 11 * u]], 2.6 * u); } break;
    case "point": p.dot(hx, hy, 5.8 * u); p.stroke([[hx, hy], [hx + dx * 15 * u, hy + dy * 15 * u]], 3.4 * u); break;
    case "grab": p.dot(hx, hy, 7 * u); p.arc(hx + dx * 3 * u, hy + 3 * u, 6 * u, 5 * u, 200, 340, 2.2 * u); break;
    case "bow": { // tall Egyptian composite bow held upright, string toward the body, an arrow nocked
      const t: P2 = [hx + 10 * u, hy - 0.95 * HH], b: P2 = [hx + 10 * u, hy + 0.95 * HH];
      p.band(curve(t, [hx - 26 * u, hy], b, 16), "#8a5a34", 6 * u, 1.6 * u, "round");
      p.band(curve([t[0], t[1] + 0.25 * HH], [hx - 24 * u, hy], [b[0], b[1] - 0.25 * HH], 12), "#c98a4a", 2.4 * u, 0, "round");
      p.stroke([t, b], 1.4 * u, "#f1e7cf");
      p.dot(hx, hy, 6 * u); break;
    }
    case "shield": { // Persian wicker shield (spara): tall rounded rectangle, woven rows, leather rim
      const w = 0.42 * HH, h2 = 0.62 * HH, pts = rrect(hx - w, hy - h2, hx + w, hy + h2, 0.18 * HH);
      p.poly(pts, "#c9a05a", 3 * u);
      p.clip(pts, () => { for (let r = -6; r <= 6; r++) p.band([[hx - w, hy + r * 0.1 * HH], [hx + w, hy + r * 0.1 * HH]], r % 2 ? "#b88a48" : "#d6b06a", 0.045 * HH, 0);
        for (let c = -3; c <= 3; c++) p.stroke([[hx + c * 0.12 * HH, hy - h2], [hx + c * 0.12 * HH, hy + h2]], 1.2 * u, "#9a6f36"); });
      p.poly(pts, null, 5 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "torch": {
      p.band([[hx, hy + 0.35 * HH], [hx + 3 * u, hy - 0.45 * HH]], "#7a4b2a", 6 * u, 1.6 * u, "round");
      const fx = hx + 3 * u, fy = hy - 0.5 * HH;
      p.poly([[fx - 13 * u, fy], [fx - 9 * u, fy - 22 * u], [fx - 2 * u, fy - 14 * u], [fx + 2 * u, fy - 34 * u], [fx + 8 * u, fy - 16 * u], [fx + 13 * u, fy - 24 * u], [fx + 14 * u, fy]], "#ff9a2e", 2.2 * u);
      p.poly([[fx - 7 * u, fy], [fx - 3 * u, fy - 12 * u], [fx + 2 * u, fy - 20 * u], [fx + 6 * u, fy - 10 * u], [fx + 8 * u, fy]], "#ffe07a", 0);
      p.dot(hx, hy, 6 * u); break;
    }
    case "fan": { // ostrich-feather fan on a tall pole, held upright
      const top: P2 = [hx + 6 * u, hy - 1.35 * HH];
      p.band([[hx, hy + 0.5 * HH], top], "#8a5a34", 5 * u, 1.5 * u, "round");
      const fan: P2[] = [top]; for (let k = 0; k <= 12; k++) { const a = rad(200 + (140 * k) / 12); fan.push([top[0] + Math.cos(a) * 0.5 * HH, top[1] + Math.sin(a) * 0.42 * HH]); }
      p.poly(fan, "#f6f1e4", 3 * u);
      for (let k = 1; k < 12; k++) { const a = rad(200 + (140 * k) / 12); p.stroke([top, [top[0] + Math.cos(a) * 0.46 * HH, top[1] + Math.sin(a) * 0.38 * HH]], 1.4 * u, "#c9b89a"); }
      p.ell(top[0], top[1], 7 * u, 5 * u, "#e2b14a", 2 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "whip": p.dot(hx, hy, 6 * u); p.stroke(curve([hx, hy], [hx + 30 * u, hy - 30 * u], [hx + 60 * u, hy - 10 * u]), 2.4 * u, "#5a3b2a"); break;
    case "cat": catArt(p, hx - 0.19 * HH, hy + 0.56 * HH, 0.0057 * HH, { mood: coat >= 10 ? "cute" : "calm", ...act, coat: coat % 10, pose: "held" }); p.dot(hx, hy, 6 * u); p.dot(hx - 0.38 * HH, hy, 6 * u); break; // shortcut: coat >= 10 = big cute eyes // both hands: this is the right one
    case "cat1": catArt(p, hx, hy + 0.56 * HH, 0.0057 * HH, { mood: coat >= 10 ? "cute" : "calm", ...act, coat: coat % 10, pose: "held" }); p.dot(hx, hy - 0.12 * HH, 6.5 * u); break; // held up by the scruff
  }
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, back = false } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  // stand: idle breathing, 2 % of the height peak to peak, one breath per `breath` cycle (0..1)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase)
    : mode === "stand" ? 0.01 * tall * Math.sin(two * (opts.breath ?? 0)) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const ov = opts.arms ?? {};
  const rifle = !!o.rifle && !ov.r && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; hold?: Hold; coat?: number; cat?: CatOpts };
  const arms: Arm[] = [];
  const posed = (side: -1 | 1, a: ArmPose): Arm => {
    const S = sh(side);
    return { pts: [S, [S[0] + a.e[0] * HH, S[1] + a.e[1] * HH], [S[0] + a.h[0] * HH, S[1] + a.h[1] * HH]], front: !!a.front, hold: a.hold, coat: a.coat, cat: a.cat };
  };
  if ((ov.l || ov.r) && mode !== "sit" && mode !== "fall") {
    arms.push(ov.l ? posed(-1, ov.l) : { pts: hang(-1, -sw), front: false });
    arms.push(ov.r ? posed(1, ov.r) : { pts: hang(1, sw), front: false });
  } else if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const holdOf = (a: Arm) => drawHold(p, a.hold!, a.pts[2], [a.pts[2][0] - a.pts[1][0], a.pts[2][1] - a.pts[1][1]], u, HH, a.coat ?? 0, a.cat);
  const drawArm = (a: Arm) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    if (a.hold && a.hold !== "cat" && a.hold !== "cat1") holdOf(a); else p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
  };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    if (o.trim) p.clip(dp, () => {
      const yh = sole - 0.35 * HH;
      p.band([[0, yh - 0.06 * HH], [600, yh - 0.06 * HH]], o.trim!, 0.09 * HH, 1.4 * u);
      p.band([[0, torsoBot - 0.18 * HH], [600, torsoBot - 0.18 * HH]], shade(o.dress!, 0.6), 0.07 * HH, 1.4 * u); // belt
      for (let k = -3; k <= 3; k++) p.dot(300 + k * 0.12 * W, yh - 0.06 * HH, 2.4 * u, shade(o.trim!, 0.7));
      for (let ry = chin + 0.25 * HH, row = 0; ry < yh - 0.15 * HH; ry += 0.2 * HH, row++) for (let rx = 300 - 0.6 * W + (row % 2) * 0.1 * W; rx < 300 + 0.6 * W; rx += 0.2 * W) {
        if (Math.abs(ry - (torsoBot - 0.18 * HH)) < 0.07 * HH) continue;
        for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; p.dot(rx + Math.cos(a) * 3.2 * u, ry + Math.sin(a) * 3.2 * u, 1.6 * u, shade(o.trim!, 0.95)); }
        p.dot(rx, ry, 1.4 * u, shade(o.dress!, 0.6));
      }
    });
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < (o.kilt ? 0 : 4); i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.kilt) { // white pleated kilt wrapped over the hips, flaring past the torso bottom
      const k0 = torsoBot - 0.34 * HH, k1 = torsoBot + 0.3 * HH, kw = T.a * 1.02;
      const kp: P2[] = [[tcx - kw, k0], [tcx + kw, k0], [tcx + kw * 1.12, k1], [tcx - kw * 1.12, k1]];
      p.gradFill(kp, o.kilt, mul(o.kilt, SH_CLOTH), light);
      p.clip(kp, () => { for (let k = -4; k <= 4; k++) p.stroke([[tcx + k * 0.1 * kw * 1.6, k0 + 0.1 * HH], [tcx + k * 0.12 * kw * 1.6, k1]], 1.3 * u, shade(o.kilt!, 0.8));
        p.band([[tcx - kw * 1.2, k0 + 0.04 * HH], [tcx + kw * 1.2, k0 + 0.04 * HH]], o.collar ?? "#d9a33a", 0.06 * HH, 1.2 * u); });
      p.poly(kp, null, ow * 0.85);
    }
    if (o.collar && !back) { // broad bead collar (usekh): three coloured rows around the neck
      for (const [r, col] of [[0.3, o.collar], [0.22, "#f3c84a"], [0.14, shade(o.collar, 1.25)]] as const)
        p.ell(tcx, chin + 0.02 * HH, T.a * (0.55 + r * 1.2), r * HH, col, 2 * u, 0, 180);
    }
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  // from behind, the wig / hood / headcloth (or the curly hair under a cap) covers the whole head
  const backCol = !back ? null : o.hat === "wig" || o.hat === "fluted" ? o.hair ?? "#1d1a24" : o.hat === "nemes" ? "#f3c84a" : o.hat === "hood" ? o.cloth ?? "#efe0b8" : null;
  p.shadedFill(hp, backCol ?? skin, mul(backCol ?? skin, backCol ? SH_FELT : SH_SKIN), light, H.a);
  if (backCol && o.hat === "nemes") p.clip(hp, () => { for (let k = 0; k < 12; k++) p.band([[300 - 2 * H.a, hc - H.b + k * 0.16 * HH], [300 + 2 * H.a, hc - H.b + k * 0.16 * HH]], "#2f5fc0", 0.06 * HH, 0); });
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && !NOBRIM.has(o.hat);
  if (!back) {
    beardOn(p, o, 300 + 7 * u * facing, hc, H, u, HH, light, thick, false);
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", opts.talk ?? -1);
  }
  p.rot = A ? [rad(A), 300, hipY] : null;
  for (const a of arms) if (a.hold === "cat" || a.hold === "cat1") { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(5), 5.2 * u, armCol); holdOf(a); }
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "run" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  talk?: number;
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march" || mode === "run") {
    // run: each foot is down only 36 % of the cycle (airborne between steps), knees stay bent, the heel kicks up
    const run = mode === "run", D = run ? 0.36 : 0.5, S = 370 * stride, liftH = run ? 0.42 * legLen : Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < D) { const s = c / D; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - D) / (1 - D); // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s) ** (run ? 0.7 : 1), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL.stance ? fL : null;
    const L0 = legLen * (run ? 0.9 : 1);
    if (stance) {
      const Leff = L0 * (1 - (run ? 0.06 : 0.035) * Math.sin(Math.PI * stance.s));
      hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    } else hipY = ankY - L0 - 0.04 * legLen;
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad((run ? 55 : 35) * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = run ? 13 + 2 * Math.cos(2 * two * phase) : 4 + 3 * Math.cos(2 * two * phase); // walk: 7 deg at contact, 1 deg at passing
    nearFwd = clamp(nL.x / (S / 2), -1, 1);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else if (mode === "run") { // elbows bent ~90 deg, pumping opposite to the legs
    const pump = (ang: number): [P2, P2, P2] => {
      const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.48, S[1] + Math.cos(ang) * aLen * 0.48], a2 = ang + rad(95);
      return [S, e, [e[0] + Math.sin(a2) * aLen * 0.42, e[1] + Math.cos(a2) * aLen * 0.42]];
    };
    near = pump(rad(-45) * nearFwd); far = pump(rad(45) * nearFwd);
  }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress && !o.kilt) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
    if (o.collar) for (const [r, col] of [[0.3, o.collar], [0.22, "#f3c84a"], [0.14, shade(o.collar, 1.25)]] as const)
      p.ell(tcx + 0.2 * T.a, chin + 0.02 * HH, T.a * (0.62 + r * 1.1), r * HH, col, 2 * u, 0, 180);
  });
  p.inkRing(tp, ow, thick);
  if (o.kilt) { // the white kilt in profile: wraps the hips, the pleated front flap juts forward and down
    const k0 = torsoBot - 0.34 * HH, k1 = torsoBot + 0.3 * HH, kb = T.a * 1.04;
    const kp: P2[] = [[tcx - kb, k0], [tcx + kb, k0], [tcx + kb * 1.32, k1], [tcx - kb * 1.06, k1 - 0.04 * HH]];
    p.gradFill(kp, o.kilt, mul(o.kilt, SH_CLOTH), light);
    p.clip(kp, () => {
      for (let k = -3; k <= 3; k++) p.stroke([[tcx + k * 0.24 * kb, k0 + 0.1 * HH], [tcx + k * 0.28 * kb + 0.12 * kb, k1]], 1.3 * u, shade(o.kilt!, 0.8));
      p.band([[tcx - kb * 1.4, k0 + 0.04 * HH], [tcx + kb * 1.4, k0 + 0.04 * HH]], o.collar ?? "#d9a33a", 0.06 * HH, 1.2 * u);
    });
    p.poly(kp, null, ow * 0.85);
  }
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && !NOBRIM.has(o.hat);
  beardOn(p, o, hx + 30 * u, hc, H, u, HH, light, thick, true);
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", opts.talk ?? -1);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- Egypt short: cats, the chariot, the Bastet statue ----------------
/** cat coats: base, stripes, belly/muzzle, eye colour */
const COATS: [string, string, string, string][] = [
  ["#f29a3a", "#c8651e", "#fbe3c0", "#3a2a18"], ["#a4a9b6", "#6f7484", "#ecebf1", "#2f3a24"], ["#f3d9a4", "#d4a062", "#fff3dc", "#3a2a18"],
  ["#3e3850", "#2a2536", "#5c5470", "#f3c84a"], ["#f6f2ea", "#f29a3a", "#ffffff", "#2a3a5a"], ["#38344a", "#29263a", "#4a4660", "#f3c84a"],
];
export type CatOpts = { coat?: number; pose?: "sit" | "lick" | "held" | "walk"; phase?: number; blink?: number; look?: number; mood?: "calm" | "cute" | "smug" | "hiss"; statue?: boolean;
  /** acting: tail swish -1..1, head tilt in degrees, dangling hind-leg kick -1..1 (held cats) */
  tail?: number; tilt?: number; kick?: number };
/** a cartoon cat, bottom centre at (x, y), s = scale (sitting height ~210 s). Same ink and shading rules as the people. */
export const catArt = (p: Pen, x: number, y: number, s: number, o: CatOpts = {}) => {
  const [base, stripe, belly, eyeC] = COATS[o.coat ?? 0], pose = o.pose ?? "sit", ow = 4.2 * s, sh2 = mul(base, SH_CLOTH);
  const L = DEF_LIGHT, blink = o.blink ?? 0, mood = o.mood ?? "calm";
  const head = (hx: number, hy: number, k = 1, eyesShut = false) => {
    const rx = 50 * s * k, ry = 42 * s * k, rot0 = p.rot;
    if (o.tilt && !rot0) p.rot = [(o.tilt * Math.PI) / 180, hx, hy + ry]; // head tilt about the neck
    for (const sx of [-1, 1]) { // ears, inner pink
      const ear: P2[] = [[hx + sx * 0.25 * rx, hy - 0.7 * ry], [hx + sx * 0.78 * rx, hy - 1.42 * ry], [hx + sx * 0.98 * rx, hy - 0.35 * ry]];
      p.poly(ear, base, ow);
      p.poly([[hx + sx * 0.42 * rx, hy - 0.72 * ry], [hx + sx * 0.76 * rx, hy - 1.18 * ry], [hx + sx * 0.86 * rx, hy - 0.5 * ry]], o.statue ? "#4a4660" : "#f4a7b4", 0);
    }
    const hp = ellPts(hx, hy, rx, ry, 0, 360, 0, 40).map(([px, py]) => [px, py + (py > hy ? 0.08 * (py - hy) : 0)] as P2);
    p.shadedFill(hp, base, sh2, L, rx);
    p.clip(hp, () => {
      p.ell(hx, hy + 0.5 * ry, 0.6 * rx, 0.45 * ry, belly, 0); // muzzle
      if (!o.statue) for (const k2 of [-1, 0, 1]) p.stroke([[hx + k2 * 0.18 * rx, hy - 0.98 * ry], [hx + k2 * 0.14 * rx, hy - 0.62 * ry]], 5 * s, stripe);
    });
    p.inkRing(hp, ow * 1.1, thickAngle(L));
    const ey = hy - 0.05 * ry, ex = 0.4 * rx, lk = (o.look ?? 0) * 4 * s;
    for (const sx of [-1, 1]) {
      if (eyesShut || blink >= 1) p.arc(hx + sx * ex, ey + 3 * s, 9 * s * k, 5 * s * k, 200, 340, 3.2 * s);
      else if (mood === "smug" || blink > 0) {
        p.ell(hx + sx * ex, ey, 11 * s * k, 7 * s * k, eyeC, 2.4 * s, 0, 180);
        p.stroke([[hx + sx * ex - 12 * s * k, ey], [hx + sx * ex + 12 * s * k, ey]], 3.2 * s);
        p.dot(hx + sx * ex + lk, ey + 3 * s * k, 3.5 * s * k);
      } else {
        const big = mood === "cute" ? 1.45 : 1;
        p.ell(hx + sx * ex, ey, 10 * s * k * big, 12 * s * k * big, eyeC, 2.6 * s);
        p.ell(hx + sx * ex + lk, ey + s, 5 * s * k * big, 10 * s * k * big, INK, 0);
        if (mood === "cute") { p.dot(hx + sx * ex + lk - 3 * s * k, ey - 5 * s * k, 3.6 * s * k, WHITE); p.dot(hx + sx * ex + lk + 3 * s * k, ey + 4 * s * k, 1.8 * s * k, WHITE); }
      }
    }
    p.poly([[hx - 6 * s * k, hy + 0.3 * ry], [hx + 6 * s * k, hy + 0.3 * ry], [hx, hy + 0.42 * ry]], o.statue ? "#f3c84a" : "#e8788a", 1.8 * s);
    if (mood === "hiss") dmouth(p, hx, hy + 0.5 * ry, 12 * s * k, 10 * s * k, s);
    else { p.arc(hx - 5 * s * k, hy + 0.45 * ry, 5 * s * k, 4 * s * k, 10, 170, 2.6 * s); p.arc(hx + 5 * s * k, hy + 0.45 * ry, 5 * s * k, 4 * s * k, 10, 170, 2.6 * s); }
    if (!o.statue) for (const sx of [-1, 1]) for (const dy of [-4, 2, 8]) p.stroke([[hx + sx * 0.38 * rx, hy + 0.4 * ry + dy * s], [hx + sx * 1.15 * rx, hy + 0.3 * ry + dy * 1.8 * s]], 1.4 * s);
    if (o.statue) p.arc(hx + 0.86 * rx, hy - 0.36 * ry, 6 * s, 8 * s, 0, 360, 3 * s, "#f3c84a"); // gold earring of the bronze Bastet cats
    p.rot = rot0;
  };
  const tw = o.tail ?? 0, kk = o.kick ?? 0;
  const tail = (pts: P2[], w = 14) => { p.stroke(pts, w * s + 2 * ow, INK); p.stroke(pts, w * s, base); if (!o.statue) p.stroke(pts.slice(-3), w * s, stripe); };
  const leg = (a: P2, b: P2, w: number, col = base) => { p.stroke([a, b], w * s + 2 * ow, INK); p.stroke([a, b], w * s, col); };
  if (pose === "walk") { // side view facing screen right
    const ph = (o.phase ?? 0) * Math.PI * 2, by = y - 62 * s;
    tail(curve([x - 70 * s, by - 10 * s], [x - 120 * s, by - 60 * s], [x - 105 * s, by - 120 * s]));
    for (const [lx, ofs, far] of [[-48, 0, 1], [40, Math.PI, 1], [-40, Math.PI, 0], [48, 0, 0]] as const) {
      const sw = Math.sin(ph + ofs) * 14 * s, lift = Math.max(0, Math.cos(ph + ofs)) * 10 * s;
      leg([x + lx * s, by + 10 * s], [x + lx * s + sw, y - lift], 16, far ? shade(base, 0.72) : base);
    }
    const bp = ellPts(x, by, 82 * s, 40 * s, 0, 360, 0, 40);
    p.shadedFill(bp, base, sh2, L, 82 * s);
    p.clip(bp, () => { p.ell(x, by + 36 * s, 70 * s, 18 * s, belly, 0); for (const k of [-2, -1, 0, 1]) p.stroke([[x + k * 22 * s, by - 40 * s], [x + k * 22 * s - 6 * s, by - 10 * s]], 6 * s, stripe); });
    p.inkRing(bp, ow * 1.1, thickAngle(L));
    head(x + 82 * s, by - 46 * s, 0.82);
    return;
  }
  if (pose === "held") { // dangling from the armpits: long hanging body, splayed front legs, hind legs and tail hanging
    const ay = y - 116 * s;
    for (const sx of [-1, 1]) leg([x + sx * 12 * s, y - 40 * s], [x + sx * (22 + 12 * kk * sx) * s, y - (4 + 10 * Math.max(0, kk * sx)) * s], 15);
    tail(curve([x + 10 * s, y - 40 * s], [x + (34 + 14 * tw) * s, y - 10 * s], [x + (26 + 34 * tw) * s, y + (30 - 8 * Math.abs(tw)) * s]), 12);
    const bp: P2[] = [...ellPts(x, ay + 10 * s, 30 * s, 22 * s, 180, 360, 0, 16), ...ellPts(x, y - 46 * s, 34 * s, 26 * s, 0, 180, 0, 16)];
    p.shadedFill(bp, base, sh2, L, 34 * s);
    p.clip(bp, () => { p.ell(x, y - 70 * s, 18 * s, 44 * s, belly, 0); for (const k of [0, 1, 2]) p.stroke([[x - 34 * s, ay + 30 * s + k * 22 * s], [x - 18 * s, ay + 34 * s + k * 22 * s]], 5 * s, stripe); });
    p.inkRing(bp, ow, thickAngle(L));
    for (const sx of [-1, 1]) leg([x + sx * 18 * s, ay + 4 * s], [x + sx * 44 * s, ay - 14 * s], 13);
    head(x, ay - 34 * s, 0.92);
    return;
  }
  // sit / lick (front view)
  const st = !!o.statue, by = y - 72 * s;
  tail(curve([x + 50 * s, y - 14 * s], [x + (92 + 10 * tw) * s, y - 2 * s], [x + (70 + 34 * tw) * s, y - (70 - 12 * Math.abs(tw)) * s]));
  for (const sx of [-1, 1]) p.ell(x + sx * 44 * s, y - 30 * s, 28 * s, 30 * s, base, ow); // haunches
  const bp: P2[] = [...ellPts(x, by - (st ? 18 : 0) * s, 44 * s, (st ? 86 : 64) * s, 180, 360, 0, 20), ...ellPts(x, y - 34 * s, 54 * s, 34 * s, 0, 180, 0, 20)];
  p.shadedFill(bp, base, sh2, L, 54 * s);
  p.clip(bp, () => {
    p.ell(x, by + 4 * s, 22 * s, 52 * s, belly, 0);
    if (!st) for (const k of [0, 1, 2]) for (const sx of [-1, 1]) p.stroke([[x + sx * 44 * s, by - 20 * s + k * 26 * s], [x + sx * 30 * s, by - 16 * s + k * 26 * s]], 5 * s, stripe);
  });
  p.inkRing(bp, ow * 1.1, thickAngle(L));
  const lick = pose === "lick";
  for (const sx of [-1, 1]) {
    if (lick && sx > 0) continue;
    leg([x + sx * 16 * s, by + 10 * s], [x + sx * 16 * s, y - 6 * s], 17);
    p.ell(x + sx * 17 * s, y - 5 * s, 12 * s, 7 * s, belly, ow * 0.8);
  }
  const hy = by - (st ? 128 : 92) * s;
  if (st) { p.ell(x, hy + 52 * s, 34 * s, 12 * s, "#f3c84a", 2.4 * s, 0, 180); p.ell(x, hy + 70 * s, 7 * s, 9 * s, "#f3c84a", 2.2 * s); } // gold collar + pendant
  head(x, hy, 1, lick);
  if (lick) { // the right front paw raised to the mouth, pink tongue on it
    const px = x + 14 * s, py = hy + 40 * s;
    leg([x + 18 * s, by + 10 * s], [px + 4 * s, py + 8 * s], 17);
    p.ell(px + 2 * s, py, 13 * s, 10 * s, belly, ow * 0.8);
    p.ell(x + 4 * s, py - 6 * s, 6 * s, 7 * s, "#e86e78", 2 * s);
  }
};

/** Egyptian war chariot pulled by one horse, side view facing screen right, on a 1200 x 1000 card (soles at y = 975) */
export const chariotArt = (p: Pen, phase = 0, gallop = 0) => {
  const G = 975, ph = phase * Math.PI * 2, L = DEF_LIGHT;
  const hx = 820, hy = G - 330 - 12 * gallop * Math.abs(Math.sin(ph));
  for (const [lx, ofs, far] of [[-110, 0, 1], [100, Math.PI, 1], [-90, Math.PI, 0], [120, 0, 0]] as const) {
    const sw = gallop * Math.sin(ph + ofs) * 60, top: P2 = [hx + lx, hy + 50], knee: P2 = [hx + lx + sw * 0.5 + 10, G - 120], hoof: P2 = [hx + lx + sw, G - 8];
    p.stroke(curve(top, knee, hoof), 48, INK); p.stroke(curve(top, knee, hoof), 30, far ? "#c9b49a" : "#f1e4d0");
    p.ell(hoof[0] + 6, hoof[1] - 4, 20, 12, "#3a2e2a", 6);
  }
  const body = ellPts(hx, hy, 175, 92, 0, 360, -4, 48);
  p.shadedFill(body, "#f1e4d0", "#c6b29e", L, 175);
  p.clip(body, () => {
    p.poly([[hx - 120, hy - 100], [hx + 80, hy - 100], [hx + 60, hy + 40], [hx - 110, hy + 50]], "#d8473a", 0);
    for (let k = 0; k < 5; k++) p.band([[hx - 125 + k * 40, hy + 40], [hx - 105 + k * 40, hy + 52]], "#f3c84a", 10, 0);
  });
  p.inkRing(body, 10, thickAngle(L));
  p.poly([[hx + 100, hy - 60], [hx + 180, hy - 160], [hx + 245, hy - 170], [hx + 240, hy - 100], [hx + 165, hy + 10]], "#f1e4d0", 10); // neck
  const headP = ellPts(hx + 290, hy - 140, 92, 48, 0, 360, 38, 36);
  p.shadedFill(headP, "#f1e4d0", "#c6b29e", L, 70); p.inkRing(headP, 9, thickAngle(L));
  p.dot(hx + 268, hy - 168, 10); p.dot(hx + 352, hy - 96, 7);
  p.poly([[hx + 220, hy - 186], [hx + 226, hy - 240], [hx + 246, hy - 184]], "#f1e4d0", 8); // ear
  for (let k = 0; k < 5; k++) p.ell(hx + 140 + k * 20, hy - 120 - k * 12, 18, 24, "#3a2e2a", 6); // mane
  p.poly([[hx + 228, hy - 200], [hx + 214, hy - 290], [hx + 256, hy - 226]], "#e2453c", 7); // plume
  p.band([[430, G - 210], [hx - 20, hy - 70]], "#8a5a34", 18, 5, "round"); // pole
  const box: P2[] = [[240, G - 150], [470, G - 150], [500, G - 260], [470, G - 360], [430, G - 360], [430, G - 280], [250, G - 250]];
  p.gradFill(box, "#f0c24a", "#b8842a", L);
  p.clip(box, () => { p.band([[200, G - 200], [520, G - 200]], "#d8473a", 18, 0); for (let k = 0; k < 6; k++) p.dot(270 + k * 40, G - 200, 6, "#3f6fb5"); });
  p.poly(box, null, 10);
  const wx = 350, wy = G - 112, R = 112; // six-spoke wheel
  p.ell(wx, wy, R, R, "#c97a3a", 12); p.ell(wx, wy, R - 26, R - 26, null, 6);
  for (let k = 0; k < 6; k++) {
    const a = ph * 0.9 + (k * Math.PI) / 3;
    p.stroke([[wx, wy], [wx + Math.cos(a) * (R - 18), wy + Math.sin(a) * (R - 18)]], 12, INK);
    p.stroke([[wx, wy], [wx + Math.cos(a) * (R - 20), wy + Math.sin(a) * (R - 20)]], 7, "#e8a55a");
  }
  p.ell(wx, wy, 22, 22, "#f3c84a", 8);
};

/** a dropped bow lying on the sand, drawn flat (fx card) */
export const fxBow = (p: Pen) => {
  p.band(curve([30, 100], [150, 40], [270, 100], 16), "#8a5a34", 14, 4, "round");
  p.stroke([[30, 100], [270, 100]], 3, "#f1e7cf");
  p.band([[60, 80], [250, 116]], "#c9a06a", 5, 2, "round");
  p.poly([[250, 116], [268, 112], [256, 124]], "#9aa0ab", 3);
};
