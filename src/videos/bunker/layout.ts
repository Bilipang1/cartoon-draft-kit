// bunker (PLAN v2, 2026-11-20): the backyard cutaway's layout + every mark the cast uses. World metres, y up, lawn y 0.
// The cut: a vertical section face at z = 0 through the Reich Chancellery garden, seen square-on from the master axis (az 0,
// el 0, from +z). Everything underground is behind it (z < 0), open toward the lens; nothing stands in front of it in a
// section framing (the near lawn hides whenever the lens is under the lawn line, set.ts).
// v2 chamber (PLAN v2 World changes 4): shallow (3.5 m) so every piece stands against the back wall in one left-to-right line
// that reads in silhouette from az 0: shaft foot | door in the partition > bean tower > pump + filter > generator > barrels >
// the gooning room at the left end, its plank front facing the lens. Hitler's marks stand in front of the line (z -1 .. -2.6).
import type { Solid } from "../../engine/contact";
type V3 = [number, number, number];

// ---- surface (y 0) ----
export const H0: V3 = [-2.5, 0, -0.6]; // Hitler on the lawn, 1 m left of the hatch
export const HATCH = { x: -1.5, z: -0.6, w: 1.2, hole: 0.8, h: 0.5 }; // concrete collar (0.5 m up), steel lid, ladder down the hole
export const STUB: V3 = [-0.4, 0, -0.75]; // the exhaust pipe's bent stub on the lawn, beside the hatch
export const VENT: V3 = [2.0, 0, -1.6]; // the intake pipe's mushroom vent over the shaft
export const GERMBOMB: V3 = [-4.0, 0, -0.75]; // row 5: his own grey bomb lying on the lawn (centre at its belly)
export const HUG: V3 = [-4.0, 0, -1.45]; // row 5: crouched behind it, hugging it
// ---- the old bunker (Vorbunker): x -3..3.3, floor -5.4, ceiling -3.0, a 3 m concrete slab over it ("ten feet") ----
export const VB = { x0: -3, x1: 3.3, y0: -5.4, y1: -3.0, z1: -2.6 };
export const VB_LAND: V3 = [-1.5, VB.y0, -0.6]; // the ladder foot
export const VB_MIDDLE: V3 = [-0.7, VB.y0, -1.0]; // row 7: arms out, pleased, in the middle of the room
export const VB_STAND: V3 = [0.0, VB.y0, -1.1]; // rows 8-9: raps the ceiling, looks up at the bomb
export const SHOVEL_AT: V3 = [0.75, VB.y0, -2.38]; // the shovel leaning on the back wall
// ---- his shaft: 2.2 m square, centre x +2, from the Vorbunker floor down to -30.5 ("a hundred feet") ----
export const SHAFT = { x0: 0.9, x1: 3.1, z1: -2.2, top: VB.y0, bot: -30.5 };
export const DIG0: V3 = [1.4, VB.y0, -1.3]; // first stroke (row 11)
export const BOTTOM: V3 = [2.0, SHAFT.bot, -1.1]; // hits bottom
// ---- the chamber at its foot (v2): x -9.6..0.4, 3.2 m high, 3.5 m deep; partition x 0.4..0.8 with the steel door; landing x 0.8..4 ----
export const CH = { x0: -9.6, x1: 0.4, y0: SHAFT.bot, y1: SHAFT.bot + 3.2, z1: -3.5 };
export const LAND = { x0: 0.8, x1: 4.0, z1: -3.5 };
export const DOOR = { x: 0.6, z0: -0.6, z1: -1.5 }; // doorway in the partition; the leaf hangs on the back jamb (z1), swings into the chamber
const Y = SHAFT.bot;
export const BACK = -3.0; // the back-wall line (centre of the gear)
export const TOWER: V3 = [-0.4, Y, -2.9]; // the bean-crate tower (0.9 x 1.8 x 0.6)
export const PUMP: V3 = [-1.75, Y, BACK];
export const FILTER: V3 = [-2.5, Y, BACK];
export const GEN_G: V3 = [-3.75, Y, -2.9]; // the generator's place in the line (1.4 x 1.1 x 0.8, long side along x)
export const HIDE28: V3 = [3.55, Y, -3.3], WIPE28: V3 = [-1.3, Y, -1.15], OPEN29: V3 = [-1.45, Y, -1.25]; // row 28: in the landing's back corner (hidden), where he wipes his brow; row 29: behind the open crate
export const GEN_L: V3 = [2.0, Y, -1.8]; // section 1002-1419 (row 26): lowered down his shaft, it stands at the shaft foot on the landing
export const BARREL_ROW: V3[] = [[-4.95, Y, BACK], [-5.6, Y, BACK], [-6.25, Y, BACK], [-6.9, Y, BACK]];
export const GROOM = { x0: -9.6, x1: -7.4, zf: -1.6, door: -8.5 }; // section 1420-1899: the plank front 1.6 m back (built only in rows 32-38) // the gooning room: plank front at z -0.5, door at x -8.5
export const STACK: V3 = [2.6, Y, -2.2]; // the barrel stack on the landing
export const PILE: V3 = [0.0, Y, -2.15]; // the crates delivered beside the tower spot (row 23)
// ---- Hitler's chamber marks (facing the lens) ----
export const FOOT: V3 = [1.1, Y, -1.05]; // gasping at the foot of his shaft (row 15)
export const D: V3 = [-0.45, Y, -0.7]; // inside the doorway, clear of the door leaf's swing
export const DOOR_SIDE: V3 = [-0.05, Y, -2.0]; // beside the doorway, shoving the barrels past (row 22)
export const P: V3 = [-1.15, Y, -2.15]; // at the hand pump (its crank on the pump's right side)
export const STACKER: V3 = [-1.2, Y, -1.9]; // stacking the crates into the tower (row 23)
export const SEAT: V3 = [BARREL_ROW[0][0], Y, BACK]; // he sits on the first barrel of the line
export const SEAT_FRONT: V3 = [BARREL_ROW[0][0], Y, -2.62];
export const GR: V3 = [GROOM.door, Y, GROOM.zf + 0.38]; // in front of the gooning door
export const GR_IN: V3 = [GROOM.door, Y, GROOM.zf - 1.0]; // inside
// ---- 1944: the real second bunker (Fuehrerbunker) study, under the same garden beside the Vorbunker ----
export const ST = { x0: -9.6, x1: -5.4, y0: -12, y1: -9.4, z1: -3.6 };
export const SOFA_FRONT: V3 = [-7.6, ST.y0, -2.6];
// section 1420-1899: the exit blockhouse + cone tower stand right over the 1944 bunker (the real garden exit), in the 1944 framing
export const BLOCKHOUSE: V3 = [0.6, 0, -4.2]; // fix end r1: both just east of the war-room wing (x1 -4), clear of the hatch, so row 39 + the end see them whole
export const CONE: V3 = [-2.7, 0, -3.6];
// ---- the sky: the burst (cartoon licence: ~300 m up, south of the garden so the ground lens by the hatch sees it overhead) ----
export const BURST: V3 = [26, 160, 445]; // section 1420-1899: rows 34-36 frame it (ground lens by the hatch; the crane: the stem at 66 % W)
// ---- section 1420-1899 (rows 30-40): he sits on the 4th barrel (nearest his gooning room); the bean tower + its tin column stand
// in front of the barrels so the macro (row 37) sees the gooning room's curtain + sign behind the tins; HAM = where he hammers ----
export const SEAT4: V3 = [-5.8, SHAFT.bot, -2.0], DRUM4: V3 = [-5.8, SHAFT.bot + 0.29, -2.35], TOWER2: V3 = [-7.0, SHAFT.bot, -0.6], HAM: V3 = [-8.0, SHAFT.bot, -1.25];


