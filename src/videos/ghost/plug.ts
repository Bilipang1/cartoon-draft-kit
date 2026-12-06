// Everything this short hands the shared engine. Look: nothing set = the engine default (Harald final). Other options:
// look: PUDDING_LOOK or CAT_ARMY_LOOK (engine/looks.ts) or your own StoryLook; FLY_THRU, KEEP_NEAR, GROUPS, memAt as the short needs.
import type { StoryPlug } from "../../engine/plug";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND } from "./story";
import { stage } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, GhostSet } from "./set";

export const STORY: StoryPlug<GhostSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND,
  KEEP_NEAR: ["ghostKeep"], // story props the lens rides or frames on purpose (guns, shell, boat, phone, hand props, hero tanks)
};
