// A. Yugoslavia: the village street (SETS.md 1-2). Niko's family house and the uncle's house side by side on a dirt
// lane (whitewashed stone, red tile roofs, shutters), a well, plum trees, hay, woodpiles, fences.
// No power lines anywhere (no electricity until he's twelve). Lane runs along x; the two houses face +z from z = -5.
import * as THREE from "three";
import { Batch } from "../../../engine_bornlore/build";
import { refTree, groundCover } from "../../../engine_bornlore/trees3d";
import { T, C, G, box, put, at, ground, terrain, villageHouse, plankFence, well, haystack, woodpile, stars, lamp, rng, lump, MAT } from "./nkit";
import type { SetDef } from "./types";

const buildVillage = (R: THREE.Group, night: boolean) => {
  const b = new Batch(), r = rng(11);
  // the lane (raked dirt, two cart ruts) and grass verges; hills beyond
  ground(b, T("dirt", 3, "#c9a882"), -40, -3, 40, 3.2);
  for (const z of [-1.1, 1.1]) put(b, new THREE.PlaneGeometry(80, 0.35).rotateX(-Math.PI / 2).translate(0, 0.004, z), T("dirt", 2, "#a88a68"));
  ground(b, G("#f2f4e0", 4.5), -60, -40, 60, -3); ground(b, G("#f2f4e0", 4.5), -60, 3.2, 60, 40);
  terrain(b, G("#dce8c8", 9), -160, -200, 160, -40, 9, 4, (_x, z) => Math.min(1, (-40 - z) / 40));
  terrain(b, G("#dce8c8", 9), -160, 40, 160, 200, 7, 5, (_x, z) => Math.min(1, (z - 40) / 40));
  // Niko's house (left) and the uncle's (right), side by side, a low wall + gate between
  villageHouse(R, b, -5.5, -5, 0, 7.4, 6.2, 3.1, { shutter: "#5a7a6a", door: "#6a4a32", lit: night, seed: 1 });
  villageHouse(R, b, 5.5, -5.5, 0, 7.8, 6.6, 3.3, { shutter: "#7a5a3a", door: "#5a3a2a", wall: "#efe4d2", seed: 2 });
  for (const xx of [-0.6, 0.6]) box(b, T("rock3", 1.2, "#cfc2ae"), xx - 0.25, 0, -5.2, xx + 0.25, 1.4, -4.7);
  plankFence(b, [-9.6, -4.6], [-1.0, -4.6], 1.0, "#8a6a4a", 1); plankFence(b, [1.0, -4.6], [9.6, -4.6], 1.0, "#7a5a3e", 2);
  // yards: woodpiles, a bench, the well, hay
  woodpile(b, -9.2, -6, Math.PI / 2, 1.8, 1.0, 3); woodpile(b, 9.6, -7, Math.PI / 2, 2.2, 1.1, 4);
  well(b, -6.5, 6.4); haystack(b, 17, 8, 1, 2); haystack(b, 20, 10.5, 0.85, 3); haystack(b, -15, 9, 0.9, 4);
  box(b, MAT.darkWood(), -3.2, 0.42, -4.1, -1.6, 0.48, -3.8); for (const xx of [-3.1, -1.7]) box(b, MAT.darkWood(), xx - 0.04, 0, -4.05, xx + 0.04, 0.42, -3.85);
  // across the lane: an orchard fence, plum trees, a vegetable patch, a cart
  plankFence(b, [-14, 4.2], [-2, 4.2], 1.1, "#9a7a56", 5); plankFence(b, [5, 4.2], [16, 4.2], 1.1, "#8a6a4a", 6);
  for (let k = 0; k < 7; k++) { const tx = -14 + k * 4.6 + r() * 1.2; if (Math.abs(tx) > 4.5) refTree(b, k % 2 ? "round" : "small", tx, 0, 7.5 + r() * 3, 4 + r() * 1.6, 100 + k); }
  for (let k = 0; k < 4; k++) refTree(b, "oak", -24 + k * 16 + r() * 4, 0, -14 - r() * 6, 8 + r() * 3, 200 + k);
  refTree(b, "oak", 14, 0, -6, 8.5, 301); refTree(b, "bush", -11, 0, -4, 1.6, 302); refTree(b, "bush", 10.5, 0, 5, 1.4, 303);
  for (let row = 0; row < 5; row++) for (let k = 0; k < 9; k++) put(b, lump(row * 9 + k, 0.22, 0.18, 0.22, 1, 0.3), C(k % 3 ? "#5a8a3e" : "#6a9a46"), at(6 + k * 0.9, 0, 11 + row * 0.8));
  for (let row = 0; row < 5; row++) put(b, new THREE.BoxGeometry(8.4, 0.08, 0.4).translate(9.6, 0.04, 11 + row * 0.8), T("dirt", 1, "#8a6a4a"));
  // more houses down the lane (the village goes on)
  ([[-19, -5.5, 0.1], [-30, -6, -0.05], [19, -5, -0.08], [31, -6.5, 0.06], [-24, 6, Math.PI + 0.05], [26, 6.5, Math.PI - 0.1]] as [number, number, number][]).forEach(([x, z, yw], i) =>
    villageHouse(R, b, x, z, yw, 6.4 + r() * 1.5, 5.8, 3.0, { shutter: ["#5a6a8a", "#6a5a3a", "#4a6a5a"][i % 3], wall: ["#f0e6d4", "#ece0c8", "#f4ecdc"][i % 3], lit: night && i % 2 === 0 }));
  // a wooden cart by the hay
  const cm = MAT.wood(); box(b, cm, 13.2, 0.7, 7.6, 15.6, 0.78, 8.8); for (const s of [7.6, 8.8]) box(b, cm, 13.2, 0.78, s - 0.03, 15.6, 1.1, s + 0.03);
  for (const [xx, zz] of [[13.7, 7.5], [13.7, 8.9], [15.1, 7.5], [15.1, 8.9]]) put(b, new THREE.TorusGeometry(0.42, 0.05, 6, 14).translate(0, 0.45, 0), MAT.darkWood(), at(xx, 0, zz));
  groundCover(b, night ? 60 : 140, 9, -30, 30, 3.6, 22, () => 0, (x, z) => z < 11 && Math.abs(x) > 5 && Math.hypot(x + 6.5, z - 6.4) > 1.4 && !(x > 5.5 && x < 16 && z > 7 && z < 15), 0.18);
  b.build(R);
  if (night) { stars(R, 1800, 3); lamp(R, -7.0, 1.7, -4.6, "#ffb460", 1.1, 5, 0.04); }
};

export const VILLAGE: SetDef = {
  key: "village", title: "1. The village street", light: "golden",
  plan: "Late-summer golden afternoon: warm low sun raking down the lane, whitewashed walls cream-gold, violet shade, terracotta roofs, green plum trees. Accent: the two front doors side by side.",
  sun: [-0.62, 0.42, 0.66], vol: 0.006,
  cam: { look: [0, 1.6, -3], r: 13.5, el: 7, az: 8, sweep: 40 }, niko: [-1.3, 0, 0.6], nikoDir: [0.3, 1],
  build: (R) => buildVillage(R, false),
};
export const VILLAGE_NIGHT: SetDef = {
  key: "village_night", title: "2. The village at night (astronaut)", light: "night",
  plan: "Clear night: deep blue moon key, a star field + Milky Way band, no electric light anywhere; the only warm light is one oil lamp in Niko's window. Accent: the stars.",
  sun: [0.5, 0.55, -0.66], tweak: { lit: [0.8, 0.9, 1.5] },
  cam: { look: [-3, 2.8, -3], r: 13, el: 3, az: 6, sweep: 35 }, niko: [-2.5, 0, 1.2], nikoDir: [0, -1],
  build: (R) => buildVillage(R, true),
};
