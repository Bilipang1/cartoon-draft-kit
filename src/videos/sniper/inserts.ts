// Painted inserts for the sniper short: the macro of the white mitt scooping snow (shot 5) and the mouth cutaway of the
// breath analogy (shot 28), drawn with the toon Pen in the same plum ink as the characters.
import { Pen, INK, rad } from "./toon";
type P2 = [number, number];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

/** the mitt on a 600 x 600 canvas: k 0 = raised, 0.5 = dug into the snow, 1 = lifted with a heap of snow */
export const fxMitt = (p: Pen, k: number) => {
  const down = k < 0.5 ? sm(k / 0.5) : 1 - sm((k - 0.5) / 0.5) * 0.85, heap = k > 0.5 ? sm((k - 0.5) / 0.25) : 0;
  const hx = 300, hy = 200 + 230 * down;
  // sleeve from the top right, white snowsuit with a grey cuff
  p.band([[640, -60], [hx + 70, hy - 70]], "#eef1f5", 120, 7, "round");
  p.band([[hx + 95, hy - 95], [hx + 55, hy - 55]], "#9aa2ad", 118, 7, "butt");
  // the mitten: a big rounded mitt with a thumb
  const mitt: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = rad(i * 9); mitt.push([hx + 105 * Math.cos(a) * (Math.sin(a) > 0 ? 1 : 0.92), hy + 80 * Math.sin(a)]); }
  p.poly(mitt, "#f7f8fb", 7);
  p.ell(hx - 80, hy - 40, 34, 46, "#f7f8fb", 7, 0, 360, -30);
  p.stroke([[hx - 40, hy - 20], [hx + 20, hy + 10]], 4, "#c9cfd8");
  // snow: thrown crumbs while digging, then a heaped fistful
  if (k > 0.35 && k < 0.75) for (let i = 0; i < 9; i++) {
    const a = rad(200 + i * 16), d = 120 + 160 * (k - 0.35) * (1 + (i % 3) * 0.4);
    p.ell(hx + d * Math.cos(a), hy + 60 + d * Math.sin(a) * 0.8, 12 + (i % 3) * 5, 10 + (i % 3) * 4, "#ffffff", 3);
  }
  if (heap > 0) {
    p.ell(hx - 10, hy - 70 * heap, 110 * heap, 70 * heap, "#ffffff", 6);
    p.ell(hx - 50, hy - 100 * heap, 40 * heap, 26 * heap, "#ffffff", 5);
    p.ell(hx + 30, hy - 95 * heap, 34 * heap, 22 * heap, "#ffffff", 5);
    p.stroke([[hx - 80, hy - 60 * heap], [hx + 70, hy - 50 * heap]], 3, "rgba(160,190,230,.8)");
  }
};

