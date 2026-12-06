// The two interior sets, both open toward +z (the lens looks in from there), lit by the "room" preset:
//   OFFICE    [120,0,0]: a 1939 Finnish army recruiting office (shot 4): papered plaster over wood wainscot, the height
//             rod with its sliding head-bar, the clerk's desk + lamp, the Finnish flag, landscapes, a snowy window,
//             a tiled corner stove, coat rack with a fur cap, filing cabinet, wall clock, a striped rag rug on planks.
//   DUGOUT_IN [-120,0,0]: inside a Soviet log dugout at night (shot 17): round-log walls with moss caulk, a log
//             ceiling on beams, a barrel stove with a glowing door + stovepipe, a table with a brass samovar, mugs and
//             bread, a hanging kerosene lantern, bunks, a rifle rack, a red banner, a frosted window, crate, valenki.
// Shells (walls, floor, ceiling) never cast shadows (the key comes in through them); furniture does.
// Lamp light is faked: emissive parts (colour > 1, bloomed), additive glow sprites and light-pool decals (NOINK).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, planksHD } from "./paint";
import { NOINK } from "./ink";
import { OFFICE, DUGOUT_IN, HEIGHT_ROD, SAMOVAR } from "./story";

type B = Batch;
const TAU = Math.PI * 2;
const M = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const bx = (b: B, mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, bottom), mat);
const cyl = (b: B, mat: THREE.Material, r0: number, r1: number, h: number, m: THREE.Matrix4, seg = 16) => b.add(new THREE.CylinderGeometry(r0, r1, h, seg), mat, m);
const sph = (b: B, mat: THREE.Material, m: THREE.Matrix4, seg = 16) => b.add(new THREE.SphereGeometry(1, seg, Math.max(6, seg >> 1)), mat, m);
/** scale a geometry's uv (cylinders: u around, v along) */
const uvs = <T extends THREE.BufferGeometry>(g: T, su: number, sv: number) => {
  const a = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv);
  return g;
};
const col = (key: string, c: string) => lam("rm_" + key, () => ({ color: c }));
const tex = (key: string, t: () => THREE.Texture, c = "#ffffff") => lam("rm_" + key, () => ({ map: t(), color: c }));
const basics = new Map<string, THREE.MeshBasicMaterial>();
/** emissive (unlit, may exceed 1 so the bloom pass picks it up) */
const glowM = (key: string, r: number, g: number, bl: number, map?: () => THREE.Texture) => {
  let m = basics.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, bl), map: map ? map() : null }); basics.set(key, m); }
  return m;
};
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();

