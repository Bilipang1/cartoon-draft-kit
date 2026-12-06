// SET 6 — the hook's Wehrmacht field camp (user 2026-11-18 on the v1 blockout: "change the location to a different place like
// a military camp"). A woodland camp from 1940-44 photos of German field camps: a gravel parade square, long wooden RAD-type
// barrack huts (plank walls, tar-paper roofs, stove pipes, white window frames), rows of canvas tents, Opel Blitz trucks
// and a halftrack under camo nets, a field kitchen with its boiler steaming, a wooden watchtower, sandbagged MG post, fuel
// drums + jerrycans, a signpost of unit arrows, telegraph poles, pines all round. No flags with insignia.
// Local metres: Hitler at the origin facing +z; the hook's lens lands on his right-front (-x, +z) and looks toward +x / -z,
// so the dressed camp fills that background.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { tent } from "../../engine/dress";
import { pbr, flat, std, put, box, beam, rod, at, pine, sandbagWall, drum, jerry, crate, camoNet, signTex, sm, MAT, telePole, canvas, ctx2tex } from "./wkit";
import { blitz, halftrack, stencil } from "./vehicles";
import type { Solid } from "../../engine/contact";

type V3 = [number, number, number];
const gy = (x: number, z: number) => { const d = Math.hypot(x, z), k = Math.min(1, Math.max(0, (d - 34) / 30)); return k * (0.5 * Math.sin(x * 0.07 + 1) * Math.cos(z * 0.05) + 0.3 * Math.sin(x * 0.13 + z * 0.1)); };

/** a long wooden barrack hut (RAD-type): plank walls on a low brick plinth, white-framed windows, a door with steps,
 *  a tar-paper gable roof with battens, a stove pipe. Long axis along local x. */
