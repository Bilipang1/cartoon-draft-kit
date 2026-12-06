// bunker world (PLAN v3): the garden + cutaway (yard.ts) with its closed 3D rooms, the story pieces (gear.ts), the war room +
// the US lab (places.ts), the explainer chips (chips.ts), the sky (sky.ts) and the burning Berlin street (REUSED: rocket city.ts,
// with fire on every roof, burning windows, smoke columns and cellar windows added here). poseSet poses every state by (take, frame).
import * as THREE from "three";
import type { Kit } from "../../engine/build";
import { buildCity, poseCity, CityRefs } from "../rocket/city";
import { flat, glow, sm, canvas, ctx2tex, MAT } from "../rocket/wkit";
import { buildYard, YardRefs } from "./yard";
import { buildGear, GearRefs } from "./gear";
import { buildWarRoom, buildLab, WarRoom, Lab } from "./places";
import { buildChips, Chips, pop, place } from "./chips";
import { fatMan, burst, mushroom, grassWave, buildCover, poseCover, Cover } from "./sky";
import { beanTin } from "./props3d";
import { CHAIN_A, CHAIN_B } from "./layout";
import { GEN_L, BACK } from "./layout";
import { TOWER2, DRUM4 } from "./layout";
import { SHAFT, CH, GEN_G, TOWER, BURST, VB, HATCH, TABLE, MAP, BOMB_CRADLE, SEAT_FRONT, FILTER, ST, STREET_Z } from "./layout";
import { digY, ss, genAt } from "./track";
import { bomb13, nose13, HIT13, P13 } from "./story";
import { pop6, at } from "./chips";
import { buildFire, poseFire, FireRefs, night21 } from "./fire";
import { doorShut } from "./track";
import { BURST_F, bomb8, bombLow, PLANE1, toyRot, cradleAt, heave, EXHAUST_PTS, HIT8, C29, PHI29, TIN29, D3_Z, crate29, lid29, tinY29, crankA, genY26, drumX, polyAt as polyS, INTAKE_PTS, u24, u27, TARGET8, toyBomb, TOYBOMB_F0, TOYBOMB_F1, HOOK, oldId, PS, TOY_HELD } from "./story";

