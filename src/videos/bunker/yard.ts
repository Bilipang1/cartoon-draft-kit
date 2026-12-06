// bunker world, part 1: the Reich Chancellery garden (surface) and the cutaway under it (PLAN ## Places "backyard").
// Real layout (out/bunker/realrefs/SOURCES.md): a walled lawn ~40 x 30 m with gravel paths and limes / chestnuts, the Old
// Chancellery's long garden facade (tall windows) on the west side, the garden wall + the city beyond it to the north, the New
// Chancellery to the south; the Vorbunker under the garden (3 m concrete roof), reached by a concrete hatch. Story: his shaft,
// the chamber at its foot. Scale in real metres. Blockout for Blender (CORE §1): layout, scale, main furniture, real textures.
// The section: the cut face at z = 0 (soil strata, the concrete slab in section with rebar ends) has the rooms open toward the
// lens; dig states are panels in front of the openings (set.ts poses them).
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { grassHD, concreteHD } from "../../engine/paint";
import { refTree } from "../../engine/trees3d";
import { pbr, paintM, flat, std, glow, put, box as box0, beam, rod, wuv, canvas, ctx2tex, sm, MAT, stuccoTex, signTex, lump } from "../rocket/wkit";
import { HATCH, WR, VB, SHAFT, CH, LAND, DOOR, ST, STUB, VENT, BLOCKHOUSE, CONE } from "./layout";

