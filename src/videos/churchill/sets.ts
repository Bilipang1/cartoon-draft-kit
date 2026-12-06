// Each place's own architecture and dressing, all through the skill's painted textures, two-tone shading and ink.
//   town   English street (hook, ending): the bridge short's town, with rubble and smoke for the hook, bunting for the end
//   france Flanders 1940: brick farms, poplars, hedged lane, a farm cart, lit windows at night
//   vagsoy Norway 1941: painted clapboard houses, snow roofs, wooden quay, fjord mountains, landing craft, sandbag post
//   brac   Dalmatia 1944: dry-stone terraces, olives, cypresses, stone houses, Adriatic islands
//   camp   prison camp 1944: wire, posts, watchtower with a searchlight, tar huts, lit windows, tunnel hole
//   verona Italy 1945: ochre arcades, cobbles, cypresses, an American jeep, the Alps behind
import * as THREE from "three";
import { Batch, boxGeo, quad, tri, V, lam, buildTown, house, prop, Kit, Ray } from "./build";
import { bed, rep, rng, ctex, stoneHD, cobbleHD, grassHD, planksHD, roofHD, brick } from "./paint";
import { Pen } from "./toon";
import { NOINK } from "./ink";
import { twoTone } from "./shade";
import { D0, SetName, V3, ROAD_Z } from "./story";

export type Sets = Record<SetName, THREE.Group>;
export type Api = {
  sea: (parent: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, dy: number) => void;
  plume: (parent: THREE.Group, base: V3, n: number, rise: number, size: number, drift: number, col: string, a?: number) => void;
  quadUp: (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy?: number) => THREE.BufferGeometry;
  wallQuad: (x0: number, x1: number, z: number, dir: number) => THREE.BufferGeometry;
};
export type Dyn = {
  hookSmoke: THREE.Group; bunting: THREE.Group; post: THREE.Group; battle: THREE.Group; bombers: THREE.Group[]; beam: THREE.Mesh; flare: THREE.Group; arrow: THREE.Group; hedge: THREE.Group; ramp: THREE.Group;
  stars: THREE.Points; flags: THREE.Mesh[];
};

const groundTex = (key: string, base: string, specks: string[]) => ctex(key, 512, 512, (g) => {
  const r = rng(key.length * 17 + 3);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = specks[i % specks.length]; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2); }
});
/** a painted ground tile: soft patches, then scattered marks. A flat speckle reads as an empty floor */
const paintGround = (key: string, base: string, patches: string[], marks: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { g.fillStyle = patches[i % patches.length]; const x = r() * 1024, y = r() * 1024, a = 30 + r() * 110, b = 18 + r() * 70, t = r() * 3; for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) { g.beginPath(); g.ellipse(x + dx, y + dy, a, b, t, 0, 7); g.fill(); } }
  marks(g, r);
});
const pebbles = (g: CanvasRenderingContext2D, r: () => number, n: number, cols: string[], s0: number, s1: number) => { for (let i = 0; i < n; i++) { const x = r() * 1024, y = r() * 1024, s = s0 + r() * s1; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(36,23,38,.55)"; g.lineWidth = 1.6; g.stroke(); } };
const unionTex = () => ctex("flagUnion", 256, 128, (g) => {
  g.fillStyle = "#1f3a7a"; g.fillRect(0, 0, 256, 128);
  const line = (c: string, w: number, a: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.stroke(); };
  for (const a of [[0, 0, 256, 128], [256, 0, 0, 128]]) { line("#ffffff", 26, a); line("#c8102e", 9, a); }
  line("#ffffff", 42, [128, 0, 128, 128]); line("#ffffff", 42, [0, 64, 256, 64]); line("#c8102e", 25, [128, 0, 128, 128]); line("#c8102e", 25, [0, 64, 256, 64]);
});
const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const hillGeo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
/** faceted snow-capped peaks: the facets give the ink pass real creases where a dome stays a blank shape */
const peakGeo = (() => {
  const g = new THREE.ConeGeometry(1, 1, 9, 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5, j = h - Math.floor(h) - 0.5; if (Math.abs(y) < 0.49) p.setXYZ(i, x * (1 + 0.38 * j), y + 0.05 * j, z * (1 + 0.38 * j)); }
  const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
})();
const peaks = (b: Batch, rock: THREE.Material, cap: THREE.Material, list: readonly (readonly [number, number, number, number])[]) => list.forEach(([x, z, r, h], i) => {
  const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), i * 1.7);
  b.add(peakGeo, rock, new THREE.Matrix4().compose(V(x, D0 - 3 + h / 2, z), q, V(r, h, r)));
  b.add(peakGeo, cap, new THREE.Matrix4().compose(V(x, D0 - 3 + h * 0.79, z), q, V(r * 0.43, h * 0.42 + 0.3, r * 0.43)));
});
const hills = (b: Batch, m: THREE.Material, list: readonly (readonly [number, number, number, number, number])[]) =>
  list.forEach(([x, z, sx, sy, sz]) => b.add(hillGeo, m, new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz))));

