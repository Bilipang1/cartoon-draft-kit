// bunker world, part 2 (PLAN v2): the story's pieces in the cutaway, each arriving on its line (set.ts poses them).
// v2 line-up along the chamber's back wall, read square-on from az 0: shaft foot | steel door in the partition > bean tower >
// hand pump + filter > generator > the barrel line > the gooning room at the left end. No printed text anywhere (PLAN v2:
// plain drums, a bean picture on the crates, a tiny curtained window on the gooning room instead of a sign).
// Real refs: a Luftschutz gas-tight steel door (dog levers + a centre locking wheel), a Luftschutz hand-crank ventilator +
// filter canister, a 1940s generator on a two-wheel trolley, the 200 L Wehrmacht fuel drum, wooden food crates. Machines are
// real-size placeholders `ph_<name>` (CORE §1, BLENDER_LIST.md).
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { std, glow, box as box0, wuv, canvas, ctx2tex, sm, MAT, crate, lump, pbr } from "../rocket/wkit";
import { M } from "./yard";
import { PUMP, FILTER, GEN_G, PILE, TOWER, DOOR, CH, STACK, BARREL_ROW, GROOM, VB, VENT, SHOVEL_AT, BOTTOM, GERMBOMB, BACK } from "./layout";
import { EXHAUST_PTS, INTAKE_PTS } from "./story";
import { shovel, beanTin } from "./props3d";

type V3 = [number, number, number];
const box = (b: Parameters<typeof box0>[0], m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
  box0(b, m, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
const Y = CH.y0;
const named = (o: THREE.Object3D, n: string) => { o.name = n; o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.name = n; c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(wuv(g), m); o.castShadow = o.receiveShadow = true; return o; };
const tubeAlong = (pts: V3[], r: number, m: THREE.Material) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.02), pts.length * 24, r, 10, false), m);

/** a 200 L fuel drum, plain red-brown paint, rolled ribs (axis = local y, origin = its centre) */
export const drum = () => { const g = new THREE.Group(), m = std("bkDrumRed", { color: "#8a3a26", roughness: 0.55, metalness: 0.35 });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 28), m)); for (const y of [-0.15, 0.15]) g.add(new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.014, 6, 28).rotateX(Math.PI / 2).translate(0, y, 0), m));
  for (const y of [-0.44, 0.44]) g.add(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 6, 28).rotateX(Math.PI / 2).translate(0, y, 0), MAT.black()));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10).translate(0.15, 0.45, 0), MAT.black()));
  const o = new THREE.Group(); o.add(g); return named(o, "barrel"); };
/** a food crate with a painted bean picture on its front (no words) */
const BEAN_PIC = () => sm("bkBeanPic", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 128, (g, r) => {
  g.fillStyle = "#e8dcbc"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#7a2a22"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = "#c8502a"; g.beginPath(); g.ellipse(128, 70, 70, 36, 0, 0, 7); g.fill(); // a dish of beans in sauce
  for (let i = 0; i < 22; i++) { g.fillStyle = "#e8964a"; g.beginPath(); g.ellipse(80 + r() * 96, 56 + r() * 28, 9, 6, r() * 3, 0, 7); g.fill(); g.strokeStyle = "#7a3418"; g.lineWidth = 1.5; g.stroke(); }
  g.strokeStyle = "#5a2a1a"; g.lineWidth = 4; g.beginPath(); g.ellipse(128, 70, 70, 36, 0, 0, 7); g.stroke(); }, 13)) }));

export type Barrel = { o: THREE.Object3D; t0: number; path: V3[]; end: V3 };
export type GearRefs = {
  pump: THREE.Group; crank: THREE.Object3D; filter: THREE.Group; specks: THREE.Mesh[]; gen: THREE.Group; genWheels: THREE.Object3D[]; intake: THREE.Mesh; vent: THREE.Object3D;
  exhaust: THREE.Mesh; stub: THREE.Object3D; pile: THREE.Object3D[]; tower: THREE.Object3D[]; topTin: THREE.Object3D; lid: THREE.Object3D; door: THREE.Group; wheel: THREE.Object3D;
  stack: THREE.Group; barrels: Barrel[]; fallout: THREE.Mesh; shovelVB: THREE.Object3D; shovel2: THREE.Object3D; shovelLand: THREE.Object3D; groom: THREE.Group; gdoor: THREE.Group; curtain: THREE.Object3D;
  germ: THREE.Group; crater: THREE.Group; chunks: THREE.Mesh[]; rope: THREE.Mesh; tinCol: THREE.Object3D[] };

