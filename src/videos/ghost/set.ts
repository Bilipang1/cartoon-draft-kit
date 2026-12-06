// Hitler vs the Ghost Army: the lower Rhine, March 1945 (realrefs: out/ghost/realrefs/SOURCES.md). The river runs along +x.
// Near bank (z > 0) = the German east bank: Hitler's bush, the towpath, the gun emplacements, barbed wire, shell craters,
// pollarded willows, a brick farm and the summer dyke behind. Far bank (z < -RIVER_W) = the American west bank: the open
// meadow the tank army rolls onto, a dirt road down from the dyke, poplar rows, a village with a church spire behind the
// dyke. Downriver at x ~ CROSS_X, "an empty stretch of the river miles away": engineers' ramps cut into both banks, no guns.
// Cartoon licence: the real Rhine is ~350-400 m wide at Wesel; 50 m here so the far bank's tanks read from the bush.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, house, nearLens } from "../../engine/build";
import { ctex, rep, rng } from "../../engine/paint";
import { ROCK_GEO, stick } from "../../engine/dress";
import { refTree, groundCover, leafMap } from "../../engine/trees3d";
import { reflectify } from "../../engine/surface";
import { NOINK } from "../../engine/ink";
import { ASSETS, Part } from "./assets";
import { shotOf, bushOpen, bushFade, armyShown } from "./story";
import { buildCrowd, poseCrowd, ARMY_A, Crowd } from "./crowd";
import { buildProps, poseProps, poseHandProps, handPropsFn, tankAt, heroPose, stopRock, rowOf, Props, GUNS, HIDE_I, HERO_A as HERO_A_XZ, BEAT, HERO_GUN, CAFE } from "./props";

export const RIVER_W = 50, WATER_Y = -1.3, BUSH: [number, number, number] = [0, 0, 11], CROSS_X = 566;
/** v10 (#67 "add more tanks and bridges"): three pontoon crossings on the empty stretch, 30 m apart */
export const CROSSES = [CROSS_X - 30, CROSS_X, CROSS_X + 30];
/** distance from x to the nearest crossing */
export const crossD = (x: number) => Math.min(...CROSSES.map((X) => Math.abs(x - X)));
const X0 = -260, X1 = 760, Z0 = -470, Z1 = 430, STEP = 3; // out to the ridges (a shorter ground left a pale gap under them from the aerial)
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** a summer dyke: 3.2 m high, 5 m crown, 6 m slopes either side */
const dyke = (d: number) => 3.2 * (1 - sm(2.5, 8.5, Math.abs(d)));
/** one bank's height by its distance into the land from its waterline (dz < 0 = under the river); `ramp` = 0..1 engineers' cut */
const bank = (x: number, dz: number, dykeAt: number, ramp: number) => {
  const run = 10 + 16 * ramp; // the ramp lengthens the slope into a gentle drive-down
  const slope = -2.6 + 2.6 * sm(-3, run - 3, dz);
  const roll = 0.12 * Math.sin(x * 0.07 + dz * 0.05) + 0.08 * Math.sin(x * 0.13 - dz * 0.11);
  return dz < -3 ? -2.6 : slope + roll * sm(6, 14, dz) + dyke(dz - dykeAt);
};
const rampK = (x: number) => 1 - sm(5, 9, crossD(x));
/** ground height at (x, z) */
export const hAt = (x: number, z: number) => {
  const r = rampK(x);
  if (z >= -RIVER_W / 2) return bank(x, z, 58, r);
  return bank(x, -RIVER_W - z, 58, r);
};

// ---------------- painted textures (speckle >= 2 px, low contrast: no shimmer under the slow push) ----------------
const rhineTex = () => ctex("ghostRhine", 1024, 1024, (g, r) => {
  g.fillStyle = "#3f8a98"; g.fillRect(0, 0, 1024, 1024); // teal river (refs 14 / pirate water: saturated, never murky grey)
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, l = 30 + r() * 70;
    g.strokeStyle = ["rgba(200,230,236,.35)", "rgba(240,250,250,.45)", "rgba(120,170,180,.25)"][i % 3]; g.lineWidth = 2.5 + r() * 2.5; // sparse ink ripples + light crests
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5 + r() * 10, x + l, y); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(240,248,244,.35)"; g.fillRect(r() * 1024, r() * 1024, 8 + r() * 12, 3); }
});
/** March meadow on the lower Rhine: olive + sage greens with dry straw, strokes >= 2 px (grassHD is pure lime: no red or
 *  blue to tint toward olive) */
