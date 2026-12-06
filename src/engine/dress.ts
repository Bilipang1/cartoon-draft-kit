// Harald world v4 set dressing (2026-11-06, user on v3: "the world looks empty", "the tents aren't tents at all").
// Small hand-built props the reference paintings fill every set with (refs 07/14 + the user's 08/09/17/23/25/28):
// crates, amphorae, baskets of fruit, firewood, cauldrons on tripods, braziers, torches, benches, awnings, laundry
// lines, wattle fences, rubble, sacks. Lit flames + their point lights go in a separate night group (world.ts shows it
// at night only). Every placement goes through nearLens so nothing lands in front of a lens.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, nearLens } from "./build";
import { ctex, rng, planksHD, jit } from "./paint";
import { staticSack } from "./sack3d";

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
/** v6 verifier: thin things whose shadows read as floating streaks (guy ropes) are built without shadows */
export const NOCAST = new Batch();
export const at = (x: number, y: number, z: number, yaw = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s));
const atE = (x: number, y: number, z: number, e: THREE.Euler, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(e), V(s, s, s));
const tr = (m: THREE.Matrix4, x: number, y: number, z: number) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z));
/** a stick from a to b (radius r): beams, guy ropes, poles, tripod legs */
export const stick = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, r: number, m: THREE.Material, sides = 6) => {
  const d = c.clone().sub(a), L = d.length();
  b.add(new THREE.CylinderGeometry(r, r, L, sides).translate(0, L / 2, 0), m, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)));
};
/** a lumpy rock (smooth, not the faceted crystal of v3) */
export const ROCK_GEO = (() => {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x * 3.1 + y * 2.3) + 0.1 * Math.cos(z * 4.1 - x) + 0.05 * Math.sin(y * 7 + z * 5); p.setXYZ(i, x * k, Math.max(-0.35, y) * k * 0.78, z * k); }
  g.computeVertexNormals(); return g;
})();

// ---------------- painted surfaces ----------------
const crateTex = () => ctex("dCrate", 256, 256, (g, r) => {
  g.fillStyle = "#5a3a26"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) { g.fillStyle = jit(r, "#a87a4e", 0.12); g.fillRect(4, y + 3, 248, 58); for (let k = 0; k < 5; k++) { g.strokeStyle = "rgba(70,44,28,.35)"; g.lineWidth = 1.5; const yy = y + U(r, 8, 56); g.beginPath(); g.moveTo(6, yy); g.bezierCurveTo(80, yy + U(r, -6, 6), 170, yy + U(r, -6, 6), 250, yy); g.stroke(); } }
  g.fillStyle = "#7a5234"; g.fillRect(0, 0, 26, 256); g.fillRect(230, 0, 26, 256); g.fillRect(0, 0, 256, 22); g.fillRect(0, 234, 256, 22);
  g.strokeStyle = "rgba(40,24,18,.9)"; g.lineWidth = 5; g.strokeRect(2, 2, 252, 252);
  g.fillStyle = "#3a3440"; for (const [x, y] of [[13, 11], [243, 11], [13, 245], [243, 245]]) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
});
const canvasTex = (key: string, base: string, hem?: string) => ctex(key, 256, 512, (g, r) => {
  // u (x) runs ridge -> eave, v (y) along the tent: weathered panels sewn ridge-to-eave, grime + mud toward the hem
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,74,52,.06)" : "rgba(255,250,232,.06)"; g.beginPath(); g.ellipse(U(r, 0, 256), U(r, 0, 512), U(r, 3, 12), U(r, 2, 8), U(r, 0, 3), 0, TAU); g.fill(); } // fine weave mottling (v4b: big blotches read as polka dots)
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(255,250,235,.22)"); gr.addColorStop(0.5, "rgba(0,0,0,0)"); gr.addColorStop(0.85, "rgba(90,66,44,.35)"); gr.addColorStop(1, "rgba(70,50,32,.7)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 128) { g.strokeStyle = "rgba(60,44,30,.8)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y + 2); g.lineTo(256, y + 2); g.stroke(); g.strokeStyle = "rgba(255,250,232,.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 6); g.lineTo(256, y + 6); g.stroke(); }
  for (let i = 0; i < 2; i++) { const x = U(r, 30, 170), y = U(r, 20, 420), w = U(r, 40, 70), h = U(r, 40, 80); g.fillStyle = jit(r, base, 0.14, 8, 0.2); g.fillRect(x, y, w, h); g.strokeStyle = "rgba(70,54,38,.55)"; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(x, y, w, h); g.setLineDash([]); }
  if (hem) { g.fillStyle = hem; g.fillRect(222, 0, 34, 512); g.fillStyle = "rgba(255,230,150,.6)"; g.fillRect(226, 0, 4, 512); }
});
const fruitM = ["#f2a032", "#f4d23a", "#d84a3a", "#8a4ab0", "#7aa83a"].map((c, i) => () => lam("dFruit" + i, () => ({ color: c })));
const M = {
  wood: () => lam("oakHD", () => ({ map: planksHD() })),
  dark: () => lam("sicDarkWood", () => ({ color: "#5a3e2c" })),
  pale: () => lam("dPaleWood", () => ({ color: "#a8804e" })),
  crate: () => lam("dCrateM", () => ({ map: crateTex() })),
  clay: () => lam("dClay", () => ({ color: "#c8743e" })),
  clay2: () => lam("dClay2", () => ({ color: "#d89a5c" })),
  wicker: () => lam("dWicker", () => ({ color: "#c09050" })),
  iron: () => lam("darkIron", () => ({ color: "#3e3a44" })),
  rope: () => lam("dRope", () => ({ color: "#c8b080" })),
  rock: () => lam("dRock", () => ({ color: "#b4a68e" })),
  ash: () => lam("sicAsh", () => ({ color: "#6a6470" })),
  char: () => lam("sicChar", () => ({ color: "#3a3034" })),
  ember: () => new THREE.MeshBasicMaterial({ color: "#ff7a2a" }),
};
export const TENT_CANVAS = [
  () => lam("dTent0", () => ({ map: canvasTex("dTentT0", "#cdb68c"), side: THREE.DoubleSide })),
  () => lam("dTent1", () => ({ map: canvasTex("dTentT1", "#b4ab8a"), side: THREE.DoubleSide })),
  () => lam("dTent2", () => ({ map: canvasTex("dTentT2", "#c4a47a"), side: THREE.DoubleSide })),
];
/** scene D v2 (user: "make it look like a chief tent"): cream canvas sewn with broad red bands (ridge to eave), a gold-edged red hem */
const chiefTex = () => ctex("dTentChiefT3", 256, 512, (g, r) => {
  g.drawImage(canvasTex("dTentChiefT", "#e6d6b0").image as CanvasImageSource, 0, 0);
  for (let y = 0; y < 512; y += 256) { g.fillStyle = "rgba(138,52,50,.5)"; g.fillRect(0, y + 110, 222, 18); g.fillStyle = "rgba(200,160,90,.45)"; g.fillRect(0, y + 107, 222, 2); g.fillRect(0, y + 129, 222, 2); } // (v2a 48 px bands at .88 swamped the frame: background stays muted, 60-30-10)
  g.fillStyle = "#8e2630"; g.fillRect(222, 0, 34, 512); g.fillStyle = "#e0b45a"; g.fillRect(224, 0, 5, 512);
  for (let y = 10; y < 512; y += 32) { g.fillStyle = "#e0b45a"; g.beginPath(); g.moveTo(240, y); g.lineTo(248, y + 8); g.lineTo(240, y + 16); g.lineTo(232, y + 8); g.closePath(); g.fill(); }
  void r;
});
export const CHIEF_CANVAS = () => lam("dTentChief3", () => ({ map: chiefTex(), side: THREE.DoubleSide }));
const FLAME = new THREE.MeshBasicMaterial({ color: "#ffc04a", toneMapped: false });
const FLAME_IN = new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false });

