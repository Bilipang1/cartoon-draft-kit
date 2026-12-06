// Original power-armour hero concept card v2 (2026-11-12). Own design: midnight-navy + silver armour, one V-shaped
// visor band, crest ridge, lightning-chevron chest emblem, fists charged with crackling lightning orbs, tattered cape,
// heroic proportions. Mood: low-angle hero shot, storm sky, fire swirl behind, blue lightning, floating rocks + embers.
// Drawn with the engine Pen (plum ink, crescent shading); no engine edits.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, mul, mix } from "../../engine/toon";

export const HERO_W = 1080, HERO_H = 1920;
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const LIGHT = rad(-125); // key from upper left (canvas angle the light comes FROM)
const NAVY = "#2b3768", SILVER = "#d6deec", STEEL = "#8d9ab8", CAPE = "#2a1f3d", GLOW = "#5ff3ff";

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** closed Catmull-Rom smoothing: sleek curved plates from a few control points */
const smooth = (c: P2[], n = 8): P2[] => {
  const out: P2[] = [], L = c.length;
  for (let i = 0; i < L; i++) {
    const p0 = c[(i - 1 + L) % L], p1 = c[i], p2 = c[(i + 1) % L], p3 = c[(i + 2) % L];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (-a + 3 * b - 3 * d + e) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
};
const capsule = (a: P2, b: P2, ra: number, rb: number): P2[] => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), out: P2[] = [];
  for (let i = 0; i <= 12; i++) { const q = t + rad(90 + (180 * i) / 12); out.push([a[0] + ra * Math.cos(q), a[1] + ra * Math.sin(q)]); }
  for (let i = 0; i <= 12; i++) { const q = t + rad(-90 + (180 * i) / 12); out.push([b[0] + rb * Math.cos(q), b[1] + rb * Math.sin(q)]); }
  return out;
};
const ellP = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 48): P2[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
    return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)] as P2; });
const mirror = (pts: P2[]): P2[] => pts.map(([x, y]) => [1080 - x, y] as P2).reverse();

/** a metal plate: lit fill, violet form shadow, pale lit edge, a soft specular sheen, plum outline */
const plate = (p: Pen, pts: P2[], base: string, ol = 8, spec = 0.35) => {
  p.crescent(pts, base, mul(base, [0.42, 0.46, 0.72]), LIGHT, 28, 16, 7, mix(base, "#ffffff", 0.55));
  if (spec > 0) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0, h = y1 - y0, g = p.g;
    p.clip(pts, () => {
      g.save(); g.filter = `blur(${Math.max(3, 0.06 * Math.min(w, h)).toFixed(1)}px)`; g.globalAlpha = spec; g.fillStyle = "#ffffff";
      g.beginPath(); g.ellipse(x0 + 0.33 * w, y0 + 0.3 * h, 0.12 * w, 0.3 * h, rad(-20), 0, Math.PI * 2); g.fill(); g.restore();
    });
  }
  p.poly(pts, null, ol);
};
const glow = (g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a = 1) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
};
/** glowing energy line (armour seams, visor, emblem edges) */
const seam = (g: CanvasRenderingContext2D, pts: P2[], w = 5) => {
  g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
  for (const [lw, col] of [[w * 4, "rgba(60,200,255,.18)"], [w, GLOW], [w * 0.35, "#ffffff"]] as [number, string][]) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = lw; g.stroke();
  }
  g.restore();
};
const zap = (g: CanvasRenderingContext2D, a: P2, b: P2, jag: number, w = 5) => {
  const pts: P2[] = [a], n = 9;
  for (let i = 1; i < n; i++) pts.push([a[0] + ((b[0] - a[0]) * i) / n + (rnd() - 0.5) * jag, a[1] + ((b[1] - a[1]) * i) / n + (rnd() - 0.5) * jag]);
  pts.push(b); seam(g, pts, w);
};
const rock = (p: Pen, cx: number, cy: number, r: number) => {
  const pts: P2[] = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + rnd() * 0.5, k = r * (0.7 + 0.4 * rnd()); return [cx + k * Math.cos(a), cy + k * 0.8 * Math.sin(a)] as P2; });
  plate(p, pts, "#5d5470", Math.max(3, r * 0.18), 0);
};

