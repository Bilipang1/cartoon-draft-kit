import type { StoryPlug } from "../../engine/plug";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND } from "./story";
import { makeStage } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, ContactSet } from "./set";
const base = { TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF", buildSet, poseSet, FOREGROUND };
export const PLUG_OFF: StoryPlug<ContactSet> = { ...base, stage: makeStage(false) };
export const PLUG_ON: StoryPlug<ContactSet> = { ...base, stage: makeStage(true) };
