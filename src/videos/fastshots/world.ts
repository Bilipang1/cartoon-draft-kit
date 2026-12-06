// THE SHARED WORLD of this short: every place, built ONCE before the scenes (fast pipeline). Scene files read the marks
// and names from here and never edit this file; a prop only one scene needs goes in that scene's own build().
// Engine builders: dress.ts, trees3d.ts, kit3d.ts, build.ts (Batch, boxGeo, house...). Stand-ins stay stand-ins
// (`ph_<name>`, out/<name>/BLENDER_LIST.md); only HERO props (PLAN ## Solids build = hero) are polished.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit } from "../../engine/build";
import { grassHD, stoneHD } from "../../engine/paint";
import type { V3 } from "../../engine/math";
import type { Solid } from "../../engine/contact";

/** where people stand and things sit, per place: the scenes stage from these (never from numbers of their own) */
export const MARK = { hero: [0, 0, 0] as V3 };
/** every object the cast touches or walks round (PLAN.md ## Solids, same names) */
export const WORLD_SOLIDS: Solid[] = [];
export type World = Record<string, never>;
export const buildWorld = (R: THREE.Object3D, _kit: Kit): World => {
  const b = new Batch();
  b.add(new THREE.PlaneGeometry(120, 120, 1, 1).rotateX(-Math.PI / 2), lam("tplGround", () => ({ map: grassHD() })));
  b.add(boxGeo(V(-6, 0, -9), V(6, 3.2, -8), 2), lam("tplWall", () => ({ map: stoneHD() })));
  b.build(R);
  return {};
};
export const poseWorld = (_W: World, _id: number, _f: number, _t: number, _cam: THREE.PerspectiveCamera) => {};
