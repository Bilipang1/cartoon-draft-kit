// Harald v7 3D prop kit (2026-11-06, user on v6: "some elements are not built, especially the props").
// Built from the user's prop sheets (out/harald/refs: weapons, siege debris, Byzantine religious items, brass + horn,
// banners, coins, the iron bar; contact sheet out/harald/study/PROPS_REFS.jpg). Every prop is real geometry (no painted
// cards): each function takes a Batch and a placement matrix m (local y up, the prop's front = +z) and adds its meshes.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, rng } from "./paint";

const TAU = Math.PI * 2;
const Tm = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const Rx = (a: number) => new THREE.Matrix4().makeRotationX(a), Rz = (a: number) => new THREE.Matrix4().makeRotationZ(a);
export const mm = (m: THREE.Matrix4, ...k: THREE.Matrix4[]) => k.reduce((a, c) => a.multiply(c), m.clone());
export const place = (x: number, y: number, z: number, e = new THREE.Euler(), s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(e), V(s, s, s));
const lathe = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0005), y)), seg);
/** a tube swept along a curve with a varying radius (the war horn, straps, shield rims) */
const sweep = (path: THREE.Curve<THREE.Vector3>, rad: (u: number) => number, n = 40, m = 12, closed = false, u0 = 0, u1 = 1) => {
  const fr = path.computeFrenetFrames(n, closed), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n, P = path.getPointAt(u), k = Math.round(u * n) % (closed ? n : n + 1), N = fr.normals[k], B = fr.binormals[k], r = rad(u);
    for (let j = 0; j <= m; j++) { const a = (j / m) * TAU, c = Math.cos(a), s = Math.sin(a); pos.push(P.x + (N.x * c + B.x * s) * r, P.y + (N.y * c + B.y * s) * r, P.z + (N.z * c + B.z * s) * r); uv.push(u, j / m); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } // outward winding (v7: the horn was culled from outside)
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const ext = (s: THREE.Shape, depth: number, bevel = 0.004) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -depth / 2);
const shp = (pts: [number, number][]) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const stk = (b: Batch, m: THREE.Matrix4, a: THREE.Vector3, c: THREE.Vector3, r: number, mat: THREE.Material, sides = 6) => {
  const d = c.clone().sub(a), L = d.length();
  b.add(new THREE.CylinderGeometry(r, r, L, sides).translate(0, L / 2, 0), mat, mm(m, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))));
};

// ---------------- materials (gold + brass are METALS in build.ts: a soft sun highlight) ----------------
export const PM = {
  gold: () => lam("propGold", () => ({ color: "#dcaa3c" })),
  brass: () => lam("propBrass", () => ({ color: "#c99840" })),
  steel: () => lam("propSteel", () => ({ color: "#c3cbd6" })),
  iron: () => lam("propIron", () => ({ color: "#4c4954" })),
  haft: () => lam("propHaft", () => ({ color: "#8c5f3a" })),
  dark: () => lam("propDarkWood", () => ({ color: "#5c3f2c" })),
  leather: () => lam("propLeather", () => ({ color: "#5a3826" })),
  wax: () => lam("propWax", () => ({ color: "#f4ecd8" })),
  red: () => lam("propRed", () => ({ color: "#a8283a" })),
  shieldBack: () => lam("propShieldBack", () => ({ color: "#8a6444" })),
  void: () => lam("propVoid", () => ({ color: "#2a2228" })),
  rope: () => lam("propRope", () => ({ color: "#b09a72" })),
};

