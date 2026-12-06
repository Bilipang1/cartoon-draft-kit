// The Sicily world v1 (2026-11-06): a Byzantine-Arab hill castle c. 1040, its town, the road, the plain with the Viking
// camp, olive hills, the sea and Mount Etna. Built from the user's reference paintings (out/harald/refs, sheets in
// out/harald/study): 05/22 the gate (a round arch of big voussoirs, two iron-studded plank leaves, square merlons, ivy),
// 06/07 the castle on its rock (honey limestone, square + round towers, battered bases), 08/09/23/24/28 the town
// (whitewash + ochre plaster over stone, flat roofs and low red-tile roofs, outside stairs, balconies, pergola vines,
// pots, a well), 03/17 the church (a cross-in-square with a tiled drum dome, banded brick-and-stone walls, cypress +
// olive), 10/11/13 the wall-walk, 19 the hills (olive, cypress, stone pine, dry-stone terraces, Etna smoking), 25 the
// camp (A-frame tents with crossed gable boards, shield racks, fire rings), 12/14/16/18/20/21 the props (canopy, coffin
// on its bier, iron bar, banners, ladders, shields, arrows, the ram). Left out on purpose: prickly pear (ref 06: a
// New World plant), the portcullis (refs 08/09: the saga's gate is held open by a bar).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, nearLens, inTheWay } from "./build";
import { ctex, rep, rng, stoneHD, planksHD, roofHD, cobbleHD, jit } from "./paint";
import { refTree, barkM, groundCover } from "./trees3d";
import * as D from "./dress";
import { NOINK } from "./ink";
import { untone } from "./shade";
import { buildChurchIn } from "./church_in";
import * as K from "./kit3d";
const ROCK_GEO = D.ROCK_GEO;
import {
  FLOOR_C, WALL_Z, WALL_T, WALL_H, WALK_Y, CX0, CX1, CZ0, GATE_W, GATE_H, GH_Z0, GH_Z1, GT_X, GT_H, DOOR_Z, GATE_COFFIN, CHURCH, PIAZZA, GRAVE, PIT, MEM_LADDERS, LAD_TILT, ladAt, SKIN, LEAF_JAM,
  STAIR_X0, STAIR_X1, POSTERN, PLAIN_Y, CAN_HZ, CAN_HX, pathX, pathSlope, gY, HEAP, BENCH7, C_REST, TR_Y, CAMP, CHIEF_TENT, CAMP_COFFIN, ROAD_COFFIN, cliffZ, SPY_DOZE, flapPoint, CHIEF_W, CHIEF_L, CHIEF_H, TDOOR_Z, TDOOR_HW,
} from "./story";
import { SEA_Y, buildSea, buildCliff, buildSpray, buildGold, buildDust } from "./sea";
export { SEA_Y };

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const at = (x: number, y: number, z: number, yaw = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s));
const atS = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(sx, sy, sz));
const mm4 = (a: THREE.Matrix4, b: THREE.Matrix4) => a.clone().multiply(b);
const atE = (x: number, y: number, z: number, e: THREE.Euler, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(e), V(s, s, s));
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0, bottom = false) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, bottom), m);

/** engine hooks read by cast.ts / world.ts (the night torches, the waving pennants) */
export const BRAZIERS: [number, number, number][] = [];
export const LANTERNS: [number, number, number][] = [];
export const FIRES: [number, number, number, number][] = [];
export const CANDLES: [number, number, number][] = [];
export const GLINTS: [number, number, number, number][] = [];
export const PENNANTS: THREE.Mesh[] = [];

// ---------------- painted surfaces ----------------
/** honey limestone ashlar (refs 05/07/22): long warm blocks, cream to ochre, a few rust + grey stones */
const LIME = ["#d6c29e", "#cbb28a", "#e0cfae", "#c2aa86", "#d2bc98", "#bca58a", "#dac6a6"]; // v5: less orange (refs ~31 % orange+yellow, v4 60 %)
const ASHLAR = ["#c4b8a2", "#b8ae9c", "#d0c4ae", "#aca496", "#c2b298", "#a6a09a", "#cabca4", "#b6aea4"]; // v5: warm grey limestone, a hint of honey
/** weathered ashlar (refs 05/07/22, verifier v2: "flat even yellow brick"): uneven courses, mixed block lengths, chipped
 *  corners, pits, rain stains under the joints, moss in them */
// v4 (user on v3: walls read as tiny-brick wallpaper): 2048 px per 4.5 m tile, so a block is 0.6-1.3 m long and a course
// 0.38-0.55 m tall like the refs' castle stone; each block painted as a chunky stone (dark ink joint, sunlit top + left
// edge, shaded bottom + right, a few chips and pits), weathering blotches that run across blocks, rain streaks, moss
const LIME_W = 2048;
// user 2026-11-06: "the castle looks too uniform, the refs' textures look unique": walls, towers and the old keep each get
// their own stone (palette, course height, block length, weathering); keys differ in length + first letter (ctex seeds on them)
const STONE_V = [
  // user: "I meant the castle video" = ref 07 (the jar video): clean light cream-grey blocks of mixed size, a few blue-grey
  // ones, crisp joints, little moss or streaking
  { key: "sicAshlarHD4", pal: ["#e2d2b4", "#d6c4a4", "#eadcc0", "#cdb898", "#dccaa8", "#c8b494", "#e4d4b6", "#d2bea0", "#bfc0c0"], row: [170, 250], w: [240, 620], blot: 16, streak: 12, moss: 5 }, // curtain walls: warm beige (v9 verifier split)
  { key: "TowerAshlar7x", pal: ["#d8d2c8", "#cac6c0", "#e0dace", "#c2c0bc", "#d0cabe", "#b8bcc2", "#d6d0c4", "#b4b8be"], row: [200, 300], w: [320, 740], blot: 16, streak: 10, moss: 3 }, // towers: cool grey-white
  { key: "oldRubbleAshlar", pal: ["#c8c4bc", "#bcb8b0", "#d2ccc0", "#b0b2b6", "#c6bcaa", "#a8acb4", "#d0c6b4", "#9ea2aa"], row: [120, 190], w: [170, 420], blot: 24, streak: 18, moss: 10 }, // the old keep + the passage: smaller, greyer
];
/** the town's arms over the gate (ref 07's plaque): a red heater shield with a gold cross and four gold crescents */
const emblemTex = () => ctex("emblemShieldGate", 256, 320, (g) => {
  g.beginPath(); g.moveTo(28, 20); g.lineTo(228, 20); g.lineTo(228, 150); g.quadraticCurveTo(228, 260, 128, 305); g.quadraticCurveTo(28, 260, 28, 150); g.closePath();
  g.fillStyle = "#e2b14a"; g.fill(); g.save(); g.clip(); g.fillStyle = "#b8323a"; g.fillRect(40, 32, 176, 270); g.restore();
  g.fillStyle = "#f0c860"; g.fillRect(116, 50, 24, 210); g.fillRect(60, 110, 136, 24);
  for (const [x, y] of [[80, 76], [176, 76], [80, 196], [176, 196]]) { g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2); g.fill(); g.fillStyle = "#b8323a"; g.beginPath(); g.arc(x + 7, y - 4, 15, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f0c860"; }
  g.strokeStyle = "#5a1a22"; g.lineWidth = 6; g.beginPath(); g.moveTo(28, 20); g.lineTo(228, 20); g.lineTo(228, 150); g.quadraticCurveTo(228, 260, 128, 305); g.quadraticCurveTo(28, 260, 28, 150); g.closePath(); g.stroke();
});
/** blue slate shingles for the tower roofs (ref 07: cones on round towers, pyramids on square ones) */
const slateHD = () => ctex("SlateRoofShingle", 512, 512, (g, r) => {
  g.fillStyle = "#3e4a68"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) { const y = row * 32, off = (row % 2) * 16;
    for (let x = -off; x < 512; x += 32) { g.fillStyle = jit(r, ["#5a6a8e", "#52618a", "#62729a", "#4c5a80"][Math.floor(r() * 4)], 0.06); g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 31, y); g.lineTo(x + 31, y + 20); g.quadraticCurveTo(x + 16, y + 34, x + 1, y + 20); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 3, y + 2, 26, 4); } }
});
const limestone = (v: 0 | 1 | 2 = 0) => ctex(STONE_V[v].key, LIME_W, LIME_W, (g, r) => {
  const S = LIME_W, P = STONE_V[v], PAL = P.pal;
  g.fillStyle = "#6e5e4e"; g.fillRect(0, 0, S, S);
  const rows: number[] = []; for (let y = 0; y < S - 300; ) { const h = Math.round(U(r, P.row[0], P.row[1])); rows.push(h); y += h; } rows.push(S - rows.reduce((a, c) => a + c, 0));
  let y = 0;
  for (const h of rows) {
    for (let x = -U(r, 0, 300); x < S; ) { const w = U(r, P.w[0], P.w[1]), col = jit(r, PAL[Math.floor(r() * PAL.length)], 0.12, 7, 0.22), c = U(r, 8, 22), j = 7;
      for (const X of x + w > S ? [x, x - S] : x < 0 ? [x, x + S] : [x]) {
        const path = () => { g.beginPath(); g.moveTo(X + j + c, y + j); g.lineTo(X + w - j - c * 0.6, y + j + U(r, -2, 2)); g.lineTo(X + w - j, y + j + c); g.lineTo(X + w - j + U(r, -3, 1), y + h - j - c * 0.5); g.lineTo(X + w - j - c, y + h - j); g.lineTo(X + j + c * 0.4, y + h - j); g.lineTo(X + j, y + h - j - c * 0.6); g.lineTo(X + j + U(r, -1, 3), y + j + c * 0.7); g.closePath(); };
        path(); g.fillStyle = col; g.fill();
        g.save(); path(); g.clip();
        const gr = g.createLinearGradient(X, y, X + w * 0.3, y + h); gr.addColorStop(0, "rgba(255,248,226,.32)"); gr.addColorStop(0.35, "rgba(255,248,226,0)"); g.fillStyle = gr; g.fillRect(X, y, w, h);
        g.fillStyle = "rgba(255,250,232,.38)"; g.fillRect(X, y, w, 16); g.fillRect(X, y, 12, h);
        g.fillStyle = "rgba(64,46,40,.26)"; g.fillRect(X, y + h - 34, w, 34); g.fillRect(X + w - 22, y, 22, h);
        for (let k = 0; k < 9; k++) { const px = X + U(r, 20, w - 20), py = y + U(r, 20, h - 20), pr = U(r, 3, 9); g.fillStyle = "rgba(80,62,52,.35)"; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill(); g.fillStyle = "rgba(255,248,230,.3)"; g.beginPath(); g.arc(px - 1.5, py - 1.5, pr * 0.5, 0, TAU); g.fill(); }
        if (r() < 0.35) { g.strokeStyle = "rgba(70,54,46,.5)"; g.lineWidth = 3; g.beginPath(); let cx = X + U(r, 30, w - 30), cy = y + 12; g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += U(r, -26, 26); cy += h / 5; g.lineTo(cx, cy); } g.stroke(); } // a crack
        g.restore();
        path(); g.strokeStyle = "rgba(52,36,34,.8)"; g.lineWidth = 6; g.stroke();
      }
      x += w; }
    y += h; }
  for (let i = 0; i < P.blot; i++) { const x = U(r, 0, S), yy = U(r, 0, S), rad = U(r, 160, 420), gr = g.createRadialGradient(x, yy, 0, x, yy, rad), c = r() < 0.5 ? "120,96,70" : r() < 0.5 ? "150,140,128" : "196,150,96"; gr.addColorStop(0, `rgba(${c},.22)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, yy - rad, rad * 2, rad * 2); } // weathering across the blocks
  for (let i = 0; i < P.streak; i++) { const x = U(r, 0, S), y0 = U(r, 0, S * 0.7), gr = g.createLinearGradient(0, y0, 0, y0 + 620); gr.addColorStop(0, "rgba(70,62,58,.3)"); gr.addColorStop(1, "rgba(70,62,58,0)"); g.fillStyle = gr; g.fillRect(x, y0, U(r, 18, 60), 620); } // rain streaks
  for (let i = 0; i < P.moss; i++) { const x = U(r, 0, S), yy = U(r, 0, S); for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? "rgba(92,122,58,.55)" : "rgba(124,146,70,.5)"; g.beginPath(); g.ellipse(x + U(r, -70, 70), yy + U(r, -20, 20), U(r, 10, 28), U(r, 6, 14), 0, 0, TAU); g.fill(); } } // moss in the joints
});
/** rough rubble field stones (the hill rock, the house walls under the plaster) */
const rubbleHD = (key: string, cols: string[], mortar: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = mortar; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; ) {
    const h = U(r, 46, 90);
    for (let x = U(r, -60, 0); x < 1024; ) {
      const w = U(r, 60, 160), col = jit(r, cols[Math.floor(r() * cols.length)], 0.12, 6, 0.2), cx = x + w / 2, cy = y + h / 2, ph = r() * 6;
      for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
        const X = cx + ox, Y = cy + oy;
        if (X < -100 || X > 1124 || Y < -100 || Y > 1124) continue;
        g.beginPath();
        for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, rr = 1 + 0.12 * Math.sin(k * 2.3 + ph); g.lineTo(X + Math.cos(a) * (w / 2 - 5) * rr, Y + Math.sin(a) * (h / 2 - 5) * rr); }
        g.closePath(); g.fillStyle = col; g.fill();
        g.save(); g.clip();
        g.fillStyle = "rgba(255,250,235,0.25)"; g.fillRect(X - w / 2, Y - h / 2, w, h * 0.22);
        g.fillStyle = "rgba(70,52,40,0.22)"; g.fillRect(X - w / 2, Y + h * 0.26, w, h * 0.3);
        g.restore();
        g.strokeStyle = "rgba(80,62,50,0.45)"; g.lineWidth = 2.2; g.stroke();
      }
      x += w + U(r, 4, 10);
    }
    y += h + U(r, 3, 8);
  }
});
const rockHD = () => rubbleHD("sicRockHD", ["#bfa98a", "#ab9576", "#cdb898", "#9f8a70", "#c2a682", "#b0a090"], "#8e7a64");
/** lime plaster (refs 23/28): whitewash or ochre, soft stains, flakes where the stone shows through, a damp base */
const plasterHD = (key: string, base: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,.08)" : "rgba(255,252,240,.14)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 160), U(r, 20, 90), U(r, 0, 3), 0, TAU); g.fill(); }
  for (let i = 0; i < 9; i++) { // patches of bare stone where the plaster fell off
    const x = U(r, 0, 1024), y = U(r, 0, 1024), w = U(r, 50, 130), h = U(r, 30, 80);
    g.fillStyle = "rgba(150,120,95,.55)"; g.beginPath(); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; g.lineTo(x + Math.cos(a) * w * (0.7 + 0.3 * r()), y + Math.sin(a) * h * (0.7 + 0.3 * r())); } g.closePath(); g.fill();
    for (let k = 0; k < 5; k++) { g.fillStyle = jit(r, "#c4a67e", 0.1); g.beginPath(); g.ellipse(x + U(r, -w / 2, w / 2), y + U(r, -h / 2, h / 2), U(r, 12, 24), U(r, 8, 14), 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(80,60,45,.4)"; g.lineWidth = 2; g.stroke(); }
  }
  for (let i = 0; i < 14; i++) { const x = U(r, 0, 1024), gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "rgba(110,90,70,0)"); gr.addColorStop(1, "rgba(110,90,70,.12)"); g.fillStyle = gr; g.fillRect(x, U(r, 0, 500), U(r, 6, 18), 1024); } // rain streaks
});
/** Byzantine banded masonry (ref 03, Sicilian cross-in-square churches): honey stone blocks each framed in thin red
 *  brick, a triple brick course every few rows */
// v4 (v3 read as an orange brick box): 1024 px per 4 m; big honey stones (0.8 x 0.45 m) in a thin red brick frame,
// a double brick band every third course, so the wall reads as warm stone with red lines like ref 03
const banded = () => ctex("sicBandedHD4", 1024, 1024, (g, r) => {
  g.fillStyle = "#a85a3c"; g.fillRect(0, 0, 1024, 1024);
  const course = (y: number, h: number, off: number) => {
    for (let x = off - 204.8; x < 1024 + 204.8; x += 204.8) { const col = jit(r, LIME[Math.floor(r() * LIME.length)], 0.09, 6, 0.18);
      for (const X of [x, x - 1024, x + 1024]) { if (X > 1024 || X + 204.8 < 0) continue;
        g.fillStyle = col; g.fillRect(X + 9, y + 9, 186, h - 18);
        g.fillStyle = "rgba(255,248,228,.3)"; g.fillRect(X + 9, y + 9, 186, 9); g.fillRect(X + 9, y + 9, 8, h - 18);
        g.fillStyle = "rgba(90,56,42,.22)"; g.fillRect(X + 9, y + h - 26, 186, 17);
        for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(110,78,60,.25)"; g.beginPath(); g.arc(X + U(r, 20, 185), y + U(r, 18, h - 18), U(r, 2, 5), 0, TAU); g.fill(); }
        g.strokeStyle = "rgba(60,34,30,.7)"; g.lineWidth = 3; g.strokeRect(X + 9, y + 9, 186, h - 18); } }
  };
  const brickBand = (y: number) => { for (let k = 0; k < 2; k++) for (let x = (k % 2) * 32; x < 1024; x += 64) { g.fillStyle = jit(r, "#c0603e", 0.12); g.fillRect(x + 2, y + k * 16 + 2, 60, 12); g.strokeStyle = "rgba(60,30,26,.5)"; g.lineWidth = 1.5; g.strokeRect(x + 2, y + k * 16 + 2, 60, 12); } };
  // 4 m = 1024 px: 7 courses of 128 px + 4 brick bands of 32 px = 1024 (seamless vertically)
  let y = 0;
  for (let c = 0; c < 7; c++) { course(y, 128, (c % 2) * 102.4); y += 128; if (c % 2 === 0) { brickBand(y); y += 32; } }
});
/** dry Sicilian ground (ref 19): olive-green grass with golden dry patches, earth + stones, a few flowers */
const groundHD = () => ctex("sicGroundHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#62944a"; g.fillRect(0, 0, 1024, 1024); // v5: a fresh spring green (v4 olive measured as yellow: 55 % of shot 1)
  for (let i = 0; i < 34; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = U(r, 90, 260), gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() < 0.2 ? "160,150,90" : r() < 0.6 ? "72,122,64" : "120,150,70"; gr.addColorStop(0, `rgba(${c},.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let i = 0; i < 4200; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), k = r(); g.strokeStyle = k < 0.4 ? "rgba(52,96,48,.5)" : k < 0.75 ? "rgba(150,186,96,.45)" : "rgba(96,140,70,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -4, 4), y - U(r, 8, 15)); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = jit(r, "#b9a68a", 0.15); g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 3, 8), U(r, 2, 5), U(r, 0, 3), 0, TAU); g.fill(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = ["#f4f0e0", "#f2d24a", "#b98ae0", "#e05a4a"][i % 4]; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), 2.6, 0, TAU); g.fill(); }
});
/** the road: packed pale earth with wheel ruts, pebbles and stone edges */
const roadHD = () => ctex("sicRoadHD", 512, 1024, (g, r) => {
  g.fillStyle = "#c9ad86"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,118,88,.25)" : "rgba(230,214,186,.3)"; g.beginPath(); g.ellipse(U(r, 0, 512), U(r, 0, 1024), U(r, 6, 26), U(r, 4, 12), U(r, 0, 3), 0, TAU); g.fill(); }
  for (const x of [170, 342]) { g.strokeStyle = "rgba(130,100,75,.35)"; g.lineWidth = 14; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  for (let i = 0; i < 260; i++) { const x = U(r, 0, 512), y = U(r, 0, 1024), s = U(r, 3, 9); g.fillStyle = jit(r, "#bfae94", 0.15); g.beginPath(); g.ellipse(x, y, s, s * 0.7, U(r, 0, 3), 0, TAU); g.fill(); g.strokeStyle = "rgba(90,70,55,.35)"; g.lineWidth = 1.2; g.stroke(); }
  for (const x0 of [0, 470]) for (let y = 0; y < 1024; ) { const h = U(r, 40, 80); g.fillStyle = jit(r, "#b8a486", 0.12); g.beginPath(); g.ellipse(x0 + 21, y + h / 2, 22, h / 2 - 3, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(80,62,50,.45)"; g.lineWidth = 2; g.stroke(); y += h; }
});
/** big worn paving flags (ref 17's forecourt, the wall-walk) */
const flagsHD = () => ctex("sicFlagsHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#9a8468"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; ) { const h = U(r, 110, 170); for (let x = U(r, -80, 0); x < 1024; ) { const w = U(r, 120, 220); g.fillStyle = jit(r, ["#d2c6b0", "#c6b8a2", "#d8ccb8", "#beb09c"][Math.floor(r() * 4)], 0.08); g.fillRect(x + 4, y + 4, w - 8, h - 8); g.fillStyle = "rgba(255,250,235,.16)"; g.fillRect(x + 4, y + 4, w - 8, 10); for (let k = 0; k < 3; k++) { g.strokeStyle = "rgba(120,96,72,.25)"; g.lineWidth = 1.5; g.beginPath(); const sx = x + U(r, 10, w - 10), sy = y + U(r, 10, h - 10); g.moveTo(sx, sy); g.lineTo(sx + U(r, -30, 30), sy + U(r, -30, 30)); g.stroke(); } x += w; } y += h; }
});
/** a round-arched door: plank leaf in a dressed stone frame (houses, church, postern) */
const archDoorTex = (key: string, wood: string, frame: string) => ctex(key, 256, 384, (g) => {
  g.fillStyle = frame; g.fillRect(0, 0, 256, 384);
  for (let k = 0; k < 9; k++) { const a = Math.PI + (Math.PI * k) / 9; g.strokeStyle = "rgba(90,70,50,.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); g.stroke(); }
  g.fillStyle = wood; g.beginPath(); g.moveTo(28, 384); g.lineTo(28, 128); g.arc(128, 128, 100, Math.PI, 0); g.lineTo(228, 384); g.closePath(); g.fill();
  g.save(); g.clip(); g.strokeStyle = "rgba(40,25,20,.55)"; g.lineWidth = 3; for (let x = 28; x < 228; x += 25) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 384); g.stroke(); }
  g.fillStyle = "#3a3440"; for (const y of [170, 300]) { g.fillRect(28, y, 200, 10); for (let x = 40; x < 228; x += 28) { g.beginPath(); g.arc(x, y + 5, 3, 0, TAU); g.fillStyle = "#6a6470"; g.fill(); g.fillStyle = "#3a3440"; } }
  g.beginPath(); g.arc(190, 250, 8, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; g.beginPath(); g.moveTo(28, 384); g.lineTo(28, 128); g.arc(128, 128, 100, Math.PI, 0); g.lineTo(228, 384); g.stroke();
});
/** a small window: dark opening, a stone sill, wooden shutters (green / blue / brown, refs 08/23) */
const winTex = (key: string, shut: string, arch = false) => ctex(key, 256, 256, (g) => {
  g.fillStyle = "#d9c49e"; g.fillRect(40, 28, 176, 200);
  const hole = () => { g.beginPath(); if (arch) { g.moveTo(70, 216); g.lineTo(70, 96); g.arc(128, 96, 58, Math.PI, 0); g.lineTo(186, 216); } else g.rect(70, 50, 116, 166); g.closePath(); };
  hole(); const gr = g.createLinearGradient(0, 40, 0, 216); gr.addColorStop(0, "#3a3048"); gr.addColorStop(1, "#1e1626"); g.fillStyle = gr; g.fill();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 5; hole(); g.stroke();
  for (const [x0, x1] of [[10, 66], [190, 246]]) { g.fillStyle = shut; g.fillRect(x0, 48, x1 - x0, 170); g.strokeStyle = "rgba(30,25,30,.6)"; g.lineWidth = 2.5; for (let y = 60; y < 216; y += 16) { g.beginPath(); g.moveTo(x0 + 4, y); g.lineTo(x1 - 4, y); g.stroke(); } g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 4; g.strokeRect(x0, 48, x1 - x0, 170); }
  g.fillStyle = "#c9b48c"; g.fillRect(56, 214, 144, 18); g.strokeStyle = "rgba(36,22,38,.8)"; g.lineWidth = 3; g.strokeRect(56, 214, 144, 18);
}); // transparent outside the frame: alphaTest cuts the corners
/** an arrow slit with a splayed stone frame */
const slitTex = () => ctex("sicSlit", 64, 256, (g) => {
  g.fillStyle = "#c9ad80"; g.fillRect(14, 10, 36, 236);
  g.fillStyle = "#1e1626"; g.fillRect(26, 22, 12, 212);
  g.strokeStyle = "rgba(36,22,38,.85)"; g.lineWidth = 3; g.strokeRect(26, 22, 12, 212);
});
/** the gate leaves (refs 05/14/22): vertical oak planks, three iron straps with rivet rows, studs, a ring handle */
const gateLeafHD = () => ctex("sicGateLeaf", 512, 1024, (g, r) => {
  g.fillStyle = "#6e4a32"; g.fillRect(0, 0, 512, 1024);
  for (let x = 0; x < 512; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); const c = jit(r, "#8a5e3e", 0.12); gr.addColorStop(0, c); gr.addColorStop(0.5, jit(r, "#9a6a46", 0.1)); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(x + 2, 0, 60, 1024);
    for (let k = 0; k < 14; k++) { g.strokeStyle = "rgba(60,38,26,.35)"; g.lineWidth = 1.5; const y = U(r, 0, 1024); g.beginPath(); g.moveTo(x + U(r, 6, 58), y); g.quadraticCurveTo(x + 32, y + U(r, 30, 80), x + U(r, 6, 58), y + U(r, 90, 180)); g.stroke(); }
    g.fillStyle = "rgba(30,18,14,.75)"; g.fillRect(x, 0, 3, 1024); }
  for (const y of [120, 500, 880]) { g.fillStyle = "#3c3842"; g.fillRect(0, y, 512, 46); g.fillStyle = "#58545e"; g.fillRect(0, y, 512, 8); for (let x = 20; x < 512; x += 40) { g.fillStyle = "#8a8692"; g.beginPath(); g.arc(x, y + 24, 7, 0, TAU); g.fill(); g.fillStyle = "#2a262e"; g.beginPath(); g.arc(x + 1.5, y + 26, 3, 0, TAU); g.fill(); } }
  for (let y = 220; y < 860; y += 90) for (let x = 40; x < 512; x += 110) if (y < 480 || y > 560) { g.fillStyle = "#4a4652"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.fillStyle = "#8a8692"; g.beginPath(); g.arc(x - 2, y - 2, 4, 0, TAU); g.fill(); }
  g.strokeStyle = "#2a262e"; g.lineWidth = 10; g.beginPath(); g.arc(430, 640, 34, 0, TAU); g.stroke();
});
/** canvas for the tents + the canopy: undyed linen with seams, patches and stains */
const canvasHD = (key: string, base: string, stripe?: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  if (stripe) for (let x = 0; x < 512; x += 128) { g.fillStyle = stripe; g.fillRect(x, 0, 52, 512); }
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,100,70,.1)" : "rgba(255,250,235,.12)"; g.beginPath(); g.ellipse(U(r, 0, 512), U(r, 0, 512), U(r, 20, 70), U(r, 10, 40), U(r, 0, 3), 0, TAU); g.fill(); }
  for (let x = 0; x < 512; x += 85) { g.strokeStyle = "rgba(90,70,50,.4)"; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.setLineDash([]);
  for (let i = 0; i < 3; i++) { const x = U(r, 40, 440), y = U(r, 40, 440), w = U(r, 40, 80); g.fillStyle = jit(r, base, 0.12); g.fillRect(x, y, w, w * 0.8); g.strokeStyle = "rgba(90,70,50,.5)"; g.setLineDash([4, 4]); g.strokeRect(x, y, w, w * 0.8); g.setLineDash([]); }
});
/** the canopy's valance (ref 12): cream linen, a gold embroidered scroll band, a gold tassel fringe (alpha below) */
const valanceTex = () => ctex("sicValance", 1024, 192, (g) => {
  g.fillStyle = "#f3ead6"; g.fillRect(0, 0, 1024, 120);
  g.fillStyle = "#d8a83e"; g.fillRect(0, 8, 1024, 10); g.fillRect(0, 104, 1024, 10);
  g.strokeStyle = "#c9993c"; g.lineWidth = 6; for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 62); g.bezierCurveTo(x + 30, 20, x + 60, 100, x + 96, 62); g.bezierCurveTo(x + 110, 46, x + 124, 56, x + 128, 62); g.stroke(); g.fillStyle = "#e2b14a"; g.beginPath(); g.ellipse(x + 64, 62, 9, 14, 0, 0, TAU); g.fill(); }
  for (let x = 6; x < 1024; x += 22) { g.strokeStyle = "#d8a83e"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 114); g.lineTo(x, 168); g.stroke(); g.fillStyle = "#c08a2e"; g.beginPath(); g.ellipse(x, 172, 6, 10, 0, 0, TAU); g.fill(); }
});
/** banners on poles (ref 18): Harald's raven (cream, black raven, a torn red hem) and the Byzantine red + gold cross */
const bannerTex = (raven: boolean) => ctex(raven ? "sicRavenBanner" : "sicByzBanner", 256, 512, (g) => {
  const pts: [number, number][] = raven ? [[0, 0], [256, 0], [256, 430], [226, 500], [196, 440], [150, 512], [118, 452], [70, 506], [40, 440], [0, 480]] : [[0, 0], [256, 0], [256, 420], [128, 512], [0, 420]];
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = raven ? "#efe6cf" : "#a8283a"; g.fill();
  g.save(); g.clip();
  if (raven) {
    g.fillStyle = "#a8323a"; g.fillRect(0, 400, 256, 112);
    g.fillStyle = "#2a2030"; g.beginPath(); // the raven, wings spread
    const P: [number, number][] = [[128, 130], [26, 110], [50, 170], [34, 190], [96, 200], [104, 300], [128, 270], [152, 300], [160, 200], [222, 190], [206, 170], [230, 110]];
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(134, 118, 22, 20, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(150, 112); g.lineTo(178, 120); g.lineTo(150, 128); g.fill();
    for (let k = 0; k < 8; k++) { g.fillStyle = "#c9b48a"; g.fillRect(0, 20 + k * 3, 256, 1); }
  } else {
    g.fillStyle = "#e2b14a"; g.fillRect(0, 14, 256, 12); g.fillRect(104, 90, 48, 260); g.fillRect(40, 160, 176, 46);
    for (const [x, y] of [[128, 90], [128, 350], [40, 183], [216, 183]]) { g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); }
  }
  g.restore();
  g.strokeStyle = "rgba(36,22,38,.85)"; g.lineWidth = 5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
});
/** Norse shield faces for the racks + the debris (sheet 15/20): painted planks, an iron boss */
const shieldTex = (k: number) => ctex("sicShield" + k, 256, 256, (g) => {
  const P = [["#f2ead8", "#b8323a"], ["#3f7a4a", "#b8323a"], ["#3f8a5a", "#f2ead8"], ["#b8323a", "#2a2030"], ["#8a6a4a", "#5a4030"]][k % 5];
  g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fillStyle = P[0]; g.fill(); g.save(); g.clip();
  if (k % 5 === 4) { for (let x = 0; x < 256; x += 32) { g.fillStyle = jit(rng(k * 7 + x), "#8a6a4a", 0.12); g.fillRect(x, 0, 30, 256); } g.fillStyle = "rgba(30,20,20,.45)"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(40 + (i * 53) % 180, 40 + (i * 97) % 180, 7 + (i % 3) * 4, 0, TAU); g.fill(); } } // a battered, charred one
  else if (k % 2) { g.fillStyle = P[1]; g.fillRect(104, 0, 48, 256); g.fillRect(0, 104, 256, 48); }
  else for (let q = 0; q < 4; q++) { g.fillStyle = P[1]; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 126, q * TAU / 4, q * TAU / 4 + 0.75); g.closePath(); g.fill(); }
  g.strokeStyle = "rgba(60,40,30,.35)"; g.lineWidth = 2; for (let x = 32; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.restore();
  g.lineWidth = 12; g.strokeStyle = "#6f7782"; g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.stroke();
  g.fillStyle = "#aeb6c2"; g.beginPath(); g.arc(128, 128, 26, 0, TAU); g.fill(); g.fillStyle = "#e6ecf4"; g.beginPath(); g.arc(120, 120, 8, 0, TAU); g.fill();
});

