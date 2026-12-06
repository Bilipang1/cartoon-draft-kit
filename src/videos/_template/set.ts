// The short's world: build it from real reference photos of the place + period (CORE §6), densely dressed (refs 07 / 14).
// Engine builders: dress.ts (crates, amphorae, baskets, braziers, torches, awnings, stalls, fences, doors, windows...),
// trees3d.ts (ref-07 trees, ground cover), kit3d.ts (props), build.ts (Batch, boxGeo, house...). This placeholder is
// ground, a wall and a little dressing.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit } from "../../engine/build";
import { grassHD, stoneHD } from "../../engine/paint";
import { crates, stonePile } from "../../engine/dress";

export type TemplateSet = Record<string, never>;
export const buildSet = (R: THREE.Object3D, _kit: Kit): TemplateSet => {
  const b = new Batch();
  b.add(new THREE.PlaneGeometry(120, 120, 1, 1).rotateX(-Math.PI / 2), lam("tplGround", () => ({ map: grassHD() })));
  b.add(boxGeo(V(-6, 0, -9), V(6, 3.2, -8), 2), lam("tplWall", () => ({ map: stoneHD() })));
  crates(b, -3.4, 0, -6.5, 0.3, 4);
  stonePile(b, 3.2, 0, -6.8, 6, 9);
  b.build(R);
  return {};
};
export const poseSet = (_S: TemplateSet, _id: number, _f: number, _t: number, _cam: THREE.PerspectiveCamera) => {};