// ---------------- painted faces ----------------
const planks = (g: CanvasRenderingContext2D, W: number, H: number, n: number, a = 0.3) => { g.strokeStyle = `rgba(50,30,20,${a})`; g.lineWidth = 2; for (let k = 1; k < n; k++) { g.beginPath(); g.moveTo((k * W) / n, 0); g.lineTo((k * W) / n, H); g.stroke(); } };
const swirl = (g: CanvasRenderingContext2D, c: string, n: number, R: number) => {
  g.fillStyle = c;
  for (let q = 0; q < n; q++) {
    const a0 = (q / n) * TAU; g.beginPath(); g.moveTo(128, 128);
    for (let t = 0; t <= 1.001; t += 0.05) { const a = a0 + t * 1.9, r = R * t; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
    for (let t = 1; t >= 0; t -= 0.05) { const a = a0 + 0.75 + t * 1.6, r = R * t; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
    g.closePath(); g.fill();
  }
};
/** round shield faces (the user's sheet): 0 red/white whirl, 1 planks with iron cross straps, 2 blue/yellow whirl,
 *  3 blue with a gold Byzantine cross, 4 green/white whirl, 5 a hacked plain-plank shield for the debris */
const shieldFace = (k: number) => ctex("propShield" + k, 256, 256, (g, r) => {
  const bg = ["#efe6d2", "#8a6040", "#e0b23e", "#2f5c9a", "#eee6d4", "#7c5a3e"][k], fg = ["#b8323a", "#4c4954", "#2f5c9a", "#e0b23e", "#3f7a4a", ""][k];
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  if (k === 0 || k === 2 || k === 4) swirl(g, fg, k === 4 ? 3 : 4, 124);
  if (k === 1) { g.fillStyle = fg; g.fillRect(116, 0, 24, 256); g.fillRect(0, 116, 256, 24); g.fillStyle = "#8a8894"; for (let i = 8; i < 256; i += 26) for (const [x, y] of [[128, i], [i, 128]]) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } }
  if (k === 3) {
    g.fillStyle = fg;
    for (const a of [0, 1, 2, 3]) { g.save(); g.translate(128, 128); g.rotate((a * TAU) / 4); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-14, -100); g.lineTo(14, -100); g.lineTo(10, 0); g.fill(); g.beginPath(); g.arc(0, -92, 18, 0, TAU); g.fill(); g.restore(); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; g.beginPath(); g.arc(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114, 4, 0, TAU); g.fill(); }
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,250,240,.05)" : "rgba(40,24,16,.07)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 10, 1 + r() * 2); } // grain + wear
  planks(g, 256, 256, 7, k === 5 || k === 1 ? 0.5 : 0.18);
  if (k === 5) { g.strokeStyle = "rgba(30,18,12,.7)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = 40 + r() * 170, y = 40 + r() * 170, a = r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); g.stroke(); } }
});
/** kite shields: 0 red/yellow halves with a gold cross, 1 iron-strapped planks, 2 green/white whirl */
const kiteFace = (k: number) => ctex("propKite" + k, 128, 256, (g) => {
  if (k === 0) { g.fillStyle = "#b8323a"; g.fillRect(0, 0, 64, 256); g.fillStyle = "#e2b23e"; g.fillRect(64, 0, 64, 256); g.fillStyle = "#f4dc8a"; g.fillRect(54, 50, 20, 140); g.fillRect(24, 96, 80, 20); }
  if (k === 1) { g.fillStyle = "#86603e"; g.fillRect(0, 0, 128, 256); planks(g, 128, 256, 5, 0.5); g.fillStyle = "#4c4954"; for (const y of [60, 130, 200]) g.fillRect(0, y, 128, 12); }
  if (k === 2) { g.fillStyle = "#eee6d4"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#3f7a4a"; g.beginPath(); g.moveTo(64, 0); g.bezierCurveTo(150, 80, -20, 160, 64, 256); g.lineTo(128, 256); g.lineTo(128, 0); g.fill(); }
});
const trumpetCloth = () => ctex("propTrumpetCloth", 128, 192, (g) => {
  g.fillStyle = "#a8283a"; g.fillRect(0, 0, 128, 160); g.strokeStyle = "#e2b14a"; g.lineWidth = 5; g.strokeRect(8, 6, 112, 146);
  g.fillStyle = "#e2b14a"; g.beginPath(); g.moveTo(64, 30); g.quadraticCurveTo(92, 72, 64, 122); g.quadraticCurveTo(36, 72, 64, 30); g.fill(); g.fillRect(38, 70, 52, 8);
  for (let x = 2; x < 128; x += 8) { g.fillStyle = "#d4a040"; g.fillRect(x, 160, 5, 30); } // the fringe (transparent between)
});
export const hornTex = () => ctex("propHorn", 256, 32, (g) => { // unused since v7 r3 (see warHorn)
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "#3a2c24"); gr.addColorStop(0.3, "#8a6a4c"); gr.addColorStop(0.7, "#d8c8a4"); gr.addColorStop(1, "#ebe0c6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 32);
  for (let x = 6; x < 256; x += 9) { g.fillStyle = "rgba(60,40,30,.18)"; g.fillRect(x, 0, 2, 32); }
});
const iconFace = (k: number) => ctex("propIcon" + k, 128, 168, (g) => {
  g.fillStyle = "#6e3e26"; g.fillRect(0, 0, 128, 168); g.fillStyle = "#d9a83e"; g.fillRect(8, 8, 112, 152);
  const robe = k ? "#2f5c9a" : "#a8283a", cloak = k ? "#a8283a" : "#2f5c9a";
  g.fillStyle = "#f0c860"; g.beginPath(); g.arc(64, 58, 30, 0, TAU); g.fill(); g.strokeStyle = "#a87a26"; g.lineWidth = 2; g.stroke(); // the halo
  g.fillStyle = cloak; g.beginPath(); g.moveTo(20, 160); g.quadraticCurveTo(24, 92, 64, 86); g.quadraticCurveTo(104, 92, 108, 160); g.fill();
  g.fillStyle = robe; g.beginPath(); g.moveTo(44, 160); g.quadraticCurveTo(48, 104, 64, 98); g.quadraticCurveTo(80, 104, 84, 160); g.fill();
  g.fillStyle = k ? "#4a2a22" : "#5a3424"; g.beginPath(); g.ellipse(64, 60, 17, 22, 0, 0, TAU); g.fill(); // hair / veil
  g.fillStyle = "#e8c8a0"; g.beginPath(); g.ellipse(64, 63, 12, 16, 0, 0, TAU); g.fill();
  g.fillStyle = "#3a2420"; g.fillRect(58, 60, 3, 2); g.fillRect(67, 60, 3, 2); g.fillRect(61, 71, 6, 1.5);
  if (!k) { g.fillStyle = "#e8dcb8"; g.fillRect(70, 112, 22, 28); g.fillStyle = "#a8283a"; g.fillRect(79, 116, 4, 20); g.fillRect(74, 122, 14, 4); } // the gospel in his hand
  g.fillStyle = "#a8283a"; g.font = "bold 13px serif"; g.fillText(k ? "MP" : "IC", 16, 28); g.fillText(k ? "ΘΥ" : "XC", 92, 28);
});
const gospelCover = () => ctex("propGospel", 128, 160, (g) => {
  g.fillStyle = "#9a2232"; g.fillRect(0, 0, 128, 160); g.strokeStyle = "#e2b14a"; g.lineWidth = 9; g.strokeRect(10, 10, 108, 140);
  g.fillStyle = "#e2b14a"; g.fillRect(56, 34, 16, 92); g.fillRect(30, 62, 68, 16);
  for (const [x, y, c] of [[64, 70, "#2f6ab0"], [18, 18, "#3f8a5a"], [110, 18, "#2f6ab0"], [18, 142, "#2f6ab0"], [110, 142, "#3f8a5a"]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
});
const pageEdge = () => ctex("propPages", 64, 32, (g) => { g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 64, 32); g.fillStyle = "rgba(120,96,60,.35)"; for (let y = 2; y < 32; y += 3) g.fillRect(0, y, 64, 1); });
const relWall = () => ctex("propRelWall", 256, 128, (g) => {
  g.fillStyle = "#d9a83e"; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 4; k++) {
    const x = 18 + k * 60;
    g.fillStyle = "#5a2a1c"; g.beginPath(); g.moveTo(x, 110); g.lineTo(x, 50); g.arc(x + 20, 50, 20, Math.PI, 0); g.lineTo(x + 40, 110); g.fill();
    g.fillStyle = k % 2 ? "#2f5c9a" : "#a8283a"; g.beginPath(); g.moveTo(x + 6, 104); g.lineTo(x + 6, 52); g.arc(x + 20, 52, 14, Math.PI, 0); g.lineTo(x + 34, 104); g.fill();
    g.fillStyle = "#f0c860"; g.fillRect(x + 17, 60, 6, 34); g.fillRect(x + 11, 70, 18, 5);
  }
  g.fillStyle = "#b8862a"; g.fillRect(0, 0, 256, 10); g.fillRect(0, 118, 256, 10);
  for (let x = 6; x < 256; x += 14) { g.fillStyle = "#f4d888"; g.beginPath(); g.arc(x, 5, 3, 0, TAU); g.fill(); g.beginPath(); g.arc(x, 123, 3, 0, TAU); g.fill(); }
});
const lidDots = () => ctex("propCenserLid", 128, 64, (g) => { g.fillStyle = "#c99840"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#3a2820"; for (let y = 10; y < 60; y += 14) for (let x = (y % 28) / 2; x < 128; x += 14) { g.beginPath(); g.ellipse(x, y, 3, 4.5, 0, 0, TAU); g.fill(); } });
const coinFace = () => ctex("propCoinFace", 128, 128, (g) => {
  g.fillStyle = "#e2b246"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#a87a26"; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.stroke();
  g.fillStyle = "#b8862e"; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; g.fillRect(64 + Math.cos(a) * 46 - 2, 64 + Math.sin(a) * 46 - 3, 4, 6); }
  g.beginPath(); g.ellipse(64, 72, 18, 22, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(64, 46, 12, 0, TAU); g.fill(); g.fillRect(60, 24, 8, 12); // the emperor's bust + crown cross
  g.fillStyle = "#f6d888"; g.beginPath(); g.arc(48, 48, 14, 0, TAU); g.fill();
});
const barkTex = () => ctex("propBark", 256, 256, (g, r) => { // v7b verifier: the dark charred log read as a cannon barrel -> warm bark, grain, rings
  g.fillStyle = "#7a4a2a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.55 ? "rgba(40,22,14,.5)" : "rgba(176,128,84,.35)"; g.fillRect(r() * 256, 0, 1.5 + r() * 3, 256); } // long grain along the log (u runs round, v along)
  g.strokeStyle = "rgba(34,20,16,.85)"; g.lineWidth = 3; for (let k = 0; k < 7; k++) { const y = 18 + k * 36 + r() * 10; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + k) * 3); g.stroke(); } // bark rings
  for (let i = 0; i < 9; i++) { const x = r() * 256, y = r() * 256; g.fillStyle = "#3a2418"; g.beginPath(); g.ellipse(x, y, 7 + r() * 5, 10 + r() * 6, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(196,150,100,.6)"; g.lineWidth = 2; g.stroke(); } // knots
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(30,22,24,.55)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 14 + r() * 20, 6 + r() * 10, 0, 0, TAU); g.fill(); } // a little scorch
});

// ---------------- weapons ----------------
/** a round Viking shield (the sheet): domed painted planks, a rim, a hemispherical steel boss; dent > 0 hacks it (debris) */
export const roundShield = (b: Batch, m: THREE.Matrix4, k: number, R = 0.45, dent = 0) => {
  const face = new THREE.RingGeometry(0.001, R * 0.97, 40, 6), p = face.attributes.position as THREE.BufferAttribute, rr = rng(k * 31 + Math.round(dent * 100) + 3);
  const bumps = [0, 1, 2].map(() => [rr() * TAU, 0.3 + rr() * 0.6, 0.04 + rr() * 0.05]);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y) / R;
    let z = 0.055 * (1 - d * d);
    if (dent) for (const [a, rd, depth] of bumps) z -= dent * depth * Math.exp(-((x / R - Math.cos(a) * rd) ** 2 + (y / R - Math.sin(a) * rd) ** 2) * 40);
    p.setZ(i, z);
  }
  face.computeVertexNormals();
  b.add(face, lam("propShieldM" + k, () => ({ map: shieldFace(k) })), m);
  b.add(new THREE.CircleGeometry(R * 0.97, 40).rotateY(Math.PI).translate(0, 0, -0.012), PM.shieldBack(), m);
  b.add(new THREE.CylinderGeometry(R * 0.97, R * 0.97, 0.024, 40, 1, true).rotateX(Math.PI / 2), PM.shieldBack(), m);
  b.add(new THREE.TorusGeometry(R * 0.97, 0.02, 6, 40), k === 1 || k === 5 ? PM.iron() : PM.leather(), m);
  b.add(new THREE.SphereGeometry(0.095, 14, 7, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, dent ? 0.6 : 1), PM.steel(), mm(m, Tm(0, 0, 0.05)));
  b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.012, 20).rotateX(Math.PI / 2), PM.iron(), mm(m, Tm(0, 0, 0.05)));
  stk(b, m, V(-0.12, 0, -0.03), V(0.12, 0, -0.03), 0.015, PM.dark()); // the hand grip behind
};
/** a kite shield (sheet: Norman / Byzantine), curved round the body, an iron rim */
export const kiteShield = (b: Batch, m: THREE.Matrix4, k: number, H = 1.1) => {
  const w = 0.31 * H / 1.1, top = 0.5 * H, bot = -0.5 * H, s = new THREE.Shape();
  s.moveTo(0, bot); s.bezierCurveTo(w * 0.7, bot + 0.25 * H, w, 0.1 * H, w, 0.3 * H); s.quadraticCurveTo(w, top, 0, top); s.quadraticCurveTo(-w, top, -w, 0.3 * H); s.bezierCurveTo(-w, 0.1 * H, -w * 0.7, bot + 0.25 * H, 0, bot);
  const bend = (g: THREE.BufferGeometry, dz: number) => {
    const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x / (2 * w) + 0.5, (y - bot) / H); p.setZ(i, -1.6 * x * x + dz); }
    g.computeVertexNormals(); return g;
  };
  b.add(bend(new THREE.ShapeGeometry(s, 16), 0.012), lam("propKiteM" + k, () => ({ map: kiteFace(k) })), m);
  const back = bend(new THREE.ShapeGeometry(s, 16), -0.012), idx = back.index!; // flip the back face's winding so it faces -z
  for (let i = 0; i < idx.count; i += 3) { const t = idx.getX(i); idx.setX(i, idx.getX(i + 1)); idx.setX(i + 1, t); }
  back.computeVertexNormals(); b.add(back, PM.shieldBack(), m);
  const pts = s.getSpacedPoints(60).slice(0, 60).map((q) => V(q.x, q.y, -1.6 * q.x * q.x));
  b.add(sweep(new THREE.CatmullRomCurve3(pts, true), () => 0.018, 80, 6, true), PM.iron(), m);
  b.add(new THREE.SphereGeometry(0.06, 12, 6, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), PM.steel(), mm(m, Tm(0, 0.12 * H, 0.012)));
};
/** a two-handed Dane axe: a long ash haft with leather bands, a broad bearded head; y 0 = the butt, the blade faces +x */
export const daneAxe = (b: Batch, m: THREE.Matrix4, L = 1.55) => {
  b.add(new THREE.CylinderGeometry(0.02, 0.024, L, 8).translate(0, L / 2, 0), PM.haft(), m);
  for (const y of [0.08, 0.35, 0.55]) b.add(new THREE.CylinderGeometry(0.027, 0.027, 0.07, 8).translate(0, y, 0), PM.leather(), m);
  const head = shp([[0.0, 0.06], [0.07, 0.05], [0.16, 0.13], [0.21, 0.15], [0.245, 0.06], [0.25, -0.04], [0.22, -0.15], [0.18, -0.2], [0.12, -0.12], [0.06, -0.05], [0.0, -0.06]]);
  b.add(ext(head, 0.012, 0.003), PM.steel(), mm(m, Tm(0.02, L - 0.12, 0)));
  b.add(new THREE.CylinderGeometry(0.032, 0.034, 0.16, 8).translate(0, L - 0.12, 0), PM.iron(), m);
};
/** an arming sword (sheet): fullered blade, cross, leather grip, a lobed pommel; y 0 = the pommel */
export const sword = (b: Batch, m: THREE.Matrix4, L = 0.95, gold = false) => {
  const bl = L - 0.2;
  b.add(ext(shp([[-0.028, 0], [0.028, 0], [0.024, bl - 0.12], [0, bl], [-0.024, bl - 0.12]]), 0.007, 0.002), PM.steel(), mm(m, Tm(0, 0.2, 0)));
  for (const z of [-0.0066, 0.0066]) b.add(boxGeo(V(-0.006, 0.22, z - 0.0008), V(0.006, 0.2 + bl * 0.7, z + 0.0008)), PM.iron(), m); // the fuller
  b.add(boxGeo(V(-0.11, 0.18, -0.016), V(0.11, 0.205, 0.016)), gold ? PM.gold() : PM.iron(), m);
  b.add(new THREE.CylinderGeometry(0.016, 0.018, 0.13, 8).translate(0, 0.11, 0), PM.leather(), m);
  b.add(new THREE.SphereGeometry(0.035, 10, 8).scale(1.3, 0.8, 0.7).translate(0, 0.03, 0), gold ? PM.gold() : PM.iron(), m);
};
/** an iron spear (sheet): a leaf blade, a socket, an ash shaft, a butt spike; y 0 = the butt */
export const spear = (b: Batch, m: THREE.Matrix4, L = 2.4) => {
  b.add(new THREE.CylinderGeometry(0.019, 0.022, L - 0.3, 7).translate(0, (L - 0.3) / 2, 0), PM.haft(), m);
  b.add(new THREE.ConeGeometry(0.02, 0.1, 6).rotateX(Math.PI).translate(0, -0.02, 0), PM.iron(), m);
  b.add(lathe([[0.0, 0], [0.024, 0.02], [0.03, 0.12], [0.05, 0.2], [0.045, 0.3], [0.0, 0.42]], 8).scale(1, 1, 0.3).translate(0, L - 0.36, 0), PM.steel(), m);
  b.add(new THREE.CylinderGeometry(0.018, 0.026, 0.12, 8).translate(0, L - 0.36, 0), PM.iron(), m);
};