const meadowTex = () => ctex("ghostMeadow", 1024, 1024, (g, r) => {
  g.fillStyle = "#8fa368"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { g.fillStyle = ["rgba(122,146,88,.35)", "rgba(160,170,112,.3)", "rgba(110,132,84,.3)"][i % 3]; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 90, 25 + r() * 60, r() * 3, 0, 7); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 4200; i++) { const x = r() * 1024, y = r() * 1024, l = 6 + r() * 9;
    g.strokeStyle = ["#7c9358", "#a2b276", "#6f8752", "#b8b483", "#94a86c"][i % 5]; g.lineWidth = 2 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - l); g.stroke(); }
});
const dirtTex = () => ctex("ghostDirt", 512, 512, (g, r) => {
  g.fillStyle = "#a88a66"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["#9a7c5a", "#b49674", "#a18262", "#8f7354"][i % 4]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(110,86,62,.45)"; g.lineWidth = 14; for (const x of [150, 362]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } // wheel ruts
});
const burlapTex = () => ctex("ghostBurlap", 256, 256, (g, r) => {
  g.fillStyle = "#bba37c"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(120,98,70,.35)"; g.lineWidth = 2;
  for (let i = 0; i < 256; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(140,112,80,.35)"; g.fillRect(r() * 256, r() * 256, 4 + r() * 10, 3); }
  g.strokeStyle = "rgba(90,70,50,.6)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 30); g.lineTo(256, 30); g.stroke(); // the tied end seam
});

// ---------------- pieces ----------------
/** a dirt road ribbon draped 7 cm over the ground (no shared top faces: z-fight rule) */
const road = (b: Batch, pts: [number, number][], w: number, mat = () => lam("ghostDirt", () => ({ map: dirtTex() }))) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []; let s = 0;
  const dense: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5));
    for (let k = 0; k < n; k++) dense.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); }
  dense.push(pts[pts.length - 1]);
  dense.forEach(([x, z], i) => {
    const [px, pz] = dense[Math.max(0, i - 1)], [nx, nz] = dense[Math.min(dense.length - 1, i + 1)], dx = nx - px, dz = nz - pz, L = Math.hypot(dx, dz) || 1, ox = (-dz / L) * w / 2, oz = (dx / L) * w / 2;
    if (i) s += Math.hypot(x - dense[i - 1][0], z - dense[i - 1][1]);
    for (const k of [-1, 1]) { const X = x + k * ox, Z = z + k * oz; pos.push(X, hAt(X, Z) + 0.07, Z); uv.push(k < 0 ? 0 : 1, s / w); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } // faces up
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  b.add(g, mat());
};
/** a basalt-rubble groyne (Buhne) from the bank out into the river; dir = +1 points toward +z */
const groyne = (b: Batch, x: number, zBank: number, dir: number, len: number, seed: number) => {
  const r = rng(seed), m = lam("ghostBasalt", () => ({ color: "#6a6c78" }));
  for (let s = 0; s < len; s += 0.7) for (let k = -1; k <= 1; k++) {
    const z = zBank + dir * s, X = x + k * 0.7 + (r() - 0.5) * 0.4, top = Math.max(WATER_Y + 0.35, hAt(x, zBank) - 0.25 - s * 0.06), sz = 0.45 + r() * 0.35;
    b.add(ROCK_GEO, m, new THREE.Matrix4().compose(V(X, top - sz * 0.45 - Math.abs(k) * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 6, r())), V(sz * 1.2, sz * 0.7, sz)));
  }
};
const BAG = (() => { const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * (1 + 0.08 * Math.sin(z * 9)), y * (1 - 0.25 * Math.abs(x)), z); } g.scale(0.38, 0.17, 0.22); g.computeVertexNormals(); return g; })();
/** a sandbag gun emplacement: a ring of two to three courses open at the back (+z), the gun points across the river (-z) */
const emplacement = (b: Batch, x: number, z: number, seed: number) => {
  const r = rng(seed), m = lam("ghostSandbag", () => ({ map: burlapTex() })), R = 2.3, y = hAt(x, z);
  for (let c = 0; c < 3; c++) for (let a = -2.4; a <= 2.4; a += 0.33) {
    const A = a + (c % 2) * 0.13 - Math.PI / 2, rr = R - c * 0.06, px = x + Math.cos(A) * rr, pz = z + Math.sin(A) * rr;
    if (c === 2 && Math.abs(a) > 1.6) continue;
    b.add(BAG, m, new THREE.Matrix4().compose(V(px, y + 0.15 + c * 0.3, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -A + Math.PI / 2 + (r() - 0.5) * 0.15, (r() - 0.5) * 0.08)), V(1, 1, 1)));
  }
};
/** a shell crater: a thrown-up ring of earth round a dark scoop */
const crater = (b: Batch, x: number, z: number, s: number) => {
  const y = hAt(x, z); if (nearLens(x, z, s + 12, y + 1)) return;
  b.add(new THREE.TorusGeometry(1, 0.22, 5, 16).rotateX(Math.PI / 2).scale(1, 0.16, 1), lam("ghostCraterRim", () => ({ color: "#9c8866" })), new THREE.Matrix4().compose(V(x, y + 0.01, z), new THREE.Quaternion(), V(s, s, s)));
  b.add(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), lam("ghostCraterIn", () => ({ color: "#6e5a48" })), new THREE.Matrix4().compose(V(x, y + 0.09, z), new THREE.Quaternion(), V(s * 0.85, 1, s * 0.85)));
};
/** barbed wire on X-frame pickets along the near bank */
const wire = (b: Batch, x0: number, x1: number, z: number, skip: (x: number) => boolean) => {
  const post = lam("ghostPicket", () => ({ color: "#7a6250" })), steel = lam("ghostWire", () => ({ color: "#5a5660" }));
  let prev: THREE.Vector3[] | null = null;
  for (let x = x0; x <= x1; x += 3) {
    if (skip(x)) { prev = null; continue; }
    const y = hAt(x, z);
    stick(b, V(x - 0.35, y - 0.1, z), V(x + 0.35, y + 1.0, z), 0.04, post); stick(b, V(x + 0.35, y - 0.1, z), V(x - 0.35, y + 1.0, z), 0.04, post);
    const now = [0.35, 0.65, 0.92].map((h) => V(x, y + h, z));
    if (prev) now.forEach((p, i) => stick(b, prev![i], p, 0.012, steel, 4));
    prev = now;
  }
};
/** German wooden ammo boxes, field grey with darker lids + rope handles, stacked 2-3 high */
const ammoBoxes = (b: Batch, x: number, z: number, yaw: number, seed: number) => {
  const r = rng(seed), box = lam("ghostAmmo", () => ({ color: "#6a7058" })), lid = lam("ghostAmmoLid", () => ({ color: "#525844" }));
  const n = 3 + Math.floor(r() * 3), c = Math.cos(yaw), sn = Math.sin(yaw), y0 = hAt(x, z);
  for (let i = 0; i < n; i++) { const lx = (i % 3) * 0.62 - 0.6, ly = Math.floor(i / 3) * 0.32, px = x + lx * c, pz = z - lx * sn;
    const m = new THREE.Matrix4().compose(V(px, y0 + ly + 0.14, pz), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw + (r() - 0.5) * 0.2), V(1, 1, 1));
    b.add(new THREE.BoxGeometry(0.56, 0.28, 0.36), box, m); b.add(new THREE.BoxGeometry(0.58, 0.04, 0.38).translate(0, 0.15, 0), lid, m); }
};
/** a lower-Rhine haystack (a rick under a red-brown straw cap) */
const haystack = (b: Batch, x: number, z: number) => {
  const y = hAt(x, z); // a rounded rick: a squat dome of straw with a darker weathered top
  b.add(new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), lam("ghostHay", () => ({ map: dirtTex(), color: "#f0d690" })), new THREE.Matrix4().compose(V(x, y - 0.5, z), new THREE.Quaternion(), V(1.9, 2.6, 1.9)));
  b.add(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.22), lam("ghostHayCap", () => ({ map: dirtTex(), color: "#c99a6a" })), new THREE.Matrix4().compose(V(x, y - 0.42, z), new THREE.Quaternion(), V(1.93, 2.62, 1.93)));
};
/** a farm fence: posts every 2.4 m, two rails, following the ground */
const fenceLine = (b: Batch, x0: number, x1: number, z: number) => {
  const wood = lam("ghostFence", () => ({ color: "#8a6f58" }));
  for (let x = x0; x <= x1; x += 2.4) { const y = hAt(x, z); stick(b, V(x, y - 0.2, z), V(x, y + 1.15, z), 0.06, wood);
    if (x + 2.4 <= x1) { const y2 = hAt(x + 2.4, z); for (const h of [0.5, 0.95]) stick(b, V(x, y + h, z), V(x + 2.4, y2 + h, z), 0.035, wood); } }
};
/** the user's grass_medium_01 clumps scattered over a meadow region (instanced; ground normals) */
const grassField = (R: THREE.Object3D, n: number, seed: number, x0: number, x1: number, z0: number, z1: number, keep: (x: number, z: number) => boolean) => {
  if (!ASSETS.clumps.length || !ASSETS.grassMat) return;
  const r = rng(seed), K = ASSETS.clumps.length, per: THREE.Matrix4[][] = Array.from({ length: K }, () => []);
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * r(), z = z0 + (z1 - z0) * r(); if (!keep(x, z)) continue;
    const s = 1.4 + r() * 1.0; per[Math.floor(r() * K)].push(new THREE.Matrix4().compose(V(x, hAt(x, z) - 0.03, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6.28), V(s, s * (0.8 + r() * 0.5), s))); }
  per.forEach((ms, k) => { if (!ms.length) return; const im = new THREE.InstancedMesh(ASSETS.clumps[k], ASSETS.grassMat!, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.receiveShadow = true; im.frustumCulled = false; im.layers.set(NOINK); R.add(im); });
};
/** reeds at the waterline: the user's grass clumps stretched tall, darker */
const REED_M = () => { const m = (ASSETS.grassMat as THREE.MeshLambertMaterial).clone(); m.color = new THREE.Color().setRGB(4.4, 6.2, 3.4); return m; };
let reedMat: THREE.Material | null = null;
const reeds = (R: THREE.Object3D, n: number, seed: number, x0: number, x1: number, z0: number, z1: number, keep: (x: number, z: number) => boolean) => {
  if (!ASSETS.clumps.length || !ASSETS.grassMat) return;
  reedMat ??= REED_M();
  const r = rng(seed), K = ASSETS.clumps.length, per: THREE.Matrix4[][] = Array.from({ length: K }, () => []);
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * r(), z = z0 + (z1 - z0) * r(); if (!keep(x, z)) continue;
    const s = 1.3 + r() * 0.8; per[Math.floor(r() * K)].push(new THREE.Matrix4().compose(V(x, hAt(x, z) - 0.05, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6.28), V(s, s * (2.6 + r() * 1.2), s))); }
  per.forEach((ms, k) => { if (!ms.length) return; const im = new THREE.InstancedMesh(ASSETS.clumps[k], reedMat!, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.receiveShadow = true; im.frustumCulled = false; im.layers.set(NOINK); R.add(im); });
};
/** low wooded ridges on both horizons (the lower Rhine's moraine hills: Reichswald, Hoher Niederrhein), for depth */
const ridges = (R: THREE.Object3D) => {
  for (const [z, h, seed] of [[-430, 55, 3], [400, 45, 9]] as const) {
    const g = new THREE.PlaneGeometry(2400, 160, 240, 8).rotateX(-Math.PI / 2).translate(250, 0, z), p = g.attributes.position as THREE.BufferAttribute, r = rng(seed), ph = [r() * 9, r() * 9, r() * 9];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), dz = Math.abs(p.getZ(i) - z) / 80, prof = Math.max(0, 1 - dz * dz);
      p.setY(i, prof * h * (0.6 + 0.25 * Math.sin(x * 0.006 + ph[0]) + 0.15 * Math.sin(x * 0.017 + ph[1]) + 0.06 * Math.sin(x * 0.05 + ph[2])) - 2); }
    g.computeVertexNormals();
    R.add(new THREE.Mesh(g, lam("ghostRidge", () => ({ map: ASSETS.natureTex.leaves ? leafRidgeTex() : meadowTex(), color: "#4f7048" }))));
  }
};
const leafRidgeTex = () => ctex("ghostRidgeWood", 512, 512, (g, r) => { // far woods: dark clumps on green, read as forest at 400 m
  g.fillStyle = "#6f8f5c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = ["#5a7a4c", "#7d9c66", "#4c6a44", "#8aa874"][i % 4]; g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 9, 0, 7); g.fill(); }
});
/** the village church: brick tower + slate spire (the photos' church behind the far bank) */
const church = (b: Batch, x: number, z: number) => {
  const y = hAt(x, z), brick = lam("ghostChurchBrick", () => ({ color: "#b8684c" })), slate = lam("ghostSpire", () => ({ color: "#5a6688" }));
  b.add(boxGeo(V(x - 2.6, y - 0.5, z - 2.6), V(x + 2.6, y + 17, z + 2.6)), brick);
  b.add(new THREE.ConeGeometry(3.4, 11, 8).rotateY(Math.PI / 8), slate, new THREE.Matrix4().makeTranslation(x, y + 17 + 5.5, z));
  b.add(boxGeo(V(x - 9, y - 0.5, z + 2.6), V(x + 4, y + 8, z + 12)), brick);
  b.add(new THREE.CylinderGeometry(0.01, 6.6, 4.2, 4, 1).rotateY(Math.PI / 4).scale(1.0, 1, 0.75), lam("ghostChurchRoof", () => ({ color: "#8e4a3a" })), new THREE.Matrix4().makeTranslation(x - 2.5, y + 10.1, z + 7.3));
};

