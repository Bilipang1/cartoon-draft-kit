// Trees, grass tufts and flowers v4, built from the reference channel (ref 07 "The Ancient Jar", f960-f1830: the hill
// hut, the night meadow, the morning valley; ref 02 the field road). What the refs draw:
// - trees: a crooked, leaning dark-brown trunk that forks into 2-4 bare limbs; foliage as separate lumpy clumps (5-9
//   bulging lobes each) sitting on the limb tips, so sky shows between them; every clump painted with small leaf
//   shapes in 3 greens, darker underneath, ink outline around each clump; far field trees are small round dark
//   lollipops with a short trunk, dotted across the fields
// - ground: dense tall grass tufts with lighter tips, flower spikes (purple foxglove, white daisies, red poppies)
// Our own geometry (no Kenney blobs): tapered tubes along a bent spline + noise-displaced icospheres.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, V, lam, nearLens } from "./build";
const TREE = [1e9, 0, 1e9], PEEK_TREE = [1e9, 0, 1e9]; // Weinsberg story trees (none in this short)
import { ctex, rng } from "./paint";
import { NOINK } from "./ink";

const TAU = Math.PI * 2;
/** a tapered tube along a curve (radius r0 at the start -> r1 at the end), closed at neither end */
const taper = (pts: THREE.Vector3[], r0: number, r1: number, seg = 10, rad = 7, vrep = 3) => {
  const c = new THREE.CatmullRomCurve3(pts), fr = c.computeFrenetFrames(seg, false), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = c.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= rad; j++) { const a = (j / rad) * TAU, n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a))); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); uv.push(j / rad, t * vrep); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
/** one foliage clump: an icosphere pushed out into 5-9 lobes, the underside flattened (refs: bulging cloud clumps) */
const clumpGeo = (seed: number) => {
  const ico = new THREE.IcosahedronGeometry(1, 4); ico.deleteAttribute("normal"); ico.deleteAttribute("uv");
  const r = rng(seed), g = mergeVertices(ico), p = g.attributes.position as THREE.BufferAttribute; // shared verts: smooth lobes (a flat-normal icosphere read faceted)
  const lobes = Array.from({ length: 5 + Math.floor(r() * 5) }, () => { const a = r() * TAU, e = (r() - 0.25) * 1.3; return [V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), 0.18 + r() * 0.22] as const; });
  const v = new THREE.Vector3(), uv: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 0.78; for (const [d, w] of lobes) k += w * Math.max(0, v.dot(d)) ** 3;
    k += 0.035 * Math.sin(v.x * 13 + seed) * Math.sin(v.z * 11 - seed) * Math.sin(v.y * 9);
    const y = v.y * k; v.multiplyScalar(k); v.y = y < 0 ? y * 0.55 : y * 0.92;
    p.setXYZ(i, v.x, v.y, v.z);
    uv.push(0.5 + Math.atan2(v.z, v.x) / TAU, 0.5 + v.y * 0.45);
  }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
};
const CLUMPS = new Map<number, THREE.BufferGeometry>();
const clump = (k: number) => { let g = CLUMPS.get(k); if (!g) { g = clumpGeo(101 + k * 37); CLUMPS.set(k, g); } return g; };
/** painted leaves: dark base, three greens of small pointed leaves, lighter on top, darker toward the bottom (v) */
const leafTex = (k: number) => ctex("refLeaf" + k, 512, 512, (g, r) => {
  const pal = [["#2f5a34", "#3f7340", "#5d9249", "#8fbd5e"], ["#34603a", "#487e44", "#6a9e4e", "#a2c766"], ["#2c5236", "#3c6a3e", "#557f43", "#86ad58"]][k % 3];
  g.fillStyle = pal[0]; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, up = 1 - y / 512, c = up > 0.62 && r() < 0.55 ? pal[3] : up > 0.3 && r() < 0.6 ? pal[2] : pal[1];
    g.fillStyle = c; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(6, 0, 0, 9); g.quadraticCurveTo(-6, 0, 0, -9); g.fill(); g.restore();
  }
  for (let i = 0; i < 160; i++) { g.strokeStyle = "rgba(24,40,26,.35)"; g.lineWidth = 2; g.beginPath(); const x = r() * 512, y = r() * 512; g.arc(x, y, 10 + r() * 10, 0.2, 2.6); g.stroke(); } // lobe shading arcs
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(255,250,200,.06)"); gr.addColorStop(0.6, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(16,30,22,.4)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
const barkTex = () => ctex("refBark", 256, 512, (g, r) => {
  g.fillStyle = "#9a5e30"; g.fillRect(0, 0, 256, 512); // warm brown: a darker bark went purple in the violet shade
  for (let i = 0; i < 70; i++) { const x = r() * 256; g.strokeStyle = r() < 0.5 ? "rgba(40,26,20,.6)" : "rgba(140,104,76,.45)"; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.03 + i) * 6, y); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(35,24,18,.5)"; g.beginPath(); g.ellipse(r() * 256, r() * 512, 6, 10, 0, 0, TAU); g.fill(); }
});
const leafM = (k: number) => lam("refLeafM" + (k % 3), () => ({ map: leafTex(k % 3) }));
// bark stays out of the two-tone shade: the violet shade + blue lift turned every brown trunk mauve (user: "change
// the trees"); a plain Lambert under the scene's sun + hemisphere keeps it the refs' dark brown
let BARK: THREE.MeshLambertMaterial | undefined;
export const barkM = () => (BARK ??= new THREE.MeshLambertMaterial({ map: barkTex(), color: new THREE.Color(0.9, 0.82, 0.74) }));
export const leafMap = (k: number) => leafTex(k % 3);

