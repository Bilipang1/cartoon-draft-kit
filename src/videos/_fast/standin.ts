// Stand-in props for scene files (fast pipeline). Real props are BLENDER's job: in three.js a prop is a real-size,
// readable block named ph_<name> (and listed in out/<name>/BLENDER_LIST.md). Only HERO props get a real model.
import * as THREE from "three";
import type { Box } from "./shots";

/** a named real-size block; its origin is the box centre */
export const block = (name: string, size: [number, number, number], color: string): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshLambertMaterial({ color }));
  m.name = name; m.castShadow = m.receiveShadow = true; return m;
};
/** put a mesh on a box (centre) */
export const onBox = (m: THREE.Object3D, b: Box) => { m.position.set(...b.c); return m; };