// ---------------- the user's models ----------------
const LEAF_TINT = ["#7c9e52", "#8aa95c", "#6f9450"]; // March greens, muted (the 60 % background)
const NAT_M = (k: Part["tex"], v: number) => k === "bark" ? lam("ghostNatBark", () => ({ map: ASSETS.natureTex.bark, color: "#b8a898" }))
  : lam("ghostNatLeaf" + v, () => ({ map: ASSETS.natureTex.leaves, color: LEAF_TINT[v], alphaTest: 0.45, side: THREE.DoubleSide }));
const natH = new Map<string, number>();
/** one nature model as its own group (a moving piece), h metres tall, origin at its foot */
const natureObj = (name: string, h: number, yaw: number) => {
  const g = new THREE.Group(), parts = ASSETS.nature[name] ?? [];
  if (!natH.has(name)) { const bx = new THREE.Box3(); parts.forEach((q) => { q.geo.computeBoundingBox(); bx.union(q.geo.boundingBox!); }); natH.set(name, Math.max(0.01, bx.max.y)); }
  const k = h / (natH.get(name) ?? 1);
  for (const q of parts) { const m = new THREE.Mesh(q.geo, NAT_M(q.tex, 1)); m.scale.setScalar(k); m.rotation.y = yaw; m.castShadow = true; if (q.tex === "leaves") m.layers.set(NOINK); g.add(m); }
  g.name = "ghostKeep"; return g;
};
/** one of the user's StarterNaturePack models (bushes, trees), h metres tall, standing on the ground */
let LEAVES = new Batch(); // leaf cards (fresh per buildSet): built on NOINK (ink on every card read as black speckle)
const nature = (b: Batch, name: string, x: number, z: number, h: number, yaw: number) => {
  const parts = ASSETS.nature[name]; if (!parts?.length) return;
  if (!natH.has(name)) { const bx = new THREE.Box3(); parts.forEach((q) => { q.geo.computeBoundingBox(); bx.union(q.geo.boundingBox!); }); natH.set(name, Math.max(0.01, bx.max.y)); }
  const k = h / natH.get(name)!, m = new THREE.Matrix4().compose(V(x, hAt(x, z) - 0.05, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(k, k, k));
  const v = Math.abs(Math.floor(x * 13 + z * 7)) % 3;
  for (const q of parts) (q.tex === "leaves" ? LEAVES : b).add(q.geo, NAT_M(q.tex, v), m);
};
/** the user's Poly Haven tree_small_02 (hero trees near the lens), h metres tall */
const tree02 = (b: Batch, x: number, z: number, h: number, yaw: number) => {
  if (!ASSETS.tree02.length) return;
  const k = h / 4.53, m = new THREE.Matrix4().compose(V(x, hAt(x, z) - 0.05, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(k, k, k));
  ASSETS.tree02.forEach((q, i) => (q.leaves ? LEAVES : b).add(q.geo, lam("ghostT2_" + i, () => ({ map: q.map, side: q.leaves ? THREE.DoubleSide : THREE.FrontSide })), m));
};
/** the user's Sherman scan (CC-BY Renafox), as one InstancedMesh; yaw 0 = the gun along +x */
const TANK_FWD = -1; // the PCA long axis put the gun at -x (checked on the tank close-up)
const OUTLINE = (() => { const m = new THREE.MeshBasicMaterial({ color: "#160e12", side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize( normal ) * 0.045;"); };
  m.customProgramCacheKey = () => "ghostOutline045n"; return m; })(); // `normal` (not objectNormal): also compiles on a plain Mesh (the hero tanks)
const starTex = () => ctex("ghostStar", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "#f4f2ea"; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 46 : 118; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); });
const shermans = (R: THREE.Object3D, at: [number, number, number][]) => {
  const geo = ASSETS.sherman; if (!geo) return null;
  if (!geo.attributes.color) { const p = geo.attributes.position as THREE.BufferAttribute, bb = geo.boundingBox!, H = bb.max.y - bb.min.y, col: number[] = [], o = new THREE.Color("#ffffff"), tr = new THREE.Color("#8f8274");
    for (let i = 0; i < p.count; i++) { const k = 1 - Math.min(1, Math.max(0, (p.getY(i) - bb.min.y - 0.26 * H) / (0.08 * H))); const c = o.clone().lerp(tr, k); col.push(c.r, c.g, c.b); } // tracks + bogies grey-brown
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); }
  const m = lam("ghostShermanPaint", () => ({ color: "#7a8458", vertexColors: true })) /* matte: a steel sheen sparkled in white blotches on the scan dents */;
  const im = new THREE.InstancedMesh(geo, m, at.length), ol = new THREE.InstancedMesh(geo, OUTLINE, at.length);
  for (const q of [im, ol]) { q.frustumCulled = false; q.layers.set(NOINK); R.add(q); }
  im.castShadow = true; im.receiveShadow = false; // no self-shadow: the scan's dents shadowed into violet blotches
  // white Allied stars: both hull sides (rear half, above the tracks) and the engine deck
  const bb = geo.boundingBox!, L = bb.max.x - bb.min.x, W = bb.max.z - bb.min.z, H = bb.max.y - bb.min.y, back = -TANK_FWD; // +x end = the back when the gun is at -x
  const sm = lam("ghostStar", () => ({ map: starTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  const rel = [-1, 1].map((sd) => new THREE.Matrix4().compose(V(back * 0.18 * L, 0.5 * H, sd * (W / 2 - 0.12)), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), sd > 0 ? 0 : Math.PI), V(0.95, 0.95, 1)));
  rel.push(new THREE.Matrix4().compose(V(back * 0.33 * L, 0.66 * H, 0), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), V(1.1, 1.1, 1)));
  const st = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), sm, at.length * rel.length); st.frustumCulled = false; st.layers.set(NOINK); R.add(st);
  // the two hero balloon tanks (props.ts heroPose): own materials, so A can go see-through as the lens flies through it
  const hero = () => {
    const g = new THREE.Group(), mat = (m as THREE.MeshLambertMaterial).clone(), body = new THREE.Mesh(geo, mat), line = new THREE.Mesh(geo, OUTLINE);
    body.castShadow = true; g.add(body, line);
    for (const r of rel) { const s = new THREE.Mesh(st.geometry, sm); s.applyMatrix4(r); g.add(s); }
    g.name = "ghostKeep"; g.traverse((o) => { o.layers.set(NOINK); o.frustumCulled = false; }); R.add(g); return g;
  };
  const rig: TankRig = { im, ol, st, at, rel, heroes: [hero(), hero()] };
  poseTanks(rig, 0);
  return rig;
};
export type TankRig = { im: THREE.InstancedMesh; ol: THREE.InstancedMesh; st: THREE.InstancedMesh; at: [number, number, number][]; rel: THREE.Matrix4[]; heroes: THREE.Group[] };
const TM = new THREE.Matrix4(), TQ = new THREE.Quaternion(), TP = new THREE.Quaternion(), ONE = V(1, 1, 1), ZERO = V(0, 0, 0), UP = V(0, 1, 0), ZA = V(0, 0, 1);
/** the tank's world point from a local (scan) point, for the hero pose [x, y, z, yaw, squash, pitch] */
const tankQ = (yaw: number, pitch: number) => TQ.setFromAxisAngle(UP, yaw + (TANK_FWD < 0 ? Math.PI : 0)).multiply(TP.setFromAxisAngle(ZA, pitch));
/** hero A's barrel near the muzzle (the bird's nest), world space */
export const heroBarrel = (f: number): [number, number, number] => {
  // v4: fixed on the barrel near the muzzle (the bbox guess put it inside the turret): gun axis ~2.2 m up, 3.4 m forward (+z)
  const [x, y, z] = heroPose("A", f); void HERO_A_XZ; void tankQ;
  return [x, y + 2.2, z + 3.4];
};
/** blockout motion (props.ts tankAt / heroPose): roll-in + stop rock, the pumped + carried hero B, the real column crossing */
const poseTanks = (T: TankRig, f: number) => {
  T.at.forEach((b, i) => {
    const [x, y, z, yaw] = tankAt(i, b, f);
    TM.compose(V(x, y, z), tankQ(yaw, crossD(b[0]) > 40 ? stopRock(f, rowOf(b[1])) : 0), i === HIDE_I ? ZERO : ONE);
    T.im.setMatrixAt(i, TM); T.ol.setMatrixAt(i, TM);
    T.rel.forEach((r, k) => T.st.setMatrixAt(i * T.rel.length + k, TM.clone().multiply(r)));
  });
  for (const m of [T.im, T.ol, T.st]) m.instanceMatrix.needsUpdate = true;
  (["A", "B"] as const).forEach((w, k) => {
    const g = T.heroes[k], [x, y, z, yaw, sq, pitch] = heroPose(w, f);
    g.position.set(x, y, z); g.quaternion.copy(tankQ(yaw, pitch)); g.scale.set(1 + 0.15 * (1 - Math.min(1, sq)), sq, 1 + 0.15 * (1 - Math.min(1, sq)));
    if (w === "B") g.children.forEach((c, j) => { if (j >= 2) c.visible = sq > 0.95; }); // v8 (verifier 11): no star card floating off the flat rubber
    if (w === "A") { // the lens flies through its rubber skin: see-through (olive glow) only while the lens is inside
      const thru = f >= BEAT.THRU[0] && f < BEAT.THRU[1], body = g.children[0] as THREE.Mesh, mat = body.material as THREE.MeshLambertMaterial;
      mat.transparent = thru; mat.opacity = thru ? 0.32 : 1; mat.depthWrite = !thru; mat.emissive.set(thru ? "#3a4a18" : f >= 940 && f < 1012 ? "#33402a" : "#000000"); // v11: an olive fill in the backlit tank shot (brown read as mud)
      g.children[1].visible = !thru;
    }
  });
};