/** bright unlit pane: blooms at night, never takes ink */
const paneM = new Map<string, THREE.MeshBasicMaterial>();
const WINDOW: [number, number, number] = [3.4, 2.3, 1.05];
const mullions = () => ctex("paneBars", 128, 160, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 160); g.fillStyle = "#171018"; g.fillRect(58, 0, 12, 160); g.fillRect(0, 74, 128, 12); g.lineWidth = 16; g.strokeStyle = "#171018"; g.strokeRect(0, 0, 128, 160); });
const pane = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, yaw: number, col: [number, number, number] = WINDOW) => {
  const key = col.join();
  if (!paneM.has(key)) paneM.set(key, new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), map: col === WINDOW ? mullions() : null, fog: false }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paneM.get(key)!);
  m.position.set(x, y, z); m.rotation.y = yaw; m.layers.set(NOINK); parent.add(m);
};
/** soft pool of window or lamp light on the ground (reference: light pools tint what stands in them) */
const poolTex = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,190,110,.75)"); gr.addColorStop(0.5, "rgba(255,170,90,.28)"); gr.addColorStop(1, "rgba(255,160,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const pool = (parent: THREE.Object3D, x: number, z: number, w: number, h: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  m.position.set(x, D0 + 0.03, z); m.layers.set(NOINK); parent.add(m);
};

// ---------------- dressing ----------------
const woodM = () => lam("dressWood", () => ({ map: rep(planksHD(), 1, 1) }));
const crate = (b: Batch, x: number, y: number, z: number, s: number, yaw = 0) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), w = woodM(), dk = lam("crateDk", () => ({ color: "#5e4028" }));
  b.add(boxGeo(V(-s / 2, 0, -s / 2), V(s / 2, s, s / 2)), w, m);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(dx * s / 2 - 0.035, 0, dz * s / 2 - 0.035), V(dx * s / 2 + 0.035, s, dz * s / 2 + 0.035)), dk, m);
};
const barrel = (b: Batch, x: number, y: number, z: number, h: number, col = "#7a5230") => {
  const body = new THREE.CylinderGeometry(h * 0.31, h * 0.31, h, 14), bulge = new THREE.CylinderGeometry(h * 0.35, h * 0.31, h * 0.5, 14);
  b.add(body, lam("barrel" + col, () => ({ color: col })), new THREE.Matrix4().makeTranslation(x, y + h / 2, z));
  b.add(bulge, lam("barrel" + col, () => ({ color: col })), new THREE.Matrix4().makeTranslation(x, y + h * 0.62, z));
  for (const t of [0.22, 0.78]) b.add(new THREE.CylinderGeometry(h * 0.345, h * 0.345, 0.05, 14), lam("hoop", () => ({ color: "#34363e" })), new THREE.Matrix4().makeTranslation(x, y + h * t, z));
};
const fence = (b: Batch, x0: number, z0: number, x1: number, z1: number, h = 1.05, y = D0) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), w = lam("fencePost", () => ({ color: "#7d5c3e" }));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; b.add(boxGeo(V(x - 0.07, y, z - 0.07), V(x + 0.07, y + h * 1.08, z + 0.07)), w); }
  for (const t of [0.48, 0.85]) b.add(beamBetween(V(x0, y + h * t, z0), V(x1, y + h * t, z1), 0.06), w);
};
const haystack = (b: Batch, x: number, z: number, r: number) => {
  const m = lam("hay", () => ({ map: ctex("hayT", 256, 256, (g, q) => { g.fillStyle = "#c9a44a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.strokeStyle = i % 3 ? "#e0bf62" : "#94752e"; g.lineWidth = 2; const a = q() * 256, c = q() * 256; g.beginPath(); g.moveTo(a, c); g.lineTo(a + (q() - 0.5) * 18, c + 16 + q() * 14); g.stroke(); } }) }));
  b.add(new THREE.SphereGeometry(1, 18, 12, 0, 6.3, 0, Math.PI / 1.9), m, new THREE.Matrix4().compose(V(x, D0 - 0.1, z), new THREE.Quaternion(), V(r, r * 1.35, r)));
};
const truck = (b: Batch, x: number, z: number, yaw: number, col: string, canvas: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z), M = lam("truck" + col, () => ({ color: col })), C = lam("truckC" + canvas, () => ({ color: canvas })), dk = lam("jeepD", () => ({ color: "#1f1f24" })), wheel = new THREE.CylinderGeometry(0.46, 0.46, 0.3, 16).rotateZ(Math.PI / 2);
  b.add(boxGeo(V(-1.05, 0.7, -1.2), V(1.05, 1.0, 3.5)), M, m);
  b.add(boxGeo(V(-0.95, 1.0, 1.9), V(0.95, 2.35, 3.2)), M, m);
  b.add(boxGeo(V(-1.0, 1.0, -1.2), V(1.0, 2.7, 1.7)), C, m);
  b.add(boxGeo(V(-0.8, 1.55, 3.2), V(0.8, 2.15, 3.22)), lam("glassN", () => ({ color: "#20344a" })), m);
  for (const [dx, dz] of [[-1.05, -0.5], [1.05, -0.5], [-1.05, 2.6], [1.05, 2.6]]) b.add(wheel, dk, m.clone().multiply(new THREE.Matrix4().makeTranslation(dx, 0.46, dz)));
};
const lamppost = (b: Batch, parent: THREE.Object3D, x: number, z: number, lit = false) => {
  const ir = lam("lampIron", () => ({ color: "#2b2d34" }));
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), ir, new THREE.Matrix4().makeTranslation(x, D0 + 1.8, z));
  b.add(new THREE.SphereGeometry(0.2, 12, 8), lam("lampGlass", () => ({ color: "#f3e7c0" })), new THREE.Matrix4().makeTranslation(x, D0 + 3.75, z));
  b.add(new THREE.ConeGeometry(0.27, 0.2, 8), ir, new THREE.Matrix4().makeTranslation(x, D0 + 4.0, z));
  if (lit) { pane(parent, x, D0 + 3.75, z, 0.32, 0.32, 0, [6, 4.2, 2]); pool(parent, x, z, 7, 7); }
};
const crater = (b: Batch, x: number, z: number, r: number) => {
  b.add(new THREE.CircleGeometry(r, 22).rotateX(-Math.PI / 2).translate(x, D0 + 0.016, z), lam("craterD", () => ({ color: "#2a2018" })));
  b.add(new THREE.TorusGeometry(r, r * 0.16, 7, 22).rotateX(Math.PI / 2).scale(1, 0.55, 1).translate(x, D0 + 0.03, z), lam("craterR", () => ({ color: "#6e5336" })));
};
const well = (b: Batch, x: number, z: number) => {
  const st = lam("wellS", () => ({ map: stoneHD("wellS", ["#a89c88", "#988c78", "#b6aa96"], "#6e6452") }));
  b.add(new THREE.CylinderGeometry(0.75, 0.8, 0.95, 16, 1, true), st, new THREE.Matrix4().makeTranslation(x, D0 + 0.48, z));
  b.add(new THREE.CircleGeometry(0.72, 18).rotateX(-Math.PI / 2).translate(x, D0 + 0.75, z), lam("holeW", () => ({ color: "#1b1512" })));
  const w = lam("fencePost", () => ({ color: "#7d5c3e" }));
  for (const s of [-1, 1]) b.add(boxGeo(V(x + s * 0.8 - 0.06, D0, z - 0.06), V(x + s * 0.8 + 0.06, D0 + 2.2, z + 0.06)), w);
  b.add(new THREE.ConeGeometry(1.25, 0.62, 4).rotateY(Math.PI / 4).scale(1, 1, 0.7), lam("roofW", () => ({ map: roofHD("#b8644f"), side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(x, D0 + 2.5, z));
};
const planeModel = (bodyCol: string, mark: string) => {
  const p = new THREE.Group(), M = twoTone(new THREE.MeshLambertMaterial({ color: bodyCol }), 0.15), R = new THREE.MeshBasicMaterial({ color: mark, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.42, 11, 12).rotateZ(Math.PI / 2), M), wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 21), M), tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 6), M), fin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2, 0.14), M);
  wing.position.set(0.8, 0, 0); tail.position.set(-5, 0.2, 0); fin.position.set(-5, 1.1, 0);
  p.add(body, wing, tail, fin);
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(1, 18).rotateX(Math.PI / 2), R); d.position.set(0.8, -0.12, s * 7); p.add(d); const e = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 10).rotateZ(Math.PI / 2), M); e.position.set(1.6, -0.1, s * 4.5); p.add(e); }
  return p;
};

