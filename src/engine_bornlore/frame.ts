// One shot view's per-frame work, shared by both entries: the Remotion Bridge (Bridge.tsx) and the VideoHub live page
// (live.ts). Moved out of Bridge.tsx unchanged (2026-11-13) so the two can never drift apart: makeFx builds the post
// effects, postChain is their order (see Bridge.tsx header for why), poseFrame poses the world + the effects for frame f.
import * as THREE from "three";
import { BlendFunction, BloomEffect, Effect, Pass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, InkOptions, noInkFallback } from "./ink";
import { LensBlur, GrainEffect, ZoomBlurEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { plug } from "./plug";
import { gradeOf, gradeStrengthOf } from "./look";
import { VolumetricEffect } from "./volumetric";

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
export type View = "full" | "geo" | "mask" | "occ" | "normals";
export type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean; view: View;
  inkOpts?: InkOptions }; // inkOpts: ink tuning overrides for test stills
export const ALL_ON: PostToggles = { ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, view: "full" };

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

/** r15 soft glow: a second, faint bloom that only lifts the brightest lit highlights into a wide halo (the cinematic
 *  "diffusion" look); its own MIP chain is fixed at 540x960 like makeBloom, so it is the same at every output size */
const makeGlow = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.3, luminanceThreshold: 0.85, luminanceSmoothing: 0.35, mipmapBlur: true, levels: 8, radius: 0.85 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

export const makeFx = (scene: THREE.Scene, camera: THREE.PerspectiveCamera, on: PostToggles) => ({
  ink: new InkPass(scene, camera, on.inkOpts),
  lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
  bloom: makeBloom(),
  glow: makeGlow(), // r15: soft highlight glow (sunlit stone, gold, flames), wide and faint
  tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
  grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  zoom: new ZoomBlurEffect(), // r13: forward-flight streaks (ref 13 fly)
  vol: new VolumetricEffect(), // Harald r8: sunlit air carved by the real shadow map + a sun-tracking lens flare (plug.look.volumetric)
  grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
});
export type Fx = ReturnType<typeof makeFx>;

/** the post effects in pass order (Bridge.tsx header: PASS ORDER RULE) */
export const postChain = (fx: Fx, on: PostToggles): (Effect | Pass)[] => ([
  on.lens && on.pre ? fx.lens.pre : null,
  on.lens ? fx.lens.main : null,
  on.ink ? fx.ink : null,
  on.bloom ? fx.bloom : null,
  on.bloom ? fx.glow : null,
  (plug().look?.volumetric ?? 0.04) || plug().look?.volumetricBy ? fx.vol : null,
  fx.tone,
  on.grade ? fx.grade : null,
  on.lens ? fx.zoom : null,
  on.grain ? fx.grain : null,
] as (Effect | Pass | null)[]).filter((x): x is Effect | Pass => !!x);

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
export type DebugCam = { pos: [number, number, number]; look: [number, number, number] };

/** pose the world, the lens and every effect for frame f of shot id. Returns true for the audit views (no post chain). */
export const poseFrame = (world: World, fx: Fx, on: PostToggles, target: THREE.Vector3, id: number, f: number,
  cam: THREE.PerspectiveCamera, scene: THREE.Scene, dbg?: DebugCam): boolean => {
  target.copy(world.update(id, f, cam, scene));
  // test stills only: inputProps `{ debugCam: { pos, look } }` views the set from any point (world previews)
  if (dbg) { cam.position.set(...dbg.pos); cam.lookAt(...dbg.look); cam.updateMatrixWorld(); target.set(...dbg.look); }
  noInkFallback(world.root);
  if (on.view === "mask" || on.view === "occ" || on.view === "normals") {
    world.auditView(on.view, f, cam, scene);
    return true;
  }
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = plug().tl.dofAt(f, id);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  fx.ink.setLens({ focus: fx.lens.focus, cInf: on.lens ? d.cInf : 0, nearScale: fx.lens.nearScale, maxCoC: fx.lens.maxCoC });
  { const lt = plug().tl.shotOf(id).light; gradeFor(fx.grade, lt, gradeOf(lt), gradeStrengthOf(lt)); }
  fx.zoom.strength = plug().tl.zoomAt(id, f);
  const VOL = plug().look?.volumetric ?? 0.04;
  { const lt = plug().tl.shotOf(id).light, day = lt === "day", g = plug().look?.dayGlow ?? [0.34, 0.78], gb = plug().look?.glowBy?.[lt];
    fx.glow.intensity = gb ? gb[0] : day ? g[0] : 0.3; fx.glow.luminanceMaterial.threshold = gb ? gb[1] : day ? g[1] : 0.85; } // Harald v4; glowBy = Pudding r5
  if (VOL || plug().look?.volumetricBy) { const lt = plug().tl.shotOf(id).light, vb = plug().look?.volumetricBy?.[lt]; cam.updateMatrixWorld();
    fx.vol.setFrame(scene, cam, world.hazeCenter(id), world.hazeDir(id), lt === "golden" ? "#ffc890" : lt === "nightin" ? "#9fb6ff" : "#ffe2b0",
      vb ?? (lt === "day" ? VOL : lt === "golden" ? VOL * 0.16 : lt === "interior" ? VOL * 17.6 : lt === "nightin" ? VOL * 7.2 : 0), lt === "day" || lt === "golden"); }
  fx.grain.seed = f; // deterministic per frame
  return false;
};

/** the per-shot CSS filter (memory look + ShotDef.css), the same string the Bridge puts on a shot's canvas */
const memFilter = (m: number) => (m > 0.01 ? `saturate(${(1 - 0.55 * m).toFixed(3)}) sepia(${(0.3 * m).toFixed(3)}) brightness(${(1 + 0.03 * m).toFixed(3)})` : undefined);
export const shotFilter = (id: number, f: number) => [memFilter(plug().memAt?.(id, f) ?? 0), plug().tl.shotOf(id).css].filter(Boolean).join(" ") || undefined;