export type TreeKind = "oak" | "round" | "small" | "bush";
/** a reference-style tree at (x, y, z), h metres tall. "oak": a crooked forked trunk + 4-7 clumps on the limb tips;
 *  "round": a short straight trunk + one big lumpy crown with 2-3 side clumps (field lollipops); "small": a round
 *  one for far fields; "bush": 2-3 clumps on the ground. trunkR overrides the trunk radius (story trees a guard hides behind). */
export const refTree = (b: Batch, kind: TreeKind, x: number, y: number, z: number, h: number, seed: number, trunkR?: number) => {
  // r1: no canopy or trunk across a lens (the two story trees stay: their beats are staged round them)
  const story = [TREE, PEEK_TREE].some((T) => Math.hypot(T[0] - x, T[2] - z) < 0.6);
  if (!story && nearLens(x, z, (kind === "bush" ? 0.6 : 0.55) * h + 0.8, y + h + 0.5)) return;
  const r = rng(Math.abs(Math.floor(seed)) % 100000 + 13), U = (a: number, c: number) => a + (c - a) * r(), lk = Math.floor(r() * 3);
  const put = (cx: number, cy: number, cz: number, s: number, sy = 1) => b.add(clump(Math.floor(r() * 6)), leafM(lk), new THREE.Matrix4().compose(V(cx, cy, cz), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * TAU), V(s, s * sy, s)));
  if (kind === "bush") { put(x, y + 0.42 * h, z, 0.55 * h, 0.8); for (let i = 0; i < 2; i++) { const a = r() * TAU; put(x + Math.cos(a) * 0.5 * h, y + 0.3 * h, z + Math.sin(a) * 0.5 * h, U(0.32, 0.42) * h, 0.8); } return; }
  const tr = trunkR ?? (kind === "oak" ? 0.06 : 0.045) * h;
  const lean = U(0, TAU), lx = Math.cos(lean), lz = Math.sin(lean);
  if (kind !== "oak") {
    const th = (kind === "round" ? 0.42 : 0.38) * h;
    b.add(taper([V(x, y - 0.2, z), V(x + lx * 0.03 * h, y + th * 0.5, z + lz * 0.03 * h), V(x + lx * 0.05 * h, y + th, z + lz * 0.05 * h)], tr * 1.15, tr * 0.7, 6, 7), barkM());
    const cx = x + lx * 0.05 * h, cz = z + lz * 0.05 * h, cy = y + 0.66 * h;
    put(cx, cy, cz, 0.3 * h, 0.95);
    for (let i = 0; i < (kind === "round" ? 3 : 2); i++) { const a = r() * TAU; put(cx + Math.cos(a) * 0.22 * h, cy - U(0.02, 0.1) * h, cz + Math.sin(a) * 0.22 * h, U(0.17, 0.22) * h, 0.9); }
    put(cx, cy + 0.2 * h, cz, 0.18 * h, 0.9);
    return;
  }
  // the oak: a bent trunk to a fork at ~45 %, 3-4 limbs bending up and out, a clump on each tip + two inner clumps
  const fork = V(x + lx * 0.12 * h, y + U(0.4, 0.5) * h, z + lz * 0.12 * h);
  b.add(taper([V(x, y - 0.25, z), V(x - lx * 0.04 * h, y + 0.18 * h, z - lz * 0.04 * h), V(x + lx * 0.05 * h, y + 0.32 * h, z + lz * 0.05 * h), fork], tr * 1.3, tr * 0.8, 10, 14), barkM());
  b.add(taper([V(x, y - 0.25, z), V(x, y + 0.02, z), V(x - lx * 0.02 * h, y + 0.1 * h, z - lz * 0.02 * h)], tr * 1.6, tr * 1.28, 4, 16, 0.5), barkM()); // root flare: smooth, following the trunk's first bend, bark at the trunk's scale (v4 read as a zig-zag box)
  const nL = 3 + Math.floor(r() * 2), a0 = r() * TAU;
  for (let i = 0; i < nL; i++) {
    const a = a0 + (i / nL) * TAU + U(-0.4, 0.4), reach = U(0.24, 0.36) * h, up = U(0.22, 0.34) * h;
    const mid = V(fork.x + Math.cos(a) * reach * 0.45, fork.y + up * 0.35, fork.z + Math.sin(a) * reach * 0.45), tip = V(fork.x + Math.cos(a) * reach, fork.y + up, fork.z + Math.sin(a) * reach);
    b.add(taper([fork, mid, tip], tr * 0.62, tr * 0.22, 6, 6), barkM());
    put(tip.x, tip.y + 0.04 * h, tip.z, U(0.2, 0.27) * h, 0.85);
  }
  put(fork.x, fork.y + 0.36 * h, fork.z, 0.24 * h, 0.85);
  put(fork.x + lx * 0.08 * h, fork.y + 0.5 * h, fork.z + lz * 0.08 * h, 0.17 * h, 0.85);
};

