// Edison vs Tesla, take D r6 (user on r5: "it doesnt look high quality ... no exaggerations on the environments ... no good
// physics"): the room reacts. Every value is a pure function of the frame (Studio scrubs in any order).
//  - the slam (SLAM): the table squashes + springs back (cartoon squash/stretch on the legs), the inkwell, bulb and pocket
//    watch hop and bounce (gravity + restitution), the bulb rocks on its base, a dust puff blows off the baize, both pendant
//    lamps start to swing
//  - the imagined zap (DREAM_ZAP): the pendants jerk harder, their lights stutter
//  - the current under the ceiling (PULSE 632-649): each lamp surges as the pulse passes over it, then the room browns out
//    for a moment once it has left; the porcelain knobs spit sparks as it passes them (take A's spark streaks)
import * as THREE from "three";
import { NOINK } from "../../engine/ink";
import type { EdisonSet } from "./set";
import { SLAM, PULSE } from "./takeD";
import { DREAM_ZAP } from "./takeB";
import { BURSTS } from "./takeA";
import { TABLE_TOP } from "./set";

const G = 9.8, FPS = 30;
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** height of a hop launched at v0 m/s, bouncing with restitution e (0 once it rests) */
export const hop = (t: number, v0: number, e = 0.38) => {
  let v = v0;
  while (v > 0.08) { const T = (2 * v) / G; if (t < T) return v * t - 0.5 * G * t * t; t -= T; v *= e; }
  return 0;
};
/** a damped oscillation kicked at frame f0: amplitude a, period P frames, decay tau frames (0 before the kick) */
const ring = (f: number, f0: number, a: number, P: number, tau: number, cos = false) => {
  const x = f - f0; if (x < 0) return 0;
  const w = (2 * Math.PI * x) / P; return a * Math.exp(-x / tau) * (cos ? Math.cos(w) : Math.sin(w));
};
const bump = (x: number, w: number) => Math.exp(-(x * x) / (w * w));

// ---------------- the current's sparks on the ceiling run (pushed into take A's bursts: fxA draws every burst) ----------------
{
  const [p0, f0] = PULSE[0], [p1, f1] = PULSE[1], [p2, f2] = PULSE[2], [p3, f3] = PULSE[3];
  BURSTS.push({ f: f0, p: p0, n: 26, v: 2.2, up: 0.5, seed: 400 }); // it leaves the head electrode
  BURSTS.push({ f: f1, p: [p1[0], p1[1] - 0.04, p1[2]], n: 18, v: 1.8, up: 0.1, seed: 401 }); // the ceiling insulator
  for (let k = 1; k < 6; k++) { // the porcelain knobs along the ceiling run (flow.ts puts them at k / 6)
    const u = k / 6, p: [number, number, number] = [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u, p1[2] + (p2[2] - p1[2]) * u];
    BURSTS.push({ f: Math.round(f1 + (f2 - f1) * u), p, n: 9, v: 1.4, up: 0.0, seed: 410 + k });
  }
  BURSTS.push({ f: f3, p: p3, n: 22, v: 2.0, up: 0.3, seed: 420 }); // the wall bushing
}

// ---------------- the dust puff off the baize ----------------
const NDUST = 46;
export type PhysD = { dust: THREE.Points; dustMat: THREE.PointsMaterial; dust0: Float32Array; dustV: Float32Array };
export const buildPhysD = (root: THREE.Object3D): PhysD => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d")!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.45, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const dust0 = new Float32Array(NDUST * 3), dustV = new Float32Array(NDUST * 3);
  for (let i = 0; i < NDUST; i++) { // from under the sheet's edges, blown outward along the baize, a little up
    const a = hash(i, 1) * Math.PI * 2, r = 0.16 + 0.08 * hash(i, 2), sp = 0.22 + 0.38 * hash(i, 3);
    dust0.set([2.92 + Math.cos(a) * r, TABLE_TOP + 0.01, 0.45 + Math.sin(a) * r * 1.3], i * 3);
    dustV.set([Math.cos(a) * sp, 0.08 + 0.22 * hash(i, 4), Math.sin(a) * sp], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(NDUST * 3), 3));
  const dustMat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(0.86, 0.8, 0.7), size: 0.12, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false });
  const dust = new THREE.Points(geo, dustMat); dust.name = "edDust"; dust.frustumCulled = false; dust.layers.set(NOINK); dust.renderOrder = 5; root.add(dust);
  return { dust, dustMat, dust0, dustV };
};

