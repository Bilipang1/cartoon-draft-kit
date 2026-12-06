// bunker section 701-1001 (PLAN rows 17-21): the effects this section is about, as simple readable stand-ins (Blender finishes
// them): the burning city round the garden (`bkSkyline` blocks, the rolling `bkFireWall`, smoke columns, the flash, an orange sky
// drum), the white air ribbons `bkAirRibbon` out of the street's cellar windows and out of his hatch, his `bkCandle`, the thick
// outlined air arrows `bkAirArrow` (LABEL_STYLE flow arrows), the `bkFlowerPot` on the hatch collar and the lime fallout coat
// `bkFalloutCoat` (lawn, lid, pot, bench, trees, Chancellery roof, city roofs). posed per (code id, frame) by poseFire.
import * as THREE from "three";
import { canvas, ctx2tex } from "../rocket/wkit";
import { NOINK } from "../../engine/ink";
import { ss } from "./track";
import { punchArrow, Arrow } from "./chips";
import { HATCH, WR, STREET_Z, SHAFT } from "./layout";
import type { CityRefs } from "../rocket/city";

type V3 = [number, number, number];
const Y = SHAFT.bot;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const basic = (c: THREE.ColorRepresentation) => new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false });
const lamb = (c: THREE.ColorRepresentation, e: THREE.ColorRepresentation = "#000000") => new THREE.MeshLambertMaterial({ color: c, emissive: e, fog: false });
const nm = <T extends THREE.Object3D>(o: T, n: string) => { o.name = n; return o; };

/** the fire front (row 17): the far edge of the city (z 430) at 708, the first row past the Chancellery (z 34) at 734 */
// fix r1: the front rolls roof row by roof row from the horizon (708) to the near rows (Z1, 758), then creeps 8 m more at the lens
export const FRONT0 = 708, FRONT1 = 758; const Z1 = 50;
const zFront = (f: number) => Z1 + (430 - Z1) * (1 - clamp((f - FRONT0) / (FRONT1 - FRONT0))) ** 1.6 - 8 * ss(f, FRONT1, 773);
const burnAt = (z: number) => FRONT0 + (FRONT1 - FRONT0) * (1 - clamp((z - Z1) / (430 - Z1)) ** 0.625);
/** the river through the south city (row 17's lead-in line): its centre x at z */
const riverX = (z: number) => -8 + 0.1 * (z - 40);
/** the fallout spreading out from the hatch (row 21): reaches distance D (m) at this frame */
export const coatAt = (D: number) => 935 + 8.3 * Math.log(1 + D); // fix fallout r1: the horizon (430 m) by 985
/** fix fallout r1: night share of row 21's sky on "two weeks" (988): two full day-night cycles by 1001 */
export const night21 = (f: number) => f >= 988 ? 0.5 * (1 - Math.cos(((f - 988) * 2 * Math.PI) / 6.5)) : 0;
const COAT = "#7dff96";
const coatK = (f: number, D: number) => ss(f, coatAt(D), coatAt(D) + 6);

type Blk = { x: number; z: number; w: number; d: number; h: number; tb: number; col: boolean; south: boolean };
export type FireRefs = { g: THREE.Group; river: THREE.Group; walls: THREE.InstancedMesh; roofs: THREE.InstancedMesh; caps: THREE.InstancedMesh; blk: Blk[]; fl: THREE.InstancedMesh; core: THREE.InstancedMesh; flB: Blk[];
  front: THREE.InstancedMesh; frontCore: THREE.InstancedMesh; cols: THREE.InstancedMesh; colB: { b: Blk; i: number; big: boolean }[]; flash: THREE.Sprite; drum: THREE.Mesh; drumM: THREE.MeshBasicMaterial;
  street: THREE.Mesh[]; win18: THREE.Group; fire18: THREE.Group; f18: THREE.Mesh[]; light18: THREE.PointLight; hatchR: THREE.Mesh; ribTex: THREE.Texture; candle: THREE.Group; flame: THREE.Group; arrows: Arrow[]; pot: THREE.Group; potCap: THREE.Mesh;
  coat: THREE.Group; lawn: THREE.Mesh; lidCoat: THREE.Mesh; benchCoat: THREE.Mesh[]; treeCaps: { m: THREE.Mesh; D: number }[]; roofCoat: { m: THREE.Mesh; D: number }[]; farCol: THREE.Color[] | null;
  day21: THREE.Mesh; night21: THREE.Mesh; blkCol: [THREE.Color, THREE.Color][]; tinted: boolean };

/** row 18 (fix air r1): the south row's cellar windows (x), their wall (z), the fire wall at the street's end; the ribbon curves */
export const RIB18 = [-30.5, -38, -45.5, -53, -60.5]; export const WZ18 = STREET_Z + 8.62; const FIRE18X = -67;
// r2: each ribbon leaves its window, climbs steeply (the pull up), then runs straight into the fire wall (its end buried in the flames)
// r3: each ribbon starts IN its window (the windows stand proud of the shop fronts), climbs steeply, then runs low into the fire wall (its end buried)
const ribPts = (k: number): V3[] => { const x = RIB18[k], W = WZ18 - 0.6, T: V3 = [FIRE18X + 2, 7 + 1.8 * (k % 3), STREET_Z + 4.5 - 1.6 * k];
  return [[x, 0.7, W + 0.15], [x - 0.2, 0.95, W - 1.0], [x - 0.9, 2.6, W - 1.9], [x - 2.4, 5.4 + 0.4 * k, W - 2.4], [lerp(x - 2.4, T[0], 0.55), lerp(5.4, T[1], 0.75) + 1.2, lerp(W - 2.4, T[2], 0.55)], T, [T[0] - 6, T[1], T[2]]]; };
