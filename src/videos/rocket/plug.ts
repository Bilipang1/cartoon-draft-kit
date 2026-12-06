// Everything the V-2 ride short hands the shared engine. Look: the engine default (Harald final) for now.
import type { StoryPlug } from "../../engine/plug";
import { LIGHTS, LOOK } from "../../engine/lights";

type C3 = [number, number, number];
/** day: clear air out to the far city / Downs / Big Ben (the engine's 90-760 m fog hid them) */
const DAY = { ...LIGHTS.day, fogNear: 260, fogFar: 2400 };
/** night (the bombed city only): a deep blue moon key, near-navy shade, the fires do the warm work */
const NIGHT = { ...LIGHTS.night, lit: [0.62, 0.7, 1.15] as C3, shade: [0.16, 0.16, 0.32] as C3, lift: [0.03, 0.03, 0.07] as C3, fog: "#141c3c", fogNear: 70, fogFar: 700 };
const NIGHT_W = { ...LOOK.night, sky: { c: ["#2a2c52", "#1c2248", "#121a3a", "#0a1230", "#050a20"], e: [0, 4, 10, 20, 40] }, sat: 0.95 };
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND, GROUP } from "./story";
import { stage, gagPose } from "./cast";
/** bug gate (scripts/bugcheck.mjs): planned off-the-ground moments: Churchill shot up off the roof by the firecracker (take 16) */
export const airOf = (id: number, f: number, who: string) => id === 16 && who === "church" && gagPose(f).upC > 0.05;
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, RocketSet } from "./set";

export const STORY: StoryPlug<RocketSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND,
  GROUPS: Object.values(GROUP),
  look: { lights: { day: DAY, night: NIGHT }, world: { night: NIGHT_W }, volumetricBy: { day: 0.008, golden: 0.006, night: 0.004 } },
  KEEP_NEAR: ["rkRidePad", "rkRideSky", "rkVeh", "rkCover", "rkFireworks", "rkFired0", "rkFired1", "rkFarmV2", "rkCrater", "rkFwCrate", "rkHandful", "rkBunker", "rkDesk"],
};
