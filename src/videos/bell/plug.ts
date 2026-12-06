// Everything the thief-bell short hands the shared engine (PLAN_v3, 2026-11-17). Look (user: "the lighting sucks", "everything
// feels orangy and red, not realistic"): measured vs Mine Salting's lantern-lit interiors (sat .38-.65, no purple, p10 .14-.26,
// p90 .5-.9, dark edges) -> a neutral-warm key, warm brown (never violet) shade, lifted darks, low saturation, real lamp
// hot-spots (set.ts point lights) and a firm vignette.
import type { StoryPlug } from "../../engine/plug";
import { LIGHTS, LOOK } from "../../engine/lights";
import { GRADE_SICILY, GradeParams } from "../../engine/grade";
import { TOTAL, SHOTS, CAMS, TL, FOREGROUND, MEMORY } from "./story";
import { stage } from "./cast";
import { visemeAt, lineWords, captionAt } from "./voice";
import { buildSet, poseSet, BellSet } from "./set";

type C3 = [number, number, number];
/** w1 (user: "unsaturated", "needs natural lighting + light within the bar"): the walls now cast, so the low evening sun
 *  (story.ts sunW) only lands through windows + doors as hot amber patches (lit); everything else is warm bounce (shade)
 *  plus the lamp pools (set.ts point lights x2.4, d x.9) */
const SALOON = { ...LIGHTS.interior, lit: [1.75, 1.4, 1.0] as C3, shade: [0.34, 0.29, 0.245] as C3, lift: [0.075, 0.062, 0.052] as C3,
  charTint: [1.04, 0.98, 0.92] as C3, charShade: 0.84, sideTint: [0.98, 0.94, 0.9] as C3, blob: [0.55, 0.5, 0.46] as C3,
  sunCol: "#ffcf96", sunI: 3.0, sky: "#f4e6d2", ground: "#6a5a4c", hemiI: 0.45, /* the 3D props (MeshStandard) only see these two */ fogNear: 200, fogFar: 600 };
/** the grade: saturation back near full so the cast's colours read (w1: .62 greyed the faces + vests); the world's own
 *  albedo saturation drops instead (SALOON_WORLD) so the wood keeps the approved look; gentle S, lifted blacks, vignette */
const SALOON_GRADE: GradeParams = { ...GRADE_SICILY, ky: [0.05, 0.13, 0.27, 0.52, 0.77, 0.91, 1], sat: [0.9, 0.95, 0.98], tintS: [0.004, 0.0], tintM: [0, 0], tintH: [0, 0], vig: [0.38, 0.36] };
const SALOON_WORLD = { ...LOOK.interior, sat: 0.78 };
/** #150 the street cutaway at sundown: its own light ("too much unnecessary background glow"): a clear 3/4 evening key
 *  (el ~26, CORE golden), no sun disc, a deeper sky with blue above a short warm band, real card shadows in the dust, the
 *  bloom only on true highlights, no haze */
const STREET = { ...LIGHTS.golden, el: 26, sunDisc: "#000000", sunI: 4.2, lit: [1.6, 1.38, 1.12] as C3, shade: [0.52, 0.46, 0.56] as C3, lift: [0.06, 0.055, 0.08] as C3,
  charTint: [1.02, 0.9, 0.76] as C3, fog: "#d8b8a0", fogNear: 120, fogFar: 900 };
const STREET_WORLD = { ...LOOK.golden, sky: { c: ["#f4c48e", "#e8b496", "#b8a6c0", "#7f92c8", "#4a6cb6"], e: [0, 3, 8, 16, 34] }, sat: 0.92 };
const STREET_GRADE: GradeParams = { ...SALOON_GRADE, vig: [0.3, 0.3] };
/** #172 "i need it day time": the street cutaway by day: the engine day key (el 42, 3/4), blue sky, real card shadows, dusty
 *  warm ground; the windows lose their lamp glow under the bright sky */
const STREET_DAY = { ...LIGHTS.day, actorShadow: false /* #213: his card sits pulled in front of the crate, so its real shadow fell on the crate as a navy shape round his legs */, el: 48, charTint: [1.03, 0.97, 0.9] as C3, fog: "#d6dfe8", fogNear: 160, fogFar: 1000 };
const STREET_DAY_WORLD = { ...LOOK.day, sat: 0.95 };

export const STORY: StoryPlug<BellSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, FOREGROUND,
  KEEP_NEAR: ["bellKeep", "bellDoor", "batwingL", "batwingR"], // the rooms + the door: the lens flies through them on purpose
  memAt: () => 0, // #221 no washed-out memory look (was saturate .45 + sepia on MEMORY shots)
  ...(void MEMORY, {}),
  look: { world: { interior: SALOON_WORLD, golden: STREET_WORLD, day: STREET_DAY_WORLD }, volumetricBy: { nightin: 0, interior: 0.035 /* w1: faint dust in the window shafts */, golden: 0, day: 0 }, lights: { interior: SALOON, golden: STREET, day: STREET_DAY }, grades: { interior: SALOON_GRADE, golden: STREET_GRADE, day: STREET_GRADE }, gradeStrength: { interior: 1, golden: 1, day: 1 }, glowBy: { interior: [0.5, 0.72] /* w1: the lamp chimneys bloom */, golden: [0.12, 0.95], day: [0.1, 0.95] } },
};
