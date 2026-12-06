// fastshots scene 01, frames 0-59: the worked example of the recipe `underLook` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, underLook } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";

const A = 0, B = 60;
const PLANE: Box = { c: [0, 40, -60], s: [3, 3, 30] }; // the fuselage, its long side along +z (axis 0)
export const scene: Scene<World> = {
  n: 1,
  shots: [{ id: 1, a: A, b: B, light: "day", place: "sky" }],
  cams: { 1: take(underLook(PLANE, 0, A, B)) },
  stage: () => {},
  build: (g) => { g.add(onBox(block("ph_plane", PLANE.s, "#b9c2cc"), PLANE)); g.add(onBox(block("ph_wings", [28, 0.5, 5], "#9aa5b1"), { c: [0, 40, -58], s: [28, 0.5, 5] })); g.add(onBox(block("ph_nose", [3.1, 3.1, 3], "#d0452f"), { c: [0, 40, -46.4], s: [2, 2, 3] })); return {}; },
  keepNear: ["ph_plane", "ph_wings", "ph_nose"],
};
