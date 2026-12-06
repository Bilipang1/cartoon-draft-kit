// fastshots scene 02, frames 60-119: the worked example of the recipe `followDown` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, followDown } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";
import type { V3 } from "../../../engine/math";
const A = 60, B = 120;
const fall = (f: number): V3 => [20, 40 - 39 * Math.min(1, Math.max(0, (f - A) / (B - A - 4))) ** 1.6, -40];
export const scene: Scene<World, THREE.Mesh> = {
  n: 2,
  shots: [{ id: 2, a: A, b: B, light: "day", place: "sky" }],
  cams: { 2: take(followDown(fall, [0.9, 2.2, 0.9], A, B)) },
  stage: () => {},
  build: (g) => { const m = block("ph_bomb", [0.9, 2.2, 0.9], "#2e3a2a"); g.add(m); return m; },
  pose: (m, _id, f) => { m.position.set(...fall(f)); },
  keepNear: ["ph_bomb"],
};
