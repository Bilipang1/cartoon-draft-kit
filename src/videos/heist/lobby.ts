// SET 5 — the Union Depository's banking hall (user 2026-11-18: "make the first hook inside the actual building ... they walk
// inside it looking super professional while there are NPCs"; round 2: "no door, just a glowing weird background", "super
// empty, needs real and more detailed props"). The hook (script line 1) plays here. Lobby-local metres, y up, floor y 0.
// Refs: a classic downtown banking hall + the game's depository mark: checker marble, a red runner, two rows of columns with
// brass sconces, chandeliers, brass + glass entrance doors with the street outside, world clocks over the doors, loan desks
// with banker's lamps, ATMs, deposit-slip islands, a velvet-rope queue, a gold display case, a long teller counter with brass
// grilles, monitors and window numbers, flags, and at the back the walk-in vault: a granite portal with the giant round door
// swinging open onto racks of gold. Every solid prop is also listed in LOBBY_SOLIDS (CORE §5: characters go through fit()).
import * as THREE from "three";
import { Batch } from "../../engine/build";
import type { Solid } from "../../engine/contact";
import { put, box, rod, lump, at, std, sm, glow, MAT, canvas, ctx2tex } from "../rocket/wkit";
import { HM, signFace } from "./hkit";
import { goldM } from "./under";

type V3 = [number, number, number];
export const LOBBY = { x0: -11, x1: 11, z0: -22, z1: 12, h: 8.5, counterZ: -15, vaultZ: -19.2 };
export const COLS: [number, number][] = [5.2, -5.2].flatMap((x) => [6, 0, -6, -12].map((z) => [x, z] as [number, number]));
/** solid props, lobby-local (cast.ts offsets them by PL.lobby) */
export const LOBBY_SOLIDS: Solid[] = [];
const sBox = (name: string, cx: number, cy: number, cz: number, hx: number, hy: number, hz: number) => LOBBY_SOLIDS.push({ kind: "box", name, c: [cx, cy, cz], h: [hx, hy, hz] });
const sCyl = (name: string, x: number, z: number, r: number, y1: number) => LOBBY_SOLIDS.push({ kind: "cyl", name, c: [x, 0, z], r, y1 });
export type LobbyRefs = { door: THREE.Group };

const marbleTex = () => { const t = ctx2tex(canvas(1024, 1024, (g, r) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#3a3440" : "#efe6d6"; g.fillRect(i * 512, j * 512, 512, 512); }
  g.lineWidth = 2; for (let k = 0; k < 40; k++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = `rgba(${r() < 0.5 ? "150,140,150" : "255,250,240"},0.35)`; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) g.quadraticCurveTo(x + (r() - 0.5) * 300, y + (r() - 0.5) * 300, x + (r() - 0.5) * 400, y + (r() - 0.5) * 400); g.stroke(); }
  g.strokeStyle = "rgba(30,26,34,0.8)"; g.lineWidth = 4; for (const v of [0, 512, 1024]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 1024); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(1024, v); g.stroke(); }
}, 41)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 11); return t; };
/** the street seen through the doors + high windows: sky, the granite towers across Power St, palms, the road, a cab */
const outsideTex = () => ctx2tex(canvas(2048, 1024, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, "#5f9ad8"); sky.addColorStop(1, "#cfe2f2"); g.fillStyle = sky; g.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(255,255,255,0.75)"; const x = r() * 2048, y = 60 + r() * 200; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + j * 40, y + (j % 2) * 12, 70, 34, 0, 0, 7); g.fill(); } }
  for (let k = 0; k < 9; k++) { const x = k * 240 - 40 + r() * 40, w = 180 + r() * 60, top = 120 + r() * 260; g.fillStyle = ["#b8b4ae", "#c8bca8", "#9ea6b0", "#d0c4b0"][k % 4]; g.fillRect(x, top, w, 760 - top);
    g.fillStyle = "rgba(60,80,110,0.55)"; for (let y = top + 20; y < 720; y += 34) for (let xx = x + 12; xx < x + w - 20; xx += 28) g.fillRect(xx, y, 16, 20); g.strokeStyle = "#3a3440"; g.lineWidth = 4; g.strokeRect(x, top, w, 760 - top); }
  g.fillStyle = "#cfc8bc"; g.fillRect(0, 760, 2048, 70); g.fillStyle = "#5a5c66"; g.fillRect(0, 830, 2048, 194); g.fillStyle = "#e8c23a"; for (let x = 0; x < 2048; x += 120) g.fillRect(x, 925, 70, 8);
  for (const x of [180, 760, 1300, 1880]) { g.strokeStyle = "#6a4a30"; g.lineWidth = 14; g.beginPath(); g.moveTo(x, 790); g.quadraticCurveTo(x + 14, 500, x + 6, 250); g.stroke();
    g.fillStyle = "#3e7a3a"; for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; g.beginPath(); g.ellipse(x + 6 + Math.cos(a) * 70, 250 + Math.sin(a) * 26, 80, 16, a, 0, 7); g.fill(); } }
  g.fillStyle = "#f2c230"; g.fillRect(1020, 860, 300, 70); g.fillRect(1070, 820, 180, 50); g.fillStyle = "#1e1c24"; for (const x of [1070, 1270]) { g.beginPath(); g.arc(x, 935, 26, 0, 7); g.fill(); }
  g.fillStyle = "#26303e"; g.fillRect(1085, 828, 70, 34); g.fillRect(1165, 828, 70, 34);
}, 77));