// ---------------- the river: flowing water ----------------
// Two layers of the painted water drift downstream at different speeds and scales; four travelling wave trains bend the
// normal (downstream + a cross chop), so the fresnel sky reflection (reflectify) ripples and moves like a current; a
// sharp sun glint rides the wave normals. Shore foam = its own scrolling strip at each waterline.
const RIVER_U = { uT: { value: 0 } };
const FLOW_MAP = `
#ifdef USE_MAP
  vec2 fp = vWPos.xz;
  vec4 t1 = texture2D( map, fp / 26.0 + vec2( uT * 0.045, 0.0 ) );
  vec4 t2 = texture2D( map, vec2( fp.x, fp.y * 1.6 ) / 15.0 + vec2( uT * 0.07, 0.37 ) );
  diffuseColor *= mix( t1, t2, 0.5 );
#endif
  { vec3 wv = vWPos - cameraPosition; float dep = asin( clamp( -wv.y / length( wv ), 0.0, 1.0 ) );
    float hz = 1.0 - smoothstep( 0.0, 0.45, dep ); // 1 at the horizon .. 0 looking 26 deg down
    diffuseColor.rgb *= mix( vec3( 0.62, 0.78, 0.86 ), vec3( 1.25, 1.22, 1.12 ), hz ); }`;
