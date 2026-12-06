// Niko long-form SAMPLE (2026-12-02): 5 s, 16:9, two men, one talks. Built to the Doom study's running rules
// (niko-cartoon/ref/doom/study/c24.md §8-9): cuts ~1.7 s, a cut lands just before the payoff word, people on twos,
// camera on ones at constant speed (no ease), reactions 1-5 f after their word, an expression change hidden in a blink,
// dense lived-in set (Roman's cockroach apartment). No VO recorded: the mouth runs on made-up word timings.
//   1 two-shot, Roman: "Niko! Cousin!"            2 MCU Roman: "Welcome to the American dream!"
//   3 CU Niko: deadpan, eyes drift to a cockroach on the wall
// Bundle: npx esbuild src/videos/niko/sample.ts --bundle --format=esm --target=es2022 --alias:remotion=./src/engine_bornlore/remotionShim.ts --outfile=../VideoHub/films/niko-sample/niko.js
import * as THREE from "three";
import { mountLive } from "../../engine_bornlore/live";
import type { StoryPlug } from "../../engine_bornlore/plug";
import { timeline, ShotDef, Key } from "../../engine_bornlore/camera";
import { makeMouth, VoiceWord } from "../../engine_bornlore/mouth";
import { LIGHTS, LOOK } from "../../engine_bornlore/lights";
import type { GradeParams } from "../../engine_bornlore/grade";
import { beginStage, put, Stage, CamInfo } from "../../engine_bornlore/act";
import { A } from "../../engine_bornlore/arms";
import { FPS, V3, smooth, lerp } from "../../engine_bornlore/math";
import { NIKO, ROMAN } from "./cast";
import { ROMAN_APT } from "./sets/d_liberty";
import { loadNikoTex } from "./sets/nkit";

const C = { two: 0, roman: 52, niko: 104, end: 150 }, TOTAL = C.end;
const SHOTS: ShotDef[] = [
  { id: 1, a: C.two, b: C.roman, light: "interior", place: "plain", sunW: ROMAN_APT.sun },
  { id: 2, a: C.roman, b: C.niko, light: "interior", place: "plain", sunW: ROMAN_APT.sun },
  { id: 3, a: C.niko, b: C.end, light: "interior", place: "plain", sunW: ROMAN_APT.sun },
];

// ---------------- the line (made-up timings, seconds) ----------------
const WORDS: VoiceWord[] = [
  { w: "Niko!", s: 0.3, e: 0.75 }, { w: "Cousin!", s: 0.85, e: 1.45 },
  { w: "Welcome", s: 1.85, e: 2.25 }, { w: "to", s: 2.27, e: 2.37 }, { w: "the", s: 2.39, e: 2.49 },
  { w: "American", s: 2.52, e: 3.02 }, { w: "dream!", s: 3.06, e: 3.5 },
];
// per-frame loudness 0-3: loud on the word middles, 0 between words
const MOUTH = Array.from({ length: TOTAL }, (_, f) => {
  const w = WORDS.find((x) => f >= Math.round(x.s * FPS) && f < Math.round(x.e * FPS)); if (!w) return "0";
  const u = (f / FPS - w.s) / (w.e - w.s); return String(u < 0.15 || u > 0.85 ? 1 : /!$/.test(w.w) ? 3 : 2);
}).join("");
const { visemeAt, lineWords } = makeMouth(WORDS, MOUTH);
const LINE: [number, number, number] = [0, TOTAL, 0];

