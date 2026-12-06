// Harald v6 church interior (2026-11-06, user on v5: "the church isn't looking any good", a new reference painting of
// a Romanesque basilica; "many elements need to be 3d instead of 2d"). Everything is real geometry except what is
// paint in a real church too (frescoes, stained glass, banner designs):
// - a nave of thick round columns with carved cushion capitals + moulded bases, round arches with voussoir rings
// - a clerestory: arched windows CUT THROUGH the upper walls (the glass casts no shadow) so the sun really enters and
//   the volumetric pass draws its shafts across the nave (the ref: shafts from the upper right)
// - an open timber roof: tie beams, king posts, struts, principal + common rafters, purlins, a ridge, a plank deck
// - lean-to aisles behind the arcades with small windows, frescoes and banners
// - the triumphal arch with frescoes + a round window over it; the apse: a blind arcade round stained-glass lights,
//   a half-dome with Christ in a mandorla
// - the sanctuary: three steps, the altar with its frontal + cloth + candlesticks + cross, red/gold drapes, flowers
// - an iron chandelier ring of candles on a chain from a tie beam; banners on rods; big worn stone flags; benches
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, rng, rep, jit } from "./paint";
import { CHURCH_IN } from "./story";
import { at, stick, ROCK_GEO } from "./dress";

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const INK = "#241726";
const atE = (x: number, y: number, z: number, e: THREE.Euler, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(e), V(s, s, s));