// ---------------- the tent (ref 25) ----------------
/** a grid surface: P(u, v) for u, v in 0..1, uv = (u, v * vScale) */
const grid = (nu: number, nv: number, P: (u: number, v: number) => THREE.Vector3, vScale: number) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = P(u, v); pos.push(p.x, p.y, p.z); uv.push(u, v * vScale); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const triGeo = (pts: THREE.Vector3[], uvs: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.x, p.y, p.z]), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return g; };
/** a carved beast head for the chief's gable boards (ref 25): a flat profile, extruded */
const HEAD_GEO = (() => {
  const s = new THREE.Shape(); s.moveTo(-0.07, 0); s.lineTo(-0.08, 0.26); s.quadraticCurveTo(-0.06, 0.38, 0.04, 0.4); s.lineTo(0.22, 0.36); s.lineTo(0.24, 0.3); s.lineTo(0.08, 0.27); s.quadraticCurveTo(0.1, 0.14, 0.07, 0); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }).translate(0, 0, -0.04);
})();
/** an A-frame tent: base on y, front (door) toward local +z. Two sagging canvas slopes meeting at the ridge pole, a closed
 *  back gable, a front gable split by the door with its flaps tied back, crossed gable timbers rising ~0.7 m over the ridge,
 *  guy ropes + pegs, a hem of mud. w = width at the ground, l = length, h = ridge height. */
