// The V-2 ride world: five places far apart in one scene (moves.ts PL), each its own named group so a shot hides the rest.
//   launch.ts  the V-2 battery in the pine woods + the 50-rocket ride on its pad (lines 3, 6)
//   city.ts    a German old-town street under the bombers, night + day (line 2)
//   london.ts  the Whitehall roof, Big Ben, the Thames, St Paul's, barrage balloons (hook, lines 4-8)
//   sky.ts     60 km up: the Earth's curve, the ride on its flame (lines 6, 8-10)
//   farm.ts    the Kent cabbage farm with the crater (lines 3, 10)
// Plan v1 moving pieces (poseSet): the hook's fireworks on Hitler's backside, the two fired V-2s, the ride lifting off, the
// sky ride tipping over and blowing apart, the live oxygen hose, the farm V-2 + its crater appearing on impact.
import * as THREE from "three";
import type { Kit } from "../../engine/build";
import { S4 } from "./s3";
import { NOINK } from "../../engine/ink";
import { PL, GROUP, Place, placeOf, shotOf } from "./story";
import { buildLaunch } from "./launch";
import { buildCity, poseCity, CityRefs } from "./city";
import { buildLondon, poseLondon, LondonRefs } from "./london";
import { buildSky, poseSky, SkyRefs } from "./sky";
import { buildFarm, poseFarm, FarmRefs } from "./farm";
import { buildCamp, ROCKET_CRATE, HITLER_AT } from "./camp";
import { buttW, feetY, hookFeet, hookHip, gagPose } from "./cast";
import { CAMP_SOLIDS } from "./camp";
import { RH } from "./poses";
import { SU } from "../../engine/act";
import type { CamInfo } from "../../engine/act";
import { buildCovers, poseCovers, Cover } from "./covers";
import { bomber, poseBomber, bomb, cumulus } from "./bombers";
import { SLOTS, BOMBS, planeAt, planeRot, bombAt, foldAt, ss2, S2 } from "./s2";
import { S3, PAD_A, rocketA, rocketB, farmRocket } from "./s3";
import { fireworks, rocketBunch, v2rocket, poseRide, hoseMesh, setHose, REG_OUT } from "./props3d";
import { handAt, GRAB, LIFT, flightAt, SHOVE, sidePts, CH, CH_FACE, B, ss, fired0, fired1, rideLaunchM, farmV2, rideSkyM, blowAt, tipAt, altAt, DIVE } from "./moves";

type V3 = [number, number, number];
export type RocketSet = { groups: Record<Place, THREE.Group>; city: CityRefs; london: LondonRefs; sky: SkyRefs; farm: FarmRefs;
  padRide: THREE.Object3D; fired: THREE.Object3D[]; fw: THREE.Object3D; farmV2: THREE.Object3D; crater: THREE.Object3D | undefined; hoses: THREE.Mesh[]; bag?: THREE.Mesh; covers: Cover[]; handful: THREE.Object3D; gagRocket: THREE.Object3D;
  /** S2: the bomber stream, the bombs, the night Lancasters, the cloud banks, the far blocks' fold frames */
  s2: { planes: THREE.Object3D[]; bombs: THREE.Object3D[]; nightLancs: THREE.Object3D[]; farT: number[] } };
const group = (R: THREE.Object3D, p: Place) => { const g = new THREE.Group(); g.name = GROUP[p]; g.position.set(...PL[p]); R.add(g); return g; };