// ---------------- Norway ----------------
const clapboard = (key: string, w: number, h: number, col: string, door: boolean) => ctex("clap" + key, Math.round(w * 64), Math.round(h * 64), (g, r) => {
  const W = g.canvas.width, H = g.canvas.height, k = 64;
  g.fillStyle = col; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 15) {
    g.fillStyle = `rgba(30,18,20,${0.32 + r() * 0.1})`; g.fillRect(0, y, W, 2.4);
    g.fillStyle = `rgba(255,240,220,${0.06 + r() * 0.05})`; g.fillRect(0, y + 3, W, 3);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(40,20,20,${r() * 0.1})`; g.fillRect(r() * W, r() * H, 3, 16 + r() * 50); }
  const n = Math.max(1, Math.floor(w / 2.3)), fl = Math.max(1, Math.floor(h / 2.7));
  for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) {
    const cx = ((i + 0.5) / n) * W, y1 = H - (f * 2.7 + 0.95) * k, ww = 0.82 * k, wh = 1.22 * k;
    if (door && f === 0 && i === Math.floor(n / 2)) {
      g.fillStyle = "#f4efe2"; g.fillRect(cx - 0.62 * k, H - 2.25 * k, 1.24 * k, 2.25 * k);
      g.fillStyle = "#2d5a6a"; g.fillRect(cx - 0.48 * k, H - 2.1 * k, 0.96 * k, 2.1 * k);
      g.strokeStyle = "#1a1418"; g.lineWidth = 3; g.strokeRect(cx - 0.48 * k, H - 2.1 * k, 0.96 * k, 2.1 * k);
      g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(cx + 0.3 * k, H - 1.05 * k, 5, 0, 7); g.fill();
      continue;
    }
    g.fillStyle = "#f6f1e4"; g.fillRect(cx - ww / 2 - 9, y1 - wh - 9, ww + 18, wh + 18);
    g.fillStyle = "#34506c"; g.fillRect(cx - ww / 2, y1 - wh, ww, wh);
    g.fillStyle = "rgba(170,210,235,.5)"; g.fillRect(cx - ww / 2, y1 - wh, ww, wh * 0.4);
    g.fillStyle = "#f6f1e4"; g.fillRect(cx - 3, y1 - wh, 6, wh); g.fillRect(cx - ww / 2, y1 - wh * 0.55, ww, 6);
    g.strokeStyle = "#1a1418"; g.lineWidth = 3; g.strokeRect(cx - ww / 2 - 9, y1 - wh - 9, ww + 18, wh + 18);
  }
});
const woodHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, col: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z), hw = w / 2, hd = d / 2, rh = d * 0.62, o = 0.4;
  const front = lam(`cf${col}${w}${h}`, () => ({ map: clapboard(`f${col}${w}${h}`, w, h, col, true) }));
  const side = lam(`cs${col}${d}${h}`, () => ({ map: clapboard(`s${col}${d}${h}`, d, h, col, false) }));
  const gable = lam("gb" + col, () => ({ color: col }));
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), gable, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), gable, m);
  const snow = lam("roofSnow", () => ({ map: rep(groundTex("snowRoof", "#dbe3ef", ["#ccd6e6", "#e6ecf4"]), 3, 3), side: THREE.DoubleSide }));
  b.add(quad(V(-hw - o, h - 0.3, hd + o), V(hw + o, h - 0.3, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0)), snow, m);
  b.add(quad(V(hw + o, h - 0.3, -hd - o), V(-hw - o, h - 0.3, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0)), snow, m);
  // eave boards with hanging snow, stone footing, snow capped chimney
  const trim = lam("eaveW", () => ({ color: "#f4efe2" })), st = lam("plinthN", () => ({ map: stoneHD("plinthN", ["#8c8a88", "#7e7c7a", "#9a9896"], "#5e5c5a") }));
  b.add(boxGeo(V(-hw - o, h - 0.42, hd + o - 0.1), V(hw + o, h - 0.22, hd + o)), trim, m);
  b.add(boxGeo(V(-hw - 0.08, -0.05, -hd - 0.08), V(hw + 0.08, 0.5, hd + 0.08), 2), st, m);
  const cx = hw * 0.4;
  b.add(boxGeo(V(cx - 0.42, h + rh * 0.4, -0.42 - hd * 0.3), V(cx + 0.42, h + rh + 0.9, 0.42 - hd * 0.3), 2), lam("chimN", () => ({ map: rep(brick(), 1, 1) })), m);
  b.add(boxGeo(V(cx - 0.5, h + rh + 0.9, -0.5 - hd * 0.3), V(cx + 0.5, h + rh + 1.06, 0.5 - hd * 0.3)), lam("snowCap", () => ({ color: "#f7f9fc" })), m);
};
const sandbags = (b: Batch, x0: number, x1: number, z: number, rows: number, seed: number) => {
  const r = rng(seed), tan = ["#b9a878", "#a89869", "#c4b488"].map((c) => lam("bag" + c, () => ({ color: c }))), bag = new THREE.SphereGeometry(1, 12, 8);
  for (let row = 0; row < rows; row++) for (let x = x0 + (row % 2) * 0.32; x < x1; x += 0.62)
    b.add(bag, tan[Math.floor(r() * 3)], new THREE.Matrix4().compose(V(x, D0 + 0.12 + row * 0.22, z + (r() - 0.5) * 0.05), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (r() - 0.5) * 0.3), V(0.33, 0.13, 0.2)));
};

// ---------------- Italy ----------------
const arcade = (b: Batch, x: number, z0: number, z1: number, side: number, col: string, floors: number) => {
  // a run of ochre arches: piers and curved heads as real geometry, painted facade above
  const wall = lam("arc" + col, () => ({ color: col })), st = lam("arcStone", () => ({ map: stoneHD("arcStone", ["#d8c8a4", "#cdbd98", "#e0d2b0"], "#a39572") }));
  const bay = 4.2, h0 = 4.4, depth = 3;
  for (let z = z0; z < z1; z += bay) {
    b.add(boxGeo(V(x - 0.5, D0, z - 0.5), V(x + 0.5, D0 + h0 - 1, z + 0.5), 1), st);
    b.add(boxGeo(V(x - 0.62, D0 + h0 - 1.14, z - 0.62), V(x + 0.62, D0 + h0 - 0.94, z + 0.62)), st);
    const n = 10, R = bay / 2 - 0.5, cz = z + bay / 2, y0 = D0 + h0 - 1;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI, z0a = cz + R * Math.cos(a0), z1a = cz + R * Math.cos(a1), y0a = y0 + R * Math.sin(a0), y1a = y0 + R * Math.sin(a1), top = D0 + h0 + 0.7;
      b.add(quad(V(x - side * 0.5, y0a, z0a), V(x - side * 0.5, y0a, z1a), V(x - side * 0.5, top, z1a), V(x - side * 0.5, top, z0a)), wall);
      b.add(quad(V(x - side * 0.5, y1a, z1a), V(x - side * 0.5, y1a, z0a), V(x + side * 0.5, y1a, z0a), V(x + side * 0.5, y1a, z1a)), st);
    }
    b.add(boxGeo(V(x + side * (depth + 0.5) - 0.2, D0, z), V(x + side * (depth + 0.5) + 0.2, D0 + h0 + 0.7, z + bay)), lam("arcBack", () => ({ color: "#6e5a48" })));
    // upper floors: windows with green shutters
    const fy = D0 + h0 + 0.7;
    b.add(quad(V(x - side * 0.5, fy, z + (side > 0 ? 0 : bay)), V(x - side * 0.5, fy, z + (side > 0 ? bay : 0)), V(x - side * 0.5, fy + floors * 3.2, z + (side > 0 ? bay : 0)), V(x - side * 0.5, fy + floors * 3.2, z + (side > 0 ? 0 : bay))), lam(`arcUp${col}`, () => ({ map: upperItaly(col) })));
  }
  b.add(boxGeo(V(x - side * 0.8, D0 + h0 + 0.7 + floors * 3.2, z0), V(x + side * (depth + 1), D0 + h0 + 0.95 + floors * 3.2, z1)), lam("eaveIt", () => ({ map: roofHD("#c9775a") })));
};
const upperItaly = (col: string) => ctex("upIt" + col, 512, 768, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(70,40,20,${r() * 0.07})`; g.beginPath(); g.ellipse(r() * 512, r() * 768, 20 + r() * 60, 10 + r() * 40, 0, 0, 7); g.fill(); }
  for (const y of [120, 500]) {
    g.fillStyle = "#3c2c26"; g.fillRect(190, y, 132, 200);
    g.fillStyle = "#3f6b4a"; g.fillRect(130, y, 60, 200); g.fillRect(322, y, 60, 200);
    g.strokeStyle = "#241726"; g.lineWidth = 5; g.strokeRect(130, y, 60, 200); g.strokeRect(322, y, 60, 200); g.strokeRect(190, y, 132, 200);
    for (let k = 1; k < 9; k++) { g.lineWidth = 2; for (const x of [130, 322]) { g.beginPath(); g.moveTo(x, y + k * 22); g.lineTo(x + 60, y + k * 22); g.stroke(); } }
    g.fillStyle = "#efe3c8"; g.fillRect(118, y + 200, 276, 16);
  }
});

