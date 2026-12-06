// Heist scene 5 set poses (note #35 rebuild, 2026-11-19): Big Smoke's rig out of the lot gate and LEFT onto Power St (-x), the
// trailer articulated behind the fifth wheel, the nose dipping under braking (YXZ order: yaw, then pitch, then roll in the rig's own
// frame); the roadblock of four cruisers west of the lot; the two cruisers that answer the crash (cruiser 1 swings in nose-first to
// Hawking, cruiser 2 stops on the road); the yard rig rolling down the yard road through the crossing arm to stop on the main line.
import * as THREE from "three";
import { copCar } from "./vehicles";
import { RAIL_Y } from "./yard";
import { streetTruck, streetRig, yardRig, yardTrailer, ARM_HIT, ROADBLOCK, S5, S6, ss, car1At, car2At, roadblockCar, CRASH, doorStreet } from "./moves";
import type { Rig } from "./moves";
import type { StreetRefs } from "./street";
import type { YardRefs } from "./yard";

export type S5Refs = { block: THREE.Group; lights: THREE.PointLight[]; work: THREE.PointLight };
export const buildS5 = (street: THREE.Group): S5Refs => {
  const block = new THREE.Group(); block.name = "hsRoadblock"; street.add(block); const lights: THREE.PointLight[] = [];
  ROADBLOCK.zs.forEach((z, i) => { const c = copCar(true); c.name = "hsRbCar" + i; c.position.set(ROADBLOCK.x - (i % 2) * 0.8, 0, z); c.rotation.y = (i % 2 ? 0.25 : -0.2) + Math.PI; block.add(c); });
  for (const [s, z] of [[-1, -3], [1, 3]]) { const L = new THREE.PointLight(s > 0 ? "#3a5aff" : "#ff2a3a", 0, 24, 1.5); L.position.set(ROADBLOCK.x + 2.5, 2.6, z); block.add(L); lights.push(L); }
  const work = new THREE.PointLight("#ffe0b0", 0, 14, 1.4); work.position.set(-5.6, 3.6, 19.5); street.add(work); // a site work light on the rig's passenger side (the climb-ins)
  return { block, lights, work };
};
/** a rig pose onto a group (three.js "YXZ" = yaw, then pitch, then roll in the rig's own frame, the same order as moves.rigXf) */
export const applyRig = (o: THREE.Object3D, R: Rig) => { o.rotation.order = "YXZ"; o.position.set(R.x, R.y, R.z); o.rotation.set(R.pitch, R.yaw, R.roll); };
/** the two cruisers that answer the crash: hidden until they are on their way in (st.cops gates the group), then on their paths */
export const poseCops = (St: StreetRefs, f: number) => {
  St.cops.position.set(0, 0, 0); St.cops.rotation.set(0, 0, 0);
  const c1 = St.cops.getObjectByName("hsCopCar0"), c2 = St.cops.getObjectByName("hsCopCar1"), p1 = car1At(f), p2 = car2At(f);
  if (c1) { c1.position.set(p1.x, 0, p1.z); c1.rotation.set(0, p1.yaw, 0); } if (c2) { c2.position.set(p2.x, 0, p2.z); c2.rotation.set(0, p2.yaw, 0); }
  St.cops.children.forEach((o) => { const L = o as THREE.PointLight; if (L.isPointLight) L.position.set(p1.x + (L.name === "hsCopBlue" ? 0.6 : -0.6), 2.4, p1.z); }); // the bar lights ride cruiser 1
};
export const poseS5 = (R: S5Refs, St: StreetRefs, Y: YardRefs, f: number) => {
  // the street rig: parked beside the shaft until it pulls off at S5.GO
  const P = streetTruck(f); applyRig(St.truck, streetRig(f)); St.trailer.position.set(P.trailer.x, 0.04, P.trailer.z); St.trailer.rotation.set(0, P.trailer.yaw, 0);
  R.work.intensity = f >= 1180 && f < 1300 ? 9 : 0;
  { const d = St.truck.getObjectByName("hsTruckDoorP"); if (d) d.rotation.y = doorStreet(f); } // note #43: Smoke + CJ climb in through the open door
  // note #42: the roadblock cruisers smashed aside (moves.roadblockCar); each turns about its body centre (0.75 up), so a roll never
  // swings the body through the road
  for (let i = 0; i < ROADBLOCK.zs.length; i++) { const c = R.block.getObjectByName("hsRbCar" + i); if (!c) continue;
    const p0 = (c.userData.p0 ??= { p: c.position.clone(), r: c.rotation.clone() }) as { p: THREE.Vector3; r: THREE.Euler };
    if (f < CRASH) { c.position.copy(p0.p); c.rotation.copy(p0.r); continue; } const k = roadblockCar(i, f);
    c.rotation.order = "YXZ"; c.rotation.set(0, k.yaw, k.roll); c.updateMatrix(); const o = new THREE.Vector3(0, 0.75, 0).applyEuler(c.rotation);
    c.position.set(k.x - o.x, k.y + 0.75 - o.y, k.z - o.z); }
  const ph = Math.floor(f / 5) % 2; R.lights.forEach((L, i) => { L.intensity = (i === 0) === (ph === 0) ? 7 : 1.5; });
  // the yard rig (scene 6 poses it from the stop on: the lift, the hit, the physics)
  if (f < S6.HIT) applyRig(Y.truck, yardRig(f)); applyRig(Y.trailer, yardTrailer(f));
  // the crossing arms DOWN (lamps already flashing: a train is coming); the near arm (+z side) smashed up and away at ARM_HIT, bouncing
  Y.arms.forEach((a, i) => { const side = (a.userData.side as number) ?? 1; const hit = i === 0 ? ss(f, ARM_HIT, ARM_HIT + 5) : 0;
    a.rotation.z = side * (Math.PI / 2) * 1.15 * hit + (i === 0 && f > ARM_HIT ? side * 0.12 * Math.exp(-(f - ARM_HIT - 5) / 6) * Math.cos((f - ARM_HIT) * 1.3) : 0); });
  void S5; void RAIL_Y;
};
