// Heist scene 2 props (PLAN_v3, the plans): Big Smoke's sketchpad (plan A + plan B pages, each with a paper wipe that the
// marker pulls back so the drawing appears as he draws), Hitler's crayon sheet "MEIN TUNNEL", the torn page halves, the plan A
// vignette's gold van (its own body + two back door leaves + gold stacked inside), the plan B vignette's giant drill rig.
// Real 3D meshes, metres, the cards' plum ink outline (props3d add()).
import * as THREE from "three";
import { plan } from "./props3d";

const INK = "#241726";
const mat = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const inkHull = (geo: THREE.BufferGeometry, w = 0.006) => { const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => "s2ink" + w; return new THREE.Mesh(geo, m); };
const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ink = 0.006) => {
  const geo = new THREE.BoxGeometry(w, h, d), me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me);
  if (ink) { const hl = inkHull(geo, ink); me.add(hl); } return me; };
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const PAPER = "#f4efe2";

// ---------------- the sketchpad ----------------
export type Pad = { g: THREE.Group; covers: THREE.Mesh[] };
/** open sketchpad: a board 1.0 x 0.42, page A left + page B right (plan() drawings x0.8), spiral rings down the middle; origin =
 *  its centre, facing +z. covers[k].scale.x = 1 - reveal (anchored at the page's right edge) */
export const sketchPad = (): Pad => {
  const g = new THREE.Group(); g.name = "hsPad";
  box(g, 1.02, 0.44, 0.02, mat("#3a2a20"), 0, 0, -0.012, 0.004);
  const covers: THREE.Mesh[] = [];
  (["A", "B"] as const).forEach((k, i) => {
    const p = plan(k); p.scale.setScalar(0.8); p.position.set(i ? 0.255 : -0.255, 0, 0.004); g.add(p);
    const cg = new THREE.PlaneGeometry(0.48, 0.36); cg.translate(-0.24, 0, 0); // anchored at its right edge
    const cv = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.9 })); cv.position.set((i ? 0.255 : -0.255) + 0.24, 0, 0.03); g.add(cv); covers.push(cv);
  });
  for (let k = 0; k < 7; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 14), mat("#c8ccd2", { metalness: 0.7, roughness: 0.3 })); r.position.set(0, -0.17 + k * 0.057, 0.01); r.rotation.y = Math.PI / 2; g.add(r); }
  return { g, covers };
};

// ---------------- Hitler's crayon sheet ----------------
/** "MEIN TUNNEL": a crayon drawing on a big sheet 0.62 x 0.46: the bank on top, a stick tunnel under it, a little stick Hitler
 *  digging, a red X on the vault; origin = its centre, facing +z */
export const tunnelSheet = () => {
  const g = new THREE.Group(); g.name = "hsTunnelSheet";
  const t = canvasTex(620, 460, (c) => {
    c.fillStyle = "#f8f2e0"; c.fillRect(0, 0, 620, 460); c.lineCap = c.lineJoin = "round";
    const cray = (col: string, w: number, pts: [number, number][]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x + Math.sin(i * 7) * 2, y) : c.moveTo(x, y))); c.stroke(); };
    c.fillStyle = "#c81e1e"; c.font = "bold 58px Comic Sans MS, Arial"; c.textAlign = "center"; c.fillText("MEIN TUNNEL", 310, 66);
    cray("#3a3a8a", 7, [[150, 230], [150, 120], [230, 90], [310, 120], [310, 230], [150, 230]]); c.fillStyle = "#3a3a8a"; c.font = "bold 30px Comic Sans MS, Arial"; c.fillText("BANK", 230, 185);
    cray("#7a4a1a", 6, [[40, 250], [580, 250]]); // the ground
    cray("#7a4a1a", 9, [[540, 250], [540, 360], [230, 360], [230, 300]]); cray("#7a4a1a", 9, [[560, 250], [560, 380], [210, 380], [210, 300]]); // the tunnel
    cray("#c81e1e", 8, [[205, 270], [255, 300]]); cray("#c81e1e", 8, [[255, 270], [205, 300]]); // X on the vault
    cray("#1a1a1a", 5, [[470, 330], [470, 360]]); c.beginPath(); c.arc(470, 320, 10, 0, 7); c.stroke(); cray("#1a1a1a", 5, [[470, 342], [450, 352]]); cray("#1a1a1a", 5, [[450, 352], [440, 372]]); // stick digger
    cray("#c8a020", 6, [[100, 420], [140, 400], [180, 420]]); c.fillStyle = "#c8a020"; c.font = "bold 26px Comic Sans MS, Arial"; c.fillText("GOLD!!", 140, 448);
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); g.add(p);
  return g;
};
/** a torn half of a pad page (left -1 / right +1) */
export const pageHalf = (k: "A" | "B", side: -1 | 1) => { const p = plan(k, side); p.scale.setScalar(0.8); return p; };