/** a small painted icon (the Virgin and Child in gold, ref 03's roadside shrines) */
const iconTex = () => ctex("sicIconT", 128, 160, (g) => {
  g.fillStyle = "#d8a83e"; g.fillRect(0, 0, 128, 160); g.fillStyle = "#7a2a2a"; g.fillRect(10, 10, 108, 140);
  g.fillStyle = "#e8c060"; g.beginPath(); g.arc(64, 54, 30, 0, TAU); g.fill(); g.fillStyle = "#2a3a7a"; g.beginPath(); g.moveTo(24, 150); g.quadraticCurveTo(64, 60, 104, 150); g.fill();
  g.fillStyle = "#f0d8b8"; g.beginPath(); g.arc(64, 56, 16, 0, TAU); g.fill(); g.fillStyle = "#e8c060"; g.beginPath(); g.arc(80, 96, 12, 0, TAU); g.fill(); g.fillStyle = "#f0d8b8"; g.beginPath(); g.arc(80, 97, 7, 0, TAU); g.fill();
  g.strokeStyle = "#3a2420"; g.lineWidth = 4; g.strokeRect(2, 2, 124, 156);
});
/** trampled camp earth: a soft-edged patch of dry dirt, boot marks, a few pebbles (alpha fades to the grass) */
const dirtTex = () => ctex("sicDirt", 512, 512, (g, r) => {
  const gr = g.createRadialGradient(256, 256, 60, 256, 256, 256); gr.addColorStop(0, "rgba(158,128,90,.92)"); gr.addColorStop(0.6, "rgba(150,122,86,.7)"); gr.addColorStop(1, "rgba(150,122,86,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 200; g.fillStyle = r() < 0.5 ? "rgba(110,86,60,.3)" : "rgba(196,170,128,.3)"; g.beginPath(); g.ellipse(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, U(r, 3, 12), U(r, 2, 6), r() * 3, 0, TAU); g.fill(); }
});

// ---------------- materials ----------------
const M = {
  lime: () => lam("sicLime", () => ({ map: limestone() })),
  limeT: () => lam("sicLimeT", () => ({ map: limestone(1) })),
  limeO: () => lam("sicLimeO", () => ({ map: limestone(2) })),
  rock: () => lam("sicRock", () => ({ map: rockHD() })),
  banded: () => lam("sicBanded", () => ({ map: banded() })),
  white: () => lam("sicWhite", () => ({ map: plasterHD("sicWhiteHD", "#eee4cf") })),
  ochre: () => lam("sicOchre", () => ({ map: plasterHD("sicOchreHD", "#ddb47a") })),
  pink: () => lam("sicPink", () => ({ map: plasterHD("sicPinkHD", "#e2bfa0") })),
  tile: () => lam("sicTile", () => ({ map: roofHD("#c0603e"), side: THREE.DoubleSide })),
  ground: () => lam("sicGround", () => ({ map: groundHD() })),
  road: () => lam("sicRoad", () => ({ map: roadHD() })),
  flags: () => lam("sicFlags", () => ({ map: flagsHD() })),
  cobble: () => lam("sicCobble", () => ({ map: cobbleHD() })),
  wood: () => lam("oakHD", () => ({ map: planksHD() })),
  dark: () => lam("sicDarkWood", () => ({ color: "#5a3e2c" })),
  iron: () => lam("darkIron", () => ({ color: "#3e3a44" })),
  gold: () => lam("sicGold", () => ({ color: "#d8a83e" })),
  leaf: () => lam("gateLeaf", () => ({ map: gateLeafHD() })),
  slit: () => lam("sicSlitM", () => ({ map: slitTex(), transparent: true, alphaTest: 0.5 })),
  canvas: () => lam("sicCanvas", () => ({ map: canvasHD("sicCanvasHD", "#b9a27a"), side: THREE.DoubleSide })),
  chiefCanvas: () => lam("sicChief", () => ({ map: canvasHD("sicChiefHD", "#cdb88e"), side: THREE.DoubleSide })),
  linen: () => lam("sicLinen", () => ({ map: canvasHD("sicLinenHD", "#f3ead6"), side: THREE.DoubleSide })),
  valance: () => lam("sicValanceM", () => ({ map: valanceTex(), transparent: true, alphaTest: 0.45, side: THREE.DoubleSide })),
  ash: () => lam("sicAsh", () => ({ color: "#6a6470" })),
  char: () => lam("sicChar", () => ({ color: "#3a3034" })),
  water: () => lam("sicSea", () => ({ color: "#4f95c8" })),
  ivy: () => lam("sicIvy", () => ({ color: "#5a8a3a" })),
};

// ---------------- the terrain ----------------
/** the rendered ground: gY plus soft noise away from the walls + the road; a coast falling to the sea in the east */
const noise2 = (x: number, z: number) => Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.038 - 0.7) * 1.6 + Math.sin(x * 0.11 + z * 0.07) * 0.7 + Math.sin(x * 0.23 - z * 0.19) * 0.25;
const coast = (x: number) => (x < 150 ? 0 : -24 * Math.min(1, (x - 150) / 70));
/** the ground without the sea (scene C: the cliff builder samples it along the shore) */
const landY = (x: number, z: number) => {
  const dx = Math.max(0, Math.abs(x) - 34), dz = Math.max(0, z - 30, CZ0 - 4 - z), d = Math.hypot(dx, dz);
  const road = Math.abs(x - pathX(z)) < 7 && z > 20 && z < 150 ? 1 - Math.max(0, Math.abs(x - pathX(z)) - 4) / 3 : 0;
  const far = Math.min(1, Math.max(0, (d - 4) / 14)) * (1 - road), hills = Math.max(0, Math.hypot(x, z - 60) - 220) * 0.12; // the ground rises into hills far out
  return gY(x, z) + noise2(x, z) * far + Math.min(60, hills) + coast(x);
};
/** scene C: seaward of the shore the ground is the seabed (the cliff mesh covers the step) */
export const terrainY = (x: number, z: number) => (z < cliffZ(x) ? SEA_Y - 12 : landY(x, z));
const inSea = (x: number, z: number, m = 4) => z < cliffZ(x) + m;
const buildTerrain = (b: Batch) => {
  const S = 900, n = 300, g = new THREE.PlaneGeometry(S, S, n, n).rotateX(-Math.PI / 2).translate(30, 0, 60);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), inside = x > CX0 - 0.5 && x < CX1 + 0.5 && z > CZ0 - 0.5 && z < WALL_Z + 1; p.setY(i, inside ? -0.05 : terrainY(x, z)); uv.setXY(i, x / 14, z / 14); }
  g.computeVertexNormals();
  b.add(g, M.ground());
  // scene C: the sea is its own mesh now (sea.ts: waves, surf, glints), north, west and east of the headland
  // the road: a ribbon on the ground from the gate down to the camp
  const pos: number[] = [], uvs: number[] = [], idx: number[] = []; let k = 0;
  for (let z = GH_Z1; z <= 150; z += 1, k++) {
    const x = pathX(z), dxdz = (pathX(z + 0.5) - pathX(z - 0.5)), nl = Math.hypot(1, dxdz), ox = 2.6 / nl, oz = -2.6 * dxdz / nl;
    for (const s of [-1, 1]) { const X = x + s * ox, Z = z + s * oz; pos.push(X, terrainY(X, Z) + 0.05, Z); uvs.push(s < 0 ? 0 : 1, z / 10); }
    if (k) idx.push(2 * k - 2, 2 * k, 2 * k - 1, 2 * k - 1, 2 * k, 2 * k + 1);
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); rg.setIndex(idx); rg.computeVertexNormals();
  b.add(rg, M.road());
};
/** the castle's rock (refs 06/07): big weathered boulders round the wall feet, half sunk, none on the gate apron or the road */
const rockSkirt = (b: Batch) => {
  const r = rng(71), geo = ROCK_GEO;
  const ring: [number, number][] = [];
  for (let x = CX0 - 2; x <= CX1 + 2; x += 3.2) { ring.push([x, CZ0 - 3.5]); ring.push([x, WALL_Z + 3.2]); }
  for (let z = CZ0; z <= WALL_Z; z += 3.2) { ring.push([CX0 - 3.5, z]); ring.push([CX1 + 3.5, z]); }
  for (const [x0, z0] of ring) {
    if (z0 > WALL_Z && Math.abs(x0) < 11) continue; // the gate apron stays clear
    if (z0 > WALL_Z && x0 < -8 && x0 > -26) continue; // r1: the ladder wall (memory + timelapse) stays clear
    const x = x0 + U(r, -1.2, 1.2), z = z0 + U(r, -1.0, 1.4), s = U(r, 1.6, 3.4);
    if (nearLens(x, z, s + 1.2, 8)) continue;
    b.add(geo, M.rock(), new THREE.Matrix4().compose(V(x, terrainY(x, z) - 0.3 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(U(r, -0.3, 0.3), U(r, 0, TAU), U(r, -0.3, 0.3))), V(s * U(r, 1, 1.6), s, s * U(r, 0.9, 1.4))));
  }
};

// ---------------- the castle ----------------
/** square merlons along a parapet line from (x0, z0) to (x1, z1) on the outer edge; tops at y + h */
const merlons = (b: Batch, x0: number, z0: number, x1: number, z1: number, y: number, m: THREE.Material, w = 1.05, gap = 0.75, h = 1.0, t = 0.62) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor((L + gap) / (w + gap))), yaw = Math.atan2(x1 - x0, z1 - z0), used = n * w + (n - 1) * gap, s0 = (L - used) / 2 + w / 2;
  const rr = rng(Math.abs(Math.round(x0 * 7 + z0 * 13 + y * 3)) + 5); // user: less uniform: heights + widths vary, ~1 in 9 hacked down by the siege
  for (let i = 0; i < n; i++) { const s = (s0 + i * (w + gap)) / L, x = x0 + (x1 - x0) * s, z = z0 + (z1 - z0) * s, broken = rr() < 0.11, hh = h * (broken ? U(rr, 0.42, 0.66) : U(rr, 0.9, 1.1)), ww = w * U(rr, 0.9, 1.06);
    b.add(boxGeo(V(-t / 2, 0, -ww / 2), V(t / 2, hh, ww / 2), 1.2), m, broken ? at(x, y, z, yaw).multiply(new THREE.Matrix4().makeRotationX(U(rr, -0.08, 0.08))) : at(x, y, z, yaw)); }
};
/** the battered talus along a wall foot from A to B (both at the outer face, y = base), splaying 1.1 m outward along
 *  (nx, nz) at the bottom and meeting the face 3.2 m up (refs 06/07) */
const talus = (b: Batch, A: THREE.Vector3, B: THREE.Vector3, nx: number, nz: number) => {
  const o = V(nx * 1.1, 0, nz * 1.1), up = V(0, 3.2, 0), L = A.distanceTo(B);
  b.add(quad(A.clone().add(o), B.clone().add(o), B.clone().add(up), A.clone().add(up), L / 4.5, 0.75), lam("sicLimeDS", () => ({ map: limestone(2), color: "#c4bcb4", side: THREE.DoubleSide }))); // v9: a darker base course
};
/** one curtain wall along x (outer face toward +z when out = 1) or along z: a battered base, the wall, the wall-walk,
 *  the parapet with merlons on the outer edge, arrow slits on the outer face */