// ---------------- horns ----------------
/** a long straight Byzantine trumpet with a hanging red-and-gold banner (sheet); along +x, the mouthpiece at x 0 */
export const byzTrumpet = (b: Batch, m: THREE.Matrix4, L = 1.25) => {
  const pr: [number, number][] = [[0.0, 0.004], [0.016, 0], [0.019, 0.02], [0.011, 0.04]];
  for (let y = 0.08; y < L - 0.3; y += 0.1) pr.push([0.011, y]);
  for (let k = 0; k <= 10; k++) { const t = k / 10; pr.push([0.011 + 0.1 * t ** 3, L - 0.3 + 0.3 * t]); }
  pr.push([0.104, L + 0.004]);
  for (let k = 10; k >= 0; k--) { const t = k / 10; pr.push([0.003 + 0.094 * t ** 3, L - 0.29 + 0.29 * t]); } // back down the bore
  b.add(lathe(pr, 18).rotateZ(-Math.PI / 2), PM.brass(), m);
  for (const x of [0.22, 0.6, 0.86]) b.add(new THREE.SphereGeometry(0.022, 10, 8).scale(1.4, 1, 1), PM.brass(), mm(m, Tm(x, 0, 0)));
  const cl = new THREE.PlaneGeometry(0.32, 0.48, 6, 1), cp = cl.attributes.position as THREE.BufferAttribute; for (let i = 0; i < cp.count; i++) cp.setZ(i, 0.015 * Math.sin(cp.getX(i) * 20)); cl.computeVertexNormals();
  b.add(cl, lam("propTrumpetClothM", () => ({ map: trumpetCloth(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), mm(m, Tm(0.42, -0.25, 0)));
  for (const x of [0.28, 0.56]) b.add(new THREE.ConeGeometry(0.018, 0.07, 8).translate(0, -0.06, 0), PM.red(), mm(m, Tm(x - 0.02, -0.46, 0.01))); // tassels
};
/** a Norse war horn: a curved cattle horn with iron bands, a mouthpiece and a leather strap (sheet); tip at the origin */
export const warHorn = (b: Batch, m: THREE.Matrix4, s = 1) => {
  const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.12 * s, 0.1 * s, 0), V(0.3 * s, 0.13 * s, 0), V(0.47 * s, 0.05 * s, 0), V(0.56 * s, -0.1 * s, 0)]);
  const rad = (u: number) => (0.012 + 0.075 * u ** 1.7) * s;
  // shortcut: three solid horn colours (a canvas map on this swept mesh rendered invisible, cause not found)
  for (const [a0, a1, col] of [[0, 0.3, "#4a3428"], [0.29, 0.62, "#a8865e"], [0.61, 1, "#e8dcbc"]] as const) b.add(sweep(c, rad, 20, 14, false, a0, a1), lam("propHornC" + col, () => ({ color: col })), m);
  const onC = (u: number) => new THREE.Matrix4().compose(c.getPointAt(u), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.getTangentAt(u)), V(1, 1, 1));
  for (const u of [0.12, 0.985]) b.add(new THREE.CylinderGeometry(rad(u) + 0.006, rad(u) + 0.006, 0.035 * s, 16, 1, true), PM.iron(), mm(m, onC(u)));
  b.add(new THREE.CircleGeometry(rad(0.97), 16).rotateX(-Math.PI / 2), PM.void(), mm(m, onC(0.97))); // the dark bore at the mouth
  b.add(new THREE.ConeGeometry(0.014 * s, 0.05 * s, 8).rotateZ(Math.PI / 2), PM.iron(), mm(m, Tm(-0.015 * s, -0.01 * s, 0)));
  const a = c.getPointAt(0.12), e = c.getPointAt(0.95);
  b.add(sweep(new THREE.QuadraticBezierCurve3(a, V((a.x + e.x) / 2, 0.34 * s, 0.02), e), () => 0.006 * s, 20, 4), PM.leather(), m);
};