// ---------------- vignette A: the gold van ----------------
export type Van = { g: THREE.Group; doors: THREE.Object3D[] };
/** an armored cash van 2.1 x 2.5 x 5.6 m (front = +z): white body with a blue stripe, cab glass, wheels, a dark cargo hold
 *  open at the back (-z) with gold bars stacked inside, two back door leaves hinged at the rear corners (doors[0] left) */
export const goldVan = (): Van => {
  const g = new THREE.Group(); g.name = "hsS2Van";
  const white = mat("#eef0f2", { roughness: 0.4, metalness: 0.2 }), blue = mat("#2a4a8a"), dark = mat("#2a2630", { roughness: 0.9 }), glass = mat("#3a4a5a", { roughness: 0.15, metalness: 0.4 });
  // the box body as panels (no back face: the back is the two doors)
  box(g, 0.06, 1.9, 4.0, white, -1.02, 1.55, -0.8); box(g, 0.06, 1.9, 4.0, white, 1.02, 1.55, -0.8); box(g, 2.1, 0.08, 4.0, white, 0, 2.48, -0.8); box(g, 2.1, 0.3, 4.0, white, 0, 0.75, -0.8);
  for (const s of [-1, 1]) box(g, 0.02, 0.18, 4.02, blue, s * 1.06, 1.25, -0.8, 0.002); box(g, 2.0, 1.35, 1.5, white, 0, 1.3, 1.95); box(g, 1.9, 0.6, 0.05, glass, 0, 1.7, 2.71, 0.002);
  // the hold seen through the open back: an OPEN shell (left, right, roof, floor, bulkhead), so the crew cards inside are not
  // buried in a solid box
  box(g, 0.04, 1.8, 3.9, dark, -0.98, 1.55, -0.85, 0); box(g, 0.04, 1.8, 3.9, dark, 0.98, 1.55, -0.85, 0); box(g, 1.96, 0.04, 3.9, dark, 0, 2.43, -0.85, 0);
  box(g, 1.96, 0.04, 3.9, dark, 0, 0.9, -0.85, 0); box(g, 1.96, 1.8, 0.04, dark, 0, 1.55, 1.08, 0);
  const gold = mat("#ffc63a", { metalness: 0.55, roughness: 0.3, emissive: "#8a5200", emissiveIntensity: 0.6 });
  for (let i = 0; i < 18; i++) { const x = -0.75 + (i % 6) * 0.3, y = 0.96 + Math.floor(i / 6) * 0.11, z = 0.4 - (i % 3) * 0.35; box(g, 0.25, 0.1, 0.3, gold, x, y, z - 0.6, 0.002); }
  for (const [x, z] of [[-0.95, 1.6], [0.95, 1.6], [-0.95, -1.9], [0.95, -1.9]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20).rotateZ(Math.PI / 2), mat("#1e1e22", { roughness: 0.8 })); w.position.set(x, 0.42, z); g.add(w); }
  const doors: THREE.Object3D[] = [];
  // note #20 (2026-11-19): the back doors stay SHUT; each leaf has a window (0.62 x 0.42 at y 1.72-2.14) the crew peeks through
  for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 1.05, 0, -2.8); g.add(pv); const cx = -s * 0.52;
    box(pv, 1.04, 1.1, 0.06, white, cx, 1.17, 0); box(pv, 1.04, 0.34, 0.06, white, cx, 2.31, 0); // below + above the window
    box(pv, 0.21, 0.42, 0.06, white, cx - 0.415, 1.93, 0); box(pv, 0.21, 0.42, 0.06, white, cx + 0.415, 1.93, 0); // its jambs
    box(pv, 0.66, 0.035, 0.08, dark, cx, 1.72, -0.005, 0.002); box(pv, 0.66, 0.035, 0.08, dark, cx, 2.14, -0.005, 0.002); // rubber seal
    box(pv, 0.3, 0.06, 0.02, mat("#b8bec6", { metalness: 0.8 }), -s * 0.8, 1.45, -0.04, 0.002); box(pv, 1.04, 0.1, 0.02, blue, cx, 1.25, -0.04, 0.002); doors.push(pv); }
  { const bump = mat("#3a3a40", { roughness: 0.7 }); box(g, 2.12, 0.16, 0.22, bump, 0, 0.62, -2.9); for (const s of [-1, 1]) box(g, 0.28, 0.12, 0.03, mat("#e83a2a", { emissive: "#a01810", emissiveIntensity: 0.6 }), s * 0.85, 0.85, -2.86, 0.002); } // bumper + tail lights
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); return { g, doors };
};

