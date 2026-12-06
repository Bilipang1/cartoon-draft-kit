// bunker v3 places (PLAN v3 World changes 1 + 2): the war room on the Chancellery's garden side and the US bomb assembly lab.
// War room (our own design from the user's ref idea, never copied): dark wood panels, cream plaster above, slatted blinds, a
// big wall map of Europe whose red Allied arrows crawl toward Berlin and take a bomb icon, a green hanging lamp, a long table
// with a miniature Berlin (tiny Chancellery + garden), chairs, glass garden doors onto the lawn. Real scale.
// Lab (Los Alamos 1945): the plain bomb on a wheeled cradle (`ph_cradle`), a workbench with tools, a hoist chain, a chalkboard of
// scribbles (no readable words), a back door. Everything posed per frame by set.ts.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { pbr, paintM, std, glow, put, box as box0, rod, wuv, canvas, ctx2tex, sm, MAT, stuccoTex, flat } from "../rocket/wkit";
import { WR, TABLE, MAP, DOORS, LB, lab, BOMB_CRADLE, LABDOOR, CHAIR_H, BOARD, CHAIN_B } from "./layout";
import { fatMan, fatManHero, b29, hookCloud } from "./sky";
import { BOMB_S } from "./story";
import { buildCity, CityRefs } from "../rocket/city";
import { NOINK } from "../../engine/ink";

type V3 = [number, number, number];
const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
  box0(b, m, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
const named = (o: THREE.Object3D, n: string) => { o.name = n; o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.name = n; c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(wuv(g), m); o.castShadow = o.receiveShadow = true; return o; };

const panelM = () => pbr("bkPanel", "ph_dark_wood", 1.2, "#b08a6a"), plasterM = () => pbr("bkPlaster", "ph_plastered_wall_04", 2.4, "#efe4cc"), parquetM = () => pbr("bkParquet", "ph_brown_planks_05", 1.4, "#c89a6a");
const stuccoM = () => paintM("bkWRStucco", stuccoTex("#d6cbb4", "bkWR").t, 3, "#ffffff", stuccoTex("#d6cbb4", "bkWR").n, 0.8);
const stoneM = () => pbr("bkStone", "rock_face", 1.6, "#c8c2b6");

/** the wall map (r3b): Europe in flat colour, lon -12..44, lat 39.4..62 (Berlin lands at 0.455, 0.42 = the arrows' + icon's spot):
 *  coastlines (Iberia, France, the Low Countries, Denmark, the Baltic, Italy, the Balkans), Britain, Ireland, Scandinavia, the
 *  Black Sea; Germany filled + outlined bold; Berlin a red star (no labels) */
const mapTex = () => ctx2tex(canvas(1600, 700, (g, r) => {
  const W = 1600, H = 700, X = (lon: number) => ((lon + 12) / 56) * W, Y = (lat: number) => ((62 - lat) / 22.6) * H;
  const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, "#8fbcd4"); sea.addColorStop(1, "#7aaec8"); g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; for (let lo = -10; lo <= 40; lo += 10) { g.beginPath(); g.moveTo(X(lo), 0); g.lineTo(X(lo), H); g.stroke(); } for (let la = 40; la <= 60; la += 5) { g.beginPath(); g.moveTo(0, Y(la)); g.lineTo(W, Y(la)); g.stroke(); }
  const poly = (pts: [number, number][], fill: string, stroke = "#5a4632", lw = 3) => { g.beginPath(); pts.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); };
  const LAND = "#e9dcb4";
  poly([[-9, 43.6], [-1.6, 43.4], [-1.2, 46], [-2.5, 47.3], [-4.6, 48.4], [-1.6, 48.7], [-1.4, 49.7], [1.5, 50.9], [3.2, 51.4], [4.5, 52.6], [5, 53.4], [7, 53.6], [8.6, 53.9], [8.6, 55.0], [8.1, 56.9], [10.5, 57.7], [10.6, 56.2], [10, 55.4], [12.3, 54.4], [14.2, 54.0], [16.5, 54.6], [18.6, 54.5], [19.8, 54.5], [21.2, 55.3], [21, 56.9], [23.7, 57.3], [24.3, 58.6], [23.5, 59.2], [28, 59.5], [30.2, 59.9], [29, 60.6], [33, 62], [44, 62], [44, 39.4],
    [26.6, 39.4], [26.2, 40.9], [22.8, 40.5], [22.6, 39.4], [20.2, 39.4], [19.4, 41.9], [16.5, 43.4], [14.5, 45.2], [13.7, 45.6], [12.3, 45.4], [12.4, 44.2], [13.6, 43.5], [15.9, 41.9], [18.5, 40.2], [17.1, 39.4], [15.7, 39.4], [15.6, 40.1], [12.6, 41.6], [10.5, 43.0], [9.8, 44.1], [8.8, 44.4], [7.5, 43.8], [6.2, 43.1], [3.9, 43.5], [3.2, 42.4], [3.2, 41.9], [0.9, 41.0], [-0.3, 39.4], [-9.3, 39.4], [-8.8, 42.2]], LAND);
  poly([[-5.7, 50.1], [-3, 50.6], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-0.6, 54.5], [-1.6, 55.6], [-2, 57.6], [-3.8, 57.6], [-4, 58.6], [-5.1, 58.5], [-6, 56.5], [-5.6, 55.3], [-4.9, 54.8], [-3, 54], [-3.1, 53.3], [-4.6, 53.3], [-4.2, 51.7], [-5.2, 51.7]], LAND); // Britain
  poly([[-10, 51.6], [-6.2, 52.1], [-6, 53.9], [-7.4, 55.3], [-10, 54.2]], LAND); // Ireland
  poly([[5.2, 59.2], [6.5, 58.1], [8.2, 58.1], [10.5, 59.2], [11.4, 58.9], [11.9, 57.5], [12.8, 56.2], [14.2, 55.4], [16.4, 56.4], [16.6, 57.8], [18.8, 59.4], [17.4, 60.7], [17.3, 62], [5, 62]], LAND); // Norway + Sweden
  poly([[21.4, 60.5], [26, 60.4], [30, 60.8], [30, 62], [21.3, 62]], LAND); // Finland's south coast
  poly([[9.2, 41.2], [9.8, 42.9], [8.6, 42.6]], LAND); poly([[8.2, 39.4], [9.8, 39.4], [9.7, 41.1], [8.2, 40.9]], LAND); // Corsica, Sardinia
  poly([[27.6, 41.6], [28.8, 44.4], [30.4, 46.3], [31.7, 46.6], [33.6, 46.1], [35.5, 45.3], [36.6, 45.4], [38.2, 44.4], [39.7, 43.5], [41.6, 41.6], [38.4, 40.9], [35.2, 42.0], [31.4, 41.1], [29, 41.2]], "#8fbcd4"); // the Black Sea
  // Germany (1938-39 borders, simplified): filled, a bold red-brown outline
  poly([[6.0, 51.9], [7.0, 53.4], [8.6, 53.9], [8.7, 54.9], [10.6, 54.3], [12.3, 54.4], [14.2, 54.0], [16.8, 54.5], [19.5, 54.4], [22.8, 54.3], [22.6, 53.6], [20.6, 53.2], [18.9, 53.4], [17.4, 53.2], [16.2, 52.6], [15.0, 51.2], [16.9, 50.4], [18.1, 49.9], [17.0, 48.6], [16.9, 48.0], [14.7, 47.7], [13.0, 47.5], [10.2, 47.3], [9.5, 47.6], [7.6, 47.6], [8.2, 49.0], [6.4, 49.5], [6.1, 50.8]], "#d6a86a", "#7a1a18", 7);
  for (let i = 0; i < 26; i++) { g.strokeStyle = "rgba(90,74,58,0.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * W, r() * H); g.lineTo(r() * W, r() * H); g.stroke(); } // old folds + pencil marks
  // Berlin: a red star with a dark rim
  { const cx = X(13.4), cy = Y(52.5); g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 9 : 22; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fillStyle = "#d81e24"; g.fill(); g.strokeStyle = "#2a0e10"; g.lineWidth = 3; g.stroke(); }
  g.strokeStyle = "#3a2e24"; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
}, 21));
const arrowTex = (col: string) => ctx2tex(canvas(256, 64, (g) => { g.clearRect(0, 0, 256, 64); g.fillStyle = col; g.beginPath(); g.moveTo(0, 22); g.lineTo(190, 22); g.lineTo(190, 4); g.lineTo(256, 32); g.lineTo(190, 60); g.lineTo(190, 42); g.lineTo(0, 42); g.closePath(); g.fill(); g.strokeStyle = "#5a0a0a"; g.lineWidth = 4; g.stroke(); }));
const bombIconTex = () => ctx2tex(canvas(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "#1e1e22"; g.beginPath(); g.ellipse(128, 120, 70, 92, 0, 0, 7); g.fill(); g.fillRect(98, 196, 60, 40);
  g.fillStyle = "#f2c040"; g.beginPath(); g.arc(128, 120, 30, 0, 7); g.fill(); for (let k = 0; k < 3; k++) { g.save(); g.translate(128, 120); g.rotate((k * 2 * Math.PI) / 3); g.fillStyle = "#1e1e22"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 26, -0.5, 0.5); g.closePath(); g.fill(); g.restore(); } }));