const BASE = new WeakMap<THREE.Object3D, { p: THREE.Vector3; r: THREE.Euler }>();
const base = (o: THREE.Object3D) => { let b = BASE.get(o); if (!b) BASE.set(o, (b = { p: o.position.clone(), r: o.rotation.clone() })); return b; };

export const posePhysD = (S: EdisonSet, P: PhysD, f: number) => {
  const x = f - SLAM, t = Math.max(0, x) / FPS;
  // the table: legs squash on the hit, overshoot into a stretch, settle (plus a small rock about its long axis)
  const tb = base(S.table);
  S.table.scale.y = 1 + ring(f, SLAM, -0.06, 6, 3.2, true) * (x >= 0 ? 1 : 0);
  S.table.rotation.set(tb.r.x + ring(f, SLAM, 0.012, 7, 4), tb.r.y, tb.r.z);
  // the contract rides the table top (r7: its stretch rose through the 1 mm-high sheet and cut it) + 4 mm clear of the baize
  if (f >= 520) S.contract.position.y += (S.table.scale.y - 1) * TABLE_TOP + 0.004;
  // the inkwell (rides the table) + the loose pieces on it hop and land
  const ib = base(S.ink); S.ink.position.y = ib.p.y + hop(t, 0.95); S.ink.rotation.set(ib.r.x, ib.r.y, ib.r.z + ring(f, SLAM + 1, 0.12, 6, 5));
  const bb = base(S.bulb.g), hb = hop(t, 1.25);
  S.bulb.g.position.y = bb.p.y + hb + (S.table.scale.y - 1) * TABLE_TOP;
  S.bulb.g.rotation.set(bb.r.x + ring(f, SLAM + 2, 0.32, 7, 7), bb.r.y, bb.r.z + ring(f, SLAM + 3, -0.2, 8, 6)); // rocks on its base after the landing
  if (S.watch) {
    const wb = base(S.watch); S.watch.position.y = wb.p.y + hop(t, 1.05) + (S.table.scale.y - 1) * TABLE_TOP;
    S.watch.rotation.set(wb.r.x + ring(f, SLAM + 1, 0.25, 6, 5), wb.r.y, wb.r.z + 0.7 * (1 - Math.exp(-Math.max(0, x) / 6))); // spins a quarter turn
  }
  // the dust puff: drag-slowed spread, a slow settle, fading over ~0.8 s
  const pos = P.dust.geometry.getAttribute("position") as THREE.BufferAttribute;
  P.dust.visible = x >= 0 && x < 30;
  if (P.dust.visible) {
    const k = 4, s = (1 - Math.exp(-k * t)) / k;
    for (let i = 0; i < NDUST; i++) pos.setXYZ(i, P.dust0[i * 3] + P.dustV[i * 3] * s, P.dust0[i * 3 + 1] + P.dustV[i * 3 + 1] * s - 0.05 * t * t, P.dust0[i * 3 + 2] + P.dustV[i * 3 + 2] * s);
    pos.needsUpdate = true; P.dustMat.opacity = 0.5 * Math.min(1, (x + 1) / 3) * (1 - x / 30); P.dustMat.size = 0.1 + 0.16 * (x / 30); // soft puffs that grow as they thin
  }
  // the pendants: a pendulum (L ~1.15 m -> ~64 f period) kicked by the slam, the zap and the surge passing overhead
  const [, fc] = PULSE[1], [, fw] = PULSE[2];
  S.pendants.forEach((L, i) => {
    const s = i ? -1 : 1;
    L.g.rotation.set(ring(f, SLAM, 0.035, 64, 70) + ring(f, DREAM_ZAP, 0.11 * s, 64, 60) + ring(f, fc + 3 * i, 0.07, 64, 60),
      0, ring(f, SLAM + 2, 0.02 * s, 60, 70) + ring(f, DREAM_ZAP, 0.06, 62, 60));
    // light: stutter on the zap (610-624), surge as the pulse passes over this lamp, a brown-out once it leaves the room
    const zz = f >= DREAM_ZAP && f < DREAM_ZAP + 14 ? (hash(f, i + 3) < 0.35 ? 0.15 : 1.25 + 0.6 * hash(f, i + 9)) : 1;
    const fPass = fc + (fw - fc) * (i ? 0.1 : 0.0), surge = 1 + 1.3 * bump(f - fPass, 3.5);
    const brown = f > fw ? 1 - 0.55 * bump(f - fw - 5, 4) : 1;
    const k = zz * surge * brown;
    L.light.intensity = L.I0 * k;
    (L.glow.material as THREE.MeshBasicMaterial).color.setRGB(3.2 * k, 2.5 * k, 1.5 * k);
  });
};