// ---- v3: the war room (Reich Chancellery ground floor, garden side): a 9 x 9.6 m room, its glass garden doors on the east wall
// open onto the lawn ~4-5 m from the hatch (shots 5 > 6 run through them) ----
export const WR = { x0: -13, x1: -4, z0: -10.2, z1: -0.6, h: 4.2, doorZ0: -5.9, doorZ1: -4.1 };
export const TABLE: V3 = [-9.0, 0, -6.0]; // the long war table (4 x 0.8 x 1.6, long along x) with the miniature Berlin on it
// hook r4 (9:16 frame): a huddle so three fit tall: Hitler in front, the generals 0.3 m behind at his shoulders; GEN_B left, GEN_A right (PLAN row 2)
export const GEN_A_AT: V3 = [-8.38, 0, -7.8], HIT_WR: V3 = [-9.0, 0, -7.55], GEN_B_AT: V3 = [-9.62, 0, -7.8]; // shot 1, behind the table
export const CHAIR_H: V3 = [-7.45, 0, -7.25]; // shot 5: his chair behind the table's free east end (the miniature covers the rest)
export const GEN_B_5: V3 = [-6.5, 0, -7.0]; // shot 5: standing at the table's east end beside him
export const DOORS: V3 = [WR.x1, 0, (WR.doorZ0 + WR.doorZ1) / 2];
export const MAP = { x0: -10.8, x1: -4.6, y0: 1.0, y1: 3.7, z: WR.z0 + 0.15 + 0.06 }; // r3: in FRONT of the wall lining (z0 + T/2 + 0.04); at z0 + 0.06 the map, arrows + icon sat inside the wall
// ---- v3: the US assembly lab (Los Alamos 1945), far off in its own place ----
export const LB: V3 = [-300, -200, 0];
export const lab = (x: number, z: number, y = 0): V3 => [LB[0] + x, LB[1] + y, LB[2] + z];
export const BOMB_CRADLE = lab(0, -4.2); // the bomb on its wheeled cradle (long axis x, nose +x)
// r3b: shot 3's working marks at the bomb's two far corners (beyond its ends, never behind it), turned 3/4 to the lens:
// SCI_A at the tail fins, SCI_B at the nose casing; shot 4's marks (the hug in front) unchanged
export const SCI_A_3 = lab(-1.75, -3.2), SCI_B_3 = lab(1.9, -4.95), SCI_A_4 = lab(-0.95, -1.55), SCI_B_4 = lab(-0.45, -1.5); // fix lab r3: the hug in its own frame, west of the cradle // fix lab r1: the hug low in front, under Hitler's theft (the lens high behind them, south)
// // r6 (9:16): the hug in front of the bomb's nose, Hitler's theft stacked above them in depth
export const LABDOOR = lab(2.2, -6.5);
export const HANDLE_4 = lab(2.85, -4.2); // fix lab r3: 0.4 m behind the grip (cradle x 2.45, 0.95 m up)
// // row 8: where he grabs the cradle's pull handle (east end, clear of the bomb's nose)
/** row 8: the chalkboard on its easel, front-left of the hug, turned 37 deg between the lens and the scientists */
export const BOARD = { at: lab(-1.6, -1.3), yaw: 0.5, w: 0.6, h: 0.55, y: 1.45 }; // fix lab r3: beside the hug, turned to them + the lens
// // fix lab r1: upper-left over the hug, clear of Hitler (screen-right) and the chain
// // r7: on a tall easel in front of the bomb, facing the lens: the hug looks at it, the drawing reads whole
/** row 8: the chain from the cradle's south-east foot to a floor ring */
export const CHAIN_A = lab(1.72, -3.55, 0.3), CHAIN_B = lab(2.05, -1.8, 0.02); // fix lab r3: the chain runs toward the lens to a ring in the near floor // fix lab r1: the ring between the hug's heads and Hitler's feet
// ---- v3: a Berlin street (rocket city.ts, its group at (10, 0, -112) turned 90 deg: the street runs along world x at z -112) ----
export const STREET_Z = -112;
// ---- PLAN v4 row 2: where he stands for the cartoon build (beside the hatch, north-west of it) ----
export const BUILD: V3 = [-2.7, 0, -2.3];
/** rows 3-6 (r6): the build spot west of the hatch, the lens south of both */
export const BUILD2: V3 = [-2.8, 0, -0.75];
/** rows 9-10 (r6): Hitler in the near chair on the table's south side, facing the wall map; GEN_B across the table */
export const SEAT9: V3 = [-7.6, 0, -4.5], GEN_B_9: V3 = [-6.75, 0, -6.6]; // r7: GEN_B at the table's NE end

