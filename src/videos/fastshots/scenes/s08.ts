// fastshots scene 08, frames 420-479: the worked example of the recipe `macroPull` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, macroPull } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";
import type { V3 } from "../../../engine/math";
import { put } from "../../../engine/act";
import { HERO } from "../people";
const A = 420, B = 480;
const POT: Box = { c: [-8, 0.2, 12], s: [0.4, 0.4, 0.4] }, WHO: V3 = [-8, 0, 8.6];
export const scene: Scene<World> = {
  n: 8,
  shots: [{ id: 8, a: A, b: B, light: "day", place: "plain" }],
  cams: { 8: take(macroPull(POT, [WHO[0], 1.5, WHO[2]], A, B)) },
  stage: (out, _id, _f, t, cam) => { put(out, cam, t, HERO, "hero", 1, WHO[0], WHO[1], WHO[2], { expr: "smile" }, [0, 1]); },
  build: (g) => { g.add(onBox(block("ph_pot", POT.s, "#b5562c"), POT)); return {}; },
  keepNear: ["ph_pot"],
};
