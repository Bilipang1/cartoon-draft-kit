// PEE-GUN three.js DRAFT (2026-12-01): the shared world, built once. Unpolished on purpose: stand-in blocks at TRUE size
// (Blender builds the real place: blender-short/films/peegun/places.py is the source of these marks), so the draft can be
// watched in VideoHub in real time. Map = the Blender one turned into three.js axes: x = east, y = up, z = NORTH
// (the Germans are at -z). Our trench floor y 0, parapet top 1.1, the German trench 120 m south, 8 m lower.
import * as THREE from "three";
import { Batch, lam, Kit } from "../../engine/build";
import { grassHD } from "../../engine/paint";
import type { V3 } from "../../engine/math";
import type { Solid } from "../../engine/contact";

// ---------------------------------------------------------------- small maths the scenes share
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
/** 0..1 eased between frames a and b */
export const seg = (f: number, a: number, b: number) => sm((f - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (p: V3, q: V3, k: number): V3 => [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)];
/** a jump / throw: straight line p -> q lifted by a parabola of height h (u 0..1) */
export const hop = (p: V3, q: V3, h: number, u: number): V3 => { const r = lerp3(p, q, u); r[1] += 4 * h * u * (1 - u); return r; };

// ---------------------------------------------------------------- the ground
const ss = (a: number, b: number, x: number) => sm((x - a) / (b - a));
/** ground height: flat crest at our trench, the slope falls south into the valley (-14 at z -60), up to the German side (-8) */
// THE HILLS, ported 1:1 from blender-short/films/peegun/places.py terrain() (Blender y = our z, heights minus SURF 1.5 so
// our crest ground is 0): the crest plateau z -2.5..18, the front slope falls 27 m to a valley (z -50..-82), the far side
// rises 11 m to the German bench (z -111..-130, flat at -15.5), their own hill climbs behind it; behind our crest the
// reverse slope drops to a hollow and far hills close the north; spurs and hills rise either side (|x| > 45).
const SURF = 1.5, GER = -14;
const PROFILE: [number, number][] = [[-420, 30], [-260, 26], [-190, 12], [-150, -4], [-130, GER], [-111, GER], [-98, -19], [-82, -24], [-66, -25.5],
  [-50, -22.5], [-36, -17], [-24, -10.5], [-13, -4], [-6, -0.4], [-2.5, SURF], [18, SURF], [28, -0.8], [45, -7.5], [70, -13], [95, -10], [140, 6], [220, 22], [340, 30]];
const ez = (a: number, b: number, t: number) => { const k = Math.max(0, Math.min(1, t)); return a + (b - a) * k * k * (3 - 2 * k); };
/** places.py _profile: a monotone cubic through the points (no overshoot between them) */
const profile = (y: number) => {
  const P = PROFILE; if (y <= P[0][0]) return P[0][1];
  const m = (i: number) => { if (i <= 0 || i >= P.length - 1) return 0; const d0 = (P[i][1] - P[i - 1][1]) / (P[i][0] - P[i - 1][0]), d1 = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); };
  for (let i = 0; i < P.length - 1; i++) {
    const [y0, z0] = P[i], [y1, z1] = P[i + 1]; if (y > y1) continue;
    const hh = y1 - y0, t = (y - y0) / hh;
    return (2 * t ** 3 - 3 * t ** 2 + 1) * z0 + (t ** 3 - 2 * t ** 2 + t) * hh * m(i) + (-2 * t ** 3 + 3 * t ** 2) * z1 + (t ** 3 - t ** 2) * hh * m(i + 1);
  }
  return P[P.length - 1][1];
};
/** ground height at (x, z), our crest ground = 0 (places.py terrain() - SURF) */
export const h = (x: number, z: number) => {
  const y = z, flat = Math.abs(x - 0.5) < 40 ? 1 - ez(0, 1, (Math.abs(y + 120) - 8) / 10) : 0;
  const side = ez(0, 1, (Math.abs(x + 5) - 50) / 110);
  if (x >= -45 && x <= 35 && y >= -2.5 && y <= 18) return 0;
  const zz = profile(y) + side * (22 + 8 * Math.sin(y / 37 + x / 53)) * (y >= -2.5 && y <= 18 ? 0.45 : 1);
  const roll = 1.4 * Math.sin(x / 23 + 0.7) * Math.sin(y / 29) + 0.6 * Math.sin(x / 9.5 + y / 13);
  const near = ez(0, 1, (y >= -2.5 && y <= 18 ? 0 : Math.min(Math.abs(y + 2.5), Math.abs(y - 18))) / 14);
  return zz + roll * near * (1 - flat) - SURF;
};
console.assert(Math.abs(h(0, -66) + 27) < 0.6 && Math.abs(h(0, -120) + 15.5) < 0.01 && h(0, 5) === 0, "peegun hills: the port drifted from places.py");
export const GZ = -120, GY = h(0, GZ);
/** the sun for shots that look at the front slope: high in the south-east, so the south-facing slope is lit and its steepness shades (the default sun lit it from behind: one flat olive sheet) */
export const SUN_S: V3 = [0.45, 0.8, -0.4];

