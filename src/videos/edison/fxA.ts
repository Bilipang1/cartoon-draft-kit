// Edison vs Tesla, take A moving pieces (built per world, posed per frame from takeA.ts):
//  - the cable: a real rope (verlet, gravity, floor contact + friction, pushed out of the chair / leg rest / coil foot),
//    pinned to the two plug ends (Tesla's hands, then the sockets); simulated once from frame 0 and cached (deterministic)
//  - the two plugs (ebonite body + brass collar), held, pulled back, thrust in
//  - sparks: streaks stretched along their velocity, gravity, one floor bounce, cooling white -> yellow -> orange -> red
//  - small bolts licking the seat in the evil window, streamers off the coil's sphere once it hums (90 on)
//  - a red light breathing round the chair in the evil window
import * as THREE from "three";
import { EM } from "./props";
import { PM } from "../../engine/kit3d";
import { NOINK } from "../../engine/ink";
import type { V3 } from "../../engine/math";
import { endsAt, heldDir, AX_A, AX_B, BURSTS, BOLTS, COIL_TOP, evilAt, EVIL0, PLUG_A, PLUG_B } from "./takeA";
import { zapAt } from "./takeB";
import { lateBolts } from "./boltsLate";
import { CHAIR, COIL, LEGREST_Z, LEGREST_K } from "./set";

// ---------------- the rope ----------------
const N = 33, LEN = 2.6, SEG = LEN / (N - 1), R = 0.02, SUB = 4, ITER = 22, DT = 1 / 30 / SUB, G = -9.81, DAMP = 0.985;
/** colliders [x0, x1, z0, z1, top]: the chair, the leg rest, the coil foot (the rope lies round them, never through) */
const BOXES: [number, number, number, number, number][] = [
  [CHAIR[0] - 0.43, CHAIR[0] + 0.43, CHAIR[2] - 0.38, CHAIR[2] + 0.33, 0.52],
  [CHAIR[0] - 0.22, CHAIR[0] + 0.22, CHAIR[2] + LEGREST_Z - 0.01, CHAIR[2] + LEGREST_Z + 0.51, 0.43 * LEGREST_K + 0.02],
  [COIL[0] - 0.41, COIL[0] + 0.41, COIL[2] - 0.41, COIL[2] + 0.41, 0.37],
];
type RopeState = { x: Float64Array; p: Float64Array };
const FRAMES: Float32Array[] = [];
let ST: RopeState | null = null, STF = -1;
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const step = (s: RopeState, A: V3, B: V3) => {
  const { x, p } = s;
  for (let i = 1; i < N - 1; i++) {
    const j = 3 * i;
    for (let c = 0; c < 3; c++) { const v = (x[j + c] - p[j + c]) * DAMP; p[j + c] = x[j + c]; x[j + c] += v + (c === 1 ? G * DT * DT : 0); }
  }
  x.set(A, 0); x.set(B, 3 * (N - 1));
  for (let it = 0; it < ITER; it++) {
    for (let i = 0; i < N - 1; i++) {
      const a = 3 * i, b = a + 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6;
      const k = (d - SEG) / d, wa = i === 0 ? 0 : i + 1 === N - 1 ? 1 : 0.5, wb = i + 1 === N - 1 ? 0 : i === 0 ? 1 : 0.5;
      x[a] += dx * k * wa; x[a + 1] += dy * k * wa; x[a + 2] += dz * k * wa;
      x[b] -= dx * k * wb; x[b + 1] -= dy * k * wb; x[b + 2] -= dz * k * wb;
    }
    for (let i = 1; i < N - 1; i++) {
      const j = 3 * i;
      if (x[j + 1] < R + 0.018) { x[j + 1] = R + 0.018; p[j] += (x[j] - p[j]) * 0.45; p[j + 2] += (x[j + 2] - p[j + 2]) * 0.45; } // floor + friction
      for (const [x0, x1, z0, z1, top] of BOXES) {
        if (x[j] > x0 && x[j] < x1 && x[j + 2] > z0 && x[j + 2] < z1 && x[j + 1] < top + R) {
          const m = [x[j] - x0, x1 - x[j], x[j + 2] - z0, z1 - x[j + 2], top + R - x[j + 1]], k = m.indexOf(Math.min(...m));
          if (k === 0) x[j] = x0; else if (k === 1) x[j] = x1; else if (k === 2) x[j + 2] = z0; else if (k === 3) x[j + 2] = z1; else x[j + 1] = top + R;
        }
      }
    }
  }
};
const snap = (s: RopeState) => Float32Array.from(s.x);
/** the rope's nodes at frame f (simulated forward from frame 0 and cached; any frame order gives the same answer) */
export const ropeAt = (f: number): Float32Array => {
  const F = Math.max(0, Math.round(f));
  if (FRAMES[F]) return FRAMES[F];
  if (!ST) { // frame 0: a loop hanging from both hands, settled with the ends held still
    const e = endsAt(0), x = new Float64Array(3 * N);
    // down from each hand to the floor, then a U lying on the floor behind him toward the chair's back (where it goes next)
    const drop = 0.95, back: [number, number] = [0.25, -0.95], L = LEN - 2 * drop;
    for (let i = 0; i < N; i++) {
      const s = (i / (N - 1)) * LEN, end = s < LEN / 2 ? e.a : e.b, t = Math.min(s, LEN - s);
      if (t < drop) { x.set([end[0], end[1] - t, end[2]], 3 * i); continue; }
      const u = (s - drop) / L, out = Math.sin(Math.PI * u) * (L / 2.6), m = lerp3(e.a, e.b, u);
      x.set([m[0] + back[0] * out, 0.04, m[2] + back[1] * out], 3 * i);
    }
    ST = { x, p: Float64Array.from(x) };
    for (let k = 0; k < 240; k++) step(ST, e.a, e.b);
    FRAMES[0] = snap(ST); STF = 0;
  }
  for (let g = STF + 1; g <= F; g++) {
    const e0 = endsAt(g - 1), e1 = endsAt(g);
    for (let s = 1; s <= SUB; s++) step(ST!, lerp3(e0.a, e1.a, s / SUB), lerp3(e0.b, e1.b, s / SUB));
    FRAMES[g] = snap(ST!); STF = g;
  }
  return FRAMES[F];
};

