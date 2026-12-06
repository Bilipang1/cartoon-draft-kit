// The sniper short's whole place as one three.js scene, a storybook winter front:
//  - rolling snow terrain (flat pads where the cards stand), a field that dips away from the Finnish line and climbs to
//    the Red camp's rise, wooded ridges all round, a frozen lake east of the camp;
//  - the Finnish line: log parapet, trench with log revetments, sandbags, crates, skis, the sergeant's foxhole lip,
//    the dugout (stovepipe smoke, lantern), a brazier with a kettle, a rear camp with a fire among the trees;
//  - the Red camp: campfire (flame cards, embers, glow), khaki tents, the Soviet banner, crates, a rifle stack;
//  - the hook bank, the hunt hides, the farm (hay, sled, pitchfork, lit windows);
//  - storybook pines (drooping snowy tiers), birches, a dead tree, rocks, stumps, bushes, drifts, wire;
//  - per-shot foreground props near the lens, falling snow + moon + warm lights at night.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, house, Kit, Ray, setSight, blocksSight } from "./build";
import { rep, ctex, cloudHD, rng, planks } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset, LightName } from "./lights";
import { TONE, CHAR, untone, WARM_N } from "./shade";
import { NOINK } from "./ink";
import { buildRooms } from "./rooms";
import { Pool, Actor, Fx, stage, WIDE } from "./cast";
import {
  FPS, SHOTS, camAt, V3, ShotDef, BUL_M, BUL_D, BRANCH, BRANCH_HIT, FROZEN, HIDE, FARM, DOOR, FARM_SIMO, PATROL, OFFICER, SN_X, SN_Z0, SN_Z1,
  sunElAt, takeOf, RIFLE_TIP, smooth, clamp01, PINE_HIDE, SARGE_P, HUDDLE, LANTERN, DUGOUT, FIRE, TENTS, BANNER, HOOK_BANK_Z, HOOK_RED, HUNT_B,
  GAG_SIMO, GAG_SARGE, HUNT_LAKE, HUNT_RIDGE, OFFICE, DUGOUT_IN,
} from "./story";

export const loadKit = () => Promise.resolve({} as Kit); // no Kenney props in the snow: every tree is our own

// ---------------- terrain ----------------
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** flat pads (y = 0) where the cards stand: x0, x1, z0, z1, fade distance */
const PADS: [number, number, number, number, number][] = [
  [-8.5, 7.5, -3.2, 2.6, 2.5],                  // the Finnish line and its trench
  [HIDE[0] - 3, HIDE[0] + 3, -3, 4, 2.5],      // the hook's hide
  [7, 13.5, 18.5, 28, 2.5],                     // the hook bank
  [-15, 14, 41, 63, 4],                         // the Red camp and the snipers' crawl
  ...[HUNT_B, HUNT_LAKE, HUNT_RIDGE].map((h) => [h[0] - 3, h[0] + 3, h[2] - 2.2, h[2] + 3.5, 2] as [number, number, number, number, number]),
  ...[OFFICE, DUGOUT_IN].map((h) => [h[0] - 12, h[0] + 12, h[2] - 12, h[2] + 12, 6] as [number, number, number, number, number]),
  [FARM[0] - 14, FARM[0] + 14, FARM[2] - 12, FARM[2] + 16, 6],
];
const LAKES = [{ x: 28, z: 40, rx: 12, rz: 8, y: -0.42 }, { x: HUNT_LAKE[0], z: HUNT_LAKE[2] - 15, rx: 17, rz: 12, y: -0.42 }];
const LAKE = LAKES[0];
const lakeE = (x: number, z: number) => Math.min(...LAKES.map((l) => ((x - l.x) / l.rx) ** 2 + ((z - l.z) / l.rz) ** 2));
export const groundY = (x: number, z: number) => {
  let m = 1, m2 = 1; // m2: every pad but the Finnish line's (the berm behind the trench rises inside that one)
  PADS.forEach(([x0, x1, z0, z1, fd], i) => { const k = sstep(0, fd, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))); m = Math.min(m, k); if (i) m2 = Math.min(m2, k); });
  const roll = 0.34 * Math.sin(x * 0.23 + z * 0.11 + 0.4) * Math.cos(z * 0.19 - x * 0.07) + 0.17 * Math.sin(x * 0.53 + 1.3) * Math.sin(z * 0.47 + 0.7);
  const valley = -1.1 * sstep(2.5, 11, z) * (1 - sstep(30, 41, z)) * (1 - sstep(5, 9, x)) * sstep(-34, -22, x);
  const rise = 2.6 * sstep(63, 84, z) * (1 - sstep(115, 150, z));
  const rd = Math.hypot(x, z - 40), ra = Math.atan2(z - 40, x);
  const ridge = (20 + 13 * Math.sin(ra * 3 + 1) + 7 * Math.sin(ra * 7 + 2)) * sstep(140, 300, rd);
  const rear = (0.75 * sstep(-3.15, -4.6, z) + 0.9 * sstep(-6, -16, z)) * sstep(-26, -18, x) * (1 - sstep(16, 24, x)) * m2; // the berm behind the trench, then the rear woods climbing
  // the hunt ridge: granite top, the land falls away north into a moonlit valley; far shore hills over the hunt lake
  const vRidge = -16 * sstep(HUNT_RIDGE[2] - 3, HUNT_RIDGE[2] - 24, z) * (1 - sstep(10, 20, Math.abs(x - HUNT_RIDGE[0])));
  const shore = 4 * sstep(16, 0, Math.hypot((x - HUNT_LAKE[0]) * 0.6, z - (HUNT_LAKE[2] - 46))) + 2.5 * Math.sin(x * 0.11) * sstep(16, 4, Math.abs(z - (HUNT_LAKE[2] - 36))) * (1 - sstep(25, 40, Math.abs(x - HUNT_LAKE[0])));
  let h = m * (roll + valley + rise + ridge + vRidge + shore) + rear;
  const e = lakeE(x, z);
  if (e < 1.0) h = h + (-0.75 - h) * (1 - sstep(0.8, 1.0, e));
  return h;
};

// ---------------- painted textures ----------------
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
const glowTex = () => ctex("warmGlow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.15, "rgba(255,255,255,.55)"); gr.addColorStop(0.45, "rgba(255,255,255,.14)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const flakeTex = () => ctex("flake", 32, 32, (g) => {
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
});
const moonTex = () => ctex("moon", 256, 256, (g, r) => {
  g.fillStyle = "#f4f1e4"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(170,175,200,.35)"; g.beginPath(); g.arc(70 + r() * 120, 70 + r() * 120, 8 + r() * 22, 0, 7); g.fill(); }
  g.strokeStyle = "#1c1830"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke();
});
const flameTex = () => ctex("flame", 128, 256, (g) => {
  const lay = (w: number, h: number, c: string) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(64, 252 - h);
    g.bezierCurveTo(64 + w * 0.25, 252 - h * 0.62, 64 + w, 252 - h * 0.38, 64 + w * 0.8, 232);
    g.bezierCurveTo(64 + w * 0.6, 256, 64 - w * 0.6, 256, 64 - w * 0.8, 232);
    g.bezierCurveTo(64 - w, 252 - h * 0.38, 64 - w * 0.25, 252 - h * 0.62, 64, 252 - h); g.fill();
  };
  lay(60, 244, "#ff4a17"); lay(46, 186, "#ff9a1f"); lay(28, 116, "#ffe98a");
});
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#c9c7cf"], [150, 120, 70, "#dcdae1"], [170, 165, 55, "#c9c7cf"], [120, 100, 50, "#e6e4ea"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});
/** wind-packed snow: soft blue hollows, wind ripples, sparkle; seams painted in as tints, never lines */
const snowTex = () => ctex("snowField2", 1024, 1024, (g, r) => {
  g.fillStyle = "#e6ecf5"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 40 + r() * 160, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = r() < 0.55 ? "176,192,224" : "250,252,255";
    gr.addColorStop(0, `rgba(${c},.6)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = `rgba(150,170,210,${0.25 + r() * 0.3})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x - 90, y); g.quadraticCurveTo(x, y - 20, x + 100, y + 6); g.stroke(); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 80, y - 4); g.quadraticCurveTo(x, y - 24, x + 90, y + 2); g.stroke(); }
  for (let i = 0; i < 140; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(x, y, 1.2 + r() * 2.2, 0, 7); g.fill(); }
});
const barkTex = () => ctex("pineBark", 128, 256, (g, r) => {
  g.fillStyle = "#6b4a34"; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(60,40,28,.6)" : "rgba(150,110,80,.5)"; g.fillRect(r() * 128, r() * 256, 6 + r() * 14, 16 + r() * 40); }
});
const logTex = () => ctex("logBark", 256, 128, (g, r) => {
  g.fillStyle = "#7a5638"; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 50; i++) { g.fillStyle = r() < 0.5 ? "rgba(52,34,22,.55)" : "rgba(160,120,84,.45)"; g.fillRect(r() * 256, r() * 128, 20 + r() * 50, 3 + r() * 6); }
});
const birchTex = () => ctex("birchBark", 128, 512, (g, r) => {
  g.fillStyle = "#efebe2"; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(30,26,30,.85)"; g.fillRect(r() * 128, r() * 512, 8 + r() * 26, 2 + r() * 4); }
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(40,34,38,.75)"; g.beginPath(); g.ellipse(r() * 128, r() * 512, 10 + r() * 16, 5 + r() * 8, 0, 0, 7); g.fill(); }
});
const crateTex = () => ctex("ammoCrate", 256, 256, (g, r) => {
  g.fillStyle = "#7f6a3c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) { g.fillStyle = ["#86703f", "#7a6539", "#8c7645", "#776236"][i]; g.fillRect(0, i * 64 + 3, 256, 58); for (let k = 0; k < 4; k++) { g.strokeStyle = "rgba(60,45,25,.3)"; g.lineWidth = 1.5; const y = i * 64 + 10 + r() * 44; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(90, y + 4, 170, y - 4, 256, y); g.stroke(); } }
  g.fillStyle = "#3a2c18"; for (let i = 0; i <= 4; i++) g.fillRect(0, i * 64 - 2, 256, 5);
  g.fillStyle = "#5b4a28"; g.fillRect(0, 0, 22, 256); g.fillRect(234, 0, 22, 256);
  g.strokeStyle = "#2c2112"; g.lineWidth = 5; g.strokeRect(2, 2, 252, 252);
  g.fillStyle = "rgba(30,26,20,.85)"; g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.fillText("7,62", 128, 146);
});
const tentTex = () => ctex("tentCanvas", 256, 256, (g, r) => {
  g.fillStyle = "#8b8659"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, rad = 20 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() < 0.5 ? "rgba(60,58,34,.25)" : "rgba(190,184,140,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.fillStyle = "rgba(50,48,28,.55)"; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 3, 256);
  g.fillStyle = "rgba(255,250,220,.18)"; for (let x = 4; x < 256; x += 64) g.fillRect(x, 0, 2, 256);
});
const hayTex = () => ctex("hay", 256, 256, (g, r) => {
  g.fillStyle = "#d7b45c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { g.strokeStyle = r() < 0.5 ? "rgba(150,110,40,.5)" : "rgba(255,236,160,.6)"; g.lineWidth = 1.5; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 * (r() - 0.5), y + 8 * (r() - 0.5)); g.stroke(); }
});
const iceTex = () => ctex("ice", 512, 512, (g, r) => {
  g.fillStyle = "#b9d8ea"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() < 0.5 ? "rgba(120,170,205,.5)" : "rgba(240,250,255,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2;
  for (let i = 0; i < 18; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(r() * 512, r() * 512, 60 + r() * 120, 3); }
});
const trampleTex = () => ctex("trample", 512, 512, (g, r) => {
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, rad = 18 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(118,134,176,.42)"); gr.addColorStop(1, "rgba(118,134,176,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let i = 0; i < 140; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.3; g.fillStyle = "rgba(80,96,146,.55)"; g.beginPath(); g.ellipse(x, y, 5, 11, a, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(x + 2, y - 3, 3, 7, a, 0, 7); g.fill(); }
});
const pathTex = () => ctex("bootPath", 128, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "rgba(120,136,180,0)"); gr.addColorStop(0.3, "rgba(120,136,180,.35)"); gr.addColorStop(0.7, "rgba(120,136,180,.35)"); gr.addColorStop(1, "rgba(120,136,180,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
  for (let y = 10; y < 512; y += 30) for (const s of [-1, 1]) { const x = 64 + s * 14 + (r() - 0.5) * 8, yy = y + (s > 0 ? 15 : 0); g.fillStyle = "rgba(76,92,142,.65)"; g.beginPath(); g.ellipse(x, yy, 6, 11, 0, 0, 7); g.fill(); }
});
/** Soviet flag of the period: red field, gold hammer and sickle under a gold-edged star in the hoist corner */
const sovietTex = () => ctex("sovietFlag", 384, 256, (g) => {
  g.fillStyle = "#c8161d"; g.fillRect(0, 0, 384, 256);
  g.fillStyle = "rgba(90,0,0,.18)"; for (let x = 0; x < 384; x += 48) g.fillRect(x, 0, 18, 256);
  g.strokeStyle = "#f6c632"; g.fillStyle = "#f6c632";
  const st = (cx: number, cy: number, R: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * 0.42 : R; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } g.closePath(); g.lineWidth = 4; g.stroke(); };
  st(80, 34, 18);
  g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.arc(80, 92, 30, -2.4, 1.6); g.stroke();                 // sickle blade
  g.beginPath(); g.moveTo(62, 116); g.lineTo(52, 128); g.stroke();                                               // its grip
  g.save(); g.translate(80, 96); g.rotate(-0.8); g.fillRect(-5, -6, 10, 50); g.fillRect(-18, -16, 36, 14); g.restore(); // hammer
});
const windowTex = () => ctex("litWindow", 128, 192, (g) => {
  const gr = g.createRadialGradient(64, 110, 10, 64, 100, 110); gr.addColorStop(0, "#fff2b8"); gr.addColorStop(1, "#ffa547");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
  g.fillStyle = "#5a3a26"; g.fillRect(60, 0, 8, 192); g.fillRect(0, 84, 128, 8);
  g.strokeStyle = "#3b2618"; g.lineWidth = 10; g.strokeRect(0, 0, 128, 192);
});

