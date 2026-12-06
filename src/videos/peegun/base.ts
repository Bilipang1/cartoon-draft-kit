// What every scene of this short shares: length, voice, world. plug.ts and the solo views (src/videos/<name>_sNN) read it.
import type { Base } from "../_fast/film";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildWorld, poseWorld, World, WORLD_SOLIDS } from "./world";

export const TOTAL = 1785; // the VO: 59.5 s at 30 fps
/** textures / props to load before the world builds */
export const preload = () => Promise.resolve();
export const base: Base<World> = {
  TOTAL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  buildWorld, poseWorld, solids: WORLD_SOLIDS,
  // names of set pieces the cast goes INTO or behind (a hatch, a pit, a doorway): the engine's sight-line culler hides
  // whatever stands between the lens and a face unless it is named here
  keepNear: ["pg", "gun", "deadgun"],
};