export const buildSet = (R: THREE.Object3D, _kit: Kit): RocketSet => {
  const groups = Object.fromEntries((Object.keys(PL) as Place[]).map((p) => [p, group(R, p)])) as Record<Place, THREE.Group>;
  const L = buildLaunch(groups.launch);
  buildCamp(groups.camp);
  const fw = fireworks(); fw.name = "rkFireworks"; groups.camp.add(fw);
  // the open crate of firework rockets at his back-right (rows of bunches standing in straw)
  { const c = new THREE.Group(); c.name = "rkFwCrate"; c.position.set(...ROCKET_CRATE); groups.camp.add(c);
    const wood = new THREE.MeshStandardMaterial({ color: "#c8a070", roughness: 0.85 }); for (const [w, h, d, x, y, z] of [[0.7, 0.42, 0.04, 0, 0.21, 0.23], [0.7, 0.42, 0.04, 0, 0.21, -0.23], [0.04, 0.42, 0.5, 0.33, 0.21, 0], [0.04, 0.42, 0.5, -0.33, 0.21, 0], [0.7, 0.04, 0.5, 0, 0.02, 0]])
      { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = true; c.add(m); }
    /* #261: no loose bunches: the crate holds the ONE 50-rocket bundle he lifts out whole (S.fw, posed in poseSet) */ }
  const fv = v2rocket("camo", 0.03); fv.name = "rkFarmV2"; groups.farm.add(fv);
  const S: RocketSet = { groups, city: buildCity(groups.city), london: buildLondon(groups.london), sky: buildSky(groups.sky), farm: buildFarm(groups.farm),
    padRide: L.ride, fired: L.fired, fw, farmV2: fv, crater: undefined, hoses: [], s2: { planes: [], bombs: [], nightLancs: [], farT: [] }, gagRocket: (() => { const g = rocketBunch(1, 0); g.name = "rkGagRocket"; groups.london.add(g); return g; })(), covers: buildCovers(R), handful: (() => { const h = rocketBunch(10, 0.06); h.name = "rkHandful"; groups.camp.add(h); return h; })() };
  S.crater = groups.farm.getObjectByName("rkCrater");
  // ---- S2 (PLAN_v2): the bomber stream, its bombs, a night Lancaster stream, cumulus banks round the bombers' height
  { const C = groups.city, planes = SLOTS.map((sl, i) => { const b = bomber(sl.kind); b.name = "rkBomber" + i; C.add(b); return b; });
    const bombs = BOMBS.map(() => { const b = bomb(); C.add(b); return b; });
    const nightLancs = [0, 1, 2, 3].map((i) => { const b = bomber("lanc"); b.name = "rkNightLanc" + i; C.add(b); return b; });
    let sd = 31; const r = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    // clouds sit BELOW the stream and outside the bomb corridor (r1 had them in front of the lens and over the town)
    for (let i = 0, n = 0; i < 400 && n < 24; i++) { const x = -200 + r() * 400, z = -160 + r() * 380; if (Math.abs(x - 5) < 55 && z > -100 && z < 110) continue;
      const c = cumulus(100 + i, 24 + r() * 30); c.position.set(x, 52 + r() * 26, z); c.rotation.y = r() * 6; c.layers.set(NOINK); c.name = "rkCloud"; C.add(c); n++; }
    const farT = S.city.far ? S.city.far.at.map(([x, z]) => foldAt(x, z, 9)) : [];
    S.s2 = { planes, bombs, nightLancs, farT }; }
  // the live oxygen hose rides in each ride's seat frame (chest clip -> regulator)
  for (const r of [L.ride, S.sky.ride]) { const seat = r.getObjectByName("seat"); if (seat) { const h = hoseMesh(); seat.add(h); S.hoses.push(h); } }
  // r20 (PLAN_v4 S9a): the rubber breathing bag on the sky ride's hose; it flops flat as he sucks the last air out of it
  { const seat = S.sky.ride.getObjectByName("seat"); if (seat) { const bag = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: "#3e3a40", roughness: 0.45, metalness: 0.05 })); bag.name = "rkBag"; seat.add(bag); S.bag = bag; } }
  // self-lit / see-through pieces (fire, smoke, beams, trails, the sky dome, clouds) carry no world ink
  for (const g of Object.values(groups)) g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && (m instanceof THREE.ShaderMaterial || (m instanceof THREE.MeshBasicMaterial && (m.transparent || m.blending === THREE.AdditiveBlending)))) o.layers.set(NOINK); });
  return S;
};