const curtainX = (b: Batch, x0: number, x1: number, zc: number, out: 1 | -1) => {
  const zi = zc - out * WALL_T / 2, zo = zc + out * WALL_T / 2, lo = Math.min(zi, zo), hi = Math.max(zi, zo), base = Math.min(terrainY((x0 + x1) / 2, zo + out * 1.5), 0) - 1.5;
  box(b, x0, base, lo, x1, WALK_Y, hi, M.lime(), 4.5, true);
  talus(b, V(x0, base, zo), V(x1, base, zo), 0, out);
  const pz0 = out > 0 ? hi - 0.62 : lo, pz1 = out > 0 ? hi : lo + 0.62;
  box(b, x0, WALK_Y, pz0, x1, WALK_Y + 1.0, pz1, M.lime(), 4.5); // the breastwork
  merlons(b, x0 + 0.4, (pz0 + pz1) / 2, x1 - 0.4, (pz0 + pz1) / 2, WALK_Y + 1.0, M.lime());
  box(b, x0, WALK_Y, Math.min(pz0, pz1) - (out > 0 ? WALL_T - 0.62 : -0.62), x1, WALK_Y + 0.06, out > 0 ? pz0 : lo + WALL_T, M.flags(), 3.5); // walk paving
  for (let x = x0 + 3; x < x1 - 2; x += 5.5) D.slit3D(b, x, WALK_Y - 2.4, zo + out * 0.02, out > 0 ? 0 : Math.PI);
  if (out < 0) for (let x = x0 + 8.75; x < x1 - 6; x += 11) buttress(b, x, zo, 0, out, base, WALK_Y - 2.0, Math.abs(Math.round(x * 3 + zc)) + 1); // north wall only: the south face stays clear for the ladders
};
const curtainZ = (b: Batch, z0: number, z1: number, xc: number, out: 1 | -1) => {
  const xi = xc - out * WALL_T / 2, xo = xc + out * WALL_T / 2, lo = Math.min(xi, xo), hi = Math.max(xi, xo), base = Math.min(terrainY(xo + out * 1.5, (z0 + z1) / 2), 0) - 1.5;
  box(b, lo, base, z0, hi, WALK_Y, z1, M.lime(), 4.5, true);
  const px0 = out > 0 ? hi - 0.62 : lo, px1 = out > 0 ? hi : lo + 0.62;
  box(b, px0, WALK_Y, z0, px1, WALK_Y + 1.0, z1, M.lime(), 4.5);
  merlons(b, (px0 + px1) / 2, z0 + 0.4, (px0 + px1) / 2, z1 - 0.4, WALK_Y + 1.0, M.lime());
  box(b, lo, WALK_Y, z0, hi, WALK_Y + 0.06, z1, M.flags(), 3.5);
  for (let z = z0 + 3; z < z1 - 2; z += 5.5) D.slit3D(b, xo + out * 0.02, WALK_Y - 2.4, z, out > 0 ? Math.PI / 2 : -Math.PI / 2);
  for (let z = z0 + 8.75; z < z1 - 6; z += 11) buttress(b, xo, z, out, 0, base, WALK_Y - 2.0, Math.abs(Math.round(z * 3 + xc)) + 1);
  talus(b, V(xo, base, z0), V(xo, base, z1), out, 0);
};
/** a battered buttress pier on a wall's outer face at (x, z), outward (ox, oz) (ref 07: the faces are broken by piers) */
const buttress = (b: Batch, x: number, z: number, ox: number, oz: number, base: number, top: number, seed: number) => {
  const rr = rng(seed), Dp = U(rr, 1.1, 1.5), W = U(rr, 1.4, 2.0), t = top - U(rr, 0, 1.4), sh = new THREE.Shape();
  sh.moveTo(0, base); sh.lineTo(Dp, base); sh.lineTo(Dp * 0.82, t - Dp * 1.1); sh.lineTo(0, t); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2), uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4.5, uv.getY(i) / 4.5);
  b.add(g, M.limeO(), at(x, 0, z, -Math.atan2(oz, ox))); // local +x turns to the outward normal
};
/** a square tower (gate towers, mid-wall towers, the keep): the shaft, a string course, slits, a merlon crown + flagpole */
const squareTower = (b: Batch, x0: number, z0: number, x1: number, z1: number, h: number, pennant?: string, root?: THREE.Object3D, o: { v?: 0 | 1 | 2; corbel?: boolean; roof?: boolean; plinth?: boolean } = {}) => {
  const sm = o.v === 2 ? M.limeO() : o.v === 0 ? M.lime() : M.limeT();
  const base = Math.min(terrainY((x0 + x1) / 2, z1 + 1.5), terrainY((x0 + x1) / 2, z0 - 1.5), 0) - 1.5;
  box(b, x0, base, z0, x1, h, z1, sm, 4.5, true);
  { // v9 verifier: big corner quoins (alternate long + short faces) and a darker battered base course
    const qm = lam("sicQuoin", () => ({ map: limestone(1), color: "#fbf8f2" })), bm = lam("sicLimeBase", () => ({ map: limestone(2), color: "#c4bcb4" }));
    let k = 0; for (let y = Math.max(base, -1.5); y < h - 1.1; y += 0.82, k++) for (const [cx0, cz0, sx, sz] of [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]] as const) {
      const lx = k % 2 ? 1.05 : 0.6, lz = k % 2 ? 0.6 : 1.05, ax = cx0 - sx * 0.05, bx = cx0 + sx * lx, az = cz0 - sz * 0.05, bz = cz0 + sz * lz; // one block per corner per course, 5 cm proud of both faces
      box(b, Math.min(ax, bx), y + 0.03, Math.min(az, bz), Math.max(ax, bx), y + 0.79, Math.max(az, bz), qm, 1.4); }
    if (o.plinth !== false) box(b, x0 - 0.35, base, z0 - 0.35, x1 + 0.35, Math.max(base + 1.2, Math.min(terrainY((x0 + x1) / 2, z1 + 1.5), 0) + 1.1), z1 + 0.35, bm, 4.5, true);
  }
  box(b, x0 - 0.18, h - 0.3, z0 - 0.18, x1 + 0.18, h, z1 + 0.18, sm, 4.5); // the string course under the crown
  box(b, x0, h, z0, x1, h + 0.06, z1, M.flags(), 3.5);
  if (o.roof) { const hw2 = Math.max(x1 - x0, z1 - z0) / 2 + 0.45, rh = hw2 * 2.1; b.add(new THREE.ConeGeometry(hw2 * Math.SQRT2, rh, 4, 1).rotateY(Math.PI / 4).translate(0, rh / 2, 0), lam("sicSlate4", () => ({ map: rep(slateHD(), 3, 2) })), at((x0 + x1) / 2, h, (z0 + z1) / 2)); }
  else { const t = 0.5; box(b, x0, h, z0, x1, h + 0.9, z0 + t, sm, 4.5); box(b, x0, h, z1 - t, x1, h + 0.9, z1, sm, 4.5); box(b, x0, h, z0 + t, x0 + t, h + 0.9, z1 - t, sm, 4.5); box(b, x1 - t, h, z0 + t, x1, h + 0.9, z1 - t, sm, 4.5);
  merlons(b, x0 + 0.3, z0 + 0.25, x1 - 0.3, z0 + 0.25, h + 0.9, sm, 1.0, 0.7, 1.0, 0.5); merlons(b, x0 + 0.3, z1 - 0.25, x1 - 0.3, z1 - 0.25, h + 0.9, sm, 1.0, 0.7, 1.0, 0.5);
  merlons(b, x0 + 0.25, z0 + 0.3, x0 + 0.25, z1 - 0.3, h + 0.9, sm, 1.0, 0.7, 1.0, 0.5); merlons(b, x1 - 0.25, z0 + 0.3, x1 - 0.25, z1 - 0.3, h + 0.9, sm, 1.0, 0.7, 1.0, 0.5); }
  if (o.corbel) { // machicolation corbels under the crown (refs 05/06), on each face
    for (const [ax, az, bx, bz, nx, nz] of [[x0, z1, x1, z1, 0, 1], [x0, z0, x1, z0, 0, -1], [x1, z0, x1, z1, 1, 0], [x0, z0, x0, z1, -1, 0]] as const) {
      const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.85), yaw = Math.atan2(nx, nz);
      for (let k = 1; k < n; k++) { const u = k / n; b.add(boxGeo(V(-0.15, -0.75, -0.05), V(0.15, 0, 0.32), 1.2), sm, at(ax + (bx - ax) * u, h - 0.3, az + (bz - az) * u, yaw)); } } }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const fy of [h * 0.45, h * 0.72]) { D.slit3D(b, cx, fy, z1 + 0.02, 0); D.slit3D(b, cx, fy, z0 - 0.02, Math.PI); D.slit3D(b, x1 + 0.02, fy, cz, Math.PI / 2); D.slit3D(b, x0 - 0.02, fy, cz, -Math.PI / 2); }
  if (pennant && root) flagPole(b, root, cx, o.roof ? h + (Math.max(x1 - x0, z1 - z0) / 2 + 0.45) * 2.1 - 0.1 : h + 0.06, cz, pennant);
};
const roundTower = (b: Batch, x: number, z: number, r: number, h: number, pennant?: string, root?: THREE.Object3D, o: { base?: number; v?: 1 | 2; corbel?: boolean; roof?: boolean } = {}) => {
  const base = o.base ?? terrainY(x, z) - 2.5, v = o.v ?? 1, cm = v === 2 ? M.limeO() : M.limeT(), pr = o.corbel ? r + 0.32 : r, nc = Math.round((TAU * r) / 0.85);
  b.add(new THREE.CylinderGeometry(r, o.base !== undefined ? r : r * 1.12, h - base, 32, 1, false).translate(0, (h - base) / 2, 0), lam("sicLimeTower" + v, () => ({ map: rep(limestone(v), Math.max(2, Math.round((TAU * r) / 4.5)), 3.3) })), at(x, base, z));
  if (o.corbel) for (let k = 0; k < nc; k++) { const a = (k / nc) * TAU; b.add(boxGeo(V(-0.15, -0.75, -0.05), V(0.15, 0, 0.36), 1.2), cm, at(x + Math.cos(a) * r, h - 0.3, z + Math.sin(a) * r, Math.PI / 2 - a)); }
  if (o.roof) { // ref 07: a blue slate cone with a small overhang over a plain band; the flag on its tip
    const rr0 = pr + 0.5, rh = rr0 * 2.3;
    b.add(new THREE.CylinderGeometry(pr + 0.12, pr + 0.12, 0.7, 32, 1, true).translate(0, h + 0.05, 0), cm, at(x, 0, z));
    b.add(new THREE.ConeGeometry(rr0, rh, 32, 1).translate(0, rh / 2, 0), lam("sicSlateC" + Math.round(r), () => ({ map: rep(slateHD(), Math.max(3, Math.round((TAU * rr0) / 2.2)), 3) })), at(x, h + 0.4, z));
    if (pennant && root) flagPole(b, root, x, h + 0.4 + rh - 0.15, z, pennant);
    if (o.base === undefined) for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.4; D.slit3D(b, x + Math.cos(a) * (r + 0.05), h * 0.6, z + Math.sin(a) * (r + 0.05), Math.PI / 2 - a); }
    return;
  }
  b.add(new THREE.CylinderGeometry(pr + 0.2, pr + 0.2, 0.3, 32, 1, true).translate(0, h - 0.15, 0), cm, at(x, 0, z));
  b.add(new THREE.CylinderGeometry(pr, pr, 0.9, 32, 1, true).translate(0, h + 0.45, 0), cm, at(x, 0, z));
  b.add(new THREE.CircleGeometry(pr, 32).rotateX(-Math.PI / 2), M.flags(), at(x, h + 0.06, z));
  const n = Math.max(6, Math.round((TAU * pr) / 1.9)), rr = rng(Math.abs(Math.round(x * 5 + z * 11)) + 9);
  for (let k = 0; k < n; k++) { const a = (k / n) * TAU, hh = rr() < 0.1 ? U(rr, 0.45, 0.7) : U(rr, 0.92, 1.1); b.add(boxGeo(V(-0.5, 0, -0.32), V(0.5, hh, 0.32), 1.2), cm, at(x + Math.cos(a) * (pr - 0.32), h + 0.9, z + Math.sin(a) * (pr - 0.32), Math.PI / 2 - a)); }
  if (o.base === undefined) for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.4; D.slit3D(b, x + Math.cos(a) * (r + 0.05), h * 0.6, z + Math.sin(a) * (r + 0.05), Math.PI / 2 - a); }
  if (pennant && root) flagPole(b, root, x, h + 0.06, z, pennant);
};
const flagPole = (b: Batch, root: THREE.Object3D, x: number, y: number, z: number, col: string) => {
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 4.2, 8).translate(0, 2.1, 0), M.dark(), at(x, y, z));
  b.add(new THREE.SphereGeometry(0.12, 10, 8), M.gold(), at(x, y + 4.25, z));
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.62, 12, 1).translate(1.3, 0, 0), lam("sicPennant" + col, () => ({ color: col, side: THREE.DoubleSide })));
  pen.position.set(x, y + 3.75, z); root.add(pen); PENNANTS.push(pen);
};
/** ivy (refs 05/22): clumps of small leaf blobs climbing a wall face from the foot */
const IVY_GEO = new THREE.IcosahedronGeometry(1, 2);
const ivy = (b: Batch, x: number, y: number, z: number, nx: number, nz: number, h: number, seed: number) => {
  const r = rng(seed), mats = [lam("sicIvy0", () => ({ color: "#4f7f36" })), lam("sicIvy1", () => ({ color: "#6a9a44" })), lam("sicIvy2", () => ({ color: "#3f6a32" }))];
  const tx = -nz, tz = nx, q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(nx, 0, nz));
  // stems are clamped to +-1.1 m: unclamped ones wandered into the gate mouth (floating blobs, verifier v2)
  for (let st = 0; st < 3; st++) { let o = U(r, -0.8, 0.8); // a few stems wandering up the face, leaf clumps along them, fuller at the foot
    for (let i = 0; i < 22; i++) { const t = i / 21, yy = y + t * h * U(r, 0.75, 1.0); o = Math.max(-1.1, Math.min(1.1, o + U(r, -0.25, 0.25) + (t < 0.3 ? U(r, -0.3, 0.3) : 0))); const s0 = U(r, 0.16, 0.34) * (1.15 - 0.6 * t);
      for (let k = 0; k < 2; k++) b.add(IVY_GEO, mats[(i + k + st) % 3], new THREE.Matrix4().compose(V(x + tx * (o + U(r, -0.3, 0.3)) + nx * 0.1, yy + U(r, -0.2, 0.2), z + tz * (o + U(r, -0.3, 0.3)) + nz * 0.1), q, V(s0 * U(r, 1, 1.5), s0, s0 * 0.4))); } }
};

/** the gatehouse (refs 05/22): two square towers, the arch of big voussoirs, the vaulted passage, the two leaves (open,
 *  folded back against the passage walls), a wooden tympanum above them, the cobbled floor */
const gatehouse = (b: Batch, root: THREE.Object3D) => {
  const hw = GATE_W / 2, sp = GATE_H - hw; // the arch springs at sp, apex at GATE_H
  squareTower(b, -GT_X, GH_Z0, -hw, GH_Z1, GT_H, "#a8283a", root, { v: 1, corbel: true, plinth: false }); // no plinth: it would jut into the passage
  squareTower(b, hw, GH_Z0, GT_X, GH_Z1, GT_H + 1.4, "#a8283a", root, { v: 1, corbel: true, roof: true, plinth: false }); // user: not twins (ref 07 roofs)
  // the block over the passage: front + back faces with the arch cut out, the walk on top
  const front = (z: number, depth: number) => {
    const W2 = hw + 0.3, sh = new THREE.Shape(); sh.moveTo(-W2, 0); sh.lineTo(-hw, 0); sh.lineTo(-hw, sp); sh.absarc(0, sp, hw, Math.PI, 0, true); sh.lineTo(hw, 0); sh.lineTo(W2, 0); sh.lineTo(W2, WALK_Y + 1.67); sh.lineTo(-W2, WALK_Y + 1.67); sh.closePath(); // sceneA v5: 7 cm over the fill top (z-fight flicker)
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 18 });
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4.5, uv.getY(i) / 4.5);
    b.add(g, M.lime(), at(0, 0, z));
  };
  front(GH_Z1 - 0.9, 0.9); front(GH_Z0, 0.9);
  box(b, -hw, WALK_Y + 0.6, GH_Z0, hw, WALK_Y + 1.6, GH_Z1, M.lime(), 4.5); // the fill between
  merlons(b, -hw + 0.3, GH_Z1 - 0.31, hw - 0.3, GH_Z1 - 0.31, WALK_Y + 1.6, M.lime());
  // the voussoir ring on the outer face (big wedge stones, ref 05)
  const vm = lam("sicVouss", () => ({ map: stoneHD("sicVoussHD", ["#e4d0a6", "#d6bd90", "#ccb184"], "#9a8260") }));
  for (let k = 0; k < 13; k++) { const a0 = Math.PI - (Math.PI * k) / 13, a1 = Math.PI - (Math.PI * (k + 1)) / 13, R0 = hw, R1 = hw + 0.85;
    const sh = new THREE.Shape(); sh.moveTo(Math.cos(a0) * R0, sp + Math.sin(a0) * R0); sh.lineTo(Math.cos(a0) * R1, sp + Math.sin(a0) * R1); sh.lineTo(Math.cos(a1) * R1, sp + Math.sin(a1) * R1); sh.lineTo(Math.cos(a1) * R0, sp + Math.sin(a1) * R0); sh.closePath();
    b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), vm, at(0, 0, GH_Z1 - 0.02)); }
  for (const s of [-1, 1]) box(b, s * hw - (s > 0 ? 0 : 0.5), 0, GH_Z1 - 0.02, s * hw + (s > 0 ? 0.5 : 0), sp, GH_Z1 + 0.2, vm, 1.2); // the jambs
  // the vaulted passage: side walls are the towers' inner faces; a barrel vault + the floor
  const vault = new THREE.CylinderGeometry(hw, hw, GH_Z1 - GH_Z0 - 1.7, 24, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2); // theta -90..90 = +z half, which rotateX(-90) turns up
  vault.scale(-1, 1, 1); // inward-facing
  const dk = lam("sicPassageDark", () => ({ map: limestone(2), color: "#8c8292" })); // v7d verifier: a darker tunnel, the light at the far end
  b.add(vault, dk, at(0, sp, (GH_Z0 + GH_Z1) / 2));
  for (const sx of [-1, 1]) box(b, sx > 0 ? hw - 0.03 : -hw + 0.005, 0.02, GH_Z0 + 0.9, sx > 0 ? hw - 0.005 : -hw + 0.03, sp, GH_Z1 - 0.9, dk, 4.5); // a lining on the passage walls
  box(b, -hw, -0.3, GH_Z0, hw, 0.02, GH_Z1, M.cobble(), 2.5);
  // the leaves: hung at DOOR_Z, opened inward, folded back flat against the passage walls (z DOOR_Z - leaf .. DOOR_Z)
  const lw = hw - 0.05, lh = sp;
  DYN.leaves.length = 0;
  for (const s of [-1, 1]) {
    // r1: each leaf hangs in its own pivot group on the pintles (world.ts swings it: shut in the past, jammed on the coffin)
    const pv = new THREE.Group(); pv.name = "gateLeaf" + s; pv.position.set(s * (hw - 0.12), 0.02, DOOR_Z);
    const lb = new Batch(); lb.add(boxGeo(V(-0.09, 0, -lw), V(0.09, lh, 0), 0, true), M.leaf()); lb.build(pv); root.add(pv); DYN.leaves.push(pv);
    for (const hy of [0.8, lh / 2, lh - 0.8]) b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), M.iron(), at(s * (hw - 0.1), hy, DOOR_Z)); // the pintles
  }
  // the fixed tympanum over the leaves at the door line
  const ty = new THREE.Shape(); ty.moveTo(-hw, sp); ty.absarc(0, sp, hw, Math.PI, 0, true); ty.lineTo(-hw, sp);
  b.add(new THREE.ShapeGeometry(ty, 16), lam("sicTymp", () => ({ map: planksHD(), side: THREE.DoubleSide })), at(0, 0, DOOR_Z + 0.02));
  box(b, -hw, sp - 0.12, DOOR_Z - 0.1, hw, sp, DOOR_Z + 0.14, M.dark()); // the lintel beam
  // v9 verifier + ref 07: the gate recessed between two round drum towers, taller than the gatehouse, slate cones,
  // red banners on their fronts; an emblem plaque + two cross slits over the arch
  for (const sx of [-1, 1]) { roundTower(b, sx * 5.0, GH_Z1 - 1.2, 2.8, GT_H + 3.2, "#a8283a", root, { v: 1, corbel: true, roof: true }); D.hangBanner(b, sx * 5.0, GT_H - 0.8, GH_Z1 - 1.2 + 2.8, 0, 1, 1.3, 4.6); }
  { const py = GATE_H + 2.2, pz = GH_Z1 + 0.02;
    box(b, -1.0, py - 1.15, pz, 1.0, py + 1.15, pz + 0.16, lam("sicQuoin", () => ({ map: limestone(1), color: "#fbf8f2" })), 1.4);
    b.add(new THREE.PlaneGeometry(1.5, 1.8), lam("sicEmblem", () => ({ map: emblemTex(), transparent: true, alphaTest: 0.4 })), at(0, py, pz + 0.17));
    for (const sx of [-1, 1]) { D.slit3D(b, sx * 1.75, py, pz + 0.01, 0, 1.2); box(b, sx * 1.75 - 0.3, py + 0.12, pz + 0.005, sx * 1.75 + 0.3, py + 0.26, pz + 0.03, lam("sicSlitBar", () => ({ color: "#2a2228" }))); } }
  ivy(b, -hw - 2.2, 0, GH_Z1 + 0.1, 0, 1, 6.5, 5); ivy(b, GT_X - 0.6, 0, GH_Z1 + 0.1, 0, 1, 9, 9);
};

/** the wall stair to the walk (ref 10/11): solid stone flights against the inside face of the south wall */
const wallStair = (b: Batch, x0: number, x1: number) => {
  const n = 20, z0 = WALL_Z - WALL_T / 2 - 1.6, z1 = WALL_Z - WALL_T / 2, s = Math.sign(x1 - x0), run = Math.abs(x1 - x0) / n;
  for (let i = 0; i < n; i++) { const xa = x0 + s * i * run, xb = xa + s * run, top = ((i + 1) / n) * WALK_Y; box(b, Math.min(xa, xb), 0, z0, Math.max(xa, xb), top, z1, M.lime(), 4.5); }
};

/** a Sicilian town house (refs 08/09/23/28): stone shell under whitewash / ochre / pink plaster, a flat roof with a low
 *  parapet or a low red-tile roof, an arched door, shuttered windows, optional outside stair + wooden balcony + pots */