export const tent = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, l: number, h: number, kind = 0, chief = false, doorHW?: number) => {
  if (!chief && nearLens(x, z, Math.max(w, l) * 0.8 + 3.2, y + h + 1)) return false; // r1: the chief's tent stays (the spy peeks in at its door) // v5: no tent filling half the camp frame
  const T = at(x, y, z, yaw), cm = chief ? CHIEF_CANVAS() : TENT_CANVAS[kind % 3](), hw = w / 2;
  // the slopes: u 0 = ridge .. 1 = eave; the canvas sags between the end frames and flares a little at the hem
  for (const s of [-1, 1]) {
    const P = (u: number, v: number) => { const sag = 0.1 * Math.sin(Math.PI * u) * (0.4 + 0.6 * Math.sin(Math.PI * v)), ex = s * hw * u, ey = h * (1 - u), nx = s * h, ny = hw, nl = Math.hypot(nx, ny);
      return V(ex - (nx / nl) * sag + s * 0.12 * u ** 6, ey - (ny / nl) * sag, (v - 0.5) * (l + 0.12)); };
    b.add(grid(6, 10, P, l / 2.2), cm, T);
  }
  // the back gable, closed
  b.add(triGeo([V(-hw, 0, -l / 2), V(hw, 0, -l / 2), V(0, h, -l / 2)], [1, 0, 1, 1, 0, 0.5]), cm, T);
  // the front gable: two panels either side of the door; the door flaps tied back as folds at the frame
  const dw = doorHW ?? w * 0.14; // scene D v1: the chief's door is wide (story.ts DOOR_HW) and closed by a moving cloth (sicily.ts DYN.flap)
  for (const s of [-1, 1]) {
    b.add(triGeo([V(s * hw, 0, l / 2), V(s * dw, 0, l / 2), V(0, h, l / 2)], [1, 0, 1, 0.3, 0, 0.5]), cm, T);
    if (chief) continue; // its door cloth hangs loose and moves (DYN.flap), no tied-back flaps
    b.add(triGeo([V(s * dw, 0, l / 2 + 0.01), V(s * (dw + w * 0.16), 0, l / 2 + 0.22), V(0, h * 0.97, l / 2 + 0.02)], [1, 0, 1, 0.3, 0, 0.5]), cm, T); // the tied-back flap
    stick(b, V(s * (dw + w * 0.09), h * 0.4, l / 2 + 0.16).applyMatrix4(T), V(s * (dw + w * 0.04), h * 0.46, l / 2 + 0.08).applyMatrix4(T), 0.03, M.rope()); // the tie
  }
  if (!chief) b.add(triGeo([V(-dw, 0, l / 2 - 0.25), V(dw, 0, l / 2 - 0.25), V(0, h * 0.9, l / 2 - 0.25)], [0, 0, 1, 0, 0.5, 1]), lam("sicTentDark", () => ({ color: "#2e2630", side: THREE.DoubleSide })), T); // the dark inside
  // the ridge pole + the crossed gable timbers at both ends, rising past the ridge (carved beast heads on the chief's)
  stick(b, V(0, h + 0.04, -l / 2 - 0.3).applyMatrix4(T), V(0, h + 0.04, l / 2 + 0.3).applyMatrix4(T), 0.06, M.dark());
  const bw = chief ? 0.09 : 0.07, over = chief ? 0.85 : 0.6;
  for (const sz of [-1, 1]) for (const s of [-1, 1]) {
    const a = V(s * (hw + 0.05), 0, sz * (l / 2 + 0.06)), top = V(0, h, sz * (l / 2 + 0.06)), d = top.clone().sub(a).normalize(), e = top.clone().addScaledVector(d, over);
    const L = e.distanceTo(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
    const m4 = T.clone().multiply(new THREE.Matrix4().compose(a, q, V(1, 1, 1)));
    b.add(boxGeo(V(-bw, 0, -0.05), V(bw, L, 0.05)), M.dark(), m4);
    // the board from the -x eave ends on the +x side of the ridge: its head faces +x (mirrored by a turn, not a flip)
    if (chief) b.add(HEAD_GEO, M.dark(), T.clone().multiply(new THREE.Matrix4().compose(e, new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -s * 0.25).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s > 0 ? Math.PI : 0)), V(1.3, 1.3, 1.3))));
  }
  // guy ropes + pegs along both eaves
  for (const s of [-1, 1]) for (const zz of chief ? [-0.35, 0, 0.35] : [-0.3, 0.3]) {
    const a = V(s * hw * 0.55, h * 0.45, zz * l), p = V(s * (hw + 0.9), 0.02, zz * l);
    stick(NOCAST, a.applyMatrix4(T), p.clone().applyMatrix4(T), chief ? 0.03 : 0.014, M.rope(), chief ? 6 : 4); // scene D v2: the chief's 1.4 cm rope broke into a dotted line near the lens
    b.add(new THREE.CylinderGeometry(0.03, 0.02, 0.3, 5).translate(0, 0.1, 0), M.pale(), tr(T, p.x, 0, p.z));
  }
  return true;
};