const FLOW_NRM = `
{ vec2 p = vWPos.xz; float t = uT; vec2 gr = vec2( 0.0 );
  gr += 0.05 * 0.55 * cos( dot( p, vec2( 0.95, 0.30 ) ) * 0.55 - t * 1.3 ) * vec2( 0.95, 0.30 );
  gr += 0.035 * 0.90 * cos( dot( p, vec2( 0.80, -0.60 ) ) * 0.90 - t * 1.9 ) * vec2( 0.80, -0.60 );
  gr += 0.04 * 2.10 * cos( dot( p, vec2( 0.99, 0.12 ) ) * 2.10 - t * 2.8 ) * vec2( 0.99, 0.12 );
  gr += 0.025 * 3.70 * cos( dot( p, vec2( 0.60, 0.80 ) ) * 3.70 - t * 3.6 ) * vec2( 0.60, 0.80 );
  normal = normalize( ( viewMatrix * vec4( normalize( vec3( -gr.x, 1.0, -gr.y ) ), 0.0 ) ).xyz ); }`;
const GLINT = `
#if NUM_DIR_LIGHTS > 0
{ vec3 Hh = normalize( directionalLights[ 0 ].direction + normalize( vViewPosition ) );
  outgoingLight += directionalLights[ 0 ].color * pow( max( dot( normal, Hh ), 0.0 ), 220.0 ) * 0.7; }
#endif
#include <opaque_fragment>`;
const riverMat = (map: THREE.Texture) => {
  const m = lam("ghostRiverFlow", () => ({ map }));
  if (!m.userData.flow) {
    m.userData.flow = true;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); Object.assign(sh.uniforms, RIVER_U);
      sh.fragmentShader = "uniform float uT;\n" + sh.fragmentShader.replace("#include <map_fragment>", FLOW_MAP)
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + FLOW_NRM).replace("#include <opaque_fragment>", GLINT);
    };
    m.customProgramCacheKey = () => "ghostRiverFlow1";
    reflectify(m, "sky", 0.6);
  }
  return m;
};
const foamTex = () => ctex("ghostFoam", 1024, 128, (g, r) => {
  g.clearRect(0, 0, 1024, 128); g.lineCap = "round";
  for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
    const x = r() * 1024, y = 30 + row * 28 + (r() - 0.5) * 10, l = 30 + r() * 90;
    g.strokeStyle = `rgba(252,253,250,${0.95 - row * 0.2})`; g.lineWidth = 9 - row * 2;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y - 6, x + l * 0.6, y + 6, x + l, y); g.stroke();
  }
});

export type GhostSet = { water: THREE.Mesh; foam: THREE.Mesh[]; sky: THREE.Mesh; tanks: TankRig | null; engineSky: THREE.Object3D[]; props: Props; halves: THREE.Group[]; army: Crowd; bush: THREE.Group };
/** v10: a nature object with its OWN material copies (so fading it leaves every other bush alone) */
// v11 (#78 "bush color changed"): Material.clone() drops onBeforeCompile, so the copies lost the engine's two-tone shading
// (raw yellow Lambert): carry the shader hook + its cache key over
const ownMats = (g: THREE.Group) => { g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const src = m.material as THREE.Material, c = src.clone();
  c.onBeforeCompile = src.onBeforeCompile; c.customProgramCacheKey = src.customProgramCacheKey; m.material = c; }); return g; };
/** fade a group: transparent + no depth write only while fading, hidden when gone (no ink, no shadow) */
const fadeTo = (g: THREE.Object3D, a: number) => { g.visible = a > 0.01; g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
  const mt = m.material as THREE.MeshLambertMaterial, fading = a < 0.999; if (mt.transparent !== fading) { mt.transparent = fading; mt.needsUpdate = true; }
  mt.opacity = a; mt.depthWrite = !fading; m.castShadow = a > 0.6; }); };
