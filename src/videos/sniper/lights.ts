// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export type LightName = "day" | "golden" | "night" | "room";
export const LIGHTS: Record<LightName, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7, // lit is warm white (user 2026-11-03: the old [1.5, .68, .24] turned the snow into desert sand)
    lit: [1.42, 1.08, 0.78], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  // moonlit snow: saturated blue with a real moon key so faces stay readable; never black (the snow carries the frame)
  night: {
    az: 30, el: 27,
    lit: [0.62, 0.8, 1.42], shade: [0.05, 0.075, 0.24], lift: [0.03, 0.05, 0.16], lambert: 0.6, sideK: 0.72, term: 0.16,
    charTint: [0.76, 0.84, 1.0], charShade: 0.84, charGrad: 0.1, bodyGrad: 0.24, sideTint: [0.72, 0.78, 0.98],
    blob: [0.55, 0.58, 0.8], actorShadow: true,
    top: "#0b1640", hor: "#3d5c9c", skyCurve: [0.05, 0.6, 1.0], fog: "#22386e", fogNear: 30, fogFar: 230, sunDisc: "#dfe6ff",
    sunCol: "#a9c2ff", sunI: 3.2, sky: "#7f9be0", ground: "#1c2450", hemiI: 0.55,
    bias: -0.0006, normalBias: 0.03,
  },
  // tungsten interior: key from the lamp / stove side, violet-brown shade, no sky
  room: {
    az: 62, el: 35,
    lit: [1.6, 1.25, 0.85], shade: [0.26, 0.19, 0.25], lift: [0.05, 0.035, 0.06], lambert: 0.45, sideK: 0.85, term: 0.25,
    charTint: [1.0, 0.88, 0.74], charShade: 0.86, charGrad: 0.1, bodyGrad: 0.22, sideTint: [0.9, 0.82, 0.88],
    blob: [0.6, 0.5, 0.52], actorShadow: true,
    top: "#2a1c18", hor: "#3a2820", skyCurve: [0.05, 0.6, 1.0], fog: "#3a2a24", fogNear: 60, fogFar: 600, sunDisc: "#000000",
    sunCol: "#ffd2a0", sunI: 2.5, sky: "#ffd9b0", ground: "#5a4038", hemiI: 0.5,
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
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    sky: { c: ["#5776b2", "#38599c", "#223f84", "#132a66", "#07133c"], e: [0, 4, 10, 22, 45] },
    water: { near: "#16345e", mid: "#102a56", far: "#20407a", crest: "#7fa6d8", trough: "#0a1c44", glint: "#e6eeff", shade: [0.5, 0.56, 0.8] },
    cloud: { lit: "#8fa6d8", mid: "#5f78b4", shade: "#34508e" },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
  room: {
    sky: { c: ["#3a2820", "#33231d", "#2c1e19", "#251915", "#1e1411"], e: [0, 4, 10, 22, 45] },
    water: { near: "#3a2820", mid: "#3a2820", far: "#3a2820", crest: "#3a2820", trough: "#3a2820", glint: "#ffe2b0", shade: [0.5, 0.45, 0.5] },
    cloud: { lit: "#3a2820", mid: "#3a2820", shade: "#3a2820" },
    bounce: [0.05, 0.03, 0.01],
    sat: 1.05,
  },
};