// ---------------- small props ----------------
export const crate = (b: Batch, x: number, y: number, z: number, yaw: number, s = 0.6) => { if (nearLens(x, z, s + 0.3, y + s)) return; b.add(boxGeo(V(-s / 2, 0, -s / 2), V(s / 2, s, s / 2), 0, false), M.crate(), at(x, y, z, yaw)); };
/** a stack of crates, the top one turned */
export const crates = (b: Batch, x: number, y: number, z: number, yaw: number, seed: number) => {
  const r = rng(seed); crate(b, x, y, z, yaw, 0.62); if (r() < 0.7) crate(b, x + 0.66 * Math.cos(yaw), y, z - 0.66 * Math.sin(yaw), yaw + 0.1, 0.55); if (r() < 0.6) crate(b, x + 0.1, y + 0.62, z, yaw + U(r, 0.2, 0.6), 0.5);
};
const AMPH = (() => { const pts = [[0, 0], [0.06, 0.02], [0.1, 0.12], [0.2, 0.4], [0.22, 0.55], [0.18, 0.75], [0.09, 0.9], [0.08, 1.05], [0.11, 1.1], [0.0, 1.1]].map(([a, c]) => new THREE.Vector2(a, c)); return new THREE.LatheGeometry(pts, 16); })();
const JAR = (() => { const pts = [[0, 0], [0.16, 0.02], [0.26, 0.2], [0.27, 0.36], [0.2, 0.5], [0.14, 0.55], [0.16, 0.6], [0, 0.6]].map(([a, c]) => new THREE.Vector2(a, c)); return new THREE.LatheGeometry(pts, 16); })();
/** an amphora (lean = leaning on a wall) or a squat oil jar */
export const amphora = (b: Batch, x: number, y: number, z: number, s = 1, lean = 0, jar = false, k = 0) => {
  if (nearLens(x, z, 0.5 * s, y + s)) return;
  const m = lean ? atE(x, y, z, new THREE.Euler(lean, k, 0, "YXZ"), s) : at(x, y, z, k, s);
  b.add(jar ? JAR : AMPH, k % 2 ? M.clay2() : M.clay(), m);
  if (!jar) for (const sd of [-1, 1]) b.add(new THREE.TorusGeometry(0.08, 0.018, 5, 10, Math.PI).rotateZ(-Math.PI / 2).translate(sd * 0.1, 0.92, 0), k % 2 ? M.clay2() : M.clay(), m);
};
/** a round wicker basket heaped with fruit / bread (k picks the colour) */
export const basket = (b: Batch, x: number, y: number, z: number, k: number, s = 1) => {
  if (nearLens(x, z, 0.4 * s, y + 0.5)) return;
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.22 * s, 0.26 * s, 14, 1, true).translate(0, 0.13 * s, 0), lam("dWicker2", () => ({ color: "#c09050", side: THREE.DoubleSide })), at(x, y, z));
  b.add(new THREE.TorusGeometry(0.3 * s, 0.025 * s, 5, 16).rotateX(Math.PI / 2), M.dark(), at(x, y + 0.26 * s, z));
  const r = rng(k * 31 + Math.round(x * 10)), fm = fruitM[k % fruitM.length]();
  for (let i = 0; i < 9; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.2 * s; b.add(new THREE.SphereGeometry(0.075 * s, 10, 8), fm, at(x + Math.cos(a) * d, y + 0.26 * s + (0.09 - d * 0.4) * s, z + Math.sin(a) * d)); }
};
/** a bound bundle of firewood lying on its side */
export const firewood = (b: Batch, x: number, y: number, z: number, yaw: number, n = 9) => {
  if (nearLens(x, z, 0.9, y + 0.6)) return;
  const r = rng(Math.round(x * 7 + z * 13)), T = at(x, y, z, yaw);
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 4), c = i % 4; b.add(new THREE.CylinderGeometry(0.06, 0.07, U(r, 0.95, 1.25), 6).rotateZ(Math.PI / 2), i % 3 ? M.pale() : M.dark(), tr(T, U(r, -0.08, 0.08), 0.07 + row * 0.12, -0.2 + c * 0.13 + row * 0.06)); }
  for (const xx of [-0.3, 0.3]) b.add(new THREE.TorusGeometry(0.24, 0.02, 4, 12).rotateY(Math.PI / 2), M.rope(), tr(T, xx, 0.18, 0));
};
/** a cauldron hanging from a tripod over a fire ring; lit = flames + embers (night group) */
export const cookFire = (b: Batch, x: number, y: number, z: number, seed: number, night?: Batch, lights?: THREE.Object3D) => {
  if (nearLens(x, z, 1.4, y + 2)) return;
  const r = rng(seed);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; b.add(ROCK_GEO, M.rock(), atE(x + Math.cos(a) * 0.72, y + 0.04, z + Math.sin(a) * 0.72, new THREE.Euler(0, r() * TAU, 0), 0.17 + 0.05 * r())); }
  b.add(new THREE.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2), M.ash(), at(x, y + 0.03, z));
  for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.75, 5).rotateZ(Math.PI / 2), M.char(), at(x, y + 0.08, z, r() * TAU));
  const top = V(x, y + 1.75, z);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; stick(b, V(x + Math.cos(a) * 0.95, y, z + Math.sin(a) * 0.95), top.clone().add(V(Math.cos(a) * 0.05, 0.12, Math.sin(a) * 0.05)), 0.035, M.dark()); }
  stick(b, top, V(x, y + 1.05, z), 0.01, M.iron(), 4);
  b.add(new THREE.SphereGeometry(0.3, 14, 10, 0, TAU, Math.PI / 2 - 0.15, Math.PI / 2 + 0.15), lam("dCauldron", () => ({ color: "#3a363e", side: THREE.DoubleSide })), at(x, y + 0.95, z));
  b.add(new THREE.TorusGeometry(0.3, 0.03, 5, 16).rotateX(Math.PI / 2), M.iron(), at(x, y + 0.98, z));
  if (night && lights) flame(night, lights, x, y + 0.08, z, 0.55, seed, 5);
};
/** every lit flame (sicily.ts hands them to cast.ts's night glow halos) */
export const FLAME_PTS: [number, number, number][] = [];
/** a fire's flames: two nested ragged cones + a warm point light (night only) */
export const flame = (night: Batch, lights: THREE.Object3D, x: number, y: number, z: number, s: number, seed: number, R = 7, I = 0.8) => {
  const r = rng(seed);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + r(), d = k ? 0.16 * s : 0, hh = s * (k ? U(r, 0.5, 0.8) : 1.05); night.add(new THREE.ConeGeometry(0.2 * s, hh, 7).translate(0, hh / 2, 0), FLAME, at(x + Math.cos(a) * d, y, z + Math.sin(a) * d, r())); }
  night.add(new THREE.ConeGeometry(0.11 * s, 0.55 * s, 6).translate(0, 0.27 * s, 0), FLAME_IN, at(x, y + 0.02, z));
  night.add(new THREE.CircleGeometry(0.5 * s, 14).rotateX(-Math.PI / 2), M.ember(), at(x, y + 0.01, z));
  const l = new THREE.PointLight(new THREE.Color(0.95, 0.6, 0.26), I, R); l.position.set(x, y + 0.6 * s + 0.3, z); lights.add(l); /* v4a: (1, .5, .18) at full turned the canvas pink. scene D v1: this was swallowed by the comment, so no flame lit anything */
  FLAME_PTS.push([x, y + 0.45 * s, z]);
};
/** a candle's flame tip (night group, no light of its own) */
export const flameTip = (night: Batch, x: number, y: number, z: number) => { night.add(new THREE.ConeGeometry(0.03, 0.09, 5).translate(0, 0.045, 0), FLAME_IN, at(x, y, z)); };
/** a standing torch on a pole (iron cup), lit at night */
export const torch = (b: Batch, x: number, y: number, z: number, h: number, night?: Batch, lights?: THREE.Object3D, seed = 1, R = 4.2, I = 0.8) => {
  if (nearLens(x, z, 0.4, y + h)) return;
  b.add(new THREE.CylinderGeometry(0.035, 0.045, h, 6).translate(0, h / 2, 0), M.dark(), at(x, y, z));
  b.add(new THREE.CylinderGeometry(0.12, 0.06, 0.22, 8, 1, true).translate(0, 0.11, 0), lam("dIronDS", () => ({ color: "#3e3a44", side: THREE.DoubleSide })), at(x, y + h, z));
  if (night && lights) flame(night, lights, x, y + h + 0.08, z, 0.38, seed, R, I);
};
/** an iron brazier on three legs (wall-walk, gate, the chief's tent) */
export const brazier = (b: Batch, x: number, y: number, z: number, night?: Batch, lights?: THREE.Object3D, seed = 3) => {
  if (nearLens(x, z, 0.6, y + 1.2)) return;
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; stick(b, V(x + Math.cos(a) * 0.36, y, z + Math.sin(a) * 0.36), V(x + Math.cos(a) * 0.2, y + 0.8, z + Math.sin(a) * 0.2), 0.025, M.iron(), 5); }
  b.add(new THREE.CylinderGeometry(0.34, 0.2, 0.3, 12, 1, true).translate(0, 0.15, 0), lam("dIronDS", () => ({ color: "#3e3a44", side: THREE.DoubleSide })), at(x, y + 0.78, z));
  b.add(new THREE.TorusGeometry(0.34, 0.03, 5, 14).rotateX(Math.PI / 2), M.iron(), at(x, y + 1.08, z));
  b.add(new THREE.CircleGeometry(0.3, 12).rotateX(-Math.PI / 2), M.char(), at(x, y + 1.0, z));
  if (night && lights) flame(night, lights, x, y + 1.0, z, 0.5, seed, 4.8);
};
/** a plank bench on two trestle legs */
export const bench = (b: Batch, x: number, y: number, z: number, yaw: number, L = 1.6) => {
  if (nearLens(x, z, L / 2 + 0.3, y + 0.6)) return;
  const T = at(x, y, z, yaw); b.add(boxGeo(V(-L / 2, 0.42, -0.17), V(L / 2, 0.5, 0.17)), M.wood(), T);
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.05, 0, -0.15), V(0.05, 0.42, 0.15)), M.dark(), tr(T, s * (L / 2 - 0.15), 0, 0));
};
/** a heap of sacks (grain / flour), the engine's sack mesh */
export const sacks = (b: Batch, x: number, y: number, z: number, n: number, seed: number) => {
  if (nearLens(x, z, 0.9, y + 0.8)) return;
  const r = rng(seed), parts = staticSack("plain"); // the sack mesh is a unit-radius body: 0.32 = a 0.6 m grain sack
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = i ? U(r, 0.34, 0.48) : 0, s = U(r, 0.85, 1.05) * 0.32, m = new THREE.Matrix4().compose(V(x + Math.cos(a) * d, y + (i > 2 ? 0.3 : 0), z + Math.sin(a) * d), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * TAU), V(s, s, s));
    for (const [g, mt] of parts) b.add(g, mt, m); }
};
/** a cloth awning on two poles over a door or a stall (stripe = a second colour), front edge scalloped */
const awningTex = (a: string, c: string) => ctex("dAwn" + a + c, 256, 256, (g) => {
  for (let x = 0; x < 256; x += 64) { g.fillStyle = a; g.fillRect(x, 0, 32, 230); g.fillStyle = c; g.fillRect(x + 32, 0, 32, 230); }
  g.clearRect(0, 200, 256, 56); for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? c : a; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 32, 200); g.arc(x + 16, 200, 16, 0, Math.PI); g.closePath(); g.fill(); }
  g.strokeStyle = "rgba(50,30,30,.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 2); g.lineTo(256, 2); g.stroke();
});
export const awning = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, d: number, h: number, cols: [string, string]) => {
  const T = at(x, y, z, yaw);
  const g = new THREE.PlaneGeometry(w, d * 1.06, 6, 3).rotateX(-Math.PI / 2 + 0.32); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.05 * Math.sin(((p.getX(i) / w) + 0.5) * Math.PI * 3) ** 2);
  g.computeVertexNormals();
  b.add(g, lam("dAwnM" + cols.join(""), () => ({ map: awningTex(...cols), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), tr(T, 0, h, d / 2));
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.035, 0.035, h - 0.15, 6).translate(0, (h - 0.15) / 2, 0), M.dark(), tr(T, s * (w / 2 - 0.05), 0, d * 0.98));
};
/** a laundry line between two points with cloths pegged on it (refs 08/09) */
export const laundry = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, seed: number) => {
  const r = rng(seed), n = 7, cols = ["#f4efe2", "#dfe6ee", "#efe0c0", "#f4efe2", "#a9bfd8", "#e8d6b0"] // undyed linen + pale blue (v4a: bright squares read as bunting);
  const pt = (t: number) => a.clone().lerp(c, t).add(V(0, -0.35 * Math.sin(Math.PI * t), 0));
  for (let k = 0; k < n; k++) stick(b, pt(k / n), pt((k + 1) / n), 0.008, M.rope(), 4);
  const yaw = Math.atan2(c.x - a.x, c.z - a.z) + Math.PI / 2;
  for (let k = 1; k < n; k++) { if (r() < 0.25) continue; const p = pt(k / n), w = U(r, 0.35, 0.6), h = U(r, 0.45, 0.85), g = new THREE.PlaneGeometry(w, h, 3, 3).translate(0, -h / 2, 0); const pp = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) pp.setZ(i, 0.04 * Math.sin(pp.getX(i) * 9 + k)); g.computeVertexNormals();
    b.add(g, lam("dCloth" + (k % cols.length), () => ({ color: cols[k % cols.length], side: THREE.DoubleSide })), at(p.x, p.y, p.z, yaw)); }
};
/** a wattle fence run from a to b (camp pens, gardens): stakes + woven rails */
export const fence = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, h = 0.9) => {
  const L = a.distanceTo(c), n = Math.max(2, Math.round(L / 1.1)), yaw = Math.atan2(c.x - a.x, c.z - a.z);
  for (let k = 0; k <= n; k++) { const p = a.clone().lerp(c, k / n); if (nearLens(p.x, p.z, 0.5, p.y + h)) return; b.add(new THREE.CylinderGeometry(0.035, 0.045, h + 0.1, 5).translate(0, (h + 0.1) / 2, 0), M.dark(), at(p.x, p.y - 0.05, p.z)); }
  for (const yy of [0.3, 0.55, 0.8].map((t) => t * h)) b.add(new THREE.CylinderGeometry(0.03, 0.03, L, 5).rotateX(Math.PI / 2).translate(0, 0, L / 2), M.pale(), at(a.x, a.y + yy, a.z, yaw));
};
/** a spear rack: a frame with spears standing in it (ref 25) */
export const spearRack = (b: Batch, x: number, y: number, z: number, yaw: number, n = 6) => {
  if (nearLens(x, z, 1.2, y + 2.8)) return;
  const T = at(x, y, z, yaw), L = n * 0.24 + 0.3;
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.05, 0, -0.05), V(0.05, 1.4, 0.05)), M.dark(), tr(T, s * L / 2, 0, 0));
  b.add(boxGeo(V(-L / 2, 1.2, -0.04), V(L / 2, 1.28, 0.04)), M.dark(), T); b.add(boxGeo(V(-L / 2, 0.3, -0.04), V(L / 2, 0.36, 0.04)), M.dark(), T);
  for (let k = 0; k < n; k++) { const xx = -L / 2 + 0.27 + k * 0.24, m = tr(T, xx, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(0.04 * (k % 2 ? 1 : -1)));
    b.add(new THREE.CylinderGeometry(0.02, 0.022, 2.4, 5).translate(0, 1.2, 0), M.pale(), m); b.add(new THREE.ConeGeometry(0.045, 0.32, 4).translate(0, 2.56, 0), lam("dSteel", () => ({ color: "#b8c0cc" })), m); }
};
/** a pile of throwing stones on the wall-walk */
export const stonePile = (b: Batch, x: number, y: number, z: number, n: number, seed: number) => {
  if (nearLens(x, z, 0.8, y + 0.7)) return;
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.5, s = U(r, 0.12, 0.2); b.add(ROCK_GEO, M.rock(), atE(x + Math.cos(a) * d, y + s * 0.5 + (0.5 - d) * 0.45, z + Math.sin(a) * d, new THREE.Euler(r(), r() * TAU, r()), s)); }
};
/** a hanging lantern on an iron wall bracket (night: lit) */
export const wallLamp = (b: Batch, x: number, y: number, z: number, nx: number, nz: number, night?: Batch, lights?: THREE.Object3D) => {
  const yaw = Math.atan2(nx, nz);
  b.add(boxGeo(V(-0.025, -0.025, 0), V(0.025, 0.025, 0.5)), M.iron(), at(x, y, z, yaw));
  const px = x + nx * 0.45, pz = z + nz * 0.45;
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.28, 6).translate(0, -0.24, 0), lam("dLampGlass", () => ({ color: "#e8c06a" })), at(px, y, pz));
  b.add(new THREE.ConeGeometry(0.15, 0.14, 6).translate(0, -0.04, 0), M.iron(), at(px, y, pz));
  if (night && lights) { night.add(new THREE.SphereGeometry(0.09, 8, 6), FLAME_IN, at(px, y - 0.24, pz)); const l = new THREE.PointLight(new THREE.Color(1, 0.55, 0.22), 1, 5); l.position.set(px, y - 0.3, pz); lights.add(l); }
};
/** a vertical hanging banner on a tower face (the Byzantine red + gold cross), top at (x, y, z), facing (nx, nz) */
const hangTex = () => ctex("dHangBanner", 256, 768, (g) => {
  g.fillStyle = "#a8283a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 680); g.lineTo(128, 768); g.lineTo(0, 680); g.closePath(); g.fill();
  g.save(); g.clip(); g.fillStyle = "#e2b14a"; g.fillRect(0, 0, 256, 26); g.fillRect(0, 0, 14, 768); g.fillRect(242, 0, 14, 768);
  g.fillRect(110, 150, 36, 330); g.fillRect(50, 240, 156, 34); for (const [x, y] of [[128, 150], [128, 480], [50, 257], [206, 257]]) { g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); }
  g.fillStyle = "rgba(0,0,0,.08)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 768); g.restore();
  g.strokeStyle = "rgba(36,22,38,.85)"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 680); g.lineTo(128, 768); g.lineTo(0, 680); g.closePath(); g.stroke();
});
export const hangBanner = (b: Batch, x: number, y: number, z: number, nx: number, nz: number, w = 1.6, h = 4.8) => {
  const yaw = Math.atan2(nx, nz), g = new THREE.PlaneGeometry(w, h, 6, 4).translate(0, -h / 2, 0), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 5) * (-p.getY(i) / h));
  g.computeVertexNormals();
  b.add(g, lam("dHangM", () => ({ map: hangTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), at(x + nx * 0.12, y, z + nz * 0.12, yaw));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, w + 0.3, 6).rotateZ(Math.PI / 2), M.dark(), at(x + nx * 0.14, y + 0.02, z + nz * 0.14, yaw));
};
/** a cart (two big wheels, plank bed, shafts down) */
export const cart = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  if (nearLens(x, z, 2.2, y + 1.4)) return;
  const T = at(x, y, z, yaw);
  b.add(boxGeo(V(-0.7, 0.75, -1.1), V(0.7, 0.85, 1.1)), M.wood(), T);
  for (const s of [-1, 1]) { b.add(boxGeo(V(-0.04, 0.85, -1.1), V(0.04, 1.2, 1.1)), M.wood(), tr(T, s * 0.68, 0, 0)); b.add(new THREE.TorusGeometry(0.52, 0.06, 6, 18).rotateY(Math.PI / 2), M.dark(), tr(T, s * 0.82, 0.55, 0.1)); for (let k = 0; k < 4; k++) b.add(boxGeo(V(-0.025, -0.5, -0.03), V(0.025, 0.5, 0.03)), M.dark(), tr(T, s * 0.82, 0.55, 0.1).multiply(new THREE.Matrix4().makeRotationX((k * Math.PI) / 4))); }
  for (const s of [-1, 1]) stick(b, V(s * 0.4, 0.78, 1.1).applyMatrix4(T), V(s * 0.35, 0.05, 2.7).applyMatrix4(T), 0.04, M.dark());
  sacks(b, ...(V(0, 0.86, -0.3).applyMatrix4(T).toArray() as [number, number, number]), 3, Math.round(x * 3 + z));
};
/** grape vine pergola over a doorway / a terrace (ref 23): two posts, beams, leafy clumps + grape bunches on top */
export const pergola = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, d: number, h: number, seed: number) => {
  if (nearLens(x, z, Math.max(w, d) * 0.6, y + h + 0.6)) return;
  const T = at(x, y, z, yaw), r = rng(seed), leaf = [lam("dVine0", () => ({ color: "#5f9a3c" })), lam("dVine1", () => ({ color: "#4a8034" })), lam("dVine2", () => ({ color: "#7aae4a" }))];
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.07, 0.08, h, 8).translate(0, h / 2, 0), M.dark(), tr(T, s * w / 2, 0, d)); b.add(boxGeo(V(-0.06, -0.06, -0.1), V(0.06, 0.06, d + 0.2)), M.dark(), tr(T, s * w / 2, h, 0)); }
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(-w / 2 - 0.2, 0.06, -0.04), V(w / 2 + 0.2, 0.14, 0.04)), M.pale(), tr(T, 0, h, (k / 4) * d));
  for (let i = 0; i < 26; i++) { const lx = U(r, -w / 2, w / 2), lz = U(r, 0, d), s = U(r, 0.22, 0.42); b.add(ROCK_GEO, leaf[i % 3], tr(T, lx, h + 0.15 + U(r, -0.05, 0.12), lz).multiply(new THREE.Matrix4().makeScale(s * 1.2, s * 0.55, s))); }
  for (let i = 0; i < 6; i++) { const gx = U(r, -w / 2 + 0.3, w / 2 - 0.3), gz = U(r, 0.2, d); for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.05, 8, 6), lam("dGrape", () => ({ color: "#6a3a8a" })), tr(T, gx + U(r, -0.06, 0.06), h - 0.05 - k * 0.06, gz + U(r, -0.05, 0.05))); }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const s2 = U(r, 0.16, 0.26); b.add(ROCK_GEO, leaf[k % 3], tr(T, s * w / 2 + U(r, -0.12, 0.12), (k / 6) * h, d + U(r, -0.1, 0.1)).multiply(new THREE.Matrix4().makeScale(s2, s2 * 1.3, s2 * 0.6))); }
};
/** a market table with goods: baskets, jars, a cloth (the street) */
export const stall = (b: Batch, x: number, y: number, z: number, yaw: number, seed: number, cols: [string, string]) => {
  if (nearLens(x, z, 1.6, y + 2.4)) return;
  const T = at(x, y, z, yaw), r = rng(seed);
  b.add(boxGeo(V(-0.95, 0.78, -0.45), V(0.95, 0.86, 0.45)), M.wood(), T);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(-0.04, 0, -0.04), V(0.04, 0.78, 0.04)), M.dark(), tr(T, sx * 0.88, 0, sz * 0.38));
  b.add(boxGeo(V(-0.96, 0.6, 0.44), V(0.96, 0.86, 0.46)), lam("dStallCloth" + cols[0], () => ({ color: cols[0] })), T);
  for (let k = 0; k < 3; k++) { const p = V(-0.6 + k * 0.6, 0.86, U(r, -0.1, 0.1)).applyMatrix4(T); basket(b, p.x, p.y, p.z, (seed + k) % 5, 0.85); }
  awning(b, ...(V(0, 0, -0.5).applyMatrix4(T).toArray() as [number, number, number]), yaw, 2.2, 1.3, 2.3, cols);
  const j = V(1.25, 0, 0.1).applyMatrix4(T); amphora(b, j.x, y, j.z, 0.75, 0, true, seed); amphora(b, j.x + 0.1, y, j.z - 0.5, 0.65, 0, false, seed + 1);
};

