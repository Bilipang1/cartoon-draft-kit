// Scene 01, frames 0-149. STUB: a placeholder camera on an empty stage. Only this file is this scene's.
// Camera = recipes from ../../_fast/shots.ts (take(...)); staging from ../world MARK + ../people; own props in build().
import type { Scene } from "../../_fast/film";
import { take, framed, body } from "../../_fast/shots";
import { put } from "../../../engine/act";
import type { World } from "../world";
import { MARK } from "../world";
import { HERO } from "../people";

export const scene: Scene<World> = {
  n: 1,
  shots: [{ id: 1, a: 0, b: 150, light: "day", place: "plain" }],
  cams: { 1: take(framed("stub", body(MARK.hero), { az: 20, el: 5, k: 0.5 }, null, 0, 150)) },
  stage: (out, _id, f, t, cam) => {
    put(out, cam, t, HERO, "hero", 1, MARK.hero[0], MARK.hero[1], MARK.hero[2], { expr: f > 90 ? "grin" : "neutral", swaps: [3] }, [0.3, 1]);
  },
};