// ---- ground cover: grass tufts (crossed alpha cards in the world, inked by depth) and flower spikes ----
const tuftTex = () => ctex("refTuft", 256, 256, (g, r) => {
  for (let i = 0; i < 26; i++) { // a fan of blades from a narrow root (a full-width spread read as a green block)
    const x0 = 128 + (r() - 0.5) * 44, h = 70 + r() * 170, bend = (x0 - 128) * 1.6 + (r() - 0.5) * 90, w = 4 + r() * 4;
    const gr = g.createLinearGradient(0, 256, 0, 256 - h); gr.addColorStop(0, "#4d7e3a"); gr.addColorStop(0.5, i % 3 ? "#6fa046" : "#5f9240"); gr.addColorStop(1, i % 4 ? "#b5d474" : "#d2df8a");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - w, 256); g.quadraticCurveTo(x0 + bend * 0.3, 256 - h * 0.6, x0 + bend, 256 - h); g.quadraticCurveTo(x0 + bend * 0.3 + w * 0.4, 256 - h * 0.6, x0 + w, 256); g.closePath(); g.fill();
    g.strokeStyle = "rgba(36,56,34,.45)"; g.lineWidth = 1.4; g.stroke();
  }
});
const flowerTex = (k: number) => ctex("refFlower" + k, 128, 256, (g, r) => {
  g.strokeStyle = "#3f6f36"; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 256); g.quadraticCurveTo(60, 160, 64, 70); g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = "#4f8a3c"; g.beginPath(); g.ellipse(64 + s * 16, 200, 18, 6, s * 0.6, 0, TAU); g.fill(); }
  if (k === 0) for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#a76ad0" : "#c58ae0"; g.beginPath(); g.ellipse(64 + (i % 2 ? 8 : -8), 150 - i * 11, 10 - i * 0.6, 8, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(60,30,80,.6)"; g.lineWidth = 1.5; g.stroke(); } // foxglove spike
  else { const col = k === 1 ? "#f6f2e6" : "#d8383a"; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.fillStyle = col; g.beginPath(); g.ellipse(64 + Math.cos(a) * 14, 70 + Math.sin(a) * 14, 11, 6, a, 0, TAU); g.fill(); } g.fillStyle = k === 1 ? "#f2c43a" : "#2a1e22"; g.beginPath(); g.arc(64, 70, 8, 0, TAU); g.fill(); }
});
const cardM = (key: string, map: THREE.Texture) => lam(key, () => ({ map, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
const crossGeo = (() => { const a = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), bb = a.clone().rotateY(Math.PI / 2), c = a.clone().rotateY(Math.PI / 4); const m = new THREE.BufferGeometry(); const parts = [a, bb, c]; const pos: number[] = [], uv: number[] = [], nrm: number[] = []; for (const p of parts) { const ni = p.toNonIndexed(); pos.push(...(ni.attributes.position.array as Float32Array)); uv.push(...(ni.attributes.uv.array as Float32Array)); nrm.push(...Array.from({ length: ni.attributes.position.count }, () => [0, 1, 0]).flat()); } m.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); m.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3)); return m; })();
/** scatter n grass tufts + flowers over a region; yAt gives the ground height, keep(x, z) filters spots (roads, paths) */
export const groundCover = (b: Batch, n: number, seed: number, x0: number, x1: number, z0: number, z1: number, yAt: (x: number, z: number) => number, keep: (x: number, z: number) => boolean, flowers = 0.22) => {
  const r = rng(seed), tuft = cardM("refTuftM", tuftTex());
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * r(), z = z0 + (z1 - z0) * r(), s = 0.35 + r() * 0.45, yaw = r() * TAU, fl = r();
    if (!keep(x, z)) continue;
    const m = new THREE.Matrix4().compose(V(x, yAt(x, z) - 0.02, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s * 1.1, s, s * 1.1));
    if (fl < flowers) { const k = fl < flowers * 0.4 ? 0 : fl < flowers * 0.75 ? 1 : 2; b.add(crossGeo, cardM("refFlowerM" + k, flowerTex(k)), new THREE.Matrix4().compose(V(x, yAt(x, z) - 0.02, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(0.35, k === 0 ? 0.95 : 0.6, 0.35))); }
    else b.add(crossGeo, tuft, m);
  }
};
void NOINK;
