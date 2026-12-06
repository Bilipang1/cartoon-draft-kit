// ONE FILE PER SCENE (fast pipeline, 2026-11-21). Not engine code. A short on this layout is:
//   world.ts + people.ts   the shared sets, marks and cast outfits, built ONCE before the scenes (read-only for scene agents)
//   scenes/sNN.ts          one scene = one VO sentence: its SHOTS rows, its cameras, its staging, its own props / effects
//   scenes/index.ts        the list of scene files (written by scripts/scenes.mjs, never by hand)
//   plug.ts                makeFilm(SCENES, base): this file merges the scenes into the StoryPlug the engine reads
// So 3-4 scene agents can build at once: two agents never write the same file. `src/videos/<name>_sNN/` is the SOLO view
// of one scene (the same code with only that scene mounted): its page, look and gates run while another scene's file
// is broken mid-edit.
// How scenes meet (PLAN.md `join`): "cut" (default) or "dissolve" on a scene's first shot. A camera pose two scenes
// share is written in the PLAN as numbers; both scenes use them (camcheck catches a jump).
import * as THREE from "three";
import { FPS } from "../../engine/math";
import { timeline, Key, ShotDef, Dof } from "../../engine/camera";
import { beginStage, Stage, CamInfo } from "../../engine/act";
import type { StoryPlug } from "../../engine/plug";
import type { Kit } from "../../engine/build";
import type { Solid } from "../../engine/contact";
import type { Rec } from "./shots";

export type SceneShot = ShotDef & { join?: "cut" | "dissolve"; /** the PLAN row this take builds, when its id is not the row's (a row split in two takes) */ row?: number };
export type Scene<W = unknown, O = unknown> = {
  /** scene number = its file sNN.ts */
  n: number;
  shots: SceneShot[];
  /** per shot id: take(...recipes) from _fast/shots.ts */
  cams: Record<number, Key[]>;
  /** this scene's cast + effects for its shot id at frame f (beginStage is already called) */
  stage: (out: Stage, id: number, f: number, t: number, cam: CamInfo) => void;
  /** its own props / effects, built into a group that is only visible on this scene's frames */
  build?: (g: THREE.Group, kit: Kit, world: W) => O;
  pose?: (own: O, id: number, f: number, t: number, cam: THREE.PerspectiveCamera, world: W) => void;
  dof?: Dof[];
  /** impact kicks [frame, gain] */
  kicks?: [number, number][];
  solids?: Solid[];
  /** names of its meshes the near-lens culler must keep */
  keepNear?: string[];
  airOf?: (id: number, f: number, who: string) => unknown;
  floorOf?: (id: number) => number;
};
export type Base<W> = Pick<StoryPlug<unknown>, "TOTAL" | "mouth" | "captionAt" | "font"> & Partial<Pick<StoryPlug<unknown>, "look" | "FOREGROUND" | "memAt" | "SUN_SHOT" | "GROUPS">> & {
  buildWorld: (root: THREE.Object3D, kit: Kit) => W;
  poseWorld?: (world: W, id: number, f: number, t: number, cam: THREE.PerspectiveCamera) => void;
  solids?: Solid[]; keepNear?: string[];
};
type Set<W> = { W: W; own: { g: THREE.Group; o: unknown }[] };
const tag = (n: number) => "s" + String(n).padStart(2, "0");

