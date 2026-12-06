// fastshots scene 05, frames 240-299: the worked example of the recipe `pushFace` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, pushFace } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";
import type { V3 } from "../../../engine/math";
import { put } from "../../../engine/act";
import { HERO } from "../people";
const A = 240, B = 300;
const WHO: V3 = [8, 0, 0];
export const scene: Scene<World> = {
  n: 5,
  shots: [{ id: 5, a: A, b: B, light: "day", place: "plain" }],
  cams: { 5: take(pushFace(WHO, A, B)) },
  stage: (out, _id, f, t, cam) => { put(out, cam, t, HERO, "hero", 1, WHO[0], WHO[1], WHO[2], { expr: f > A + 30 ? "shock" : "neutral", swaps: [(A + 30) / 30] }, [0.2, 1]); },
};