/** the hose from his chest clip (seat frame) to the regulator: sags under +g, floats in 0 g, whips in the dive */
const hosePts = (f: number): V3[] => {
  const C: V3 = [-0.04, 0.42, 0.17], E = REG_OUT, g = ss(f, B.SHOOTS, 928) * (1 - ss(f, 938, 950)), zero = f >= 940 && f < DIVE.WAKE - 8 ? 1 : 0, dive = f >= DIVE.WAKE - 8 ? 1 : 0; /* r20: the dive whips it from the tip-over */
  const m: V3 = [(C[0] + E[0]) / 2, (C[1] + E[1]) / 2 - 0.12 - 0.1 * g + 0.22 * zero * (1 + 0.15 * Math.sin(f * 0.09)) - 0.2 * dive, (C[2] + E[2]) / 2 + 0.1 + 0.08 * dive * Math.sin(f * 0.8)];
  const m2: V3 = [m[0] + 0.06 * zero * Math.sin(f * 0.07), m[1] - 0.04, m[2] + 0.04];
  return [C, [C[0] + 0.03, C[1] - 0.08 - 0.05 * g + 0.1 * zero, C[2] + 0.06], m, m2, [E[0] - 0.06, E[1] + 0.02, E[2]], E];
};

export const poseSet = (S: RocketSet, id: number, f: number, _t: number, cam: THREE.PerspectiveCamera) => {
  const p = placeOf(id), night = shotOf(id).light === "night";
  for (const h of S.hoses) setHose(h, hosePts(f));
  if (S.bag) { const m = hosePts(f)[2], full = 1 - 0.5 * ss(f, 1268, 1276) - 0.38 * ss(f, 1280, 1288) + 0.04 * Math.sin(f * 0.15) * (1 - ss(f, 1262, 1268)); /* two sucks: half, then flat */
    S.bag.position.set(m[0] + 0.02, m[1] - 0.09, m[2] + 0.07); S.bag.scale.set(0.085, 0.06 * (0.25 + 0.75 * full), 0.045 * (0.3 + 0.7 * full)); S.bag.rotation.set(0.3 * (1 - full), 0, 0.15); }
  poseCovers(S.covers, f, cam);
  if (p === "city") { poseCity(S.city, f, night, cam); poseS2(S, f, night); }
  else if (p === "london") { S.london.staff.visible = id === 21; /* r19 (#312): the War Office flagstaff, the forecourt take only */ poseLondon(S.london, f, cam);
    { const dl = S.groups.london.getObjectByName("rkWRDial") as THREE.Mesh | undefined; if (dl) (dl.material as THREE.MeshStandardMaterial).emissive.setRGB(0.63 + (f >= 572 && f < 600 ? 0.35 * Math.sin(f * 2.3) : 0), 0.47, 0.12); } // r16: the message crackling in
    // S4 gag (id 16): the firecracker in Hitler's fists -> rammed into Churchill's backside (the cast's hand point)
    S.gagRocket.visible = id === 16;
    if (id === 16) { const Rr = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize(), { HP, hx, hy, upC } = gagPose(f), Fw = new THREE.Vector3(Rr.z, 0, -Rr.x);
      S.gagRocket.position.set(HP[0] + Rr.x * ((hx - 300) * SU - 0.1) - Fw.x * 0.09, (975 - hy) * SU + upC, HP[2] + Rr.z * ((hx - 300) * SU - 0.1) - Fw.z * 0.09); // r18 (#300 "buggy"): 9 cm toward the lens, in his fists (Fw points away from the lens: +6 cm sat behind his card, through his body)
      S.gagRocket.lookAt(S.gagRocket.position.x + PL.london[0] + Rr.x, S.gagRocket.position.y + PL.london[1], S.gagRocket.position.z + PL.london[2] + Rr.z); } }
  else if (p === "camp") {
    // #261: ALL 50 rockets are one bundle (the fan): standing noses-down in the crate in front of him, lifted out whole in his
    // fists on GRAB, swung (turning noses-first toward his seat) round over his hip and rammed in on SHOVE; after that the fan
    // sits 5 cm behind his card so the card hides the tips (#236/#237). The belt ring (child 0) read as a dark tail: hidden.
    // On lift-off the fan swings from his facing to the climb direction and rides with him.
    const lifted = f >= LIFT, RAM = SHOVE[0];
    S.fw.children.forEach((c, i) => { c.visible = i > 0; }); S.handful.visible = false;
    const Rr = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), rl = Math.hypot(Rr.x, Rr.z) || 1, R: V3 = [Rr.x / rl, 0, Rr.z / rl], Fw: V3 = [R[2], 0, -R[0]];
    const camI = { right: Rr, pos: cam.position } as unknown as CamInfo, swing = ss(f, LIFT - 3, LIFT + 3);
    // in the seat (after the ram) / in the air: at his hips, pointing the way he flies (noses into his seat), just behind the card
    const a = flightAt(f), b2 = flightAt(f + 1), fd = new THREE.Vector3(b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]).normalize();
    const bt = lifted ? hookHip(camI, f) : buttW(camI, f), D = new THREE.Vector3(...R).lerp(lifted ? fd : new THREE.Vector3(...R), swing).normalize();
    // #267: in the air the bundle's front sits ON his seat (tubes 0.04 behind the hips along the flight, 5 cm behind the card)
    const seatP = new THREE.Vector3(bt[0] + (lifted ? -0.04 : 0.1) * D.x + 0.05 * Fw[0], bt[1] + (lifted ? -0.04 : 0.1) * D.y, bt[2] + (lifted ? -0.04 : 0.1) * D.z + 0.05 * Fw[2]);
    S.fw.position.copy(seatP); S.fw.lookAt(seatP.x + PL.camp[0] + D.x, seatP.y + PL.camp[1] + D.y, seatP.z + PL.camp[2] + D.z);
    if (f < RAM + 3) {
      const qSeat = S.fw.quaternion.clone(), qCrate = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0, "YXZ")); // #264: noses UP, sticks down in the crate (noses-down it hung over the rim)
      const crateP = new THREE.Vector3(ROCKET_CRATE[0], ROCKET_CRATE[1] + 0.56, ROCKET_CRATE[2]); // tubes 0.73-1.04 m: their lower third inside the 0.86 m rim, the sticks down inside both crates
      // the bundle in his fists: the profile card's hand point, sliding from the crate's depth to just behind the card plane
      // #268 (it clipped through his body and the box): lifted straight up out of the crate first, then carried wholly IN FRONT of
      // him (lens side, 0.32 m: the bundle's radius is 0.27), and only taken behind him as it swings round past his back to the seat
      const hd = handAt(f, RH.HH), F = hookFeet(camI, f), dep = 0.45 - 0.77 * ss(f, 45, 49) + 0.37 * ss(f, 49, 53);
      const handP = new THREE.Vector3(F[0] + R[0] * (hd.h[0] - 300) * SU + Fw[0] * dep, F[1] + (975 - hd.h[1]) * SU, F[2] + R[2] * (hd.h[0] - 300) * SU + Fw[2] * dep);
      const held = ss(f, GRAB - 1, GRAB + 2), home = ss(f, RAM - 1, RAM + 3);
      S.fw.position.copy(crateP.lerp(handP, held)).lerp(seatP, home);
      S.fw.quaternion.copy(qCrate.slerp(qSeat, ss(f, 45, 53))); // turns only once the sticks are clear of the crate
    }
  }
  else if (p === "launch") {
    rideLaunchM(f).decompose(S.padRide.position, S.padRide.quaternion, S.padRide.scale);
    // S3: the ride stays hidden until S4 reveals it; A + B stand on their tables, then fly (A tips over, B bursts)
    S.padRide.visible = id !== 4 && id !== 24; /* r21: take 24 = A2, the rockets from the ground */
    // r19 (#310 "highlight the rockets with a subtle glow"): while the S4 crane shows the bundle, its rocket skins glow warm
    // (own clones of the v2 materials, so no other rocket in the film lights up)
    { const ud = S.padRide.userData as { glow?: THREE.MeshStandardMaterial[] };
      if (!ud.glow) { const done = new Map<THREE.Material, THREE.MeshStandardMaterial>(); ud.glow = [];
        S.padRide.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material) || !m.material.name.startsWith("v2") || !(m.material as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
          let c = done.get(m.material); if (!c) { c = (m.material as THREE.MeshStandardMaterial).clone(); done.set(m.material, c); ud.glow!.push(c); } m.material = c; }); }
      const g = 0; /* r21 (#322 "the highlight is bad"): no glow on the bundle */ void id;
      for (const m of ud.glow) { m.emissive.setRGB(0.95, 0.72, 0.32); m.emissiveIntensity = 0.32 * g * (0.9 + 0.1 * Math.sin(f * 0.35)); } }
    const a = S.fired[0], b = S.fired[1], ra = rocketA(f);
    a.visible = id === 4 || id === 24; a.position.set(...(f < S3.LIFT ? ([PAD_A[0], 2.2, PAD_A[2]] as [number, number, number]) : ra.p)); a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...ra.dir)); /* #272: nose along its heading */
    b.visible = (id === 4 || id === 24) && f < S3.BURST; b.position.set(...rocketB(f)); b.rotation.set(0, 0.3, 0);
    // r13 S4: the mug + the phone jump on each fist slam (up 5 f, down with a little bounce)
    { const jump = (e: number) => { const g = f - e; return g < 0 || g > 9 ? 0 : 0.06 * Math.sin((g / 9) * Math.PI) * (1 - g / 12); }, j = Math.max(...S4.SLAMS.map(jump));
      const mug = S.groups.launch.getObjectByName("rkMug"), ph = S.groups.launch.getObjectByName("rkPhone");
      if (mug) { mug.position.y = 1.0 + j; mug.rotation.z = 4 * j * Math.sin(f * 1.7); } if (ph) ph.position.y = 1.0 + 0.6 * j; }
    const btn = S.groups.launch.getObjectByName("rkButton") as THREE.Mesh | undefined; if (btn) (btn.material as THREE.MeshStandardMaterial).emissive.setRGB(f >= S3.PRESS - 1 && f < S3.PRESS + 30 ? 0.9 : 0, 0.05, 0.02);
  }
  else if (p === "sky") {
    const M = rideSkyM(f); M.decompose(S.sky.ride.position, S.sky.ride.quaternion, S.sky.ride.scale);
    poseRide(S.sky.ride, blowAt(f));
    // r21 (PLAN_v5 I3, #337 #338): the heat shows on the metal itself, from the tips back (the railway ref's heated rail):
    // purple -> red -> orange -> yellow-white on the warhead sections, the middle sections later; own clones per section
    { const ud = S.sky.ride.userData as { heat?: THREE.MeshStandardMaterial[][] };
      if (!ud.heat) { const H: THREE.MeshStandardMaterial[][] = [[], [], []], seen = new Map<string, THREE.MeshStandardMaterial>();
        S.sky.ride.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material) || !(m.material as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
          let sec = -1; o.traverseAncestors((a) => { const k = /^sec(\d)$/.exec(a.name); if (k && sec < 0) sec = +k[1]; }); if (sec < 1) return;
          const key = sec + "|" + m.material.uuid; let c = seen.get(key); if (!c) { c = (m.material as THREE.MeshStandardMaterial).clone(); seen.set(key, c); H[sec].push(c); } m.material = c; });
        ud.heat = H; }
      const hk = ss(f, 1384, 1440), ramp = (h: number): [number, number, number] => { const K: [number, number, number, number][] = [[0, 0, 0, 0], [0.25, 0.45, 0.08, 0.55], [0.5, 0.95, 0.12, 0.08], [0.75, 1.0, 0.5, 0.08], [1, 1.0, 0.92, 0.55]];
        let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; };
      const hs = [0, 0.75 * ss(f, 1408, 1452), Math.min(1, 0.85 * hk + 0.15 * ss(f, 1440, 1453))];
      ud.heat!.forEach((L, sec) => { const h = hs[sec], c = ramp(h); for (const m of L) { m.emissive.setRGB(c[0], c[1], c[2]); m.emissiveIntensity = 1.6 * h * (0.92 + 0.08 * Math.sin(f * 0.9 + sec)); } }); }
    poseSky(S.sky, f, cam, S.groups.sky.position, altAt(f), false, tipAt(f));
  }
  else if (p === "farm") {
    poseFarm(S.farm, f, cam);
    if (S.crater) S.crater.visible = false; // PLAN_v2: no crater (the S3 rocket does not burst)
    const fr = farmRocket(f); S.farmV2.visible = id === 5 && f >= S3.FARM - 8; S.farmV2.position.set(...fr.p); S.farmV2.rotation.set(0, 0, fr.tilt);
  }
};