export const buildLobby = (R: THREE.Group): LobbyRefs => {
  LOBBY_SOLIDS.length = 0;
  const b = new Batch(), { x0, x1, z0, z1, h, counterZ: cz, vaultZ: vz } = LOBBY;
  const marble = std("hsLobbyMarble", { map: marbleTex(), roughness: 0.22, metalness: 0.05 });
  const wall = HM.plaster("#e8dcc4"), panel = MAT.darkWood(), brass = std("hsBrass", { color: "#d8a83a", metalness: 0.85, roughness: 0.3 }), cream = HM.granite("#e4dccc");
  const red = std("hsRunner", { color: "#a01e2a", roughness: 0.85 }), velvet = std("hsVelvet", { color: "#b0182a", roughness: 0.6 }), leather = std("hsLeather", { color: "#5a2a22", roughness: 0.5 });
  const outside = sm("hsOutside", () => new THREE.MeshBasicMaterial({ map: outsideTex(), color: new THREE.Color(0.92, 0.92, 0.92) }));
  const glass = sm("hsDoorGlass", () => new THREE.MeshStandardMaterial({ color: "#bcd8ea", transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0.3, depthWrite: false }));
  const sign = (key: string, w: number, hh: number, bg: string, fg: string, text: string, x: number, y: number, z: number, yaw = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), signFace(key, w, hh, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.font = `bold ${H * 0.52}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, W / 2, H / 2 + 2); }));
    m.position.set(x, y, z); m.rotation.y = yaw; R.add(m); return m; };

  // ---- shell: floor, runner, coffered ceiling, wainscot walls with pilasters + crown moulding
  box(b, marble, x0, -0.3, z0, x1, 0, z1 + 3);
  box(b, red, -1.4, 0, cz + 1.2, 1.4, 0.012, z1 - 0.4); for (const s of [-1, 1]) box(b, brass, s * 1.4 - 0.03, 0, cz + 1.2, s * 1.4 + 0.03, 0.016, z1 - 0.4);
  box(b, wall, x0, h, z0, x1, h + 0.4, z1);
  for (let x = -9; x <= 9; x += 3) box(b, cream, x - 0.2, h - 0.5, z0, x + 0.2, h, z1); for (let z = z0 + 2; z < z1; z += 3.4) box(b, cream, x0, h - 0.5, z - 0.2, x1, h, z + 0.2);
  box(b, wall, x0 - 0.4, 0, z0 - 0.4, x0, h, z1 + 0.4); box(b, wall, x1, 0, z0 - 0.4, x1 + 0.4, h, z1 + 0.4); box(b, wall, x0, 0, z0 - 0.4, x1, h, z0);
  for (const [xa, xb, za, zb] of [[x0, x0 + 0.06, z0, z1], [x1 - 0.06, x1, z0, z1], [x0, x1, z0, z0 + 0.06]] as number[][]) { box(b, panel, xa, 0, za, xb, 1.4, zb); }
  box(b, brass, x0, 1.4, z0, x0 + 0.09, 1.46, z1); box(b, brass, x1 - 0.09, 1.4, z0, x1, 1.46, z1);
  box(b, cream, x0, h - 0.9, z0, x0 + 0.25, h - 0.6, z1); box(b, cream, x1 - 0.25, h - 0.9, z0, x1, h - 0.6, z1);
  for (const s of [-1, 1]) for (let z = z0 + 3; z < z1; z += 4.2) box(b, cream, s > 0 ? x1 - 0.22 : x0, 0, z - 0.3, s > 0 ? x1 : x0 + 0.22, h - 0.9, z + 0.3);
  // high windows (the city outside through mullioned glass, not light panels)
  for (const s of [-1, 1]) for (let z = z0 + 5.1; z < z1 - 2; z += 8.4) { const q = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.6), outside); q.position.set(s * (x1 - 0.03), 6.6, z); q.rotation.y = -s * Math.PI / 2; R.add(q);
    const xi = s > 0 ? x1 - 0.12 : x0 + 0.04; box(b, brass, xi, 5.76, z - 1.55, xi + 0.08, 5.84, z + 1.55); box(b, brass, xi, 7.36, z - 1.55, xi + 0.08, 7.44, z + 1.55); for (const dz of [-1.5, -0.5, 0.5, 1.5]) box(b, brass, xi, 5.8, z + dz - 0.03, xi + 0.08, 7.4, z + dz + 0.03); }
  // paintings in gilt frames (a stern founder, the depository tower, a harbour) + brass sconces between them
  const art = (key: string, x: number, z: number, s: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), signFace(key, 1.5, 1.9, draw, 512)); m.position.set(x - s * 0.08, 3.4, z); m.rotation.y = -s * Math.PI / 2; R.add(m);
    const xi = s > 0 ? x1 - 0.14 : x0 + 0.04; box(b, brass, xi, 2.35, z - 0.86, xi + 0.1, 2.45, z + 0.86); box(b, brass, xi, 4.35, z - 0.86, xi + 0.1, 4.45, z + 0.86); box(b, brass, xi, 2.4, z - 0.86, xi + 0.1, 4.4, z - 0.76); box(b, brass, xi, 2.4, z + 0.76, xi + 0.1, 4.4, z + 0.86); };
  art("artFounder", x0 + 0.06, -0.9, -1, (c, W, H) => { c.fillStyle = "#3a2e2a"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8d2b0"; c.beginPath(); c.ellipse(W / 2, H * 0.38, W * 0.2, H * 0.17, 0, 0, 7); c.fill(); c.fillStyle = "#1e1a20"; c.fillRect(W * 0.22, H * 0.56, W * 0.56, H * 0.44); c.fillStyle = "#f2f0ea"; c.fillRect(W * 0.45, H * 0.56, W * 0.1, H * 0.2); c.fillStyle = "#8a8a8a"; c.fillRect(W * 0.3, H * 0.2, W * 0.4, H * 0.08); });
  art("artTower", x0 + 0.06, 7.5, -1, (c, W, H) => { c.fillStyle = "#8ab4d8"; c.fillRect(0, 0, W, H); c.fillStyle = "#b8b4ae"; c.fillRect(W * 0.3, H * 0.1, W * 0.4, H * 0.8); c.fillStyle = "#c4262a"; c.fillRect(W * 0.3, H * 0.66, W * 0.4, H * 0.05); c.fillStyle = "#6a8a5a"; c.fillRect(0, H * 0.9, W, H * 0.1); });
  art("artHarbour", x1 - 0.06, -0.9, 1, (c, W, H) => { c.fillStyle = "#e8b878"; c.fillRect(0, 0, W, H * 0.6); c.fillStyle = "#3a6a9a"; c.fillRect(0, H * 0.6, W, H * 0.4); c.fillStyle = "#4a3a30"; c.beginPath(); c.moveTo(W * 0.2, H * 0.62); c.lineTo(W * 0.7, H * 0.62); c.lineTo(W * 0.62, H * 0.7); c.lineTo(W * 0.28, H * 0.7); c.fill(); c.fillRect(W * 0.44, H * 0.3, W * 0.02, H * 0.32); });
  for (const s of [-1, 1]) for (const z of [-5.1, 3.3, 9.6]) { const xi = s > 0 ? x1 - 0.1 : x0 + 0.1; rod(b, brass, [xi, 3.1, z], [xi - s * 0.3, 3.3, z], 0.025, 6); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), glow("hsSconce", "#fff0c8", 1.8)); gl.position.set(xi - s * 0.32, 3.42, z); R.add(gl); }

  // ---- the entrance at +z: granite frame, three brass door pairs with glass + push bars, a vestibule, the street outside
  box(b, cream, x0, 0, z1, -4.2, h, z1 + 0.5); box(b, cream, 4.2, 0, z1, x1, h, z1 + 0.5); box(b, cream, -4.2, 4.4, z1, 4.2, h, z1 + 0.5);
  for (const x of [-4.2, -1.4, 1.4, 4.2]) box(b, brass, x - 0.1, 0, z1 + 0.18, x + 0.1, 4.4, z1 + 0.32); box(b, brass, -4.2, 4.3, z1 + 0.18, 4.2, 4.44, z1 + 0.32);
  { const tr = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.9), signFace("transom", 8.2, 0.9, (c, W, H) => { c.fillStyle = "#1c2430"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8c050"; c.font = `bold ${H * 0.42}px Georgia`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("UNION  DEPOSITORY  ·  EST. 1931", W / 2, H / 2 + 2); }));
    tr.position.set(0, 3.88, z1 + 0.17); tr.rotation.y = Math.PI; R.add(tr); }
  for (const xc of [-2.8, 0, 2.8]) for (const s of [-1, 1]) { const x = xc + s * 0.66; // each bay: two leaves, brass stiles + rails, glass, a push bar, a kick plate
    box(b, brass, x - 0.62, 0, z1 + 0.22, x + 0.62, 0.32, z1 + 0.28); box(b, brass, x - 0.62, 3.3, z1 + 0.22, x + 0.62, 3.38, z1 + 0.28);
    box(b, brass, x - 0.64, 0, z1 + 0.22, x - 0.58, 3.38, z1 + 0.28); box(b, brass, x + 0.58, 0, z1 + 0.22, x + 0.64, 3.38, z1 + 0.28);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 2.98), glass); q.position.set(x, 1.81, z1 + 0.25); R.add(q);
    rod(b, brass, [x - 0.45, 1.05, z1 + 0.15], [x + 0.45, 1.05, z1 + 0.15], 0.025, 8); for (const dx of [-0.42, 0.42]) rod(b, brass, [x + dx, 1.05, z1 + 0.15], [x + dx, 1.05, z1 + 0.22], 0.02, 6); }
  box(b, cream, -4.2, 3.38, z1 + 0.2, 4.2, 4.3, z1 + 0.3);
  box(b, cream, -4.6, 0, z1 + 0.5, -4.2, 4.4, z1 + 3.2); box(b, cream, 4.2, 0, z1 + 0.5, 4.6, 4.4, z1 + 3.2); box(b, cream, -4.6, 4.4, z1 + 0.5, 4.6, 4.8, z1 + 3.2);
  box(b, std("hsMat", { color: "#2a2228", roughness: 0.95 }), -3.8, 0, z1 + 0.6, 3.8, 0.02, z1 + 2.6);
  { const q = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 4.6), outside); q.position.set(0, 2.2, z1 + 3.15); q.rotation.y = Math.PI; R.add(q); }
  sign("exit", 0.9, 0.3, "#1e8a3a", "#f4fff4", "EXIT", 0, 4.75, z1 - 0.02, Math.PI); { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), glow("hsExitGlow", "#3aff6a", 0.4, 0.35, true)); e.position.set(0, 4.75, z1 - 0.03); e.rotation.y = Math.PI; R.add(e); }
  // world clocks over the doors (inside), each with a city plate
  ["LOS SANTOS", "LIBERTY CITY", "VICE CITY", "SAN FIERRO"].forEach((city, k) => { const x = -4.5 + k * 3, y = 5.9, hr = [9, 12, 12, 9][k];
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), signFace("clock" + k, 1.1, 1.1, (c, W, H) => { c.fillStyle = "#f4ead6"; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.strokeStyle = "#2a2228"; c.lineWidth = W * 0.03; c.stroke();
      c.fillStyle = "#2a2228"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillRect(W / 2 + Math.cos(a) * W * 0.4 - 4, H / 2 + Math.sin(a) * H * 0.4 - 4, 8, 8); }
      c.lineWidth = W * 0.025; c.beginPath(); c.moveTo(W / 2, H / 2); const ah = ((hr % 12) / 12) * Math.PI * 2 - Math.PI / 2; c.lineTo(W / 2 + Math.cos(ah) * W * 0.22, H / 2 + Math.sin(ah) * H * 0.22); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + W * 0.0, H / 2 - H * 0.34); c.stroke(); }, 256));
    face.position.set(x, y, z1 - 0.06); face.rotation.y = Math.PI; R.add(face); put(b, new THREE.TorusGeometry(0.57, 0.05, 8, 40), brass, at(x, y, z1 - 0.05, Math.PI));
    sign("city" + k, 1.3, 0.24, "#2a2228", "#e8c050", city, x, y - 0.8, z1 - 0.05, Math.PI); });

  // ---- columns with brass rings + sconces facing the aisle
  for (const [x, z] of COLS) { put(b, new THREE.CylinderGeometry(0.48, 0.52, h - 1.0, 28).translate(0, 0.5 + (h - 1.0) / 2, 0), cream, at(x, 0, z)); box(b, cream, x - 0.7, 0, z - 0.7, x + 0.7, 0.5, z + 0.7);
    box(b, cream, x - 0.75, h - 0.6, z - 0.75, x + 0.75, h - 0.5, z + 0.75); put(b, new THREE.CylinderGeometry(0.7, 0.5, 0.5, 28).translate(0, h - 0.85, 0), cream, at(x, 0, z));
    put(b, new THREE.TorusGeometry(0.53, 0.04, 8, 28).rotateX(Math.PI / 2).translate(0, 0.6, 0), brass, at(x, 0, z));
    const s = -Math.sign(x); rod(b, brass, [x + s * 0.5, 3.2, z], [x + s * 0.8, 3.35, z], 0.025, 6); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), glow("hsSconce", "#fff0c8", 1.8)); gl.position.set(x + s * 0.82, 3.47, z); R.add(gl);
    sBox("plinth", x, 0.25, z, 0.7, 0.25, 0.7); sCyl("col", x, z, 0.55, h); }
  // chandeliers (two tiers of globes) + warm lamps
  for (const z of [5, -3, -11]) { rod(b, brass, [0, h, z], [0, h - 2.2, z], 0.03, 6); for (const [r0, y0, n] of [[0.95, h - 2.3, 10], [0.55, h - 1.85, 6]] as number[][]) { put(b, new THREE.TorusGeometry(r0, 0.045, 8, 32).rotateX(Math.PI / 2).translate(0, y0, 0), brass, at(0, 0, z));
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, gl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), glow("hsGlobe", "#fff0c8", 2.2)); gl.position.set(Math.cos(a) * r0, y0 + 0.14, z + Math.sin(a) * r0); R.add(gl); } }
    const L = new THREE.PointLight("#ffe6b8", 9, 22, 1.3); L.position.set(0, h - 2.6, z); R.add(L); }
  for (const [cx, cz2, yaw] of [[x0 + 0.3, z1 - 0.3, 2.4], [x1 - 0.3, z1 - 0.3, -2.4], [x0 + 0.3, cz + 0.5, 0.8], [x1 - 0.3, cz + 0.5, -0.8]]) { const c = new THREE.Group(); c.position.set(cx, h - 0.4, cz2); c.rotation.set(0.45, yaw, 0); R.add(c); // CCTV domes
    const cm = std("hsCctvW", { color: "#e8e8e4", roughness: 0.4 }); c.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.38), cm)); const d = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), glow("hsCctvRed", "#ff2a1a", 2)); d.position.set(0.05, 0.04, 0.2); c.add(d); }

  // ---- the teller counter: dark wood, marble top, brass grilles, 6 windows with numbers, monitors, little lamps, the gate
  const counter = (xa: number, xb: number, n0: number) => { box(b, panel, xa, 0, cz - 0.45, xb, 1.12, cz + 0.45); box(b, cream, xa - 0.05, 1.12, cz - 0.5, xb + 0.05, 1.2, cz + 0.5);
    for (let k = 0; k < 4; k++) box(b, panel, xa + 0.15 + k * (xb - xa - 0.3) / 4, 0.15, cz + 0.45, xa + 0.15 + (k + 1) * (xb - xa - 0.3) / 4 - 0.15, 1.0, cz + 0.48); // raised panels
    for (let x = xa; x <= xb + 0.01; x += (xb - xa) / 3) rod(b, brass, [x, 1.2, cz + 0.1], [x, 2.6, cz + 0.1], 0.04, 8);
    for (let x = xa; x < xb; x += 0.18) rod(b, brass, [x, 1.95, cz + 0.1], [x, 2.6, cz + 0.1], 0.012, 5); box(b, brass, xa, 2.58, cz + 0.02, xb, 2.68, cz + 0.18); box(b, brass, xa, 1.92, cz + 0.02, xb, 1.98, cz + 0.18);
    for (let k = 0; k < 3; k++) { const xm = xa + (k + 0.5) * (xb - xa) / 3; sign("win" + (n0 + k), 0.42, 0.22, "#1c2430", "#e8c050", "" + (n0 + k), xm, 2.85, cz + 0.12);
      box(b, MAT.black(), xm - 0.24, 1.2, cz - 0.38, xm + 0.24, 1.5, cz - 0.34); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.26), glow("hsTellerScr", "#7ab8e8", 0.9)); scr.position.set(xm, 1.35, cz - 0.335); R.add(scr);
      rod(b, brass, [xm + 0.4, 1.2, cz + 0.2], [xm + 0.4, 1.5, cz + 0.2], 0.012, 6); put(b, new THREE.CylinderGeometry(0.03, 0.09, 0.08, 14, 1, true).translate(0, 1.52, 0), std("hsLampGreen", { color: "#2a7a4a", roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide }), at(xm + 0.4, 0, cz + 0.2));
      box(b, std("hsSlip", { color: "#f4f0e6" }), xm - 0.15, 1.2, cz + 0.15, xm + 0.05, 1.205, cz + 0.32); } };
  counter(-9, -2.2, 1); counter(2.2, 9, 4); sBox("counterL", -5.6, 0.6, cz, 3.45, 0.6, 0.5); sBox("counterR", 5.6, 0.6, cz, 3.45, 0.6, 0.5);
  for (const s of [-1, 1]) { rod(b, brass, [s * 2.2, 0, cz], [s * 2.2, 1.3, cz], 0.06, 10); put(b, new THREE.SphereGeometry(0.1, 12, 8).translate(0, 1.36, 0), brass, at(s * 2.2, 0, cz)); sCyl("gatePost", s * 2.2, cz, 0.12, 1.4); }
  { const gate = new THREE.Group(); gate.position.set(-2.2, 0, cz); gate.rotation.y = -1.1; R.add(gate); const gb = new Batch(); for (let x = 0.1; x < 2.1; x += 0.2) rod(gb, brass, [x, 0.1, 0], [x, 1.1, 0], 0.015, 5); box(gb, brass, 0, 1.05, -0.03, 2.1, 1.12, 0.03); box(gb, brass, 0, 0.08, -0.03, 2.1, 0.14, 0.03); gb.build(gate); }
  for (const s of [-1, 1]) { const hs = sign("tellers" + s, 2.4, 0.42, "#1c2430", "#e8c050", "TELLERS", s * 5.6, 4.0, cz + 0.3); void hs; rod(b, brass, [s * 5.6 - 1.0, 4.21, cz + 0.29], [s * 5.6 - 1.0, h, cz + 0.29], 0.012, 4); rod(b, brass, [s * 5.6 + 1.0, 4.21, cz + 0.29], [s * 5.6 + 1.0, h, cz + 0.29], 0.012, 4); }

  // ---- the walk-in vault at the back: a granite portal with a round opening, the chamber behind it lined with racks of gold,
  // the huge round door hinged on the right (posed by poseLobby: ajar, swinging wide open on "gold vault")
  const sd = std("hsVaultSteel", { color: "#b8bcc4", metalness: 0.8, roughness: 0.28 }), VR = 2.3, VY = 2.65;
  { const sh = new THREE.Shape(); sh.moveTo(-3.6, 0); sh.lineTo(3.6, 0); sh.lineTo(3.6, 6.2); sh.lineTo(-3.6, 6.2); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, VY, VR, 0, Math.PI * 2, true); sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false, curveSegments: 48 }); put(b, g.translate(0, 0, -0.7), cream, at(0, 0, vz)); }
  put(b, new THREE.TorusGeometry(VR + 0.05, 0.22, 14, 56), sd, at(0, VY, vz + 0.02));
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; put(b, new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8).rotateX(Math.PI / 2), MAT.chrome(), at(Math.cos(a) * (VR + 0.45), VY + Math.sin(a) * (VR + 0.45), vz + 0.05)); }
  box(b, wall, -3.6, 0, z0, -3.2, 6.2, vz - 0.7); box(b, wall, 3.2, 0, z0, 3.6, 6.2, vz - 0.7); box(b, wall, -3.6, 6.0, z0, 3.6, 6.2, vz - 0.7); // the chamber's sides + roof
  box(b, std("hsVaultFloor", { color: "#9a9ea6", metalness: 0.4, roughness: 0.5 }), -3.2, 0, z0, 3.2, 0.03, vz);
  { const ms: THREE.Matrix4[] = []; // racks of bars: the back wall (4 shelves) + both side walls, a pallet of bars on the floor in the middle
    const shelfM = HM.plate("#7a8088");
    for (const sy of [0.35, 1.15, 1.95, 2.75, 3.55]) { box(b, shelfM, -3.0, sy - 0.04, z0 + 0.1, 3.0, sy, z0 + 0.7); for (let i = 0; i < 13; i++) for (let l = 0; l < 3; l++) for (let j = 0; j < 2; j++) ms.push(at(-2.7 + i * 0.45 + (l % 2) * 0.05, sy + l * 0.068, z0 + 0.25 + j * 0.22, 0)); }
    for (const s of [-1, 1]) for (const sy of [0.35, 1.15, 1.95]) { box(b, shelfM, s * 3.2 - (s > 0 ? 0.6 : -0.0), sy - 0.04, z0 + 0.8, s * 3.2 + (s > 0 ? 0 : 0.6), sy, vz - 0.8); for (let i = 0; i < 2; i++) for (let l = 0; l < 3; l++) for (let j = 0; j < 2; j++) ms.push(at(s * (2.95 - j * 0.2), sy + l * 0.068, z0 + 1.1 + i * 0.5, Math.PI / 2)); }
    for (let l = 0; l < 6; l++) for (let i = 0; i < 6 - l; i++) for (let j = 0; j < 3; j++) ms.push(at(-1.05 + i * 0.42 + l * 0.21, 0.15 + l * 0.068, z0 + 1.6 + j * 0.13, 0));
    box(b, MAT.crate(), -1.2, 0.03, z0 + 1.4, 1.2, 0.15, z0 + 2.1);
    const g = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.064, 0.112), goldM(), ms.length); ms.forEach((m, i) => g.setMatrixAt(i, m)); R.add(g); }
  const door = new THREE.Group(); door.position.set(VR + 0.05, VY, vz + 0.25); R.add(door); // the hinge on the right of the opening
  { const disc = new THREE.Mesh(new THREE.CylinderGeometry(VR, VR, 0.7, 56).rotateX(Math.PI / 2).translate(-VR - 0.05, 0, 0.1), sd); door.add(disc);
    for (let k = 0; k < 5; k++) door.add(Object.assign(new THREE.Mesh(new THREE.TorusGeometry(0.55 + k * 0.33, 0.03, 6, 48).translate(-VR - 0.05, 0, 0.46), MAT.chrome())));
    for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), MAT.chrome()); sp.position.set(-VR - 0.05, 0, 0.62); sp.rotation.z = (k / 3) * Math.PI; door.add(sp); }
    { const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 20).rotateX(Math.PI / 2), MAT.chrome()); hub.position.set(-VR - 0.05, 0, 0.6); door.add(hub); }
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 10).rotateZ(Math.PI / 2), MAT.chrome()); bolt.position.set(-VR - 0.05 + Math.cos(a) * (VR + 0.05), Math.sin(a) * (VR + 0.05), 0.1); bolt.rotation.z = a; door.add(bolt); }
    box(b, sd, VR + 0.05, VY - 1.2, vz - 0.05, VR + 0.45, VY + 1.2, vz + 0.45); door.traverse((o) => { o.castShadow = true; }); }
  { const L = new THREE.PointLight("#ffcc60", 9, 9, 1.3); L.position.set(0, 4.2, z0 + 2.2); R.add(L); const L2 = new THREE.PointLight("#ffd890", 4, 10, 1.4); L2.position.set(0, 3.0, vz + 1.6); R.add(L2); }
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), signFace("depoIn", 9, 1.1, (c, W, H) => { c.fillStyle = "#c4262a"; c.fillRect(0, 0, W, H); c.fillStyle = "#f4f2ee"; c.font = `bold ${H * 0.5}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("UNION  DEPOSITORY", W / 2 + H * 0.4, H / 2 + 2);
      c.fillRect(W * 0.06, H * 0.2, H * 0.6, H * 0.6); c.fillStyle = "#c4262a"; c.fillText("U", W * 0.06 + H * 0.3, H / 2 + 2); })); sg.position.set(0, 7.05, vz + 0.02); R.add(sg); }
  sBox("vaultPortal", 0, 3.1, vz - 0.35, 3.6, 3.1, 0.4);
  // flags flanking the vault (stars-and-stripes look, a blue state-style flag), brass eagle finials
  const flag = (x: number, key: string, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => { rod(b, brass, [x, 0, vz + 1.0], [x, 3.6, vz + 1.0], 0.03, 8); put(b, new THREE.SphereGeometry(0.07, 10, 8).translate(0, 3.65, 0), brass, at(x, 0, vz + 1.0));
    put(b, new THREE.CylinderGeometry(0.22, 0.26, 0.12, 16).translate(0, 0.06, 0), brass, at(x, 0, vz + 1.0)); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.72).translate(0.56, 0, 0), signFace(key, 1.1, 0.72, draw, 512)); q.position.set(x, 3.1, vz + 1.0); q.rotation.y = x > 0 ? Math.PI + 0.3 : 0.3; R.add(q); sCyl("flag", x, vz + 1.0, 0.27, 3.6); };
  flag(-4.4, "flagUS", (c, W, H) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#f4f2ee" : "#b8202a"; c.fillRect(0, (i * H) / 13, W, H / 13 + 1); } c.fillStyle = "#2a3a7a"; c.fillRect(0, 0, W * 0.42, H * 0.54); c.fillStyle = "#f4f2ee"; for (let i = 0; i < 20; i++) c.fillRect(8 + (i % 5) * W * 0.08, 8 + Math.floor(i / 5) * H * 0.12, 6, 6); });
  flag(4.4, "flagState", (c, W, H) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, W, H); c.fillStyle = "#b8202a"; c.fillRect(0, H * 0.82, W, H * 0.18); c.fillStyle = "#6a4a2a"; c.beginPath(); c.ellipse(W * 0.5, H * 0.5, W * 0.22, H * 0.15, 0, 0, 7); c.fill(); c.fillStyle = "#b8202a"; c.fillRect(W * 0.06, H * 0.08, W * 0.1, H * 0.12); });

  // ---- the queue: brass posts + velvet ropes, a "please wait" stand
  const posts: [number, number][] = [[-7.5, -12.5], [-5.5, -12.5], [-3.5, -12.5], [-7.5, -10.5], [-5.5, -10.5], [-3.5, -10.5]];
  for (const [x, z] of posts) { rod(b, brass, [x, 0, z], [x, 0.95, z], 0.035, 8); put(b, new THREE.CylinderGeometry(0.18, 0.2, 0.05, 16).translate(0, 0.025, 0), brass, at(x, 0, z)); put(b, new THREE.SphereGeometry(0.06, 10, 8).translate(0, 0.98, 0), brass, at(x, 0, z)); sCyl("post", x, z, 0.2, 1.0); }
  for (const [[ax, az], [bx, bz]] of [[posts[0], posts[1]], [posts[1], posts[2]], [posts[3], posts[4]], [posts[4], posts[5]]]) { const pts = [0, 0.5, 1].map((t) => new THREE.Vector3(ax + (bx - ax) * t, 0.86 - 0.12 * Math.sin(t * Math.PI), az + (bz - az) * t)); put(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.025, 6), velvet); sBox("rope", (ax + bx) / 2, 0.8, az, Math.abs(bx - ax) / 2, 0.12, 0.05); }
  rod(b, brass, [-2.8, 0, -9.6], [-2.8, 1.2, -9.6], 0.025, 8); put(b, new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16).translate(0, 0.02, 0), brass, at(-2.8, 0, -9.6)); sign("wait", 0.5, 0.36, "#1c2430", "#e8c050", "PLEASE WAIT", -2.8, 1.35, -9.58); sCyl("waitSign", -2.8, -9.6, 0.24, 1.6);
  // ---- left side: two loan desks (drawers, a green banker's lamp, a monitor, papers, a nameplate, a leather chair, two guest
  // chairs) on rugs, a "LOANS" sign, a water cooler, a brochure rack; right side: three ATMs, two deposit-slip islands, the gold case
  const chair = (x: number, z: number, yaw: number, key: string) => { const M = at(x, 0, z, yaw); put(b, new THREE.BoxGeometry(0.52, 0.12, 0.5).translate(0, 0.5, 0), leather, M); put(b, new THREE.BoxGeometry(0.52, 0.62, 0.1).translate(0, 0.86, -0.22), leather, M);
    for (const [dx, dz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) put(b, new THREE.CylinderGeometry(0.025, 0.025, 0.45, 6).translate(dx, 0.22, dz), panel, M); sBox(key, x, 0.45, z, 0.3, 0.45, 0.3); };
  for (const dz of [4.2, -2.8]) { const x = -8.6, M = at(x, 0, dz, Math.PI / 2);
    box(b, std("hsRug", { color: "#6a2a3a", roughness: 0.95 }), x - 1.6, 0, dz - 1.6, x + 1.9, 0.01, dz + 1.6);
    put(b, new THREE.BoxGeometry(1.7, 0.06, 0.85).translate(0, 0.76, 0), panel, M); for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(0.45, 0.72, 0.8).translate(s * 0.6, 0.36, 0), panel, M); put(b, new THREE.BoxGeometry(0.8, 0.5, 0.05).translate(0, 0.45, 0.38), panel, M);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) put(b, new THREE.BoxGeometry(0.06, 0.02, 0.02).translate(s * 0.6, 0.15 + k * 0.22, 0.41), brass, M);
    put(b, new THREE.CylinderGeometry(0.08, 0.1, 0.03, 16).translate(-0.55, 0.805, -0.1), brass, M); put(b, new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6).translate(-0.55, 0.96, -0.1), brass, M);
    put(b, new THREE.CylinderGeometry(0.06, 0.16, 0.1, 16, 1, true).rotateZ(Math.PI / 2).scale(1, 1, 0.6).translate(-0.48, 1.12, -0.1), std("hsLampGreen", { color: "#2a7a4a", roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide }), M);
    put(b, new THREE.BoxGeometry(0.5, 0.32, 0.03).translate(0.35, 1.0, -0.2), MAT.black(), M); put(b, new THREE.BoxGeometry(0.06, 0.18, 0.06).translate(0.35, 0.86, -0.2), MAT.black(), M);
    put(b, new THREE.BoxGeometry(0.3, 0.005, 0.22).translate(0, 0.795, 0.1), std("hsSlip", { color: "#f4f0e6" }), M); put(b, new THREE.BoxGeometry(0.28, 0.06, 0.04).translate(0.1, 0.82, 0.3), brass, M);
    { const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.27), glow("hsTellerScr", "#7ab8e8", 0.9)); scr.position.set(x + 0.215, 1.0, dz - 0.35); scr.rotation.y = Math.PI / 2; R.add(scr); }
    sBox("desk", x, 0.4, dz, 0.43, 0.4, 0.86); chair(x - 0.85, dz, Math.PI / 2, "deskChair"); chair(x + 0.95, dz - 0.5, -Math.PI / 2, "guestChair"); chair(x + 0.95, dz + 0.5, -Math.PI / 2, "guestChair"); }
  sign("loans", 2.2, 0.4, "#1c2430", "#e8c050", "LOANS & ACCOUNTS", -8.4, 3.0, 0.7, Math.PI / 2);
  { const x = -10.5, z = 9.6; put(b, new THREE.BoxGeometry(0.4, 1.0, 0.4).translate(0, 0.5, 0), std("hsCooler", { color: "#e8e8e4", roughness: 0.4 }), at(x, 0, z)); put(b, new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16).translate(0, 1.22, 0), std("hsWater", { color: "#7ab8e8", transparent: true, opacity: 0.6, roughness: 0.05 }), at(x, 0, z)); sCyl("cooler", x, z, 0.3, 1.5); }
  { const x = -6.6, z = 9.8, M = at(x, 0, z, Math.PI); put(b, new THREE.BoxGeometry(0.6, 1.5, 0.08).translate(0, 0.75, 0), panel, M); for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) put(b, new THREE.BoxGeometry(0.22, 0.3, 0.02).translate(-0.14 + j * 0.28, 0.4 + k * 0.32, 0.06), std("hsBrochure" + ((k + j) % 3), { color: ["#c4262a", "#2a6ac8", "#e8c23a"][(k + j) % 3] }), M); sBox("brochures", x, 0.75, z, 0.35, 0.75, 0.15); }
  for (const z of [8.4, 7.2, 6.0]) { const x = x1 - 0.45, M = at(x, 0, z, -Math.PI / 2); put(b, new THREE.BoxGeometry(0.9, 1.75, 0.6).translate(0, 0.875, 0), std("hsAtm", { color: "#3a4250", metalness: 0.5, roughness: 0.35 }), M);
    put(b, new THREE.BoxGeometry(0.7, 0.12, 0.25).translate(0, 1.05, 0.38), std("hsAtmShelf", { color: "#c8ccd2", metalness: 0.7, roughness: 0.3 }), M);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), glow("hsAtmScr", "#5ad0ff", 0.85)); scr.position.set(x - 0.31, 1.38, z); scr.rotation.y = -Math.PI / 2; R.add(scr);
    const kp = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), signFace("atmKeys", 0.22, 0.16, (c, W, H) => { c.fillStyle = "#c8ccd2"; c.fillRect(0, 0, W, H); c.fillStyle = "#2a2e36"; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.fillRect(8 + j * W / 3.4, 6 + i * H / 4.2, W / 4.5, H / 6); }, 128)); kp.position.set(x - 0.51, 1.12, z); kp.rotation.set(-Math.PI / 2 + 0.35, -Math.PI / 2, 0, "YXZ"); R.add(kp);
    sBox("atm", x, 0.9, z, 0.32, 0.9, 0.46); }
  sign("atm", 1.4, 0.4, "#c4262a", "#f4f2ee", "24h ATM", x1 - 0.08, 2.35, 7.2, -Math.PI / 2);
  for (const z of [3.4, 0.2]) { const x = 8.3; put(b, new THREE.CylinderGeometry(0.3, 0.42, 1.0, 20).translate(0, 0.5, 0), panel, at(x, 0, z)); put(b, new THREE.CylinderGeometry(0.62, 0.62, 0.07, 28).translate(0, 1.04, 0), cream, at(x, 0, z));
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; put(b, new THREE.BoxGeometry(0.2, 0.01, 0.14).translate(Math.cos(a) * 0.35, 1.08, Math.sin(a) * 0.35), std("hsSlip", { color: "#f4f0e6" }), at(x, 0, z)); rod(b, brass, [x + Math.cos(a + 0.5) * 0.4, 1.08, z + Math.sin(a + 0.5) * 0.4], [x + Math.cos(a + 0.5) * 0.4, 1.24, z + Math.sin(a + 0.5) * 0.4], 0.008, 4); }
    sCyl("island", x, z, 0.66, 1.1); }
  { const [x, z] = [7.6, -4.6]; box(b, panel, x - 0.6, 0, z - 0.6, x + 0.6, 1.0, z + 0.6); box(b, brass, x - 0.63, 1.0, z - 0.63, x + 0.63, 1.04, z + 0.63);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.1), sm("hsCaseGlass", () => new THREE.MeshStandardMaterial({ color: "#c8e0f0", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2 }))); gl.position.set(x, 1.44, z); R.add(gl);
    const ms: THREE.Matrix4[] = []; for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) for (let j = 0; j < 2; j++) ms.push(at(x + (i - (3 - l) / 2) * 0.17, 1.05 + l * 0.07, z + (j - 0.5) * 0.42, Math.PI / 2));
    const g = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.064, 0.112), goldM(), ms.length); ms.forEach((m, i) => g.setMatrixAt(i, m)); R.add(g); sign("caseCard", 0.5, 0.14, "#1c2430", "#e8c050", "400 oz · 99.99", x, 1.02, z + 0.64); sBox("goldCase", x, 0.92, z, 0.65, 0.92, 0.65); }
  // potted palms in the corners + beside the vault, benches along the walls, bins by the columns
  for (const [x, z] of [[-10.3, -6.6], [10.3, -6.6], [-10.3, 11.0], [10.3, 11.0], [-4.6, vz + 0.6], [4.6, vz + 0.6], [10.3, 1.9]]) { put(b, new THREE.CylinderGeometry(0.38, 0.3, 0.7, 18).translate(0, 0.35, 0), cream, at(x, 0, z));
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; put(b, lump(Math.round(x * 13 + z * 7 + k), 0.55, 0.12, 0.2, 1, 0.2).translate(0.45, 0, 0), HM.paint("#3e7a3a"), at(x, 1.35 + (k % 2) * 0.2, z, a, 0, -0.5)); }
    rod(b, HM.paint("#6a4a2a"), [x, 0.6, z], [x, 1.45, z], 0.06, 6); sCyl("pot", x, z, 0.42, 1.6); }
  for (const s of [-1, 1]) { const x = s * 10.45; box(b, panel, x - 0.3, 0.42, -12.6, x + 0.3, 0.5, -9.8); for (const zz of [-12.4, -10.0]) box(b, panel, x - 0.26, 0, zz - 0.08, x + 0.26, 0.42, zz + 0.08); box(b, panel, x + s * 0.26, 0.5, -12.6, x + s * 0.32, 1.1, -9.8); sBox("bench", x, 0.55, -11.2, 0.32, 0.55, 1.4); }
  for (const [x, z] of [[-4.3, 2.8], [4.3, -8.8]]) { put(b, new THREE.CylinderGeometry(0.2, 0.17, 0.7, 16).translate(0, 0.35, 0), brass, at(x, 0, z)); sCyl("bin", x, z, 0.22, 0.75); }
  b.build(R);
  R.traverse((o) => { (o as THREE.Mesh).receiveShadow = true; });
  return { door };
};
/** the vault door: standing ajar, swinging wide open on "gold vault" (the hook's last beat) */
export const poseLobby = (L: LobbyRefs, f: number) => { const k = Math.min(1, Math.max(0, (f - 112) / 26)), e = k * k * (3 - 2 * k); L.door.rotation.y = 0.55 + 1.15 * e; }; // + swings the leaf out into the hall
/** the solids in world metres for a place offset */
export const lobbySolids = (O: V3): Solid[] => LOBBY_SOLIDS.map((s) => (s.kind === "box" ? { ...s, c: [s.c[0] + O[0], s.c[1] + O[1], s.c[2] + O[2]] as V3 } : { ...s, c: [s.c[0] + O[0], s.c[1] + O[1], s.c[2] + O[2]] as V3 }));