// ---------------- painted textures ----------------
const grainLines = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, dark: string, light: string, vertical = false) => {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = r() < 0.3 ? light : dark; g.lineWidth = U(r, 1, 3);
    const a = U(r, 0, vertical ? w : h), len = U(r, 0.3, 0.9) * (vertical ? h : w), s = U(r, 0, vertical ? h : w), wob = U(r, 2, 6);
    g.beginPath();
    for (let k = 0; k <= 20; k++) {
      const t = s + (len * k) / 20, o = a + Math.sin(k * 0.7 + a) * wob;
      if (vertical) { if (k) g.lineTo(o, t); else g.moveTo(o, t); } else { if (k) g.lineTo(t, o); else g.moveTo(t, o); }
    }
    g.stroke();
  }
};
/** furniture wood: 1 m tile, 4 boards, ochre-orange, thin dark seams */
const woodTex = () => ctex("rmWood", 512, 512, (g, r) => {
  const fills = ["#d48a45", "#cc8240", "#da9550", "#c97c3c"];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = fills[i]; g.fillRect(0, i * 128, 512, 128);
    g.save(); g.beginPath(); g.rect(0, i * 128, 512, 128); g.clip();
    grainLines(g, r, 512, 128, 14, "rgba(120,58,20,0.35)", "rgba(255,225,170,0.25)");
    g.translate(0, i * 128); g.restore();
    g.fillStyle = "rgba(255,230,180,0.3)"; g.fillRect(0, i * 128 + 3, 512, 3);
  }
  for (let i = 0; i < 4; i++) for (let k = 0; k < 10; k++) { // grain per board
    g.strokeStyle = r() < 0.3 ? "rgba(255,225,170,0.22)" : "rgba(115,55,18,0.32)"; g.lineWidth = U(r, 1, 2.5);
    const y = i * 128 + U(r, 10, 118), x = U(r, -100, 400);
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 100, y + U(r, -6, 6), x + 220, y + U(r, -6, 6), x + U(r, 250, 420), y + U(r, -5, 5)); g.stroke();
  }
  for (let i = 0; i <= 4; i++) { g.fillStyle = "#3a1a08"; g.fillRect(0, i * 128 - 2, 512, 4); }
});
/** wainscot: 1 m wide x 1 m tall, two raised panels between stiles, a top rail */
const wainTex = () => ctex("rmWain", 512, 512, (g, r) => {
  g.fillStyle = "#c8763a"; g.fillRect(0, 0, 512, 512);
  grainLines(g, r, 512, 512, 40, "rgba(110,50,15,0.28)", "rgba(255,220,160,0.2)", true);
  for (const x0 of [0, 256]) {
    const x = x0 + 34, y = 70, w = 188, h = 380;
    g.fillStyle = "#d8894a"; g.fillRect(x, y, w, h);
    grainLines(g, r, 512, 512, 0, "", "");
    g.strokeStyle = "rgba(255,225,170,0.55)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); g.lineTo(x + w, y); g.stroke();
    g.strokeStyle = "rgba(90,38,10,0.7)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.stroke();
    g.strokeStyle = "#3a1806"; g.lineWidth = 3; g.strokeRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = "rgba(255,230,180,0.12)"; g.fillRect(x + 20, y + 20, w - 40, h - 40);
    g.strokeStyle = "rgba(90,38,10,0.35)"; g.lineWidth = 2; g.strokeRect(x + 20, y + 20, w - 40, h - 40);
  }
  g.fillStyle = "#3a1806"; g.fillRect(0, 0, 512, 4); g.fillRect(254, 0, 4, 512); g.fillRect(0, 0, 3, 512);
});
/** office wallpaper: sage green, soft stripes and little cream lozenges, 1 m tile */
const paperWallTex = () => ctex("rmPaperWall", 512, 512, (g, r) => {
  g.fillStyle = "#86bfa6"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(60,120,95,0.22)"; g.fillRect(x, 0, 22, 512); g.fillStyle = "rgba(240,255,235,0.18)"; g.fillRect(x + 40, 0, 4, 512); }
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
    const cx = x + 32 + ((y / 64) % 2) * 0, cy = y + 32 + ((x / 64) % 2) * 32;
    g.fillStyle = "#e9e0b8"; g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx + 6, cy); g.lineTo(cx, cy + 9); g.lineTo(cx - 6, cy); g.closePath(); g.fill();
    g.fillStyle = "#c86a4a"; g.beginPath(); g.arc(cx, cy, 2.2, 0, TAU); g.fill();
  }
  for (let i = 0; i < 40; i++) { // age mottling
    const x = r() * 512, y = r() * 512, rad = U(r, 30, 90), gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(255,240,200,0.12)" : "rgba(50,90,70,0.1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
});
/** Finnish rag rug (räsymatto): coloured weft stripes, cream warp fringe at both ends; canvas y = rug length */
const rugTex = () => ctex("rmRug", 512, 1024, (g, r) => {
  const cols = ["#8a8580", "#6f6a66", "#a59c8e", "#5d6670", "#b8ad98", "#7a6a5a"];
  let y = 40;
  while (y < 984) {
    const h = U(r, 18, 70), c = cols[Math.floor(r() * cols.length)];
    g.fillStyle = c; g.fillRect(0, y, 512, h);
    for (let k = 0; k < h * 3; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * 512, y + r() * h, U(r, 6, 18), 3); }
    g.fillStyle = "rgba(40,20,10,0.5)"; g.fillRect(0, y, 512, 2);
    y += h;
  }
  for (const y0 of [0, 984]) { g.fillStyle = "#efe2c4"; g.fillRect(0, y0, 512, 40); for (let x = 4; x < 512; x += 10) { g.fillStyle = "#b89c70"; g.fillRect(x, y0, 3, 40); } }
  g.fillStyle = "#5d5650"; g.fillRect(0, 40, 18, 944); g.fillRect(494, 40, 18, 944);
});
const flagFinTex = () => ctex("rmFlagFin", 360, 220, (g) => {
  g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 360, 220);
  g.fillStyle = "#1f4c9c"; g.fillRect(0, 80, 360, 60); g.fillRect(100, 0, 60, 220);
  for (let x = 0; x < 360; x++) { const s = Math.sin((x / 360) * TAU * 2.2); g.fillStyle = s > 0 ? `rgba(255,255,255,${0.08 * s})` : `rgba(40,40,80,${-0.1 * s})`; g.fillRect(x, 0, 1, 220); }
});
/** little painted landscapes for the frames (k = 0 summer lake, 1 winter pines, 2 evening field) */
const landTex = (k: number) => ctex("rmLand" + k, 256, 200, (g, r) => {
  const sky = [["#7fc0ec", "#d8eef8"], ["#9ab8e0", "#f0d8c0"], ["#f0a060", "#ffe0a0"]][k];
  const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 256, 200);
  if (k === 2) { g.fillStyle = "#fff2c0"; g.beginPath(); g.arc(180, 90, 22, 0, TAU); g.fill(); }
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(U(r, 20, 236), U(r, 20, 60), U(r, 18, 34), 8, 0, 0, TAU); g.fill(); }
  g.fillStyle = ["#5a8f6a", "#8aa0c0", "#a06a5a"][k]; g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(70, 70, 140, 115); g.quadraticCurveTo(200, 85, 256, 112); g.lineTo(256, 200); g.lineTo(0, 200); g.fill();
  g.fillStyle = ["#3a8fc8", "#eef3fa", "#d8a040"][k]; g.fillRect(0, 128, 256, 72);
  if (k === 0) { g.fillStyle = "#4f9a4a"; g.fillRect(0, 160, 256, 40); g.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 10; i++) g.fillRect(U(r, 0, 240), U(r, 132, 156), 18, 2); }
  for (let i = 0; i < 9; i++) { // pines
    const x = U(r, 0, 256), y = U(r, 118, 150), h = U(r, 30, 60);
    g.fillStyle = k === 1 ? "#2f5a4a" : "#2c6a40"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.25, y); g.lineTo(x - h * 0.25, y); g.fill();
    if (k === 1) { g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.1, y - h * 0.6); g.lineTo(x - h * 0.1, y - h * 0.6); g.fill(); }
  }
  if (k === 2) { g.fillStyle = "#b8442e"; g.fillRect(60, 120, 40, 26); g.fillStyle = "#6a2a20"; g.beginPath(); g.moveTo(55, 122); g.lineTo(80, 104); g.lineTo(105, 122); g.fill(); }
  g.strokeStyle = "rgba(40,25,15,0.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 197);
});
const clockTex = () => ctex("rmClock", 256, 256, (g) => {
  g.fillStyle = "#f8f0dc"; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
  g.strokeStyle = "#c89a3a"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke();
  g.strokeStyle = "#221a1a"; g.lineCap = "round";
  for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60, l = i % 5 ? 6 : 16; g.lineWidth = i % 5 ? 2.5 : 7; g.beginPath(); g.moveTo(128 + (100 - l) * Math.cos(a), 128 + (100 - l) * Math.sin(a)); g.lineTo(128 + 100 * Math.cos(a), 128 + 100 * Math.sin(a)); g.stroke(); }
  g.lineWidth = 11; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 52 * Math.cos(-2.2), 128 + 52 * Math.sin(-2.2)); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 82 * Math.cos(-0.6), 128 + 82 * Math.sin(-0.6)); g.stroke();
  g.fillStyle = "#221a1a"; g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill();
});
/** the height rod: 2.2 m white board, a tick every 10 cm (left), bold every 50 cm, full width every metre, no digits */
const rodTex = () => ctex("rmRod", 128, 1024, (g) => {
  const H = 1024, pm = H / 2.2;
  g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 128, H);
  g.fillStyle = "rgba(200,180,140,0.25)"; g.fillRect(100, 0, 28, H);
  for (let i = 0; i <= 22; i++) {
    const y = H - i * pm * 0.1, bold = i % 5 === 0, metre = i % 10 === 0;
    g.fillStyle = "#141010";
    if (metre) g.fillRect(0, y - 4, 128, 8); else if (bold) g.fillRect(0, y - 3.5, 92, 7); else g.fillRect(0, y - 1.5, 48, 3);
  }
  for (let i = 0; i < 220; i++) { if (i % 10) { const y = H - i * pm * 0.01; g.fillStyle = "rgba(20,16,16,0.7)"; g.fillRect(0, y - 0.6, i % 5 ? 14 : 24, 1.2); } }
  g.fillStyle = "#3a2a20"; g.fillRect(0, 0, 4, H); g.fillRect(124, 0, 4, H);
});
const paperTex = (k: number) => ctex("rmPaper" + k, 128, 160, (g, r) => {
  g.fillStyle = k ? "#f3ead2" : "#fbf6e8"; g.fillRect(0, 0, 128, 160);
  g.fillStyle = "rgba(60,60,90,0.5)";
  for (let y = 22; y < 150; y += 11) { const w = U(r, 50, 100); g.fillRect(14, y, w, 2.5); }
  if (k) { g.strokeStyle = "rgba(190,40,40,0.75)"; g.lineWidth = 4; g.beginPath(); g.arc(92, 126, 16, 0, TAU); g.stroke(); }
});
/** snowy daylight through the office window (emissive) */
const snowWinTex = () => ctex("rmSnowWin", 256, 320, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "#9fc8f0"); gr.addColorStop(1, "#e8f2fb"); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  for (let i = 0; i < 12; i++) { const x = U(r, -10, 266), h = U(r, 60, 140), y = 215; g.fillStyle = "#6f9ab4"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.22, y); g.lineTo(x - h * 0.22, y); g.fill();
    g.fillStyle = "#f4f9ff"; for (let t = 0.25; t < 1; t += 0.25) { g.beginPath(); g.moveTo(x - h * 0.22 * t, y - h + h * t); g.lineTo(x, y - h + h * t - 8); g.lineTo(x + h * 0.22 * t, y - h + h * t); g.fill(); } }
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(0, 220); g.quadraticCurveTo(128, 195, 256, 222); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(r() * 256, r() * 220, U(r, 1.2, 2.6), 0, TAU); g.fill(); }
  const fr = g.createRadialGradient(128, 160, 90, 128, 160, 190); fr.addColorStop(0, "rgba(255,255,255,0)"); fr.addColorStop(1, "rgba(255,255,255,0.6)"); g.fillStyle = fr; g.fillRect(0, 0, 256, 320);
});
/** night snow through a frosted dugout pane (emissive, blue) */
const frostWinTex = () => ctex("rmFrostWin", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2a4a98"); gr.addColorStop(1, "#6f94d8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#c8d8f6"; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(120, 160, 256, 196); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
  for (let i = 0; i < 50; i++) { g.fillStyle = "rgba(240,246,255,0.9)"; g.beginPath(); g.arc(r() * 256, r() * 180, U(r, 1.2, 2.8), 0, TAU); g.fill(); }
  const fr = g.createRadialGradient(128, 128, 60, 128, 128, 180); fr.addColorStop(0, "rgba(230,240,255,0)"); fr.addColorStop(1, "rgba(230,240,255,0.9)"); g.fillStyle = fr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const a = r() * TAU, x = 128 + Math.cos(a) * 125, y = 128 + Math.sin(a) * 125; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * U(r, 15, 40), y - Math.sin(a) * U(r, 15, 40)); g.stroke(); }
});
/** dugout logs: u around the log, v along it (canvas y), 1.5 m per tile; ochre bark with long dark cracks */
const logTex = () => ctex("rmLog", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#a8632e"); gr.addColorStop(0.5, "#c47a3c"); gr.addColorStop(1, "#a8632e");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, y = r() * 512, l = U(r, 40, 200);
    g.strokeStyle = r() < 0.35 ? "rgba(240,190,120,0.35)" : "rgba(70,32,10,0.55)"; g.lineWidth = U(r, 1.5, 4);
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + U(r, -6, 6), y + l / 3, x + U(r, -6, 6), y + (2 * l) / 3, x + U(r, -4, 4), y + l); g.stroke();
  }
  for (let i = 0; i < 5; i++) { const x = r() * 256, y = r() * 512; g.fillStyle = "#5a2a0e"; g.beginPath(); g.ellipse(x, y, 6, 10, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(230,170,100,0.5)"; g.lineWidth = 2; g.stroke(); }
});
const blanketTex = () => ctex("rmBlanket", 256, 256, (g, r) => {
  g.fillStyle = "#7a8296"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,30,0.1)"; g.fillRect(r() * 256, r() * 256, 3, 3); }
  for (const y of [28, 44, 212, 228]) { g.fillStyle = "#3a3f5a"; g.fillRect(0, y, 256, 8); }
  g.fillStyle = "#b8343a"; g.fillRect(0, 36, 256, 4); g.fillRect(0, 220, 256, 4);
});
const bannerTex = () => ctex("rmBanner", 256, 320, (g) => {
  g.fillStyle = "#c8262a"; g.fillRect(0, 0, 256, 320);
  for (let x = 0; x < 256; x++) { const s = Math.sin((x / 256) * TAU * 2.5); g.fillStyle = s > 0 ? `rgba(255,200,180,${0.1 * s})` : `rgba(70,0,10,${-0.16 * s})`; g.fillRect(x, 0, 1, 320); }
  g.fillStyle = "#f2c230"; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 26 : 64; g.lineTo(128 + rr * Math.cos(a), 140 + rr * Math.sin(a)); }
  g.closePath(); g.fill(); g.strokeStyle = "rgba(120,60,0,0.6)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 256, 14); g.fillRect(0, 296, 256, 24);
  for (let x = 4; x < 256; x += 12) { g.fillStyle = "#b8901e"; g.fillRect(x, 300, 5, 20); }
});
const ironTex = () => ctex("rmIron", 256, 256, (g, r) => {
  g.fillStyle = "#4e4a58"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, rad = U(r, 10, 40), gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(150,70,30,0.55)" : "rgba(110,110,140,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let y = 0; y < 256; y += 64) { g.fillStyle = "#2a2630"; g.fillRect(0, y, 256, 4); for (let x = 16; x < 256; x += 32) { g.fillStyle = "#77707e"; g.beginPath(); g.arc(x, y + 10, 3.5, 0, TAU); g.fill(); } }
});
/** Finnish tiled stove (kakluuni): cream glazed tiles with green borders */
const tileTex = () => ctex("rmTile", 256, 256, (g, r) => {
  g.fillStyle = "#3a5a4a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const px = x * 64 + 3, py = y * 64 + 3;
    g.fillStyle = ["#f2e6c8", "#efe0bc", "#f5ebd2"][Math.floor(r() * 3)]; g.fillRect(px, py, 58, 58);
    g.strokeStyle = "#5f9a7a"; g.lineWidth = 4; g.strokeRect(px + 9, py + 9, 40, 40);
    g.fillStyle = "#c8673a"; g.beginPath(); g.arc(px + 29, py + 29, 6, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(px + 4, py + 4, 18, 5);
  }
});
const glowTex = () => ctex("rmGlow", 128, 128, (g) => {
  const im = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const u = Math.hypot(x - 63.5, y - 63.5) / 64, a = Math.max(0, 0.6 * Math.exp(-((u / 0.22) ** 2)) + 0.4 * Math.exp(-((u / 0.55) ** 2)) - 0.012 * u);
    const i = (y * 128 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a) * Math.min(1, (1 - u) * 4));
  }
  g.putImageData(im, 0, 0);
});
const fireTex = () => ctex("rmFire", 128, 128, (g, r) => {
  const gr = g.createRadialGradient(64, 90, 5, 64, 80, 80); gr.addColorStop(0, "#fff2b0"); gr.addColorStop(0.4, "#ffb040"); gr.addColorStop(1, "#c83a10");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#2a1410"; for (let x = 8; x < 128; x += 24) g.fillRect(x, 0, 8, 128); // the grate slots read through the glow
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(255,255,220,0.6)"; g.beginPath(); g.arc(r() * 128, 70 + r() * 50, U(r, 3, 7), 0, TAU); g.fill(); }
});

