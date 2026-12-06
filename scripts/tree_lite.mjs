// usage: node scripts/tree_lite.mjs <in.gltf> <outDir> [leafTris=6] [leafKeep=1] [barkK=1]  (far LOD: 2 0.5 0.35)
// Poly Haven tree (2M tris, 95 MB) -> a light .gltf for the toon engine: bark meshopt-simplified per material, every
// leaf simplified on its own to ~leafTris (a global pass collapsed whole leaves: bare winter trees), UV1 +
// KHR_texture_transform baked into UV0, diffuse maps only (the toon shading ignores normal/ARM maps).
import fs from "node:fs";
import path from "node:path";
import { MeshoptSimplifier } from "meshoptimizer";

const [inFile, outDir, leafTris = "6", leafKeep = "1", barkK = "1"] = process.argv.slice(2);
const j = JSON.parse(fs.readFileSync(inFile, "utf8"));
const bin = fs.readFileSync(path.join(path.dirname(inFile), j.buffers[0].uri));
const acc = (i) => {
  const a = j.accessors[i], bv = j.bufferViews[a.bufferView];
  const C = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  return new C(bin.buffer.slice(bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0), bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0) + a.count * n * C.BYTES_PER_ELEMENT));
};
await MeshoptSimplifier.ready;
const keep = { branches: 0.15 * Number(barkK), trunk: 0.35 * Number(barkK) };
const out = { asset: { version: "2.0", generator: "tree_lite.mjs" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: "tree" }],
  meshes: [{ primitives: [] }], materials: [], textures: [], images: [], samplers: [{}], accessors: [], bufferViews: [], buffers: [] };
const chunks = []; let off = 0;
const push = (arr, type, target, minmax) => {
  const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); chunks.push(b); const pad = (4 - (b.length % 4)) % 4; if (pad) chunks.push(Buffer.alloc(pad));
  out.bufferViews.push({ buffer: 0, byteOffset: off, byteLength: b.length, target }); off += b.length + pad;
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type];
  out.accessors.push({ bufferView: out.bufferViews.length - 1, componentType: arr instanceof Uint32Array ? 5125 : 5126, count: arr.length / n, type, ...minmax });
  return out.accessors.length - 1;
};
fs.mkdirSync(outDir, { recursive: true });
let total = 0;
for (const p of j.meshes[0].primitives) {
  const mat = j.materials[p.material], key = mat.name.replace("tree_small_02_", "");
  const pos = acc(p.attributes.POSITION), nrm = acc(p.attributes.NORMAL), ix = acc(p.indices);
  const tc = mat.pbrMetallicRoughness.baseColorTexture, uv = acc(p.attributes["TEXCOORD_" + (tc.texCoord || 0)]);
  const tt = tc.extensions?.KHR_texture_transform;
  if (tt) for (let i = 0; i < uv.length; i += 2) { uv[i] = uv[i] * tt.scale[0] + tt.offset[0]; uv[i + 1] = uv[i + 1] * tt.scale[1] + tt.offset[1]; }
  let si;
  if (key === "leaves") {
    // split into connected leaves (union-find), simplify each alone
    const par = new Int32Array(pos.length / 3).map((_, i) => i), f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    for (let t = 0; t < ix.length; t += 3) { const a = f(ix[t]); par[f(ix[t + 1])] = a; par[f(ix[t + 2])] = a; }
    const groups = new Map();
    for (let t = 0; t < ix.length; t += 3) { const r = f(ix[t]); let g = groups.get(r); if (!g) groups.set(r, (g = [])); g.push(ix[t], ix[t + 1], ix[t + 2]); }
    const parts = [];
    let gi = 0;
    for (const g of groups.values()) {
      if ((gi++ * 0.6180339887) % 1 >= Number(leafKeep)) continue; // even thinning (golden-ratio sequence)
      if (g.length <= Number(leafTris) * 3) { parts.push(Uint32Array.from(g)); continue; }
      // local vertex copy: meshopt walks the whole position array per call (30k calls x 1.7M verts never finished)
      const loc = new Map(), back = []; const li = Uint32Array.from(g, (v) => { let k = loc.get(v); if (k === undefined) { k = back.length; loc.set(v, k); back.push(v); } return k; });
      const lp = new Float32Array(back.length * 3); back.forEach((v, k) => lp.set(pos.subarray(v * 3, v * 3 + 3), k * 3));
      const [r] = MeshoptSimplifier.simplify(li, lp, 3, Number(leafTris) * 3, 1.0);
      parts.push(Uint32Array.from(r, (k) => back[k]));
    }
    si = new Uint32Array(parts.reduce((a, q) => a + q.length, 0)); let o = 0; for (const q of parts) { si.set(q, o); o += q.length; }
  } else [si] = MeshoptSimplifier.simplify(ix, pos, 3, Math.floor((ix.length * keep[key]) / 3) * 3, 1.0);
  // compact to the used vertices
  const remap = new Int32Array(pos.length / 3).fill(-1); let nv = 0;
  for (const v of si) if (remap[v] < 0) remap[v] = nv++;
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(si.length);
  for (let v = 0; v < remap.length; v++) { const r = remap[v]; if (r < 0) continue; P.set(pos.subarray(v * 3, v * 3 + 3), r * 3); N.set(nrm.subarray(v * 3, v * 3 + 3), r * 3); U.set(uv.subarray(v * 2, v * 2 + 2), r * 2); }
  for (let k = 0; k < si.length; k++) I[k] = remap[si[k]];
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < P.length; k++) { mn[k % 3] = Math.min(mn[k % 3], P[k]); mx[k % 3] = Math.max(mx[k % 3], P[k]); }
  const img = j.images[j.textures[tc.index].source], file = path.basename(img.uri);
  fs.copyFileSync(path.join(path.dirname(inFile), img.uri), path.join(outDir, file));
  out.images.push({ uri: file }); out.textures.push({ sampler: 0, source: out.images.length - 1 });
  out.materials.push({ name: key, doubleSided: true, pbrMetallicRoughness: { baseColorTexture: { index: out.textures.length - 1 }, metallicFactor: 0 } });
  out.meshes[0].primitives.push({ material: out.materials.length - 1, indices: push(I, "SCALAR", 34963),
    attributes: { POSITION: push(P, "VEC3", 34962, { min: mn, max: mx }), NORMAL: push(N, "VEC3", 34962), TEXCOORD_0: push(U, "VEC2", 34962) } });
  console.log(key, ix.length / 3, "->", si.length / 3, "tris");
  total += si.length / 3;
}
const all = Buffer.concat(chunks);
out.buffers.push({ uri: "tree.bin", byteLength: all.length });
fs.writeFileSync(path.join(outDir, "tree.bin"), all);
fs.writeFileSync(path.join(outDir, "tree.gltf"), JSON.stringify(out));
console.log("total", total, "tris,", (all.length / 1e6).toFixed(1), "MB");