// ---------------- painted surfaces ----------------
/** warm grey ashlar (the reference's nave): 1024 px per 3.6 m, big blocks, ink joints, lit top edges, weathering */
const ashlar = () => ctex("ciAshlar6", 1024, 1024, (g, r) => {
  const PAL = ["#c8b49a", "#bca88e", "#d2bea2", "#b29e86", "#cab296", "#beac94", "#d6c0a0", "#b6a48c", "#ccb89c"]; // v6 verifier: warmer, toward amber
  g.fillStyle = "#6e6458"; g.fillRect(0, 0, 1024, 1024);
  const rows = [118, 132, 124, 140, 120, 128, 136, 126]; let y = 0;
  for (const h of rows) { for (let x = -U(r, 0, 160); x < 1024; ) { const w = U(r, 150, 300), col = jit(r, PAL[Math.floor(r() * PAL.length)], 0.1, 6, 0.2), c = U(r, 5, 12), j = 5;
      for (const X of x + w > 1024 ? [x, x - 1024] : x < 0 ? [x, x + 1024] : [x]) {
        const path = () => { g.beginPath(); g.moveTo(X + j + c, y + j); g.lineTo(X + w - j - c * 0.5, y + j); g.lineTo(X + w - j, y + j + c); g.lineTo(X + w - j, y + h - j - c * 0.4); g.lineTo(X + w - j - c, y + h - j); g.lineTo(X + j, y + h - j); g.lineTo(X + j, y + j + c * 0.6); g.closePath(); };
        path(); g.fillStyle = col; g.fill(); g.save(); path(); g.clip();
        g.fillStyle = "rgba(255,248,230,.28)"; g.fillRect(X, y, w, 12); g.fillStyle = "rgba(60,48,40,.22)"; g.fillRect(X, y + h - 22, w, 22); g.fillRect(X + w - 14, y, 14, h);
        for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(80,70,60,.28)"; g.beginPath(); g.arc(X + U(r, 12, w - 12), y + U(r, 12, h - 12), U(r, 2, 6), 0, TAU); g.fill(); }
        g.restore(); path(); g.strokeStyle = "rgba(48,36,34,.75)"; g.lineWidth = 4.5; g.stroke(); }
      x += w; }
    y += h; }
  for (let i = 0; i < 18; i++) { const x = U(r, 0, 1024), yy = U(r, 0, 1024), rad = U(r, 120, 300), gr = g.createRadialGradient(x, yy, 0, x, yy, rad), c = r() < 0.5 ? "120,100,80" : "170,160,150"; gr.addColorStop(0, `rgba(${c},.2)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, yy - rad, rad * 2, rad * 2); }
});
/** big worn floor flags (1024 px per 4 m): warm grey slabs, chipped joints, cracks, a foot-polished sheen */
const flagsTex = () => ctex("ciFlags6", 1024, 1024, (g, r) => {
  g.fillStyle = "#5a5048"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; ) { const h = y > 1024 - 340 ? 1024 - y : U(r, 220, 300);
    for (let x = U(r, -200, 0); x < 1024; ) { const w = U(r, 220, 380), col = jit(r, ["#a89e90", "#9e9486", "#b2a898", "#958c80", "#aca090"][Math.floor(r() * 5)], 0.08, 5, 0.15);
      for (const X of x + w > 1024 ? [x, x - 1024] : x < 0 ? [x, x + 1024] : [x]) {
        g.fillStyle = col; g.fillRect(X + 6, y + 6, w - 12, h - 12);
        const gr = g.createRadialGradient(X + w / 2, y + h / 2, 10, X + w / 2, y + h / 2, w * 0.6); gr.addColorStop(0, "rgba(255,245,225,.16)"); gr.addColorStop(1, "rgba(255,245,225,0)"); g.fillStyle = gr; g.fillRect(X + 6, y + 6, w - 12, h - 12);
        if (r() < 0.4) { g.strokeStyle = "rgba(60,50,44,.45)"; g.lineWidth = 2.5; g.beginPath(); let cx = X + U(r, 20, w - 20), cy = y + 10; g.moveTo(cx, cy); for (let k = 0; k < 5; k++) { cx += U(r, -30, 30); cy += h / 6; g.lineTo(cx, cy); } g.stroke(); }
        g.strokeStyle = "rgba(40,32,30,.8)"; g.lineWidth = 6; g.strokeRect(X + 6, y + 6, w - 12, h - 12); }
      x += w; }
    y += h; }
});
/** dark roof timber (adzed oak) */
const timberTex = () => ctex("ciTimber", 512, 128, (g, r) => {
  g.fillStyle = "#5a3e2c"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 26; i++) { g.strokeStyle = r() < 0.5 ? "rgba(30,18,12,.35)" : "rgba(150,110,80,.25)"; g.lineWidth = U(r, 1, 2.5); const y = U(r, 0, 128); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(r, -6, 6), 340, y + U(r, -6, 6), 512, y); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(30,18,12,.5)"; g.beginPath(); g.ellipse(U(r, 20, 490), U(r, 20, 108), U(r, 5, 10), U(r, 3, 6), 0, 0, TAU); g.fill(); }
});
const deckTex = () => ctex("ciDeck", 512, 512, (g, r) => {
  g.fillStyle = "#3e2a20"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = jit(r, "#5a3e2c", 0.12); g.fillRect(x + 3, 0, 58, 512); for (let k = 0; k < 8; k++) { g.strokeStyle = "rgba(30,18,12,.3)"; g.lineWidth = 1.5; const xx = x + U(r, 6, 58); g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx + U(r, -4, 4), 512); g.stroke(); } }
});
/** a stained-glass light: lead lines, jewel colours, a medallion with a cross; lit from outside */
const glassTex = (k: number) => ctex("ciGlass" + (k % 3), 128, 256, (g, r) => {
  const P = [["#c83a3a", "#2f5fc0", "#e8b83a", "#3f9a5a"], ["#2f5fc0", "#c83a3a", "#7a3aa8", "#e8b83a"], ["#3f9a5a", "#e8b83a", "#c83a3a", "#2f8ac0"]][k % 3];
  for (let y = 0; y < 256; y += 22) for (let x = (y / 22) % 2 ? -11 : 0; x < 128; x += 22) { g.fillStyle = jit(r, P[Math.floor(r() * 4)], 0.1, 6, 0.1); g.fillRect(x, y, 22, 22); }
  g.fillStyle = "#f6e2a8"; g.beginPath(); g.arc(64, 120, 34, 0, TAU); g.fill();
  g.fillStyle = P[0]; g.fillRect(58, 96, 12, 50); g.fillRect(46, 110, 36, 12);
  g.strokeStyle = "rgba(40,30,30,.85)"; g.lineWidth = 3; for (let y = 0; y < 256; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } for (let x = 0; x < 128; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.lineWidth = 5; g.beginPath(); g.arc(64, 120, 34, 0, TAU); g.stroke();
});
const GLASS: THREE.MeshBasicMaterial[] = [];
const glassM = (k: number) => (GLASS[k % 3] ??= new THREE.MeshBasicMaterial({ map: glassTex(k), fog: false, color: new THREE.Color(1.25, 1.18, 1.05), side: THREE.DoubleSide }));
const figure = (g: CanvasRenderingContext2D, x: number, y: number, s: number, robe: string, cloak: string, halo = true) => {
  g.lineWidth = 3 * s; g.strokeStyle = INK;
  if (halo) { g.fillStyle = "#f2cf6a"; g.beginPath(); g.arc(x, y, 28 * s, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = robe; g.beginPath(); g.moveTo(x - 30 * s, y + 150 * s); g.lineTo(x - 20 * s, y + 28 * s); g.lineTo(x + 20 * s, y + 28 * s); g.lineTo(x + 30 * s, y + 150 * s); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = cloak; g.beginPath(); g.moveTo(x - 22 * s, y + 30 * s); g.quadraticCurveTo(x + 14 * s, y + 70 * s, x + 30 * s, y + 150 * s); g.lineTo(x + 6 * s, y + 150 * s); g.quadraticCurveTo(x - 6 * s, y + 90 * s, x - 22 * s, y + 30 * s); g.fill(); g.stroke();
  g.fillStyle = "#f2d2b0"; g.beginPath(); g.ellipse(x, y, 15 * s, 18 * s, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = "#6a4a3a"; g.beginPath(); g.ellipse(x, y + 15 * s, 10 * s, 8 * s, 0, 0, Math.PI); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(x - 5 * s, y - 2 * s, 2 * s, 0, TAU); g.arc(x + 5 * s, y - 2 * s, 2 * s, 0, TAU); g.fill();
};
const frescoTex = (k: number) => ctex("ciFresco6_" + k, 512, 320, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#4a72a8"); gr.addColorStop(1, "#c8a878"); g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#6a8a4a"; g.fillRect(0, 270, 512, 50);
  for (let i = 0; i < (k ? 3 : 2); i++) figure(g, 140 + i * (k ? 115 : 230), 90, 1.15, ["#b8323a", "#efe4cc", "#3f7a4a"][(i + k) % 3], ["#2f5fa0", "#b8323a", "#e2b14a"][(i + k) % 3]);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,60,40,.1)" : "rgba(255,240,210,.1)"; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 320), U(r, 10, 50), 0, TAU); g.fill(); }
  g.strokeStyle = "#8a2a2a"; g.lineWidth = 18; g.strokeRect(9, 9, 494, 302); g.strokeStyle = "#e2b14a"; g.lineWidth = 5; g.strokeRect(20, 20, 472, 280);
});
/** the half-dome: Christ in a blue mandorla on gold, two angels, a starred band */
const apseTex = () => ctex("ciApse6", 1024, 512, (g, r) => {
  g.fillStyle = "#d9a83e"; g.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 512; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 1024; x += 8) { g.fillStyle = jit(r, ["#e8bf52", "#d9a83e", "#f0c862", "#c99a36"][Math.floor(r() * 4)], 0.06, 4, 0.08); g.fillRect(x + 0.5, y + 0.5, 7, 7); }
  g.fillStyle = "#2f5fa0"; g.beginPath(); g.ellipse(512, 280, 120, 170, 0, 0, TAU); g.fill(); g.strokeStyle = "#f2e0a0"; g.lineWidth = 10; g.stroke();
  figure(g, 512, 200, 1.5, "#7a2a4a", "#2f4f9a"); for (const s of [-1, 1]) figure(g, 512 + s * 250, 250, 1.0, "#efe4cc", "#c83a3a");
  g.fillStyle = "#1e3a7a"; g.fillRect(0, 470, 1024, 42); g.fillStyle = "#e2b14a"; for (let x = 20; x < 1024; x += 60) { g.beginPath(); g.arc(x, 491, 6, 0, TAU); g.fill(); }
});
/** banner designs: long red / blue / green / gold banners with a cross, a saint, a roundel */
const bannerTex = (k: number) => ctex("ciBanner" + (k % 5), 256, 768, (g, r) => {
  const B = ["#b8323a", "#2f5fa0", "#3f7a4a", "#c98a2e", "#7a2a4a"][k % 5], T = ["#e2b14a", "#e2b14a", "#efe4cc", "#b8323a", "#e2b14a"][k % 5];
  const out = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 640); g.lineTo(192, 768); g.lineTo(128, 680); g.lineTo(64, 768); g.lineTo(0, 640); g.closePath(); };
  out(); g.fillStyle = B; g.fill(); g.save(); out(); g.clip();
  g.fillStyle = T; g.fillRect(0, 0, 256, 30); g.fillRect(0, 0, 16, 768); g.fillRect(240, 0, 16, 768);
  if (k % 3 === 0) { g.fillRect(110, 150, 36, 380); g.fillRect(40, 250, 176, 36); }
  else if (k % 3 === 1) figure(g, 128, 200, 1.7, T, "#efe4cc");
  else { g.beginPath(); g.arc(128, 300, 80, 0, TAU); g.fill(); g.fillStyle = B; g.beginPath(); g.arc(128, 300, 56, 0, TAU); g.fill(); g.fillStyle = T; g.beginPath(); g.moveTo(128, 250); g.lineTo(168, 330); g.lineTo(88, 330); g.closePath(); g.fill(); }
  for (let x = 0; x < 256; x += 32) { g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(x, 0, 14, 768); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(U(r, 0, 256), U(r, 0, 768), 6, 6); }
  g.restore(); out(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
});
const frontalTex = () => ctex("ciFrontal", 512, 256, (g) => {
  g.fillStyle = "#a8283a"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#e2b14a"; g.fillRect(0, 0, 512, 22); g.fillRect(0, 234, 512, 22); g.fillRect(232, 22, 48, 212);
  for (const x of [90, 422]) { g.fillStyle = "#e2b14a"; g.beginPath(); g.arc(x, 128, 48, 0, TAU); g.fill(); g.fillStyle = "#3f7a4a"; g.beginPath(); g.arc(x, 128, 32, 0, TAU); g.fill(); }
});
const drapeTex = () => ctex("ciDrape", 512, 512, (g) => { for (let x = 0; x < 512; x += 128) { g.fillStyle = "#b8283a"; g.fillRect(x, 0, 80, 512); g.fillStyle = "#e2a83a"; g.fillRect(x + 80, 0, 48, 512); } g.fillStyle = "#e2b14a"; g.fillRect(0, 0, 512, 24); });

const M = {
  ashlar: () => lam("ciAshlarM", () => ({ map: ashlar() })),
  carved: () => lam("ciCarved", () => ({ color: "#c9bea8" })),
  carvedDark: () => lam("ciCarvedDark", () => ({ color: "#a89c86" })),
  vouss: () => lam("ciVoussB", () => ({ color: "#b8a48a" })),
  timber: () => lam("ciTimberM", () => ({ map: timberTex() })),
  deck: () => lam("ciDeckM", () => ({ map: deckTex() })),
  iron: () => lam("darkIron", () => ({ color: "#3e3a44" })),
  wax: () => lam("sicCandle", () => ({ color: "#f4ecd6" })),
  gold: () => lam("ciGold", () => ({ color: "#d8a83e" })),
  wood: () => lam("ciBenchWood", () => ({ color: "#8a5a3a" })),
  woodDark: () => lam("ciBenchDark", () => ({ color: "#5a3a26" })),
  cloth: () => lam("ciAltarCloth", () => ({ color: "#efe8d8" })),
};
const FLAME = new THREE.MeshBasicMaterial({ color: "#ffc04a", toneMapped: false });
const FLAME_IN = new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false });
const candle = (b: Batch, fl: Batch, x: number, y: number, z: number, h = 0.3, r = 0.03) => {
  b.add(new THREE.CylinderGeometry(r, r, h, 8).translate(0, h / 2, 0), M.wax(), at(x, y, z));
  fl.add(new THREE.ConeGeometry(r * 1.3, r * 4, 6).translate(0, r * 2, 0), FLAME, at(x, y + h + 0.01, z)); fl.add(new THREE.ConeGeometry(r * 0.6, r * 2, 5).translate(0, r, 0), FLAME_IN, at(x, y + h + 0.01, z));
};
const lamp = (root: THREE.Object3D, x: number, y: number, z: number, I: number, R: number) => { const l = new THREE.PointLight(new THREE.Color(1.0, 0.66, 0.32), I, R); l.position.set(x, y, z); root.add(l); };
const glassAt = (root: THREE.Object3D, geo: THREE.BufferGeometry, k: number, x: number, y: number, z: number, yaw: number) => { const m = new THREE.Mesh(geo, glassM(k)); m.position.set(x, y, z); m.rotation.y = yaw; m.castShadow = false; m.receiveShadow = false; root.add(m); return m; };
const archShape = (w: number, hs: number) => { const p = new THREE.Shape(); p.moveTo(-w / 2, 0); p.lineTo(-w / 2, hs); p.absarc(0, hs, w / 2, Math.PI, 0, true); p.lineTo(w / 2, 0); p.closePath(); return p; };

/** a slab from A to B (both in an x-y plane), thickness t on the up side of the line, spanning z0..z1: rafters, decks.
 *  Built from the two points (an Euler sign put the v6a nave deck the wrong way round, over the clerestory). */
const slab = (b: Batch, A: THREE.Vector3, B: THREE.Vector3, z0: number, z1: number, t: number, mat: THREE.Material, off = 0) => {
  const d = B.clone().sub(A), L = Math.hypot(d.x, d.y), q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(d.x / L, d.y / L, 0));
  b.add(boxGeo(V(0, off, z0), V(L, off + t, z1), 0, true), mat, new THREE.Matrix4().compose(V(A.x, A.y, 0), q, V(1, 1, 1)));
};
/** a Romanesque column: square plinth + torus base, a tapered shaft, a cushion capital with a ring of leaves, corner
 *  volutes and a square abacus. Returns the abacus top */
const column = (b: Batch, x: number, y0: number, z: number, R: number, H: number) => {
  b.add(boxGeo(V(-R * 1.45, 0, -R * 1.45), V(R * 1.45, 0.35, R * 1.45), 1.2), M.ashlar(), at(x, y0, z));
  b.add(new THREE.CylinderGeometry(R * 1.18, R * 1.25, 0.16, 24), M.carved(), at(x, y0 + 0.43, z));
  b.add(new THREE.TorusGeometry(R * 1.08, R * 0.2, 8, 24).rotateX(Math.PI / 2), M.carved(), at(x, y0 + 0.5, z));
  const sh = new THREE.CylinderGeometry(R * 0.94, R, H, 28, 1, true).translate(0, H / 2, 0); const uv = sh.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (TAU * R) / 3.6, uv.getY(i) * H / 3.6);
  b.add(sh, lam("ciShaft", () => ({ map: ashlar() })), at(x, y0 + 0.55, z));
  const cy = y0 + 0.55 + H;
  b.add(new THREE.TorusGeometry(R * 0.96, R * 0.12, 6, 24).rotateX(Math.PI / 2), M.carved(), at(x, cy + 0.04, z)); // the astragal
  b.add(new THREE.CylinderGeometry(R * 1.5, R * 0.98, 0.75, 4, 1).rotateY(Math.PI / 4).translate(0, 0.42, 0), M.carved(), at(x, cy, z)); // the cushion
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; b.add(ROCK_GEO, M.carvedDark(), atE(x + Math.cos(a) * R * 1.02, cy + 0.3, z + Math.sin(a) * R * 1.02, new THREE.Euler(0, -a, 0.2)).multiply(new THREE.Matrix4().makeScale(R * 0.32, R * 0.5, R * 0.14))); } // leaves
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.add(new THREE.TorusGeometry(R * 0.2, R * 0.08, 6, 12), M.carved(), at(x + sx * R * 1.02, cy + 0.66, z + sz * R * 1.02, Math.atan2(sx, sz) + Math.PI / 2)); // volutes
  b.add(boxGeo(V(-R * 1.6, 0, -R * 1.6), V(R * 1.6, 0.28, R * 1.6), 1.2, true), M.ashlar(), at(x, cy + 0.78, z)); // the abacus
  return cy + 1.06;
};
/** a wall of thickness t centred on x, in the z-y plane z0..z1 / y0..y1, with arched holes [zc, yBottom, width, springH] */
const holedWallZ = (b: Batch, x: number, t: number, z0: number, z1: number, y0: number, y1: number, holes: [number, number, number, number][]) => {
  const sh = new THREE.Shape(); sh.moveTo(z0, y0); sh.lineTo(z1, y0); sh.lineTo(z1, y1); sh.lineTo(z0, y1); sh.closePath();
  for (const [zc, yb, w, hs] of holes) { const p = new THREE.Path(); p.moveTo(zc - w / 2, yb); p.lineTo(zc - w / 2, yb + hs); p.absarc(zc, yb + hs, w / 2, Math.PI, 0, true); p.lineTo(zc + w / 2, yb); p.closePath(); sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 14 });
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.6, uv.getY(i) / 3.6);
  b.add(g, M.ashlar(), new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x + t / 2, 0, 0)); // shape x -> world z, extrusion -> world -x
};
/** voussoirs round an arch in the z-y plane, standing proud of the wall face at x (depth along x) */
const archRing = (b: Batch, x: number, zc: number, ys: number, rr: number, depth: number, n: number) => {
  for (let k = 0; k < n; k++) { const a0 = Math.PI - (Math.PI * k) / n, a1 = Math.PI - (Math.PI * (k + 1)) / n, R0 = rr, R1 = rr + 0.42, s = new THREE.Shape();
    s.moveTo(Math.cos(a0) * R0, Math.sin(a0) * R0); s.lineTo(Math.cos(a0) * R1, Math.sin(a0) * R1); s.lineTo(Math.cos(a1) * R1, Math.sin(a1) * R1); s.lineTo(Math.cos(a1) * R0, Math.sin(a1) * R0); s.closePath();
    b.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), k % 2 ? M.carved() : M.vouss(), new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x + depth / 2, ys, zc)); }
};
/** a cloth banner on a rod: swallow-tailed, with folds; rod, cords, finials, the wall hook; hung at (x, y, z) facing nx */
const banner = (b: Batch, x: number, y: number, z: number, nx: number, k: number, w = 1.3, h = 3.9) => {
  const g = new THREE.PlaneGeometry(w, h, 8, 10).translate(0, -h / 2, 0), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, t = -p.getY(i) / h; p.setZ(i, 0.06 * Math.sin(u * TAU * 2 + k) * (0.4 + t) + 0.12 * t * t); }
  g.computeVertexNormals();
  const yaw = nx > 0 ? Math.PI / 2 : -Math.PI / 2, bx = x + nx * 0.25;
  b.add(g, lam("ciBannerM" + (k % 5), () => ({ map: bannerTex(k), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), at(bx, y, z, yaw));
  b.add(new THREE.CylinderGeometry(0.035, 0.035, w + 0.3, 8).rotateX(Math.PI / 2), M.woodDark(), at(bx, y + 0.03, z));
  for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(0.06, 8, 6), M.gold(), at(bx, y + 0.03, z + s * (w / 2 + 0.17))); stick(b, V(bx, y + 0.03, z + s * (w / 2 + 0.1)), V(x + nx * 0.02, y + 0.7, z), 0.008, M.iron(), 4); }
  b.add(boxGeo(V(-0.05, -0.05, -0.05), V(0.05, 0.05, 0.05)), M.iron(), at(x + nx * 0.02, y + 0.7, z));
};
/** a vase of flowers (the reference's pink / white / red sprays on the altar steps) */
const flowers = (b: Batch, x: number, y: number, z: number, s: number, seed: number) => {
  const r = rng(seed), cols = ["#f2a6b8", "#f4f0e6", "#d8383a", "#f6d46a"], leaf = lam("ciLeaf", () => ({ color: "#4f8a3c" }));
  b.add(new THREE.LatheGeometry([[0, 0], [0.12, 0.02], [0.16, 0.16], [0.1, 0.3], [0.14, 0.38], [0, 0.38]].map(([a, c]) => new THREE.Vector2(a * s, c * s)), 14), M.gold(), at(x, y, z));
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.34 * s, hh = (0.45 + r() * 0.35) * s;
    b.add(new THREE.SphereGeometry((0.05 + 0.03 * r()) * s, 8, 6), i % 4 === 3 ? leaf : lam("ciFlower" + (i % 4), () => ({ color: cols[i % 4] })), at(x + Math.cos(a) * d, y + 0.38 * s + hh * (1 - d / (0.5 * s)), z + Math.sin(a) * d)); }
};

export const buildChurchIn = (b: Batch, root: THREE.Object3D) => {
  const [X, , Z] = CHURCH_IN, fl = new Batch();
  const NW = 5.5, AW = 9.5, ZI = Z - 8, ZE = Z + 18.5, BAY = 4.6, COLS = [0, 1, 2, 3, 4, 5].map((k) => ZI + 1.5 + k * BAY);
  const CR = 0.5, CH = 4.6, SPR = CH + 0.55 + 1.06, NWALL = 15, ROOF = 19.5, AIN = 10.2, AOUT = 7.4;
  // ---- the floor ----
  b.add(boxGeo(V(X - AW - 1, -0.3, ZI - 9), V(X + AW + 1, 0, ZE + 1), 4), lam("ciFlagsM", () => ({ map: flagsTex() })));
  // ---- the nave walls: arcade openings + clerestory windows cut through, columns, voussoirs, glass, sills, banners ----
  for (const s of [-1, 1]) {
    const x = X + s * NW, holes: [number, number, number, number][] = [];
    for (let k = 0; k + 1 < COLS.length; k++) holes.push([(COLS[k] + COLS[k + 1]) / 2, -0.25, BAY - 0.04, SPR + 0.25]); // a hole must stay inside the outline (y0 -0.3) or the triangulator drops it
    for (let k = 0; k + 1 < COLS.length; k++) holes.push([(COLS[k] + COLS[k + 1]) / 2, 10.6, 1.2, 1.9]);
    // one wall piece per bay, each with its own two holes (one outline with 10 holes left the windows shut to the sun)
    void holes;
    for (let k = 0; k + 1 < COLS.length; k++) { // the spandrel over each arch: its outline's bottom IS the arch, the window its only hole
      const z0 = COLS[k], z1 = COLS[k + 1], zc = (z0 + z1) / 2, sh = new THREE.Shape();
      sh.moveTo(z0, SPR); sh.absarc(zc, SPR, BAY / 2, Math.PI, 0, true); sh.lineTo(z1, NWALL); sh.lineTo(z0, NWALL); sh.closePath();
      const win = new THREE.Path(); win.moveTo(zc - 0.7, 9.1); win.lineTo(zc + 0.7, 9.1); win.lineTo(zc + 0.7, 11.5); win.absarc(zc, 11.5, 0.7, 0, Math.PI, false); win.lineTo(zc - 0.7, 9.1); sh.holes.push(win); // v6b: tall + low (a 1 m reveal shut out a steep sun)
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 16 }); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.6, uv.getY(i) / 3.6);
      b.add(g, M.ashlar(), new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x + 0.3, 0, 0)); } // the upper wall 0.6 thick
    holedWallZ(b, x, 1.0, ZI, COLS[0], -0.3, NWALL, []); holedWallZ(b, x, 1.0, COLS[COLS.length - 1], ZE, -0.3, NWALL, []);
    for (const z of COLS) column(b, x, 0, z, CR, CH);
    for (let k = 0; k + 1 < COLS.length; k++) { const zc = (COLS[k] + COLS[k + 1]) / 2;
      for (const side of [-1, 1]) archRing(b, x + side * s * 0.56, zc, SPR, BAY / 2 - 0.02, 0.12, 11); // both faces
      glassAt(root, new THREE.ShapeGeometry(archShape(1.4, 2.4), 10), k + (s > 0 ? 1 : 0), x + s * 0.28, 9.1, zc, -Math.PI / 2);
      b.add(boxGeo(V(-0.4, -0.12, -0.8), V(0.4, 0, 0.8), 0, true), M.carved(), at(x - s * 0.3, 9.1, zc));
      banner(b, x - s * 0.3, 13.9, COLS[k + 1], -s, k + (s > 0 ? 2 : 0), 1.6, 5.0);
    }
  }
  // the clerestory glass needs uvs over its arch shape (ShapeGeometry uvs are in metres)
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && GLASS.includes(m.material as THREE.MeshBasicMaterial) && m.geometry.type === "ShapeGeometry") { const uv = m.geometry.attributes.uv as THREE.BufferAttribute, pp = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 1.4 + 0.5, pp.getY(i) / 3.1); } });
  // ---- the aisles: outer walls with small windows, lean-to roofs on rafters, frescoes + banners ----
  for (const s of [-1, 1]) {
    const x = X + s * AW, holes: [number, number, number, number][] = [];
    for (let k = 0; k + 1 < COLS.length; k++) holes.push([(COLS[k] + COLS[k + 1]) / 2, 3.4, 0.9, 1.4]);
    holedWallZ(b, x + s * 0.5, 1.0, ZI - 1, ZE, -0.3, AOUT + 0.4, holes);
    for (let k = 0; k + 1 < COLS.length; k++) { const zc = (COLS[k] + COLS[k + 1]) / 2;
      glassAt(root, new THREE.PlaneGeometry(0.9, 1.85), k + 2, x + s * 0.55, 3.4 + 0.93, zc, -Math.PI / 2);
      if (k % 2 === 0) { b.add(boxGeo(V(-0.08, -0.9, -1.42), V(0.08, 0.9, 1.42)), M.woodDark(), at(x - s * 0.06, 6.0, zc + 1.2)); b.add(new THREE.PlaneGeometry(2.6, 1.6), lam("ciFrescoM" + (k % 3), () => ({ map: frescoTex(k % 3) })), at(x - s * 0.16, 6.0, zc + 1.2, -s * Math.PI / 2)); }
      else banner(b, x, 6.9, zc + 1.4, -s, k + 5, 0.9, 2.8); }
    const x0 = X + s * (AW + 0.5), x1 = X + s * (NW + 0.5), dy = AIN - AOUT, L = Math.hypot(x1 - x0, dy), pitch = Math.atan2(dy, Math.abs(x1 - x0));
    for (let z = ZI - 0.5; z < ZE; z += 1.15) stick(b, V(x0, AOUT, z), V(x1, AIN, z), 0.09, M.timber(), 6);
    void L; void pitch; const A = s > 0 ? V(x1, AIN, 0) : V(x0, AOUT, 0), Bp = s > 0 ? V(x0, AOUT, 0) : V(x1, AIN, 0); slab(b, A, Bp, ZI - 1, ZE, 0.08, M.deck(), 0.09);
  }
  // ---- the nave roof ----
  for (const z of COLS) {
    b.add(boxGeo(V(-NW - 0.6, -0.22, -0.18), V(NW + 0.6, 0.22, 0.18), 0, true), M.timber(), at(X, NWALL + 0.2, z)); // tie beam
    b.add(boxGeo(V(-0.16, 0, -0.16), V(0.16, ROOF - NWALL - 0.3, 0.16)), M.timber(), at(X, NWALL + 0.4, z)); // king post
    for (const s of [-1, 1]) { stick(b, V(X + s * (NW + 0.5), NWALL + 0.4, z), V(X, ROOF, z), 0.17, M.timber(), 6); // principal rafter
      stick(b, V(X, NWALL + 1.2, z), V(X + s * NW * 0.5, NWALL + 0.4 + (ROOF - NWALL) * 0.5, z), 0.1, M.timber(), 6); // strut
      for (const t of [-0.3, 0.3]) b.add(boxGeo(V(-0.14, -0.22, -0.06), V(0.14, 0.22, 0.06), 0, true), M.woodDark(), at(X + s * (NW - 0.4), NWALL - 0.25, z + t)); } // wall brackets
  }
  for (const s of [-1, 1]) for (const t of [0.3, 0.62]) b.add(boxGeo(V(-0.12, -0.14, ZI - 0.6), V(0.12, 0.14, ZE + 0.4), 0, true), M.timber(), at(X + s * (NW + 0.5) * (1 - t), NWALL + 0.4 + (ROOF - NWALL - 0.4) * t, 0)); // purlins
  b.add(boxGeo(V(-0.14, -0.18, ZI - 0.6), V(0.14, 0.18, ZE + 0.4), 0, true), M.timber(), at(X, ROOF, 0)); // ridge
  for (const s of [-1, 1]) { // the eave (outside the wall top) to the ridge; A is always the left (smaller x) end so "up" stays up
    const E = V(X + s * (NW + 0.9), NWALL + 0.4, 0), R = V(X, ROOF, 0), A = s < 0 ? E : R, Bq = s < 0 ? R : E;
    for (let z = ZI - 0.6; z < ZE + 0.4; z += 0.7) slab(b, A, Bq, z - 0.05, z + 0.05, 0.08, M.timber(), 0.2); // common rafters
    slab(b, A, Bq, ZI - 0.6, ZE + 0.4, 0.08, M.deck(), 0.28); }
  // ---- the end walls: the west wall with its door, the east wall with the triumphal arch; both gabled to the ridge ----
  const gable = (z: number, hole?: [number, number, number, number]) => { const sh = new THREE.Shape(); sh.moveTo(-AW - 1, -0.3); sh.lineTo(AW + 1, -0.3); sh.lineTo(AW + 1, AOUT + 0.4); sh.lineTo(NW + 1, AIN + 0.6); sh.lineTo(NW + 1, NWALL + 0.4); sh.lineTo(0, ROOF + 0.6); sh.lineTo(-NW - 1, NWALL + 0.4); sh.lineTo(-NW - 1, AIN + 0.6); sh.lineTo(-AW - 1, AOUT + 0.4); sh.closePath();
    if (hole) { const [xc, yb, w, hs] = hole, p = new THREE.Path(); p.moveTo(xc - w / 2, yb); p.lineTo(xc - w / 2, yb + hs); p.absarc(xc, yb + hs, w / 2, Math.PI, 0, true); p.lineTo(xc + w / 2, yb); p.closePath(); sh.holes.push(p); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false, curveSegments: 18 }); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.6, uv.getY(i) / 3.6);
    b.add(g, M.ashlar(), at(X, 0, z)); };
  gable(ZE); gable(ZI - 1.0, [0, -0.25, 8.0, 7.15]);
  b.add(boxGeo(V(-1.2, 0, -0.12), V(1.2, 3.4, 0.0)), lam("ciDoorOak", () => ({ color: "#6a4630" })), at(X, 0, ZE)); // the west door (3D planks + iron straps)
  for (let k = -3; k <= 3; k++) b.add(boxGeo(V(-0.012, 0, -0.16), V(0.012, 3.4, -0.12)), M.woodDark(), at(X + k * 0.34, 0, ZE));
  for (const y of [0.8, 2.4]) b.add(boxGeo(V(-1.2, -0.06, -0.18), V(1.2, 0.06, -0.12)), M.iron(), at(X, y, ZE));
  { const s = new THREE.Shape(); s.moveTo(-1.6, 0); s.lineTo(-1.6, 3.4); s.absarc(0, 3.4, 1.6, Math.PI, 0, true); s.lineTo(1.6, 0); s.lineTo(1.2, 0); s.lineTo(1.2, 3.4); s.absarc(0, 3.4, 1.2, 0, Math.PI, false); s.lineTo(-1.2, 0); s.closePath();
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 14 }), M.carved(), at(X, 0, ZE - 0.3)); } // its stepped frame
  // the triumphal arch: voussoirs on the nave face, frescoes in frames, a round window, engaged columns
  for (let k = 0; k < 17; k++) { const a0 = Math.PI - (Math.PI * k) / 17, a1 = Math.PI - (Math.PI * (k + 1)) / 17, R0 = 4.0, R1 = 4.6, s = new THREE.Shape(); s.moveTo(Math.cos(a0) * R0, Math.sin(a0) * R0); s.lineTo(Math.cos(a0) * R1, Math.sin(a0) * R1); s.lineTo(Math.cos(a1) * R1, Math.sin(a1) * R1); s.lineTo(Math.cos(a1) * R0, Math.sin(a1) * R0); s.closePath();
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false }), k % 2 ? M.carved() : M.vouss(), at(X, 6.9, ZI - 0.02)); }
  for (const s of [-1, 1]) { b.add(boxGeo(V(-1.7, -1.2, -0.04), V(1.7, 1.2, 0.04)), M.woodDark(), at(X + s * 4.3, 12.6, ZI + 0.02)); b.add(new THREE.PlaneGeometry(3.2, 2.2), lam("ciFrescoArch" + (s > 0 ? 1 : 2), () => ({ map: frescoTex(s > 0 ? 1 : 2) })), at(X + s * 4.3, 12.6, ZI + 0.08)); }
  { const rw = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), glassM(1)); rw.position.set(X, 12.9, ZI + 0.03); root.add(rw); b.add(new THREE.TorusGeometry(0.92, 0.12, 8, 28), M.carved(), at(X, 12.9, ZI + 0.04)); }
  for (const s of [-1, 1]) column(b, X + s * 4.3, 0, ZI - 0.3, 0.45, 4.8);
  // ---- the apse ----
  { const AR = 4.0, az = ZI - 1.0, AH = 6.9;
    const ac = new THREE.CylinderGeometry(AR + 0.5, AR + 0.5, AH + 0.3, 28, 1, true, Math.PI / 2, Math.PI).translate(0, (AH + 0.3) / 2 - 0.3, 0); ac.scale(-1, 1, 1);
    { const uv = ac.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (Math.PI * AR) / 3.6, uv.getY(i) * AH / 3.6); }
    b.add(ac, lam("ciApseWallM", () => ({ map: ashlar(), side: THREE.DoubleSide })), at(X, 0, az));
    const hd = new THREE.SphereGeometry(AR + 0.5, 28, 12, Math.PI, Math.PI, 0, Math.PI / 2); hd.scale(-1, 1, 1); // phi PI..2PI = the -z half
    b.add(hd, lam("ciApseDome", () => ({ map: apseTex(), side: THREE.DoubleSide })), at(X, AH, az));
    for (let k = 0; k <= 6; k++) { const a = Math.PI + (k / 6) * Math.PI, cx = X - Math.cos(a) * AR, cz = az + Math.sin(a) * AR; // the blind arcade
      b.add(boxGeo(V(-0.22, 0, -0.22), V(0.22, 1.2, 0.22)), M.ashlar(), at(cx, 0, cz)); b.add(new THREE.CylinderGeometry(0.13, 0.15, 3.2, 12).translate(0, 2.8, 0), M.carved(), at(cx, 0, cz)); b.add(boxGeo(V(-0.24, 0, -0.24), V(0.24, 0.22, 0.24)), M.carved(), at(cx, 4.4, cz));
      if (k < 6) { const a2 = Math.PI + ((k + 0.5) / 6) * Math.PI, wx = X - Math.cos(a2) * (AR + 0.42), wz = az + Math.sin(a2) * (AR + 0.42); const gm = glassAt(root, new THREE.PlaneGeometry(0.75, 2.2), k, wx, 3.0, wz, 0); gm.lookAt(X, 3.0, az);
        b.add(new THREE.TorusGeometry(0.72, 0.1, 6, 16, Math.PI), M.carved(), new THREE.Matrix4().lookAt(V(X, 4.62, az), V(wx, 4.62, wz), V(0, 1, 0)).setPosition(X - Math.cos(a2) * (AR + 0.05), 4.62, az + Math.sin(a2) * (AR + 0.05))); } }
    b.add(new THREE.TorusGeometry(AR + 0.45, 0.14, 8, 40, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI), M.carved(), at(X, AH, az)); // the dome cornice
    // the sanctuary
    for (let k = 0; k < 3; k++) b.add(boxGeo(V(-4.2 + k * 0.3, k * 0.18, -5.5), V(4.2 - k * 0.3, (k + 1) * 0.18, 0.9 - k * 0.42), 1.2), M.ashlar(), at(X, 0, ZI));
    const ay = 0.54, azz = ZI - 2.4;
    b.add(boxGeo(V(-1.25, 0, -0.55), V(1.25, 1.05, 0.55), 1.2), M.ashlar(), at(X, ay, azz));
    b.add(boxGeo(V(-1.32, 1.05, -0.62), V(1.32, 1.12, 0.62)), M.cloth(), at(X, ay, azz));
    b.add(new THREE.PlaneGeometry(2.4, 0.95), lam("ciFrontalM", () => ({ map: frontalTex() })), at(X, ay + 0.55, azz + 0.56));
    for (const s of [-1, 1]) for (const dx of [0.5, 0.95]) { b.add(new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.05, 0.05], [0.03, 0.3], [0.08, 0.34], [0, 0.34]].map(([a, c]) => new THREE.Vector2(a, c)), 10), M.gold(), at(X + s * dx, ay + 1.12, azz)); candle(b, fl, X + s * dx, ay + 1.46, azz, 0.32, 0.035); }
    b.add(boxGeo(V(-0.05, 0, -0.05), V(0.05, 0.9, 0.05)), M.gold(), at(X, ay + 1.12, azz)); b.add(boxGeo(V(-0.32, 0.55, -0.05), V(0.32, 0.65, 0.05)), M.gold(), at(X, ay + 1.12, azz));
    { const g = new THREE.PlaneGeometry(6.4, 3.4, 40, 1).translate(0, -1.7, 0), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.16 * Math.sin(p.getX(i) * 6)); g.computeVertexNormals();
      b.add(g, lam("ciDrapeM", () => ({ map: rep(drapeTex(), 2, 1), side: THREE.DoubleSide })), at(X, 4.1, ZI - 4.0)); b.add(new THREE.CylinderGeometry(0.04, 0.04, 6.8, 8).rotateZ(Math.PI / 2), M.gold(), at(X, 4.12, ZI - 4.0)); }
    for (const [dx, dz, sc] of [[-1.9, -2.4, 1.1], [1.9, -2.4, 1.1], [-3.4, 0.4, 1.3], [3.4, 0.4, 1.3]] as const) flowers(b, X + dx, dz > 0 ? 0.36 : ay, ZI + dz, sc, Math.round(dx * 10 + 50));
    for (const s of [-1, 1]) { const x = X + s * 2.9, z = ZI - 0.2; b.add(new THREE.CylinderGeometry(0.04, 0.07, 1.6, 8).translate(0, 0.8, 0), M.iron(), at(x, 0.54, z)); b.add(new THREE.CylinderGeometry(0.28, 0.12, 0.08, 12), M.iron(), at(x, 2.16, z)); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; candle(b, fl, x + Math.cos(a) * 0.18, 2.2, z + Math.sin(a) * 0.18, 0.26, 0.025); } lamp(root, x, 2.7, z, 0.6, 4.5); }
    lamp(root, X, ay + 2.0, azz, 0.8, 6);
  }
  // ---- the chandelier ----
  { const z = COLS[2], y = 7.4, R = 1.2;
    b.add(new THREE.TorusGeometry(R, 0.06, 6, 36).rotateX(Math.PI / 2), M.iron(), at(X, y, z)); b.add(new THREE.TorusGeometry(R * 0.6, 0.04, 6, 28).rotateX(Math.PI / 2), M.iron(), at(X, y - 0.18, z));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; stick(b, V(X + Math.cos(a) * R, y, z + Math.sin(a) * R), V(X, y + 1.6, z), 0.012, M.iron(), 4); }
    stick(b, V(X, y + 1.6, z), V(X, NWALL, z), 0.022, M.iron(), 4);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, cx = X + Math.cos(a) * R, cz = z + Math.sin(a) * R; b.add(new THREE.CylinderGeometry(0.06, 0.04, 0.06, 8), M.iron(), at(cx, y + 0.03, cz)); candle(b, fl, cx, y + 0.06, cz, 0.28, 0.03); }
    lamp(root, X, y + 0.2, z, 0.9, 9);
  }
  // ---- benches either side of the aisle (plank seats on trestles; the ref has no backs) ----
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const z = ZE - 4.6 - k * 2.0, x = X + s * 2.85;
    b.add(boxGeo(V(-1.75, 0.46, -0.2), V(1.75, 0.54, 0.2)), M.wood(), at(x, 0, z)); for (const dx of [-1.45, 1.45]) b.add(boxGeo(V(-0.06, 0, -0.18), V(0.06, 0.46, 0.18)), M.woodDark(), at(x + dx, 0, z)); }
  // ---- candle stands by the columns, a lectern, a font by the door ----
  for (const s of [-1, 1]) for (const k of [1, 3]) { const x = X + s * (NW - 1.1), z = (COLS[k] + COLS[k + 1]) / 2; b.add(new THREE.CylinderGeometry(0.03, 0.06, 1.5, 8).translate(0, 0.75, 0), M.iron(), at(x, 0, z)); candle(b, fl, x, 1.5, z, 0.3, 0.035); }
  { const x = X - 2.2, z = ZI + 1.6, tilt = new THREE.Matrix4().makeRotationX(0.35); b.add(new THREE.CylinderGeometry(0.08, 0.14, 1.1, 8).translate(0, 0.55, 0), M.woodDark(), at(x, 0, z)); b.add(boxGeo(V(-0.36, 0, -0.28), V(0.36, 0.08, 0.28)), M.woodDark(), at(x, 1.1, z).multiply(tilt)); b.add(boxGeo(V(-0.3, 0.08, -0.22), V(0.3, 0.16, 0.22)), lam("ciBook", () => ({ color: "#8a2632" })), at(x, 1.1, z).multiply(tilt)); }
  { const x = X + 3.2, z = ZE - 2.0; b.add(new THREE.CylinderGeometry(0.6, 0.45, 0.9, 16).translate(0, 0.45, 0), M.ashlar(), at(x, 0, z)); b.add(new THREE.TorusGeometry(0.6, 0.08, 6, 20).rotateX(Math.PI / 2), M.carved(), at(x, 0.9, z)); b.add(new THREE.CircleGeometry(0.52, 20).rotateX(-Math.PI / 2), lam("ciWater", () => ({ color: "#3f7a9a" })), at(x, 0.86, z)); }
  fl.build(root, false);
};
