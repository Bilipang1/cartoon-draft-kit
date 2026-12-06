// fastshots scene 11, frames 600-679: the proof case for bugcheck LENSSTARE (two people in shot, one drawn square-on to
// the lens for 40+ frames = a JUDGE line), and the pattern for a two-person take: framed(union(body, body)).
import type { Scene } from "../../_fast/film";
import { take, framed, body, union } from "../../_fast/shots";
import type { V3 } from "../../../engine/math";
import { put } from "../../../engine/act";
import type { World } from "../world";
import { HERO, OTHER } from "../people";

const A = 600, B = 680, P1: V3 = [14, 0, 14], P2: V3 = [15.6, 0, 14.3];
export const scene: Scene<World> = {
  n: 11,
  shots: [{ id: 11, a: A, b: B, light: "day", place: "plain" }],
  cams: { 11: take(framed("pair", union(body(P1), body(P2)), { az: 10, el: 5, k: 0.5 }, { az: -8, el: 5, k: 0.56 }, A, B, 0.38)) },
  stage: (out, _id, _f, t, cam) => {
    // HERO stares straight down the lens the whole take (wrong on purpose); OTHER looks at him
    put(out, cam, t, HERO, "hero", 1, P1[0], P1[1], P1[2], { expr: "neutral" }, [cam.pos.x - P1[0], cam.pos.z - P1[2]]);
    put(out, cam, t, OTHER, "other", 2, P2[0], P2[1], P2[2], { expr: "stern" }, [-1, -0.2]);
  },
};
