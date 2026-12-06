// fastshots scene 10, frames 540-599: the worked example of the recipe `keepWhole` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, keepWhole } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";

const A = 540, B = 600;
const R = (f: number) => 1 + 13 * Math.min(1, (f - A) / (B - A)) ** 0.7, ring = (f: number): Box => ({ c: [0, 0.4, 30], s: [2 * R(f), 0.8, 2 * R(f)] });
export const scene: Scene<World, THREE.Mesh> = {
  n: 10,
  shots: [{ id: 10, a: A, b: B, light: "day", place: "plain" }],
  cams: { 10: take(keepWhole(ring, A, B)) },
  stage: () => {},
  build: (g) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 48).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#ffd21f" })); m.name = "ph_ring"; m.position.set(0, 0.4, 30); g.add(m); return m; },
  pose: (m, _id, f) => { m.scale.set(R(f), 4, R(f)); },
  keepNear: ["ph_ring"],
};
