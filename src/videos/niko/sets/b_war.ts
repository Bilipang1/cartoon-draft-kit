// B. The war (SETS.md 7-10): the forest front line, the helicopter field, the ambush road, the pit of the twelve.
// Cold, grey-green, smoke. Cartoon level: no gore; the twelve are covered shapes with helmets.
import * as THREE from "three";
import { Batch } from "../../../engine_bornlore/build";
import { refTree } from "../../../engine_bornlore/trees3d";
import { tent } from "../../../engine_bornlore/dress";
import { T, C, G, box, put, rod, beam, at, std, glow, mesh, ground, terrain, lump, rng, MAT, fire, slab } from "./nkit";
import { sandbagWall, drum, jerry, crate, pine, pbr as wkPbr } from "./wkit";
import type { SetDef } from "./types";

/** a ground slab with a rectangular hole (trenches, the pit) */
const holeGround = (b: Batch, m: THREE.Material, X0: number, Z0: number, X1: number, Z1: number, hx0: number, hz0: number, hx1: number, hz1: number) => {
  ground(b, m, X0, Z0, X1, hz0); ground(b, m, X0, hz1, X1, Z1); ground(b, m, X0, hz0, hx0, hz1); ground(b, m, hx1, hz0, X1, hz1); };
/** a shattered tree: a broken trunk, a few bare limbs (shellfire) */
const brokenTree = (b: Batch, x: number, z: number, h: number, seed: number) => { const r = rng(seed), bark = T("rock3", 1.2, "#6a5a4c");
  const top: [number, number, number] = [x + (r() - 0.5) * 0.6, h, z + (r() - 0.5) * 0.6]; rod(b, bark, [x, 0, z], top, 0.16 + r() * 0.08, 7);
  put(b, new THREE.ConeGeometry(0.17, 0.5, 7).translate(0, 0.25, 0), C("#c8b090"), at(...top, 0, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5));
  for (let k = 0; k < 3; k++) { const y = h * (0.4 + r() * 0.5), a = r() * 6.28, L = 0.8 + r() * 1.2; rod(b, bark, [x, y, z], [x + Math.cos(a) * L, y + 0.3 + r() * 0.6, z + Math.sin(a) * L], 0.04, 5); } };
/** barbed wire on X-posts along a line */
const wire = (b: Batch, a: [number, number], c: [number, number], seed: number) => { const r = rng(seed), L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.round(L / 2.5);
  for (let k = 0; k <= n; k++) { const x = a[0] + ((c[0] - a[0]) * k) / n, z = a[1] + ((c[1] - a[1]) * k) / n; for (const s of [-1, 1]) rod(b, MAT.wood(), [x - s * 0.35, 0, z], [x + s * 0.35, 1.0, z], 0.035, 5); }
  for (const y of [0.35, 0.65, 0.92]) for (let k = 0; k < n * 6; k++) { const u = k / (n * 6), v = (k + 1) / (n * 6);
    rod(b, MAT.steel(), [a[0] + (c[0] - a[0]) * u, y + (r() - 0.5) * 0.08, a[1] + (c[1] - a[1]) * u], [a[0] + (c[0] - a[0]) * v, y + (r() - 0.5) * 0.08, a[1] + (c[1] - a[1]) * v], 0.008, 4); } };

