// Merge every primitive of a (Sketchfab scan) glTF into one mesh in the root's world space, simplify it with meshoptimizer,
// and write a small GLB (POSITION + TEXCOORD_0 + indices; normals are computed on load).
// usage: node scripts/decimate_gltf.mjs <scene.gltf> <out.glb> <targetTris> [error=0.01]
import fs from "fs";
import path from "path";
import { MeshoptSimplifier } from "meshoptimizer";

const [src, out, targetS, errS = "0.01"] = process.argv.slice(2);
const j = JSON.parse(fs.readFileSync(src, "utf8")), bin = fs.readFileSync(path.join(path.dirname(src), j.buffers[0].uri));
const acc = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
  const off = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), T = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array;
  if (v.byteStride && v.byteStride !== n * T.BYTES_PER_ELEMENT) throw new Error("interleaved accessor " + i);
  return new T(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + a.count * n * T.BYTES_PER_ELEMENT)); };
// world matrices (column-major 4x4) down the node tree
const mul = (A, B) => { const C = new Array(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) C[c * 4 + r] += A[k * 4 + r] * B[c * 4 + k]; return C; };
const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const local = (n) => n.matrix ?? (n.translation || n.rotation || n.scale ? (() => { throw new Error("TRS nodes not handled"); })() : I);
const P = [], UV = [], IDX = [];
const walk = (ni, M) => { const n = j.nodes[ni], W = mul(M, local(n));
  if (n.mesh !== undefined) for (const pr of j.meshes[n.mesh].primitives) {
    const pos = acc(pr.attributes.POSITION), uv = acc(pr.attributes.TEXCOORD_0), ix = acc(pr.indices), base = P.length / 3;
    for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2];
      P.push(W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14]); }
    for (const v of uv) UV.push(v); for (const v of ix) IDX.push(v + base);
  }
  for (const c of n.children ?? []) walk(c, W); };
for (const r of j.scenes[j.scene ?? 0].nodes) walk(r, I);
await MeshoptSimplifier.ready;
const pos = new Float32Array(P), idx = new Uint32Array(IDX);
const SLOPPY = process.env.SLOPPY === "1";
const [simp, err] = SLOPPY ? MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, Math.max(3, Number(targetS) * 3), Number(errS)) : MeshoptSimplifier.simplify(idx, pos, 3, Math.max(3, Number(targetS) * 3), Number(errS), []);
// compact to the used vertices
const map = new Int32Array(pos.length / 3).fill(-1), np = [], nu = [], ni = new Uint32Array(simp.length);
simp.forEach((v, i) => { if (map[v] < 0) { map[v] = np.length / 3; np.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); nu.push(UV[v * 2], UV[v * 2 + 1]); } ni[i] = map[v]; });
const F = new Float32Array(np), U = new Float32Array(nu);
const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; F.forEach((v, i) => { mn[i % 3] = Math.min(mn[i % 3], v); mx[i % 3] = Math.max(mx[i % 3], v); });
const parts = [Buffer.from(F.buffer), Buffer.from(U.buffer), Buffer.from(ni.buffer)], offs = [0, parts[0].length, parts[0].length + parts[1].length];
const binOut = Buffer.concat(parts);
const g = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
  meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, indices: 2, material: 0 }] }],
  materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0 }, doubleSided: true }],
  textures: [{ source: 0 }], images: [{ uri: "tex.jpg" }],
  buffers: [{ byteLength: binOut.length }],
  bufferViews: [{ buffer: 0, byteOffset: offs[0], byteLength: parts[0].length, target: 34962 }, { buffer: 0, byteOffset: offs[1], byteLength: parts[1].length, target: 34962 }, { buffer: 0, byteOffset: offs[2], byteLength: parts[2].length, target: 34963 }],
  accessors: [{ bufferView: 0, componentType: 5126, count: F.length / 3, type: "VEC3", min: mn, max: mx }, { bufferView: 1, componentType: 5126, count: U.length / 2, type: "VEC2" }, { bufferView: 2, componentType: 5125, count: ni.length, type: "SCALAR" }] };
let js = Buffer.from(JSON.stringify(g)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
const bpad = Buffer.concat([binOut, Buffer.alloc((4 - (binOut.length % 4)) % 4)]);
const hdr = Buffer.alloc(12); hdr.writeUInt32LE(0x46546c67, 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + bpad.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
fs.writeFileSync(out, Buffer.concat([hdr, ch(js.length, 0x4e4f534a), js, ch(bpad.length, 0x004e4942), bpad]));
console.log(`in ${idx.length / 3} tris -> ${ni.length / 3} tris (err ${err.toFixed(4)}), ${F.length / 3} verts, bbox ${mn.map((v) => v.toFixed(2))} .. ${mx.map((v) => v.toFixed(2))}`);
