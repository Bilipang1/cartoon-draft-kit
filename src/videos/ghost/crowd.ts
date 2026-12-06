// v7 (user note #31: "show the army of his and increase the number of soldiers"): far ranks as ONE instanced impostor
// mesh, so the army can run into the thousands. Each instance is a frozen card (far crowds are frozen, CORE §5) drawn ONCE
// with the engine's own bodyFront + the short's soldier outfits into an atlas; the y-billboard turns to the lens per frame.
// Near ranks (inside NEAR m of the lens) stay real engine cards (cast.ts), so faces, blinks and guns read up close.
import * as THREE from "three";
import { Pen, bodyFront } from "../../engine/toon";
import { HSIDE, HEADROOM, SU } from "../../engine/act";
import { NOINK } from "../../engine/ink";
import { soldier, oldMan, boy } from "./people";

export type CrowdBlock = { o: [number, number]; dir: [number, number]; rows: number; cols: number; sp: number; skip?: (x: number, z: number) => boolean };
/** A "half of Germany": his army packing the meadow north-west of the general's table (behind him from Hitler's side), facing the pair; spots on the tent, the Tiger, the farmhouse, haystacks and fences are left out */
export const ARMY_A: CrowdBlock[] = [{ o: [-20, 31], dir: [0.76, -0.65], rows: 56, cols: 24, sp: 1.3, skip: (x, z) =>
  z < 25 || Math.hypot(x + 16, z - 27) < 4.2 || Math.hypot(x + 14.2, z - 24.2) < 2 || Math.hypot(x + 21, z - 22.5) < 4.5 || (Math.abs(x + 24) < 5.5 && Math.abs(z - 36) < 4.5)
  || Math.hypot(x + 58, z - 33) < 3.5 || (x < -39 && Math.abs(z - 31) < 0.8) || z > 56 }];
/** every spot of a block list (the same order + jitter as buildCrowd), for the real near cards in cast.ts */
export const spotsOf = (blocks: CrowdBlock[]) => {
  const out: [number, number, number][] = []; let n = 0;
  blocks.forEach((K) => { const side: [number, number] = [-K.dir[1], K.dir[0]];
    for (let r = 0; r < K.rows; r++) for (let c = 0; c < K.cols; c++) {
      const j = Math.sin((n + 1) * 12.9898) * 43758.5, jit = (j - Math.floor(j) - 0.5) * 0.4, s = (c - (K.cols - 1) / 2) * K.sp + jit;
      const x = K.o[0] - K.dir[0] * r * K.sp + side[0] * s, z = K.o[1] - K.dir[1] * r * K.sp + side[1] * s;
      if (K.skip?.(x, z)) continue; out.push([x, z, n]); n++;
    } });
  return out;
};
export const NEAR = 4; // v8: was 24 (holes in the army on the closer crane; no near cards are drawn) // metres: closer than this, the instance hides and cast.ts draws a real card (same spot, same outfit)

const CW = 240, CH = Math.round((240 * (1000 + HEADROOM)) / (600 + 2 * HSIDE)); // one atlas cell (the engine's far tier)
const VARS = 8;
/** the outfit of crowd member i: 3 in 4 soldiers, the rest Volkssturm (old men / boys), as in v5 */
export const crowdOutfit = (i: number) => (i % 4 === 1 ? (i % 3 === 2 ? boy(i) : oldMan(i)) : soldier(i));
const atlas = () => {
  const cv = document.createElement("canvas"); cv.width = CW * VARS; cv.height = CH; const g = cv.getContext("2d")!;
  const k = CW / (600 + 2 * HSIDE);
  for (let v = 0; v < VARS; v++) {
    g.setTransform(k, 0, 0, k, v * CW, 0); g.translate(HSIDE, HEADROOM);
    bodyFront(new Pen(g), crowdOutfit(v), { expr: v % 3 === 0 ? "grin" : "stern", seed: (v % 7) + 1 } as Parameters<typeof bodyFront>[2]);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

export type Crowd = { mesh: THREE.InstancedMesh; at: [number, number, number, number][] };
/** blocks -> one instanced mesh; at[i] = [x, y, z, variant] */
export const buildCrowd = (R: THREE.Object3D, blocks: CrowdBlock[], hAt: (x: number, z: number) => number): Crowd => {
  const at: Crowd["at"] = spotsOf(blocks).map(([x, z, n]) => [x, hAt(x, z), z, n % VARS]);
  const W = (600 + 2 * HSIDE) * SU, H = (1000 + HEADROOM) * SU;
  const geo = new THREE.PlaneGeometry(W, H).translate(0, (975 - (1000 - HEADROOM) / 2) * SU, 0);
  const vi = new Float32Array(at.length); at.forEach((a, i) => (vi[i] = a[3]));
  geo.setAttribute("vVar", new THREE.InstancedBufferAttribute(vi, 1));
  const mat = new THREE.MeshBasicMaterial({ map: atlas(), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.92, 0.95) }); // the cards draw their own light
  mat.onBeforeCompile = (s) => { // pick this instance's atlas cell
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float vVar;")
      .replace("#include <uv_vertex>", `#include <uv_vertex>\nvMapUv = vec2((uv.x + vVar) / ${VARS.toFixed(1)}, uv.y);`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, at.length);
  mesh.layers.set(NOINK); mesh.frustumCulled = false; mesh.visible = false;
  R.add(mesh);
  return { mesh, at };
};
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), S0 = new THREE.Vector3(0, 0, 0), UP = new THREE.Vector3(0, 1, 0);
/** y-billboard every instance to the lens; the ones inside NEAR are hidden (real cards stand there) */
export const poseCrowd = (C: Crowd, show: boolean, cam: THREE.Vector3) => {
  C.mesh.visible = show; if (!show) return;
  C.at.forEach(([x, y, z], i) => {
    const near = Math.hypot(x - cam.x, z - cam.z) < NEAR;
    Q.setFromAxisAngle(UP, Math.atan2(cam.x - x, cam.z - z));
    M.compose(P.set(x, y, z), Q, near ? S0 : S1); C.mesh.setMatrixAt(i, M);
  });
  C.mesh.instanceMatrix.needsUpdate = true;
};