const RIBC = RIB18.map((_, k) => new THREE.CatmullRomCurve3(ribPts(k).map((p) => new THREE.Vector3(...p))));
/** a point u (0 the window, 1 inside the fire) along row 18's ribbon k */
export const ribAt = (k: number, u: number): V3 => { const v = RIBC[k].getPointAt(clamp(u)); return [v.x, v.y, v.z]; };
export const COL17: V3 = [14, 0, 70]; // fix r1: off the river // the smoke column the lens flies into (row 17, 760-773)
export const CANDLE: V3 = [-1.75, Y, 0.2]; // row 20: on the floor, front-left of him (the lens's side)
export const POT: V3 = [-1.17, 0.61, -0.34]; // row 21: on the shut lid's front-right corner (on its rim)
const TREES: [number, number, number][] = [[-18, -16, 9], [-12, -20.5, 10.5], [-3, -21.5, 12], [7, -21, 9], [15, -18.5, 10.5], [21, -12, 12], [-20, -7, 9], [21, -3, 10.5], [-14, -12, 12], [12, -13, 9]];

export const buildFire = (R: THREE.Object3D): FireRefs => {
  const g = nm(new THREE.Group(), "bkFireSet"); R.add(g);
  let sd = 71; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  // ---- the city blocks: south of the New Chancellery out to the horizon (row 17's wall of fire), one row north of the garden wall (row 21) ----
  const blk: Blk[] = [];
  for (let z = 36; z < 430; z += 26) for (let x = -232; x < 232; x += 26) { const first = z < 40; if (Math.abs(x - riverX(z + 9)) < 15) continue; // the river's bed
    blk.push({ x: x + (rnd() - 0.5) * 4, z: z + 9, w: 17 + 4 * rnd(), d: 17, h: first ? 9 + 5 * rnd() : 12 + 12 * rnd(), tb: 0, col: rnd() < 0.3, south: true }); }
  for (let x = -21; x < 24; x += 10.5) blk.push({ x, z: -32, w: 9.6, d: 8, h: 18 + 4 * rnd(), tb: 700, col: false, south: false });
  blk.forEach((b) => { if (b.south) b.tb = burnAt(b.z - b.d / 2); }); blk.sort((a, b) => Number(a.south) - Number(b.south)); // the north row first: row 21 (looking north) draws only it
  const winTex = ctx2tex(canvas(64, 128, (c, r) => { c.fillStyle = "#cbbca4"; c.fillRect(0, 0, 64, 128); for (let y = 6; y < 124; y += 15) for (let x = 5; x < 60; x += 15) { const lit = r() < 0.25; c.fillStyle = lit ? "#ff9a3a" : "#3a3036"; c.fillRect(x, y, 8, 9); } }, 5));
  const box1 = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const walls = nm(new THREE.InstancedMesh(box1, new THREE.MeshLambertMaterial({ map: winTex, emissive: "#3a2018", fog: false }), blk.length), "bkCityBlock");
  const roofs = nm(new THREE.InstancedMesh(box1, lamb("#ffffff", "#20100c"), blk.length), "bkCityRoof");
  const caps = nm(new THREE.InstancedMesh(box1, basic(COAT), blk.length), "bkFalloutCoat");
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), HZ = new THREE.Color("#d8784a");
  blk.forEach((b, i) => { const far = clamp((Math.hypot(b.x, b.z) - 60) / 360);
    m4.compose(new THREE.Vector3(b.x, 0, b.z), q, new THREE.Vector3(b.w, b.h, b.d)); walls.setMatrixAt(i, m4); walls.setColorAt(i, c.set(["#ffffff", "#e8dccb", "#d8d0c8", "#f0e2c8"][i % 4]).lerp(HZ, 0.7 * far));
    m4.compose(new THREE.Vector3(b.x, b.h, b.z), q, new THREE.Vector3(b.w + 0.6, 1.4, b.d + 0.6)); roofs.setMatrixAt(i, m4); roofs.setColorAt(i, c.set(["#7a4a3e", "#5e5258", "#8a5440"][i % 3]).lerp(HZ, 0.7 * far));
    m4.compose(new THREE.Vector3(b.x, b.h + 1.4, b.z), q, new THREE.Vector3(b.w + 0.7, 0.5, b.d + 0.7)); caps.setMatrixAt(i, m4); });
  const sky = nm(new THREE.Group(), "bkSkyline"); g.add(sky); sky.add(walls, roofs);
  // fix r1: the asphalt under the south city (the streets between the blocks) + the river leading the eye to the horizon (row 17 only)
  const river = nm(new THREE.Group(), "bkRiver"); sky.add(river);
  { const gr = nm(new THREE.Mesh(new THREE.PlaneGeometry(480, 410).rotateX(-Math.PI / 2), lamb("#4a4046", "#1a1014")), "bkCityGround"); gr.position.set(0, 0.03, 237); sky.add(gr); river.userData.ground = gr; // straight under bkSkyline: the bug gate reads the nearest two names
    const L = 430, w = nm(new THREE.Mesh(new THREE.PlaneGeometry(22, L).rotateX(-Math.PI / 2).rotateY(Math.atan(0.1)), basic("#3a5590")), "bkRiver"); w.position.set(riverX(40 + L / 2), 0.08, 40 + L / 2); river.add(w);
    for (const s of [-1, 1]) { const q = nm(new THREE.Mesh(new THREE.PlaneGeometry(2.5, L).rotateX(-Math.PI / 2).rotateY(Math.atan(0.1)), lamb("#b8a890", "#20140c")), "bkRiver"); q.position.set(riverX(40 + L / 2) + s * 12.2, 0.1, 40 + L / 2); river.add(q); } }
  for (const m of [walls, roofs, caps]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.frustumCulled = false; }
  // ---- the fire: two flames + a hot core on every burning roof (instances sorted by burn time: count = how many burn), the front ----
  const fireM = basic("#ff6a1a"), coreM = basic("#ffd23a");
  const flG = new THREE.LatheGeometry(([[0, 0], [0.7, 0.05], [1, 0.17], [0.92, 0.3], [0.62, 0.48], [0.32, 0.7], [0.1, 0.9], [0, 1]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r, y)), 9); // a flame tongue (teardrop)
  const chanc: Blk[] = [-18, -9, 0, 9, 18].map((x) => ({ x, z: 27, w: 7, d: 5, h: 13, tb: 744 + Math.abs(x) * 0.25, col: false, south: true })); // the New Chancellery's roof catches last (744-750)
  const flB = [...blk, ...chanc].sort((a, b) => a.tb - b.tb);
  const fire = nm(new THREE.Group(), "bkFireWall"); g.add(fire);
  const fl = nm(new THREE.InstancedMesh(flG, fireM, flB.length * 3), "bkFireWall"), core = nm(new THREE.InstancedMesh(flG, coreM, flB.length * 3), "bkFireWall");
  const NF = 132, front = nm(new THREE.InstancedMesh(flG, fireM, NF), "bkFireWall"), frontCore = nm(new THREE.InstancedMesh(flG, coreM, NF), "bkFireWall");
  fire.add(fl, core, front, frontCore); for (const m of [fl, core, front, frontCore]) m.frustumCulled = false;
  // ---- smoke columns over a third of the burning blocks + the big one the lens flies into ----
  const colB: { b: Blk; i: number; big: boolean }[] = []; blk.filter((b) => b.col && b.south).forEach((b) => { for (let i = 0; i < 6; i++) colB.push({ b, i, big: false }); });
  const bigB: Blk = { x: COL17[0], z: COL17[2], w: 20, d: 20, h: 14, tb: burnAt(COL17[2] - 8), col: true, south: true }; for (let i = 0; i < 9; i++) colB.push({ b: bigB, i, big: true });
  const cols = nm(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lamb("#3a3034", "#2a1410"), colB.length), "bkFireCol"); cols.frustumCulled = false; g.add(cols);
  // ---- the flash on the horizon (704), the orange sky drum round the garden (sky on fire; day / night for row 21) ----
  const fT = ctx2tex(canvas(128, 128, (cx) => { const gr = cx.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,252,230,1)"); gr.addColorStop(0.35, "rgba(255,226,140,0.95)"); gr.addColorStop(0.7, "rgba(255,160,60,0.5)"); gr.addColorStop(1, "rgba(255,120,40,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128); }));
  const flash = nm(new THREE.Sprite(new THREE.SpriteMaterial({ map: fT, transparent: true, depthWrite: false, fog: false, toneMapped: false })), "bkFlashGlow"); flash.position.set(0, 25, 470); flash.layers.set(NOINK); g.add(flash);
  const dT = ctx2tex(canvas(8, 512, (cx) => { const gr = cx.createLinearGradient(0, 512, 0, 0); gr.addColorStop(0, "#ffb050"); gr.addColorStop(0.06, "#ff9440"); gr.addColorStop(0.14, "#e0602e"); gr.addColorStop(0.3, "#8a3a2c"); gr.addColorStop(0.6, "#3e2628"); gr.addColorStop(1, "#24181c"); cx.fillStyle = gr; cx.fillRect(0, 0, 8, 512); }));
  const drumM = new THREE.MeshBasicMaterial({ map: dT, side: THREE.BackSide, fog: false, toneMapped: false });
  const drum = nm(new THREE.Mesh(new THREE.CylinderGeometry(650, 650, 900, 48, 1, true).translate(0, 400, 0), drumM), "bkFireDrumSky"); drum.layers.set(NOINK); drum.renderOrder = -10; drum.frustumCulled = false; g.add(drum);
  // ---- the air ribbons: thick white tubes with grey chevrons that scroll (the pull), grown on "sucks" (774) ----
  const ribTex = ctx2tex(canvas(256, 32, (cx) => { cx.fillStyle = "#ffffff"; cx.fillRect(0, 0, 256, 32); cx.fillStyle = "#c8d4e0"; for (let x = 0; x < 256; x += 64) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 26, 16); cx.lineTo(x, 32); cx.lineTo(x + 14, 32); cx.lineTo(x + 40, 16); cx.lineTo(x + 14, 0); cx.closePath(); cx.fill(); } }));
  ribTex.wrapS = ribTex.wrapT = THREE.RepeatWrapping; ribTex.repeat.set(7, 1);
  const ribM = new THREE.MeshBasicMaterial({ map: ribTex, fog: false, toneMapped: false });
  const tube = (pts: V3[], r: number) => { const m = nm(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 64, r, 10, false), ribM), "bkAirRibbon"); m.visible = false; m.frustumCulled = false; g.add(m); return m; };
  // fix air r1 (774-805): a ribbon out of EVERY cellar window of the south row, bending up the street into the fire wall at its end
  const street: THREE.Mesh[] = RIB18.map((_, k) => tube(ribPts(k), 0.34));
  // the cellar windows (row 18): a big light stone frame round a dark opening with bars, over set.ts's small ones
  const win18 = nm(new THREE.Group(), "bkCellarWindow"); win18.visible = false; g.add(win18);
  { const wt = ctx2tex(canvas(128, 72, (cx) => { cx.fillStyle = "#efe2c4"; cx.fillRect(0, 0, 128, 72); cx.fillStyle = "#140e12"; cx.fillRect(16, 14, 96, 46); cx.fillStyle = "#8a8a92"; for (let x = 36; x < 112; x += 22) cx.fillRect(x, 14, 6, 46); cx.strokeStyle = "#241726"; cx.lineWidth = 4; cx.strokeRect(2, 2, 124, 68); cx.strokeRect(16, 14, 96, 46); }));
    const wm = new THREE.MeshLambertMaterial({ map: wt, emissive: "#3a2010" });
    // r3: proud of the shop fronts (0.6 m out, a light-well frame), turned 60 % toward row 18's lens so each reads as a window
    for (const x of RIB18) { const m = nm(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), wm), "bkCellarWindow"); m.position.set(x, 0.72, WZ18 - 0.6); m.rotation.y = Math.PI + 0.6 * (Math.atan2(-17 - x, -3.4) - Math.PI); win18.add(m); } }
  // the fire wall at the street's end (row 18): the ribbons run into it
  const fire18 = nm(new THREE.Group(), "bkFireWall"); fire18.visible = false; g.add(fire18);
  const f18: THREE.Mesh[] = []; for (let i = 0; i < 39; i++) { const core = i >= 13 && i < 26, back = i >= 26, j = i % 13, m = nm(new THREE.Mesh(flG, core ? coreM : fireM), "bkFireWall"); m.position.set(FIRE18X + (core ? 2.5 : back ? -5 : 0) + 1.5 * Math.sin(j * 2.3), 0, STREET_Z - 10 + j * 1.7 + (back ? 0.85 : 0)); /* r3: a back row closes the gaps */ fire18.add(m); f18.push(m); }
  const light18 = new THREE.PointLight("#ff8a30", 0, 110, 1); light18.position.set(FIRE18X + 8, 9, STREET_Z + 2); fire18.add(light18);
  const hatchR = tube([[HATCH.x, -0.6, HATCH.z - 0.1], [HATCH.x, 0.6, HATCH.z - 0.15], [HATCH.x + 0.2, 2.6, HATCH.z - 0.9], [HATCH.x + 1.2, 5.4, HATCH.z - 3.2], [HATCH.x + 3.4, 9.5, HATCH.z - 6.8], [HATCH.x + 6.5, 15, HATCH.z - 11]], 0.3);
  // ---- row 20: the candle on the floor (saucer, stub, the flame on its wick: bends to the doorway, dies) ----
  const candle = nm(new THREE.Group(), "bkCandle"); candle.position.set(...CANDLE); candle.scale.setScalar(1.2); g.add(candle);
  { const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = nm(new THREE.Mesh(geo, m), "bkCandle"); candle.add(o); return o; };
    add(new THREE.CylinderGeometry(0.1, 0.11, 0.025, 16).translate(0, 0.012, 0), lamb("#8a8e94")); add(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 14).translate(0, 0.145, 0), lamb("#f4ecd8", "#3a3428"));
    add(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 4).translate(0, 0.28, 0), basic("#241726")); }
  const flame = nm(new THREE.Group(), "bkCandle"); flame.position.set(0, 0.29, 0); candle.add(flame);
  { const o = nm(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8).scale(1, 2.2, 1).translate(0, 0.07, 0), basic("#ffb238")), "bkCandleFlame"); flame.add(o);
    const i = nm(new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6).scale(1, 2, 1).translate(0, 0.05, 0.012), basic("#fff2a0")), "bkCandleFlame"); flame.add(i); }
  // ---- row 20: thick outlined white air arrows (LABEL_STYLE flow arrows) ----
  const arrows: Arrow[] = []; for (let i = 0; i < 4; i++) { const a = punchArrow(0.085, 0.02, "bkAirArrow", false); a.set(0.5); g.add(a.g); arrows.push(a); }
  // ---- row 21: the flower pot on the collar (terracotta, soil, red geraniums), its lime cap ----
  const pot = nm(new THREE.Group(), "bkFlowerPot"); pot.position.set(...POT); g.add(pot);
  { const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = nm(new THREE.Mesh(geo, m), "bkFlowerPot"); pot.add(o); return o; };
    add(new THREE.CylinderGeometry(0.13, 0.095, 0.2, 18).translate(0, 0.1, 0), lamb("#c0663a", "#2a120a")); add(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 18).translate(0, 0.2, 0), lamb("#b05a32", "#2a120a"));
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.01, 16).translate(0, 0.205, 0), lamb("#4a3020"));
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; add(new THREE.SphereGeometry(0.06, 8, 6).scale(1.5, 0.5, 1).translate(0.09 * Math.cos(a), 0.24, 0.09 * Math.sin(a)), lamb("#3e7a2e", "#0a1a08")); }
    for (const [x, y, z] of [[0, 0.36, 0], [0.06, 0.32, 0.05], [-0.06, 0.31, -0.03], [0.02, 0.3, -0.07]] as V3[]) { add(new THREE.CylinderGeometry(0.006, 0.006, y - 0.2, 4).translate(x, (y + 0.2) / 2, z), lamb("#3a6a2a")); add(new THREE.SphereGeometry(0.045, 10, 8).translate(x, y, z), lamb("#e2343a", "#3a0808")); } }
  const coatM = new THREE.MeshLambertMaterial({ color: COAT, emissive: "#1e8a34", fog: false, map: ctx2tex(canvas(128, 128, (cx, r) => { cx.fillStyle = "#ffffff"; cx.fillRect(0, 0, 128, 128); for (let i = 0; i < 380; i++) { cx.fillStyle = r() < 0.5 ? "#e0ffe8" : "#9ad8a8"; const s = 1 + r() * 3; cx.fillRect(r() * 128, r() * 128, s, s); } }, 9)) });
  const coat = nm(new THREE.Group(), "bkFalloutCoat"); g.add(coat);
  const cm = (geo: THREE.BufferGeometry, mat: THREE.Material = coatM) => { const o = nm(new THREE.Mesh(geo, mat), "bkFalloutCoat"); o.receiveShadow = true; coat.add(o); return o; };
  const potCap = cm(new THREE.SphereGeometry(0.17, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1)); potCap.position.set(POT[0], POT[1] + 0.27, POT[2]);
  // the lawn blanket: a disc spreading out from the hatch, ragged edge (alpha-tested: an opaque cut-out)
  const lawnTex = ctx2tex(canvas(512, 512, (cx, r) => { cx.clearRect(0, 0, 512, 512); cx.fillStyle = "#86ff9c"; cx.beginPath(); for (let k = 0; k <= 64; k++) { const a = (k / 64) * Math.PI * 2, rr = 236 + 18 * Math.sin(a * 7) + 10 * Math.sin(a * 13 + 1); cx.lineTo(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr); } cx.fill();
    for (let i = 0; i < 4000; i++) { const a = r() * 6.283, d = 230 * Math.sqrt(r()); cx.fillStyle = r() < 0.5 ? "#e0ffe8" : "#4ed070"; const s = 1 + r() * 2.5; cx.fillRect(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, s, s); } }, 13));
  const lawn = cm(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: lawnTex, alphaTest: 0.5, emissive: "#1e8a34", fog: false })); lawn.position.set(HATCH.x, 0.035, HATCH.z);
  const lidCoat = cm(new THREE.BoxGeometry(1.06, 0.04, 1.06).translate(0, 0.02, 0)); lidCoat.position.set(HATCH.x, HATCH.h + 0.115, HATCH.z - 0.05);
  const benchCoat = [cm(new THREE.BoxGeometry(1.22, 0.04, 0.42).translate(0, 0.02, 0)), cm(new THREE.BoxGeometry(1.22, 0.04, 0.07).translate(0, 0.02, 0))];
  benchCoat[0].position.set(-0.6, 0.47, 0.54); benchCoat[1].position.set(-0.6, 0.9, 0.725);
  const treeCaps = TREES.map(([x, z, h]) => { const m = cm(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(3.2, 1.3, 3.2)); m.position.set(x, h * 0.78, z); return { m, D: Math.hypot(x - HATCH.x, z - HATCH.z) }; });
  // the Chancellery (war room) roof slabs + the old skyline's gable roofs (yard.ts numbers)
  const roofCoat: { m: THREE.Mesh; D: number }[] = [];
  for (const [rx, zc] of [[0.5, WR.z1 - 2.2], [-0.5, WR.z0 + 2.2]] as [number, number][]) { const m = cm(new THREE.BoxGeometry(WR.x1 - WR.x0 + 0.5, 0.12, 6.1).rotateX(rx)); m.position.set((WR.x0 + WR.x1) / 2, 10.22, zc); roofCoat.push({ m, D: Math.hypot((WR.x0 + WR.x1) / 2 - HATCH.x, zc - HATCH.z) }); }
  { let x = -60, k = 0; while (x < 60) { const w = 12 + (k % 3) * 4, h = 10 + ((k * 7) % 4) * 2, z0 = -40 - (k % 2) * 4, d = 12;
      for (const [rx, dz] of [[0.6, 0.25], [-0.6, 0.75]]) { const m = cm(new THREE.BoxGeometry(w - 0.1, 0.12, d * 0.64).rotateX(rx)); m.position.set(x + w / 2 - 0.2, h + 1.77, z0 - d * dz); roofCoat.push({ m, D: Math.hypot(x + w / 2, z0 - d / 2) }); }
      x += w; k++; } }
  // fix fallout r1: the New Chancellery (yard.ts: x -24..26, z 24..30, 13 m) under the coat: its roof + a glowing film on its garden front
  { const m = cm(new THREE.BoxGeometry(51, 0.3, 6.8).translate(0, 0.15, 0)); m.position.set(1, 13, 27); roofCoat.push({ m, D: 25 });
    const fm = cm(new THREE.BoxGeometry(51.4, 13.2, 0.1).translate(0, 6.6, 0), new THREE.MeshBasicMaterial({ color: COAT, transparent: true, opacity: 0.62, depthWrite: false, fog: false, toneMapped: false })); fm.position.set(1, 0, 23.0); roofCoat.push({ m: fm, D: 23 });
    // the war room (WR) block's east + north faces (seen from the crane) under the same film
    const we = cm(new THREE.BoxGeometry(0.1, 10.4, WR.z1 - WR.z0 + 0.3).translate(0, 5.2, 0), fm.material as THREE.Material); we.position.set(WR.x1 + 0.12, 0, (WR.z0 + WR.z1) / 2); roofCoat.push({ m: we, D: 4 });
    const wn = cm(new THREE.BoxGeometry(WR.x1 - WR.x0 + 0.3, 10.4, 0.1).translate(0, 5.2, 0), fm.material as THREE.Material); wn.position.set((WR.x0 + WR.x1) / 2, 0, WR.z0 - 0.12); roofCoat.push({ m: wn, D: 8 }); }
  coat.visible = false;
  // fix fallout r1: row 21's own sky (looking south): a pale day drum fading over a starry night drum with a green horizon glow
  const dayT = ctx2tex(canvas(8, 512, (cx) => { const gr = cx.createLinearGradient(0, 512, 0, 0); gr.addColorStop(0, "#e4f4d8"); gr.addColorStop(0.08, "#c8e8e0"); gr.addColorStop(0.3, "#8cc4ee"); gr.addColorStop(1, "#4a8ad8"); cx.fillStyle = gr; cx.fillRect(0, 0, 8, 512); }));
  const nightT = ctx2tex(canvas(1024, 512, (cx, r) => { const gr = cx.createLinearGradient(0, 512, 0, 0); gr.addColorStop(0, "#4cff7a"); gr.addColorStop(0.07, "#1a6a52"); gr.addColorStop(0.2, "#0c1c46"); gr.addColorStop(1, "#060a22"); cx.fillStyle = gr; cx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 700; i++) { const y = r() * 440, s = r() < 0.15 ? 3 : 2; cx.fillStyle = r() < 0.7 ? "#ffffff" : "#cfe0ff"; cx.fillRect(r() * 1024, y, s, s); } }, 21));
  const sky21 = (t: THREE.Texture, rad: number, tr: boolean) => { const m = nm(new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 900, 48, 1, true).translate(0, 400, 0), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, toneMapped: false, transparent: tr, depthWrite: !tr })), "bkFalloutSky");
    m.layers.set(NOINK); m.renderOrder = tr ? -9 : -10; m.frustumCulled = false; m.visible = false; g.add(m); return m; };
  const night21 = sky21(nightT, 620, false), day21 = sky21(dayT, 610, true);
  const blkCol: [THREE.Color, THREE.Color][] = blk.map((_, i) => { const a = new THREE.Color(), b = new THREE.Color(); walls.getColorAt(i, a); roofs.getColorAt(i, b); return [a, b]; });
  return { g, river, walls, roofs, caps, blk, fl, core, flB, front, frontCore, cols, colB, flash, drum, drumM, street, win18, fire18, f18, light18, hatchR, ribTex, candle, flame, arrows, pot, potCap, coat, lawn, lidCoat, benchCoat, treeCaps, roofCoat, farCol: null, day21, night21, blkCol, tinted: false };
};