/** S2: planes fly (props spin, the bay doors open), bombs hang in the bays then fall to their hits, hit houses + far blocks
 *  fold down into the ground (eased, a little shudder), the night stream of Lancasters crosses */
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Vp = new THREE.Vector3(), Vs = new THREE.Vector3();
export const poseS2 = (S: RocketSet, f: number, night: boolean) => {
  for (const o of [...S.city.b17, ...S.city.lancs]) o.visible = false; // the old stand-ins
  const doors = ss2(f, S2.DOORS[0], S2.DOORS[1]);
  S.s2.planes.forEach((g, i) => { g.visible = !night; const p = planeAt(i, f); g.position.set(...p); const pr = planeRot(i, f); g.rotation.set(pr.pitch, Math.PI, pr.roll, "YXZ"); poseBomber(g, f, doors); });
  BOMBS.forEach((b, k) => { const o = S.s2.bombs[k], a = bombAt(b, f); o.visible = !night && a.live; if (!o.visible) return;
    o.position.set(...a.p); o.rotation.set(a.pitch, Math.PI, 0.06 * Math.sin(f * 0.5 + b.ph), "YXZ"); o.scale.set(b.s, b.s, b.s * (1 + 0.15 * Math.max(0, a.v - 0.9))); /* #266 a speed stretch along its flight once it is fast (~2x at impact), instead of popping metres between frames */ });
  for (const h of S.city.houses) { const tf = foldAt(h.side * 14, h.z, h.w / 2 + 3), k = ss2(f, tf, tf + 16);
    h.g.position.set(h.side * 0.25 * Math.sin(k * 10) * (1 - k), -(h.h + 2) * k ** 1.3, 0); h.g.visible = k < 0.999;
    h.rub.visible = k > 0.02; h.rub.scale.set(1, Math.max(0.05, ss2(f, tf + 3, tf + 18)), 1); }
  const F = S.city.far; if (F) { let dirty = false;
    S.s2.farT.forEach((tf, i) => { if (!isFinite(tf)) return; const k = ss2(f, tf, tf + 14), sy = 1 - 0.88 * k;
      F.base[i].decompose(Vp, Q, Vs); M4.compose(Vp, Q, Vs.set(Vs.x, Vs.y * sy, Vs.z)); F.walls.setMatrixAt(i, M4);
      F.rbase[i].decompose(Vp, Q, Vs); Vp.y = F.h[i] * sy; M4.compose(Vp, Q, Vs.multiplyScalar(k > 0.6 ? 0.001 : 1)); F.roofs.setMatrixAt(i, M4); dirty = true; });
    if (dirty) { F.walls.instanceMatrix.needsUpdate = true; F.roofs.instanceMatrix.needsUpdate = true; } }
  S.s2.nightLancs.forEach((g, i) => { g.visible = night; const t = f - S2.NIGHT; g.position.set(-160 + 2.2 * t + i * 18, 150 + i * 9, -60 - i * 26); g.rotation.set(0, Math.PI / 2 + 0.1, 0); poseBomber(g, f, 0); });
};