/** merge the scene files into one film. solo = the SOLO view of some scenes (frames need not meet). */
export const makeFilm = <W>(scenes: Scene<W, any>[], base: Base<W>, solo = false) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const SC = [...scenes].sort((p, q) => p.shots[0].a - q.shots[0].a);
  const SHOTS: SceneShot[] = SC.flatMap((s) => s.shots), CAMS: Record<number, Key[]> = {}, own = new Map<number, Scene<W, any>>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  let at = solo ? SHOTS[0].a : 0;
  for (const s of SC) for (const sh of s.shots) {
    if (own.has(sh.id)) throw new Error(`film: shot id ${sh.id} is in ${tag(own.get(sh.id)!.n)} and ${tag(s.n)}`);
    if (!s.cams[sh.id]?.length) throw new Error(`film: ${tag(s.n)} has no camera for its shot ${sh.id}`);
    if (!solo && sh.a !== at) throw new Error(`film: ${tag(s.n)} shot ${sh.id} starts at f${sh.a} but the film is at f${at} (frames must meet)`);
    if (sh.b <= sh.a) throw new Error(`film: ${tag(s.n)} shot ${sh.id} has no frames (${sh.a}-${sh.b})`);
    at = sh.b; own.set(sh.id, s); CAMS[sh.id] = s.cams[sh.id];
  }
  if (!solo && at !== base.TOTAL) throw new Error(`film: the scenes end at f${at}, TOTAL is ${base.TOTAL}`);
  /** every recipe a take was made from: the subject each shot promises (scripts/framecheck.mjs) */
  const FRAMED = SHOTS.flatMap((sh) => ((CAMS[sh.id] as Key[] & { recs?: Rec[] }).recs ?? []).map((rec) => ({ id: sh.id, rec })));
  const DOF: Dof[] = SHOTS.flatMap((sh) => {
    const mine = (own.get(sh.id)!.dof ?? []).filter((d) => d.id === sh.id); if (mine.length) return mine;
    const fr = FRAMED.filter((x) => x.id === sh.id && x.rec.focus);
    return fr.length ? fr.map((x, i): Dof => ({ id: sh.id, f: i ? x.rec.a : sh.a, cInf: 2.5, focus: x.rec.focus })) : [{ id: sh.id, f: sh.a, cInf: 0 }];
  });
  const tl = timeline({ SHOTS, CAMS, WHIP_CUTS: {}, WHIPS: [], KICKS: SC.flatMap((s) => (s.kicks ?? []).map(([f, g]): [number, number] => [f / FPS, g])), YAW: {}, FLY_WIN: {}, DOF, xfade: 8 });
  for (const sh of SHOTS) if (sh.join !== "dissolve") tl.XFADE[sh.id] = 0;
  const STORY: StoryPlug<Set<W>> = {
    TOTAL: base.TOTAL, SHOTS, CAMS, tl, mouth: base.mouth, captionAt: base.captionAt, font: base.font, look: base.look, FOREGROUND: base.FOREGROUND, memAt: base.memAt, SUN_SHOT: base.SUN_SHOT, GROUPS: base.GROUPS,
    stage: (id, f, cam) => { const out: Stage = { places: [], fx: [] }, sh = tl.shotOf(id); beginStage(sh.light, f / FPS, id, cam); own.get(sh.id)?.stage(out, sh.id, f, f / FPS, cam); return out; },
    buildSet: (root, kit) => { const W = base.buildWorld(root, kit); return { W, own: SC.map((s) => { const g = new THREE.Group(); g.name = tag(s.n); root.add(g); return { g, o: s.build?.(g, kit, W) }; }) }; },
    poseSet: (S, id, f, t, cam) => { base.poseWorld?.(S.W, id, f, t, cam); SC.forEach((s, i) => { const on = own.get(id) === s; S.own[i].g.visible = on; if (on) s.pose?.(S.own[i].o, id, f, t, cam, S.W); }); },
    KEEP_NEAR: [...(base.keepNear ?? []), ...SC.flatMap((s) => s.keepNear ?? [])],
  };
  return {
    STORY, FRAMED, SOLIDS: [...(base.solids ?? []), ...SC.flatMap((s) => s.solids ?? [])] as Solid[],
    airOf: (id: number, f: number, who: string) => own.get(id)?.airOf?.(id, f, who),
    floorOf: (id: number) => own.get(id)?.floorOf?.(id) ?? 0,
    /** take ids that are planned face close-ups (camcheck --face) */
    FACE: [...new Set(FRAMED.filter((x) => x.rec.face).map((x) => x.id))],
    /** take id -> PLAN row id, for rows split into two takes (plan_check) */
    ROWS: Object.fromEntries(SHOTS.map((sh) => [sh.id, sh.row ?? sh.id])) as Record<number, number>,
    SCENES: SC.map((s) => ({ n: s.n, a: s.shots[0].a, b: s.shots[s.shots.length - 1].b, ids: s.shots.map((x) => x.id) })),
  };
};