// ---------------- 7. The forest front line ----------------
const buildFront = (R: THREE.Group) => {
  const b = new Batch(), r = rng(71), mud = T("dirt", 2.5, "#8a7058"), wet = wkPbr("nkMudWet", "brown_mud_02", 2, "#9a8068");
  // a trench along x (z -1..1, 1.6 m deep), plank revetment, duckboards, sandbag parapet on the enemy side (-z)
  holeGround(b, mud, -40, -40, 40, 40, -14, -1, 14, 1);
  box(b, wet, -14, -1.7, -1, 14, -1.6, 1); for (let x = -13.5; x < 14; x += 0.9) box(b, T("brownPlanks", 0.8, "#8a6e52"), x - 0.4, -1.58, -0.35, x + 0.4, -1.52, 0.35);
  for (const s of [-1, 1]) { box(b, T("brownPlanks", 1.2, "#7a6048"), -14, -1.6, s * 1 - (s > 0 ? 0.06 : 0), 14, 0, s * 1 + (s > 0 ? 0 : 0.06)); for (let x = -14; x <= 14; x += 1.8) box(b, MAT.darkWood(), x - 0.06, -1.6, s * 0.97 - 0.06, x + 0.06, 0.2, s * 0.97 + 0.06); }
  for (const s of [-14, 14]) box(b, mud, s - (s > 0 ? 0 : 0.2), -1.7, -1, s + (s > 0 ? 0.2 : 0), 0, 1);
  sandbagWall(b, [[-13, -1.4], [-6, -1.3], [0, -1.5], [6, -1.3], [13, -1.4]], 0, 3, 7);
  // the log dugout behind the line (+z): a log roof on posts, a dark door, a crate stack + a radio box
  for (let k = 0; k < 9; k++) put(b, new THREE.CylinderGeometry(0.15, 0.16, 4.2, 9).rotateZ(Math.PI / 2), T("rock3", 1, "#7a6450"), at(-6, 1.05 + (k % 2) * 0.02, 2.4 + k * 0.32));
  for (const [x, z] of [[-8, 2.3], [-4, 2.3], [-8, 5], [-4, 5]]) rod(b, MAT.darkWood(), [x, 0, z], [x, 1.0, z], 0.12, 7);
  box(b, C("#1e1c20"), -6.7, 0, 2.2, -5.3, 0.95, 2.25); put(b, lump(4, 2.6, 0.5, 1.8, 2, 0.3), wet, at(-6, 1.2, 3.8));
  crate(b, -2.2, 0, 2.2, 0.2, 1.0, 0.45, 0.45); crate(b, -2.1, 0.45, 2.3, -0.3, 1.0, 0.45, 0.45); crate(b, -0.9, 0, 2.5, 1.2, 1.0, 0.45, 0.45);
  box(b, std("nkRadio", { color: "#4e5634", roughness: 0.6 }), 0.3, 0, 2.0, 0.8, 0.45, 2.35); rod(b, MAT.black(), [0.7, 0.45, 2.2], [0.75, 2.2, 2.25], 0.008, 4);
  R.add(jerry(b, 1.2, 0, 2.6, 0.4)); R.add(jerry(b, 1.45, 0, 2.5, -0.2));
  // in the trench: ammo boxes, a bucket, a cooking tin; the unit's red marker cloth on a post (the accent)
  crate(b, 3, -1.52, -0.5, 0.1, 0.6, 0.3, 0.35); crate(b, 3.1, -1.22, -0.5, -0.2, 0.6, 0.3, 0.35); crate(b, -3, -1.52, 0.55, 1.5, 0.6, 0.3, 0.35);
  rod(b, MAT.darkWood(), [5, -1.6, -0.9], [5, 1.6, -0.9], 0.04, 6); mesh(R, new THREE.PlaneGeometry(0.6, 0.4, 6, 3).translate(0.3, 1.35, -0.9), std("nkRedCloth", { color: "#c82a2a", roughness: 0.9, side: THREE.DoubleSide }), at(5, 0, 0));
  // no man's land: craters, wire, shattered trees; living forest behind the line
  for (let k = 0; k < 7; k++) { const cx = -20 + k * 7 + r() * 3, cz = -8 - r() * 14; put(b, new THREE.TorusGeometry(1.4 + r(), 0.35, 6, 14).rotateX(Math.PI / 2).scale(1, 0.6, 1), mud, at(cx, 0, cz)); put(b, new THREE.CircleGeometry(1.4, 14).rotateX(-Math.PI / 2), T("dirt", 1.5, "#5a4a40"), at(cx, 0.01, cz)); }
  wire(b, [-16, -5], [16, -5.5], 3);
  for (let k = 0; k < 10; k++) brokenTree(b, -24 + k * 5 + r() * 2, -10 - r() * 18, 3 + r() * 5, 80 + k);
  for (let k = 0; k < 16; k++) pine(b, -30 + k * 4 + r() * 2, 8 + r() * 14, 12 + r() * 6, 90 + k);
  terrain(b, G("#b8bcae", 9), -200, -220, 200, -40, 10, 7, (_x, z) => Math.min(1, (-40 - z) / 40));
  for (let k = 0; k < 30; k++) refTree(b, "round", -80 + k * 6, 0, -60 - r() * 30, 9 + r() * 4, 500 + k);
  b.build(R);
};
export const FRONT: SetDef = {
  key: "front", title: "7. The forest front line", light: "day",
  plan: "Grim, young: a low cold sun through mist (blue-grey fog close), desaturated greens, mud browns kept warm so it never reads as one wash. Accent: the unit's red marker cloth.",
  sun: [0.6, 0.28, -0.75], vol: 0.02,
  tweak: { lit: [1.2, 1.2, 1.25], shade: [0.34, 0.38, 0.56], fog: "#a8b4c4", fogNear: 14, fogFar: 150, sunCol: "#ffe8cc" },
  world: { sat: 0.82, sky: { c: ["#c8ccd0", "#b8c2cc", "#a4b4c4", "#8aa0b8", "#6e88a8"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [0, -0.4, 0], r: 8, el: 22, az: 35, sweep: 55 }, niko: [-1.5, -1.52, 0.1], nikoDir: [0.2, -1],
  build: buildFront,
};

// ---------------- 8. The helicopter field ----------------
/** our own transport helicopter (Mi-8-like silhouette, never a copy): pod fuselage, glazed nose, engine hump with two
 *  intakes, a long tail boom with a fin + tail rotor, a five-blade main rotor, fixed wheels, a sliding door, round windows */
const helicopter = (R: THREE.Object3D, x: number, z: number, yaw: number, paint = "#7a845a") => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; R.add(g);
  const skin = C(paint), dark = MAT.black(), glass = std("nkHeliGlass", { color: "#3a4a58", roughness: 0.05, metalness: 0.6 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, px = 0, py = 0, pz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // fuselage (along +z = nose): a lathe pod
  const prof: [number, number][] = [[0, -4.2], [0.9, -4.0], [1.25, -3.0], [1.3, 0.5], [1.25, 2.3], [1.0, 3.4], [0.55, 4.1], [0, 4.35]];
  add(new THREE.LatheGeometry(prof.map(([a, c]) => new THREE.Vector2(a, c)), 24).rotateX(Math.PI / 2).scale(1, 1.15, 1), skin, 0, 1.75, 0);
  add(new THREE.SphereGeometry(1.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1.1).rotateX(Math.PI / 2 - 0.2), glass, 0, 2.0, 3.1);
  add(new THREE.BoxGeometry(1.5, 0.75, 4.6), skin, 0, 3.15, 0.2); add(new THREE.CylinderGeometry(0.42, 0.48, 0.3, 14).rotateX(Math.PI / 2), dark, -0.4, 3.15, 2.55); add(new THREE.CylinderGeometry(0.42, 0.48, 0.3, 14).rotateX(Math.PI / 2), dark, 0.4, 3.15, 2.55);
  add(new THREE.CylinderGeometry(0.4, 0.2, 7.5, 12).rotateX(Math.PI / 2), skin, 0, 2.4, -7.6); add(new THREE.BoxGeometry(0.14, 2.0, 1.2).translate(0, 0.8, 0).rotateX(-0.35), skin, 0, 2.4, -11.1);
  for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(0.06, 1.6, 0.18).rotateX((k * Math.PI * 2) / 3), dark, 0.18, 3.1, -11.4);
  // the rotor mast + five blades (one group, for a pose)
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10), dark, 0, 3.8, 0.4);
  const rotor = new THREE.Group(); rotor.position.set(0, 4.1, 0.4); g.add(rotor);
  for (let k = 0; k < 5; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 10.5).translate(0, -0.12 * 0, 5.3), dark); bl.rotation.y = (k * Math.PI * 2) / 5; bl.rotation.z = 0.02; bl.castShadow = true; rotor.add(bl); }
  // wheels, steps, the sliding door, round windows, a yellow-white stripe + tail number panel
  for (const [wx, wz] of [[-1.3, -1.2], [1.3, -1.2], [0, 3.0]] as [number, number][]) { add(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16).rotateZ(Math.PI / 2), MAT.rubber(), wx * 1.25, 0.32, wz); add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), dark, wx * 1.1, 0.8, wz); }
  add(new THREE.BoxGeometry(0.04, 1.5, 1.2), C("#4e5838"), 1.33, 1.75, 1.4);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.17, 14).rotateY(s * Math.PI / 2), glass, s * 1.31, 2.15, -1.8 + k * 0.85).castShadow = false;
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(5.6, 0.16).rotateY(s * Math.PI / 2), C("#e8d090"), s * 1.315, 1.4, -0.5).castShadow = false;
  return rotor;
};
const buildHeli = (R: THREE.Group) => {
  const b = new Batch(), r = rng(81);
  ground(b, G("#d8ccaa", 4.5), -60, -60, 60, 60);
  box(b, T("concreteWorn", 3, "#bab4a8"), -6, 0, -8, 6, 0.04, 6); // the pad
  const rotor = helicopter(R, 0, -1, 0.5);
  // fuel drums, jerrycans, a sandbag ring, two tents, the windsock (orange), a tree line + hills
  for (let k = 0; k < 6; k++) R.add(drum(b, 7 + (k % 3) * 0.65, 0, 2 + Math.floor(k / 3) * 0.65, k % 2 ? "#4e5634" : "#7a2a22"));
  R.add(drum(b, 9.2, 0, 2.4, "#4e5634", 1, 0.3));
  R.add(jerry(b, 6.6, 0, 3.8, 0.4)); R.add(jerry(b, 6.9, 0, 3.9, -0.3));
  sandbagWall(b, [[-9, 4], [-7, 6], [-9.5, 8], [-12, 6.4], [-11, 4.2], [-9, 4]], 0, 3, 8);
  tent(b, -14, 0, -8, 0.3, 4, 5, 2.6, 2); tent(b, -18, 0, -3, -0.2, 4, 5, 2.6, 2);
  rod(b, MAT.steel(), [10, 0, -6], [10, 5, -6], 0.04, 6);
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 1.6, 12, 4, true).rotateZ(Math.PI / 2 - 0.25).translate(0.8, 4.7, 0), std("nkSock", { color: "#ff6a20", roughness: 0.8, side: THREE.DoubleSide })); sock.position.set(10, 0, -6); sock.castShadow = true; R.add(sock);
  for (let k = 0; k < 18; k++) pine(b, -50 + k * 6 + r() * 3, -28 - r() * 8, 13 + r() * 5, 110 + k);
  terrain(b, G("#c8c8a8", 9), -220, -240, 220, -60, 14, 9, (_x, z) => Math.min(1, (-60 - z) / 50));
  b.build(R);
  return (f: number) => { rotor.rotation.y = f * 0.012; };
};
let heliPose: ((f: number) => void) | null = null;
export const HELI: SetDef = {
  key: "heli_field", title: "8. The helicopter field", light: "day",
  plan: "Pride in a grim time: flat bright overcast, soft shadows, olive + khaki on a pale grass field, the windsock orange. Accent: the helicopter.",
  sun: [0.35, 0.75, 0.55], vol: 0, tweak: { lit: [1.35, 1.35, 1.35], shade: [0.62, 0.64, 0.74], fog: "#c8d0d8", fogNear: 60, fogFar: 520 },
  world: { sat: 0.95, sky: { c: ["#e4e6e8", "#d4dae0", "#bcc8d4", "#a4b4c8", "#8ea2bc"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [0, 2, -1], r: 15, el: 10, az: 60, sweep: 70 }, niko: [3.2, 0.04, 3.4], nikoDir: [-0.5, 1],
  build: (R) => { heliPose = buildHeli(R); }, pose: (f) => heliPose?.(f),
};

// ---------------- 9. The ambush road ----------------
const buildAmbush = (R: THREE.Group) => {
  const b = new Batch(), r = rng(91), rock = T("rock3", 3, "#b0a090");
  ground(b, T("dirt", 3, "#b89878"), -60, -5, 60, 5); // the track along x
  terrain(b, G("#f0e2b4", 7.5), -120, -120, 120, -5, 6, 3, (_x, z) => Math.min(1, (-5 - z) / 10) * 2.5);
  terrain(b, G("#f0e2b4", 7.5), -120, 5, 120, 120, 6, 4, (_x, z) => Math.min(1, (z - 5) / 10) * 2.5);
  for (let k = 0; k < 22; k++) { const s = r() < 0.5 ? -1 : 1; put(b, lump(k + 30, 1.2 + r() * 2.2, 1 + r() * 1.8, 1.2 + r() * 2, 2, 0.35), rock, at(-30 + k * 3 + r() * 2, 0, s * (6 + r() * 6))); }
  // the burnt farm on the slope: broken walls, a fallen roof, smoke
  const wall = T("plasterPaint", 2, "#8a7a6a");
  for (const [a, c] of [[[-10, -12], [-3, -12]], [[-10, -12], [-10, -17]], [[-3, -12], [-3, -15]]] as [[number, number], [number, number]][]) { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), yaw = Math.atan2(-(c[1] - a[1]), c[0] - a[0]), M = at(a[0], 0, a[1], yaw);
    for (let u = 0; u < L; u += 0.5) box(b, wall, u, 0, -0.2, u + 0.5, 1.2 + 1.6 * Math.abs(Math.sin(u * 1.3)), 0.2, M); }
  for (const [a, c] of [[[-9.6, 2.6, -12.4], [-5, 0.1, -14.5]], [[-3.4, 2.2, -12.5], [-6, 0.2, -16]]] as [[number, number, number], [number, number, number]][]) beam(b, T("brownPlanks", 0.8, "#3a302a"), a, c, 0.22, 0.24);
  // the wrecked truck on the road, burning (the accent)
  const tg = new THREE.Group(); tg.position.set(3, 0, 0.6); tg.rotation.set(0, 0.5, 0.12); R.add(tg);
  const burnt = std("nkBurnt", { color: "#3a3430", roughness: 0.9, metalness: 0.2 }), olive = std("nkOliveTruck", { color: "#5a5e42", roughness: 0.7, metalness: 0.2 });
  const tb = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m); o.castShadow = o.receiveShadow = true; tg.add(o); };
  tb(olive, -1.1, 0.8, 1.6, 1.1, 2.3, 3.4); tb(burnt, -1.15, 0.6, -3.2, 1.15, 0.85, 1.6); for (const s of [-1, 1]) tb(burnt, s * 1.1 - 0.04, 0.85, -3.2, s * 1.1 + 0.04, 1.6, 1.5);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.3, 16).rotateZ(Math.PI / 2), MAT.rubber()); w.position.set(s * 1.05, 0.48, [-2.4, -1.4, 2.6, 2.6][k]); w.castShadow = true; if (k < 3) tg.add(w); }
  tb(std("nkTruckGlass", { color: "#2a2a30", roughness: 0.3 }), -0.9, 1.6, 3.38, 0.9, 2.15, 3.42);
  const fPose = fire(R, 2.6, 0.8, -0.4, 1.4, 5), fPose2 = fire(R, 4.6, 0.2, 1.8, 0.8, 6);
  const smoke = [0, 1, 2, 3, 4, 5].map((k) => mesh(R, lump(200 + k, 1 + k * 0.4, 0.9 + k * 0.3, 1 + k * 0.4, 2, 0.35), std("nkSmoke", { color: "#4a4448", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false }), at(2.8 + k * 0.6, 2 + k * 1.6, -0.6 - k * 0.5), false));
  smoke.push(...[0, 1, 2, 3].map((k) => mesh(R, lump(220 + k, 1 + k * 0.5, 0.9 + k * 0.4, 1 + k * 0.5, 2, 0.35), std("nkSmoke", { color: "#4a4448" }), at(-6.5 + k * 0.4, 1.5 + k * 1.8, -14 - k * 0.6), false)));
  for (let k = 0; k < 10; k++) pine(b, -40 + k * 8 + r() * 4, 16 + r() * 10, 11 + r() * 4, 120 + k);
  for (let k = 0; k < 8; k++) pine(b, -30 + k * 8 + r() * 4, -22 - r() * 10, 11 + r() * 4, 140 + k);
  b.build(R);
  return (f: number) => { fPose(f); fPose2(f); smoke.forEach((m, k) => { m.position.y += 0; m.rotation.y = f * 0.003 * (k % 2 ? 1 : -1); }); };
};
let ambushPose: ((f: number) => void) | null = null;
export const AMBUSH: SetDef = {
  key: "ambush", title: "9. The ambush road", light: "golden",
  plan: "Dread: the sun low behind the smoke (backlit, el ~12), long violet shadows across the road, an orange haze. Accent: the burning truck.",
  sun: [-0.3, 0.2, -0.93], vol: 0.03, tweak: { lit: [1.6, 1.25, 0.95], shade: [0.42, 0.38, 0.64], fog: "#d8a888", fogNear: 40, fogFar: 380 },
  world: { sky: { c: ["#ffb87a", "#f09a6a", "#c88a8a", "#8a7aa8", "#4a5a96"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [2, 1.6, -1], r: 15, el: 8, az: 78, sweep: 22 }, niko: [8, 0, 1.2], nikoDir: [-1, -0.2],
  build: (R) => { ambushPose = buildAmbush(R); }, pose: (f) => ambushPose?.(f),
};

// ---------------- 10. The pit of the twelve ----------------
const buildPit = (R: THREE.Group) => {
  const b = new Batch(), r = rng(101), earth = T("laterite", 1.6, "#c87a52");
  holeGround(b, G("#9aa49c", 4.5), -50, -50, 50, 50, -3, -1.6, 3, 1.6);
  box(b, earth, -3, -1.5, -1.6, 3, -1.4, 1.6); for (const s of [-1, 1]) { box(b, earth, -3, -1.5, s * 1.6 - (s > 0 ? 0 : 0.15), 3, 0, s * 1.6 + (s > 0 ? 0.15 : 0)); box(b, earth, s * 3 - (s > 0 ? 0 : 0.15), -1.5, -1.6, s * 3 + (s > 0 ? 0.15 : 0), 0, 1.6); }
  // twelve covered shapes in two rows + helmets (cartoon level, no bodies shown)
  const tarp = T("herring", 0.8, "#6a7258");
  for (let k = 0; k < 12; k++) { const row = k % 2, x = -2.5 + Math.floor(k / 2) * 0.95; put(b, lump(300 + k, 0.36, 0.2, 0.85, 2, 0.15), tarp, at(x, -1.42, row ? 0.75 : -0.75, (r() - 0.5) * 0.2)); }
  for (let k = 0; k < 5; k++) put(b, new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("nkHelmet", { color: "#4e5634", roughness: 0.7, metalness: 0.2 }), at(-2.6 + r() * 5.2, -1.4, (r() - 0.5) * 2.6));
  // the spoil heap, a shovel stuck in it, a broken fence, the forest round the clearing
  put(b, lump(9, 2.6, 0.9, 1.4, 2, 0.25), earth, at(0.5, 0, 3.4)); rod(b, MAT.wood(), [1.6, 0.4, 3.3], [1.9, 1.6, 3.0], 0.025, 6); box(b, MAT.steel(), 1.5, 0.2, 3.25, 1.75, 0.5, 3.35);
  for (let k = 0; k < 6; k++) rod(b, MAT.darkWood(), [-6 + k * 1.4, 0, -4.5], [-6 + k * 1.4 + (r() - 0.5) * 0.3, 1.0 + r() * 0.3, -4.5], 0.05, 6);
  beam(b, MAT.darkWood(), [-6, 0.8, -4.5], [-2.2, 0.15, -4.4], 0.05);
  for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2 + r() * 0.2, d = 11 + r() * 8; pine(b, Math.cos(a) * d, Math.sin(a) * d, 13 + r() * 5, 150 + k); }
  b.build(R);
};
export const PIT: SetDef = {
  key: "pit", title: "10. The pit of the twelve", light: "night",
  plan: "Silence, grief: a cold blue dusk, one last pale light on the clearing, no warm colour at all except the raw orange earth of the pit. Accent: the pit.",
  sun: [0.4, 0.35, -0.85], vol: 0, tweak: { lit: [0.95, 1.05, 1.55], shade: [0.26, 0.28, 0.52], fog: "#30406e", fogNear: 18, fogFar: 120 },
  world: { sky: { c: ["#5a6a9a", "#46588a", "#34467a", "#22346a", "#121e48"], e: [0, 4, 10, 20, 40] } },
  cam: { look: [0, -0.6, 0], r: 8.5, el: 32, az: 195, sweep: 50 }, niko: [1.2, 0, -2.7], nikoDir: [-0.2, 1],
  build: buildPit,
};