// ---------------- light sprites / pools (NOINK, additive) ----------------
class Fx {
  g = new THREE.Group();
  sprite(x: number, y: number, z: number, size: number, c: [number, number, number]) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(...c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
    s.position.set(x, y, z); s.scale.set(size, size, 1); this.g.add(s);
  }
  /** a light pool on a surface: plane through (x,y,z) with normal n */
  pool(x: number, y: number, z: number, w: number, h: number, n: "y" | "z" | "x" | "-x", c: [number, number, number]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(...c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
    m.position.set(x, y, z);
    if (n === "y") m.rotation.x = -Math.PI / 2; else if (n === "x") m.rotation.y = Math.PI / 2; else if (n === "-x") m.rotation.y = -Math.PI / 2;
    this.g.add(m);
  }
  done(root: THREE.Object3D) { this.g.traverse((o) => { o.layers.set(NOINK); o.frustumCulled = false; }); root.add(this.g); }
}

// ======================================================================================================
// OFFICE
// ======================================================================================================
const office = (root: THREE.Object3D) => {
  const [cx] = OFFICE, X0 = cx - 3.5, X1 = cx + 3.5, ZB = -2.6, ZF = 2.0, H = 3.0;
  const shell = new Batch(), b = new Batch(), glow = new Batch(), fx = new Fx();
  const wall = tex("paperWall", paperWallTex), wain = tex("wain", wainTex), wood = tex("wood", woodTex), trim = tex("trim", woodTex, "#c07040");
  const floor = lam("rm_floor", () => ({ map: planksHD(), color: "#e8b080" }));
  const dark = tex("darkWood", woodTex, "#8a5a3a");
  // ---- shell ----
  bx(shell, floor, X0 - 0.1, -0.1, ZB - 0.15, X1 + 0.1, 0.02, ZF, 2);
  bx(shell, wall, X0 - 0.1, 0, ZB - 0.15, X1 + 0.1, H, ZB, 1);                // back wall
  bx(shell, wall, X0 - 0.12, 0, ZB - 0.15, X0, H, ZF, 1);                      // left
  bx(shell, wall, X1, 0, ZB - 0.15, X1 + 0.12, H, ZF, 1);                      // right
  bx(shell, col("ceil", "#efe2c4"), X0 - 0.12, H, ZB - 0.15, X1 + 0.12, H + 0.1, ZF, 0, true);
  // wainscot + chair rail + skirting + crown on the three walls
  bx(shell, wain, X0, 0.02, ZB, X1, 1.0, ZB + 0.03, 1);
  bx(shell, wain, X0, 0.02, ZB, X0 + 0.03, 1.0, ZF, 1);
  bx(shell, wain, X1 - 0.03, 0.02, ZB, X1, 1.0, ZF, 1);
  bx(shell, trim, X0, 0.98, ZB, X1, 1.06, ZB + 0.07); bx(shell, trim, X0, 0.98, ZB, X0 + 0.07, 1.06, ZF); bx(shell, trim, X1 - 0.07, 0.98, ZB, X1, 1.06, ZF);
  bx(shell, dark, X0, 0.02, ZB, X1, 0.16, ZB + 0.06); bx(shell, dark, X0, 0.02, ZB, X0 + 0.06, 0.16, ZF); bx(shell, dark, X1 - 0.06, 0.02, ZB, X1, 0.16, ZF);
  bx(shell, trim, X0, H - 0.12, ZB, X1, H, ZB + 0.09); bx(shell, trim, X0, H - 0.12, ZB, X0 + 0.09, H, ZF); bx(shell, trim, X1 - 0.09, H - 0.12, ZB, X1, H, ZF);
  // ceiling beams
  for (const z of [-1.5, 0.2]) bx(shell, dark, X0, H - 0.18, z - 0.08, X1, H, z + 0.08, 0, true);

  // ---- window (back wall, left of the clerk): frame, muntins, sill, curtains; daylight glass ----
  const wx0 = cx - 2.55, wx1 = cx - 1.45, wy0 = 1.05, wy1 = 2.35;
  b.add(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), glowM("snowWin", 1.55, 1.55, 1.6, snowWinTex), M((wx0 + wx1) / 2, (wy0 + wy1) / 2, ZB + 0.012));
  const frame = col("winFrame", "#f4ecd8");
  bx(b, frame, wx0 - 0.08, wy0 - 0.06, ZB, wx1 + 0.08, wy0, ZB + 0.06); bx(b, frame, wx0 - 0.08, wy1, ZB, wx1 + 0.08, wy1 + 0.08, ZB + 0.06);
  bx(b, frame, wx0 - 0.08, wy0, ZB, wx0, wy1, ZB + 0.06); bx(b, frame, wx1, wy0, ZB, wx1 + 0.08, wy1, ZB + 0.06);
  bx(b, frame, (wx0 + wx1) / 2 - 0.03, wy0, ZB, (wx0 + wx1) / 2 + 0.03, wy1, ZB + 0.05);
  for (const t of [0.33, 0.66]) bx(b, frame, wx0, wy0 + (wy1 - wy0) * t - 0.02, ZB, wx1, wy0 + (wy1 - wy0) * t + 0.02, ZB + 0.04);
  bx(b, trim, wx0 - 0.14, wy0 - 0.1, ZB, wx1 + 0.14, wy0 - 0.04, ZB + 0.16);   // sill
  b.add(new THREE.CylinderGeometry(0.02, 0.02, wx1 - wx0 + 0.7, 8).rotateZ(Math.PI / 2), col("brass", "#d9a441"), M((wx0 + wx1) / 2, wy1 + 0.18, ZB + 0.12));
  const curtain = tex("curtain", () => ctex("rmCurtain", 128, 256, (g) => {
    g.fillStyle = "#b8343a"; g.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 128; x++) { const s = Math.sin((x / 128) * TAU * 3); g.fillStyle = s > 0 ? `rgba(255,200,170,${0.14 * s})` : `rgba(60,0,10,${-0.2 * s})`; g.fillRect(x, 0, 1, 256); }
    g.fillStyle = "#e9c46a"; g.fillRect(0, 236, 128, 8);
  }));
  for (const s of [-1, 1]) {
    const x = s < 0 ? wx0 - 0.18 : wx1 + 0.18;
    const cg = new THREE.CylinderGeometry(0.11, 0.15, wy1 - 0.5 + 0.18, 14, 1); // gathered curtain
    b.add(cg, curtain, M(x, (wy1 + 0.18 + 0.5) / 2, ZB + 0.14, 0, 0, 0, 1, 1, 0.55));
  }
  // a pot of geranium on the sill
  cyl(b, col("pot", "#c8643a"), 0.07, 0.055, 0.12, M(wx1 - 0.2, wy0 - 0.04 + 0.06, ZB + 0.1));
  for (const [dx, dy, s] of [[0, 0.18, 0.09], [-0.06, 0.15, 0.06], [0.06, 0.16, 0.065]] as const) sph(b, col("leaf", "#4f9a3a"), M(wx1 - 0.2 + dx, wy0 - 0.04 + dy, ZB + 0.1, 0, 0, 0, s, s * 0.8, s));
  for (const [dx, dy] of [[0.02, 0.27], [-0.05, 0.23], [0.06, 0.24]] as const) sph(b, col("bloom", "#e23a3a"), M(wx1 - 0.2 + dx, wy0 - 0.04 + dy, ZB + 0.12, 0, 0, 0, 0.035, 0.035, 0.035));
  fx.pool((wx0 + wx1) / 2, 0.03, ZB + 0.9, 1.6, 1.6, "y", [0.18, 0.22, 0.3]); // cool daylight patch on the floor

  // ---- the Finnish flag, pinned to the wall between window and rod, a portrait-free landscape under it ----
  const fX = cx - 0.45, fY = 2.12;
  b.add(new THREE.PlaneGeometry(0.86, 0.53, 8, 1), tex("flagFin", flagFinTex), M(fX, fY, ZB + 0.012));
  cyl(b, col("brass", "#d9a441"), 0.014, 0.014, 1.02, M(fX, fY + 0.29, ZB + 0.04, 0, 0, Math.PI / 2), 8);
  for (const s of [-1, 1]) sph(b, col("brass", "#d9a441"), M(fX + s * 0.52, fY + 0.29, ZB + 0.04, 0, 0, 0, 0.03, 0.03, 0.03));
  const pframe = (x: number, y: number, w: number, h: number, k: number, gold = false) => {
    const fm = gold ? col("gilt", "#d8a43a") : dark, t = 0.05;
    b.add(new THREE.PlaneGeometry(w, h), tex("land" + k, () => landTex(k)), M(x, y, ZB + 0.025));
    bx(b, fm, x - w / 2 - t, y - h / 2 - t, ZB, x + w / 2 + t, y - h / 2, ZB + 0.045); bx(b, fm, x - w / 2 - t, y + h / 2, ZB, x + w / 2 + t, y + h / 2 + t, ZB + 0.045);
    bx(b, fm, x - w / 2 - t, y - h / 2, ZB, x - w / 2, y + h / 2, ZB + 0.045); bx(b, fm, x + w / 2, y - h / 2, ZB, x + w / 2 + t, y + h / 2, ZB + 0.045);
  };
  pframe(cx - 0.45, 1.5, 0.5, 0.38, 0, true);
  pframe(cx + 2.0, 1.75, 0.62, 0.48, 1);
  pframe(cx - 3.0, 1.7, 0.42, 0.34, 2, true);
  pframe(cx + 1.45, 2.5, 0.36, 0.28, 2);

  // ---- the height rod (white board on a wooden backer + foot block, sliding head-bar at 1.55 m) ----
  const [rx, , rz] = HEIGHT_ROD;
  bx(b, dark, rx - 0.15, 0.02, ZB, rx + 0.15, 2.32, rz - 0.02);                       // backer plank to the wall
  b.add(boxGeo(V(rx - 0.11, 0.02, rz - 0.02), V(rx + 0.11, 2.22, rz + 0.02)), tex("rod", rodTex));
  bx(b, dark, rx - 0.22, 0.02, ZB, rx + 0.22, 0.1, rz + 0.12);                        // foot block
  bx(b, trim, rx - 0.17, 2.22, ZB, rx + 0.17, 2.3, rz + 0.04);                        // cap
  bx(b, wood, rx - 0.13, 1.5, rz + 0.02, rx + 0.13, 1.6, rz + 0.07);                  // slider
  bx(b, wood, rx - 0.46, 1.535, rz - 0.02, rx - 0.11, 1.575, rz + 0.06);              // head-bar over Simo's head
  sph(b, col("brass", "#d9a441"), M(rx + 0.09, 1.55, rz + 0.08, 0, 0, 0, 0.022, 0.022, 0.022));

  // ---- wall clock (right of the rod, high) ----
  const ckx = cx + 2.0, cky = 2.52;
  b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 32).rotateX(Math.PI / 2), dark, M(ckx, cky, ZB + 0.03));
  b.add(new THREE.CircleGeometry(0.16, 32), tex("clock", clockTex), M(ckx, cky, ZB + 0.062));
  // ---- wall sconce right of the rod, glowing ----
  const scx = cx + 1.42, scy = 1.95;
  bx(b, col("brass", "#d9a441"), scx - 0.05, scy - 0.12, ZB, scx + 0.05, scy + 0.02, ZB + 0.03);
  cyl(b, col("brass", "#d9a441"), 0.012, 0.012, 0.16, M(scx, scy - 0.05, ZB + 0.09, Math.PI / 2, 0, 0), 8);
  glow.add(new THREE.CylinderGeometry(0.06, 0.1, 0.13, 18), glowM("shade", 2.4, 1.0, 0.25), M(scx, scy + 0.03, ZB + 0.17));
  fx.sprite(scx, scy + 0.03, ZB + 0.22, 0.9, [0.55, 0.36, 0.16]);
  fx.pool(scx, scy + 0.1, ZB + 0.008, 1.3, 1.5, "z", [0.35, 0.22, 0.08]);

  // ---- tiled corner stove (right back corner) ----
  const sx = X1 - 0.55, sz = ZB + 0.55;
  b.add(uvs(new THREE.CylinderGeometry(0.42, 0.42, 2.1, 28, 1), 4, 4), tex("tile", tileTex), M(sx, 0.22 + 1.05, sz));
  cyl(b, col("stoveBase", "#3a5a4a"), 0.46, 0.48, 0.22, M(sx, 0.13, sz), 28);
  cyl(b, col("stoveTop", "#e8d8b0"), 0.5, 0.44, 0.12, M(sx, 2.38, sz), 28);
  cyl(b, col("stoveTop", "#e8d8b0"), 0.36, 0.48, 0.14, M(sx, 2.5, sz), 28);
  bx(b, tex("iron", ironTex), sx - 0.13, 0.55, sz + 0.37, sx + 0.13, 0.82, sz + 0.44);
  bx(b, tex("iron", ironTex), sx - 0.1, 1.3, sz + 0.38, sx + 0.1, 1.48, sz + 0.44);
  glow.add(new THREE.PlaneGeometry(0.16, 0.06), glowM("emberSlot", 4.0, 1.6, 0.4), M(sx, 0.6, sz + 0.442));
  fx.sprite(sx, 0.62, sz + 0.5, 0.6, [0.5, 0.22, 0.05]);
  // ---- filing cabinet + files (left wall) ----
  const fcx = X0 + 0.3;
  bx(b, col("cab", "#6f8a4a"), X0 + 0.03, 0.02, -1.1, X0 + 0.58, 1.32, -0.45);
  for (let i = 0; i < 4; i++) {
    const y0 = 0.08 + i * 0.31;
    bx(b, col("cabFront", "#86a45a"), fcx + 0.28, y0, -1.06, fcx + 0.3, y0 + 0.27, -0.49);
    bx(b, col("brass", "#d9a441"), fcx + 0.3, y0 + 0.15, -0.82, fcx + 0.33, y0 + 0.18, -0.72);
    bx(b, col("label", "#f4ecd8"), fcx + 0.3, y0 + 0.2, -0.81, fcx + 0.305, y0 + 0.24, -0.73);
  }
  for (let i = 0; i < 4; i++) bx(b, col(["fileA", "fileB", "fileC", "fileD"][i], ["#c8643a", "#3f6fb5", "#e9c46a", "#4f8a5a"][i]), X0 + 0.1, 1.32 + i * 0.045, -1.0 + i * 0.02, X0 + 0.48, 1.36 + i * 0.045, -0.62 + i * 0.01);
  // ---- coat rack + fur cap + greatcoat (left back corner) ----
  const crx = X0 + 0.55, crz = ZB + 0.5;
  cyl(b, dark, 0.03, 0.035, 1.9, M(crx, 0.97, crz), 10);
  for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; b.add(new THREE.CylinderGeometry(0.02, 0.03, 0.5, 8).rotateZ(Math.PI / 2 - 0.5), dark, M(crx + 0.16 * Math.cos(a), 0.12, crz + 0.16 * Math.sin(a), 0, -a, 0)); }
  for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4 + 0.4; cyl(b, col("brass", "#d9a441"), 0.012, 0.012, 0.2, M(crx + 0.08 * Math.cos(a), 1.78, crz + 0.08 * Math.sin(a), Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9), 6); }
  sph(b, col("brass", "#d9a441"), M(crx, 1.93, crz, 0, 0, 0, 0.045, 0.045, 0.045));
  b.add(new THREE.CylinderGeometry(0.1, 0.3, 1.15, 16, 1), col("coat", "#6a7a5a"), M(crx + 0.06, 1.18, crz + 0.12));
  cyl(b, col("coatBelt", "#5a3a22"), 0.2, 0.2, 0.06, M(crx + 0.06, 1.12, crz + 0.12), 16);
  sph(b, col("fur", "#7a5032"), M(crx - 0.08, 1.95, crz + 0.04, 0, 0, 0, 0.13, 0.11, 0.13));
  cyl(b, col("furBand", "#5a3a22"), 0.14, 0.14, 0.07, M(crx - 0.08, 1.9, crz + 0.04), 16);
  // ---- bench for the recruits (right wall) + a stack of rifles? no: a hat box and a crate of papers ----
  bx(b, wood, X1 - 0.45, 0.42, -1.2, X1 - 0.05, 0.47, 0.9);
  for (const z of [-1.1, 0.8]) bx(b, dark, X1 - 0.42, 0.02, z - 0.04, X1 - 0.08, 0.42, z + 0.04);
  bx(b, col("crate", "#c88a4a"), X1 - 0.4, 0.47, 0.2, X1 - 0.1, 0.67, 0.55);

  // ---- the clerk's desk (in front of him), papers, stamp, inkwell + pen, ledger, desk lamp ----
  const dx0 = 118.5, dx1 = 120.0, dz0 = -0.42, dz1 = 0.24, dy = 0.78;
  bx(b, tex("deskTop", woodTex, "#e8a060"), dx0 - 0.04, dy - 0.05, dz0 - 0.03, dx1 + 0.04, dy, dz1 + 0.04, 1);
  bx(b, wood, dx0, 0.08, dz1 - 0.06, dx1, dy - 0.05, dz1, 1);                         // modesty panel (toward the lens)
  const panelM = tex("deskPanel", wainTex, "#e0a070");
  b.add(new THREE.PlaneGeometry(dx1 - dx0 - 0.1, dy - 0.2), panelM, M((dx0 + dx1) / 2, (dy + 0.1) / 2, dz1 + 0.003));
  for (const x of [dx0, dx1 - 0.06]) bx(b, dark, x, 0.02, dz0, x + 0.06, dy - 0.05, dz1);
  bx(b, dark, dx0 - 0.03, 0.02, dz1 - 0.08, dx1 + 0.03, 0.1, dz1 + 0.02);           // plinth
  const pz = (dz0 + dz1) / 2;
  const paper = (x: number, z: number, a: number, k: number, h = 0) => b.add(new THREE.BoxGeometry(0.21, 0.006, 0.28), tex("paper" + k, () => paperTex(k)), M(x, dy + 0.004 + h, z, 0, a, 0));
  paper(119.35, pz + 0.02, 0.12, 0); paper(119.42, pz + 0.04, -0.2, 1, 0.007); paper(119.62, pz - 0.05, 0.4, 0, 0.0);
  for (let i = 0; i < 5; i++) paper(119.82, pz - 0.12, 0.05 * i - 0.1, i % 2, 0.007 * i);
  bx(b, col("ledger", "#2f5f8a"), 119.0, dy, pz - 0.15, 119.3, dy + 0.05, pz + 0.07);
  bx(b, col("ledgerPg", "#f4ecd8"), 119.01, dy + 0.005, pz - 0.14, 119.29, dy + 0.045, pz + 0.06);
  // ink stamp + pad
  bx(b, col("pad", "#3a3f6a"), 119.58, dy, pz + 0.08, 119.72, dy + 0.02, pz + 0.18);
  bx(b, col("stampBase", "#4a3a2a"), 119.65, dy, pz - 0.2, 119.71, dy + 0.035, pz - 0.15);
  cyl(b, col("stampHandle", "#a8442e"), 0.015, 0.012, 0.07, M(119.68, dy + 0.07, pz - 0.175), 10);
  sph(b, col("stampHandle", "#a8442e"), M(119.68, dy + 0.115, pz - 0.175, 0, 0, 0, 0.025, 0.025, 0.025));
  // inkwell + pen
  cyl(b, col("inkwell", "#2a3a7a"), 0.03, 0.04, 0.05, M(119.15, dy + 0.025, pz + 0.12), 14);
  cyl(b, col("brass", "#d9a441"), 0.018, 0.018, 0.015, M(119.15, dy + 0.055, pz + 0.12), 12);
  cyl(b, col("pen", "#1f1a24"), 0.005, 0.006, 0.17, M(119.17, dy + 0.11, pz + 0.12, 0.35, 0, -0.35), 6);
  // desk lamp (left end of the desk), glowing shade
  const lx = 118.72, lz = pz - 0.06;
  cyl(b, col("brass", "#d9a441"), 0.08, 0.09, 0.025, M(lx, dy + 0.013, lz), 18);
  cyl(b, col("brass", "#d9a441"), 0.012, 0.012, 0.36, M(lx, dy + 0.2, lz), 8);
  glow.add(new THREE.CylinderGeometry(0.075, 0.15, 0.16, 22, 1), glowM("shade", 2.4, 1.0, 0.25), M(lx, dy + 0.42, lz));
  b.add(new THREE.CylinderGeometry(0.076, 0.151, 0.025, 22, 1, true), col("shadeRim", "#2f6a43"), M(lx, dy + 0.35, lz)); // green trim band
  fx.sprite(lx, dy + 0.42, lz + 0.05, 1.3, [0.6, 0.38, 0.15]);
  fx.pool(lx + 0.25, dy + 0.006, lz + 0.02, 1.0, 0.75, "y", [0.42, 0.27, 0.1]);
  fx.pool(lx, 0.9, ZB + 0.01, 2.2, 1.8, "z", [0.22, 0.14, 0.05]);
  // a telephone (candlestick) at the right end
  cyl(b, col("phone", "#1f1a24"), 0.045, 0.055, 0.02, M(119.9, dy + 0.01, pz + 0.12), 14);
  cyl(b, col("phone", "#1f1a24"), 0.012, 0.014, 0.22, M(119.9, dy + 0.12, pz + 0.12), 10);
  b.add(new THREE.CylinderGeometry(0.03, 0.02, 0.05, 12).rotateX(-0.6), col("phone", "#1f1a24"), M(119.9, dy + 0.24, pz + 0.14));

  // ---- rugs on the planks ----
  b.add(new THREE.BoxGeometry(1.0, 0.012, 2.6), tex("rug", rugTex), M(cx + 0.55, 0.026, -0.9));
  b.add(new THREE.BoxGeometry(0.75, 0.012, 1.7), tex("rug", rugTex), M(cx - 2.2, 0.026, -0.6, 0, Math.PI / 2, 0));
  // ---- overhead lamp: enamel shade + bulb ----
  cyl(b, dark, 0.008, 0.008, 0.55, M(cx + 0.2, H - 0.28, -0.6), 6);
  b.add(new THREE.CylinderGeometry(0.06, 0.24, 0.12, 22, 1, true), lam("rm_enamel", () => ({ color: "#2f6a43", side: THREE.DoubleSide })), M(cx + 0.2, H - 0.6, -0.6));
  sph(glow, glowM("bulb", 4, 3, 1.6), M(cx + 0.2, H - 0.66, -0.6, 0, 0, 0, 0.05, 0.05, 0.05));
  fx.sprite(cx + 0.2, H - 0.68, -0.6, 1.4, [0.4, 0.27, 0.12]);
  fx.pool(cx + 0.2, 0.03, -0.6, 2.6, 2.6, "y", [0.2, 0.13, 0.05]);

  shell.build(root, false); b.build(root); glow.build(root); fx.done(root);
};

