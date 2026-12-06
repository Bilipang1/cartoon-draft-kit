// Edison vs Tesla, take E r2 (user 2026-11-13: "the prison is now at a separate place to keep the momentum"): the death
// house, a separate stone cell block in its own walled yard, far from the chamber (local origin DH = world (0, 0, 160)).
// The lens dives forward over the yard wall, through the barred back window of the corner cell, and finds the condemned man
// on a stool in the corridor outside his open cell door. Inside: three cells along the south wall (the corner one his),
// barred fronts on a 2.4 m corridor, whitewashed plaster over a blue plank wainscot (the chamber's look), stone flags.
// His cell: a plank bunk on the east wall by the door, a wall calendar over it (August 1890, the days crossed off, today circled), the
// last-meal tray by the door, a slop pail, a tin cup on a shelf. All placements are mine, for the user's verdict.
import * as THREE from "three";
import { Batch, V, lam } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { crate, cart, firewood, bench } from "../../engine/dress";
import { mm } from "../../engine/kit3d";
import { TAU, Tm, at, box, rod, lathe, EM, pail, tinCup, sconce, bentChair, radiator, wallClock, coatRack, spittoon, framedPicture } from "./props";
import { phLam, photoMap } from "./assets";
import type { V3 } from "../../engine/math";

export const DH: V3 = [0, 0, 160];
/** local -> world */
export const dh = (x: number, y: number, z: number): V3 => [DH[0] + x, DH[1] + y, DH[2] + z];
/** interior: x -7.2..3.6, z -3.4..2.4 (cells z -3.4..0 along the south wall, the corridor z 0..2.4), ceiling 3.4 */
export const DHI = { x0: -7.2, x1: 3.6, z0: -3.4, z1: 2.4, front: 0, H: 3.4, T: 0.3, eaves: 4.2 };
/** the corner cell: x 0..3.6; its door opening in the bars x 1.4..2.3 (open, the leaf swung flat onto the bars east of it) */
export const DCELL = { x0: 0, x1: 3.6, doorX0: 1.4, doorX1: 2.3 };
/** its barred back window (south wall): centre x 1.8, y 1.5..2.45, 0.7 wide; the lens comes in through its middle */
export const DWIN = { x: 1.8, y0: 1.5, y1: 2.45, w: 0.7 };
/** the bunk on the east wall (x 2.95..3.58, z -3.25..-1.15, top 0.5) and his sitting spot on its front edge (local) */
export const DBUNK = { x0: 2.95, x1: 3.58, z0: -2.25, z1: -0.2, top: 0.5 };
export const DSEAT: [number, number] = [2.8, -1.15];
/** the stool in the corridor, facing his cell door (local) */
export const DSTOOL: [number, number] = [1.95, 0.45];

