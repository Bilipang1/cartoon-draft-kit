// fastshots scene 03, frames 120-179: the worked example of the recipe `backOut` (src/videos/_fast/shots.ts).
// The coloured block is the SUBJECT BOX the recipe frames and scripts/framecheck.mjs measures. A pattern, never a file to copy.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, backOut } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { block, onBox } from "../../_fast/standin";
import type { World } from "../world";
import type { V3 } from "../../../engine/math";
import { put, gait } from "../../../engine/act";
import { HERO } from "../people";
const A = 120, B = 180;
const dist = (f: number) => 0.2 * Math.max(0, f - A), run = (f: number): V3 => [-10, 0, -30 + dist(f)];
export const scene: Scene<World> = {
  n: 3,
  shots: [{ id: 3, a: A, b: B, light: "day", place: "plain" }],
  cams: { 3: take(backOut(run, A, B)) },
  stage: (out, _id, f, t, cam) => { const p = run(f); put(out, cam, t, HERO, "hero", 1, p[0], p[1], p[2], { ...gait(dist, A, f, "run", 6), expr: "nervous" }, [0, 1]); },
};