/** the breath cutaway on a 720 x 1290 canvas, f = the frame (shot 28: 1407-1506) */
export const fxCutaway = (p: Pen, f: number) => {
  const g = p.g, W = 720, H = 1290;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#7fb4ea"); bg.addColorStop(0.6, "#bcd8f3"); bg.addColorStop(1, "#eaf3fb");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = (i * 197) % W, y = ((i * 331) % H + f * (1.5 + (i % 3))) % H; p.ell(x, y, 5 + (i % 3) * 2, 5 + (i % 3) * 2, "rgba(255,255,255,.9)", 0); }
  // snowy ground and a fence line
  p.poly([[0, 1060], [W, 1020], [W, H], [0, H]], "#f4f8fc", 6);
  for (let x = 30; x < W; x += 110) p.band([[x, 1040 - x * 0.05], [x, 960 - x * 0.05]], "#8a5a3a", 16, 5, "butt");
  g.save(); g.translate(W * 0.1, H * 0.08); g.scale(0.8, 0.8);
  // the villager in profile facing right: blue coat, red knit hat, his head big
  const cx = 330, cy = 560, R = 250;
  p.poly([[cx - 260, 1290], [cx - 230, 860], [cx + 150, 840], [cx + 210, 1290]], "#3f6fb5", 8);
  p.ell(cx, cy, R, R * 0.94, "#f5c9a0", 9);
  p.ell(cx - 10, cy - 170, 245, 140, "#d2453c", 9, 180, 360);
  p.band([[cx - 250, cy - 170], [cx + 235, cy - 170]], "#b23a33", 46, 8, "round");
  p.ell(cx - 20, cy - 330, 52, 48, "#e05a50", 8);
  // eye, brow, nose tick
  const eyeOpen = f < 1440 || f > 1500;
  if (eyeOpen) p.ell(cx + 120, cy - 40, 14, 20, INK, 0); else p.stroke([[cx + 98, cy - 40], [cx + 142, cy - 40]], 9);
  p.stroke([[cx + 92, cy - 92], [cx + 150, cy - 82]], 10);
  p.stroke([[cx + 238, cy + 10], [cx + 262, cy + 50], [cx + 232, cy + 56]], 8);
  // the cut-open mouth and throat: a pale cutaway window down the neck with the windpipe inside it (a bare tube drawn over
  // the outline read as a sausage hanging from his mouth), then the pink window into the mouth and the tongue
  const win: P2[] = [];
  for (let i = 0; i <= 32; i++) { const a = (i / 32) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); win.push([cx - 15 + 78 * Math.sign(c) * Math.abs(c) ** 0.4, cy + 285 + 165 * Math.sign(s) * Math.abs(s) ** 0.4]); }
  p.poly(win, "#f6d9cc", 7);
  p.clip(win, () => { for (let k = 0; k < 4; k++) p.stroke([[cx - 90, cy + 175 + 70 * k], [cx + 60, cy + 160 + 70 * k]], 4, "rgba(214,150,140,.45)"); });
  p.band([[cx - 30, cy + 452], [cx - 28, cy + 300], [cx + 10, cy + 175], [cx + 60, cy + 130]], "#b8475c", 40, 6, "round");
  for (let k = 0; k < 5; k++) p.stroke([[cx - 47 + 3 * k, cy + 420 - 50 * k], [cx - 11 + 6 * k, cy + 420 - 50 * k - 4]], 3, "#8e3346"); // windpipe rings
  p.ell(cx + 135, cy + 118, 112, 58, "#7a2a3c", 8);
  p.poly([[cx + 55, cy + 70], [cx + 240, cy + 82], [cx + 236, cy + 96], [cx + 58, cy + 86]], "#ffffff", 4);
  p.ell(cx + 125, cy + 145, 92, 24, "#e8707f", 5);
  // the snow on the tongue (drops in on "snow")
  const sIn = sm((f - 1410) / 8);
  if (sIn > 0) { p.ell(cx + 120, cy + 120 - 20 * (1 - sIn), 62 * sIn, 34 * sIn, "#ffffff", 6); p.ell(cx + 95, cy + 108 - 20 * (1 - sIn), 22 * sIn, 12 * sIn, "#e6f2ff", 0); }
  // the breath: up the throat warm orange, over the snow it turns icy blue, out of the lips
  const on = sm((f - 1434) / 10);
  if (on > 0) {
    const path: P2[] = [[cx - 65, cy + 300], [cx - 50, cy + 200], [cx + 10, cy + 110], [cx + 120, cy + 75], [cx + 230, cy + 95], [cx + 330, cy + 92], [cx + 420, cy + 90]];
    const n = 7, ph = (f % 12) / 12;
    for (let i = 0; i < n * 3; i++) {
      const t = ((i / (n * 3) + ph / (n * 3) * 3) % 1) * on, seg = t * (path.length - 1), j = Math.min(path.length - 2, Math.floor(seg)), u = seg - j;
      const a = path[j], b = path[j + 1], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      const warm = t < 0.42;
      const col = warm ? "#ff9a3c" : t < 0.55 ? "#c9b8d8" : "#7cc4ff";
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 26;
      p.stroke([[x - Math.cos(ang) * L, y - Math.sin(ang) * L], [x, y]], 11, col);
      p.poly([[x + Math.cos(ang) * 16, y + Math.sin(ang) * 16], [x + Math.cos(ang + 2.4) * 14, y + Math.sin(ang + 2.4) * 14], [x + Math.cos(ang - 2.4) * 14, y + Math.sin(ang - 2.4) * 14]], col, 0);
    }
  }
  // "cold breath doesn't make a cloud": the outline of a cloud at the lips that never fills, then pops
  const c = f - 1478;
  if (c >= 0 && c < 24) {
    const s = c < 16 ? sm(c / 6) : 1 - sm((c - 16) / 8), x0 = cx + 380, y0 = cy + 60;
    g.setLineDash([16, 14]);
    for (const [dx, dy, r] of [[-50, 10, 46], [0, -20, 60], [55, 5, 48], [5, 30, 50]] as const) p.ell(x0 + dx * s, y0 + dy * s, r * s, r * s * 0.85, null, 6);
    g.setLineDash([]);
  }
  g.restore();
};
