// fastshots scene 09, frames 480-539: the worked example of the recipe `sideSection` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, sideSection } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";

const A = 480, B = 540;
const TOWER: Box = { c: [-30, 12, -20], s: [5, 24, 5] };
export const scene: Scene<World> = {
  n: 9,
  shots: [{ id: 9, a: A, b: B, light: "day", place: "plain" }],
  cams: { 9: take(sideSection(TOWER, A, B)) },
  stage: () => {},
  build: (g) => { g.add(onBox(block("ph_tower", TOWER.s, "#7d6a58"), TOWER)); for (let k = 0; k < 6; k++) g.add(onBox(block("ph_floor", [5.2, 0.3, 5.2], "#f0c23a"), { c: [-30, 2 + k * 4, -20], s: [5.2, 0.3, 5.2] })); return {}; },
  keepNear: ["ph_tower", "ph_floor"],
};
