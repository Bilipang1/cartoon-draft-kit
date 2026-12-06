// Everything this short hands the shared engine (look = the engine default, Harald final; the what-if grey + the 1944 memory
// look ride plug.memAt). SOLIDS = PLAN.md ## Solids (same names): cast.ts runs every frame through fit(), the walks were routed
// with detour() (track.ts). airOf = planned off-ground time (bugcheck), floorOf = each take's floor (camcheck UNDER).
import type { StoryPlug } from "../../engine/plug";
import type { Solid } from "../../engine/contact";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND, memAt, floorOf } from "./story";
import { stage, airOf } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, BunkerSet } from "./set";
import { SOLID_LIST } from "./layout";

export const SOLIDS: Solid[] = SOLID_LIST;
export { airOf, floorOf };

export const STORY: StoryPlug<BunkerSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND, memAt,
  // the story's own pieces the lens frames on purpose (the near-lens culler must not drop them for a whole take)
  KEEP_NEAR: ["bkTrees", "bkLabel10", "bkArrow10", "bkSlabRect", "bkBunkerDash", "bkCraterArrow", "bkArrowDepth", "bkLabel100", "bkLamp", "bkHookCity", "bkHookHaze", "bkBayDoors", "gardendoors", "chair", "wartable", "bkPen", "bkPaperSheet", "bkSkyBackdropGlow", "miniature", "bkCotton", "bkMiniCloud", "bkToyBomb", "ph_b29toy", "bkToyRod", "bkDeepShaft", "hatch", "hatchladder", "germbomb", "vtable", "bkGoonRoom", "bk1944", "bkDig", "bkOldBunker", "bkLid", "ph_fatman", "bkBurst", "bkGlobe", "bkCrater", "steeldoor", "barrel", "beans", "crates", "bkShovel", "ph_pump", "ph_filter", "ph_generator", "bkSkyline", "bkCityBlock", "bkCityRoof", "bkFireWall", "bkFireCol", "bkNewChancellery", "bkCellarWindow", "bkAirRibbon", "bkCandle", "bkCandleFlame", "bkAirArrow", "bkFalloutCoat", "bkFlowerPot", "bkFireDrumSky", "partition", "bkRope", "bkIntakeGlass", "bkIntakeArrow", "bkFilterRect", "bkSmokeArrow", "bkExhaustOutline", "bkExhaust", "bkCan", "beantin", "bkMushroom", "bkArrow1900", "bkLabel1900", "bkShockRing", "bkStudyRect", "bkGoonSign", "bkCurtain", "sofa", "gwall", "gdoor"],
};