// ---------------- the clergy's kit ----------------
/** a gilded processional cross on a tall staff (sheet): budded (bottony) arms, a red-enamel centre boss, a knop below */
export const procCross = (b: Batch, m: THREE.Matrix4, H = 2.5) => {
  b.add(new THREE.CylinderGeometry(0.02, 0.024, H - 0.45, 8).translate(0, (H - 0.45) / 2, 0), PM.gold(), m);
  for (const y of [0.9, 1.5]) b.add(new THREE.SphereGeometry(0.035, 10, 8).scale(1, 0.7, 1).translate(0, y, 0), PM.gold(), m);
  b.add(lathe([[0.02, 0], [0.06, 0.05], [0.065, 0.1], [0.03, 0.14], [0.035, 0.18], [0.015, 0.2]], 12).translate(0, H - 0.5, 0), PM.gold(), m);
  const cy = H - 0.05, bar = (x0: number, y0: number, x1: number, y1: number) => b.add(boxGeo(V(Math.min(x0, x1) - 0.022, Math.min(y0, y1) - 0.022, -0.015), V(Math.max(x0, x1) + 0.022, Math.max(y0, y1) + 0.022, 0.015)), PM.gold(), m);
  bar(0, H - 0.3, 0, cy + 0.26); bar(-0.2, cy, 0.2, cy);
  for (const [ex, ey, ux, uy] of [[0, cy + 0.29, 0, 1], [0.23, cy, 1, 0], [-0.23, cy, -1, 0]]) { // three buds at each arm end
    b.add(new THREE.SphereGeometry(0.032, 10, 8), PM.gold(), mm(m, Tm(ex, ey, 0)));
    for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.026, 10, 8), PM.gold(), mm(m, Tm(ex - ux * 0.035 + uy * s * 0.04, ey - uy * 0.035 + ux * s * 0.04, 0)));
  }
  b.add(new THREE.CylinderGeometry(0.058, 0.058, 0.04, 16).rotateX(Math.PI / 2), PM.gold(), mm(m, Tm(0, cy, 0)));
  b.add(new THREE.CylinderGeometry(0.032, 0.032, 0.046, 12).rotateX(Math.PI / 2), PM.red(), mm(m, Tm(0, cy, 0)));
};
/** a censer (thurible) on three chains (sheet): a footed bowl, a pierced domed lid with a turret; the origin = the hand ring */
export const censer = (b: Batch, m: THREE.Matrix4, Lc = 0.55) => {
  b.add(new THREE.TorusGeometry(0.03, 0.006, 6, 14), PM.brass(), mm(m, Tm(0, 0.03, 0)));
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 16), PM.brass(), mm(m, Tm(0, -0.01, 0)));
  const by = -Lc - 0.2;
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; stk(b, m, V(Math.cos(a) * 0.04, -0.01, Math.sin(a) * 0.04), V(Math.cos(a) * 0.088, by + 0.12, Math.sin(a) * 0.088), 0.0035, PM.brass(), 4); }
  b.add(lathe([[0.0, 0], [0.045, 0], [0.04, 0.02], [0.025, 0.03], [0.06, 0.06], [0.088, 0.1], [0.092, 0.12], [0.0, 0.12]], 18).translate(0, by, 0), PM.brass(), m);
  b.add(lathe([[0.09, 0], [0.085, 0.05], [0.06, 0.1], [0.03, 0.13], [0.03, 0.17], [0.0, 0.21]], 18).translate(0, by + 0.12, 0), lam("propCenserLidM", () => ({ map: lidDots() })), m);
  stk(b, m, V(0, -0.01, 0), V(0, by + 0.33, 0), 0.0035, PM.brass(), 4);
};
/** a painted icon panel (Christ / the Virgin) in a raised frame, its foot at y 0; on an easel when `easel` */
export const icon = (b: Batch, m: THREE.Matrix4, k: number, w = 0.42, h = 0.56, easel = false) => {
  b.add(boxGeo(V(-w / 2, 0, -0.035), V(w / 2, h, 0), 0, true), PM.dark(), m);
  b.add(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0.002), lam("propIconM" + k, () => ({ map: iconFace(k) })), m);
  for (const [x0, y0, x1, y1] of [[-w / 2, 0, w / 2, 0.03], [-w / 2, h - 0.03, w / 2, h], [-w / 2, 0, -w / 2 + 0.03, h], [w / 2 - 0.03, 0, w / 2, h]]) b.add(boxGeo(V(x0, y0, 0), V(x1, y1, 0.014)), PM.dark(), m);
  if (!easel) return;
  const yb = -1.0; // the easel stands 1 m below the icon's foot
  for (const s of [-1, 1]) stk(b, m, V(s * w * 0.36, yb, 0.12), V(s * w * 0.16, h * 0.8, -0.04), 0.013, PM.dark());
  stk(b, m, V(0, yb, -0.48), V(0, h * 0.7, -0.05), 0.013, PM.dark());
  b.add(boxGeo(V(-w / 2 - 0.03, -0.035, -0.04), V(w / 2 + 0.03, 0.0, 0.06), 0, true), PM.dark(), m);
};
/** a gilded reliquary shrine shaped like a little church, on two carrying poles (sheet) */
export const reliquary = (b: Batch, m: THREE.Matrix4, poles = true) => {
  const W = 0.72, D = 0.42, Hh = 0.36, y0 = 0.06;
  b.add(boxGeo(V(-W / 2 - 0.04, 0, -D / 2 - 0.04), V(W / 2 + 0.04, y0, D / 2 + 0.04), 0, true), PM.gold(), m);
  b.add(boxGeo(V(-W / 2, y0, -D / 2), V(W / 2, y0 + Hh, D / 2)), lam("propRelWallM", () => ({ map: relWall() })), m);
  b.add(boxGeo(V(-W / 2 - 0.02, y0 + Hh, -D / 2 - 0.02), V(W / 2 + 0.02, y0 + Hh + 0.025, D / 2 + 0.02)), PM.gold(), m);
  b.add(ext(shp([[-D / 2 - 0.05, 0], [D / 2 + 0.05, 0], [0, 0.2]]), W + 0.08, 0).rotateY(Math.PI / 2), PM.gold(), mm(m, Tm(0, y0 + Hh + 0.025, 0)));
  for (const x of [-0.26, 0, 0.26]) {
    const s = x ? 0.8 : 1.1, yy = y0 + Hh + 0.15 + (x ? 0 : 0.03);
    b.add(new THREE.CylinderGeometry(0.06 * s, 0.06 * s, 0.07 * s, 14).translate(0, 0.035 * s, 0), PM.gold(), mm(m, Tm(x, yy, 0)));
    b.add(new THREE.SphereGeometry(0.065 * s, 14, 8, 0, TAU, 0, Math.PI / 2), PM.gold(), mm(m, Tm(x, yy + 0.07 * s, 0)));
    b.add(boxGeo(V(-0.007, 0, -0.007), V(0.007, 0.1 * s, 0.007)), PM.gold(), mm(m, Tm(x, yy + 0.13 * s, 0)));
    b.add(boxGeo(V(-0.03 * s, 0.06 * s, -0.007), V(0.03 * s, 0.075 * s, 0.007)), PM.gold(), mm(m, Tm(x, yy + 0.13 * s, 0)));
  }
  if (poles) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8).rotateZ(Math.PI / 2), PM.dark(), mm(m, Tm(0, 0.03, s * (D / 2 + 0.07))));
};
/** a brass candlestick with a tall wax candle (sheet); y 0 = the foot */
export const candlestick = (b: Batch, m: THREE.Matrix4, h = 0.5) => {
  b.add(lathe([[0.0, 0], [0.09, 0], [0.085, 0.02], [0.03, 0.05], [0.018, 0.1], [0.03, 0.14], [0.016, 0.18], [0.016, h - 0.08], [0.03, h - 0.06], [0.06, h - 0.03], [0.055, h], [0.0, h]], 16), PM.brass(), m);
  b.add(new THREE.CylinderGeometry(0.022, 0.024, 0.28, 12).translate(0, h + 0.14, 0), PM.wax(), m);
  b.add(new THREE.CylinderGeometry(0.003, 0.003, 0.02, 4).translate(0, h + 0.29, 0), PM.void(), m);
};
/** a jewelled gospel book (sheet): red covers with a gold cross + gems, cream page edges, gold clasps; lies flat */
export const gospel = (b: Batch, m: THREE.Matrix4) => {
  const W = 0.24, Dp = 0.32, T = 0.06;
  b.add(boxGeo(V(-W / 2 + 0.01, 0.012, -Dp / 2 + 0.01), V(W / 2, T - 0.012, Dp / 2 - 0.01)), lam("propPagesM", () => ({ map: pageEdge() })), m);
  for (const y of [0, T - 0.012]) b.add(boxGeo(V(-W / 2, y, -Dp / 2), V(W / 2 + 0.01, y + 0.012, Dp / 2), 0, true), PM.red(), m);
  b.add(new THREE.PlaneGeometry(W, Dp).rotateX(-Math.PI / 2).translate(0.005, T + 0.0015, 0), lam("propGospelM", () => ({ map: gospelCover() })), m);
  b.add(boxGeo(V(-W / 2 - 0.006, 0, -Dp / 2), V(-W / 2 + 0.004, T, Dp / 2)), PM.red(), m); // the spine
  for (const z of [-0.08, 0.08]) b.add(boxGeo(V(W / 2, 0.01, z - 0.015), V(W / 2 + 0.02, T - 0.01, z + 0.015)), PM.gold(), m);
  for (const [x, z] of [[0, 0], [-0.08, -0.12], [0.09, -0.12], [-0.08, 0.12], [0.09, 0.12]]) b.add(new THREE.SphereGeometry(0.011, 8, 6), PM.gold(), mm(m, Tm(x + 0.005, T + 0.004, z)));
};
/** a struck gold coin (the sheet's solidus), lying flat; 4.4 cm across (cartoon scale, reads at camp distance) */
const COIN = new THREE.CylinderGeometry(0.022, 0.022, 0.005, 18);
export const coin = (b: Batch, m: THREE.Matrix4) => b.add(COIN, lam("propCoin", () => ({ map: coinFace() })), m);
/** an open strongbox of struck coins (the chief's pay chest): coins heaped inside, spilled + stacked in front */
export const coinChest = (b: Batch, m: THREE.Matrix4, seed = 5) => {
  const r = rng(seed), W = 0.8, D = 0.5, H = 0.42, oak = lam("sicCoffinOak", () => ({ color: "#9a7058" }));
  b.add(boxGeo(V(-W / 2, 0, -D / 2), V(W / 2, 0.04, D / 2), 0, true), oak, m);
  for (const [x0, z0, x1, z1] of [[-W / 2, -D / 2, W / 2, -D / 2 + 0.04], [-W / 2, D / 2 - 0.04, W / 2, D / 2], [-W / 2, -D / 2, -W / 2 + 0.04, D / 2], [W / 2 - 0.04, -D / 2, W / 2, D / 2]]) b.add(boxGeo(V(x0, 0, z0), V(x1, H, z1), 0, true), oak, m);
  for (const x of [-0.25, 0.25]) for (const z of [-D / 2 - 0.006, D / 2 - 0.034]) b.add(boxGeo(V(x - 0.03, 0, z), V(x + 0.03, H + 0.006, z + 0.04)), PM.iron(), m);
  b.add(boxGeo(V(-W / 2, 0, -0.04), V(W / 2, 0.04, D), 0, true), oak, mm(m, Tm(0, H, -D / 2), Rx(-1.9))); // the lid, thrown back
  for (let i = 0; i < 230; i++) { const x = (r() - 0.5) * (W - 0.1), z = (r() - 0.5) * (D - 0.1), hh = H - 0.02 + 0.09 * (1 - (2 * x / W) ** 2) * (1 - (2 * z / D) ** 2) - r() * 0.05; coin(b, mm(m, Tm(x, hh, z), Rx((r() - 0.5) * 0.9), Rz((r() - 0.5) * 0.9))); }
  for (let i = 0; i < 26; i++) { const a = r() * 1.6 - 0.8, d = 0.08 + r() * 0.35; coin(b, mm(m, Tm(Math.sin(a) * d, 0.003, D / 2 + 0.05 + Math.cos(a) * d * 0.7), Rx((r() - 0.5) * 0.2))); }
  for (const [sx, n] of [[-0.32, 6], [-0.25, 4], [0.3, 8]] as const) for (let k = 0; k < n; k++) coin(b, mm(m, Tm(sx + (r() - 0.5) * 0.004, 0.0025 + k * 0.0052, D / 2 + 0.12)));
};