/** where people stand and things sit (scenes stage from these) */
export const MARK = {
  /** our gun: the group origin is at the GRIPS, the barrel points south (-z) over the parapet */
  gun: [0, 1.3, -0.55] as V3,
  /** P at the grips (crouched), G on the platform beside it, G standing ON the parapet top beside the gun */
  P: [0, 0, -0.05] as V3, Gplat: [0.95, 0, -0.25] as V3, Gtop: [0.72, 1.1, -1.08] as V3,
  /** our officer L arrives here, below the parapet at the gun's east side */
  L: [1.7, 0, -0.25] as V3,
  /** the dead nest 14 m west: its gun under a groundsheet, D1 / D2 either side */
  dead: [-14, 1.3, -0.55] as V3, D1: [-14.9, 0, -0.15] as V3, D2: [-13.1, 0, -0.15] as V3,
  /** the German officer O on a crate on his fire step, F beside him, all turned north */
  O: [3, GY + 0.6, -120.6] as V3, F: [4.3, GY, -120.6] as V3,
};
/** the men along the crest who get buckets (x of each), the empty nests */
export const BAYS = [-27, -23, -19, -9.5, -6.5, -3.5, 3.6, 6.5, 9.5, 13, 17, 21, 25, 29];
export const NESTS = [-30, -14, 0, 18];
export const WORLD_SOLIDS: Solid[] = [];

