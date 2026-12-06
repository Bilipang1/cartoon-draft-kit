// THE SHARED WORLD of the toy (fast pipeline test, 2026-11-21): the garden behind a long government building, with a
// bunker hatch in the lawn. Built ONCE; scene files read the marks and names and never edit this file.
// Everything here is a stand-in for Blender (ph_ names in out/fasttoy/BLENDER_LIST.md). Notes: out/fasttoy/WORLD.md.
import * as THREE from "three";
import { Batch, Kit } from "../../engine/build";
import { grassHD } from "../../engine/paint";
import { lam } from "../../engine/build";
import type { V3 } from "../../engine/math";
import type { Solid } from "../../engine/contact";
import { block } from "../_fast/standin";

/** where people stand and things sit. The lens looks at the garden from the +z side (the building is at -z). */
export const MARK = {
  /** the garden door in the building front: he runs out of it */
  door: [-6, 0, -19.4] as V3,
  /** the middle of the hatch collar (the hole is 1.1 m across, the collar top is 0.4 m up) */
  hatch: [0, 0, 0] as V3,
  /** the lawn spot at the hatch's edge where he stops and climbs in (on the building side of it) */
  hatchEdge: [-0.3, 0, -1.2] as V3,
  /** where the bomb's nose hits the lawn */
  bombHit: [1.6, 0, -0.9] as V3,
};
/** sizes scene files may need */
export const SIZE = { building: [44, 12, 8] as V3, buildingAt: [0, 6, -24] as V3, hatch: [1.6, 0.4, 1.6] as V3, lid: [1.5, 0.12, 1.5] as V3 };
export const WORLD_SOLIDS: Solid[] = [
  { kind: "box", c: [0, 0.2, 0], h: [0.8, 0.2, 0.8], name: "hatch" },
  { kind: "box", c: [0, 1.1, -0.9], h: [0.75, 0.7, 0.15], name: "lid" }, // the open lid, standing on the far edge
];
/** the sun behind the lens (the lens is on the +z side): put `sunW: SUN` on every shot, or the building front and the hatch are in shade */
export const SUN: V3 = [0.35, 0.8, 0.5];
export type World = { lid: THREE.Mesh };

const put3 = (R: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number) => { m.position.set(x, y, z); R.add(m); return m; };
export const buildWorld = (R: THREE.Object3D, _kit: Kit): World => {
  const b = new Batch();
  b.add(new THREE.PlaneGeometry(400, 400, 1, 1).rotateX(-Math.PI / 2), lam("toyLawn", () => ({ map: grassHD() })));
  b.build(R);
  // the long building (front face at z = -20) with a row of windows and the garden door
  put3(R, block("ph_building", SIZE.building, "#b9ad98"), ...SIZE.buildingAt);
  put3(R, block("ph_roof", [45, 1.2, 9], "#6d6259"), 0, 12.6, -24);
  for (let i = -5; i <= 5; i++) for (const y of [3.4, 8.2]) if (!(i === -1 && y < 5)) put3(R, block("ph_window", [1.6, 2.6, 0.2], "#3d4c63"), i * 3.6 - 0.6, y, -19.95);
  put3(R, block("gardendoor", [1.8, 2.6, 0.25], "#5a3a22"), MARK.door[0], 1.3, -19.9);
  put3(R, block("ph_steps", [3.2, 0.3, 1.2], "#8f8577"), MARK.door[0], 0.15, -19.2);
  // the hatch: a concrete collar with a dark hole, the steel lid standing open on its far (-z) edge
  // (wave 1 note, scene 01 NEEDS: the collar was one solid block, so he sank into grey and bugcheck called it a CLIP)
  // now a RING of four walls round a dark opening: the hole is real, 1.1 m across, its dark floor just over the lawn
  for (const [x, z, w, d] of [[0, 0.675, 1.6, 0.25], [0, -0.675, 1.6, 0.25], [0.675, 0, 0.25, 1.1], [-0.675, 0, 0.25, 1.1]] as const) put3(R, block("hatch", [w, 0.4, d], "#8b8e93"), MARK.hatch[0] + x, 0.2, MARK.hatch[2] + z);
  put3(R, block("ph_hatchhole", [1.1, 0.06, 1.1], "#07090c"), MARK.hatch[0], 0.14, MARK.hatch[2]); // 0.14 up: at 0.03 the lawn drew over it (look, wave 1)
  const lid = block("lid", SIZE.lid, "#4f565e"); lid.geometry.translate(0, 0, SIZE.lid[2] / 2); // pivot on its hinge edge
  put3(R, lid, MARK.hatch[0], 0.42, MARK.hatch[2] - 0.75); lid.rotation.x = -1.9; // open, leaning back toward the building
  // three trees and a bench on the lawn
  for (const [x, z] of [[-9, -6], [8, -9], [11, 3]] as const) { put3(R, block("ph_trunk", [0.5, 3.4, 0.5], "#5c4330"), x, 1.7, z); put3(R, block("tree", [3.4, 3.6, 3.4], "#2f7d3a"), x, 5, z); }
  put3(R, block("ph_bench", [1.8, 0.5, 0.5], "#6b4a2b"), 4.5, 0.25, -4);
  return { lid };
};
/** the lid is the shared set's moving part: a scene shuts it by setting world.lid.rotation.x (-1.9 open, 0 shut) in its pose() */
export const poseWorld = (W: World, _id: number, _f: number, _t: number, _cam: THREE.PerspectiveCamera) => { W.lid.rotation.x = -1.9; };