// ---------------- blocking (Roman's apartment: room x -1.9..1.9, z -1.7..1.7, lens on the +z side) ----------------
const ROM: V3 = [-0.62, 0, -0.5], NIK: V3 = [0.62, 0, -0.42];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HEAD = 1.55, head = (p: V3): V3 => [p[0], p[1] + HEAD, p[2]];
// constant-speed move from pos to pos+push over [a, b] (study r11: no ease)
const lin = (pos: V3, look: V3, fov: number, push: V3, lookPush: V3, a: number, b: number) => (f: number) => {
  const u = (f - a) / (b - a); return { pos: add(pos, [push[0] * u, push[1] * u, push[2] * u]), look: add(look, [lookPush[0] * u, lookPush[1] * u, lookPush[2] * u]), fov };
};
const mid: V3 = [(ROM[0] + NIK[0]) / 2, 1.2, (ROM[2] + NIK[2]) / 2];
const CAMS: Record<number, Key[]> = {
  1: [{ f: C.two, s: lin([0.05, 1.32, 1.55], mid, 52, [0, -0.02, -0.18], [0, 0, 0], C.two, C.roman) }],
  2: [{ f: C.roman, s: lin(add(head(ROM), [0.42, -0.12, 1.25]), add(head(ROM), [0.05, -0.12, 0]), 34, [-0.04, 0, -0.1], [0, 0, 0], C.roman, C.niko) }],
  3: [{ f: C.niko, s: lin(add(head(NIK), [-0.38, -0.1, 1.6]), add(head(NIK), [-0.02, -0.1, 0]), 30, [0, 0, -0.06], [0, 0, 0], C.niko, C.end) }],
};
const TL = timeline({
  SHOTS, CAMS, WHIP_CUTS: {}, WHIPS: [], xfade: 0, KICKS: [], YAW: {}, FLY_WIN: {},
  DOF: [
    { id: 1, f: C.two, cInf: 6, focus: () => head(ROM) },
    { id: 2, f: C.roman, cInf: 14, focus: () => head(ROM) },
    { id: 3, f: C.niko, cInf: 14, focus: () => head(NIK) },
  ],
});

// ---------------- acting (people on twos) ----------------
const OPEN = A([0.34, 0.2], [0.62, -0.08], "open"), REST = A([0.3, 0.42], [0.32, 0.82], "open");
const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const f = f0 - (f0 % 2), t = f / FPS; // twos
  const out: Stage = { places: [], fx: [], sacks: [] };
  beginStage("interior", t, id, cam);
  // Roman: arms fly open on "Welcome" (reaction 2 f after the word), hold wide through "dream"
  const wide = smooth((f - 56) / 8);
  const armR = { ...REST, e: [lerp(REST.e[0], OPEN.e[0], wide), lerp(REST.e[1], OPEN.e[1], wide)] as [number, number], h: [lerp(REST.h[0], OPEN.h[0], wide), lerp(REST.h[1], OPEN.h[1], wide)] as [number, number] };
  const armL = { ...armR, e: [-armR.e[0], armR.e[1]] as [number, number], h: [-armR.h[0], armR.h[1]] as [number, number] };
  put(out, cam, t, ROMAN, "roman", 0, ...ROM, { expr: f < 56 ? "smile" : "relief_open", swaps: [56 / FPS], arms: { l: armL, r: armR }, speech: LINE, headUp: 0.03 * wide }, [0.55, 1]);
  // Niko: listens flat; on "dream" (f 106) his face goes to a dead stare, hidden in a blink; then the eyes slide right to the roach
  const drift = smooth((f - 124) / 10);
  put(out, cam, t, NIKO, "niko", 1, ...NIK, { expr: f < 106 ? "stern" : "annoyed", swaps: [106 / FPS], listen: LINE, look: f < 106 ? -0.55 : lerp(-0.2, 0.75, drift) }, [-0.5, 1]);
  return out;
};

// ---------------- world ----------------
type S = { pose?: (f: number) => void };
// the room in one named group kept out of the sight-line culler (it cut the back wall + ceiling; the lens is inside the room, nothing stands between it and a face)
const buildSet = (R: THREE.Object3D, kit: Parameters<typeof ROMAN_APT.build>[1]): S => { const g = new THREE.Group(); g.name = "apt"; R.add(g); ROMAN_APT.build(g, kit); return { pose: ROMAN_APT.pose }; };
const poseSet = (s: S, _id: number, f: number) => s.pose?.(f);

const film = (p: Partial<GradeParams>): GradeParams => ({ ky: [0.01, 0.07, 0.19, 0.46, 0.74, 0.9, 1], sat: [1.0, 1.06, 0.98], tintS: [0.035, -0.022], tintM: [0.004, -0.002], tintH: [-0.014, 0.012], vig: [0.4, 0.3], ...p });
const P: StoryPlug<S> = {
  TOTAL, SHOTS, CAMS, tl: TL, frame: [1920, 1080], mouth: { visemeAt, lineWords }, captionAt: () => undefined, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, KEEP_NEAR: ["apt"],
  look: {
    lights: { interior: { ...LIGHTS.interior, ...ROMAN_APT.tweak } },
    world: { interior: { ...LOOK.interior, ...ROMAN_APT.world } },
    grades: { interior: film({}) }, gradeStrength: { interior: 1 }, volumetricBy: { interior: ROMAN_APT.vol ?? 0 },
  },
};

mountLive(P, { preload: loadNikoTex });