export type WarRoom = { g: THREE.Group; arrows: THREE.Mesh[]; bombIcon: THREE.Mesh; doorL: THREE.Object3D; doorR: THREE.Object3D; lamp: THREE.Group; plane: THREE.Group; toyBomb: THREE.Group;
  rod: THREE.Mesh; clouds: THREE.Group; miniCloud: THREE.Group; miniBall: THREE.Sprite; miniFlash: THREE.Sprite; paper: THREE.Mesh; facade: THREE.Group; mini: CityRefs; pen: THREE.Mesh; sky: THREE.Mesh; wisps: THREE.Group;
  hook: THREE.Group; room: THREE.Object3D[] };

/** hook A (0-HOOK.sw): the city round the board, out to a hazy horizon, so the board reads as a real city seen from a plane.
 *  At the board's own 1:125 scale and on its 44 m street grid: a painted ground (asphalt streets, pavements, courtyards), the
 *  Spree carried on east and west, gabled houses round every block (instanced; past 5 m 4 a block, unlinked), a haze wall at 9 m.
 *  Never seen once the room is back (set.ts) */
const hookCity = (tx: number, tz: number, BX: number, BZ: number, RIV: [number, number]) => {
  const g = new THREE.Group(); g.name = "bkHookCity"; const K = 0.352, cx0 = tx + 18 / 125, cz0 = tz, N = 1136, Y0 = 0.8275;
  const tile = ctx2tex(canvas(256, 256, (c, r) => { c.fillStyle = "#6a6a6e"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#a89e8e"; c.fillRect(26, 26, 204, 204);
    c.fillStyle = "#7a8a5e"; c.fillRect(70, 70, 116, 116); for (let i = 0; i < 40; i++) { c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.07)"; c.fillRect(r() * 256, r() * 256, 4 + r() * 10, 4 + r() * 10); } }, 81));
  tile.repeat.set(N, N); tile.anisotropy = 16;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(N * K, N * K).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tile }));
  ground.position.set(cx0, Y0, cz0); ground.receiveShadow = true; ground.name = "bkHookCity"; g.add(ground);
  // the river: world z = tz - xl / 125 for xl in RIV, embankments 4 m either side
  const zR0 = tz - RIV[1] / 125, zR1 = tz - RIV[0] / 125;
  for (const [z0, z1, col, dy] of [[zR0 - 0.032, zR1 + 0.032, "#9a948a", 0.0004], [zR0, zR1, "#46606e", 0.0008]] as [number, number, string, number][]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(300, z1 - z0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: col })); m.position.set(tx, Y0 + dy, (z0 + z1) / 2); m.name = "bkHookCity"; g.add(m); }
  // houses: a box + a gable roof, 8 round each block near the board, 4 farther out; never on the board, in the river or past 10 m
  type H = { x: number; z: number; w: number; d: number; h: number; ry: number; far: boolean };
  const hs: H[] = []; let sd = 91; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { const bx = cx0 + i * K, bz = cz0 + j * K, d = Math.hypot(bx - tx, bz - tz);
    if (d > 6 || (Math.abs(bx - tx) < BX + 0.2 && Math.abs(bz - tz) < BZ + 0.2) || (bz > zR0 - 0.2 && bz < zR1 + 0.2)) continue;
    const far = d > 3.5, H0 = 0.13, side = 0.28, dep = 0.085;
    for (let s = 0; s < 4; s++) for (let k = 0; k < (far ? 1 : 2); k++) { const along = far ? 0 : (k - 0.5) * side * 0.5, w = far ? side : side * 0.5 - 0.004, h = H0 * (0.75 + 0.5 * rnd());
      const o = side / 2 - dep / 2; const [x, z, ry] = s === 0 ? [along, -o, 0] : s === 1 ? [along, o, 0] : s === 2 ? [-o, along, Math.PI / 2] : [o, along, Math.PI / 2];
      hs.push({ x: bx + x, z: bz + z, w, d: dep, h, ry, far }); } }
  const roofGeo = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2); })(); // ridge along x
  const HAZE = new THREE.Color("#c8d4e2"), WALLS = ["#d8ccb4", "#c8b89c", "#b8b0a4", "#e0d4bc", "#a89c8c"], ROOFS = ["#b8542e", "#a4482c", "#8a4232", "#6e7078", "#5a5e66", "#9a5a3e", "#7c5246"];
  // near houses lit by the sun; the far ones unlit (pre-hazed colours: aerial perspective, never a dark back-lit band)
  const hmat = (far: boolean) => (far ? new THREE.MeshBasicMaterial({ color: "#ffffff" }) : new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#3a3430" }));
  for (const far of [false, true]) { const L = hs.filter((h) => h.far === far), wm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), hmat(far), L.length);
    const rm = new THREE.InstancedMesh(roofGeo, hmat(far), L.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    L.forEach((h, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), h.ry); const hz = THREE.MathUtils.smoothstep(Math.hypot(h.x - tx, h.z - tz), 1.5, 6) * 0.75;
      m4.compose(new THREE.Vector3(h.x, Y0, h.z), q, new THREE.Vector3(h.w, h.h, h.d)); wm.setMatrixAt(i, m4); wm.setColorAt(i, c.set(WALLS[i % 5]).lerp(HAZE, hz));
      m4.compose(new THREE.Vector3(h.x, Y0 + h.h, h.z), q, new THREE.Vector3(h.w, 0.045, h.d + 0.01)); rm.setMatrixAt(i, m4); rm.setColorAt(i, c.set(ROOFS[Math.floor(rnd() * 7)]).lerp(HAZE, hz)); });
    for (const m of [wm, rm]) { m.name = "bkHookCity"; m.receiveShadow = true; if (far) m.layers.set(NOINK); g.add(m); } }
  // the haze wall: a 5 m cylinder round the board, opaque haze at the board's level fading out 2 m up (the far city + horizon)
  const hz = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 2, 64, 1, true).translate(0, 1.0, 0), new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    map: ctx2tex(canvas(8, 256, (c) => { const gr = c.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "rgba(200,212,226,0.97)"); gr.addColorStop(0.2, "rgba(204,216,230,0.85)"); gr.addColorStop(0.45, "rgba(210,222,236,0.3)"); gr.addColorStop(1, "rgba(214,226,240,0)"); c.fillStyle = gr; c.fillRect(0, 0, 8, 256); }, 83)) }));
  hz.position.set(tx, Y0, tz); hz.name = "bkHookHaze"; hz.layers.set(NOINK); hz.renderOrder = 2; g.add(hz);
  return g;
};
export const buildWarRoom = (R: THREE.Object3D): WarRoom => {
  const g = new THREE.Group(); g.name = "bkWarRoom"; R.add(g); const b = new Batch(), T = 0.3, H = WR.h;
  // floor, ceiling, walls (stucco outside, panels below 1.2 m + plaster above inside), the garden doorway + windows on the east wall, two windows south
  box(b, parquetM(), WR.x0, -0.05, WR.z0, WR.x1, 0.015, WR.z1); box(b, plasterM(), WR.x0, H, WR.z0, WR.x1, H + 0.1, WR.z1);
  const wallX = (x: number, holes: [number, number, number, number][]) => { // a wall in the x = const plane from z0..z1 with holes [z0, z1, y0, y1]
    const zs = [WR.z0, ...holes.flatMap(([a, c]) => [a, c]), WR.z1].sort((p, q) => p - q);
    for (let i = 0; i + 1 < zs.length; i += 2) { box(b, stuccoM(), x - T / 2, 0, zs[i], x + T / 2, 8.6, zs[i + 1]); }
    for (const [a, c, y0, y1] of holes) { box(b, stuccoM(), x - T / 2, 0, a, x + T / 2, y0, c); box(b, stuccoM(), x - T / 2, y1, a, x + T / 2, 8.6, c); } };
  const wallZ = (z: number, holes: [number, number, number, number][]) => {
    const xs = [WR.x0, ...holes.flatMap(([a, c]) => [a, c]), WR.x1].sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) box(b, stuccoM(), xs[i], 0, z - T / 2, xs[i + 1], 8.6, z + T / 2);
    for (const [a, c, y0, y1] of holes) { box(b, stuccoM(), a, 0, z - T / 2, c, y0, z + T / 2); box(b, stuccoM(), a, y1, z - T / 2, c, 8.6, z + T / 2); } };
  wallX(WR.x0, []); wallX(WR.x1, [[WR.doorZ0, WR.doorZ1, 0, 2.6], [-8.8, -7.4, 0.9, 3.2], [-2.6, -1.2, 0.9, 3.2]]);
  wallZ(WR.z0, []); wallZ(WR.z1, [[-11.8, -10.2, 0.9, 3.2], [-7.8, -6.2, 0.9, 3.2]]);
  // inside linings: dark wood panels to 1.2 m, a dado rail, plaster above
  for (const [x0, z0, x1, z1] of [[WR.x0 + T / 2, WR.z0 + T / 2, WR.x0 + T / 2 + 0.04, WR.z1 - T / 2], [WR.x0 + T / 2, WR.z0 + T / 2, WR.x1 - T / 2, WR.z0 + T / 2 + 0.04]] as [number, number, number, number][]) {
    box(b, panelM(), x0, 0, z0, x1, 1.2, z1); box(b, panelM(), x0, 1.2, z0, x1 + (x1 - x0 > 1 ? 0 : 0.03), 1.28, z1 + (z1 - z0 > 1 ? 0 : 0.03)); box(b, plasterM(), x0, 1.28, z0, x1, H, z1); }
  // the upper storey + roof on the outside (the Chancellery's garden front), stone cornice
  box(b, stoneM(), WR.x0 - 0.2, 4.2, WR.z1 - 0.2, WR.x1 + 0.2, 4.6, WR.z1 + 0.25); box(b, stoneM(), WR.x0 - 0.2, 8.6, WR.z0 - 0.2, WR.x1 + 0.2, 9.0, WR.z1 + 0.2);
  put(b, new THREE.BoxGeometry(WR.x1 - WR.x0 + 0.4, 0.3, 6).rotateX(0.5).translate((WR.x0 + WR.x1) / 2, 10.0, WR.z1 - 2.2), pbr("bkRoof", "roof_tiles", 2.2, "#b0a8a8"));
  put(b, new THREE.BoxGeometry(WR.x1 - WR.x0 + 0.4, 0.3, 6).rotateX(-0.5).translate((WR.x0 + WR.x1) / 2, 10.0, WR.z0 + 2.2), pbr("bkRoof", "roof_tiles", 2.2, "#b0a8a8"));
  for (let x = WR.x0 + 1.2; x < WR.x1 - 1; x += 2.2) box(b, flat("bkWRWinDark", "#2a2430"), x, 5.4, WR.z1 + 0.16, x + 1.2, 7.6, WR.z1 + 0.18);
  // slatted blinds in the windows (light through them)
  const blind = (x0: number, x1: number, z0: number, z1: number) => { for (let y = 1.0; y < 3.15; y += 0.12) box(b, std("bkBlind", { color: "#e6dcc4", roughness: 0.6 }), x0, y, z0, x1, y + 0.05, z1); };
  blind(-11.8, -10.2, WR.z1 - 0.05, WR.z1 + 0.0); blind(-7.8, -6.2, WR.z1 - 0.05, WR.z1 + 0.0); blind(WR.x1 - 0.05, WR.x1, -8.8, -7.4); blind(WR.x1 - 0.05, WR.x1, -2.6, -1.2);
  // the war table + the miniature Berlin on it (streets, blocks, the tiny Chancellery + its garden)
  const [tx, , tz] = TABLE; box(b, MAT.darkWood(), tx - 2, 0.74, tz - 0.8, tx + 2, 0.8, tz + 0.8);
  for (const sx of [-1.85, 1.85]) for (const sz of [-0.65, 0.65]) box(b, MAT.darkWood(), tx + sx - 0.06, 0, tz + sz - 0.06, tx + sx + 0.06, 0.74, tz + sz + 0.06);
  const BX = 1.2, BZ = 0.7; // the board (PLAN solid: 2.4 x 1.4)
  const mini = new Batch(); box(mini, std("bkMiniBase", { color: "#5a4a3a", roughness: 0.9 }), tx - BX, 0.8, tz - BZ, tx + BX, 0.83, tz + BZ);
  // the miniature Berlin: a 1:125 copy of the rocket short's German city (its street + the blocks round it), so the macro
  // opening over it reads as a real city; its ground plane + the blocks off the table are dropped
  const miniCity = new THREE.Group(); miniCity.name = "miniature"; const MS = 1 / 125; miniCity.scale.setScalar(MS); miniCity.rotation.y = Math.PI / 2;
  miniCity.position.set(tx + 58 * MS, 0.83, tz); g.add(miniCity); const mc = buildCity(miniCity), mground = flat("rkCityGround", "#5a5048");
  for (const c of [...miniCity.children]) if ((c as THREE.Mesh).isMesh && (c as THREE.Mesh).material === mground) miniCity.remove(c);
  // local (city) <-> board: world x = tx + (58 + zl) / 125, world z = tz - xl / 125. A river (the Spree) runs beside the main street
  // at xl 30..58, a park on the block (bx -1, bz -3); blocks off the board, in the river or the park go
  const RIV: [number, number] = [30, 58], inPark = (xl: number, zl: number) => xl > -66 && xl < -22 && zl > -194 && zl < -150;
  const ZL0 = -BX * 125 - 58 + 6, ZL1 = BX * 125 - 58 - 6, XL1 = BZ * 125 - 6;
  if (mc.far) { const zero = new THREE.Matrix4().makeScale(0, 0, 0), RP = ["#9a4634", "#8a4232", "#7a3e30", "#6e7078", "#5a5e66", "#7c5246", "#6a4a40", "#6a8a7a", "#4a4c50", "#86584a"]; let sd = 17;
    const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    mc.far.at.forEach(([xl, zl], i) => { if (Math.abs(xl) > XL1 || zl < ZL0 || zl > ZL1 || (xl > RIV[0] - 4 && xl < RIV[1] + 4) || inPark(xl, zl)) { mc.far!.walls.setMatrixAt(i, zero); mc.far!.roofs.setMatrixAt(i, zero); }
      const c = new THREE.Color(RP[Math.floor(rnd() * RP.length)]).multiplyScalar(0.8 + 0.4 * rnd()); mc.far!.roofs.setColorAt(i, c); });
    mc.far.walls.instanceMatrix.needsUpdate = true; mc.far.roofs.instanceMatrix.needsUpdate = true; mc.far.roofs.instanceColor!.needsUpdate = true; mc.far.walls.computeBoundingSphere(); mc.far.roofs.computeBoundingSphere(); }
  // the painted ground under it: asphalt streets on the 44 m grid, pavements, courtyards (grass, gravel, sheds), the park, the river
  { const Wc = 2048, Hc = 820, px = (zl: number) => (((zl + 58) / 125 + BX) / (2 * BX)) * Wc, py = (xl: number) => ((BZ - xl / 125) / (2 * BZ)) * Hc, k = Wc / (2 * BX * 125);
    const tex = ctx2tex(canvas(Wc, Hc, (c, r) => { c.fillStyle = "#4e4e52"; c.fillRect(0, 0, Wc, Hc);
      for (let i = 0; i < 3000; i++) { c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)"; c.fillRect(r() * Wc, r() * Hc, 2 + r() * 6, 2 + r() * 6); }
      for (let bx = -3; bx <= 3; bx++) for (let bz = -9; bz <= 6; bz++) { const cx = bx * 44, cz = bz * 44 - 40, h = 17.5;
        c.fillStyle = "#8a8478"; c.fillRect(px(cz - h), py(cx + h), 2 * h * k, 2 * h * k); // pavement + block
        const ci = 6 + r() * 2; c.fillStyle = ["#5e7a46", "#6a7050", "#7a7464", "#58723e"][Math.floor(r() * 4)]; c.fillRect(px(cz - ci), py(cx + ci), 2 * ci * k, 2 * ci * k); // the courtyard
        for (let j = 0; j < 3; j++) { c.fillStyle = "rgba(60,50,44,0.6)"; c.fillRect(px(cz - ci + r() * 8), py(cx + ci - r() * 8), (2 + r() * 3) * k, (2 + r() * 3) * k); } }
      // the hero street: cobbles + pavements
      c.fillStyle = "#6a625a"; c.fillRect(px(-150), py(8.6), 184 * k, 17.2 * k);
      // the park
      { const g2 = c.createLinearGradient(0, py(-22), 0, py(-66)); g2.addColorStop(0, "#5a7a40"); g2.addColorStop(1, "#4e6e38"); c.fillStyle = g2; c.fillRect(px(-194), py(-22), 44 * k, 44 * k);
        c.strokeStyle = "#c8b898"; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(px(-194), py(-26)); c.quadraticCurveTo(px(-172), py(-60), px(-150), py(-40)); c.stroke(); }
      // the river with its stone embankments, a bridge on the main grid line
      c.fillStyle = "#9a948a"; c.fillRect(0, py(RIV[1] + 4), Wc, (RIV[1] - RIV[0] + 8) * k);
      const wg = c.createLinearGradient(0, py(RIV[1]), 0, py(RIV[0])); wg.addColorStop(0, "#3a4a56"); wg.addColorStop(0.5, "#506878"); wg.addColorStop(1, "#3a4a56"); c.fillStyle = wg; c.fillRect(0, py(RIV[1]), Wc, (RIV[1] - RIV[0]) * k);
      for (let i = 0; i < 220; i++) { c.fillStyle = "rgba(200,220,235,0.18)"; c.fillRect(r() * Wc, py(RIV[0] + r() * (RIV[1] - RIV[0])), (3 + r() * 8) * k, 1.5); }
      for (let bz = -9; bz <= 6; bz++) if (bz % 2 === 0) { c.fillStyle = "#7a746a"; c.fillRect(px(bz * 44 - 40 + 22 - 5), py(RIV[1] + 4), 10 * k, (RIV[1] - RIV[0] + 8) * k); } }, 41));
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(2 * BX, 2 * BZ).rotateX(-Math.PI / 2).translate(tx, 0.8315, tz), new THREE.MeshLambertMaterial({ map: tex })); gm.name = "miniature"; gm.receiveShadow = true; g.add(gm);
    // trees: crowns in every courtyard, along the river banks, a cluster in the park (instanced, city scale, under miniCity)
    const tp: [number, number, number][] = []; let sd = 23; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let bx = -2; bx <= 2; bx++) for (let bz = -9; bz <= 6; bz++) { const cx = bx * 44, cz = bz * 44 - 40; if (Math.abs(cx) < 30 && cz > -200 && cz < 60) continue; if (Math.abs(cx) > XL1 || cz < ZL0 || cz > ZL1 || (cx > RIV[0] - 20 && cx < RIV[1] + 20) || inPark(cx, cz)) continue;
      for (let j = 0; j < 3; j++) tp.push([cx + (rnd() - 0.5) * 9, cz + (rnd() - 0.5) * 9, 2.6 + 1.6 * rnd()]); }
    for (let zl = ZL0; zl < ZL1; zl += 7) for (const xl of [RIV[0] - 6, RIV[1] + 6]) tp.push([xl, zl, 2.4 + rnd()]);
    for (let j = 0; j < 40; j++) { const xl = -64 + 40 * rnd(), zl = -192 + 40 * rnd(); tp.push([xl, zl, 2.8 + 2 * rnd()]); }
    const tm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" }), tp.length), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
    tp.forEach(([xl, zl, rr], i) => { m4.compose(new THREE.Vector3(xl, rr * 1.1 + 1, zl), q, new THREE.Vector3(rr, rr * 0.9, rr)); tm.setMatrixAt(i, m4); tm.setColorAt(i, new THREE.Color(["#3e5a2a", "#4a6a30", "#35502a", "#56743a"][i % 4]).multiplyScalar(0.85 + 0.3 * rnd())); });
    tm.name = "miniature"; tm.castShadow = true; miniCity.add(tm); }
  for (const o of [...mc.night, ...mc.day, ...mc.lancs, ...mc.b17, ...mc.flames.map((x) => x.o), ...mc.smokes.map((x) => x.m)]) o.visible = false; mc.lights.forEach((l) => (l.L.visible = false)); mc.beams.forEach((bm) => (bm.o.visible = false));
  // r3b: the miniature is Berlin BEFORE the bomb: no burning rooms or roof flames (rocket's "fire" houses), every window plain glass
  { const glassM = new THREE.MeshLambertMaterial({ color: "#3a4a5a" }); glassM.name = "bkMiniGlass";
    const noneM = new THREE.MeshBasicMaterial({ visible: false }); noneM.name = "bkMiniNone";
    const swap = (x: THREE.Material) => (x?.name === "rkFireRoom" ? glassM : x?.name === "rkFlame" ? noneM : x);
    miniCity.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material); }); }
  const minig = new THREE.Group(); mini.build(minig); g.add(named(minig, "miniature"));
  // chairs (Hitler's behind the table for shot 5, three along the near side)
  const chair = (x: number, z: number, yaw: number) => { const c = new THREE.Group(), cb = new Batch(); box(cb, MAT.darkWood(), -0.25, 0.45, -0.25, 0.25, 0.5, 0.25); box(cb, MAT.darkWood(), -0.25, 0.5, 0.21, 0.25, 0.95, 0.25);
    for (const [a, d] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) box(cb, MAT.darkWood(), a - 0.025, 0, d - 0.025, a + 0.025, 0.45, d + 0.025); cb.build(c); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(named(c, "chair")); };
  chair(CHAIR_H[0], CHAIR_H[2], Math.PI); chair(-10.4, -4.5, 0); chair(-7.6, -4.5, 0);
  // the green hanging lamp over the table
  const lamp = new THREE.Group(); lamp.position.set(tx, H, tz); g.add(lamp);
  lamp.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.4, 4).translate(0, -0.7, 0), MAT.black()), mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.28, 24, 1, true).translate(0, -1.5, 0), std("bkLampGreen", { color: "#2e6a3e", roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide })));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8).translate(0, -1.6, 0), glow("bkLampBulb", "#fff0c0", 2.5)); bulb.name = "bkLampGlow"; lamp.add(bulb);
  // the wall map + its arrows + the bomb icon
  const map = new THREE.Mesh(new THREE.PlaneGeometry(MAP.x1 - MAP.x0, MAP.y1 - MAP.y0), new THREE.MeshLambertMaterial({ map: mapTex() })); map.position.set((MAP.x0 + MAP.x1) / 2, (MAP.y0 + MAP.y1) / 2, MAP.z + 0.04); map.name = "bkWallMap"; g.add(map);
  box(b, MAT.darkWood(), MAP.x0 - 0.1, MAP.y0 - 0.1, MAP.z, MAP.x1 + 0.1, MAP.y1 + 0.1, MAP.z + 0.03);
  const arrows: THREE.Mesh[] = []; const am = new THREE.MeshBasicMaterial({ map: arrowTex("#d8282a"), alphaTest: 0.5 }); // r6: opaque cut-out (reads as a real thing on the map)
  for (const [sx, sy, rot] of [[-0.35, 0.05, 0], [0.4, 0.1, Math.PI], [-0.05, -0.38, Math.PI / 2]] as [number, number, number][]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.25).translate(-0.5, 0, 0), am);
    a.position.set(MAP.x0 + 0.455 * (MAP.x1 - MAP.x0) + sx * 1, MAP.y1 - 0.42 * (MAP.y1 - MAP.y0) + sy, MAP.z + 0.06); a.rotation.z = rot; a.name = "bkMapArrow"; g.add(a); arrows.push(a); }
  const bombIcon = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: bombIconTex(), alphaTest: 0.5 }));
  bombIcon.position.set(MAP.x0 + 0.455 * (MAP.x1 - MAP.x0), MAP.y1 - 0.42 * (MAP.y1 - MAP.y0), MAP.z + 0.08); bombIcon.name = "bkBombIcon"; g.add(bombIcon);
  // the glass garden doors (two leaves hinged at the jambs, opening outward onto the lawn)
  const leaf = (sz: number) => { const d = new THREE.Group(); d.position.set(DOORS[0] + 0.05, 0, DOORS[2] + sz * 0.9); g.add(d); const lb = new Batch();
    box(lb, std("bkDoorFrame", { color: "#e8e4d8", roughness: 0.5 }), -0.03, 0, 0, 0.03, 2.6, -sz * 0.9);
    lb.build(d); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.3).rotateY(Math.PI / 2).translate(0.035, 1.3, -sz * 0.45), std("bkDoorGlass", { color: "#a8c4d4", metalness: 0.4, roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false }));
    gl.name = "bkDoorGlass"; d.add(gl); return named(d, "gardendoors"); };
  const doorL = leaf(1), doorR = leaf(-1); doorR.children.forEach((c) => c.name === "bkDoorGlass" || (c.name = "gardendoors"));
  // the toy B-29 on its rod, cotton clouds round it, the toy bomb, the little mushroom cloud
  const plane = b29(); plane.scale.setScalar(0.36 / 43); plane.name = "ph_b29toy"; g.add(plane);
  const rodM = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6).translate(0, 0.5, 0), MAT.black()); rodM.name = "bkToyRod"; g.add(rodM);
  // soft cotton clouds round the plane (clusters of soft puffs, some under it over the city) + a thin aerial haze over the board;
  // all fade out on the pull-back (set.ts)
  const clouds = new THREE.Group(); clouds.name = "bkCotton"; g.add(clouds);
  { const puffT = ctx2tex(canvas(128, 128, (c) => { const gr = c.createRadialGradient(64, 52, 4, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(246,248,252,0.85)"); gr.addColorStop(0.8, "rgba(214,222,234,0.35)"); gr.addColorStop(1, "rgba(200,210,226,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }, 43));
    let sd = 29; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const C: [number, number, number, number][] = ([] as [number, number, number, number][]) /* r4: no cotton over the board: it whitened the far rows (the hook's streaming wisps carry the clouds) */ /* r3b: only the far clusters: the near ones whited out the houses under the lens */.map(([x, y, z, k]) => [x + 0.85, y, z, k]); // r3: with the flight line, 0.85 m east
    for (const [cx, cy, cz, sc] of C) for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: 0.7, color: i < 4 ? "#dfe4ec" : "#ffffff" }));
      const s2 = (0.1 + 0.12 * rnd()) * sc; sp.position.set(cx + (rnd() - 0.5) * 0.3 * sc, cy + (i < 4 ? -0.02 : 0.03 * rnd()) * sc, cz + (rnd() - 0.5) * 0.16 * sc); sp.scale.set(s2 * 1.4, s2, 1); sp.userData.o = 0.55; sp.layers.set(NOINK); sp.name = "bkCloudPuff"; clouds.add(sp); }
    for (const [y, o] of [] as [number, number][]) { /* r4: the 3 haze sheets dropped: seen at a grazing angle they whitened the far blocks into ink-only ghosts */ const hz = new THREE.Mesh(new THREE.PlaneGeometry(2 * BX, 2 * BZ).rotateX(-Math.PI / 2).translate(tx, y, tz), new THREE.MeshBasicMaterial({ color: "#d4e0ee", transparent: true, opacity: o, depthWrite: false }));
      hz.userData.o = o; hz.name = "bkHazeGlow"; clouds.add(hz); } }
  // r4: wisps streaming past the plane in the hook (posed by set.ts), contrails off the 4 engines (plane-local, nose +z)
  const wisps = new THREE.Group(); wisps.name = "bkCotton"; g.add(wisps);
  { const wt = ctx2tex(canvas(128, 64, (c) => { const gr = c.createRadialGradient(64, 32, 2, 64, 32, 60); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.5, "rgba(240,244,250,0.5)"); gr.addColorStop(1, "rgba(230,236,246,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 64); }, 51));
    for (let i = 0; i < 18; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: wt, transparent: true, depthWrite: false, opacity: 0.5 })); const k = 0.06 + 0.08 * ((i * 0.53) % 1); sp.scale.set(k * 2.6, k, 1); sp.layers.set(NOINK); sp.name = "bkCloudPuff"; wisps.add(sp); } }
  plane.userData.trails = []; // r4: contrails tried + dropped (from under the wing they streaked at the lens like light beams)
  const toyBomb = fatMan(); toyBomb.scale.setScalar(BOMB_S); named(toyBomb, "bkToyBomb"); toyBomb.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.MeshStandardMaterial).isMeshStandardMaterial) { const c = (m.material as THREE.MeshStandardMaterial).clone(); c.emissive.set("#4a4e30"); c.emissiveIntensity = 0.8; m.material = c; } }); g.add(toyBomb); // hook A: 1.3x the toy plane's scale (fat, round, in its bay)
  const { g: miniCloud, ball: miniBall, flash: miniFlash } = hookCloud(); miniCloud.scale.setScalar(0.012); miniCloud.position.set(tx, 0.83, tz); g.add(miniCloud, miniBall, miniFlash); // r2: the soft hook cloud + its flash + fireball (set.ts)
  // the surrender paper on the table (shot 5)
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4).rotateX(-Math.PI / 2), std("bkPaper", { color: "#f4efe2", roughness: 0.9 })); paper.name = "bkPaperSheet"; g.add(paper);
  b.build(g, false);
  const facade = new THREE.Group(); facade.name = "bkWRFacade"; g.add(facade);
  // the pen (shot 5): rides on the paper, in his hand 318-328 (the stand-in), then dropped, bouncing on the table
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.2, 8).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#e2b13c" })); pen.name = "bkPen"; g.add(pen); // r6: a fat gold stand-in that reads on a phone
  // shot 1's sky (0-62): a backdrop locked to the lens 2.55 m out (no parallax = infinitely far): blue sky, soft clouds, the hazy
  // horizon; the board in front of it reads as a city from the air; it fades out on the pull-back (set.ts)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: ctx2tex(canvas(512, 512, (c, r) => {
    const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5e9ad6"); gr.addColorStop(0.42, "#a9cbec"); gr.addColorStop(0.6, "rgba(214,227,239,0.95)"); gr.addColorStop(0.72, "rgba(221,230,238,0)"); gr.addColorStop(1, "rgba(221,230,238,0)"); c.fillStyle = gr; c.fillRect(0, 0, 512, 512); /* r4: clear below the horizon: the far blocks show solid, never as white ghosts */
    for (let i = 0; i < 70; i++) { const x = r() * 512, y = 40 + r() * 230, rr = 18 + r() * 46, g2 = c.createRadialGradient(x, y - rr * 0.2, 2, x, y, rr); g2.addColorStop(0, "rgba(255,255,255,0.85)"); g2.addColorStop(0.6, "rgba(246,248,252,0.45)"); g2.addColorStop(1, "rgba(235,240,248,0)"); c.fillStyle = g2; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, 47)) }));
  sky.name = "bkSkyBackdropGlow"; sky.layers.set(NOINK); sky.frustumCulled = false; sky.renderOrder = -5; g.add(sky);
  lamp.name = "bkLamp";
  const hook = hookCity(tx, tz, BX, BZ, RIV); g.add(hook);
  // hook A: everything of the room that hides while the hook reads as a real city (the board, the toys and the cloud stay)
  const stay = new Set<THREE.Object3D>([plane, toyBomb, miniCloud, miniBall, miniFlash, hook]);
  const room = g.children.filter((c) => c.name !== "miniature" && !stay.has(c));
  return { g, arrows, bombIcon, doorL, doorR, lamp, plane, toyBomb, rod: rodM, clouds, miniCloud, miniBall, miniFlash, paper, facade, mini: mc, pen, sky, wisps, hook, room };
};

