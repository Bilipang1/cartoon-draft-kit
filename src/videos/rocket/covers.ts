// V-2 ride plan v1: the full-frame covers over the joins (smoke, dirt, cloud, fireball, the binocular glass + twin circles,
// the grey-out). Real meshes 0.6 m in front of the lens (on the ink layer), so the world's ink lines never show through
// them (v1 check: as see-through fx cards the line art drew over the smoke / dirt / cloud). Drawn by set.ts poseSet in
// whichever take is on screen, so a dissolve is covered from both sides.
import * as THREE from "three";
import { B, ss } from "./moves";
import { NOINK } from "../../engine/ink";

export type CoverK = "smoke" | "dirt" | "cloud" | "fire" | "glass" | "twin" | "grey";
const hsh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** every cover active at frame f: kind, opacity, opening (twin) */
// PLAN_v2 (user notes #241, #256: "random ass frame"): no full-frame covers anywhere. The v1 schedule is gone; S7 gets its
// own binocular iris (ref Mirror 18.2-20.4) when it is rebuilt.
export const coversAt = (f: number): { k: CoverK; a: number; open: number }[] => [
  // S7 (PLAN_v2, ref Mirror 18.2-20.4): the binocular iris: twin circles grow out of Churchill's lenses (826-832), the launch seen
  // through them, then they open out to the full frame for the sky ride-along (940-946). The only full-frame matte in the film.
  { k: "twin" as CoverK, a: f >= 824 && f < 848 ? 1 : 0, open: 0.25 + 0.37 * ss(f, 823, 829) + 0.38 * ss(f, 836, 847) } /* r22 (#341 "the black binoculars stay here again"): a short look only (824-847), opening out before the goggles */ /* r21 (#326 #330 "too short"): the POV holds through the goggles + mask, opening out into the ride at 890 */ /* r17 (#276): open out into the seat take */ /* r16b: big circles, little matte */, // r16 (#276): a short look
].filter((c) => c.a > 0.01);

const draw = (g: CanvasRenderingContext2D, k: CoverK, open: number) => {
  g.clearRect(0, 0, 512, 512); g.save(); g.scale(2, 2);
  if (k === "glass") { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "#3a3a78"); gr.addColorStop(0.7, "#22244a"); gr.addColorStop(1, "#1a1428"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  else if (k === "grey") { const gr = g.createRadialGradient(128, 128, 40, 128, 128, 150); gr.addColorStop(0, "rgba(20,20,30,0)"); gr.addColorStop(1, "rgba(20,20,30,1)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  else if (k === "twin") {
    g.fillStyle = "#1c1426"; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = "destination-out"; const r = 14 + 222 * open; /* dark plum (ref), from a pinpoint */
    g.save(); g.translate(0, 128); g.scale(1, 9 / 16); g.translate(0, -128); // the plane is stretched to 9:16: squash so the holes stay round
    for (const x of [128 - 0.36 * r - 30 * (1 - open), 128 + 0.36 * r + 30 * (1 - open)]) { const gr = g.createRadialGradient(x, 128, r * 0.85, x, 128, r); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, 128, r, 0, 7); g.fill(); }
    g.restore();
  } else {
    const col = { smoke: ["#b8b2b4", "#8a8488"], dirt: ["#8a6a4c", "#5a4230"], cloud: ["#ffffff", "#e6eef8"], fire: ["#fff4d0", "#ff9a3a"] }[k];
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 180); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    if (k !== "fire") for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${k === "dirt" ? "70,50,36" : k === "cloud" ? "210,222,236" : "120,114,118"},0.5)`; g.beginPath(); g.arc(256 * hsh(i + 1), 256 * hsh(i + 9), 12 + 30 * hsh(i + 5), 0, 7); g.fill(); }
  }
  g.restore();
};
export type Cover = { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key: string };
const make = (): Cover => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthWrite: true, depthTest: true, toneMapped: false, fog: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.renderOrder = 50; m.frustumCulled = false; m.layers.set(NOINK); /* like the cards: the main depth in front of the world masks the ink */ m.visible = false; m.name = "rkCover";
  return { m, mat, cv, tex, key: "" };
};
export const buildCovers = (R: THREE.Object3D) => { const L = [make(), make()]; for (const c of L) R.add(c.m); return L; };
export const poseCovers = (L: Cover[], f: number, cam: THREE.Camera) => {
  const on = coversAt(f), pc = cam as THREE.PerspectiveCamera; pc.updateMatrixWorld(); pc.projectionMatrixInverse.copy(pc.projectionMatrix).invert();
  const at = (x: number, y: number) => new THREE.Vector3(x, y, -1).unproject(pc).sub(pc.position).multiplyScalar(2).add(pc.position); // the frame corner at 2x the near plane
  const c00 = at(-1, -1), c10 = at(1, -1), c01 = at(-1, 1), mid = at(0, 0), w = c00.distanceTo(c10) * 1.3, h = c00.distanceTo(c01) * 1.3;
  L.forEach((c, i) => {
    const s = on[i]; c.m.visible = !!s; if (!s) return;
    const key = `${s.k}|${Math.round(s.open * 40)}`; if (key !== c.key) { draw(c.cv.getContext("2d")!, s.k, s.open); c.tex.needsUpdate = true; c.key = key; }
    c.mat.opacity = Math.min(1, s.a); c.m.position.copy(mid); c.m.quaternion.copy(cam.quaternion); c.m.scale.set(w, h, 1);
  });
};
