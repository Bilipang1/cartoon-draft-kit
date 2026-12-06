// SET 4 — the train yard (script lines 12-15: they cut through the train yard; on the tracks CJ makes him stop, takes the keys,
// unhooks the gold, locks Big Smoke in; a freight train smashes through the truck). Refs (realrefs/SOURCES.md "World refs"):
// the game's East LS yards: many tracks on ballast, rusty brown boxcars, black tank cars, container well cars, freeway
// overpasses on concrete columns over the tracks, the LA-river concrete channel with steel arch bridges, a yellow gantry crane,
// graffiti, brick warehouses; the freight engine (GP38-like, yellow/white, black nose stripes). A service road crosses the main
// line at a grade crossing (crossbucks, flashing lamps, gate arms). Local metres: tracks along x (main line z = 0), the road
// along z at x = 0 (the yard gate at +z), the train comes from -x. DYN: the train (poseYard), the crossing lamps + arms.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { pbr, put, box, rod, lump, at, std, sm, glow, MAT, canvas, ctx2tex, drum } from "../rocket/wkit";
import { HM, chainFence, signFace, streetLamp } from "./hkit";
import { loco, boxcar, tankCar, wellCar, crossingSignal, truck, trailer, TRUCK } from "./vehicles";

export const RAIL_Y = 0.57; // rail top
const GAUGE = 1.435;
export type YardRefs = { train: THREE.Group; lamps: THREE.Mesh[]; arms: THREE.Object3D[]; flood: THREE.PointLight[]; night: THREE.Object3D[]; truck: THREE.Group; trailer: THREE.Group; head: THREE.SpotLight };
/** the train's nose x at frame f (tour: a slow approach, still far off) */
export const TRAIN = { x0: -260, len: 0 };

/** a track from x0 to x1 at z: ballast prism, instanced ties, two rails; bumpers (buffer stops) at stub ends */
const track = (R: THREE.Group, b: Batch, x0: number, x1: number, z: number, stubs: [boolean, boolean] = [false, false]) => {
  const L = x1 - x0, ballast = pbr("hsBallast", "gravel_road", 2.2, "#b8b0a8");
  { const sh = new THREE.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(2.4, 0); sh.lineTo(1.7, 0.27); sh.lineTo(-1.7, 0.27); sh.closePath(); put(b, new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, 0, z), ballast); }
  const tie = new THREE.BoxGeometry(0.24, 0.16, 2.6), ms: THREE.Matrix4[] = []; for (let x = x0 + 0.3; x < x1; x += 0.6) ms.push(at(x, 0.33, z, (Math.sin(x * 12.9) * 0.02)));
  const im = new THREE.InstancedMesh(tie, sm("hsTie", () => new THREE.MeshLambertMaterial({ color: "#a08a7c" })), ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere(); R.add(im);
  const railM = sm("hsRail", () => new THREE.MeshStandardMaterial({ color: "#8a7a6a", metalness: 0.7, roughness: 0.35 }));
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.11, 0.07).translate(0, 0.465, 0), railM)); g.add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.03, 0.15).translate(0, 0.425, 0), railM));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.02, 0.06).translate(0, RAIL_Y - 0.01, 0), sm("hsRailTop", () => new THREE.MeshStandardMaterial({ color: "#d8d4d0", metalness: 0.95, roughness: 0.15 }))));
    g.position.set((x0 + x1) / 2, 0, z + s * GAUGE / 2); g.traverse((o) => { o.receiveShadow = true; }); R.add(g); }
  stubs.forEach((on, i) => { if (!on) return; const x = i ? x1 - 0.5 : x0 + 0.5, m = MAT.rust(); box(b, m, x - 0.3, 0.3, z - 1.2, x + 0.3, 1.4, z + 1.2); box(b, HM.paint("#c4262a"), x + (i ? -0.32 : 0.3), 0.9, z - 1.0, x + (i ? -0.3 : 0.32), 1.2, z + 1.0); });
};