const hut = (b: Batch, R: THREE.Object3D, cx: number, cz: number, yaw: number, L = 22, W = 8, H = 3.0) => {
  const M = at(cx, 0, cz, yaw), wall = pbr("rkHutPlank", "ph_raw_plank_wall", 1.4, "#c8a882"), plinth = pbr("rkHutPlinth", "rock_face", 1, "#b8a89a"), tar = pbr("rkTarRoof", "ph_metal_plate", 1.6, "#4a4a50");
  const win = flat("rkHutWin", "#28303a"), frame = flat("rkHutFrame", "#ece6d8"), dk = MAT.darkWood();
  box(b, plinth, -L / 2, 0, -W / 2, L / 2, 0.45, W / 2, M); box(b, wall, -L / 2 + 0.05, 0.45, -W / 2 + 0.05, L / 2 - 0.05, H, W / 2 - 0.05, M);
  for (const s of [-1, 1]) { // the two roof slopes + battens, overhanging the walls
    const g = new THREE.BoxGeometry(L + 0.8, 0.12, W / 2 / Math.cos(0.42) + 0.6).translate(0, 0, s * (W / 4 + 0.15)).rotateX(-s * 0.42).translate(0, H + (W / 4) * Math.tan(0.42) + 0.04, 0);
    put(b, g, tar, M); for (let k = -5; k <= 5; k++) put(b, new THREE.BoxGeometry(0.06, 0.06, W / 2 / Math.cos(0.42) + 0.5).translate(k * (L / 11), 0.09, s * (W / 4 + 0.15)).rotateX(-s * 0.42).translate(0, H + (W / 4) * Math.tan(0.42) + 0.04, 0), dk, M); }
  for (const s of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, (W / 2) * Math.tan(0.42)); tri.closePath();
    put(b, new THREE.ShapeGeometry(tri).rotateY(Math.PI / 2).translate(s * (L / 2 - 0.05), H, 0), wall, M); }
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const x = -L / 2 + 2.4 + k * ((L - 4.8) / 5), z = s * (W / 2 - 0.02);
    box(b, frame, x - 0.62, 1.15, z - 0.04, x + 0.62, 2.35, z + 0.04, M); box(b, win, x - 0.52, 1.25, z - (s > 0 ? -0.02 : 0.06), x + 0.52, 2.25, z + (s > 0 ? 0.06 : -0.02), M);
    box(b, frame, x - 0.04, 1.25, z - 0.07, x + 0.04, 2.25, z + 0.07, M); box(b, frame, x - 0.52, 1.72, z - 0.07, x + 0.52, 1.78, z + 0.07, M); box(b, dk, x - 0.7, 1.08, z - 0.12, x + 0.7, 1.15, z + 0.12, M); }
  box(b, dk, -0.7, 0.45, W / 2 - 0.02, 0.7, 2.4, W / 2 + 0.06, M); box(b, frame, -0.8, 2.4, W / 2 - 0.02, 0.8, 2.52, W / 2 + 0.08, M); // the door + lintel
  for (let k = 0; k < 3; k++) box(b, dk, -0.9, k * 0.15, W / 2 + 0.06 + (2 - k) * 0.28, 0.9, k * 0.15 + 0.15, W / 2 + 0.06 + (3 - k) * 0.28, M); // steps
  { const w = (y: number): V3 => { const v = new THREE.Vector3(L / 2 - 3, y, 0.8).applyMatrix4(M); return [v.x, v.y, v.z]; }; rod(b, MAT.black(), w(H + 1.0), w(H + 2.6), 0.09, 8); } // stove pipe, in the hut's own frame (r1 drew all four at the camp origin: note #235 "floating objects")
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), sm("rkHutSign" + cx, () => new THREE.MeshLambertMaterial({ map: signTex([cx > 0 ? "KOMPANIE 3" : "SCHREIBSTUBE"], "#ece6d8", "#2a2228", 512, 134, "bold 70px Arial") })));
  sign.position.set(0, 2.75, W / 2 + 0.07).applyMatrix4(M); sign.rotation.y = yaw; R.add(sign);
};
/** a wooden watchtower: four splayed posts, cross braces, a plank platform with a rail, a pitched roof, a ladder, a searchlight */
const tower = (b: Batch, x: number, z: number) => {
  const w = pbr("rkTowerWood", "weathered_planks", 1, "#d0b896"), H = 7;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam(b, w, [x + sx * 1.9, 0, z + sz * 1.9], [x + sx * 1.3, H + 2.4, z + sz * 1.3], 0.16, 0.16);
  for (const y of [2.4, 4.8]) for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]] as [number[], number[]][]) { const k = 1.9 - (y / (H + 2.4)) * 0.6; beam(b, w, [x + a[0] * k, y, z + a[1] * k], [x + c[0] * k, y + 2.2, z + c[1] * k], 0.07, 0.07); }
  box(b, w, x - 1.6, H, z - 1.6, x + 1.6, H + 0.12, z + 1.6);
  for (const s of [-1, 1]) { box(b, w, x - 1.6, H + 1.0, z + s * 1.55 - 0.04, x + 1.6, H + 1.08, z + s * 1.55 + 0.04); box(b, w, x + s * 1.55 - 0.04, H + 1.0, z - 1.6, x + s * 1.55 + 0.04, H + 1.08, z + 1.6); }
  for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(3.8, 0.1, 2.3).rotateX(s * 0.5).translate(0, 0, s * 0.95).translate(x, H + 2.95, z), pbr("rkTowerRoof", "roof_tiles", 1.4, "#9a8c86"));
  for (const s of [0, 0.45]) beam(b, w, [x - 1.0 + s, 0, z + 2.6], [x - 1.0 + s, H + 0.1, z + 1.6], 0.06, 0.05);
  for (let y = 0.3; y < H; y += 0.32) { const k = y / H; box(b, w, x - 1.0, y, z + 2.6 - k - 0.03, x - 0.55, y + 0.05, z + 2.6 - k + 0.03); }
  put(b, new THREE.CylinderGeometry(0.28, 0.32, 0.5, 14).rotateZ(Math.PI / 2).translate(x + 1.2, H + 1.45, z + 1.2), MAT.black());
};
/** a field kitchen (Hf. 11 "Gulaschkanone"): a boiler drum on a two-wheel limber, a stove pipe, a lid, a ladle */
const kitchen = (b: Batch, R: THREE.Object3D, x: number, z: number, yaw: number) => {
  const M = at(x, 0, z, yaw), olive = std("rkKitchenOlive", { color: "#5c6644", roughness: 0.65, metalness: 0.3, map: undefined });
  put(b, new THREE.CylinderGeometry(0.55, 0.55, 1.1, 20).translate(0, 1.15, 0), olive, M); put(b, new THREE.CylinderGeometry(0.58, 0.58, 0.08, 20).translate(0, 1.74, 0), MAT.black(), M);
  put(b, new THREE.BoxGeometry(1.5, 0.12, 0.9).translate(0, 0.62, 0), olive, M); rod(b, MAT.black(), [x, 1.7, z], [x, 3.0, z], 0.07, 8);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 20), MAT.rubber()); w.position.set(s * 0.85, 0.48, 0).applyMatrix4(M); w.rotation.y = yaw + Math.PI / 2; R.add(w); }
  beam(b, MAT.darkWood(), [x + 0.7, 0.6, z], [x + 2.6, 0.12, z], 0.07, 0.07);
};

