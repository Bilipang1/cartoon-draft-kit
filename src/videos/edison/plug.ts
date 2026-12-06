// Everything this short hands the shared engine. Look: nothing set = the engine default (Harald final). Other options:
// look: PUDDING_LOOK or CAT_ARMY_LOOK (engine/looks.ts) or your own StoryLook; FLY_THRU, KEEP_NEAR, GROUPS, memAt as the short needs.
import type { StoryPlug } from "../../engine/plug";
import { LIGHTS } from "../../engine/lights";
import { FLOOR_SAFE } from "../../engine/cardshade";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND } from "./story";
import { stage } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, EdisonSet, GROUPS } from "./set";
import { buildFxA, poseFxA, FxA } from "./fxA";
import { buildSquareFx, poseSquareFx, SquareFx } from "./takeC";
import { poseContract } from "./takeD";
import { buildCity, poseCity, City } from "./city";
import { buildFlow, poseFlow, Flow } from "./flow";
import { buildPhysD, posePhysD, PhysD } from "./physD";
import { buildLate, poseLate, Late } from "./fxLate";

/** the set + take A's moving pieces (the rope, plugs, sparks, the red chair light) + take C's sheet and 3D trumpet + take D's city */
export type EdisonStory = EdisonSet & { fxA: FxA; sq: SquareFx; city: City; flow: Flow; phys: PhysD; late: Late };

export const STORY: StoryPlug<EdisonStory> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, FOREGROUND, GROUPS,
  buildSet: (R, kit) => ({ ...buildSet(R, kit), fxA: buildFxA(R), sq: buildSquareFx(R), city: buildCity(R), flow: buildFlow(R), phys: buildPhysD(R), late: buildLate(R) }),
  poseSet: (S, id, f, t, cam) => {
    FLOOR_SAFE.uFloorSafe.value = 1; // user 2026-11-13: feet drawn below the floor line (side views) stay visible (engine opt-in)
    poseSet(S, id, f, t, cam); poseFxA(S.fxA, f, cam); if (id === 2) poseSquareFx(S.sq, f);
    if (id >= 3 && f >= 520) poseContract(S.contract, S.flames, f, cam); // take D: the slap + the insert
    poseCity(S.city, f, TL.shotOf(id).light === "night");
    poseFlow(S.flow, f, id === 4 || id === 5); // take D: the current's line + pulse (imagined; gone in take E's real chamber)
    posePhysD(S, S.phys, f); // take D r6: the room reacts (table jolt, hops, dust, lamp swing + surge)
    poseLate(S, S.late, id, f, cam, id === 8 || id === 10 || id === 13, id === 11); // takes F-L: the lever, the lamps, Tesla's bulb, J's heart + tube
  },
  // take D: the flight out of the left-wall window after the pulse (its bars + frame stay; the lens threads the middle pane)
  // take E r2: + the forward dive into the death house's cell window (one window covers both; shots 5-6 are all flight)
  FLY_THRU: [646, 707],
  // take D shot 4: the imagined cutaway in the memory look (desaturated, warm sepia lift)
  // (fading out as the current leaves the chair, 628-636: the current runs in full colour)
  memAt: (id, f) => (id === 4 ? 1 - Math.min(1, Math.max(0, (f - 628) / 8)) : 0),
  // the engine interior preset with its shade pushed violet-blue (verifier: brown shade under the wood); this short only.
  // take D's night aerial: fog pushed out so the lit city reaches the horizon
  look: { lights: { interior: { ...LIGHTS.interior, shade: [0.42, 0.39, 0.52], lift: [0.045, 0.04, 0.09] }, night: { ...LIGHTS.night, fogNear: 120, fogFar: 700 } } },
  // story pieces the lens frames on purpose: never hidden by the near-lens prop culler
  KEEP_NEAR: ["edChamber", "edHall", "chairHead", "lever", "door", "contract", "bulb3D", "candleFlame", "pocketWatch", "edCurtain", "stageEdison", "stageTesla", "edRope", "edPlugA", "edPlugB", "edSparks", "edSquare", "sqSheet", "sqTrumpet", "edCity", "edFlow", "edTable", "edInkwell", "edPendant", "edDust", "edDeathHouse", "edDHCalendar", "teslaBulb", "edHeart", "edTube", "edRack", "edHole", "edChunk", "edModern", "edZipper", "edStrap", "edViewers"],
};
