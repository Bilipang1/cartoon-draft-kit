// Everything this short hands the shared engine. Look: nothing set = the engine default (Harald final). Other options:
// look: PUDDING_LOOK or CAT_ARMY_LOOK (engine/looks.ts) or your own StoryLook; FLY_THRU, KEEP_NEAR, GROUPS, memAt as the short needs.
import type { StoryPlug } from "../../engine/plug";
import type { Solid } from "../../engine/contact";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND } from "./story";
import { stage } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, TemplateSet } from "./set";

/** every object the cast touches or walks round (PLAN.md ## Solids, same names): cast.ts runs put() through fit() and
 *  walkers through detour() with these; plan_check FAILs a PLAN solid missing here */
export const SOLIDS: Solid[] = [];

export const STORY: StoryPlug<TemplateSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND,
};
