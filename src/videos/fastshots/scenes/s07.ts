// fastshots scene 07, frames 360-419: the worked example of the recipe `craneUp` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, craneUp } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";

const A = 360, B = 420;
const HATCH: Box = { c: [30, 0.5, 10], s: [1.6, 1, 1.6] }, CITY: Box = { c: [30, 4, -150], s: [220, 8, 220] };
export const scene: Scene<World> = {
  n: 7,
  shots: [{ id: 7, a: A, b: B, light: "day", place: "city" }],
  cams: { 7: take(craneUp(HATCH, CITY, A, B)) },
  stage: () => {},
  build: (g) => {
    g.add(onBox(block("ph_hatch", HATCH.s, "#55606b"), HATCH));
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const h = 4 + ((i * 7 + j * 13) % 9); g.add(onBox(block("ph_cityblock", [10, h, 10], (i + j) % 2 ? "#a8927a" : "#8f7f96"), { c: [-70 + i * 18, h / 2, -250 + j * 18], s: [10, h, 10] })); }
    return {};
  },
  keepNear: ["ph_hatch"],
};