// ---------------- vignette B: the drill rig (note #21 rebuild, user: "looks dumb, roblox") ----------------
export type Drill = { g: THREE.Group; bit: THREE.Object3D; beacon: THREE.Object3D; crack: THREE.Mesh; hole: THREE.Mesh };
const hazardTex = () => canvasTex(256, 64, (c) => { c.fillStyle = "#f2b81e"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#1c1a1e"; for (let x = -64; x < 256; x += 48) { c.beginPath(); c.moveTo(x, 64); c.lineTo(x + 24, 64); c.lineTo(x + 88, 0); c.lineTo(x + 64, 0); c.closePath(); c.fill(); } });
const treadTex = () => { const t = canvasTex(64, 512, (c) => { c.fillStyle = "#26262a"; c.fillRect(0, 0, 64, 512); c.fillStyle = "#121214"; for (let y = 0; y < 512; y += 32) c.fillRect(0, y, 64, 12); c.fillStyle = "#3a3a40"; for (let y = 14; y < 512; y += 32) c.fillRect(6, y, 52, 3); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6); return t; };
/** the helical auger flight: a flat ribbon wound round the shaft along +z, its outer radius shrinking toward the tip */
const flightGeo = (len: number, turns: number, r0: number, r1: number, n = 220) => {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = u * turns * Math.PI * 2, z = u * len, ro = r1 * (1 - 0.8 * u) + 0.03, ri = r0 * (1 - 0.4 * u);
    pos.push(Math.cos(a) * ri, Math.sin(a) * ri, z, Math.cos(a) * ro, Math.sin(a) * ro, z - 0.03);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
/** the crack web on the wall round the bored hole (dark hairline cracks branching out, a dusty ring) */
const crackTex = () => canvasTex(1024, 1024, (c) => { let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(22,18,24,0.95)";
  const branch = (x: number, y: number, a: number, l: number, w: number): void => { if (l < 18 || w < 0.8) return; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); let px = x, py = y;
    for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.7; px += (Math.cos(a) * l) / 5; py += (Math.sin(a) * l) / 5; c.lineTo(px, py); } c.stroke();
    branch(px, py, a + (r() - 0.5) * 1.2, l * 0.62, w * 0.7); if (r() < 0.55) branch(px, py, a + (r() > 0.5 ? 0.8 : -0.8), l * 0.45, w * 0.6); };
  const gr = c.createRadialGradient(512, 512, 120, 512, 512, 300); gr.addColorStop(0, "rgba(70,60,56,0.6)"); gr.addColorStop(1, "rgba(70,60,56,0)"); c.fillStyle = gr; c.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 11; k++) branch(512 + Math.cos(k) * 140, 512 + Math.sin(k) * 140, (k / 11) * Math.PI * 2 + r() * 0.4, 240 + r() * 150, 9); });
/** a heavy tracked tunnel-boring rig, ~2.2 m wide x 4 m long (front = +z, the auger along +z at y 1.05): two crawler tracks
 *  (tread texture, road wheels, a drive sprocket, yellow track guards with hazard edges), the deck, the yellow engine house with
 *  side fins, a rear grille and a chrome exhaust stack, a roll-cage operator seat on top (rider at (0, 1.84, -0.62)), the motor
 *  housing on two hydraulic rams (chrome rods), a bolted flange, a 2.4 m auger (shaft + flights + carbide point), hoses,
 *  headlights, an orange beacon. bit spins about z. The hole + crack marks are added to the wall by s2set. */
export const drillRig = (): Drill => {
  const g = new THREE.Group(); g.name = "hsDrill";
  const yel = mat("#f2b81e", { roughness: 0.42, metalness: 0.15 }), yelD = mat("#c8901a", { roughness: 0.5 }), dk = mat("#24242a", { roughness: 0.75 }), blk = mat("#141418", { roughness: 0.6 });
  const steel = mat("#c8ccd4", { metalness: 0.9, roughness: 0.22 }), chrome = mat("#e8ecf2", { metalness: 1, roughness: 0.08 }), rubber = new THREE.MeshStandardMaterial({ map: treadTex(), roughness: 0.85 });
  const haz = new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.5 });
  for (const sd of [-1, 1]) { const x = sd * 0.86;
    const shape = new THREE.Shape(); shape.absarc(-1.25, 0.32, 0.32, Math.PI / 2, (3 * Math.PI) / 2, false); shape.absarc(1.25, 0.32, 0.32, -Math.PI / 2, Math.PI / 2, false); shape.closePath();
    const tg = new THREE.ExtrudeGeometry(shape, { depth: 0.46, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 18 }); tg.translate(0, 0, -0.23); tg.rotateY(Math.PI / 2);
    const tr = new THREE.Mesh(tg, rubber); tr.position.set(x, 0, -0.4); g.add(tr); tr.add(inkHull(tg, 0.008));
    for (let k = 0; k < 5; k++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 20).rotateZ(Math.PI / 2), steel); w.position.set(x, 0.24, -1.4 + k * 0.5); g.add(w); }
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.52, 10).rotateZ(Math.PI / 2), blk); sp.position.set(x, 0.32, -1.65); g.add(sp);
    box(g, 0.56, 0.06, 2.9, yel, x, 0.7, -0.4, 0.005); box(g, 0.04, 0.16, 2.9, haz, x + sd * 0.29, 0.62, -0.4, 0.002); }
  box(g, 1.3, 0.22, 3.0, dk, 0, 0.62, -0.4); box(g, 1.96, 0.08, 0.2, haz, 0, 0.8, 1.12, 0.003);
  box(g, 1.5, 0.95, 1.3, yel, 0, 1.2, -1.15); box(g, 1.54, 0.1, 1.34, yelD, 0, 1.72, -1.15, 0.004);
  for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) box(g, 0.03, 0.05, 1.0, blk, sd * 0.77, 0.98 + k * 0.08, -1.15, 0); // side cooling fins
  for (let k = 0; k < 7; k++) box(g, 0.05, 0.6, 0.04, blk, -0.5 + k * 0.165, 1.22, -1.83, 0); // the rear grille
  const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 14), chrome); ex.position.set(0.58, 2.2, -1.5); g.add(ex);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14), blk); cap.position.set(0.58, 2.66, -1.48); cap.rotation.x = 0.4; g.add(cap);
  box(g, 0.62, 0.12, 0.55, blk, 0, 1.84, -0.62, 0.004); box(g, 0.62, 0.22, 0.08, blk, 0, 1.97, -0.9, 0.004); // the seat + a low back (a tall one hid the rider from the lens behind)
  const bar = (a: THREE.Vector3, b: THREE.Vector3) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 2, 0.035, 8), yelD); g.add(m); };
  for (const sd of [-1, 1]) { bar(new THREE.Vector3(sd * 0.46, 1.76, -1.02), new THREE.Vector3(sd * 0.46, 2.8, -1.02)); bar(new THREE.Vector3(sd * 0.46, 1.76, -0.12), new THREE.Vector3(sd * 0.46, 2.8, -0.34)); bar(new THREE.Vector3(sd * 0.46, 2.8, -1.02), new THREE.Vector3(sd * 0.46, 2.8, -0.34)); }
  bar(new THREE.Vector3(-0.46, 2.8, -0.34), new THREE.Vector3(0.46, 2.8, -0.34)); box(g, 1.0, 0.04, 0.74, dk, 0, 2.85, -0.68, 0.003);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 16), new THREE.MeshStandardMaterial({ color: "#ff8a1a", emissive: "#ff6a00", emissiveIntensity: 2.2, roughness: 0.3 })); beacon.position.set(0.32, 2.94, -0.68); g.add(beacon);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 28).rotateX(Math.PI / 2), yel); motor.position.set(0, 1.05, 0.65); g.add(motor); motor.add(inkHull(motor.geometry, 0.008));
  for (const z of [0.25, 0.65, 1.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.025, 8, 32), blk); r.position.set(0, 1.05, z); g.add(r); }
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 28).rotateX(Math.PI / 2), steel); fl.position.set(0, 1.05, 1.22); g.add(fl);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 8).rotateX(Math.PI / 2), chrome); b.position.set(Math.cos(a) * 0.44, 1.05 + Math.sin(a) * 0.44, 1.28); g.add(b); }
  for (const sd of [-1, 1]) { const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 14), yelD); ram.position.set(sd * 0.5, 0.86, 0.12); ram.rotation.x = Math.PI / 2 - 0.35; g.add(ram);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 12), chrome); rod.position.set(sd * 0.5, 0.97, 0.55); rod.rotation.x = Math.PI / 2 - 0.35; g.add(rod); }
  for (const sd of [-1, 1]) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(sd * 0.6, 1.5, -0.55), new THREE.Vector3(sd * 0.75, 1.3, 0.0), new THREE.Vector3(sd * 0.45, 1.25, 0.4)]), 16, 0.03, 8), blk));
  for (const sd of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#fff6d8", emissive: "#fff2c0", emissiveIntensity: 1.6 })); hl.position.set(sd * 0.62, 1.55, 0.0); g.add(hl); box(g, 0.24, 0.24, 0.1, blk, sd * 0.62, 1.55, -0.08, 0.003); }
  const bit = new THREE.Group(); bit.position.set(0, 1.05, 1.27); g.add(bit);
  bit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 2.4, 18).rotateX(Math.PI / 2).translate(0, 0, 1.2), steel));
  const fg = flightGeo(2.3, 5.5, 0.1, 0.4), flight = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: "#b8bcc6", metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide })); bit.add(flight); flight.add(inkHull(fg, 0.006));
  bit.add(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 12).rotateX(Math.PI / 2).translate(0, 0, 2.55), mat("#5a5e68", { metalness: 0.8, roughness: 0.3 })));
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), new THREE.MeshBasicMaterial({ color: "#0e0c10" })); hole.name = "hsDrillHole";
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, depthWrite: false })); crack.name = "hsDrillCrack";
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); return { g, bit, beacon, crack, hole };
};
