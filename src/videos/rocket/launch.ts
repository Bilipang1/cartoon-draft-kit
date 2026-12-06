// SET 1 — the launch site (script lines 1 + 3: Hitler straps 50 rockets to himself and launches). A V-2 field battery in a
// Scots-pine wood (the Dutch woods round The Hague, Sept 1944-45; refs: realrefs/SOURCES.md "Launch site"): a gravel
// clearing, the sand forest road, camouflage nets over the vehicles, a Meillerwagen with a rocket half raised, two
// Vidalwagen under tarps, the B-Stoff tanker + A-Stoff trailer, the armoured fire-control halftrack with its cables, the
// cable mast. Invented (our gag): a heavy timber mat with a steel ring firing table for the 50-rocket bundle, and a
// scaffold tower with ladders + a gangplank to the ride's saddle deck. Local metres, the pad at the origin, road to +z.
import { DESK, H3, H3_DIR, PAD_A, PAD_B, BUNKER } from "./s3";
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { tent } from "../../engine/dress";
import { groundCover } from "../../engine/trees3d";
import { pbr, flat, std, put, box, beam, rod, lump, inst, at, pine, sandbagWall, drum, jerry, crate, camoNet, signTex, sm, MAT, tx } from "./wkit";
import { blitz, meiller, vidal, loxTrailer, halftrack } from "./vehicles";
import { ride, BUNDLE_R, v2rocket, SEAT_DIR } from "./props3d";
import { RAMP, RAMP_F, RAMP_U, AXIS_UP, seatLaunch, pt } from "./moves";

/** the ride stands on the table with its rocket bases at this height */
export const PAD_Y = 1.33;
/** plan v1: the seat on the bundle's flank; the gangplank lands beside it at the footrest's height */
export const seatW = (x: number, y: number, z: number): [number, number, number] => pt(seatLaunch(0), x, y, z);
/** the gangplank runs 0.45 m above his footrest (clear of the rockets beside the seat) */
export const DECK_Y = seatW(0, -0.53, 0)[1] + 0.45;
const SEAT_Z = seatW(0, 0, 0)[2];
export const TOWER_X = BUNDLE_R + 3.0;
export const roadX = (z: number) => 7 * Math.sin(z / 85) * Math.min(1, Math.max(0, (z - 30) / 40));
export const groundY = (x: number, z: number) => {
  const r = Math.hypot(x, z), k = Math.min(1, Math.max(0, (r - 46) / 30)) * Math.min(1, Math.abs(x - roadX(z)) / 9 + (z < 30 ? 1 : 0));
  return k * (0.45 * Math.sin(x * 0.05 + 1) * Math.cos(z * 0.043) + 0.25 * Math.sin(x * 0.13 + z * 0.09));
};

/** an I-beam (top + bottom flanges + web) from A to B */
const ibeam = (b: Batch, m: THREE.Material, A: [number, number, number], B: [number, number, number], h = 0.3, w = 0.2) => {
  const a = new THREE.Vector3(...A), c = new THREE.Vector3(...B), L = a.distanceTo(c), yaw = Math.atan2(c.x - a.x, c.z - a.z), M = at(a.x, a.y, a.z, yaw);
  put(b, new THREE.BoxGeometry(w, 0.03, L).translate(0, h / 2, L / 2), m, M); put(b, new THREE.BoxGeometry(w, 0.03, L).translate(0, -h / 2, L / 2), m, M); put(b, new THREE.BoxGeometry(0.025, h, L).translate(0, 0, L / 2), m, M);
};

/** S3: the firing-control desk: a grey steel console, a slanted panel of dials + switches + lamps, a field telephone, a cable
 *  snaking off toward the pads, and THE big red mushroom button on a yellow-black collar (named "rkButton": it lights) */