// ---------------------------------------------------------------- the gun (HERO prop: lighter than what is behind it)
export type Gun = { g: THREE.Group; flash: THREE.Group; filler: THREE.Object3D; muzzle: THREE.Object3D; jacket: THREE.Mesh };
const M = (name: string, color: string) => lam("pg_" + name, () => ({ color }));
const BASIC = (color: string, op = 1) => new THREE.MeshBasicMaterial({ color, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: THREE.DoubleSide });
const mesh = (parent: THREE.Object3D, name: string, geo: THREE.BufferGeometry, mat: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(...p); m.rotation.set(...r); m.castShadow = true; parent.add(m); return m;
};
/** a muzzle flash: two crossed 8-point stars round the barrel axis */
const star = (r0: number, r1: number) => { const s = new THREE.Shape(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? r0 : r1 * (i % 4 === 0 ? 1 : 0.6); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } return new THREE.ShapeGeometry(s); };
export const makeGun = (name: string): Gun => {
  const g = new THREE.Group(); g.name = name;
  const steel = M("steel", "#8f9b8c"), dark = M("dark", "#3d4440"), brass = M("brass", "#f0c040"), wood = M("wood", "#8a5a34");
  mesh(g, name + "_receiver", new THREE.BoxGeometry(0.2, 0.22, 0.42), dark, [0, 0, -0.25]);
  for (const x of [-0.07, 0.07]) mesh(g, name + "_grip", new THREE.CylinderGeometry(0.025, 0.025, 0.12, 8), wood, [x, 0.0, 0.02], [0, 0, 0]);
  const jacket = mesh(g, name + "_jacket", new THREE.CylinderGeometry(0.1, 0.1, 0.85, 20), steel, [0, 0.02, -0.88], [Math.PI / 2, 0, 0]);
  for (const z of [-0.5, -0.88, -1.26]) mesh(g, name + "_band", new THREE.CylinderGeometry(0.106, 0.106, 0.03, 20), dark, [0, 0.02, z], [Math.PI / 2, 0, 0]);
  const filler = mesh(g, name + "_filler", new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), brass, [0, 0.13, -0.56]);
  mesh(g, name + "_muzzle", new THREE.CylinderGeometry(0.05, 0.075, 0.16, 12), dark, [0, 0.02, -1.38], [Math.PI / 2, 0, 0]);
  mesh(g, name + "_beltbox", new THREE.BoxGeometry(0.14, 0.2, 0.28), M("box", "#5d6a3e"), [0.24, -0.16, -0.25]);
  mesh(g, name + "_belt", new THREE.BoxGeometry(0.12, 0.015, 0.06), brass, [0.13, -0.04, -0.25], [0, 0, 0.5]);
  for (const [x, z] of [[-0.35, 0.05], [0.35, 0.05], [0, -0.75]] as const) { // tripod: three legs to the parapet top 0.2 below
    const top = new THREE.Vector3(0, -0.12, -0.3), foot = new THREE.Vector3(x, -0.2 - 0.05, z), l = top.distanceTo(foot);
    const leg = mesh(g, name + "_leg", new THREE.CylinderGeometry(0.018, 0.018, l, 6), dark, [(top.x + foot.x) / 2, (top.y + foot.y) / 2, (top.z + foot.z) / 2]);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), foot.clone().sub(top).normalize());
  }
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.02, -1.48); g.add(muzzle);
  const flash = new THREE.Group(); flash.name = name + "_flash"; flash.position.copy(muzzle.position); g.add(flash);
  for (const ry of [0, Math.PI / 2]) { const s = new THREE.Mesh(star(0.06, 0.32), BASIC("#ffd85a")); s.rotation.set(0, ry, 0); s.position.z = -0.12; flash.add(s); const c = new THREE.Mesh(star(0.03, 0.15), BASIC("#fffbe8")); c.rotation.copy(s.rotation); c.position.z = -0.1; flash.add(c); }
  flash.visible = false;
  return { g, flash, filler, muzzle, jacket };
};
const W3 = new THREE.Vector3();
export const worldOf = (o: THREE.Object3D): V3 => { o.updateWorldMatrix(true, false); o.getWorldPosition(W3); return [W3.x, W3.y, W3.z]; };

// ---------------------------------------------------------------- effect pools (hidden every frame by poseWorld; scenes switch on what they use)
/** a thick yellow arc from p to q (the pee, a pour): a tube rebuilt on the frame it is used */
export class Arcs {
  items: THREE.Mesh[] = [];
  constructor(R: THREE.Object3D, n: number) {
    const mat = BASIC("#ffd21a"); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.name = "pg_arc"; m.frustumCulled = false; R.add(m); this.items.push(m); }
  }
  hide() { for (const m of this.items) m.visible = false; }
  /** lift = how far the middle rises over the straight line; r = thickness; wob = a small wobble phase */
  set(i: number, p: V3, q: V3, lift: number, r = 0.022, wob = 0) {
    const m = this.items[i]; m.visible = true; m.geometry.dispose();
    const pts = Array.from({ length: 9 }, (_, k) => { const u = k / 8, a = hop(p, q, lift, u); a[0] += 0.015 * Math.sin(wob + u * 9) * u; return new THREE.Vector3(...a); });
    m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8, false);
  }
}
/** a pool of small meshes the scenes place by hand (drops, cases, tracers, helmets, buckets) */
export class Pool {
  items: THREE.Mesh[] = [];
  constructor(R: THREE.Object3D, name: string, n: number, geo: THREE.BufferGeometry, mat: THREE.Material) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = true; m.visible = false; R.add(m); this.items.push(m); } }
  hide() { for (const m of this.items) m.visible = false; }
  at(i: number, p: V3, s = 1, rot?: V3) { const m = this.items[i]; m.visible = true; m.position.set(...p); m.scale.setScalar(s); if (rot) m.rotation.set(...rot); return m; }
}

