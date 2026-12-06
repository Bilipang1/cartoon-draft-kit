// Looks a short can pick (2026-11-11). The engine DEFAULT is the user's final approved look: Harald (Sicily 1040, scenes
// approved 2026-11-07): warm clear day under a blue top, the crisp Sicily day grade matched to the refs' L10/50/90 =
// 22/49/76, a brighter moon, volumetric light shafts (the wife video's), the softer day glow. Set nothing to get it.
// CAT_ARMY_LOOK = Cat Army r15 exactly (the Egypt short keeps it).
import type { StoryLook } from "./plug";
import type { LightPreset, WorldLook } from "./lights";
import { GRADE_DAY2, GRADES, GradeParams } from "./grade";
import type { LightName } from "./lights";

/** the engine default (Harald final) */
export const HARALD_LOOK: StoryLook = {};

const CAT_LIGHTS: Record<"day" | "golden" | "night", LightPreset> = {
  day: {
    az: 118, el: 42, // Egypt short: a 3/4 key off the lens's shoulder (was 140: dead-front light flattened faces and walls)
    lit: [1.56, 1.48, 1.38], shade: [0.25, 0.28, 0.57], lift: [0.05, 0.06, 0.17], lambert: 0.35, sideK: 0.84, term: 0.2, // r6b verifier: warmer key
    charTint: [1.0, 0.94, 0.9], charShade: 0.72, charGrad: 0.07, bodyGrad: 0.3, /* head gradient kept low: a tilted head slid into the dark side of the card and went grey */ sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true, // r6b: real card shadows by day (ref 13)
    top: "#2a68c8", hor: "#a8c6ec", skyCurve: [0.0, 0.5, 0.6], fog: "#a8c6ec", fogNear: 30, fogFar: 320, sunDisc: "#000000",
    sunCol: "#ffe6c4", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    // WORLD r1: lambert .15 so up-facing plank tops keep the grazing sun (~#e8a060 on screen), shade pushed violet and
    // mostly multiplicative (small lift) so the planks still read in the long card shadows
    lit: [1.7, 1.4, 1.14], shade: [0.48, 0.45, 0.78], lift: [0.07, 0.06, 0.14], lambert: 0.15, sideK: 0.82, term: 0.07, // catarmy: refs keep golden ground warm, violet only in cast shadows
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#4a6cb6", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#e8b896", fogNear: 95, fogFar: 560, sunDisc: "#ffcf9e", // r9 verifier: the pink haze washed the sunrise out
    sunCol: "#ffab5e", sunI: 5.5, sky: "#e6c39c", ground: "#8a6a58", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  night: {
    az: -55, el: 28,
    // WORLD r1: was lavender with orange plank stripes -> deeper, bluer moon key (~#9fb4ff hue), violet-blue shade with
    // a small lift (the old flat lift washed every shaded face to one lavender); warmth comes from windows + lamps
    lit: [0.28, 0.46, 1.35], shade: [0.1, 0.13, 0.42], lift: [0.02, 0.025, 0.1], lambert: 0.35, sideK: 0.82, term: 0.12,
    charTint: [0.8, 0.85, 1.06], charShade: 0.84, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.82, 1.0],
    blob: [0.55, 0.55, 0.8], actorShadow: true,
    top: "#0b1640", hor: "#2b4a8c", skyCurve: [0.0, 0.5, 0.8], fog: "#22386e", fogNear: 30, fogFar: 260, sunDisc: "#dfe8ff",
    sunCol: "#b8c8ff", sunI: 2.0, sky: "#3a4c8a", ground: "#2a2440", hemiI: 0.4,
    bias: -0.0004, normalBias: 0.02,
  },
};
const CAT_WORLD: Partial<Record<"day" | "night", WorldLook>> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#a8c6ec", "#7fb0ec", "#4f8fe2", "#3a7cda", "#2462c6"], e: [0, 3, 8, 16, 40] }, // r10: deeper blue (refs ~30 % blue)
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.06, 0.04, 0.015], // r15: warm sand bounce on shaded faces turned to the lens (ref day shade R > G, B)
    sat: 1.08,
  },
  night: {
    sky: { c: ["#2f4f93", "#26427f", "#1b316a", "#132555", "#0a1838"], e: [0, 4, 10, 20, 40] },
    water: { near: "#16285a", mid: "#1d3a78", far: "#3a5a9a", crest: "#6f8fd0", trough: "#0c1838", glint: "#dfe8ff", shade: [0.4, 0.45, 0.75] },
    cloud: { lit: "#7f93c8", mid: "#4f6098", shade: "#2e3a6c" },
    bounce: [0.0, 0.0, 0.02],
    sat: 0.6, // warm albedos (ochre planks, cream walls) under the blue moon read lavender: pull them toward the key
  },
};
/** Cat Army r15 (2026-11-04): its lights, world look, day grade, no light shafts, the r15 day glow */
export const CAT_ARMY_LOOK: StoryLook = { lights: CAT_LIGHTS, world: CAT_WORLD, grades: { day: GRADE_DAY2 }, volumetric: 0, dayGlow: [0.3, 0.85] };

// ---- PUDDING_LOOK (moved from pudding/World.tsx 2026-11-12; user-approved Pudding r5-r7, "looking dull" fixed) ----
// A brighter, cooler 90s-America finish: lifted curve, saturation x1.44 mids (refs median .47), azure shadow tint, neutral-cool
// interior whites, reference-strength corner vignettes; weaker interior shafts than Harald's church (interior .35 read as a grey
// smoke wall); warm halos on lamps / windows / sunlit edges (glow .42, night .55).
const PUD_KY = [1.85, 1.42, 1.2, 1.1, 1.04, 1.0, 1]; // c2: c1 measured luma .49 / p10 .21
export const puddingGrade = (p: GradeParams, light?: LightName): GradeParams => ({ ...p, ky: p.ky.map((y, i) => Math.min(1, y * PUD_KY[i])), sat: light === "interior" ? [p.sat[0] * 1.2, p.sat[1] * 1.5, p.sat[2] * 1.3] /* s12 r2: cool pass measured sat .32 vs ref 18 .40 */ : [p.sat[0] * 1.15, p.sat[1] * 1.44, p.sat[2] * 1.3] /* r5: refs median sat .47, ours ~.38 */ /* c3: c2 x1.14 measured sat .33; c1 x.9 .28 */, tintS: [0.028, -0.02], tintM: [0.006, -0.004], tintH: light === "interior" ? [0.006, -0.006] : p.tintH /* s12 r2: neutral-cool whites (GRADE_SICILY pushes highlights warm) */, vig: light === "interior" ? [0.26, 0.45] : light === "night" ? [0.42, 0.4] : [0.3, 0.42] /* r5 (user: dull vs refs): the refs darken every corner onto the subject; s12 r2 had .14 (r1 .34 read sepia) */ });
export const PUDDING_LOOK: StoryLook = {
  grades: Object.fromEntries((Object.keys(GRADES) as LightName[]).map((l) => [l, puddingGrade(GRADES[l], l)])),
  gradeStrength: { nightin: 1 }, // Pudding ran every light at full grade strength
  volumetricBy: { day: 0.045, golden: 0.012, night: 0.01, interior: 0.1 },
  glowBy: { day: [0.42, 0.85], golden: [0.42, 0.85], interior: [0.42, 0.85], night: [0.55, 0.85], nightin: [0.55, 0.85] },
};
