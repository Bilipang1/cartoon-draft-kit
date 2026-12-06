// Cartoon emphasis marks the storyboard asks for, drawn like the reference channel's own (sweat drops, impact stars,
// dust puffs, signs with numbers): thick plum ink, flat bright fills. Each draws on its own canvas (sizes noted);
// cast.ts places them as unlit effect cards.
import { Pen, INK } from "./toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

/** fat upward arrow, 200 x 300: "hold it up high" */
export const fxArrowUp = (p: Pen) => {
  p.poly([[100, 18], [182, 120], [132, 120], [132, 282], [68, 282], [68, 120], [18, 120]], "#ffd84a", 12);
  p.poly([[100, 48], [150, 110], [118, 110], [118, 140], [100, 130]], "#fff3b8", 0);
};

/** laugh marks beside a head, 300 x 300: three short curved strokes fanning out + a tear of laughter; k = 0/1 jiggle */
export const fxLaugh = (p: Pen, k = 0) => {
  const j = k ? 6 : 0;
  for (const [a, r] of [[-60, 1], [-25, 1.15], [10, 1]] as const) {
    const b = rad(a + j), x0 = 70 + 70 * Math.cos(b), y0 = 170 + 70 * Math.sin(b), x1 = 70 + 70 * r * 2.4 * Math.cos(b), y1 = 170 + 70 * r * 2.4 * Math.sin(b);
    p.line([[x0, y0], [x1, y1]], "#fff6d8", 13);
  }
  p.poly([[230, 214 + j], [252, 254 + j], [230, 270 + j], [208, 254 + j]], "#7cc8f0", 7);
};

/** motion marks, 300 x 200: three curved swoosh arcs (a wriggle, a slip) */
export const fxMotion = (p: Pen) => {
  for (let i = 0; i < 3; i++) p.arc(150, 230 - i * 6, 120 - i * 28, 150 - i * 34, 200, 250 + i * 8, 11 - i * 2);
};