export type World = {
  gun: Gun; dead: Gun; sheet: THREE.Mesh; arcs: Arcs; drops: Pool; tracers: Pool; cases: Pool; buckets: Pool; helmets: Pool; puffs: Pool;
  /** the battle (s04): shell-burst dirt, hanging smoke, the Germans' rifles + bayonets, shell holes on the slope */
  dirt: Pool; smoke: Pool; rifles: Pool; bayonets: Pool; craters: Pool;
  /** where the dropped helmets lie on the slope (all of them, before the film starts) */
  helmetAt: V3[];
};

// ---------------------------------------------------------------- build
export const buildWorld = (R: THREE.Object3D, _kit: Kit): World => {
  const root = new THREE.Group(); root.name = "pg"; R.add(root);
  // terrain: one displaced plane (the places.py hills). Colour: grass on the crest and the far hills, torn mud on the
  // fought-over front slope, and darker the steeper it is, so the drop reads as a slope and not a flat field
  const T = new THREE.PlaneGeometry(640, 760, 160, 380).rotateX(-Math.PI / 2); T.translate(0, 0, -40); // places.py _terrain X -320..320, Y -420..340
  const P = T.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, h(P.getX(i), P.getZ(i)));
  T.computeVertexNormals();
  const N = T.attributes.normal, col: number[] = [], c = new THREE.Color(), MUD = new THREE.Color("#8d7a52"), DEEP = new THREE.Color("#5e5a34");
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), steep = 1 - N.getY(i);
    c.set("#8fa258").lerp(MUD, ss(-8, -40, z) * (1 - ss(-90, -112, z) * 0.7) * (Math.abs(x) < 60 ? 1 : 0.3)).lerp(DEEP, Math.min(1, steep * 5));
    col.push(c.r, c.g, c.b);
  }
  T.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  // the grass map tiles every 4 m (stretched once over 640 m it drew giant blurry blades)
  const gm = grassHD().clone(); gm.wrapS = gm.wrapT = THREE.RepeatWrapping; gm.repeat.set(160, 190); gm.needsUpdate = true;
  const ground = new THREE.Mesh(T, new THREE.MeshLambertMaterial({ vertexColors: true, map: gm })); ground.name = "pg_ground"; ground.receiveShadow = true; root.add(ground);
  // our parapet: rows of sandbags along the crest (front face z -1.5, top 1.1), a lower parados behind (z 1.6)
  const bag = new THREE.BoxGeometry(0.62, 0.26, 0.36), b = new Batch(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const bagM = [lam("pg_bag0", () => ({ color: "#c9b083" })), lam("pg_bag1", () => ({ color: "#b89d70" })), lam("pg_bag2", () => ({ color: "#d4bf95" }))];
  let k = 0;
  const row = (z: number, y: number, x0: number, x1: number, off: number) => { for (let x = x0 + off; x < x1; x += 0.64) { k++; e.set(0, 0.06 * Math.sin(k * 3.7), 0.04 * Math.sin(k * 1.3)); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); b.add(bag, bagM[k % 3], m4); } };
  for (let i = 0; i < 4; i++) for (const z of [-1.3, -0.9]) row(z, 0.13 + i * 0.26 + (i === 3 ? 0 : 0), -42, 36, (i % 2) * 0.32);
  for (let i = 0; i < 3; i++) row(1.7, 0.13 + i * 0.26, -42, 36, (i % 2) * 0.32);
  // the German parapet, facing north
  for (let i = 0; i < 4; i++) row(GZ + 1.2, GY + 0.13 + i * 0.26, -20, 24, (i % 2) * 0.32);
  // wire: posts every 3 m at z -14 (ours) and -105 (theirs)
  const post = new THREE.BoxGeometry(0.08, 1.1, 0.08), postM = lam("pg_post", () => ({ color: "#5a4632" }));
  for (const wz of [-14, -105]) for (let x = -36; x <= 36; x += 3) { m4.makeTranslation(x, h(x, wz) + 0.5, wz + 0.4 * Math.sin(x)); b.add(post, postM, m4); }
  // crates (P's, O's), the water cart on its side behind our lines, a dry shell hole
  m4.makeTranslation(MARK.O[0], GY + 0.3, MARK.O[2]); b.add(new THREE.BoxGeometry(0.7, 0.6, 0.6), lam("pg_crate", () => ({ color: "#9a7448" })), m4);
  m4.makeRotationZ(Math.PI / 2).setPosition(6, 0.6, 14); b.add(new THREE.CylinderGeometry(0.6, 0.6, 1.8, 16), lam("pg_cart", () => ({ color: "#5f6f4a" })), m4);
  m4.makeTranslation(7.2, 0.6, 14.6).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); b.add(new THREE.TorusGeometry(0.55, 0.06, 6, 16), postM, m4);
  m4.makeTranslation(-5, 0.02, 11); b.add(new THREE.CircleGeometry(2.2, 20).rotateX(-Math.PI / 2), lam("pg_hole", () => ({ color: "#5a4a36" })), m4);
  b.build(root);
  // wire strands
  const wire = new THREE.LineBasicMaterial({ color: "#3a3230" });
  for (const wz of [-14, -105]) for (const y of [0.35, 0.75]) { const pts: THREE.Vector3[] = []; for (let x = -36; x <= 36; x += 1.5) pts.push(new THREE.Vector3(x, h(x, wz) + y + 0.1 * Math.sin(x * 2), wz + 0.4 * Math.sin(Math.round(x / 3) * 3))); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire); l.name = "pg_wire"; root.add(l); }
  // the guns: ours, the dead one (under a groundsheet), and plain dark ones in the empty nests
  const gun = makeGun("gun"); gun.g.position.set(...MARK.gun); root.add(gun.g);
  const dead = makeGun("deadgun"); dead.g.position.set(...MARK.dead); root.add(dead.g);
  const sheet = mesh(root, "pg_sheet", new THREE.BoxGeometry(0.7, 0.45, 1.75), M("sheet", "#6b6a4a"), [MARK.dead[0], 1.3, MARK.dead[2] - 0.6]);
  for (const x of [-30, 18]) { const g2 = makeGun("emptygun"); g2.g.position.set(x, 1.3, -0.55); root.add(g2.g); }
  // pools
  const arcs = new Arcs(root, 24);
  const drops = new Pool(root, "pg_drop", 60, new THREE.SphereGeometry(0.018, 8, 6), BASIC("#ffe45a"));
  const tracers = new Pool(root, "pg_tracer", 16, new THREE.BoxGeometry(0.03, 0.03, 2.4), BASIC("#ffcf4a"));
  const cases = new Pool(root, "pg_case", 80, new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6), M("case", "#e0b040"));
  const buckets = new Pool(root, "pg_bucket", 30, new THREE.CylinderGeometry(0.15, 0.11, 0.26, 14, 1, true), new THREE.MeshLambertMaterial({ color: "#b4bcc4", side: THREE.DoubleSide }));
  const helmets = new Pool(root, "pg_helmet", 60, new THREE.SphereGeometry(0.18, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M("helmet", "#5f6b56"));
  const puffs = new Pool(root, "pg_puff", 20, new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshLambertMaterial({ color: "#2a2628", transparent: true, opacity: 0.85 }));
  const helmetAt: V3[] = Array.from({ length: 60 }, (_, i) => { const x = -16 + ((i * 53) % 32) + 0.6 * Math.sin(i), z = -24 - ((i * 37) % 70); return [x, h(x, z) + 0.02, z]; });
  const dirt = new Pool(root, "pg_dirt", 70, new THREE.IcosahedronGeometry(0.11, 0), M("dirt", "#5a4330"));
  // smoke: soft round puffs (a radial-gradient card the scene turns to the lens), not lit lumps that read as rocks
  const puffTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    r.addColorStop(0, "rgba(226,222,212,0.95)"); r.addColorStop(0.55, "rgba(206,200,190,0.55)"); r.addColorStop(1, "rgba(200,194,184,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const smoke = new Pool(root, "pg_smoke", 36, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0.6 }));
  const rifles = new Pool(root, "pg_rifle", 30, new THREE.BoxGeometry(0.045, 1.1, 0.045), M("rifle", "#4a3324"));
  const bayonets = new Pool(root, "pg_bayonet", 30, new THREE.BoxGeometry(0.025, 0.32, 0.025), M("bayonet", "#c9ccd0"));
  const craters = new Pool(root, "pg_crater", 14, new THREE.CircleGeometry(0.85, 18), M("crater", "#2e2219"));
  return { gun, dead, sheet, arcs, drops, tracers, cases, buckets, helmets, puffs, dirt, smoke, rifles, bayonets, craters, helmetAt };
};

/** every frame, before the scene: effects off, guns quiet and whole, the sheet on the dead gun, helmets on the slope */
export const poseWorld = (W: World, _id: number, _f: number, _t: number, _cam: THREE.PerspectiveCamera) => {
  W.arcs.hide(); W.drops.hide(); W.tracers.hide(); W.cases.hide(); W.buckets.hide(); W.puffs.hide();
  W.dirt.hide(); W.smoke.hide(); W.rifles.hide(); W.bayonets.hide(); W.craters.hide();
  for (const G of [W.gun, W.dead]) { for (const c of G.g.children) c.visible = true; G.flash.visible = false; G.g.visible = true; G.g.position.z = G === W.gun ? MARK.gun[2] : MARK.dead[2]; G.g.position.y = MARK.gun[1]; G.g.rotation.set(0, 0, 0); } // y + tilt: s05 stands the gun up (note #363)
  W.sheet.visible = true;
  W.helmetAt.forEach((p, i) => W.helmets.at(i, p, 1, [0.3 * Math.sin(i), i, 0.4 * Math.cos(i * 1.7)]));
};

// ---------------------------------------------------------------- helpers the scenes call in pose()
/** the gun fires: flash every other frame, a small kick back, tracers flying south down the hill */
export const fire = (W: World, G: Gun, f: number, tracers = true) => {
  const on = (f >> 1) % 2 === 0; G.flash.visible = on; G.flash.rotation.z = f * 0.7; G.flash.scale.setScalar(on ? 0.8 + 0.4 * ((f * 7) % 3) / 2 : 1);
  G.g.position.z += on ? 0.012 : 0;
  if (!tracers) return;
  const m = worldOf(G.muzzle);
  for (let i = 0; i < 6; i++) { const age = ((f + i * 5) % 30) / 30, d = 3 + age * 110; W.tracers.at(i + (G === W.dead ? 8 : 0), [m[0] + 0.3 * Math.sin(i * 2.1) * age * 4, m[1] - age * 9 + 0.3 * Math.sin(i), m[2] - d]); }
};
/** the hip point of a man standing at feet p (the pee comes from here, a little in front toward dir) */
export const hip = (p: V3, dir: [number, number], up = 0.92): V3 => { const l = Math.hypot(dir[0], dir[1]) || 1; return [p[0] + 0.12 * dir[0] / l, p[1] + up, p[2] + 0.12 * dir[1] / l]; };
/** the pee: an arc from the hip to the filler hole, a few drops bouncing off where it lands */
export const pee = (W: World, i: number, from: V3, to: V3, f: number, splash = 0, d0 = 0) => {
  W.arcs.set(i, from, to, 0.25, 0.024, f * 0.9);
  for (let k = 0; k < splash; k++) { const u = ((f * 1.7 + k * 7.3) % 10) / 10, a = k * 2.4; W.drops.at(d0 + k, [to[0] + Math.cos(a) * 0.25 * u, to[1] + 0.25 * u * (1 - u) * 4 * 0.4, to[2] + Math.sin(a) * 0.25 * u]); }
};