// ---------------- siege + camp kit ----------------
/** the long iron bar (the user's sheet: a heavy forged square bar, a flattened chisel foot, an eye at the head) from a to c */
export const ironBar = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, k = 1) => {
  const d = c.clone().sub(a), L = d.length(), m = new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(k, 1, k)), iron = lam("propBarIron", () => ({ color: "#7d7068" })) // v7c verifier: warm iron + metal highlight (it read as a navy pipe in the violet shade); // k thickens it (v7 verifier: "a thin grey pipe")
  b.add(new THREE.CylinderGeometry(0.075, 0.08, L, 4).rotateY(Math.PI / 4).translate(0, L / 2, 0), iron, m);
  b.add(new THREE.CylinderGeometry(0.02, 0.08, 0.32, 4).rotateY(Math.PI / 4).scale(1.6, 1, 0.5).translate(0, L + 0.16, 0), iron, m); // the chisel foot, bitten into the leaf
  b.add(new THREE.TorusGeometry(0.1, 0.03, 6, 14).rotateY(Math.PI / 2), iron, mm(m, Tm(0, -0.08, 0)));
  for (const y of [L * 0.3, L * 0.62]) b.add(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 4).rotateY(Math.PI / 4).translate(0, y, 0), iron, m); // forge collars
};
/** a burnt battering ram (sheet): a bark-and-char log with an iron cap + straps, slung by ropes from a wheeled frame; head toward +z */
export const ram = (b: Batch, m: THREE.Matrix4) => {
  const bark = lam("propBarkM", () => ({ map: barkTex() })), char = lam("propRamWood", () => ({ color: "#5e4636" })); // charred oak (the sicChar navy read as steel in shade)
  b.add(new THREE.CylinderGeometry(0.29, 0.34, 4.6, 14, 4).rotateX(Math.PI / 2), bark, mm(m, Tm(0, 1.1, -0.2)));
  b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 14).rotateX(Math.PI / 2), PM.iron(), mm(m, Tm(0, 1.1, 2.2))); // the iron collar
  b.add(new THREE.ConeGeometry(0.34, 0.62, 8).rotateX(Math.PI / 2), lam("propRamHead", () => ({ color: "#5a5560" })), mm(m, Tm(0, 1.1, 2.62))); // a pointed iron head, front end only (v7b verifier)
  for (const [z, a, l] of [[-0.6, 0.9, 0.22], [0.4, 2.6, 0.16], [-1.6, 4.1, 0.2]] as const) b.add(new THREE.CylinderGeometry(0.06, 0.08, l, 7).translate(0, 0.3 + l / 2, 0), bark, mm(m, Tm(0, 1.1, z), Rz(a))); // lopped branch stubs: a log, not a barrel
  { const rr = rng(77); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, rad = 0.12 + 0.16 * rr(); b.add(new THREE.ConeGeometry(0.06, 0.18 + 0.2 * rr(), 4).rotateX(-Math.PI / 2), lam("propCharLog", () => ({ color: "#2e2628" })), mm(m, Tm(Math.cos(a) * rad, 1.1 + Math.sin(a) * rad, -2.55))); } } // the splintered, burnt butt
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-0.04, 0.33, -0.6), V(0.04, 0.37, 0.3)), PM.iron(), mm(m, Tm(0, 1.1, 1.8), Rz((k / 4) * TAU + 0.4)));
  for (const z of [-1.2, 1.0]) { b.add(new THREE.TorusGeometry(0.33, 0.035, 6, 18), PM.rope(), mm(m, Tm(0, 1.1, z))); for (const s of [-1, 1]) stk(b, m, V(s * 0.15, 1.38, z), V(s * 0.62, 2.45, z), 0.022, PM.rope(), 5); }
  for (const s of [-1, 1]) {
    for (const z of [-1.7, 1.6]) {
      b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 18).rotateZ(Math.PI / 2), char, mm(m, Tm(s * 0.86, 0.46, z)));
      b.add(new THREE.TorusGeometry(0.46, 0.04, 6, 20).rotateY(Math.PI / 2), PM.iron(), mm(m, Tm(s * 0.93, 0.46, z)));
      b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10).rotateZ(Math.PI / 2), PM.iron(), mm(m, Tm(s * 0.9, 0.46, z)));
      for (let k = 0; k < 6; k++) stk(b, m, V(s * 0.95, 0.46, z), V(s * 0.95, 0.46 + Math.cos((k / 6) * TAU) * 0.4, z + Math.sin((k / 6) * TAU) * 0.4), 0.025, char, 4); // spokes
      stk(b, m, V(s * 0.7, 0.4, z), V(s * 0.68, 2.55, z), 0.07, char, 4);
    }
    b.add(boxGeo(V(-0.07, -0.07, -1.85), V(0.07, 0.07, 1.75), 0, true), char, mm(m, Tm(s * 0.68, 2.5, 0))); b.add(boxGeo(V(-0.07, -0.07, -1.85), V(0.07, 0.07, 1.75), 0, true), char, mm(m, Tm(s * 0.7, 0.55, 0)));
    stk(b, m, V(s * 0.7, 0.6, -1.6), V(s * 0.68, 2.4, 1.5), 0.05, char, 4);
  }
  for (const z of [-1.7, 1.6]) b.add(boxGeo(V(-0.8, -0.07, -0.07), V(0.8, 0.07, 0.07), 0, true), char, mm(m, Tm(0, 2.5, z)));
  for (const z of [-1.7, 1.6]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 8).rotateZ(Math.PI / 2), PM.iron(), mm(m, Tm(0, 0.46, z)));
};
/** a broken spear shaft lying in the debris (snapped, splintered end) */
export const brokenSpear = (b: Batch, m: THREE.Matrix4, L = 1.3, head = true) => {
  b.add(new THREE.CylinderGeometry(0.02, 0.022, L, 7).translate(0, L / 2, 0), PM.haft(), m);
  b.add(new THREE.ConeGeometry(0.024, 0.09, 5).rotateX(Math.PI).translate(0, -0.04, 0), PM.haft(), m);
  if (head) b.add(lathe([[0.0, 0], [0.024, 0.02], [0.03, 0.12], [0.05, 0.2], [0.045, 0.3], [0.0, 0.42]], 8).scale(1, 1, 0.3).translate(0, L, 0), PM.steel(), m);
};
/** an A-frame weapon rack (camp): crossed-leg trestles at both ends, a top rail + a foot rail; local x along the rail */
export const weaponRack = (b: Batch, m: THREE.Matrix4, L = 2.4) => {
  for (const x of [-L / 2, L / 2]) for (const s of [-1, 1]) stk(b, m, V(x, 0, s * 0.45), V(x, 1.35, -s * 0.12), 0.04, PM.dark(), 6);
  b.add(new THREE.CylinderGeometry(0.045, 0.045, L + 0.3, 8).rotateZ(Math.PI / 2), PM.dark(), mm(m, Tm(0, 1.22, 0)));
  b.add(new THREE.CylinderGeometry(0.035, 0.035, L + 0.1, 8).rotateZ(Math.PI / 2), PM.dark(), mm(m, Tm(0, 0.25, 0.32)));
};
/** a trestle table with a plank top, optionally a hanging cloth; local x along the table */
export const trestleTable = (b: Batch, m: THREE.Matrix4, L = 1.8, D = 0.7, H = 0.78, cloth?: string) => {
  b.add(boxGeo(V(-L / 2, H - 0.05, -D / 2), V(L / 2, H, D / 2), 0, true), lam("propTableTop", () => ({ color: "#a07450" })), m);
  for (const x of [-L / 2 + 0.2, L / 2 - 0.2]) for (const s of [-1, 1]) stk(b, m, V(x, 0, s * (D / 2 - 0.02)), V(x, H - 0.05, -s * 0.05), 0.035, PM.dark(), 5);
  if (!cloth) return;
  const c = lam("propCloth" + cloth, () => ({ color: cloth, side: THREE.DoubleSide }));
  b.add(boxGeo(V(-L / 2 - 0.02, H, -D / 2 - 0.02), V(L / 2 + 0.02, H + 0.008, D / 2 + 0.02)), c, m);
  for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(L + 0.04, 0.32).translate(0, H - 0.16, 0), c, mm(m, Tm(0, 0, s * (D / 2 + 0.021))));
};