const text = (p: Pen, s: string, x: number, y: number, px: number, fill: string, ink = 0.16, align: CanvasTextAlign = "center") => {
  const g = p.g;
  g.font = `900 ${px}px "Arial Black", "Arial", sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = px * ink; g.strokeStyle = INK; g.strokeText(s, x, y);
  g.fillStyle = fill; g.fillText(s, x, y);
};

/** goon: a whistled music note (eighth note), 200 x 300 */
export const fxNote = (p: Pen) => text(p, "♪", 100, 150, 220, "#ffffff", 0.14);

/** big "?" over a head, 200 x 300 */
export const fxQuestion = (p: Pen) => text(p, "?", 100, 160, 250, "#ffffff", 0.14);

/** "!" pair + spark lines (surprise), 300 x 300 */
export const fxSurprise = (p: Pen) => {
  text(p, "!", 110, 170, 210, "#ffd84a", 0.14);
  text(p, "!", 200, 150, 170, "#ffd84a", 0.15);
  for (const a of [-150, -120, -60, -30]) { const b = rad(a); p.line([[150 + 105 * Math.cos(b), 150 + 105 * Math.sin(b)], [150 + 140 * Math.cos(b), 150 + 140 * Math.sin(b)]], "#fff6d8", 9); }
};

/** cartoon anger vein (four bulging corners), 200 x 200, red */
export const fxAngry = (p: Pen) => {
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    const pts: P2[] = [];
    for (let k = 0; k <= 12; k++) { const t = k / 12, a = rad(90 * t); pts.push([100 + sx * (22 + 58 * Math.cos(a) * (1 - 0.15 * Math.sin(Math.PI * t))), 100 + sy * (22 + 58 * Math.sin(a))]); }
    p.line(pts, "#e2453c", 16);
  }
};

/** speech bubble with a tail toward the bottom-left, 900 x 440; text in two lines max */
export const fxBubble = (p: Pen, lines: string[]) => {
  const pts: P2[] = [];
  for (let k = 0; k <= 64; k++) { const a = rad((360 * k) / 64); pts.push([450 + 430 * Math.cos(a), 185 + 170 * Math.sin(a)]); }
  // tail from the ellipse's lower left (angles ~112-130 deg) down to a point
  const body: P2[] = [...pts.slice(0, 20), [215, 430], ...pts.slice(23)];
  p.poly(body, "#ffffff", 14);
  lines.forEach((l, i) => text(p, l, 450, 185 + (i - (lines.length - 1) / 2) * 112, 92, "#e2453c", 0.14));
};

/** an arrow crossed out in a red ring, 300 x 300: "nobody could shoot" */
export const fxNoArrow = (p: Pen) => {
  p.line([[70, 230], [225, 75]], "#c9a06a", 14);
  p.poly([[248, 52], [205, 70], [230, 95]], "#9aa0ab", 7);
  p.poly([[70, 230], [52, 228], [44, 246], [60, 250], [62, 268], [80, 260], [78, 242]], "#f4efe2", 6);
  p.g.beginPath(); p.g.arc(150, 150, 118, 0, Math.PI * 2); p.g.lineWidth = 34; p.g.strokeStyle = INK; p.g.stroke();
  p.g.lineWidth = 22; p.g.strokeStyle = "#e2453c"; p.g.stroke();
  p.line([[66, 66], [234, 234]], "#e2453c", 22);
};

/** the "20,000" sign, 1000 x 360: gold numerals with a plum rim and a soft drop */
export const fxNumber = (p: Pen, s: string) => {
  const g = p.g;
  g.save(); g.globalAlpha = 0.35; text(p, s, 512, 196, 250, "#241726", 0.1); g.restore();
  text(p, s, 500, 180, 250, "#ffd84a", 0.12);
  g.save(); g.beginPath(); g.rect(0, 60, 1000, 95); g.clip(); text(p, s, 500, 180, 250, "#fff0a8", 0); g.restore();
};

/** paw print (flat on the sand), 128 x 128 */
export const fxPaw = (p: Pen) => {
  const c = "rgba(150,104,58,0.7)", g = p.g;
  const e = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); };
  e(64, 80, 22, 18); for (const [x, y] of [[34, 50], [52, 36], [76, 36], [94, 50]]) e(x, y, 9, 11);
};

/** soft sun rays fanning from the top centre, 512 x 512, additive-looking warm light (soft card) */
export const fxRays = (p: Pen) => {
  const g = p.g;
  for (let i = 0; i < 11; i++) {
    const a = rad(20 + (140 * i) / 10), gr = g.createLinearGradient(256, 256, 256 + 256 * Math.cos(a), 256 + 256 * Math.sin(a));
    gr.addColorStop(0, "rgba(255,226,150,0.5)"); gr.addColorStop(1, "rgba(255,200,120,0)");
    g.beginPath(); g.moveTo(256, 256);
    g.lineTo(256 + 360 * Math.cos(a - 0.05), 256 + 360 * Math.sin(a - 0.05)); g.lineTo(256 + 360 * Math.cos(a + 0.05), 256 + 360 * Math.sin(a + 0.05));
    g.closePath(); g.fillStyle = gr; g.fill();
  }
};

/** an army standard carried in the ranks, 160 x 720: tall pole, gold finial, a small red-and-gold pennant */
export const fxStandard = (p: Pen) => {
  p.band([[80, 715], [80, 40]], "#8a5a34", 9, 3, "round");
  p.poly([[84, 70], [150, 92], [84, 116]], "#c8372f", 5);
  p.poly([[84, 124], [140, 140], [84, 156]], "#f3d35a", 5);
  p.ell(80, 34, 14, 14, "#f3c84a", 4);
};

/** a dropped basket tipped on its side with fruit rolling out (flat card on the ground), 300 x 200 */
export const fxBasketDropped = (p: Pen) => {
  // tipped on its side: the round mouth (dark inside) facing us, the woven body behind it
  // a flared bowl on its side (the straight tube read as a log: verifier 3): narrow base left, wide rim right, weave
  // checks in two tones, a rim band, fruit rolled out on the ground
  const body: [number, number][] = [[30, 80], [180, 22], [200, 105], [180, 188], [30, 130]];
  p.poly(body, "#d6a85a", 6);
  p.clip(body, () => { for (let c = 0; c < 6; c++) for (let r = 0; r < 7; r++) if ((c + r) % 2) p.poly([[30 + c * 28, 10 + r * 28], [58 + c * 28, 10 + r * 28], [58 + c * 28, 38 + r * 28], [30 + c * 28, 38 + r * 28]], "#b88a48", 0);
    for (let c = 1; c < 6; c++) p.stroke([[30 + c * 28, 0], [30 + c * 28, 200]], 3, "#9a6e36"); });
  p.poly(body, null, 6);
  p.ell(200, 105, 34, 84, "#c8964e", 6); p.ell(200, 105, 22, 70, "#5a3a22", 0);
  for (const [x, y, c, s] of [[236, 150, "#e2453c", 1], [268, 178, "#f3c84a", 0.9], [222, 186, "#5a9a3a", 0.8], [284, 128, "#e2453c", 0.8]] as const) { p.ell(x, y, 20 * s, 18 * s, c, 5); p.ell(x - 6 * s, y - 6 * s, 5 * s, 4 * s, "rgba(255,255,255,.55)", 0); }
};

/** a woven basket of fruit carried on the head (upright card), 300 x 220 */
export const fxBasket = (p: Pen) => {
  for (const [x, y, c] of [[110, 70, "#e2453c"], [160, 55, "#f3c84a"], [200, 75, "#5a9a3a"], [140, 85, "#e2453c"]] as const) p.ell(x, y, 26, 24, c, 6);
  p.poly([[40, 90], [260, 90], [230, 205], [70, 205]], "#d6a85a", 7);
  for (let r = 0; r < 4; r++) p.stroke([[50 + r * 5, 116 + r * 24], [250 - r * 5, 116 + r * 24]], 5, "#b88a48");
  p.band([[34, 92], [266, 92]], "#c8964e", 16, 6, "round");
};

