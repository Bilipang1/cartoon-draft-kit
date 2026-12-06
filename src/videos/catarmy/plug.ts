// Cat Army's story plug: everything this short hands the shared engine (src/engine).
import type { StoryPlug } from "../../engine/plug";
import { CAT_ARMY_LOOK } from "../../engine/looks";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND } from "./story";
import { stage } from "./cast";
import { visemeAt, lineWords } from "./mouthData";
import { captionAt } from "./captions";
import { buildSet, poseSet, auditSky, CatSet } from "./set";

export const CAT_ARMY: StoryPlug<CatSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, auditSky, FOREGROUND, look: CAT_ARMY_LOOK,
};
