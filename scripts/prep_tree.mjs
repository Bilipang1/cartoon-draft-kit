// A Poly Haven tree with modelled leaves (tree_small_02: 1.9M leaf tris) -> a light GLB for the toon engine:
// wood primitives sloppy-simplified, leaves thinned to every Kth connected leaf, each kept leaf scaled up about its own
// centre so the crown stays full. Materials keep their base colour image names (copied/resized by the caller).
// usage: node scripts/prep_tree.mjs <scene.gltf> <out.glb> <keepEvery> <leafScale> <woodTris>
import fs from "fs";
import path from "path";
import { MeshoptSimplifier } from "meshoptimizer";

const [src, out, keepS, scaleS, woodS] = process.argv.slice(2);
const KEEP = Number(keepS), LS = Number(scaleS), WOOD = Number(woodS);
const j = JSON.parse(fs.readFileSync(src, "utf8")), bin = fs.readFileSync(path.join(path.dirname(src), j.buffers[0].uri));
const acc = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
  const off = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), T = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array;
  return new T(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + a.count * n * T.BYTES_PER_ELEMENT)); };
await MeshoptSimplifier.ready;
const prims = [];
for (const pr of j.meshes[0].primitives) {
  const name = j.materials[pr.material].name, pos = acc(pr.attributes.POSITION), uv = acc(pr.attributes.TEXCOORD_0), idx = Uint32Array.from(acc(pr.indices));
  let keepIdx;
  if (/leaves/.test(name)) {
    // connected components (union-find over triangle edges) = single leaves
    const N = pos.length / 3, par = new Int32Array(N).map((_, i) => i);
    const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    for (let t = 0; t < idx.length; t += 3) { const a = find(idx[t]), b = find(idx[t + 1]), c = find(idx[t + 2]); par[b] = a; par[find(c)] = a; }
    const comp = new Map(); let k = 0;
    for (let t = 0; t < idx.length; t += 3) { const r = find(idx[t]); if (!comp.has(r)) comp.set(r, k++); }
    const keepComp = (r) => comp.get(r) % KEEP === 0;
    // centroid per kept component
    const cen = new Map();
    for (let v = 0; v < N; v++) { const r = find(v); if (!comp.has(r) || !keepComp(r)) continue; const c = cen.get(r) ?? [0, 0, 0, 0]; c[0] += pos[v * 3]; c[1] += pos[v * 3 + 1]; c[2] += pos[v * 3 + 2]; c[3]++; cen.set(r, c); }
    for (let v = 0; v < N; v++) { const c = cen.get(find(v)); if (!c) continue; for (let a = 0; a < 3; a++) { const m = c[a] / c[3]; pos[v * 3 + a] = m + (pos[v * 3 + a] - m) * LS; } }
    const kept = []; for (let t = 0; t < idx.length; t += 3) if (keepComp(find(idx[t]))) kept.push(idx[t], idx[t + 1], idx[t + 2]);
    keepIdx = Uint32Array.from(kept);
    console.log(`${name}: ${k} leaves -> ${keepIdx.length / 3} tris`);
  } else {
    [keepIdx] = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, Math.max(3, Math.round(WOOD * 3 * (/trunk/.test(name) ? 0.35 : 0.65))), 0.01);
    console.log(`${name}: ${idx.length / 3} -> ${keepIdx.length / 3} tris`);
  }
  // compact
  const map = new Int32Array(pos.length / 3).fill(-1), P = [], U = [], I = new Uint32Array(keepIdx.length);
  keepIdx.forEach((v, i) => { if (map[v] < 0) { map[v] = P.length / 3; P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); U.push(uv[v * 2], uv[v * 2 + 1]); } I[i] = map[v]; });
  prims.push({ name, P: new Float32Array(P), U: new Float32Array(U), I });
}
// write GLB: one mesh, one primitive per material; images named <material>.jpg next to the glb
const parts = [], views = [], accs = [];
let off = 0;
const view = (buf, target) => { parts.push(buf); views.push({ buffer: 0, byteOffset: off, byteLength: buf.length, target }); off += buf.length; const pad = (4 - (off % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } return views.length - 1; };
const primsJ = prims.map((p, i) => {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; p.P.forEach((v, k) => { mn[k % 3] = Math.min(mn[k % 3], v); mx[k % 3] = Math.max(mx[k % 3], v); });
  accs.push({ bufferView: view(Buffer.from(p.P.buffer), 34962), componentType: 5126, count: p.P.length / 3, type: "VEC3", min: mn, max: mx });
  accs.push({ bufferView: view(Buffer.from(p.U.buffer), 34962), componentType: 5126, count: p.U.length / 2, type: "VEC2" });
  accs.push({ bufferView: view(Buffer.from(p.I.buffer), 34963), componentType: 5125, count: p.I.length, type: "SCALAR" });
  return { attributes: { POSITION: i * 3, TEXCOORD_0: i * 3 + 1 }, indices: i * 3 + 2, material: i };
});
const binOut = Buffer.concat(parts);
const g = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: primsJ }],
  materials: prims.map((p, i) => ({ name: p.name, pbrMetallicRoughness: { baseColorTexture: { index: i }, metallicFactor: 0 }, doubleSided: true })),
  textures: prims.map((_, i) => ({ source: i })), images: prims.map((p) => ({ uri: p.name + ".jpg" })),
  buffers: [{ byteLength: binOut.length }], bufferViews: views, accessors: accs };
let js = Buffer.from(JSON.stringify(g)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
const hdr = Buffer.alloc(12); hdr.writeUInt32LE(0x46546c67, 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + binOut.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
fs.writeFileSync(out, Buffer.concat([hdr, ch(js.length, 0x4e4f534a), js, ch(binOut.length, 0x004e4942), binOut]));
console.log("wrote", out, (fs.statSync(out).size / 1e6).toFixed(2), "MB");
