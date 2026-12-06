// Everything this short hands the shared engine. Look: nothing set = the engine default (Harald final). Other options:
// look: PUDDING_LOOK or CAT_ARMY_LOOK (engine/looks.ts) or your own StoryLook; FLY_THRU, KEEP_NEAR, GROUPS, memAt as the short needs.
import type { StoryPlug } from "../../engine/plug";
import { PUDDING_LOOK } from "../../engine/looks";
import { GRADES } from "../../engine/grade";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND } from "./story";
import { stage } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, LySet } from "./set";

export const STORY: StoryPlug<LySet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND,
  // "nightin" (no night interiors in this short) = deep space: true black knot, no warm tints, little glow (the Pudding lift
  // turned space brown-olive: corner measured rgb 50,41,24)
  look: { ...PUDDING_LOOK, volumetricBy: { ...PUDDING_LOOK.volumetricBy, golden: 0.03, night: 0.02, nightin: 0 },
    grades: { ...PUDDING_LOOK.grades, nightin: { ...GRADES.night, ky: [0, 0.075, 0.21, 0.48, 0.76, 0.92, 1], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0] } },
    gradeStrength: { ...PUDDING_LOOK.gradeStrength, nightin: 1 }, glowBy: { ...PUDDING_LOOK.glowBy, nightin: [0.16, 0.93] } },
};
