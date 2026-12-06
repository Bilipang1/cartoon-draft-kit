// Split a fused car GLB into body + 4 wheel nodes pivoted at the hubs (vertex data shared, only index lists change).
// Front wheels = the two loose mesh islands; rear wheels = triangles inside the rear hub circle, replaced by front-wheel copies.
// usage: node split_car.cjs in.glb out.glb rearHubZ realLengthM
const fs = require('fs');
const [, , inp, out, rearZArg, lenArg] = process.argv;
const b = fs.readFileSync(inp), jl = b.readUInt32LE(12), j = JSON.parse(b.slice(20, 20 + jl)), binLen = b.readUInt32LE(20 + jl), bin = b.slice(28 + jl, 28 + jl + binLen);
const acc = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), n = a.count * ({ SCALAR: 1, VEC3: 3 }[a.type]); const T = { 5125: Uint32Array, 5123: Uint16Array, 5126: Float32Array }[a.componentType]; return T.from(new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + n * T.BYTES_PER_ELEMENT))); };
const prim = j.meshes[0].primitives[0], P = acc(prim.attributes.POSITION), I = acc(prim.indices), nv = P.length / 3, nt = I.length / 3;
// islands (weld by position so UV seams don't split)
const key = new Map(), id = new Int32Array(nv);
for (let v = 0; v < nv; v++) { const k = P[3 * v].toFixed(4) + ',' + P[3 * v + 1].toFixed(4) + ',' + P[3 * v + 2].toFixed(4); if (!key.has(k)) key.set(k, key.size); id[v] = key.get(k); }
const par = Int32Array.from({ length: key.size }, (_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
for (let t = 0; t < nt; t++) { const a = f(id[I[3 * t]]); par[f(id[I[3 * t + 1]])] = a; par[f(id[I[3 * t + 2]])] = a; }
const cnt = new Map(); for (let t = 0; t < nt; t++) { const r = f(id[I[3 * t]]); cnt.set(r, (cnt.get(r) || 0) + 1); }
const islands = [...cnt.entries()].sort((a, b) => b[1] - a[1]);
if (islands.length < 3) throw new Error('expected 2 loose front wheels, found ' + (islands.length - 1));
const bodyRoot = islands[0][0];
const wheelTris = { L: [], R: [] }, body = [];
const bb = () => ({ mn: [1e9, 1e9, 1e9], mx: [-1e9, -1e9, -1e9] }), grow = (B, v) => { for (let c = 0; c < 3; c++) { B.mn[c] = Math.min(B.mn[c], P[3 * v + c]); B.mx[c] = Math.max(B.mx[c], P[3 * v + c]); } };
const wb = { L: bb(), R: bb() };
for (let t = 0; t < nt; t++) { const r = f(id[I[3 * t]]); if (r === bodyRoot) { body.push(t); continue; } const s = P[3 * I[3 * t]] > 0 ? 'L' : 'R'; wheelTris[s].push(t); for (let k = 0; k < 3; k++) grow(wb[s], I[3 * t + k]); }
const hub = s => wb[s].mn.map((m, c) => (m + wb[s].mx[c]) / 2);
const radius = (wb.L.mx[1] - wb.L.mn[1]) / 2, rearZ = +rearZArg;
// cut rear wheels out of the body: every vertex inside the hub circle (+3 % slack) and in the wheel's x band
const inRear = v => { const x = Math.abs(P[3 * v]), y = P[3 * v + 1], z = P[3 * v + 2]; return x >= Math.min(Math.abs(wb.L.mn[0]), Math.abs(wb.R.mx[0])) - 0.04 && x <= Math.max(wb.L.mx[0], -wb.R.mn[0]) + 0.06 && Math.hypot(y - hub('L')[1], z - rearZ) <= radius * 1.03; };
const keep = body.filter(t => !(inRear(I[3 * t]) && inRear(I[3 * t + 1]) && inRear(I[3 * t + 2])));
console.log('front wheel tris', wheelTris.L.length, wheelTris.R.length, '| rear cut tris', body.length - keep.length, '| hubs', hub('L').map(v => v.toFixed(2)), hub('R').map(v => v.toFixed(2)), 'r', radius.toFixed(2));
// append index accessors
const chunks = [bin]; let off = bin.length;
const addIdx = tris => { const a = new Uint32Array(tris.length * 3); tris.forEach((t, i) => a.set(I.subarray(3 * t, 3 * t + 3), 3 * i)); const buf = Buffer.from(a.buffer); const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } j.bufferViews.push({ buffer: 0, byteOffset: off, byteLength: buf.length, target: 34963 }); chunks.push(buf); off += buf.length; j.accessors.push({ bufferView: j.bufferViews.length - 1, componentType: 5125, count: a.length, type: 'SCALAR' }); return j.accessors.length - 1; };
const mesh = (name, tris) => { j.meshes.push({ name, primitives: [{ ...prim, indices: addIdx(tris) }] }); return j.meshes.length - 1; };
const mBody = mesh('body', keep), mL = mesh('wheelL', wheelTris.L), mR = mesh('wheelR', wheelTris.R);
const scale = +lenArg / (Math.max(...[...Array(nv).keys()].map(v => P[3 * v + 2])) - Math.min(...[...Array(nv).keys()].map(v => P[3 * v + 2])));
const nodes = [{ name: 'car', scale: [scale, scale, scale], children: [] }, { name: 'body', mesh: mBody }];
const wheel = (name, m, h, at) => { nodes.push({ name, translation: at, children: [nodes.length + 1] }); nodes.push({ name: name + '_mesh', mesh: m, translation: h.map(v => -v) }); return nodes.length - 2; };
const hL = hub('L'), hR = hub('R');
nodes[0].children = [1, wheel('wheel_FL', mL, hL, hL), wheel('wheel_FR', mR, hR, hR), wheel('wheel_RL', mL, hL, [hL[0], hL[1], rearZ]), wheel('wheel_RR', mR, hR, [hR[0], hR[1], rearZ])];
j.nodes = nodes; j.scenes = [{ nodes: [0] }]; j.scene = 0; j.meshes.splice(0, 1); for (const n of j.nodes) if (n.mesh != null) n.mesh -= 1;
j.extras = { scale, wheelRadiusM: radius * scale };
const newBin = Buffer.concat(chunks), binPad = Buffer.alloc((4 - newBin.length % 4) % 4);
j.buffers[0].byteLength = newBin.length + binPad.length;
let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]);
const hdr = Buffer.alloc(12); hdr.writeUInt32LE(0x46546c67, 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + newBin.length + binPad.length, 8);
const ch = (len, type) => { const c = Buffer.alloc(8); c.writeUInt32LE(len, 0); c.writeUInt32LE(type, 4); return c; };
fs.writeFileSync(out, Buffer.concat([hdr, ch(js.length, 0x4e4f534a), js, ch(newBin.length + binPad.length, 0x004e4942), newBin, binPad]));
console.log('wrote', out, 'scale', scale.toFixed(4), 'wheel r', (radius * scale).toFixed(3), 'm');