const controlDesk = (R: THREE.Group) => {
  const g = new THREE.Group(); g.name = "rkDesk"; g.position.set(DESK[0], 0.06, DESK[2]); g.rotation.y = Math.atan2(H3_DIR[0], H3_DIR[1]); /* local +z = toward the window, so the panel (tilted toward local -z) faces HIM, the operator; local +x = the door side: the button (x 0.42) sits on the far side from the lens, behind his card plane */ R.add(g);
  const steel = std("rkDeskSteel", { color: "#8a9478", roughness: 0.55, metalness: 0.12, emissive: "#262a20" }) /* r13: painted field-grey steel (metalness 0.5 rendered a black slab in the dim bunker) */, dark = std("rkDeskDark", { color: "#2a2c2a", roughness: 0.6, metalness: 0.4 });
  const m = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  m(new THREE.BoxGeometry(1.4, 0.82, 0.62), steel, 0, 0.41, 0);
  const top = new THREE.Group(); top.position.set(0, 0.86, 0); top.rotation.x = -0.32; g.add(top);
  const tm = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; top.add(o); return o; };
  tm(new THREE.BoxGeometry(1.42, 0.08, 0.66), steel, 0, 0, 0);
  for (const [x, z] of [[-0.6, -0.12], [-0.38, -0.12], [-0.16, -0.12]]) { tm(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20), dark, x, 0.05, z); tm(new THREE.CylinderGeometry(0.075, 0.075, 0.031, 20), std("rkDial", { color: "#f2ece0", roughness: 0.4 }), x, 0.06, z); tm(new THREE.BoxGeometry(0.008, 0.032, 0.06), dark, x, 0.075, z - 0.02); }
  for (let k = 0; k < 4; k++) { tm(new THREE.BoxGeometry(0.04, 0.03, 0.08), dark, -0.55 + k * 0.12, 0.05, 0.16); tm(new THREE.SphereGeometry(0.025, 10, 8), std("rkLamp" + (k % 2), { color: k % 2 ? "#e8c040" : "#5aa04a", emissive: k % 2 ? "#a07a10" : "#2a6a1a", roughness: 0.3 }), -0.55 + k * 0.12, 0.07, 0.04); }
  tm(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 24), std("rkCollar", { color: "#e8c040", roughness: 0.5 }), 0.24, 0.05, 0.05);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; tm(new THREE.BoxGeometry(0.07, 0.052, 0.02), dark, 0.24 + Math.cos(a) * 0.17, 0.052, 0.05 + Math.sin(a) * 0.17).rotation.y = -a; }
  const btn = tm(new THREE.SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std("rkButton", { color: "#c8242a", roughness: 0.25, emissive: "#000000" }), 0.24, 0.07, 0.05); btn.name = "rkButton";
  tm(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20), std("rkButton", {}), 0.24, 0.06, 0.05);
  m(new THREE.BoxGeometry(0.26, 0.16, 0.2), std("rkPhoneBox", { color: "#4a4a3a", roughness: 0.6 }), -0.52, 1.0, 0.18).name = "rkPhone"; // the field telephone on the desk's corner
  { const mug = new THREE.Group(); mug.name = "rkMug"; mug.position.set(-0.3, 1.0, 0.2); g.add(mug); // r13 S4: an enamel mug that jumps on his fist slams
    const enamel = std("rkMugEnamel", { color: "#e8e2d0", roughness: 0.35 }), rim = std("rkMugRim", { color: "#2a4a6a", roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.042, 0.1, 18), enamel); body.position.y = 0.05; mug.add(body);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 18).rotateX(Math.PI / 2), rim); lip.position.y = 0.1; mug.add(lip);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 12, Math.PI), enamel); hd.position.set(0.045, 0.05, 0); hd.rotation.z = -Math.PI / 2; mug.add(hd); }
  const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.6, 0.2, 0.1], [1.2, 0.05, 0.4], [3, 0.04, 2], [8, 0.04, 6], [16, 0.04, 9]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 40, 0.025, 6), dark); g.add(cab);
};
/** #271 the firing bunker (Feuerleitstand; refs: the concrete observation / firing bunkers of the V-2 test stands and field
 *  launch sites): poured-concrete walls 0.35 m, a flat roof slab with an earth cover, a wide observation window toward the pads
 *  with its steel shutter propped open, a steel door swung open to the side; inside: cream over a green dado, a caged ceiling
 *  lamp (warm point light), conduits, a wall clock, a fuse cabinet, a notice board, a stool. Its own group "rkBunker" (kept
 *  from the near-lens culler: the lens works inside it) */
