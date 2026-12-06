// Printed / painted detail for the bell set (user 2026-11-17: "the wanted list and all don't even have any detail ... fix
// those little details"; then "real refs": out/bell/realrefs/SOURCES.md). Canvas art only: aged + torn reward bills set like
// real 1870s-80s broadsides, a town ordinance, saloon lithographs + an oil portrait, bottle / tin labels, clock dials.
// Names, places and text are invented (the setting is invented, PLAN_v3); "PECOS BANK" matches the money sack.
import * as THREE from "three";
import { canvasTex, IMG, M, std } from "./props3d";

type Ctx = CanvasRenderingContext2D;
const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const SERIF = "Georgia, 'Times New Roman', serif", COND = "Impact, 'Arial Narrow', sans-serif", BOOK = "'Times New Roman', Georgia, serif";
const INK = "#2a1a12";

/** aged rag paper: base tone, linen fibre, foxing spots, a water ring, sun-darkened edges, fold creases */
const agedPaper = (c: Ctx, w: number, h: number, seed: number, base = "#ead9ae") => {
  const r = rng(seed);
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  if (IMG.linen_diff?.complete) { c.globalAlpha = 0.22; c.globalCompositeOperation = "multiply"; c.drawImage(IMG.linen_diff, 0, 0, w, h); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; }
  for (let i = 0; i < (w * h) / 90; i++) { c.fillStyle = `rgba(${90 + r() * 60},${60 + r() * 40},${30 + r() * 20},${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1); } // fibre
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, rad = 2 + r() * 9; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, "rgba(120,72,30,0.28)"); g.addColorStop(1, "rgba(120,72,30,0)"); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } // foxing
  { const x = w * (0.2 + r() * 0.6), y = h * (0.55 + r() * 0.35), rad = w * (0.12 + r() * 0.1); c.strokeStyle = "rgba(130,85,40,0.22)"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, rad, rad * 0.9, r(), 0, 7); c.stroke();
    c.fillStyle = "rgba(150,100,50,0.07)"; c.fill(); } // a bottle ring
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72); e.addColorStop(0, "rgba(110,70,30,0)"); e.addColorStop(1, "rgba(110,70,30,0.55)"); c.fillStyle = e; c.fillRect(0, 0, w, h);
  for (const [x0, y0, x1, y1] of [[0, h * 0.5, w, h * 0.5 + 3], [w * 0.5 - 2, 0, w * 0.5 + 2, h]]) { c.strokeStyle = "rgba(90,55,25,0.22)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = "rgba(255,248,225,0.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 + 2, y0 + 2); c.lineTo(x1 + 2, y1 + 2); c.stroke(); } // folds
};
/** torn, ragged edges + a missing corner (alpha), four nail holes with rust runs */
const tear = (c: Ctx, w: number, h: number, seed: number) => {
  const r = rng(seed + 7);
  c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000";
  const edge = (pts: [number, number][]) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.closePath(); c.fill(); };
  const jag = (n: number, L: number, f: (t: number, d: number) => [number, number]) => { const p: [number, number][] = [f(0, -20)]; for (let i = 0; i <= n; i++) p.push(f((i / n) * L, r() * 7)); p.push(f(L, -20)); return p; };
  edge(jag(40, w, (t, d) => [t, d])); edge(jag(40, w, (t, d) => [t, h - d])); edge(jag(56, h, (t, d) => [d, t])); edge(jag(56, h, (t, d) => [w - d, t]));
  const cx = r() < 0.5 ? 0 : w, cs = w * (0.08 + r() * 0.08); edge([[cx, h], [cx + (cx ? -cs : cs), h], [cx + (cx ? -cs * 0.4 : cs * 0.4), h - cs * 0.6], [cx, h - cs * 1.1]]); // a torn-off corner
  c.globalCompositeOperation = "source-over";
  for (const [x, y] of [[w * 0.06, h * 0.04], [w * 0.94, h * 0.04], [w * 0.06, h * 0.96], [w * 0.94, h * 0.955]]) {
    const g = c.createLinearGradient(x, y, x, y + h * 0.07); g.addColorStop(0, "rgba(120,60,20,0.45)"); g.addColorStop(1, "rgba(120,60,20,0)"); c.fillStyle = g; c.fillRect(x - 2.5, y, 5, h * 0.07);
    c.fillStyle = "#3a2a20"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.fillStyle = "#8a8078"; c.beginPath(); c.arc(x - 1, y - 1, 2.2, 0, 7); c.fill(); }
};
/** wood-type line: centred, optional letter spacing, slight ink unevenness (a light overprint) */
const type = (c: Ctx, txt: string, x: number, y: number, font: string, sp = 0, col = INK) => {
  c.font = font; c.textAlign = "center"; c.textBaseline = "alphabetic"; (c as Ctx & { letterSpacing: string }).letterSpacing = `${sp}px`;
  c.fillStyle = col; c.fillText(txt, x, y); c.globalAlpha = 0.18; c.fillStyle = "#f4e8c8"; c.fillText(txt, x + 1.2, y - 1.2); c.globalAlpha = 1;
  (c as Ctx & { letterSpacing: string }).letterSpacing = "0px";
};
/** a paragraph of small print, wrapped to width */
const para = (c: Ctx, txt: string, x: number, y: number, w: number, size: number, lh = size * 1.25) => {
  c.font = `${size}px ${BOOK}`; c.fillStyle = INK; c.textAlign = "center";
  const words = txt.split(" "); let line = "";
  for (const wd of words) { const t = line ? line + " " + wd : wd; if (c.measureText(t).width > w && line) { c.fillText(line, x, y); y += lh; line = wd; } else line = t; }
  if (line) c.fillText(line, x, y); return y + lh;
};

// The bills follow real 1870s-80s reward broadsides (out/bell/realrefs/SOURCES.md): text-heavy, mixed wood type, the
// reward or WANTED line biggest, the name in heavy slab, a justified description, the signer + title + place/date at the
// foot; a pasted-on studio photograph only when the man is known (most bills had none).
export type Face = "patch" | "mustache" | "beard" | "plain";
const SLAB = "'Rockwell Extra Bold', 'Rockwell', Georgia, serif";
const beanPath = (c: Ctx, cx: number, cy: number, s: number) => { c.beginPath(); c.moveTo(cx, cy - s * 0.62); c.bezierCurveTo(cx + s * 0.55, cy - s * 0.6, cx + s * 0.62, cy + s * 0.2, cx + s * 0.42, cy + s * 0.5); c.bezierCurveTo(cx + s * 0.25, cy + s * 0.72, cx - s * 0.25, cy + s * 0.72, cx - s * 0.42, cy + s * 0.5);
  c.bezierCurveTo(cx - s * 0.62, cy + s * 0.2, cx - s * 0.55, cy - s * 0.6, cx, cy - s * 0.62); c.closePath(); };
/** a pasted-on studio photograph (an albumen print on a card mount): our cartoon man, head + shoulders, in sepia tones */
const photo = (c: Ctx, x: number, y: number, w: number, h: number, face: Face, seed: number) => {
  const r = rng(seed + 11);
  c.fillStyle = "rgba(60,40,20,0.35)"; c.fillRect(x - 6, y - 4, w + 16, h + 20); // the paste shadow
  c.fillStyle = "#ece0c4"; c.fillRect(x - 9, y - 9, w + 18, h + 24); c.strokeStyle = "rgba(150,110,60,0.7)"; c.lineWidth = 1; c.strokeRect(x - 4, y - 4, w + 8, h + 8);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createRadialGradient(x + w * 0.4, y + h * 0.35, w * 0.05, x + w / 2, y + h / 2, w * 0.85); g.addColorStop(0, "#cfb184"); g.addColorStop(1, "#4e3420"); c.fillStyle = g; c.fillRect(x, y, w, h); // studio backdrop
  const cx = x + w / 2, cy = y + h * 0.5, s = w * 0.4;
  const coat = c.createLinearGradient(cx - s, 0, cx + s, 0); coat.addColorStop(0, "#3a281a"); coat.addColorStop(0.4, "#5a4028"); coat.addColorStop(1, "#24170e"); c.fillStyle = coat; c.beginPath(); c.ellipse(cx, cy + s * 1.35, s * 1.05, s * 0.75, 0, 0, 7); c.fill();
  c.fillStyle = "#e6d6b4"; c.beginPath(); c.moveTo(cx - s * 0.24, cy + s * 0.62); c.lineTo(cx, cy + s * 1.0); c.lineTo(cx + s * 0.24, cy + s * 0.62); c.fill(); c.fillStyle = "#2a1a10"; c.fillRect(cx - s * 0.05, cy + s * 0.66, s * 0.1, s * 0.3); // collar + tie
  const sk = c.createLinearGradient(cx - s * 0.5, 0, cx + s * 0.5, 0); sk.addColorStop(0, "#ead6ae"); sk.addColorStop(0.55, "#d6bc8e"); sk.addColorStop(1, "#9a7a52"); beanPath(c, cx, cy, s); c.fillStyle = sk; c.fill(); // lit from the studio window (left)
  c.strokeStyle = "rgba(60,40,24,0.55)"; c.lineWidth = 2; c.stroke();
  const D = "rgba(34,22,14,0.92)"; c.fillStyle = D;
  for (const sx of [-1, 1]) { if (face === "patch" && sx > 0) continue; c.beginPath(); c.ellipse(cx + sx * s * 0.17, cy + s * 0.02, s * 0.05, s * 0.04, 0, 0, 7); c.fill(); c.fillRect(cx + sx * s * 0.17 - s * 0.09, cy - s * 0.1, s * 0.18, s * 0.035); }
  if (face === "patch") { c.beginPath(); c.ellipse(cx + s * 0.17, cy + s * 0.01, s * 0.11, s * 0.09, 0, 0, 7); c.fill(); c.strokeStyle = D; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - s * 0.48, cy - s * 0.18); c.lineTo(cx + s * 0.52, cy + s * 0.1); c.stroke();
    c.strokeStyle = "rgba(120,70,50,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - s * 0.3, cy + s * 0.12); c.lineTo(cx - s * 0.2, cy + s * 0.32); c.stroke(); }
  if (face !== "plain") { c.fillStyle = D; c.beginPath(); c.moveTo(cx, cy + s * 0.26); c.bezierCurveTo(cx + s * 0.2, cy + s * 0.2, cx + s * 0.34, cy + s * 0.3, cx + s * 0.34, cy + s * 0.42); c.bezierCurveTo(cx + s * 0.2, cy + s * 0.34, cx + s * 0.08, cy + s * 0.36, cx, cy + s * 0.34);
    c.bezierCurveTo(cx - s * 0.08, cy + s * 0.36, cx - s * 0.2, cy + s * 0.34, cx - s * 0.34, cy + s * 0.42); c.bezierCurveTo(cx - s * 0.34, cy + s * 0.3, cx - s * 0.2, cy + s * 0.2, cx, cy + s * 0.26); c.fill(); }
  if (face === "beard") { c.fillStyle = "rgba(40,26,16,0.85)"; c.beginPath(); c.moveTo(cx - s * 0.44, cy + s * 0.28); c.quadraticCurveTo(cx, cy + s * 1.0, cx + s * 0.44, cy + s * 0.28); c.quadraticCurveTo(cx, cy + s * 0.5, cx - s * 0.44, cy + s * 0.28); c.fill(); }
  c.fillStyle = "#2c1e14"; c.beginPath(); c.ellipse(cx, cy - s * 0.44, s * 0.82, s * 0.15, -0.05, 0, 7); c.fill(); // hat brim
  c.beginPath(); c.moveTo(cx - s * 0.4, cy - s * 0.46); c.bezierCurveTo(cx - s * 0.42, cy - s * 0.95, cx - s * 0.18, cy - s * 0.98, cx, cy - s * 0.86); c.bezierCurveTo(cx + s * 0.18, cy - s * 0.98, cx + s * 0.42, cy - s * 0.95, cx + s * 0.4, cy - s * 0.46); c.closePath(); c.fillStyle = "#3a2a1c"; c.fill();
  c.fillStyle = "rgba(20,12,8,0.9)"; c.fillRect(cx - s * 0.41, cy - s * 0.6, s * 0.82, s * 0.09);
  const f = c.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.8); f.addColorStop(0, "rgba(240,225,190,0)"); f.addColorStop(1, "rgba(240,225,190,0.55)"); c.fillStyle = f; c.fillRect(x, y, w, h); // faded edges
  c.strokeStyle = "rgba(250,240,215,0.5)"; c.lineWidth = 0.8; for (let i = 0; i < 14; i++) { const px = x + r() * w, py = y + r() * h; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - 0.5) * 40, py + r() * 30); c.stroke(); } // scratches
  c.restore();
};
type Kind = "huge" | "big" | "sub" | "name" | "nameS" | "ital" | "body" | "sign" | "title" | "date" | "rule" | "photos";
export type Bill = { lines: [Kind, string][]; photos?: Face[]; seed: number; paper?: string };
const LS = (c: Ctx, px: number) => { (c as Ctx & { letterSpacing: string }).letterSpacing = `${px}px`; };
const FONT: Partial<Record<Kind, [string, number, number]>> = { // family, size, letter spacing
  huge: [SLAB, 72, 0], big: [COND, 104, 4], sub: [COND, 38, 5], name: [SLAB, 50, 1], nameS: [SERIF, 30, 0], sign: [SLAB, 28, 2],
};
/** one line of wood type set to the measure: shrunk until it fits (wood type was chosen to fill the line) */
const fitLine = (c: Ctx, k: Kind, txt: string, maxW: number) => {
  const [fam, z0, sp] = FONT[k]!; let z = z0;
  const set = () => { c.font = k === "nameS" ? `italic bold ${z}px ${fam}` : `900 ${z}px ${fam}`; LS(c, sp); };
  set(); const w = c.measureText(txt).width; if (w > maxW) { z *= maxW / w; set(); }
};
/** a justified paragraph (first line indented), as the job printers set the description */
const justify = (c: Ctx, txt: string, x0: number, w: number, y: number, size: number, italic = false, draw = true) => {
  c.font = `${italic ? "italic " : ""}${size}px ${BOOK}`; LS(c, 0); c.fillStyle = INK; c.textAlign = "left";
  const words = txt.split(" "), lh = size * 1.22, lines: string[][] = [], ind = italic ? 0 : size * 1.4; let cur: string[] = [];
  for (const wd of words) { const t = [...cur, wd].join(" "); if (c.measureText(t).width > w - (lines.length ? 0 : ind) && cur.length) { lines.push(cur); cur = [wd]; } else cur.push(wd); }
  if (cur.length) lines.push(cur);
  if (draw) lines.forEach((ln, i) => {
    const lx = x0 + (i ? 0 : ind), lw = w - (i ? 0 : ind), last = i === lines.length - 1;
    if (last || ln.length < 2) { const s = ln.join(" "); if (italic) { c.textAlign = "center"; c.fillText(s, x0 + w / 2, y + i * lh); c.textAlign = "left"; } else c.fillText(s, lx, y + i * lh); return; }
    const ww = ln.reduce((a, s) => a + c.measureText(s).width, 0), gap = (lw - ww) / (ln.length - 1); let px = lx;
    for (const s of ln) { c.fillText(s, px, y + i * lh); px += c.measureText(s).width + gap; }
  });
  return lines.length * lh;
};
const BODY_Z = 15.5, ITAL_Z = 17;
const lineH = (c: Ctx, k: Kind, txt: string, MW: number) => k === "huge" ? 80 : k === "big" ? 104 : k === "sub" ? 46 : k === "name" ? 58 : k === "nameS" ? 36 : k === "sign" ? 36
  : k === "title" || k === "date" ? 22 : k === "rule" ? 16 : k === "photos" ? 176 : justify(c, txt, 0, MW, 0, k === "ital" ? ITAL_Z : BODY_Z, k === "ital", false);
/** a full reward bill, 512 x 720 (aspect 1 : 1.4): the lines stacked top to bottom, spare height shared out as leading */
export const wantedTex = (b: Bill) => canvasTex(512, 720, (c) => {
  const W = 512, H = 720, X0 = 40, MW = W - 80;
  agedPaper(c, W, H, b.seed, b.paper ?? "#e4d1a2");
  const hs = b.lines.map(([k, t]) => lineH(c, k, t, MW)), spare = Math.max(0, H - 76 - hs.reduce((a, v) => a + v, 0)), gap = spare / (b.lines.length + 1);
  let y = 38 + gap;
  b.lines.forEach(([k, t], i) => {
    const h = hs[i];
    if (FONT[k]) { fitLine(c, k, t, MW); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = INK; c.fillText(t, W / 2, y + h * 0.82);
      c.globalAlpha = 0.16; c.fillStyle = "#f4e8c8"; c.fillText(t, W / 2 + 1.2, y + h * 0.82 - 1.2); c.globalAlpha = 1; LS(c, 0); } // a light overprint: worn type
    else if (k === "title" || k === "date") { c.font = `italic ${k === "title" ? 16 : 14}px ${BOOK}`; c.textAlign = k === "date" ? "left" : "center"; c.fillStyle = INK; c.fillText(t, k === "date" ? X0 : W / 2, y + h * 0.75); }
    else if (k === "rule") { c.fillStyle = INK; c.fillRect(W * 0.3, y + 6, W * 0.4, 2); }
    else if (k === "photos") { const n = b.photos?.length ?? 0, pw = 118, ph = 150, gx = 30, tot = n * pw + (n - 1) * gx; b.photos?.forEach((fc, j) => photo(c, W / 2 - tot / 2 + j * (pw + gx), y + 10, pw, ph, fc, b.seed + j)); }
    else justify(c, t, X0, MW, y + (k === "ital" ? ITAL_Z : BODY_Z) * 0.9, k === "ital" ? ITAL_Z : BODY_Z, k === "ital");
    y += h + gap;
  });
  tear(c, W, H, b.seed);
});

/** the poster mesh: a slightly wavy sheet with a lifted bottom corner, alpha-cut torn edges */
export const posterMesh = (key: string, w: number, bill: Bill) => {
  const geo = new THREE.PlaneGeometry(w, w * 1.4, 8, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w + 0.5, y = p.getY(i) / (w * 1.4) + 0.5; p.setZ(i, 0.004 * Math.sin(x * 9 + y * 4) + 0.035 * Math.max(0, 0.32 - y) * Math.max(0, x - 0.55) * 6); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, M("poster_" + key, () => new THREE.MeshLambertMaterial({ map: wantedTex(bill), alphaTest: 0.5, side: THREE.DoubleSide }))); m.name = key; m.castShadow = false;
  return m;
};

// ---------------- saloon wall pictures ----------------
// Real saloons hung hand-coloured lithographs (Currier & Ives style: a cream sheet, the image in a plate, a capitals title
// and a publisher line below; trotting horses, steamboat races, hunts) and an oil portrait or two (SOURCES.md).
const brush = (c: Ctx, r: () => number, x: number, y: number, w: number, h: number, cols: string[], n: number, len = 14) => {
  for (let i = 0; i < n; i++) { c.strokeStyle = cols[(r() * cols.length) | 0]; c.globalAlpha = 0.06 + r() * 0.12; c.lineWidth = 2 + r() * 4; const px = x + r() * w, py = y + r() * h, a = (r() - 0.5) * 0.5; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * len * (0.5 + r()), py + Math.sin(a) * len * (0.5 + r())); c.stroke(); }
  c.globalAlpha = 1;
};
const varnish = (c: Ctx, w: number, h: number) => { const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7); g.addColorStop(0, "rgba(255,220,150,0.06)"); g.addColorStop(1, "rgba(60,30,10,0.45)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(40,20,10,0.12)"; c.lineWidth = 0.6; const r = rng(w + h); for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30); c.stroke(); } }; // yellowed varnish + craquelure
const wash = (c: Ctx, x: number, y: number, w: number, h: number, stops: string[]) => { const g = c.createLinearGradient(0, y, 0, y + h); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(x, y, w, h); };
/** a trotting horse in profile facing +x, origin = mid-belly, s = body length; legs in the lithographs' flying trot */
const horse = (c: Ctx, x: number, y: number, s: number, col: string, ink = INK) => {
  c.save(); c.translate(x, y); c.lineJoin = "round"; c.lineCap = "round";
  const leg = (hx: number, a1: number, a2: number, near: boolean) => { const L = s * 0.27, kx = hx + Math.sin(a1) * L, ky = 0.08 * s + Math.cos(a1) * L, fx = kx + Math.sin(a2) * L, fy = ky + Math.cos(a2) * L;
    c.strokeStyle = ink; c.lineWidth = s * 0.075; c.beginPath(); c.moveTo(hx, 0.04 * s); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = near ? col : shade(col); c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(hx, 0.04 * s); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(fx, fy, s * 0.03, 0, 7); c.fill(); };
  leg(0.3 * s, 0.25, -1.0, false); leg(-0.3 * s, 0.25, 0.55, false); // far fore folded, far hind under
  c.fillStyle = ink; c.beginPath(); c.moveTo(-0.44 * s, -0.08 * s); c.quadraticCurveTo(-0.62 * s, 0.0, -0.66 * s, 0.24 * s); c.quadraticCurveTo(-0.55 * s, 0.05 * s, -0.42 * s, -0.02 * s); c.fill(); // tail
  c.fillStyle = col; c.strokeStyle = ink; c.lineWidth = s * 0.012;
  c.beginPath(); c.ellipse(0, 0, 0.46 * s, 0.17 * s, 0, 0, 7); c.fill(); c.stroke(); // barrel
  c.beginPath(); c.moveTo(0.28 * s, -0.12 * s); c.lineTo(0.5 * s, -0.5 * s); c.lineTo(0.62 * s, -0.42 * s); c.lineTo(0.46 * s, -0.02 * s); c.closePath(); c.fill(); c.stroke(); // neck
  c.save(); c.translate(0.64 * s, -0.42 * s); c.rotate(0.75); c.beginPath(); c.ellipse(0.06 * s, 0, 0.15 * s, 0.065 * s, 0, 0, 7); c.fill(); c.stroke(); c.restore(); // head, nose down
  c.fillStyle = ink; c.beginPath(); c.moveTo(0.5 * s, -0.56 * s); c.lineTo(0.53 * s, -0.66 * s); c.lineTo(0.57 * s, -0.55 * s); c.fill(); c.beginPath(); c.arc(0.64 * s, -0.43 * s, s * 0.012, 0, 7); c.fill(); // ear, eye
  c.strokeStyle = ink; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(0.3 * s, -0.16 * s); c.lineTo(0.5 * s, -0.53 * s); c.stroke(); // mane
  c.fillStyle = "rgba(255,240,210,0.25)"; c.beginPath(); c.ellipse(-0.05 * s, -0.08 * s, 0.32 * s, 0.05 * s, 0, 0, 7); c.fill(); // sheen on the back
  leg(0.32 * s, 0.75, 1.15, true); leg(-0.32 * s, -0.7, -1.0, true); // near fore reaching, near hind thrusting back
  c.restore();
};
const shade = (hex: string) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(v * 0.7); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** a small cartoon figure in profile-ish (our bean head), seated or riding: torso, cap/hat, an arm line */
const rider = (c: Ctx, x: number, y: number, s: number, shirt: string, hat: string) => {
  c.fillStyle = shirt; c.strokeStyle = INK; c.lineWidth = s * 0.05; c.beginPath(); c.ellipse(x, y, s * 0.22, s * 0.36, -0.25, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#f2e6cc"; c.beginPath(); c.ellipse(x + s * 0.05, y - s * 0.55, s * 0.2, s * 0.23, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = hat; c.beginPath(); c.ellipse(x + s * 0.05, y - s * 0.72, s * 0.28, s * 0.06, 0, 0, 7); c.fill(); c.fillRect(x - s * 0.1, y - s * 0.92, s * 0.3, s * 0.2);
  c.fillStyle = INK; c.beginPath(); c.arc(x + s * 0.14, y - s * 0.56, s * 0.03, 0, 7); c.fill();
};
export type Painting = "trotter" | "steamboat" | "hunt" | "lady";
export const paintingDraw = (kind: Painting) => (c: Ctx) => {
  const w = c.canvas.width, h = c.canvas.height, r = rng(kind.length * 31 + w);
  if (kind === "lady") { // an oil portrait of a lady (our cartoon style), oval mat, dark green ground
    c.fillStyle = "#24352a"; c.fillRect(0, 0, w, h); brush(c, r, 0, 0, w, h, ["#2e4434", "#1a2a20", "#3a5040"], 300, 20);
    const cx = w / 2, cy = h * 0.46, s = h * 0.26;
    c.fillStyle = "#3a1a24"; c.beginPath(); c.ellipse(cx, cy + s * 1.55, s * 1.25, s * 0.85, 0, 0, 7); c.fill(); // dress
    c.fillStyle = "#f2e2d0"; c.fillRect(cx - s * 0.16, cy + s * 0.55, s * 0.32, s * 0.4); c.fillStyle = "#e8c45a"; c.beginPath(); c.arc(cx, cy + s * 0.92, s * 0.08, 0, 7); c.fill(); // high collar + cameo
    c.fillStyle = "#5a3020"; c.beginPath(); c.ellipse(cx, cy - s * 0.4, s * 0.62, s * 0.5, 0, 0, 7); c.fill(); c.beginPath(); c.arc(cx, cy - s * 0.95, s * 0.28, 0, 7); c.fill(); // hair + bun
    c.fillStyle = "#f4e4d4"; c.beginPath(); c.ellipse(cx, cy, s * 0.48, s * 0.6, 0, 0, 7); c.fill();
    c.fillStyle = "#2a1a1a"; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * s * 0.17, cy - s * 0.02, s * 0.05, s * 0.07, 0, 0, 7); c.fill(); }
    c.fillStyle = "rgba(220,110,110,0.5)"; for (const sx of [-1, 1]) { c.beginPath(); c.arc(cx + sx * s * 0.28, cy + s * 0.18, s * 0.09, 0, 7); c.fill(); }
    c.fillStyle = "#a83a3a"; c.beginPath(); c.ellipse(cx, cy + s * 0.32, s * 0.09, s * 0.04, 0, 0, 7); c.fill();
    brush(c, r, cx - s, cy - s, s * 2, s * 2.4, ["rgba(255,240,220,1)", "#5a3020"], 60, 8);
    c.strokeStyle = "rgba(10,10,8,0.85)"; c.lineWidth = h * 0.12; c.beginPath(); c.ellipse(cx, h / 2, w * 0.5, h * 0.56, 0, 0, 7); c.stroke(); // oval mat
    varnish(c, w, h); return;
  }
  // a lithograph: cream sheet, the plate (image) with a plate mark, title + publisher line below
  agedPaper(c, w, h, w + kind.length, "#efe4c8");
  const px = w * 0.1, py = h * 0.07, pw = w * 0.8, ph = h * 0.66;
  c.strokeStyle = "rgba(120,95,60,0.6)"; c.lineWidth = 2; c.strokeRect(px - 10, py - 10, pw + 20, ph + 20); // the plate mark
  c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.translate(px, py);
  if (kind === "trotter") { // a trotter and sulky on the track, the judges' stand behind
    wash(c, 0, 0, pw, ph * 0.62, ["#9fbad2", "#dfe6e0", "#f2ead6"]); wash(c, 0, ph * 0.62, pw, ph * 0.38, ["#d8bf8a", "#c8a26a"]);
    c.fillStyle = "#f4f0e6"; c.fillRect(0, ph * 0.56, pw, ph * 0.025); for (let x = 0; x < pw; x += 22) c.fillRect(x, ph * 0.5, 3, ph * 0.08); // the rail
    c.fillStyle = "#8a6a4a"; c.fillRect(pw * 0.08, ph * 0.3, pw * 0.1, ph * 0.26); c.fillStyle = "#c84a3a"; c.beginPath(); c.moveTo(pw * 0.06, ph * 0.3); c.lineTo(pw * 0.13, ph * 0.2); c.lineTo(pw * 0.2, ph * 0.3); c.fill(); // judges' stand
    c.fillStyle = "rgba(90,110,80,0.6)"; c.fillRect(0, ph * 0.46, pw, ph * 0.04); // far trees
    const hx = pw * 0.6, hy = ph * 0.68, s = pw * 0.36;
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(hx - s * 0.8, hy + s * 0.12, s * 0.3, 0, 7); c.stroke(); for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.beginPath(); c.moveTo(hx - s * 0.8, hy + s * 0.12); c.lineTo(hx - s * 0.8 + Math.cos(a) * s * 0.3, hy + s * 0.12 + Math.sin(a) * s * 0.3); c.lineWidth = 1; c.stroke(); } // sulky wheel
    c.lineWidth = 3; c.beginPath(); c.moveTo(hx - s * 0.8, hy + s * 0.12); c.lineTo(hx + s * 0.3, hy - s * 0.06); c.stroke(); // shaft
    horse(c, hx, hy, s, "#7a3a22");
    c.fillStyle = INK; c.fillRect(hx - s * 0.95, hy - s * 0.05, s * 0.3, s * 0.035); // the sulky seat
    rider(c, hx - s * 0.8, hy - s * 0.2, s * 0.42, "#2a5aa8", "#c83a2a"); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx - s * 0.65, hy - s * 0.25); c.lineTo(hx + s * 0.62, hy - s * 0.42); c.stroke(); // reins
    c.beginPath(); c.moveTo(hx - s * 0.7, hy - s * 0.3); c.quadraticCurveTo(hx - s * 0.4, hy - s * 0.75, hx - s * 0.1, hy - s * 0.7); c.stroke(); // whip
  } else if (kind === "steamboat") { // two sidewheelers racing at night, sparks from the stacks
    wash(c, 0, 0, pw, ph * 0.6, ["#141c34", "#2a3858", "#5a5a6a"]); wash(c, 0, ph * 0.6, pw, ph * 0.4, ["#2a3448", "#141a28"]);
    c.fillStyle = "#f6ecc8"; c.beginPath(); c.arc(pw * 0.15, ph * 0.18, ph * 0.06, 0, 7); c.fill(); c.fillStyle = "rgba(246,236,200,0.35)"; for (let k = 0; k < 18; k++) { const yy = ph * (0.63 + k * 0.02), ww = pw * (0.02 + r() * 0.05); c.fillRect(pw * 0.15 - ww / 2 + (r() - 0.5) * 10, yy, ww, 2); } // moon + its broken path on the water
    const boat = (bx: number, by: number, k: number, name: string) => {
      c.save(); c.translate(bx, by); c.scale(k, k); c.strokeStyle = INK; c.lineWidth = 1.5;
      c.fillStyle = "#e8e2d4"; c.beginPath(); c.moveTo(-150, 0); c.lineTo(150, 0); c.lineTo(130, 14); c.lineTo(-140, 14); c.closePath(); c.fill(); c.stroke(); // hull
      c.fillRect(-130, -22, 250, 22); c.strokeRect(-130, -22, 250, 22); c.fillRect(-90, -40, 160, 18); c.strokeRect(-90, -40, 160, 18); c.fillRect(-20, -54, 50, 14); c.strokeRect(-20, -54, 50, 14); // decks + pilot house
      c.fillStyle = "#ffd070"; for (let x = -124; x < 116; x += 12) c.fillRect(x, -16, 6, 8); for (let x = -84; x < 66; x += 12) c.fillRect(x, -35, 6, 7); // lit windows
      c.fillStyle = "#d8d0c0"; c.beginPath(); c.arc(-10, -6, 30, Math.PI, 0); c.fill(); c.stroke(); c.fillStyle = INK; c.font = "bold 9px Georgia"; c.textAlign = "center"; c.fillText(name, -10, -12); // paddle box
      c.fillStyle = "#1a1418"; for (const sx of [20, 46]) { c.fillRect(sx, -130, 10, 90); c.fillRect(sx - 4, -134, 18, 6); } // the stacks + crowns
      c.restore();
      c.fillStyle = "rgba(255,160,60,0.9)"; for (let i = 0; i < 26; i++) c.fillRect(bx + (20 + r() * 40) * k + r() * 60 - 30, by - (140 + r() * 60) * k, 2, 2); // sparks
      c.fillStyle = "rgba(60,50,60,0.7)"; c.beginPath(); c.ellipse(bx - 60 * k, by - 150 * k, 90 * k, 24 * k, -0.15, 0, 7); c.fill(); // smoke trail
      c.fillStyle = "rgba(255,210,120,0.25)"; for (let x = -120; x < 110; x += 14) c.fillRect(bx + x * k, by + 18 * k, 5 * k, 30 * k); // window light on the water
    };
    boat(pw * 0.36, ph * 0.66, 0.62, "ARGOSY"); boat(pw * 0.66, ph * 0.74, 0.85, "DELTA BELLE");
  } else { // a buffalo hunt on the prairie
    wash(c, 0, 0, pw, ph * 0.55, ["#a8c0d0", "#e8dcc0"]); wash(c, 0, ph * 0.55, pw, ph * 0.45, ["#d8c080", "#b89a5a"]);
    c.fillStyle = "#9aa6a0"; c.fillRect(0, ph * 0.53, pw, ph * 0.03);
    const buff = (bx: number, by: number, k: number) => { c.fillStyle = "#3a2a1e"; c.strokeStyle = INK; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(bx, by, 40 * k, 20 * k, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(bx + 26 * k, by - 10 * k, 24 * k, 24 * k, 0, 0, 7); c.fill(); // body + hump
      c.fillStyle = "#24180e"; c.beginPath(); c.ellipse(bx + 46 * k, by + 4 * k, 12 * k, 15 * k, 0.3, 0, 7); c.fill(); for (const lx of [-28, -14, 16, 30]) c.fillRect(bx + lx * k, by + 12 * k, 5 * k, 20 * k); // head + legs
      c.strokeStyle = "#e8e0c8"; c.lineWidth = 2 * k; c.beginPath(); c.arc(bx + 50 * k, by - 6 * k, 6 * k, Math.PI, 0); c.stroke(); };
    for (let i = 0; i < 7; i++) buff(pw * (0.45 + r() * 0.5), ph * (0.62 + r() * 0.2), 0.6 + r() * 0.5);
    const hx = pw * 0.26, hy = ph * 0.74, s = pw * 0.3; horse(c, hx, hy, s, "#c8b8a0"); rider(c, hx - s * 0.04, hy - s * 0.2, s * 0.42, "#7a5a3a", "#3a2a1c"); // seated on the back
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + s * 0.05, hy - s * 0.42); c.lineTo(hx + s * 0.5, hy - s * 0.55); c.stroke(); // rifle
    c.fillStyle = "rgba(240,230,210,0.7)"; c.beginPath(); c.arc(hx + s * 0.55, hy - s * 0.56, 8, 0, 7); c.fill(); // the shot's smoke
    brush(c, r, 0, ph * 0.6, pw, ph * 0.4, ["#c8a868", "#a8884a"], 160, 24);
  }
  c.strokeStyle = "rgba(42,26,18,0.5)"; c.lineWidth = 1; c.strokeRect(0.5, 0.5, pw - 1, ph - 1);
  c.restore();
  const T: Record<string, [string, string]> = { trotter: ["LADY MAUD.", "Driven by his owner. A mile in 2:18."], steamboat: ["A RACE ON THE RIVER.", "The Argosy and the Delta Belle, by moonlight."], hunt: ["THE BUFFALO HUNT.", "On the plains of the far West."] };
  const [tt, sub] = T[kind];
  c.fillStyle = INK; c.textAlign = "center"; c.font = `bold ${h * 0.065}px ${BOOK}`; LS(c, 4); c.fillText(tt, w / 2, py + ph + h * 0.12); LS(c, 0);
  c.font = `italic ${h * 0.04}px ${BOOK}`; c.fillText(sub, w / 2, py + ph + h * 0.18); c.font = `${h * 0.028}px ${BOOK}`; c.fillText("Pub. by Hart & Lowe, 152 Water St. New York.", w / 2, py + ph + h * 0.23);
  c.fillStyle = "rgba(120,80,30,0.18)"; c.fillRect(0, 0, w, h); // yellowed under the glass
};

// ---------------- labels + dials ----------------
/** the whiskey label: wraps the bottle (front panel centred at u = .25), cream with red rules, a stag crest, small print */
export const bottleLabelDraw = (c: Ctx) => {
  const W = 512, H = 128;
  agedPaper(c, W, H, 5, "#efe0b8"); c.fillStyle = "#8a2a20"; c.fillRect(0, 6, W, 7); c.fillRect(0, 115, W, 7); c.fillStyle = "#c8a04a"; c.fillRect(0, 15, W, 2); c.fillRect(0, 111, W, 2);
  const fx = 128; c.strokeStyle = "#8a2a20"; c.lineWidth = 2; c.strokeRect(fx - 96, 20, 192, 88);
  type(c, "RED EYE", fx, 60, `bold 36px ${SERIF}`, 2, "#3a1810"); type(c, "PURE RYE WHISKEY", fx, 80, `bold 13px ${COND}`, 3, "#8a2a20");
  c.font = `italic 10px ${BOOK}`; c.fillStyle = INK; c.textAlign = "center"; c.fillText("Distilled & Bottled by", fx, 94); c.fillText("J. Barlow & Sons · Est. 1868", fx, 105);
    const bx = 384; type(c, "FULL QUART", bx, 52, `bold 14px ${COND}`, 3, "#8a2a20"); para(c, "Aged in wood. Sold only in the original bottle. Beware of imitations.", bx, 72, 150, 10);
};
/** the polish tin lid: black field, gold rings, curved small print, a boot */
export const tinLabelDraw = (c: Ctx) => {
  const S = 256, cx = 128;
  c.fillStyle = "#d8b24a"; c.fillRect(0, 0, S, S); c.fillStyle = "#1a1820"; c.beginPath(); c.arc(cx, cx, 118, 0, 7); c.fill();
  c.strokeStyle = "#e8c45a"; c.lineWidth = 3; c.beginPath(); c.arc(cx, cx, 108, 0, 7); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cx, 80, 0, 7); c.stroke();
  c.fillStyle = "#e8c45a"; c.font = `bold 13px ${COND}`; c.textAlign = "center"; const ring = "WATERPROOF · BRILLIANT · FOR BOOTS & HARNESS · ";
  [...ring].forEach((ch, i) => { const a = -Math.PI / 2 + ((i - ring.length / 2) / ring.length) * Math.PI * 2; c.save(); c.translate(cx + Math.cos(a) * 92, cx + Math.sin(a) * 92); c.rotate(a + Math.PI / 2); c.fillText(ch, 0, 4); c.restore(); });
  type(c, "JET BLACK", cx, 108, `bold 30px ${SERIF}`, 1, "#e8c45a"); type(c, "BOOT POLISH", cx, 140, `bold 22px ${COND}`, 3, "#e8c45a");
  c.fillStyle = "#e8c45a"; c.beginPath(); c.moveTo(cx - 14, 150); c.lineTo(cx - 14, 172); c.lineTo(cx + 16, 172); c.lineTo(cx + 16, 166); c.lineTo(cx - 4, 162); c.lineTo(cx - 4, 150); c.closePath(); c.fill(); // a boot
};
/** a clock dial: Roman numerals, a minute track, a maker line; hands drawn only when given (the hall clock has real hands) */
export const dialDraw = (hands?: [number, number]) => (c: Ctx) => {
  const S = c.canvas.width, cx = S / 2, R = S * 0.47;
  const g = c.createRadialGradient(cx, cx, R * 0.2, cx, cx, R); g.addColorStop(0, "#f6eedb"); g.addColorStop(1, "#dccaa0"); c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.strokeStyle = INK; c.lineWidth = S * 0.01; c.beginPath(); c.arc(cx, cx, R * 0.95, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cx, R * 0.83, 0, 7); c.lineWidth = S * 0.004; c.stroke();
  for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2, r0 = R * (k % 5 ? 0.88 : 0.84); c.lineWidth = k % 5 ? S * 0.004 : S * 0.01; c.beginPath(); c.moveTo(cx + Math.sin(a) * r0, cx - Math.cos(a) * r0); c.lineTo(cx + Math.sin(a) * R * 0.93, cx - Math.cos(a) * R * 0.93); c.stroke(); }
  const RN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]; c.fillStyle = INK; c.textAlign = "center"; c.textBaseline = "middle";
  RN.forEach((n, k) => { const a = (k / 12) * Math.PI * 2; c.save(); c.translate(cx + Math.sin(a) * R * 0.68, cx - Math.cos(a) * R * 0.68); c.rotate(a); c.font = `bold ${S * 0.085}px ${BOOK}`; c.fillText(n, 0, 0); c.restore(); });
  c.font = `italic ${S * 0.045}px ${BOOK}`; c.fillText("Regulator", cx, cx + R * 0.36); c.font = `${S * 0.03}px ${BOOK}`; c.fillText("WARRANTED", cx, cx - R * 0.36);
  if (hands) { const [hh, mm] = hands; c.strokeStyle = INK; c.lineCap = "round"; for (const [a, L, wd] of [[(hh / 12) * Math.PI * 2, 0.45, 0.025], [(mm / 60) * Math.PI * 2, 0.7, 0.014]]) { c.lineWidth = S * wd; c.beginPath(); c.moveTo(cx, cx); c.lineTo(cx + Math.sin(a) * R * L, cx - Math.cos(a) * R * L); c.stroke(); } }
  c.fillStyle = "#b08a3a"; c.beginPath(); c.arc(cx, cx, S * 0.02, 0, 7); c.fill();
};
/** a weathered painted sign board: wood planks under the paint, a shadowed border, chipped letters */
export const signDraw = (txt: string, bg: string, fg: string) => (c: Ctx) => {
  const W = c.canvas.width, H = c.canvas.height, r = rng(txt.length * 13);
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += H / 3) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y, W, 2); } // plank seams
  brush(c, r, 0, 0, W, H, ["rgba(0,0,0,1)", "rgba(255,255,255,1)"], 260, 60);
  c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); c.lineWidth = 2; c.strokeRect(20, 20, W - 40, H - 40);
  let fs = H * 0.52; c.font = `bold ${fs}px ${SERIF}`; (c as Ctx & { letterSpacing: string }).letterSpacing = `${H * 0.04}px`;
  const tw = c.measureText(txt).width; if (tw > W * 0.86) { fs *= (W * 0.86) / tw; c.font = `bold ${fs}px ${SERIF}`; } // fit the board
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = "rgba(0,0,0,0.45)"; c.fillText(txt, W / 2 + 3, H / 2 + 4); c.fillStyle = fg; c.fillText(txt, W / 2, H / 2 + 1); (c as Ctx & { letterSpacing: string }).letterSpacing = "0px";
  for (let i = 0; i < 70; i++) { c.fillStyle = r() < 0.5 ? bg : "rgba(120,90,60,0.8)"; c.fillRect(r() * W, r() * H, 2 + r() * 8, 1 + r() * 4); } // chips
};
export const paintedMat = (key: string, w: number, h: number, draw: (c: Ctx) => void) => M(key, () => std({ roughness: 0.6, map: canvasTex(w, h, draw) }));