// ---------------- geometry pieces ----------------
const U = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),          // y-axis, height 1, centred
  logX: new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2), // along x
  sph: new THREE.SphereGeometry(1, 16, 10),
  hemi: new THREE.SphereGeometry(1, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2),
  box: new THREE.BoxGeometry(1, 1, 1),
  cone: new THREE.ConeGeometry(1, 1, 12),
  rock: (() => { // a lumpy smooth boulder (faceted solids read as gems)
    let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 2);
    g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g, 1e-4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 3.1 + y * 2.3) + 0.09 * Math.sin(z * 4.7 - x * 1.9) - (y < -0.3 ? 0.3 * (-0.3 - y) : 0); p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); return g;
  })(),
};
const MX = (x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), V(sx, sy, sz));

/** lathe with a per-vertex wobble, welded so the seam shades smooth */
const lathe = (pts: [number, number][], segs: number, wob: (th: number, r: number) => [number, number]) => {
  let g: THREE.BufferGeometry = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs);
  g.deleteAttribute("normal"); g.deleteAttribute("uv");
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z);
    if (r < 1e-3) continue;
    const [k, dy] = wob(Math.atan2(z, x), r);
    p.setXYZ(i, x * k, y + dy, z * k);
  }
  g.computeVertexNormals();
  return g;
};
const mergeAll = (list: THREE.BufferGeometry[]) => {
  const b = new Batch(), m = new THREE.MeshBasicMaterial(), o = new THREE.Group();
  for (const g of list) b.add(g, m);
  b.build(o);
  return (o.children[0] as THREE.Mesh).geometry;
};
/** a storybook pine of unit height: n drooping, scalloped tiers, each with a lumpy snow cap; trunk below */
const pineGeo = (n: number, segs: number, ph: number, slim = 1) => {
  const needles: THREE.BufferGeometry[] = [], snow: THREE.BufferGeometry[] = [], step = 0.8 / n;
  for (let k = 0; k < n; k++) {
    const y = 0.13 + k * step, h = step * 2.3 * (1 - (0.25 * k) / n), r = slim * (0.19 * (1 - k / (n + 0.8)) + 0.03);
    const sc = 6 + (k % 2), pk = ph + k * 1.9;
    needles.push(lathe([[0.03, y + 0.24 * h], [r, y], [0.62 * r, y + 0.27 * h], [0.3 * r, y + 0.6 * h], [0.0005, y + h]], segs, (th, rr) => {
      const s = Math.sin(sc * th + pk), on = rr > 0.5 * r ? 1 : 0;
      return [1 + 0.12 * s * on, -0.06 * h * (0.5 + 0.5 * s) * on];
    }));
    snow.push(lathe([[0.82 * r, y + 0.05 * h], [0.52 * r, y + 0.31 * h], [0.25 * r, y + 0.63 * h], [0.0005, y + h + 0.004]], segs, (th, rr) => {
      const s = Math.sin(sc * th + pk + 0.5), on = rr > 0.45 * r ? 1 : 0;
      return [1 + 0.1 * s * on, -0.05 * h * (0.5 + 0.5 * s) * on];
    }));
  }
  return { needles: mergeAll(needles), snow: mergeAll(snow), trunk: new THREE.CylinderGeometry(0.011, 0.028, 0.3, 7).translate(0, 0.15, 0) };
};
const PINES = { near: [pineGeo(6, 11, 0.3), pineGeo(7, 11, 1.7, 0.9), pineGeo(5, 11, 2.9, 1.08)], far: [pineGeo(4, 7, 0.8), pineGeo(5, 7, 2.2, 0.9)] };

const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a; f < s.b; f += 3) {
    const c = camAt(s.id, f), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.7, 0], [0.7, 0], [0, 0.6], [0, -0.6], [-0.7, -0.6], [0.7, -0.6]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

/** card footprints nothing may be built on (x, z, radius) */
const KEEP: [number, number, number][] = [
  [SARGE_P[0], SARGE_P[2], 0.75], ...HUDDLE.map((h) => [h[0], h[2], 0.65] as [number, number, number]),
  [GAG_SIMO[0], GAG_SIMO[2], 0.5], [GAG_SARGE[0], GAG_SARGE[2], 0.5], [LANTERN[0], LANTERN[2], 0.45],
  ...PATROL.map((p) => [p[0], p[2], 0.6] as [number, number, number]), [OFFICER[0], OFFICER[2], 0.6], [FIRE[0], FIRE[2], 1.0],
  ...SN_X.flatMap((x) => [SN_Z1, SN_Z1 + 1, SN_Z0, SN_Z0 + 1.2].map((z) => [x, z, 0.75] as [number, number, number])),
  ...HOOK_RED.map((p) => [p[0], p[2], 0.5] as [number, number, number]), [FARM_SIMO[0], FARM_SIMO[2], 0.7], [DOOR[0], DOOR[2] + 0.6, 1.0],
];
const keepClear = (x: number, z: number) =>
  KEEP.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r) ||
  (Math.abs(x) < 0.8 && z > -2.3 && z < 1.7) ||                                   // Simo (prone) and the snow in front of him
  (Math.abs(x - HIDE[0]) < 0.8 && z > HIDE[2] - 2.2 && z < HIDE[2] + 0.8) ||
  [HUNT_B, HUNT_LAKE, HUNT_RIDGE].some((h) => Math.abs(x - h[0]) < 0.8 && z > h[2] - 2.2 && z < h[2] + 0.8);

