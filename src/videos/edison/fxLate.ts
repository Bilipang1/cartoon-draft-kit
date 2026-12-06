// Edison vs Tesla: the moving 3D pieces of takes F-L (built 2026-11-13 overnight), posed per frame after takes A-E's:
//  - the lever (HALF in F, FULL in H) and a blue-white flash light at the board on the yank / the slam
//  - the pendant lamps stuttering (F), Tesla's bulb in his free hand (F on: pulled from his pocket, glowing, blazing in I)
import * as THREE from "three";
import type { EdisonSet } from "./set";
import { leverAngle, bulb3D, bentChair, at } from "./props";
import { Batch } from "../../engine/build";
import { BOARD } from "./set";
import { leverK, lampF, HALF_AT, SLAM_UP } from "./takeF";
import { teslaBulbAt } from "./castLate";
import { SEAT_PULL } from "./takeA";
import { bulbBlazeAt, lampI, rackTilt } from "./takeI";
import { HOLE, WALL_N, SEAT_G, SEAT_C, SEAT_DIR } from "./takeG";
import { CHUNKS, chunkAt, HIT } from "./takeH";
import { lam } from "../../engine/build";
import { ASSETS } from "./assets";
import { handsJ, heartAt, ARCS, BECAUSE, J1, TUBE_ON } from "./takeJ";
import { NOINK } from "../../engine/ink";
import { ctex } from "../../engine/paint";
import { buildModern, Modern } from "./modern";
import { candleK } from "./takeK";
import { L0, bulbL, doorL, zipK, STAND, FLY_Y0, FLY_Y1, ZOOM, strapAt } from "./takeL";