// ======================================================================================================
// DUGOUT
// ======================================================================================================
const dugout = (root: THREE.Object3D) => {
  const [cx] = DUGOUT_IN, X0 = cx - 3, X1 = cx + 3, ZB = -2.8, ZF = 1.8, H = 2.3, R = 0.12;
  const shell = new Batch(), b = new Batch(), glow = new Batch(), fx = new Fx();
  const log = tex("log", logTex), logD = tex("logD", logTex, "#c89070"), moss = col("moss", "#5f7a3a"), beam = tex("beam", logTex, "#d8946a");
  const wood = tex("dWood", woodTex, "#e0a070"), plank = lam("rm_dFloor", () => ({ map: planksHD(), color: "#b47a58" }));
  const logX = (y: number, z: number, x0: number, x1: number, m = log, r = R) => shell.add(uvs(new THREE.CylinderGeometry(r, r * 1.04, x1 - x0, 14, 1), 1, (x1 - x0) / 1.5).rotateZ(Math.PI / 2), m, M((x0 + x1) / 2, y, z));
  const logZ = (y: number, x: number, z0: number, z1: number, m = log, r = R) => shell.add(uvs(new THREE.CylinderGeometry(r, r * 1.04, z1 - z0, 14, 1), 1, (z1 - z0) / 1.5).rotateX(Math.PI / 2), m, M(x, y, (z0 + z1) / 2));
  // ---- floor: worn planks with an earth margin ----
  bx(shell, plank, X0 - 0.3, -0.1, ZB - 0.3, X1 + 0.3, 0.02, ZF, 2);
  // ---- walls: stacked round logs, moss caulk in every seam ----
  const n = Math.ceil(H / (2 * R * 0.92));
  for (let i = 0; i < n; i++) {
    const y = R + i * 2 * R * 0.92, m = i % 3 === 1 ? logD : log;
    logX(y, ZB - R, X0 - 0.3, X1 + 0.3, m);
    logZ(y, X0 - R, ZB - 0.3, ZF, i % 2 ? log : logD);
    logZ(y, X1 + R, ZB - 0.3, ZF, i % 2 ? logD : log);
    if (i) { // caulk
      const yc = y - R * 0.92;
      shell.add(new THREE.CylinderGeometry(0.035, 0.035, X1 - X0 + 0.6, 6).rotateZ(Math.PI / 2), moss, M(cx, yc, ZB - R + 0.06));
      shell.add(new THREE.CylinderGeometry(0.035, 0.035, ZF - ZB + 0.3, 6).rotateX(Math.PI / 2), moss, M(X0 - R + 0.06, yc, (ZB + ZF) / 2 - 0.15));
      shell.add(new THREE.CylinderGeometry(0.035, 0.035, ZF - ZB + 0.3, 6).rotateX(Math.PI / 2), moss, M(X1 + R - 0.06, yc, (ZB + ZF) / 2 - 0.15));
    }
  }
  // ---- ceiling: logs front-to-back on cross beams, two posts ----
  for (let x = X0 - 0.1; x <= X1 + 0.1; x += 2 * R * 0.95) logZ(H + R, x, ZB - 0.3, ZF + 0.1, Math.round(x * 4) % 2 ? log : logD);
  for (const z of [-2.0, -0.35, 1.2]) logX(H - 0.1, z, X0 - 0.2, X1 + 0.2, beam, 0.11);
  for (const [x, z] of [[X0 + 0.55, -0.35], [X1 - 0.5, -0.35]] as const) shell.add(uvs(new THREE.CylinderGeometry(0.1, 0.11, H, 14), 1, 1.5), beam, M(x, H / 2, z));

  // ---- table with the samovar, mugs, bread ----
  const tx0 = cx - 1.7, tx1 = cx - 0.55, tz0 = -1.45, tz1 = -0.95, ty = 0.8;
  bx(b, tex("tableTop", woodTex, "#f0b070"), tx0, ty - 0.06, tz0, tx1, ty, tz1, 1);
  for (const [x, z] of [[tx0 + 0.05, tz0 + 0.05], [tx1 - 0.05, tz0 + 0.05], [tx0 + 0.05, tz1 - 0.05], [tx1 - 0.05, tz1 - 0.05]] as const) cyl(b, wood, 0.035, 0.04, ty - 0.06, M(x, (ty - 0.06) / 2, z), 8);
  bx(b, wood, tx0 + 0.05, 0.18, tz1 - 0.07, tx1 - 0.05, 0.24, tz1 - 0.03);
  // a cloth runner
  b.add(new THREE.BoxGeometry(0.5, 0.006, 0.52), tex("runner", () => ctex("rmRunner", 128, 128, (g) => {
    g.fillStyle = "#f2e6cc"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#c8323a";
    for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 6, 128); g.fillRect(0, i, 128, 6); }
  })), M(SAMOVAR[0] - 0.05, ty + 0.003, (tz0 + tz1) / 2));
  // samovar
  const [smx, , smz] = SAMOVAR, sy = ty + 0.006, brass = tex("samBrass", () => ctex("rmBrass", 256, 64, (g) => {
    const gr = g.createLinearGradient(0, 0, 256, 0);
    for (const [t, c] of [[0, "#a86a1a"], [0.15, "#f2c45a"], [0.22, "#fff0b0"], [0.3, "#e8b040"], [0.6, "#b87a22"], [0.85, "#e0a840"], [1, "#a86a1a"]] as const) gr.addColorStop(t, c);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
  }));
  const prof = [[0, 0], [0.09, 0], [0.095, 0.02], [0.06, 0.035], [0.045, 0.07], [0.07, 0.09], [0.125, 0.12], [0.14, 0.18], [0.135, 0.27], [0.115, 0.31],
    [0.07, 0.33], [0.075, 0.345], [0.06, 0.36], [0.035, 0.365], [0.03, 0.38], [0, 0.38]].map(([r, y]) => new THREE.Vector2(r, y));
  b.add(new THREE.LatheGeometry(prof, 28), brass, M(smx, sy, smz));
  cyl(b, brass, 0.13, 0.13, 0.015, M(smx, sy + 0.2, smz), 28);                        // body ring
  for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.045, 0.011, 8, 16, Math.PI), col("handleWood", "#3a2216"), M(smx + s * 0.14, sy + 0.27, smz, 0, 0, s * -Math.PI / 2));
  // spigot toward the lens
  const spz = smz + 0.13;
  b.add(new THREE.CylinderGeometry(0.012, 0.016, 0.1, 10).rotateX(Math.PI / 2), brass, M(smx, sy + 0.1, spz + 0.04));
  cyl(b, brass, 0.008, 0.012, 0.04, M(smx, sy + 0.08, spz + 0.09), 8);
  b.add(new THREE.BoxGeometry(0.06, 0.014, 0.014), col("handleWood", "#3a2216"), M(smx, sy + 0.125, spz + 0.06));
  // teapot on the crown
  const tp = [[0, 0], [0.05, 0], [0.07, 0.03], [0.072, 0.06], [0.05, 0.09], [0.025, 0.1], [0.02, 0.12], [0, 0.125]].map(([r, y]) => new THREE.Vector2(r, y));
  b.add(new THREE.LatheGeometry(tp, 20), tex("teapot", () => ctex("rmTeapot", 128, 64, (g) => {
    g.fillStyle = "#f4f0ea"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#2f5fa8";
    for (let x = 0; x < 128; x += 16) { g.beginPath(); g.arc(x + 8, 30, 5, 0, TAU); g.fill(); }
    g.fillRect(0, 50, 128, 4); g.fillRect(0, 10, 128, 3);
  })), M(smx, sy + 0.38, smz));
  b.add(new THREE.CylinderGeometry(0.008, 0.014, 0.08, 8).rotateX(-0.9), col("teapotS", "#f4f0ea"), M(smx, sy + 0.42, smz + 0.08));
  fx.sprite(smx - 0.05, sy + 0.2, smz + 0.13, 0.18, [1.6, 1.2, 0.6]);          // glint
  sph(glow, glowM("glint", 6, 5, 3), M(smx - 0.055, sy + 0.215, smz + 0.128, 0, 0, 0, 0.008, 0.016, 0.004));
  // mugs, bread, knife, a candle stub
  const tin = col("tin", "#8fa0b8"), tinD = col("tinRim", "#5a6a84");
  for (const [x, z] of [[tx0 + 0.18, tz1 - 0.12], [tx0 + 0.5, tz0 + 0.1], [tx1 - 0.12, tz1 - 0.1]] as const) {
    cyl(b, tin, 0.04, 0.036, 0.09, M(x, ty + 0.045, z), 14); cyl(b, tinD, 0.042, 0.042, 0.012, M(x, ty + 0.088, z), 14);
    b.add(new THREE.TorusGeometry(0.025, 0.007, 6, 12, Math.PI), tin, M(x + 0.04, ty + 0.045, z, 0, 0, -Math.PI / 2));
  }
  sph(b, col("bread", "#c8843a"), M(tx0 + 0.32, ty + 0.05, (tz0 + tz1) / 2 + 0.02, 0, 0.3, 0, 0.13, 0.06, 0.07));
  for (const k of [-1, 0, 1]) bx(b, col("crust", "#8a4a1e"), tx0 + 0.32 + k * 0.06 - 0.006, ty + 0.085, (tz0 + tz1) / 2 - 0.03, tx0 + 0.32 + k * 0.06 + 0.006, ty + 0.105, (tz0 + tz1) / 2 + 0.07);
  bx(b, col("knife", "#c8ccd8"), tx0 + 0.5, ty, tz1 - 0.1, tx0 + 0.66, ty + 0.008, tz1 - 0.08);

  // ---- hanging kerosene lantern over the table ----
  const lx = cx - 0.95, ly = 1.8, lz = -1.65;
  cyl(b, col("wire", "#3a3440"), 0.006, 0.006, H - 0.1 - ly - 0.2, M(lx, (H - 0.1 + ly + 0.2) / 2, lz), 6);
  b.add(new THREE.TorusGeometry(0.07, 0.006, 6, 16, Math.PI), col("wire", "#3a3440"), M(lx, ly + 0.15, lz));
  cyl(b, col("lanternTin", "#c8443a"), 0.07, 0.075, 0.05, M(lx, ly - 0.08, lz), 16);
  cyl(b, col("lanternTin", "#c8443a"), 0.03, 0.07, 0.05, M(lx, ly + 0.11, lz), 16);
  b.add(new THREE.LatheGeometry([[0.035, 0], [0.06, 0.03], [0.065, 0.08], [0.05, 0.13], [0.035, 0.15]].map(([r, y]) => new THREE.Vector2(r, y)), 18), glowM("lantern", 3.4, 1.9, 0.6), M(lx, ly - 0.055, lz));
  for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; cyl(b, col("wire", "#3a3440"), 0.005, 0.005, 0.16, M(lx + 0.072 * Math.cos(a), ly + 0.02, lz + 0.072 * Math.sin(a)), 5); }
  fx.sprite(lx, ly + 0.02, lz + 0.05, 1.6, [0.75, 0.45, 0.16]);
  fx.pool(lx, ty + 0.004, -1.2, 1.4, 0.9, "y", [0.35, 0.22, 0.08]);
  fx.pool(lx, 1.4, ZB + 0.02, 2.4, 2.0, "z", [0.3, 0.18, 0.06]);

  // ---- barrel stove (right back) with a glowing door, stovepipe to the roof, kettle, valenki ----
  const stx = cx + 0.65, stz = -2.25, sty = 0.5;
  const iron = tex("iron", ironTex);
  b.add(uvs(new THREE.CylinderGeometry(0.26, 0.26, 0.7, 22), 2, 1).rotateX(Math.PI / 2), iron, M(stx, sty, stz));
  for (const z of [stz - 0.3, stz + 0.3]) cyl(b, col("ironRing", "#2f2a36"), 0.275, 0.275, 0.04, M(stx, sty, z, Math.PI / 2, 0, 0), 22);
  for (const [dx, dz] of [[-0.18, -0.25], [0.18, -0.25], [-0.18, 0.25], [0.18, 0.25]] as const) cyl(b, col("ironRing", "#2f2a36"), 0.025, 0.02, sty - 0.16, M(stx + dx, (sty - 0.16) / 2 + 0.02, stz + dz), 6);
  // door frame + glowing door + flame mouth
  b.add(new THREE.CircleGeometry(0.17, 20), glowM("fire", 4.5, 2.2, 0.7, fireTex), M(stx, sty, stz + 0.352));
  b.add(new THREE.TorusGeometry(0.17, 0.02, 6, 24), col("ironRing", "#2f2a36"), M(stx, sty, stz + 0.355));
  bx(b, col("ironRing", "#2f2a36"), stx + 0.13, sty - 0.02, stz + 0.35, stx + 0.2, sty + 0.02, stz + 0.39);
  fx.sprite(stx, sty, stz + 0.45, 1.5, [0.9, 0.4, 0.1]);
  fx.pool(stx, 0.03, stz + 0.9, 1.8, 1.4, "y", [0.5, 0.22, 0.05]);
  fx.pool(stx, 0.9, ZB + 0.02, 1.8, 1.6, "z", [0.3, 0.13, 0.03]);
  // stovepipe: up from the back of the barrel, through the roof; the lower length glows hot
  cyl(b, iron, 0.075, 0.075, H + 0.3 - (sty + 0.26), M(stx, (sty + 0.26 + H + 0.3) / 2, stz - 0.18), 14);
  b.add(new THREE.CylinderGeometry(0.078, 0.078, 0.18, 14), glowM("hotPipe", 2.6, 0.9, 0.3), M(stx, sty + 0.36, stz - 0.18));
  for (const y of [1.1, 1.7]) cyl(b, col("ironRing", "#2f2a36"), 0.085, 0.085, 0.03, M(stx, y, stz - 0.18), 14);
  fx.sprite(stx, sty + 0.36, stz - 0.1, 0.6, [0.6, 0.2, 0.04]);
  // kettle on top
  b.add(new THREE.SphereGeometry(0.1, 16, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.9, 1), col("kettle", "#3f6a8a"), M(stx, sty + 0.26, stz + 0.1));
  b.add(new THREE.CylinderGeometry(0.008, 0.016, 0.12, 8).rotateZ(-0.9), col("kettle", "#3f6a8a"), M(stx + 0.12, sty + 0.31, stz + 0.1));
  b.add(new THREE.TorusGeometry(0.07, 0.007, 6, 14, Math.PI), col("ironRing", "#2f2a36"), M(stx, sty + 0.34, stz + 0.1));
  // valenki drying (felt boots, toes up against the warmth)
  for (const [dx, a] of [[0.4, 0.2], [0.56, -0.1]] as const) {
    cyl(b, col("felt", "#8a8070"), 0.06, 0.065, 0.38, M(stx + dx, 0.21, stz + 0.6, 0, a, 0.0), 12);
    b.add(new THREE.SphereGeometry(1, 12, 8).scale(0.07, 0.06, 0.14), col("felt", "#8a8070"), M(stx + dx, 0.06, stz + 0.68, 0, a, 0));
  }
  // firewood
  for (let i = 0; i < 6; i++) b.add(uvs(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), 1, 0.3).rotateX(Math.PI / 2), log, M(X1 - 0.25 + (i % 3) * -0.11 + 0.06, 0.07 + Math.floor(i / 3) * 0.09, stz + 0.75));
  // ---- fur coat on a peg (right wall) + a shapka on top ----
  const cx2 = X1 - 0.05, cz2 = -0.95;
  cyl(b, wood, 0.015, 0.015, 0.14, M(cx2 - 0.07, 1.75, cz2, 0, 0, Math.PI / 2), 6);
  b.add(new THREE.CylinderGeometry(0.1, 0.27, 1.05, 16), col("sheepskin", "#a8743c"), M(cx2 - 0.2, 1.22, cz2, 0, 0, 0, 0.7, 1, 1));
  b.add(new THREE.TorusGeometry(0.1, 0.045, 8, 16), col("fleece", "#f0e2c4"), M(cx2 - 0.2, 1.72, cz2, Math.PI / 2, 0, 0, 0.8, 1, 1));
  sph(b, col("shapka", "#5a4032"), M(cx2 - 0.2, 1.86, cz2, 0, 0, 0, 0.11, 0.08, 0.11));
  // ---- bunks (left wall): two tiers, grey blankets, pillows ----
  const blank = tex("blanket", blanketTex);
  for (const yb of [0.42, 1.3]) {
    bx(b, wood, X0 + 0.02, yb - 0.08, -2.7, X0 + 0.82, yb, -0.6);
    bx(b, blank, X0 + 0.04, yb, -2.55, X0 + 0.78, yb + 0.1, -0.75, 1);
    sph(b, col("pillow", "#e8dcc4"), M(X0 + 0.4, yb + 0.12, -2.45, 0, 0, 0, 0.25, 0.06, 0.12));
  }
  for (const z of [-2.7, -0.65]) bx(b, beam, X0 + 0.78, 0.02, z, X0 + 0.86, 1.8, z + 0.08);
  // ---- back wall: rifle rack, shelf with tins, red banner, frosted window, a portrait-free map board ----
  const rk = (x0: number, x1: number) => {
    bx(b, wood, x0, 0.95, ZB, x1, 1.02, ZB + 0.08); bx(b, wood, x0, 1.62, ZB, x1, 1.68, ZB + 0.06);
    for (let i = 0; i < 3; i++) {
      const x = x0 + 0.12 + i * ((x1 - x0 - 0.24) / 2), z = ZB + 0.08;
      bx(b, col("stock", "#9a5a2a"), x - 0.03, 0.98, z - 0.03, x + 0.03, 1.32, z + 0.03);     // stock
      bx(b, col("barrel", "#3a3a48"), x - 0.012, 1.32, z - 0.012, x + 0.012, 1.95, z + 0.012);  // barrel
      bx(b, col("stock", "#9a5a2a"), x - 0.022, 1.32, z - 0.022, x + 0.022, 1.7, z + 0.022);   // fore-end
    }
  };
  rk(X0 + 0.7, X0 + 1.3);
  bx(b, wood, cx - 1.45, 1.38, ZB, cx - 0.75, 1.42, ZB + 0.22);                               // shelf
  for (let i = 0; i < 4; i++) cyl(b, col(["tinA", "tinB", "tinC", "tinD"][i], ["#c8443a", "#3f6fb5", "#e9b44a", "#5a8a4a"][i]), 0.04, 0.04, 0.1 + 0.02 * (i % 2), M(cx - 1.37 + i * 0.16, 1.48 + 0.01 * (i % 2), ZB + 0.12), 12);
  // banner
  const bnx = cx - 1.1, bny = 1.86;
  b.add(new THREE.PlaneGeometry(0.42, 0.52, 6, 1), lam("rm_banner", () => ({ map: bannerTex(), side: THREE.DoubleSide })), M(bnx, bny, ZB + 0.03));
  cyl(b, wood, 0.012, 0.012, 0.52, M(bnx, bny + 0.27, ZB + 0.04, 0, 0, Math.PI / 2), 6);
  // frosted window (small, high) with a log frame
  const wx = cx - 0.25, wy = 1.7, ww = 0.42, wh = 0.32;
  b.add(new THREE.PlaneGeometry(ww, wh), glowM("frostWin", 1.25, 1.45, 2.1, frostWinTex), M(wx, wy, ZB + 0.02));
  const fr = col("dFrame", "#d8a060");
  bx(b, fr, wx - ww / 2 - 0.06, wy - wh / 2 - 0.06, ZB, wx + ww / 2 + 0.06, wy - wh / 2, ZB + 0.08);
  bx(b, fr, wx - ww / 2 - 0.06, wy + wh / 2, ZB, wx + ww / 2 + 0.06, wy + wh / 2 + 0.06, ZB + 0.08);
  bx(b, fr, wx - ww / 2 - 0.06, wy - wh / 2, ZB, wx - ww / 2, wy + wh / 2, ZB + 0.08); bx(b, fr, wx + ww / 2, wy - wh / 2, ZB, wx + ww / 2 + 0.06, wy + wh / 2, ZB + 0.08);
  bx(b, fr, wx - 0.015, wy - wh / 2, ZB, wx + 0.015, wy + wh / 2, ZB + 0.05);
  fx.sprite(wx, wy, ZB + 0.1, 0.8, [0.12, 0.18, 0.35]);
  // ---- crate + a bench along the back wall ----
  bx(b, col("crate", "#c88a4a"), X1 - 1.35, 0.02, -0.75, X1 - 0.8, 0.45, -0.3);
  for (const y of [0.15, 0.3]) bx(b, col("crateSlat", "#8a5a2a"), X1 - 1.36, y, -0.76, X1 - 0.79, y + 0.025, -0.29);
  b.add(new THREE.PlaneGeometry(0.2, 0.2), lam("rm_stencil", () => ({ map: ctex("rmStar", 64, 64, (g) => { g.fillStyle = "#c88a4a"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#b8262a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 10 : 26; g.lineTo(32 + rr * Math.cos(a), 34 + rr * Math.sin(a)); } g.fill(); }) })), M(X1 - 1.075, 0.24, -0.297));
  bx(b, wood, cx - 1.9, 0.4, ZB + 0.02, cx - 0.4, 0.45, ZB + 0.32);
  for (const x of [cx - 1.8, cx - 0.5]) bx(b, wood, x - 0.04, 0.02, ZB + 0.06, x + 0.04, 0.4, ZB + 0.28);
  // a stool for the near man
  cyl(b, wood, 0.15, 0.15, 0.04, M(cx - 1.4, 0.44, -1.75), 16);
  for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; cyl(b, wood, 0.02, 0.02, 0.42, M(cx - 1.4 + 0.09 * Math.cos(a), 0.21, -1.75 + 0.09 * Math.sin(a)), 6); }

  shell.build(root, false); b.build(root); glow.build(root); fx.done(root);
};

export function buildRooms(root: THREE.Group): void {
  office(root);
  dugout(root);
}