// ---------------- sparks + bolts (camera-facing streak quads, additive, HDR so the bloom catches them) ----------------
const MAXQ = 900;
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
type Streak = { a: V3; b: V3; c: [number, number, number]; w: number };
/** a spark's world position t seconds after launch (one floor bounce, then it dies) */
const sparkPos = (p0: V3, v: V3, t: number): V3 | null => {
  const y0 = p0[1] - 0.02, a = 0.5 * G, tHit = (-v[1] - Math.sqrt(v[1] * v[1] - 4 * a * y0)) / (2 * a);
  if (t <= tHit) return [p0[0] + v[0] * t, p0[1] + v[1] * t + a * t * t, p0[2] + v[2] * t];
  const q: V3 = [p0[0] + v[0] * tHit, 0.02, p0[2] + v[2] * tHit], vy = -(v[1] + G * tHit) * 0.32, s = t - tHit;
  const y = vy * s + a * s * s; if (y < 0) return null;
  return [q[0] + v[0] * 0.55 * s, 0.02 + y, q[2] + v[2] * 0.55 * s];
};
/** white -> yellow -> orange -> red as it cools (u 0..1), HDR */
const heat = (u: number): [number, number, number] => {
  const K: [number, [number, number, number]][] = [[0, [4, 3.6, 2.6]], [0.25, [3.4, 2.2, 0.5]], [0.55, [2.4, 0.8, 0.08]], [1, [0.7, 0.06, 0.02]]];
  for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const k = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((c, j) => c + (K[i][1][j] - c) * k) as [number, number, number]; }
  return K[K.length - 1][1];
};
const sparks = (f: number, out: Streak[]) => {
  for (const B of BURSTS) {
    const age = f - B.f; if (age < 0 || age > 30) continue;
    for (let i = 0; i < B.n; i++) {
      const r1 = hash(B.seed, i), r2 = hash(B.seed + 7, i), r3 = hash(B.seed + 13, i), r4 = hash(B.seed + 29, i), life = 7 + 15 * r4;
      if (age > life) continue;
      const th = r1 * Math.PI * 2, up = B.up * r2 + (1 - B.up) * (r2 - 0.5), h = Math.sqrt(Math.max(0, 1 - up * up)), sp = B.v * (0.45 + r3);
      const v: V3 = [Math.cos(th) * h * sp, up * sp + 0.6, Math.sin(th) * h * sp], t = age / 30;
      const a = sparkPos(B.p, v, t), b = sparkPos(B.p, v, Math.max(0, t - 0.028)); if (!a || !b) continue;
      const k = 1 - Math.max(0, (age - life + 3) / 3);
      out.push({ a, b, c: heat(age / life).map((c) => c * k) as [number, number, number], w: 0.0045 + 0.003 * (1 - age / life) });
    }
  }
};
/** a jagged bolt a -> b (re-drawn every 2 f), split into streaks */
const bolt = (a: V3, b: V3, seed: number, amp: number, col: [number, number, number], w: number, out: Streak[]) => {
  const n = 7; let prev = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, m = lerp3(a, b, u), j = i === n ? 0 : amp * Math.sin(Math.PI * u);
    const p: V3 = [m[0] + j * (hash(seed, i) - 0.5), m[1] + j * (hash(seed + 3, i) - 0.5), m[2] + j * (hash(seed + 5, i) - 0.5)];
    out.push({ a: prev, b: p, c: col, w }); prev = p;
  }
};
const bolts = (f: number, out: Streak[]) => {
  const ev = evilAt(f), q = Math.floor(f / 2), zp = zapAt(f);
  if (ev > 0.05) BOLTS.forEach(([a, b], i) => { if (hash(q, i + 1) > 0.42) bolt(a, b, q * 13 + i, 0.16, [3.2 * ev, 0.7 * ev, 1.1 * ev], 0.006, out); });
  if (zp > 0.05) BOLTS.forEach(([a, b], i) => { if (hash(f, i + 7) > 0.3) bolt(a, b, f * 17 + i, 0.2, [2.4 * zp, 2.7 * zp, 3.8 * zp], 0.007, out); }); // take B: the zap, blue-white, every frame
  if (f >= EVIL0) { // streamers off the coil's sphere (purple-white), 3 a frame
    const k = Math.min(1, (f - EVIL0) / 6);
    for (let i = 0; i < 3; i++) {
      const th = hash(f, i) * Math.PI * 2, el = (hash(f, i + 9) - 0.2) * 1.2, L = 0.25 + 0.3 * hash(f, i + 17), r0 = 0.18;
      const d: V3 = [Math.cos(th) * Math.cos(el), Math.sin(el), Math.sin(th) * Math.cos(el)];
      bolt([COIL_TOP[0] + d[0] * r0, COIL_TOP[1] + d[1] * r0, COIL_TOP[2] + d[2] * r0], [COIL_TOP[0] + d[0] * (r0 + L), COIL_TOP[1] + d[1] * (r0 + L), COIL_TOP[2] + d[2] * (r0 + L)], f * 31 + i, 0.12, [1.9 * k, 1.6 * k, 3.4 * k], 0.004, out);
    }
  }
};

