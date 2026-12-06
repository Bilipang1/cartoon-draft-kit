// Heist scene 6 set poses (note #35 rebuild, 2026-11-19), yard-local metres: the release rod CJ pulls, the trailer settling onto its
// landing legs, the two air lines popping off the trailer and swinging from the cab (a damped pendulum each), the fob blinks, the
// freight train (it brakes to a stop after the hit), the cab thrown by the physics in moves.ts (shove, one roll, landing, bounce,
// slide), its driver door torn off on the landing and tumbling away on its own ballistic path, the front ladder CJ climbs, Big
// Smoke's bowler fluttering down onto the trailer roof beside CJ.
import * as THREE from "three";
import { RAIL_Y } from "./yard";
import type { YardRefs } from "./yard";
import { S6, trainX, yardRig, yardTrailer, rigXf, CJ_ROOF, CAB_LAND, cabCentre, LADDER_X, ROOF_Y, ss, lerp, doorYard, smokeWindow } from "./moves";
import { NOINK } from "../../engine/ink";
import type { Rig } from "./moves";
import { applyRig } from "./s5set";

export type S6Refs = { hat: THREE.Group; blink: THREE.Mesh[]; roof: THREE.PointLight; front: THREE.PointLight; handle: THREE.Group; ladder: THREE.Group; hoses: THREE.Mesh[]; flyDoor: THREE.Object3D | null; fire: THREE.PointLight };
export const buildS6 = (yard: THREE.Group): S6Refs => {
  const hat = new THREE.Group(); hat.name = "hsBowler"; const blk = new THREE.MeshStandardMaterial({ color: "#1e1c22", roughness: 0.55 });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.05, 1.1), blk); crown.position.y = 0.04; hat.add(crown);
  hat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 20).scale(1, 1, 1.1), new THREE.MeshStandardMaterial({ color: "#121014", roughness: 0.6 })));
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.015, 24).scale(1, 1, 1.12), blk); brim.position.y = -0.02; hat.add(brim);
  hat.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); hat.visible = false; yard.add(hat);
  const blink = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffb03a", toneMapped: false })); m.visible = false; return m; });
  // a yard-light fill over the trailer's front end (the end beat on CJ) + a work light on the rig's nose at the stop
  const roof = new THREE.PointLight("#ffd8a8", 0, 16, 1.2); roof.position.set(3.5, RAIL_Y + 8.5, 1.5); yard.add(roof);
  const front = new THREE.PointLight("#ffe6c0", 0, 18, 1.3); front.position.set(-3.2, RAIL_Y + 8.5, -7.5); yard.add(front);
  // the fifth-wheel release: a red-knobbed pull rod out of the tractor's -x side by the kingpin
  const handle = new THREE.Group(); handle.name = "hsRelease";
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.7, roughness: 0.35 })); rod.rotation.z = Math.PI / 2; rod.position.x = 0.27; handle.add(rod);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshStandardMaterial({ color: "#d21e1e", roughness: 0.4 })); knob.position.x = 0.56; handle.add(knob);
  // the trailer's front ladder (two rails + rungs every 0.3 m, ground to roof), bolted on the front wall at x LADDER_X
  const ladder = new THREE.Group(); ladder.name = "hsTrLadder"; const lm = new THREE.MeshStandardMaterial({ color: "#b8bcc2", metalness: 0.65, roughness: 0.35 });
  // trailer-local (attached on the first pose): front wall at local z 0.9, yaw pi, so world x LADDER_X = local x 0.2 - LADDER_X
  const lx = 0.2 - LADDER_X, H = ROOF_Y + 0.35; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, 0.05), lm); r.position.set(lx + s * 0.22, -0.3 + H / 2, 0.97); ladder.add(r); }
  for (let y = -0.15; y < ROOF_Y - 0.05; y += 0.3) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8).rotateZ(Math.PI / 2), lm); g.position.set(lx, y, 0.99); ladder.add(g); }
  ladder.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
  // the two air lines (red = emergency, blue = service), rebuilt each frame
  const hoses = ["#c8282a", "#2a5ac8"].map((c, i) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 })); m.name = "hsAirLine" + i; m.castShadow = true; yard.add(m); return m; });
  const fire = new THREE.PointLight("#ff8a3a", 0, 9, 1.4); yard.add(fire); // the wreck's fire glow (lights Smoke through the windshield)
  return { hat, blink, roof, front, handle, ladder, hoses, flyDoor: null, fire };
};
const HOSE_CAB: [number, number, number][] = [[0.3, 2.55, -2.02], [-0.3, 2.55, -2.02]], HOSE_TR: [number, number, number][] = [[0.3, 2.1, 0.92], [-0.3, 2.1, 0.92]];
const tube = (m: THREE.Mesh, pts: THREE.Vector3[]) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.022, 7); };
const V = (p: [number, number, number]) => new THREE.Vector3(p[0], p[1], p[2]);
/** the torn-off door's flight: from its pose on the cab at the landing, thrown +x and up, spinning, landing flat and skidding */
const doorFly = (g: number, p0: THREE.Vector3): { p: THREE.Vector3; rx: number; rz: number; ry: number } => {
  const G = 9.8 / 900, vx = 0.42, vy = 0.16, tl = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0.1, p0.y - 0.35))) / G, t = Math.min(g, tl), slide = Math.max(0, g - tl);
  const x = p0.x + vx * t + (slide > 0 ? 0.25 * (1 - Math.exp(-slide / 8)) * 8 : 0), y = g < tl ? p0.y + vy * t - 0.5 * G * t * t : 0.35;
  return { p: new THREE.Vector3(x, y, p0.z - 0.6 * Math.min(1, g / tl)), rx: g < tl ? 0.21 * t : Math.PI / 2, rz: g < tl ? -0.09 * t : -0.09 * tl, ry: 0.04 * t };
};
const BLINK_ON = new THREE.MeshBasicMaterial({ color: "#ffb43a", toneMapped: false });
export const poseS6 = (R: S6Refs, Y: YardRefs, f: number, cam?: THREE.Camera) => {
  if (!R.blink[0].parent) { R.blink.forEach((m, i) => { m.position.set(i % 2 ? -1.3 : 1.3, i < 2 ? 2.5 : 1.1, i < 2 ? 0.8 : -3.9); Y.truck.add(m); }); Y.truck.add(R.handle); Y.trailer.add(R.ladder); }
  R.front.intensity = f >= 1440 && f < 1552 ? 5 * (1 - ss(f, 1536, 1552)) : 0; /* at 12 the chrome tanks bloomed into a glowing rod */ R.roof.intensity = f >= 1836 ? 30 : 0;
  R.handle.position.set(1.3 + 0.25 * ss(f, S6.PULL[0], S6.PULL[1]), 0.95, -2.45); // truck-local: +x local = world -x (the cab's yaw is pi)
  // note #44: the fob locks it: the four amber blinkers flash twice (3 f on, 3 f off), no glow balls over the windows
  const bl = f >= S6.FOB && f < S6.FOB + 12 && Math.floor((f - S6.FOB) / 3) % 2 === 0; R.blink.forEach((m) => { m.visible = false; });
  Y.truck.traverse((o) => { const m = o as THREE.Mesh; if (m.name !== "hsBlinker") return; m.userData.off ??= m.material; m.material = bl ? BLINK_ON : (m.userData.off as THREE.Material); });
  { const d = Y.truck.getObjectByName("hsTruckDoorP"); if (d) d.rotation.y = doorYard(f); } // note #43: CJ hops out through the open door
  // note #46: Big Smoke leans OUT of the passenger window, so his camera-facing card stands outside the door skin; this depth-only
  // panel 0.4 m outside the door's lower panel (drawn after the door, before the cards: renderOrder 0.95 < 1) hides the belly below
  // the sill while the door keeps its own colour. NOINK: the ink pass never sees it.
  // note #55: its top edge was a fixed 2.04, so from a high lens it cut his belly above the real sill (over the red door) and his
  // outline poked out past its 1.2 m side. Now it spans the door and past its rear post (z -1.2..1.2) and its top edge is set every frame where the
  // lens -> sill ray (the door's outer sill edge, x 1.22 y 2.08) crosses the matte's plane, so the cut lands exactly on the sill
  { let o = Y.truck.getObjectByName("hsWinOcc") as THREE.Mesh | undefined;
    if (!o) { o = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1).translate(0, -0.5, 0).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
      o.name = "hsWinOcc"; o.renderOrder = 0.95; o.layers.set(NOINK); o.castShadow = false; o.receiveShadow = false; Y.truck.add(o); }
    o.visible = smokeWindow(f) > 0.6; } // note #59: only while his card stands out past the skin (below that the real door hides him); off before CJ walks behind it
  // the rigs (s5set poses them before the hit; from the hit on the cab follows the physics)
  const cab: Rig = yardRig(f), tr = yardTrailer(f); applyRig(Y.trailer, tr); applyRig(Y.truck, cab);
  { const o = Y.truck.getObjectByName("hsWinOcc"); if (o && o.visible) { const XO = 1.95, XS = 1.22, YS = 2.08; let top = 2.04;
      if (cam) { Y.truck.updateMatrixWorld(true); const L = Y.truck.worldToLocal(cam.getWorldPosition(new THREE.Vector3())); if (L.x > XO + 0.3) top = Math.min(2.45, Math.max(1.9, YS + ((L.y - YS) * (XO - XS)) / (L.x - XS))); }
      o.position.set(XO, top, 1.0); o.scale.y = top - 0.4; } } // note #59: 1.95 out (his turned card's front edge reached past 1.62), z -0.6..2.6 (past the door's front edge + the air cleaner: the front-side lens saw the belly there; the rear stops short of CJ's walk-off), down to 0.4 m
  // the train: far down the line until it rushes in; it brakes to a stop after the hit
  if (f >= 1497) Y.train.position.x = trainX(f);
  // the driver door: torn off on the landing, then its own flight (a clone; the cab's door hides)
  const door = Y.truck.getObjectByName("hsTruckDoor");
  if (door && !R.flyDoor) { const fd = door.clone(true); fd.name = "hsFlyDoor"; fd.visible = false; Y.truck.parent?.add(fd); R.flyDoor = fd; }
  const fdr = R.flyDoor; if (door && fdr) { const off = f >= CAB_LAND; door.visible = !off; fdr.visible = off;
    if (off) { const lr = yardRig(CAB_LAND), p0 = V(rigXf(lr, [-1.16, 0, 1.12])), d = doorFly(f - CAB_LAND, p0); fdr.rotation.order = "YXZ"; fdr.position.copy(d.p); fdr.rotation.set(d.rx, lr.yaw + d.ry, d.rz); } }
  // the air lines: a sagging loop cab -> trailer; popped off the trailer end (red 1615, blue 1618) they hang from the cab and swing
  R.hoses.forEach((m, i) => { const a = V(rigXf(cab, HOSE_CAB[i])), pop = S6.HOSE[0] + i * 3;
    if (f < pop) { const b = V(rigXf(tr, HOSE_TR[i])), mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.45, 0)); tube(m, [a, a.clone().lerp(mid, 0.5).add(new THREE.Vector3(0, -0.12, 0)), mid, mid.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.1, 0)), b]); return; }
    const g = f - pop, L = 1.05, th = 0.9 * Math.exp(-g / 18) * Math.cos(g * 0.33) * (f < S6.HIT ? 1 : 0) + (f >= S6.HIT ? 0.6 * Math.sin((f - S6.HIT) * 0.4) * Math.exp(-(f - S6.HIT) / 20) : 0);
    const down = new THREE.Vector3(0, -1, 0), along = V(rigXf({ ...cab, x: 0, y: 0, z: 0 }, [0, 0, -1])).normalize(), end = a.clone().add(down.multiplyScalar(L * Math.cos(th))).add(along.multiplyScalar(L * Math.sin(th)));
    const mid = a.clone().lerp(end, 0.5).add(V(rigXf({ ...cab, x: 0, y: 0, z: 0 }, [0, 0, -0.12])));
    tube(m, [a, a.clone().lerp(mid, 0.5), mid, mid.clone().lerp(end, 0.5), end]); });
  { const on = ss(f, CAB_LAND, CAB_LAND + 6), c = cabCentre(f); R.fire.intensity = on * (16 + 4 * Math.sin(f * 0.9) + 3 * Math.sin(f * 2.3)); R.fire.position.set(c[0] - 0.2, c[1] + 1.1, c[2] - 1.6); }
  // the bowler: knocked off Smoke's head by the hit, tossed back on the blast, a high arc, then a flutter (rocking) down onto the
  // trailer roof beside CJ, a small rock to rest
  R.hat.visible = f >= S6.HIT + 2;
  if (R.hat.visible) { const c0 = cabCentre(S6.HIT + 2), xs = CJ_ROOF[0] + 0.62, zs = CJ_ROOF[2] + 0.45, y1 = RAIL_Y + ROOF_Y - 0.06 + 0.03, land = f >= S6.HAT_LAND, g = f - S6.HAT_LAND;
    const u = ss(f, S6.HIT + 2, S6.HAT_LAND), rise = Math.sin(Math.min(1, (f - S6.HIT - 2) / 26) * Math.PI / 2), fall = ss(f, S6.HIT + 28, S6.HAT_LAND);
    const y = land ? y1 : lerp(c0[1] + 1.2 + 7.5 * rise, y1, fall), drift = Math.sin((f - S6.HIT) * 0.16) * 0.5 * (1 - u);
    R.hat.position.set(lerp(c0[0], xs, u) + drift, y, lerp(c0[2], zs, u));
    R.hat.rotation.set(land ? 0.22 * Math.exp(-g / 8) * Math.cos(g * 0.9) : 0.5 * Math.sin((f - S6.HIT) * 0.21), (f - S6.HIT) * 0.12 * (1 - u), land ? 0.15 * Math.exp(-g / 8) * Math.sin(g * 0.9) : 0.45 * Math.cos((f - S6.HIT) * 0.18)); }
};
