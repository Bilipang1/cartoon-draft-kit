// fastshots scene 04, frames 180-239: the worked example of the recipe `overShoulder` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, overShoulder } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";
import type { V3 } from "../../../engine/math";
import { put } from "../../../engine/act";
import { HERO } from "../people";
const A = 180, B = 240;
const WHO: V3 = [0.5, 0, -5.6], MAP: Box = { c: [0, 1.9, -7.92], s: [2.4, 1.6, 0.12] };
export const scene: Scene<World> = {
  n: 4,
  shots: [{ id: 4, a: A, b: B, light: "day", place: "plain" }],
  cams: { 4: take(overShoulder(WHO, MAP, A, B)) },
  stage: (out, _id, _f, t, cam) => { put(out, cam, t, HERO, "hero", 1, WHO[0], WHO[1], WHO[2], { expr: "stern" }, [-0.2, -1]); },
  build: (g) => { g.add(onBox(block("ph_map", MAP.s, "#e8d9a8"), MAP)); return {}; },
  keepNear: ["ph_map"],
};