export const buildSets = (sets: Sets, kit: Kit, rays: Ray[], api: Api): Dyn => {
  const { sea, plume, quadUp, wallQuad } = api;
  const grass = lam("grassHD", () => ({ map: grassHD() })), cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
  const wall = lam("wallHD", () => ({ map: stoneHD("wallHD", ["#c9bcaa", "#bfb19f", "#d1c5b4", "#b8aa97"], "#958776") }));
  const riverBed = lam("bed", () => ({ map: bed() })), iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
  const snow = lam("snowW", () => ({ map: rep(paintGround("snowW", "#d6dfec", ["rgba(186,200,224,.5)", "rgba(236,241,248,.6)", "rgba(170,186,214,.32)"], (g, r) => {
      // drift ridges and boot prints trodden through the village
      for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = "rgba(150,168,204,.55)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 70, y); g.quadraticCurveTo(x, y - 26, x + 80, y + 6); g.stroke(); }
      for (let i = 0; i < 70; i++) { const x = (i * 37) % 1024, y = (i * 71 + r() * 30) % 1024; g.fillStyle = "rgba(140,158,196,.6)"; g.beginPath(); g.ellipse(x + (i % 2) * 22, y, 7, 13, 0.2, 0, 7); g.fill(); }
    }), 1, 1) }));
  const planks = lam("planksW", () => ({ map: rep(planksHD(), 4, 4) }));
  const rubbleM = lam("ruinW", () => ({ map: stoneHD("ruinW", ["#a89a8d", "#9b8c80", "#b5a79a", "#8d7f74"], "#6f6359") }));
  const flags: THREE.Mesh[] = [];
  const flag = (parent: THREE.Object3D, map: THREE.Texture, x: number, y: number, z: number, w: number, h: number) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 1), lam("flag" + map.uuid, () => ({ map, side: THREE.DoubleSide })));
    f.position.set(x, y, z); f.castShadow = true; f.frustumCulled = false; f.userData.w = w; f.userData.h = h;
    flags.push(f); parent.add(f);
  };

  // ---- town ----
  const hookSmoke = new THREE.Group(), bunting = new THREE.Group(), battle = new THREE.Group(), bombers: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) { const p = planeModel("#5b6068", "#2a2a30"); bombers.push(p); battle.add(p); }
  sets.town.add(battle);
  {
    const b = new Batch();
    for (const s of [-1, 1]) {
      const zn = s * 30, zf = s * 900;
      b.add(s < 0 ? quadUp(-900, 900, zf, zn, 450, 217.5) : quadUp(-900, 900, zn, zf, 450, 217.5), grass);
      b.add(s < 0 ? quadUp(-160, 160, -36.5, -30, 80, 1.625, 0.012) : quadUp(-160, 160, 30, 36.5, 80, 1.625, 0.012), cobble);
      b.add(s < 0 ? quadUp(-6, 6, -170, -36.5, 3, 33.375, 0.012) : quadUp(-6, 6, 36.5, 170, 3, 33.375, 0.012), cobble);
      b.add(s < 0 ? wallQuad(-900, 900, -30, 1) : wallQuad(900, -900, 30, -1), wall);
    }
    b.add(quadUp(-900, 900, -30, 30, 225, 7.5, -0.6 - D0), riverBed);
    b.build(sets.town);
    buildTown(sets.town, kit, rays);
    sea(sets.town, -900, 900, -30, 30, -D0);
    // the hook's war: rubble heaps on the street, a wrecked cart, sandbags, three smoke columns
    const h = new Batch(), r = rng(26);
    for (let i = 0; i < 46; i++) {
      const x = (r() < 0.5 ? -1 : 1) * (3.4 + r() * 2.3), z = -128 + r() * 44, s = 0.25 + r() * 0.75;
      h.add(new THREE.BoxGeometry(s * 1.6, s, s).rotateY(r() * 3).rotateX((r() - 0.5) * 0.5).translate(x, D0 + s * 0.28, z), rubbleM);
    }
    sandbags(h, 2.4, 5.2, -98.5, 4, 8); sandbags(h, -5.2, -2.6, -104, 3, 9);
    prop(h, kit, "cart", -4.1, D0, -101, 1.7, 0.7);
    crater(h, 3.2, -96, 1.15); crater(h, -3, -108, 1.4);
    lamppost(h, hookSmoke, 4.9, -88); lamppost(h, hookSmoke, -4.9, -94); lamppost(h, hookSmoke, 4.9, -106);
    for (const [x, z] of [[3.6, -88.5], [4.5, -89.5], [-4.2, -86]] as const) barrel(h, x, D0, z, 0.95, "#5d6a50");
    crate(h, -3.6, D0, -89.5, 0.8, 0.4); crate(h, -4.4, D0, -90.2, 0.7, 1); crate(h, -3.9, D0 + 0.8, -89.8, 0.55, 0.2);
    truck(h, 3.8, -112, 2.9, "#5f6340", "#7b7a4c");
    h.build(hookSmoke);
    // barrage balloons over the rooftops
    const bal = lam("balloonW", () => ({ color: "#a9aeb8" }));
    const hb2 = new Batch();
    for (const [x, y, z] of [[-34, 44, -230], [28, 52, -260], [70, 38, -210]] as const) { hb2.add(new THREE.SphereGeometry(1, 18, 12).scale(7, 2.8, 2.8), bal, new THREE.Matrix4().makeTranslation(x, D0 + y, z)); hb2.add(new THREE.BoxGeometry(2.4, 2.2, 0.15), bal, new THREE.Matrix4().makeTranslation(x + 6.5, D0 + y, z)); hb2.add(boxGeo(V(x - 0.03, D0, z - 0.03), V(x + 0.03, D0 + y, z + 0.03)), iron); }
    hb2.build(hookSmoke);
    plume(hookSmoke, [-11, D0 + 6, -118], 12, 34, 16, 8, "#46444c");
    plume(hookSmoke, [13, D0 + 8, -132], 12, 30, 18, -6, "#59565e");
    plume(hookSmoke, [2, D0 + 2, -150], 10, 40, 20, 6, "#3c3a42");
    sets.town.add(hookSmoke);
    const uj = unionTex(), bb = new Batch(), cols = ["#c8102e", "#f7f1e1", "#1f3a7a"].map((c) => lam("pennant" + c, () => ({ color: c, side: THREE.DoubleSide })));
    for (const z of [-99, -87, -83, -75]) {
      for (const s of [-1, 1]) { bb.add(boxGeo(V(s * 5.9 - 0.07, D0, z - 0.07), V(s * 5.9 + 0.07, D0 + 7.4, z + 0.07)), iron); flag(bunting, uj, s * 5.9 - s * 1.1, D0 + 6.7, z, 2.2, 1.2); }
      for (let i = 0; i < 18; i++) { const u = i / 18, x = -5.9 + 11.8 * u, y = D0 + 5.6 - 1.1 * 4 * u * (1 - u); bb.add(tri(V(x, y, z), V(x + 0.4, y, z), V(x + 0.2, y - 0.5, z)), cols[i % 3]); }
    }
    // the street party's tables, chairs, milk crates, and the flags on every house
    const cloth = lam("tableC", () => ({ map: ctex("tableCl", 128, 128, (g) => { g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#d9434a"; for (let y = 0; y < 128; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < 128; x += 64) g.fillRect(x, y, 32, 32); }) }));
    for (const [x, z0, z1] of [[-4.6, -118, -100], [4.6, -118, -100], [-4.6, -84, -68], [4.6, -84, -68]] as const) {
      bb.add(boxGeo(V(x - 0.55, D0 + 0.74, z0), V(x + 0.55, D0 + 0.82, z1), 1), cloth);
      for (let z = z0 + 0.6; z < z1; z += 3) for (const s of [-1, 1]) bb.add(boxGeo(V(x + s * 0.48 - 0.04, D0, z - 0.04), V(x + s * 0.48 + 0.04, D0 + 0.74, z + 0.04)), iron);
    }
    for (let i = 0; i < 16; i++) { const z = -118 + i * 3.3, s = i % 2 ? 1 : -1; if (Math.abs(z + 90) > 6) bb.add(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 8), lam("cupW", () => ({ color: "#2f5f9a" })), new THREE.Matrix4().makeTranslation(s * 4.6, D0 + 0.93, z)); }
    for (const z of [-104, -88, -72]) for (const s of [-1, 1]) lamppost(bb, bunting, s * 5.2, z);
    bb.build(bunting); sets.town.add(bunting);
  }

  // ---- France ----
  const hedge = new THREE.Group();
  {
    const b = new Batch(), lit = sets.france;
    const dirt = lam("dirtW", () => ({ map: rep(paintGround("dirtW", "#8f7350", ["rgba(120,92,62,.5)", "rgba(165,134,96,.45)", "rgba(96,74,50,.4)"], (g, r) => {
      // cart ruts down the lane, stones and tufts
      for (const x of [300, 724]) { g.strokeStyle = "rgba(60,44,30,.55)"; g.lineWidth = 46; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 64) g.lineTo(x + 8 * Math.sin((y / 1024) * Math.PI * 2), y); g.stroke(); g.strokeStyle = "rgba(190,160,120,.35)"; g.lineWidth = 8; g.stroke(); }
      pebbles(g, r, 110, ["#b5a68c", "#8d7f6c", "#a29078"], 4, 11);
      for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = "#6f8a42"; g.lineWidth = 3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 6, y - 14 - r() * 10); g.stroke(); } }
    }), 1, 60) }));
    b.add(quadUp(-400, 400, -60, 400, 200, 115), grass);
    b.add(quadUp(-2.1, 2.1, -60, 400, 1, 1, 0.012), dirt);
    hills(b, lam("hillGreen", () => ({ color: "#6aa24e" })), [[-260, 320, 240, 26, 110], [160, 360, 280, 32, 120], [-60, 420, 300, 40, 120]]);
    // hedges along the lane, poplars behind them, fruit trees and bushes
    for (let z = -40; z < 120; z += 3.6) for (const s of [-1, 1]) if (!(s < 0 && z > 3 && z < 34) && !(s > 0 && z < 26)) prop(b, kit, "hedge", s * 3.3, D0, z, 1.25, Math.PI / 2);
    for (let z = -38; z < 170; z += 8.5) for (const s of [-1, 1]) if (!(s < 0 && z > 0 && z < 34)) prop(b, kit, "tree-high-round", s * (9 + (z % 3)), D0, z, 12.5, 0);
    for (const [x, z, h] of [[-15, 8, 6], [17, 16, 7], [-21, 40, 7], [25, 45, 6], [14, 70, 6], [-30, 75, 8]] as const) prop(b, kit, "tree_oak", x, D0, z, h, x);
    // brick Flemish farm, cream farmhouse, barn, church spire on the horizon
    house(b, -18, 22, Math.PI / 2, 12, 8, 5.6, 7);
    house(b, -18, 8, Math.PI / 2, 9, 7, 4.6, 3);
    b.add(boxGeo(V(-21, D0, 11), V(-15, D0 + 4.4, 17), 1), lam("farmLink", () => ({ map: rep(brick(), 2, 1) }))); // joins the two buildings: the low sun drew a bright line through the gap
    house(b, 18, 30, -Math.PI / 2, 12, 8, 5.6, 0);
    house(b, 21, 52, -Math.PI / 2, 9, 7, 4.8, 7);
    house(b, -26, 60, Math.PI / 2, 10, 8, 5, 4);
    prop(b, kit, "cart", 2.95, D0, 16, 1.7, 0.4);
    // the farmyard: well, haystacks, fence (it slides past the lens in shot 7), crates, a British lorry, chicken-wire run
    well(b, -11, 12.5); haystack(b, -11.5, 26, 1.7); haystack(b, -8, 30.5, 1.4); haystack(b, -13, 31, 1.9);
    fence(b, -3.4, 8, -3.4, 34); fence(b, -3.4, 34, -14, 34);
    barrel(b, -12.5, D0, 18, 0.95); barrel(b, -11.7, D0, 17.2, 0.95); crate(b, -12.6, D0, 15.6, 0.85, 0.3); crate(b, -11.7, D0, 15.2, 0.7, 1.1);
    prop(b, kit, "cart", -6, D0, 24.5, 1.8, 2.2);
    truck(b, -6, 8, 0.25, "#5f6340", "#7b7a4c");
    // the lane: telegraph poles, a bomb crater, a stone milepost, grass in front of the low lens, wrecked cart
    for (let z = -30; z < 120; z += 13) { b.add(new THREE.CylinderGeometry(0.1, 0.13, 7.5, 8), lam("pole", () => ({ color: "#5d4630" })), new THREE.Matrix4().makeTranslation(2.65, D0 + 3.75, z)); b.add(boxGeo(V(1.9, D0 + 6.8, z - 0.05), V(3.4, D0 + 6.92, z + 0.05)), lam("pole", () => ({ color: "#5d4630" }))); }
    crater(b, -1.4, 27, 1.2); crater(b, 8, 12, 1.5); crater(b, 3.8, 1.5, 1.1); crater(b, 7.3, 2, 0.9);
    prop(b, kit, "lantern", -2.8, D0, 10, 2.1, 0);
    const sl = lam("spire", () => ({ map: roofHD("#8f97a8", true) })), tw = lam("towerF", () => ({ map: stoneHD("tstoneF") })), sp = new THREE.ConeGeometry(4, 15, 4, 1); sp.rotateY(Math.PI / 4);
    b.add(boxGeo(V(-46, D0, 150), V(-38, D0 + 17, 158), 3), tw); b.add(sp, sl, new THREE.Matrix4().makeTranslation(-42, D0 + 24.5, 154));
    b.build(lit);
    plume(lit, [21, D0 + 4, 52], 12, 30, 12, 8, "#2f2d36");
    pool(lit, 20, 44, 26, 16);
    // lit windows and the pools they throw: night shots read by these
    for (const [x, z, n] of [[-13.95, 22, 4], [-14.45, 8, 3], [13.95, 30, 4]] as const) for (let i = 0; i < n; i++) {
      const yawS = x < 0 ? Math.PI / 2 : -Math.PI / 2, off = ((i + 0.5) / n - 0.5) * (n > 3 ? 12 : 9);
      for (const y of [1.55, 4.35]) if (y < 3 || n > 3) pane(lit, x + (x < 0 ? 0.04 : -0.04), D0 + y, z + off, 0.9, 1.15, yawS);
      pool(lit, x + (x < 0 ? 2.6 : -2.6), z + off, 6, 4);
    }
    pane(lit, -2.8, D0 + 1.85, 10, 0.34, 0.5, 0); pool(lit, -2.6, 10, 8, 8);
    // the sandbag line he stands up behind
    const hb = new Batch();
    sandbags(hb, -3.6, 3.6, -1.05, 4, 5);
    hb.build(hedge); hedge.visible = false; lit.add(hedge);
  }
  // a parachute flare drifting down over the Germans: real light for the wide night shots
  const flare = new THREE.Group();
  { const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8.5, 6), fog: false })); core.layers.set(NOINK); const chute = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.5, 10, 1, true).translate(0, 0.9, 0), lam("chuteW", () => ({ color: "#d9dce3", side: THREE.DoubleSide }))); flare.add(core, chute); flare.visible = false; sets.france.add(flare); }
  // the arrow that rides in front of the lens
  const arrow = new THREE.Group();
  {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.85, 8).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#f0d59a" }));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.15, 16).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: "#e8eef3" }));
    arrow.add(shaft, head);
    for (const a of [0, 2.1, 4.2]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.17), new THREE.MeshBasicMaterial({ color: "#ff5a44", side: THREE.DoubleSide })); f.position.set(0.05 * Math.cos(a), 0.05 * Math.sin(a), -0.34); f.rotation.set(Math.PI / 2, a, 0); arrow.add(f); }
    arrow.visible = false; sets.france.add(arrow);
  }

  // ---- Norway ----
  const ramp = new THREE.Group(), post = new THREE.Group();
  {
    const v = sets.vagsoy, b = new Batch();
    b.add(quadUp(-400, 400, -400, 6.2, 100, 50), snow);
    // wooden quay on the fjord edge, with bollards and fish crates
    b.add(boxGeo(V(-60, D0 - 1.2, 6.2), V(60, D0 + 0.03, 9), 3), planks);
    for (let x = -58; x < 60; x += 4) b.add(boxGeo(V(x - 0.2, D0 - 3, 8.8), V(x + 0.2, D0 + 0.35, 9.2)), iron);
    for (const [x, z] of [[4, 7.4], [-6, 7.2], [11, 7.5]] as const) b.add(boxGeo(V(x - 0.55, D0, z - 0.4), V(x + 0.55, D0 + 0.6, z + 0.4), 1), planks);
    // the village: painted clapboard, snow roofs. Red, ochre, white, faded blue
    const C = ["#a83a2e", "#d9a441", "#efe6d4", "#5d7f8c", "#8c4a34"];
    for (const [x, z, y, w, d, h, c] of [[-16, -18, 0, 9, 7, 5.4, 0], [-5, -20, 0, 8, 7, 6.2, 2], [6, -19, 0, 9, 7, 5.6, 1], [17, -18, 0, 8, 7, 5.4, 3], [28, -20, 0, 9, 7, 6, 4], [-27, -20, 0, 8, 7, 5, 1],
      [-10, -33, 0, 9, 7, 6, 3], [3, -34, 0, 9, 7, 6, 0], [15, -33, 0, 8, 7, 6, 2], [-22, -35, 0, 9, 7, 5.6, 4], [27, -35, 0, 8, 7, 5, 0]] as const)
      woodHouse(b, x, z, y, w, d, h, C[c]);
    for (const [x, z, h, c] of [[-24, 2, 5.6, 0], [26, 1, 5.2, 2]] as const) woodHouse(b, x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, 9, 7, h, C[c]);
    // snow fences, fishing racks, snowy firs, a lamppost
    for (let x = -14; x < 14; x += 1.1) if (Math.abs(x) > 4) b.add(boxGeo(V(x - 0.06, D0, -9.5), V(x + 0.06, D0 + 1, -9.4)), lam("fenceW", () => ({ color: "#8a6a4a" })));
    b.add(boxGeo(V(-14, D0 + 0.72, -9.5), V(-4, D0 + 0.8, -9.4)), lam("fenceW", () => ({ color: "#8a6a4a" }))); b.add(boxGeo(V(4, D0 + 0.72, -9.5), V(14, D0 + 0.8, -9.4)), lam("fenceW", () => ({ color: "#8a6a4a" })));
    for (const [x, z, h] of [[-13, -11, 6], [15, -12, 7], [-31, -9, 8], [34, -8, 7], [-3, -44, 9], [12, -46, 9], [-20, -46, 9], [28, -46, 8]] as const) prop(b, kit, "tree_cone", x, D0, z, h, x);
    prop(b, kit, "lantern", 2.4, D0, -7.5, 2.4, 0);
    // fjord: dark rock walls with snow on top, both sides of the water and behind the village
    const rock = lam("fjordR", () => ({ color: "#5c6470" })), cap = lam("fjordS", () => ({ color: "#eef3f8" }));
    peaks(b, rock, cap, [[-130, 135, 80, 52], [-60, 150, 70, 62], [40, 165, 90, 76], [120, 150, 75, 56], [210, 125, 70, 46], [-210, 160, 80, 60], [-310, 150, 90, 55], [-90, -150, 100, 54], [20, -170, 90, 62], [120, -165, 110, 70]]);
    // rorbuer: red fishermen's cabins on the quay edge, facing the village, and a far shore with its own houses
    for (const [x, w, c] of [[-16, 7, 0], [-24.5, 8, 0], [-33, 7, 4], [15, 8, 0], [24, 7, 1], [32.5, 8, 0]] as const) woodHouse(b, x, 2.8, Math.PI, w, 6, 3.6, C[c]);
    for (const [x, z, c] of [[-46, 92, 0], [-30, 96, 2], [-14, 90, 1], [20, 96, 0], [38, 92, 2], [56, 98, 4]] as const) woodHouse(b, x, z, Math.PI, 9, 7, 5, C[c]);
    b.add(quadUp(-400, 400, 86, 150, 100, 8), snow);
    b.build(v);
    // the working quay: crates, oil drums, racks of drying cod, rowing boats pulled up on the snow, nets, lamps
    const h = new Batch(), rack = lam("fencePost", () => ({ color: "#7d5c3e" }));
    for (const [x, z, s] of [[9, 5.3, 0.85], [10, 5, 0.7], [7.5, -6, 0.7], [-11, -4, 0.8]] as const) crate(h, x, D0, z, s, x);
    for (const [x, z] of [[5.6, 5.2], [6.4, 5.4], [-4.9, -5.5], [-5.7, -5.2], [12, -4]] as const) barrel(h, x, D0, z, 0.95, "#3f5a70");
    for (const [x0, z] of [[-14, -4.5], [11, -8]] as const) {
      for (let i = 0; i < 4; i++) { const x = x0 + i * 1.6; h.add(beamBetween(V(x, D0, z - 0.6), V(x, D0 + 2.3, z), 0.1), rack); h.add(beamBetween(V(x, D0, z + 0.6), V(x, D0 + 2.3, z), 0.1), rack); }
      h.add(boxGeo(V(x0, D0 + 2.2, z - 0.05), V(x0 + 4.8, D0 + 2.32, z + 0.05)), rack);
      for (let k = 0; k < 16; k++) h.add(new THREE.BoxGeometry(0.1, 0.72, 0.05), lam("codW", () => ({ color: "#c8c0a4" })), new THREE.Matrix4().makeTranslation(x0 + 0.15 + k * 0.3, D0 + 1.85 - (k % 2) * 0.1, z));
    }
    prop(h, kit, "canoe", -3.2, D0 + 0.05, -6.8, 0.6, 0.5); prop(h, kit, "canoe", 3.8, D0 + 0.05, -8.2, 0.6, -0.3);
    lamppost(h, v, -3.1, -5.2); lamppost(h, v, 6.6, -5.9); // both behind the charge: at z 3.4 one crossed the tracking lens
    h.build(v);
    const pb = new Batch(); sandbags(pb, -1.7, 1.9, -2.3, 4, 3); barrel(pb, -2.5, D0, -3.1, 0.95, "#5d6a50"); pb.build(post); post.visible = false; v.add(post);
    sea(v, -900, 900, 6.2, 900, -0.5);
    plume(v, [-22, D0 + 6, -40], 12, 40, 18, 12, "#37353d");
    plume(v, [30, D0 + 4, -28], 10, 34, 16, 14, "#4a4850");
    // landing craft at the quay, ramp down (its own group so the ramp can drop)
    const craft = new Batch(), hull = lam("craftH", () => ({ color: "#5f6a58" })), deck = lam("craftD", () => ({ color: "#4a5148" }));
    craft.add(boxGeo(V(-1.8, D0 - 1, 9), V(-1.55, D0 + 0.2, 19)), hull); craft.add(boxGeo(V(1.55, D0 - 1, 9), V(1.8, D0 + 0.2, 19)), hull);
    craft.add(boxGeo(V(-1.8, D0 - 1, 18.75), V(1.8, D0 + 2.1, 19)), hull); craft.add(boxGeo(V(-1.55, D0 - 1, 9), V(1.55, D0 - 0.1, 19)), deck);
    craft.add(boxGeo(V(-0.9, D0 + 1.6, 16.5), V(0.9, D0 + 2.7, 18.75)), lam("craftC", () => ({ color: "#7f8a76" })));
    craft.build(v);
    // the ramp, hinged at the bow so it can really slam down
    const rb = new Batch(); rb.add(boxGeo(V(-1.55, -0.14, -3.8), V(1.55, 0.03, 0)), deck); rb.build(ramp); ramp.position.set(0, D0, 9.2); v.add(ramp);
    flag(v, unionTex(), 0.2, D0 + 3.6, 18.6, 1.4, 0.8);
    v.add(((): THREE.Mesh => { const m = new THREE.Mesh(boxGeo(V(0.82, D0 + 2, 18.55), V(0.9, D0 + 4.1, 18.63)), iron); m.castShadow = true; return m; })());
  }

  // ---- Brac ----
  {
    const b = new Batch(), lime = lam("limeW", () => ({ map: rep(paintGround("limeW", "#bca97f", ["rgba(150,132,92,.5)", "rgba(216,202,164,.55)", "rgba(120,130,84,.42)", "rgba(136,118,84,.4)"], (g, r) => {
      // bare karst: limestone slabs split by cracks, pebbles, dry grass
      for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 1024, n = 5 + Math.floor(r() * 4), R = 40 + r() * 70; g.beginPath(); for (let k = 0; k < n; k++) { const a = (k / n) * 6.28, q = R * (0.7 + r() * 0.5); g.lineTo(x + q * Math.cos(a), y + q * 0.7 * Math.sin(a)); } g.closePath(); g.fillStyle = "rgba(226,214,180,.8)"; g.fill(); g.strokeStyle = "rgba(70,56,40,.75)"; g.lineWidth = 3; g.stroke(); }
      pebbles(g, r, 120, ["#d6c8a6", "#a89a78", "#c2b48f"], 3, 9);
      for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = i % 3 ? "#8a8a48" : "#a39a58"; g.lineWidth = 2.6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 5, y - 12 - r() * 9); g.stroke(); } }
    }), 1, 1) }));
    const dry = lam("dryW", () => ({ map: stoneHD("dryW", ["#cbbd9c", "#bcae8c", "#d8cbab", "#ab9c7c"], "#7e7258") }));
    // the hill really steps down: each dry-stone terrace drops about a metre, opening the view to the Adriatic
    const TER: [number, number][] = [[4, 0], [12, -1.1], [21, -2.2], [32, -3.3], [45, -4.4], [60, -5.5]];
    const yAt = (z: number) => { let y = 0; for (const [z0, dy] of TER) if (z >= z0) y = dy; return y; };
    b.add(quadUp(-400, 400, -400, 12, 100, 51), lime);
    TER.slice(1).forEach(([z0, dy], i) => {
      const z1 = TER[i + 2]?.[0] ?? 76;
      b.add(quadUp(-400, 400, z0, z1, 100, (z1 - z0) / 8, dy), lime);
      b.add(boxGeo(V(-400, D0 + dy, z0 - 0.5), V(400, D0 + dy + 1.65, z0 + 0.1), 1.6), dry);
    });
    hills(b, lam("hillOlive", () => ({ color: "#8e9a5c" })), [[-200, -260, 240, 60, 110], [180, -300, 260, 70, 120], [-420, 40, 180, 40, 120]]);
    const r = rng(77);
    for (let i = 0; i < 80; i++) { const s = 0.12 + r() * 0.42, x = (r() - 0.5) * 36, z = -8 + r() * 15; if (Math.hypot(x, z) > 2) b.add(new THREE.BoxGeometry(s * 1.4, s, s).rotateY(r() * 3).translate(x, D0 + s * 0.3, z), dry); }
    // aromatic scrub, olives, cypress columns, stone houses with terracotta roofs, a chapel tower
    for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 44, z = -8 + r() * 66; if (Math.hypot(x, z) > 2.6) prop(b, kit, "plant_bushDetailed", x, D0 + yAt(z), z, 0.5 + r() * 0.5, r() * 6); }
    for (const [x, z, h] of [[-6, 8, 4], [6, 9, 4.5], [-13, 16, 5], [14, 18, 4.2], [-22, 26, 5], [24, 28, 4.6], [-8, 37, 4], [9, 40, 4.4], [-30, 6, 5], [31, 8, 4.5]] as const) prop(b, kit, "tree_fat", x, D0 + yAt(z), z, h, x);
    for (const [x, z, h] of [[-3.5, 16, 8], [-2.2, 17, 7], [18, 26, 9], [19.3, 27, 8], [-26, 40, 9], [32, 36, 9]] as const) prop(b, kit, "tree-high-round", x, D0 + yAt(z), z, h, 0);
    for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 16, z = -5 + r() * 9.5; if (Math.hypot(x, z) > 3.2) prop(b, kit, r() < 0.5 ? "plant_bush" : "plant_bushDetailed", x, D0, z, 0.35 + r() * 0.5, r() * 6); }
    for (let i = 0; i < 26; i++) { const s = 0.15 + r() * 0.35, x = (r() - 0.5) * 12, z = -4 + r() * 8; if (Math.hypot(x, z) > 2.8) b.add(new THREE.DodecahedronGeometry(s, 0).scale(1.3, 0.7, 1).translate(x, D0 + s * 0.3, z), dry); }
    house(b, -32, 26, Math.PI, 9, 7, 5, 0, D0 + yAt(26)); house(b, 30, 24, Math.PI, 9, 7, 5.6, 6, D0 + yAt(24)); house(b, 12, 52, Math.PI, 9, 7, 4.6, 4, D0 + yAt(52)); house(b, -14, 54, Math.PI, 10, 7, 5, 0, D0 + yAt(54)); house(b, -36, 52, Math.PI, 9, 7, 5, 6, D0 + yAt(52));
    const tw = lam("chapelB", () => ({ map: stoneHD("chapelB", ["#e6dabc", "#dbcdad", "#efe4c8"], "#a39572") })), cy = D0 + yAt(58);
    b.add(boxGeo(V(26, cy, 58), V(30, cy + 13, 62), 3), tw); b.add(new THREE.ConeGeometry(3, 3, 4).rotateY(Math.PI / 4), lam("roofCh", () => ({ map: roofHD("#c9775a"), side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(28, cy + 14.5, 60));
    // a shelled stone hut, shell holes and a Partisan supply dump near the hilltop
    const rm = rubbleM;
    b.add(boxGeo(V(-9, D0, 2.5), V(-5, D0 + 2.4, 2.9), 2), rm); b.add(boxGeo(V(-9, D0, -1), V(-8.6, D0 + 3.1, 2.5), 2), rm); b.add(boxGeo(V(-5.4, D0, 0.5), V(-5, D0 + 1.3, 2.5), 2), rm);
    crater(b, 1.5, 2.6, 0.75); crater(b, -3.2, -2.2, 0.9); crater(b, 4, -3.4, 0.7);
    for (const [x, z] of [[3.4, 0.8], [4.2, 0.4]] as const) barrel(b, x, D0, z, 0.95, "#5d6a50");
    crate(b, 3.1, D0, -1.1, 0.8, 0.5); crate(b, 4, D0, -1, 0.7, 1.2); crate(b, 3.5, D0 + 0.8, -1.05, 0.55, 0.1);
    fence(b, -18, 3.5, -10, 3.5, 0.9); fence(b, 6, 3.5, 18, 3.5, 0.9);
    // Adriatic islands
    hills(b, lam("hillIsl", () => ({ color: "#7f9a6a" })), [[-120, 190, 110, 22, 40], [70, 215, 150, 28, 44], [250, 190, 100, 18, 40]]);
    b.build(sets.brac);
    sea(sets.brac, -900, 900, 76, 900, -6);
    plume(sets.brac, [20, D0 - 2, 30], 8, 24, 10, 6, "#55535a");
  }

  // ---- camp ----
  let beam!: THREE.Mesh;
  {
    const c = sets.camp, b = new Batch(), mud = lam("mudW", () => ({ map: rep(paintGround("mudW", "#6e6252", ["rgba(90,78,62,.55)", "rgba(126,112,92,.45)", "rgba(60,76,110,.3)"], (g, r) => {
      // trodden yard: puddles holding the sky, boot marks, stones
      for (let i = 0; i < 14; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = "rgba(120,150,210,.55)"; g.beginPath(); g.ellipse(x, y, 30 + r() * 70, 12 + r() * 24, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(36,23,38,.6)"; g.lineWidth = 3; g.stroke(); }
      pebbles(g, r, 90, ["#8a7d6a", "#6f6452"], 4, 10);
    }), 100, 100) }));
    const post = lam("postW", () => ({ color: "#6d4f33" })), tar = lam("hutW", () => ({ map: rep(planksHD(), 3, 1) })), wire = lam("wireW", () => ({ color: "#26262e" }));
    b.add(quadUp(-400, 400, -400, 400, 1, 1), mud);
    for (let x = -40; x <= 40; x += 4) {
      b.add(boxGeo(V(x - 0.09, D0, 10), V(x + 0.09, D0 + 3.3, 10.18)), post);
      b.add(beamBetween(V(x, D0 + 3.2, 10.09), V(x, D0 + 3.9, 9.5), 0.07), post);
    }
    for (let i = 0; i < 8; i++) { const y = D0 + 0.4 + i * 0.42; b.add(boxGeo(V(-40, y, 10.07), V(40, y + 0.022, 10.09)), wire); }
    for (let i = 0; i < 8; i++) for (let k = -40; k < 40; k += 0.5) b.add(new THREE.BoxGeometry(0.1, 0.018, 0.018).rotateY(0.8).rotateZ(0.7).translate(k, D0 + 0.41 + i * 0.42, 10.08), wire);
    // huts behind the wire, watchtower, with windows lit below
    for (const [x, z] of [[-18, 26], [2, 28], [22, 26], [-30, 44], [-8, 46], [14, 46]] as const) {
      b.add(boxGeo(V(x - 8, D0, z), V(x + 8, D0 + 3, z + 6), 1), tar);
      const rf = lam("hutRoof", () => ({ map: roofHD("#6d6a74", true), side: THREE.DoubleSide }));
      b.add(quad(V(x - 8.3, D0 + 2.9, z - 0.3), V(x + 8.3, D0 + 2.9, z - 0.3), V(x + 8.3, D0 + 4.6, z + 3), V(x - 8.3, D0 + 4.6, z + 3)), rf);
      b.add(tri(V(x - 8, D0 + 3, z), V(x - 8, D0 + 3, z + 6), V(x - 8, D0 + 4.6, z + 3)), tar);
      for (let i = 0; i < 5; i++) { pane(c, x - 6 + i * 3, D0 + 1.6, z - 0.03, 0.8, 0.95, Math.PI); }
      pool(c, x, z - 3, 16, 7);
    }
    const tx = -4.5, tz = 13;
    for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]] as const) b.add(beamBetween(V(tx + dx * 1.5, D0, tz + dz * 1.5), V(tx + dx, D0 + 7, tz + dz), 0.2), post);
    b.add(boxGeo(V(tx - 1.7, D0 + 7, tz - 1.7), V(tx + 1.7, D0 + 8.3, tz + 1.7), 1), tar);
    b.add(new THREE.ConeGeometry(2.8, 1.4, 4).rotateY(Math.PI / 4), lam("towerRoof", () => ({ map: roofHD("#6d6a74", true), side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(tx, D0 + 10.2, tz));
    for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]] as const) b.add(boxGeo(V(tx + dx - 0.07, D0 + 8.3, tz + dz - 0.07), V(tx + dx + 0.07, D0 + 9.6, tz + dz + 0.07)), post);
    // the hole he comes out of, dirt thrown back from it
    b.add(new THREE.CircleGeometry(1.05, 28).rotateX(-Math.PI / 2).translate(0, D0 + 0.02, 0), lam("holeW", () => ({ color: "#1b1512" })));
    const r = rng(5);
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 1.15 + r() * 0.5, s = 0.18 + r() * 0.3; b.add(new THREE.SphereGeometry(s, 9, 7).translate(d * Math.cos(a), D0 + s * 0.3, d * Math.sin(a) + (Math.sin(a) < 0 ? 0.5 : 0)), mud); }
    // the yard: oil drums, a coal heap, a handcart, duckboards, a guard post, a lamp on the wire
    barrel(b, 5, D0, 7, 0.95, "#35383f"); barrel(b, 5.8, D0, 7.5, 0.95, "#35383f"); barrel(b, 5.3, D0, 6.2, 0.95, "#2a2c33"); crate(b, -4.6, D0, 5.5, 0.85, 0.3); crate(b, -5.5, D0, 5.8, 0.7, 1.1);
    const coal = lam("coalW", () => ({ color: "#26262e" })); for (let i = 0; i < 22; i++) { const a = i * 2.2, d = (i % 6) * 0.3; b.add(new THREE.DodecahedronGeometry(0.34, 0), coal, new THREE.Matrix4().makeTranslation(8.5 + d * Math.cos(a), D0 + 0.25 + (6 - i % 6) * 0.1, 3 + d * Math.sin(a))); }
    prop(b, kit, "cart", 3.3, D0, 3.8, 1.5, 0.8);
    for (let i = 0; i < 9; i++) b.add(boxGeo(V(-3.5, D0 + 0.02, 2 + i * 0.6), V(-2.2, D0 + 0.09, 2.3 + i * 0.6)), post);
    lamppost(b, c, -14, 9.4, true); lamppost(b, c, 9, 9.4, true); lamppost(b, c, 26, 9.4, true);
    for (const x of [-16, -1, 13]) { b.add(boxGeo(V(x - 0.04, D0 + 1, 9.9), V(x + 0.04, D0 + 1.6, 9.92)), post); }
    for (let k = -3; k <= 3; k++) { const coilX = k * 1.1, ring = new THREE.TorusGeometry(0.42, 0.02, 5, 14); b.add(ring, wire, new THREE.Matrix4().compose(V(coilX - 2.6, D0 + 0.4, 3.2), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 1.2 + k * 0.2), V(1, 1, 1))); b.add(ring, wire, new THREE.Matrix4().compose(V(coilX - 2.2, D0 + 0.42, 3.25), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 1.7 + k * 0.1), V(1, 1, 1))); }
    // the mountain road he walks out on: far outside the wire, firs along it, snow peaks behind
    b.add(quadUp(-300, 300, ROAD_Z - 2, ROAD_Z + 2, 1, 1, 0.012), lam("roadW", () => ({ color: "#8f7350" })));
    for (let i = 0; i < 26; i++) { const x = -60 + i * 4.8, z = ROAD_Z - 8 - (i % 3) * 3.5; prop(b, kit, "tree_cone", x, D0, z, 3.5 + (i % 4) * 0.7, x); }
    peaks(b, lam("alpR", () => ({ color: "#7d8a9e" })), lam("alpS", () => ({ color: "#f1f5f9" })), [[-60, -165, 26, 26], [-25, -175, 30, 32], [15, -168, 26, 24], [50, -178, 30, 30], [-95, -178, 30, 28], [85, -172, 28, 26]]);
    b.add(quadUp(-0.9, 2.3, ROAD_Z + 2, -2.5, 1, 1, 0.012), lam("roadW", () => ({ color: "#8f7350" })));
    for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, x = 0.7 + s * (3.4 + (i % 3) * 1.6), z = -12 - i * 4.6; prop(b, kit, "tree_cone", x, D0, z, 3.2 + (i % 4) * 0.7, x); }
    truck(b, -5.2, ROAD_Z - 0.2, Math.PI / 2, "#5b6138", "#6f7050"); lamppost(b, c, -3.4, ROAD_Z - 2.6, true); lamppost(b, c, 3.2, ROAD_Z - 2.6, true);
    b.build(c);
    // searchlight: an additive cone off the tower
    beam = new THREE.Mesh(new THREE.ConeGeometry(4.6, 26, 28, 1, true).translate(0, -13, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.32, 0.36, 0.42), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.position.set(tx, D0 + 9, tz); beam.rotation.z = -1.0; beam.rotation.y = 0.9; beam.layers.set(NOINK); c.add(beam);
    pane(c, tx + 0.2, D0 + 8.6, tz - 1.75, 0.8, 0.5, Math.PI, [5, 5, 4.5]);
    plume(c, [-2, D0 + 2, 36], 2, 8, 4, 2, "#2a2830");
    plume(c, [-2, D0 + 2, 36], 6, 18, 8, 4, "#2a2830");
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1, 8), lam("guardW", () => ({ color: "#3a4238" }))); guard.position.set(tx - 0.3, D0 + 8.8, tz - 1); c.add(guard);
  }

  // ---- Verona ----
  {
    const b = new Batch(), v = sets.verona;
    b.add(quadUp(-400, 400, -400, 400, 200, 200), cobble);
    arcade(b, 2.9, -30, 45, 1, "#d8a95f", 2); arcade(b, -2.9, -30, 45, -1, "#cc8a5c", 2);
    // cafe tables under the arches, laundry on lines across the street, a piazza fountain, flower boxes, an Allied flag
    for (const [x, z] of [[2.2, -2.2], [2.1, 4], [-2.2, 2], [-2.1, 9]] as const) {
      b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), lam("cafeT", () => ({ color: "#f0e6cc" })), new THREE.Matrix4().makeTranslation(x, D0 + 0.74, z));
      b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 8), lam("lampIron", () => ({ color: "#2b2d34" })), new THREE.Matrix4().makeTranslation(x, D0 + 0.37, z));
      for (const s of [-1, 1]) { b.add(boxGeo(V(x + s * 0.68 - 0.17, D0 + 0.42, z - 0.17), V(x + s * 0.68 + 0.17, D0 + 0.47, z + 0.17)), lam("cafeC", () => ({ color: "#3f6b4a" }))); b.add(boxGeo(V(x + s * 0.68 - 0.17, D0, z - 0.17), V(x + s * 0.68 - 0.13, D0 + 0.42, z - 0.13)), lam("lampIron", () => ({ color: "#2b2d34" }))); }
      b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 8), lam("cupW", () => ({ color: "#2f5f9a" })), new THREE.Matrix4().makeTranslation(x, D0 + 0.85, z));
    }
    const LC = ["#d9434a", "#f3efe2", "#3f6fb5", "#e0b84a", "#f3efe2"];
    for (const z of [11, 21, 33]) { b.add(boxGeo(V(-2.6, D0 + 7.3, z - 0.01), V(2.6, D0 + 7.32, z + 0.01)), lam("lampIron", () => ({ color: "#2b2d34" }))); for (let i = 0; i < 5; i++) b.add(new THREE.PlaneGeometry(0.72, 0.95), lam("wash" + LC[i], () => ({ color: LC[i], side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(-2 + i * 1, D0 + 6.82, z)); }
    const fst = lam("fountS", () => ({ map: stoneHD("fountS", ["#e0d3b4", "#d3c5a4", "#ecdfc2"], "#a39572") }));
    b.add(new THREE.CylinderGeometry(1.8, 1.9, 0.55, 18), fst, new THREE.Matrix4().makeTranslation(0, D0 + 0.28, 22)); b.add(new THREE.CylinderGeometry(0.18, 0.28, 2, 10), fst, new THREE.Matrix4().makeTranslation(0, D0 + 1.4, 22)); b.add(new THREE.SphereGeometry(0.6, 12, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), fst, new THREE.Matrix4().makeTranslation(0, D0 + 2.6, 22));
    lamppost(b, v, 2.5, 14); lamppost(b, v, -2.5, 18);
    barrel(b, 2.4, D0, 8.4, 0.9, "#5f6340"); crate(b, 2.3, D0, 9.3, 0.75, 0.2);
    house(b, -5, 54, Math.PI, 11, 8, 13, 1); house(b, 7, 56, Math.PI, 11, 8, 11, 5);
    const twI = lam("towerI", () => ({ map: rep(brick(), 2, 8) }));
    b.add(boxGeo(V(9, D0, 58), V(14, D0 + 30, 63), 2), twI); b.add(boxGeo(V(8.6, D0 + 30, 57.6), V(14.4, D0 + 31.2, 63.4)), lam("trimI", () => ({ color: "#efe3c8" })));
    // the Alps, with snow, close behind the city
    const rock = lam("alpR", () => ({ color: "#7d8a9e" })), cap = lam("alpS", () => ({ color: "#f1f5f9" }));
    peaks(b, rock, cap, [[-170, 330, 110, 150], [-70, 370, 120, 190], [60, 400, 130, 210], [180, 360, 110, 165], [290, 370, 110, 150], [-320, 390, 130, 170]]);
    for (const [x, z, h] of [[-5.2, 40, 9], [5.2, 42, 9], [-5, 50, 9], [5.4, 52, 9]] as const) prop(b, kit, "tree_cone", x, D0, z, h, 0);
    prop(b, kit, "stall-green", -2, D0, 15, 2.3, Math.PI / 2); prop(b, kit, "cart", 2, D0, 12.5, 1.6, 0.5);
    // American jeep: olive box body, windscreen, wheels, white star
    const ol = lam("jeepO", () => ({ color: "#5f6340" })), dk = lam("jeepD", () => ({ color: "#1f1f24" }));
    const jx = -0.2, jz = 8.5, wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16).rotateZ(Math.PI / 2);
    b.add(boxGeo(V(jx - 0.8, D0 + 0.45, jz - 1.6), V(jx + 0.8, D0 + 1.1, jz + 1.5)), ol);
    b.add(boxGeo(V(jx - 0.7, D0 + 1.1, jz - 1.6), V(jx + 0.7, D0 + 1.3, jz - 0.6)), ol);
    b.add(boxGeo(V(jx - 0.72, D0 + 1.3, jz - 0.58), V(jx + 0.72, D0 + 1.95, jz - 0.5)), ol);
    for (const [dx, dz] of [[-0.86, -1.1], [0.86, -1.1], [-0.86, 1.05], [0.86, 1.05]] as const) b.add(wheel, dk, new THREE.Matrix4().makeTranslation(jx + dx, D0 + 0.42, jz + dz));
    const star = ctex("usStar", 128, 128, (g) => { g.fillStyle = "#5f6340"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#f2efe4"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, R = i % 2 ? 22 : 56; g.lineTo(64 + R * Math.cos(a), 64 + R * Math.sin(a)); } g.closePath(); g.fill(); });
    b.add(quad(V(jx + 0.45, D0 + 0.5, jz - 1.62), V(jx - 0.45, D0 + 0.5, jz - 1.62), V(jx - 0.45, D0 + 1.1, jz - 1.62), V(jx + 0.45, D0 + 1.1, jz - 1.62)), lam("jeepS", () => ({ map: star })));
    b.build(v);
  }

  // ---- night sky ----
  const nStars = 500, sp = new Float32Array(nStars * 3), rs = rng(19);
  for (let i = 0; i < nStars; i++) { const a = rs() * Math.PI * 2, e = 0.12 + rs() * 1.2, R = 1000; sp[i * 3] = R * Math.cos(e) * Math.cos(a); sp[i * 3 + 1] = R * Math.sin(e); sp[i * 3 + 2] = R * Math.cos(e) * Math.sin(a); }
  const gs = new THREE.BufferGeometry(); gs.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(gs, new THREE.PointsMaterial({ color: new THREE.Color(2, 2, 2.2), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
  stars.layers.set(NOINK); stars.frustumCulled = false; stars.renderOrder = -0.8;
  void Pen;
  return { hookSmoke, bunting, post, battle, bombers, beam, flare, arrow, hedge, ramp, stars, flags };
};