const townHouse = (b: Batch, x: number, z: number, w: number, d: number, h: number, faceX: 1 | -1, seed: number) => {
  const r = rng(seed), wallM = [M.white(), M.ochre(), M.pink(), M.lime()][seed % 4], shut = ["#4f7a5a", "#3f6a9a", "#7a5a3a", "#5a7a8a"][seed % 4];
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
  box(b, x0, -0.1, z0, x1, h, z1, wallM, 3.5, false);
  const fx = faceX > 0 ? x1 + 0.02 : x0 - 0.02, yaw = faceX > 0 ? Math.PI / 2 : -Math.PI / 2;
  if (seed % 3 === 0) { // the low tile roof, ridge along z, eaves over the street
    const rh = 1.0, sl = Math.hypot(w / 2 + 0.4, rh), ang = Math.atan2(rh, w / 2 + 0.4);
    for (const s of [-1, 1]) { const pl = new THREE.PlaneGeometry(sl, d + 0.6).rotateX(-Math.PI / 2); const uv = pl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sl / 2.5, uv.getY(i) * (d + 0.6) / 2.5);
      b.add(pl, M.tile(), atE(x + s * (w / 4 + 0.2), h + rh / 2 + 0.02, z, new THREE.Euler(0, 0, -s * ang))); }
    for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x0, h, z + s * d / 2, x1, h, z + s * d / 2, x, h + rh, z + s * d / 2], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, w / 3.5, 0, w / 7, rh / 3.5], 2)); g.computeVertexNormals(); b.add(g, lam(wallM.name + "2s", () => ({ map: (wallM as THREE.MeshLambertMaterial).map!, side: THREE.DoubleSide }))); }
  } else { // a flat roof with a parapet + a corner water spout
    box(b, x0, h, z0, x1, h + 0.5, z0 + 0.25, wallM, 3.5); box(b, x0, h, z1 - 0.25, x1, h + 0.5, z1, wallM, 3.5); box(b, x0, h, z0, x0 + 0.25, h + 0.5, z1, wallM, 3.5); box(b, x1 - 0.25, h, z0, x1, h + 0.5, z1, wallM, 3.5);
    box(b, x0 + 0.25, h, z0 + 0.25, x1 - 0.25, h + 0.05, z1 - 0.25, M.flags(), 3);
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 6).rotateZ(Math.PI / 2), M.tile(), at(faceX > 0 ? x1 + 0.3 : x0 - 0.3, h + 0.15, z0 + 0.6));
  }
  box(b, x0 - 0.04, -0.1, z0 - 0.04, x1 + 0.04, 0.45, z1 + 0.04, M.lime(), 4.5); // the stone plinth
  D.door3D(b, fx, 0, z - d * 0.18, yaw, 1.05, 2.25, seed % 2 ? "#7a5236" : "#5a6a7a"); // v6: 3D (was a painted card)
  for (const fl of h > 6 ? [2.3, 4.9] : [3.0]) for (const dz of [d * 0.22, fl > 3 ? -d * 0.2 : d * 0.22]) D.window3D(b, fx, fl + 0.5, z + dz, yaw, 0.72, 0.95, shut, seed % 2 === 1);
  if (seed % 2 === 1 && h > 5.5) { // a wooden balcony on brackets (refs 08/09)
    const bz = z + d * 0.22, bx = faceX > 0 ? x1 : x0;
    box(b, Math.min(bx, bx + faceX * 0.9), 4.15, bz - 1.1, Math.max(bx, bx + faceX * 0.9), 4.28, bz + 1.1, M.wood());
    for (const dz of [-1.0, 1.0]) b.add(boxGeo(V(-0.06, 0, -0.06), V(0.06, 0.95, 0.06)), M.dark(), at(bx + faceX * 0.85, 4.28, bz + dz));
    box(b, Math.min(bx + faceX * 0.82, bx + faceX * 0.9), 5.15, bz - 1.1, Math.max(bx + faceX * 0.82, bx + faceX * 0.9), 5.24, bz + 1.1, M.dark());
    for (let k = -4; k <= 4; k++) b.add(boxGeo(V(-0.025, 0, -0.025), V(0.025, 0.87, 0.025)), M.dark(), at(bx + faceX * 0.86, 4.28, bz + k * 0.24));
    for (const dz of [-0.9, 0.9]) b.add(boxGeo(V(-0.06, -0.6, -0.06), V(0.06, 0, 0.06)), M.dark(), at(bx + faceX * 0.4, 4.15, bz + dz));
    pot(b, bx + faceX * 0.6, 4.28, bz - 0.7, 0.32, seed);
  }
  if (seed % 4 === 2) { // an outside stone stair up the front to a first-floor door (ref 23)
    const sz0 = z + d * 0.05, sz1 = z + d * 0.48, n = 9;
    for (let i = 0; i < n; i++) { const za = sz1 - ((i + 1) * (sz1 - sz0)) / n, top = ((i + 1) / n) * 3.1, xa = faceX > 0 ? x1 : x0 - 1.0, xb = faceX > 0 ? x1 + 1.0 : x0; box(b, xa, 0, za, xb, top, sz1 - (i * (sz1 - sz0)) / n, M.lime(), 4.5); }
    box(b, faceX > 0 ? x1 : x0 - 1.0, 3.0, z - d * 0.2, faceX > 0 ? x1 + 1.0 : x0, 3.15, sz0, M.lime(), 4.5);
    D.door3D(b, fx, 3.15, z - d * 0.08, yaw, 0.9, 2.0, "#7a5236");
    for (let k = 0; k < 3; k++) pot(b, faceX > 0 ? x1 + 0.75 : x0 - 0.75, 3.15 * ((k * 3 + 2) / 9) + 0.02, sz1 - (k * 3 + 2) * (sz1 - sz0) / 9, 0.26, seed + k);
  }
  for (let k = 0; k < 2; k++) if (r() < 0.7) pot(b, fx + faceX * 0.35, 0, z + d * (0.32 - k * 0.12) + U(r, -0.2, 0.2), U(r, 0.28, 0.4), seed * 3 + k);
  if (r() < 0.45) ivy(b, fx, 0, z + d * 0.42, faceX, 0, U(r, 2.5, 4.5), seed * 7);
};
/** a terracotta pot with a leafy plant (or geraniums) */
const pot = (b: Batch, x: number, y: number, z: number, s: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(s * 0.55, s * 0.38, s * 0.8, 12).translate(0, s * 0.4, 0), lam("sicPot", () => ({ color: "#c06a44" })), at(x, y, z));
  b.add(new THREE.TorusGeometry(s * 0.55, s * 0.07, 6, 14).rotateX(Math.PI / 2), lam("sicPot", () => ({ color: "#c06a44" })), at(x, y + s * 0.8, z));
  const geo = new THREE.IcosahedronGeometry(1, 0), leaf = lam("sicPotLeaf", () => ({ color: "#5a9a40" })), fl = lam("sicGeranium" + (seed % 2), () => ({ color: seed % 2 ? "#e0405a" : "#c86ad8" })), r = rng(seed + 91);
  for (let k = 0; k < 5; k++) b.add(geo, leaf, atS(x + U(r, -0.3, 0.3) * s, y + s * (0.95 + U(r, 0, 0.45)), z + U(r, -0.3, 0.3) * s, s * 0.32, s * 0.28, s * 0.32, r() * TAU));
  for (let k = 0; k < 4; k++) b.add(geo, fl, atS(x + U(r, -0.35, 0.35) * s, y + s * (1.25 + U(r, 0, 0.3)), z + U(r, -0.35, 0.35) * s, s * 0.11, s * 0.11, s * 0.11));
};
const barrel = (b: Batch, x: number, y: number, z: number, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.36 * s, 0.36 * s, 0.9 * s, 16).translate(0, 0.45 * s, 0), M.wood(), at(x, y, z));
  for (const yy of [0.12, 0.45, 0.78]) b.add(new THREE.CylinderGeometry(0.38 * s, 0.38 * s, 0.06 * s, 16, 1, true).translate(0, yy * s, 0), M.iron(), at(x, y, z));
};
/** the well (refs 17/23): a round stone drum, a timber frame with a little tile roof, a windlass + bucket */
const well = (b: Batch, x: number, z: number) => {
  b.add(new THREE.CylinderGeometry(1.05, 1.12, 0.9, 24, 1, true).translate(0, 0.45, 0), lam("sicWellStone", () => ({ map: rep(rockHD(), 2, 0.4), side: THREE.DoubleSide })), at(x, 0, z));
  b.add(new THREE.TorusGeometry(1.06, 0.12, 8, 28).rotateX(Math.PI / 2), M.lime(), at(x, 0.92, z));
  b.add(new THREE.CircleGeometry(0.98, 24).rotateX(-Math.PI / 2), lam("sicWellHole", () => ({ color: "#1e1a26" })), at(x, 0.5, z));
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.08, 0, -0.08), V(0.08, 2.5, 0.08)), M.dark(), at(x + s * 0.95, 0, z));
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 2.0, 8).rotateZ(Math.PI / 2), M.wood(), at(x, 1.85, z));
  b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4).translate(0, -0.4, 0), M.iron(), at(x, 1.8, z));
  b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 10), M.wood(), at(x, 1.0, z));
  for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(2.5, 0.9).rotateX(-Math.PI / 2), M.tile(), atE(x, 2.75, z + s * 0.38, new THREE.Euler(s * 0.55, 0, 0)));
};

/** a blind arch in relief (ref 03): two flat pilasters + a round-headed frame standing 0.16 m off the wall face at (x, z)
 *  facing (nx, nz), its recess painted a shade darker; base y0, width w, height h to the crown */
const blindArch = (b: Batch, x: number, y0: number, z: number, nx: number, nz: number, w: number, h: number) => {
  const r0 = w / 2, sp = h - r0, t = 0.2, sh = new THREE.Shape();
  sh.moveTo(-r0 - t, 0); sh.lineTo(-r0 - t, sp); sh.absarc(0, sp, r0 + t, Math.PI, 0, true); sh.lineTo(r0 + t, 0); sh.lineTo(r0, 0); sh.lineTo(r0, sp); sh.absarc(0, sp, r0, 0, Math.PI, false); sh.lineTo(-r0, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false, curveSegments: 14 }); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4.5, uv.getY(i) / 4.5);
  const yaw = Math.atan2(nx, nz);
  b.add(g, M.lime(), at(x, y0, z, yaw));
  const rec = new THREE.Shape(); rec.moveTo(-r0, 0); rec.lineTo(-r0, sp); rec.absarc(0, sp, r0, Math.PI, 0, true); rec.lineTo(r0, 0); rec.closePath();
  b.add(new THREE.ShapeGeometry(rec, 12), lam("sicRecess", () => ({ color: "#b98a64" })), at(x + nx * 0.02, y0, z + nz * 0.02, yaw));
};
/** the church (ref 03, the Cuba di Santa Domenica / San Pietro at Itala type): a cross-in-square block in banded masonry,
 *  crossing gabled tile roofs, a tall drum with arched windows under a tiled dome, three apses at the back, a gilded
 *  cross, an arched portal with a lunette and a bench of steps */
const church = (b: Batch) => {
  const [cx, , cz] = CHURCH, hw = 5, hd = 6.5, h = 8.2, x0 = cx - hw, x1 = cx + hw, z0 = cz - hd, z1 = cz + hd;
  box(b, x0, -0.1, z0, x1, h, z1, M.banded(), 4);
  box(b, x0 - 0.12, h - 0.25, z0 - 0.12, x1 + 0.12, h, z1 + 0.12, M.lime(), 4.5); // the cornice
  const gable = (len: number, wid: number, alongZ: boolean, rh: number) => { // a gabled tile roof over a cross arm
    const sl = Math.hypot(wid / 2 + 0.35, rh), ang = Math.atan2(rh, wid / 2 + 0.35);
    for (const s of [-1, 1]) { const pl = new THREE.PlaneGeometry(sl, len + 0.6).rotateX(-Math.PI / 2); const uv = pl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sl / 2.5, uv.getY(i) * (len + 0.6) / 2.5);
      b.add(pl, M.tile(), alongZ ? atE(cx + s * (wid / 4 + 0.17), h + rh / 2 + 0.02, cz, new THREE.Euler(0, 0, -s * ang)) : atE(cx, h + rh / 2 + 0.02, cz + s * (wid / 4 + 0.17), new THREE.Euler(s * ang, Math.PI / 2, 0))); }
    for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); const e = (alongZ ? len : len) / 2;
      const P = alongZ ? [cx - wid / 2, h, cz + s * e, cx + wid / 2, h, cz + s * e, cx, h + rh, cz + s * e] : [cx + s * e, h, cz - wid / 2, cx + s * e, h, cz + wid / 2, cx + s * e, h + rh, cz];
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, wid / 4, 0, wid / 8, rh / 4], 2)); g.computeVertexNormals(); b.add(g, lam("sicBanded2s", () => ({ map: banded(), side: THREE.DoubleSide }))); }
  };
  gable(2 * hd, 5.2, true, 2.2); gable(2 * hw, 5.2, false, 2.2);
  // the drum + dome
  const dr = 2.5, dh = 3.2, dy = h + 2.0;
  b.add(new THREE.CylinderGeometry(dr, dr, dh, 8).translate(0, dh / 2, 0), lam("sicBandedDrum", () => ({ map: rep(banded(), 4, 0.8) })), at(cx, dy, cz, Math.PI / 8));
  const arch = lam("sicDrumWin", () => ({ map: winTex("sicDrumWinT", "#7a5a3a", true), transparent: true, alphaTest: 0.5 }));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; D.window3D(b, cx + Math.cos(a) * (dr * 0.925), dy + 1.5, cz + Math.sin(a) * (dr * 0.925), Math.PI / 2 - a, 0.5, 1.25, "", true); }
  b.add(new THREE.CylinderGeometry(dr + 0.15, dr + 0.15, 0.25, 8).translate(0, dh, 0), M.lime(), at(cx, dy, cz, Math.PI / 8));
  b.add(new THREE.SphereGeometry(dr + 0.05, 24, 12, 0, TAU, 0, Math.PI / 2), lam("sicDomeTile", () => ({ map: rep(roofHD("#c0603e"), 4, 1.5) })), atS(cx, dy + dh + 0.1, cz, 1, 0.82, 1));
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6).translate(0, 0.7, 0), M.gold(), at(cx, dy + dh + 2.1, cz));
  b.add(boxGeo(V(-0.4, 0, -0.05), V(0.4, 0.12, 0.05)), M.gold(), at(cx, dy + dh + 3.0, cz));
  // three apses at the back (north, -z)
  for (const [ax, ar, ah] of [[cx, 2.4, 6.2], [cx - 3.4, 1.2, 4.6], [cx + 3.4, 1.2, 4.6]] as const) {
    b.add(new THREE.CylinderGeometry(ar, ar, ah, 20, 1, false, Math.PI / 2, Math.PI).translate(0, ah / 2, 0), lam("sicBandedApse" + ar, () => ({ map: rep(banded(), (Math.PI * ar) / 4, ah / 4) })), at(ax, -0.1, z0));
    b.add(new THREE.SphereGeometry(ar, 20, 8, Math.PI / 2, Math.PI, 0, Math.PI / 2), M.tile(), atS(ax, ah - 0.1, z0, 1, 0.5, 1));
  }
  // the south front: a stepped portal with a lunette, a two-light window, blind arches on the flanks
  box(b, cx - 2.4, -0.1, z1, cx + 2.4, 0.18, z1 + 1.4, M.lime(), 4.5); box(b, cx - 1.9, 0.18, z1, cx + 1.9, 0.34, z1 + 0.8, M.lime(), 4.5);
  D.door3D(b, cx, 0.34, z1 + 0.02, 0, 1.8, 3.3, "#5a3a2a");
  for (const s of [-1, 1]) box(b, cx + s * 1.25 - 0.18, 0.34, z1, cx + s * 1.25 + 0.18, 3.2, z1 + 0.3, M.lime(), 1.5); // pilasters
  for (const s of [-1, 1]) D.window3D(b, cx + s * 0.42, 5.6, z1 + 0.02, 0, 0.6, 1.5, "", true); // a two-light window
  for (const s of [-1, 1]) for (const k of [3.0, 4.2]) blindArch(b, cx + s * k, 0.4, z1, 0, 1, 0.95, 4.6);
  for (const s of [-1, 1]) for (const k of [-4.2, -1.4, 1.4, 4.2]) { blindArch(b, s > 0 ? x1 : x0, 0.4, cz + k, s, 0, 1.9, 5.4); D.window3D(b, (s > 0 ? x1 : x0) + s * 0.03, 4.0, cz + k, s * Math.PI / 2, 0.55, 1.25, "", true); }
  for (let k = 0; k * 0.42 < 2 * hw + 0.2; k++) for (const zz of [z1 + 0.14, z0 - 0.14]) b.add(boxGeo(V(-0.1, -0.16, -0.1), V(0.1, 0, 0.1)), M.lime(), at(x0 - 0.05 + k * 0.42, h - 0.25, zz)); // the dentil cornice
  for (let k = 0; k * 0.42 < 2 * hd + 0.2; k++) for (const xx of [x0 - 0.14, x1 + 0.14]) b.add(boxGeo(V(-0.1, -0.16, -0.1), V(0.1, 0, 0.1)), M.lime(), at(xx, h - 0.25, z0 - 0.05 + k * 0.42));
  box(b, x0 - 0.3, -0.2, z0 - 0.3, x1 + 0.3, 0.4, z1 + 0.3, M.lime(), 4.5); // the plinth
  ivy(b, x1, 0, z1 - 0.3, 1, 0, 4.2, 33);
};
/** the forecourt loggia (ref 17's arcade): round arches on columns under a lean-to tile roof */
const loggia = (b: Batch, x: number, z0: number, z1: number) => {
  const n = 4, h = 3.6, d = 3.0, step = (z1 - z0) / n;
  box(b, x - d - 0.4, -0.1, z0, x - d, h + 1.2, z1, M.ochre(), 3.5); // back wall
  for (let k = 0; k <= n; k++) { const z = z0 + k * step; b.add(new THREE.CylinderGeometry(0.22, 0.26, h - 0.4, 12).translate(0, (h - 0.4) / 2 + 0.3, 0), M.lime(), at(x, 0, z)); box(b, x - 0.3, h - 0.1, z - 0.3, x + 0.3, h + 0.1, z + 0.3, M.lime()); box(b, x - 0.3, 0, z - 0.3, x + 0.3, 0.3, z + 0.3, M.lime()); }
  for (let k = 0; k < n; k++) { const zc = z0 + (k + 0.5) * step, rr = step / 2 - 0.3;
    const sh = new THREE.Shape(); sh.moveTo(-step / 2, h); sh.lineTo(-rr, h); sh.absarc(0, h, rr, Math.PI, 0, true); sh.lineTo(step / 2, h); sh.lineTo(step / 2, h + rr + 0.6); sh.lineTo(-step / 2, h + rr + 0.6); sh.closePath();
    b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 12 }), M.lime(), at(x + 0.25, 0, zc, -Math.PI / 2)); }
  const sl = Math.hypot(d + 0.8, 1.0), ang = Math.atan2(1.0, d + 0.8), pl = new THREE.PlaneGeometry(sl, z1 - z0 + 0.6).rotateX(-Math.PI / 2);
  const uv = pl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sl / 2.5, uv.getY(i) * (z1 - z0) / 2.5);
  b.add(pl, M.tile(), atE(x - d / 2 + 0.2, h + 1.25, (z0 + z1) / 2, new THREE.Euler(0, 0, -ang)));
  box(b, x - d, -0.08, z0, x + 0.3, 0.04, z1, M.flags(), 3);
};

