// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LightName = "day" | "golden" | "night" | "interior" | "nightin";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export const LIGHTS: Record<LightName, LightPreset> = {
  day: {
    az: 118, el: 42, // Egypt short: a 3/4 key off the lens's shoulder (was 140: dead-front light flattened faces and walls)
    // Weinsberg v4 (the user's 4 reference paintings): a golden afternoon. Honey key, soft violet-mauve shade (warmer
    // than the blue day), cream-gold sky with warm clouds, warm haze in the distance; god rays drawn in Bridge.tsx
    lit: [1.5, 1.42, 1.3], shade: [0.24, 0.29, 0.6], lift: [0.03, 0.045, 0.13], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.03, 0.94, 0.84], charShade: 0.72, charGrad: 0.07, bodyGrad: 0.3, /* head gradient kept low: a tilted head slid into the dark side of the card and went grey */ sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true, // r6b: real card shadows by day (ref 13)
    top: "#3a74cc", hor: "#cfe0f0", skyCurve: [0.0, 0.5, 0.6], fog: "#c4d6ea", fogNear: 90, fogFar: 760, // Harald: Sicilian clear air (refs 03/06/19: blue sky over a warm horizon; the Weinsberg haze hid the hills)
    sunDisc: "#000000",
    sunCol: "#ffe2b4", sunI: 2.8, sky: "#e4eeff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    // WORLD r1: lambert .15 so up-facing plank tops keep the grazing sun (~#e8a060 on screen), shade pushed violet and
    // mostly multiplicative (small lift) so the planks still read in the long card shadows
    lit: [1.7, 1.4, 1.14], shade: [0.48, 0.45, 0.78], lift: [0.07, 0.06, 0.14], lambert: 0.15, sideK: 0.82, term: 0.07, // catarmy: refs keep golden ground warm, violet only in cast shadows
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#4a6cb6", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#e2c0a6", fogNear: 280, fogFar: 1400, // v7 verifier: the golden aerial still read hazy // Harald verifier v2: the pink wash flattened the golden aerial
    sunDisc: "#ffcf9e", // r9 verifier: the pink haze washed the sunrise out
    sunCol: "#ffab5e", sunI: 5.5, sky: "#e6c39c", ground: "#8a6a58", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  // moonlit night (benchmark shot 3, "You see..."): cool saturated key from screen-left behind, deep violet-blue shade,
  // lifted darks (never #000), faces kept readable by the card normalisation in cardshade.ts
  night: {
    az: -55, el: 28,
    // WORLD r1: was lavender with orange plank stripes -> deeper, bluer moon key (~#9fb4ff hue), violet-blue shade with
    // a small lift (the old flat lift washed every shaded face to one lavender); warmth comes from windows + lamps
    // scene D v1 (user: "lack of lighting in the scene"): a brighter moon + lifted shade (the camp read as one dark purple wash)
    lit: [0.92, 0.98, 1.55], shade: [0.27, 0.26, 0.56], lift: [0.06, 0.055, 0.14], lambert: 0.35, sideK: 0.82, term: 0.12,
    charTint: [0.97, 0.93, 1.03], charShade: 0.86, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.82, 1.0],
    blob: [0.55, 0.55, 0.8], actorShadow: true,
    top: "#0b1640", hor: "#2b4a8c", skyCurve: [0.0, 0.5, 0.8], fog: "#22386e", fogNear: 30, fogFar: 260, sunDisc: "#dfe8ff",
    sunCol: "#b8c8ff", sunI: 2.0, sky: "#3a4c8a", ground: "#2a2440", hemiI: 0.55,
    bias: -0.0004, normalBias: 0.02,
  },
  // Weinsberg great hall (user: "the lighting inside the room doesn't make sense"): a roofed room. No sun reaches the
  // floor except as shafts through the windows (castle.ts beams); everything else is warm bounced daylight + fire:
  // a warm amber-rose shade (not the outdoor violet), warm lifted darks, a warm interior haze, cards in candle-warm light
  interior: {
    az: 120, el: 55,
    // r7 (user: the hook's people were badly lit): a softer shade, so the group never sits in a near-black pillar shadow
    lit: [2.15, 1.78, 1.25], shade: [0.44, 0.39, 0.45], lift: [0.05, 0.042, 0.07] /* v6: audit shadow hue 20 (brown) -> violet like the ref videos */, lambert: 0.3, sideK: 0.86, term: 0.25, // Harald v6 church (user ref): hot sun patches through the windows, warm grey stone in the shade
    charTint: [1.05, 0.96, 0.84], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.28, sideTint: [0.95, 0.88, 0.86],
    blob: [0.6, 0.5, 0.48], actorShadow: false,
    top: "#4a6cb6", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#5a4636", fogNear: 40, fogFar: 230, sunDisc: "#000000",
    sunCol: "#ffd9a8", sunI: 2.6, sky: "#ffe0b8", ground: "#7a5038", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02,
  },
  // r1 the church at night (storyboard: the spy runs to the bishop "at night inside the church"): cool moonlight shafts
  // through the clerestory, warm candle pools (church_in.ts lights, always on), violet shade, lifted darks (never black)
  nightin: {
    az: 58, el: 55,
    lit: [0.95, 1.0, 1.45], shade: [0.3, 0.27, 0.42], lift: [0.05, 0.04, 0.09], lambert: 0.3, sideK: 0.86, term: 0.25,
    charTint: [1.04, 0.94, 0.86], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.28, sideTint: [0.9, 0.86, 0.95],
    blob: [0.5, 0.45, 0.6], actorShadow: false,
    top: "#0b1640", hor: "#2b4a8c", skyCurve: [0.0, 0.5, 0.8], fog: "#2a2238", fogNear: 40, fogFar: 230, sunDisc: "#000000",
    sunCol: "#b8c8ff", sunI: 1.6, sky: "#5a4a7a", ground: "#3a2838", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<LightName, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#e6e2d2", "#c2d6ee", "#86b2e6", "#5590dc", "#2e6cc8"], e: [0, 3, 9, 18, 42] }, // Harald: a warm horizon under a clear blue top (refs 03/19) // v4: cream-gold to a dusty lilac-blue top (the reference paintings)
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.06, 0.04, 0.015], // r15: warm sand bounce on shaded faces turned to the lens (ref day shade R > G, B)
    sat: 1.12, // Harald v4: Cat Army r15 saturation (the Weinsberg soft look read milky)
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffd29a", "#ffbf86", "#e8a89c", "#9a92c4", "#4a6cb6"], e: [0, 4, 10, 20, 40] }, // r10b: blue-violet above the glow (the verifier: "all one peach") // skill golden #ffc47c -> #8a6f8a (rose stops read all-pink: audit 5)
    water: { near: "#1e3a6e", mid: "#355f96", far: "#f0a07e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0], // r15: kept (a stronger bounce turned the golden shade brown, audit hue 16)
    sat: 1.1,
  },
  night: {
    sky: { c: ["#2f4f93", "#26427f", "#1b316a", "#132555", "#0a1838"], e: [0, 4, 10, 20, 40] },
    water: { near: "#16285a", mid: "#1d3a78", far: "#3a5a9a", crest: "#6f8fd0", trough: "#0c1838", glint: "#dfe8ff", shade: [0.4, 0.45, 0.75] },
    cloud: { lit: "#7f93c8", mid: "#4f6098", shade: "#2e3a6c" },
    bounce: [0.0, 0.0, 0.02],
    sat: 0.82, // Harald v4: 0.6 turned the camp one lilac wash; warm albedos (ochre planks, cream walls) under the blue moon read lavender: pull them toward the key
  },
  interior: {
    sky: { c: ["#ffd29a", "#ffbf86", "#e8a89c", "#9a92c4", "#4a6cb6"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#f0a07e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.08, 0.045, 0.01],
    sat: 1.12, // v6 church: grey stone read flat (audit sat .41)
  },
  nightin: {
    sky: { c: ["#2f4f93", "#26427f", "#1b316a", "#132555", "#0a1838"], e: [0, 4, 10, 20, 40] },
    water: { near: "#16285a", mid: "#1d3a78", far: "#3a5a9a", crest: "#6f8fd0", trough: "#0c1838", glint: "#dfe8ff", shade: [0.4, 0.45, 0.75] },
    cloud: { lit: "#7f93c8", mid: "#4f6098", shade: "#2e3a6c" },
    bounce: [0.05, 0.03, 0.01],
    sat: 1.0,
  },
};
