// Edison vs Tesla: the bolts of takes F-L, as requests for fxA's bolt streaks (fxA draws them).
import type * as THREE from "three";
import { boardBolts, wireBolts, BoltReq } from "./takeF";
import { iBolts } from "./takeI";
import { jBolts } from "./takeJ";
const tmp = { x: 0, z: 0 };
export const lateBolts = (f: number, cam: THREE.Camera | null): BoltReq[] => {
  if (f < 800) return [];
  const out: BoltReq[] = [];
  boardBolts(f, out); wireBolts(f, out); iBolts(f, out);
  let R: [number, number] | null = null;
  if (cam) { const e = cam.matrixWorld.elements; tmp.x = e[0]; tmp.z = e[2]; const l = Math.hypot(tmp.x, tmp.z) || 1; R = [tmp.x / l, tmp.z / l]; } // the lens's right axis
  jBolts(f, R, out);
  return out;
};