// ---------------- the landscape ----------------
/** a Mediterranean cypress (refs 03/19): a tall dark flame of stacked leaf clumps */
const cypress = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  if (nearLens(x, z, 1.2, y + h) || inTheWay(x - 0.9, x + 0.9, y, y + h, z - 0.9, z + 0.9, true)) return; // scene E1: a trunk stood across the coffin lift
  const r = rng(seed), geo = new THREE.IcosahedronGeometry(1, 1), m = [lam("sicCyp0", () => ({ color: "#2f5a36" })), lam("sicCyp1", () => ({ color: "#3d6a3e" }))];
  b.add(new THREE.CylinderGeometry(0.08 * h / 8, 0.14 * h / 8, h * 0.2, 6).translate(0, h * 0.1, 0), barkM(), at(x, y, z));
  for (let k = 0; k < 7; k++) { const t = k / 6, w = h * 0.11 * Math.sin(Math.PI * (0.12 + 0.8 * t)) ** 0.8 * (1.1 - t * 0.5); b.add(geo, m[k % 2], atS(x + U(r, -0.1, 0.1), y + h * (0.16 + 0.78 * t), z + U(r, -0.1, 0.1), w, h * 0.12, w, r() * TAU)); }
};
/** a stone pine (ref 19): a tall bare trunk with a flat wide umbrella crown */
const stonePine = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  if (nearLens(x, z, h * 0.5, y + h)) return;
  const r = rng(seed), geo = new THREE.IcosahedronGeometry(1, 1), m = [lam("sicPine0", () => ({ color: "#4a7a3a" })), lam("sicPine1", () => ({ color: "#5c8a44" }))];
  b.add(new THREE.CylinderGeometry(0.12 * h / 9, 0.22 * h / 9, h * 0.8, 7).translate(0, h * 0.4, 0), barkM(), atE(x, y, z, new THREE.Euler(U(r, -0.08, 0.08), 0, U(r, -0.08, 0.08))));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + r(), d = k ? h * 0.22 : 0; b.add(geo, m[k % 2], atS(x + Math.cos(a) * d, y + h * (0.86 + U(r, -0.04, 0.04)), z + Math.sin(a) * d, h * U(r, 0.22, 0.3), h * 0.09, h * U(r, 0.22, 0.3), r() * TAU)); }
};
/** a date palm (the Arabs brought them; refs 05/06): a curved ringed trunk + a crown of drooping fronds */
const palm = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  if (nearLens(x, z, 2.5, y + h)) return;
  const r = rng(seed), trunk = lam("sicPalmTrunk", () => ({ color: "#8a6a4a" })), frond = lam("sicFrond", () => ({ color: "#5a9a3c", side: THREE.DoubleSide }));
  const lean = U(r, -0.12, 0.12);
  for (let k = 0; k < 8; k++) b.add(new THREE.CylinderGeometry(0.2, 0.24, h / 8 + 0.02, 8).translate(0, h / 16, 0), trunk, at(x + lean * h * (k / 8) ** 2, y + (k * h) / 8, z));
  const tx = x + lean * h, ty = y + h;
  for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU, fg = new THREE.PlaneGeometry(0.55, 3.0, 1, 4).translate(0, 1.5, 0); const pp = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) { const t = pp.getY(i) / 3; pp.setZ(i, -0.9 * t * t); pp.setX(i, pp.getX(i) * (1 - t * 0.7)); } fg.computeVertexNormals();
    b.add(fg, frond, atE(tx, ty, z, new THREE.Euler(-1.15 + U(r, -0.2, 0.2), a, 0, "YXZ"))); }
};
/** a dry-stone terrace wall following a contour (ref 19) */
const terraceWall = (b: Batch, pts: [number, number][]) => {
  const m = lam("sicDryStone", () => ({ map: rep(rockHD(), 1, 0.3) }));
  for (let i = 0; i + 1 < pts.length; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1], L = Math.hypot(xb - xa, zb - za), yaw = Math.atan2(xb - xa, zb - za), xm = (xa + xb) / 2, zm = (za + zb) / 2;
    if (nearLens(xm, zm, L / 2 + 1, terrainY(xm, zm) + 2)) continue;
    b.add(boxGeo(V(-0.32, -0.9, -L / 2 - 0.05), V(0.32, 0.55, L / 2 + 0.05), 1.5), m, at(xm, Math.min(terrainY(xa, za), terrainY(xb, zb)), zm, yaw)); }
};
/** Mount Etna (ref 19): a broad snow-streaked cone on the far horizon with its smoke plume; fogless, pre-hazed toward the sky */
const etna = (b: Batch) => {
  const g = new THREE.ConeGeometry(430, 165, 48, 6, true); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 82.5) / 165; const k = 1 + 0.05 * Math.sin(Math.atan2(z, x) * 7) * (1 - t); p.setXYZ(i, x * k * (t > 0.92 ? 0.95 : 1), y, z * k); }
  g.computeVertexNormals();
  const mt = new THREE.MeshBasicMaterial({ color: "#a9aec8", fog: false }), snow = new THREE.MeshBasicMaterial({ color: "#eef0f6", fog: false });
  b.add(g, mt, at(560, SEA_Y + 82.5 - 30, -1000));
  b.add(new THREE.ConeGeometry(104, 40, 32, 1, true), snow, at(560, SEA_Y + 165 - 30 - 20 + 0.5, -1000)); // the snow cap: the cone top 40 m
  // a ring of far blue hills round the horizon
  const hm = new THREE.MeshBasicMaterial({ color: "#b4bcd0", fog: false });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, d = 640 + (i % 3) * 50; if (Math.cos(a) > 0.55) continue; // not over the sea
    b.add(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), hm, atS(Math.cos(a) * d, PLAIN_Y - 6, Math.sin(a) * d + 60, 140 + (i % 4) * 30, 38 + (i % 5) * 10, 90)); }
};
export const ETNA_PLUME: [number, number, number] = [560, SEA_Y + 150, -1000];
/** v5: Etna's smoke (ref 19): soft puffs drifting east off the summit, unfogged, turned to face the castle */
const puffTex = () => ctex("sicPuff", 256, 256, (g) => { for (const [x, y, rr, a] of [[128, 150, 90, 0.9], [80, 120, 60, 0.7], [180, 110, 64, 0.7], [128, 80, 56, 0.6]]) { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(230,228,236,${a * 0.75})`); gr.addColorStop(0.7, `rgba(206,204,220,${a * 0.45})`); gr.addColorStop(1, "rgba(214,212,226,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
const etnaSmoke = (root: THREE.Object3D) => {
  const m = new THREE.MeshBasicMaterial({ map: puffTex(), transparent: true, depthWrite: false, fog: false });
  const [ex, ey, ez] = ETNA_PLUME, yaw = Math.atan2(-ex, -ez + 60);
  for (let k = 0; k < 7; k++) { const s = 70 + k * 20, p = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.8), m); p.position.set(ex + k * 22 + (k % 2) * 14, ey + 4 + k * 16, ez + k * 4); p.rotation.y = yaw; p.layers.set(NOINK); root.add(p); }
};

// ---------------- props ----------------
/** the chest coffin (sheet 16): oak planks, a gently arched lid, iron straps + corner plates + a lock plate, on a bier
 *  of two long carrying poles and cross bearers. y = the bier poles' underside */
export const coffin = (b: Batch, x: number, y: number, z: number, yaw: number, poles = true) => {
  const L = 2.3, W = 0.82, H = 0.62, m = (px: number, py: number, pz: number) => at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
  const y0 = poles ? 0.16 : 0;
  const oak = lam("sicCoffinOak", () => ({ map: planksHD(), color: "#9a7058" }));
  b.add(boxGeo(V(-W / 2, 0, -L / 2), V(W / 2, H, L / 2), 0.9, true), oak, m(0, y0, 0));
  b.add(boxGeo(V(-W / 2 - 0.06, 0, -L / 2 - 0.06), V(W / 2 + 0.06, 0.12, L / 2 + 0.06), 0.9, true), M.dark(), m(0, y0, 0)); // the moulded base
  b.add(boxGeo(V(-W / 2 - 0.04, 0, -L / 2 - 0.04), V(W / 2 + 0.04, 0.07, L / 2 + 0.04), 0.9), M.dark(), m(0, y0 + H - 0.07, 0)); // the lid rim
  for (const sx of [-1, 1]) for (const zz of [-0.55, 0.55]) b.add(new THREE.TorusGeometry(0.08, 0.016, 5, 12).rotateY(Math.PI / 2), M.iron(), m(sx * (W / 2 + 0.03), y0 + H * 0.45, zz)); // ring handles
  const arc = (hw: number, hh: number, depth: number) => { const sh = new THREE.Shape(); sh.moveTo(-hw, 0); sh.absellipse(0, 0, hw, hh, Math.PI, 0, true, 0); sh.lineTo(-hw, 0); return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -depth / 2); };
  b.add(arc(W / 2 + 0.04, 0.3, L + 0.06), oak, m(0, y0 + H, 0)); // the gently arched lid
  for (const zz of [-0.75, 0, 0.75]) { b.add(boxGeo(V(-W / 2 - 0.02, 0, -0.06), V(W / 2 + 0.02, H + 0.01, 0.06)), M.iron(), m(0, y0, zz)); b.add(arc(W / 2 + 0.07, 0.33, 0.12), M.iron(), m(0, y0 + H, zz)); } // the iron straps
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(-0.03, 0, -0.16), V(0.03, 0.2, 0.16)), M.iron(), m(sx * (W / 2 + 0.01), y0 + H - 0.22, sz * (L / 2 - 0.18)));
  b.add(boxGeo(V(-0.12, -0.16, 0), V(0.12, 0.08, 0.03)), M.iron(), m(0, y0 + H - 0.08, L / 2)); // the lock plate
  { // the pall (ref 14; verifier v2: the bare chest read as a treasure trunk): draped over the lid, falling over both sides
    const pg = new THREE.PlaneGeometry(W + 0.95, L * 0.8, 16, 1).rotateX(-Math.PI / 2), pp = pg.attributes.position as THREE.BufferAttribute, hw2 = W / 2 + 0.05;
    for (let i = 0; i < pp.count; i++) { const px = pp.getX(i), a = Math.abs(px); if (a <= hw2) pp.setY(i, 0.31 * Math.sqrt(Math.max(0, 1 - (px / hw2) ** 2)) + 0.035); else { pp.setX(i, Math.sign(px) * (hw2 + 0.03)); pp.setY(i, -(a - hw2) * 0.95 + 0.035); } }
    pg.computeVertexNormals(); b.add(pg, lam("sicPall", () => ({ map: pallTex(), side: THREE.DoubleSide })), m(0, y0 + H, 0)); }
  if (!poles) return;
  for (const sx of [-1, 1]) b.add(new THREE.CylinderGeometry(0.055, 0.055, 4.1, 8).rotateX(Math.PI / 2), M.wood(), m(sx * 0.62, 0.06, 0)); // v8: 4.6 stuck 0.3 m out past the end bearers and crossed their faces
  for (const zz of [-0.9, 0.9]) b.add(boxGeo(V(-0.7, 0.04, -0.07), V(0.7, 0.16, 0.07)), M.wood(), m(0, 0, zz));
};
/** the pall's cloth (ref 14): deep red wool, a gold cross down the middle, gold bands + fringe at both edges */
const pallTex = () => ctex("sicPallTex", 512, 512, (g) => {
  // v4 (v3 read as a striped suitcase): deep crimson wool, soft folds, ONE gold cross on the lid, a thin gold border and
  // a tassel fringe only where the cloth hangs down the sides
  g.fillStyle = "#7e1e2c"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "rgba(0,0,0,.1)"); gr.addColorStop(0.5, "rgba(255,240,240,.06)"); gr.addColorStop(1, "rgba(0,0,0,.1)"); g.fillStyle = gr; g.fillRect(x, 0, 64, 512); }
  g.fillStyle = "#e2b14a"; g.fillRect(240, 70, 32, 372); g.fillRect(186, 170, 140, 30);
  for (const [x, y] of [[256, 70], [256, 442], [186, 185], [326, 185]]) { g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(60,20,20,.6)"; g.lineWidth = 3; g.strokeRect(240, 70, 32, 372); g.strokeRect(186, 170, 140, 30);
  for (const x of [8, 494]) { g.fillStyle = "#d8a83e"; g.fillRect(x, 0, 10, 512); }
  for (const x of [0, 504]) for (let y = 4; y < 512; y += 14) { g.fillStyle = "#c08a2e"; g.fillRect(x, y, 8, 9); }
  // v7 verifier ("a plain red box" from the side): a gold cross on each hanging flap, upright toward the lid edge
  g.fillStyle = "#e2b14a"; for (const s of [1, -1]) { const X = (x: number) => (s > 0 ? x : 512 - x); g.fillRect(Math.min(X(28), X(110)), 244, 82, 24); g.fillRect(Math.min(X(74), X(94)), 206, 20, 100); }
  g.fillStyle = "#d8a83e"; for (const x of [120, 384]) g.fillRect(x, 0, 8, 512); // the lid-edge gold band
});
/** trestles (camp): two splayed-leg stands under the coffin */
const trestles = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  for (const dz of [-0.8, 0.8]) { const m = at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(0, 0, dz));
    b.add(boxGeo(V(-0.6, 0.78, -0.07), V(0.6, 0.9, 0.07)), M.wood(), m);
    for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.045, 0.05, 0.95, 6).translate(0, 0.45, 0), M.wood(), m.clone().multiply(atE(s * 0.45, 0, 0, new THREE.Euler(0, 0, s * 0.25)))); }
};
/** the linen canopy (ref 12, "a tent of costly linen"): four turned poles with gold finials, a sagging cream roof, an
 *  embroidered valance with a gold fringe all round. y = where the carriers hold the poles */
export const canopy = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  // scene E1: wider (hx was 1.25) so the bier and its bearers pass between the canopy bearers
  const hx = CAN_HX, hz = CAN_HZ, top = 3.15 - y, m = (px: number, py: number, pz: number) => at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.045, 0.05, top + 0.9, 10).translate(0, (top - 0.9) / 2, 0), M.dark(), m(sx * hx, 0, sz * hz));
    b.add(new THREE.SphereGeometry(0.09, 10, 8), M.gold(), m(sx * hx, top + 0.05, sz * hz)); b.add(new THREE.ConeGeometry(0.06, 0.22, 8).translate(0, 0.2, 0), M.gold(), m(sx * hx, top + 0.05, sz * hz));
    for (const yy of [-0.5, 0.2]) b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 10), lam("sicBand", () => ({ color: "#3a2a26" })), m(sx * hx, yy, sz * hz));
    b.add(new THREE.ConeGeometry(0.05, 0.2, 8), M.gold(), m(sx * (hx + 0.02), top - 0.78, sz * (hz + 0.02))); b.add(new THREE.SphereGeometry(0.04, 8, 6), M.gold(), m(sx * (hx + 0.02), top - 0.66, sz * (hz + 0.02))); // corner tassels
  }
  const roof = new THREE.PlaneGeometry(2 * hx, 2 * hz, 8, 8).rotateX(-Math.PI / 2); const p = roof.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / hx, v = p.getZ(i) / hz; p.setY(i, -0.22 * (1 - u * u) * (1 - v * v)); } roof.computeVertexNormals();
  b.add(roof, M.linen(), m(0, top - 0.02, 0));
  for (const [len, px, pz, ry] of [[2 * hz, hx, 0, Math.PI / 2], [2 * hz, -hx, 0, Math.PI / 2], [2 * hx, 0, hz, 0], [2 * hx, 0, -hz, 0]] as const) {
    const vg = new THREE.PlaneGeometry(len, 0.62, 16, 1); const uv = vg.attributes.uv as THREE.BufferAttribute, vp = vg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 3);
    for (let i = 0; i < vp.count; i++) { const u = (2 * vp.getX(i)) / len; vp.setY(i, vp.getY(i) - (vp.getY(i) < 0 ? 0.13 : 0.03) * (1 - u * u)); } vg.computeVertexNormals(); // v7 (user canopy sheet): the valance swags between the poles
    b.add(vg, M.valance(), m(px * 1.005, top - 0.31, pz * 1.005).multiply(new THREE.Matrix4().makeRotationY(ry)));
  }
};
/** a standing banner on a pole with a cross bar (camp / gate) */
const banner = (b: Batch, x: number, y: number, z: number, yaw: number, raven: boolean, h = 4.2) => {
  b.add(new THREE.CylinderGeometry(0.05, 0.06, h, 8).translate(0, h / 2, 0), M.dark(), at(x, y, z));
  b.add(new THREE.ConeGeometry(0.08, 0.4, 6).translate(0, h + 0.2, 0), raven ? M.iron() : M.gold(), at(x, y, z));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6).rotateZ(Math.PI / 2), M.dark(), at(x, y + h - 0.2, z, yaw));
  { const bar = at(x, y + h - 0.2, z, yaw); // v7 (user banner sheet): gold ball ends on the cross bar, cords + tassels hanging from them
    for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(0.05, 10, 8), M.gold(), bar.clone().multiply(new THREE.Matrix4().makeTranslation(s * 0.62, 0, 0)));
      b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 4).translate(0, -0.27, 0), raven ? lam("sicCord", () => ({ color: "#a8323a" })) : M.gold(), bar.clone().multiply(new THREE.Matrix4().makeTranslation(s * 0.6, 0, 0.02)));
      b.add(new THREE.ConeGeometry(0.035, 0.14, 8), raven ? lam("sicCord", () => ({ color: "#a8323a" })) : M.gold(), bar.clone().multiply(new THREE.Matrix4().makeTranslation(s * 0.6, -0.56, 0.02))); } }
  const g = new THREE.PlaneGeometry(1.1, 2.1, 6, 1); const pp = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) pp.setZ(i, 0.05 * Math.sin(pp.getX(i) * 6)); g.computeVertexNormals();
  b.add(g, lam(raven ? "sicRavenM" : "sicByzM", () => ({ map: bannerTex(raven), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), at(x, y + h - 1.25, z, yaw).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.06)));
};
/** v7 (user banner sheet B): a purple Byzantine swallow-tail pennant with a gold cross on a spear-tipped pole, tassels */
const pennantTex = () => ctex("sicPennant", 512, 256, (g) => {
  g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 40); g.lineTo(360, 128); g.lineTo(512, 216); g.lineTo(0, 256); g.closePath(); g.fillStyle = "#5a3a8e"; g.fill();
  g.save(); g.clip(); g.fillStyle = "#e2b14a"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14); g.fillRect(120, 60, 30, 136); g.fillRect(80, 113, 110, 30);
  g.fillStyle = "#a8283a"; g.fillRect(0, 14, 512, 8); g.fillRect(0, 234, 512, 8); g.restore();
});
const pennant = (b: Batch, x: number, y: number, z: number, yaw: number, h = 4.2) => {
  b.add(new THREE.CylinderGeometry(0.045, 0.055, h, 8).translate(0, h / 2, 0), M.dark(), at(x, y, z));
  b.add(new THREE.ConeGeometry(0.07, 0.36, 6).translate(0, h + 0.18, 0), M.gold(), at(x, y, z)); b.add(new THREE.SphereGeometry(0.07, 10, 8), M.gold(), at(x, y + h - 0.02, z));
  const g = new THREE.PlaneGeometry(1.6, 0.8, 10, 1).translate(0.82, 0, 0), pp = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) / 1.6; pp.setZ(i, 0.08 * Math.sin(u * 7)); pp.setY(i, pp.getY(i) - 0.22 * u * u); } g.computeVertexNormals();
  b.add(g, lam("sicPennantM", () => ({ map: pennantTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), at(x, y + h - 0.5, z, yaw));
  for (const dy of [-0.05, -0.95]) b.add(new THREE.ConeGeometry(0.03, 0.16, 8), M.gold(), at(x + 0.02, y + h - 0.5 + dy - 0.1, z));
};
/** a siege ladder (sheets 20/21): two rails + rungs; broken = one rail snapped short, rungs missing, a splintered end */
const ladder = (b: Batch, m4: THREE.Matrix4, len: number, broken: number) => {
  const r = rng(Math.round(len * 100 + broken * 7)), wm = lam("sicLadder", () => ({ color: "#8a6440" }));
  const cut = broken ? len * U(r, 0.45, 0.75) : len;
  b.add(boxGeo(V(-0.32, 0, -0.05), V(-0.24, len, 0.05)), wm, m4); b.add(boxGeo(V(0.24, 0, -0.05), V(0.32, cut, 0.05)), wm, m4);
  b.add(new THREE.ConeGeometry(0.06, 0.25, 4).translate(0, cut + 0.1, 0), wm, m4.clone().multiply(new THREE.Matrix4().makeTranslation(0.28, 0, 0)));
  for (let y = 0.35; y < len - 0.1; y += 0.42) { if (broken && r() < 0.3) continue; const half = y > cut; b.add(boxGeo(V(-0.28, -0.035, -0.035), V(half ? -0.05 : 0.28, 0.035, 0.035)), wm, m4.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0))); }
};
/** v7: a real domed shield (kit3d) with a boss; designs 4+ are the hacked debris shields */
const SH_K = [0, 3, 4, 1, 2, 5, 5];
const shieldGround = (b: Batch, x: number, y: number, z: number, e: THREE.Euler, k: number) => K.roundShield(b, atE(x, y, z, e), SH_K[k % 7], 0.45, k >= 4 ? 1 : 0);
const arrow = (b: Batch, x: number, y: number, z: number, e: THREE.Euler) => {
  const m = atE(x, y, z, e);
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 4).translate(0, 0.37, 0), lam("sicArrow", () => ({ color: "#9a7a52" })), m);
  for (const a of [0, Math.PI / 2]) b.add(new THREE.PlaneGeometry(0.06, 0.14).translate(0, 0.66, 0), lam("sicFletch", () => ({ color: "#e8e0cc", side: THREE.DoubleSide })), m.clone().multiply(new THREE.Matrix4().makeRotationY(a)));
};
/** a burnt battering ram on its wheeled frame (sheet 20; v7 kit3d: bark + char, iron cap, ropes, spoked wheels) */
const ram = (b: Batch, x: number, y: number, z: number, yaw: number) => K.ram(b, at(x, y, z, yaw));
/** a shield rack (ref 25): a timber rail on two posts with round shields leaning on it */
const shieldRack = (b: Batch, x: number, y: number, z: number, yaw: number, n: number, seed: number) => {
  const m = (px: number, py: number, pz: number) => at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(px, py, pz)), L = n * 0.85;
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.06, 0, -0.06), V(0.06, 1.0, 0.06)), M.dark(), m(s * L / 2, 0, 0));
  b.add(boxGeo(V(-L / 2, 0.92, -0.05), V(L / 2, 1.02, 0.05)), M.dark(), m(0, 0, 0));
  for (let k = 0; k < n; k++) K.roundShield(b, m(-L / 2 + 0.42 + k * 0.85, 0.48, 0.18).multiply(new THREE.Matrix4().makeRotationX(-0.25)), SH_K[(k + seed) % 5], 0.42);
};
/** a stack of spears leaning together */
const spearStack = (b: Batch, x: number, y: number, z: number, seed: number) => {
  const r = rng(seed);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, e = new THREE.Euler(Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18), mm = atE(x + Math.cos(a) * 0.35, y, z - Math.sin(a) * 0.35, e);
    b.add(new THREE.CylinderGeometry(0.02, 0.025, 2.6, 5).translate(0, 1.3, 0), M.wood(), mm); b.add(new THREE.ConeGeometry(0.04, 0.3, 4).translate(0, 2.75, 0), M.iron(), mm); void r; }
};

/** r1 the moving set pieces (world.ts poseDyn) */
export const DYN = { sea: null as THREE.Mesh | null, spray: null as THREE.Points | null, dust: null as THREE.Points | null, gold: null as THREE.Mesh | null, coffin: null as THREE.Group | null, canopy: null as THREE.Group | null, heap: null as THREE.Group | null, bars: [] as THREE.Group[], leaves: [] as THREE.Group[], courses: [] as THREE.Mesh[], hang: [] as THREE.Group[], flap: null as THREE.Mesh | null, spill: null as THREE.PointLight | null };
/** scene B: broken ladders hanging off the parapet west of the gate (x, length, broken = one rail, phase of the wind) */
// scene B v2 (user: "a little hard time to focus"): ONE hero (the whole ladder, centred in the low view, the only one
// casting a shadow stripe, swinging most); the others spread out, swing less, cast nothing
export const HANG = [{ x: -11.4, len: 5.6, broken: 1, ph: 0.0, hero: 0 }, { x: -16.3, len: 6.3, broken: 0, ph: 1.7, hero: 1 }, { x: -21.4, len: 5.0, broken: 1, ph: 3.1, hero: 0 }, { x: -24.6, len: 4.4, broken: 1, ph: 4.4, hero: 0 }];
const groupOf = (root: THREE.Object3D, name: string, fill: (b: Batch) => void, cast = true) => { const g = new THREE.Group(); g.name = name; const bb = new Batch(); fill(bb); bb.build(g, cast); root.add(g); return g; };
/** r1 the bishop's picture: a churchyard with an open grave, the open coffin on a heap of gold in it (ref 11 grammar) */
const graveSet = (root: THREE.Object3D) => groupOf(root, "graveSet", (b) => {
  const [gx, , gz] = GRAVE, hw = PIT.w / 2, hl = PIT.l / 2, d = PIT.d;
  const sh = new THREE.Shape(); sh.moveTo(-60, -60); sh.lineTo(60, -60); sh.lineTo(60, 60); sh.lineTo(-60, 60); sh.closePath();
  const hole = new THREE.Path(); hole.moveTo(-hl, -hw); hole.lineTo(-hl, hw); hole.lineTo(hl, hw); hole.lineTo(hl, -hw); hole.closePath(); sh.holes.push(hole);
  const gg = new THREE.ShapeGeometry(sh, 4).rotateX(-Math.PI / 2); const uv = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 9, uv.getY(i) / 9);
  b.add(gg, M.ground(), at(gx, 0, gz));
  const earth = lam("sicGraveEarth4", () => ({ color: "#a0582e" })); // scene E1: ref 11's orange-brown earth (was a dark brown)
  b.add(boxGeo(V(-hl, -d, -hw), V(hl, -d + 0.02, hw), 0, false), earth, at(gx, 0, gz)); // the pit floor
  for (const [x0, z0, x1, z1] of [[-hl - 0.2, -hw - 0.2, hl + 0.2, -hw], [-hl - 0.2, hw, hl + 0.2, hw + 0.2], [-hl - 0.2, -hw, -hl, hw], [hl, -hw, hl + 0.2, hw]]) b.add(boxGeo(V(x0, -d, z0), V(x1, -0.01, z1), 0, false), earth, at(gx, 0, gz));
  { // scene E1 (ref 11 f0: one long heap of dug earth along the grave's left side, in the foreground): a lumpy ridge, not rock blobs
    const mg = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), mp = mg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i), k = 1 + 0.07 * Math.sin(x * 9.1 + z * 4.3) + 0.05 * Math.sin(x * 17 - z * 11); mp.setXYZ(i, x * k, y * k, z * k); }
    mg.computeVertexNormals(); b.add(mg, earth, atS(gx, -0.04, gz - hw - 0.78, hl * 1.2, 0.62, 0.6)); }
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6).translate(0, 0.65, 0), M.dark(), atE(gx + hl + 0.5, 0, gz - hw - 0.4, new THREE.Euler(0.25, 0, -0.3))); // a spade
  b.add(boxGeo(V(-0.12, 0, -0.02), V(0.12, 0.32, 0.02)), M.iron(), atE(gx + hl + 0.5, 0.0, gz - hw - 0.4, new THREE.Euler(0.25, 0, -0.3)));
  // the open coffin on the pit floor, its lid leant on the side wall, gold heaped round the chief
  const L = 2.3, Wd = 0.82, H = 0.5, oak = lam("sicCoffinOak", () => ({ map: planksHD(), color: "#9a7058" })), y0 = -d + 0.02;
  b.add(boxGeo(V(-L / 2, 0, -Wd / 2), V(L / 2, 0.05, Wd / 2), 0.9, true), oak, at(gx, y0, gz));
  for (const [x0, z0, x1, z1] of [[-L / 2, -Wd / 2, L / 2, -Wd / 2 + 0.05], [-L / 2, Wd / 2 - 0.05, L / 2, Wd / 2], [-L / 2, -Wd / 2, -L / 2 + 0.05, Wd / 2], [L / 2 - 0.05, -Wd / 2, L / 2, Wd / 2]]) b.add(boxGeo(V(x0, 0, z0), V(x1, H, z1), 0.9, true), oak, at(gx, y0, gz));
  b.add(boxGeo(V(-L / 2, 0, 0), V(L / 2, Wd, 0.06), 0.9, true), oak, atE(gx, y0 + 0.02, gz - hw + 0.08, new THREE.Euler(0.22, 0, 0))); // the lid against the pit wall
  const r = rng(733);
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * (L - 0.2), z = (r() - 0.5) * (Wd - 0.14), edge = Math.max(Math.abs(x) / (L / 2), Math.abs(z) / (Wd / 2)), y = 0.05 + 0.26 * edge * r() + 0.04 * r();
    K.coin(b, mm4(at(gx + x, y0 + y, gz + z), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 1.2, r() * 6, (r() - 0.5) * 1.2)))); }
  for (let i = 0; i < 22; i++) { const x = (r() - 0.5) * 2.6, z = hw + 0.15 + r() * 0.5; K.coin(b, mm4(at(gx + x, 0.004, gz + z), new THREE.Matrix4().makeRotationX((r() - 0.5) * 0.3))); }
  // the churchyard: gravestone crosses, a low wall, cypresses + olives, a chapel wall behind
  for (const [x, z, s] of [[-3.6, -2.4, 1], [-5.4, 1.2, 0.85], [3.8, -3.2, 0.95], [5.6, 0.4, 1.1], [-2.2, 3.6, 0.8], [2.6, 4.4, 0.9], [-6.8, -4.6, 1]] as const) {
    b.add(boxGeo(V(-0.09, 0, -0.07), V(0.09, 1.05 * s, 0.07)), M.limeO(), at(gx + x, 0, gz + z, 0.2 * x)); b.add(boxGeo(V(-0.34 * s, 0.62 * s, -0.07), V(0.34 * s, 0.8 * s, 0.07)), M.limeO(), at(gx + x, 0, gz + z, 0.2 * x));
    b.add(D.ROCK_GEO, M.ground(), atS(gx + x, 0.0, gz + z + 0.5, 0.45, 0.12, 0.8, 0)); }
  for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU, R0 = 12.5; box(b, gx + Math.cos(a) * R0 - 1.0, 0, gz + Math.sin(a) * R0 - 0.3, gx + Math.cos(a) * R0 + 1.0, 1.1, gz + Math.sin(a) * R0 + 0.3, M.limeO(), 2); }
  for (const [x, z, h] of [[-8, -7, 9], [7.5, -8.5, 10], [-10, 5, 8], [10.5, 6, 9.5], [-4, -10.5, 8.5], [3, -11, 9]] as const) cypress(b, gx + x, 0, gz + z, h, Math.round(x * 13 + z));
  for (const [x, z] of [[-14, -14], [15, -13], [-17, 9], [16, 12], [0, -18], [-6, 17], [7, 18]] as const) refTree(b, "oak", gx + x, 0, gz + z, 6.5, Math.round(x * 7 - z));
  box(b, gx - 9, 0, gz - 16.5, gx + 9, 9, gz - 15.5, M.banded(), 4); // a chapel wall closing the far side
});

// ---------------- scene A v2: the faked lower city (user: "the inside looks small ... fake it like a big place") ----------------
const farHouse = (b: Batch, x: number, z: number, w: number, d: number, h: number, seed: number) => {
  const wallM = [M.white(), M.ochre(), M.pink(), M.lime(), M.white()][seed % 5];
  box(b, x - w / 2, -0.3, z - d / 2, x + w / 2, h, z + d / 2, wallM, 3.5);
  for (const s of [-1, 1]) box(b, x + s * w * 0.22 - 0.35, h * 0.5, z + d / 2, x + s * w * 0.22 + 0.35, h * 0.5 + 0.9, z + d / 2 + 0.06, M.dark()); // two windows toward the gate
  if (seed % 4 === 3) { box(b, x - w / 2 - 0.1, h, z - d / 2 - 0.1, x + w / 2 + 0.1, h + 0.45, z + d / 2 + 0.1, wallM, 3.5); return; } // flat roof
  const rh = 1.2 + 0.25 * w, sx = (w / 2 + 0.35) / 0.866, sy = rh / 1.5;
  const pr = new THREE.CylinderGeometry(1, 1, d + 0.5, 3, 1).rotateX(-Math.PI / 2).scale(sx, sy, 1).translate(0, 0.5 * sy, 0); // a gable prism, ridge along z
  b.add(pr, M.tile(), at(x, h, z, seed % 2 ? 0 : Math.PI / 2));
};
const bigTown = (root: THREE.Object3D) => groupOf(root, "bigTown", (tb) => {
  const r2 = rng(4242);
  box(tb, -120, -0.6, -210, 120, -0.02, CZ0 - 3.2, M.ground(), 9); // the plateau the city stands on
  for (let z = CZ0 - 9; z > -200; z -= 6.5) for (let x = -110; x < 110; x += 6.2) {
    if (r2() < 0.16) continue;
    const xx = x + (r2() - 0.5) * 2.5, zz = z + (r2() - 0.5) * 2, w = 4 + r2() * 2.4, d = 4 + r2() * 2.4, h = 4.5 + r2() * 4 + (r2() < 0.07 ? 7 : 0);
    farHouse(tb, xx, zz, w, d, h, Math.floor(r2() * 1000));
  }
  // landmarks: a domed cathedral, bell towers, a second keep
  for (const [x, z, R] of [[-14, -92, 9], [34, -150, 7]] as const) {
    box(tb, x - R, -0.3, z - R, x + R, 12, z + R, M.white(), 4);
    tb.add(new THREE.CylinderGeometry(R * 0.72, R * 0.72, 3, 20), M.white(), at(x, 13.5, z));
    tb.add(new THREE.SphereGeometry(R * 0.72, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.tile(), at(x, 15, z));
  }
  for (const [x, z, h] of [[12, -70, 24], [-40, -118, 20], [52, -100, 22], [-4, -160, 26]] as const) {
    box(tb, x - 2.2, -0.3, z - 2.2, x + 2.2, h, z + 2.2, M.lime(), 4);
    tb.add(new THREE.ConeGeometry(3.3, 5, 4).rotateY(Math.PI / 4), M.tile(), at(x, h + 2.5, z));
  }
  box(tb, -62, -0.3, -132, -48, 18, -118, M.banded(), 4); merlons(tb, -62, -132, -48, -132, 18, M.banded());
}, false);

// ---------------- scene A v4 (user: "change it to cinematic background like mountains scenery, beautiful"): four
// layered ranges round the plain, nearer = deeper blue-green, farther = paler toward the horizon haze, snow on the far
// peaks; unlit + no fog (painted backdrop colours through untone), inked silhouettes like the rest of the world
const mountains = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.name = "mountains";
  // v4b: 4-10 deg above the horizon (the first try filled the sky as a flat wall); hazy feet, saturated ridges
  const LAY: [number, number, number, string, string, number][] = [ // radius, base h, amp, foot colour, ridge colour, snow line
    [640, 30, 70, "#9fb6dc", "#5d6fa8", 1e9], [800, 55, 110, "#aebfe0", "#7584bd", 150], [960, 80, 150, "#bccbe6", "#93a0d0", 170]];
  LAY.forEach(([R, base, amp, cFoot, cRidge, snow], li) => {
    const r = rng(900 + li * 17), n = 200, peaks = Array.from({ length: 9 + li * 2 }, () => [U(r, -1.95, 1.95), U(r, 0.05, 0.16), U(r, 0.45, 1.0)]);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const cF = untone(cFoot), cR = untone(cRidge), cS = untone("#f3f5fc"), cM = new THREE.Color();
    for (let i = 0; i <= n; i++) {
      const th = -1.95 + (3.9 * i) / n, x = R * Math.sin(th), z = 60 + R * Math.cos(th);
      let h = base + 0.22 * amp * (0.5 + 0.5 * Math.sin(th * 5.3 + li));
      for (const [c, w, k] of peaks) h += amp * k * Math.exp(-(((th - c) / w) ** 2));
      h += 0.04 * amp * Math.sin(th * 41 + li * 3); // the ragged crest
      const top = snow < 1e9 && h > snow ? cS : cR;
      cM.copy(cF).lerp(cR, 0.55);
      for (const [y, c] of [[-90, cF], [h * 0.55, cM], [h - Math.min(18, 0.1 * h), cR], [h, top]] as [number, THREE.Color][]) { pos.push(x, y, z); col.push(c.r, c.g, c.b); }
      if (i < n) { const a = i * 4, b = a + 4; for (let k = 0; k < 3; k++) idx.push(a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })));
  });
  root.add(g);
};
// ---------------- the whole world ----------------
export const buildSicily = (root: THREE.Object3D, kit: Kit) => {
  void kit;
  PENNANTS.length = 0; BRAZIERS.length = 0; LANTERNS.length = 0;
  const b = new Batch(), r = rng(17), nb = new Batch(), nl = new THREE.Group(); nl.name = "nightFires"; D.FLAME_PTS.length = 0;
  buildTerrain(b); rockSkirt(b); etna(b); etnaSmoke(root);
  // scene C: the sea cliff behind + west of the castle, the sea, the spray at its foot, the gold wall trace
  { const strips = buildCliff(b, landY, lam("sicCliff", () => ({ map: rockHD(), color: "#e8dccb" })), ROCK_GEO, M.rock()); DYN.sea = buildSea(root); DYN.spray = buildSpray(root, strips); DYN.gold = buildGold(root);
    // the gate slam (f411): dust blown out under the shut leaves, and shaken down off the arch
    DYN.dust = buildDust(root, [{ a: [-GATE_W / 2 + 0.2, 0.05, DOOR_Z + 0.25], b: [GATE_W / 2 - 0.2, 0.05, DOOR_Z + 0.25], f: 410, out: [0, 0.1, 1], n: 70, col: "#b9adb8", size: 0.45, speed: 2.4 },
      { a: [-GATE_W / 2 + 0.3, 5.2, DOOR_Z + 0.2], b: [GATE_W / 2 - 0.3, 5.2, DOOR_Z + 0.2], f: 412, out: [0, -0.6, 0.4], n: 24, col: "#b9adb8", size: 0.25, speed: 0.8 }]); }
  // ---- the castle walls + towers ----
  curtainX(b, CX0, -GT_X, WALL_Z, 1); curtainX(b, GT_X, CX1, WALL_Z, 1); curtainX(b, CX0, CX1, CZ0, -1);
  curtainZ(b, CZ0, WALL_Z, CX0, -1); curtainZ(b, CZ0, WALL_Z, CX1, 1);
  gatehouse(b, root);
  // user 2026-11-06 "too uniform" + "the castle video" (ref 07): towers of different girth, height, stone and crowns,
  // slate cones on most round towers, a pyramid on one square tower, the rest crenellated with corbels
  roundTower(b, CX0, CZ0, 5.0, 15.5, "#b8323a", root, { v: 1, corbel: true, roof: true }); roundTower(b, CX1, CZ0, 4.0, 13.2, "#b8323a", root, { v: 2, roof: true });
  roundTower(b, CX0, WALL_Z, 4.4, 13.6, "#b8323a", root, { v: 1, corbel: true }); roundTower(b, CX1, WALL_Z, 3.9, 14.4, "#b8323a", root, { v: 2, roof: true });
  squareTower(b, CX0 - 2.4, -10, CX0 + 2.4, -6, 14, "#a8283a", root, { v: 2, roof: true }); squareTower(b, CX1 - 2.2, -16, CX1 + 2.2, -12.4, 10.8, undefined, undefined, { v: 1, corbel: true });
  squareTower(b, 10, -33, 20, -23, 22, "#a8283a", root, { v: 2, corbel: true }); // the keep: the oldest, greyest stone
  roundTower(b, 20, -23, 1.7, 26.2, "#5a3a8e", root, { base: 19.5, v: 1, corbel: true, roof: true }); // a corbelled corner turret with a cone on the keep
  // v9 verifier: break the one-height curtain: a raised north section with its own crenels, two more square wall
  // towers of different heights on the north wall, a timber hoarding gallery on one of them
  { const zo = CZ0 - WALL_T / 2, zi = CZ0 + WALL_T / 2; box(b, -14, WALK_Y + 1.0, zo, 2, WALK_Y + 3.4, zi, M.lime(), 4.5); merlons(b, -13.6, zo + 0.31, 1.6, zo + 0.31, WALK_Y + 3.4, M.lime()); }
  squareTower(b, -24.0, CZ0 - 2.6, -19.6, CZ0 + 1.8, 16.5, "#a8283a", root, { v: 1, corbel: true });
  squareTower(b, 3.6, CZ0 - 2.4, 7.6, CZ0 + 1.6, 12.6, undefined, undefined, { v: 1 });
  { const x0 = 3.6, x1 = 7.6, zf = CZ0 - 2.4, hh = 12.6, wd = lam("oakHD", () => ({ map: planksHD() }));
    box(b, x0 - 0.4, hh - 2.0, zf - 1.0, x1 + 0.4, hh - 0.2, zf, wd, 1.6); // the hoarding: a planked gallery on beams
    for (let x = x0; x <= x1 + 0.01; x += 1.0) box(b, x - 0.09, hh - 2.6, zf - 1.15, x + 0.09, hh - 2.0, zf, M.dark());
    b.add(new THREE.PlaneGeometry(x1 - x0 + 1.2, 1.5).rotateX(-Math.PI / 2 + 0.75), lam("sicTile", () => ({ map: roofHD("#c0603e"), side: THREE.DoubleSide })), at((x0 + x1) / 2, hh + 0.2, zf - 0.45)); }
  wallStair(b, STAIR_X0, STAIR_X1); wallStair(b, -STAIR_X0, -STAIR_X1);
  // the postern: a small round-headed door in the east wall
  D.door3D(b, POSTERN[0] + WALL_T / 2 + 0.03, gY(POSTERN[0] + 2, POSTERN[2]), POSTERN[2], Math.PI / 2, 1.0, 2.0, "#4a3a2e");
  for (const [x, z, nx, h] of [[-12, WALL_Z + WALL_T / 2, 0, 7], [22, WALL_Z + WALL_T / 2, 0, 5.5], [-25, WALL_Z + WALL_T / 2, 0, 6]] as const) ivy(b, x, 0, z, nx, 1, h, x * 3 + 2);
  // ---- inside: paving, the street, the houses, the forecourt, the church ----
  box(b, -GATE_W / 2 - 1, -0.3, -4, GATE_W / 2 + 1, 0.02, GH_Z0, M.cobble(), 2.5); // the street
  box(b, -14, -0.3, -18, 12, 0.02, -4, M.flags(), 4); // the forecourt
  const streetHouses: [number, number, number, number, number, 1 | -1][] = [ // x, z, w (x), d (z), h, face
    [-6.3, 12.0, 5.8, 4.6, 6.8, 1], [-6.0, 7.2, 5.2, 4.6, 5.6, 1], [-6.6, 2.4, 6.4, 4.8, 7.6, 1], [-6.1, -1.6, 5.4, 3.0, 5.2, 1],
    [6.2, 13.4, 5.6, 4.0, 5.8, -1], [6.5, 8.8, 6.2, 4.8, 7.4, -1], [6.0, 4.0, 5.2, 4.4, 6.0, -1], [6.4, -0.4, 6.0, 4.0, 6.6, -1],
  ];
  streetHouses.forEach(([x, z, w, d, h, fc], i) => townHouse(b, x, z, w, d, h, fc, i + 1));
  for (let i = 0; i < 18; i++) { // the town behind the street, packed up to the walls (lower detail)
    const sx = i % 2 ? 1 : -1, x = sx * U(r, 12, 25), z = U(r, -2, 13), w = U(r, 4, 6.5), d = U(r, 4, 6.5), h = U(r, 4.5, 7.5);
    if (Math.abs(x) - w / 2 < 9.6 || (z + d / 2 > WALL_Z - WALL_T / 2 - 1.8)) continue;
    townHouse(b, x, z, w, d, h, sx > 0 ? -1 : 1, 20 + i);
  }
  for (const [x, z, w, d, h, fc] of [[18, -12, 6, 6, 7, -1], [-20, -14, 7, 6, 6.5, 1], [-22, -26, 6, 7, 6, 1], [21, -6, 5.5, 5, 5.6, -1], [9.8, -13, 4.6, 6, 7.2, -1]] as const) townHouse(b, x, z, w, d, h, fc, 40 + x);
  church(b);
  loggia(b, -11, -16, -5);
  well(b, PIAZZA[0] - 4.5, PIAZZA[2] - 1.5);
  refTree(b, "oak", 7.2, 0, -12.5, 6.2, 11); // the forecourt olive (ref 17)
  for (const [x, z, h] of [[-9.0, -21.5, 9.5], [5.2, -20.8, 8.5], [-9.6, -26, 8], [13, -20, 9]] as const) cypress(b, x, 0, z, h, x * 7 + z);
  for (const [x, z] of [[3.0, 12.7], [-2.9, 9.6], [2.8, 2.2], [-2.8, -2.6]] as const) barrel(b, x, 0, z, 0.9); // H1 v5: 2.9/14.6 stood inside a laughing guard
  // ---- outside: the siege debris at the foot of the south wall (a month of failed attacks) ----
  const footZ = WALL_Z + WALL_T / 2 + 1.1, lit = new Batch(); // r1: the litter of the present (hidden in the memory + the timelapse)
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? 1 : -1, x = side * U(r, 9.5, 27), z = footZ + U(r, 0.4, 5.5), yb = terrainY(x, z);
    const lane = x > -23 && x < -10.5; // scene B: the low lens works here (z 30-34); nothing past z 25 in this lane
    if (lane && (i % 4 === 0 || z > 25)) { r(); r(); r(); r(); continue; }
    if (i % 4 === 0) { const tilt = 0.32 + 0.1 * r(), len = U(r, 6.5, 8.5); ladder(lit, atE(x, yb, z + len * Math.sin(tilt) - 0.4, new THREE.Euler(-tilt, U(r, -0.15, 0.15), U(r, -0.06, 0.06))), len, i % 8 === 0 ? 1 : 0); } // leaning on the wall
    else ladder(lit, atE(x, yb + 0.06, z, new THREE.Euler(-Math.PI / 2 + U(r, -0.08, 0.08), U(r, 0, TAU), 0, "YXZ")), U(r, 3, 6.5), 1); // lying broken
  }
  for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, x = side * U(r, 8.5, 27), z = footZ + U(r, 0.5, 7); if (x > -23 && x < -10.5 && z > 25.2) { r(); r(); r(); continue; } shieldGround(lit, x, terrainY(x, z) + 0.06, z, new THREE.Euler(-Math.PI / 2 + U(r, -0.35, 0.35), U(r, 0, TAU), U(r, -0.3, 0.3), "YXZ"), 4 + (i % 2) * (i % 3)); }
  for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1, x = side * U(r, 7.5, 28), z = footZ + U(r, -0.4, 9); arrow(lit, x, terrainY(x, z) - 0.15, z, new THREE.Euler(U(r, 0.3, 0.8), U(r, 0, TAU), U(r, -0.2, 0.2), "YXZ")); }
  { const geo = ROCK_GEO; for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, x = side * U(r, 8, 28), z = footZ + U(r, -0.6, 4); if (x > -23 && x < -10.5 && z > 25.2) { r(); r(); r(); r(); continue; } lit.add(geo, M.lime(), atS(x, terrainY(x, z) + 0.05, z, U(r, 0.15, 0.4), U(r, 0.12, 0.3), U(r, 0.15, 0.4), r() * TAU)); } } // fallen stones
  for (let i = 0; i < 40; i++) { const k = i % 4, x = k < 2 ? U(r, CX0 - 6, CX1 + 6) : (k === 2 ? CX0 - U(r, 2.5, 6) : CX1 + U(r, 2.5, 6)), z = k === 0 ? WALL_Z + U(r, 2.6, 7) : k === 1 ? CZ0 - U(r, 2.5, 6) : U(r, CZ0, WALL_Z); if (z > WALL_Z && (Math.abs(x) < 10 || x > -26 && x < -6) || inTheWay(x - 1.6, x + 1.6, terrainY(x, z) - 0.5, terrainY(x, z) + 2.6, z - 1.6, z + 1.6)) continue; /* r2: a bush in a sight line = a green blob at the frame edge */ refTree(b, "bush", x, terrainY(x, z), z, U(r, 0.8, 1.6), i * 19 + 4); }
  // scene B ("broken ladders piled around the walls"): a heap of snapped ladders against the wall foot in the lane
  for (const [x, z, yaw, len, lift] of [[-12.4, 23.6, 0.4, 5.2, 0.06], [-13.6, 24.1, -0.9, 4.4, 0.16], [-15.2, 23.4, 1.3, 3.8, 0.06], [-17.4, 24.0, 0.2, 5.6, 0.06], [-17.0, 23.8, -0.6, 4.0, 0.2], [-19.8, 23.5, 1.0, 4.8, 0.06], [-21.2, 24.2, -0.3, 3.6, 0.15]] as const)
    ladder(lit, atE(x, terrainY(x, z) + lift, z, new THREE.Euler(-Math.PI / 2 + 0.05, yaw, (lift > 0.1 ? 0.12 : 0), "YXZ")), len, 1);
  ram(b, 15.5, terrainY(15.5, 28.5), 28.5, 0.5);
  { const g = new THREE.Group(); g.name = "nowOnly"; lit.build(g); root.add(g);
    // scene B v1 (user: "animate the ladder hanging and moving from the air"): broken ladders still hooked over the
    // parapet, hanging down the face; a one-rail ladder hangs from that rail's hook (so it rests tilted, COM under it)
    DYN.hang.length = 0;
    for (const h of HANG) {
      const pv = new THREE.Group(); pv.name = "hangLadder"; pv.position.set(h.x, WALK_Y + 1.0, WALL_Z + WALL_T / 2 + 0.08); pv.userData = h;
      const hb = new Batch(), ox = h.broken ? 0.28 : 0, m4 = new THREE.Matrix4().makeTranslation(ox, -h.len, 0.04);
      ladder(hb, m4, h.len, h.broken);
      for (const sx of h.broken ? [-0.28] : [-0.28, 0.28]) { // iron hooks bent back over the breastwork top
        hb.add(boxGeo(V(sx + ox - 0.035, -0.12, -0.02), V(sx + ox + 0.035, 0.1, 0.05)), M.iron()); hb.add(boxGeo(V(sx + ox - 0.035, 0.04, -0.42), V(sx + ox + 0.035, 0.1, 0.05)), M.iron()); hb.add(boxGeo(V(sx + ox - 0.035, -0.08, -0.42), V(sx + ox + 0.035, 0.1, -0.36)), M.iron()); }
      hb.build(pv, !!h.hero); g.add(pv); DYN.hang.push(pv);
    } }
  // r1 B2 memory: the same wall a month ago, whole ladders leaning on it (climbers + archers are cards)
  { const lp = new THREE.Group(); lp.name = "ladderPast"; root.add(lp);
    for (const hero of [true, false]) { const lb = new Batch(); for (let k = 0; k < MEM_LADDERS.length; k++) { if ((k === 2) !== hero) continue; const [x, , z] = ladAt(k, 0); ladder(lb, atE(x, terrainY(x, z), z, new THREE.Euler(-LAD_TILT, 0, 0)), 9.4 / Math.cos(LAD_TILT) + 0.3, 0); } lb.build(lp, true); } } // v3: all memory ladders cast again (the user liked the v1 attack)
  // r1 C the timelapse: a skin of new stone thickening the west curtain course by course, scaffolding, block piles
  { const g = new THREE.Group(); g.name = "buildPast"; root.add(g); DYN.courses.length = 0;
    for (let k = 0; k < SKIN.n; k++) { const cb = new Batch(); box(cb, SKIN.x0, k * SKIN.course, SKIN.z0 - 0.05, SKIN.x1, (k + 1) * SKIN.course - 0.02, SKIN.z1, M.lime(), 4.5); const cg = new THREE.Group(); cb.build(cg); for (const m of [...cg.children]) { g.add(m); DYN.courses.push(m as THREE.Mesh); } }
    const sb = new Batch(), zs = SKIN.z1 + 0.9;
    if (false) for (let x = SKIN.x0 + 0.4; x <= SKIN.x1; x += 2.6) for (const z of [SKIN.z1 + 0.85]) sb.add(new THREE.CylinderGeometry(0.06, 0.07, 10.5, 6).translate(0, 5.25, 0), M.dark(), at(x, 0, z));
    if (false) for (let y = 1.8; y < 10; y += 1.9) { sb.add(boxGeo(V(SKIN.x0, y, SKIN.z1 + 0.1), V(SKIN.x1, y + 0.08, SKIN.z1 + 0.95)), M.wood(), new THREE.Matrix4()); sb.add(new THREE.CylinderGeometry(0.04, 0.04, SKIN.x1 - SKIN.x0, 5).rotateZ(Math.PI / 2), M.dark(), at((SKIN.x0 + SKIN.x1) / 2, y + 1.0, SKIN.z1 + 0.9)); }
    for (let i = 0; i < 26; i++) { const x = SKIN.x0 + 1 + (i % 9) * 1.5, z = zs + 2.2 + Math.floor(i / 9) * 0.75; box(sb, x - 0.45, 0, z - 0.3, x + 0.45, 0.55 + (i % 2) * 0.55, z + 0.3, M.lime(), 2); }
    D.stonePile(sb, SKIN.x0 + 3, terrainY(SKIN.x0 + 3, zs + 4.5), zs + 4.5, 10, 77); D.stonePile(sb, SKIN.x1 - 2.5, terrainY(SKIN.x1 - 2.5, zs + 4.2), zs + 4.2, 8, 78);
    sb.build(g); }
  // ---- the hill: olive groves, cypress, stone pines, palms, dry-stone terraces ----
  const B0 = b;
  for (let i = 0; i < 520; i++) { // v4: twice the groves (the slopes read bare)
    const x = U(r, -160, 170), z = U(r, -120, 200), d = Math.hypot(Math.max(0, Math.abs(x) - 34), Math.max(0, z - 30, CZ0 - 4 - z));
    if (d < 7 || Math.abs(x - pathX(z)) < 6 && z > 20 || (Math.abs(x - CAMP[0]) < 46 && Math.abs(z - CAMP[2]) < 34) || x > 145) continue;
    const y = terrainY(x, z), k = r(), b = inTheWay(x - 2.6, x + 2.6, y, y + 13, z - 2.6, z + 2.6) || inSea(x, z) ? new Batch() : B0; /* scene C: none in the sea (dummy keeps the rng order) */ // r2: no crown in a sight line (same rng order)
    if (k < 0.58) refTree(b, "oak", x, y, z, U(r, 4.2, 6.2), i * 13 + 5); // olives: crooked forked trunks, lumpy crowns
    else if (k < 0.78) cypress(b, x, y, z, U(r, 8, 13), i * 7 + 3);
    else if (k < 0.9) stonePine(b, x, y, z, U(r, 9, 13), i * 5 + 1);
    else refTree(b, "bush", x, y, z, U(r, 0.9, 1.7), i * 3 + 2);
  }
  for (const [x, z] of [[-36, 44]] as const) palm(b, x, terrainY(x, z), z, U(r, 7, 9.5), x * 11 + z);
  for (let t = 0; t < 3; t++) { const rad = 50 + t * 11, pts: [number, number][] = []; for (let a = -0.6; a <= 3.2; a += 0.05) { const x = Math.cos(a) * rad * 1.2, z = 10 + Math.sin(a) * rad; const dd = Math.hypot(Math.max(0, Math.abs(x) - 34), Math.max(0, z - 30, CZ0 - 4 - z)); if (Math.abs(x - pathX(z)) < 5 || dd < 9 || dd > 52 || z > 90 || inSea(x, z, 3)) { if (pts.length > 1) terraceWall(b, pts); pts.length = 0; continue; } pts.push([x, z]); } if (pts.length > 1) terraceWall(b, pts); }
  { const geo = ROCK_GEO; // the crag (refs 06/07, verifier v2): outcrops + scrub on the slopes
    for (let i = 0; i < 90; i++) { const x = U(r, -95, 95), z = U(r, -90, 100), d = Math.hypot(Math.max(0, Math.abs(x) - 34), Math.max(0, z - 30, CZ0 - 4 - z));
      if (d < 5 || d > 60 || Math.abs(x - pathX(z)) < 6 || nearLens(x, z, 4, terrainY(x, z) + 4)) continue;
      const sc = U(r, 0.8, 2.6) * (1.4 - d / 60), b = inSea(x, z) ? new Batch() : B0; // scene C: none in the sea
      b.add(geo, M.rock(), new THREE.Matrix4().compose(V(x, terrainY(x, z) - 0.25 * sc, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(U(r, -0.4, 0.4), r() * TAU, U(r, -0.4, 0.4))), V(sc * U(r, 1, 1.8), sc * U(r, 0.5, 0.9), sc)));
      if (r() < 0.6) refTree(b, "bush", x + sc, terrainY(x + sc, z), z, U(r, 0.7, 1.3), i * 11 + 9); } }
  // ---- the Viking camp on the plain (v4, ref 25: real A-frame tents in loose clusters along trampled lanes, every tent
  // with its own clutter: shields leaning on the canvas, firewood, crates, barrels, sacks; cook fires with cauldrons
  // between them (lit at night), shield + spear racks, wattle pens, carts) ----
  const cy = PLAIN_Y, tents: [number, number, number, number][] = [];
  for (let gx = -44; gx <= 40; gx += 6.4) for (let gz = 94; gz <= 156; gz += 6.8) {
    const x = gx + U(r, -1.6, 1.6) + ((Math.round(gz) / 6.8) % 2) * 2.2, z = gz + U(r, -1.4, 1.4);
    if (Math.hypot(x - CHIEF_TENT[0], z - CHIEF_TENT[2]) < 12 || Math.abs(x - pathX(z)) < 5 || r() < 0.18) continue;
    if (Math.hypot(x - 21, z - 137) < 6.5) continue; // v7 verifier: the tent filling shot 5's foreground
    if (Math.abs(z - 128) < 2.6 || Math.abs(x + 12) < 2.4) continue; // two lanes through the camp
    tents.push([x, z, [Math.PI, Math.PI / 2, -Math.PI / 2, 0][Math.floor(r() * 4)] + U(r, -0.22, 0.22), Math.floor(r() * 3)]);
  }
  tents.forEach(([x, z, yw, k], i) => {
    const w = U(r, 2.6, 3.4), l = U(r, 3.6, 4.8), h = U(r, 2.1, 2.7);
    if (!D.tent(b, x, cy, z, yw, w, l, h, k)) return; // culled at a lens: its clutter goes with it
    const fx = Math.sin(yw), fz = Math.cos(yw), sx = Math.cos(yw), sz = -Math.sin(yw); // front + side directions
    const j = i % 6;
    if (j !== 3) shieldGround(b, x + sx * (w / 2 + 0.25), cy + 0.42, z + sz * (w / 2 + 0.25) + fz * 0.6, new THREE.Euler(-0.3, yw + Math.PI / 2, 0.06 * (i % 2 ? 1 : -1), "YXZ"), i % 5);
    if (j === 0 || j === 4) D.firewood(b, x - sx * (w / 2 + 0.6), cy, z - sz * (w / 2 + 0.6), yw);
    if (j === 1) D.crates(b, x + fx * (l / 2 + 0.9) - sx * 1.2, cy, z + fz * (l / 2 + 0.9) - sz * 1.2, yw + 0.3, i);
    if (j === 2 || j === 5) barrel(b, x + fx * (l / 2 + 0.6) + sx * 1.3, cy, z + fz * (l / 2 + 0.6) + sz * 1.3, 0.9);
    if (j === 3) D.sacks(b, x - sx * (w / 2 + 0.5), cy, z - sz * (w / 2 + 0.5), 3, i);
    if (j === 5) shieldGround(b, x - sx * (w / 2 + 0.25), cy + 0.42, z - sz * (w / 2 + 0.25), new THREE.Euler(-0.3, yw - Math.PI / 2, -0.05, "YXZ"), (i + 2) % 5);
  });
  D.tent(b, CHIEF_TENT[0], cy, CHIEF_TENT[2], Math.PI, CHIEF_W, CHIEF_L, CHIEF_H, 0, true, TDOOR_HW);
  // scene D v2 (user: "make it look like a chief tent"): the raven banner on a pole over the front gable, shields leaning along
  // both long sides, inside a carved high seat at the back, shields hung on the back gable, the pay chest, a weapon rack
  banner(D.NOCAST, CHIEF_TENT[0], cy + CHIEF_H - 0.6, TDOOR_Z - 0.25, 0, true, 2.9); // thin poles in NOCAST: their moon shadows broke into dotted lines on the canvas
  for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) shieldGround(b, CHIEF_TENT[0] + sd * (CHIEF_W / 2 + 0.28), cy + 0.42, TDOOR_Z + 1.2 + k * 1.6, new THREE.Euler(-0.3, sd * Math.PI / 2, 0.05 * (k % 2 ? 1 : -1), "YXZ"), k + (sd > 0 ? 2 : 0));
  const tb = new Batch(); // scene D v2: the chief's tent interior = a story set (world.ts hideNear keeps "chiefTentSet")
  { const sx = CHIEF_TENT[0], sz = CHIEF_TENT[2] + CHIEF_L / 2 - 1.0, wd = lam("sicSeatWood", () => ({ color: "#6a4228" })), gold = lam("sicSeatGold", () => ({ color: "#d9a94a" }));
    tb.add(boxGeo(V(-0.45, 0.42, -0.35), V(0.45, 0.52, 0.35)), wd, at(sx, cy, sz)); // the seat
    for (const ex of [-0.4, 0.4]) for (const ez of [-0.3, 0.3]) tb.add(boxGeo(V(-0.05, 0, -0.05), V(0.05, 0.42, 0.05)), wd, at(sx + ex, cy, sz + ez));
    tb.add(boxGeo(V(-0.45, 0.52, 0.27), V(0.45, 1.7, 0.35)), wd, at(sx, cy, sz)); // the high back
    for (const ex of [-0.48, 0.48]) { tb.add(boxGeo(V(-0.06, 0, 0.24), V(0.06, 1.95, 0.38)), wd, at(sx + ex, cy, sz)); tb.add(new THREE.SphereGeometry(0.09, 10, 8), gold, at(sx + ex, cy + 2.02, sz + 0.31)); }
    tb.add(boxGeo(V(-0.4, 1.3, 0.25), V(0.4, 1.36, 0.26)), gold, at(sx, cy, sz));
    tb.add(new THREE.PlaneGeometry(0.8, 0.62).rotateX(-Math.PI / 2), lam("sicFur", () => ({ color: "#8a6a4a" })), at(sx, cy + 0.535, sz - 0.02)); // a fur on the seat
    for (const ex of [-1.9, 1.9]) K.roundShield(tb, atE(sx + ex, cy + 1.9, sz + 0.85, new THREE.Euler(0, Math.PI, 0)), ex < 0 ? 1 : 3, 0.5);
    K.coinChest(tb, at(sx + 2.0, cy, sz - 1.6, -0.5), 9); K.weaponRack(tb, at(sx - 2.3, cy, sz - 1.8, 0.4), 1.8); } // door toward the castle (front gable = local +z)
  // scene D v1: a red wool rug on the tent floor (the camp grass showed inside the peek)
  { const rug = lam("sicChiefRug", () => ({ map: ctex("sicChiefRugT", 256, 384, (g) => { g.fillStyle = "#5a2630"; g.fillRect(0, 0, 256, 384); g.strokeStyle = "#a8844e"; g.lineWidth = 7; g.strokeRect(14, 14, 228, 356); g.strokeStyle = "#3a1a26"; g.lineWidth = 4; g.strokeRect(28, 28, 200, 328); for (let k = 0; k < 7; k++) { const y = 62 + k * 44; g.fillStyle = k % 2 ? "#7a3a3c" : "#3e4a68"; g.beginPath(); g.moveTo(128, y - 14); g.lineTo(146, y); g.lineTo(128, y + 14); g.lineTo(110, y); g.closePath(); g.fill(); } }), polygonOffset: true, polygonOffsetFactor: -2 }));
    tb.add(new THREE.PlaneGeometry(4.6, 7.2).rotateX(-Math.PI / 2), rug, at(CHIEF_TENT[0], cy + 0.06, CHIEF_TENT[2])); }
  { const tg = new THREE.Group(); tg.name = "chiefTentSet"; tb.build(tg); root.add(tg); }
  trestles(b, CAMP_COFFIN[0], cy, CAMP_COFFIN[2], 0); // r1: the coffin (a moving object) lies on these, inside the tent
  for (const s of [-1, 1]) for (const e of [1.55, -1.5]) { const x = CAMP_COFFIN[0] + s * 0.75, z = CAMP_COFFIN[2] + e; K.candlestick(b, at(x, cy, z), 1.05); D.flame(nb, nl, x, cy + 1.36, z, 0.12, 90 + s + e, 3.6, 0.75); }
  // scene D v1 (user: "lack of lighting ... inside the tent"): a warm lamp light under the ridge fills the canvas room
  { const l = new THREE.PointLight(new THREE.Color(1.0, 0.66, 0.32), 0.85, 8.5); l.position.set(CHIEF_TENT[0], cy + 3.1, CHIEF_TENT[2] + 0.4); nl.add(l); }
  // the door cloths (posed every frame by world.ts from story.ts flapPoint) + the warm light it lets out as it opens
  for (const side of [-1, 1]) { const nu = 12, nv = 10, g = new THREE.BufferGeometry(), pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv: number[] = [], idx: number[] = [];
    let n = 0; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = flapPoint(side, i / nu, j / nv, 0, 0); pos.set(q, n); n += 3; uv.push(1 - j / nv, i / nu); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, a + 1, c + 1, a, c + 1, c); }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, D.CHIEF_CANVAS()); m.name = side < 0 ? "dynFlap" : "storyFlapR"; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); if (side < 0) DYN.flap = m; }
  { const sp = new THREE.PointLight(new THREE.Color(1.0, 0.62, 0.3), 0, 6); sp.position.set(CHIEF_TENT[0] - 0.3, cy + 1.2, TDOOR_Z + 0.5); nl.add(sp); DYN.spill = sp; }
  banner(b, CHIEF_TENT[0] - CHIEF_W / 2 - 0.9, cy, TDOOR_Z - 0.3, 0, true, 4.6); banner(b, CHIEF_TENT[0] + CHIEF_W / 2 + 0.9, cy, TDOOR_Z - 0.3, 0, false, 4.2);
  // v7 verifier (shot 6 "empty mud" foreground): a cold fire ring (the camp put out its fires), firewood, a bench, shields + a spear
  D.cookFire(b, 2.6, cy, 106.4, 61); D.firewood(b, 1.2, cy, 107.6, 0.9); D.bench(b, 3.9, cy, 105.4, 0.7, 1.4); D.sacks(b, 0.6, cy, 105.8, 2, 63);
  shieldGround(b, 3.2, cy + 0.06, 104.4, new THREE.Euler(-Math.PI / 2 + 0.1, 0.4, 0, "YXZ"), 2); K.brokenSpear(b, atE(1.6, cy + 0.03, 104.9, new THREE.Euler(Math.PI / 2 - 0.04, 1.1, 0, "YXZ")), 1.9);
  // the vigil round the coffin: four torches at its corners, braziers either side of the chief's door
  for (const s of [-1, 1]) D.torch(D.NOCAST, CHIEF_TENT[0] + s * 2.6, cy, TDOOR_Z - 0.45, 2.0, nb, nl, s * 7 + 3, 6.0, 1.1); // flanking the door (scene D v2: the bigger tent's front) // scene D v1: flanking the door (the spy's goal reads lit from frame 0)
  D.brazier(b, CHIEF_TENT[0] + 1.95, cy, TDOOR_Z - 1.15, nb, nl, 6);
  // scene D v1: the spy's hiding places on his way to the door (story.ts SPY_S0 / SPY_S1): two barrels + sacks, a crate
  // stack, and the dozing guard's crate seat beside the door (each one blocks the guard's line to the spy)
  // (kept >= 0.9 m off the lens line, x ~7.6-8.6: a lens passing over them filled the frame with barrel tops)
  // scene D v2: closer together (a slow sneak has to fit the line): barrels, then crates against the tent front, then the door
  barrel(b, 5.15, cy, 108.2, 0.9); barrel(b, 5.72, cy, 108.3, 0.84); D.sacks(b, 3.7, cy, 108.45, 2, 71); /* v4: off his start (pink blobs in front of him) */
  D.crates(b, 3.35, cy, 108.95, Math.PI, 72); // v4: off the one-direction line (stood at 6.1, 109.12), he sets out beside it
  D.crate(b, SPY_DOZE[0], cy, SPY_DOZE[2] + 0.24, 0.1, 0.5); // r1: the left one filled the spy's peek
  for (const s of [-1, 1]) D.crates(b, CHIEF_TENT[0] + s * (CHIEF_W / 2 + 0.9), cy, CHIEF_TENT[2] + 2.5, 0.2 * s, s + 40);
  D.spearRack(b, CHIEF_TENT[0] - CHIEF_W / 2 - 1.0, cy, CHIEF_TENT[2] - 0.6, Math.PI / 2, 7); shieldRack(b, CHIEF_TENT[0] + CHIEF_W / 2 + 1.1, cy, CHIEF_TENT[2] - 0.8, -Math.PI / 2, 4, 3);
  // fires, racks, pens + carts in the lanes between the tents
  let fires = 0;
  for (let i = 0; i < 60 && fires < 12; i++) { const [x, z] = tents[(i * 7) % tents.length], fx2 = x + U(r, 2.6, 3.4) * (i % 2 ? 1 : -1), fz2 = z + U(r, 2.6, 3.6);
    if (tents.some(([tx, tz]) => Math.hypot(tx - fx2, tz - fz2) < 3.0) || Math.hypot(fx2 - CHIEF_TENT[0], fz2 - CHIEF_TENT[2]) < 8) continue;
    D.cookFire(b, fx2, cy, fz2, i + 3, nb, nl); fires++;
    D.bench(b, fx2 + 1.4, cy, fz2 + 0.3, Math.PI / 2 + 0.2, 1.5); if (i % 3 === 0) D.firewood(b, fx2 - 1.5, cy, fz2 - 0.4, 0.6);
  }
  for (let i = 0; i < 8; i++) { const [x, z] = tents[(i * 5 + 1) % tents.length]; shieldRack(b, x + 2.6, cy, z - 2.4, U(r, -0.4, 0.4), 4 + (i % 2), i); }
  for (let i = 0; i < 7; i++) { const [x, z] = tents[(i * 9 + 4) % tents.length]; D.spearRack(b, x - 2.6, cy, z + 2.4, U(r, -0.5, 0.5), 5 + (i % 3)); }
  for (let i = 0; i < 5; i++) { const [x, z] = tents[(i * 11 + 6) % tents.length]; spearStack(b, x + 2.3, cy, z - 1.6, i); }
  { const cx = 13.5, cz = 131; D.cookFire(b, cx, cy, cz, 77, nb, nl); D.bench(b, cx + 1.5, cy, cz + 0.3, Math.PI / 2, 1.5); shieldRack(b, cx - 3.0, cy, cz - 1.2, 0.3, 5, 2); D.spearRack(b, cx + 3.2, cy, cz - 2.2, -0.4, 6); barrel(b, cx - 1.6, cy, cz + 2.2, 0.9); barrel(b, cx - 0.9, cy, cz + 2.6, 0.85); D.firewood(b, cx + 0.6, cy, cz + 2.4, 0.4); D.crates(b, cx + 2.4, cy, cz + 1.6, 0.2, 31);
    for (let k = 0; k < 4; k++) shieldGround(b, cx - 4.6 + k * 0.55, cy + 0.42, cz + 1.8, new THREE.Euler(-0.3, -0.4, 0, "YXZ"), k); } // v6 verifier: the ref camp's clutter in the day lens
  D.cart(b, -14, cy, 131, 0.4); D.cart(b, 20, cy, 140, -1.1); D.cart(b, -30, cy, 112, 2.0);
  D.fence(b, V(-40, cy, 158), V(-22, cy, 160)); D.fence(b, V(-22, cy, 160), V(-20, cy, 148)); D.fence(b, V(24, cy, 98), V(38, cy, 101));
  { const dm = lam("sicCampDirt", () => ({ map: dirtTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); // trampled earth round the tents + the lanes
    for (let i = 0; i < 22; i++) { const x = U(r, -46, 42), z = U(r, 92, 158), s = U(r, 3, 6); b.add(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), dm, atS(x, cy + 0.03, z, s * U(r, 1, 1.8), 1, s, r() * TAU)); }
    for (let z = 92; z < 158; z += 7) b.add(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), dm, atS(-12 + U(r, -1, 1), cy + 0.035, z, 2.2, 1, 4.5, U(r, -0.2, 0.2)));
    for (let x = -46; x < 42; x += 7) b.add(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), dm, atS(x, cy + 0.035, 128 + U(r, -1, 1), 4.5, 1, 2.2, Math.PI / 2 + U(r, -0.2, 0.2))); }
  groundCover(b, 700, 77, -50, 46, 88, 162, () => cy, (x, z) => !(Math.abs(x - CHIEF_TENT[0]) < CHIEF_W / 2 + 0.2 && Math.abs(z - CHIEF_TENT[2]) < CHIEF_L / 2 + 0.2) && !tents.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 2.6) && Math.abs(z - 128) > 3 && Math.abs(x + 12) > 3 && !nearLens(x, z, 7), 0.18); // no yTop: the lens stands above the tufts
  // ---- v7 the chief's arms by his tent (user prop sheets: Dane axes, swords, spears, round + kite shields, a Byzantine
  // trumpet with its banner, Norse war horns, the pay chest of struck coins; tour shot 13) ----
  { const ax = 15.4, az = 110.6, ty = cy + 0.786, bs = (x: number, y: number, z: number, X: THREE.Vector3, Y: THREE.Vector3) => new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y)).setPosition(x, y, z);
    K.weaponRack(b, at(ax, cy, az), 2.6);
    [-1.1, -0.72, -0.34].forEach((dx, k) => K.daneAxe(b, atE(ax + dx, cy, az + 0.55, new THREE.Euler(-0.41, 0.12 * (k - 1), 0.03 * k, "YXZ")), 1.55 + 0.05 * k));
    [0.12, 0.42, 0.72, 1.0].forEach((dx, k) => K.spear(b, atE(ax + dx, cy, az + 0.6, new THREE.Euler(-0.44, 0, -0.03 + 0.02 * k, "YXZ")), 2.3 + 0.1 * (k % 2)));
    K.sword(b, atE(ax + 1.25, cy, az + 0.52, new THREE.Euler(-0.4, 0.2, 0, "YXZ")), 0.95, true);
    K.roundShield(b, atE(ax - 1.75, cy + 0.44, az + 0.55, new THREE.Euler(-0.22, 0.35, 0, "YXZ")), 0); K.roundShield(b, atE(ax + 1.75, cy + 0.44, az + 0.6, new THREE.Euler(-0.22, -0.3, 0, "YXZ")), 2);
    const tx = 15.8, tz = 113.5;
    K.trestleTable(b, at(tx, cy, tz), 2.0, 0.75, 0.78);
    { const hx = 16.5, hz = 112.3; // v7 verifier: the horn stand (trumpets hung by cords, banners down; war horns on pegs)
      b.add(new THREE.CylinderGeometry(0.06, 0.07, 2.4, 8).translate(0, 1.2, 0), K.PM.dark(), at(hx, cy, hz)); b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 8).rotateZ(Math.PI / 2), K.PM.dark(), at(hx - 0.55, cy + 2.25, hz));
      for (const [px, py, L] of [[-1.35, 1.95, 1.3], [-1.2, 1.35, 1.2]] as const) { K.byzTrumpet(b, at(hx + px, cy + py, hz + 0.06, 0, 1.35), L); D.stick(b, V(hx + px + 0.3, cy + py, hz + 0.06), V(hx + px + 0.3, cy + 2.25, hz + 0.06), 0.008, K.PM.rope(), 4); }
      K.warHorn(b, at(hx + 0.08, cy + 1.75, hz + 0.1, 0, 1.4)); K.warHorn(b, at(hx - 0.08, cy + 1.05, hz + 0.1, Math.PI, 1.3)); }
    K.warHorn(b, bs(tx + 0.3, ty + 0.11, tz + 0.05, V(1, 0, 0.1).normalize(), V(0, 0, -1)).multiply(new THREE.Matrix4().makeScale(1.3, 1.3, 1.3)), 1.0);
    pennant(b, 12.0, cy, 109.8, 0.3, 4.4); pennant(b, 19.2, cy, 111.0, -0.3, 4.0);
    K.sword(b, bs(tx - 0.4, ty + 0.012, tz + 0.25, V(0, 0, 1), V(1, 0, 0)), 0.95); K.sword(b, bs(tx + 0.1, ty + 0.012, tz + 0.3, V(0, 0, 1), V(0.98, 0, 0.2).normalize()), 0.9);
    K.kiteShield(b, atE(tx - 1.3, cy + 0.56, tz + 0.1, new THREE.Euler(-0.2, 0.35, 0, "YXZ")), 0); K.kiteShield(b, atE(tx + 1.35, cy + 0.56, tz + 0.05, new THREE.Euler(-0.2, -0.35, 0, "YXZ")), 2); // at the table ends, clear of the lens
    K.coinChest(b, at(15.7, cy, 114.6, 0.3), 9); K.roundShield(b, atE(17.1, cy + 0.06, 114.5, new THREE.Euler(-Math.PI / 2 + 0.08, 0.6, 0, "YXZ")), 3); // v7: the pay chest + a shield in the foreground
    K.kiteShield(b, atE(12.2, cy + 0.56, 112.2, new THREE.Euler(-0.2, 0.6, 0, "YXZ")), 1);
    barrel(b, 17.6, cy, 112.2, 0.9); D.firewood(b, 17.8, cy, 114.6, 0.3);
  }
  // ---- v7 the siege debris round the burnt ram (user siege sheets; tour shot 15): hacked shields, snapped spears, a
  // broken ladder, arrows stuck in the ground ----
  { const rx = 15.5, rz = 28.5, rr = rng(91);
    for (let i = 0; i < 7; i++) { const x = rx + U(rr, -4.5, 3.5), z = rz + U(rr, 1.6, 5.2); K.roundShield(b, atE(x, terrainY(x, z) + 0.05, z, new THREE.Euler(-Math.PI / 2 + U(rr, -0.3, 0.3), U(rr, 0, TAU), U(rr, -0.25, 0.25), "YXZ")), [5, 1, 0, 3, 5, 2, 4][i], 0.44, 1); }
    for (let i = 0; i < 8; i++) { const x = rx + U(rr, -5, 4), z = rz + U(rr, 1.2, 6); K.brokenSpear(b, atE(x, terrainY(x, z) + 0.03, z, new THREE.Euler(Math.PI / 2 - 0.05, U(rr, 0, TAU), 0, "YXZ")), U(rr, 0.8, 1.6), i % 3 !== 2); }
    for (let i = 0; i < 40; i++) { const x = rx + U(rr, -6, 5), z = rz + U(rr, 0.5, 7); arrow(b, x, terrainY(x, z) - 0.15, z, new THREE.Euler(U(rr, 0.3, 0.8), U(rr, 0, TAU), U(rr, -0.2, 0.2), "YXZ")); }
    ladder(b, atE(rx - 3.2, terrainY(rx - 3.2, rz + 3.4) + 0.06, rz + 3.4, new THREE.Euler(-Math.PI / 2 + 0.04, 1.2, 0, "YXZ")), 4.6, 1);
    K.kiteShield(b, atE(rx + 2.6, terrainY(rx + 2.6, rz + 2.2) + 0.55, rz + 2.2, new THREE.Euler(-0.5, -0.6, 0.3, "YXZ")), 1);
  }
  // ---- the procession props outside the gate: the coffin on its bier under the canopy ----
  // r1: the coffin + canopy are moving objects now (world.ts poseDyn): built at the local origin
  DYN.coffin = groupOf(root, "dynCoffin", (cb) => coffin(cb, 0, 0, 0, 0, true));
  DYN.canopy = groupOf(root, "dynCanopy", (cb) => canopy(cb, 0, 1.0, 0, 0));
  DYN.canopy.traverse((o) => { o.castShadow = false; }); // H1 v5: its hard roof shadow turned half the red coffin purple ("shadow glitches")
  // scene E1: the gold heap the bishop sits on in his picture of the burial (world.ts shows + shrinks it), built at its base
  DYN.heap = groupOf(root, "dynHeap", (hb) => {
    const hg = new THREE.SphereGeometry(0.85, 22, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.72, 1), hp = hg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i); hp.setY(i, hp.getY(i) * (1 + 0.06 * Math.sin(x * 13 + z * 7))); } hg.computeVertexNormals();
    hb.add(hg, M.gold(), at(0, -0.02, 0));
    const r = rng(9151);
    for (let i = 0; i < 320; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.05, y = d < 0.85 ? 0.612 * Math.sqrt(Math.max(0, 1 - (d / 0.85) ** 2)) : 0.004;
      K.coin(hb, mm4(at(Math.cos(a) * d, y, Math.sin(a) * d), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 1.4, r() * 6, (r() - 0.5) * 1.4)))); }
    K.coinChest(hb, at(0.55, 0, -0.62, 0.7), 9);
    // scene E3 (user: "like he is staying in a room full of gold"): more heaps round him, overflowing chests, gold plate, a carpet of
    // coins on the grass (all behind / beside him from the heap lens; nothing on the grave side, x < -1.5 relative)
    for (const [hx, hz, R, H] of [[1.9, -1.5, 0.75, 0.55], [2.9, 0.1, 0.95, 0.75], [2.2, 1.6, 0.8, 0.6], [0.6, 1.55, 0.6, 0.45], [0.4, -1.35, 0.55, 0.4], [3.9, -1.4, 0.7, 0.5], [3.7, 1.8, 0.65, 0.5], [-0.6, 1.9, 0.5, 0.35]] as const) {
      const g2 = new THREE.SphereGeometry(R, 16, 8, 0, TAU, 0, Math.PI / 2).scale(1, H / R, 1); hb.add(g2, M.gold(), at(hx, -0.02, hz));
      for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 1.1, y = d < R ? H * Math.sqrt(Math.max(0, 1 - (d / R) ** 2)) : 0.004;
        K.coin(hb, mm4(at(hx + Math.cos(a) * d, y, hz + Math.sin(a) * d), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 1.4, r() * 6, (r() - 0.5) * 1.4)))); } }
    for (const [cx, cz, yw] of [[1.6, -0.75, 0.4], [2.6, 1.0, -0.6], [3.2, -0.6, 0.2], [1.0, 2.4, 1.1]] as const) K.coinChest(hb, at(cx, 0, cz, yw), 9);
    for (const [cx, cz] of [[1.3, 1.0], [2.4, -0.4], [3.3, 0.9]] as const) K.candlestick(hb, at(cx, 0.02, cz), 0.55);
    K.reliquary(hb, at(2.5, 0.6, 0.05, 0.3), false);
    K.sword(hb, atE(1.9, 0.62, -1.4, new THREE.Euler(0, 0.7, Math.PI / 2 - 0.5)), 0.95, true);
    for (let i = 0; i < 700; i++) { const a = r() * TAU, d = 0.8 + Math.sqrt(r()) * 3.8, x = Math.cos(a) * d, z = Math.sin(a) * d; if (x < -1.2) continue;
      K.coin(hb, mm4(at(x, 0.004, z), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3)))); }
  });
  // scene E1: the bier waits on two low trestles down the road (shown in shot 8 only: SHOTS show)
  groupOf(root, "trestleE", (tb) => { const z = C_REST, x = pathX(z), y = gY(x, z), yaw = Math.atan(pathSlope(z)), top = TR_Y + 0.04, k = top / 0.9;
    for (const dz of [-0.9, 0.9]) { const m = at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(0, 0, dz)).multiply(new THREE.Matrix4().makeScale(1, k, 1));
      tb.add(boxGeo(V(-0.6, 0.78, -0.07), V(0.6, 0.9, 0.07)), M.wood(), m);
      for (const sd of [-1, 1]) tb.add(new THREE.CylinderGeometry(0.045, 0.05, 0.95, 6).translate(0, 0.45, 0), M.wood(), m.clone().multiply(atE(sd * 0.45, 0, 0, new THREE.Euler(0, 0, sd * 0.25)))); } });
  // scene E1: the bench the bishop dozes on in the church (shot 7)
  groupOf(root, "bishopBench", (bb) => { const [x, , z] = BENCH7;
    bb.add(boxGeo(V(-0.24, 0.42, -0.5), V(0.24, 0.5, 0.5), 0.6, true), M.wood(), at(x, 0, z));
    for (const sx of [-0.18, 0.18]) for (const sz of [-0.42, 0.42]) bb.add(boxGeo(V(-0.04, 0, -0.04), V(0.04, 0.42, 0.04)), M.dark(), at(x + sx, 0, z + sz)); });
  void ROAD_COFFIN;
  // ---- the reveal props in the gateway: the coffin set across the passage, the long iron bar jammed against the left leaf ----
  // r1: the two bars braced from behind the coffin (set across the doorway) over its lid into each half-shut leaf
  DYN.bars.length = 0;
  for (const s of [-1, 1]) { const a0 = LEAF_JAM, hx = s * (GATE_W / 2 - 0.17), dx = -s * Math.sin(a0), dz = -Math.cos(a0);
    const c = V(hx + dx * 1.5, 2.2, DOOR_Z + dz * 1.5), a = V(s * 0.25, 0.05, GATE_COFFIN[2] + 1.55);
    DYN.bars.push(groupOf(root, "dynBar" + s, (bb) => K.ironBar(bb, a, c, 2.2))); } // v7b verifier: "a thin navy pipe" -> lighter iron, thicker // v7: forged square bar, chisel foot, eye + collars (user sheet)
  // ---- v7d: near layers for shot 1 (stone pines framing the bottom, ref 06) + shot 2 (a raven standard on the apron) ----
  groupOf(root, "hookPines", (pb) => { for (const [x, z, h] of [[-28.8, 31.9, 10], [-31.6, 35.2, 8]] as const) stonePine(pb, x, terrainY(x, z), z, h, Math.round(Math.abs(x * 3 + z))); }); // scene C v1: hidden in shot 3 (green balls under the rising lens)
  // r1: the apron banner left out (the procession walks there; its bearers carry the banners)
  { // v9: the siege's litter across the slope under shot 1 (the bottom half was bare grass): shields, spears, arrows, stones
    const rr = rng(907), C0 = [-28.2, 46.9], F = [0.566, -0.824], R = [0.824, 0.566]; // the frame's ground band is ~30-44 m out (t 2..16 here)
    const pt = (t: number, l: number) => { const x = C0[0] + F[0] * t + R[0] * l, z = C0[1] + F[1] * t + R[1] * l; return [x, terrainY(x, z), z] as const; };
    for (const [t, l, yaw] of [[4, -3.5, 0.5], [9, 3.0, 2.0]] as const) { const [x, y, z] = pt(t, l); ladder(b, atE(x, y + 0.06, z, new THREE.Euler(-Math.PI / 2 + 0.04, yaw, 0, "YXZ")), 5.5, 1); } // ladders thrown down from the walls
    for (let i = 0; i < 30; i++) { const [x, y, z] = pt(U(rr, 2, 16), U(rr, -7.5, 7.5));
      if (i < 8) K.roundShield(b, atE(x, y + 0.07, z, new THREE.Euler(-Math.PI / 2 + U(rr, -0.3, 0.3), U(rr, 0, TAU), 0, "YXZ")), SH_K[i % 7], 0.6, i % 3 ? 1 : 0);
      else if (i < 14) K.brokenSpear(b, atE(x, y + 0.05, z, new THREE.Euler(Math.PI / 2 - 0.05, U(rr, 0, TAU), 0, "YXZ")), U(rr, 1.4, 2.2), i % 2 === 0);
      else if (i < 26) arrow(b, x, y - 0.1, z, new THREE.Euler(U(rr, 0.2, 0.6), U(rr, 0, TAU), U(rr, -0.2, 0.2), "YXZ"));
      else b.add(ROCK_GEO, M.rock(), new THREE.Matrix4().compose(V(x, y - 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(U(rr, -0.3, 0.3), U(rr, 0, TAU), 0)), V(U(rr, 0.9, 1.4), U(rr, 0.6, 0.9), U(rr, 0.9, 1.4)))); }
  } // ~8 m out: at 5 m it was a cut-off blob
  // ---- v7c verifier: near layers over the empty foreground of shots 5, 8 + 9 ----
  // H1 v5 (user: "why is the spear and the shield at the floor?"): the dropped guard shield + spear in the street are gone
  D.sacks(b, 2.0, 0.02, 9.6, 3, 41); D.basket(b, -1.9, 0.02, 9.4, 2, 0.9); D.crate(b, -2.25, 0.02, 10.1, 0.3, 0.55); // the street (shot 8) // scene I1: 1.3 m toward the left wall (they sat in front of Harald's hero spot)
  D.cart(b, 18.0, PLAIN_Y, 136.4, 0.9); D.firewood(b, 19.9, PLAIN_Y, 134.3, 0.4, 11); D.sacks(b, 20.6, PLAIN_Y, 135.4, 3, 43); // the camp (shot 5)
  // ---- v4 set dressing (user on v3: "the world looks empty") ----
  // the street (refs 08/09/23/28): market tables under striped awnings, goods at the doors, laundry across the street,
  // a vine pergola, lamps on brackets, benches; the middle stays clear for the walkers
  D.stall(b, -2.85, 0, 4.4, Math.PI / 2, 1, ["#c8503e", "#f2e6cc"]); D.stall(b, 2.85, 0, 10.3, -Math.PI / 2, 2, ["#3f6aa0", "#f2e6cc"]);
  for (const [x, z, k] of [[-3.0, 10.9, 0], [3.0, 6.9, 1], [3.0, 2.3, 3], [-3.0, 8.2, 5]] as const) { // H1: the jars moved back from 13.2 (a laugher stands at -3, 14.2)
    if (k % 2) D.crates(b, x, 0, z, 0.15 * k, k); else { D.amphora(b, x, 0.02, z, 0.85, x > 0 ? 0.18 : -0.18, false, k); D.amphora(b, x + (x > 0 ? -0.05 : 0.05), 0.02, z + 0.55, 0.7, 0, true, k + 1); }
    D.basket(b, x + (x > 0 ? -0.45 : 0.45), 0.02, z - 0.6, k, 0.9);
  }
  D.sacks(b, 3.0, 0.02, 5.4, 3, 9); D.sacks(b, -3.0, 0.02, -0.9, 2, 11);
  groupOf(root, "streetLaundry", (lb) => D.laundry(lb, V(-3.4, 5.1, 8.6), V(3.4, 5.4, 9.1), 3)); // scene I1: its own group (hidden in shot 11: the drop onto Harald framed its cloths as blank white cards) // H1 v5: at z 10.4-10.9 the crane into the high gateway shot went through the line // r2: the 2.6 / -0.9 lines filled the K rise with blank blue cloth
  D.pergola(b, -3.4, 0, 6.4, Math.PI / 2, 2.0, 1.25, 2.7, 4);
  D.awning(b, 3.4, 0, 7.6, -Math.PI / 2, 1.8, 1.0, 2.5, ["#7a9a5a", "#efe4c8"]);
  for (const [x, z] of [[-3.4, 11.9], [3.4, 7.0], [-3.4, 1.0], [3.4, -1.8], [-3.4, 15.0], [3.4, 14.6]] as const) D.wallLamp(b, x, 3.1, z, x < 0 ? 1 : -1, 0, nb, nl);
  D.bench(b, 3.05, 0.02, 11.6, Math.PI / 2, 1.4); D.bench(b, -3.05, 0.02, 9.2, Math.PI / 2, 1.3);
  // the church forecourt (ref 03/17): candle stands at the door, a stone cross on its steps, benches + jars under the
  // loggia, pots along the front, a roadside icon shrine, low garden walls with flowers
  { const C = CHURCH, dz = C[2] + 6.5 + 1.6;
    for (const s of [-1, 1]) { const x = C[0] + s * 1.9; b.add(new THREE.CylinderGeometry(0.03, 0.05, 1.1, 6).translate(0, 0.55, 0), M.iron(), at(x, 0.34, dz - 0.2)); b.add(new THREE.CylinderGeometry(0.3, 0.12, 0.08, 10), M.iron(), at(x, 1.44, dz - 0.2));
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU, cx2 = x + Math.cos(a) * 0.2, cz2 = dz - 0.2 + Math.sin(a) * 0.2; b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.22 + 0.05 * (k % 2), 6).translate(0, 0.11, 0), lam("sicCandle", () => ({ color: "#f4ecd6" })), at(cx2, 1.48, cz2)); D.flameTip(nb, cx2, 1.72 + 0.05 * (k % 2), cz2); } }
    for (const x of [C[0] - 5.6, C[0] - 4.6, C[0] + 4.6, C[0] + 5.6]) pot(b, x, 0, dz - 1.2, 0.42, Math.round(x * 3));
    const cr = V(7.5, 0, -7.0); for (let k = 0; k < 3; k++) box(b, cr.x - 1.1 + k * 0.3, k * 0.25, cr.z - 1.1 + k * 0.3, cr.x + 1.1 - k * 0.3, (k + 1) * 0.25, cr.z + 1.1 - k * 0.3, M.lime(), 4.5);
    box(b, cr.x - 0.14, 0.75, cr.z - 0.14, cr.x + 0.14, 3.2, cr.z + 0.14, M.lime(), 4.5); box(b, cr.x - 0.7, 2.35, cr.z - 0.13, cr.x + 0.7, 2.65, cr.z + 0.13, M.lime(), 4.5); // the stone cross
    for (const z of [-14.5, -10.5, -6.5]) D.bench(b, -12.3, 0.02, z, Math.PI / 2, 1.6);
    { // v7 the vestry kit laid out for the procession (user religious-items sheet; tour shot 14): a red-clothed table with
      // the gospel + candlesticks, two icons on easels, censers on a stand, processional crosses in a rack, the reliquary on trestles
      const tx = -8.3, tz = -14.2, ty = 0.02 + 0.788;
      K.trestleTable(b, at(tx, 0.02, tz, Math.PI / 2), 1.8, 0.7, 0.78, "#8e2232");
      // v7 verifier ("censer, gospel, candles unreadable"): cartoon prop scale, five tall candles, censers up front
      K.gospel(b, at(tx + 0.12, ty, tz + 0.05, Math.PI / 2 + 0.6, 1.7));
      for (const [dx, dz, h] of [[-0.12, -0.72, 0.5], [0.05, -0.5, 0.62], [-0.2, -0.3, 0.44], [0.08, 0.58, 0.56], [-0.15, 0.78, 0.46]] as const) K.candlestick(b, at(tx + dx, ty, tz + dz, 0, 1.35), h);
      K.icon(b, at(-9.7, 1.0, -12.9, 0.95, 1.3), 0, 0.46, 0.62, true); K.icon(b, at(-8.6, 1.0, -15.75, 0.55, 1.3), 1, 0.46, 0.62, true);
      { const sx = -7.3, sz = -12.7; b.add(new THREE.CylinderGeometry(0.025, 0.032, 1.75, 8).translate(0, 0.875, 0), K.PM.haft(), at(sx, 0.02, sz)); b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 12), K.PM.haft(), at(sx, 0.02, sz));
        b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6).rotateZ(Math.PI / 2), K.PM.haft(), at(sx, 1.72, sz, 0.6));
        for (const s2 of [-1, 1]) K.censer(b, at(sx + Math.cos(0.6) * 0.38 * s2, 1.7, sz - Math.sin(0.6) * 0.38 * s2, 0, 1.5), 0.32); }
      { const rx = -10.0, rz = -15.4; box(b, rx - 0.2, 0.02, rz - 0.75, rx + 0.2, 0.32, rz + 0.75, M.wood(), 0); // the cross rack: a plank trough
        [-0.5, 0, 0.5].forEach((dz, k) => K.procCross(b, atE(rx, 0.05, rz + dz, new THREE.Euler(0, 0.4, 0.03 * (k - 1))), 2.5 - 0.1 * k)); }
      trestles(b, -9.35, 0.02, -13.4, 0); K.reliquary(b, at(-9.35, 0.92, -13.4, Math.PI / 2 + 0.35, 1.25));
    }

    for (const z of [-15.6, -15.0, -8.4]) D.amphora(b, -13.6, 0.04, z, 0.9, -0.15, false, Math.round(-z));
    { const sx = -12.6, sz = -2.6; b.add(boxGeo(V(-0.09, 0, -0.09), V(0.09, 1.5, 0.09)), M.dark(), at(sx, 0, sz)); box(b, sx - 0.4, 1.5, sz - 0.3, sx + 0.4, 2.3, sz + 0.3, M.white(), 3.5); // the icon shrine
      b.add(new THREE.PlaneGeometry(0.5, 0.6), lam("sicShrineIcon", () => ({ map: iconTex() })), at(sx, 1.9, sz + 0.31)); for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(1.0, 0.75).rotateX(-Math.PI / 2), M.tile(), atE(sx, 2.5, sz + s * 0.2, new THREE.Euler(s * 0.6, 0, 0))); }
    for (const [x0, z0, x1, z1] of [[9.0, -17.5, 9.0, -9.5]] as const) { const lx = Math.min(x0, x1) - 0.3, hx = Math.max(x0, x1) + 0.3, lz = Math.min(z0, z1) - 0.3, hz = Math.max(z0, z1) + 0.3; box(b, lx, 0, lz, hx, 0.6, hz, M.rock(), 3); for (let k = 0; k < 8; k++) pot(b, x0 + (x1 - x0) * (k + 0.5) / 8, 0.6, z0 + (z1 - z0) * (k + 0.5) / 8, 0.28, k * 5 + Math.round(x0)); }
  }
  // the wall-walk (refs 10/11/13): braziers, piles of throwing stones, barrels of pitch, spears against the parapet,
  // banners on poles; the outer faces carry long Byzantine banners
  { const wz = WALL_Z - WALL_T / 2 + 0.5;
    for (const x of [-26.5, -17.6, -9.2, 10.5, 19.5]) D.brazier(b, x, WALK_Y + 0.06, wz, nb, nl, Math.round(x));
    for (const x of [-24.2, -13.4, 14.5, 24]) D.stonePile(b, x, WALK_Y + 0.06, wz + 0.15, 22, Math.round(x * 3));
    for (const x of [-11.6, 12.6]) { barrel(b, x, WALK_Y + 0.06, wz, 0.85); barrel(b, x + 0.75, WALK_Y + 0.06, wz + 0.1, 0.8); }
    for (const x of [-27.8, -22.6, -15.9, -8.4, 9.2, 16.8, 22.2]) for (let k = 0; k < 3; k++) { const xx = x + k * 0.22; D.stick(b, V(xx, WALK_Y + 0.06, WALL_Z + 0.5), V(xx + 0.1, WALK_Y + 2.5, WALL_Z + 1.32), 0.022, M.wood(), 5); }
    for (const x of [-28.4, -8.0, 8.0, 28.4]) banner(b, x, WALK_Y + 0.06, wz, Math.PI / 2, false, 3.6);
    for (const x of [-27.2, -9.2, 13, 21]) D.hangBanner(b, x, WALK_Y + 0.9, WALL_Z + WALL_T / 2, 0, 1, 1.5, 4.4); // scene B v2: out of the ladder stretch (-24..-11)
    for (const s of [-1, 1]) D.hangBanner(b, s * (GATE_W / 2 + GT_X) / 2, GT_H - 1.4, GH_Z1, 0, 1, 1.9, 5.6);
  }
  // the gateway passage: lamps on brackets, a bench, a spear rack
  for (const s of [-1, 1]) for (const z of [18.9, 22.6]) D.wallLamp(b, s * (GATE_W / 2), 3.4, z, -s, 0, nb, nl);
  D.spearRack(b, -5.2, 0.02, 15.95, 0, 6); /* v11: at -3.6/15.0 its posts ran through a laughing guard */ D.bench(b, 3.3, 0.02, 15.2, Math.PI / 2, 1.5);
  // outside: the apron + the road (shots 2 / 10): a cart and goods parked by the gate, cypress + olives along the road,
  // grass, flowers and stones on the verges; the wall foot (shot 4) gets grass among the debris
  D.cart(b, -8.6, gY(-8.6, 27.5), 27.5, 0.3); D.crates(b, 8.4, gY(8.4, 26.4), 26.4, -0.4, 21); D.sacks(b, 9.4, gY(9.4, 27.4), 27.4, 3, 22);
  for (const [x, z] of [[-7.2, 41], [7.6, 44]] as const) cypress(b, x, gY(x, z), z, U(r, 8, 10), Math.round(x * 13 + z));
  for (const [x, z] of [[-17, 39], [12.5, 38], [-13.5, 46], [14, 49]] as const) refTree(b, "oak", x, terrainY(x, z), z, U(r, 4.6, 5.8), Math.round(x * 7 + z * 3));
  groundCover(b, 260, 13, -16, 16, 23.5, 52, (x, z) => terrainY(x, z), (x, z) => Math.abs(x - pathX(z)) > 3.2 && !(Math.abs(x) < 3 && z < 31) && !nearLens(x, z, 2.6, terrainY(x, z) + 1.6), 0.15); // scene E1: tufts within ~2.6 m of a lens filled the frame
  groundCover(b, 260, 15, -30, 30, 22, 31, (x, z) => terrainY(x, z), (x, z) => Math.abs(x) > 3.4, 0.2);
  // night torches on the gate towers + the street (cast.ts lights them at night)
  for (const p of [[-GT_X + 0.6, 5.2, GH_Z1 + 0.35], [GT_X - 0.6, 5.2, GH_Z1 + 0.35], [-2.6, 2.6, 15.6], [2.6, 2.6, 15.6]] as const) { LANTERNS.push([p[0], p[1], p[2]]); b.add(new THREE.CylinderGeometry(0.05, 0.03, 0.5, 6).translate(0, 0.25, 0), M.iron(), at(p[0], p[1] - 0.45, p[2])); }
  buildChurchIn(b, root);
  graveSet(root);
  bigTown(root);
  mountains(root);
  b.build(root);
  nb.build(nl, false); root.add(nl); D.NOCAST.build(root, false); LANTERNS.push(...D.FLAME_PTS);
};
