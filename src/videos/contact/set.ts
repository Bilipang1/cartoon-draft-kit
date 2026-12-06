import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit } from "../../engine/build";
import { grassHD } from "../../engine/paint";
import { CASES } from "./scene";
export type ContactSet = Record<string, never>;
const COL: Record<string, string> = { crate: "#b07a44", counter: "#7a5236", stool: "#9a3a2a", shelf: "#c89a5a", wall: "#d8cdb8", crateL: "#b07a44", crateR: "#a06a3a", beam: "#6a4a2e", crate7: "#b07a44" };
export const buildSet = (R: THREE.Object3D, _kit: Kit): ContactSet => {
  const b = new Batch();
  b.add(new THREE.PlaneGeometry(200, 60, 1, 1).rotateX(-Math.PI / 2).translate(36, 0, 0), lam("cbGround", () => ({ map: grassHD() })));
  for (const c of CASES) for (const s of c.solids) if (s.kind === "box") {
    const m = lam("cb_" + s.name, () => ({ color: COL[s.name!] ?? "#a07040" }));
    b.add(boxGeo(V(s.c[0] - s.h[0], s.c[1] - s.h[1], s.c[2] - s.h[2]), V(s.c[0] + s.h[0], s.c[1] + s.h[1], s.c[2] + s.h[2]), 0, true), m);
  }
  b.build(R);
  return {};
};
export const poseSet = (_S: ContactSet, _id: number, _f: number, _t: number, _cam: THREE.PerspectiveCamera) => {};
