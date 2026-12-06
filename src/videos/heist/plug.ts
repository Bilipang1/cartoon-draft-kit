// Everything the heist short hands the shared engine. Look: the engine default (Harald final) with a clear day (far towers)
// and a colourful LA night (deep blue moon key; sodium lamps + red/blue cop lights do the warm / accent work).
import type { StoryPlug } from "../../engine/plug";
import { LIGHTS, LOOK } from "../../engine/lights";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND, GROUP, memAt, FILM, keyOf } from "./story";
import { stage } from "./cast";
import { S3, S6, CJ_IN, smokeWindow } from "./moves";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, HeistSet } from "./set";

type C3 = [number, number, number];
const DAY = { ...LIGHTS.day, shade: [0.4, 0.38, 0.45] as C3, fogNear: 220, fogFar: 1600 };
const NIGHT = { ...LIGHTS.night, lit: [0.62, 0.74, 1.25] as C3, shade: [0.17, 0.2, 0.42] as C3, lift: [0.035, 0.04, 0.1] as C3, fog: "#1a2a5a", fogNear: 90, fogFar: 700 };
const NIGHT_W = { ...LOOK.night, sky: { c: ["#2e3c72", "#22306a", "#162250", "#0c163c", "#060e28"], e: [0, 4, 10, 20, 40] }, sat: 1.0 };
/** interiors (back office, tunnel, vault): the lamps carry the light, the shade stays warm-violet, never black */
const INTERIOR = { ...LIGHTS.interior, lit: [1.32, 1.25, 1.14] as C3, shade: [0.36, 0.36, 0.46] as C3, lift: [0.045, 0.045, 0.075] as C3, sunCol: "#fff2e0", sky: "#c8d2e8", ground: "#4e4a5c", hemiI: 0.46, fog: "#2a2838", fogNear: 30, fogFar: 160 };

/** camcheck (UNDER): the floor height per film shot: the tunnel / vault / the shaft foot sit 4.5-7 m under the street */
export const floorOf = (id: number) => { const k = FILM ? keyOf(id) : ""; return ["tunnel", "dragLot"].includes(k) ? -7 : k === "vault" ? -7 : k === "back" ? -1.7 : 0; }; // vault -7: CJ stands chest-deep in the breach (one floor height per take can not hold a hole); the feet on the grate were checked by eye (note #31) // back: the dig pit in the club floor (note #24)
/** bug gate (scripts/bugcheck.mjs): planned off-the-ground moments, never called SUNK / FLOAT */
export const airOf = (_id: number, f: number, who: string) => { if (!FILM) return false; const In = (r: [number, number]) => f >= r[0] && f < r[1];
  return who === "hitler" ? f >= S3.HEAD_H && f < S3.RUN[0] + 3 // climbing out of the breach, to his first step off its rim
    : who === "cj" ? In(S3.CJ_UP) || In(CJ_IN) || In(S6.HOP) // the shaft ladder; up the cab steps (climbIn); the hop down off the cab
    : who === "smoke" ? smokeWindow(f) > 0.01 : false; }; // wedged in the passenger window (notes #45/#46)
export const STORY: StoryPlug<HeistSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND, memAt,
  GROUPS: Object.values(GROUP).filter((v, i, a) => a.indexOf(v) === i),
  look: { lights: { day: DAY, night: NIGHT, interior: INTERIOR }, world: { night: NIGHT_W }, volumetricBy: { day: 0.006, golden: 0.006, night: 0.004, interior: 0.004 } },
  KEEP_NEAR: ["hsS1Chair", "hsLobbyChair", "hsLaptop", "cuffs", "hsRelease", "hsRoofGold", "hsBowler", "hsTrain", "hsRoadblock", "hsTruck", "hsTrailer", "hsSled", "hsPlate", "hsHugStack", "hsGoldTrain", "hsCalendar", "hsPlanted", "hsLotChair", "timber", "hsS2Van", "hsDrill", "hsPad", "hsTunnelSheet", "hsClub", "hsUnder", "hsTruck", "hsTrailer", "hsCops", "hsTrain", "hsBoard", "hsVan", "hsXRail"],
};