export type Late = { bulb: { g: THREE.Group; set: (k: number) => void }; flash: THREE.PointLight; bulbLight: THREE.PointLight; hole: THREE.Group; chunks: THREE.Mesh[]; heart?: THREE.Group; heartGlow: THREE.Sprite; tube: THREE.Group; tubeMat: THREE.MeshBasicMaterial; modern: Modern; zip: { g: THREE.Group; slider: THREE.Group; teeth: THREE.Mesh[] }; strap: THREE.Group; viewers: THREE.Group };
export const buildLate = (R: THREE.Object3D): Late => {
  const bulb = bulb3D(1.6); bulb.g.name = "teslaBulb"; bulb.g.visible = false; R.add(bulb.g);
  const flash = new THREE.PointLight(new THREE.Color(0.65, 0.78, 1.0), 0, 7, 1.5); flash.position.set(BOARD[0] - 0.6, 1.6, BOARD[2]); R.add(flash);
  const bulbLight = new THREE.PointLight(new THREE.Color(1.0, 0.78, 0.5), 0, 3.5, 1.6); R.add(bulbLight);
  // take H: the guard-shaped hole in the back wall (a dark silhouette with a ragged broken-plaster rim, on the wall's room face)
  // rework 2026-11-13: on the right wall behind the guard's chair (WALL_N = the wall's outward normal); the shape faces the room
  const hole = new THREE.Group(); hole.name = "edHole"; hole.position.set(HOLE[0] - WALL_N[0] * 0.004, HOLE[1], HOLE[2] - WALL_N[1] * 0.004); hole.rotation.y = Math.atan2(-WALL_N[0], -WALL_N[1]); hole.visible = false; R.add(hole);
  const sil = (s: number, jag: number) => {
    // a spread-eagle guard: head, arms flung out, legs apart (local metres, y up), ragged edge
    const P: [number, number][] = [[0, 0.78], [0.1, 0.74], [0.12, 0.62], [0.08, 0.52], [0.42, 0.5], [0.46, 0.4], [0.12, 0.36], [0.16, 0.0], [0.34, -0.62], [0.2, -0.68], [0.04, -0.2],
      [-0.04, -0.2], [-0.2, -0.68], [-0.34, -0.62], [-0.16, 0.0], [-0.12, 0.36], [-0.46, 0.4], [-0.42, 0.5], [-0.08, 0.52], [-0.12, 0.62], [-0.1, 0.74]];
    const sh = new THREE.Shape(); const n = P.length * 3;
    for (let i = 0; i < n; i++) {
      const a = P[Math.floor(i / 3)], b = P[(Math.floor(i / 3) + 1) % P.length], k = (i % 3) / 3, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      const j = 1 + jag * (Math.sin(i * 12.9898) * 43758.5453 % 1);
      i ? sh.lineTo(x * s * j, y * s * j) : sh.moveTo(x * s * j, y * s * j);
    }
    return new THREE.ShapeGeometry(sh);
  };
  const rim = new THREE.Mesh(sil(1.14, 0.12), lam("edHoleRim", () => ({ color: "#e2dbcd" }))); rim.position.z = 0.001; hole.add(rim);
  const dark = new THREE.Mesh(sil(1.0, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.08, 0.14) })); dark.position.z = 0.003; hole.add(dark);
  const chunkMats = [lam("edChunkPlaster", () => ({ color: "#d9d2c4" })), lam("edChunkPlank", () => ({ color: "#5f7f86" })), lam("edChunkLath", () => ({ color: "#8a6a48" }))];
  const chunks = CHUNKS.map((c, i) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(c.s * 0.5, 0).scale(1, 0.6 + 0.4 * ((i * 37) % 10) / 10, 0.8), chunkMats[i % 3]);
    m.name = "edChunk"; m.visible = false; m.castShadow = true; R.add(m); return m;
  });
  // take J: the user's heart (CC-BY Rudy) in Tesla's x-ray chest + a red glow behind it; the Geissler tube in his hand
  let heart: THREE.Group | undefined;
  if (ASSETS.heart) { heart = new THREE.Group(); heart.name = "edHeart"; const h = ASSETS.heart.clone(true); h.position.y -= 0.085; heart.add(h);
    // verifier r1: the heart read as a small pale blob; a red self-glow so it reads as a living heart through the blue body
    h.traverse((m) => { const mt = (m as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mt && "emissive" in mt) { (m as THREE.Mesh).material = mt.clone(); const c = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; c.emissive = new THREE.Color(0.55, 0.04, 0.06); c.emissiveIntensity = 1; } }); heart.visible = false; R.add(heart); }
  const glowTex = ctex("edHeartGlow", 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const heartGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.2, 0.35, 0.4), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  heartGlow.layers.set(NOINK); heartGlow.visible = false; R.add(heartGlow);
  const tube = new THREE.Group(); tube.name = "edTube"; tube.visible = false; R.add(tube);
  const tubeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.6, 0.75), toneMapped: false });
  tube.add(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 14), tubeMat));
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.05, 14), lam("propBrassGilt", () => ({ color: "#d4a640" }))); cap.position.y = s * 0.31; tube.add(cap); }
  // take K: the modern room
  const modern = buildModern(R);
  // take L: a real zipper on his fly (two navy tapes, brass teeth, a slider with a pull tab), built along local y 0..ZH
  const zg = new THREE.Group(); zg.name = "edZipper"; zg.visible = false; R.add(zg);
  const ZH = FLY_Y1 - FLY_Y0, tape = lam("edZipTape", () => ({ color: "#3a4470" })), brass = lam("propBrassGilt", () => ({ color: "#d4a640" }));
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.016, ZH, 0.004), tape); m.position.set(s * 0.012, ZH / 2, 0); zg.add(m); }
  const teeth: THREE.Mesh[] = [];
  for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.0055, 0.005), brass); m.position.set((i % 2 ? 1 : -1) * 0.0035, (i + 0.5) * (ZH / 22), 0.003); zg.add(m); teeth.push(m); }
  const slider = new THREE.Group(); zg.add(slider);
  slider.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.026, 0.012), brass));
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.003), brass); tab.position.set(0, -0.018, 0.009); slider.add(tab);
  // take L: the leather strap in the guard's hand (a hanging band + a buckle)
  const strap = new THREE.Group(); strap.name = "edStrap"; strap.visible = false; R.add(strap);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.008), lam("edStrapLeather", () => ({ color: "#6a3f22" }))); m.position.y = -0.31; strap.add(m);
    const bk = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 6, 14), brass); bk.position.y = -0.6; strap.add(bk); }
  // take G rework (notes 1 + 2): the two viewers' bentwood chairs by the right wall (from F0 on)
  const viewers = new THREE.Group(); viewers.name = "edViewers"; viewers.visible = false; R.add(viewers);
  { const vb = new Batch(), yaw = Math.atan2(SEAT_DIR[0], SEAT_DIR[1]); for (const s of [SEAT_G, SEAT_C]) bentChair(vb, at(s[0], 0, s[1], yaw)); vb.build(viewers); }
  return { bulb, flash, bulbLight, hole, chunks, heart, heartGlow, tube, tubeMat, modern, zip: { g: zg, slider, teeth }, strap, viewers };
};
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
export const poseLate = (S: EdisonSet, L: Late, id: number, f: number, cam: THREE.Camera, chamber: boolean, hall = false) => {
  // the lever: takes A-E keep OFF (makePose); from F it follows the yank / the slam
  if (f >= 800) S.lever.rotation.set(0, -Math.PI / 2, leverAngle(leverK(f)));
  // the board's flash: the yank (HALF) and the slam (FULL)
  const fl = (a: number, n: number) => (f >= a - 1 && f < a + n ? (1 - (f - a + 1) / (n + 1)) * (0.7 + 0.3 * ((f * 7) % 3 === 0 ? 1 : 0.4)) : 0);
  L.flash.intensity = chamber ? 9 * Math.max(fl(HALF_AT, 18), fl(SLAM_UP, 22)) : 0;
  // the lamps: stutters on "flicker" (F), the burst + the surge (I)
  if (chamber && f >= 800) S.pendants.forEach((P, i) => {
    const k = lampF(f, i) * lampI(f, i);
    P.light.intensity *= k;
    (P.glow.material as THREE.MeshBasicMaterial).color.multiplyScalar(k);
  });
  // take L: the back door (the guard pulls it open into the corridor), the zipper on Tesla's fly, the guard's strap
  if (f >= 1900) S.door.rotation.y = 1.45 * doorL(f);
  {
    cam.getWorldPosition(tmp); const rv = tmp2.set(1, 0, 0).applyQuaternion(cam.quaternion), rl = Math.hypot(rv.x, rv.z) || 1, R: [number, number] = [rv.x / rl, rv.z / rl], to: [number, number] = [-R[1], R[0]];
    const zv = chamber && f >= ZOOM && f < 1866; L.zip.g.visible = zv; // note 15: comes in under the zoom blur // verifier r2 pre-check: gone once the close-up has zoomed out (it hung beside his leg in the two-shot)
    if (zv) {
      L.zip.g.position.set(STAND[0] + to[0] * 0.03, FLY_Y0, STAND[1] + to[1] * 0.03); L.zip.g.rotation.set(0, Math.atan2(to[0], to[1]), 0); L.zip.g.scale.set(1.6, 1, 1.6); // locked on his fly (r1: 8 cm proud of the card, it slid with the lens)
      const k = zipK(f), ZH = FLY_Y1 - FLY_Y0; L.zip.slider.position.set(0, k * ZH, 0.006);
      // closed (meshed) below the slider, open in a V above it
      L.zip.teeth.forEach((m, i) => { const y = (i + 0.5) * (ZH / 22), open = Math.max(0, y - k * ZH) / ZH; m.position.x = (i % 2 ? 1 : -1) * (0.0035 + 0.03 * open); });
    }
    const st = strapAt(f, R); L.strap.visible = chamber && st.vis && f >= 1912;
    if (L.strap.visible) { L.strap.position.set(st.w[0] + to[0] * 0.05, st.w[1], st.w[2] + to[1] * 0.05); L.strap.rotation.set(0.1 * Math.sin(f * 0.3), Math.atan2(to[0], to[1]), 0.12 * Math.sin(f * 0.23)); }
  }
  L.modern.candleLight.intensity = id === 12 ? 1.2 * candleK(f) : 0;
  // take I: the rack topples toward -x along the front wall (pivot on its foot)
  if (f >= 1300) S.rack.rotation.set(0, -0.6, 0), S.rack.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), rackTilt(f));
  // take H: the hole + the chunks (they stay where they settle for the rest of the short)
  L.hole.visible = chamber && f >= HIT;
  L.viewers.visible = chamber && f >= 815;
  L.chunks.forEach((m, i) => { const c = chunkAt(CHUNKS[i], f); m.visible = chamber && c.vis; if (c.vis) { m.position.set(...c.p); m.rotation.set(...c.r); } });
  // take J: the heart + the tube, in his card plane (no pull: he stands), a little toward the lens
  {
    cam.getWorldPosition(tmp);
    const rv = tmp2.set(1, 0, 0).applyQuaternion(cam.quaternion), rl = Math.hypot(rv.x, rv.z) || 1, R: [number, number] = [rv.x / rl, rv.z / rl], to: [number, number] = [-R[1], R[0]];
    const h = heartAt(f, R), showH = hall && h.vis;
    if (L.heart) { L.heart.visible = showH; if (showH) {
      L.heart.position.set(h.w[0] + to[0] * 0.09, h.w[1], h.w[2] + to[1] * 0.09);
      L.heart.scale.setScalar(1.55 * Math.max(0.01, h.pop) * (1 - 0.2 * h.beat)); // verifier r1: bigger, a visible squeeze
      L.heart.rotation.set(0.15, Math.atan2(to[0], to[1]) + 0.35 + 0.05 * h.beat, -0.25);
    } }
    L.heartGlow.visible = showH; if (showH) { L.heartGlow.position.set(h.w[0] + to[0] * 0.05, h.w[1], h.w[2] + to[1] * 0.05); L.heartGlow.scale.setScalar(0.45 + 0.2 * h.beat + 0.3 * h.lit); L.heartGlow.material.opacity = Math.min(1, 0.5 + 0.45 * h.beat * (0.5 + h.lit) + 0.4 * h.lit); }
    const showT = hall && f < J1 + 8; L.tube.visible = showT;
    if (showT) {
      const hd = handsJ(f, R), lit = f < TUBE_ON ? 0 : Math.min(1, (f - TUBE_ON + 1) / 2) * (1 + 0.9 * Math.exp(-(f - TUBE_ON) / 4)) * (f < BECAUSE ? 1 : 0.7); // switches ON when the current arrives (note 9), a flash then a steady glow
      L.tube.position.set(hd.tube[0] + to[0] * 0.05 - R[0] * 0.05, hd.tube[1] + 0.2, hd.tube[2] + to[1] * 0.05 - R[1] * 0.05);
      L.tube.rotation.set(0, 0, 0); L.tube.rotateOnWorldAxis(new THREE.Vector3(to[0], 0, to[1]), 0.35);
      L.tubeMat.color.setRGB(0.55 + 1.3 * lit * (1 + 0.15 * Math.sin(f * 2.1)), 0.6 + 0.7 * lit, 0.75 + 2.8 * lit);
    }
  }
  // Tesla's bulb: in the card plane at his hand, drawn pulled toward the lens like his card (homothety about the lens, the
  // same picture), a little nearer than the card so it sits in front of his hand
  cam.getWorldPosition(tmp);
  const right = tmp2.set(1, 0, 0).applyQuaternion(cam.quaternion); const rl = Math.hypot(right.x, right.z) || 1;
  const R2: [number, number] = [right.x / rl, right.z / rl], b0 = teslaBulbAt(f, R2), bl = f >= L0 ? bulbL(f, R2) : null;
  const b = bl ? { ...b0, w: bl.w, vis: true, glow: 1, tilt: 0.05 * Math.sin(f * 0.37), pop: 1 } : b0, pullB = bl ? bl.pull : SEAT_PULL;
  const show = chamber && b.vis;
  L.bulb.g.visible = show; L.bulbLight.intensity = 0;
  if (show) {
    const W = new THREE.Vector3(...b.w), D = tmp.distanceTo(W), s = Math.max(0.2, (D - pullB - 0.06) / D);
    L.bulb.g.position.copy(W).sub(tmp).multiplyScalar(s).add(tmp);
    L.bulb.g.scale.setScalar(1.6 * s * (0.5 + 0.5 * b.pop));
    L.bulb.g.rotation.set(0, 0, b.tilt);
    const blaze = bulbBlazeAt(f);
    // user 2026-11-13 ("the corridor wall still looks too bright from the bulb"): past the door (z < -4) the bulb dims to a
    // soft glow and its light drops to a quarter, so the narrow corridor's walls stop blowing out
    const corr = Math.min(1, Math.max(0, (-4.0 - b.w[2]) / 1.2));
    L.bulb.set(Math.min(1.6, b.glow + 0.8 * blaze) * (1 - 0.45 * corr));
    L.bulbLight.position.copy(L.bulb.g.position).y += 0.15 * s;
    L.bulbLight.intensity = (1.6 * b.glow + 10 * blaze) * (1 - 0.75 * corr);
  }
};