const IRON = () => phLam("propIronPlate", "metalPlate", 0.6, 0, () => ({ color: "#4c4954" }));
const calendarTex = () => ctex("edDHCalendar", 512, 640, (g) => {
  g.fillStyle = "#efe6d0"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#8e2a26"; g.fillRect(0, 0, 512, 120);
  g.fillStyle = "#f7efdc"; g.font = "bold 64px Georgia"; g.textAlign = "center"; g.fillText("AUGUST", 256, 72); g.font = "bold 32px Georgia"; g.fillText("1890", 256, 108);
  const cw = 70, x0 = 11, y0 = 150, today = 6;
  g.font = "bold 34px Georgia";
  for (let d = 1; d <= 31; d++) {
    const k = d + 4, c = k % 7, r = Math.floor(k / 7), x = x0 + c * cw + cw / 2, y = y0 + r * 84 + 50; // Aug 1 1890 was a Friday
    g.fillStyle = "#2a2430"; g.fillText(String(d), x, y);
    if (d < today) { g.strokeStyle = "rgba(40,30,40,0.85)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 24, y - 34); g.lineTo(x + 24, y + 8); g.moveTo(x + 24, y - 34); g.lineTo(x - 24, y + 8); g.stroke(); }
    if (d === today) { g.strokeStyle = "#d0261e"; g.lineWidth = 9; g.beginPath(); g.ellipse(x, y - 12, 38, 34, 0, 0, TAU); g.stroke(); }
  }
});

export const buildDeathHouse = (R: THREE.Object3D, lights: THREE.Object3D) => {
  const b = new Batch(), M = Tm(DH[0], DH[1], DH[2]), { x0, x1, z0, z1, H, T, eaves } = DHI;
  // r3 (user: "the prison looks a lot boring, why can't you just use my given textures"): every surface wears the user's
  // Poly Haven maps (assets.tsx): plastered_wall render outside with a pavement_02 plinth + quoins, a metal_plate_02 roof,
  // blue_plaster_wall inside over blue / distressed plank wainscots, pavement_02 cell floors, herringbone_concrete_tile in
  // the corridor under a dirty_carpet runner, dark_wood ceiling beams, wooden_gate doors, patterned_brick_floor in the yard
  const ST = phLam("edDHRender", "plasteredWall", 2.5, 0, () => ({ color: "#d2dae0" }));
  const STONE = phLam("edDHQuoin", "pavement", 1.6, 0, () => ({ color: "#a9a39a" }));
  const TIN = phLam("edDHRoofTin", "metalPlate", 1.4, 0, () => ({ color: "#6f7486" }));
  const PL = phLam("edDHPlaster", "plaster", 2.5, 0, () => ({ color: "#94b0cf" }));
  const WN = phLam("edDHWainscot", "bluePlanks", 1.2, 0, () => ({ color: "#62838a" }));
  const WN2 = phLam("edDHWainscot2", "distressedPlanks", 1.2, 0, () => ({ color: "#4f6a86" }));
  const FL = phLam("edDHFlags", "pavement", 2.2, 0, () => ({ color: "#a9a39a" }));
  const FC = phLam("edDHCorrFloor", "herringboneConcrete", 1.8, 0, () => ({ color: "#a8a6a8" }));
  const I = IRON(), W = EM.oakLight();
  // ---- the yard: ground, its walls, a watchtower, the main block behind ----
  b.add(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), lam("edDHYardPh", () => (photoMap("brickFloor", 40, 40) ? { map: photoMap("brickFloor", 40, 40) } : { color: "#9a98a0" })), mm(M, Tm(0, -0.01, 0)));
  for (const [ax, az, bx, bz] of [[-20, -26, 16, -25.2], [-20, -26, -19.2, 12], [15.2, -26, 16, 12]] as const) { box(b, M, ax, 0, az, bx, 6, bz, ST, 4); box(b, M, ax - 0.15, 6, az - 0.15, bx + 0.15, 6.3, bz + 0.15, STONE); }
  { box(b, M, 12.5, 0, -26.5, 16.5, 9.5, -22.5, ST, 4); box(b, M, 12.2, 9.5, -26.8, 16.8, 9.75, -22.2, STONE);
    b.add(new THREE.ConeGeometry(3.4, 2.6, 4).rotateY(Math.PI / 4), TIN, mm(M, Tm(14.5, 11.05, -24.5))); }
  // the main cell block behind (north): stone, rows of small barred windows, a slate roof
  box(b, M, -26, 0, 13, 22, 12, 24, ST, 4); box(b, M, -26.05, 0, 12.95, 22.05, 1.2, 24.05, STONE); box(b, M, -26.2, 12, 12.8, 22.2, 12.3, 24.2, STONE);
  for (let row = 0; row < 3; row++) for (let k = -11; k <= 10; k++) box(b, M, k * 2.1 - 0.22, 2.2 + row * 3.4, 12.96, k * 2.1 + 0.22, 3.2 + row * 3.4, 13.02, lam("edCellWindow", () => ({ color: "#2e2a3a" })));
  { const w = 6.2, sh = new THREE.Shape([new THREE.Vector2(-w, 0), new THREE.Vector2(w, 0), new THREE.Vector2(0, 3.4)]);
    b.add(new THREE.ExtrudeGeometry(sh, { depth: 49, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-26.5, 12, 18.5), TIN, M); }
  // yard dressing (story-neutral prison yard: a cart of firewood, crates, a bench by the wall, a pump)
  cart(b, DH[0] - 9, 0, DH[2] - 12, 0.6); firewood(b, DH[0] - 12, 0, DH[2] - 15.5, 0.2, 11); crate(b, DH[0] + 9, 0, DH[2] - 15.8, 0.3); crate(b, DH[0] + 9.7, 0, DH[2] - 15.2, 1.1, 0.5);
  bench(b, DH[0] - 16, 0, DH[2] - 6, Math.PI / 2, 1.8);
  // r3 (user: "boring"): dressing inside the dive's frame (the lens comes down x 1.8): a bench under the west windows, a
  // water barrel + crates by the wall, a handcart, wall lanterns between the windows, two chimneys + a ridge cap
  bench(b, DH[0] - 3.6, 0, DH[2] - 4.2, 0, 1.6); crate(b, DH[0] - 5.2, 0, DH[2] - 6.2, 0.4); crate(b, DH[0] - 4.6, 0, DH[2] - 6.6, 1.2, 0.45);
  cart(b, DH[0] + 5.6, 0, DH[2] - 8, -0.5);
  { const bm = mm(M, Tm(3.35, 0, -4.35)); b.add(lathe([[0.27, 0], [0.31, 0.2], [0.33, 0.45], [0.31, 0.7], [0.27, 0.9], [0, 0.9]], 18), EM.oak(), bm);
    for (const y of [0.16, 0.74]) b.add(new THREE.TorusGeometry(0.31, 0.018, 6, 24).rotateX(Math.PI / 2), EM.cast(), mm(bm, Tm(0, y, 0))); }
  { const pm = mm(M, Tm(7, 0, -9)); b.add(lathe([[0.16, 0], [0.16, 0.9], [0.12, 0.95], [0.12, 1.25], [0.06, 1.32], [0, 1.32]], 14), EM.cast(), pm); rod(b, pm, V(0, 1.15, 0), V(0.4, 1.0, 0), 0.03, EM.cast()); rod(b, pm, V(0.08, 1.3, 0), V(-0.45, 1.55, 0), 0.025, EM.cast()); }
  // ---- the death house shell: stone outside, gable slate roof ----
  const ex0 = x0 - T, ex1 = x1 + T, ez0 = z0 - T, ez1 = z1 + T;
  { let x = ex0; // south wall, round each cell's back window
    for (const cx of [-5.4, -1.8, DWIN.x]) { const a = cx - DWIN.w / 2, c = cx + DWIN.w / 2;
      box(b, M, x, 0, ez0, a, eaves, z0, ST, 4); box(b, M, a, 0, ez0, c, DWIN.y0, z0, ST, 4); box(b, M, a, DWIN.y1, ez0, c, eaves, z0, ST, 4); x = c; }
    box(b, M, x, 0, ez0, ex1, eaves, z0, ST, 4);
    for (const cx of [-5.4, -1.8, DWIN.x]) { // bars (none on the centre line: the lens threads it), two flat cross bars clear of 1.95
      for (const dx of [-0.25, -0.11, 0.11, 0.25]) rod(b, M, V(cx + dx, DWIN.y0, z0 - 0.15), V(cx + dx, DWIN.y1, z0 - 0.15), 0.017, I);
      for (const y of [1.68, 2.26]) box(b, M, cx - DWIN.w / 2, y - 0.02, z0 - 0.18, cx + DWIN.w / 2, y + 0.02, z0 - 0.12, I);
      box(b, M, cx - DWIN.w / 2 - 0.08, DWIN.y0 - 0.06, ez0 - 0.1, cx + DWIN.w / 2 + 0.08, DWIN.y0, z0, STONE); } // sill
  }
  box(b, M, ex0, 0, z1, ex1, eaves, ez1, ST, 4); // north wall (its high windows are painted dark panes on the inside)
  box(b, M, ex0, 0, ez0, x0, eaves, ez1, ST, 4); // west wall
  box(b, M, x1, 0, ez0, ex1, eaves, 0.7, ST, 4); box(b, M, x1, 0, 1.7, ex1, eaves, ez1, ST, 4); box(b, M, x1, 2.3, 0.7, ex1, eaves, 1.7, ST, 4); // east wall + the door to the chair
  box(b, M, x1 - 0.06, 0, 0.7, x1 + 0.02, 2.3, 1.7, phLam("edDHDoor", "gate", 1.2, 0, () => ({ color: "#4e3324" }))); // the door to the chair (wooden_gate)
  for (const y of [0.4, 1.9]) box(b, M, x1 - 0.09, y, 0.72, x1 - 0.05, y + 0.08, 1.68, EM.cast()); // its iron straps
  box(b, M, x1 - 0.1, 2.3, 0.6, x1 - 0.02, 2.42, 1.8, lam("propDarkWoodTrim", () => ({ color: "#5a3e2c" })));
  box(b, M, ex0 - 0.1, eaves, ez0 - 0.1, ex1 + 0.1, eaves + 0.2, ez1 + 0.1, STONE);
  // a stone plinth (0.8 m, 4 cm proud, cut round nothing: the windows sit above it) and corner quoins (long / short blocks)
  box(b, M, ex0 - 0.04, 0, ez0 - 0.04, ex1 + 0.04, 0.8, ez0, STONE); box(b, M, ex0 - 0.04, 0, ez1, ex1 + 0.04, 0.8, ez1 + 0.04, STONE);
  box(b, M, ex0 - 0.04, 0, ez0, ex0, 0.8, ez1, STONE); box(b, M, ex1, 0, ez0, ex1 + 0.04, 0.8, ez1, STONE);
  for (const [qx, qz, sx, sz] of [[ex0, ez0, 1, 1], [ex1, ez0, -1, 1], [ex0, ez1, 1, -1], [ex1, ez1, -1, -1]] as const)
    for (let k = 0; k < 7; k++) { const y = 0.8 + k * 0.48, L = k % 2 ? 0.35 : 0.62;
      box(b, M, Math.min(qx, qx + sx * L) - 0.04, y + 0.02, Math.min(qz, qz - sz * 0.04), Math.max(qx, qx + sx * L) + 0.04, y + 0.46, Math.max(qz, qz - sz * 0.04), STONE);
      box(b, M, Math.min(qx, qx - sx * 0.04), y + 0.02, Math.min(qz, qz + sz * (0.97 - L)), Math.max(qx, qx - sx * 0.04), y + 0.46, Math.max(qz, qz + sz * (0.97 - L)), STONE); }
  // a cast-iron gutter + downpipe on the south eave (rusty_metal_04)
  box(b, M, ex0 - 0.15, eaves - 0.05, ez0 - 0.3, ex1 + 0.15, eaves + 0.1, ez0 - 0.12, EM.cast());
  rod(b, M, V(ex1 - 0.3, 0, ez0 - 0.2), V(ex1 - 0.3, eaves, ez0 - 0.2), 0.05, EM.cast(), 10);
  { const w = (ez1 - ez0) / 2 + 0.5, sh = new THREE.Shape([new THREE.Vector2(-w, 0), new THREE.Vector2(w, 0), new THREE.Vector2(0, 2.4)]);
    b.add(new THREE.ExtrudeGeometry(sh, { depth: ex1 - ex0 + 1, bevelEnabled: false }).rotateY(Math.PI / 2).translate(ex0 - 0.5, eaves + 0.2, (ez0 + ez1) / 2), TIN, M); }
  for (const x of [-3.6, 0]) sconce(b, lights, mm(M, at(x, 2.9, ez0, 0)), 0.4); // wall lanterns on the south face
  for (const x of [-4.6, 1.2]) { box(b, M, x - 0.35, eaves + 0.6, -0.4, x + 0.35, eaves + 3.2, 0.3, ST, 4); box(b, M, x - 0.42, eaves + 3.2, -0.47, x + 0.42, eaves + 3.36, 0.37, STONE);
    for (const dx of [-0.16, 0.16]) b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.35, 10), lam("edDHPot", () => ({ color: "#b0603e" })), mm(M, Tm(x + dx, eaves + 3.53, -0.05))); }
  box(b, M, ex0 - 0.5, eaves + 2.55, (ez0 + ez1) / 2 - 0.12, ex1 + 0.5, eaves + 2.7, (ez0 + ez1) / 2 + 0.12, EM.cast()); // ridge cap
  // ---- inside: floor, ceiling, plaster over the wainscot on every inner face ----
  b.add(new THREE.PlaneGeometry(x1 - x0, -z0).rotateX(-Math.PI / 2), FL, mm(M, Tm((x0 + x1) / 2, 0.003, z0 / 2))); // the cells
  b.add(new THREE.PlaneGeometry(x1 - x0, z1).rotateX(-Math.PI / 2), FC, mm(M, Tm((x0 + x1) / 2, 0.003, z1 / 2))); // the corridor
  box(b, M, x0 + 0.3, 0.003, 0.75, x1 - 0.3, 0.016, 1.65, phLam("edDHRunner", "carpet", 0.9, 0, () => ({ color: "#5c3430" }))); // the runner
  box(b, M, x0, H, z0, x1, H + 0.06, z1, phLam("edDHCeil", "plasteredWall", 2.0, 0, () => ({ color: "#d2dae0" })));
  for (let x = x0 + 1.2; x < x1 - 0.5; x += 1.2) box(b, M, x - 0.08, H - 0.18, z0, x + 0.08, H, z1, EM.oak()); // dark_wood ceiling beams (one over each partition, none over the corner the lens backs into)
  const lining = (ax: number, az: number, bx: number, bz: number) => { box(b, M, ax, 0, az, bx, 1.1, bz, WN); box(b, M, ax, 1.1, az, bx, H, bz, PL); box(b, M, ax - 0.005, 1.08, az - 0.005, bx + 0.005, 1.14, bz + 0.005, lam("propDarkWoodTrim", () => ({ color: "#5a3e2c" }))); };
  { let x = x0; // the south lining, cut round each window (the lens flies in through the corner one)
    for (const cx of [-5.4, -1.8, DWIN.x]) { const a = cx - DWIN.w / 2, c = cx + DWIN.w / 2;
      lining(x, z0, a, z0 + 0.02); box(b, M, a, 0, z0, c, 1.1, z0 + 0.02, WN); box(b, M, a, 1.1, z0, c, DWIN.y0, z0 + 0.02, PL); box(b, M, a, DWIN.y1, z0, c, H, z0 + 0.02, PL); x = c; }
    lining(x, z0, x1, z0 + 0.02); }
  const liningC = (ax: number, az: number, bx: number, bz: number) => { box(b, M, ax, 0, az, bx, 1.1, bz, WN2); box(b, M, ax, 1.1, az, bx, H, bz, PL); box(b, M, ax - 0.005, 1.08, az - 0.005, bx + 0.005, 1.14, bz + 0.005, lam("propDarkWoodTrim", () => ({ color: "#5a3e2c" }))); };
  liningC(x0, z1 - 0.02, x1, z1); lining(x0, z0, x0 + 0.02, z1); lining(x1 - 0.02, z0, x1, 0.7); lining(x1 - 0.02, 1.7, x1, z1);
  // partitions between the cells (solid, plastered both sides)
  for (const px of [0, -3.6]) { box(b, M, px - 0.1, 0, z0, px + 0.1, H, 0, ST, 4); lining(px - 0.12, z0, px - 0.1, 0); lining(px + 0.1, z0, px + 0.12, 0); }
  // ---- the barred cell fronts (z = 0): rails, posts, round bars every 12 cm; his door open, the others shut ----
  const rails = [0.06, 1.1, H - 0.06];
  for (const [ca, cb] of [[x0, -3.6], [-3.6, 0], [0, x1]] as const) {
    const open = ca === 0, da = open ? DCELL.doorX0 : ca + 1.3, db = open ? DCELL.doorX1 : ca + 2.2;
    for (const x of [ca + 0.05, cb - 0.05, da, db]) box(b, M, x - 0.03, 0, -0.03, x + 0.03, H, 0.03, I);
    for (const y of rails) { // his open door: only the lintel crosses the opening (a rail through it cut his chest)
      if (open && y < 2) { box(b, M, ca, y - 0.03, -0.022, da, y + 0.03, 0.022, I); box(b, M, db, y - 0.03, -0.022, cb, y + 0.03, 0.022, I); }
      else box(b, M, ca, y - 0.03, -0.022, cb, y + 0.03, 0.022, I); }
    for (let x = ca + 0.17; x < cb - 0.1; x += 0.12) { if (open && x > da - 0.04 && x < db + 0.04) continue; rod(b, M, V(x, 0, 0), V(x, H, 0), 0.014, I); }
    if (!open) box(b, M, db - 0.12, 1.0, 0.03, db + 0.02, 1.2, 0.07, I); // the lock box on a shut door
  }
  { // his door leaf: hinged at doorX1, swung 180 deg flat onto the corridor side of the bars east of it
    const lz = 0.07, lw = DCELL.doorX1 - DCELL.doorX0 - 0.02, hx = DCELL.doorX1;
    for (const x of [hx + 0.03, hx + lw]) box(b, M, x - 0.022, 0.03, lz - 0.02, x + 0.022, H - 0.4, lz + 0.02, I);
    for (const y of [0.1, 1.1, H - 0.45]) box(b, M, hx + 0.01, y - 0.028, lz - 0.02, hx + lw + 0.02, y + 0.028, lz + 0.02, I);
    for (let k = 1; k < 7; k++) rod(b, M, V(hx + (k * lw) / 7, 0.03, lz), V(hx + (k * lw) / 7, H - 0.4, lz), 0.014, I);
    box(b, M, hx + lw - 0.14, 1.0, lz + 0.02, hx + lw - 0.02, 1.2, lz + 0.06, I);
  }
  // ---- his cell ----
  { // the bunk: plank top on two trestles, a grey herringbone blanket, a ticking pillow
    const { x0: bx0, x1: bx1, z0: bz0, z1: bz1, top } = DBUNK;
    for (let k = 0; k < 4; k++) box(b, M, bx0 + k * 0.158, top - 0.05, bz0, bx0 + (k + 1) * 0.158 - 0.006, top, bz1, W);
    for (const z of [bz0 + 0.12, bz1 - 0.12]) { box(b, M, bx0 + 0.04, 0, z - 0.04, bx0 + 0.1, top - 0.05, z + 0.04, W); box(b, M, bx1 - 0.1, 0, z - 0.04, bx1 - 0.04, top - 0.05, z + 0.04, W); box(b, M, bx0 + 0.04, 0.16, z - 0.03, bx1 - 0.04, 0.22, z + 0.03, W); }
    const bl = phLam("edBlanket2", "herringbone", 0.5, 0, () => ({ color: "#7d7590" }));
    box(b, M, bx0 + 0.02, top, bz0 + 0.5, bx1 - 0.01, top + 0.05, bz1 - 0.02, bl); box(b, M, bx0 - 0.01, top - 0.28, bz0 + 0.5, bx0 + 0.02, top + 0.05, bz1 - 0.3, bl); // folds hanging over the front edge
    box(b, M, bx0 + 0.08, top, bz0 + 0.06, bx1 - 0.06, top + 0.12, bz0 + 0.42, phLam("edTowel", "linen", 0.35, 0, () => ({ color: "#ece6da" })));
  }
  { // the calendar over the bunk, unlit face (a sign lit from the side goes grey)
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.55), new THREE.MeshBasicMaterial({ map: calendarTex(), toneMapped: true }));
    cal.position.set(...dh(x1 - 0.035, 1.62, -1.15)); cal.rotation.y = -Math.PI / 2; cal.name = "edDHCalendar"; R.add(cal);
    rod(b, M, V(x1 - 0.03, 1.9, -1.15), V(x1 - 0.06, 1.92, -1.15), 0.008, I); // its nail
  }
  { // the last meal by the door: a tin tray, a plate with a gnawed chicken leg + crusts, a coffee mug
    const tm = mm(M, Tm(1.0, 0.004, -0.45)), tin = EM.tin();
    box(b, tm, -0.22, 0, -0.16, 0.22, 0.015, 0.16, tin);
    b.add(lathe([[0, 0], [0.11, 0], [0.13, 0.025], [0, 0.025]], 18), lam("propSteelBasin", () => ({ color: "#e4e2dc" })), mm(tm, Tm(-0.06, 0.015, 0)));
    rod(b, tm, V(-0.12, 0.05, -0.02), V(-0.01, 0.045, 0.04), 0.012, lam("edBone", () => ({ color: "#efe4cc" })), 8);
    for (const [dx, dz] of [[-0.14, -0.03], [0.0, 0.045]]) b.add(new THREE.SphereGeometry(0.02, 8, 6), lam("edBone", () => ({ color: "#efe4cc" })), mm(tm, Tm(dx, 0.052, dz)));
    box(b, tm, 0.0, 0.04, -0.06, 0.07, 0.06, -0.02, lam("edCrust", () => ({ color: "#b8834a" })));
    b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 12), tin, mm(tm, Tm(0.14, 0.065, 0.04)));
  }
  pail(b, mm(M, at(0.4, 0, -0.55, 0.4)));
  box(b, M, 0.1, 1.55, -2.3, 0.32, 1.58, -1.7, W); tinCup(b, mm(M, at(0.2, 1.58, -2.15))); // a shelf + cup on the partition
  box(b, M, 0.14, 1.58, -1.95, 0.26, 1.8, -1.8, phLam("propLeatherBook", "fabricLeather", 0.3, 0, () => ({ color: "#3a2a3a" }))); // his Bible on the shelf
  // ---- the corridor: his stool, the guard's chair + lamp table at the west end, wall lamps, a water pail ----
  { const sm = mm(M, Tm(DSTOOL[0], 0, DSTOOL[1]));
    b.add(new THREE.CylinderGeometry(0.17, 0.165, 0.045, 22), W, mm(sm, Tm(0, 0.4375, 0)));
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5, c = Math.cos(a), s = Math.sin(a), n = ((k + 1) / 3) * TAU + 0.5;
      rod(b, sm, V(0.1 * c, 0.42, 0.1 * s), V(0.19 * c, 0, 0.19 * s), 0.02, W, 8); rod(b, sm, V(0.16 * c, 0.15, 0.16 * s), V(0.16 * Math.cos(n), 0.15, 0.16 * Math.sin(n)), 0.012, W, 6); } }
  bentChair(b, mm(M, at(-6.2, 0, 1.4, Math.PI / 2)));
  { const tt = mm(M, Tm(-6.6, 0, 0.6)); box(b, tt, -0.3, 0.72, -0.25, 0.3, 0.76, 0.25, W); for (const [x, z] of [[-0.26, -0.21], [0.26, -0.21], [-0.26, 0.21], [0.26, 0.21]]) box(b, tt, x - 0.02, 0, z - 0.02, x + 0.02, 0.72, z + 0.02, W); }
  pail(b, mm(M, at(-1.0, 0, 2.05, 0.3)));
  for (const x of [-4.5, -0.6, 2.9]) sconce(b, lights, mm(M, at(x, 2.35, z1, Math.PI)), 0.5);
  // the north wall's high windows: dark panes behind bars (light comes from the cells' south windows)
  for (const x of [-4.5, 0.4]) { box(b, M, x - 0.4, 2.35, z1 - 0.04, x + 0.4, 3.0, z1 - 0.02, lam("edDHHighWin", () => ({ color: "#b9cfe2" }))); for (let k = 0; k < 5; k++) rod(b, M, V(x - 0.32 + k * 0.16, 2.35, z1 - 0.06), V(x - 0.32 + k * 0.16, 3.0, z1 - 0.06), 0.014, I); }
  wallClock(b, mm(M, at(2.9, 2.75, z1 - 0.02, Math.PI))); // the corridor clock, seen over his shoulder from his cell
  radiator(b, mm(M, at(-2.6, 0, z1 - 0.15, Math.PI)), 8);
  coatRack(b, mm(M, at(-6.8, 0, 2.0, 0.6))); spittoon(b, mm(M, at(-5.9, 0, 2.05)));
  for (const y of [0.22, 0.34]) rod(b, M, V(x0 + 0.1, y, z1 - 0.08), V(x1 - 0.1, y, z1 - 0.08), 0.03, EM.cast(), 10); // steam pipes along the north wall
  { // his wash stand on the back wall: basin + jug, a towel; a small family picture on the partition
    const wt = mm(M, Tm(1.15, 0, -3.15)); // under the window, off the corner the lens backs into box(b, wt, -0.25, 0.74, -0.2, 0.25, 0.78, 0.2, EM.oak());
    for (const [x, z] of [[-0.21, -0.16], [0.21, -0.16], [-0.21, 0.16], [0.21, 0.16]]) box(b, wt, x - 0.02, 0, z - 0.02, x + 0.02, 0.74, z + 0.02, EM.oak());
    b.add(lathe([[0.0, 0], [0.1, 0.0], [0.16, 0.07], [0.17, 0.09], [0, 0.09]], 18), lam("propSteelBasin", () => ({ color: "#e4e2dc" })), mm(wt, Tm(-0.05, 0.78, 0)));
    b.add(lathe([[0.06, 0], [0.08, 0.09], [0.045, 0.21], [0.055, 0.26], [0, 0.26]], 14), lam("edJug", () => ({ color: "#d8cfbe" })), mm(wt, Tm(0.16, 0.78, 0.07)));
    box(b, wt, 0.25, 0.45, -0.12, 0.27, 0.76, 0.1, phLam("edTowel", "linen", 0.35, 0, () => ({ color: "#ece6da" })));
    framedPicture(b, mm(M, at(0.115, 1.6, -0.75, Math.PI / 2)), 0.3, 0.38, "portrait");
  }
  const grp = new THREE.Group(); grp.name = "edDeathHouse"; R.add(grp); b.build(grp);
};