/** the front bush halves' spot: closed = one bush over his legs; open k 0..1 = each half slid out sideways + leaning away */
export const halfAt = (s: number, k: number): [number, number, number] => [BUSH[0] + 0.15 + s * (0.42 + 1.25 * k), BUSH[2] + 2.45 + 0.25 * k, s * 0.35 * k];
export const buildSet = (R: THREE.Object3D, _kit: Kit): GhostSet => {
  // the engine's painted sky bits (gradient dome, cloud cards, sun disc + halo) are the only children so far: the user's
  // sky photo replaces them (hidden every frame in poseSet, which runs after the engine poses them)
  const engineSky = R.children.filter((o) => (o as THREE.Sprite).isSprite || ((o as THREE.Mesh).isMesh && !Array.isArray((o as THREE.Mesh).material) && /MeshBasicMaterial|ShaderMaterial/.test(((o as THREE.Mesh).material as THREE.Material).type)));
  const b = new Batch(); LEAVES = new Batch();
  // ---- ground: one heightfield, painted grass x vertex tint (meadow / sand + gravel shore / mud below the water / ploughed fields)
  const nx = (X1 - X0) / STEP, nz = (Z1 - Z0) / STEP, g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, nx, nz).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute, col: number[] = [], c = new THREE.Color(), uv = g.attributes.uv as THREE.BufferAttribute;
  const DRY = new THREE.Color("#e0d29a"), LUSH = new THREE.Color("#8c9c74"), MEADOW = new THREE.Color("#f4f0d8"), SAND = new THREE.Color("#e2d2aa"), MUD = new THREE.Color("#8a7a62"), FIELD = new THREE.Color("#b8906c"), DYKE = new THREE.Color("#c8d0a4"); // March meadow: muted olive (the 60 % background)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = hAt(x, z); p.setY(i, y); uv.setXY(i, x / 6, z / 6);
    const shore = 1 - sm(0.45, 0.95, y - WATER_Y), field = (z > 66 || z < -RIVER_W - 66) && Math.floor((x + 400) / 26) % 3 === 0 ? 1 : 0;
    const pn = 0.5 + 0.3 * Math.sin(x * 0.045 + z * 0.06) + 0.2 * Math.sin(x * 0.13 - z * 0.09); // big soft patches: dry straw / dark lush
    c.copy(MEADOW).lerp(DRY, sm(0.62, 0.9, pn) * 0.6).lerp(LUSH, (1 - sm(0.12, 0.4, pn)) * 0.55).lerp(DYKE, sm(1, 2.5, y)).lerp(FIELD, field * 0.85).lerp(SAND, shore).lerp(MUD, 1 - sm(-1.0, -0.3, y - WATER_Y));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, lam("ghostGround4", () => ({ map: ASSETS.lawn ?? meadowTex(), vertexColors: true }))); // its own mesh (Batch merging drops the colour attribute)
  ground.receiveShadow = true; R.add(ground);

  // ---- roads: dyke crowns, the near towpath, the far bank's drive down to the tank meadow, the crossing ramps
  road(b, [[X0 + 5, 58], [X1 - 5, 58]], 3.4); road(b, [[X0 + 5, -RIVER_W - 58], [X1 - 5, -RIVER_W - 58]], 3.4);
  road(b, [[-160, 10], [-40, 9.5], [-12, 9.2], [14, 9.4], [120, 10], [CROSS_X - 30, 10.5]], 2.2);
  road(b, [[30, -RIVER_W - 58], [26, -RIVER_W - 48], [18, -RIVER_W - 34], [12, -RIVER_W - 22], [8, -RIVER_W - 13]], 3.2);
  road(b, [[CROSS_X, 58], [CROSS_X, 30], [CROSS_X, 10], [CROSS_X, -1]], 4); road(b, [[CROSS_X, -RIVER_W + 1], [CROSS_X, -RIVER_W - 10], [CROSS_X, -RIVER_W - 30], [CROSS_X, -RIVER_W - 58]], 4);

  // ---- the shores' sand + gravel strips (dipping under the water) and ploughed strips beyond both dykes
  const sand = () => lam("ghostSand", () => ({ map: dirtTex(), color: "#f4e6c6" })), plough = () => lam("ghostPlough", () => ({ map: dirtTex(), color: "#c49a78" }));
  const wavy = (z: number, a: number, k = 1): [number, number][] => { const out: [number, number][] = []; for (let x = X0 + 5; x <= X1 - 5; x += 4) out.push([x, z + k * (a * Math.sin(x * 0.07) + 0.5 * a * Math.sin(x * 0.19 + 1.3))]); return out; };
  road(b, wavy(3.2, 0.8), 4.6, sand); road(b, wavy(-RIVER_W - 3.2, 0.8, -1), 4.6, sand);
  const wet = () => lam("ghostWetSand", () => ({ map: dirtTex(), color: "#9a8a6c" }));
  road(b, wavy(1.6, 0.5), 1.5, wet); road(b, wavy(-RIVER_W - 1.6, 0.5, -1), 1.5, wet);
  for (let x = X0 + 20; x < X1 - 30; x += 78) { road(b, [[x, 75], [x + 30, 75]], 16, plough); road(b, [[x + 20, -RIVER_W - 76], [x + 50, -RIVER_W - 76]], 16, plough); }
  // ---- Hitler's bush: a dense clump near the shore, two smaller ones beside it, reeds at its foot
  // (v10 #59: the big clump is its own object with its own materials, so it can fade while he zips up: built below)
  nature(b, "F1_BushMid", BUSH[0] - 2.5, BUSH[2] + 1.2, 1.9, 1.7);
  nature(b, "F1_BushLow", BUSH[0] - 4.4, BUSH[2] - 0.4, 1.4, 2.9); // v10: west of his bush (it stood between the dive lens and the crate)
  // v7 (#21): the front of his bush is two moving halves (bushHalf) that step aside as the hook's lens moves in
  // ---- the user's trees + bushes along both shores, poplar rows on the skylines
  const TREES = ["F1_Tree1", "F1_Tree2", "F1_Tree3", "F1_Tree4"], BUSHES = ["F1_BushHigh", "F1_BushMid", "F1_BushLow"];
  for (let x = -200; x <= 700; x += 15) {
    const r = rng(Math.floor(x * 7 + 1000));
    if (Math.abs(x - BUSH[0]) > 10 && crossD(x) > 14 && !(x > 8 && x < 42)) nature(b, TREES[Math.floor(r() * 4)], x + r() * 5, 9 + r() * 3, 6 + r() * 3, r() * 6.28); // v8: none on the dawn lens path (leaves fell through the lens, verifier 8)
    const tankMeadow = x > -40 && x < 50; // the parked tank rows sit on this shore now (v3): no trees / bushes in them
    if (crossD(x) > 14 && !tankMeadow) nature(b, TREES[Math.floor(r() * 4)], x + r() * 5, -RIVER_W - 9 - r() * 3, 6 + r() * 3, r() * 6.28);
    if (Math.abs(x + 7 - BUSH[0]) > 8 && crossD(x + 7) > 10) nature(b, BUSHES[Math.floor(r() * 3)], x + 7, 7 + r() * 2, 1.2 + r() * 0.8, r() * 6.28);
    if (crossD(x + 7) > 10 && !(x + 7 > -40 && x + 7 < 50)) nature(b, BUSHES[Math.floor(r() * 3)], x + 7, -RIVER_W - 7 - r() * 2, 1.2 + r() * 0.8, r() * 6.28);
  }
  // the skyline rows (the 1945 photos' tree lines): the user's nature-pack trees, big
  for (let x = -230; x <= 740; x += 10) { const r = rng(Math.floor(x * 3 + 77)); if (Math.abs(x - 22) > 16 && crossD(x) > 12 && Math.abs(x + 1.5) > 9 /* clear behind hero A (the tank-at-the-lens frame) */) nature(b, TREES[Math.floor(r() * 4)], x + r() * 3, -RIVER_W - 44 + r() * 3, 11 + r() * 4, r() * 6.28); }
  for (let x = -230; x <= 740; x += 12) { const r = rng(Math.floor(x * 5 + 31)); if (crossD(x) > 12) nature(b, TREES[Math.floor(r() * 4)], x + r() * 3, 64 + r() * 3, 11 + r() * 4, r() * 6.28); } // v10: back from 44 (its shadows lay across his army)
  // v11 (#86 "too empty, no trees and props"): the Ghost Army HQ yard gets its own trees, hedges and bushes round it
  for (const [x, z, h, yaw] of [[-11, -128, 6.8, 0.4], [-13, -141, 7.2, 2.2], [-9.5, -149, 6.4, 4.1], [24.5, -126, 7.0, 1.3], [26, -140, 6.6, 3.0], [21, -151, 7.4, 5.2], [-4, -153, 6.2, 0.9], [8, -154, 6.9, 2.6]] as const) tree02(b, x, z, h, yaw);
  { const r = rng(4242); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, x = 6 + Math.cos(a) * (17 + r() * 3), z = -136 + Math.sin(a) * (14 + r() * 2);
    if (x > 9.5 && x < 16.5 && z > -132) continue; // the column's lane north to the river stays open
    nature(b, i % 3 ? BUSHES[Math.floor(r() * 3)] : TREES[Math.floor(r() * 4)], x, z, i % 3 ? 1.3 + r() * 0.9 : 5.5 + r() * 2.5, r() * 6.28); } }
  // hero trees near the lenses: the user's tree_small_02
  for (const [x, z, h, yaw] of [[-16, 21, 6.5, 0.3], [18, 25, 7, 2.1], [-34, 13, 6, 4.0], [-42, -RIVER_W - 20, 6.5, 1.2], [46, -RIVER_W - 27, 7, 3.3], [CROSS_X - 18, 20, 6.5, 0.8], [CROSS_X + 21, -RIVER_W - 19, 6.8, 5.1]] as const) tree02(b, x, z, h, yaw);
  // ---- groynes into the river on both banks (one beside the bush gives the shore a foreground line)
  for (const x of [-170, -95, -24, 52, 130, 210, 300, 400, 480, 650, 730]) { groyne(b, x, 2, -1, 18, x + 300); groyne(b, x + 40, -RIVER_W - 2, 1, 18, x + 900); }
  // ---- the German gun line: sandbag emplacements either side of the bush, wire along the shore, shell craters behind
  GUNS.forEach(([x, z], i) => { if (i !== HERO_GUN && i < 8) emplacement(b, x, z, 40 + i); }); // v11: the battery behind his crate stands in the open (sandbags hid it from the low lens) // the hero gun stands open: the lens rides its breech (C)
  wire(b, -150, 150, 5.2, (x) => Math.abs(x - BUSH[0]) < 7 || GUNS.some(([gx]) => Math.abs(x - gx) < 4));
  { const r = rng(91); for (let i = 0; i < 14; i++) { const x = -110 + r() * 220, z = 24 + r() * 26; if (Math.abs(x) > 10 && !(x < -28 && z < 36)) crater(b, x, z, 0.8 + r() * 0.6); /* none at the dawn gun-line lens: a near crater read as a giant donut */ } }
  // ---- farms + village: a brick farm on the near side behind the gun line, the far village + church behind its dyke
  house(b, 64, 34, Math.PI, 9, 7, 4.2, 7, hAt(64, 34)); house(b, 78, 36, -Math.PI / 2, 6, 6, 3.4, 2, hAt(78, 36)); // fronts toward the river
  for (const [x, z, yaw, si] of [[-60, -150, 0, 7], [-44, -152, 0, 2], [-26, -149, 0.1, 7], [-8, -151, 0, 3], [14, -150, 0, 2], [70, -146, 0, 7], [530, -150, 0, 7], [600, -150, 0, 2]] as const) house(b, x, z, yaw, 8, 7, 4, si, hAt(x, z)); // fronts toward the river (+z)
  church(b, -30, -168); church(b, 584, -170);
  // ---- telegraph poles on the near dyke road
  for (let x = -240; x <= 740; x += 32) { const y = hAt(x, 61); stick(b, V(x, y - 0.3, 61), V(x, y + 7, 61), 0.11, lam("ghostPole", () => ({ color: "#6e5646" }))); stick(b, V(x - 0.9, y + 6.5, 61), V(x + 0.9, y + 6.5, 61), 0.06, lam("ghostPole", () => ({ color: "#6e5646" }))); }
  // ---- grass tufts + flowers where lenses sit near the ground (bush, the far meadow, the crossing)
  // (the engine's card tufts read as dark stumps against the low sun: the user's grass clumps replace them below)
  // ---- dressing (refs 07 / 14 density): ammo crates + a sandbag pile beside each emplacement, field fences on both meadows
  GUNS.forEach(([x, z], i) => { if (i !== HERO_GUN) ammoBoxes(b, x + 3.4, z + 2, 0.3 * i, 60 + i); });
  for (const [x0, x1, z] of [[-140, -40, 31], [26, 120, 33], [-60, 80, -RIVER_W - 48], [CROSS_X - 70, CROSS_X - 12, 26]] as const) fenceLine(b, x0, x1, z);
  /* (no track ruts: draped ribbons get inked edges and read as wooden planks) */
  ammoBoxes(b, 6.2, 4.1, 0.6, 77); ammoBoxes(b, 13.2, 5.2, 2.0, 78);
  house(b, -24, 36, Math.PI, 8, 6, 3.6, 7, hAt(-24, 36)); house(b, 30, -RIVER_W - 30, 0.2, 7, 6, 3.4, 2, hAt(30, -RIVER_W - 30)); // red roofs in the near midgrounds (the 10 % accent)
  for (const [x, z] of [[12, 34], [-58, 33], [-20, -RIVER_W - 24]] as const) haystack(b, x, z); // v9: (-9, 30) went (it filled the army crane's lens)
  const props = buildProps(R, b); // PLAN_v1 blockout stand-ins: guns, café, sound truck, rowboat, pontoon bridge
  b.build(R);
  { const lg = new THREE.Group(); LEAVES.build(lg); lg.traverse((o) => o.layers.set(NOINK)); R.add(lg); }

  // ---- the river: flowing water (world-space uv in the shader), its own mesh
  const wt = rhineTex(); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.needsUpdate = true;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, RIVER_W + 12, 1, 1).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, WATER_Y, -RIVER_W / 2), riverMat(wt));
  water.receiveShadow = true; R.add(water);
  // ---- the user's grass clumps where lenses sit low (bush meadow, gun line, far meadow, the crossing)
  const meadow = (x: number, z: number) => hAt(x, z) > WATER_Y + 0.55 && Math.hypot(x - BUSH[0], z - BUSH[2]) > 2.6 && !(x > 1.0 && x < 5.8 && z > 12.2 && z < 15.4) /* v11: the fall heap reads */ && Math.abs(z - 9.5) > 1.3 && !(Math.abs(x - CAFE[0]) < 4.8 && Math.abs(z - CAFE[1]) < 3.8); // no grass through the café floor
  grassField(R, 16000, 11, -40, 40, 3, 42, meadow);
  grassField(R, 9000, 12, -115, -40, 8, 40, meadow);
  grassField(R, 12000, 13, -50, 60, -RIVER_W - 42, -RIVER_W - 3, (x, z) => meadow(x, z) && !(Math.abs(x - 16 - (z + RIVER_W + 13) * 0.3) < 2.2 && z < -RIVER_W - 10));
  grassField(R, 9000, 14, CROSS_X - 35, CROSS_X + 35, 3, 40, (x, z) => meadow(x, z) && crossD(x) > 2.6);
  // v11 (#86): grass in the HQ yard (off the column's lane, the map table and the tent floors)
  grassField(R, 9000, 15, -18, 30, -152, -116, (x, z) => meadow(x, z) && !(x > 10.5 && x < 15.5 && z > -146) && !(Math.abs(x - 2.6) < 2.6 && Math.abs(z + 138.4) < 2.4));
  ridges(R);
  const shore = (z0: number, z1: number) => (x: number, z: number) => { const y = hAt(x, z); return y > WATER_Y - 0.1 && y < WATER_Y + 0.7 && z >= z0 && z <= z1; };
  reeds(R, 7000, 21, -120, 140, 0.5, 3.5, shore(0.5, 3.5)); reeds(R, 7000, 22, -120, 140, -RIVER_W - 3.5, -RIVER_W - 0.5, shore(-RIVER_W - 3.5, -RIVER_W - 0.5));
  reeds(R, 2500, 23, CROSS_X - 60, CROSS_X + 60, 0.5, 3.5, (x, z) => shore(0.5, 3.5)(x, z) && crossD(x) > 3);
  // ---- shore foam: a strip at each waterline (the bank hides the part above the water), scrolling downstream
  const foam = [2.0, -RIVER_W - 2.0].map((z) => {
    const ft = foamTex(); ft.wrapS = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 40, 1);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 2.2).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, WATER_Y + 0.03, z),
      new THREE.MeshLambertMaterial({ map: ft, transparent: true, depthWrite: false }));
    fm.layers.set(NOINK); fm.renderOrder = 2; R.add(fm); return fm;
  });
  // ---- the user's painted sky photos (sky_09 day, sky_15 dawn) on a dome that follows the lens
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), new THREE.ShaderMaterial({
    uniforms: { map: { value: ASSETS.sky.day }, sat: { value: 1.45 }, expo: { value: 1.0 }, yaw: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D map; uniform float sat, expo, yaw; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float c = cos(yaw), s = sin(yaw); d.xz = mat2(c, -s, s, c) * d.xz;
        vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
        vec3 col = texture2D(map, uv).rgb * expo; float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = max(mix(vec3(l), col, sat), 0.0); col = mix(col, col * vec3(0.72, 0.9, 1.35), smoothstep(0.25, 0.85, d.y)); // a deep blue zenith (read purple-grey)
        gl_FragColor = vec4(col, 1.0); }` }));
  sky.layers.set(NOINK); sky.renderOrder = -1; sky.frustumCulled = false; R.add(sky);
  // ---- the user's Sherman: the balloon army parked on the American meadow (rows facing the river) + the real column on
  // the far ramp downriver (the "empty stretch")
  const at: [number, number, number][] = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) at.push([-27 + i * 17 + (row % 2) * 6, -RIVER_W - 7 - row * 11, -Math.PI / 2 + (row * 7 + i * 3) % 5 * 0.04 - 0.08]); // guns toward the river (+z)
  for (const X of [CROSS_X, CROSS_X - 30, CROSS_X + 30]) for (let i = 0; i < 4; i++) at.push([X + 1.2 * (i % 2), -RIVER_W + 5 - i * 11, -Math.PI / 2]); // the columns: the lead one (12) ends up the near bank
  // v10 (#61 "too less tanks"): the balloon army doubled: two more per row out on the flanks + two rows behind
  for (let row = 0; row < 5; row++) for (const x of row < 3 ? [-44, 41] : [-44, -27, -10, 7, 24, 41]) at.push([x + (row % 2) * 6, -RIVER_W - 7 - row * 11, -Math.PI / 2 + ((row * 5 + Math.abs(x)) % 5) * 0.04 - 0.08]);
  const tanks = shermans(R, at);
  // v7: the front bush halves (#21) + his army as an instanced crowd (#31)
  const halves = [-1, 1].map((s) => { const g = ownMats(natureObj("F1_BushLow", 1.25, 0.9 + s)); g.userData.s = s; R.add(g); return g; });
  const bush = ownMats(natureObj("F1_BushHigh", 2.6, 0.4)); bush.position.set(BUSH[0], hAt(BUSH[0], BUSH[2]) - 0.05, BUSH[2]); R.add(bush);
  const army = buildCrowd(R, ARMY_A, hAt);
  return { water, foam, sky, tanks, engineSky, props, halves, army, bush };
};
export const poseSet = (S: GhostSet, id: number, f: number, t: number, cam?: THREE.PerspectiveCamera) => {
  RIVER_U.uT.value = t;
  const open = bushOpen(id, f);
  S.halves.forEach((g) => { const s = g.userData.s as number, [x, z, lean] = halfAt(s, open), sway = 0.04 * Math.sin(f * 0.55 + s) * (1 - open);
    g.position.set(x, hAt(x, z) - 0.05, z); g.rotation.set(0, 0.9 + s, -lean + sway); });
  { const a = bushFade(id, f); S.halves.forEach((g) => fadeTo(g, a)); } // v11 (#79): only the FRONT halves fade; the big bush behind him stays
  if (cam) poseCrowd(S.army, armyShown(id, f), cam.position);
  const night = shotOf(id).light === "night" || shotOf(id).light === "nightin"; // v10: the cabin (B2) is night too
  if (S.tanks) poseTanks(S.tanks, f);
  poseProps(S.props, f, night);
  if (cam) { const r = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion); poseHandProps(S.props, handPropsFn()(id, f, [cam.position.x, cam.position.y, cam.position.z], [r.x, r.y, r.z])); }
  const su = (S.sky.material as THREE.ShaderMaterial).uniforms, want = shotOf(id).light === "golden" ? ASSETS.sky.golden : ASSETS.sky.day;
  if (want) su.map.value = want;
  // night (B1): no day photo; the engine's own night sky (gradient, moon) shows instead
  S.sky.visible = !night;
  for (const o of S.engineSky) o.visible = night;
  S.foam.forEach((fm, i) => { const m = fm.material as THREE.MeshLambertMaterial; m.map!.offset.set(-0.02 * t, 0.06 * Math.sin(t * 1.3 + i)); });
  if (cam) S.sky.position.copy(cam.position);
  // the engine fog starts 25 m out and washed every view milky (refs stay crisp): push it out, tint it to the photo horizon
  let sc: THREE.Object3D = S.water; while (sc.parent) sc = sc.parent;
  const scene = sc as THREE.Scene, gold = shotOf(id).light === "golden";
  if (scene.fog instanceof THREE.Fog) { scene.fog.near = 160; scene.fog.far = 1500; scene.fog.color.set(night ? "#1c2448" : gold ? "#f0c79a" : "#b9cde6"); }
  // turn the sky photo so its painted sun sits where the engine's sun light comes from (u, v of each photo's sun)
  let sun: THREE.DirectionalLight | null = null; scene.traverse((o) => { if (!sun && (o as THREE.DirectionalLight).isDirectionalLight && (o as THREE.DirectionalLight).castShadow) sun = o as THREE.DirectionalLight; });
  if (sun) { const L = sun as THREE.DirectionalLight, d = L.position.clone().sub(L.target.position), uSun = gold ? 0.42 : 0.05, phi = uSun * Math.PI * 2;
    void phi; su.yaw.value = Math.atan2(d.z, d.x) - (uSun - 0.5) * Math.PI * 2; } // the shader's uv.x = atan(z, x) / 2pi + 0.5 after the yaw

};