export const buildYard = (R: THREE.Group): YardRefs => {
  const b = new Batch(), r = rng(2004), refs = { lamps: [], arms: [], flood: [], night: [] } as unknown as YardRefs;
  const dirt = pbr("hsYardDirt", "brown_mud_02", 4, "#b49a84"), asph = HM.asphalt(), conc = HM.concrete();
  // ---- ground: yard dirt with the service road (asphalt) crossing at x = 0; a raised crossing plateau over the main line
  box(b, dirt, -400, -0.3, -38, -4, 0, 70); box(b, dirt, 4, -0.3, -38, 400, 0, 70);
  box(b, asph, -4, -0.3, -38, 4, 0.04, -3.2); box(b, asph, -4, -0.3, 3.2, 4, 0.04, 70);
  box(b, HM.concrete(), -4, 0.04, -3.2, 4, RAIL_Y, 3.2); for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(8, 0.1, 3).translate(0, 0, 0).rotateX(s * Math.atan2(RAIL_Y, 3)), asph, at(0, RAIL_Y / 2, s * 4.7)); // the crossing + its ramps
  // note #51 ("rail tracks are missing and glitched"): the rails' heads sat flush in the concrete top with a dark strip 5 mm over them
  // (buried + z-fighting). Now each rail runs across the crossing as a steel head standing 3 cm proud, a dark flangeway gap on its inner
  // side 1.5 cm proud (polygon offset), so the two tracks read straight through the paving
  { const head = sm("hsRailTopX", () => new THREE.MeshStandardMaterial({ color: "#e4e0da", metalness: 0.25, roughness: 0.3 })), web = sm("hsRailX", () => new THREE.MeshLambertMaterial({ color: "#6a5446" })); // matte-ish: full metal mirrored the night sky = a black line
    const gap = sm("hsFlangeway", () => new THREE.MeshLambertMaterial({ color: "#1e1c22", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    for (const s of [-1, 1]) { const zc = s * GAUGE / 2;
      // named + on plug KEEP_NEAR: 8 m strips are under the near-lens culler's 4.5 m size limit, so it hid them for the whole yard take
      const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.name = "hsXRail"; o.receiveShadow = true; R.add(o); };
      add(new THREE.BoxGeometry(8.0, 0.05, 0.075).translate(0, RAIL_Y + 0.005, zc), web);
      add(new THREE.BoxGeometry(8.0, 0.014, 0.075).translate(0, RAIL_Y + 0.037, zc), head);
      add(new THREE.BoxGeometry(8.0, 0.015, 0.075).translate(0, RAIL_Y + 0.0075, zc - s * 0.075), gap); } }
  { const m = sm("hsLine#e8c23a", () => new THREE.MeshLambertMaterial({ color: "#e8c23a", polygonOffset: true, polygonOffsetFactor: -2 })); for (let z = 8; z < 70; z += 6) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3).rotateX(-Math.PI / 2).translate(0, 0.05, z), m); R.add(q); }
    const xr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2).translate(1.9, 0.05, 14), signFace("rxr", 3.4, 3.4, (c, W, H) => { c.fillStyle = "#3a3a40"; c.fillRect(0, 0, W, H); c.strokeStyle = "#f2f0ea"; c.lineWidth = W * 0.05; c.beginPath(); c.moveTo(W * 0.12, H * 0.12); c.lineTo(W * 0.88, H * 0.88); c.moveTo(W * 0.88, H * 0.12); c.lineTo(W * 0.12, H * 0.88); c.stroke(); c.fillStyle = "#f2f0ea"; c.font = `bold ${H * 0.2}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("R", W * 0.25, H / 2); c.fillText("R", W * 0.75, H / 2); }, 256)); R.add(xr); }
  // ---- tracks: the main line through the crossing, a second main to the south, stub yard tracks either side of the road
  track(R, b, -400, 400, 0); track(R, b, -400, 400, -26);
  for (const z of [-6.5, -11.5, -16.5]) { track(R, b, -260, -6, z, [false, true]); track(R, b, 6, 260, z, [true, false]); }
  for (const z of [7, 12]) { track(R, b, -260, -6, z, [false, true]); track(R, b, 6, 260, z, [true, false]); }
  // ---- parked cars on the yard tracks (rows with gaps), graffiti on some
  const place = (o: THREE.Object3D, x: number, z: number) => { o.position.set(x, RAIL_Y, z); o.rotation.y = Math.PI / 2; R.add(o); };
  const BOXC = ["#8a4a2e", "#6a3a2a", "#9a5a3a", "#5a4a3a", "#7a3a2a"];
  for (const [z, side] of [[-6.5, -1], [-6.5, 1], [7, -1], [12, 1]] as [number, number][]) for (let k = 0; k < 6; k++) { if (r() < 0.2 || (z === -6.5 && side > 0 && k < 2)) continue; const x = side * (14 + k * 16.6); place(boxcar(BOXC[k % 5], r() < 0.45 ? 1 + (k % 3) : 0), x, z); } /* the night lens stands by the east stub of track -6.5 */
  const TANK = ["#d8d8d4", "#2a5a4a", "#8a3a2a", "#3a4a6a", "#c8a040"]; for (let k = 0; k < 7; k++) { const x = -18 - k * 15.4; place(tankCar(TANK[k % 5]), x, -11.5); } for (let k = 0; k < 5; k++) place(tankCar(TANK[(k + 2) % 5]), 22 + k * 15.4, -11.5);
  const CONT: [string, string][] = [["#b83a2a", "#2a5a9a"], ["#2a7a5a", "#d8a030"], ["#e8e4dc", "#b83a2a"], ["#3a5a8a", "#8a8e94"]];
  for (let k = 0; k < 5; k++) { place(wellCar(...CONT[k % 4]), -20 - k * 19, -16.5); place(wellCar(...CONT[(k + 2) % 4]), 22 + k * 19, -16.5); }
  for (let k = 0; k < 8; k++) place(boxcar(BOXC[(k + 2) % 5], k % 3 ? 0 : 2), -60 - k * 16, -26);
  // ---- the freeway overpass (along z at x = -48): deck + parapets, column pairs between the tracks, graffiti, sodium lamps on top
  { const X = -48, deckY = 11.5, colM = conc;
    box(b, colM, X - 8, deckY, -90, X + 8, deckY + 1.4, 90); for (const s of [-1, 1]) box(b, colM, X + s * 8 - (s > 0 ? 0.4 : 0), deckY + 1.4, -90, X + s * 8 + (s > 0 ? 0 : 0.4), deckY + 2.4, 90);
    box(b, HM.paint("#9a968e"), X - 7, deckY - 1.2, -90, X + 7, deckY, 90); // girders
    for (const z of [-21, -14, -9, -3.4, 3.6, 9.5, 18, 30, 45, -40]) { for (const s of [-1, 1]) put(b, new THREE.CylinderGeometry(0.85, 0.95, deckY - 1.2, 18).translate(X + s * 4, (deckY - 1.2) / 2, z), colM); box(b, colM, X - 6, deckY - 2.4, z - 1.0, X + 6, deckY - 1.2, z + 1.0); }
    for (const [z, k] of [[-9, 0], [3.6, 1], [9.5, 2]] as [number, number][]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), sm("hsGrafWall" + k, () => new THREE.MeshLambertMaterial({ transparent: true, map: ctx2tex(canvas(512, 352, (c, rr) => { const w = ["LOS SANTOS", "GROVE ST", "BALLAS"][k]; c.font = "italic bold 92px Impact, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 14; c.strokeStyle = "#141418"; c.strokeText(w, 256, 176); c.fillStyle = ["#ff4aa0", "#3ad06a", "#a04aff"][k]; c.fillText(w, 256, 176); for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(rr() * 512, rr() * 352, 4, 4); } }, k)) })));
      p.position.set(X + 4 - 0.97, 2.2, z); p.rotation.y = -Math.PI / 2; R.add(p); } }
  // ---- the river channel (concrete trapezoid, a thin water strip) + a steel arch bridge over it and the yard (6th St style)
  { const z0 = -48, w = 30; box(b, conc, -400, -6, z0 - w / 2 - 6, 400, 0, z0 - w / 2 - 4); box(b, dirt, -400, -0.3, -46 + 8, 400, 0, -36);
    for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(800, 0.4, 9).rotateX(s * 0.62).translate(0, -3, z0 + s * (w / 2 - 3.6)), conc);
    box(b, conc, -400, -6.3, z0 - 8, 400, -6, z0 + 8); box(b, sm("hsRiver", () => new THREE.MeshStandardMaterial({ color: "#4a6a7a", metalness: 0.2, roughness: 0.15 })) as unknown as THREE.Material, -400, -6, z0 - 2.5, 400, -5.95, z0 + 2.5);
    box(b, dirt, -400, -0.3, -120, 400, 0, z0 - w / 2 - 6);
    const BX = 70, by = 13, steel = std("hsArchSteel", { color: "#8aa0b4", metalness: 0.5, roughness: 0.4 });
    box(b, conc, BX - 7, by, -130, BX + 7, by + 1.2, 60); for (const s of [-1, 1]) box(b, conc, BX + s * 7 - (s > 0 ? 0.3 : 0), by + 1.2, -130, BX + s * 7 + (s > 0 ? 0 : 0.3), by + 2.2, 60);
    for (const s of [-1, 1]) { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 32; k++) { const t = k / 32; pts.push(new THREE.Vector3(BX + s * 6.5, by + 1 + 14 * Math.sin(t * Math.PI), z0 - 34 + t * 68)); }
      const arch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.55, 10), steel); arch.castShadow = true; R.add(arch);
      for (let k = 1; k < 16; k++) { const t = k / 16; rod(b, steel as unknown as THREE.Material, [BX + s * 6.5, by + 1.2, z0 - 34 + t * 68], [BX + s * 6.5, by + 1 + 14 * Math.sin(t * Math.PI), z0 - 34 + t * 68], 0.08, 6); } }
    for (const z of [-82, -14, 20, 46]) box(b, conc, BX - 5, 0, z - 1.5, BX + 5, by, z + 1.5); }
  // ---- brick warehouses north of the yard (behind the fence), a water tower on one roof, a yard office, a gantry crane
  { const brick = pbr("hsWareBrick", "roof_tiles", 3, "#c8785a"); // the user's roof_tiles set reads as weathered red brick courses at this scale
    for (const [x, w, h] of [[-150, 60, 14], [-80, 40, 18], [30, 50, 12], [95, 45, 16], [160, 60, 13]] as number[][]) { box(b, brick, x - w / 2, 0, 34, x + w / 2, h, 58);
      for (let k = 0; k < w / 5 - 1; k++) for (const y of [3, 8]) if (y + 2 < h) box(b, MAT.glass(), x - w / 2 + 2.5 + k * 5, y, 33.95, x - w / 2 + 4.3 + k * 5, y + 2.4, 34);
      box(b, HM.paint("#8a5a4a"), x - w / 2 - 0.2, h, 33.8, x + w / 2 + 0.2, h + 0.6, 58.2); }
    const WX = -80, WY = 18; for (const [sx, sz] of [[-2, 40], [2, 40], [-2, 44], [2, 44]]) rod(b, MAT.rust(), [WX + sx, WY, sz], [WX + sx * 0.8, WY + 6, sz + 0 * sz], 0.12, 8);
    put(b, new THREE.CylinderGeometry(3, 3, 4.5, 24).translate(0, 2.25, 0), HM.rust("#b8a088"), at(WX, WY + 6, 42)); put(b, new THREE.ConeGeometry(3.2, 1.6, 24).translate(0, 0.8, 0), HM.rust("#8a6a5a"), at(WX, WY + 10.5, 42));
    box(b, HM.plaster("#e8dcc4"), 12, 0, 18, 22, 3.6, 24); box(b, HM.paint("#3a5a7a"), 11.8, 3.6, 17.8, 22.2, 3.9, 24.2); for (let k = 0; k < 3; k++) box(b, MAT.glass(), 13 + k * 3, 1.4, 17.95, 15 + k * 3, 2.6, 18);
    const yo = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.7), signFace("yo", 4.5, 0.7, (c, W, H) => { c.fillStyle = "#f2f0ea"; c.fillRect(0, 0, W, H); c.fillStyle = "#1e3a6a"; c.font = `bold ${H * 0.5}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("EAST LS YARD OFFICE", W / 2, H / 2 + 2); }));
    yo.position.set(17, 3.15, 17.94); yo.rotation.y = Math.PI; R.add(yo);
    const GX = 70, yel = HM.paint("#e0b020"); for (const sx of [-1, 1]) for (const z of [-20.5, -2.5]) box(b, yel, GX + sx * 8 - 0.4, 0, z - 0.4, GX + sx * 8 + 0.4, 14, z + 0.4);
    for (const z of [-20.5, -2.5]) box(b, yel, GX - 8.5, 14, z - 0.6, GX + 8.5, 15.2, z + 0.6); for (const sx of [-1, 1]) box(b, yel, GX + sx * 8 - 0.6, 14, -21, GX + sx * 8 + 0.6, 15.2, -2);
    box(b, HM.paint("#2a2a30"), GX - 1.5, 12.6, -13, GX + 1.5, 14, -10); rod(b, MAT.black(), [GX, 12.6, -11.5], [GX, 7, -11.5], 0.04, 6); }
  // ---- the fence along the north side with the yard gate (open) on the service road, signs; the crossing signals + gates
  chainFence(R, b, [-260, 26], [-6, 26], 2.4, false); chainFence(R, b, [6, 26], [260, 26], 2.4, false);
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), signFace("noTres", 2.4, 1.2, (c, W, H) => { c.fillStyle = "#f2f0ea"; c.fillRect(0, 0, W, H); c.fillStyle = "#c4262a"; c.fillRect(0, 0, W, H * 0.34); c.fillStyle = "#fff"; c.font = `bold ${H * 0.22}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("DANGER", W / 2, H * 0.18); c.fillStyle = "#1a1a1e"; c.font = `bold ${H * 0.15}px Arial`; c.fillText("RAILROAD PROPERTY", W / 2, H * 0.52); c.fillText("NO TRESPASSING", W / 2, H * 0.74); }, 512));
    s.position.set(-9, 1.5, 25.95); s.rotation.y = Math.PI; R.add(s); }
  for (const [x, z, yaw, side] of [[-5.2, 3.6, Math.PI, -1], [5.2, -3.6, 0, 1]] as [number, number, number, 1 | -1][]) { const xs = crossingSignal(side, 4.3); xs.position.set(x, 0, z); xs.rotation.y = yaw; R.add(xs);
    xs.traverse((o) => { if (o.name === "hsXLampL" || o.name === "hsXLampR") refs.lamps.push(o as THREE.Mesh); if (o.name === "hsXArm") refs.arms.push(o); }); }
  // ---- yard dressing: floodlight masts, a signal mast, relay cabinets, switch stands, a tie pile, rail pile, drums, pallets
  for (const [x, z] of [[-30, 20], [24, 20], [-95, -22], [110, -22], [-150, 20]]) { rod(b, conc, [x, 0, z], [x, 22, z], 0.35, 10); box(b, HM.paint("#5a5e66"), x - 2, 22, z - 0.5, x + 2, 22.3, z + 0.5);
    for (let k = 0; k < 4; k++) { const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.25), std("hsFloodBox", { color: "#3a3e46", roughness: 0.5 })); h2.position.set(x - 1.5 + k, 22.6, z); h2.rotation.x = 0.5; R.add(h2);
      const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), glow("hsFloodOn", "#ffc87a", 3)); lm.position.set(x - 1.5 + k, 22.55, z - 0.15); lm.rotation.x = 0.5 - Math.PI / 2 + Math.PI / 2; lm.rotation.y = Math.PI; R.add(lm); refs.night.push(lm); }
    if (Math.abs(x) < 60) { const L = new THREE.PointLight("#ffc07a", 0, 70, 1.3); L.position.set(x, 21, z - 2); R.add(L); refs.flood.push(L); } }
  { rod(b, MAT.black(), [-14, 0, 3.4], [-14, 6, 3.4], 0.08, 8); box(b, MAT.black(), -14.3, 4.4, 3.2, -13.7, 6, 3.6); for (const [yy, c] of [[5.6, "#ff2a1a"], [5.0, "#3a1410"]] as [number, string][]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), yy > 5.5 ? glow("hsSigRed", c, 2.6) : std("hsSigOff2", { color: c })); l.position.set(-14, yy, 3.62); R.add(l); } }
  for (const [x, z] of [[-9, -3.6], [-11, -3.6], [-13, -3.6]]) { box(b, HM.paint("#9aa0a8"), x - 0.5, 0, z - 0.4, x + 0.5, 1.6, z + 0.4); box(b, HM.paint("#7a8088"), x - 0.55, 1.6, z - 0.45, x + 0.55, 1.7, z + 0.45); }
  for (const x of [-20, 18]) { rod(b, MAT.black(), [x, 0.3, 4.6], [x, 1.3, 4.6], 0.04, 6); box(b, HM.paint("#e8c23a"), x - 0.25, 1.3, 4.5, x + 0.25, 1.5, 4.7); }
  for (let k = 0; k < 6; k++) for (let j = 0; j < 8 - k; j++) box(b, sm("hsTie", () => new THREE.MeshLambertMaterial({ color: "#5a4a40" })) as unknown as THREE.Material, 28 + j * 0.28, k * 0.18, 20, 28.24 + j * 0.28, 0.16 + k * 0.18, 22.6);
  for (let k = 0; k < 5; k++) box(b, MAT.rust(), -30, k * 0.16, 19 + k * 0.05, -18, 0.15 + k * 0.16, 19.15 + k * 0.05);
  for (let k = 0; k < 6; k++) R.add(drum(b, 30 + r() * 4, 0, 16 + r() * 3, ["#2a5a8a", "#c4262a", "#3a3a40"][k % 3]));
  for (let k = 0; k < 4; k++) box(b, MAT.wood(), -24 + k * 1.3, 0, 14, -23 + k * 1.3, 0.15 + (k % 2) * 0.15, 15.2);
  { box(b, HM.paint("#8a929c"), 10.0, 0, 3.4, 11.0, 1.5, 4.2); box(b, HM.paint("#6a727c"), 9.9, 1.5, 3.3, 11.1, 1.6, 4.3); box(b, HM.paint("#e8c23a"), 10.3, 1.0, 3.28, 10.7, 1.3, 3.3); /* trackside signal box */
    for (let k = 0; k < 4; k++) put(b, new THREE.BoxGeometry(0.24, 0.16, 2.6), HM.paint("#8a7468"), at(15.5 + k * 0.5, 0.08 + (k === 3 ? 0.16 : 0), -3.6 + (k % 2) * 0.2, 1.57 + k * 0.08));
    for (let k = 0; k < 5; k++) box(b, MAT.rust(), 16.0 + k * 0.12, 0.02, 3.1, 16.08 + k * 0.12, 0.1, 3.9); }
  streetLamp(R, b, 6.5, 30, Math.PI, refs.night); streetLamp(R, b, -6.5, 50, 0, refs.night);
  // ---- the story: Big Smoke's tractor on the main line (nose to -z), the gold trailer unhooked behind it on its legs
  refs.truck = truck(); refs.truck.position.set(0.2, RAIL_Y, 1.0); refs.truck.rotation.y = Math.PI; R.add(refs.truck);
  refs.trailer = trailer("GOLD"); refs.trailer.position.set(0.2, RAIL_Y + 0.0, 1.0 - TRUCK.fifthZ + 0.6); refs.trailer.rotation.y = Math.PI; R.add(refs.trailer);
  // ---- the freight train on the main line, coming from -x: loco + boxcar + tank + well + boxcars; the headlight beam
  { const t = new THREE.Group(); t.name = "hsTrain"; let x = 0; const cars: [THREE.Object3D, number][] = [[loco(), 18.0], [boxcar("#7a3a2a", 1), 16.6], [tankCar(), 15.6], [wellCar(), 19.1], [boxcar("#8a4a2e"), 16.6], [boxcar("#5a4a3a", 3), 16.6]];
    for (const [o, L] of cars) { o.position.set(x - L / 2, 0, 0); o.rotation.y = Math.PI / 2; t.add(o); x -= L; }
    TRAIN.len = -x; t.position.set(TRAIN.x0, RAIL_Y, 0); R.add(t); refs.train = t;
    const sp = new THREE.SpotLight("#fff2d0", 0, 120, 0.32, 0.5, 1.2); sp.position.set(0.5, 2.8, 0); sp.target.position.set(40, 0, 0); t.add(sp); t.add(sp.target); refs.head = sp; }
  b.build(R);
  return refs;
};
/** the train eases along (tour: far down the line), crossing lamps flash alternately ~1 Hz while it approaches, arms down */
export const poseYard = (Y: YardRefs, f: number, night: boolean, trainX = TRAIN.x0 + f * 0.25, armsDown = false) => {
  Y.train.position.x = trainX; Y.head.intensity = night ? 60 : 0; for (const o of Y.night) o.visible = night; for (const L of Y.flood) L.intensity = night ? 20 : 0;
  const ph = Math.floor(f / 15) % 2; Y.lamps.forEach((m) => { const on = (m.name === "hsXLampL") === (ph === 0); m.material = on ? glow("hsXOn", "#ff2a1a", 3.4) : std("hsXLampOff", { color: "#5a1410", roughness: 0.25 }); });
  for (const a of Y.arms) a.rotation.z = armsDown ? 0 : (a.userData.side as number) * Math.PI / 2 * 0.97; // up (open) unless the storyboard lowers them
};