export const buildGear = (R: THREE.Object3D, dig: THREE.Group): GearRefs => {
  const steelG = std("bkMachGrey", { color: "#5e6a62", metalness: 0.45, roughness: 0.5, map: (MAT.steel() as THREE.MeshStandardMaterial).map });
  // ---- the hand pump (ph_pump: a Luftschutz ventilator), its crank wheel on its right side, toward his mark ----
  const pump = new THREE.Group(); pump.position.set(PUMP[0], Y, PUMP[2]); dig.add(pump);
  const pumpM = std("bkPumpGrey", { color: "#8e9a90", metalness: 0.1, roughness: 0.6, emissive: "#1c2422" }); // section 1002-1419: a lighter stand-in that reads in the dim room
  pump.add(mesh(new THREE.BoxGeometry(0.6, 0.75, 0.5).translate(0, 0.42, 0), pumpM), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 18).translate(0, 0.95, 0), pumpM));
  const crank = new THREE.Group(); crank.position.set(0.32, 0.6, 0.05); pump.add(crank);
  crank.add(mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 24).rotateY(Math.PI / 2), std("bkCrankRed", { color: "#c8322a", roughness: 0.5, emissive: "#3a0808" })), mesh(new THREE.BoxGeometry(0.03, 0.4, 0.03), MAT.black()), mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8).rotateZ(Math.PI / 2).translate(0.07, 0.2, 0), M.wood()));
  named(pump, "ph_pump");
  // ---- the see-through filter canister (ph_filter) + the fallout specks it catches ----
  const filter = new THREE.Group(); filter.position.set(FILTER[0], Y, FILTER[2]); dig.add(filter);
  filter.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 20).translate(0, 0.04, 0), steelG), mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 20).translate(0, 1.26, 0), steelG));
  filter.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.1, 16).translate(0, 0.65, 0), std("bkCarbon", { color: "#3a3a40", roughness: 0.9 })));
  named(filter, "ph_filter");
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 1.14, 24, 1, true).translate(0, 0.65, 0), sm("bkGlassCan", () => new THREE.MeshStandardMaterial({ color: "#9fe0e8", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false })));
  glass.name = "bkGlassCan"; filter.add(glass);
  const specks: THREE.Mesh[] = []; for (let i = 0; i < 44; i++) { const a = i * 2.4, s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), glow("bkSpeck", "#7dff6a", 2.2)); s.position.set(Math.cos(a) * 0.18, 0.2 + (i % 22) * 0.045, 0.1 + Math.abs(Math.sin(a)) * 0.08); s.name = "bkSpeckGlow"; filter.add(s); specks.push(s); }
  // ---- the generator on its trolley (ph_generator: 1.4 x 1.1 x 0.8, engine block, flywheel, fuel tank, starter cord) ----
  const gen = new THREE.Group(); gen.position.set(GEN_G[0], Y, GEN_G[2]); dig.add(gen);
  const red = std("bkGenRed", { color: "#3f7a4e", metalness: 0.2, roughness: 0.55, emissive: "#14261a" });
  gen.add(mesh(new THREE.BoxGeometry(1.3, 0.12, 0.7).translate(0, 0.25, 0), MAT.black()), mesh(new THREE.BoxGeometry(0.9, 0.55, 0.62).translate(-0.15, 0.6, 0), red),
    mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 18).rotateZ(Math.PI / 2).translate(-0.15, 1.0, 0), steelG), mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 24).rotateZ(Math.PI / 2).translate(0.55, 0.6, 0), MAT.black()),
    mesh(new THREE.BoxGeometry(0.06, 0.06, 0.25).translate(0.45, 0.95, 0.2), M.wood()));
  const genWheels: THREE.Object3D[] = []; for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16).rotateX(Math.PI / 2), MAT.rubber()); w.position.set(-0.45, 0.2, s * 0.38); gen.add(w); genWheels.push(w); }
  gen.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6).rotateZ(0.9).translate(0.85, 0.7, 0), MAT.black())); // the trolley handle
  named(gen, "ph_generator");
  // ---- the pipes: the see-through intake from the lawn vent down the shaft to the filter; the black exhaust from the generator up to the stub ----
  const intake = tubeAlong(INTAKE_PTS, 0.07, sm("bkIntake", () => new THREE.MeshStandardMaterial({ color: "#a8f0ff", emissive: "#3a9a8a", emissiveIntensity: 0.6, roughness: 0.05 }))); // section 1002-1419: opaque stand-in (Blender makes the glass)
  intake.name = "bkIntakeGlass"; dig.add(intake);
  const vent = new THREE.Group(); dig.add(vent); { const sb = new Batch(); sb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 12).translate(VENT[0], 0.17, VENT[2]), MAT.steel()); sb.add(new THREE.ConeGeometry(0.28, 0.18, 16).translate(VENT[0], 0.66, VENT[2]), MAT.steel()); sb.build(vent); }
  const exhaust = tubeAlong(EXHAUST_PTS, 0.065, MAT.black()); exhaust.name = "bkExhaust"; dig.add(exhaust);
  const stub = new THREE.Group(); dig.add(stub); { const e = EXHAUST_PTS[EXHAUST_PTS.length - 1], sb = new Batch(); sb.add(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12).rotateZ(-1.2).translate(e[0] + 0.15, e[1] + 0.06, e[2]), MAT.black()); sb.build(stub); }
  // ---- the crates delivered beside the tower spot (row 23), the tower he stacks from them, the open tin on top ----
  const pile: THREE.Object3D[] = [];
  for (const [dy, dz] of [[0, -0.25], [0, 0.25], [0.32, 0]] as [number, number][]) { const g = new THREE.Group(), cb = new Batch(); crate(cb, 0, 0, 0, 0, 0.8, 0.3, 0.45); cb.build(g); g.position.set(PILE[0] - 0.05, Y + dy, PILE[2] + dz); dig.add(named(g, "crates")); pile.push(g); }
  const tower: THREE.Object3D[] = [];
  for (let k = 0; k < 7; k++) { const g = new THREE.Group(), cb = new Batch(); crate(cb, 0, 0, 0, 0.04 * Math.sin(k * 2.3), 0.9, 0.3, 0.6); cb.build(g); g.position.set(TOWER[0], Y + k * 0.3, TOWER[2]); dig.add(named(g, "beans")); tower.push(g);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), BEAN_PIC()); pic.position.set(0, 0.15, 0.305); g.add(pic); }
  const topTin = beanTin(); topTin.scale.setScalar(1.6); topTin.position.set(TOWER[0], Y + 1.8 + 0.08, TOWER[2]); dig.add(named(topTin, "beantin"));
  // section 1420-1899: the bean-tin column on top of the tower (3 tins under the top one, 2.2x the ration tin: 19 cm x 22 cm)
  const tinCol: THREE.Object3D[] = []; for (let k = 0; k < 3; k++) { const t = beanTin(); t.scale.setScalar(2.2); t.rotation.y = 0.9 * k; dig.add(named(t, "beantin")); tinCol.push(t); }
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.6), MAT.crate()); lid.name = "beans"; dig.add(lid); // the top crate's lid (prised off on "canned")
  // ---- the airtight steel door: hung on the doorway's back jamb, swings from open (lying along the chamber) to shut in the doorway ----
  const door = new THREE.Group(); door.position.set(DOOR.x - 0.1, Y, DOOR.z1); dig.add(door);
  const dpaint = std("bkDoorSteel", { color: "#a8b0b8", metalness: 0.1, roughness: 0.6, emissive: "#2a3038" }); // a light steel that reads in the dim chamber (Blender finishes it)
  door.add(mesh(new THREE.BoxGeometry(0.12, 1.9, 0.9).translate(0, 0.95, 0.45), dpaint));
  for (const [y, z] of [[0.35, 0.12], [1.55, 0.12], [0.35, 0.78], [1.55, 0.78]]) door.add(mesh(new THREE.BoxGeometry(0.06, 0.05, 0.18).translate(-0.09, y, z), MAT.black()));
  const wheel = new THREE.Group(); wheel.position.set(-0.1, 1.05, 0.45); door.add(wheel);
  const wm = std("bkDoorWheel", { color: "#c8322a", roughness: 0.5, emissive: "#3a0808" }); // the red locking wheel (reads on a phone)
  wheel.add(mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24).rotateY(Math.PI / 2), wm)); for (const a of [0, Math.PI / 2]) { const s = mesh(new THREE.BoxGeometry(0.03, 0.34, 0.03), wm); s.rotation.x = a; wheel.add(s); }
  named(door, "steeldoor");
  // ---- the landing barrel stack + the 4 drums he rolls in, one after another, into the line along the back wall ----
  const stack = new THREE.Group(); dig.add(stack); stack.name = "barrelstack";
  const SP: V3[] = [[-0.6, 0.44, 0.3], [0, 0.44, 0.3], [0.6, 0.44, 0.3], [-0.3, 0.44, -0.3], [0.3, 0.44, -0.3], [0, 1.33, 0]];
  for (const p of [SP[3], SP[4]]) { const d = drum(); d.position.set(STACK[0] + p[0], Y + p[1], STACK[2] + p[2]); stack.add(d); }
  const lane = DOOR.z0 - 0.45;
  const barrels: Barrel[] = [[0, 1288], [1, 1300], [2, 1310], [5, 1320]].map(([si, t0], k) => {
    const s = SP[si], start: V3 = [STACK[0] + s[0], Y + s[1], STACK[2] + s[2]], d = drum(); d.position.set(...start); dig.add(d);
    const row = BARREL_ROW[k], end: V3 = [row[0], Y + 0.44, row[2]];
    return { o: d, t0, path: [start, [1.0, Y + 0.29, lane], [-0.4, Y + 0.29, lane], [row[0], Y + 0.29, lane], end], end };
  });
  // ---- the green fallout pile at the shaft foot, outside the door (row 17) ----
  const fallout = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), glow("bkFallout", "#5ad84a", 1.1));
  fallout.position.set(2.0, Y, -1.5); fallout.scale.set(1.0, 0.5, 0.7); fallout.name = "bkFalloutGlow"; dig.add(fallout);
  // ---- the shovel: on the Vorbunker wall (rows 7-11), then leaned on the shaft ladder at the bottom ----
  const shovelVB = shovel(); shovelVB.position.set(SHOVEL_AT[0], SHOVEL_AT[1] + 0.82, SHOVEL_AT[2] + 0.06); shovelVB.rotation.set(-0.12, 0, -0.05); R.add(named(shovelVB, "bkShovel"));
  // row 15: a second shovel on the wall rack (he snatches the first): "a shovel" stays on screen
  const shovel2 = shovel(); shovel2.position.set(SHOVEL_AT[0] + 0.45, SHOVEL_AT[1] + 0.82, SHOVEL_AT[2] + 0.06); shovel2.rotation.set(-0.12, 0, 0.06); R.add(named(shovel2, "bkShovel"));
  const shovelLand = shovel(true); shovelLand.position.set(BOTTOM[0] + 0.55, BOTTOM[1] + 0.82, -1.95); shovelLand.rotation.set(-0.14, 0.3, 0.06); dig.add(named(shovelLand, "bkShovel"));
  // ---- the gooning room: a rough plank front + door at the chamber's left end, a tiny curtained window (row 26) ----
  const groom = new THREE.Group(); groom.name = "bkGoonRoom"; dig.add(groom);
  { const gb = new Batch(), zf = GROOM.zf, dx0 = GROOM.door - 0.42, dx1 = GROOM.door + 0.42, wx0 = -8.0, wx1 = -7.6, wy0 = Y + 1.55, wy1 = Y + 1.95; // section 1420-1899: the window 10 cm higher (it shows over the tower in row 37)
    for (let x = GROOM.x0; x < dx0 - 0.01; x += 0.22) box(gb, M.plank(), x, Y, zf - 0.06, Math.min(x + 0.21, dx0), Y + 2.6, zf + 0.06);
    for (let x = dx1; x < GROOM.x1 - 0.01; x += 0.22) { const x2 = Math.min(x + 0.21, GROOM.x1); if (x2 <= wx0 || x >= wx1) box(gb, M.plank(), x, Y, zf - 0.06, x2, Y + 2.6, zf + 0.06);
      else { box(gb, M.plank(), x, Y, zf - 0.06, x2, wy0, zf + 0.06); box(gb, M.plank(), x, wy1, zf - 0.06, x2, Y + 2.6, zf + 0.06); } }
    box(gb, M.timber(), wx0 - 0.05, wy0 - 0.05, zf + 0.06, wx1 + 0.05, wy0, zf + 0.09); box(gb, M.timber(), wx0 - 0.05, wy1, zf + 0.06, wx1 + 0.05, wy1 + 0.05, zf + 0.09);
    box(gb, M.room(), wx0, wy0, zf - 0.08, wx1, wy1, zf - 0.06); // the dark room behind the little window
    box(gb, M.timber(), dx0, Y + 1.95, zf - 0.07, dx1, Y + 2.6, zf + 0.07); for (const x of [GROOM.x0, GROOM.x1 - 0.1]) box(gb, M.timber(), x, Y, zf - 0.1, x + 0.1, CH.y1, zf + 0.1);
    box(gb, M.plank(), GROOM.x1 - 0.06, Y, zf, GROOM.x1 + 0.06, Y + 2.6, CH.z1);
    const wg = new THREE.Group(); gb.build(wg); groom.add(named(wg, "gwall")); }
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), std("bkCurtain", { color: "#c8323a", roughness: 0.9, side: THREE.DoubleSide }));
  curtain.position.set(-8.0, Y + 1.75, GROOM.zf + 0.07); curtain.geometry.translate(0.21, 0, 0); curtain.name = "bkCurtain"; groom.add(curtain);
  // section 1420-1899 (LABEL_STYLE): a rough plank board, the words in Impact #FFD21F with a #1E1418 outline, no chip (2.0 x 0.55 m)
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.55), sm("bkGoonSign3", () => new THREE.MeshBasicMaterial({ map: ctx2tex(canvas(1024, 282, (c, r) => {
      c.fillStyle = "#8a5a32"; c.fillRect(0, 0, 1024, 282); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? "#7a4e2a" : "#946238"; c.fillRect(0, i * 94, 1024, 90); }
      for (let i = 0; i < 40; i++) { c.strokeStyle = "rgba(50,30,14,0.35)"; c.lineWidth = 2; c.beginPath(); const y = r() * 282; c.moveTo(0, y); c.lineTo(1024, y + (r() - 0.5) * 8); c.stroke(); }
      c.strokeStyle = "#1E1418"; c.lineWidth = 10; c.strokeRect(5, 5, 1014, 272);
      c.font = "150px Impact"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 16; c.strokeStyle = "#1E1418"; c.strokeText("GOONING ROOM", 512, 146); c.fillStyle = "#FFD21F"; c.fillText("GOONING ROOM", 512, 146); }, 7)) })));
    sg.position.set(GROOM.door, Y + 2.33, GROOM.zf + 0.08); sg.name = "bkGoonSign"; groom.add(sg); }
  const gdoor = new THREE.Group(); gdoor.position.set(GROOM.door + 0.4, Y, GROOM.zf); groom.add(gdoor);
  { const db = new Batch(); for (let x = -0.8; x < -0.01; x += 0.2) box(db, M.plank(), x, 0.02, -0.03, x + 0.19, 1.9, 0.03); box(db, M.timber(), -0.8, 0.4, 0.03, 0, 0.5, 0.06); box(db, M.timber(), -0.8, 1.4, 0.03, 0, 1.5, 0.06); db.build(gdoor); named(gdoor, "gdoor"); }
  // ---- row 5: his own grey atomic bomb (the same Fat Man shape) lying on the lawn ----
  const germ = new THREE.Group(); germ.name = "germbomb"; germ.position.set(GERMBOMB[0], 0.275, GERMBOMB[2]); R.add(germ);
  { const grey = std("bkGermGrey", { color: "#7c8088", metalness: 0.5, roughness: 0.45 });
    germ.add(mesh(new THREE.SphereGeometry(0.275, 24, 16).scale(2.0, 1, 1).translate(0.25, 0, 0), grey), mesh(new THREE.BoxGeometry(0.45, 0.5, 0.5).translate(-0.6, 0, 0), grey));
    for (let k = 0; k < 4; k++) { const v = mesh(new THREE.BoxGeometry(0.4, 0.015, 0.48).translate(-0.6, 0, 0), MAT.steel()); v.rotation.x = (k * Math.PI) / 4; germ.add(v); }
    germ.add(mesh(new THREE.BoxGeometry(0.02, 0.18, 0.18).translate(0.25, 0, 0.275), std("bkGermBand", { color: "#2a2a2e" }))); named(germ, "germbomb"); }
  // ---- row 10: the crater blown deeper than his whole bunker, in section: the far half of its bowl (scorched earth), the rim
  // thrown up on the lawn, slab chunks raining down ----
  const crater = new THREE.Group(); crater.name = "bkCrater"; R.add(crater);
  { const RX = 5.0, RD = 9.0, pts: THREE.Vector2[] = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI; pts.push(new THREE.Vector2(-RX * Math.cos(a), -RD * Math.sin(a))); }
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts)); g.translate(0, 0, 0.03);
    const tex = ctx2tex(canvas(512, 512, (c, r) => { const gr = c.createRadialGradient(256, 40, 20, 256, 60, 470); gr.addColorStop(0, "#140c0c"); gr.addColorStop(0.35, "#3a221a"); gr.addColorStop(0.75, "#8a4a26"); gr.addColorStop(1, "#d8782a"); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "20,14,12" : "150,120,90"},0.3)`; c.beginPath(); c.arc(r() * 512, r() * 512, 2 + r() * 8, 0, 7); c.fill(); } }, 5));
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + RX) / (2 * RX), 1 + p.getY(i) / RD);
    const bm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); bm.name = "bkCraterBowl"; crater.add(bm);
    // the bowl's scorched edge (a thick dark rim line), glowing embers in the bottom, earth thrown up on the lawn either side
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q.x, q.y, 0.06))), 64, 0.16, 6, false), new THREE.MeshBasicMaterial({ color: "#1a1010" })); rim.name = "bkCraterRim"; crater.add(rim);
    for (let i = 0; i < 26; i++) { const a = Math.PI * (0.15 + 0.7 * ((i * 0.618) % 1)), rr = 0.75 + 0.2 * ((i * 0.37) % 1), e = new THREE.Mesh(new THREE.SphereGeometry(0.12 + 0.08 * (i % 3), 8, 6), glow("bkEmber", "#ff8a2a", 2.4));
      e.position.set(-RX * Math.cos(a) * rr, -RD * Math.sin(a) * rr, 0.08); e.name = "bkEmberGlow"; crater.add(e); }
    for (const sgn of [-1, 1]) { const heap = new THREE.Mesh(lump(600 + sgn, 2.2, 1.4, 1.2, 2, 0.4), pbr("bkRim", "brown_mud_02", 1.6, "#7a5a44")); heap.position.set(sgn * (RX + 1.4), 0, -0.4); heap.name = "bkCraterHeap"; crater.add(heap); }
    const rb = new Batch(); for (let i = 0; i < 22; i++) { const s = i % 2 ? -1 : 1, x = s * (RX + 0.4 + (i % 5) * 0.35), z = -0.4 - (i % 4) * 0.9; rb.add(lump(400 + i, 0.6 + (i % 3) * 0.25, 0.5, 0.6, 1, 0.4).translate(x, 0, z), pbr("bkRim", "brown_mud_02", 1.6, "#7a5a44")); }
    rb.build(crater, false); }
  const chunks: THREE.Mesh[] = []; for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(lump(500 + i, 0.25 + (i % 3) * 0.12, 0.2, 0.25, 1, 0.35), M.conc()); c.name = "bkChunk"; crater.add(c); chunks.push(c); }
  // row 26: the rope the generator comes down the shaft on (a unit-high line, posed from the generator up to the shaft top)
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8).translate(0, 0.5, 0), std("bkRopeHemp", { color: "#c8a46a", roughness: 0.9 })); rope.name = "bkRope"; rope.castShadow = true; dig.add(rope);
  return { tinCol, rope, shovel2, pump, crank, filter, specks, gen, genWheels, intake, vent, exhaust, stub, pile, tower, topTin, lid, door, wheel, stack, barrels, fallout, shovelVB, shovelLand, groom, gdoor, curtain, germ, crater, chunks };
};
