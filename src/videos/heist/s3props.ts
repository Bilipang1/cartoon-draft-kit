// Heist scene 3 props (PLAN_v3): the gold sled (a canvas tarp heaped with bars, a hauling rope), the vault floor plate that
// bursts up out of the breach, Hitler's gold stack on a pallet (the hug), the 1940 flashback's gold train (loco + two flat
// cars heaped with gold), the calendar nailed to a tunnel post (its pages flip), the shovel planted in the tunnel dirt (J2).
import * as THREE from "three";
import { goldStack, goldPile, shovel } from "./props3d";
import { loco, wellCar } from "./vehicles";

const mat = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const mesh = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** the sled: a 1.6 x 0.9 m canvas tarp with turned-up edges, a heap of bars, a rope from its front (local -z) */
export const goldSled = () => {
  const g = new THREE.Group(); g.name = "hsSled";
  mesh(g, new THREE.BoxGeometry(0.95, 0.06, 1.6), mat("#8a7a5a", { roughness: 0.95 }), 0, 0.03, 0);
  for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.05, 0.14, 1.6), mat("#7a6a4a", { roughness: 0.95 }), s * 0.47, 0.08, 0);
  const p = goldPile(); p.scale.setScalar(0.62); p.rotation.y = Math.PI / 2; p.position.set(0, 0.06, 0.05); g.add(p); // note #25: along the sled, inside the tarp
  const rope = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.08, -0.8), new THREE.Vector3(0, 0.05, -1.3), new THREE.Vector3(0, 0.5, -1.9), new THREE.Vector3(0, 1.25, -2.3)]);
  mesh(g, new THREE.TubeGeometry(rope, 24, 0.018, 6), mat("#c8a870", { roughness: 0.9 }));
  return g;
};
/** the breach's floor plate: a 1.6 m broken concrete disc with rebar stubs (it bursts up and flips away) */
export const floorPlate = () => {
  const g = new THREE.Group(); g.name = "hsPlate";
  mesh(g, new THREE.CylinderGeometry(0.8, 0.82, 0.22, 11), mat("#a8a49c", { roughness: 0.9 }));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; mesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), mat("#8a5a3a"), Math.cos(a) * 0.7, 0.05, Math.sin(a) * 0.7).rotation.set(0.6, a, 0.3); }
  return g;
};
/** Hitler's stack: a wooden pallet with a 4-layer gold stack on it (origin = the pallet's base centre) */
export const hugStack = () => {
  const g = new THREE.Group(); g.name = "hsHugStack";
  // note #28: a tower he can get his arms round: a 0.62 x 0.5 pallet, three crossed blocks of bars (0.5 m bars) up to 1.12 m
  mesh(g, new THREE.BoxGeometry(0.62, 0.12, 0.5), mat("#b08a5a", { roughness: 0.85 }), 0, 0.06, 0);
  for (let k = 0; k < 3; k++) { const s = goldStack(4); s.scale.setScalar(1.25); s.position.set(0, 0.12 + 0.168 + k * 0.336, 0); s.rotation.y = k % 2 ? Math.PI / 2 + 0.04 : 0; s.name = "hugBlock" + k; g.add(s); }
  return g;
};
/** the 1940 flashback train: a loco + two flat cars heaped with gold, front = +z (origin = the loco's front coupler line) */
export const goldTrain = () => {
  const g = new THREE.Group(); g.name = "hsGoldTrain";
  const L = loco("1940"); g.add(L);
  for (let k = 0; k < 2; k++) { const c = wellCar("#5a4a3a", "#5a4a3a"); c.position.z = -20 - k * 18; c.children.filter((o) => o.type === "Group" && o.position.y > 0.9).forEach((o) => o.removeFromParent()); g.add(c); for (let j = 0; j < 3; j++) { const p = goldPile(); p.scale.setScalar(1.8); p.position.set(0, 1.95, -20 - k * 18 + (j - 1) * 4.5); g.add(p); } }
  return g;
};
/** a calendar nailed to a tunnel post: a backing card + 3 pages that tear off one by one (pages[k].rotation.x flips them up) */
export type Cal = { g: THREE.Group; pages: THREE.Object3D[] };
export const calendar = (): Cal => {
  const g = new THREE.Group(); g.name = "hsCalendar";
  mesh(g, new THREE.BoxGeometry(0.34, 0.44, 0.01), mat("#c81e1e"), 0, 0, -0.006);
  const pages: THREE.Object3D[] = [];
  ["1", "2", "3", "4"].forEach((d, i) => {
    const pv = new THREE.Group(); pv.position.set(0, 0.17, 0.002 + (3 - i) * 0.002); g.add(pv);
    const t = canvasTex(170, 200, (c) => { c.fillStyle = "#f6f2e8"; c.fillRect(0, 0, 170, 200); c.fillStyle = "#c81e1e"; c.fillRect(0, 0, 170, 40); c.fillStyle = "#fff"; c.font = "bold 26px Arial"; c.textAlign = "center"; c.fillText("NIGHT", 85, 30); c.fillStyle = "#1a1a1e"; c.font = "bold 110px Arial"; c.fillText(d, 85, 160); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.38).translate(0, -0.19, 0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); pv.add(p); pages.push(pv);
  });
  return { g, pages };
};
/** the shovel planted blade-first in a dirt heap (the J2 match for CJ's blade on the carpet) */
export const plantedShovel = () => {
  const g = new THREE.Group(); g.name = "hsPlanted";
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, 0.55, 1), mat("#7a5a3a", { roughness: 1 })); heap.receiveShadow = true; g.add(heap);
  const s = shovel(true); s.position.set(0.05, 0.42, 0); s.rotation.set(0, 0.4, 0.12); g.add(s);
  return g;
};