type Warm = { p: V3; r: number; c: V3; kind: "lamp" | "fire"; glow: number };
type Flame = { m: THREE.Mesh; x: number; y: number; z: number; w: number; h: number; k: number; kind: "lamp" | "fire" };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private wides: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private moon: THREE.Sprite; private moonHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private stars: THREE.Points;
  private branch = new THREE.Group(); private branchSnow = new THREE.Group(); private burial!: THREE.Mesh; private bAng0 = 0; private moonShaft!: THREE.Mesh;
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; base: V3; k: number; s: number }[] = [];
  private forest = new THREE.Group();
  private warm: Warm[] = []; private glows: { s: THREE.Sprite; w: Warm }[] = []; private flames: Flame[] = [];
  private lampGlass: THREE.MeshBasicMaterial; private embers: { pts: THREE.Points; at: V3; n: number }[] = [];
  private flag!: THREE.Mesh; private flagBase!: Float32Array;
  private snow: THREE.Points; private snowSeed: Float32Array;
  private fg: { g: THREE.Group; id: number }[] = [];
  private set = new THREE.Group(); private shafts: THREE.Mesh[] = [];
  private moonCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const sprite = (map: THREE.Texture, add: boolean) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, fog: false, depthWrite: false, transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
      s.frustumCulled = false; s.layers.set(NOINK); R.add(s); return s;
    };
    this.sunDisc = sprite(discTex(), false); (this.sunDisc.material as THREE.SpriteMaterial).color.setRGB(6.0, 4.4, 2.4);
    this.sunHalo = sprite(haloTex(), true);
    this.moon = sprite(moonTex(), false); (this.moon.material as THREE.SpriteMaterial).color.setRGB(2.1, 2.2, 2.5);
    this.moonHalo = sprite(haloTex(), true); (this.moonHalo.material as THREE.SpriteMaterial).color.setRGB(0.35, 0.45, 0.8);
    this.sunDisc.renderOrder = this.moon.renderOrder = -0.5; this.sunHalo.renderOrder = this.moonHalo.renderOrder = 5;
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    const cm = (l: LightName) => [0, 1, 2, 3].map((k) => cloudHD(k, LOOK[l].cloud));
    this.cloudMaps = { day: cm("day"), golden: cm("golden"), night: cm("night"), room: cm("room") };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    { // stars (night): a fixed dome around the lens, two sizes
      const r = rng(7), pts: number[] = [];
      for (let i = 0; i < 1400; i++) { const a = r() * Math.PI * 2, e = 0.08 + Math.asin(r()) * 0.95; pts.push(Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(1.6, 1.7, 2.0), size: 2.6, sizeAttenuation: false, fog: false, depthWrite: false, map: flakeTex(), transparent: true }));
      this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    }

    setSight(sightLines());
    const r = rng(31);
    const gy = groundY;

    // ---------------- materials ----------------
    const M = {
      snow: lam("snowGround", () => ({ map: rep(snowTex(), 110, 110) })),
      drift: lam("drift", () => ({ color: "#eaf0f8" })), cap: lam("pineCap", () => ({ color: "#f3f7fc" })),
      bark: lam("pineBark", () => ({ map: barkTex() })), log: lam("logBark", () => ({ map: logTex() })),
      green: [lam("pineA2", () => ({ color: "#2c6a4b" })), lam("pineB2", () => ({ color: "#3a7a50" })), lam("pineC2", () => ({ color: "#255c47" }))],
      frost: lam("pineFrost2", () => ({ color: "#c3d9e6" })), birch: lam("birch", () => ({ map: birchTex() })),
      twig: lam("twig", () => ({ color: "#5a4334" })), dead: lam("deadwood", () => ({ color: "#4f3e33" })),
      rock: lam("rock", () => ({ color: "#7b8396" })), grass: lam("dryGrass", () => ({ color: "#bf9d58" })),
      bag: lam("sandbag", () => ({ color: "#b49a6a" })), crate: lam("crate", () => ({ map: crateTex() })),
      iron: lam("iron", () => ({ color: "#34343c" })), enamel: lam("enamel", () => ({ color: "#4f74a6" })),
      tent: lam("tentCanvas", () => ({ map: tentTex(), side: THREE.DoubleSide })), finnTent: lam("finnTent", () => ({ color: "#ddd7c6" })),
      plank: lam("planks", () => ({ map: planks() })), door: lam("doorDark", () => ({ color: "#5b3b26" })),
      hay: lam("hay", () => ({ map: hayTex() })), ice: lam("ice", () => ({ map: rep(iceTex(), 3, 2) })),
      ski: lam("ski", () => ({ color: "#b07a48" })), stock: lam("rifleStock", () => ({ color: "#8a5530" })), rope: lam("rope", () => ({ color: "#cdbf98" })),
      bush: lam("bushGreen", () => ({ color: "#3f6e4a" })), pole: lam("pole", () => ({ color: "#6e4f36" })),
    };
    this.lampGlass = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.5, 0.9), fog: false });

    // ---------------- terrain ----------------
    {
      const g = new THREE.PlaneGeometry(1000, 1000, 400, 400).rotateX(-Math.PI / 2).translate(0, 0, 40);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i)));
      g.computeVertexNormals();
      const ground = new THREE.Mesh(g, M.snow); ground.receiveShadow = true; ground.castShadow = false; ground.matrixAutoUpdate = false;
      R.add(ground);
      // the frozen lake
      for (const l of LAKES) {
        const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2).scale(l.rx * 0.985, 1, l.rz * 0.985), M.ice);
        lake.position.set(l.x, l.y, l.z); lake.receiveShadow = true; R.add(lake);
      }
    }
    const b = new Batch();
    const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => b.add(geo, mat, MX(x, y, z, ry, rx, rz, sx, sy, sz));
    const mound = (x: number, z: number, rx: number, h: number, rz: number, ry = 0, mat: THREE.Material = M.drift) => put(U.hemi, mat, x, gy(x, z) - 0.04, z, ry, 0, 0, rx, h, rz);
    const capOn = (x: number, y: number, z: number, rx: number, rz: number, ry = 0, h = 0.07) => put(U.hemi, M.cap, x, y - 0.01, z, ry, 0, 0, rx, h, rz);
    const log = (x: number, y: number, z: number, len: number, rad: number, ry = 0, rz = 0) => put(U.logX, M.log, x, y, z, ry, 0, rz, len, rad, rad);
    const sandbag = (x: number, y: number, z: number, ry: number) => put(U.sph, M.bag, x, y, z, ry, 0, 0, 0.27, 0.1, 0.16);
    const crate = (x: number, y: number, z: number, w: number, h: number, d: number, ry = 0, snow = true) => {
      put(U.box, M.crate, x, y + h / 2, z, ry, 0, 0, w, h, d);
      if (snow) capOn(x, y + h, z, w * 0.45, d * 0.42, ry, 0.05);
    };
    const rock = (x: number, z: number, s: number, ry: number) => { const y = gy(x, z); put(U.rock, M.rock, x, y + 0.2 * s, z, ry, 0.3, 0.2, s, 0.62 * s, 0.85 * s); capOn(x, y + 0.55 * s, z, 0.6 * s, 0.5 * s, ry, 0.14 * s); };
    const stump = (x: number, z: number, s: number) => { const y = gy(x, z); put(U.cyl, M.bark, x, y + 0.2 * s, z, 0, 0, 0, 0.22 * s, 0.45 * s, 0.22 * s); put(U.cyl, M.cap, x, y + 0.44 * s, z, 0, 0, 0, 0.24 * s, 0.06 * s, 0.24 * s); capOn(x, y + 0.46 * s, z, 0.2 * s, 0.2 * s, 0, 0.06 * s); };
    const tuft = (x: number, z: number, s: number) => { const y = gy(x, z); for (let k = 0; k < 6; k++) { const a = k * 1.05 + s * 3; put(U.cone, M.grass, x + 0.07 * Math.cos(a) * s, y + 0.18 * s, z + 0.07 * Math.sin(a) * s, a, 0.25 * Math.sin(a), 0.25 * Math.cos(a), 0.025 * s, 0.4 * s, 0.025 * s); } };
    const bush = (x: number, z: number, s: number) => { const y = gy(x, z); for (const [dx, dz, k] of [[0, 0, 1], [0.3, 0.1, 0.75], [-0.28, 0.08, 0.7], [0.05, -0.25, 0.7]] as const) { put(U.sph, M.bush, x + dx * s, y + 0.22 * k * s, z + dz * s, 0, 0, 0, 0.32 * k * s, 0.3 * k * s, 0.32 * k * s); capOn(x + dx * s, y + 0.38 * k * s, z + dz * s, 0.26 * k * s, 0.26 * k * s, 0, 0.12 * k * s); } };
    const free = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => !blocksSight(x0, x1, y0, y1, z0, z1);
    const lantern = (x: number, y: number, z: number, s = 1) => {
      put(U.box, M.iron, x, y + 0.02 * s, z, 0, 0, 0, 0.17 * s, 0.04 * s, 0.17 * s);
      put(U.box, this.lampGlass, x, y + 0.14 * s, z, 0, 0, 0, 0.12 * s, 0.2 * s, 0.12 * s);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(U.box, M.iron, x + dx * 0.065 * s, y + 0.14 * s, z + dz * 0.065 * s, 0, 0, 0, 0.018 * s, 0.22 * s, 0.018 * s);
      put(U.cone, M.iron, x, y + 0.29 * s, z, Math.PI / 4, 0, 0, 0.12 * s, 0.1 * s, 0.12 * s);
      b.add(new THREE.TorusGeometry(0.06 * s, 0.008 * s, 6, 14, Math.PI), M.iron, MX(x, y + 0.34 * s, z));
    };
    const glow = (w: Warm) => { this.warm.push(w); };
    const flames = (x: number, y: number, z: number, n: number, w: number, h: number, kind: "lamp" | "fire") => {
      const mat = new THREE.MeshBasicMaterial({ map: flameTex(), transparent: true, alphaTest: 0.35, depthWrite: false, fog: false, color: new THREE.Color(2.3, 2.0, 1.7), side: THREE.DoubleSide });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, rr = n > 1 ? 0.13 * w : 0;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), mat); m.layers.set(NOINK); m.renderOrder = 3;
        R.add(m); this.flames.push({ m, x: x + rr * Math.cos(a), y, z: z + rr * Math.sin(a), w: w * (i === 0 ? 1 : 0.7), h: h * (i === 0 ? 1 : 0.62 + 0.1 * (i % 3)), k: i, kind });
      }
    };
    const embers = (at: V3, n: number) => {
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: flakeTex(), color: new THREE.Color(4, 1.8, 0.5), size: 0.045, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      pts.layers.set(NOINK); pts.frustumCulled = false; R.add(pts); this.embers.push({ pts, at, n });
    };
    const addSmoke = (base: V3, n: number, s: number) => {
      const smokeT = smokeTex();
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.layers.set(NOINK);
        this.smoke.push({ m, mat, base, k: k / n, s }); R.add(m);
      }
    };
    const fireRing = (x: number, z: number, s: number) => {
      const y = gy(x, z);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; put(U.rock, M.rock, x + 0.6 * s * Math.cos(a), y + 0.06 * s, z + 0.6 * s * Math.sin(a), a, 0.4, 0, 0.13 * s, 0.1 * s, 0.11 * s); }
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; put(U.cyl, M.log, x + 0.16 * s * Math.cos(a), y + 0.18 * s, z + 0.16 * s * Math.sin(a), -a, 0, 0.75, 0.05 * s, 0.6 * s, 0.05 * s); }
      put(U.cyl, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.9, 0.2), fog: false }), x, y + 0.03, z, 0, 0, 0, 0.32 * s, 0.05, 0.32 * s);
    };

    // ================= the Finnish line =================
    // parapet: two logs on stakes with a snow cap, a snow berm in front; split in pieces so a blocking piece just goes
    for (const [x0, x1] of [[1.2, 6.2], [-7.2, -2.0]] as const) {
      for (let x = x0; x < x1 - 0.3; x += 1.25) {
        const xa = x, xb = Math.min(x1, x + 1.3), xc = (xa + xb) / 2, len = xb - xa + 0.25, z = 0.42 + 0.05 * Math.sin(x * 2.1);
        if (!free(xa, xb, 0, 0.55, z - 0.25, z + 0.25)) continue;
        log(xc, 0.11, z, len, 0.11, 0.04 * Math.sin(x * 3)); log(xc + 0.08, 0.31, z - 0.02, len * 0.95, 0.105, -0.03 * Math.sin(x * 5));
        put(U.cyl, M.pole, xa, 0.27, z + 0.14, 0, 0.1, 0, 0.035, 0.6, 0.035); put(U.cyl, M.pole, xa, 0.27, z - 0.15, 0, -0.1, 0, 0.035, 0.6, 0.035);
        capOn(xc + 0.05, 0.4, z - 0.02, len * 0.52, 0.17, 0, 0.09);
        mound(xc, z + 0.45, len * 0.6, 0.33, 0.42);
      }
    }
    // sandbag ends
    for (const [x, ry] of [[1.05, 0.2], [-1.95, -0.2], [6.3, 0.1], [-7.35, -0.1]] as const) {
      if (!free(x - 0.4, x + 0.4, 0, 0.45, 0.1, 0.8)) continue;
      for (let row = 0; row < 3; row++) for (let k = 0; k < 3 - row; k++) sandbag(x + (k - (2 - row) / 2) * 0.3, 0.09 + row * 0.17, 0.45, ry + k * 0.1);
      capOn(x, 0.55, 0.45, 0.22, 0.14);
    }
    // the trench: rear log revetment (with stakes) against the berm, the front revetment behind the parapet, trampled floor
    for (let x = -7.2; x < 6.2; x += 1.6) {
      const xb = Math.min(6.4, x + 1.65), xc = (x + xb) / 2;
      if (xc > DUGOUT[0] - 1.6 && xc < DUGOUT[0] + 1.6) continue;
      if (!free(x, xb, 0, 0.7, -3.25, -2.85)) continue;
      for (let k = 0; k < 3; k++) log(xc + 0.05 * k, 0.1 + 0.2 * k, -3.05, xb - x + 0.2, 0.1, 0.03 * Math.sin(k + x));
      put(U.cyl, M.pole, x, 0.38, -2.92, 0, -0.08, 0, 0.04, 0.8, 0.04);
      capOn(xc, 0.62, -3.2, (xb - x) * 0.55, 0.3, 0, 0.1);
    }
    for (const [x0, x1] of [[0.85, 6.0], [-7.0, -1.75]] as const) for (let x = x0; x < x1 - 0.2; x += 1.5) {
      const xb = Math.min(x1, x + 1.5), xc = (x + xb) / 2;
      if (!free(x, xb, 0, 0.45, -0.75, -0.45)) continue;
      log(xc, 0.1, -0.6, xb - x + 0.15, 0.1); log(xc, 0.29, -0.58, xb - x + 0.1, 0.095);
    }
    {
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 2.5).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: rep(trampleTex(), 4, 1), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      floor.position.set(-0.6, 0.01, -1.85); floor.receiveShadow = true; R.add(floor);
    }
    // the sergeant's foxhole lip: a lumpy snow ring that hides the cut of his sunk card
    {
      const ring = new THREE.TorusGeometry(0.5, 0.17, 10, 30).rotateX(-Math.PI / 2);
      const p = ring.attributes.position;
      for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * (0.9 + 0.25 * Math.sin(a * 5 + 1)) ); }
      ring.computeVertexNormals();
      put(ring, M.drift, SARGE_P[0], 0.09, SARGE_P[2], 0, 0, 0, 1, 0.95, 0.92);
      put(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), M.iron, SARGE_P[0], 0.015, SARGE_P[2]); // the dark pit
    }
    // the drift the two of them lie behind (low, never above the hands)
    for (let i = 0; i < 7; i++) { const x = -2.4 + i * 0.78; if (Math.abs(x) < 1.3) continue; mound(x, 0.98 + 0.12 * Math.sin(i * 1.7), 0.6, 0.26 + 0.05 * (i % 2), 0.45); }
    // small clods and a dry tuft either side of his hands (the strip in front of him stays clear)
    for (const [x, z, sz] of [[0.85, 0.35, 0.16], [1.05, 0.9, 0.22], [0.8, 1.35, 0.13], [-0.9, 0.5, 0.18], [-1.15, 1.1, 0.2], [1.3, 0.2, 0.12]] as const) mound(x, z, sz * 1.4, sz * 0.7, sz, x * 3);
    tuft(1.2, 1.25, 0.7); tuft(-1.0, 1.4, 0.6);
    // the lantern crate + lantern
    crate(LANTERN[0], 0, LANTERN[2], 0.62, 0.45, 0.42, 0.15, false);
    lantern(LANTERN[0], 0.45, LANTERN[2]);
    glow({ p: [LANTERN[0], 0.6, LANTERN[2]], r: 3.4, c: [2.6, 1.3, 0.42], kind: "lamp", glow: 0.9 });
    // ammo crates, skis and rifles against the front revetment
    for (const [x, z, ry, n] of [[4.4, -1.9, 0.3, 2], [-6.9, -2.2, -0.2, 3], [2.9, -2.6, 0.1, 1]] as const) {
      if (!free(x - 0.5, x + 0.5, 0, 0.9, z - 0.4, z + 0.4)) continue;
      for (let k = 0; k < n; k++) crate(x + (k === 2 ? 0.05 : k * 0.08), k === 2 ? 0.35 : 0, z + (k === 1 ? 0.62 : 0) - (k === 2 ? 0.25 : 0), 0.62, 0.35, 0.42, ry + k * 0.2, k === n - 1);
    }
    for (const [x, kind] of [[2.35, "ski"], [2.55, "ski"], [3.3, "rifle"], [-2.6, "rifle"], [-5.3, "ski"], [-5.12, "ski"]] as const) {
      if (!free(x - 0.2, x + 0.2, 0, 1.9, -1.15, -0.6)) continue;
      if (kind === "ski") { put(U.box, M.ski, x, 0.92, -0.88, 0, 0.21, 0.02, 0.07, 1.9, 0.02); put(U.box, M.ski, x, 1.85, -0.68, 0, -0.5, 0, 0.07, 0.14, 0.02); }
      else { put(U.box, M.stock, x, 0.42, -0.83, 0, 0.18, 0, 0.06, 0.8, 0.035); put(U.box, M.iron, x, 1.05, -0.71, 0, 0.18, 0, 0.022, 0.6, 0.022); }
    }
    // the dugout: log front with a plank door, a snow dome roof sunk into the berm, a stovepipe and a lantern by the door
    {
      const [dx, , dz] = DUGOUT, fz = dz + 1.2;
      for (let k = 0; k < 6; k++) { const y = 0.1 + k * 0.2; for (const [a, c] of [[-1.5, -0.45], [0.45, 1.5]] as const) log(dx + (a + c) / 2, y, fz, c - a + 0.15, 0.1, 0, 0); }
      log(dx, 1.2, fz + 0.02, 3.2, 0.11); log(dx, 1.4, fz + 0.01, 3.1, 0.1);
      put(U.box, M.door, dx, 0.56, fz - 0.03, 0, 0, 0, 0.88, 1.12, 0.06);
      for (const k of [-0.28, 0, 0.28]) put(U.box, M.plank, dx + k, 0.56, fz + 0.005, 0, 0, 0, 0.26, 1.08, 0.03);
      put(U.box, M.iron, dx + 0.32, 0.56, fz + 0.03, 0, 0, 0, 0.04, 0.1, 0.04);
      put(U.hemi, M.drift, dx, 1.3, dz, 0, 0, 0, 2.0, 1.0, 1.75);
      mound(dx - 1.9, dz + 0.6, 0.9, 0.9, 1.3); mound(dx + 1.9, dz + 0.6, 0.9, 0.9, 1.3);
      put(U.cyl, M.iron, dx + 0.9, 2.3, dz - 0.4, 0, 0, 0, 0.075, 1.3, 0.075); put(U.cyl, M.iron, dx + 0.9, 2.98, dz - 0.4, 0, 0, 0, 0.11, 0.08, 0.11);
      addSmoke([dx + 0.9, 3.1, dz - 0.4], 5, 0.55);
      put(U.cyl, M.pole, dx + 0.75, 0.75, fz + 0.12, 0, 0, 0, 0.04, 1.5, 0.04); put(U.box, M.pole, dx + 0.75, 1.42, fz + 0.24, 0, 0, 0, 0.04, 0.04, 0.3);
      lantern(dx + 0.75, 1.03, fz + 0.35, 0.9);
      glow({ p: [dx + 0.75, 1.15, fz + 0.35], r: 3.2, c: [2.3, 1.1, 0.36], kind: "lamp", glow: 0.8 });
      put(U.box, this.lampGlass, dx + 1.1, 0.8, fz + 0.06, 0, 0, 0, 0.3, 0.22, 0.02); // a lit gap in the logs
    }
    // the brazier and its kettle by the dugout door
    {
      const [x, z] = [DUGOUT[0] + 1.35, DUGOUT[2] + 1.65];
      put(U.cyl, M.iron, x, 0.25, z, 0, 0, 0, 0.22, 0.32, 0.22);
      for (let k = 0; k < 3; k++) { const a = k * 2.1; put(U.cyl, M.iron, x + 0.17 * Math.cos(a), 0.06, z + 0.17 * Math.sin(a), 0, 0.2 * Math.sin(a), -0.2 * Math.cos(a), 0.02, 0.14, 0.02); }
      put(U.cyl, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 1.1, 0.25), fog: false }), x, 0.42, z, 0, 0, 0, 0.19, 0.02, 0.19);
      put(U.sph, M.enamel, x, 0.53, z, 0, 0, 0, 0.13, 0.11, 0.13); put(U.cyl, M.enamel, x + 0.14, 0.56, z, 0, 0, 0.9, 0.022, 0.16, 0.022);
      put(U.sph, M.iron, x, 0.64, z, 0, 0, 0, 0.03, 0.02, 0.03);
      b.add(new THREE.TorusGeometry(0.1, 0.008, 6, 14, Math.PI), M.iron, MX(x, 0.6, z, Math.PI / 2));
      flames(x, 0.42, z, 2, 0.22, 0.3, "fire");
      glow({ p: [x, 0.55, z], r: 2.6, c: [2.4, 0.95, 0.28], kind: "fire", glow: 0.7 });
      addSmoke([x, 0.9, z], 3, 0.3);
    }
    // the rear camp up among the trees (warm bokeh behind every close night shot): a Finnish cone tent, a fire, a lamp post
    {
      const tx = 2.6, tz = -11.5, ty = gy(tx, tz);
      if (free(tx - 1.8, tx + 1.8, ty, ty + 2.6, tz - 1.8, tz + 1.8)) {
        put(U.cone, M.finnTent, tx, ty + 1.2, tz, 0.3, 0, 0, 1.7, 2.4, 1.7);
        put(U.cone, M.cap, tx, ty + 1.95, tz, 0.3, 0, 0, 0.75, 0.95, 0.75);
        put(U.box, this.lampGlass, tx - 0.3, ty + 0.5, tz + 1.35, 0.25, -0.6, 0, 0.6, 0.9, 0.02);
        put(U.cyl, M.iron, tx + 0.2, ty + 2.6, tz, 0, 0, 0, 0.05, 0.8, 0.05);
        addSmoke([tx + 0.2, ty + 3.1, tz], 4, 0.6);
        glow({ p: [tx - 0.3, ty + 0.5, tz + 1.6], r: 3, c: [2, 0.95, 0.3], kind: "lamp", glow: 0.6 });
      }
      const fx = -1.8, fz = -12.5, fy = gy(fx, fz);
      fireRing(fx, fz, 0.9); flames(fx, fy + 0.05, fz, 4, 0.45, 0.6, "fire"); embers([fx, fy, fz], 18);
      glow({ p: [fx, fy + 0.5, fz], r: 6.5, c: [3.6, 1.5, 0.45], kind: "fire", glow: 1.6 });
      for (const [lx, lz, a] of [[-3.2, -12.1, 0.3], [-0.6, -13.6, 1.4]] as const) log(lx, gy(lx, lz) + 0.12, lz, 1.4, 0.12, a);
      const px = -4.5, pz = -8.5, py = gy(px, pz);
      put(U.cyl, M.pole, px, py + 0.9, pz, 0, 0, 0, 0.045, 1.8, 0.045); put(U.box, M.pole, px + 0.15, py + 1.75, pz, 0, 0, 0, 0.35, 0.04, 0.04);
      lantern(px + 0.28, py + 1.4, pz, 0.9);
      glow({ p: [px + 0.28, py + 1.52, pz], r: 3.5, c: [2.2, 1.05, 0.35], kind: "lamp", glow: 0.8 });
      // a supply sled
      const sx = 4.8, sz = -7.6, sy = gy(sx, sz);
      for (const s of [-0.28, 0.28]) put(U.box, M.pole, sx + s, sy + 0.05, sz, 0.2, 0, 0, 0.05, 0.08, 1.6);
      put(U.box, M.plank, sx, sy + 0.16, sz, 0.2, 0, 0, 0.7, 0.05, 1.4); crate(sx, sy + 0.18, sz - 0.2, 0.55, 0.35, 0.4, 0.2); crate(sx + 0.05, sy + 0.18, sz + 0.35, 0.5, 0.3, 0.38, 0.35);
      // a boot path from the trench up to the rear camp, and one along the line
      this.path([[-3.2, -2.9], [-2.6, -4.6], [-1.4, -7.5], [-1.0, -10.5]], 0.9);
      this.path([[1.2, -3.1], [2.0, -6.0], [2.5, -9.6]], 0.8);
    }
    // a line of wire posts out in front, sagging strands between them
    {
      const wireM = M.iron;
      let prev: THREE.Vector3 | null = null;
      for (let x = -13; x <= 9; x += 2.4) {
        const z = 7.5 + 0.6 * Math.sin(x * 0.7), y = gy(x, z);
        if (!free(x - 0.2, x + 0.2, y, y + 1.1, z - 0.2, z + 0.2)) { prev = null; continue; }
        put(U.cyl, M.pole, x, y + 0.5, z, 0, 0.08 * Math.sin(x), 0.1 * Math.cos(x * 1.3), 0.045, 1.05, 0.045); capOn(x, y + 1.02, z, 0.06, 0.06, 0, 0.05);
        const top = V(x, y + 0.9, z);
        if (prev) for (const dy of [0, -0.4]) {
          const a = prev.clone().setY(prev.y + dy), c = top.clone().setY(top.y + dy), mid = a.clone().lerp(c, 0.5).setY((a.y + c.y) / 2 - 0.12);
          if (free(Math.min(a.x, c.x), Math.max(a.x, c.x), mid.y - 0.05, a.y + 0.05, Math.min(a.z, c.z) - 0.05, Math.max(a.z, c.z) + 0.05))
            b.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid.clone().setY(mid.y - 0.12), c), 10, 0.008, 4), wireM);
        }
        prev = top;
      }
    }

    // ================= the open field =================
    { // a lone dead tree, rocks, wind-carved drift ridges, dry grass
      const [x, z] = [-2.8, 22], y = gy(x, z);
      if (free(x - 2, x + 2, y, y + 7, z - 2, z + 2)) {
        put(U.cyl, M.dead, x, y + 2.2, z, 0, 0, 0.06, 0.14, 4.4, 0.18);
        for (const [h, a, l, t] of [[2.6, 0.4, 1.8, 0.8], [3.3, 2.6, 1.5, 0.7], [3.9, 4.4, 1.2, 0.6], [1.9, 5.5, 1.4, 0.9], [4.3, 1.4, 0.9, 0.4]] as const) {
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, -t, "YXZ")), d = V(0, 1, 0).applyQuaternion(q);
          b.add(U.cyl, M.dead, new THREE.Matrix4().compose(V(x, y + h, z).addScaledVector(d, l / 2), q, V(0.05, l, 0.05)));
          capOn(x + d.x * l * 0.5, y + h + d.y * l * 0.5 + 0.04, z + d.z * l * 0.5, 0.06, 0.06, 0, 0.03);
        }
      }
      for (let i = 0; i < 60; i++) {
        const rx = -24 + r() * 46, rz = 3 + r() * 40, s = 0.4 + r() * 0.9;
        if (keepClear(rx, rz) || lakeE(rx, rz) < 1.2) continue;
        if (!free(rx - s, rx + s, gy(rx, rz), gy(rx, rz) + s * 0.8, rz - s, rz + s)) continue;
        const k = i % 5;
        if (k === 0) rock(rx, rz, s, r() * 6); else if (k === 1) tuft(rx, rz, s); else if (k === 2) bush(rx, rz, s * 0.9);
        else mound(rx, rz, 2 + r() * 3, 0.25 + r() * 0.3, 0.5 + r() * 0.5, 0.3 + r() * 0.5); // wind ridges, all one way
      }
    }
    // the birch stand west of the field
    const birch = (x: number, z: number, h: number, seed: number) => {
      const y = gy(x, z);
      if (!free(x - 1, x + 1, y, y + h, z - 1, z + 1)) return;
      put(U.cyl, M.birch, x, y + h * 0.5, z, seed, 0, 0.03 * Math.sin(seed), 0.08 + h * 0.006, h, 0.08 + h * 0.006);
      for (let k = 0; k < 6; k++) {
        const hh = h * (0.45 + 0.09 * k), a = seed * 2 + k * 2.3, l = h * (0.28 - 0.025 * k);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, -0.6, "YXZ")), d = V(0, 1, 0).applyQuaternion(q);
        b.add(U.cyl, M.twig, new THREE.Matrix4().compose(V(x, y + hh, z).addScaledVector(d, l / 2), q, V(0.025, l, 0.025)));
      }
      put(U.sph, M.twig, x, y + h * 0.9, z, 0, 0, 0, h * 0.13, h * 0.2, h * 0.13); // a twiggy crown
    };
    for (let i = 0; i < 22; i++) birch(-17 + r() * 8 - (i % 3), 9 + r() * 26, 7 + r() * 5, i);
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, e = 1.15 + r() * 0.5; birch(LAKE.x + Math.cos(a) * LAKE.rx * e, LAKE.z + Math.sin(a) * LAKE.rz * e, 6 + r() * 5, i + 40); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.3, e = 1.0 + r() * 0.12; tuft(LAKE.x + Math.cos(a) * LAKE.rx * e, LAKE.z + Math.sin(a) * LAKE.rz * e, 1.2 + r()); }

    // ================= the hook bank and the hides =================
    for (let i = 0; i < 6; i++) { const x = 7.9 + i * 0.85; mound(x, HOOK_BANK_Z + 0.05 * Math.sin(i * 2.3), 0.72, 0.47 + 0.04 * Math.sin(i * 1.9), 0.48, 0.1 * Math.sin(i)); }
    rock(7.3, HOOK_BANK_Z + 0.4, 0.6, 1); bush(12.7, HOOK_BANK_Z + 0.5, 0.9); tuft(8.6, HOOK_BANK_Z - 0.35, 0.8); tuft(11.4, HOOK_BANK_Z - 0.3, 0.9);
    // the day hide: a fallen log behind him, a stump, a bush
    log(HIDE[0] + 0.2, 0.17, HIDE[2] - 2.6, 3.6, 0.17, 0.15); capOn(HIDE[0] + 0.2, 0.3, HIDE[2] - 2.6, 1.6, 0.15, 0.15, 0.1);
    stump(HIDE[0] - 1.7, HIDE[2] - 1.5, 1.1); rock(HIDE[0] + 1.6, HIDE[2] + 1.6, 0.5, 2);
    // the hunt hide in the forest
    log(HUNT_B[0] - 0.3, 0.16, HUNT_B[2] - 2.4, 3.2, 0.16, -0.2); capOn(HUNT_B[0] - 0.3, 0.28, HUNT_B[2] - 2.4, 1.4, 0.14, -0.2, 0.09);
    rock(HUNT_B[0] + 1.7, HUNT_B[2] - 1.0, 0.8, 3); stump(HUNT_B[0] - 1.8, HUNT_B[2] - 0.9, 1.0); bush(HUNT_B[0] + 2.4, HUNT_B[2] + 1.2, 1.0);

    // ---- hunt 1 (day): the lake shore, a fishing hole in the ice, reeds through the snow ----
    {
      const [hx, , hz] = HUNT_LAKE, L2 = LAKES[1];
      put(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), lam("iceHole", () => ({ color: "#123a63" })), hx + 1.6, L2.y + 0.01, hz - 5.2);
      put(new THREE.TorusGeometry(0.47, 0.1, 8, 24).rotateX(-Math.PI / 2), M.drift, hx + 1.6, L2.y + 0.02, hz - 5.2, 0, 0, 0, 1, 0.6, 1);
      put(U.cyl, M.pole, hx + 2.1, L2.y + 0.35, hz - 5.0, 0, 0.5, -0.4, 0.015, 0.9, 0.015); crate(hx + 2.4, L2.y, hz - 4.6, 0.4, 0.3, 0.35, 0.4);
      for (let i = 0; i < 26; i++) { const x = hx - 9 + r() * 18, z = hz - 3.2 + r() * 2.4; if (!keepClear(x, z) && free(x - 0.3, x + 0.3, -0.5, 0.8, z - 0.3, z + 0.3)) tuft(x, z, 1.3 + r() * 1.2); }
      for (let i = 0; i < 6; i++) { const x = hx - 12 + i * 4.5 + r(), z = hz - 2.7 + r() * 0.6; if (free(x - 1, x + 1, -0.5, 0.6, z - 1, z + 1)) mound(x, z, 1.4, 0.3, 0.6, r()); }
      rock(hx - 2.4, hz - 1.2, 0.7, 1); rock(hx + 2.8, hz + 0.3, 0.9, 2); bush(hx - 3.2, hz + 1.5, 1);
    }
    // ---- hunt 2 (golden): a birch grove ----
    for (let i = 0; i < 34; i++) { const a = r() * 6.3, d = 1.6 + r() * 11; const x = HUNT_B[0] + Math.cos(a) * d, z = HUNT_B[2] - 1 + Math.sin(a) * d; if (!keepClear(x, z)) birch(x, z, 7 + r() * 6, i + 90); }
    for (let i = 0; i < 26; i++) { // the grove floor: fallen twigs, dry ferns, snow lumps around him
      const a = r() * 6.3, d = 0.9 + r() * 4, x = HUNT_B[0] + Math.cos(a) * d, z = HUNT_B[2] + Math.sin(a) * d;
      if (keepClear(x, z) || !free(x - 0.3, x + 0.3, 0, 0.5, z - 0.3, z + 0.3)) continue;
      if (i % 3 === 0) put(U.logX, M.birch, x, 0.05, z, r() * 6, 0, 0, 0.6 + r() * 0.8, 0.04, 0.04);
      else if (i % 3 === 1) tuft(x, z, 0.8 + r() * 0.6); else mound(x, z, 0.5 + r() * 0.5, 0.15 + r() * 0.1, 0.35, r() * 3);
    }
    { // orange light shafts through the grove (shown in its own shot only)
      const tex = ctex("shaft", 64, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.35, "rgba(255,255,255,.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
        const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)");
        g.globalCompositeOperation = "destination-out"; g.fillStyle = h; g.fillRect(0, 0, 64, 256);
      });
      for (let k = 0; k < 5; k++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7 + 0.3 * (k % 2), 9), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.1, 0.55, 0.18).multiplyScalar(0.16), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
        m.position.set(HUNT_B[0] - 3 + k * 1.5, 3.6, HUNT_B[2] - 4.5 - (k % 3) * 0.9); m.rotation.set(0.5, 0.15, -0.35); m.layers.set(NOINK); m.visible = false; R.add(m); this.shafts.push(m);
      }
    }
    // ---- hunt 3 (night): a granite ridge top, boulders, the valley below ----
    {
      const [hx, , hz] = HUNT_RIDGE, granite = lam("granite", () => ({ color: "#9a9096" }));
      const boulder = (x: number, z: number, s: number, ry: number) => { const y = groundY(x, z); if (!free(x - s, x + s, y, y + s, z - s, z + s)) return; put(U.rock, granite, x, y + 0.25 * s, z, ry, 0.4, 0.3, s, 0.7 * s, 0.9 * s); capOn(x, y + 0.62 * s, z, 0.6 * s, 0.55 * s, ry, 0.16 * s); };
      for (const [dx, dz, sz] of [[-2.6, -2.4, 0.7], [2.8, -2.0, 0.9], [-4.2, 0.8, 1.3], [4.4, 1.2, 1.5], [-1.8, -5.2, 1.6], [2.2, -5.8, 1.3], [-6, -3.5, 2.2], [6.5, -4, 2.4], [0.5, -9, 2.2]] as const) boulder(hx + dx, hz + dz, sz, dx);
      for (let i = 0; i < 30; i++) { const x = hx - 30 + r() * 60, z = hz - 40 + r() * 34; boulder(x, z, 1 + r() * 2.5, i); }
    }

    // ================= the Red camp =================
    {
      fireRing(FIRE[0], FIRE[2], 1);
      flames(FIRE[0], 0.05, FIRE[2], 5, 0.5, 0.6, "fire");
      embers([FIRE[0], 0, FIRE[2]], 34);
      addSmoke([FIRE[0], 1.5, FIRE[2] + 0.3], 5, 0.8);
      glow({ p: [FIRE[0], 0.5, FIRE[2]], r: 11, c: [5.2, 2.2, 0.6], kind: "fire", glow: 2.4 });
      log(FIRE[0] - 2.0, 0.15, FIRE[2] - 0.6, 1.5, 0.15, 1.2); log(OFFICER[0] - 0.2, 0.15, OFFICER[2] - 1.5, 1.4, 0.15, 0.3);
      // tents, doors toward the fire
      TENTS.forEach((t, i) => {
        const yaw = Math.atan2(FIRE[0] - t[0], FIRE[2] - t[2]);
        const m = MX(t[0], 0, t[2], yaw), add = (g: THREE.BufferGeometry, mat: THREE.Material) => b.add(g, mat, m);
        const w = 1.3, L = 1.7, H = 1.75, sl = (s: number) => {
          const g = new THREE.BufferGeometry();
          g.setAttribute("position", new THREE.Float32BufferAttribute([s * w, 0, L, 0, H, L, 0, H, -L, s * w, 0, L, 0, H, -L, s * w, 0, -L], 3));
          g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 0, 1, 2, 1, 0, 0, 2, 1, 2, 0], 2));
          if (s > 0) g.setIndex([0, 2, 1, 3, 5, 4]);
          g.computeVertexNormals(); return g;
        };
        add(sl(1), M.tent); add(sl(-1), M.tent);
        const tri = (z: number, flip: boolean) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(flip ? [w, 0, z, -w, 0, z, 0, H, z] : [-w, 0, z, w, 0, z, 0, H, z], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals(); return g; };
        add(tri(-L, true), M.tent);
        add(tri(L, false), M.tent);
        const door = new THREE.BufferGeometry(); door.setAttribute("position", new THREE.Float32BufferAttribute([-0.45, 0, L + 0.01, 0.45, 0, L + 0.01, 0, 1.25, L + 0.01], 3)); door.computeVertexNormals();
        add(door, i === 1 ? this.lampGlass : M.door);
        add(U.cyl.clone().scale(0.03, L * 2 + 0.5, 0.03).rotateX(Math.PI / 2).translate(0, H + 0.02, 0), M.pole);
        add(U.sph.clone().scale(0.22, 0.09, L * 0.95).translate(0, H - 0.02, 0), M.cap);
        for (const s of [-1, 1]) add(U.sph.clone().scale(0.3, 0.16, L * 1.05).translate(s * (w - 0.08), 0.02, 0), M.drift);
        for (const s of [-1, 1]) for (const e of [-1, 1]) { // guy ropes to pegs
          const a = V(0, H, e * (L + 0.25)), c = V(s * (w + 0.9), 0, e * (L + 0.7)), d = c.clone().sub(a);
          add(U.cyl.clone().scale(0.008, d.length(), 0.008).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate(...a.clone().addScaledVector(d, 0.5).toArray()), M.rope);
          add(U.cyl.clone().scale(0.02, 0.2, 0.02).translate(c.x, 0.05, c.z), M.pole);
        }
        if (i === 1) glow({ p: [t[0] + Math.sin(yaw) * (L + 0.6), 0.6, t[2] + Math.cos(yaw) * (L + 0.6)], r: 3.2, c: [2.2, 1.0, 0.32], kind: "lamp", glow: 0.9 });
      });
      // the banner pole + its flag (waving, animated in update)
      put(U.cyl, M.pole, BANNER[0], 2.2, BANNER[2], 0, 0, 0, 0.045, 4.4, 0.045); put(U.sph, M.iron, BANNER[0], 4.42, BANNER[2], 0, 0, 0, 0.07, 0.07, 0.07);
      mound(BANNER[0], BANNER[2], 0.45, 0.25, 0.45);
      const fg = new THREE.PlaneGeometry(1.6, 1.07, 14, 6).translate(0.8, 0, 0);
      this.flag = new THREE.Mesh(fg, lam("sovietFlag", () => ({ map: sovietTex(), side: THREE.DoubleSide })));
      this.flag.position.set(BANNER[0] + 0.04, 3.82, BANNER[2]); this.flag.rotation.y = -Math.PI / 2 + 0.35; this.flag.castShadow = true; this.flag.receiveShadow = true;
      this.flagBase = (fg.attributes.position.array as Float32Array).slice(); R.add(this.flag);
      // crates, a rifle stack, a lamp post, a wood pile, a sled
      crate(-0.4, 0, 56.3, 0.7, 0.4, 0.45, 0.3); crate(-0.35, 0.4, 56.3, 0.6, 0.35, 0.42, 0.5); crate(0.45, 0, 56.6, 0.7, 0.4, 0.45, -0.2);
      crate(3.6, 0, 57.8, 0.7, 0.4, 0.45, 0.1); crate(-9.3, 0, 54.0, 0.7, 0.4, 0.45, 0.7);
      { const [x, z] = [-9.2, 56.8]; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; put(U.box, M.stock, x + 0.22 * Math.cos(a), 0.62, z + 0.22 * Math.sin(a), -a, 0, 0.25, 0.05, 1.3, 0.035); } }
      put(U.cyl, M.pole, 0.6, 0.9, 58.5, 0, 0, 0, 0.045, 1.8, 0.045); put(U.box, M.pole, 0.45, 1.75, 58.5, 0, 0, 0, 0.35, 0.04, 0.04);
      lantern(0.32, 1.38, 58.5, 0.9); glow({ p: [0.32, 1.5, 58.5], r: 4, c: [2.4, 1.15, 0.4], kind: "lamp", glow: 0.9 });
      for (let k = 0; k < 9; k++) log(6.6 + (k % 3) * 0.05, 0.12 + Math.floor(k / 3) * 0.22, 47.6 + (k % 3) * 0.25, 1.1, 0.11, Math.PI / 2);
      capOn(6.65, 0.68, 47.85, 0.4, 0.6, 0, 0.08);
      for (const s of [-0.3, 0.3]) put(U.box, M.pole, 8.6 + s, 0.05, 50, 0.4, 0, 0, 0.05, 0.08, 1.7);
      put(U.box, M.plank, 8.6, 0.16, 50, 0.4, 0, 0, 0.75, 0.05, 1.5); crate(8.6, 0.18, 50, 0.6, 0.4, 0.45, 0.4);
      for (let x = -14; x <= 12; x += 1.8) mound(x, 64 + 0.8 * Math.sin(x * 0.6), 1.4, 0.55 + 0.15 * Math.sin(x), 0.9); // the bank behind the camp
      for (const x of SN_X) mound(x - 0.2, SN_Z0 - 2.2, 0.75, 0.22, 0.4); // the snipers' drifts
    }

    // ================= the farm =================
    const fb = new Batch();
    house(fb, FARM[0], FARM[2], 0, 8, 7, 3.4, 2);
    {
      const hw = 4 + 0.35, hd = 3.5 + 0.35, h = 3.4 - 0.25 + 0.06, rh = 7 * 0.42 + 0.26, roofSnow = lam("roofSnow", () => ({ color: "#eef3f9", side: THREE.DoubleSide }));
      for (const s of [-1, 1]) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([-hw, h, s * hd, hw, h, s * hd, hw, h + rh, 0, -hw, h, s * hd, hw, h + rh, 0, -hw, h + rh, 0], 3));
        if (s < 0) g.setIndex([0, 2, 1, 3, 5, 4]);
        g.computeVertexNormals();
        fb.add(g, roofSnow, new THREE.Matrix4().makeTranslation(FARM[0], 0.04, FARM[2]));
      }
      for (let i = 0; i < 12; i++) fb.add(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 8).rotateX(Math.PI / 2), M.log, new THREE.Matrix4().makeTranslation(FARM[0] + 5.2 + (i % 4) * 0.25, 0.13 + Math.floor(i / 4) * 0.22, FARM[2] + 2.4));
      for (let i = 0; i < 9; i++) { const x = FARM[0] - 9 + i * 2.2; fb.add(U.box, M.pole, MX(x, 0.55, FARM[2] + 9.06, 0, 0, 0, 0.12, 1.1, 0.12)); fb.add(U.hemi, M.cap, MX(x, 1.09, FARM[2] + 9.06, 0, 0, 0, 0.09, 0.06, 0.09)); }
      for (const y of [0.85, 0.45]) fb.add(U.box, M.pole, MX(FARM[0] - 0.2, y, FARM[2] + 9.06, 0, 0, 0, 17.6, 0.08, 0.05));
      // lit windows either side of the door
      const lit = new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.6, 1.4, 1.2) });
      for (const s of [-1, 1]) fb.add(new THREE.PlaneGeometry(0.85, 1.25), lit, MX(FARM[0] + s * 8 / 3, 0.9 + 0.625, FARM[2] + 3.5 + 0.012));
      // hay bales, a sled, the pitchfork against the wall
      for (const [x, z, a] of [[FARM[0] + 4.3, FARM[2] + 5.0, 0.3], [FARM[0] + 5.0, FARM[2] + 6.1, 1.2]] as const) {
        fb.add(U.cyl, M.hay, MX(x, 0.45, z, a, 0, Math.PI / 2, 0.45, 1.1, 0.45)); fb.add(U.hemi, M.cap, MX(x, 0.82, z, a, 0, 0, 0.5, 0.12, 0.3));
      }
      const [sx, sz] = [FARM[0] + 5.6, FARM[2] + 8.2];
      for (const s of [-0.3, 0.3]) fb.add(U.box, M.pole, MX(sx + s, 0.06, sz, 0.5, 0, 0, 0.05, 0.1, 1.6));
      fb.add(U.box, M.plank, MX(sx, 0.2, sz, 0.5, 0, 0, 0.75, 0.05, 1.4)); fb.add(U.hemi, M.cap, MX(sx, 0.22, sz, 0.5, 0, 0, 0.35, 0.08, 0.6));
      const [px, pz] = [FARM[0] - 2.2, FARM[2] + 3.62];
      fb.add(U.cyl, M.pole, MX(px, 0.8, pz, 0, -0.12, 0.05, 0.025, 1.6, 0.025));
      for (const k of [-0.07, 0, 0.07]) fb.add(U.cyl, M.iron, MX(px + k, 1.72, pz - 0.11, 0, -0.12, 0, 0.008, 0.3, 0.008));
      fb.add(U.box, M.iron, MX(px, 1.56, pz - 0.09, 0, -0.12, 0, 0.17, 0.02, 0.02));
      for (let i = 0; i < 6; i++) { const a = r() * 6.3; bush(FARM[0] + Math.cos(a) * 9, FARM[2] - 2 + Math.sin(a) * 6, 1 + r() * 0.5); }
    }
    fb.build(R);
    addSmoke([FARM[0] - 1.8, 7.6, FARM[2] - 1.2], 6, 1);

    // ================= the forest =================
    const fz = new Batch(), fFar = new Batch();
    const pine = (x: number, z: number, h: number, kind: "green" | "frost", seed: number, near: boolean) => {
      const rad = 0.22 * h, y = gy(x, z) - 0.05;
      if (blocksSight(x - rad * 0.8, x + rad * 0.8, y, y + h, z - rad * 0.8, z + rad * 0.8)) return;
      const set = near ? PINES.near : PINES.far, g = set[seed % set.length];
      const m = MX(x, y, z, seed * 1.7, 0, 0.02 * Math.sin(seed), h * (0.85 + 0.3 * (((seed * 7) % 5) / 4)), h, h * (0.85 + 0.3 * (((seed * 3) % 5) / 4)));
      const bb = near ? fz : fFar;
      bb.add(g.trunk, M.bark, m);
      bb.add(g.needles, kind === "frost" ? M.frost : M.green[seed % 3], m);
      bb.add(g.snow, M.cap, m);
    };
    const inClearing = (x: number, z: number) =>
      (Math.abs(x) < 9 && z > -6.5 && z < 46) || (x > -12 && x < -6.5 && z > -6.5 && z < 6) || // the field, the line's west end
      (x > -6.5 && x < 6.5 && z > -15 && z < -6.5) ||                                     // the rear camp
      (x > 4 && x < 16 && z > -5 && z < 30) || (x > -18 && x < 15 && z > 37 && z < 65) ||  // the hook, the Red camp
      (x > -22 && x < -8 && z > 6 && z < 37) ||                                            // birches
      lakeE(x, z) < 2.2 || Math.abs(x) > 104 ||
      Math.hypot(x - HUNT_B[0], z - HUNT_B[2]) < 14 || (Math.abs(x - HUNT_RIDGE[0]) < 10 && z > HUNT_RIDGE[2] - 6 && z < HUNT_RIDGE[2] + 8) ||
      (x > -76 && x < -44 && z > -54 && z < -22);                                          // the farm
    const hot = (x: number, z: number) => Math.hypot(x, z) < 34 || Math.hypot(x, z - 54) < 34 || Math.hypot(x - 10, z - 12) < 26 || Math.hypot(x - FARM[0], z - FARM[2]) < 30 || Math.hypot(x - HUNT_B[0], z - HUNT_B[2]) < 18;
    let seed = 0;
    for (let x = -130; x <= 130; x += 4.0) for (let z = -100; z <= 180; z += 4.0) {
      const jx = x + (r() - 0.5) * 3.4, jz = z + (r() - 0.5) * 3.4;
      if (inClearing(jx, jz) || r() < 0.2) continue;
      pine(jx, jz, 6 + r() * 8, "green", seed++, hot(jx, jz));
    }
    for (let i = 0; i < 900; i++) { // the wooded ridges all round, sparser and taller
      const a = r() * Math.PI * 2, d = 140 + r() * 230, x = Math.cos(a) * d, z = 40 + Math.sin(a) * d;
      if ((Math.abs(x) <= 130 && z >= -100 && z <= 180) || Math.hypot(Math.abs(x) - 120, z) < 30) continue;
      pine(x, z, 10 + r() * 8, "green", seed++, false);
    }
    // lone pines at the field edges, the frosted stand on the camp's rise, the hide's own tree
    for (const [x, z, h] of [[7.8, 12, 11], [-8.5, 31, 12], [8.6, 36, 10], [-11, 40, 9], [12.8, 47, 10], [13.5, 51.5, 12]] as const) pine(x, z, h, "green", seed++, true);
    for (const [dx, dz, h] of [[0, 0, 12], [-2.2, 1.6, 10], [2.1, 2.4, 13], [-0.6, 4.2, 9], [3.4, -0.4, 8], [-4, 3.5, 11], [5.5, 3, 10]] as const) pine(FROZEN[0] + dx, FROZEN[2] + dz, h, "frost", seed++, true);
    pine(PINE_HIDE[0], PINE_HIDE[2], 13, "green", 1, true); // the branch grows from this one
    for (const [dx, dz] of [[-5, 0], [6, -2], [-8, 6], [7, 9], [-6, 18], [6, 24]] as const) pine(HIDE[0] + dx - 4, HIDE[2] + dz - 6, 10 + (dx & 3), "green", seed++, true);
    for (const [x, z] of [[-9, -5], [-11, -1.5], [7.5, -6], [-7.5, -9], [9.5, -3]] as const) pine(x, z, 9 + (seed % 4), "green", seed++, true);
    fz.build(this.forest); fFar.build(this.forest, false);
    R.add(this.forest);
    // near-ground variety in the woods edges: stumps, rocks, bushes, small drifts (off every sight line)
    for (let i = 0; i < 260; i++) {
      const x = -45 + r() * 90, z = -25 + r() * 105, s = 0.5 + r() * 0.8;
      if (inClearing(x, z) && !(Math.abs(x) > 7.5 || z < -5)) continue;
      if (keepClear(x, z) || lakeE(x, z) < 1.1) continue;
      const y = gy(x, z);
      if (!free(x - s, x + s, y, y + s, z - s, z + s)) continue;
      const k = i % 4;
      if (k === 0) stump(x, z, s); else if (k === 1) rock(x, z, s, i); else if (k === 2) bush(x, z, s); else mound(x, z, 1 + r() * 2, 0.3 + r() * 0.3, 0.6 + r(), r() * 3);
    }
    b.build(R);

    // ---------------- glows (sprites) for every warm source ----------------
    for (const w of this.warm) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(w.c[0], w.c[1], w.c[2]).multiplyScalar(0.28), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      s.position.set(...w.p); s.scale.setScalar(w.glow); s.layers.set(NOINK); s.renderOrder = 4; R.add(s);
      this.glows.push({ s, w });
    }
    // ---------------- falling snow (night): flakes wrapped into a box that rides with the lens ----------------
    {
      const n = 2600, rr = rng(77); this.snowSeed = new Float32Array(n * 4);
      for (let i = 0; i < n * 4; i++) this.snowSeed[i] = rr();
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
      this.snow = new THREE.Points(g, new THREE.PointsMaterial({ map: flakeTex(), color: new THREE.Color(1.15, 1.2, 1.35), size: 0.035, transparent: true, depthWrite: false, fog: false }));
      this.snow.layers.set(NOINK); this.snow.frustumCulled = false; R.add(this.snow);
    }

    // ---- the branch over the hide: a bough with a load of snow, broken by the bullet ----
    const pivot = V(PINE_HIDE[0] - 0.15, 2.65, PINE_HIDE[2] + 0.1), tip = V(...BRANCH), d = tip.clone().sub(pivot), L = d.length();
    // a thick bough with four needle clusters, each carrying a fat white load of snow (it has to read against the night sky)
    const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, L, 8).rotateZ(-Math.PI / 2).translate(L / 2, 0, 0), M.bark);
    bough.castShadow = true; this.branch.add(bough);
    for (let k = 0; k < 4; k++) {
      const t = 0.3 + k * 0.2, r0 = 0.34 - k * 0.04;
      const nd = new THREE.Mesh(new THREE.ConeGeometry(r0, L * 0.3, 9).rotateZ(-Math.PI / 2).scale(1, 0.45, 1).translate(L * t, -0.02, 0), M.green[k % 3]);
      const sn = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8).scale(L * 0.14, 0.13 - k * 0.015, r0 * 0.75).translate(L * t, 0.12, 0), M.cap);
      nd.castShadow = sn.castShadow = true; this.branch.add(nd); this.branchSnow.add(sn);
    }
    // the load reads against the night: unlit moon-white snow, and a moon shaft falling onto it (shot 14)
    const moonSnow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.42, 1.6) });
    this.branchSnow.children.forEach((m) => { (m as THREE.Mesh).material = moonSnow; });
    {
      const tex = ctex("moonshaft", 64, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,.15)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
        const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)");
        g.globalCompositeOperation = "destination-out"; g.fillStyle = h; g.fillRect(0, 0, 64, 256);
      });
      this.moonShaft = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 8).translate(0, 3.6, 0), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.55, 0.68, 1.0).multiplyScalar(0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
      this.moonShaft.layers.set(NOINK); this.moonShaft.visible = false; R.add(this.moonShaft);
    }
    this.branch.add(this.branchSnow);
    this.branch.position.copy(pivot);
    this.burial = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.0, 0.3, 0.45), M.drift);
    this.burial.position.set(0, -0.02, 0.42); this.burial.castShadow = true; this.burial.receiveShadow = true; R.add(this.burial);
    this.bAng0 = Math.asin(d.y / L); this.branch.rotation.set(0, Math.atan2(-d.z, d.x), this.bAng0, "YZX");
    R.add(this.branch);

    // ---- the hook's barrel for the bullet ride (shot 2): the Mosin's muzzle, front sight and forestock along the bullet path ----
    {
      const g = new THREE.Group(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...BUL_D)), m0 = V(...BUL_M), dv = V(...BUL_D);
      const part = (geo: THREE.BufferGeometry, mat: THREE.Material, back: number, up: number) => {
        const p = new THREE.Mesh(geo, mat); p.quaternion.copy(q); p.position.copy(m0).addScaledVector(dv, -back).add(V(0, up, 0)); p.castShadow = true; g.add(p);
      };
      const steel = lam("gunSteel", () => ({ color: "#7d8794" })); // lit mid-grey so the barrel shades instead of a flat black pipe
      part(new THREE.CylinderGeometry(0.012, 0.013, 0.6, 14), steel, 0.3, 0); // barrel
      part(new THREE.CylinderGeometry(0.0165, 0.0165, 0.03, 14), steel, 0.015, 0); // muzzle crown
      part(new THREE.CylinderGeometry(0.006, 0.006, 0.032, 10), M.iron, 0.014, 0); // the bore
      part(new THREE.BoxGeometry(0.006, 0.012, 0.028), steel, 0.04, 0.017); // front sight blade
      part(new THREE.CylinderGeometry(0.02, 0.024, 0.7, 10), M.stock, 0.62, -0.014); // forestock
      R.add(g); this.fg.push({ g, id: 2 });
    }
    {
      const g = new THREE.Group(), tip = V(...RIFLE_TIP), dv = V(0, 0.05, 1).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv);
      const part = (geo: THREE.BufferGeometry, mat: THREE.Material, back: number, up = 0) => { const p = new THREE.Mesh(geo, mat); p.quaternion.copy(q); p.position.copy(tip).addScaledVector(dv, -back).add(V(0, up, 0)); p.castShadow = true; g.add(p); };
      const steel = lam("gunBlued", () => ({ color: "#3e434c" })); // blued steel: the mid-grey went sky-blue in the golden light
      part(new THREE.CylinderGeometry(0.02, 0.022, 0.62, 14), steel, 0.31); // barrel, drawn thick so it reads
      part(new THREE.CylinderGeometry(0.027, 0.027, 0.045, 14), steel, 0.02); // muzzle crown
      part(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 10), M.iron as THREE.Material, 0.02); // the bore
      part(new THREE.BoxGeometry(0.01, 0.022, 0.04), steel, 0.06, 0.026); // front sight
      part(new THREE.CylinderGeometry(0.036, 0.042, 0.55, 10), M.stock as THREE.Material, 0.82, -0.02); // forestock, into the drift
      const lump = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.3, 0.14, 0.32), M.drift as THREE.Material);
      lump.position.set(tip.x, -0.01, tip.z - 1.0); lump.receiveShadow = true; g.add(lump);
      R.add(g); this.fg.push({ g, id: 30 });
    }
    this.foreground(M);
    buildRooms(this.root);
    // every piece of scenery goes in one group so the cutaway shot can show the bare sky
    const keep = new Set<THREE.Object3D>([this.sky, this.sunDisc, this.sunHalo, this.moon, this.moonHalo, this.hemi, this.sun, this.sun.target, this.stars, ...this.clouds]);
    for (const ch of [...R.children]) if (!keep.has(ch)) this.set.add(ch);
    R.add(this.set);
  }

  /** a trampled boot path following the terrain */
  private path(pts: [number, number][], w: number) {
    const pos: number[] = [], uv: number[] = [];
    let v = 0;
    const samples: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8; samples.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]); }
    samples.push(pts[pts.length - 1]);
    const row: number[][] = [];
    for (let i = 0; i < samples.length; i++) {
      const a = samples[Math.max(0, i - 1)], c = samples[Math.min(samples.length - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], n = Math.hypot(dx, dz) || 1;
      const [x, z] = samples[i], nx = -dz / n * w / 2, nz = dx / n * w / 2;
      if (i) v += Math.hypot(x - samples[i - 1][0], z - samples[i - 1][1]) / 4;
      row.push([x - nx, groundY(x - nx, z - nz) + 0.02, z - nz, x + nx, groundY(x + nx, z + nz) + 0.02, z + nz, v]);
    }
    for (let i = 0; i < row.length - 1; i++) {
      const p = row[i], q = row[i + 1];
      pos.push(p[0], p[1], p[2], p[3], p[4], p[5], q[3], q[4], q[5], p[0], p[1], p[2], q[3], q[4], q[5], q[0], q[1], q[2]);
      uv.push(0, p[6], 1, p[6], 1, q[6], 0, p[6], 1, q[6], 0, q[6]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: pathTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }));
    m.receiveShadow = true; this.root.add(m);
  }

  /** per-shot props near the lens in a lower corner (or a bough across a top corner when the lens looks up),
   *  chosen by place, never on a card's footprint; each is visible only in its own shot */
  private foreground(M: Record<string, THREE.Material | THREE.Material[]>) {
    const mat = (k: string) => M[k] as THREE.Material;
    for (const s of SHOTS) {
      if (s.id <= 2 || s.b <= s.a || takeOf(s.id).a !== s.a || takeOf(s.id).b !== s.b) continue; // composed by hand (the hook's flame and bullet; the collar grab needs the frame clear)
      if (s.light === "room" || Math.abs(camAt(s.id, s.a + 1).pos[0]) > 100 || camAt(s.id, s.a + 1).pos[1] > 100) continue;
      const c0 = camAt(s.id, s.a + 1), c1 = camAt(s.id, s.b - 2);
      const frames = Math.hypot(c0.pos[0] - c1.pos[0], c0.pos[1] - c1.pos[1], c0.pos[2] - c1.pos[2]) > 2.5 ? [s.a + 1, s.b - 2] : [Math.round((s.a + s.b) / 2)];
      for (const f of frames) {
        const c = camAt(s.id, f), o = V(...c.pos), fw = V(...c.look).sub(o).normalize();
        const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
        const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
        let placed = 0;
        for (const side of [-1, 1]) {
          for (const [ax, ay] of [[0.8, -0.82], [0.62, -0.92], [0.9, -0.6], [0.5, -0.75]]) {
            const d = fw.clone().addScaledVector(rt, side * ax * tx).addScaledVector(up, ay * ty).normalize();
            if (d.y > -0.06) continue;
            let t = o.y / -d.y;
            for (let k = 0; k < 3; k++) { const p = o.clone().addScaledVector(d, t); t = (o.y - groundY(p.x, p.z)) / -d.y; }
            if (t < 0.9 || t > 7.5) continue;
            const p = o.clone().addScaledVector(d, t * 1.05);
            if (keepClear(p.x, p.z) || lakeE(p.x, p.z) < 1.05) continue;
            const g = new THREE.Group(); g.userData.id = s.id;
            const hmax = t * ty * 0.36, b = new Batch(), yaw = Math.atan2(o.x - p.x, o.z - p.z) + side * 0.5, y = groundY(p.x, p.z);
            const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, yy: number, z: number, sx: number, sy: number, sz: number, rz = 0) =>
              b.add(geo, m, new THREE.Matrix4().compose(V(p.x, y, p.z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1)).multiply(MX(x * k, yy * k, z * k, 0, 0, rz, sx * k, sy * k, sz * k)));
            const region = p.z > 38 ? "camp" : p.x < -40 ? "farm" : Math.abs(p.x) < 9 && p.z < 3 && p.z > -5 ? "line" : "wild";
            const pick = (s.id + placed + (side > 0 ? 1 : 0)) % 3;
            const kind = region === "line" ? ["logs", "bags", "crate"][pick] : region === "camp" ? (pick === 2 ? "crate" : "logs") : region === "farm" ? "post" : pick === 0 ? "stump" : "rock";
            const k = THREE.MathUtils.clamp(hmax / ({ logs: 0.55, bags: 0.62, crate: 0.8, post: 1.25, stump: 0.53, rock: 0.5 } as Record<string, number>)[kind], 0.3, 1.5);
            if (kind === "logs") { for (const [dz, dy] of [[0, 0.13], [0.05, 0.38]]) add(U.logX, mat("log"), 0, dy, dz, 1.3, 0.13, 0.13); add(U.hemi, mat("cap"), 0, 0.48, 0.02, 0.62, 0.1, 0.17); }
            else if (kind === "bags") { for (let row = 0; row < 3; row++) for (let q = 0; q < 3 - row; q++) add(U.sph, mat("bag"), (q - (2 - row) / 2) * 0.32, 0.1 + row * 0.18, 0, 0.29, 0.11, 0.17); add(U.hemi, mat("cap"), 0, 0.58, 0, 0.25, 0.08, 0.14); }
            else if (kind === "crate") { add(U.box, mat("crate"), 0, 0.22, 0, 0.66, 0.44, 0.45); add(U.box, mat("crate"), 0.12, 0.62, 0.02, 0.56, 0.36, 0.4); add(U.hemi, mat("cap"), 0.12, 0.79, 0.02, 0.27, 0.07, 0.19); }
            else if (kind === "post") { add(U.box, mat("pole"), 0, 0.6, 0, 0.13, 1.2, 0.13); add(U.box, mat("pole"), -0.9, 0.85, 0, 1.8, 0.08, 0.05); add(U.box, mat("pole"), -0.9, 0.45, 0, 1.8, 0.08, 0.05); add(U.hemi, mat("cap"), 0, 1.2, 0, 0.1, 0.07, 0.1); }
            else if (kind === "stump") { add(U.cyl, mat("bark"), 0, 0.22, 0, 0.26, 0.46, 0.26); add(U.cyl, mat("cap"), 0, 0.46, 0, 0.28, 0.05, 0.28); add(U.hemi, mat("cap"), 0, 0.48, 0, 0.22, 0.07, 0.22); }
            else { add(U.rock, mat("rock"), 0, 0.22, 0, 0.5, 0.36, 0.42, 0.2); add(U.hemi, mat("cap"), 0, 0.42, 0, 0.36, 0.1, 0.3); for (let q = 0; q < 5; q++) add(U.cone, mat("grass"), 0.42 + 0.05 * q, 0.16, 0.12 * (q - 2), 0.025, 0.36, 0.025, 0.3 * (q - 2) / 2); }
            b.build(g); this.root.add(g); this.fg.push({ g, id: s.id });
            placed++; break;
          }
        }
        // looking up: a snowy pine bough across a top corner
        const dTop = fw.clone().addScaledVector(up, 0.95 * ty);
        if (false && fw.y > 0.07 && dTop.normalize().y > 0.2) { // off: the verifier read the blurred boughs as green blobs
          const side = s.id % 2 ? 1 : -1, d = fw.clone().addScaledVector(rt, side * 0.95 * tx).addScaledVector(up, 0.92 * ty).normalize();
          const p = o.clone().addScaledVector(d, 2.4), g = new THREE.Group(); g.userData.id = s.id;
          const b = new Batch(), q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), rt.clone().multiplyScalar(-side).setY(-0.15).normalize());
          const mm = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => new THREE.Matrix4().compose(p, q, V(1, 1, 1)).multiply(MX(x, y, z, 0, 0, 0, sx, sy, sz));
          b.add(U.logX, mat("bark"), mm(0.6, 0, 0, 1.6, 0.04, 0.04));
          for (let i = 0; i < 4; i++) { b.add(new THREE.ConeGeometry(1, 1, 9).rotateZ(Math.PI / 2), (M.green as THREE.Material[])[i % 3], mm(0.1 + i * 0.35, -0.04, 0, 0.5, 0.26, 0.42)); b.add(U.hemi, mat("cap"), mm(0.12 + i * 0.35, 0.05, 0, 0.26, 0.09, 0.24)); }
          b.build(g); this.root.add(g); this.fg.push({ g, id: s.id });
        }
      }
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset, f: number) {
    const el0 = sunElAt(id, f), tk = takeOf(id);
    let v = el0 === null ? this.sunCache.get(tk.lead) : undefined;
    if (v) return v;
    let fx = 0, fz = 0;
    for (let g = tk.a; g < tk.b; g += 3) {
      const c = camAt(id, g), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(el0 ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    if (el0 === null) this.sunCache.set(tk.lead, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private wide(i: number) { while (this.wides.length <= i) this.wides.push(new Actor(this.root, WIDE)); return this.wides[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun / moon frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L, f);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const night = s.light === "night", golden = s.light === "golden", room = s.light === "room", cut = c.pos[1] > 100;
    this.set.visible = !cut;
    for (const m of this.shafts) m.visible = id === 25;
    // the forest throws no shadow across the field at sunrise (the low sun would put the whole field in shade)
    for (const m of this.forest.children) m.castShadow = !golden;
    // ---- warm lights: the nearest WARM_N sources light the world (lamps at night, fires at night + dawn) ----
    const flick = (k: number) => 1 + 0.07 * Math.sin(t * 13 + k * 1.7) + 0.05 * Math.sin(t * 29 + k * 0.6);
    const on = (w: Warm) => (night ? 1 : golden && w.kind === "fire" ? 0.45 : 0);
    const ws = this.warm.map((w, k) => ({ w, k, d: cam.position.distanceTo(this.v.set(...w.p)) })).filter((e) => on(e.w) > 0).sort((a, b) => a.d - b.d);
    for (let i = 0; i < WARM_N; i++) {
      const e = ws[i], P = TONE.uWarmPos.value[i], C = TONE.uWarmCol.value[i];
      if (!e) { C.set(0, 0, 0); continue; }
      this.v.set(...e.w.p).applyMatrix4(cam.matrixWorldInverse); P.set(this.v.x, this.v.y, this.v.z, e.w.r);
      const k = on(e.w) * flick(e.k); C.set(e.w.c[0] * k, e.w.c[1] * k, e.w.c[2] * k);
    }
    for (const { s: sp, w } of this.glows) { const k = on(w); sp.visible = k > 0; sp.scale.setScalar(w.glow * (0.95 + 0.05 * flick(w.p[0]))); (sp.material as THREE.SpriteMaterial).opacity = k; }
    for (const fl of this.flames) {
      const vis = night || (golden && fl.kind === "fire" && fl.w > 0.3);
      fl.m.visible = vis; if (!vis) continue;
      const k = fl.k, sy = fl.h * (1 + 0.18 * Math.sin(t * 11 + k * 2.1) + 0.1 * Math.sin(t * 23 + k)) * (golden ? 0.7 : 1);
      fl.m.position.set(fl.x + 0.03 * Math.sin(t * 7 + k), fl.y, fl.z);
      fl.m.rotation.set(0, Math.atan2(cam.position.x - fl.x, cam.position.z - fl.z) + (k % 2 ? 0.5 : -0.4), 0.06 * Math.sin(t * 5 + k));
      fl.m.scale.set(fl.w * (1 + 0.08 * Math.sin(t * 9 + k)), sy, 1);
    }
    for (const em of this.embers) {
      em.pts.visible = night; if (!night) continue;
      const a = em.pts.geometry.attributes.position as THREE.BufferAttribute;
      for (let j = 0; j < em.n; j++) {
        const u = (t * (0.45 + 0.1 * (j % 3)) + j * 0.618) % 1;
        a.setXYZ(j, em.at[0] + 0.25 * Math.sin(j * 3.7) + 0.35 * u * Math.sin(t * 2 + j), em.at[1] + 0.35 + u * 2.4, em.at[2] + 0.25 * Math.cos(j * 2.3) + 0.2 * u * Math.cos(t * 1.7 + j));
      }
      a.needsUpdate = true;
    }
    // ---- the banner waves ----
    {
      const a = this.flag.geometry.attributes.position as THREE.BufferAttribute, B = this.flagBase;
      for (let i = 0; i < a.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], w = x / 1.6; a.setXYZ(i, x - 0.05 * w * w, y - 0.08 * w * w, (0.12 * Math.sin(x * 3.6 - t * 4.2) + 0.05 * Math.sin(x * 7 + y * 2 - t * 6)) * w); }
      a.needsUpdate = true; this.flag.geometry.computeVertexNormals();
    }
    // ---- sky, fog, sun / moon, clouds, stars ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.sky.visible = !room;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = cut ? null : this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = golden;
    if (golden) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.9)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(26)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.4);
    }
    // the moon: frozen per shot a little right of the lens axis, up in the frame's top third
    this.moon.visible = this.moonHalo.visible = night;
    if (night) {
      const tk = takeOf(id);
      let md = this.moonCache.get(tk.lead);
      if (!md) {
        const cm = camAt(id, id === 6 ? 230 : Math.round((tk.a + tk.b) / 2)), fw = V(cm.look[0] - cm.pos[0], cm.look[1] - cm.pos[1], cm.look[2] - cm.pos[2]).normalize();
        const el = Math.max(THREE.MathUtils.degToRad(3), Math.asin(fw.y) + THREE.MathUtils.degToRad(cm.fov / 2) * 0.62), az = Math.atan2(fw.x, fw.z) - 0.09;
        md = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); this.moonCache.set(tk.lead, md);
      }
      this.moon.position.copy(cam.position).addScaledVector(md, 900); this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.3)));
      this.moonHalo.position.copy(this.moon.position); this.moonHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(16)));
    }
    this.stars.visible = night; this.stars.position.copy(cam.position);
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4]; m.visible = !room && (!night || i % 3 === 0);
    }
    for (const sm of this.smoke) {
      const u = (t * 0.12 + sm.k) % 1, sz = (1.2 + u * 4) * sm.s;
      sm.m.position.set(sm.base[0] + u * 3 * sm.s, sm.base[1] + u * 7 * sm.s, sm.base[2]);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.8 * Math.min(1, u * 6) * (1 - u) ** 1.2;
    }
    // ---- falling snow at night: each flake drifts down; wrapped into a 16 x 10 x 16 m box ahead of the lens ----
    this.snow.visible = night;
    if (night) {
      const a = this.snow.geometry.attributes.position as THREE.BufferAttribute, S = this.snowSeed, W = 16, H = 10;
      const fwd = this.v.set(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize();
      const cx = cam.position.x + fwd.x * W * 0.4, cz = cam.position.z + fwd.z * W * 0.4, cy = cam.position.y + 1.5;
      const wrap = (v: number, c0: number, span: number) => c0 - span / 2 + ((((v - (c0 - span / 2)) % span) + span) % span);
      for (let i = 0; i < a.count; i++) {
        const sp = 0.55 + 0.4 * S[i * 4 + 3];
        let x = S[i * 4] * 97 + 0.35 * t + 0.25 * Math.sin(t * 0.9 + i), y = S[i * 4 + 1] * 50 - sp * t, z = S[i * 4 + 2] * 97 + 0.2 * Math.cos(t * 0.7 + i * 1.3);
        x = wrap(x, cx, W); y = wrap(y, cy, H); z = wrap(z, cz, W);
        if (Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) < 0.9) y = -50;
        a.setXYZ(i, x, y, z);
      }
      a.needsUpdate = true;
    }
    // ---- per-shot foreground props ----
    for (const p of this.fg) p.g.visible = p.id === id;
    // ---- the branch: loaded until the hit, then it swings down and is gone ----
    const br = f < BRANCH_HIT ? 0 : smooth((f - BRANCH_HIT) / 9);
    this.branch.visible = f < BRANCH_HIT + 26;
    this.branch.rotation.z = this.bAng0 - 1.25 * br;
    this.branchSnow.visible = f < BRANCH_HIT + 2;
    this.burial.visible = id === 20;
    if (id === 14) { // the moon shaft stands on the bough, leaning back toward the moon, turned to the lens
      const md = this.moonCache.get(takeOf(id).lead), up = V(-0.35, 1, -0.25).normalize();
      if (md) up.set(md.x, Math.max(0.8, md.y) * 2, md.z).normalize();
      const toCam = cam.position.clone().sub(V(...BRANCH)), x = up.clone().cross(toCam).normalize(), z = x.clone().cross(up);
      this.moonShaft.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z)); this.moonShaft.position.set(BRANCH[0] + 0.1, BRANCH[1] - 0.35, BRANCH[2]);
    }
    this.moonShaft.visible = id === 14 && f < BRANCH_HIT + 4;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sun: sunDir, quat: cam.quaternion });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0, wi = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 0.8 * sc2, p.z), 3))) continue;
      const a = p.geo === "wide" ? this.wide(wi++) : this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = wi; i < this.wides.length; i++) this.wides[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
