// The hero prop as an instanced set (scene 1, 2026-11-10): N "Smooth" chocolate pudding 4-packs (4 cups with the printed
// label band + foil lids on a low card tray), one InstancedMesh per part so a shelf, a cart heap and a checkout pile of
// 60-200 packs stay cheap. Same look as hook.ts makePack.
import * as THREE from "three";
import { twoTone } from "../../engine/shade";

type XYZ = [number, number, number];
let labelTex: THREE.Texture | null = null;
const labelT = () => labelTex ??= (() => {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d")!;
  g.fillStyle = "#6a3a22"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#8a5232"; g.fillRect(0, 0, 256, 10); g.fillStyle = "#f1e2c4";
  g.font = "bold italic 30px Georgia"; for (const x of [6, 134]) g.fillText("Smooth", x, 42); g.fillStyle = "#e8b84a"; g.fillRect(0, 54, 256, 4);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; return tx;
})();
const CUP = new THREE.CylinderGeometry(0.043, 0.036, 0.075, 18, 1, false).translate(0, 0.0375, 0);
const LID = new THREE.CylinderGeometry(0.046, 0.046, 0.006, 18).translate(0, 0.078, 0);
const TRAY = new THREE.BoxGeometry(0.198, 0.022, 0.198).translate(0, 0.012, 0);
const OFF: [number, number][] = [[-0.049, -0.049], [0.049, -0.049], [-0.049, 0.049], [0.049, 0.049]];
export const PACK_H = 0.082;

export class PackSet {
  readonly n: number; private cups: THREE.InstancedMesh; private lids: THREE.InstancedMesh; private trays: THREE.InstancedMesh;
  private m = new THREE.Matrix4(); private c = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private v = new THREE.Vector3(); private s = new THREE.Vector3();
  constructor(root: THREE.Object3D, n: number) {
    this.n = n;
    const mk = (g: THREE.BufferGeometry, mat: THREE.Material, k: number) => { const im = new THREE.InstancedMesh(g, mat, k); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; root.add(im); return im; };
    this.cups = mk(CUP, twoTone(new THREE.MeshLambertMaterial({ map: labelT() })), 4 * n);
    this.lids = mk(LID, twoTone(new THREE.MeshLambertMaterial({ color: "#9a6236" })), 4 * n); // chocolate foil: a pile of white lids read as rubble
    this.trays = mk(TRAY, twoTone(new THREE.MeshLambertMaterial({ color: "#7a4a2c" })), n);
  }
  /** pose pack i (null = hidden) */
  set(i: number, at: XYZ | null, rot: XYZ = [0, 0, 0]) {
    if (!at) this.m.makeScale(0, 0, 0);
    else { this.q.setFromEuler(this.e.set(rot[0], rot[1], rot[2])); this.m.compose(this.v.set(...at), this.q, this.s.set(1, 1, 1)); }
    this.trays.setMatrixAt(i, this.m);
    for (let k = 0; k < 4; k++) { this.c.makeTranslation(OFF[k][0], 0, OFF[k][1]).premultiply(this.m); this.cups.setMatrixAt(4 * i + k, this.c); this.lids.setMatrixAt(4 * i + k, this.c); }
  }
  commit() { for (const im of [this.cups, this.lids, this.trays]) im.instanceMatrix.needsUpdate = true; }
}

/** a heap of n slots in a cart basket (centre b = basket floor), a pyramid that rises over the rim: 6 per layer, then fewer */
export const heapSlots = (b: XYZ, n: number, seed = 1, tower = false): { at: XYZ; rot: XYZ }[] => { // tower: 6 a layer all the way up (a teetering column over the rim)
  const out: { at: XYZ; rot: XYZ }[] = []; let layer = 0;
  const h = (i: number) => { const v = Math.sin(i * 91.7 + seed * 13.1) * 43758.5453; return v - Math.floor(v); };
  while (out.length < n) {
    const cap = tower ? (n - out.length < 6 ? n - out.length : 6) : layer < 5 ? 6 : layer < 7 ? 5 : layer < 9 ? 4 : layer < 11 ? 3 : layer < 13 ? 2 : 1;
    const cols = cap >= 4 ? 2 : 1, rows = Math.ceil(cap / cols);
    for (let j = 0; j < cap && out.length < n; j++) {
      const cx = cols === 2 ? ((j % 2) - 0.5) * 0.17 : 0, rz = (Math.floor(j / cols) - (rows - 1) / 2) * 0.2;
      const k = out.length;
      out.push({ at: [b[0] + cx + (h(k) - 0.5) * (tower ? 0.03 + 0.004 * layer : 0.04), b[1] + layer * 0.075, b[2] + rz + (h(k + 50) - 0.5) * (tower ? 0.03 + 0.004 * layer : 0.04)], rot: [(h(k + 7) - 0.5) * 0.3, (h(k + 9) - 0.5) * 1.2, (h(k + 11) - 0.5) * 0.3] });
    }
    layer++;
  }
  return out;
};