export const buildCamp = (R: THREE.Group) => {
  const b = new Batch(), r = rng(1941);
  // ---- ground: packed mud + needles everywhere, the gravel parade square, ruts
  const mud = pbr("rkCampMud", "gravel_road", 4, "#9c9a94"), gravel = pbr("rkCampGravel", "gravel_road", 2.4, "#b4b4b0"); // v1 hook: the warm mud read flat orange
  { const g = new THREE.PlaneGeometry(700, 700, 90, 90).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i)) - 0.02); put(b, g, mud); }
  put(b, new THREE.PlaneGeometry(38, 38).rotateX(-Math.PI / 2).translate(4, 0.04, -4), gravel);
  const rut = pbr("rkCampRut", "brown_mud_02", 1.6, "#9c8470");
  for (const s of [-0.9, 0.9]) put(b, new THREE.PlaneGeometry(0.45, 60).rotateX(-Math.PI / 2).rotateY(0.25).translate(26 + s, 0.06, 2), rut);
  // ---- the huts (background quadrant +x / -z), the tents, the vehicles
  crate(b, 0.5, 0.0, 0.45, 0, 0.8, 0.44, 0.55); // the plain crate the rocket crate stands on (#261: in front of his mark, he walks up to it)
  hut(b, R, 13, -19, 0); hut(b, R, 17, -33, 0.05); hut(b, R, -11, -21, -0.08, 18); hut(b, R, 34, -12, Math.PI / 2 + 0.04, 20);
  for (let k = 0; k < 6; k++) tent(b, 22 + (k % 3) * 5.4, 0.04, 6 + Math.floor(k / 3) * 7.5, Math.PI + (k % 2) * 0.05, 3.6, 4.6, 2.3, k, false);
  blitz(R, 9, -9.5, 0.6, "cargo"); blitz(R, 25, -24, -1.1, "cargo"); halftrack(R, -18, 16, 2.2);
  camoNet(R, b, 25, -24, 9, 5.4, 3.5, -1.1, 3); camoNet(R, b, -18, 16, 9.5, 6.2, 3.8, 2.2, 4);
  kitchen(b, R, 5, -13, 0.4); tower(b, 30, 1);
  // ---- the MG post, drums, jerrycans, crates, a stacked firewood pile, a washing line, a signpost, telegraph poles
  sandbagWall(b, [[-6, -12], [-4.6, -14.2], [-2.2, -14.6], [-0.8, -12.8]], 0, 4, 61);
  [[16, -8, 0], [16.7, -8.4, 0], [16.2, -7.4, 0], [17.4, -7.8, 1], [6, 8.5, 0], [6.7, 8.2, 0]].forEach(([x, z, lie], i) => R.add(drum(b, x, 0.04, z, i % 3 ? "#5a6038" : "#7a3428", lie, i)));
  for (let i = 0; i < 8; i++) R.add(jerry(b, 11 + (i % 4) * 0.2, 0.04, -6 + Math.floor(i / 4) * 0.4, 0.1 * (i % 2)));
  crate(b, 10.5, 0.04, -12.5, 0.2); crate(b, 10.6, 0.64, -12.4, 0.3, 1.0, 0.5, 0.5); crate(b, 18.5, 0.04, -14, -0.4, 1.4, 0.7, 0.7); crate(b, -4, 0.04, -9, 0.7);
  for (let k = 0; k < 12; k++) { const row = k < 5 ? 0 : k < 9 ? 1 : 2, i = row === 0 ? k : row === 1 ? k - 5 : k - 9; put(b, new THREE.CylinderGeometry(0.15, 0.17, 1.6, 8).rotateX(Math.PI / 2), MAT.darkWood(), at(2 + i * 0.32 + row * 0.16, 0.2 + row * 0.27, -15.5, 0.05)); }
  { const line = flat("rkLine", "#d8d0c0"); rod(b, MAT.darkWood(), [20, 0, -15], [20, 2.2, -15], 0.05, 6); rod(b, MAT.darkWood(), [27, 0, -16], [27, 2.2, -16], 0.05, 6); rod(b, line, [20, 2.1, -15], [27, 2.1, -16], 0.01, 4);
    ["#d8d4c8", "#7a8a68", "#c8c0b0", "#6a7458"].forEach((c, k) => put(b, new THREE.PlaneGeometry(0.55, 0.7).translate(0, -0.35, 0), sm("rkWash" + k, () => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, map: undefined })), at(21 + k * 1.5, 2.1, -15.2 - k * 0.15, -0.14))); }
  { rod(b, MAT.darkWood(), [4.5, 0, 10], [4.5, 2.8, 10], 0.06, 6); /* #262: moved off the chase lens path (at -3, 9 it filled f96) */ ["STAB  →", "← FELDKÜCHE", "MUNITION  →", "← LAZARETT"].forEach((t, k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.24, 0.04), sm("rkArrow" + k, () => new THREE.MeshLambertMaterial({ map: signTex([t], k % 2 ? "#e6dcc4" : "#f0ece0", "#2a2228", 512, 98, "bold 58px Arial") })));
    m.position.set(4.5 + (k % 2 ? -0.5 : 0.5), 2.55 - k * 0.32, 10); m.rotation.y = 0.5 + k * 0.2; R.add(m); }); }
  for (const [x, z] of [[-24, 18], [-8, 30], [10, 38], [30, 40]] as [number, number][]) telePole(b, x, z, 7.5, 0.4);
  // ---- the pines all round the clearing, young pines + bracken at the edge
  const trees: [number, number][] = [];
  for (let i = 0; i < 3000 && trees.length < 170; i++) { const a = r() * Math.PI * 2, d = 44 + r() * 70, x = 4 + Math.cos(a) * d, z = -4 + Math.sin(a) * d; if (trees.some(([u, v]) => Math.hypot(u - x, v - z) < 3.6)) continue; trees.push([x, z]); }
  trees.forEach(([x, z], i) => pine(b, x, z, 17 + r() * 8, 300 + i, gy(x, z), r() * 0.1));
  b.build(R);
  void stencil; void ctx2tex; void canvas;
};
/** the crate of firework rockets beside him (camp-local) and his mark */
export const HITLER_AT: V3 = [0, 0, 0];
export const ROCKET_CRATE: V3 = [0.5, 0.44, 0.45]; // square to his path, wholly behind his card plane (x > 0.1) and ahead of his toes (z > 0.17)
/** the hook's solids for the engine's anti-clip solver (contact.ts fit): the gravel parade square people stand on (its top is
 *  4.5 cm up: feet at y 0 sank into it, note #236) and the two crates in front of him */
export const CAMP_SOLIDS: Solid[] = [
  { kind: "box", c: [4, 0.0225, -4], h: [19, 0.0225, 19], name: "parade square" },
  { kind: "box", c: [0.5, 0.22, 0.45], h: [0.4, 0.22, 0.275], name: "crate" },
  { kind: "box", c: [0.5, 0.65, 0.45], h: [0.35, 0.21, 0.25], name: "rocket crate" },
];