type V3 = [number, number, number];
const FBED = { x0: -0.7, x1: 0.0, z0: 0.0, z1: 0.3 }, BENCH = { x0: -1.2, x1: 0.0, z0: 0.35, z1: 0.75 }; // shot 16 dressing
/** wkit box() with the corners sorted (a box given far-to-near got a negative size: inside-out faces, invisible from outside) */
const box = (b: Parameters<typeof box0>[0], m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
  box0(b, m, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
export const M = {
  lawn: () => paintM("bkLawn", grassHD(), 3, "#808a6c"), // muted: the plain engine grass read neon under the garden sun
  gravel: () => pbr("bkGravel", "gravel_road", 2.2, "#e8dccb"),
  conc: () => paintM("bkConc", concreteHD("bkConcHD", "#b4ada2", 512), 4),
  concDark: () => paintM("bkConcDk", concreteHD("bkConcHD2", "#8e8a84", 256), 3),
  earth: () => pbr("bkEarth", "brown_mud_02", 2.4, "#d4b49a"),
  timber: () => pbr("bkTimber", "ph_old_planks_02", 1.4, "#e2c8a8"),
  plank: () => pbr("bkPlank", "ph_raw_plank_wall", 1.6, "#f0d8b8"),
  stucco: () => paintM("bkStucco", stuccoTex("#ddd2bc", "bkSt").t, 3, "#ffffff", stuccoTex("#ddd2bc", "bkSt").n, 0.8),
  stone: () => pbr("bkStone", "rock_face", 1.6, "#c8c2b6"),
  roof: () => pbr("bkRoof", "roof_tiles", 2.2, "#b0a8a8"),
  wood: () => MAT.darkWood(),
  steel: () => MAT.steel(),
  rust: () => MAT.rust(),
  black: () => MAT.black(),
  glass: () => std("bkWin", { color: "#3c4a58", metalness: 0.5, roughness: 0.15 }),
  room: () => flat("bkDarkRoom", "#2a2430"),
};

/** the cut face's soil strata: 8 m wide x 42 m tall (y +2 .. -40), real Berlin ground under a garden: topsoil, sand, clay,
 *  sand + gravel, marl, clay, wet sand; stones, roots, a few lenses of gravel */
const strataTex = () => {
  const W = 512, H = 2688, py = H / 42, Y = (y: number) => (2 - y) * py;
  return ctx2tex(canvas(W, H, (g, r) => {
    const bands: [number, number, string, string][] = [[2, -0.8, "#4a3424", "#5c4230"], [-0.8, -3.2, "#c9a77a", "#d8b98a"], [-3.2, -9, "#9a6a4c", "#a8775a"],
      [-9, -16, "#b89a70", "#c6a87c"], [-16, -24, "#8a8a7c", "#9a988a"], [-24, -33, "#7c5a44", "#8a6650"], [-33, -40, "#a08a6a", "#ae9878"]];
    for (const [a, b, c0, c1] of bands) { const gr = g.createLinearGradient(0, Y(a), 0, Y(b)); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, Y(a), W, Y(b) - Y(a));
      g.strokeStyle = "rgba(40,28,22,0.45)"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, Y(b) + 6 * Math.sin(x * 0.04 + a)); g.stroke(); }
    for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H; g.fillStyle = `rgba(${r() < 0.5 ? "30,20,16" : "240,226,200"},${0.08 + r() * 0.14})`; g.fillRect(x, y, 2 + r() * 5, 1 + r() * 3); }
    for (let i = 0; i < 160; i++) { const x = r() * W, y = Y(-1) + r() * (H - Y(-1)), s = 3 + r() * 9; g.fillStyle = ["#8a8478", "#6e665c", "#a49a8a"][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(30,24,20,0.6)"; g.lineWidth = 1.5; g.stroke(); }
    g.strokeStyle = "rgba(60,40,26,0.7)"; for (let i = 0; i < 40; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * W, y = Y(-0.1); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 20; y += 8 + r() * 14; g.lineTo(x, y); } g.stroke(); } // roots
  }, 41));
};
let STRATA: THREE.Texture | null = null;
/** the soil section material: u = x / 8 m, v = (y + 40) / 42 (world metres) */
export const soilM = () => sm("bkSoil", () => { STRATA ??= strataTex(); return new THREE.MeshLambertMaterial({ map: STRATA }); });
/** a flat section panel in the cut plane (x0..x1, y0..y1) with the soil's world UVs; panels are posed by moving their verts */
export const panel = (x0: number, x1: number, y0: number, y1: number, z = 0.004, mat: THREE.Material = soilM(), name = "bkFill") => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(8), 2));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.Mesh(g, mat); m.name = name; m.receiveShadow = true;
  const set = (a: number, b: number, c: number, d: number) => { const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
    [[a, c], [b, c], [b, d], [a, d]].forEach(([x, y], i) => { p.setXYZ(i, x, y, z); uv.setXY(i, x / 8, (y + 40) / 42); }); p.needsUpdate = true; uv.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); };
  set(x0, x1, y0, y1); m.userData.set = set; return m;
};
const mk = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, name: string, cast = false) => {
  const m = new THREE.Mesh(wuv(geo), mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
const bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

export type YardRefs = { near: THREE.Group; pit: THREE.Group; lid: THREE.Group; trees: THREE.Group; dig: THREE.Group;
  shaftSegs: THREE.Group[]; shaftFill: THREE.Mesh; landFill: THREE.Mesh; chamberFill: THREE.Mesh; studyFill: THREE.Mesh; shaftCap: THREE.Mesh; digFloor: THREE.Mesh;
  partition: THREE.Group; y1944: THREE.Group; bulbs: THREE.Object3D[]; vbLamp: THREE.Object3D; studyLamp: THREE.Mesh;
  chamberEdge: THREE.Group; newChanc: THREE.Group; piles: THREE.Mesh[]; vbExt: THREE.Group; chExt: THREE.Group; stExt: THREE.Group; fallG: THREE.Group; flakes: THREE.InstancedMesh; dust: THREE.Mesh; pitG: THREE.Group; slabDrop: THREE.Mesh; skyline: THREE.Group; flames: THREE.Mesh[]; wins: THREE.Mesh[]; smokes: THREE.Mesh[]; slabGroup: THREE.Group; treeS: THREE.Group; chamberG: THREE.Group; holeCover: THREE.Group; exitG: THREE.Group };

export const buildYard = (R: THREE.Object3D): YardRefs => {
  const exitG = new THREE.Group(), b = new Batch(), near = new THREE.Group(), pit = new THREE.Group(), dig = new THREE.Group(), y1944 = new THREE.Group(), trees = new THREE.Group(), nb = new Batch(), tb = new Batch(), ntb = new Batch();
  near.name = "bkNear"; pit.name = "bkPit"; dig.name = "bkDig"; y1944.name = "bk1944"; trees.name = "bkTrees";
  R.add(near, pit, dig, y1944, trees);
  const slabGroup = new THREE.Group(); slabGroup.name = "bkOldBunker"; R.add(slabGroup); // the old bunker + its hatch (blown away in row 10)
  // ---------------- the surface ----------------
  // the lawn behind the cut (z < 0), with the hatch's inner hole; the lawn in front of it belongs to the near earth (hidden underground)
  const hx0 = HATCH.x - HATCH.hole / 2, hx1 = HATCH.x + HATCH.hole / 2, hz0 = HATCH.z - HATCH.hole / 2 - 0.2, hz1 = HATCH.z + HATCH.hole / 2;
  const lawn = (bb: Batch, x0: number, x1: number, z0: number, z1: number) => put(bb, new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), M.lawn());
  lawn(b, -60, 60, -70, hz0); lawn(b, -60, hx0, hz0, 0); lawn(b, hx1, 60, hz0, 0); lawn(b, hx0, hx1, hz1, 0);
  lawn(nb, -60, 60, 0, 70);
  // gravel paths: a walk round the lawn and a cross path past the hatch
  const path = (bb: Batch, x0: number, x1: number, z0: number, z1: number) => put(bb, new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.012, (z0 + z1) / 2), M.gravel());
  path(b, -21, 21, -20.5, -18.5); path(b, -21, -19, -20.5, 0); path(b, 19, 21, -20.5, 0); path(b, -8, -6.5, -18.5, 0);
  path(nb, -21, 21, 14.5, 16.5); path(nb, -21, -19, 0, 16.5); path(nb, 19, 21, 0, 16.5); path(nb, -8, -6.5, 0, 14.5);
  // the Old Chancellery's garden facade (west): 3 storeys of tall windows, rusticated ground floor, cornice, hipped roof
  const facade = (bb: Batch, z0: number, z1: number) => {
    box(bb, M.stucco(), -34, 0, z0, -24, 15, z1); box(bb, M.stone(), -24.2, 0, z0, -24, 3.6, z1); box(bb, M.stone(), -24.6, 14.2, z0, -24, 15.2, z1);
    put(bb, new THREE.BoxGeometry(11, 0.3, z1 - z0).rotateZ(-0.55).translate(-28.6, 17.6, (z0 + z1) / 2), M.roof());
    for (let z = z0 + 2; z < z1 - 1; z += 4) for (const [y0, h] of [[0.9, 2.4], [5.0, 3.0], [9.8, 2.6]] as [number, number][]) {
      box(bb, M.room(), -24.05, y0, z - 0.75, -24.0, y0 + h, z + 0.75); box(bb, M.glass(), -24.1, y0 + 0.1, z - 0.65, -24.08, y0 + h - 0.1, z + 0.65);
      box(bb, M.stone(), -24.3, y0 - 0.18, z - 0.95, -23.95, y0, z + 0.95); box(bb, M.stone(), -24.3, y0 + h, z - 0.95, -23.9, y0 + h + 0.35, z + 0.95);
      box(bb, M.wood(), -24.12, y0 + 0.1, z - 0.04, -24.08, y0 + h - 0.1, z + 0.04); box(bb, M.wood(), -24.12, y0 + h * 0.62, z - 0.65, -24.08, y0 + h * 0.62 + 0.06, z + 0.65); } };
  facade(b, -40, 0); facade(nb, 0, 24);
  // the garden wall (north) with the city beyond, the east wall; the New Chancellery's long garden front (south, near earth)
  const wall = (bb: Batch, x0: number, z0: number, x1: number, z1: number) => { box(bb, M.stucco(), x0, 0, z0, x1, 3.2, z1); box(bb, M.stone(), x0 - 0.1, 3.2, z0 - 0.1, x1 + 0.1, 3.45, z1 + 0.1); };
  wall(b, -24, -23.4, 26, -22.8); wall(b, 25.4, -23.4, 26, 0); wall(nb, 25.4, 0, 26, 24);
  const ncb = new Batch(), newChanc = new THREE.Group(); newChanc.name = "bkNewChancellery"; near.add(newChanc);
  box(ncb, M.stone(), -24, 0, 24, 26, 13, 30);
  for (let x = -22; x < 25; x += 3.4) { box(ncb, M.stone(), x - 0.45, 0, 23.4, x + 0.45, 11, 24); box(ncb, M.room(), x + 0.8, 1.2, 23.98, x + 2.4, 9.5, 24); }
  box(ncb, M.stone(), -24.5, 11, 23.2, 26.5, 12.2, 24.4);
  ncb.build(newChanc, false);
  // limes + chestnuts round the lawn (ref-07 trees; the sight-line culler drops any across a lens path)
  const T = (bb: Batch, x: number, z: number, h: number, k: number) => refTree(bb, k % 3 ? "round" : "oak", x, 0, z, h, 700 + k);
  [[-18, -16], [-12, -20.5], [-3, -21.5], [7, -21], [15, -18.5], [21, -12], [-20, -7], [21, -3], [-14, -12], [12, -13]].forEach(([x, z], k) => T(tb, x, z, 9 + (k % 3) * 1.5, k));
  [[-18, 8], [-10, 13], [5, 12], [17, 9], [21, 3]].forEach(([x, z], k) => T(ntb, x, z, 9 + (k % 3) * 1.5, k + 20));
  // ---- the old bunker's garden hatch: concrete collar (0.5 m up), a hinged steel lid, the ladder down 5.4 m ----
  { const hb = new Batch(), x0 = HATCH.x - HATCH.w / 2, x1 = HATCH.x + HATCH.w / 2, z0 = HATCH.z - HATCH.w / 2, z1 = HATCH.z + HATCH.w / 2;
    box(hb, M.conc(), x0, 0, z0, hx0, HATCH.h, z1); box(hb, M.conc(), hx1, 0, z0, x1, HATCH.h, z1); box(hb, M.conc(), hx0, 0, z0, hx1, HATCH.h, hz0); box(hb, M.conc(), hx0, 0, hz1, hx1, HATCH.h, z1);
    const hg = new THREE.Group(); hg.name = "hatch"; slabGroup.add(hg); hb.build(hg, false); hg.children.forEach((c) => (c.name = "hatch"));
    const lb = new Batch(); for (const x of [HATCH.x - 0.25, HATCH.x + 0.25]) box(lb, M.steel(), x - 0.03, VB.y0, -0.95, x + 0.03, HATCH.h + 0.35, -0.89);
    for (let y = VB.y0 + 0.3; y < HATCH.h; y += 0.3) box(lb, M.steel(), HATCH.x - 0.25, y - 0.02, -0.94, HATCH.x + 0.25, y + 0.02, -0.9);
    const lg = new THREE.Group(); lg.name = "hatchladder"; slabGroup.add(lg); lb.build(lg, false); lg.children.forEach((c) => (c.name = "hatchladder")); }
  const lid = new THREE.Group(); lid.name = "bkLid"; lid.position.set(HATCH.x, HATCH.h, HATCH.z - HATCH.w / 2); slabGroup.add(lid);
  { const paint = std("bkLidPaint", { color: "#76806e", roughness: 0.55, metalness: 0.25 }); // r4: a painted steel blast lid with a handwheel, never a black box
    const plate = mk(lid, bx(-0.55, 0, 0, 0.55, 0.07, 1.1), paint, "hatch", true); void plate; mk(lid, bx(-0.08, 0.07, 0.85, 0.08, 0.14, 0.95), M.steel(), "hatch");
    for (const [x0, x1, z0, z1] of [[-0.55, 0.55, 0, 0.06], [-0.55, 0.55, 1.04, 1.1], [-0.55, -0.49, 0, 1.1], [0.49, 0.55, 0, 1.1]] as [number, number, number, number][]) mk(lid, bx(x0, 0.07, z0, x1, 0.11, z1), M.steel(), "hatch"); // the rim
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24).rotateX(Math.PI / 2).translate(0, 0.16, 0.55), M.steel()); wheel.name = "hatch"; lid.add(wheel);
    for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.025).rotateY((k * Math.PI) / 3).translate(0, 0.16, 0.55), M.steel()); sp.name = "hatch"; lid.add(sp); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 10).translate(0, 0.12, 0.55), M.steel()); hub.name = "hatch"; lid.add(hub); }
  // ---- the exhaust stub + intake vent on the lawn (dig group: they arrive with the pipes) ----
  // ---------------- the section: the cut face ----------------
  { const s = new THREE.Shape(), pts: [number, number][] = [[-80, -40], [80, -40], [80, 0], [hx1, 0], [hx1, VB.y1], [VB.x1, VB.y1], [VB.x1, VB.y0], [SHAFT.x1, VB.y0], [SHAFT.x1, CH.y1],
      [LAND.x1, CH.y1], [LAND.x1, CH.y0], [CH.x0, CH.y0], [CH.x0, CH.y1], [SHAFT.x0, CH.y1], [SHAFT.x0, VB.y0], [VB.x0, VB.y0], [VB.x0, VB.y1], [hx0, VB.y1], [hx0, 0], [-80, 0]];
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const hole = new THREE.Path(); [[ST.x0, ST.y0], [ST.x1, ST.y0], [ST.x1, ST.y1], [ST.x0, ST.y1]].forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y))); hole.closePath(); s.holes.push(hole);
    const g = new THREE.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 8, (p.getY(i) + 40) / 42);
    const face = new THREE.Mesh(g, soilM()); face.name = "bkCutFace"; face.receiveShadow = true; R.add(face); }
  // the pit floor in front of the cut (seen only when the near earth is hidden and the lens looks down)
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 80).rotateX(-Math.PI / 2).translate(0, -40, 40), flat("bkPitFloor", "#3a2e34")); m.name = "bkPitFloor"; pit.add(m); }
  // ---------------- the Vorbunker (real: a reinforced-concrete room, 3 m roof slab) ----------------
  { const vb = new Batch(), x0 = VB.x0 - 0.5, x1 = VB.x1 + 0.5, zb = VB.z1 - 0.4, zf = 0.012;
    box(vb, M.conc(), x0, VB.y1, zf, hx0, -0.03, zb); box(vb, M.conc(), hx1, VB.y1, zf, x1, -0.03, zb); box(vb, M.conc(), hx0, VB.y1, -1.0, hx1, -0.03, zb); // r4: 3 cm under the lawn (level with it they z-fought: the user's 'super flickerings') // the slab ("ten feet"), the hatch shaft through it
    box(vb, M.conc(), x0, VB.y0, zf, VB.x0, VB.y1, zb); box(vb, M.conc(), VB.x1, VB.y0, zf, x1, VB.y1, zb); box(vb, M.conc(), VB.x0, VB.y0, VB.z1, VB.x1, VB.y1, zb); // walls
    box(vb, M.conc(), x0, VB.y0 - 0.4, zf, SHAFT.x0, VB.y0, zb); box(vb, M.conc(), SHAFT.x1, VB.y0 - 0.4, zf, x1, VB.y0, zb); box(vb, M.conc(), SHAFT.x0, VB.y0 - 0.4, SHAFT.z1, SHAFT.x1, VB.y0, zb); // floor (the shaft cap is posed)
    box(vb, M.concDark(), VB.x0, VB.y0, VB.z1 + 0.02, VB.x1, VB.y0 + 1.1, VB.z1); // the painted dado on the back wall
    vb.build(slabGroup, false); }
  // rebar ends in the slab section (the "ten feet" of concrete read in the cut)
  { const dots = sm("bkRebar", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: ctx2tex(canvas(512, 256, (g, r) => {
      g.clearRect(0, 0, 512, 256); for (let y = 24; y < 256; y += 40) for (let x = 12 + (y % 80 ? 18 : 0); x < 512; x += 36) { g.fillStyle = "#4a3a34"; g.beginPath(); g.arc(x + r() * 3, y + r() * 3, 5, 0, 7); g.fill(); g.fillStyle = "rgba(160,90,60,0.6)"; g.beginPath(); g.arc(x + 2, y + 6, 6, 0, 3.2); g.fill(); } })) }));
    for (const [a, c] of [[VB.x0 - 0.5, hx0], [hx1, VB.x1 + 0.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(c - a, 3).translate((a + c) / 2, -1.5, 0.016), dots); m.name = "bkRebarDecal"; slabGroup.add(m); } }
  // the room: a table, a chair, a lamp on its flex, a map pinned up, the shovel (set.ts)
  { const fb = new Batch(), [tx, tz] = [-2.1, -2.1], y = VB.y0;
    box(fb, M.wood(), tx - 0.7, y + 0.71, tz - 0.4, tx + 0.7, y + 0.75, tz + 0.4); for (const sx of [-0.62, 0.62]) for (const sz of [-0.32, 0.32]) box(fb, M.wood(), tx + sx - 0.03, y, tz + sz - 0.03, tx + sx + 0.03, y + 0.71, tz + sz + 0.03);
    const tg2 = new THREE.Group(); tg2.name = "vtable"; slabGroup.add(tg2); fb.build(tg2); tg2.children.forEach((c) => (c.name = "vtable"));
    const cb = new Batch(); box(cb, M.wood(), -2.7, y + 0.44, -1.35, -2.3, y + 0.48, -0.95); box(cb, M.wood(), -2.7, y + 0.48, -1.35, -2.66, y + 0.95, -0.95); for (const [a, c] of [[-2.68, -1.33], [-2.32, -1.33], [-2.68, -0.97], [-2.32, -0.97]]) box(cb, M.wood(), a - 0.02, y, c - 0.02, a + 0.02, y + 0.44, c + 0.02); cb.build(slabGroup);
    const map = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), sm("bkMap", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(512, 384, (g, r) => { g.fillStyle = "#e8dcbc"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#5a4a3a"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 364); g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(r() * 512, r() * 384); g.lineTo(r() * 512, r() * 384); g.stroke(); } g.fillStyle = "#b8322a"; g.beginPath(); g.arc(256, 192, 12, 0, 7); g.fill(); })) })));
    map.position.set(-1.0, VB.y0 + 1.7, VB.z1 + 0.01); slabGroup.add(map); }
  const vbLamp = new THREE.Group(); vbLamp.position.set(-0.6, VB.y1, -1.4); slabGroup.add(vbLamp);
  { const flex = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 4).translate(0, -0.35, 0), M.black()); vbLamp.add(flex);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 16, 1, true).translate(0, -0.76, 0), std("bkShade", { color: "#2e4a3a", side: THREE.DoubleSide, roughness: 0.6 })); shade.name = "bkShade"; vbLamp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8).translate(0, -0.84, 0), glow("bkBulb", "#ffe2a0", 2.2)); bulb.name = "bkBulbGlow"; vbLamp.add(bulb); }
  // ---------------- his shaft: 1 m segments (earth walls, timber shoring, the ladder), shown down to the dig depth ----------------
  const shaftSegs: THREE.Group[] = [];
  for (let k = 0; k < Math.ceil(SHAFT.top - SHAFT.bot); k++) {
    const y1 = SHAFT.top - k, y0 = Math.max(SHAFT.bot, y1 - 1), g = new THREE.Group(), sb = new Batch(); g.name = "bkDeepShaft"; // PLAN row 16 name (its meshes are named without "shaft": the bugcheck skips light-shaft names)
    box(sb, M.earth(), SHAFT.x0 - 0.3, y0, SHAFT.z1, SHAFT.x1 + 0.3, y1, SHAFT.z1 - 0.3); if (y0 < SHAFT.bot + 2.1) { box(sb, M.earth(), SHAFT.x0 - 0.3, y0, 0.006, SHAFT.x0, y1, -0.3); box(sb, M.earth(), SHAFT.x0 - 0.3, y0, -1.55, SHAFT.x0, y1, SHAFT.z1); } // fix r1: the chamber doorway (z -1.5..-0.35) opens through the shaft's west wall at the foot (he walked through it, f1301)
    else box(sb, M.earth(), SHAFT.x0 - 0.3, y0, 0.006, SHAFT.x0, y1, SHAFT.z1); box(sb, M.earth(), SHAFT.x1, y0, 0.006, SHAFT.x1 + 0.3, y1, SHAFT.z1);
    if (k % 2 === 0) { box(sb, M.timber(), SHAFT.x0, y1 - 0.25, SHAFT.z1, SHAFT.x1, y1 - 0.05, SHAFT.z1 + 0.12); for (const x of [SHAFT.x0, SHAFT.x1 - 0.12]) if (x !== SHAFT.x0 || y0 >= SHAFT.bot + 2.1) box(sb, M.timber(), x, y1 - 0.25, 0.006, x + 0.12, y1 - 0.05, SHAFT.z1); }
    for (const x of [SHAFT.x0 + 0.05, SHAFT.x1 - 0.17]) box(sb, M.timber(), x, y0, SHAFT.z1 + 0.01, x + 0.12, y1, SHAFT.z1 + 0.13); // corner posts
    for (const x of [2.35, 2.85]) box(sb, M.wood(), x - 0.03, y0, -2.13, x + 0.03, y1, -2.07); for (let y = y0 + 0.15; y < y1; y += 0.3) box(sb, M.wood(), 2.35, y - 0.02, -2.12, 2.85, y + 0.02, -2.08);
    sb.build(g, false); g.children.forEach((c) => (c.name = k % 3 === 0 ? "bkDeepRung" : "bkDeepWall")); dig.add(g); shaftSegs.push(g);
  }
  // the floor of the shaft as it is dug (posed to the dig depth), the cap of Vorbunker floor over it before the dig
  const digFloor = mk(dig, bx(SHAFT.x0, -0.3, SHAFT.z1, SHAFT.x1, 0, 0.006), M.earth(), "bkDigFloor");
  const shaftCap = mk(slabGroup, bx(SHAFT.x0, VB.y0 - 0.4, SHAFT.z1, SHAFT.x1, VB.y0, 0.012), M.conc(), "bkShaftCap");
  // ---------------- the landing + the chamber at its foot (dug earth, timber posts + ceiling boards, bulbs on a wire) ----------------
  const bulbs: THREE.Object3D[] = [], chamberG = new THREE.Group(); chamberG.name = "bkChamberShell"; dig.add(chamberG);
  const holeCover = new THREE.Group(); holeCover.name = "bkChamberShell"; chamberG.add(holeCover);
  { const cb = new Batch(), y0 = CH.y0, y1 = CH.y1;
    box(cb, M.earth(), CH.x0 - 0.3, y0 - 0.3, 0.006, LAND.x1 + 0.3, y0, CH.z1 - 0.3); // floor
    box(cb, M.earth(), CH.x0 - 0.3, y0, CH.z1, CH.x1, y1, CH.z1 - 0.3); box(cb, M.earth(), CH.x0 - 0.3, y0, 0.006, CH.x0, y1, CH.z1); // chamber back + left end
    box(cb, M.earth(), LAND.x0, y0, LAND.z1, LAND.x1, y1, LAND.z1 - 0.3); box(cb, M.earth(), LAND.x1, y0, 0.006, LAND.x1 + 0.3, y1, LAND.z1); // landing back + right end
    // section 1002-1419: the hatch column's hole in his ceiling (rows 22-23 rise up through it); `hc` = its cover, shown in every other take
    const HX0 = -1.9, HX1 = -1.1, HZ0 = -1.0, HZ1 = -0.2, hc = new Batch();
    box(cb, M.earth(), CH.x0 - 0.3, y1, 0.006, HX0, y1 + 0.4, CH.z1 - 0.3); box(cb, M.earth(), HX1, y1, 0.006, SHAFT.x0, y1 + 0.4, CH.z1 - 0.3);
    box(cb, M.earth(), HX0, y1, 0.006, HX1, y1 + 0.4, HZ1); box(cb, M.earth(), HX0, y1, HZ0, HX1, y1 + 0.4, CH.z1 - 0.3); box(hc, M.earth(), HX0, y1, HZ1, HX1, y1 + 0.4, HZ0);
    box(cb, M.earth(), SHAFT.x1, y1, 0.006, LAND.x1 + 0.3, y1 + 0.4, LAND.z1 - 0.3); box(cb, M.earth(), SHAFT.x0, y1, SHAFT.z1, SHAFT.x1, y1 + 0.4, LAND.z1 - 0.3); // the earth over it (the shaft opens into the landing)
    for (let x = CH.x0 + 0.2; x < CH.x1 - 0.1; x += 0.45) { if (x + 0.42 <= HX0 || x >= HX1) { box(cb, M.plank(), x, y1 - 0.06, CH.z1, x + 0.42, y1, 0.006); continue; } // ceiling boards
      box(cb, M.plank(), x, y1 - 0.06, CH.z1, x + 0.42, y1, HZ0); box(cb, M.plank(), x, y1 - 0.06, HZ1, x + 0.42, y1, 0.006); box(hc, M.plank(), x, y1 - 0.06, HZ0, x + 0.42, y1, HZ1); }
    for (const z of [-2.0, -3.3]) box(cb, M.timber(), CH.x0, y1 - 0.24, z - 0.1, CH.x1, y1 - 0.06, z + 0.1); // joists
    box(cb, M.timber(), CH.x0, y1 - 0.24, -0.7, HX0, y1 - 0.06, -0.5); box(cb, M.timber(), HX1, y1 - 0.24, -0.7, CH.x1, y1 - 0.06, -0.5); box(hc, M.timber(), HX0, y1 - 0.24, -0.7, HX1, y1 - 0.06, -0.5);
    cb.build(chamberG, false); hc.build(holeCover, false); }
  { const pb = new Batch(); for (const x of [-7.25, -4.55]) box(pb, M.timber(), x - 0.1, CH.y0, -3.48, x + 0.1, CH.y1 - 0.06, -3.28);
    const pg = new THREE.Group(); pg.name = "posts"; dig.add(pg); pb.build(pg); pg.children.forEach((c) => (c.name = "posts")); }
  for (const [x, z] of [[-7.0, -1.6], [-4.2, -1.6], [-1.3, -1.6], [2.2, -1.4]] as [number, number][]) { const L = new THREE.Group(); L.position.set(x, CH.y1, z); dig.add(L); bulbs.push(L);
    L.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 4).translate(0, -0.25, 0), M.black())); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8).translate(0, -0.55, 0), glow("bkBulb", "#ffe2a0", 2.2)); bl.name = "bkBulbGlow"; L.add(bl); }
  // the partition (concrete) with the doorway for the airtight steel door
  const partition = new THREE.Group(); partition.name = "partition"; dig.add(partition);
  mk(partition, bx(CH.x1, CH.y0, 0.01, LAND.x0, CH.y1, DOOR.z0), M.conc(), "partition"); mk(partition, bx(CH.x1, CH.y0, DOOR.z1, LAND.x0, CH.y1, CH.z1), M.conc(), "partition");
  mk(partition, bx(CH.x1, CH.y0 + 2.0, DOOR.z0, LAND.x0, CH.y1, DOOR.z1), M.conc(), "partition");
  // the exhaust stub + intake vent on the lawn
  { const sb = new Batch(); rod(sb, M.black(), [STUB[0], -0.2, STUB[2]], [STUB[0], 0.6, STUB[2]], 0.07, 12); rod(sb, M.black(), [STUB[0], 0.6, STUB[2]], [STUB[0] + 0.3, 0.75, STUB[2]], 0.07, 12);
    rod(sb, M.steel(), [VENT[0], -0.2, VENT[2]], [VENT[0], 0.55, VENT[2]], 0.09, 12); put(sb, new THREE.ConeGeometry(0.28, 0.18, 16).translate(VENT[0], 0.66, VENT[2]), M.steel());
    const sg = new THREE.Group(); sg.name = "bkPipesTop"; dig.add(sg); sb.build(sg); }
  // the dig-state panels in the cut plane: the undug shaft below the dig depth, the landing + chamber before they are dug, the
  // 1944 study's earth in the story state
  const shaftFill = panel(SHAFT.x0, SHAFT.x1, SHAFT.bot, SHAFT.top); R.add(shaftFill);
  const landFill = panel(SHAFT.x1, LAND.x1, CH.y0, CH.y1); R.add(landFill);
  const chamberFill = panel(CH.x0, SHAFT.x0, CH.y0, CH.y1); R.add(chamberFill);
  const studyFill = panel(ST.x0, ST.x1, ST.y0, ST.y1); R.add(studyFill);
  // ---------------- 1944: the real second bunker (Fuehrerbunker) study, 8.5 m under the same garden; its exit blockhouse + cone tower ----------------
  { const sb = new Batch(), y0 = ST.y0, y1 = ST.y1;
    box(sb, M.conc(), ST.x0 - 0.5, y0 - 0.5, 0.012, ST.x1 + 0.5, y0, ST.z1 - 0.5); box(sb, M.conc(), ST.x0 - 0.5, y1, 0.012, ST.x1 + 0.5, y1 + 3.2, ST.z1 - 0.5); // floor + the 3 m roof
    box(sb, M.conc(), ST.x0 - 0.5, y0, 0.012, ST.x0, y1, ST.z1 - 0.5); box(sb, M.conc(), ST.x1, y0, 0.012, ST.x1 + 0.5, y1, ST.z1 - 0.5); box(sb, paintM("bkStudyWall", concreteHD("bkStudyHD", "#cdbfa4", 1024), 4), ST.x0, y0, ST.z1, ST.x1, y1, ST.z1 - 0.5);
    box(sb, M.wood(), ST.x0, y0, ST.z1 + 0.02, ST.x1, y0 + 0.9, ST.z1); // wood panelling
    put(sb, new THREE.PlaneGeometry(ST.x1 - ST.x0, 3.6).rotateX(-Math.PI / 2).translate((ST.x0 + ST.x1) / 2, y0 + 0.01, -1.8), lam2("bkRug"));
    sb.build(y1944, false);
    // section 1420-1899 (row 39): the exit blockhouse + the cone tower as their own group (they rise on "same backyard"); simple stand-ins
    const xb = new Batch(); box(xb, M.conc(), BLOCKHOUSE[0] - 2, 0, BLOCKHOUSE[2] - 1.6, BLOCKHOUSE[0] + 2, 3, BLOCKHOUSE[2] + 1.6); box(xb, M.room(), BLOCKHOUSE[0] - 0.5, 0, BLOCKHOUSE[2] + 1.6, BLOCKHOUSE[0] + 0.5, 2, BLOCKHOUSE[2] + 1.62);
    put(xb, new THREE.CylinderGeometry(0.45, 1.2, 4.6, 20).translate(CONE[0], 2.3, CONE[2]), M.conc()); put(xb, new THREE.ConeGeometry(0.7, 1.2, 20).translate(CONE[0], 5.2, CONE[2]), M.conc());
    exitG.name = "bk1944"; y1944.add(exitG); xb.build(exitG, false);
    const sofa = new THREE.Group(); sofa.name = "sofa"; y1944.add(sofa); const sf = new Batch(), sx = -7.6, sz = -3.1, lth = std("bkSofaLeather", { color: "#5a3a2a", roughness: 0.55 });
    put(sf, new THREE.BoxGeometry(2.0, 0.42, 0.9).translate(sx, y0 + 0.21, sz), lth); put(sf, new THREE.BoxGeometry(2.0, 0.5, 0.2).translate(sx, y0 + 0.6, sz - 0.35), lth);
    for (const s of [-1, 1]) put(sf, new THREE.BoxGeometry(0.18, 0.62, 0.9).translate(sx + s * 0.91, y0 + 0.31, sz), lth); sf.build(sofa); sofa.children.forEach((c) => (c.name = "sofa"));
    const desk = new THREE.Group(); desk.name = "desk"; y1944.add(desk); const db = new Batch(), dx = -6.0, dz = -1.6;
    box(db, M.wood(), dx - 0.75, y0 + 0.74, dz - 0.4, dx + 0.75, y0 + 0.78, dz + 0.4); for (const s of [-1, 1]) box(db, M.wood(), dx + s * 0.55 - 0.18, y0, dz - 0.38, dx + s * 0.55 + 0.18, y0 + 0.74, dz + 0.38); db.build(desk); desk.children.forEach((c) => (c.name = "desk"));
    const port = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), sm("bkPortrait", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 320, (g) => {
      g.fillStyle = "#c8a040"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#2a2018"; g.fillRect(16, 16, 224, 288); const gr = g.createRadialGradient(128, 130, 10, 128, 150, 150); gr.addColorStop(0, "#6a5040"); gr.addColorStop(1, "#1e1612"); g.fillStyle = gr; g.fillRect(20, 20, 216, 280);
      g.fillStyle = "#d8b89a"; g.beginPath(); g.ellipse(128, 120, 34, 44, 0, 0, 7); g.fill(); g.fillStyle = "#e8e4dc"; g.beginPath(); g.ellipse(128, 76, 40, 22, 0, 0, 7); g.fill(); g.fillStyle = "#2a3a5a"; g.fillRect(70, 170, 116, 130); })) })));
    port.position.set(-7.6, y0 + 1.75, ST.z1 + 0.02); y1944.add(port); // Frederick the Great (Graff), the portrait over his sofa
  }
  const studyLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), glow("bkStudyLamp", "#ffd890", 2.0)); studyLamp.position.set(-8.9, ST.y0 + 1.5, -3.1); y1944.add(studyLamp);
  { const lb = new Batch(); rod(lb, M.black(), [-8.9, ST.y0, -3.1], [-8.9, ST.y0 + 1.42, -3.1], 0.02, 6); put(lb, new THREE.CylinderGeometry(0.12, 0.25, 0.3, 16, 1, true).translate(-8.9, ST.y0 + 1.55, -3.1), std("bkLampShade", { color: "#e8d8b0", side: THREE.DoubleSide })); lb.build(y1944); }
  // ---------------- v2: the turf edge along the top of the cut, the rooms drawn as clean slices (dark edge lines) ----------------
  { const tf = new Batch(), turf = paintM("bkTurfEdge", grassHD(), 1.2, "#8ab868");
    box(tf, turf, -80, -0.22, -0.05, hx0, 0.05, 0.03); box(tf, turf, hx1, -0.22, -0.05, 80, 0.05, 0.03);
    for (let x = -79.6; x < 80; x += 0.5) if (x < hx0 - 0.2 || x > hx1 + 0.2) put(tf, new THREE.ConeGeometry(0.06, 0.16 + 0.08 * Math.abs(Math.sin(x * 7.3)), 4).translate(x, 0.1, 0.0), turf);
    tf.build(R, false); }
  const edgeM = flat("bkEdgeLine", "#1e1418"), edge = (bb: Batch, x0: number, y0: number, x1: number, y1: number, t = 0.09) => {
    box(bb, edgeM, x0 - t, y0 - t, 0.02, x1 + t, y0, 0.05); box(bb, edgeM, x0 - t, y1, 0.02, x1 + t, y1 + t, 0.05);
    box(bb, edgeM, x0 - t, y0, 0.02, x0, y1, 0.05); box(bb, edgeM, x1, y0, 0.02, x1 + t, y1, 0.05); };
  { const eb = new Batch(); edge(eb, VB.x0, VB.y0, VB.x1, VB.y1); eb.build(slabGroup, false); }
  const chamberEdge = new THREE.Group(); chamberEdge.name = "bkChamberEdge"; dig.add(chamberEdge);
  { const eb = new Batch(); edge(eb, CH.x0, CH.y0, SHAFT.x0 - 0.0, CH.y1); edge(eb, SHAFT.x1, CH.y0, LAND.x1, CH.y1); eb.build(chamberEdge, false); }
  const studyEdge = new THREE.Group(); y1944.add(studyEdge); { const eb = new Batch(); edge(eb, ST.x0, ST.y0, ST.x1, ST.y1); eb.build(studyEdge, false); }
  // ---------------- v2: the city skyline right behind the garden wall (5-7 storey blocks of the government quarter, roofs,
  // chimneys), tall enough to read in the master's sky band; fire + smoke posed by set.ts (rows 13-18) ----------------
  const skyline = new THREE.Group(); skyline.name = "bkSkyline"; R.add(skyline);
  const flames: THREE.Mesh[] = [], wins: THREE.Mesh[] = [], smokes: THREE.Mesh[] = [];
  { const sb = new Batch(), cols = ["#cdbfa6", "#b8a890", "#d6c8b0", "#a89a88", "#c4b49c"];
    const winM = flat("bkSkyWin", "#2a2430"), fireWinM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.3, 0.4), toneMapped: false });
    const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 1.5, 0.5), toneMapped: false, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
    const smokeM = new THREE.MeshBasicMaterial({ color: "#3a3236", transparent: true, opacity: 0.8, depthWrite: false });
    let x = -60, k = 0;
    while (x < 60) { const w = 12 + (k % 3) * 4, h = 10 + ((k * 7) % 4) * 2, z0 = -40 - (k % 2) * 4, d = 12, col = cols[k % cols.length];
      box(sb, paintM("bkSkyStucco" + (k % cols.length), stuccoTex(col, "bkSky" + (k % cols.length)).t, 3), x, 0, z0 - d, x + w - 0.4, h, z0);
      put(sb, new THREE.BoxGeometry(w - 0.2, 0.25, d * 0.62).rotateX(0.6).translate(x + w / 2 - 0.2, h + 1.6, z0 - d * 0.25), M.roof());
      put(sb, new THREE.BoxGeometry(w - 0.2, 0.25, d * 0.62).rotateX(-0.6).translate(x + w / 2 - 0.2, h + 1.6, z0 - d * 0.75), M.roof());
      for (let fy = 3; fy < h - 1; fy += 3.3) for (let wx = x + 1.2; wx < x + w - 1.5; wx += 2.4) {
        box(sb, winM, wx, fy, z0, wx + 1.1, fy + 1.7, z0 + 0.05);
        if ((wx * 3 + fy * 7 + k) % 5 < 1.2) { const fw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7).translate(wx + 0.55, fy + 0.85, z0 + 0.07), fireWinM); fw.name = "bkFireWin"; fw.userData.x = wx; skyline.add(fw); wins.push(fw); } }
      for (let i = 0; i < 3; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(1.4 + i * 0.3, 5 + 2 * ((k + i) % 3), 7, 1, true).translate(0, 2.5, 0), flameM); fl.position.set(x + (i + 0.5) * w / 3, h + 1.2, z0 - d / 2); fl.name = "bkFlameGlow"; skyline.add(fl); flames.push(fl); }
      for (let i = 0; i < 4; i++) { const sm2 = new THREE.Mesh(new THREE.SphereGeometry(3 + i, 10, 8), smokeM); sm2.position.set(x + w / 2, h + 6 + i * 6, z0 - d / 2 - i); sm2.name = "bkSmokeBall"; skyline.add(sm2); smokes.push(sm2); }
      x += w; k++; }
    sb.build(skyline, false); }
  // ---------------- v3: the rooms as CLOSED 3D rooms for the acting shots: each room's open face carried 4-5.5 m toward the lens
  // (floor, ceiling, side walls, a front wall behind the lens), shown only in the 3D shots, hidden in the cutaway shots ----------------
  const ext = (name: string, x0: number, x1: number, y0: number, y1: number, depth: number, wallM: THREE.Material, floorM: THREE.Material) => {
    const eg = new THREE.Group(); eg.name = name; R.add(eg); const xb = new Batch();
    box(xb, floorM, x0 - 0.3, y0 - 0.3, -0.02, x1 + 0.3, y0, depth); box(xb, wallM, x0 - 0.3, y1, -0.02, x1 + 0.3, y1 + 0.3, depth);
    box(xb, wallM, x0 - 0.3, y0, -0.02, x0, y1, depth); box(xb, wallM, x1, y0, -0.02, x1 + 0.3, y1, depth); box(xb, wallM, x0 - 0.3, y0, depth, x1 + 0.3, y1, depth + 0.3);
    xb.build(eg, false); return eg; };
  const vbExt = ext("bkVBExt", VB.x0, VB.x1, VB.y0, VB.y1, 4.2, M.conc(), M.conc());
  const chExt = ext("bkCHExt", CH.x0, LAND.x1, CH.y0, CH.y1, 5.5, M.earth(), M.earth());
  { const pb = new Batch(); for (let x = CH.x0 + 0.2; x < LAND.x1; x += 0.45) box(pb, M.plank(), x, CH.y1 - 0.06, -0.02, x + 0.42, CH.y1, 5.5); pb.build(chExt, false); }
  const stExt = ext("bkSTExt", ST.x0, ST.x1, ST.y0, ST.y1, 4.5, paintM("bkStudyWall2", concreteHD("bkStudyHD2", "#cdbfa4", 1024), 4), M.wood()); y1944.add(stExt);
  // ---------------- v3: a flowerbed + a garden bench by the hatch (the fallout coats them, shot 16) ----------------
  // (r2: both moved into shot 16's frame from its lens on the lawn: the bed in front of the hatch, the bench just behind it)
  { const fb = new Batch(), gb = new Batch(); box(fb, M.earth(), FBED.x0, 0, FBED.z0, FBED.x1, 0.18, FBED.z1); for (let i = 0; i < 8; i++) { const x = FBED.x0 + 0.1 + (i % 4) * 0.165, z = FBED.z0 + 0.09 + Math.floor(i / 4) * 0.13;
      put(fb, new THREE.SphereGeometry(0.1, 8, 6).translate(x, 0.32, z), std("bkFlower" + (i % 3), { color: ["#c8323a", "#e8c84a", "#e8e4f0"][i % 3], roughness: 0.8 })); put(fb, new THREE.SphereGeometry(0.09, 7, 5).scale(1.4, 0.6, 1.2).translate(x + 0.06, 0.22, z + 0.04), std("bkLeaf", { color: "#3e6a2e", roughness: 0.8 })); put(fb, new THREE.CylinderGeometry(0.015, 0.015, 0.16, 4).translate(x, 0.22, z), std("bkStem", { color: "#3a6a2a" })); }
    const n0 = near.children.length; fb.build(near);
    const [b0, b1, bz0, bz1] = [BENCH.x0, BENCH.x1, BENCH.z0, BENCH.z1];
    box(gb, MAT.darkWood(), b0, 0.42, bz0, b1, 0.47, bz1); box(gb, MAT.darkWood(), b0, 0.47, bz1 - 0.05, b1, 0.9, bz1); for (const x of [b0 + 0.1, b1 - 0.1]) box(gb, MAT.black(), x - 0.03, 0, bz0, x + 0.03, 0.42, bz1);
    gb.build(near); near.children.forEach((c, i) => { if (i >= n0) c.userData.bench = true; }); } // section 1420-1899: rows 34-36 hide the bed + bench (they cluttered the ground lens)
  // ---------------- v3: green fallout coating everything (shots 16-17 on, the lawn stays green): flakes on the lawn, the hatch, the
  // bench, the flowerbed, in the tree crowns; a green dusting over the garden; flakes on the war room roof ----------------
  const fallG = new THREE.Group(); fallG.name = "bkFalloutCoat"; R.add(fallG);
  const flakeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.3, 0.45), toneMapped: false });
  const flakeGeo = new THREE.CircleGeometry(0.06, 6).rotateX(-Math.PI / 2), FN = 9000, flakes = new THREE.InstancedMesh(flakeGeo, flakeM, FN); flakes.name = "bkFlakeGlow";
  { let sd = 3; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }; const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const TR = [[-18, -16], [-12, -20.5], [-3, -21.5], [7, -21], [15, -18.5], [21, -12], [-20, -7], [21, -3], [-14, -12], [12, -13]];
    for (let i = 0; i < FN; i++) { let x = -22 + 44 * rnd(), z = -22 + 30 * rnd(), y = 0.03;
      if (i < 400) { x = FBED.x0 + (FBED.x1 - FBED.x0) * rnd(); z = FBED.z0 + (FBED.z1 - FBED.z0) * rnd(); y = 0.19; } else if (i < 800) { x = BENCH.x0 + (BENCH.x1 - BENCH.x0) * rnd(); z = BENCH.z0 + (BENCH.z1 - BENCH.z0 - 0.05) * rnd(); y = 0.48; }
      else if (i < 1000) { x = HATCH.x - 0.6 + 1.2 * rnd(); z = HATCH.z - 0.6 + 1.2 * rnd(); y = 0.52; } else if (i < 2600) { const t = TR[i % 10]; x = t[0] + (rnd() - 0.5) * 6; z = t[1] + (rnd() - 0.5) * 6; y = 5 + rnd() * 6; }
      else if (i < 3800) { x = WR.x0 + (WR.x1 - WR.x0) * rnd(); z = WR.z0 + (WR.z1 - WR.z0) * rnd(); y = 9.0 + 1.2 * rnd(); }
      if (y < 0.1 && x > WR.x0 - 0.2 && x < WR.x1 + 0.2 && z > WR.z0 - 0.2 && z < WR.z1 + 0.2) y = -50; // not inside the war room
      q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.4, rnd() * 6, (rnd() - 0.5) * 0.4)); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.8 + rnd() * 0.9)); flakes.setMatrixAt(i, m); }
    flakes.instanceMatrix.needsUpdate = true; flakes.computeBoundingSphere(); fallG.add(flakes); }
  const dust = new THREE.Mesh(new THREE.PlaneGeometry(60, 50).rotateX(-Math.PI / 2).translate(0, 0.04, 0), new THREE.MeshBasicMaterial({ color: "#6af04a", transparent: true, opacity: 0.0, depthWrite: false }));
  dust.name = "bkFalloutDustGlow"; fallG.add(dust);
  const pileM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.25, 0.42), toneMapped: false });
  const piles: THREE.Mesh[] = [[(BENCH.x0 + BENCH.x1) / 2, 0.47, (BENCH.z0 + BENCH.z1) / 2 - 0.03, 0.62, 0.15], [HATCH.x, 0.57, HATCH.z, 0.55, 0.55], [(FBED.x0 + FBED.x1) / 2, 0.18, (FBED.z0 + FBED.z1) / 2, 0.36, 0.14], [FBED.x0 + 0.2, 0.38, FBED.z0 + 0.12, 0.12, 0.1], [FBED.x1 - 0.2, 0.38, FBED.z1 - 0.12, 0.12, 0.1], [0.3, 0.0, 0.9, 0.7, 0.5], [-2.6, 0.0, -2.2, 0.9, 0.6], [0.4, 0.0, -3.0, 0.8, 0.5], [(BENCH.x0 + BENCH.x1) / 2, 0.9, BENCH.z1 - 0.025, 0.62, 0.03]].map(([x, y, z, sx, sz]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), pileM); m.position.set(x, y, z); m.userData.s = [sx, sz]; m.name = "bkFalloutPileGlow"; fallG.add(m); return m; });
  // ---------------- v3: shot 2's build: the pit he digs + its dirt heap (before the slab slams on), the slab dropping in ----------------
  const pitG = new THREE.Group(); pitG.name = "bkPit2"; R.add(pitG);
  { const pg = new Batch(); put(pg, new THREE.CircleGeometry(1.1, 20).rotateX(-Math.PI / 2).translate(HATCH.x, 0.02, HATCH.z - 0.3), flat("bkPitHole", "#2a1e1a")); pg.add(lump(77, 1.0, 0.7, 0.9, 1, 0.35).translate(HATCH.x - 0.1, 0, HATCH.z + 1.1), M.earth()); /* r3: the heap south of the pit, behind it from the doorway-side lens (never in front of him) */ pg.build(pitG, false); }
  const slabDrop = new THREE.Mesh(wuv(new THREE.BoxGeometry(2.4, 0.35, 2.4)), M.conc()); slabDrop.name = "bkSlabDrop"; // r3: a big slab that reads as concrete slabDrop.castShadow = true; R.add(slabDrop);
  // ---------------- build ----------------
  b.build(R, false); nb.build(near, false); tb.build(trees); ntb.build(near);
  // row 13: a lime south of the lawn, low-left in the ground lens's look up at the New Chancellery (shown in row 13 only)
  const treeS = new THREE.Group(); treeS.name = "bkTrees"; trees.add(treeS); { const sb2 = new Batch(); T(sb2, -2.4, 17.5, 11, 4); sb2.build(treeS); }
  return { near, pit, lid, trees, dig, shaftSegs, shaftFill, landFill, chamberFill, studyFill, shaftCap, digFloor, partition, y1944, bulbs, vbLamp, studyLamp, chamberEdge, newChanc, piles, vbExt, chExt, stExt, fallG, flakes, dust, pitG, slabDrop, skyline, flames, wins, smokes, slabGroup, treeS, chamberG, holeCover, exitG };
};
const lam2 = (key: string) => sm(key, () => new THREE.MeshLambertMaterial({ color: "#7a2a26", map: ctx2tex(canvas(256, 256, (g, r) => {
  g.fillStyle = "#8a2e28"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#d8a446"; g.lineWidth = 8; g.strokeRect(12, 12, 232, 232); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 3, 3); } })) }));
export const V3of = (v: V3) => new THREE.Vector3(...v);