/** fire swirl: a tilted elliptical ribbon of flame behind the hero's upper body */
const fireSwirl = (g: CanvasRenderingContext2D) => {
  const C = { x: 540, y: 640, rx: 430, ry: 300, rot: rad(-18) };
  const at = (t: number): P2 => { const x = C.rx * Math.cos(t), y = C.ry * Math.sin(t);
    return [C.x + x * Math.cos(C.rot) - y * Math.sin(C.rot), C.y + x * Math.sin(C.rot) + y * Math.cos(C.rot)]; };
  const t0 = rad(150), t1 = rad(150 + 300);
  g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
  for (const [lw, col, a] of [[80, "#ff4a10", 0.3], [42, "#ff7f20", 0.7], [20, "#ffb43a", 0.9], [7, "#fff2c0", 1]] as [number, string, number][]) {
    for (let i = 0; i < 90; i++) { // taper the ribbon toward both ends
      const u0 = i / 90, u1 = (i + 1) / 90, s = Math.sin(Math.PI * (u0 + 0.5 / 90));
      const [ax, ay] = at(t0 + (t1 - t0) * u0), [bx, by] = at(t0 + (t1 - t0) * u1);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = lw * (0.25 + 0.75 * s); g.stroke();
    }
  }
  for (let i = 0; i < 26; i++) { // flame wisps peeling off the ribbon
    const u = (i + 0.5) / 26, [x, y] = at(t0 + (t1 - t0) * u), s = Math.sin(Math.PI * u), h = (40 + 80 * rnd()) * s, w = (12 + 12 * rnd()) * s, lean = (rnd() - 0.5) * 50;
    g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.3, y - h * 0.6, x + lean, y - h); g.quadraticCurveTo(x + w * 0.4, y - h * 0.4, x + w, y); g.closePath();
    g.globalAlpha = 0.8; g.fillStyle = rnd() < 0.5 ? "#ff8a24" : "#ffb33a"; g.fill();
  }
  g.restore();
};