// ---------------- v6 (user: "many elements need to be 3d instead of 2d"): doors, windows, shutters, slits ----------------
const STONE_FR = () => lam("dStoneFrame", () => ({ color: "#d6c8ac" }));
const VOID = () => lam("dVoid", () => ({ color: "#2a2230" }));
const half = (r0: number, r1: number, n = 12) => { const s = new THREE.Shape(); s.moveTo(-r1, 0); s.absarc(0, 0, r1, Math.PI, 0, true); s.lineTo(r0, 0); s.absarc(0, 0, r0, 0, Math.PI, false); s.closePath(); void n; return s; };
const archLeaf = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return s; };
/** a 3D round-headed plank door in a stone surround, at (x, y, z) on a wall facing yaw (local +z out of the wall):
 *  jambs + an arch of voussoirs standing proud, a dark reveal, the plank leaf set back, iron straps + studs, a ring */
export const door3D = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, h: number, wood = "#7a5236", frame?: THREE.Material) => {
  const T = at(x, y, z, yaw), fr = frame ?? STONE_FR(), leafM = lam("dDoorLeaf" + wood, () => ({ map: planksHD(), color: wood }));
  b.add(new THREE.ExtrudeGeometry(archLeaf(w + 0.06, h + 0.03), { depth: 0.02, bevelEnabled: false, curveSegments: 12 }), VOID(), tr(T, 0, 0, -0.01)); // the dark reveal
  b.add(new THREE.ExtrudeGeometry(archLeaf(w - 0.04, h - 0.04), { depth: 0.07, bevelEnabled: false, curveSegments: 12 }), leafM, tr(T, 0, 0, 0.0));
  for (let k = 1; k < 5; k++) b.add(boxGeo(V(-0.012, 0.02, 0.07), V(0.012, h - w / 2, 0.08)), lam("dGroove", () => ({ color: "#3a2618" })), tr(T, -w / 2 + (k * w) / 5, 0, 0)); // plank grooves
  for (const yy of [0.35 * h, 0.72 * h]) { b.add(boxGeo(V(-w / 2 + 0.03, -0.04, 0.07), V(w / 2 - 0.03, 0.04, 0.095)), M.iron(), tr(T, 0, yy, 0)); for (let k = 0; k < 4; k++) b.add(new THREE.SphereGeometry(0.022, 6, 5), M.iron(), tr(T, -w / 2 + 0.12 + k * (w - 0.24) / 3, yy, 0.1)); }
  b.add(new THREE.TorusGeometry(0.07, 0.014, 5, 12), M.iron(), tr(T, w * 0.28, 0.48 * h, 0.1));
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.11, 0, 0), V(0.11, h - w / 2, 0.14)), fr, tr(T, s * (w / 2 + 0.11), 0, 0)); // jambs
  b.add(new THREE.ExtrudeGeometry(half(w / 2, w / 2 + 0.22), { depth: 0.14, bevelEnabled: false, curveSegments: 14 }), fr, tr(T, 0, h - w / 2, 0)); // the arch
  b.add(boxGeo(V(-w / 2 - 0.25, -0.02, 0), V(w / 2 + 0.25, 0.08, 0.35)), fr, tr(T, 0, 0, 0)); // the door step
};
/** a 3D window: a dark opening, a stone frame (or arch) standing proud, a sill, two slatted wooden shutters opened out */
export const window3D = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, h: number, shutter: string, arched = false, frame?: THREE.Material) => {
  const T = at(x, y, z, yaw), fr = frame ?? STONE_FR(), sh = lam("dShutter" + shutter, () => ({ color: shutter })), slat = lam("dSlat" + shutter, () => ({ color: shade(shutter, 0.72) }));
  if (arched) b.add(new THREE.ExtrudeGeometry(archLeaf(w, h), { depth: 0.02, bevelEnabled: false, curveSegments: 10 }), VOID(), tr(T, 0, -h / 2, -0.01));
  else b.add(boxGeo(V(-w / 2, -h / 2, -0.01), V(w / 2, h / 2, 0.01)), VOID(), T);
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.07, -h / 2, 0), V(0.07, arched ? h / 2 - w / 2 : h / 2, 0.1)), fr, tr(T, s * (w / 2 + 0.07), 0, 0));
  if (arched) b.add(new THREE.ExtrudeGeometry(half(w / 2, w / 2 + 0.14), { depth: 0.1, bevelEnabled: false, curveSegments: 10 }), fr, tr(T, 0, h / 2 - w / 2, 0));
  else b.add(boxGeo(V(-w / 2 - 0.14, h / 2, 0), V(w / 2 + 0.14, h / 2 + 0.14, 0.12)), fr, T); // lintel
  b.add(boxGeo(V(-w / 2 - 0.18, -h / 2 - 0.1, 0), V(w / 2 + 0.18, -h / 2, 0.2)), fr, T); // the sill
  const sw = w / 2, sh2 = arched ? h - w / 2 : h;
  if (shutter) for (const s of [-1, 1]) { const H = tr(T, s * (w / 2 + 0.14), -h / 2, 0.11).multiply(new THREE.Matrix4().makeRotationY(s * 1.15)); // hinged at the frame, swung out ~66 deg
    b.add(boxGeo(V(s > 0 ? 0 : -sw, 0, -0.02), V(s > 0 ? sw : 0, sh2, 0.02)), sh, H);
    for (let k = 1; k < 7; k++) b.add(boxGeo(V(s > 0 ? 0.03 : -sw + 0.03, (k * sh2) / 7 - 0.012, 0.02), V(s > 0 ? sw - 0.03 : -0.03, (k * sh2) / 7 + 0.012, 0.035)), slat, H); }
};
/** a 3D arrow slit: a dark cleft between two jamb stones, a lintel + sill, all standing proud of the wall */
export const slit3D = (b: Batch, x: number, y: number, z: number, yaw: number, h = 1.3) => {
  const T = at(x, y, z, yaw), fr = STONE_FR();
  b.add(boxGeo(V(-0.07, -h / 2, -0.01), V(0.07, h / 2, 0.01)), VOID(), T);
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.09, -h / 2 - 0.08, 0), V(0.09, h / 2 + 0.08, 0.08)), fr, tr(T, s * 0.16, 0, 0));
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.25, -0.07, 0), V(0.25, 0.07, 0.09)), fr, tr(T, 0, s * (h / 2 + 0.07), 0));
};
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex).multiplyScalar(k); return "#" + c.getHexString(); };