const bunker = (R: THREE.Group) => {
  const g = new THREE.Group(); g.name = "rkBunker"; R.add(g);
  const yaw = Math.atan2(H3_DIR[0], H3_DIR[1]), M = at(H3[0], 0, H3[2], yaw), b = new Batch(), B = BUNKER, T = 0.35, H = B.CEIL;
  const conc = pbr("rkBunkerConc", "rock_face", 1.4, "#cfcac0"), paint = pbr("rkBunkerPaint", "ph_raked_dirt", 2, "#e6dfcc"), dado = pbr("rkBunkerDado", "ph_raked_dirt", 2, "#7e8a6a");
  const floor = pbr("rkBunkerFloor", "rock_face", 2.2, "#a8a49c"), steel = pbrMetal("rkShutter", "#5c6052"), dk = MAT.darkWood();
  const X0 = -B.X - T, X1 = B.X + T, Z0 = B.BACK - T, Z1 = B.WIN + T;
  const L = (m: THREE.Matrix4) => m.premultiply(M);
  box(b, floor, X0, 0, Z0, X1, 0.06, Z1, M);
  // walls (outside concrete), each split round its opening
  box(b, conc, X0, 0, Z0, X1, H, B.BACK, M); // back
  box(b, conc, X0, 0, B.BACK, -B.X, H, B.WIN, M); // left (-x)
  box(b, conc, B.X, 0, B.BACK, X1, H, B.DOOR[0], M); box(b, conc, B.X, 0, B.DOOR[1], X1, H, B.WIN, M); box(b, conc, B.X, 2.1, B.DOOR[0], X1, H, B.DOOR[1], M); // door wall
  box(b, conc, X0, 0, B.WIN, X1, B.SILL, Z1, M); box(b, conc, X0, B.TOP, B.WIN, X1, H, Z1, M); box(b, conc, X0, B.SILL, B.WIN, -B.WX, B.TOP, Z1, M); box(b, conc, B.WX, B.SILL, B.WIN, X1, B.TOP, Z1, M); // window wall
  box(b, conc, X0 - 0.15, H, Z0 - 0.15, X1 + 0.15, H + 0.4, Z1 + 0.25, M); // roof slab (a lip over the window)
  put(b, lump(4100, 3.4, 0.7, 2.6, 2, 0.5), pbr("rkBunkerEarth", "ph_raked_dirt", 1.2, "#8a7458"), L(at(0, H + 0.38, -0.4, 0, 0, 0, [1.05, 1, 1.05]))); // the earth cover
  // inside: the painted walls (green dado to 1.2 m, cream above) 1 cm proud of the concrete; the window reveal stays concrete
  const inner = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    if (Math.min(y1, 1.2) > Math.max(y0, 0.06)) box(b, dado, x0, Math.max(y0, 0.06), z0, x1, Math.min(y1, 1.2), z1, M);
    if (y1 > 1.2) box(b, paint, x0, Math.max(y0, 1.2), z0, x1, y1, z1, M); };
  inner(-B.X, 0, B.BACK, B.X, H, B.BACK + 0.01); inner(-B.X, 0, B.BACK, -B.X + 0.01, H, B.WIN);
  inner(B.X - 0.01, 0, B.BACK, B.X, H, B.DOOR[0]); inner(B.X - 0.01, 0, B.DOOR[1], B.X, H, B.WIN); inner(B.X - 0.01, 2.1, B.DOOR[0], B.X, H, B.DOOR[1]);
  inner(-B.X, 0, B.WIN - 0.01, B.X, B.SILL, B.WIN); inner(-B.X, B.TOP, B.WIN - 0.01, B.X, H, B.WIN); inner(-B.X, B.SILL, B.WIN - 0.01, -B.WX, B.TOP, B.WIN); inner(B.WX, B.SILL, B.WIN - 0.01, B.X, B.TOP, B.WIN);
  box(b, paint, -B.X, H - 0.01, B.BACK, B.X, H, B.WIN, M); // ceiling
  box(b, steel, -B.WX - 0.05, B.SILL - 0.06, B.WIN - 0.05, B.WX + 0.05, B.SILL, Z1 + 0.05, M); // the steel sill
  // the window's steel shutter, hinged at the top outside and propped open on two struts
  put(b, new THREE.BoxGeometry(2 * B.WX + 0.2, 0.05, 1.3).translate(0, 0, 0.65).rotateX(-0.95).translate(0, B.TOP + 0.08, Z1 + 0.02), steel, M);
  for (const x of [-B.WX + 0.2, B.WX - 0.2]) { const a = new THREE.Vector3(x, B.SILL, Z1 + 0.05).applyMatrix4(M), c = new THREE.Vector3(x, B.TOP + 0.08 + 1.3 * Math.sin(0.95) - 0.05, Z1 + 0.02 + 1.3 * Math.cos(0.95) - 0.05).applyMatrix4(M);
    rod(b, steel, [a.x, a.y, a.z], [c.x, c.y, c.z], 0.03, 6); }
  // the door: a steel blast door swung open flat against the outside wall
  put(b, new THREE.BoxGeometry(0.06, 2.05, 1.12).translate(0, 1.03, 0.56).translate(X1 + 0.04, 0.03, B.DOOR[1]), steel, M);
  // conduits along the back wall, the caged lamp, the clock, the fuse cabinet, a notice board, a stool
  for (const y of [2.45, 2.55]) box(b, dk, -B.X, y, B.BACK + 0.01, B.X, y + 0.05, B.BACK + 0.06, M);
  box(b, MAT.black(), -0.03, H - 0.4, -0.33, 0.03, H, -0.27, M); // the lamp's drop rod
  put(b, new THREE.ConeGeometry(0.24, 0.16, 16, 1, true).translate(0, H - 0.48, -0.3), steel, M);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), sm("rkBulb", () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0c8").multiplyScalar(2), toneMapped: false })));
  bulb.position.set(0, H - 0.56, -0.3).applyMatrix4(M); g.add(bulb);
  const lamp = new THREE.PointLight("#ffd9a0", 3.2, 9, 2); lamp.position.copy(bulb.position); lamp.position.y -= 0.1; g.add(lamp);
  { const face = std("rkClockFace", { color: "#f2ece0", roughness: 0.6 }), rim = std("rkClockRim", { color: "#2a2a2a", roughness: 0.5 });
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 24).rotateX(Math.PI / 2), [rim, face, face]);
    clock.position.set(-1.2, 2.2, B.BACK + 0.04).applyMatrix4(M); clock.rotation.y = yaw; g.add(clock);
    for (const [len, a] of [[0.1, 0.6], [0.14, 2.4]]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.015, len, 0.01), MAT.black()); h.position.set(-1.2 + (Math.sin(a) * len) / 2, 2.2 + (Math.cos(a) * len) / 2, B.BACK + 0.075).applyMatrix4(M); h.rotation.set(0, yaw, -a, "YXZ"); g.add(h); } }
  box(b, steel, -B.X + 0.01, 0.9, -1.6, -B.X + 0.32, 1.9, -0.7, M); // the fuse cabinet on the left wall
  for (let k = 0; k < 3; k++) put(b, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14).rotateZ(Math.PI / 2).translate(-B.X + 0.34, 1.6 - k * 0.22, -1.15), std("rkDial", {}), M);
  { const nb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.03), sm("rkNotice", () => new THREE.MeshLambertMaterial({ map: signTex(["FEUERLEITSTAND", "SCHIESSPLAN"], "#e8e0c8", "#2a2228", 512, 352, "bold 52px Arial") })));
    nb.position.set(0.9, 1.75, B.BACK + 0.03).applyMatrix4(M); nb.rotation.y = yaw; g.add(nb); }
  put(b, new THREE.CylinderGeometry(0.17, 0.17, 0.04, 14).translate(0, 0.62, 0), dk, L(at(-1.9, 0.06, -1.5)));
  for (let k = 0; k < 3; k++) put(b, new THREE.CylinderGeometry(0.02, 0.025, 0.6, 6).rotateX(0.12).translate(0, 0.3, 0.1).rotateY((k / 3) * 6.283), dk, L(at(-1.9, 0.06, -1.5)));
  // sandbags banked against the outside of the left + back walls
  const wp = (x: number, z: number): [number, number] => { const v = new THREE.Vector3(x, 0, z).applyMatrix4(M); return [v.x, v.z]; };
  sandbagWall(b, [wp(X0 - 0.4, Z1), wp(X0 - 0.4, Z0 - 0.4), wp(X1 + 0.4, Z0 - 0.4)], 0.06, 4, 41);
  b.build(g);
};
/** S3: a V-2 firing table (Brennstand): a steel ring on four splayed legs over a blast-deflector cone, on a concrete slab */
const firingTable = (R: THREE.Group, b: Batch, P: [number, number, number]) => {
  const st = pbrMetal("rkTable", "#5a5e54"), conc = pbr("rkPadConc", "rock_face", 1.2, "#c8c4bc");
  box(b, conc, P[0] - 3, 0, P[2] - 3, P[0] + 3, 0.12, P[2] + 3);
  put(b, new THREE.TorusGeometry(1.15, 0.12, 8, 24).rotateX(Math.PI / 2).translate(P[0], 2.15, P[2]), st);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; beam(b, st, [P[0] + Math.cos(a) * 1.15, 2.15, P[2] + Math.sin(a) * 1.15], [P[0] + Math.cos(a) * 2.2, 0.12, P[2] + Math.sin(a) * 2.2], 0.18, 0.18); }
  put(b, new THREE.ConeGeometry(0.95, 1.6, 20).translate(P[0], 0.95, P[2]), st);
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32).rotateX(-Math.PI / 2), sm("rkScorch", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, color: "#2a2220", opacity: 0.45 }))); scorch.position.set(P[0], 0.13, P[2]); R.add(scorch);
};
export const buildLaunch = (R: THREE.Group) => {
  const b = new Batch(), r = rng(1944);
  // ---- ground: forest floor (needles + mud) rolling gently, a gravel clearing, the sand road, a sand apron round the pad
  const floor = pbr("rkForestFloor", "brown_mud_02", 3, "#b8a490"), gravel = pbr("rkGravel", "gravel_road", 3.2, "#cfcac0"), sand = pbr("rkSand", "coast_sand_01", 3, "#e4dccc");
  { const g = new THREE.PlaneGeometry(900, 900, 120, 120).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)) - 0.02); put(b, g, floor); }
  { const g = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), rr = 40 + 3 * Math.sin(a * 5 + 1) + 2 * Math.sin(a * 11); p.setXYZ(i, Math.cos(a) * rr, 0.06, Math.sin(a) * rr); } put(b, g, gravel); }
  { const g = new THREE.CircleGeometry(15, 48).rotateX(-Math.PI / 2).translate(0, 0.12, 0); put(b, g, sand); }
  { const pts: number[] = [], idx: number[] = []; let n = 0; for (let z = 26; z <= 440; z += 4) { const x = roadX(z), y = groundY(x, z) + 0.12; for (const s of [-1, 1]) pts.push(x + s * (3.4 + 0.3 * Math.sin(z)), y, z); if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n + 1, 2 * n - 2, 2 * n + 1, 2 * n); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(idx); put(b, g, sand); }
  // tyre ruts in the road + across the clearing (darker damp gravel strips)
  const rut = pbr("rkRut", "brown_mud_02", 1.6, "#9c8470");
  for (const s of [-0.9, 0.9]) for (let z = 26; z < 300; z += 4) { const x = roadX(z) + s, x2 = roadX(z + 4) + s; put(b, new THREE.PlaneGeometry(0.42, Math.hypot(x2 - x, 4) + 0.1).rotateX(-Math.PI / 2), rut, at((x + x2) / 2, groundY(x, z) + 0.18, z + 2, Math.atan2(x2 - x, 4))); }
  for (const [x0, z0, x1, z1] of [[0, 26, -12, 10], [0, 26, 12, 16], [-12, 10, -18, 4]]) for (const s of [-0.9, 0.9]) { const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0); put(b, new THREE.PlaneGeometry(0.42, L).rotateX(-Math.PI / 2), rut, at((x0 + x1) / 2 + Math.cos(yaw) * s, 0.12, (z0 + z1) / 2 - Math.sin(yaw) * s, yaw)); }

  // ---- the pine wood: near trees modelled one by one, the far wood instanced (one trunk + crown pair per tree)
  const trees: [number, number][] = [];
  for (let i = 0; i < 4000 && trees.length < 260; i++) { const a = r() * Math.PI * 2, d = 43 + r() * 75, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (z > 22 && Math.abs(x - roadX(z)) < 6.5) continue; if (trees.some(([u, v]) => Math.hypot(u - x, v - z) < 3.6)) continue; trees.push([x, z]); }
  trees.forEach(([x, z], i) => pine(b, x, z, 17 + r() * 8, 100 + i, groundY(x, z), r() * 0.12));
  { const trunk = new THREE.CylinderGeometry(0.16, 0.34, 1, 6).translate(0, 0.5, 0), crownG = lump(7, 1, 1, 1, 2, 0.4), tm: THREE.Matrix4[] = [], cm: THREE.Matrix4[] = [];
    for (let i = 0; i < 2600; i++) { const a = r() * Math.PI * 2, d = 118 + r() * 330, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 22 && Math.abs(x - roadX(z)) < 7) continue;
      const h = 16 + r() * 9, y = groundY(x, z); tm.push(at(x, y, z, 0, 0, 0, [1, h * 0.88, 1])); const s = 2.4 + r() * 1.4; cm.push(at(x, y + h * 0.84, z, r() * 6, 0, 0, [s * 1.4, s * 0.8, s * 1.3])); cm.push(at(x + (r() - 0.5) * 2, y + h * 0.72, z + (r() - 0.5) * 2, r() * 6, 0, 0, [s, s * 0.6, s])); }
    inst(R, trunk, flat("rkFarTrunk", "#9a7058"), tm, "rkFarTrunk");
    { const us = lump(9, 1, 1, 1, 1, 0.4), um: THREE.Matrix4[] = []; for (let i = 0; i < 2600; i++) { const a = r() * Math.PI * 2, d = 50 + r() * 260, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 22 && Math.abs(x - roadX(z)) < 7) continue; const s = 1.4 + r() * 2.2; um.push(at(x, groundY(x, z) + s * 0.4, z, r() * 6, 0, 0, [s * 1.1, s * 1.3, s])); }
      inst(R, us, flat("rkUnderstorey", "#4a6a40"), um, "rkUnderstorey"); } inst(R, crownG, flat("rkFarCrownM", "#3a5a40"), cm, "rkFarCrown"); }
  // bracken + young pines + grass along the clearing edge
  { const fern = lump(3, 1, 0.5, 1, 1, 0.45), ms: THREE.Matrix4[] = []; for (let i = 0; i < 500; i++) { const a = r() * Math.PI * 2, d = 38 + r() * 22, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 20 && Math.abs(x - roadX(z)) < 5) continue; const s = 0.4 + r() * 0.6; ms.push(at(x, groundY(x, z), z, r() * 6, 0, 0, [s * 1.3, s, s * 1.3])); }
    inst(R, fern, flat("rkBracken", "#7a7a3e"), ms, "rkBracken"); }
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 6, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 20 && Math.abs(x - roadX(z)) < 6) continue; pine(b, x, z, 3 + r() * 3, 900 + i, groundY(x, z)); }
  groundCover(b, 900, 77, -60, 60, -60, 60, groundY, (x, z) => { const d = Math.hypot(x, z); return d > 34 && d < 52 && !(z > 20 && Math.abs(x - roadX(z)) < 5); }, 0.04);

  // ---- plan v1 (user's pick): an inclined launch ramp, V-1 style but sized for the bundle: two I-beam rails rising at 16 deg
  // toward -z on steel trestles over concrete footings, a blast wall at the foot; the bundle rides a sled of steel ribs
  const tbl = lam2("rkTableSteel", "#6c7262"), conc = pbr("rkConcrete", "rock_face", 1.4, "#cfc8bc");
  const railAt = (s: number, x: number) => RAMP.foot.clone().addScaledVector(RAMP_F, s).add(new THREE.Vector3(x, 0, 0));
  for (const x of [-2.6, 2.6]) { const A = railAt(0, x), Bv = railAt(RAMP.len, x); ibeam(b, tbl, [A.x, A.y - 0.2, A.z], [Bv.x, Bv.y - 0.2, Bv.z], 0.4, 0.3); }
  for (let s = 2; s <= RAMP.len; s += 4) { const top = railAt(s, 0).y - 0.4;
    for (const x of [-2.6, 2.6]) { const P = railAt(s, x); box(b, conc, x - 0.5, 0, P.z - 0.5, x + 0.5, 0.35, P.z + 0.5); rod(b, tbl, [x, 0.35, P.z], [x, top, P.z], 0.12, 8); }
    ibeam(b, tbl, [-2.6, top, railAt(s, 0).z], [2.6, top, railAt(s, 0).z], 0.3, 0.2);
    if (top > 2) { rod(b, tbl, [-2.6, 0.4, railAt(s, 0).z], [2.6, top - 0.2, railAt(s, 0).z], 0.05, 6); rod(b, tbl, [2.6, 0.4, railAt(s, 0).z], [-2.6, top - 0.2, railAt(s, 0).z], 0.05, 6); } }
  box(b, conc, -6, 0, RAMP.foot.z + 1.2, 6, 4.2, RAMP.foot.z + 2.4); // the blast wall behind the foot
  put(b, new THREE.CircleGeometry(9, 40).rotateX(-Math.PI / 2).translate(0, 0.07, RAMP.foot.z - 2), sm("rkScorch", () => new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    map: (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!, gr = g.createRadialGradient(256, 256, 30, 256, 256, 256); gr.addColorStop(0, "rgba(26,22,22,0.7)"); gr.addColorStop(1, "rgba(26,22,22,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() })));
  // the ride itself (props3d, approved on the sheets) on the grid
  const rd = ride("camo"); rd.name = "rkRidePad"; rd.matrixAutoUpdate = true; R.add(rd); /* #245: camo (the test quartering x 50 read as a spiky mess) */
  // the sled: three steel ribs cradling the bundle's underside, two skids on the rails (in the ride's own frame: it leaves with it)
  { const sled = new THREE.Group(); sled.name = "sled"; rd.add(sled); const tm = lam2("rkSled", "#5a6052");
    const phi = Math.atan2(-SEAT_DIR.z, -SEAT_DIR.x); // the arc's middle on the underside (opposite the seat)
    for (const y of [1.2, 7.0, 12.4]) { const m = new THREE.Mesh(new THREE.TorusGeometry(AXIS_UP - 0.25, 0.14, 8, 40, Math.PI * 0.9).rotateX(Math.PI / 2), tm); m.position.y = y; m.rotation.y = 0.45 * Math.PI - phi; m.castShadow = true; sled.add(m); }
    sled.userData.ribs = true; }
  const fired = [v2rocket("camo", 0.03), v2rocket("camo", 0.03)]; fired.forEach((m, i) => { m.name = "rkFired" + i; m.visible = false; R.add(m); });

  // ---- the scaffold tower beside it: 4 posts, ledgers, X braces, plank landings, zig-zag ladders, a hoist arm, the gangplank
  const sc = pbr("rkScaffold", "ph_raw_plank_wall", 1.2, "#e4d4c0"), deck = pbr("rkLanding", "weathered_planks", 1.4, "#e8d8c4"), X0 = TOWER_X - 1.6, X1 = TOWER_X + 1.6, Z0 = SEAT_Z - 1.6, Z1 = SEAT_Z + 1.6, TOP = DECK_Y + 1.1;
  for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]] as [number, number][]) { box(b, sc, x - 0.11, 0.2, z - 0.11, x + 0.11, TOP, z + 0.11); box(b, MAT.darkWood(), x - 0.22, 0.2, z - 0.22, x + 0.22, 0.32, z + 0.22); }
  const levels = [0.2, DECK_Y * 0.25, DECK_Y * 0.5, DECK_Y * 0.75, DECK_Y];
  for (let li = 1; li < levels.length; li++) { const y = levels[li], y0 = levels[li - 1];
    for (const z of [Z0, Z1]) { box(b, sc, X0, y - 0.18, z - 0.07, X1, y, z + 0.07); beam(b, sc, [X0, y0 + 0.2, z], [X1, y - 0.2, z], 0.09, 0.05); beam(b, sc, [X1, y0 + 0.2, z], [X0, y - 0.2, z], 0.09, 0.05); }
    for (const x of [X0, X1]) { box(b, sc, x - 0.07, y - 0.18, Z0, x + 0.07, y, Z1); beam(b, sc, [x, y0 + 0.2, Z0], [x, y - 0.2, Z1], 0.09, 0.05); }
    for (let k = 0; k < 9; k++) box(b, deck, X0 + 0.02 + k * 0.355, y, Z0 + (li % 2 ? 0 : 0.9), X0 + 0.34 + k * 0.355, y + 0.05, Z1 - (li % 2 ? 0.9 : 0)); // landing (leaves the ladder hole)
    const lx = li % 2 ? X0 + 0.5 : X1 - 0.9, lz = li % 2 ? Z1 - 0.45 : Z0 + 0.45; // a ladder up to this landing
    for (const s of [0, 0.42]) beam(b, sc, [lx + s, y0 + 0.05, lz - 0.5], [lx + s, y + 0.9, lz + 0.05], 0.06, 0.05);
    for (let t = 0.3; t < y - y0 + 0.8; t += 0.3) { const k = t / (y - y0 + 0.85); box(b, sc, lx, y0 + t, lz - 0.5 + 0.55 * k - 0.025, lx + 0.42, y0 + t + 0.04, lz - 0.5 + 0.55 * k + 0.025); }
    for (const z of [Z0, Z1]) box(b, sc, X0, y + 1.0, z - 0.04, X1, y + 1.08, z + 0.04); box(b, sc, X1 - 0.04, y + 1.0, Z0, X1 + 0.04, y + 1.08, Z1); // guard rails
  }
  // plan v1: the gangplank from the tower's top landing to the seat's left side (it runs outside the bundle)
  { const A = new THREE.Vector3(X0 - 0.1, DECK_Y, SEAT_Z), Bv = new THREE.Vector3(...seatW(-0.75, -0.08, 0.05)), d = Bv.clone().sub(A), L = d.length(), yaw = Math.atan2(d.x, d.z), slope = Math.atan2(d.y, Math.hypot(d.x, d.z));
    const M0 = at(A.x, A.y, A.z, yaw).multiply(new THREE.Matrix4().makeRotationX(-slope));
    for (const sx of [-0.5, 0.5]) put(b, new THREE.BoxGeometry(0.12, 0.16, L).translate(sx, -0.12, L / 2), MAT.darkWood(), M0);
    for (let t = 0.05; t < L - 0.1; t += 0.32) put(b, new THREE.BoxGeometry(1.24, 0.06, 0.28).translate(0, -0.01, t + 0.14), deck, M0);
    for (let t = 0.3; t < L; t += 1.3) for (const sx of [-0.6, 0.6]) put(b, new THREE.CylinderGeometry(0.03, 0.03, 1.0, 5).translate(sx, 0.5, t), MAT.darkWood(), M0);
    for (const sx of [-0.6, 0.6]) put(b, new THREE.CylinderGeometry(0.018, 0.018, L, 5).rotateX(Math.PI / 2).translate(sx, 0.97, L / 2), flat("rkRopeLine", "#c8b088"), M0); }
  // hoist arm on top: a cantilever, a pulley block, the rope down to a crate on the mat
  box(b, sc, X1 - 0.1, TOP - 0.2, SEAT_Z - 0.1, X1 + 2.0, TOP, SEAT_Z + 0.1); put(b, new THREE.CylinderGeometry(0.14, 0.14, 0.1, 14).rotateX(Math.PI / 2).translate(X1 + 1.8, TOP - 0.35, SEAT_Z), MAT.darkWood());
  rod(b, flat("rkRopeLine", "#c8b088"), [X1 + 1.9, TOP - 0.4, SEAT_Z], [X1 + 1.9, 0.9, SEAT_Z], 0.016, 5); crate(b, X1 + 1.9, 0.12, SEAT_Z, 0.3, 0.9, 0.6, 0.6);

  // ---- the cable mast (the umbilical to the ride) + ground cables to the fire-control halftrack
  const MX = -BUNDLE_R - 3.2, MZ = 6.4, steel = lam2("rkMastSteel", "#5e6656");
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; rod(b, steel, [MX + Math.cos(a) * 1.4, 0.06, MZ + Math.sin(a) * 1.4], [MX, 2.2, MZ], 0.05, 6); }
  rod(b, steel, [MX, 0.06, MZ], [MX, 7.6, MZ], 0.1, 10); rod(b, steel, [MX, 7.2, MZ], [MX + 3.0, 6.0, MZ - 0.6], 0.07, 8);
  const cableM = sm("rkCable", () => new THREE.MeshStandardMaterial({ color: "#1e1e22", roughness: 0.55 }));
  const tubeTo = (pts: [number, number, number][], rr: number) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 80, rr, 8), cableM); m.castShadow = m.receiveShadow = true; R.add(m); };
  tubeTo([[MX + 3.0, 6.0, MZ - 0.6], [MX + 3.6, 4.2, MZ - 0.4], [MX + 4.0, 3.4, MZ - 0.1]], 0.05);
  tubeTo([[MX, 7.2, MZ], [MX - 0.4, 3.0, MZ + 0.4], [MX - 0.6, 0.1, MZ + 1.2], [MX + 2, 0.08, 14], [8, 0.08, 22], [20, 0.08, 27], [30, 0.1, 29.5]], 0.045);
  tubeTo([[MX + 0.2, 0.1, MZ + 1.0], [-3, 0.08, 12], [10, 0.08, 21], [22, 0.08, 26.5], [31, 0.1, 30.5]], 0.035);

  // ---- the battery's vehicles, as photographed: nets over everything parked, the erector with a rocket half up
  const yawM = 0.35; meiller(R, -19, 6, yawM, 0.33); blitz(R, -19 + Math.sin(yawM) * 12.75, 6 + Math.cos(yawM) * 12.75, yawM, "tractor");
  vidal(R, -27, -14, 1.2); vidal(R, -30, -5, 1.12, true);
  blitz(R, 15, 21, -2.55, "tanker"); loxTrailer(R, 21.5, 12.5, -2.2); blitz(R, -6, 31, 2.95, "cargo"); blitz(R, 34, 6, -1.0, "cargo"); /* #274: moved off the bunker's new spot (25,-19) */ halftrack(R, 34, 30, -2.4);
  camoNet(R, b, -6, 31, 9, 5.4, 3.5, 2.95, 5); camoNet(R, b, 34, 30, 9.5, 6.4, 3.8, -2.4, 6); camoNet(R, b, -28.5, -9.5, 18, 10, 3.3, 1.15, 7); camoNet(R, b, 34, 6, 9, 5.4, 3.5, -1.0, 8);

  { const oil = sm("rkOil", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(22,18,16,0.7)"); gr.addColorStop(1, "rgba(22,18,16,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() })); /* oil + fuel stains where the trucks stood */
    for (const [x, z, s] of [[14, 19, 2.2], [-5, 29, 1.8], [20, 11, 1.6], [-16, 18, 1.6], [3, 24, 1.2], [-9, 22, 1.4]] as [number, number, number][]) { const m = new THREE.Mesh(new THREE.CircleGeometry(s, 24).rotateX(-Math.PI / 2).scale(1, 1, 0.7), oil); m.position.set(x, 0.08, z); R.add(m); }
    const yawD = Math.atan2(22, 24); for (let k = 0; k < 18; k++) { const t = k / 18, x = 8 + t * 22, z = 3 + t * 24; put(b, new THREE.BoxGeometry(1.2, 0.06, 1.2), MAT.wood(), at(x, 0.09, z, yawD)); for (let s = 0; s < 4; s++) put(b, new THREE.BoxGeometry(1.1, 0.03, 0.2), MAT.darkWood(), at(x, 0.135, z, yawD).multiply(at(0, 0, -0.45 + s * 0.3))); } } /* a duckboard walk from the pad to the fire-control halftrack */
  { const coilM = flat("rkCoil", "#24242a"); for (let k = 0; k < 5; k++) put(b, new THREE.TorusGeometry(0.55, 0.045, 6, 28).rotateX(Math.PI / 2), coilM, at(-8.2, 0.08 + k * 0.08, 8.4)); /* a cable coil, crates, jerrycans and a hose by the erector */
    crate(b, -10.4, 0.06, 5.2, 0.3, 1.2, 0.6, 0.6); crate(b, -10.2, 0.66, 5.3, 0.6, 0.8, 0.5, 0.5); crate(b, -9.2, 0.06, 10.6, 1.2, 1.4, 0.7, 0.7);
    for (let i = 0; i < 6; i++) R.add(jerry(b, -7.6 + (i % 3) * 0.2, 0.06, 2.6 + Math.floor(i / 3) * 0.4, 0.1 * (i % 2)));
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-8.2, 0.1, 7.6], [-9.5, 0.1, 6.4], [-11.5, 0.1, 6.8], [-13.6, 0.1, 5.4]].map(([a, c, d]) => new THREE.Vector3(a, c, d))), 40, 0.06, 8), flat("rkHoseL", "#3a3a30")); hose.receiveShadow = true; R.add(hose); }
  // ---- dressing with a job: fuel drums by the tanker, jerrycans by the tower foot, crates by the erector, a sandbagged
  // field-telephone post, sandbags in front of the fire-control vehicle, a no-smoking board, a crew tent, a log stack
  const drums = [[11, 26.5, 0], [11.7, 27.0, 0], [11.2, 27.7, 0], [12.4, 26.3, 0], [10.4, 25.6, 1], [12.9, 27.6, 0], [13.6, 26.9, 0]];
  drums.forEach(([x, z, lie], i) => R.add(drum(b, x, 0.06, z, i % 3 ? "#5a6038" : "#7a3428", lie, i)));
  for (let i = 0; i < 9; i++) R.add(jerry(b, X1 + 0.5 + (i % 3) * 0.2, 0.2 + Math.floor(i / 3) * 0.0, Z1 + 0.6 + Math.floor(i / 3) * 0.38, 0.1 * (i % 2)));
  crate(b, -13, 0.06, 15, 0.4, 1.2, 0.6, 0.6); crate(b, -13.2, 0.66, 15.1, 0.5, 1.0, 0.55, 0.55); crate(b, -14.6, 0.06, 14.2, 0.2, 1.4, 0.7, 0.7);
  // S3 (#271): Hitler's firing desk inside the concrete firing bunker (the sandbag horseshoe it replaced is gone) + the two
  // firing tables he looks at through its window (s3.ts)
  controlDesk(R); bunker(R); for (const P of [PAD_A, PAD_B]) firingTable(R, b, P);
  sandbagWall(b, [[25.5, 24.5], [28.5, 22.8], [31.5, 22.6]], 0.06, 3, 4);
  { const board = sm("rkNoSmoke", () => new THREE.MeshLambertMaterial({ map: signTex(["RAUCHEN", "VERBOTEN!"], "#f2ece0", "#b02a24", 512, 300, "bold 84px Arial") }));
    rod(b, MAT.darkWood(), [8.4, 0.06, 23.4], [8.4, 2.0, 23.4], 0.05, 6); const s = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.64, 0.04), [MAT.darkWood(), MAT.darkWood(), MAT.darkWood(), MAT.darkWood(), board, MAT.darkWood()]);
    s.position.set(8.4, 1.72, 23.45); s.rotation.y = -0.5; s.castShadow = true; R.add(s); }
  tent(b, -34, 0.06, 20, 0.8, 4.2, 5.2, 2.6, 1);
  for (let k = 0; k < 14; k++) { const row = k < 6 ? 0 : k < 11 ? 1 : 2, i = row === 0 ? k : row === 1 ? k - 6 : k - 11; put(b, new THREE.CylinderGeometry(0.2, 0.22, 5.5, 10).rotateX(Math.PI / 2), pbr("rkLog", "rock_face", 0.8, "#b08060"), at(6 + i * 0.42 + row * 0.21, 0.26 + row * 0.36, -31, 0.1)); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 20 + r() * 16; put(b, lump(300 + i, 0.3 + r() * 0.5, 0.2 + r() * 0.2, 0.3 + r() * 0.4, 1), pbr("rkStone", "rock_face", 1, "#c8c0b8"), at(Math.cos(a) * d, 0.06, Math.sin(a) * d)); }
  b.build(R);
  return { ride: rd, fired };
};
/** a two-tone painted-steel material with the scanned metal grain */
const lam2 = (key: string, col: string) => pbrMetal(key, col);
const pbrMetal = (key: string, col: string) => std(key, { color: col, roughness: 0.55, metalness: 0.45, map: tx("metal_diff", 0.6), normalMap: tx("metal_nor", 0.6), normalScale: new THREE.Vector2(0.35, 0.35) });