type V3 = [number, number, number];
export type BunkerSet = { smoke27: THREE.Mesh[]; rings27: THREE.Mesh[]; specks24: THREE.Mesh[]; Y: YardRefs; G: GearRefs; city: CityRefs; cityG: THREE.Group; roofFire: { o: THREE.Object3D; x: number }[]; roofSmoke: { o: THREE.Mesh; x: number; y: number }[]; fireLights: { L: THREE.PointLight; x: number }[];
  fat: THREE.Group; fat13: THREE.Group; lid13: THREE.PointLight; dust: Cover; boom: ReturnType<typeof burst>; cover: Cover; cloud: THREE.Group; hflash: THREE.Sprite; W: WarRoom; L: Lab; C: Chips; can: THREE.Group; deep: THREE.Group; out: THREE.Group;
  belly: THREE.PointLight; hookBall: THREE.Group; fire: FireRefs; cloud34: THREE.Group; grass: ReturnType<typeof grassWave> };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ez01 = (u: number) => { const x = Math.min(1, Math.max(0, u)); return 0.6 * x * x * (3 - 2 * x) + 0.4 * x; };
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const buildSet = (R0: THREE.Object3D, _kit: Kit): BunkerSet => {
  // hook A: every place but the war room is built into one group, hidden while the hook reads as a real city (poseSet)
  const R = new THREE.Group(); R.name = "bkOutside"; R0.add(R);
  const Y = buildYard(R), G = buildGear(R, Y.dig), W = buildWarRoom(R0), L = buildLab(R), C = buildChips(R, EXHAUST_PTS);
  // fix barrels-beans r1: a pale stripe across each drum's bung end (row 28 only) so the roll reads at tile size
  G.barrels.forEach((b) => { const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.08), sm("bkDrumStripe", () => new THREE.MeshLambertMaterial({ color: "#f0e2a8" }))); st.position.y = 0.447; st.name = "barrel"; st.userData.stripe28 = true; b.o.add(st); });
  // ---- the Berlin street (rocket city.ts), its street east-west at z -112; its far blocks that would stand in our garden go ----
  const cityG = new THREE.Group(); cityG.name = "bkCity"; cityG.position.set(10, 0, STREET_Z); cityG.rotation.y = Math.PI / 2; R.add(cityG);
  const city = buildCity(cityG), ground = flat("rkCityGround", "#5a5048");
  for (const c of [...cityG.children]) if ((c as THREE.Mesh).isMesh && (c as THREE.Mesh).material === ground) cityG.remove(c);
  if (city.far) { const zero = new THREE.Matrix4().makeScale(0, 0, 0); city.far.at.forEach(([xl], i) => { if (STREET_Z - xl > -75) { city.far!.walls.setMatrixAt(i, zero); city.far!.roofs.setMatrixAt(i, zero); } });
    city.far.walls.instanceMatrix.needsUpdate = true; city.far.roofs.instanceMatrix.needsUpdate = true; city.far.walls.computeBoundingSphere(); city.far.roofs.computeBoundingSphere(); }
  // ---- v3: the whole city on fire (shot 12): flames on every roof, burning windows on the street fronts, smoke columns ----
  const roofFire: { o: THREE.Object3D; x: number }[] = [], roofSmoke: { o: THREE.Mesh; x: number; y: number }[] = [];
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.42, 0.08), toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }); // normal blend: overlapping flames stay orange, never stack to white
  const coreM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.85, 0.35), toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false });
  const winFire = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.55, 0.12), toneMapped: false });
  const smokeM = new THREE.MeshLambertMaterial({ color: "#1c181a", transparent: true, opacity: 0.88, depthWrite: false });
  const haloTex = ctx2tex(canvas(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(255,200,120,1)"); gr.addColorStop(0.4, "rgba(255,120,40,0.6)"); gr.addColorStop(1, "rgba(255,80,20,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }));
  const haloM = new THREE.SpriteMaterial({ map: haloTex, color: new THREE.Color(0.55, 0.3, 0.15), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
  const fireLights: { L: THREE.PointLight; x: number }[] = [];
  for (let k = 0; k < 8; k++) { const L = new THREE.PointLight("#ff7a2a", 0, 70, 1.1); const xw = 30 - k * 22; L.position.set(xw, 14, STREET_Z); R.add(L); fireLights.push({ L, x: xw }); }
  city.houses.forEach((h, i) => { const lx = h.side * 14, xw = 10 + h.z;
    for (let k = 0; k < 3; k++) { const fg = new THREE.Group(); fg.position.set(lx + (k - 1) * 2.5, h.h - 1.5, h.z + (k - 1) * h.w * 0.28); cityG.add(fg);
      const a = new THREE.Mesh(new THREE.ConeGeometry(3.6, 16, 8, 1, true).translate(0, 8, 0), flameM); a.name = "bkRoofFlameGlow"; fg.add(a);
      const b = new THREE.Mesh(new THREE.ConeGeometry(2.0, 9, 8, 1, true).translate(0, 4.5, 0), coreM); b.name = "bkRoofFlameGlow"; fg.add(b);
      roofFire.push({ o: fg, x: xw }); void haloM; } // r2: no halo sprites (stacked along the street they washed the frame pink)
    for (let fl = 1; fl < 4; fl++) for (const dz of [-0.25, 0.25]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7), winFire); p.position.set(h.side * 8.62, fl * 3.3 + 1.8, h.z + dz * h.w); p.rotation.y = h.side > 0 ? -Math.PI / 2 : Math.PI / 2; p.name = "bkFireWin"; cityG.add(p); roofFire.push({ o: p, x: xw }); }
    if (i % 2 === 0) for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(6 + k * 2.5, 10, 8), smokeM); s.position.set(lx, h.h + 8 + k * 7, h.z); s.name = "bkSmokeBall"; cityG.add(s); roofSmoke.push({ o: s, x: xw, y: h.h + 8 + k * 7 }); } });
  // cellar windows with grates along the south row's plinth (shot 13)
  { const cw = sm("bkCellarWin", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(128, 64, (g) => { g.fillStyle = "#1a1418"; g.fillRect(0, 0, 128, 64); g.strokeStyle = "#5a5a60"; g.lineWidth = 6; for (let x = 10; x < 128; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } g.strokeRect(3, 3, 122, 58); })) }));
    for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.72), cw); m.position.set(-8 - k * 7.5, 0.45, STREET_Z + 8.58); /* r3 (section 701-1001): bigger, they show round the air ribbons */ m.rotation.y = Math.PI; m.name = "bkCellarWindow"; R.add(m); } }
  const fat = fatMan(); R.add(fat);
  // fix bombfall r1: row 13's falling bomb lit like the hook's toy (its skin + stars read from below, never a black disc)
  const fat13 = fatMan(); fat13.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const c = (m.material as THREE.MeshStandardMaterial).clone(); if (c.map) { c.emissiveMap = c.map; c.emissive.set("#c8c8b4"); c.emissiveIntensity = 0.7; } else { c.emissive.set("#5a5e3c"); c.emissiveIntensity = 0.9; } m.material = c; } }); fat13.visible = false; R.add(fat13);
  const lid13 = new THREE.PointLight("#fff1dc", 3, 5, 1); lid13.visible = false; R.add(lid13); // row 13: the hatch lid faces the lens against the sun: a fill so it is never a black box
  const boom = burst(); boom.g.position.set(...BURST); R.add(boom.g);
  const cloud = mushroom(); cloud.position.set(BURST[0], 0, BURST[2]); cloud.scale.setScalar(6); R.add(cloud);
  // fix burst r1 (rows 34-36): the fire-coloured cloud + the grass in front of the ground lens (G34)
  const cloud34 = mushroom(true); cloud34.visible = false; R.add(cloud34);
  const grass = grassWave(-7.5, 4.5, -8.6, 8, 3500); grass.m.visible = false; R.add(grass.m);
  const hflash = new THREE.Sprite(new THREE.SpriteMaterial({ color: new THREE.Color(3, 2.6, 2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  hflash.position.set(-120, 30, STREET_Z - 40); hflash.scale.set(220, 90, 1); hflash.name = "bkHorizonFlashGlow"; R.add(hflash);
  // the fact-prop: an open tin of beans on a crate in the near foreground (shot 24)
  // fix barrels-beans r1 (row 29): the closed bean crate near the lens (its lid hinged at the far edge), packed with tins to the rim;
  // the hero tin (big, "BEANS" facing the lens) rises out of it on "canned". Group local +z faces the lens (PHI29)
  const can = new THREE.Group(); can.name = "crates"; R.add(can); can.position.set(...C29); can.rotation.y = PHI29;
  { const wood = MAT.crate(), body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.45), wood); body.position.y = 0.2; body.name = "crates"; can.add(body);
    const topsTex = ctx2tex(canvas(256, 192, (g) => { g.fillStyle = "#3a2a20"; g.fillRect(0, 0, 256, 192); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 32 + 64 * i, y = 32 + 64 * j;
      g.fillStyle = "#b8bcc4"; g.beginPath(); g.arc(x, y, 29, 0, 7); g.fill(); g.strokeStyle = "#6a6e76"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); } }));
    const tops = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.41), new THREE.MeshLambertMaterial({ map: topsTex })); tops.rotation.x = -Math.PI / 2; tops.position.y = 0.402; tops.name = "crates"; can.add(tops);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.4, -0.225); hinge.name = "bkLid29"; can.add(hinge);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.47), wood); lid.position.set(0, 0.0175, 0.225); lid.name = "crates"; hinge.add(lid);
    const t = beanTin(); t.scale.setScalar(TIN29); t.children[t.children.length - 1].visible = false; /* the bent-up cut lid read as a grey ball at this size */ t.traverse((o) => (o.name = "beantin")); can.add(t);
    (t.children[0] as THREE.Mesh).material = new THREE.MeshStandardMaterial({ roughness: 0.6, map: ctx2tex(canvas(512, 128, (g) => {
      g.fillStyle = "#c8322a"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#f4e8c8"; g.fillRect(0, 26, 512, 76);
      g.fillStyle = "#e8b83a"; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.arc(x + 16, 114, 6, 0, 7); g.fill(); g.beginPath(); g.arc(x + 16, 13, 6, 0, 7); g.fill(); }
      g.fillStyle = "#3a1e14"; g.font = "bold 62px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; // one "BEANS" centred on u 0 (= local +z, the lens side)
      for (const cx of [0, 512]) { g.save(); g.translate(cx, 66); g.scale(0.78, 1); g.fillText("BEANS", 0, 0); g.restore(); } })) }); }
  const cover = buildCover(R), dust = buildCover(R); dust.m.renderOrder = 59; // fix bombfall r1: the blast dust under the flash (rows 13 > 14)
  // r4 (user note 4: "hide so deep underground is not clear"): shot 2's deep shaft under the hatch, seen from above: concrete walls
  // (inside faces only) fading to black 9 m down, a steel ladder on the north wall all the way down
  const deep = new THREE.Group(); deep.name = "bkDeepShaft"; R.add(deep);
  { const tex = ctx2tex(canvas(64, 512, (c, r) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#a8a094"); gr.addColorStop(0.08, "#6a645c"); gr.addColorStop(0.25, "#2a2628"); gr.addColorStop(0.45, "#0c0a0e"); gr.addColorStop(1, "#030204"); c.fillStyle = gr; c.fillRect(0, 0, 64, 512);
      for (let y = 0; y < 512; y += 24) { c.fillStyle = `rgba(0,0,0,${0.18 * (1 - y / 512)})`; c.fillRect(0, y, 64, 2); } for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${0.05 * (1 - (i % 512) / 512)})`; c.fillRect(r() * 64, r() * 300, 2, 2); } }, 61));
    const wm = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }); wm.name = "bkDeepWall";
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 20, 0.76), [wm, wm, new THREE.MeshBasicMaterial({ visible: false }), new THREE.MeshBasicMaterial({ color: "#030204", side: THREE.BackSide }), wm, wm]); box.position.set(HATCH.x, -10 + 0.01, HATCH.z); // r7: 20 m deep, a black bottom // r6b: inside the collar's 0.8 m hole box.name = "bkDeepWall"; deep.add(box); // r6b: child names avoid "shaft" (bugcheck skips such meshes); the group is bkDeepShaft
    const lm = new THREE.MeshLambertMaterial({ color: "#5a5e64" });
    for (const x of [-0.22, 0.22]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 20, 0.04), lm); rail.position.set(HATCH.x + x, -10, HATCH.z - 0.34); rail.name = "bkDeepRung"; deep.add(rail); }
    for (let y = -0.3; y > -20; y -= 0.3) { const rung = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.03), lm); rung.position.set(HATCH.x, y, HATCH.z - 0.34); rung.name = "bkDeepRung"; deep.add(rung); }
    // r6: caged work lamps every 1.8 m down the shaft's side walls: rings of light shrinking into the dark = deep
    const bm = new THREE.MeshBasicMaterial({ color: "#ffd27a" }); for (let y = -1.2; y > -19; y -= 1.8) for (const x of [-0.36, 0.36]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), bm); b.position.set(HATCH.x + x, y, HATCH.z - 0.3); b.name = "bkDeepShaftGlow"; deep.add(b); } }
  // hook r4: a warm fill under the toy B-29 (the bay + the bomb read from below) and the hit's frame-filling fireball (the burst's
  // lumpy fire texture, toned orange so a full frame never reads white; drawn over everything while it fills, set.ts poseSet)
  const belly = new THREE.PointLight("#fff1dc", 0.5, 0.45, 1); belly.visible = false; R0.add(belly);
  // the fireball = opaque inked puffs (a flat sprite let the ink draw the city's lines over it): yellow heart, orange body, red rim, soot
  const hookBall = new THREE.Group(); hookBall.name = "bkMiniCloud"; hookBall.visible = false; R0.add(hookBall);
  { let sd = 13; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }, geo = new THREE.IcosahedronGeometry(1, 2);
    const mats = ["#ffd45a", "#ffa63a", "#ff7a26", "#e2501e", "#6a4034"].map((c) => new THREE.MeshBasicMaterial({ color: c }));
    for (let i = 0; i < 64; i++) { const u = i / 64, d = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(0.12 + 0.62 * Math.sqrt(u));
      const m = new THREE.Mesh(geo, mats[Math.min(4, Math.floor(u * 4 + (i % 7 === 6 ? 2 : 0)))]); m.position.copy(d); m.scale.setScalar(0.3 - 0.1 * u + 0.08 * rnd()); m.userData.s = m.scale.x; m.name = "bkMiniCloud"; hookBall.add(m); } }
  // r4 (verifier 6): the miniature's roofs take no cast shadows: the soft tree + house shadows read as purple blotches on the roofs
  W.g.children.filter((c) => c.name === "miniature" && c.scale.x < 0.01).forEach((mc) => mc.traverse((o) => (o.receiveShadow = false))); // the 1:125 city group only (the painted ground keeps its shadows)
  const fire = buildFire(R);
  // row 27 (section 1002-1419): the exhaust smoke as plain inked 3D stand-ins: puff balls in the pipe, rings out of the stub
  const smM = new THREE.MeshLambertMaterial({ color: "#3e383c", emissive: "#141014" }), smoke27: THREE.Mesh[] = [], rings27: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), smM); m.name = "bkExhaustPuff"; m.visible = false; R.add(m); smoke27.push(m); }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.32, 10, 28), smM); m.name = "bkExhaustRing"; m.visible = false; R.add(m); rings27.push(m); }
  const specks24: THREE.Mesh[] = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glow("bkRideSpeck", "#7dff6a", 2.4)); m.name = "bkSpeckGlow"; m.visible = false; R.add(m); specks24.push(m); }
  return { smoke27, rings27, specks24, Y, G, city, cityG, roofFire, roofSmoke, fat, fat13, lid13, dust, boom, cover, cloud, hflash, W, L, C, can, fireLights, deep, out: R, belly, hookBall, fire, cloud34, grass };
};

/** the city fire at frame f for a building at world x: a flash beyond the roofs (701-706), the fire sweeps roof to roof toward the lens
 *  (710-756), burns through the fallout rows, shrinks to embers on "burns out" (1069-1084) */
const fireAt = (f: number, x: number) => { if (f < 701 || f > 1093) return 0; const a = 710 + ((40 - x) / 180) * 46; return ss(f, a, a + 8) * (1 - 0.85 * ss(f, 1069, 1084)); };
const CHEXT = [15, 18, 21, 23, 24, 26, 27, 120];

/** fix pipes r1: 0 = the section frame, 1 = the lens hugging the intake in the dive (1086-1104), out again in the crane (1110-1122) */
const ride24w = (f: number) => ez01((f - 1090) / 14); // stays small after the dive: no giant arrows in the crane out
export const poseSet = (S: BunkerSet, id0: number, f: number, _t: number, cam: THREE.PerspectiveCamera) => {
  const id = oldId(id0), { Y, G, W, L, C } = S, y44 = id === 31 || id === 32 || id === 139 || id === 140; // the 1944 takes (431-432 run code 31-32; 117-121 are section 701-1001)
  // ---- the near earth: shown while the lens is over the lawn line, gone under it ----
  const under = cam.position.y < 0.05 && cam.position.y > -100; Y.near.visible = id === 6 || id === 7 || (id === 123 && f >= 1068) || id === 124 || id === 127 ? false : id === 8 ? true : !under; Y.pit.visible = under; // rows 11-12: the near earth cut away (the section shows under the cut edge from the high lens); row 13: the near lawn is one-sided, unseen from under it, so the rise never swaps the ground
  Y.treeS.visible = id === 8;
  Y.dig.visible = !y44; Y.y1944.visible = y44; Y.studyFill.visible = !y44;
  // ---- the closed 3D rooms (acting shots) vs the open section (cutaway shots) ----
  Y.vbExt.visible = false; /* row 15 flies in through the room open front: the extension walls would block it */ Y.chExt.visible = CHEXT.includes(id) || id === 122 || (id === 123 && f < 1058) /* fix pipes r1: no ceiling over the low row-26 lens, the shaft stays open above */ || id === 128 || id === 129 || (id === 30 && cam.position.z < 0.9); Y.stExt.visible = id === 32;
  // ---- the old bunker: built in shot 2 (pit, slab slams on at 140, the hatch at 148), blown to a crater in shot 9, whole again after ----
  Y.slabGroup.visible = id !== 9; G.crater.visible = id === 9; G.crater.position.x = 0.15; G.chunks.forEach((c) => (c.visible = false));
  // rows 19-20 (section 701-1001): the dive down the hatch shaft, carried down to the chamber ceiling (-27.3)
  S.deep.visible = (id === 2 && f >= 136) || id === 119 || id === 122 || id === 123 || (id === 120 && cam.position.y > CH.y1 - 0.35); S.deep.scale.y = id === 119 || id === 120 || id === 122 || id === 123 ? (CH.y1 - 0.0) / -20 : 1;
  Y.holeCover.visible = !(id === 122 || id === 123); // rows 22-23 rise up through the hatch hole in his ceiling
  const hatchOn = !(id === 2 && f < 136); Y.slabGroup.children.forEach((c) => { if (c.name === "hatch" || c.name === "hatchladder" || c.name === "bkLid") c.visible = hatchOn && !(id === 2 && c.name === "hatchladder") && !(id === 121 && c.name === "hatchladder"); }); // fix fallout r1: the lid is shut in row 21 (the rails poked through it in the macro) // r6b: rows 4-6 use the deep shaft's own ladder
  // PLAN v4 row 2: the pit he digs (140-160), the slab slams down (152-160, shake), the hatch on top (166)
  // r6 (row 4): the pit (122-134), the slab drops + slams on (126-134), sinks as the hatch pops up on it (134-138)
  Y.pitG.visible = id === 2 && f >= 122 && f < 134; Y.slabDrop.visible = id === 2 && f >= 126 && f < 139; Y.slabDrop.position.set(HATCH.x, lerp(9, 0.18, Math.min(1, Math.max(0, (f - 126) / 8)) ** 2) - 0.55 * ss(f, 134, 138), HATCH.z); // r3: slams down (160), then sinks under the lawn as the hatch pops up on it (it IS the bunker roof)
  // ---- his shaft (the hole opens under him in shot 10, grows to a hundred feet in 11); the bare chamber opens 686-700 ----
  const depth = f < 617 || y44 ? SHAFT.top + 0.01 : f > 690 ? SHAFT.bot : digY(f);
  Y.shaftCap.visible = y44 || f < 617; Y.shaftSegs.forEach((g, k) => (g.visible = !y44 && f >= 617 && SHAFT.top - k - 1.2 > depth - 1.2));
  (Y.shaftFill.userData.set as (a: number, b: number, c: number, d: number) => void)(SHAFT.x0, SHAFT.x1, SHAFT.bot, Math.max(SHAFT.bot, depth));
  Y.shaftFill.visible = depth > SHAFT.bot + 0.01; Y.digFloor.position.y = depth; Y.digFloor.visible = !y44 && f >= 617 && f <= 687;
  const ch = !y44 && f >= 701; // r2: no chamber while he digs the shaft (row 16): the old cut opened it under his feet and hid him
  Y.landFill.visible = !ch; Y.chamberFill.visible = !ch; Y.partition.visible = ch; Y.chamberEdge.visible = ch; Y.chamberG.visible = ch; Y.bulbs.forEach((b) => (b.visible = ch || y44));
  // ---- the hatch lid: pulled shut over him in shot 2, flipped open in shot 6, shut again; it rattles in the shock wave (29) ----
  // r3: in shot 2 the lens works from the doorway (north) side: the lid hinges on the hatch's SOUTH edge there, opening away from
  // the lens, so the dive + the peek read over it (every other shot: the north hinge)
  // r6 (rows 4-6): the lens works from the SOUTH now: the north hinge everywhere (the open lid stands behind the hole); swung open
  // (136-139), slammed on "bomb" (167-170), cracked open for the peek (173-178), slammed on "him" (188-191)
  Y.lid.position.z = HATCH.z - HATCH.w / 2; Y.lid.rotation.y = 0;
  Y.lid.rotation.x = -1 * (id === 2 ? 1.85 * ss(f, 136, 139) * (1 - ss(f, 168, 171)) + 1.2 * ss(f, 176, 179) * (1 - ss(f, 188, 191)) : id === 6 || id === 7 || id === 8 || id === 119 ? 1.85 : id === 29 ? 0.06 * Math.abs(Math.sin((f - 1618) * 1.7)) * (f > 1618 && f < 1648 ? 1 : 0) : 0);
  // row 23: the lens rises up the hatch column and out: the shut lid (+ the pot on it) is not drawn while the lens is inside the collar
  { const lidOn = !(id === 123 && cam.position.y < 1.0); Y.slabGroup.children.forEach((c) => { if (c.name === "bkLid") c.visible = c.visible && lidOn; }); }
  // ---- lamps ----
  { const sw = id === 30 && f < 1760 ? 0.22 * Math.sin((f - 1669) * 0.32) * Math.exp(-(f - 1669) / 50) : 0.02 * Math.sin(f * 0.05);
    Y.vbLamp.rotation.z = sw; Y.bulbs.forEach((b, i) => (b.rotation.z = sw * (1 + 0.2 * i))); Y.studyLamp.scale.setScalar(y44 && f > 1842 ? 0.6 + 0.4 * Math.abs(Math.sin(f * 1.3) * Math.sin(f * 0.37)) : 1); }
  // ---- the pieces, each from its line ----
  const on = (f0: number) => !y44 && f >= f0;
  // the steel door: heaved up into the doorway (shot 14, 845-860), slammed shut on "door" (869), the wheel spun (875-900); open for the drums (23)
  G.door.visible = on(825) && !(id === 120 && f < 830); /* fix edges r1: the open leaf crossed his face as the lens lands (828-829) */ G.door.scale.y = id === 14 ? lerp(0.08, 1, ss(f, 845, 860)) : 1;
  G.door.rotation.y = id === 23 || id === 14 || id === 128 || id === 129 ? -Math.PI / 2 : id === 15 ? -Math.PI / 2 * (1 - ss(f, 863, 869)) : 0;
  G.wheel.rotation.x = id === 15 ? ss(f, 875, 900) * Math.PI * 3 : id === 120 ? ss(f, 875, 895) * Math.PI * 3 : 0;
  if (id === 120) { G.door.scale.y = 1; G.door.rotation.y = -Math.PI / 2 * (1 - doorShut(f)); } G.wheel.scale.setScalar(id === 120 ? 1.6 : 1); // row 20: heaved shut (847-866), slammed on "door" (869)
  const mine = id >= 122 && id <= 129; for (const o of [G.pump, G.filter, G.intake, G.vent]) o.visible = on(mine ? 1062 : 1094);
  G.crank.rotation.x = -crankA(f);
  { const n = Math.round(G.specks.length * ss(f, 1126, 1146)); G.specks.forEach((s, i) => (s.visible = i < n)); }
  G.gen.visible = on(1188); G.gen.position.set(...(f < 1216 ? genAt(f) : GEN_G)); G.gen.rotation.y = 0; if (id === 22) G.gen.position.y = GEN_G[1] + 0.012 * Math.abs(Math.sin(f * 1.6));
  G.genWheels.forEach((w) => (w.rotation.z = -ss(f, 1190, 1209) * 3.65 / 0.2));
  G.exhaust.visible = on(1219); G.stub.visible = on(1219);
  G.stack.visible = on(1269); G.rope.visible = false;
  // section 1002-1419 (rows 26-29): the generator comes down his shaft on the rope (1188-1211), thumps down at its foot (1212), chugs
  // from the cord (1220); its starter end faces him (turned 180); the pipe + stub from row 27
  if (mine) { G.gen.visible = on(1188); const gy = id === 126 ? genY26(f) : CH.y0; G.gen.position.set(GEN_L[0], gy + ((id === 126 && f >= 1220) || id === 127 ? 0.012 * Math.abs(Math.sin(f * 1.6)) : 0), GEN_L[2]); G.gen.rotation.y = Math.PI;
    G.genWheels.forEach((w) => (w.rotation.z = 0)); G.rope.visible = id === 126; /* fix pipes r1: it stays on its rope, thick enough to read */ G.rope.scale.x = G.rope.scale.z = id === 126 ? 2.2 : 1; G.rope.position.set(GEN_L[0], gy + 1.1, GEN_L[2]); G.rope.scale.y = id === 126 ? 5 : Math.max(0.1, VB.y0 - (gy + 1.1)); // fix pipes r1: 5 m shows (its top is far out of frame up the shaft)
    G.exhaust.visible = G.stub.visible = on(1228); G.stack.visible = false;
    G.gen.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && m.name === "bkGenRed") m.emissiveIntensity = id === 126 ? 4 : 1; }); } // fix pipes r1: lit while it comes down the dark shaft
  { const m = G.intake.material as THREE.MeshStandardMaterial, glass = (id === 123 || id === 124) && f >= 1088 && f < 1126; if (m.transparent !== glass) { m.transparent = glass; m.depthWrite = !glass; m.needsUpdate = true; } m.opacity = glass ? 0.45 : 1; } // the dive sees the specks through it
  G.barrels.forEach((b) => b.o.children.forEach((c) => { if (c.userData.stripe28) c.visible = id === 128 || id === 129; }));
  if (id === 128 || id === 129) G.barrels.forEach((b, k) => { const x = drumX(k, f); b.o.visible = x > -8.2 && x < 4.5; // rows 28-29: rolling west on their sides (axis along z)
    b.o.position.set(x, CH.y0 + 0.29, D3_Z); b.o.rotation.set(Math.PI / 2, 0, 0); b.o.rotateY((10 - x) / 0.29); }); // fix r1: + = the roll's true sense (top ahead)
  else for (const b of G.barrels) { b.o.visible = on(1269); const u = Math.max(0, Math.min(1, (f - b.t0) / 30));
    if (u <= 0) { b.o.position.set(...b.path[0]); b.o.rotation.set(0, 0, 0); continue; }
    const P = polyAt(b.path)(ss(u, 0, 1) * 0.2 + u * 0.8), up = ss(f, b.t0 + 26, b.t0 + 34);
    b.o.position.set(P[0], lerp(CH.y0 + 0.29, b.end[1], up), P[2]); b.o.rotation.set(lerp(Math.PI / 2, 0, up), 0, 0); b.o.rotateY(-(u * polyLen(b.path)) / 0.29 * (1 - up)); }
  { const r29 = id === 128 || id === 129; G.tower.forEach((t, k) => { t.visible = r29 || (on(1334) && f >= 1420 && k < 6); t.position.set(...(r29 ? crate29(k, f) : [TOWER[0], CH.y0 + k * 0.3, TOWER[2]] as V3)); });
    G.pile.forEach((p) => (p.visible = false)); G.lid.visible = !mine && on(1376) && f < 1397; G.lid.position.set(TOWER[0], CH.y0 + 1.82, TOWER[2]);
    G.topTin.visible = !mine && on(1397); const w = id === 30 && f >= 1706 && f < 1724 ? Math.sin((f - 1706) * 0.9) * (1 - ss(f, 1713, 1722)) : 0;
    G.topTin.rotation.set(0.12 * w, 0, 0.18 * w); G.topTin.position.set(TOWER[0] + 0.02 * w, CH.y0 + 1.88 + 0.015 * Math.abs(w), TOWER[2]); }
  S.can.visible = (id === 128 || id === 129) && f >= 1371; /* out of the low lens's way; enters out of frame */ { const hg = S.can.getObjectByName("bkLid29")!; hg.rotation.x = lid29(f); const tin = S.can.getObjectByName("beantin")!; tin.position.set(0, tinY29(f), 0.02); } G.fallout.visible = false;
  G.shovelVB.visible = !y44 && id !== 9 && f < 600; G.shovel2.visible = !y44 && id !== 9; G.shovelLand.visible = on(687);
  G.groom.visible = on(1540); G.gdoor.rotation.y = 1.2 * (1 - ss(f, 1548, 1552)); G.curtain.scale.x = f < 1555 ? 0.15 : lerp(0.15, 1, ss(f, 1555, 1557));
  G.germ.visible = false;
  // ---- the fallout coat (from 920 on the surface, the lawn stays green) ----
  { const k = ss(f, 918, 952); Y.fallG.visible = f >= 918 && !y44 && !under; Y.flakes.count = Math.max(1, Math.round(Y.flakes.instanceMatrix.count * k)); (Y.dust.material as THREE.MeshBasicMaterial).opacity = 0; Y.piles.forEach((m, i) => { const g = ss(f, 925 + i * 3, 956 + i * 2), [sx, sz] = m.userData.s as number[]; m.visible = g > 0.02; m.scale.set(sx * g, Math.min(0.28, 0.4 * Math.min(sx, sz)) * g, sz * g); }); }
  // ---- the city fire: the street (12, 13, 19), the skyline behind the garden wall ----
  { Y.flames.forEach((fl, i) => { const k = fireAt(f, fl.position.x); fl.visible = k > 0.02; fl.scale.set(0.6 + 0.4 * k, k * (1 + 0.15 * Math.sin(f * 0.5 + i)), 0.6 + 0.4 * k); });
    Y.wins.forEach((w) => (w.visible = fireAt(f, w.userData.x as number) > 0.3)); const sk = f < 715 || f > 1093 ? 0 : ss(f, 720, 760);
    Y.smokes.forEach((s, i) => { s.visible = sk > 0.02; s.scale.setScalar(sk * (0.8 + 0.25 * Math.sin(f * 0.03 + i))); });
    poseCity(S.city, f, false, cam); const ck = fireAt(f, -30);
    S.city.flames.forEach((fl) => { fl.o.visible = ck > 0.02; fl.o.scale.multiplyScalar(Math.max(0.02, ck)); }); S.city.lights.forEach((l) => (l.L.visible = false)); S.city.smokes.forEach((s) => (s.m.visible = false)); // r2: the rocket street's fire-lit smoke cards washed the frame pink; our own dark roof smoke stays S.city.b17.forEach((p) => (p.visible = false));
    S.roofFire.forEach(({ o, x }, i) => { const k = fireAt(f, x); o.visible = k > 0.03; if (o.type === "Group") o.scale.set(0.7 + 0.3 * k, k * (1 + 0.18 * Math.sin(f * 0.6 + i)), 0.7 + 0.3 * k); });
    S.roofSmoke.forEach(({ o, x, y }, i) => { const k = Math.max(fireAt(f, x), f >= 1069 && f <= 1093 ? 0.8 : 0); o.visible = k > 0.05; o.scale.setScalar(0.5 + 0.7 * k); o.position.y = y + ((f * 0.08 + i * 3) % 12); });
    S.fireLights.forEach(({ L, x }) => (L.intensity = [12, 13, 19].includes(id) ? 0.6 * fireAt(f, x) : id === 118 ? 1.3 * fireAt(f, x) : 0));
    S.hflash.visible = id === 12 && f < 712; (S.hflash.material as THREE.SpriteMaterial).opacity = 1 - ss(f, 703, 712); }
  // ---- the war room: the toy plane + its rod + cotton clouds + the toy bomb + the little mushroom (1); the map race + the paper (5); the doors (5-6) ----
  // hook A (PLAN rows 1-2): before HOOK.sw the room, the garden and the street are hidden and the far city (bkHookCity) runs to
  // the horizon; the toy flies nose-first (west), the bay doors swing open (0-20), the bomb lets go on "launched" (24), falls nose
  // tipping down, hits on "Hitler" (61): the little mushroom bursts up. GEN_A's fist holds the toy from 82 (no rod)
  { const one = id === 1, wr = one || (id === 2 && f < 140), hk = one && f < HOOK.sw; W.plane.visible = wr;
    W.hook.visible = hk; W.room.forEach((o) => (o.visible = !hk)); S.out.visible = !hk;
    W.rod.visible = false; W.clouds.visible = false; W.wisps.visible = false; W.sky.visible = false;
    ((W.plane.userData.props as THREE.Object3D[]) ?? []).forEach((p, i) => (p.rotation.z = f * 0.45 + i));
    const pl = PLANE1(f), tr = toyRot(f);
    W.plane.position.set(...pl); W.plane.scale.setScalar(PS * lerp(1, TOY_HELD, ss(f, 62, 72))); W.plane.rotation.set(tr[0], tr[1], tr[2], "YXZ"); // r4: nose +z in flight; held: 3/4 to the lens
    const door = lerp(0.32, 1.82, ez01((f + 8) / 28)); ((W.plane.userData.doors as THREE.Object3D[]) ?? []).forEach((d) => (d.rotation.z = (d.userData.s as number) * door));
    // r4: gone at impact (61); nose +z, tipping down about x as it falls (YZX: roll about its own axis, tip, then the heading)
    const tb = toyBomb(f), tip = (Math.PI / 2) * 0.8 * ss(f, TOYBOMB_F0 + 2, TOYBOMB_F1 - 4); W.toyBomb.visible = one && f < TOYBOMB_F1;
    W.toyBomb.position.set(...tb); W.toyBomb.rotation.set(0.05 * Math.sin(f * 0.4) * ss(f, TOYBOMB_F0, TOYBOMB_F0 + 6), -Math.PI / 2, -tip, "YZX");
    // r4: the belly fill (the bay + the bomb read from below, never a dark blob), only while the lens is under the plane
    S.belly.visible = one && f < TOYBOMB_F1; S.belly.position.set(pl[0] + 0.03, pl[1] - 0.09, pl[2] + 0.12);
    // r4 hit (verifier 2, D): a hot flash ~1/3 of the frame (61-64); the lumpy orange fireball swells in the frame's centre and fills it
    // (65-74) while the lens pulls back inside it, then shrinks + thins (74-87) onto the little mushroom, uncovering the officers in place
    const th = toyBomb(TOYBOMB_F1), hg = f - TOYBOMB_F1, hot = one && hg >= 0, mk = ez01((hg - 5) / 16), sc = 0.0042 * (0.3 + 0.7 * mk), heat = 1 - ss(f, 70, 92);
    W.miniCloud.visible = hot && hg >= 5; W.miniCloud.scale.set(sc, sc * (1 + 0.25 * (1 - mk)), sc); W.miniCloud.position.set(th[0], HOOK.roof - 0.02, th[2]);
    { const M = W.miniCloud.userData.mats as Record<string, THREE.MeshLambertMaterial>; M.cap.emissiveIntensity = 0.12 + 0.9 * heat; M.shade.emissiveIntensity = 0.2 + 0.9 * heat; M.stem.emissiveIntensity = 0.55 + 0.6 * heat; }
    W.miniBall.visible = false;
    const fl = 1 - ss(f, TOYBOMB_F1 + 2, TOYBOMB_F1 + 5); W.miniFlash.visible = hot && fl > 0.01; W.miniFlash.position.set(th[0], HOOK.roof + 0.03, th[2]); W.miniFlash.scale.setScalar(0.19 + 0.04 * (1 - fl)); W.miniFlash.material.opacity = fl;
    // the fireball's radius as a share of its distance to the lens (0.62 = fills the frame), then an absolute shrink into the mushroom
    const B = S.hookBall, bp: V3 = [th[0], HOOK.roof + 0.03 + 0.1 * ss(f, 61, 74), th[2]], dl = cam.position.distanceTo(new THREE.Vector3(...bp));
    const k = f < 70 ? lerp(0.07, 0.25, ss(f, 61, 66)) : lerp(0.25, 0.05, ez01((f - 70) / 12)), thin = 1 - 0.55 * ss(f, 74, 86); // r5: at most ~50 % of the frame, the city round it
    B.visible = hot && f < 90; B.position.set(...bp); B.scale.setScalar(k * dl); B.rotation.set(0.3, f * 0.04, 0);
    B.children.forEach((c) => c.scale.setScalar((c.userData.s as number) * thin));
    // the map race (5): two thick red arrows crawl in on Berlin from west + east (halfway 310, tips at its edge 324, never touching)
    const BX = MAP.x0 + 0.455 * (MAP.x1 - MAP.x0), BY = MAP.y1 - 0.42 * (MAP.y1 - MAP.y0), ak = id === 5 ? ss(f, 299, 324) : 0;
    // r6: tails 1.7 m out (both in the tall over-shoulder frame), tips 0.3 m short of Berlin at 324
    W.arrows.forEach((a, i) => { a.visible = id === 5 && i < 2; const L = lerp(0.25, 1.0, ak), tail = BX + (i === 0 ? -1.7 : 1.7); a.position.set(i === 0 ? tail + L : tail - L, BY + (i === 0 ? 0.05 : -0.05), MAP.z + 0.06); a.rotation.z = i === 0 ? 0 : Math.PI; a.scale.set(L, 1.5, 1); });
    const bk = id === 5 ? (f < 325 ? 0 : Math.min(1.25, 1.25 * ss(f, 325, 328)) - 0.25 * ss(f, 328, 333)) : 0; W.bombIcon.visible = bk > 0.01; W.bombIcon.scale.setScalar(Math.max(0.01, bk)); W.bombIcon.position.set(BX, BY + 0.5 * (1 - ss(f, 325, 328)), MAP.z + 0.08);
    // the paper + pen (5)
    // r6: GEN_B slides it across the table to Hitler (302-312), nudges it (338-343), Hitler pushes it away (344-350)
    const pp: V3 = [lerp(lerp(-7.05, -7.45, ss(f, 302, 312)), -7.2, ss(f, 346, 352)), 0.803, lerp(lerp(lerp(-6.25, -5.6, ss(f, 302, 312)), -5.5, ss(f, 338, 343)), -6.1, ss(f, 346, 352))];
    W.paper.visible = id === 5; W.paper.position.set(...pp); W.paper.scale.setScalar(id === 5 ? 1.8 : 1); W.pen.scale.setScalar(id === 5 ? 1.7 : 1); // r7: stand-ins big enough to read on a phone
    W.pen.visible = id === 5 && (f < 318 || f >= 328); if (id === 5) { if (f < 318) { W.pen.position.set(pp[0] + 0.05, 0.81, pp[2] + 0.06); W.pen.rotation.set(0, 0.5, 0); }
      else { const t = f - 328, fall = Math.min(1, t / 2.5), b1 = t > 2.5 && t < 6 ? 0.05 * Math.sin((Math.PI * (t - 2.5)) / 3.5) : 0, b2 = t >= 6 && t < 8.5 ? 0.015 * Math.sin((Math.PI * (t - 6)) / 2.5) : 0;
        W.pen.position.set(lerp(-7.5, -7.4, fall), lerp(1.05, 0.82, fall * fall) + b1 + b2, lerp(-5.3, -5.45, fall)); W.pen.rotation.set(0.6 * (1 - Math.min(1, t / 8)) * Math.sin(t * 1.3), 0.5 + 0.25 * Math.min(1, t / 8), 0); } }
    const open = id === 1 ? ss(f, 107, 113) : id === 2 ? 1 : 0; W.doorL.rotation.y = -2.9 * open; W.doorR.rotation.y = 2.9 * open; // flung flat (a leaf standing open filled the lens, f116 / f122) // flung flat (a half-open leaf filled the lens at f116, round 3) // r3: flung flat against the wall: the follow passes the doorway clear
    W.lamp.rotation.z = id === 5 && f >= 325 ? 0.12 * Math.sin((f - 325) * 0.4) * Math.exp(-(f - 325) / 25) : 0.02 * Math.sin(f * 0.04); }
  // ---- the lab (3-4, one take): the back door opens for him (258-264), the cradle rolled out (279-296) ----
  { const c = id === 3 || id === 4 ? cradleAt(f) : [BOMB_CRADLE[0], BOMB_CRADLE[1], BOMB_CRADLE[2]] as V3; L.cradle.position.set(c[0], c[1], c[2]); L.door.rotation.y = id === 3 || id === 4 ? -1.4 * ss(f, 249, 255) : 0; L.sparks.forEach((s) => (s.visible = false));
    // r6: the chain from the cradle's foot to the floor ring: slack (a sag) till the yank snaps it taut (279-282), slack again after 291
    const taut = id === 3 ? heave(f) : 0, A0: V3 = [CHAIN_A[0] + c[0] - BOMB_CRADLE[0], CHAIN_A[1], CHAIN_A[2]], n = L.chain.length;
    L.chain.forEach((m, k) => { const u = (k + 0.5) / n, q = L3(A0, CHAIN_B, u); m.position.set(q[0], q[1] - 0.22 * (1 - taut) * 4 * u * (1 - u), q[2]); m.rotation.set(0, Math.atan2(CHAIN_B[0] - A0[0], CHAIN_B[2] - A0[2]), k % 2 ? Math.PI / 2 : 0); }); }
  // ---- the sky: the falling bomb (8, 28), the burst (28), the mushroom cloud (29) ----
  S.fat.visible = id === 28 && f < BURST_F; S.fat13.visible = id === 8 && f <= HIT13 + 4; S.lid13.visible = id === 8; S.lid13.position.set(P13[0] - 0.3, 0.9, P13[2] + 0.6);
  // row 13: nose first at the ground lens, turned ~25 deg off the view axis so its body + fins read (whole, not a disc), a slow spin
  if (id === 8) { S.fat13.position.set(...bomb13(f)); S.fat13.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...nose13(f))); S.fat13.rotateX(0.05 * (f - 466)); }
  if (id === 28) { S.fat.position.set(...bombLow(f)); S.fat.rotation.set(0, 0, -Math.PI / 2); S.fat.scale.setScalar(4); } else S.fat.scale.setScalar(1);
  // r3: shot 8's hit: the same fireball, small, on the lawn by the hatch: it boils up 508-516 and hangs over the dust (no white-out)
  if (id === 8) { const g = f - HIT8; S.boom.g.visible = false; void g; S.boom.g.position.set(TARGET8[0], 0.6 + 1.6 * ss(f, HIT8, HIT8 + 10), TARGET8[2]);
    if (g >= 0) { const r = 0.5 + 1.9 * ss(f, HIT8, HIT8 + 8) + 0.03 * Math.max(0, g - 8); S.boom.ball.scale.setScalar(r * 1.7); S.boom.halo.scale.setScalar(r * 2.1); const rr = 1 + g * 0.9; S.boom.ring.scale.set(rr, 1, rr); (S.boom.ring.material as THREE.MeshBasicMaterial).opacity = 0.9 * Math.max(0, 1 - g / 12); } }
  else S.boom.g.position.set(...BURST);
  if (id !== 8) { const g = f - BURST_F, on2 = id === 28 && g >= 0; S.boom.g.visible = on2;
    if (on2) { const r = 6 + 54 * ss(f, 1568, 1594) + 0.3 * Math.max(0, f - 1594); S.boom.ball.scale.setScalar(r * 2); S.boom.halo.scale.setScalar(r * 4.2); const rr = 10 + g * 14; S.boom.ring.scale.set(rr, 1 + g * 0.4, rr); (S.boom.ring.material as THREE.MeshBasicMaterial).opacity = 0.95 * Math.max(0, 1 - g / 45); } }
  S.cloud.visible = id === 29; if (id === 29) { S.cloud.position.set(20, 0, 260); S.cloud.scale.setScalar(1.9 + 0.4 * ss(f, 1614, 1668)); }
  Y.newChanc.visible = id !== 28 && id !== 29; // the New Chancellery's colonnade filled the burst frames
  // ---- the explainer chips (cutaway shots only) ----
  { const z = 0.3; for (const m of [C.label10, C.label100, C.arrow10, C.arrowDepth, C.slabRect, C.bunkerDash, C.filterRect, C.studyRect, C.ring, ...C.air, ...C.smoke, ...C.intake]) m.visible = false; C.exhaustGlow.visible = false;
    // rows 11-16 (LABEL_STYLE.md): 12 the slab outline glows + the 10 ft measure + "10 FT" beside it on "ten feet" (426); 14 the
    // bunker's dashed outline inside the bowl on "deeper" (543), the depth arrow lawn -> bowl bottom (548-566); 16 the depth
    // arrow beside the shaft, its tip at his feet, a depth count from "all the way down" (662) to "100 FT" popping on "hundred" (686)
    const Pk = C.P; for (const o of [Pk.slab, Pk.slabFill, Pk.arrow10.g, Pk.label10, Pk.dash, Pk.craterArrow.g, Pk.arrowDepth.g, Pk.label100]) o.visible = false;
    if (id === 7) { at(Pk.slab, pop6(f, 426), 0.15, -1.5, z); Pk.slabFill.visible = f >= 426; Pk.slabFill.position.set(0.15, -1.5, z - 0.03); Pk.slabFill.scale.set(7.3, 3.0, 1);
      (Pk.slabFill.material as THREE.MeshBasicMaterial).opacity = 0.14 + 0.1 * Math.sin((f - 426) * 0.35) * (1 - ss(f, 440, 452));
      Pk.arrow10.set(3.0); at(Pk.arrow10.g, pop6(f, 428), -0.72, -1.5, z + 0.03); at(Pk.label10, pop6(f, 430), 0.4, -1.5, z + 0.05); }
    if (id === 9) { at(Pk.dash, pop6(f, 543), 0.15, -2.9, z); const k = ss(f, 547, 566), L = Math.max(0.6, 9.0 * k); Pk.craterArrow.set(L); at(Pk.craterArrow.g, f >= 547 ? 1 : 0, 0.15, -L / 2, z + 0.04); }
    if (id === 11) { const d = f < 617 ? SHAFT.top : f > 690 ? SHAFT.bot : digY(f), L = -d; Pk.arrowDepth.set(L); at(Pk.arrowDepth.g, 1, 3.75, -L / 2, z);
      if (f >= 662) { const ft = f >= 686 ? 100 : Math.min(90, Math.max(20, Math.round((-d * 3.281) / 10) * 10)); (Pk.label100.userData.setText as (t: string) => void)(`${ft} FT`);
        at(Pk.label100, f >= 686 ? pop6(f, 686) : 0.85, 2.4, d - 1.6, z + 0.05); } }
    if (id === 25 || (id === 30 && f >= 1735)) { const d = SHAFT.bot, k = id === 30 ? pop(f, 1735) : 1;
      place(C.arrowDepth, k, 5.0, d / 2, z, 0.9, Math.max(0.01, -d)); place(C.label100, k, 5.0, SHAFT.bot - 1.6, z + 0.05, 2.6, 1.0); }
    if (id === 25) place(C.ring, pop(f, 1438), SEAT_FRONT[0], CH.y0 + 1.0, z, 3.6, 3.6);
    if (id === 14) C.air.forEach((a, i) => { const g = ((f - 806) * 0.03 + i / C.air.length) % 1, y = lerp(CH.y0 + 0.5, -2, g), x = y > VB.y0 ? lerp(2.0, HATCH.x, Math.min(1, (y - VB.y0) / 3)) : 2.0 + 0.6 * Math.sin(i * 2.1);
      place(a, f >= 806 && f < 860 ? 1 : 0, x, y, z, 0.8, 1.5); });
    if (id === 20) { place(C.filterRect, pop(f, 1126), FILTER[0], CH.y0 + 0.7, z, 1.0, 1.7);
      C.intake.forEach((a, i) => { const g = ((f - 1094) * 0.04 + i / C.intake.length) % 1, y = lerp(CH.y1 + 2, CH.y0 + 1.5, g); place(a, 1, FILTER[0] + 0.45, y, z, 0.5, 0.8, Math.PI); }); }
    if (id === 22 || (id === 30 && f >= 1735)) { C.exhaustGlow.visible = true; const tot = C.exhaustGlow.geometry.index!.count, k = id === 22 ? ss(f, 1219, 1240) : 1; C.exhaustGlow.geometry.setDrawRange(0, Math.floor((tot * k) / 6) * 6);
      if (id === 22) C.smoke.forEach((a, i) => { const g = ((f - 1225) * 0.025 + i / C.smoke.length) % 1, q = polyAt(EXHAUST_PTS)(g); place(a, f >= 1225 ? 1 : 0, q[0] + 0.6, q[1], z, 0.8, 1.3); }); }
    if (id === 30 && f >= 1740) place(C.filterRect, pop(f, 1740), FILTER[0], CH.y0 + 0.7, z, 1.0, 1.7);
    // section 1002-1419 (LABEL_STYLE): row 24 the air arrows ride DOWN the intake with the air (1088-1126) + the filter outline on
    // "catch the fallout" (1126, out by 1152); row 27 the exhaust outline draws up from the generator (1228-1240), smoke arrows ride up it
    { const F = C.F; F.intake.forEach((a) => (a.g.visible = false)); F.smoke.forEach((a) => (a.g.visible = false)); F.filter.visible = false; F.exh.visible = false;
      const dirRot = (pts: [number, number, number][], u: number) => { const a = polyS(pts)(u - 0.004), b = polyS(pts)(u + 0.004); return Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; };
      const flow = (arr: typeof F.intake, pts: [number, number, number][], u0: number, f0: number, f1: number, gap: number) => arr.forEach((a, i) => { const u = u0 - i * gap; if (f < f0 || f > f1 || u <= 0.003 || u >= 0.997) return;
        const q = polyS(pts)(u), ride = pts === INTAKE_PTS ? ride24w(f) : 1 - ss(f, 1236, 1240), sec = pts === INTAKE_PTS ? 1 - ride : 0; a.set(arr === F.smoke ? 3.6 : 2.2);
        // fix pipes r1: in the rides (lens on the pipe) the arrows sit ON the pipe, small, facing the lens, pointing along the flow on screen
        const k = pop6(f, f0) * (1 - ss(f, f1 - 4, f1)) * lerp(pts === INTAKE_PTS ? 0.45 : 0.6, pts === INTAKE_PTS ? 0.13 : 0.11, ride);
        if (pts !== INTAKE_PTS && f >= 1240 && f < 1250) return; // the crane out: the arrows hand over to the section frame
        at(a.g, k * (pts === INTAKE_PTS || f < 1240 ? 1 : pop6(f, 1250)), q[0] + (pts === INTAKE_PTS ? 0.02 : -0.02) * ride, q[1], lerp(0.5 + 0.01 * i, q[2] + (pts === INTAKE_PTS ? 0.08 : 0.06), ride));
        a.g.rotation.set(0, 0, dirRot(pts, u)); if (ride > 0.5) { a.g.lookAt(cam.position); if (pts !== INTAKE_PTS) a.g.rotateZ(Math.PI); } void sec; });
      if (id === 123 || id === 124) { flow(F.intake, INTAKE_PTS, u24(f) + 0.04 * ride24w(f), 1088, 1127, lerp(1.6, 0.7, ride24w(f)) / 35.6);
        if (id === 124 && f >= 1124) { const a = F.intake[0]; a.set(1.4); at(a.g, 0.5 * pop6(f, 1124) * (1 - ss(f, 1144, 1148)), FILTER[0], CH.y0 + 2.4, BACK + 0.4); a.g.rotation.set(0, 0, 0); } // fix pipes r1: the air arrow down into the filter while it catches
        const k = id === 124 ? Math.max(0.012, pop6(f, 1126) * (1 - ss(f, 1146, 1152))) : 0; at(F.filter, k, FILTER[0], CH.y0 + 0.74, BACK + 0.28); } // in the room from the row start (too small to see), popping on its word
      if (id === 125) { const k = 1 - ss(f, 1146, 1152); at(F.filter, k, FILTER[0], CH.y0 + 0.74, BACK + 0.28); }
      if (id === 127) { F.exh.visible = true; for (const m of [F.exhY, F.exhD]) { const tot = m.geometry.index!.count, k = ss(f, 1228, 1240), ring = 10 * 6; m.geometry.setDrawRange(0, Math.max(ring, Math.floor((tot * k) / ring) * ring)); }
        F.exh.position.z = -2.35 * (1 - ss(f, 1240, 1260)); // fix pipes r1: on the real pipe in the ride, back on the cut face for the section
        flow(F.smoke, EXHAUST_PTS, u27(f) + (f < 1240 ? 0.05 : 0), 1229, 1258, f < 1240 ? 0.6 / 33 : 4.4 / 35); /* fix r1: longer smoke arrows, spaced */
        } } /* fix edges r1: the stub arrow (it sat left of the stub, over the hatch) is gone; the black rings carry "outside" */ // fix pipes r1: a thick smoke arrow up out of the stub on "outside"
    // row 27: the smoke puff riding up the pipe (dark balls on the outline, 1232-1257), black smoke rings rolling out of the stub on
    // "outside" (1256+): plain 3D stand-ins (Blender makes the smoke)
    { const on27 = id === 127; S.smoke27.forEach((m, i) => { m.visible = on27 && f >= 1232 && f < 1259; if (!m.visible) return; const q = polyS(EXHAUST_PTS)(u27(f) + 0.004 - 0.006 * i), w = ss(f, 1240, 1260); m.position.set(q[0] + lerp(0.05, 0.12, w) * Math.sin(i * 2.1), q[1], lerp(q[2] + 0.04 * Math.cos(i * 1.7), 0.55, w)); m.scale.setScalar(lerp(0.2 - 0.02 * i, 0.55 - 0.06 * i, w)); }); // fix pipes r1: the puff wraps the pipe in the ride
      const top = EXHAUST_PTS[EXHAUST_PTS.length - 1]; S.rings27.forEach((m, i) => { const g = (f - 1255 - 4 * i) / 22; m.visible = on27 && g > 0 && g < 1; if (!m.visible) return;
        m.position.set(top[0] + 0.25 + 0.9 * g, top[1] + 0.4 + 2.3 * g, 0.55); m.scale.setScalar(0.22 + 0.5 * g); m.rotation.set(0.25, 0.2, 0); });
      // row 24: green fallout specks riding down the intake with the air arrows (1088-1124), into the filter
      S.specks24.forEach((m, i) => { const u = u24(f) + 0.012 - 0.006 * (i % 6), on = (id === 123 || id === 124) && f >= 1088 && f < 1125 && u > 0.004; m.visible = on; if (!on) return;
        const q = polyS(INTAKE_PTS)(u), s = i % 2 ? 1 : -1, w = ride24w(f); m.position.set(q[0] + s * lerp(0.3 + 0.15 * ((i * 7) % 3), 0.035, w), q[1] + 0.35 * (((i * 5) % 4) - 1.5) * 0.4, lerp(0.6, q[2] + 0.03 * Math.cos(i * 2.3), w)); m.scale.setScalar(lerp(0.35, 0.22, w)); }); } // fix pipes r1: inside the glass in the dive
    if (id === 31) place(C.studyRect, pop(f, 1795), (ST.x0 + ST.x1) / 2, (ST.y0 + ST.y1) / 2, z, ST.x1 - ST.x0 + 0.6, ST.y1 - ST.y0 + 0.6); }
  // ---- the covers: white on the hit (8), the blast (9), the burst (28); day <-> night flicker for the two weeks (17) ----
  { const fire = id === 8 ? ss(f, HIT13, HIT13 + 2) * (1 - ss(f, HIT13 + 5, HIT13 + 8)) : 0; // fix bombfall r1: a ~6 f hot flash, then the dust (cut under it at 523, lifts by 528)
    const dust = id === 8 ? ss(f, HIT13 + 2, HIT13 + 4) : id === 9 ? 1 - ss(f, 523, 528) : 0; poseCover(S.dust, dust > 0.01 ? "dust" : null, dust, cam);
    { const T = S.dust.tex; T.center.set(0.5, 0.5); T.rotation = -f * 0.05; const rp = 0.8 - 0.012 * (f - 510); T.repeat.set(rp, rp); } // rows 13 > 14: the blast fills the frame (fire, never white), the cut under it at 523
    const white = id === 28 && f >= BURST_F ? 1 - ss(f, 1569, 1577) : 0;
    const night = id === 121 ? 0.72 * night21(f) : 0; // fix fallout r1: two full cycles by 1001, darker nights // row 21: day-night-day-night on "two weeks" (988)
    const smoke = id === 118 ? 1 - ss(f, 774, 777) : 0; // fix air r1: lifts by 777 // row 18 lifts out of the smoke; fix r1: row 17 ends on the fire front filling the frame (no smoke murk)
    poseCover(S.cover, fire > 0.01 ? "fire" : white > 0.01 ? "white" : smoke > 0.01 ? "smoke" : night > 0.01 ? "night" : null, Math.max(fire, white, night, smoke), cam);
    const T = S.cover.tex; T.center.set(0.5, 0.5); T.rotation = fire > 0.01 ? f * 0.07 : 0; const rp = fire > 0.01 ? 0.72 + 0.05 * Math.sin(f * 0.9) : 1; T.repeat.set(rp, rp); }
  // ---- section 1420-1899 (PLAN rows 30-40, code ids 130-140) ----
  { const s5 = id >= 130 && id <= 140, live = s5 && !y44, X = C.X, Pk = C.P;
    // the generator stays at the shaft foot (section 1002-1419); the crate tower + its bean-tin column stand at TOWER2
    if (s5) { G.gen.visible = live; G.gen.position.set(GEN_L[0], CH.y0 + 0.012 * Math.abs(Math.sin(f * 1.6)), GEN_L[2]); G.gen.rotation.y = Math.PI; G.genWheels.forEach((w) => (w.rotation.z = 0));
      G.exhaust.visible = G.stub.visible = live; G.stack.visible = false; G.rope.visible = false; G.lid.visible = false; }
    G.tower.forEach((t, k) => { const T = s5 ? TOWER2 : TOWER; t.position.set(T[0], CH.y0 + k * 0.3, T[2]); if (s5) t.visible = live && k < 4 && id !== 132 && id !== 133; });
    const wob = id === 137 ? Math.sin((f - 1710) * 1.1) * ss(f, 1709, 1712) * (1 - ss(f, 1714, 1721)) : 0, tin0 = CH.y0 + 1.2 + 0.11;
    if (s5) { Y.fallG.visible = false; const d4 = G.barrels[3].o; d4.visible = live; d4.position.set(...DRUM4); d4.rotation.set(0, 0, Math.PI / 2); }
    Y.near.children.forEach((c) => { if (c.userData.bench) c.visible = !(id >= 134 && id <= 136); });
    const tw = live && id !== 132 && id !== 133; // rows 32-33: the tower is cheated out (it stood between the lens and his dash)
    G.tinCol.forEach((t, k) => { t.visible = tw; t.position.set(TOWER2[0], tin0 + k * 0.22, TOWER2[2]); });
    if (s5) { G.topTin.visible = tw; G.topTin.scale.setScalar(2.2); G.topTin.position.set(TOWER2[0] + 0.035 * wob, tin0 + 3 * 0.22 + 0.02 * Math.abs(wob), TOWER2[2]); G.topTin.rotation.set(0.16 * wob, 0.4, 0.22 * wob); }
    else G.topTin.scale.setScalar(1.6);
    // the gooning room rises out of the floor in three hammer bursts (1528-1542); the sign slaps on (1547); he opens the door inward,
    // goes in, it shuts behind him (1548-1555); the curtain snaps shut (1556)
    const gs = G.groom.getObjectByName("bkGoonSign")!;
    if (s5) { const k = id === 132 ? Math.max(0.02, 0.34 * ss(f, 1528, 1532) + 0.33 * ss(f, 1533, 1537) + 0.33 * ss(f, 1538, 1542)) : 1;
      G.groom.visible = live && (id >= 133 || (id === 132 && f >= 1527)); G.groom.scale.y = k; G.groom.position.y = CH.y0 * (1 - k);
      gs.visible = id >= 133 && f >= 1547 && id !== 137; // row 37: the macro would cut the sign in half at its edge gs.scale.setScalar(Math.max(0.01, id === 133 ? pop6(f, 1547) : 1));
      gs.rotation.z = id === 133 ? 0.22 * Math.sin((f - 1547) * 1.4) * Math.exp(-(f - 1547) / 4) + 0.05 * Math.sin(f * 2.3) * ss(f, 1553, 1554) * (1 - ss(f, 1557, 1559)) : 0;
      G.gdoor.rotation.y = id === 133 ? -1.2 * ss(f, 1548, 1550) * (1 - ss(f, 1553, 1555)) : 0;
      G.curtain.scale.x = id === 133 ? (f < 1555 ? 0.15 : lerp(0.15, 1, ss(f, 1555, 1557))) : id === 132 ? 0.15 : 1; }
    else { G.groom.scale.y = 1; G.groom.position.y = 0; gs.visible = true; gs.scale.setScalar(1); gs.rotation.z = 0; }
    // the closed room (3D acting shots); row 38's pull-back folds it into the cut face as the lens backs out through it
    if (s5) { Y.chExt.visible = (id >= 131 && id <= 133) || id === 137 || (id === 138 && cam.position.z < 1.8); Y.chExt.scale.z = id === 138 ? Math.max(0.001, 1 - Math.max(0, cam.position.z) / 1.8) : 1; }
    else Y.chExt.scale.z = 1;
    // the bulbs: still, swinging from the shock in row 37
    if (s5) { const j = id === 137 ? 0.2 * Math.sin((f - 1669) * 0.3) * Math.exp(-(f - 1669) / 45) + 0.02 * Math.sin(f * 0.05) : 0.02 * Math.sin(f * 0.05); Y.bulbs.forEach((b, i) => (b.rotation.z = j * (1 + 0.2 * i))); }
    // rows 34-36: the bomb's last metres, the burst (a fireball + a white ring spreading, never a white frame), the cloud rising
    if (id === 134) { S.fat.visible = f < BURST_F; S.fat.position.set(...bombLow(f)); S.fat.rotation.set(0, 0, -Math.PI / 2); S.fat.scale.setScalar(4); }
    // fix burst r1: the burst, its ring and the cloud are drawn at a quarter of their distance, scaled about the lens (the same
    // picture, but clear of the far haze); the fireball is big on "goes off" (1568), swells + rises, the fire cloud grows out of it
    const B = S.boom; B.ring2.visible = false; S.cloud34.visible = false; S.grass.m.visible = id >= 134 && id <= 136;
    const near = (P: V3, k: number): V3 => [cam.position.x + (P[0] - cam.position.x) * k, cam.position.y + (P[1] - cam.position.y) * k, cam.position.z + (P[2] - cam.position.z) * k];
    const KB = 0.25, KO = 0.1;
    if (id >= 134 && id <= 136) { const g = f - BURST_F, r = 36 + 8 * ss(f, 1568, 1572) + 18 * ss(f, 1572, 1592), fade = 1 - ss(f, 1602, 1634); B.g.visible = g >= 0 && fade > 0.01;
      B.g.position.set(...near([BURST[0], BURST[1] + 14 * ss(f, 1572, 1630), BURST[2]], KB));
      B.ball.scale.setScalar(2 * r * KB * Math.max(0.4, fade)); (B.ball.material as THREE.SpriteMaterial).opacity = fade; B.halo.scale.setScalar(2.6 * r * KB); (B.halo.material as THREE.SpriteMaterial).opacity = 0.35 * fade; B.ring.visible = false;
      const r2 = 60 + 120 * (1 - Math.exp(-Math.max(0, g) / 16)); // fast out, then slowing: the ring reaches the ground at the frame foot ~1614
      B.ring2.visible = g >= 0 && g < 54; B.ring2.scale.setScalar(r2 * KB); B.ring2.quaternion.copy(cam.quaternion); (B.ring2.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - ss(g, 40, 54));
      // the shock front sweeps the lawn toward the lens (z 8 at 1613 -> past the lens by 1621): the grass lies flat, then half rises
      S.grass.set(8 - 3.5 * Math.max(0, f - 1613) + (f < 1613 ? 1e9 : 0), Math.max(0, f - 1621)); }
    else { B.ring.visible = true; (B.ball.material as THREE.SpriteMaterial).opacity = 1; (B.halo.material as THREE.SpriteMaterial).opacity = 0.7; }
    if (id === 135 || id === 136 || (id === 134 && f >= 1588)) { const u = ss(f, 1588, 1655), C2 = S.cloud34; C2.visible = true; C2.position.set(...near([BURST[0], 0, BURST[2]], KB));
      C2.scale.set(lerp(0.8, 2.1, u) * KB, 3.0 * KB, lerp(0.8, 2.1, u) * KB); (C2.userData.setOpacity as (o: number) => void)(ss(f, 1588, 1606)); }
    if (id >= 134 && id <= 136) Y.newChanc.visible = false;
    // rows 34-36: a lime at the frame's right edge, bent back by the shock wave (1619-1650)
    const tb = id >= 134 && id <= 136; Y.treeS.visible = id === 8 || tb;
    if (tb) { const th = -0.34 * ss(f, 1612, 1616) * Math.exp(-Math.max(0, f - 1616) / 16) * Math.cos(Math.max(0, f - 1616) * 0.28), sc = 0.8; Y.treeS.rotation.set(th, 0, 0); Y.treeS.scale.setScalar(sc);
      const v = new THREE.Vector3(-2.4, 0, 17.5).multiplyScalar(sc).applyEuler(Y.treeS.rotation); Y.treeS.position.set(2.4 - v.x, -v.y, 7.1 - v.z); }
    else { Y.treeS.rotation.set(0, 0, 0); Y.treeS.scale.setScalar(1); if (id === 8) Y.treeS.position.set(6.0, 0, -9.0); /* fix bombfall r1: the lime at the ground lens's right edge */ else Y.treeS.position.set(0, 0, 0); }
    if (id === 135) Y.lid.rotation.x = -0.06 * Math.abs(Math.sin((f - 1618) * 1.7)) * (f > 1618 && f < 1648 ? 1 : 0);
    // labels (LABEL_STYLE): row 36 the dashed 1,900 FT measure draws down from the burst to the ground (1637-1647), its label pops
    // (1645); row 38 the 100 FT measure beside the shaft + its label in the earth beside it (1766-1782); rows 39-40 the 1944 bunker's
    // dashed outline on "second bunker" (1795), out while the lens pushes in on him, back as it pulls out (1872)
    X.arrow1900.g.visible = X.label1900.visible = X.depth38.g.visible = X.study.visible = false;
    if (id === 136) { // fix burst r1: the measure runs from the burst point straight down to the lawn, drawn at a tenth of its distance (no haze)
      // round 3: drawn at the hatch's depth (K): top = the burst point on screen, bottom = the lawn right beside the hatch
      const K = (HATCH.z - cam.position.z) / (BURST[2] - cam.position.z), T = near(BURST, K), full = T[1] / K, len = Math.max(2, full * ss(f, 1637, 1647));
      const A: V3 = [T[0], T[1] - (len * K) / 2, T[2]], L = near([BURST[0] + 88, 55, BURST[2]], KO); // fix edges r1: 12 m nearer the arrow (the "1" touched the left edge)
      X.arrow1900.set(len); X.arrow1900.g.visible = true; X.arrow1900.g.position.set(...A); X.arrow1900.g.scale.setScalar(K); X.arrow1900.g.rotation.set(0, Math.atan2(cam.position.x - A[0], cam.position.z - A[2]), 0);
      at(X.label1900, 0.85 * KO * pop6(f, 1648), ...L); X.label1900.rotation.set(0, Math.atan2(cam.position.x - L[0], cam.position.z - L[2]), 0); }
    if (id === 138) { const len = 30.5 * ss(f, 1777, 1787); // fix r1: draws down from the ground once the ground is clear of the top band (it sat in the band / at the edge 1770-1776)
      if (len > 0.3) { X.depth38.set(len); at(X.depth38.g, 1, 3.95, -len / 2, 0.3); }
      (Pk.label100.userData.setText as (t: string) => void)("100 FT"); at(Pk.label100, 1.86 * pop6(f, 1760), -5.5, -20.0, 0.3); } // fix end r1: 2.5 m lower, 1.5 m left + pops at 1760, when it is already well under the top band and clear of the right edge
    if (id === 139 || id === 140) { const k = id === 139 ? pop6(f, 1795) : Math.max(1 - ss(f, 1850, 1856), ss(f, 1870, 1874) * (1 - ss(f, 1884, 1887))); // out while the push frames him tight (1850-1870), back as the lens backs off, out again once the lens is over the lawn (fix end r1)
      X.study.visible = k > 0.01; X.study.position.set(-7.5, -9.35, 0.3); X.study.scale.setScalar(id === 139 && f < 1801 ? Math.max(0.01, k) : 1);
      X.study.traverse((c) => { const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m) { m.transparent = true; m.opacity = id === 139 && f < 1801 ? 1 : Math.min(1, k); } }); }
    // rows 39-40: the exit blockhouse + cone tower rise on "same backyard" (1820)
    Y.exitG.scale.y = id === 139 ? Math.max(0.01, pop6(f, 1820)) : 1; Y.exitG.visible = !(id === 139 && f < 1820); }
  poseFire(S.fire, id, f, cam, S.city);
  { const pt = Y.dig.getObjectByName("bkPipesTop"); if (pt) pt.visible = !(id >= 117 && id <= 140) && on(0); } // the intake + exhaust stubs come later (rows 24, 27)
  void L3;
};
const polyLen = (pts: V3[]) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); return L; };
const polyAt = (pts: V3[]) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return (u: number): V3 => { const t = Math.max(0, Math.min(1, u)) * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; return L3(pts[i - 1], pts[i], (t - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); }; };