// ---- the hero, on its own canvas so rim + underglow only touch him ----
const drawHero = (g: CanvasRenderingContext2D) => {
  const p = new Pen(g); p.ol = 8;
  // tattered cape blowing to the right, teal lining showing on the far side
  const cape: P2[] = [[350, 600], [540, 640], [735, 600], [880, 860], [1010, 1180], [1050, 1470], [985, 1430], [950, 1520], [880, 1440], [820, 1540],
    [760, 1430], [330, 1430], [270, 1530], [230, 1430], [175, 1500], [160, 1380], [205, 1020], [290, 760]];
  plate(p, cape, CAPE, 10, 0);
  p.clip(cape, () => { g.save(); g.globalAlpha = 0.9; p.poly(smooth([[900, 900], [1010, 1180], [1050, 1470], [985, 1430], [950, 1520], [880, 1440], [930, 1180]], 6), "#1d5f8a", 0); g.restore(); });
  // legs: navy thighs + shins with silver plates, pointed knee guards, heavy silver boots (low lens = big feet)
  const legs: [P2, P2, P2][] = [[[478, 1010], [420, 1330], [372, 1600]], [[602, 1010], [668, 1330], [716, 1600]]];
  for (const [h, k, a] of legs) {
    const s = a[0] < 540 ? -1 : 1;
    plate(p, capsule(h, k, 76, 58), NAVY);
    plate(p, capsule(k, a, 60, 56), NAVY);
    plate(p, smooth([[h[0] - s * 10, h[1] + 40], [h[0] + s * 30, h[1] + 70], [k[0] + s * 26, k[1] - 60], [k[0] - s * 4, k[1] - 40], [h[0] - s * 30, h[1] + 120]], 6), SILVER, 6);
    seam(g, [[k[0] + s * 30, k[1] + 50], [a[0] + s * 34, a[1] - 40]], 4);
    plate(p, smooth([[k[0] - 46, k[1] - 30], [k[0], k[1] - 70], [k[0] + 46, k[1] - 30], [k[0] + 30, k[1] + 40], [k[0], k[1] + 64], [k[0] - 30, k[1] + 40]], 6), SILVER, 7);
    plate(p, smooth([[a[0] - 62, a[1] - 40], [a[0] + 62, a[1] - 40], [a[0] + 80 + s * 40, a[1] + 120], [a[0] + 90 + s * 60, a[1] + 185], [a[0] - 90 + s * 20, a[1] + 185], [a[0] - 82, a[1] + 110]], 5), SILVER, 9);
    plate(p, smooth([[a[0] - 30 + s * 30, a[1] + 120], [a[0] + 80 + s * 56, a[1] + 140], [a[0] + 88 + s * 60, a[1] + 182], [a[0] - 40 + s * 30, a[1] + 182]], 5), NAVY, 6, 0.2);
  }
  // pelvis + belt with a glowing buckle
  plate(p, smooth([[440, 905], [640, 905], [655, 990], [600, 1060], [540, 1075], [480, 1060], [425, 990]], 6), NAVY, 9);
  plate(p, smooth([[430, 915], [650, 915], [645, 965], [435, 965]], 4), STEEL, 7, 0.25);
  plate(p, smooth([[540, 905], [575, 940], [540, 980], [505, 940]], 3), "#1e2a52", 6, 0);
  seam(g, [[540, 915], [565, 940], [540, 968], [515, 940], [540, 915]], 4);
  // torso: V-taper navy core, silver chest plates, ab segments with glowing seams, lightning-chevron emblem
  const torso = smooth([[392, 600], [540, 584], [688, 600], [722, 700], [690, 820], [632, 925], [540, 945], [448, 925], [390, 820], [358, 700]], 8);
  plate(p, torso, NAVY, 11);
  const pec: P2[] = smooth([[408, 618], [528, 610], [530, 690], [500, 752], [420, 742], [388, 684]], 7);
  plate(p, pec, SILVER, 7); plate(p, mirror(pec), SILVER, 7, 0.25);
  for (const [y, w] of [[790, 66], [842, 60], [890, 52]] as [number, number][]) {
    plate(p, smooth([[540 - 8, y - 20], [540 - 8 - w, y - 16], [540 - 4 - w, y + 18], [540 - 8, y + 20]], 3), STEEL, 6, 0.2);
    plate(p, mirror(smooth([[540 - 8, y - 20], [540 - 8 - w, y - 16], [540 - 4 - w, y + 18], [540 - 8, y + 20]], 3)), STEEL, 6, 0.2);
  }
  seam(g, [[540, 770], [540, 915]], 4);
  seam(g, [[398, 760], [440, 880], [470, 925]], 3); seam(g, [[682, 760], [640, 880], [610, 925]], 3);
  const bolt: P2[] = [[512, 640], [568, 640], [552, 670], [578, 670], [528, 742], [540, 690], [512, 690]];
  p.poly(bolt, "#dffcff", 6); seam(g, bolt.concat([bolt[0]]), 4); glow(g, 540, 685, 120, "rgba(95,243,255,.55)");
  // arms: navy upper arm, flared silver gauntlets with seams, clenched fists crackling with lightning
  const arms: [P2, P2, P2][] = [[[360, 650], [262, 860], [205, 1030]], [[720, 650], [840, 845], [918, 990]]];
  for (const [s, e, w] of arms) {
    const side = s[0] < 540 ? -1 : 1;
    plate(p, capsule(s, e, 56, 48), NAVY);
    plate(p, capsule(e, w, 50, 64), SILVER, 9);
    seam(g, [[e[0] + side * 20, e[1] + 30], [w[0] + side * 32, w[1] - 10]], 4);
    plate(p, smooth([[e[0] - 40, e[1] - 12], [e[0], e[1] - 36], [e[0] + 40, e[1] - 12], [e[0] + 30, e[1] + 26], [e[0] - 30, e[1] + 26]], 5), NAVY, 7);
    const f: P2 = [w[0] + side * 18, w[1] + 72];
    plate(p, smooth([[f[0] - 56, f[1] - 40], [f[0] + 56, f[1] - 40], [f[0] + 62, f[1] + 30], [f[0] + 30, f[1] + 60], [f[0] - 34, f[1] + 60], [f[0] - 62, f[1] + 26]], 5), NAVY, 9);
    for (let k = 0; k < 4; k++) p.stroke([[f[0] - 40 + k * 27, f[1] - 4], [f[0] - 40 + k * 27, f[1] + 34]], 5);
    plate(p, smooth([[f[0] - side * 70, f[1] - 30], [f[0] - side * 30, f[1] - 30], [f[0] - side * 30, f[1] + 20], [f[0] - side * 64, f[1] + 10]], 4), NAVY, 7, 0.2);
    glow(g, f[0], f[1] + 10, 210, "rgba(80,220,255,.5)"); glow(g, f[0], f[1] + 10, 70, "rgba(220,255,255,.55)");
    for (let k = 0; k < 5; k++) { const a = rnd() * Math.PI * 2, r = 110 + 70 * rnd(); zap(g, [f[0], f[1] + 10], [f[0] + r * Math.cos(a), f[1] + 10 + r * Math.sin(a)], 34, 3); }
  }
  // big angular pauldrons, silver with navy trim
  const pad: P2[] = smooth([[250, 640], [300, 560], [400, 545], [452, 600], [420, 680], [330, 712], [262, 700]], 7);
  plate(p, pad, SILVER, 10); plate(p, mirror(pad), SILVER, 10, 0.25);
  seam(g, [[290, 650], [350, 600], [430, 600]], 3); seam(g, [[790, 650], [730, 600], [650, 600]], 3);
  // neck + helmet: smooth crown with a crest ridge, one V visor band, cheek vents
  plate(p, smooth([[490, 520], [590, 520], [600, 600], [480, 600]], 4), "#1e2a52", 8, 0);
  const helm = smooth([[540, 318], [612, 345], [652, 420], [650, 480], [622, 540], [580, 574], [540, 584], [500, 574], [458, 540], [430, 480], [428, 420], [468, 345]], 8);
  plate(p, helm, SILVER, 11, 0.45);
  plate(p, smooth([[540, 312], [560, 330], [556, 430], [540, 446], [524, 430], [520, 330]], 5), NAVY, 6, 0.25);
  const jaw = smooth([[452, 500], [500, 512], [540, 530], [580, 512], [628, 500], [606, 548], [540, 584], [474, 548]], 6);
  plate(p, jaw, NAVY, 8, 0.2);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) p.stroke([[540 + sx * (50 + k * 14), 540 + k * 4], [540 + sx * (56 + k * 14), 556 + k * 4]], 4);
  const visor: P2[] = [[440, 440], [540, 478], [640, 440], [632, 470], [540, 508], [448, 470]];
  p.poly(visor, "#0f2c3c", 7);
  p.clip(visor, () => { g.save(); g.fillStyle = GLOW; g.globalAlpha = 0.9; g.fillRect(430, 446, 220, 34); g.restore(); });
  seam(g, [[452, 455], [540, 490], [628, 455]], 6); glow(g, 540, 470, 160, "rgba(95,243,255,.45)");
  // electric arcs along the armour
  zap(g, [400, 700], [372, 820], 26, 3); zap(g, [690, 690], [712, 810], 26, 3); zap(g, [450, 1100], [420, 1280], 30, 3); zap(g, [640, 1110], [672, 1290], 30, 3);
  // firelight: warm rim on the right edge and from below; cool storm light from above
  g.save(); g.globalCompositeOperation = "source-atop";
  const rim = g.createLinearGradient(560, 0, 1060, 0); rim.addColorStop(0, "rgba(255,130,50,0)"); rim.addColorStop(1, "rgba(255,130,50,.2)");
  g.fillStyle = rim; g.fillRect(0, 0, HERO_W, HERO_H);
  const up = g.createLinearGradient(0, 1150, 0, 1800); up.addColorStop(0, "rgba(255,120,40,0)"); up.addColorStop(1, "rgba(255,120,40,.12)");
  g.fillStyle = up; g.fillRect(0, 0, HERO_W, HERO_H);
  const top = g.createLinearGradient(0, 310, 0, 650); top.addColorStop(0, "rgba(150,200,255,.22)"); top.addColorStop(1, "rgba(150,200,255,0)");
  g.fillStyle = top; g.fillRect(0, 0, HERO_W, HERO_H); g.restore();
};