// ---------------- build + pose ----------------
export type FxA = { rope: THREE.Mesh; plugA: THREE.Group; plugB: THREE.Group; streaks: THREE.Mesh; red: THREE.PointLight };
const plugGroup = (name: string) => {
  const g = new THREE.Group(); g.name = name;
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.14, 14).rotateZ(Math.PI / 2).translate(-0.07, 0, 0), EM.ebonite()));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 14).rotateZ(Math.PI / 2).translate(-0.005, 0, 0), PM.brass()));
  g.traverse((o) => { o.castShadow = true; });
  return g;
};
export const buildFxA = (root: THREE.Object3D): FxA => {
  const rope = new THREE.Mesh(new THREE.BufferGeometry(), EM.cable()); rope.name = "edRope"; rope.castShadow = true; root.add(rope);
  const plugA = plugGroup("edPlugA"), plugB = plugGroup("edPlugB"); root.add(plugA, plugB);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAXQ * 12), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(MAXQ * 12), 3));
  const idx = new Uint32Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) idx.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 2, 4 * i + 1, 4 * i + 3], 6 * i);
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const streaks = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  streaks.name = "edSparks"; streaks.frustumCulled = false; streaks.renderOrder = 6; streaks.layers.set(NOINK); root.add(streaks);
  const red = new THREE.PointLight(new THREE.Color(1, 0.12, 0.2), 0, 5, 1.6); red.position.set(CHAIR[0], 0.9, CHAIR[2] + 0.2); root.add(red);
  poseFxA({ rope, plugA, plugB, streaks, red }, 148, null);
  return { rope, plugA, plugB, streaks, red };
};
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpD = new THREE.Vector3(), tmpS = new THREE.Vector3(), tmpV = new THREE.Vector3();
/** a plug's body runs from its tip (local x 0) back to its tail (local -x) on the cable end: held = tip pointing away from
 *  the cable, tipped up and out in the hand (takeA heldDir), lined up with the socket's push axis over the 6 f pull + thrust before contact */
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), vX = new THREE.Vector3(1, 0, 0);
const placePlug = (g: THREE.Group, end: V3, axis: V3, hold: V3, f: number, t0: number) => {
  const k = Math.max(0, Math.min(1, (f - (t0 - 9)) / 5)), held = tmpD.set(...hold);
  qA.setFromUnitVectors(vX, held); qB.setFromUnitVectors(vX, tmpS.set(...axis)); qA.slerp(qB, k * k * (3 - 2 * k));
  g.quaternion.copy(qA);
  const tip = tmpA.set(-0.14, 0, 0).applyQuaternion(qA); g.position.set(end[0] - tip.x, end[1] - tip.y, end[2] - tip.z);
};
export const poseFxA = (S: FxA, f: number, cam: THREE.Camera | null) => {
  // the rope: a tube through the simulated nodes
  const n = ropeAt(f), pts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) pts.push(new THREE.Vector3(n[3 * i], n[3 * i + 1], n[3 * i + 2]));
  S.rope.geometry.dispose(); S.rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, R, 7);
  // the plugs: tip toward the socket, tail on the cable end
  const e = endsAt(f);
  placePlug(S.plugA, e.a, AX_A, heldDir(f, 1), f, PLUG_A);
  placePlug(S.plugB, e.b, AX_B, heldDir(Math.min(f, PLUG_B), -1), f, PLUG_B);
  // the red light breathing round the chair (evil window)
  const ev = evilAt(f); S.red.intensity = ev * (2.2 + 0.5 * Math.sin(f * 0.9));
  // sparks + bolts
  const list: Streak[] = []; sparks(f, list); bolts(f, list);
  for (const r of lateBolts(f, cam)) bolt(r.a, r.b, r.seed, r.amp, r.col, r.w, list); // takes F-L
  const pos = S.streaks.geometry.getAttribute("position") as THREE.BufferAttribute, col = S.streaks.geometry.getAttribute("color") as THREE.BufferAttribute;
  const P = pos.array as Float32Array, C = col.array as Float32Array; P.fill(0); C.fill(0);
  if (cam) cam.getWorldPosition(tmpV);
  list.slice(0, MAXQ).forEach((s, i) => {
    tmpA.set(...s.a); tmpB.set(...s.b); tmpD.subVectors(tmpA, tmpB);
    if (tmpD.lengthSq() < 1e-8) tmpD.set(0, 1e-3, 0);
    tmpS.subVectors(tmpA, cam ? tmpV : tmpA.clone().add(new THREE.Vector3(0, 0, 1))).cross(tmpD).normalize().multiplyScalar(s.w);
    const q = [tmpA.clone().add(tmpS), tmpA.clone().sub(tmpS), tmpB.clone().add(tmpS), tmpB.clone().sub(tmpS)];
    q.forEach((v, k) => { P.set([v.x, v.y, v.z], 12 * i + 3 * k); C.set(k < 2 ? s.c : s.c.map((c) => c * 0.35), 12 * i + 3 * k); });
  });
  pos.needsUpdate = true; col.needsUpdate = true;
};