const GLOW_N = new THREE.Color("#58ff70"), WALL_G = new THREE.Color("#b4ffb4"), WALL_E = new THREE.Color("#2e9a44");
const coatMat = (F: FireRefs) => F.lidCoat.material as THREE.MeshLambertMaterial;
const DRUM_DAY = new THREE.Color("#b8c4d0"), DRUM_FIRE = new THREE.Color("#ffffff"), DRUM_NIGHT = new THREE.Color("#2a3266"), DRUM_FALL = new THREE.Color("#d8c8a8");
const qL = new THREE.Quaternion(), eL = new THREE.Euler();
const m4 = new THREE.Matrix4(), qI = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), sc = new THREE.Vector3(), cc = new THREE.Color();

/** id = the code id (story oldId): 117 the fire city, 118 the street, 119 the hatch + the dive, 120 his room, 121 the fallout */
export const poseFire = (F: FireRefs, id: number, f0: number, cam: THREE.PerspectiveCamera, city: CityRefs) => {
  // section 1002-1419: row 23 (code 123) climbs out of the hatch into row 21's end state (the fallout coat over the garden, looking
  // north); the north blocks still burning, the flames shrinking to embers + smoke on "burns out" (1066-1088)
  const r23 = id === 123, f = r23 ? 1001 : f0, out23 = r23 ? 1 - 0.88 * ss(f0, 1066, 1088) : 1; if (r23) id = 121;
  const cityOn = id === 117 || id === 119 || id === 121 || id === 118;
  F.g.visible = true; F.river.visible = (F.river.userData.ground as THREE.Mesh).visible = id === 117;
  F.walls.visible = F.roofs.visible = id === 117 || id === 119 || id === 121; F.walls.count = F.roofs.count = id === 121 && r23 ? F.blk.filter((b) => !b.south).length : F.blk.length; F.drum.visible = cityOn && !(id === 121 && !r23); F.cols.visible = id === 117 || (id === 121 && r23) || id === 119; // fix fallout r1: row 21 looks south over the whole city, no smoke
  // ---- the fire on the blocks ----
  const smolder = r23 ? 0.85 * out23 : id === 121 ? 0.45 : 1;
  { let n = 0; if (id === 117 || id === 119 || id === 121) for (const b of F.flB) { const k = id === 117 ? ss(f, b.tb, b.tb + 6) : b.south || id === 121 ? 1 : 1; if (id === 117 && f < b.tb) break; if (!b.south && id === 117) continue;
      if (b.z === 27 && id !== 117) continue; // the Chancellery's own roof only burns in row 17
      if (id === 121 && (b.south || !r23)) continue; // row 23 looks north (the north row smoulders); fix fallout r1: row 21 looks south over the dead city, no flames
      for (let j = 0; j < 3; j++) { const wob = 1 + 0.16 * Math.sin(f * 0.55 + b.x * 0.7 + j * 2.1) + 0.08 * Math.sin(f * 1.3 + b.z + j), H = Math.max(0.3, (0.7 * b.h + 8) * k * wob * smolder * [1, 0.72, 0.58][j]), r = [0.22, 0.18, 0.16][j] * b.w * (0.55 + 0.45 * k);
        const x = b.x + [-0.05, 0.28, -0.3][j] * b.w, z = b.z + [0.1, -0.2, -0.15][j] * b.d;
        // a lean that sways, the yellow core pushed out of the tongue toward the lens (it shows in front of the orange)
        const t = (cam.position.x - x), u = (cam.position.z - z), L = Math.hypot(t, u) || 1; qL.setFromEuler(eL.set(0.12 * Math.sin(f * 0.21 + b.x + j), 0, 0.14 * Math.sin(f * 0.17 + b.z * 0.7 + j)));
        m4.compose(v1.set(x, b.h + 1.2, z), qL, sc.set(r, H, r)); F.fl.setMatrixAt(n, m4); m4.compose(v1.set(x + (t / L) * r * 0.55, b.h + 1.2, z + (u / L) * r * 0.55), qL, sc.set(r * 0.55, H * 0.5, r * 0.55)); F.core.setMatrixAt(n, m4); n++; } }
    F.fl.count = F.core.count = n; F.fl.visible = F.core.visible = n > 0; F.fl.instanceMatrix.needsUpdate = F.core.instanceMatrix.needsUpdate = true; }
  // ---- the rolling front (708-742): one long wall of tall flames racing from the horizon to the first row ----
  // fix r1: two staggered rows of tall overlapping flames across the whole width, growing as they near the lens (live to the cut)
  { const on = id === 117 && f >= FRONT0, zf = zFront(f), near = 0.55 + 0.95 * clamp(1 - (zf - Z1) / (430 - Z1)); F.front.visible = F.frontCore.visible = on;
    if (on) { for (let i = 0; i < 132; i++) { const b = i & 1, x = -232 + (i >> 1) * 7 + b * 3.5, H = (34 + 10 * Math.sin(x * 0.31 + f * 0.45) + 6 * Math.sin(i * 2.7)) * near * (b ? 0.78 : 1), r = 6.5, z = zf + 4 * Math.sin(i * 1.7) + b * 9;
        m4.compose(v1.set(x, 0, z), qI, sc.set(r, H, r)); F.front.setMatrixAt(i, m4); m4.compose(v1.set(x, 0, z - 0.6 * r), qI, sc.set(r * 0.55, H * 0.55, r * 0.55)); F.frontCore.setMatrixAt(i, m4); }
      F.front.instanceMatrix.needsUpdate = F.frontCore.instanceMatrix.needsUpdate = true; } }
  // ---- smoke columns: puffs climbing out of the burnt blocks ----
  if (F.cols.visible) { let n = 0; for (const { b, i, big } of F.colB) { const age = id === 117 ? f - b.tb - 3 : 60; if (age <= 0) continue; const grow = clamp(age / 30), dr = ((f * 0.35 + i * 7) % 9);
      const r = big ? 9 + 1.4 * i : 5 + 1.5 * i, y = b.h + 8 + (big ? 11 : 8) * i * grow + dr * 0.4; if (i > grow * (big ? 9 : 6)) continue;
      m4.compose(v1.set(b.x + 1.5 * Math.sin(i * 1.9 + f * 0.02), y, b.z + 1.2 * Math.cos(i * 2.3)), qI, sc.setScalar(r * (0.6 + 0.4 * grow))); F.cols.setMatrixAt(n++, m4); }
    F.cols.count = n; F.cols.instanceMatrix.needsUpdate = true; }
  // ---- the flash + the sky drum ----
  { const fk = id === 117 ? ss(f, 702, 704) * (1 - ss(f, 708, 724)) : 0; F.flash.visible = fk > 0.01; F.flash.scale.set(900 * (0.5 + 0.5 * fk), 600 * (0.5 + 0.5 * fk), 1); (F.flash.material as THREE.SpriteMaterial).opacity = fk;
    const night = id === 121 && !r23 ? night21(f) : 0; F.day21.visible = F.night21.visible = id === 121 && !r23; (F.day21.material as THREE.MeshBasicMaterial).opacity = 1 - night;
    if (id === 117) F.drumM.color.copy(DRUM_DAY).lerp(DRUM_FIRE, ss(f, 704, 730)); else if (id === 121) F.drumM.color.copy(DRUM_FALL).lerp(DRUM_NIGHT, night); else F.drumM.color.copy(DRUM_FIRE); }
  // ---- the air ribbons ----
  F.ribTex.offset.x = -f * 0.09;
  F.street.forEach((m, k) => { const g = ss(f, 775 + 1.1 * k, 785 + 1.1 * k); m.visible = id === 118 && g > 0.01; if (m.visible) { const n = m.geometry.index!.count, ring = 10 * 6; m.geometry.setDrawRange(0, Math.max(ring, Math.floor((n * g) / ring) * ring)); } });
  F.win18.visible = F.fire18.visible = id === 118; F.light18.intensity = id === 118 ? 3.2 : 0;
  if (id === 118) F.f18.forEach((m, i) => { const j = i % 13, core = i >= 13 && i < 26, H = (core ? 15 : 26) + (core ? 4 : 8) * Math.sin(f * 0.5 + j * 1.9) + 5 * Math.sin(j * 3.1), r = core ? 2.2 : 4.0; m.scale.set(r, H, r); m.rotation.z = 0.08 * Math.sin(f * 0.3 + j); });
  // fix air r1: the hatch ribbon pours up, then its tail leaves the hole (814-819) before the lens dives in
  { const m = F.hatchR; const n = m.geometry.index!.count, ring = 60, s0 = Math.floor((n * ss(f, 813, 819)) / ring) * ring; m.visible = id === 119 && s0 < n - ring; m.geometry.setDrawRange(s0, Math.max(ring, Math.floor((n * ss(f, 798, 808)) / ring) * ring) - s0); }
  // ---- row 20: the candle (bends toward the doorway as the air goes, dies 828-840), the air arrows ----
  F.candle.visible = id === 120; if (id === 120) { const life = 1 - ss(f, 833, 841) /* fix air r1: alive + bent while the lens lands on it */, bend = ss(f, 824, 832); F.flame.visible = life > 0.03;
    F.flame.rotation.set(0, 0, -1.15 * bend + 0.12 * Math.sin(f * 1.7) * bend); F.flame.scale.set(life * (1 - 0.3 * bend), life * (1 + 0.6 * bend) * (1 + 0.15 * Math.sin(f * 2.3)), life); }
  F.arrows.forEach((a, i) => { a.g.visible = false; if (id !== 120) return;
    const yy = Y + 0.8 + 0.27 * i, zz = -1.35 + 0.15 * (i % 4); let x: number, dx: number, k = 1;
    if (f < 869) { const u = ((f - 821) * 0.06 + i / 4) % 1; x = lerp(-2.3, 1.5, u); dx = 1; k = clamp(u * 8) * (x > 0.9 ? clamp((1.5 - x) / 0.6) : 1); if (f >= 866) k *= 1 - ss(f, 866, 869); k *= ss(f, 831, 836); }
    else { const ph = (f - 898) / 26 + 0.1 * (i % 3) - 0.1, tri = Math.abs((((ph % 2) + 2) % 2) - 1), d = (((Math.floor(ph) % 2) + 2) % 2) ? 1 : -1; x = 0.25 - 2.3 * (1 - tri); dx = d; k = ss(f, 872, 878) * (f >= 896 && f < 904 ? 1 + 0.25 * Math.sin(((f - 896) / 8) * Math.PI) : 1); }
    if (k < 0.02) return; a.g.visible = true; a.g.position.set(x, yy, zz); a.g.quaternion.copy(cam.quaternion);
    v1.set(x, yy, zz).project(cam); v2.set(x + 0.2 * dx, yy, zz).project(cam); const ang = Math.atan2(v2.y - v1.y, (v2.x - v1.x) * cam.aspect);
    a.g.rotateZ(ang + Math.PI / 2); a.g.scale.setScalar(k); });
  // ---- row 21: the pot + the fallout coat spreading out from the hatch ----
  F.pot.visible = id === 121 && !(r23 && cam.position.y < 1.0); F.coat.visible = id === 121; F.caps.visible = id === 121;
  if (id === 121) { const kl = ss(f, 913, 934); F.lidCoat.visible = kl > 0.02; F.lidCoat.scale.set(0.3 + 0.7 * kl, kl, 0.3 + 0.7 * kl);
    F.potCap.visible = kl > 0.02; F.potCap.scale.setScalar(0.3 + 0.7 * kl);
    const D = Math.max(0, Math.exp((f - 935) / 8.3) - 1); F.lawn.visible = f >= 935 && !(r23 && cam.position.y < 0.7); F.lidCoat.visible = F.lidCoat.visible && !(r23 && cam.position.y < 0.7); F.lawn.scale.setScalar(Math.min(r23 ? 70 : 450, Math.max(0.6, D))); F.lawn.position.y = 0.035 + Math.min(0.25, 0.0006 * D); // fix fallout r1: out over the whole south city (lifted off the far ground's depth)
    const nt = r23 ? 0 : night21(f); ((F.caps.material as THREE.MeshBasicMaterial).color.set(COAT).multiplyScalar(1 + 0.5 * nt)); (F.lawn.material as THREE.MeshLambertMaterial).emissive.set("#1e8a34").lerp(GLOW_N, nt); coatMat(F).emissive.set("#1e8a34").lerp(GLOW_N, nt);
    F.benchCoat.forEach((m) => { const k = coatK(f, 1.4); m.visible = k > 0.02; m.scale.set(1, k, 1); });
    for (const t of [...F.treeCaps, ...F.roofCoat]) { const k = coatK(f, t.D); t.m.visible = k > 0.02; t.m.scale.y = Math.max(0.02, k); }
    // only the coated roofs are instances (a zero-height instance has no inverse: it would block every ray test)
    let n = 0; for (const b of F.blk) { if (b.south && r23) continue; const k = coatK(f, Math.hypot(b.x - HATCH.x, b.z - HATCH.z)); if (k < 0.02) continue; m4.compose(v1.set(b.x, b.h + 1.4, b.z), qI, sc.set(b.w + 0.7, 0.5 * k, b.d + 0.7)); F.caps.setMatrixAt(n++, m4); }
    F.caps.count = n; F.caps.visible = n > 0; F.caps.instanceMatrix.needsUpdate = true; }
  // fix fallout r1: row 21's city walls + roofs turn green as the coat reaches them (their own colours back everywhere else)
  if (id === 121 && !r23) { F.blk.forEach((b, i) => { const k = coatK(f, Math.hypot(b.x - HATCH.x, b.z - HATCH.z)); F.walls.setColorAt(i, cc.copy(F.blkCol[i][0]).lerp(WALL_G, 0.85 * k)); F.roofs.setColorAt(i, cc.copy(F.blkCol[i][1]).lerp(WALL_G, k)); });
    F.walls.instanceColor!.needsUpdate = F.roofs.instanceColor!.needsUpdate = true; F.tinted = true; (F.walls.material as THREE.MeshLambertMaterial).emissive.set("#3a2018").lerp(WALL_E, ss(f, 950, 985)); }
  else if (F.tinted) { F.blk.forEach((_, i) => { F.walls.setColorAt(i, F.blkCol[i][0]); F.roofs.setColorAt(i, F.blkCol[i][1]); }); F.walls.instanceColor!.needsUpdate = F.roofs.instanceColor!.needsUpdate = true; F.tinted = false; (F.walls.material as THREE.MeshLambertMaterial).emissive.set("#3a2018"); }
  // the rocket city's far roofs (the horizon) take the coat in row 21, their own colours back everywhere else
  const far = city.far; if (far && far.roofs.instanceColor) { const C = far.roofs.instanceColor;
    if (!F.farCol) { F.farCol = []; for (let i = 0; i < far.roofs.count; i++) { const x = new THREE.Color(); far.roofs.getColorAt(i, x); F.farCol.push(x); } }
    if (id === 121) { for (let i = 0; i < far.roofs.count; i++) { far.roofs.getMatrixAt(i, m4); v1.setFromMatrixPosition(m4); const k = coatK(f, Math.hypot(v1.x - HATCH.x, v1.z - HATCH.z)); far.roofs.setColorAt(i, cc.copy(F.farCol[i]).lerp(new THREE.Color("#a8f050"), k)); } C.needsUpdate = true; F.g.userData.dirty = true; }
    else if (F.g.userData.dirty) { F.farCol.forEach((x, i) => far.roofs.setColorAt(i, x)); C.needsUpdate = true; F.g.userData.dirty = false; } }
};