export const HeroCard: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("hero card"));
  useEffect(() => {
    seed = 7;
    const g = ref.current!.getContext("2d")!, p = new Pen(g);
    const sky = g.createLinearGradient(0, 0, 0, HERO_H); sky.addColorStop(0, "#161d33"); sky.addColorStop(0.55, "#33476b"); sky.addColorStop(1, "#6f7f9e");
    g.fillStyle = sky; g.fillRect(0, 0, HERO_W, HERO_H);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * HERO_W, y = rnd() * 1300, r = 90 + rnd() * 160;
      g.globalAlpha = 0.35; p.poly(ellP(x, y, r, r * 0.45), rnd() < 0.5 ? "#222c48" : "#44577c", 0); g.globalAlpha = 1;
    }
    glow(g, 540, 700, 700, "rgba(80,170,255,.25)"); // storm light behind the hero
    zap(g, [150, 0], [80, 520], 120, 6); zap(g, [940, 40], [1020, 560], 110, 6); zap(g, [720, 0], [800, 240], 80, 4);
    for (let i = 0; i < 9; i++) rock(p, rnd() * HERO_W, 120 + rnd() * 900, 10 + rnd() * 22);
    fireSwirl(g);
    plate(p, [[-20, 1760], [210, 1720], [420, 1755], [700, 1740], [900, 1715], [1100, 1760], [1100, 1940], [-20, 1940]], "#4a4360", 12, 0);
    plate(p, [[-20, 1600], [120, 1560], [200, 1640], [150, 1940], [-20, 1940]], "#3c3550", 10, 0);
    plate(p, [[1100, 1580], [960, 1610], [900, 1700], [960, 1940], [1100, 1940]], "#3c3550", 10, 0);
    const off = document.createElement("canvas"); off.width = HERO_W; off.height = HERO_H;
    drawHero(off.getContext("2d")!);
    g.save(); g.globalAlpha = 0.5; g.filter = "blur(12px) brightness(0.2)"; g.drawImage(off, 16, 24); g.restore(); // soft drop shadow
    g.drawImage(off, 0, 0);
    for (let i = 0; i < 70; i++) { const x = rnd() * HERO_W, y = 300 + rnd() * 1600, r = 2 + rnd() * 5; glow(g, x, y, r * 4, "rgba(255,150,60,.8)"); }
    for (let i = 0; i < 6; i++) rock(p, rnd() * HERO_W, 1250 + rnd() * 550, 14 + rnd() * 26);
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#161d33" }}><canvas ref={ref} width={HERO_W} height={HERO_H} /></AbsoluteFill>;
};