export type Lab = { g: THREE.Group; cradle: THREE.Group; door: THREE.Group; bomb: THREE.Group; sparks: THREE.Mesh[]; chain: THREE.Mesh[] };
export const buildLab = (R: THREE.Object3D): Lab => {
  const g = new THREE.Group(); g.name = "bkLab"; R.add(g); const b = new Batch(), [ox, oy, oz] = LB, H = 4.4;
  const wall = pbr("bkLabWall", "ph_plastered_wall_04", 2.4, "#e6ece8"), floor = pbr("bkLabFloor", "ph_raked_dirt", 3, "#9a968c");
  box(b, floor, ox - 6, oy - 0.05, oz - 6.5, ox + 6, oy, oz + 6.5); box(b, wall, ox - 6, oy + H, oz - 6.5, ox + 6, oy + H + 0.1, oz + 6.5);
  box(b, wall, ox - 6.2, oy, oz - 6.5, ox - 6, oy + H, oz + 6.5); box(b, wall, ox + 6, oy, oz - 6.5, ox + 6.2, oy + H, oz + 6.5); box(b, wall, ox - 6, oy, oz + 6.5, ox + 6, oy + H, oz + 6.7);
  box(b, wall, ox - 6, oy, oz - 6.7, LABDOOR[0] - 0.55, oy + H, oz - 6.5); box(b, wall, LABDOOR[0] + 0.55, oy, oz - 6.7, ox + 6, oy + H, oz - 6.5); box(b, wall, LABDOOR[0] - 0.55, oy + 2.15, oz - 6.7, LABDOOR[0] + 0.55, oy + H, oz - 6.5);
  box(b, std("bkLabStripe", { color: "#3a5a4a" }), ox - 6, oy, oz - 6.48, ox + 6, oy + 1.0, oz - 6.46);
  for (const x of [-3, 0, 3]) { const L = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.3), glow("bkLabLight", "#f4f8ff", 1.8)); L.position.set(ox + x, oy + H - 0.08, oz - 4); L.name = "bkLabLightGlow"; g.add(L); }
  // the workbench + tools, the hoist chain over the bomb, the chalkboard of scribbles
  box(b, MAT.wood(), ox - 4.6, oy + 0.86, oz - 6.0, ox - 2.6, oy + 0.9, oz - 5.2); for (const sx of [-4.5, -2.7]) box(b, MAT.wood(), ox + sx - 0.05, oy, oz - 5.9, ox + sx + 0.05, oy + 0.86, oz - 5.3);
  for (let i = 0; i < 5; i++) box(b, MAT.steel(), ox - 4.3 + i * 0.35, oy + 0.9, oz - 5.7, ox - 4.15 + i * 0.35, oy + 0.95 + 0.05 * (i % 2), oz - 5.5);
  box(b, MAT.steel(), ox - 3, oy + H - 0.3, oz - 4.3, ox + 3, oy + H - 0.15, oz - 4.1); for (let y = oy + 2.4; y < oy + H - 0.3; y += 0.12) box(b, MAT.steel(), ox + 0.2, y, oz - 4.25, ox + 0.24, y + 0.09, oz - 4.15);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.6), new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(768, 400, (c, r) => { c.fillStyle = "#26302a"; c.fillRect(0, 0, 768, 400); c.strokeStyle = "rgba(240,240,230,0.85)"; c.lineWidth = 3;
    for (let i = 0; i < 40; i++) { c.beginPath(); let x = 30 + r() * 680, y = 30 + r() * 340; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.3) * 30; y += (r() - 0.5) * 14; c.lineTo(x, y); } c.stroke(); }
    c.beginPath(); c.arc(560, 200, 60, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(560, 200); c.lineTo(560 + 90 * Math.cos(k), 200 + 90 * Math.sin(k)); c.stroke(); } }, 31)) }));
  cb.position.set(ox - 5.95, oy + 2.2, oz - 4); cb.rotation.y = Math.PI / 2; cb.name = "bkScribbles"; g.add(cb);
  // r6 (row 8): the chalkboard on an easel, front-left of the hug: a chalk drawing of Hitler holding a bomb (no words); stand-in, Blender finishes it
  { const eg = new THREE.Group(); eg.name = "bkChalkboard"; eg.position.set(BOARD.at[0], oy, BOARD.at[2]); eg.rotation.y = BOARD.yaw; g.add(eg);
    const tex = ctx2tex(canvas(512, 384, (c) => { c.fillStyle = "#24302a"; c.fillRect(0, 0, 512, 384); c.strokeStyle = "rgba(245,245,235,0.95)"; c.fillStyle = "rgba(245,245,235,0.95)"; c.lineWidth = 9; c.lineCap = "round";
      const L = (pts: number[]) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); };
      c.beginPath(); c.ellipse(170, 105, 46, 54, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(118, 88); c.quadraticCurveTo(150, 40, 215, 78); c.lineTo(160, 70); c.closePath(); c.fill(); // the head + the side parting
      c.fillRect(158, 118, 26, 14); c.beginPath(); c.arc(152, 100, 5, 0, 7); c.arc(190, 100, 5, 0, 7); c.fill(); L([150, 145, 172, 140, 194, 145]); // the moustache, the eyes, a grin
      L([170, 160, 170, 285]); L([170, 285, 135, 365]); L([170, 285, 205, 365]); L([170, 195, 260, 215]); L([170, 195, 255, 175]); // body, legs, both arms out to the bomb
      c.beginPath(); c.ellipse(345, 205, 92, 64, 0, 0, 7); c.stroke(); L([437, 205, 480, 160, 480, 250, 437, 205]); L([345, 141, 345, 115]); // the bomb (Fat Man) + fins + fuse
      L([330, 95, 345, 115, 360, 92]); L([300, 70, 312, 98]); L([392, 70, 378, 98]); }));
    const bd = new THREE.Mesh(new THREE.BoxGeometry(BOARD.w, BOARD.h, 0.04), [MAT.wood(), MAT.wood(), MAT.wood(), MAT.wood(), new THREE.MeshLambertMaterial({ map: tex }), MAT.wood()]); bd.position.y = BOARD.y; bd.name = "bkChalkboard"; eg.add(bd);
    for (const sx of [-BOARD.w / 2 + 0.04, BOARD.w / 2 - 0.04]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, BOARD.y + BOARD.h / 2, 0.05), MAT.wood()); leg.position.set(sx, (BOARD.y + BOARD.h / 2) / 2, -0.06); leg.rotation.x = 0.06; leg.name = "bkChalkboard"; eg.add(leg); }
  }
  b.build(g, false);
  // the bomb on its wheeled cradle (ph_cradle: steel frame, 4 wheels, a pull handle at the tail end)
  const cradle = new THREE.Group(); cradle.position.set(BOMB_CRADLE[0], oy, BOMB_CRADLE[2]); g.add(cradle);
  // r3: a LOW cradle (the bomb's top at 1.96 m): the scientists working behind it show their faces over it
  const cr = new Batch(), fr = MAT.black(); box(cr, fr, -1.7, 0.25, -0.7, 1.7, 0.35, 0.7); for (const sx of [-0.4, 1.1]) { box(cr, fr, sx - 0.05, 0.35, -0.5, sx + 0.05, 0.62, 0.5); box(cr, fr, sx - 0.06, 0.6, -0.55, sx + 0.06, 0.7, 0.55); }
  box(cr, fr, -1.2, 0.35, -0.08, -1.1, 0.52, 0.08); // the tail's rest
  cr.build(cradle); for (const [x, z] of [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]]) cradle.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14).rotateX(Math.PI / 2).translate(x, 0.16, z), MAT.rubber()));
  cradle.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.96, 8).rotateZ(-0.896).translate(2.075, 0.65, 0), fr)); cradle.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8).rotateX(Math.PI / 2).translate(2.45, 0.95, 0), fr)); // fix lab r3: the pull handle's grip at hand height
  const bomb = fatManHero(); bomb.position.set(0.35, 1.2, 0); cradle.add(bomb);
  // fix lab r1: the hero bomb is lit: a warm key from the front-top + a cool rim from behind (short range: only the lab)
  { const key = new THREE.PointLight("#fff2dc", 3.2, 6, 1); key.position.set(0.6, 2.9, 2.2); cradle.add(key); const rim = new THREE.PointLight("#dce8ff", 5, 4, 1); rim.position.set(0.2, 2.7, -1.6); cradle.add(rim); } named(cradle, "ph_cradle"); bomb.traverse((c) => (c.name = "ph_fatman"));
  const door = new THREE.Group(); door.position.set(LABDOOR[0] - 0.5, oy, LABDOOR[2]); g.add(door); { const db = new Batch(); box(db, std("bkLabDoor", { color: "#5a6a5e", roughness: 0.6 }), 0, 0, -0.04, 1.0, 2.1, 0.04); db.build(door); named(door, "labdoor"); }
  // r6 (row 8): bkChain, cradle foot to a floor ring (posed per frame: slack, then snapped taut); chunky links that read on a phone
  const chain: THREE.Mesh[] = [], linkG = new THREE.TorusGeometry(0.085, 0.032, 6, 12), linkM = new THREE.MeshLambertMaterial({ color: "#c9cdd3" }); for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(linkG, linkM); m.name = "bkChain"; g.add(m); chain.push(m); }
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 14).rotateX(Math.PI / 2), linkM); ring.position.set(CHAIN_B[0], oy + 0.02, CHAIN_B[2]); ring.name = "bkChain"; g.add(ring); }
  const sparks: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), glow("bkSpark", "#ffd870", 3)); s.name = "bkSparkGlow"; g.add(s); sparks.push(s); }
  void rod; void sm; void flat;
  return { g, cradle, door, bomb, sparks, chain };
};
export const L3v = (v: V3) => new THREE.Vector3(...v);