// ---- PLAN ## Solids (same names, real sizes): fit() / detour() read these; the world builds a mesh of the same name ----
const box = (name: string, cx: number, y0: number, cz: number, w: number, h: number, d: number, seat = false): Solid =>
  ({ kind: "box", name, c: [cx, y0 + h / 2, cz], h: [w / 2, h / 2, d / 2], seat });
export const S = {
  hatch: box("hatch", HATCH.x, 0, HATCH.z, 1.2, 0.5, 1.2),
  hatchladder: box("hatchladder", HATCH.x, -5.4, -0.93, 0.5, 5.4, 0.15),
  vtable: box("vtable", -2.1, VB.y0, -2.1, 1.4, 0.75, 0.8),
  shaft: box("shaft", 2.0, SHAFT.bot, -1.1, 2.2, 25.1, 2.2),
  shaftladder: box("shaftladder", 2.6, SHAFT.bot, -2.125, 0.5, 25.1, 0.15),
  partitionA: box("partition", 0.6, Y, -0.3, 0.4, 3.2, 0.6),
  partitionB: box("partition", 0.6, Y, -2.5, 0.4, 3.2, 2.0),
  steeldoor: box("steeldoor", 0.5, Y, -1.05, 0.2, 1.9, 0.9),
  pump: box("pump", PUMP[0], Y, PUMP[2], 0.6, 1.1, 0.5),
  filter: box("filter", FILTER[0], Y, FILTER[2], 0.5, 1.3, 0.5),
  generator: box("generator", GEN_L[0], Y, GEN_L[2], 1.4, 1.1, 0.8),
  crates: box("crates", PILE[0], Y, PILE[2], 0.9, 0.9, 1.4),
  beans: box("beans", TOWER[0], Y, TOWER[2], 0.9, 2.1, 0.6), // row 29: 7 crates, higher than him (PLAN 1.8)
  barrel: box("barrel", SEAT[0], Y, SEAT[2], 0.6, 0.9, 0.6, true),
  barrel4: box("barrel", DRUM4[0], Y, DRUM4[2], 0.88, 0.58, 0.58, true), // rows 30-32: the 4th drum lying on its side, his seat
  beans2: box("beans", TOWER2[0], Y, TOWER2[2], 0.9, 2.1, 0.6), // rows 30-40: 4 crates + the 4-tin column
  barrelstack: box("barrelstack", STACK[0], Y, STACK[2], 1.8, 1.8, 1.2),
  posts: [-7.25, -4.55].map((x) => box("posts", x, Y, -3.38, 0.2, 3.2, 0.2)),
  gwallL: box("gwall", -9.37, Y, GROOM.zf, 0.9, 2.6, 0.12), // section 1420-1899: either side of the 0.84 m doorway (x -8.92..-8.08)
  gwallR: box("gwall", -7.63, Y, GROOM.zf, 0.9, 2.6, 0.12),
  gdoor: box("gdoor", GROOM.door, Y, GROOM.zf, 0.8, 1.9, 0.06),
  sofa: box("sofa", -7.6, ST.y0, -3.1, 2.0, 0.85, 0.9, true),
  wartable: box("wartable", TABLE[0], 0, TABLE[2], 4, 0.8, 1.6),
  miniature: box("miniature", TABLE[0], 0.8, TABLE[2], 2.4, 0.2, 1.4),
  chair: box("chair", CHAIR_H[0], 0, CHAIR_H[2], 0.5, 0.95, 0.5, true),
  gardendoors: box("gardendoors", DOORS[0], 0, DOORS[2], 0.2, 2.6, 1.8),
  cradle: box("cradle", BOMB_CRADLE[0], LB[1], BOMB_CRADLE[2], 3.6, 1.8, 1.6),
  workbench: box("workbench", LB[0] - 3.6, LB[1], LB[2] - 5.6, 2, 0.9, 0.8),
  labdoor: box("labdoor", LABDOOR[0], LB[1], LABDOOR[2], 1, 2.1, 0.1),
  chalkboard: box("chalkboard", BOARD.at[0], LB[1], BOARD.at[2] - 0.05, BOARD.w, BOARD.y + BOARD.h / 2, 0.2),
  desk: box("desk", -6.0, ST.y0, -1.6, 1.5, 0.78, 0.8),
};
export const SOLID_LIST: Solid[] = [S.hatch, S.hatchladder, S.vtable, S.shaft, S.shaftladder, S.partitionA, S.partitionB,
  S.steeldoor, S.pump, S.filter, S.generator, S.crates, S.beans, S.beans2, S.barrel, S.barrel4, S.barrelstack, ...S.posts, S.gwallL, S.gwallR, S.gdoor, S.sofa, S.desk, S.wartable, S.miniature, S.chair, S.gardendoors, S.cradle, S.workbench, S.labdoor, S.chalkboard];
