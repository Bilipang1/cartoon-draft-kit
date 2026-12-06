// The story plug (2026-11-11): everything a short gives the shared engine. The engine never imports a story; each
// short builds one StoryPlug and its Bridge passes it in. One plug is active per render (setPlug in BridgeShort).
import type * as THREE from "three";
import type { Kit } from "./build";
import type { CamInfo, Stage } from "./act";
import type { Key, ShotDef, Timeline } from "./camera";
import type { Mouth } from "./mouth";
import type { Caption } from "./captions";
import { FRAME, type V3 } from "./math";
import type { LightName, LightPreset, WorldLook } from "./lights";
import type { GradeParams } from "./grade";

/** a short's own look (lights, sky / world look, grade) per light preset; anything left out uses the engine default
 *  (Cat Army r15, user-approved). E.g. Harald's Sicily day = { lights: { day: ... }, grades: { day: GRADE_SICILY } }. */
export type StoryLook = {
  lights?: Partial<Record<LightName, LightPreset>>;
  world?: Partial<Record<LightName, WorldLook>>;
  grades?: Partial<Record<LightName, GradeParams>>;
  gradeStrength?: Partial<Record<LightName, number>>;
  /** volumetric sunlight: in-scatter per metre of sunlit air on day shots (default 0.04 = Harald r5; 0 = off) */
  volumetric?: number;
  /** the day soft-glow [intensity, threshold] (default Harald v4 [0.34, 0.78]; other lights stay [0.3, 0.85]) */
  dayGlow?: [number, number];
  /** per-light overrides (Pudding r5, 2026-11-12): volumetric in-scatter per light (wins over `volumetric` x the engine's
   *  per-light factors) and the soft-glow [intensity, threshold] per light (wins over dayGlow) */
  volumetricBy?: Partial<Record<LightName, number>>;
  glowBy?: Partial<Record<LightName, [number, number]>>;
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts kitClone() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };

export type StoryPlug<S = unknown> = {
  TOTAL: number;
  /** output frame [width, height] (default 1080x1920; Niko long form = 1920x1080) */
  frame?: [number, number];
  SHOTS: ShotDef[];
  CAMS: Record<number, Key[]>;
  tl: Timeline;
  mouth: Pick<Mouth, "visemeAt" | "lineWords">;
  captionAt: (f: number) => Caption | undefined;
  /** subtitle font file under public/ */
  font: string;
  /** the cast + effects for shot id at frame f */
  stage: (id: number, f: number, cam: CamInfo) => Stage;
  /** build the story's sets into the world root (after sky, sun and clouds; before FOREGROUND) */
  buildSet: (root: THREE.Object3D, kit: Kit) => S;
  /** pose the story's moving set pieces for shot id at frame f */
  poseSet?: (set: S, id: number, f: number, t: number, cam: THREE.PerspectiveCamera) => void;
  /** story objects the audit views treat like sky (hidden in mask / occ) */
  auditSky?: (set: S) => THREE.Object3D[];
  FOREGROUND?: Fg[];
  /** a lens fly-through [from, to] frames: left out of near-lens culling paths (Harald r5) */
  FLY_THRU?: [number, number];
  /** set group names whose meshes are never hidden by the near-lens prop culler (story props the lens frames on purpose) */
  KEEP_NEAR?: string[];
  /** set group names (Object3D.name) a shot may hide with ShotDef.hide */
  GROUPS?: string[];
  /** the memory look 0..1 per shot + frame (desaturated, warm sepia lift; Harald r1) */
  memAt?: (id: number, f: number) => number;
  /** this short's own look settings (see StoryLook) */
  look?: StoryLook;
  /** this story's post-chain defaults (Doom style: { ink: false, lens: false }); ?post= in the URL still wins */
  post?: Partial<import("./frame").PostToggles>;
  /** per-shot sun override (az / el degrees) */
  SUN_SHOT?: Record<number, { az?: number; el?: number }>;
};

let P: StoryPlug<any> | null = null; // eslint-disable-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const setPlug = (p: StoryPlug<any>) => { P = p; [FRAME.W, FRAME.H] = p.frame ?? [1080, 1920]; };
/** the active plug, or null outside a short (cast / turn sheets) */
export const plugIfSet = () => P;
export const plug = () => {
  if (!P) throw new Error("engine: no story plug set (call setPlug in the short's Bridge)");
  return P;
};
