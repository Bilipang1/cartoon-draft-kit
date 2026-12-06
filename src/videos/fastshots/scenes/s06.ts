// fastshots scene 06, frames 300-359: the worked example of the recipe `floorLens` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, floorLens } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";
import type { V3 } from "../../../engine/math";
const A = 300, B = 360;
const PASS = A + 45, drum = (k: number) => (f: number): V3 => [-11.25 + 0.25 * (f - A) - 2.2 * k, 0.45, 6];
export const scene: Scene<World, THREE.Mesh[]> = {
  n: 6,
  shots: [{ id: 6, a: A, b: B, light: "day", place: "plain" }],
  cams: { 6: take(floorLens(drum(0), [0.9, 0.9, 0.9], A, B, PASS)) },
  stage: () => {},
  build: (g) => [0, 1, 2].map((k) => { const m = block("ph_drum", [0.9, 0.9, 0.9], k ? "#8a3a26" : "#c9502f"); g.add(m); return m; }),
  pose: (m, _id, f) => m.forEach((d, k) => { d.position.set(...drum(k)(f)); d.rotation.z = -(f - A) * 0.5; }),
  keepNear: ["ph_drum"],
};
