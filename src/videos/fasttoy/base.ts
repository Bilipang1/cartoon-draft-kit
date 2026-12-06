// What every scene of this short shares: length, voice, world. plug.ts and the solo views (src/videos/<name>_sNN) read it.
import type { Base } from "../_fast/film";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildWorld, poseWorld, World, WORLD_SOLIDS } from "./world";

export const TOTAL = 200;
/** textures / props to load before the world builds */
export const preload = () => Promise.resolve();
export const base: Base<World> = {
  TOTAL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  buildWorld, poseWorld, solids: WORLD_SOLIDS,
  // set pieces the cast goes INTO or behind: without this the sight-line culler hides them to keep the face visible (toy wave 1: the hatch floor vanished)
  keepNear: ["ph_hatchhole", "hatch", "lid"],
};
