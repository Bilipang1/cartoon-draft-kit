// The Weinsberg castle sets v2 (2026-11-05, user: "use real life world reference to build outfits, elements and the
// world"). Built from real places (out/weinsberg/realrefs/):
// - Burg Weibertreu above Weinsberg: a hilltop ring of rough warm grey-ochre RUBBLE masonry with round towers, terraced
//   vineyards running right up under the walls, the road winding down through them.
// - The Staufer palace (Kaiserpfalz Bad Wimpfen, next door, 1180s): red-ochre sandstone, a long wall broken by
//   round-arched arcade windows on paired colonnettes, a red tile roof.
// - A Romanesque hall (Wartburg palas): lime-washed walls with painted borders, round sandstone columns with carved
//   cushion capitals, a timber ceiling, a tiled floor; the throne under a canopy.
// - The courtyard as a working castle: a smith's lean-to with forge + grindstones, stone storehouses, timber stairs to
//   the wall-walk, a well with a pulley roof, carts, firewood, barrels (no modern-looking town houses).
// Painted in the reference channel's style: saturated, soft violet shade, ink on every edge, detail on every surface.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, prop, inTheWay, house, nearLens } from "./build";
import { ctex, rep, rng, stoneHD, planksHD, roofHD, cobbleHD, jit } from "./paint";
import { NOINK } from "./ink";
import { staticSack, SackKind } from "./sack3d";
import { refTree, groundCover, barkM, leafMap } from "./trees3d";
import { HALL, FLOOR_C, FLOOR_H, DAIS_Y, KING_DAIS, WALL_IN, GATE_Z, GATE_W, HALL_Z, GRIND, GR_R, TREE, PEEK_TREE, SACK_T, pathX, gY, PLATEAU, VILLAGE, VDIR, VPERP, LOG, SEAT, WIG_DROP, WIG_ROUND, G_E, G_X1, G_HIDE, HUSB } from "./story";

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const at = (x: number, y: number, z: number, yaw = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s));
const atS = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(sx, sy, sz));

/** brazier / forge / fire-basket flames (x, y, z): cast.ts puts the flames + glow on them */
export const BRAZIERS: [number, number, number][] = [];
/** lantern posts in the courtyard (x, y of the lamp, z): cast.ts lights them at night */
export const LANTERNS: [number, number, number][] = [];
/** r6 the night treasure's open fires (x, y, z, size: candelabra candle ~0.16, brazier ~0.8): cast.ts draws flame + halo + pool */
export const FIRES: [number, number, number, number][] = [];

// ---------------- painted surfaces (from the real masonry) ----------------
/** Weibertreu rubble: irregular rounded field stones in rough courses, warm grey / ochre / rust, light lime mortar,
 *  a lit top edge and a shaded lower lip per stone; 1024 px = 3 m */
const rubbleHD = (key: string, cols: string[], mortar: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = mortar; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,104,86,.18)" : "rgba(255,250,236,.22)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 3, 3); }
  for (let y = 0; y < 1024; ) {
    const h = U(r, 46, 86);
    for (let x = U(r, -60, 0); x < 1024; ) {
      const w = U(r, 60, 150), col = jit(r, cols[Math.floor(r() * cols.length)], 0.12, 6, 0.2), cx = x + w / 2, cy = y + h / 2, ph = r() * 6;
      for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
        const X = cx + ox, Y = cy + oy;
        if (X < -100 || X > 1124 || Y < -100 || Y > 1124) continue;
        g.beginPath();
        for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, rr = 1 + 0.12 * Math.sin(k * 2.3 + ph); g.lineTo(X + Math.cos(a) * (w / 2 - 5) * rr, Y + Math.sin(a) * (h / 2 - 5) * rr); }
        g.closePath(); g.fillStyle = col; g.fill();
        g.save(); g.clip();
        g.fillStyle = "rgba(255,250,235,0.25)"; g.fillRect(X - w / 2, Y - h / 2, w, h * 0.22);
        g.fillStyle = "rgba(70,52,40,0.22)"; g.fillRect(X - w / 2, Y + h * 0.26, w, h * 0.3);
        for (let s2 = 0; s2 < 5; s2++) { g.fillStyle = (s2 + Math.floor(ph)) % 2 ? "rgba(90,70,55,.3)" : "rgba(255,255,245,.3)"; g.beginPath(); g.arc(X + Math.sin(s2 * 7 + ph) * w / 3, Y + Math.cos(s2 * 5 + ph) * h / 3, 2.2, 0, TAU); g.fill(); }
        g.restore();
        g.strokeStyle = "rgba(80,62,50,0.45)"; g.lineWidth = 2.2; g.stroke();
      }
      x += w + U(r, 4, 10);
    }
    y += h + U(r, 3, 8);
  }
  for (let i = 0; i < 10; i++) { const x = U(r, 0, 1024), y = U(r, 0, 900), gr = g.createLinearGradient(0, y, 0, y + 260); gr.addColorStop(0, "rgba(90,70,50,.12)"); gr.addColorStop(1, "rgba(90,70,50,0)"); g.fillStyle = gr; g.fillRect(x, y, U(r, 10, 30), 260); }
});
const RUBBLE = ["#c9b79a", "#b9a586", "#d6c6a6", "#a8957a", "#c7a982", "#bfae94", "#b39070"];
const rubble = (key = "rubbleHD") => rubbleHD(key, RUBBLE, "#e2d6bd");
/** Staufer red sandstone ashlar (Bad Wimpfen): long dressed blocks, red-ochre with cream and rust */
const SANDSTONE = ["#cf9468", "#d9a578", "#c4845e", "#ddb084", "#c98c66"]; // Wimpfen sandstone, kept warm-ochre: deep reds went magenta in the violet shade
const sandstone = (key = "sandstoneHD") => stoneHD(key, SANDSTONE, "#9a6a52");
/** lime-washed plaster with a painted meander band and a painted red curtain dado (Romanesque hall walls) */
const hallWallHD = () => ctex("hallWallHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#efe4cc"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(190,170,140,.12)" : "rgba(255,252,240,.25)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 140), U(r, 20, 70), U(r, 0, 3), 0, TAU); g.fill(); }
  g.fillStyle = "#a8343a"; g.fillRect(0, 620, 1024, 404);
  for (let x = 0; x < 1024; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "rgba(60,10,15,.35)"); gr.addColorStop(0.5, "rgba(255,200,190,.12)"); gr.addColorStop(1, "rgba(60,10,15,.35)"); g.fillStyle = gr; g.fillRect(x, 620, 64, 404); }
  g.fillStyle = "#e2b14a"; for (let x = 0; x < 1024; x += 16) { g.beginPath(); g.moveTo(x, 620); g.lineTo(x + 8, 646); g.lineTo(x + 16, 620); g.fill(); }
  g.fillStyle = "#9a4a2e"; g.fillRect(0, 560, 1024, 12); g.fillRect(0, 600, 1024, 10);
  g.strokeStyle = "#2f55b0"; g.lineWidth = 7; for (let x = 0; x < 1024; x += 48) { g.beginPath(); g.moveTo(x, 590); g.lineTo(x, 576); g.lineTo(x + 30, 576); g.lineTo(x + 30, 590); g.lineTo(x + 14, 590); g.stroke(); }
  g.fillStyle = "#9a4a2e"; g.fillRect(0, 90, 1024, 10);
  for (let x = 24; x < 1024; x += 96) { g.fillStyle = "#c9882e"; g.beginPath(); g.arc(x, 60, 12, 0, TAU); g.fill(); g.fillStyle = "#2f55b0"; g.beginPath(); g.arc(x + 48, 60, 8, 0, TAU); g.fill(); }
});
/** the hall floor: red and cream glazed tiles laid diagonally */
const tileFloorHD = () => ctex("tileFloorHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#6a3a2e"; g.fillRect(0, 0, 1024, 1024);
  const T = 92;
  g.save(); g.translate(512, 512); g.rotate(Math.PI / 4);
  for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) {
    g.fillStyle = jit(r, (i + j) % 2 ? "#a65a48" : "#d9cbae", 0.06, 4, 0.1); g.fillRect(i * T + 3, j * T + 3, T - 6, T - 6);
    if ((i + j) % 2 === 0) { g.fillStyle = "rgba(160,70,50,.5)"; g.beginPath(); g.arc(i * T + T / 2, j * T + T / 2, 12, 0, TAU); g.fill(); }
  }
  g.restore();
});
/** wooden shingles (rows of rounded tongues, weathered brown) */
const shingleHD = () => ctex("shingleHD", 512, 512, (g, r) => {
  g.fillStyle = "#6e5640"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -16 : 0; x < 512; x += 32) {
    g.fillStyle = jit(r, "#9a7a58", 0.14, 6, 0.2); g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 30, y); g.lineTo(x + 30, y + 26); g.quadraticCurveTo(x + 16, y + 34, x + 2, y + 26); g.closePath(); g.fill();
    g.strokeStyle = "rgba(50,35,25,.55)"; g.lineWidth = 2; g.stroke();
  }
});
/** an arcade window (Bad Wimpfen): a deep dark round-arched opening in a dressed surround (colonnettes are geometry) */
const arcadeTex = (key: string, inner: string) => ctex(key, 256, 384, (g) => {
  g.fillStyle = "#b8644a"; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#d9b48a"; g.beginPath(); g.moveTo(14, 384); g.lineTo(14, 130); g.arc(128, 130, 114, Math.PI, 0); g.lineTo(242, 384); g.closePath(); g.fill();
  g.strokeStyle = "rgba(90,50,40,.6)"; g.lineWidth = 3; for (let k = 0; k <= 9; k++) { const a = Math.PI + (Math.PI * k) / 9; g.beginPath(); g.moveTo(128 + Math.cos(a) * 94, 130 + Math.sin(a) * 94); g.lineTo(128 + Math.cos(a) * 114, 130 + Math.sin(a) * 114); g.stroke(); }
  const gr = g.createLinearGradient(0, 40, 0, 384); gr.addColorStop(0, inner); gr.addColorStop(1, "#1e1626");
  g.fillStyle = gr; g.beginPath(); g.moveTo(34, 384); g.lineTo(34, 130); g.arc(128, 130, 94, Math.PI, 0); g.lineTo(222, 384); g.closePath(); g.fill();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; g.stroke();
});
/** the Staufer banner: three black lions passant on gold (the Hohenstaufen arms), red border */
const lionTex = () => ctex("lionBanner", 256, 512, (g) => {
  g.fillStyle = "#b8323a"; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#e9be4a"; g.fillRect(18, 18, 220, 476);
  for (const y of [110, 250, 390]) {
    g.fillStyle = "#231d26";
    g.beginPath(); g.ellipse(128, y, 54, 22, 0, 0, TAU); g.fill();
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.beginPath(); g.moveTo(186 + Math.cos(a) * 18, y - 22 + Math.sin(a) * 18); g.lineTo(186 + Math.cos(a + 0.26) * 34, y - 22 + Math.sin(a + 0.26) * 34); g.lineTo(186 + Math.cos(a + 0.52) * 18, y - 22 + Math.sin(a + 0.52) * 18); g.fill(); } // the mane
    g.beginPath(); g.arc(186, y - 22, 20, 0, TAU); g.fill(); g.beginPath(); g.arc(64, y - 66, 10, 0, TAU); g.fill(); // tail tuft
    for (const lx of [92, 112, 150, 168]) g.fillRect(lx, y + 10, 9, 34);
    g.lineWidth = 8; g.strokeStyle = "#231d26"; g.beginPath(); g.moveTo(76, y - 4); g.quadraticCurveTo(48, y - 40, 66, y - 64); g.stroke();
    g.fillStyle = "#d8473a"; g.fillRect(200, y - 30, 12, 5);
  }
});
const vineHD = () => ctex("vineRowHD", 512, 128, (g, r) => {
  g.fillStyle = "#3f7a34"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 220; i++) { g.fillStyle = ["#356b2e", "#5c9c44", "#4c8a3c", "#6aa84c"][i % 4]; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 128), U(r, 8, 20), 0, TAU); g.fill(); }
  for (let i = 0; i < 34; i++) { g.fillStyle = r() < 0.5 ? "#4a2a5a" : "#5d3a6e"; const x = U(r, 0, 512), y = U(r, 50, 118); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + (k % 2) * 6, y + k * 5, 5, 0, TAU); g.fill(); } }
});
const meadowHD = () => ctex("meadowHD4", 1024, 1024, (g, r) => { // ref 07 meadows: deep green, blade strokes, tufts, flowers
  g.fillStyle = "#4f7f3c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 30; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = U(r, 100, 260), gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() < 0.55 ? "62,104,52" : "128,164,80"; gr.addColorStop(0, `rgba(${c},.5)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let i = 0; i < 5200; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), dark = r() < 0.55; g.strokeStyle = dark ? "rgba(44,78,40,.55)" : "rgba(160,196,100,.5)"; g.lineWidth = dark ? 2.4 : 1.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + U(r, -3, 3), y - 6, x + U(r, -5, 5), y - U(r, 9, 16)); g.stroke(); }
  for (let i = 0; i < 120; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024); g.fillStyle = "rgba(40,70,36,.4)"; g.beginPath(); g.ellipse(x, y + 6, 16, 6, 0, 0, TAU); g.fill(); for (let k = 0; k < 7; k++) { g.strokeStyle = k % 2 ? "#3f6f36" : "#8fb85a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + (k - 3) * 3, y + 4); g.lineTo(x + (k - 3) * 6, y - 18); g.stroke(); } } // tufts
  for (let i = 0; i < 220; i++) { g.fillStyle = ["#f4f0e0", "#f2d24a", "#b98ae0", "#e05a4a"][i % 4]; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), 3.2, 0, TAU); g.fill(); }
});
const courtHD = () => ctex("courtYardHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#b59a76"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "rgba(142,112,86,.22)" : "rgba(222,200,168,.24)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 6, 30), U(r, 4, 16), U(r, 0, 3), 0, TAU); g.fill(); }
  for (let i = 0; i < 380; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), s = U(r, 5, 13); g.fillStyle = jit(r, "#c9b79a", 0.12, 5, 0.2); g.beginPath(); g.ellipse(x, y, s, s * 0.75, U(r, 0, 3), 0, TAU); g.fill(); g.strokeStyle = "rgba(90,70,55,.4)"; g.lineWidth = 1.5; g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(110,150,70,.35)"; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), U(r, 4, 10), 0, TAU); g.fill(); }
});
const doorTex = () => ctex("oakDoor", 256, 384, (g) => {
  g.fillStyle = "#c98466"; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#7a4f33"; g.beginPath(); g.moveTo(30, 384); g.lineTo(30, 128); g.arc(128, 128, 98, Math.PI, 0); g.lineTo(226, 384); g.closePath(); g.fill();
  g.strokeStyle = "rgba(40,25,20,.6)"; g.lineWidth = 3; for (let x = 30; x < 226; x += 28) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 384); g.stroke(); }
  g.fillStyle = "#3a3440"; for (const y of [170, 300]) g.fillRect(30, y, 196, 12); g.beginPath(); g.arc(190, 250, 9, 0, TAU); g.fill();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 384); g.lineTo(30, 128); g.arc(128, 128, 98, Math.PI, 0); g.lineTo(226, 384); g.stroke();
});
const smallWinTex = () => ctex("slitWinTex", 128, 160, (g) => {
  g.fillStyle = "#c98466"; g.fillRect(0, 0, 128, 160);
  g.fillStyle = "#231c2c"; g.beginPath(); g.moveTo(34, 150); g.lineTo(34, 60); g.arc(64, 60, 30, Math.PI, 0); g.lineTo(94, 150); g.closePath(); g.fill();
  g.fillStyle = "#6b4228"; g.fillRect(34, 98, 60, 6); g.fillRect(61, 30, 6, 120);
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 5; g.stroke();
});

// ---------------- the royal look v4 (user's 4 reference paintings, 2026-11-05: cream-gold palace stone with gold bands,
// tall slate spires with gold finials, pointed Gothic arches with gold tracery, red banners with gold crests, a marble
// forecourt with lamp posts + fountains, a balustraded stone bridge over a wooded ravine, golden afternoon god rays) ----
/** cream-gold dressed ashlar (the references' palace stone) */
const ashlar = (key = "palaceAshlarHD") => stoneHD(key, ["#e0c9a0", "#d6bd90", "#e7d2ab", "#cbb084", "#dac399"], "#a88e66"); // warm honey stone: the paler set blew out to white in the sun
/** the shared red-and-gold crest banner (hall + outside) */
const crestBannerT = () => ctex("crestBannerTex2", 256, 640, (g) => {
  g.fillStyle = "#7a1620"; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 520); g.lineTo(128, 640); g.lineTo(0, 520); g.closePath(); g.fill();
  g.strokeStyle = "#d8a83e"; g.lineWidth = 12; g.beginPath(); g.moveTo(14, 10); g.lineTo(242, 10); g.lineTo(242, 512); g.lineTo(128, 622); g.lineTo(14, 512); g.closePath(); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(28, 26); g.lineTo(228, 26); g.lineTo(228, 504); g.lineTo(128, 600); g.lineTo(28, 504); g.closePath(); g.stroke();
  g.fillStyle = "#d8a83e"; g.beginPath(); g.moveTo(88, 250); g.lineTo(168, 250); g.lineTo(168, 330); g.quadraticCurveTo(168, 380, 128, 400); g.quadraticCurveTo(88, 380, 88, 330); g.closePath(); g.fill(); // shield
  g.fillStyle = "#8a1e28"; g.beginPath(); g.moveTo(104, 266); g.lineTo(152, 266); g.lineTo(152, 326); g.quadraticCurveTo(152, 360, 128, 374); g.quadraticCurveTo(104, 360, 104, 326); g.closePath(); g.fill();
  g.fillStyle = "#d8a83e"; g.fillRect(96, 214, 64, 24); for (const x of [100, 128, 156]) { g.beginPath(); g.moveTo(x - 10, 214); g.lineTo(x, 186); g.lineTo(x + 10, 214); g.fill(); } // crown
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(128 + s * (54 + k * 10), 300 - k * 22, 9, 24, s * (0.5 + k * 0.2), 0, TAU); g.fill(); } // wings / laurels
  for (let x = 30; x < 230; x += 40) { g.beginPath(); g.arc(x, 70, 8, 0, TAU); g.fill(); }
});
const crestBannerM = () => lam("crestBanner2", () => ({ map: crestBannerT(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
/** a pointed Gothic lancet: gold frame, slate-blue glass with cream tracery (a trefoil head, a mullion) */
const lancetWinTex = () => ctex("lancetWinTex", 256, 512, (g) => {
  const arch = (inset: number) => { g.beginPath(); g.moveTo(inset, 512); g.lineTo(inset, 200); g.arc(256 - inset, 200, 256 - 2 * inset, Math.PI, (Math.PI * 4) / 3); g.arc(inset, 200, 256 - 2 * inset, (Math.PI * 5) / 3, 0); g.lineTo(256 - inset, 512); g.closePath(); };
  arch(0); g.fillStyle = "#d8a83e"; g.fill();
  arch(26); const gr = g.createLinearGradient(0, 40, 0, 512); gr.addColorStop(0, "#3b4a7a"); gr.addColorStop(0.6, "#2c3560"); gr.addColorStop(1, "#5a4a6a"); g.fillStyle = gr; g.fill();
  g.save(); arch(26); g.clip();
  g.strokeStyle = "#efe0c2"; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 175); g.lineTo(128, 512); g.moveTo(26, 330); g.lineTo(230, 330); g.stroke();
  g.beginPath(); g.arc(128, 120, 44, 0, TAU); g.stroke(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k * TAU) / 3; g.beginPath(); g.arc(128 + Math.cos(a) * 20, 120 + Math.sin(a) * 20, 18, 0, TAU); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = "rgba(255,226,170,.18)"; g.fillRect(26, 60, 70, 452); // the sky's sheen on the glass
  g.restore();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; arch(2); g.stroke();
});
/** a rose window: stained glass petals in a gold/cream stone ring (transparent outside the circle) */
const roseTex = (key: string, warm: boolean) => ctex(key, 512, 512, (g) => {
  const C = 256, R = 250;
  g.beginPath(); g.arc(C, C, R, 0, TAU); g.fillStyle = "#d8a83e"; g.fill();
  g.beginPath(); g.arc(C, C, R - 24, 0, TAU); g.fillStyle = warm ? "#f0c060" : "#2f3c6e"; g.fill();
  const cols = warm ? ["#3f6ac0", "#b8323a", "#f2c870", "#4f8a5a"] : ["#3f5aa0", "#8a2a3a", "#c9973a", "#3a6a5a"];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; g.fillStyle = cols[k % 4]; g.beginPath(); g.moveTo(C, C); g.arc(C, C, R - 34, a + 0.03, a + TAU / 16 - 0.03); g.closePath(); g.fill(); }
  g.fillStyle = cols[2]; g.beginPath(); g.arc(C, C, 62, 0, TAU); g.fill();
  g.strokeStyle = "#efe0c2"; g.lineWidth = 10;
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; g.beginPath(); g.moveTo(C + Math.cos(a) * 62, C + Math.sin(a) * 62); g.lineTo(C + Math.cos(a) * (R - 24), C + Math.sin(a) * (R - 24)); g.stroke(); }
  for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * TAU; g.beginPath(); g.arc(C + Math.cos(a) * 170, C + Math.sin(a) * 170, 30, 0, TAU); g.lineWidth = 7; g.stroke(); }
  g.lineWidth = 12; g.beginPath(); g.arc(C, C, 62, 0, TAU); g.stroke(); g.beginPath(); g.arc(C, C, 120, 0, TAU); g.lineWidth = 8; g.stroke();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; g.beginPath(); g.arc(C, C, R - 3, 0, TAU); g.stroke();
});
/** a steep Gothic gable: cream stone triangle with gold edge mouldings, crockets and a gold rose medallion */
const gableTex = () => ctex("gableTex", 512, 512, (g) => {
  const tri = (i: number) => { g.beginPath(); g.moveTo(256, i * 1.6); g.lineTo(512 - i, 512); g.lineTo(i, 512); g.closePath(); };
  tri(0); g.fillStyle = "#d8a83e"; g.fill();
  tri(26); g.fillStyle = "#e9d7b2"; g.fill();
  g.strokeStyle = "rgba(150,120,80,.35)"; g.lineWidth = 3; for (let y = 120; y < 512; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = "#d8a83e"; g.beginPath(); g.arc(256, 330, 92, 0, TAU); g.fill();
  g.fillStyle = "#c08a2e"; for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.beginPath(); g.ellipse(256 + Math.cos(a) * 52, 330 + Math.sin(a) * 52, 30, 12, a, 0, TAU); g.fill(); }
  g.fillStyle = "#f2d27a"; g.beginPath(); g.arc(256, 330, 26, 0, TAU); g.fill();
  g.fillStyle = "#d8a83e"; for (let t = 0.12; t < 0.95; t += 0.14) for (const s of [-1, 1]) { const x = 256 + s * 256 * t, y = 512 * t; g.beginPath(); g.ellipse(x + s * 10, y - 8, 14, 9, s * 0.9, 0, TAU); g.fill(); } // crockets
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; tri(2); g.stroke();
});
/** tall dark oak doors under a pointed arch, covered in gold scrollwork (the references' palace + gate doors) */
const goldDoorTex = (key: string, leaf = false) => ctex(key, 256, 512, (g) => {
  g.fillStyle = "#d8a83e"; g.fillRect(0, 0, 256, 512);
  const arch = (i: number) => { g.beginPath(); g.moveTo(i, 512); g.lineTo(i, leaf ? 0 : 190); if (!leaf) { g.arc(256 - i, 190, 256 - 2 * i, Math.PI, (Math.PI * 4) / 3); g.arc(i, 190, 256 - 2 * i, (Math.PI * 5) / 3, 0); } else g.lineTo(256 - i, 0); g.lineTo(256 - i, 512); g.closePath(); };
  arch(leaf ? 8 : 18); g.fillStyle = "#4a2e24"; g.fill();
  g.save(); arch(leaf ? 8 : 18); g.clip();
  g.strokeStyle = "rgba(25,14,12,.55)"; g.lineWidth = 3; for (let x = 0; x < 256; x += 21) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.strokeStyle = "#d8a83e"; g.lineWidth = 6; g.lineCap = "round";
  const cols = leaf ? [128] : [70, 186];
  for (const cx of cols) for (let y = leaf ? 60 : 220; y < 480; y += 96) { // gold scrolls
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, y); g.bezierCurveTo(cx + s * 34, y - 30, cx + s * 52, y + 16, cx + s * 26, y + 34); g.bezierCurveTo(cx + s * 12, y + 44, cx + s * 8, y + 24, cx + s * 20, y + 20); g.stroke(); }
    g.fillStyle = "#e9be5a"; g.beginPath(); g.ellipse(cx, y + 6, 7, 13, 0, 0, TAU); g.fill();
  }
  if (!leaf) { g.lineWidth = 8; g.beginPath(); g.moveTo(128, 120); g.lineTo(128, 512); g.stroke(); g.beginPath(); g.arc(128, 140, 40, 0, TAU); g.stroke(); }
  g.fillStyle = "#e9be5a"; for (const x of leaf ? [40] : [110, 146]) { g.beginPath(); g.arc(x, 330, 10, 0, TAU); g.fill(); }
  g.restore();
  g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 6; arch(leaf ? 8 : 18); g.stroke();
});
/** the forecourt's ceremonial path (image 3): cream marble panels framed in maroon bands with gold lines + gold lozenges */
const marblePathTex = () => ctex("marblePathTex", 512, 1024, (g, r) => {
  g.fillStyle = "#efe6d6"; g.fillRect(0, 0, 512, 1024); // cream marble field
  for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(170,150,130,${U(r, 0.15, 0.35)})`; g.lineWidth = U(r, 1, 2.5); g.beginPath(); let x = U(r, 0, 512), yy = U(r, 0, 1024); g.moveTo(x, yy); for (let q = 0; q < 6; q++) { x += U(r, -30, 30); yy += U(r, 20, 40); g.lineTo(x, yy); } g.stroke(); }
  g.fillStyle = "#93402f"; g.fillRect(0, 0, 44, 1024); g.fillRect(468, 0, 44, 1024); // warm red border bands (a deep maroon went magenta in the violet shade)
  g.fillStyle = "#d8a83e"; g.fillRect(44, 0, 10, 1024); g.fillRect(458, 0, 10, 1024);
  for (let y = 0; y < 1024; y += 512) {
    const lz = (cx: number, cy: number, rx: number, ry: number) => { g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx + rx, cy); g.lineTo(cx, cy + ry); g.lineTo(cx - rx, cy); g.closePath(); };
    lz(256, y + 256, 150, 220); g.fillStyle = "#93402f"; g.fill(); g.strokeStyle = "#c9993c"; g.lineWidth = 8; g.stroke();
    lz(256, y + 256, 92, 136); g.fillStyle = "#efe6d6"; g.fill(); g.lineWidth = 5; g.stroke();
    lz(256, y + 256, 26, 40); g.fillStyle = "#c9993c"; g.fill();
  }
});
/** the bridge's side: cream ashlar with three round arches cut through (alpha), gold string course under the deck */
const bridgeSideTex = () => ctex("bridgeSideTex", 1024, 1024, (g, r) => {
  g.fillStyle = "#e2cfa8"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(150,120,85,.45)"; g.lineWidth = 3;
  for (let y = 0; y < 1024; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); for (let x = (y / 40) % 2 ? 0 : 50; x < 1024; x += 100) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 40); g.stroke(); } }
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(140,110,80,.1)" : "rgba(255,250,236,.14)"; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), U(r, 20, 70), 0, TAU); g.fill(); }
  g.fillStyle = "#d8a83e"; g.fillRect(0, 0, 1024, 26);
  for (let k = 0; k < 3; k++) { // arch k spans the u range of one span
    const cx = (k + 0.5) * (1024 / 3), half = 150, top = 70;
    g.fillStyle = "#d8a83e"; g.beginPath(); g.moveTo(cx - half - 22, 1024); g.lineTo(cx - half - 22, top + half); g.arc(cx, top + half, half + 22, Math.PI, 0); g.lineTo(cx + half + 22, 1024); g.closePath(); g.fill();
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(cx - half, 1024); g.lineTo(cx - half, top + half); g.arc(cx, top + half, half, Math.PI, 0); g.lineTo(cx + half, 1024); g.closePath(); g.fill(); g.globalCompositeOperation = "source-over";
  }
});
const sm01 = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** the wooded ravine the bridge crosses outside the gate (image 4): the TERRAIN mesh only; cards and props still use gY */
const RAV = (x: number, z: number) => RAV_D * sm01((z - 27.2) / 3.4) * sm01((42.0 - z) / 3.4) * sm01((20 - Math.abs(x)) / 6);
const RAV_D = 12;
const terrainY = (x: number, z: number) => gY(x, z) - RAV(x, z);
const BRIDGE_Z: [number, number] = [26.4, 41.8];
const SPIRE_K = 3.6; // tower spire height / radius (the references' needle spires)

/** a Gothic window in 3D relief (v5, user: "as much 3D detail as possible"): the glass on the wall face, a projecting
 *  pointed surround (jambs + an equilateral hood) in stone, a gold sill on corbels, a gold finial on the hood's apex.
 *  (x, y, z) = the bottom centre on the wall face, the window faces local +z after yaw */
const win3D = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, h: number, glass: THREE.Material, stone: THREE.Material, gold: THREE.Material) => {
  const M = at(x, y, z, yaw);
  b.add(new THREE.PlaneGeometry(w, h), glass, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2, 0.02)));
  const Wo = w + 0.34, sp = h - w * 0.866; // the inner arch springs so its apex meets the glass top
  const archPath = (pth: THREE.Path, W: number, y0: number, ys: number) => { pth.moveTo(-W / 2, y0); pth.lineTo(-W / 2, ys); pth.absarc(W / 2, ys, W, Math.PI, Math.PI / 3, true); pth.absarc(-W / 2, ys, W, (Math.PI * 2) / 3, 0, true); pth.lineTo(W / 2, y0); pth.lineTo(-W / 2, y0); };
  const sh = new THREE.Shape(); archPath(sh, Wo, 0, sp);
  const hole = new THREE.Path(); archPath(hole, w * 0.98, 0.04, sp); sh.holes.push(hole);
  b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false, curveSegments: 10 }), stone, M);
  b.add(boxGeo(V(-Wo / 2 - 0.08, -0.16, 0), V(Wo / 2 + 0.08, 0.02, 0.34)), gold, M);
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.07, -0.42, 0), V(0.07, -0.16, 0.26)), stone, M.clone().multiply(new THREE.Matrix4().makeTranslation(s * (Wo / 2 - 0.12), 0, 0)));
  b.add(new THREE.ConeGeometry(0.09, 0.42, 6).translate(0, 0.21, 0), gold, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, sp + Wo * 0.866 - 0.05, 0.1)));
};
/** a two-stage buttress with sloped weatherings, a gold-capped pinnacle on top (palace bays) */
const buttress = (b: Batch, x: number, z: number, top: number, stone: THREE.Material, slate: THREE.Material, gold: THREE.Material) => {
  b.add(boxGeo(V(x - 0.48, 0, z), V(x + 0.48, top * 0.48, z + 1.15), 1), stone);
  b.add(boxGeo(V(x - 0.4, top * 0.48, z), V(x + 0.4, top, z + 0.75), 1), stone);
  for (const [y, d0, d1, hw] of [[top * 0.48, 1.15, 0.75, 0.48], [top, 0.75, 0.2, 0.4]] as const) {
    const g = new THREE.BufferGeometry(); // a sloped weathering wedge
    g.setAttribute("position", new THREE.Float32BufferAttribute([x - hw, y, z + d0, x + hw, y, z + d0, x + hw, y + 0.6, z + d1, x - hw, y, z + d0, x + hw, y + 0.6, z + d1, x - hw, y + 0.6, z + d1], 3)); g.computeVertexNormals();
    b.add(g, stone);
  }
  b.add(boxGeo(V(x - 0.44, top * 0.48 - 0.12, z - 0.02), V(x + 0.44, top * 0.48 - 0.02, z + 1.2)), gold);
  pinnacle(b, x, top + 0.55, z + 0.4, 1.0, stone, slate, gold);
};
/** a pierced parapet: a row of quatrefoils cut through a stone band (alpha), a gold coping on top */
const quatrefoilTex = () => ctex("quatrefoilTex", 512, 128, (g) => {
  g.fillStyle = "#dcc39a"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "rgba(150,120,85,.45)"; g.lineWidth = 3; g.strokeRect(2, 2, 508, 124);
  const foils = () => { for (let k = 0; k < 4; k++) { const cx = 64 + k * 128; for (const [dx, dy] of [[0, -20], [0, 20], [-20, 0], [20, 0]]) { g.beginPath(); g.arc(cx + dx, 64 + dy, 21, 0, TAU); g.fill(); g.stroke(); } } };
  g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.strokeStyle = "rgba(0,0,0,0)"; foils();
  g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(0,0,0,0)"; g.strokeStyle = "rgba(36,22,38,.85)"; g.lineWidth = 4; foils();
});
/** a stone knight on a pedestal (image 3's forecourt statues): pale grey stone, a great helm, a kite shield, a sword */
const knightStatue = (b: Batch, x: number, y: number, z: number, yaw: number, quoin: THREE.Material, gold: THREE.Material) => {
  if (nearLens(x, z, 1.9, y + 4.5)) return; // r1: the pedestal filled the frame bottom at f1170
  const st = lam("statueStone", () => ({ color: "#c9c2b6" })), M = (px: number, py: number, pz: number) => at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
  b.add(boxGeo(V(-0.7, 0, -0.7), V(0.7, 1.5, 0.7), 1), quoin, M(0, 0, 0));
  b.add(boxGeo(V(-0.82, 1.5, -0.82), V(0.82, 1.68, 0.82)), gold, M(0, 0, 0)); b.add(boxGeo(V(-0.82, 0, -0.82), V(0.82, 0.22, 0.82)), gold, M(0, 0, 0));
  b.add(new THREE.CylinderGeometry(0.3, 0.42, 1.25, 12).translate(0, 0.62, 0), st, M(0, 1.68, 0)); // the surcoat
  b.add(new THREE.CylinderGeometry(0.33, 0.3, 0.6, 12).translate(0, 0.3, 0), st, M(0, 2.93, 0)); // the chest
  b.add(new THREE.SphereGeometry(0.2, 12, 8).scale(1.6, 0.8, 1), st, M(0, 3.5, 0)); // the shoulders
  b.add(new THREE.CylinderGeometry(0.2, 0.21, 0.42, 12).translate(0, 0.21, 0), st, M(0, 3.55, 0)); // the great helm
  b.add(new THREE.SphereGeometry(0.2, 12, 6, 0, TAU, 0, Math.PI / 2), st, M(0, 3.97, 0));
  b.add(boxGeo(V(-0.12, 3.75, 0.19), V(0.12, 3.79, 0.22)), lam("darkIron", () => ({ color: "#3a3440" })), M(0, 0, 0)); // the eye slit
  { const sh = new THREE.Shape(); sh.moveTo(-0.3, 0.35); sh.lineTo(0.3, 0.35); sh.lineTo(0.28, -0.05); sh.quadraticCurveTo(0.15, -0.5, 0, -0.65); sh.quadraticCurveTo(-0.15, -0.5, -0.28, -0.05); sh.closePath(); b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), st, M(-0.25, 2.65, 0.32)); }
  b.add(boxGeo(V(-0.035, 1.75, -0.02), V(0.035, 3.0, 0.02)), st, M(0.3, 0, 0.32)); b.add(boxGeo(V(-0.18, 3.0, -0.03), V(0.18, 3.06, 0.03)), st, M(0.3, 0, 0.32)); // the sword, point down
};

// ---------------- pieces ----------------
/** a slender slate spire with a gold collar, a gold ball and a gold spike (the references' needle spires) */
const spire = (b: Batch, x: number, y: number, z: number, r: number, h: number, slate: THREE.Material, gold: THREE.Material, sides = 8) => {
  b.add(new THREE.ConeGeometry(r, h, sides, 1, true).translate(0, h / 2, 0), slate, at(x, y, z, Math.PI / sides));
  b.add(new THREE.CylinderGeometry(r * 1.02, r * 1.04, Math.max(0.25, r * 0.18), sides).translate(0, 0.1, 0), gold, at(x, y, z, Math.PI / sides));
  b.add(new THREE.SphereGeometry(Math.max(0.14, r * 0.12), 12, 10), gold, at(x, y + h, z));
  b.add(new THREE.ConeGeometry(Math.max(0.05, r * 0.05), Math.max(0.8, r * 0.7), 8).translate(0, h + Math.max(0.4, r * 0.35), 0), gold, at(x, y, z));
};
/** a small pinnacle: a square shaft, a gold band, a steep cone and a gold knob */
const pinnacle = (b: Batch, x: number, y: number, z: number, s: number, stone: THREE.Material, slate: THREE.Material, gold: THREE.Material) => {
  b.add(boxGeo(V(-0.32 * s, 0, -0.32 * s), V(0.32 * s, 1.2 * s, 0.32 * s), 1), stone, at(x, y, z));
  b.add(boxGeo(V(-0.36 * s, 1.2 * s, -0.36 * s), V(0.36 * s, 1.36 * s, 0.36 * s)), gold, at(x, y, z));
  spire(b, x, y + 1.36 * s, z, 0.4 * s, 1.9 * s, slate, gold, 4);
};
/** an ornate lamp post (image 3): dark iron post, gold collars, a lantern on top, a crest banner on an arm */
const lampPost = (b: Batch, kit: Kit, x: number, y: number, z: number, armYaw: number, gold: THREE.Material, banner = true) => {
  const iron = lam("darkIron", () => ({ color: "#3a3440" }));
  if (nearLens(x, z, 1.7, y + 5.5)) return; // r1: the crest banner filled the frame corner at f1110
  b.add(new THREE.CylinderGeometry(0.17, 0.24, 0.6, 10).translate(0, 0.3, 0), gold, at(x, y, z));
  b.add(new THREE.CylinderGeometry(0.06, 0.085, 3.9, 8).translate(0, 2.25, 0), iron, at(x, y, z));
  for (const h of [1.4, 3.2]) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10).translate(0, h, 0), gold, at(x, y, z));
  prop(b, kit, "lantern", x, y + 4.1, z, 0.62);
  b.add(new THREE.SphereGeometry(0.1, 10, 8), gold, at(x, y + 4.95, z));
  LANTERNS.push([x, y + 4.4, z]);
  if (!banner) return;
  const m = at(x, y, z, armYaw);
  b.add(boxGeo(V(-0.03, 3.55, 0), V(0.03, 3.61, 0.95)), iron, m);
  const bg = new THREE.PlaneGeometry(0.62, 1.55, 6, 1); const pp = bg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) pp.setZ(i, 0.03 * Math.sin(pp.getX(i) * 9)); bg.computeVertexNormals();
  b.add(bg, crestBannerM(), m.clone().multiply(new THREE.Matrix4().compose(V(0, 2.78, 0.62), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2), V(1, 1, 1))));
};
/** a forecourt fountain (image 3): a round stone basin with a gold rim, water, a column, a bowl and a falling veil */
const fountain = (b: Batch, x: number, y: number, z: number, stone: THREE.Material, gold: THREE.Material, root: THREE.Object3D) => {
  b.add(new THREE.CylinderGeometry(2.0, 2.1, 0.62, 32, 1, true).translate(0, 0.31, 0), stone, at(x, y, z));
  b.add(new THREE.TorusGeometry(2.02, 0.14, 8, 40).rotateX(Math.PI / 2), gold, at(x, y + 0.64, z));
  b.add(new THREE.CircleGeometry(1.96, 32).rotateX(-Math.PI / 2), lam("fountainWater", () => ({ color: "#6fb0d6" })), at(x, y + 0.5, z));
  b.add(new THREE.CylinderGeometry(0.2, 0.3, 1.7, 12).translate(0, 0.85, 0), stone, at(x, y + 0.5, z));
  b.add(new THREE.LatheGeometry([[0.05, 0], [0.5, 0.12], [0.95, 0.32], [1.0, 0.4]].map(([a, c]) => new THREE.Vector2(a, c)), 24), stone, at(x, y + 2.15, z));
  b.add(new THREE.TorusGeometry(0.98, 0.06, 6, 28).rotateX(Math.PI / 2), gold, at(x, y + 2.55, z));
  b.add(new THREE.CylinderGeometry(0.08, 0.12, 0.7, 10).translate(0, 0.35, 0), gold, at(x, y + 2.5, z)); b.add(new THREE.SphereGeometry(0.15, 10, 8), gold, at(x, y + 3.25, z));
  const veil = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 1.95, 28, 1, true).translate(0, -0.98, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.92, 0.97, 1.0), transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
  veil.position.set(x, y + 2.5, z); veil.layers.set(NOINK); veil.name = "dayOnly"; root.add(veil);
};
/** a round tower: palace-ashlar drum, gold bands, lancet windows, a crenellated top, a needle spire with a gold finial */
const roundTower = (b: Batch, x: number, z: number, r: number, h: number, wall: THREE.Material, slate: THREE.Material, trim: THREE.Material, y0 = 0) => {
  b.add(new THREE.CylinderGeometry(r, r * 1.07, h, 28, 1, true).translate(0, h / 2, 0), wall, at(x, y0, z));
  for (const yy of [h * 0.45, h - 0.6]) b.add(new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.3, 28, 1, true).translate(0, yy, 0), trim, at(x, y0, z));
  const win = lam("lancetWin", () => ({ map: lancetWinTex(), transparent: true, alphaTest: 0.5 }));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.3; b.add(new THREE.PlaneGeometry(0.95, 2.1), win, at(x + Math.cos(a) * (r + 0.04), y0 + h - 3.4, z + Math.sin(a) * (r + 0.04), Math.PI / 2 - a)); }
  for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; b.add(boxGeo(V(-0.18, -0.5, -0.2), V(0.18, 0, 0.2)), trim, at(x + Math.cos(a) * (r + 0.15), y0 + h, z + Math.sin(a) * (r + 0.15), -a)); }
  b.add(new THREE.CylinderGeometry(r + 0.4, r + 0.4, 1.0, 28, 1, true).translate(0, h + 0.5, 0), wall, at(x, y0, z));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; b.add(boxGeo(V(-0.45, 0, -0.3), V(0.45, 0.9, 0.3), 2), wall, at(x + Math.cos(a) * (r + 0.3), y0 + h + 1.0, z + Math.sin(a) * (r + 0.3), -a + Math.PI / 2)); }
  spire(b, x, y0 + h + 1.2, z, r + 0.7, r * SPIRE_K, slate, trim, 16);
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6).translate(0, h + 1.2 + r * SPIRE_K + 1.1, 0), lam("flagPole", () => ({ color: "#6e4b33" })), at(x, y0, z));
};
/** a timber lean-to with a shingle roof (the smith's shed): posts, a rubble back wall, a sloped roof */
const leanTo = (b: Batch, x0: number, x1: number, z0: number, z1: number, back: THREE.Material, wood: THREE.Material, shingle: THREE.Material, hBack = 4.2, hFront = 2.8) => {
  b.add(boxGeo(V(x0 - 0.5, 0, z0), V(x0, hBack, z1), 3), back);
  for (let k = 0; k <= 3; k++) b.add(boxGeo(V(-0.12, 0, -0.12), V(0.12, hFront, 0.12)), wood, at(x1, FLOOR_C, z0 + 0.2 + (k * (z1 - z0 - 0.4)) / 3));
  b.add(boxGeo(V(x0, hFront - 0.2, z0), V(x1 + 0.15, hFront, z1)), wood);
  const len = Math.hypot(x1 - x0 + 0.8, hBack - hFront), ang = Math.atan2(hBack - hFront, x1 - x0 + 0.8);
  const roof = new THREE.PlaneGeometry(len, z1 - z0 + 0.8).rotateX(-Math.PI / 2);
  const uv = roof.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 2, uv.getY(i) * (z1 - z0 + 0.8) / 2);
  b.add(roof, shingle, new THREE.Matrix4().compose(V((x0 + x1 + 0.8) / 2, (hBack + hFront) / 2 + 0.1, (z0 + z1) / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -ang)), V(1, 1, 1)));
};
/** a stone storehouse: rubble walls, an arched oak door, two small windows, a steep red tile roof (ridge along z) */
const storehouse = (b: Batch, x: number, z: number, w: number, d: number, h: number, wall: THREE.Material, roof: THREE.Material, trim: THREE.Material, faceX: number) => {
  if (inTheWay(x - w / 2 - 0.5, x + w / 2 + 0.5, 0, h + 4, z - d / 2 - 0.5, z + d / 2 + 0.5)) return;
  b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2), 3), wall);
  const rh = w * 0.62, sl = Math.hypot(w / 2 + 0.4, rh), ang = Math.atan2(rh, w / 2 + 0.4);
  for (const s of [-1, 1]) {
    const pl = new THREE.PlaneGeometry(sl, d + 0.8).rotateX(-Math.PI / 2);
    const uv = pl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sl / 3, uv.getY(i) * (d + 0.8) / 3);
    b.add(pl, roof, new THREE.Matrix4().compose(V(x + s * (w / 4 + 0.2), h + rh / 2 - 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * ang)), V(1, 1, 1)));
  }
  for (const s of [-1, 1]) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x - w / 2, h, z + s * d / 2, x + w / 2, h, z + s * d / 2, x, h + rh, z + s * d / 2], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.6], 2)); g.computeVertexNormals();
    b.add(g, lam("gableAshlar", () => ({ map: ashlar("gableAshlarHD"), side: THREE.DoubleSide })));
  }
  const fx = x + faceX * (w / 2 + 0.02), yaw = faceX > 0 ? Math.PI / 2 : -Math.PI / 2;
  b.add(new THREE.PlaneGeometry(1.6, 2.6), lam("storeDoor", () => ({ map: doorTex() })), at(fx, FLOOR_C + 1.3, z, yaw));
  for (const dz of [-d / 3, d / 3]) b.add(new THREE.PlaneGeometry(0.7, 0.9), lam("slitWin", () => ({ map: smallWinTex() })), at(fx, h - 1.3, z + dz, yaw));
  b.add(boxGeo(V(-0.15, 0, -0.95), V(0.15, 0.25, 0.95)), trim, at(fx + faceX * 0.15, FLOOR_C, z));
};
/** paired colonnettes in an arcade opening: two thin sandstone shafts with block capitals and bases */
const colonnettes = (b: Batch, x: number, y: number, z: number, yaw: number, h: number, mat: THREE.Material, cap: THREE.Material) => {
  for (const dx of [-0.16, 0.16]) {
    const m = at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(dx, 0, 0.12));
    b.add(new THREE.CylinderGeometry(0.075, 0.085, h, 10).translate(0, h / 2, 0), mat, m);
    b.add(boxGeo(V(-0.13, h, -0.13), V(0.13, h + 0.16, 0.13)), cap, m);
    b.add(boxGeo(V(-0.12, -0.05, -0.12), V(0.12, 0.08, 0.12)), cap, m);
  }
};

/** the stone bridge over the ravine outside the gate (image 4): an arcaded cream-stone viaduct under the road, a
 *  balustrade with pillars and gold knobs on both sides, lamp posts with crest banners at each end, and the wooded gorge
 *  below with a stream (the road + the walkers keep gY: the deck IS the road) */
const buildBridge = (b: Batch, kit: Kit, root: THREE.Object3D, wall: THREE.Material, quoin: THREE.Material, trim: THREE.Material, gold: THREE.Material) => {
  const [Z0, Z1] = BRIDGE_Z, step = 0.5, deckY = (z: number) => gY(pathX(z), z) + 0.035;
  const side = lam("bridgeSide", () => ({ map: bridgeSideTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  for (const sx of [-1, 1]) { // the arcaded side faces, following the road's curve
    const pos: number[] = [], uvs: number[] = [], idx: number[] = []; let n = 0;
    for (let z = Z0; z <= Z1 + 1e-6; z += step) { const x = pathX(z) + sx * 2.95, y = deckY(z), u = (z - Z0) / (Z1 - Z0);
      pos.push(x, y + 0.02, z, x, y - (RAV_D + 1.5), z); uvs.push(u, 1, u, 0); if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    b.add(g, side);
  }
  const seg = (za: number, zb: number, off: number, w: number, y0: number, y1: number, m: THREE.Material) => {
    const xa = pathX(za) + off, xb = pathX(zb) + off, len = Math.hypot(xb - xa, zb - za), yaw = Math.atan2(xb - xa, zb - za), ya = deckY((za + zb) / 2);
    if (inTheWay(Math.min(xa, xb) - w, Math.max(xa, xb) + w, ya + y0, ya + y1, za, zb, true)) return;
    b.add(boxGeo(V(-w / 2, y0, -len / 2), V(w / 2, y1, len / 2), 1), m, at((xa + xb) / 2, ya, (za + zb) / 2, yaw));
  };
  const baluster = new THREE.LatheGeometry([[0.07, 0], [0.1, 0.06], [0.06, 0.2], [0.12, 0.4], [0.06, 0.62], [0.08, 0.72], [0.1, 0.77]].map(([a, c]) => new THREE.Vector2(a, c)), 10);
  for (const sx of [-1, 1]) {
    for (let z = Z0; z < Z1 - 1e-6; z += step) {
      seg(z, z + step, sx * 2.62, 0.62, -0.9, 0.03, quoin); // the deck's lip
      seg(z, z + step, sx * 2.7, 0.42, 0.03, 0.2, wall); // the plinth rail
      seg(z, z + step, sx * 2.7, 0.48, 0.95, 1.1, trim); // the gold-capped hand rail
    }
    for (let z = Z0 + 0.2; z < Z1; z += 0.36) { const x = pathX(z) + sx * 2.7, y = deckY(z); if (!inTheWay(x - 0.15, x + 0.15, y, y + 1.0, z - 0.15, z + 0.15, true)) b.add(baluster, wall, atS(x, y + 0.2, z, 1, 0.97, 1)); }
    for (let k = 0; k <= 6; k++) { const z = Z0 + ((Z1 - Z0) * k) / 6, x = pathX(z) + sx * 2.7, y = deckY(z);
      if (inTheWay(x - 0.4, x + 0.4, y, y + 1.6, z - 0.4, z + 0.4, true)) continue;
      b.add(boxGeo(V(-0.3, 0, -0.3), V(0.3, 1.3, 0.3), 1), quoin, at(x, y, z)); b.add(boxGeo(V(-0.36, 1.3, -0.36), V(0.36, 1.42, 0.36)), trim, at(x, y, z)); b.add(new THREE.SphereGeometry(0.17, 12, 10), gold, at(x, y + 1.6, z)); }
  }
  for (const z of [Z0 - 0.4, Z1 + 0.6]) for (const sx of [-1, 1]) { const x = pathX(z) + sx * 3.4; if (!inTheWay(x - 0.4, x + 0.4, 0, 6, z - 0.4, z + 0.4, true)) lampPost(b, kit, x, gY(x, z), z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, gold); }
  // the gorge: a stream, boulders, trees growing up from the floor and the slopes (their crowns stay below the deck)
  const zc = (Z0 + Z1) / 2 + 0.2, rr = rng(53);
  b.add(new THREE.PlaneGeometry(34, 2.6).rotateX(-Math.PI / 2), lam("stream", () => ({ color: "#5aa2cc" })), at(0, terrainY(0, zc) + 0.12, zc, 0.04));
  for (let i = 0; i < 14; i++) { const x = U(rr, -15, 15), z = zc + U(rr, -1.8, 1.8); b.add(new THREE.SphereGeometry(1, 10, 7, 0, TAU, 0, Math.PI / 2).scale(U(rr, 0.4, 1.0), U(rr, 0.3, 0.6), U(rr, 0.4, 0.9)), lam("rockHD", () => ({ map: rubble("rockHD") })), at(x, terrainY(x, z), z, U(rr, 0, 3))); }
  for (let i = 0; i < 26; i++) {
    const x = U(rr, -19, 19), z = U(rr, 28.2, 41.4), kind = rr() < 0.4 ? "round" : rr() < 0.5 ? "round" : "oak", sc = U(rr, 4.5, 7.5);
    if (Math.abs(z - zc) < 1.6 || (Math.abs(x - pathX(z)) < 3.2 + 0.42 * sc && terrainY(x, z) + sc > deckY(z) - 0.8)) continue; // crowns never reach the deck or poke through the balustrade // off the stream; never up through the deck
    refTree(b, kind, x, terrainY(x, z), z, sc, i * 31 + 7);
  }
  for (let i = 0; i < 8; i++) { const x = U(rr, -19, 19), z = U(rr, 28, 41.5); if (Math.abs(z - zc) < 1.5 || Math.abs(x - pathX(z)) < 4.5) continue; refTree(b, "bush", x, terrainY(x, z), z, U(rr, 0.9, 1.6), i * 17 + 3); }
  void root;
};

export const buildCastle = (root: THREE.Object3D, kit: Kit) => {
  BRAZIERS.length = 0; LANTERNS.length = 0;
  const b = new Batch(), nb = new Batch(), gb = new Batch(), r = rng(11);
  void sandstone; // (v2's red Staufer sandstone: replaced by the references' cream-gold palace stone)
  const wall = lam("palaceStone", () => ({ map: ashlar() }));
  const sand = lam("palaceQuoin", () => ({ map: ashlar("palaceQuoinHD") }));
  const dressed = lam("goldTrimO", () => ({ color: "#b8903f" })); // old gold: brighter values went lemon in the sun
  const gold = lam("goldOut", () => ({ color: "#b08a3c" })); // (the hall keeps its own throneGold)
  const slate = lam("slateRoofR", () => ({ map: roofHD("#454d68", true), side: THREE.DoubleSide }));
  const tile = slate; // the references roof everything in dark blue slate
  const wood = lam("oakHD", () => ({ map: planksHD() })), iron = lam("iron", () => ({ color: "#4a4652" }));
  const shingle = lam("shingle", () => ({ map: shingleHD(), side: THREE.DoubleSide }));
  // ---- the hill: a displaced meadow mesh (flat plateau, falling away on every side), the courtyard floor ----
  const S = 520, N = 400, gq = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2);
  const gp = gq.attributes.position as THREE.BufferAttribute, guv = gq.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i) + 120; gp.setY(i, terrainY(x, z) - 0.02); gp.setZ(i, z); guv.setXY(i, guv.getX(i) * S / 9, guv.getY(i) * S / 9); }
  gq.computeVertexNormals();
  b.add(gq, lam("meadowHD", () => ({ map: meadowHD() })));
  void courtHD; // (v3's packed earth: the references pave the forecourt)
  b.add(boxGeo(V(-WALL_IN, -0.1, -WALL_IN), V(WALL_IN, FLOOR_C, WALL_IN), 3.2), lam("courtCobble", () => ({ map: cobbleHD() })));
  // the ceremonial marble path from the palace steps to the gate (image 3), the women's line walks down it
  b.add(boxGeo(V(-1.7, FLOOR_C, HALL_Z + 3.0), V(2.9, FLOOR_C + 0.012, WALL_IN - 1.0)), lam("marblePath", () => ({ map: rep(marblePathTex(), 1, (WALL_IN - 1 - HALL_Z - 3) / 4.6) })));
  for (const x of [-1.85, 3.05]) b.add(boxGeo(V(x - 0.16, FLOOR_C, HALL_Z + 3.0), V(x + 0.16, FLOOR_C + 0.07, WALL_IN - 1.0)), gold);
  const roadM = lam("roadHD", () => ({ map: ctex("roadHD5", 1024, 2048, (g, rr) => { // v5: ref 02 / ref 07 earth road: ruts, pebbles, cracks, grass creeping in
    g.fillStyle = "#b2845c"; g.fillRect(0, 0, 1024, 2048);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rr() < 0.5 ? "rgba(130,90,62,.28)" : "rgba(226,190,150,.26)"; g.beginPath(); g.ellipse(U(rr, 0, 1024), U(rr, 0, 2048), U(rr, 6, 30), U(rr, 3, 12), U(rr, 0, 3), 0, TAU); g.fill(); }
    for (const x of [300, 724]) { g.fillStyle = "rgba(100,66,46,.4)"; g.fillRect(x - 46, 0, 92, 2048); g.fillStyle = "rgba(240,206,166,.28)"; g.fillRect(x - 56, 0, 10, 2048); g.fillRect(x + 46, 0, 8, 2048); }
    for (let i = 0; i < 90; i++) { g.strokeStyle = "rgba(90,60,42,.45)"; g.lineWidth = 2; g.beginPath(); let x = U(rr, 0, 1024), y = U(rr, 0, 2048); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += U(rr, -26, 26); y += U(rr, 10, 30); g.lineTo(x, y); } g.stroke(); } // cracks
    for (let i = 0; i < 700; i++) { const x = U(rr, 0, 1024), y = U(rr, 0, 2048), sz = U(rr, 4, 13); g.fillStyle = jit(rr, "#cbb594", 0.18, 6, 0.2); g.beginPath(); g.ellipse(x, y, sz, sz * 0.72, U(rr, 0, 3), 0, TAU); g.fill(); g.strokeStyle = "rgba(70,48,36,.5)"; g.lineWidth = 1.6; g.stroke(); g.fillStyle = "rgba(255,245,225,.35)"; g.beginPath(); g.ellipse(x - sz * 0.25, y - sz * 0.25, sz * 0.35, sz * 0.22, 0, 0, TAU); g.fill(); } // pebbles
    for (let i = 0; i < 900; i++) { const x = rr() < 0.5 ? U(rr, 0, 120) : U(rr, 904, 1024), y = U(rr, 0, 2048); g.strokeStyle = rr() < 0.5 ? "rgba(70,110,52,.7)" : "rgba(130,170,80,.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(rr, -6, 6), y - U(rr, 10, 22)); g.stroke(); } // grass creeping in at the edges
    const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, "rgba(79,127,60,1)"); gr.addColorStop(0.07, "rgba(79,127,60,0)"); gr.addColorStop(0.93, "rgba(79,127,60,0)"); gr.addColorStop(1, "rgba(79,127,60,1)");
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 2048);
  }) }));
  { const pos: number[] = [], uvs: number[] = [], idx: number[] = []; let n = 0;
    for (let z = GATE_Z + 5.5; z < 175; z += 1) { const x = pathX(z), y = gY(x, z) + 0.035; pos.push(x - 2.3, y, z, x + 2.3, y, z); uvs.push(0, z / 8, 1, z / 8); if (n) idx.push(2 * n - 2, 2 * n, 2 * n - 1, 2 * n - 1, 2 * n, 2 * n + 1); n++; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); rg.setIndex(idx); rg.computeVertexNormals();
    b.add(rg, roadM); }
  // ---- the curtain wall: rubble, 2.6 m thick, 9 m to the wall-walk, merlons with dressed copings, a string course ----
  const H = 9, T = 2.6, O = WALL_IN + T;
  const wallSeg = (x0: number, x1: number, z0: number, z1: number, outer: "x+" | "x-" | "z+" | "z-") => {
    b.add(boxGeo(V(x0, -4, z0), V(x1, H, z1), 3), wall);
    b.add(boxGeo(V(x0 - 0.05, H - 0.04, z0 - 0.05), V(x1 + 0.05, H + 0.02, z1 + 0.05), 3), lam("walkTopA", () => ({ map: ashlar("walkTopAHD") })));
    { const alongX = outer[0] === "z", [t0, t1] = alongX ? [x0, x1] : [z0, z1]; // corbel tables under the parapet, both faces
      for (let t = t0 + 0.45; t < t1 - 0.3; t += 0.9) for (const face of alongX ? [z0, z1] : [x0, x1]) {
        const out = face === (alongX ? z0 : x0) ? -0.32 : 0.32, f0 = Math.min(face, face + out), f1 = Math.max(face, face + out);
        if (alongX) b.add(boxGeo(V(t - 0.14, H - 1.05, f0), V(t + 0.14, H - 0.6, f1), 0, true), wall);
        else b.add(boxGeo(V(f0, H - 1.05, t - 0.14), V(f1, H - 0.6, t + 0.14), 0, true), wall);
      } }
    const along = outer[0] === "x" ? [z0, z1] : [x0, x1];
    for (let t = along[0] + 0.7; t < along[1] - 0.6; t += 2.1) {
      const [mx, mz] = outer === "x+" ? [x1 - 0.4, t] : outer === "x-" ? [x0 + 0.4, t] : outer === "z+" ? [t, z1 - 0.4] : [t, z0 + 0.4];
      b.add(boxGeo(V(mx - 0.55, H, mz - 0.45), V(mx + 0.55, H + 1.25, mz + 0.45), 2), wall);
      b.add(boxGeo(V(mx - 0.6, H + 1.25, mz - 0.5), V(mx + 0.6, H + 1.37, mz + 0.5)), dressed);
    }
    b.add(boxGeo(V(x0 - 0.08, H - 0.55, z0 - 0.08), V(x1 + 0.08, H - 0.4, z1 + 0.08)), dressed);
  };
  wallSeg(-O, O, -O, -WALL_IN, "z-");
  wallSeg(-O, -WALL_IN, -WALL_IN, WALL_IN, "x-"); wallSeg(WALL_IN, O, -WALL_IN, WALL_IN, "x+");
  wallSeg(-O, -6.5, WALL_IN, O, "z+"); wallSeg(6.5, O, WALL_IN, O, "z+");
  for (const [x, z] of [[-O, -O], [O, -O], [-O, O], [O, O]]) roundTower(b, x, z, 4.4, 15, wall, slate, dressed, -4);
  // ---- the gatehouse (image 2): two tall palace-stone towers with gold quoin bands, lancets, corner pinnacles and
  // needle spires; a pointed arch with a gold voussoir band and gold tracery in its head; a steep gold-edged gable with a
  // rose medallion over it; dark oak doors covered in gold scrollwork swung back on the passage walls; crest banners ----
  const GZ0 = WALL_IN - 1, GZ1 = O + 1.2, GZC = (GZ0 + GZ1) / 2, ARCH_TOP = 6.8;
  const win = lam("lancetWin", () => ({ map: lancetWinTex(), transparent: true, alphaTest: 0.5 }));
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -7 : GATE_W, x1 = s < 0 ? -GATE_W : 7, sx = (x0 + x1) / 2;
    b.add(boxGeo(V(x0, -4, GZ0), V(x1, 13, GZ1), 3), wall);
    for (let y = 0; y < 13; y += 0.9) for (const qz of [GZ0, GZ1]) b.add(boxGeo(V((s < 0 ? x0 : x1) - 0.45, y, qz - 0.45), V((s < 0 ? x0 : x1) + 0.45, y + 0.82, qz + 0.45), 1), sand);
    for (const yy of [5.0, 10.6]) b.add(boxGeo(V(x0 - 0.1, yy, GZ0 - 0.1), V(x1 + 0.1, yy + 0.3, GZ1 + 0.1)), dressed); // gold string courses
    b.add(boxGeo(V(x0 - 0.25, 12.7, GZ0 - 0.25), V(x1 + 0.25, 13.1, GZ1 + 0.25)), dressed);
    for (let k = 0; k < 3; k++) for (const zz of [GZ0 - 0.4, GZ1 + 0.4]) b.add(boxGeo(V(x0 + 0.3 + k * 1.6, 13, zz - 0.45), V(x0 + 1.25 + k * 1.6, 14.3, zz + 0.45), 2), wall);
    for (const zz of [GZ0 - 0.02, GZ1 + 0.02]) { const yaw = zz < GATE_Z ? Math.PI : 0; win3D(b, sx, 6.65, zz, yaw, 1.15, 2.5, win, sand, dressed); win3D(b, sx, 10.95, zz, yaw, 0.8, 1.5, win, sand, dressed); }
    for (const [px, pz] of [[x0 + 0.3, GZ0 + 0.3], [x1 - 0.3, GZ0 + 0.3], [x0 + 0.3, GZ1 - 0.3], [x1 - 0.3, GZ1 - 0.3]] as const) pinnacle(b, px, 13, pz, 1.1, wall, slate, dressed);
    b.add(new THREE.CylinderGeometry(1.85, 1.95, 3.6, 8).translate(0, 1.8, 0), wall, at(sx, 13, GZC, Math.PI / 8)); // the spire's drum
    b.add(new THREE.CylinderGeometry(2.0, 2.0, 0.3, 8).translate(0, 3.6, 0), dressed, at(sx, 13, GZC, Math.PI / 8));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; b.add(new THREE.PlaneGeometry(0.7, 1.6), win, at(sx + Math.cos(a) * 1.82, 14.0 + 0.8, GZC + Math.sin(a) * 1.82, Math.PI / 2 - a)); }
    spire(b, sx, 16.9, GZC, 2.15, 9.5, slate, dressed, 8);
  }
  b.add(boxGeo(V(-GATE_W, ARCH_TOP, GZ0), V(GATE_W, 13, GZ1), 3, true), wall);
  const span = lam("archSpandrelP", () => ({ map: ctex("spandrelTexP", 512, 342, (g) => {
    const H = 342, c = (H * H - 256 * 256) / 512, R = 256 + c;
    const arch = (dr: number) => { g.beginPath(); g.moveTo(-dr, H); g.arc(256 + c, H, R + dr, Math.PI, Math.atan2(-H, -c) + TAU); g.arc(256 - c, H, R + dr, Math.atan2(-H, c) + TAU, TAU); g.closePath(); };
    g.fillStyle = "#e6d3ae"; g.fillRect(0, 0, 512, H);
    g.strokeStyle = "rgba(150,120,85,.45)"; g.lineWidth = 3; for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    arch(30); g.fillStyle = "#d8a83e"; g.fill();
    g.strokeStyle = "rgba(120,80,30,.6)"; g.lineWidth = 3; for (let k = 1; k < 14; k++) { const t = k / 14, a = Math.PI + t * 1.3; g.beginPath(); g.moveTo(256 + c + Math.cos(a) * R, H + Math.sin(a) * R); g.lineTo(256 + c + Math.cos(a) * (R + 30), H + Math.sin(a) * (R + 30)); g.stroke(); g.beginPath(); g.moveTo(256 - c - Math.cos(a) * R, H + Math.sin(a) * R); g.lineTo(256 - c - Math.cos(a) * (R + 30), H + Math.sin(a) * (R + 30)); g.stroke(); }
    g.globalCompositeOperation = "destination-out"; arch(0); g.fill(); g.globalCompositeOperation = "source-over";
    g.save(); arch(0); g.clip(); // gold tracery in the arch head (above 5.6 m: clear of the sacks)
    const ty = (ARCH_TOP - 5.6) * (H / 3.2);
    g.strokeStyle = "#d8a83e"; g.lineWidth = 12; g.beginPath(); g.moveTo(0, ty); g.lineTo(512, ty); g.moveTo(256, ty); g.lineTo(256, 0); g.stroke();
    g.lineWidth = 8; for (const cx of [170, 342]) { g.beginPath(); g.arc(cx, ty - 46, 34, 0, TAU); g.stroke(); for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; g.beginPath(); g.arc(cx + Math.cos(a) * 17, ty - 46 + Math.sin(a) * 17, 13, 0, TAU); g.lineWidth = 5; g.stroke(); } g.lineWidth = 8; }
    g.beginPath(); g.arc(256, ty - 92, 20, 0, TAU); g.stroke();
    g.restore();
    g.strokeStyle = "rgba(36,22,38,.9)"; g.lineWidth = 8; arch(0); g.stroke(); }), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  for (const zz of [GZ0 - 0.02, GZ1 + 0.02]) b.add(new THREE.PlaneGeometry(2 * GATE_W, 3.2), span, at(0, ARCH_TOP - 1.6, zz));
  { const sh = new THREE.Shape(); sh.moveTo(-3.0, 0); sh.lineTo(3.0, 0); sh.lineTo(0, 6.2); sh.closePath(); // the gable over the arch
    b.add(new THREE.ExtrudeGeometry(sh, { depth: GZ1 - GZ0, bevelEnabled: false }), wall, at(0, 12.7, GZ0));
    const gm = lam("gableTex", () => ({ map: gableTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
    for (const zz of [GZ0 - 0.03, GZ1 + 0.03]) b.add(new THREE.PlaneGeometry(6.2, 6.4), gm, at(0, 12.7 + 3.1, zz, zz < GATE_Z ? Math.PI : 0));
    spire(b, 0, 18.85, GZC, 0.35, 2.2, gold, gold, 6); }
  b.add(boxGeo(V(-GATE_W, -0.05, GZ0), V(GATE_W, FLOOR_C + 0.01, GZ1), 2), lam("gateFloor", () => ({ map: cobbleHD() })));
  for (let k = -3; k <= 3; k++) b.add(boxGeo(V(k * 0.62 - 0.07, 5.0, GATE_Z + 1.6), V(k * 0.62 + 0.07, ARCH_TOP, GATE_Z + 1.75)), iron); // the raised portcullis
  for (let y = 5.2; y < ARCH_TOP; y += 0.5) b.add(boxGeo(V(-GATE_W, y, GATE_Z + 1.55), V(GATE_W, y + 0.12, GATE_Z + 1.8)), iron);
  const leafM = lam("gateLeaf", () => ({ map: goldDoorTex("gateLeafTex", true) }));
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(-0.07, 0, -1.15), V(0.07, 5.2, 1.15), 1), wood, at(s * (GATE_W - 0.1), 0, WALL_IN + 2.2));
    b.add(new THREE.PlaneGeometry(2.3, 5.2), leafM, at(s * (GATE_W - 0.1) - s * 0.08, 2.6, WALL_IN + 2.2, -s * Math.PI / 2));
  }
  const crest = crestBannerM();
  for (const x of [-4.7, 4.7]) for (const zz of [GZ0 - 0.06, GZ1 + 0.06]) b.add(new THREE.PlaneGeometry(1.4, 3.5), crest, at(x, 3.3, zz, zz < GATE_Z ? Math.PI : 0));
  void lionTex;
  // ---- the palace (images 3 + 4): a cream-gold Gothic front with gold bands, rows of lancets, red-and-gold banners, a
  // tall central frontispiece (gold-door portal, a rose window, a steep gold-edged gable with pinnacles), domed corner
  // turrets with spires, and the great domed tower rising behind; dark slate roofs ----
  const hz0 = -O + 0.5, hz1 = HALL_Z, hw = 15, hh = 11, rh = 5.2, FD = 0.6;
  b.add(boxGeo(V(-hw, 0, hz0), V(hw, hh, hz1), 3), wall);
  b.add(boxGeo(V(-hw - 0.15, hh - 0.55, hz0 - 0.15), V(hw + 0.15, hh - 0.2, hz1 + 0.15)), dressed);
  b.add(boxGeo(V(-hw - 0.1, 5.3, hz1), V(hw + 0.1, 5.55, hz1 + 0.14)), dressed);
  b.add(boxGeo(V(-hw - 0.1, 0, hz1), V(hw + 0.1, 0.5, hz1 + 0.18)), sand);
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(2 * hw + 1.2, Math.hypot(rh, (hz1 - hz0) / 2 + 0.6)), zc = (hz0 + hz1) / 2, tilt = Math.atan2(rh, (hz1 - hz0) / 2 + 0.6);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (2 * hw + 1.2) / 4, uv.getY(i) * 2);
    b.add(g, tile, new THREE.Matrix4().compose(V(0, hh - 0.2 + rh / 2, zc + s * ((hz1 - hz0) / 4 + 0.3)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + s * tilt, 0, 0)), V(1, 1, 1)));
  }
  for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([s * hw, hh - 0.2, hz0, s * hw, hh - 0.2, hz1, s * hw, hh + rh, (hz0 + hz1) / 2], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals(); b.add(g, lam("gablePalace", () => ({ map: ashlar("gablePalaceHD"), side: THREE.DoubleSide }))); }
  void arcadeTex; void colonnettes;
  for (const x of [-12.6, -9.6, -6.6, 6.6, 9.6, 12.6]) {
    win3D(b, x, 6.5, hz1, 0, 1.3, 2.8, win, sand, dressed); win3D(b, x, 1.5, hz1, 0, 1.15, 2.4, win, sand, dressed);
  }
  for (const x of [-11.1, -8.1, 8.1, 11.1]) { buttress(b, x, hz1, hh - 0.4, wall, slate, dressed); b.add(new THREE.PlaneGeometry(0.72, 1.9), crest, at(x, 8.0, hz1 + 0.77)); }
  { const qm = lam("quatrefoil", () => ({ map: quatrefoilTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); // the pierced roof-line parapet + its gold coping
    for (let x = -hw; x < hw - 0.01; x += 3.0) { const w = Math.min(3.0, hw - x); b.add(new THREE.PlaneGeometry(w, 0.75), qm, at(x + w / 2, hh + 0.17, hz1 + 0.12)); }
    b.add(boxGeo(V(-hw, hh + 0.55, hz1 - 0.02), V(hw, hh + 0.68, hz1 + 0.26)), dressed);
    for (let x = -hw + 1.5; x < hw; x += 3.0) if (Math.abs(x) > 4.6) b.add(new THREE.ConeGeometry(0.1, 0.5, 6).translate(0, 0.25, 0), dressed, at(x, hh + 0.68, hz1 + 0.12));
    for (let x = -hw; x <= hw; x += 1.0) b.add(new THREE.ConeGeometry(0.06, 0.34, 4).translate(0, 0.17, 0), dressed, at(x, hh + rh - 0.05, (hz0 + hz1) / 2)); } // gold ridge cresting
  // the frontispiece
  const FT = 17.5;
  b.add(boxGeo(V(-4.2, 0, hz1), V(4.2, FT, hz1 + FD), 3), wall);
  for (const y of [5.3, 10.4]) b.add(boxGeo(V(-4.3, y, hz1), V(4.3, y + 0.3, hz1 + FD + 0.12)), dressed);
  b.add(boxGeo(V(-4.4, FT - 0.3, hz1 - 0.1), V(4.4, FT + 0.1, hz1 + FD + 0.15)), dressed);
  b.add(new THREE.PlaneGeometry(3.3, 5.6), lam("palaceDoor", () => ({ map: goldDoorTex("palaceDoorTex"), transparent: true, alphaTest: 0.5 })), at(0, 1.2 + 2.8, hz1 + FD + 0.02));
  b.add(new THREE.PlaneGeometry(4.8, 4.8), lam("roseOut", () => ({ map: roseTex("roseOutTex", false), transparent: true, alphaTest: 0.5 })), at(0, 13.6, hz1 + FD + 0.02));
  for (const x of [-3.1, 3.1]) win3D(b, x, 6.5, hz1 + FD, 0, 0.95, 2.6, win, sand, dressed);
  { const sh = new THREE.Shape(); sh.moveTo(-4.3, 0); sh.lineTo(4.3, 0); sh.lineTo(0, 6.4); sh.closePath();
    b.add(new THREE.ExtrudeGeometry(sh, { depth: FD + (hz1 - hz0), bevelEnabled: false }), wall, at(0, FT, hz0));
    b.add(new THREE.PlaneGeometry(8.8, 6.6), lam("gableTex", () => ({ map: gableTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), at(0, FT + 3.2, hz1 + FD + 0.03));
    spire(b, 0, FT + 6.3, hz1 + FD / 2, 0.42, 2.6, gold, gold, 6);
    for (const x of [-4.2, 4.2]) pinnacle(b, x, FT, hz1 + FD / 2, 1.5, wall, slate, dressed); }
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-3 + k * 0.1, 0, hz1 + FD), V(3 - k * 0.1, 0.3 * (k + 1), hz1 + FD + 2.4 - k * 0.6), 1), lam("whiteMarbleOut", () => ({ color: "#efe8dc" })));
  // the domed corner turrets
  for (const s of [-1, 1]) {
    const tx = s * hw, tz = hz1 - 0.4, TH = 18;
    b.add(new THREE.CylinderGeometry(2.15, 2.25, TH, 24).translate(0, TH / 2, 0), wall, at(tx, 0, tz));
    for (const y of [5.3, 11.0, TH - 0.4]) b.add(new THREE.CylinderGeometry(2.3, 2.3, 0.32, 24).translate(0, y, 0), dressed, at(tx, 0, tz));
    for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + ((k - 2) / 5) * Math.PI * 1.2; for (const y of [8.2, 14.4]) b.add(new THREE.PlaneGeometry(0.85, 2.0), win, at(tx + Math.cos(a) * 2.2, y, tz + Math.sin(a) * 2.2, Math.PI / 2 - a)); }
    b.add(new THREE.SphereGeometry(2.4, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 1.3, 1), slate, at(tx, TH, tz));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; const pts = Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * (Math.PI / 2); return V(tx + Math.cos(a) * 2.42 * Math.cos(t), TH + 3.12 * Math.sin(t), tz + Math.sin(a) * 2.42 * Math.cos(t)); }); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.07, 5), dressed); } // gold dome ribs
    b.add(new THREE.CylinderGeometry(0.55, 0.6, 1.3, 8).translate(0, 0.65, 0), gold, at(tx, TH + 3.0, tz));
    spire(b, tx, TH + 4.3, tz, 0.65, 3.4, slate, dressed, 8);
  }
  // the great domed tower behind the palace (outside the back wall)
  { const cz = -30, cy0 = -4, CT = 27;
    b.add(boxGeo(V(-3.4, cy0, cz - 3.4), V(3.4, CT, cz + 3.4), 3), wall);
    for (const y of [9.0, 18.0, CT - 0.4]) b.add(boxGeo(V(-3.55, y, cz - 3.55), V(3.55, y + 0.35, cz + 3.55)), dressed);
    for (const y of [13.0, 21.5]) for (const x of [-1.5, 1.5]) b.add(new THREE.PlaneGeometry(1.2, 2.9), win, at(x, y, cz + 3.42));
    b.add(new THREE.PlaneGeometry(3.6, 3.6), lam("roseOut", () => ({ map: roseTex("roseOutTex", false), transparent: true, alphaTest: 0.5 })), at(0, 25.0 - 0.3, cz + 3.43));
    for (const [px, pz] of [[-3.1, cz - 3.1], [3.1, cz - 3.1], [-3.1, cz + 3.1], [3.1, cz + 3.1]] as const) pinnacle(b, px, CT, pz, 1.4, wall, slate, dressed);
    b.add(new THREE.CylinderGeometry(2.9, 3.0, 4.2, 8).translate(0, 2.1, 0), wall, at(0, CT, cz, Math.PI / 8));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + Math.PI / 8; b.add(new THREE.PlaneGeometry(0.9, 2.2), win, at(Math.cos(a) * 2.75, CT + 2.1, cz + Math.sin(a) * 2.75, Math.PI / 2 - a)); }
    b.add(new THREE.CylinderGeometry(3.15, 3.15, 0.35, 8).translate(0, 4.2, 0), dressed, at(0, CT, cz, Math.PI / 8));
    b.add(new THREE.SphereGeometry(3.0, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 1.35, 1), slate, at(0, CT + 4.35, cz));
    b.add(new THREE.CylinderGeometry(0.7, 0.75, 1.6, 8).translate(0, 0.8, 0), gold, at(0, CT + 8.3, cz));
    spire(b, 0, CT + 9.9, cz, 0.85, 5.5, slate, dressed, 8); }
  // ---- the courtyard as a working castle ----
  leanTo(b, -WALL_IN, -16.5, -8, 8, wall, wood, shingle);
  b.add(boxGeo(V(-21.6, FLOOR_C, -5.4), V(-19.8, 1.0, -3.6), 1), wall); // forge hearth
  b.add(boxGeo(V(-21.4, 1.0, -5.2), V(-20.0, 1.06, -3.8)), lam("coals", () => ({ color: "#ff7a2e" })));
  BRAZIERS.push([-20.7, 1.05, -4.5]);
  b.add(boxGeo(V(-0.32, 0, -0.2), V(0.32, 0.55, 0.2)), wood, at(-18.4, FLOOR_C, -2.2));
  b.add(boxGeo(V(-0.4, 0.55, -0.14), V(0.4, 0.78, 0.14)), iron, at(-18.4, FLOOR_C, -2.2));
  for (let k = 0; k < 9; k++) { b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6).translate(0, 1.25, 0), wood, at(-21.6, FLOOR_C, 1.5 + k * 0.45)); b.add(new THREE.ConeGeometry(0.06, 0.28, 6).translate(0, 2.62, 0), iron, at(-21.6, FLOOR_C, 1.5 + k * 0.45)); }
  const kite = lam("kiteShield", () => ({ map: ctex("kiteTex2", 128, 256, (g) => { g.fillStyle = "#e9be4a"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#b8323a"; g.fillRect(52, 0, 24, 256); g.fillRect(0, 70, 128, 22); g.fillStyle = "#8a8f98"; g.beginPath(); g.arc(64, 80, 14, 0, TAU); g.fill(); }) }));
  for (const z of [-7.0, -6.2, 6.4, 7.2]) b.add(new THREE.PlaneGeometry(0.75, 1.3), kite, at(-21.45, 1.5, z, Math.PI / 2));
  storehouse(b, 17.5, -11, 7, 8, 5.2, wall, tile, sand, -1);
  storehouse(b, 17.5, 6, 7, 9, 5.6, wall, tile, sand, -1);
  for (let k = 0; k < 14; k++) b.add(boxGeo(V(-0.7, 0, -0.2), V(0.7, 0.16, 0.2)), wood, at(-12 + k * 0.42, FLOOR_C + k * 0.62, -WALL_IN + 0.45));
  const wheel = lam("grindWheel", () => ({ map: ctex("grindTex", 256, 256, (g, rr) => { g.fillStyle = "#b8b0a2"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = rr() < 0.5 ? "rgba(90,84,80,.25)" : "rgba(240,236,228,.3)"; g.fillRect(U(rr, 0, 256), U(rr, 0, 256), 3, 3); } }) }));
  // r5 (user ref: a seated soldier, a big upright wheel, the blade laid over its top): the wheel turns on an axle along z
  // between two oak posts over a water trough; the soldier's stool is 0.85 m east. Wheels are their own meshes so
  // world.ts can spin them (r4's flat-card sparks + a still wheel read as "a weird flicker")
  const wheelGeo = new THREE.CylinderGeometry(GR_R, GR_R, 0.16, 36).rotateX(Math.PI / 2), hubGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12).rotateX(Math.PI / 2);
  const water = lam("trough", () => ({ color: "#3f6fa5" }));
  GRIND.forEach(([x, y, z], k) => {
    const wm = new THREE.Mesh(wheelGeo, wheel); wm.position.set(x, y, z); wm.name = "grindWheel"; wm.castShadow = wm.receiveShadow = true;
    wm.add(new THREE.Mesh(hubGeo, iron)); root.add(wm); void k;
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8).rotateX(Math.PI / 2), iron, at(x, y, z)); // the axle
    for (const s2 of [-1, 1]) { const zz = z + s2 * 0.2;
      b.add(boxGeo(V(-0.06, 0, -0.05), V(0.06, y + 0.08, 0.05)), wood, at(x, FLOOR_C, zz)); // the post up to the axle
      b.add(boxGeo(V(-0.42, 0, -0.06), V(0.42, 0.1, 0.06)), wood, at(x, FLOOR_C, zz)); // its foot
      b.add(boxGeo(V(-0.04, 0, -0.04), V(0.04, 0.5, 0.04)), wood, new THREE.Matrix4().compose(V(x - 0.3, FLOOR_C + 0.04, zz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.55)), V(1, 1, 1))); // a brace
    }
    b.add(boxGeo(V(-0.5, 0, -0.14), V(0.5, 0.26, 0.14), 1), wood, at(x, FLOOR_C, z)); // the trough under the wheel
    b.add(boxGeo(V(-0.45, 0.2, -0.1), V(0.45, 0.24, 0.1)), water, at(x, FLOOR_C, z));
    const sx = x + 0.85 + 0.2; // the stool, just behind the seated card
    b.add(boxGeo(V(-0.2, 0.36, -0.2), V(0.2, 0.42, 0.2)), wood, at(sx, FLOOR_C, z));
    for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) b.add(boxGeo(V(-0.03, 0, -0.03), V(0.03, 0.36, 0.03)), wood, at(sx + dx, FLOOR_C, z + dz));
  });
  const barrel = new THREE.LatheGeometry([[0.32, 0], [0.4, 0.2], [0.42, 0.45], [0.4, 0.7], [0.32, 0.9]].map(([a, c]) => new THREE.Vector2(a, c)), 16);
  for (const [x, z] of [[-17.8, 3.5], [-18.4, 4.4], [-17.6, 5.3], [13.6, 0.5], [14.2, 1.4], [13.2, -5.5]] as const) if (!inTheWay(x - 0.4, x + 0.4, 0, 1, z - 0.4, z + 0.4, true)) b.add(barrel, wood, at(x, FLOOR_C, z));
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4 - (k > 3 ? 1 : 0); j++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.1, 8).rotateX(Math.PI / 2), wood, at(13.0 + j * 0.27 + (k % 2) * 0.13, FLOOR_C + 0.13 + k * 0.23, 12.5));
  b.add(new THREE.CylinderGeometry(1.1, 1.15, 0.9, 20, 1, true), wall, at(9, FLOOR_C + 0.45, -8));
  b.add(new THREE.TorusGeometry(1.12, 0.12, 6, 20).rotateX(Math.PI / 2), dressed, at(9, FLOOR_C + 0.92, -8));
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.08, 0, -0.08), V(0.08, 2.4, 0.08)), wood, at(9 + s * 1.0, FLOOR_C, -8));
  b.add(boxGeo(V(-1.3, 2.3, -0.08), V(1.3, 2.45, 0.08)), wood, at(9, FLOOR_C, -8));
  for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(2.8, 1.3), shingle, new THREE.Matrix4().compose(V(9, FLOOR_C + 2.85, -8 + s * 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + s * 0.85, 0, 0)), V(1, 1, 1)));
  for (const [x, z, yaw] of [[13.6, 16.8, 0.6], [-7.2, 13.2, -0.4]] as const) if (!nearLens(x, z, 2.2, 3.5)) prop(b, kit, "cart", x, FLOOR_C, z, 1.6, yaw); // r1: the cart filled the f1170 frame
  for (const [x, zb] of [[-2.6, -14.8], [-6.0, -9.2]] as const) {
    b.add(new THREE.CylinderGeometry(0.45, 0.25, 0.4, 16, 1, true).translate(0, 1.2, 0), lam("brazier", () => ({ color: "#3d3842", side: THREE.DoubleSide })), at(x, FLOOR_C, zb));
    b.add(new THREE.CylinderGeometry(0.05, 0.07, 1.05, 8).translate(0, 0.52, 0), iron, at(x, FLOOR_C, zb));
    BRAZIERS.push([x, FLOOR_C + 1.25, zb]);
  }
  // the forecourt (image 3): ornate lamp posts with crest banners lining the marble path, two fountains, clipped
  // topiary cones in gold-banded pots before the palace
  for (const [x, z] of [[-6, 6], [6, 3], [-5, 16.5], [5.2, 16.5], [4.6, -15.5], [4.6, -8.5], [4.6, 10], [-3.6, -12.6], [-8.6, -3.5], [-8.6, 10]] as const) {
    if (inTheWay(x - 0.4, x + 0.4, 0, 5, z - 0.4, z + 0.4, true)) continue;
    lampPost(b, kit, x, FLOOR_C, z, x > 0.6 ? -Math.PI / 2 : Math.PI / 2, gold);
  }
  for (const s of [-1, 1]) { const x = s * 5.8, z = HALL_Z + 4.2; if (!inTheWay(x - 0.9, x + 0.9, 0, 4.2, z - 0.9, z + 0.9, true)) knightStatue(b, x, FLOOR_C, z, 0, sand, gold); }
  { // a hedged parterre east of the path (image 3's gardens): clipped box hedges round flower beds
    const hedge = lam("boxHedge", () => ({ map: ctex("boxHedgeTex", 256, 128, (g, rr) => { g.fillStyle = "#3f6f3a"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 500; i++) { g.fillStyle = ["#355f33", "#4f8644", "#6a9e4f"][i % 3]; g.beginPath(); g.arc(rr() * 256, rr() * 128, 4 + rr() * 4, 0, TAU); g.fill(); } }) }));
    const bed = lam("flowerBed", () => ({ map: ctex("flowerBedTex", 256, 256, (g, rr) => { g.fillStyle = "#6a4a34"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.fillStyle = ["#d8383a", "#f2c43a", "#f6f2e6", "#b86ad0", "#4f8a3c", "#3f6f36"][i % 6]; g.beginPath(); g.arc(rr() * 256, rr() * 256, 3 + rr() * 3, 0, TAU); g.fill(); } }) }));
    for (const [x0, z0, x1, z1] of [[6.4, -10.5, 11.6, -6.6], [6.4, -1.0, 11.6, 3.2]] as const) {
      if (inTheWay(x0, x1, 0, 1, z0, z1, true)) continue;
      b.add(boxGeo(V(x0 + 0.35, FLOOR_C, z0 + 0.35), V(x1 - 0.35, FLOOR_C + 0.16, z1 - 0.35), 2), bed);
      for (const [a0, a1, c0, c1] of [[x0, x1, z0, z0 + 0.35], [x0, x1, z1 - 0.35, z1], [x0, x0 + 0.35, z0 + 0.35, z1 - 0.35], [x1 - 0.35, x1, z0 + 0.35, z1 - 0.35]] as const) b.add(boxGeo(V(a0, FLOOR_C, c0), V(a1, FLOOR_C + 0.55, c1), 1), hedge);
      b.add(new THREE.ConeGeometry(0.42, 1.6, 10).translate(0, 0.8, 0), lam("topiary", () => ({ map: vineHD() })), at((x0 + x1) / 2, FLOOR_C + 0.16, (z0 + z1) / 2));
    } }
  for (const x of [-10.5, 10.5]) if (!inTheWay(x - 2.2, x + 2.2, 0, 3.4, -15.2, -10.8, true)) fountain(b, x, FLOOR_C, -13, wall, gold, root);
  for (const x of [-12.5, -7.2, 7.2, 12.5]) { const z = HALL_Z + 1.6; if (inTheWay(x - 0.6, x + 0.6, 0, 3, z - 0.6, z + 0.6, true)) continue;
    b.add(new THREE.CylinderGeometry(0.5, 0.38, 0.7, 14).translate(0, 0.35, 0), wall, at(x, FLOOR_C, z)); b.add(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 14).translate(0, 0.66, 0), gold, at(x, FLOOR_C, z));
    b.add(new THREE.ConeGeometry(0.62, 2.3, 12).translate(0, 0.7 + 1.15, 0), lam("topiary", () => ({ map: vineHD() })), at(x, FLOOR_C, z)); }
  // ---- outside: vineyard terraces down the hill, the walnut by the road, the oak wood, the town in the valley ----
  const vine = lam("vineRowLeaf", () => ({ map: rep(leafMap(1), 6, 1) })); // v6: painted leaves (the purple grape stripes read as pipes)
  const vrow = new THREE.CylinderGeometry(0.42, 0.42, 1, 7, 1).rotateZ(Math.PI / 2).translate(0, 0.62, 0);
  const vineRow = (x0: number, x1: number, z: number) => {
    for (let x = x0; x < x1; x += 12) {
      const xe = Math.min(x1, x + 12), xm = (x + xe) / 2, y = gY(xm, z);
      if (RAV(x, z) + RAV(xm, z) + RAV(xe, z) > 0.15) continue; // the ravine
      if (xe - x < 1 || inTheWay(x, xe, y, y + 1.4, z - 0.6, z + 0.6, true)) continue;
      b.add(vrow, vine, atS(xm, y, z, xe - x, 1, 1));
      for (let sx = x; sx < xe; sx += 2.4) b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5).translate(0, 0.75, 0), wood, at(sx, gY(sx, z), z));
    }
  };
  for (let z = PLATEAU + 4; z < 150; z += 3.6) { // v6: sparser rows (user: "too much unnecessary foliage")
    const xr = pathX(z), woodZ = z > 35 && z < 76;
    vineRow(-120, woodZ ? -34 : xr - 3.9, z); // the rows run right up to the road verges (east: past the lens lane)
    vineRow(xr + 6.4, 120, z);
  }
  for (const s of [-1, 1]) for (let x = s * (O + 8); Math.abs(x) < 120; x += s * 2.4)
    for (let z = -60; z < PLATEAU; z += 12) { const y = gY(x, z + 6); if (RAV(x, z + 6) + RAV(x, z + 12) < 0.15 && !inTheWay(x - 0.6, x + 0.6, y, y + 1.4, z, z + 12, true)) b.add(vrow, vine, atS(x, y, z + 6, 12, 1, 1, Math.PI / 2)); }
  for (let z = PLATEAU + 6; z < 150; z += 9.6) for (const s of [-1, 1]) {
    if (s < 0 && z > 33 && z < 78) continue;
    if (z > BRIDGE_Z[0] - 1 && z < BRIDGE_Z[1] + 1.5) continue; // the ravine
    const x0 = s < 0 ? -120 : pathX(z) + 3.9, x1 = s < 0 ? pathX(z) - 3.9 : 120, y = gY((x0 + x1) / 2, z);
    b.add(boxGeo(V(x0, y - 0.6, z - 0.9), V(x1, y + 0.05, z - 0.5), 2), lam("terraceWall", () => ({ map: rubble("terraceHD") })));
  }
  refTree(b, "oak", TREE[0], gY(TREE[0], TREE[2]), TREE[2], 7.4, 4242, 0.3); // the story tree (the sack goes down beside it)
  // the fallen log she sits on at the tree (E "sits down to rest"): its top at her seat (0.9 HH = 0.45 m), its front
  // edge at her card, its axis across the road camera's view (the v4 rubble dome sat behind her: she seemed to stand)
  // v3: the log lies 0.38 m behind her seat in the E lens' frame, its axis along screen right (story.ts LOG); she walks
  // round its right-hand end to sit (r2: she walked through it)
  { const [lx, , lz] = LOG.c, ly = gY(lx, lz) + LOG.r - 0.02, yw = LOG.yaw, hl = LOG.len / 2;
    b.add(new THREE.CylinderGeometry(LOG.r - 0.01, LOG.r + 0.01, LOG.len, 14).rotateZ(Math.PI / 2), barkM(), at(lx, ly, lz, yw));
    for (const s2 of [-1, 1]) b.add(new THREE.CircleGeometry(LOG.r - 0.01, 14), lam("logEnd", () => ({ map: planksHD() })), at(lx + s2 * hl * Math.cos(yw), ly, lz - s2 * hl * Math.sin(yw), yw + s2 * Math.PI / 2)); }
  for (let i = 0; i < 36; i++) {
    const x = U(r, -32, -6.5), z = U(r, 37, 76);
    if (Math.hypot(x - PEEK_TREE[0], z - PEEK_TREE[2]) < 2.6 || Math.hypot(x - TREE[0], z - TREE[2]) < 3.5 || Math.hypot(x + 4.3, z - 51.5) < 3.6) continue;
    const kind = r() < 0.35 ? "round" : r() < 0.5 ? "oak" : "oak"; refTree(b, kind, x, terrainY(x, z), z, U(r, 5.5, 8.5), i * 53 + 11);
  }
  refTree(b, "oak", PEEK_TREE[0], gY(PEEK_TREE[0], PEEK_TREE[2]), PEEK_TREE[2], 6.2, 777, 0.3); // the guard peeks round this trunk
  for (let i = 0; i < 16; i++) { const x = U(r, -30, -8), z = U(r, 38, 74); refTree(b, "bush", x, terrainY(x, z), z, U(r, 0.8, 1.4), i * 7 + 5); }
  for (let i = 0; i < 26; i++) { const z = U(r, 80, 160), s = r() < 0.5 ? -1 : 1, x = pathX(z) + s * U(r, 3.2, 3.6); refTree(b, r() < 0.5 ? "oak" : "round", x, gY(x, z), z, U(r, 4.5, 6.5), i * 19 + 2); }
  { // 3D grass tufts + flowers (ref 07 / ref 02): the road verges, the wood, round the story trees
    // v6: kept off the road edge (walkers' feet show) and off the staged spots (the sit log, the sack, the guard's tree)
    const CLEAR: [number, number, number][] = [[SEAT[0], SEAT[2], 1.5], [LOG.c[0], LOG.c[2], 1.3], [SACK_T[0], SACK_T[2], 1.2], [PEEK_TREE[0], PEEK_TREE[2], 2.4], [TREE[0], TREE[2], 1.4], [WIG_DROP[0], WIG_DROP[2], 0.9], [WIG_ROUND[0], WIG_ROUND[2], 0.9], [G_E[0], G_E[2], 0.9], [G_X1[0], G_X1[2], 0.9], [G_HIDE[0], G_HIDE[2], 1.0]]; // v3: the staged spots + paths
    const off = (x: number, z: number) => Math.abs(x - pathX(z)) > 3.1 && RAV(x, z) < 0.1 && CLEAR.every(([cx, cz, rr2]) => Math.hypot(x - cx, z - cz) > rr2) && !inTheWay(x - 0.3, x + 0.3, gY(x, z), gY(x, z) + 0.6, z - 0.3, z + 0.3, true);
    groundCover(gb, 3600, 71, -16, 18, 41, 100, gY, off, 0.14);
    groundCover(gb, 1500, 72, -34, -6, 36, 78, terrainY, off, 0.2);
    groundCover(gb, 350, 73, -24, 24, 26, 42, terrainY, (x, z) => Math.abs(x - pathX(z)) > 3.2 && !inTheWay(x - 0.3, x + 0.3, terrainY(x, z), terrainY(x, z) + 0.6, z - 0.3, z + 0.3, true), 0.15);
  }
  void house; // (the random far town is replaced by the planned village street in dressWorld)
  { const cx = VILLAGE[0] + VDIR[0] * 30 - VPERP[0] * 16, cz = VILLAGE[2] + VDIR[1] * 30 - VPERP[1] * 16, ty = gY(cx, cz); // the village church tower, off the street's axis (the castle stays in view up the street)
    b.add(boxGeo(V(cx - 3, ty - 1, cz - 3), V(cx + 3, ty + 20, cz + 3), 3), sand);
    b.add(new THREE.ConeGeometry(4.4, 9, 4).rotateY(Math.PI / 4).translate(cx, ty + 24.5, cz), slate); }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU, d = U(r, 330, 480), w = U(r, 90, 170), hg = U(r, 30, 70) * 1.4; // the references' forested mountains
    b.add(new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, Math.PI / 2).scale(w, hg, w * 0.6), lam("mtnH" + (i % 3), () => ({ color: ["#8a9a8c", "#7f9088", "#95a392"][i % 3] })), at(Math.cos(a) * d, -40, Math.sin(a) * d + 120, a));
  }
  buildBridge(b, kit, root, wall, sand, dressed, gold);
  buildHall(b, nb, root);
  dressWorld(b, kit, root);
  b.build(root); nb.build(root, false); gb.build(root, false, NOINK);
  return {};
};

/** candle flames in the hall's chandeliers (x, y, z): cast.ts draws a small flame + warm halo on each */
export const CANDLES: [number, number, number][] = [];
/** the throne room, built to the user's reference image (2026-11-05: "this is how I want the royal interior, almost
 *  exact"): a tall Gothic nave under a ribbed pointed vault; three tall stained-glass lancets behind the throne (the
 *  middle one tallest) glowing gold; clustered piers with gold capitals and rose-marble panels bearing gold crests;
 *  two crystal chandeliers on the axis; red-and-gold crest banners on gold poles either side of the throne; a gold-framed
 *  red tufted-velvet throne on a white marble dais of four wide steps; a red carpet with gold scrollwork running down
 *  the steps and the aisle over a dark polished marble floor that reflects the windows; golden sun shafts slanting in
 *  from the upper right, sparkles in the air (cast.ts) */
const buildHall = (b: Batch, nb: Batch, root: THREE.Object3D) => {
  CANDLES.length = 0;
  const [X, , Z] = HALL, W2 = 5.0, L0 = -16.5, L1 = 16, SPR = 12.5; // a narrow, tall nave: the piers frame the throne (reference image) // half width, back wall, entrance wall, vault springing
  const gold = lam("throneGold", () => ({ color: "#d8a83e" }));
  const whiteMarble = lam("whiteMarble", () => ({ map: ctex("whiteMarbleTex", 512, 512, (g, r) => { g.fillStyle = "#ece6dc"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(150,140,130,${U(r, 0.15, 0.35)})`; g.lineWidth = U(r, 1, 3); g.beginPath(); let x = U(r, 0, 512), y = 0; g.moveTo(x, y); while (y < 512) { x += U(r, -30, 30); y += U(r, 20, 50); g.lineTo(x, y); } g.stroke(); } }) }));
  const stoneWall = lam("gothicStone", () => ({ map: ctex("gothicStoneTex", 512, 512, (g, r) => { g.fillStyle = "#b9b0a2"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(110,95,80,.4)"; g.lineWidth = 3; for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let x = (y / 64) % 2 ? 0 : 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } } for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,100,80,.08)" : "rgba(255,250,240,.12)"; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 512), U(r, 20, 60), 0, TAU); g.fill(); } }) }));
  // ---- the polished dark marble floor (soft specular) ----
  b.add(boxGeo(V(X - W2 - 3, -0.1, Z + L0), V(X + W2 + 3, FLOOR_H, Z + L1), 0), lam("darkMarble", () => ({ map: rep(ctex("darkMarbleTex", 1024, 1024, (g, r) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = jit(r, (i + j) % 2 ? "#26232a" : "#34303a", 0.08, 4, 0.1); g.fillRect(i * 256, j * 256, 256, 256); }
    for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(200,190,185,${U(r, 0.08, 0.2)})`; g.lineWidth = U(r, 1, 2.5); g.beginPath(); let x = U(r, 0, 1024), y = U(r, 0, 1024); g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += U(r, -60, 60); y += U(r, -60, 60); g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = "rgba(20,15,18,.7)"; g.lineWidth = 4; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); }
  }), 3, 6) })));
  // window reflections on the polished floor (additive streaks below the lancets + chandeliers)
  const reflT = ctex("floorRefl", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,226,170,0)"); gr.addColorStop(0.3, "rgba(255,226,170,0.6)"); gr.addColorStop(1, "rgba(255,226,170,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.3, "rgba(0,0,0,0)"); gx.addColorStop(0.7, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
  const reflM = new THREE.MeshBasicMaterial({ map: reflT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (const [x, w] of [[-3.0, 1.6], [3.0, 1.6], [-W2 + 0.4, 1.0], [W2 - 0.4, 1.0], [-1.95, 0.5], [1.95, 0.5]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 12).rotateX(-Math.PI / 2), reflM); m.position.set(X + x, FLOOR_H + 0.012, Z - 2); m.layers.set(NOINK); m.renderOrder = 3; root.add(m); }
  // ---- the red carpet with gold scrollwork: down the aisle and up every step ----
  const carpetT = ctex("royalCarpet", 256, 1024, (g, r) => {
    g.fillStyle = "#7a1219"; g.fillRect(0, 0, 256, 1024);
    g.fillStyle = "#d9a83e"; g.fillRect(0, 0, 14, 1024); g.fillRect(242, 0, 14, 1024); g.fillStyle = "#7a1c22"; g.fillRect(14, 0, 8, 1024); g.fillRect(234, 0, 8, 1024);
    g.strokeStyle = "#d9a83e"; g.lineWidth = 5; g.lineCap = "round";
    g.strokeStyle = "#c9973a"; g.lineWidth = 3; for (let y = 0; y < 1024; y += 64) for (const s2 of [-1, 1]) { g.beginPath(); g.arc(128 + s2 * 70, y + 32, 22, 0, Math.PI * 1.5); g.stroke(); } // fine background tendrils
    g.strokeStyle = "#d9a83e"; g.lineWidth = 5;
    for (let y = 40; y < 1024; y += 128) { // gold scrolls: a central fleuron + curling tendrils either side
      g.beginPath(); g.moveTo(128, y - 30); g.lineTo(128, y + 60); g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, y + 10); g.bezierCurveTo(128 + s * 40, y - 30, 128 + s * 90, y + 10, 128 + s * 60, y + 50); g.bezierCurveTo(128 + s * 40, y + 70, 128 + s * 30, y + 40, 128 + s * 46, y + 34); g.stroke();
        g.beginPath(); g.arc(128 + s * 88, y + 80, 14, 0, TAU); g.stroke(); }
      g.fillStyle = "#e9be5a"; g.beginPath(); g.ellipse(128, y + 10, 10, 18, 0, 0, TAU); g.fill();
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(60,10,15,.12)" : "rgba(255,180,170,.08)"; g.fillRect(U(r, 22, 234), U(r, 0, 1024), 3, 3); }
  });
  const carpet = lam("royalCarpet", () => ({ map: rep(carpetT, 1, 6) })), carpetStep = lam("royalCarpetStep", () => ({ map: carpetT }));
  b.add(boxGeo(V(X - 1.6, FLOOR_H, Z - 9.0), V(X + 1.6, FLOOR_H + 0.012, Z + L1 - 0.5)), carpet);
  // ---- the white marble dais: four wide steps with chamfered front corners, the platform at DAIS_Y ----
  const steps = 4, rise = (DAIS_Y - FLOOR_H) / steps, tread = 0.55;
  for (let k = 0; k < steps; k++) {
    const z0 = Z - 9.0 - k * tread, y1 = FLOOR_H + (k + 1) * rise, hw = 4.2 - k * 0.38;
    const sh = new THREE.Shape(); sh.moveTo(-hw, z0 - 8); sh.lineTo(hw, z0 - 8); sh.lineTo(hw, z0 - 0.7); sh.lineTo(hw - 0.7, z0); sh.lineTo(-hw + 0.7, z0); sh.lineTo(-hw, z0 - 0.7); sh.closePath();
    const ex = new THREE.ExtrudeGeometry(sh, { depth: y1 - FLOOR_H + 0.02, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0);
    // (Shape y maps to world -z after the rotation, so flip: build in -z directly)
    b.add(ex, whiteMarble, at(X, 0, 0));
    b.add(boxGeo(V(X - 1.6, y1, z0 - tread), V(X + 1.6, y1 + 0.012, z0 + 0.01)), carpetStep); // carpet on the tread
    b.add(boxGeo(V(X - 1.6, y1 - rise, z0 - 0.002), V(X + 1.6, y1, z0 + 0.012)), carpetStep); // and on the riser
  }
  b.add(boxGeo(V(X - 1.6, DAIS_Y, Z + L0), V(X + 1.6, DAIS_Y + 0.012, Z - 9.0 - steps * tread)), carpet);
  // ---- the throne: a gold-framed back of red tufted velvet with a carved crest, a velvet seat, gold arms and legs ----
  const tz = KING_DAIS[2] - 2.6, ty = DAIS_Y;
  const tuft = lam("tuftVelvet", () => ({ map: ctex("tuftTex", 256, 512, (g) => { g.fillStyle = "#9a1e2a"; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 560; y += 64) for (let x = (y / 64) % 2 ? 0 : 32; x < 290; x += 64) { const gr = g.createRadialGradient(x, y, 2, x, y, 40); gr.addColorStop(0, "rgba(40,0,8,.55)"); gr.addColorStop(0.25, "rgba(255,120,120,.22)"); gr.addColorStop(1, "rgba(60,0,10,.25)"); g.fillStyle = gr; g.fillRect(x - 40, y - 40, 80, 80); g.fillStyle = "#d8a83e"; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } }) }));
  { const sh = new THREE.Shape(); sh.moveTo(-0.62, 0); sh.lineTo(0.62, 0); sh.lineTo(0.62, 1.75); sh.quadraticCurveTo(0.62, 2.25, 0, 2.38); sh.quadraticCurveTo(-0.62, 2.25, -0.62, 1.75); sh.closePath();
    b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.05, bevelSegments: 2 }), gold, at(X, ty + 0.4, tz - 0.34)); // the gold frame, arched top
    const inner = new THREE.Shape(); inner.moveTo(-0.48, 0); inner.lineTo(0.48, 0); inner.lineTo(0.48, 1.62); inner.quadraticCurveTo(0.48, 2.02, 0, 2.12); inner.quadraticCurveTo(-0.48, 2.02, -0.48, 1.62); inner.closePath();
    const ig = new THREE.ShapeGeometry(inner); const uv = ig.attributes.uv as THREE.BufferAttribute, pp = ig.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + 0.5), pp.getY(i) / 2.1);
    b.add(ig, tuft, at(X, ty + 0.52, tz - 0.1)); } // the tufted red velvet
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 10).translate(0, 1.3, 0), gold, at(X + s * 0.72, ty, tz - 0.26)); b.add(new THREE.SphereGeometry(0.11, 12, 10), gold, at(X + s * 0.72, ty + 2.7, tz - 0.26)); b.add(new THREE.ConeGeometry(0.06, 0.24, 10).translate(0, 2.92, 0), gold, at(X + s * 0.72, ty, tz - 0.26)); }
  for (let k = -2; k <= 2; k++) b.add(new THREE.SphereGeometry(0.1 - Math.abs(k) * 0.015, 10, 8), gold, at(X + k * 0.2, ty + 2.82 + (2 - Math.abs(k)) * 0.08, tz - 0.28)); // carved crest
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 16).rotateX(Math.PI / 2), gold, at(X, ty + 3.1, tz - 0.26));
  b.add(boxGeo(V(X - 0.66, ty + 0.4, tz - 0.12), V(X + 0.66, ty + 0.55, tz + 0.62)), gold); // seat frame
  b.add(boxGeo(V(X - 0.56, ty + 0.55, tz - 0.1), V(X + 0.56, ty + 0.7, tz + 0.58)), tuft); // seat cushion
  for (const s of [-1, 1]) { b.add(boxGeo(V(X + s * 0.68 - 0.08, ty + 0.55, tz - 0.12), V(X + s * 0.68 + 0.08, ty + 1.0, tz + 0.62)), gold); b.add(boxGeo(V(X + s * 0.68 - 0.08, ty + 1.0, tz - 0.05), V(X + s * 0.68 + 0.08, ty + 1.08, tz + 0.6)), tuft);
    for (const k of [-1, 1]) b.add(new THREE.CylinderGeometry(0.05, 0.08, 0.42, 8).translate(0, 0.21, 0), gold, at(X + s * 0.6, ty, tz + (k > 0 ? 0.55 : -0.05))); }
  // ---- the crest banners on gold poles either side of the throne ----
  const crestBanner = crestBannerM();
  for (const s of [-1, 1]) {
    const bx = X + s * 2.25, bz = tz + 0.6;
    b.add(new THREE.CylinderGeometry(0.06, 0.07, 6.6, 10).translate(0, 3.3, 0), gold, at(bx, DAIS_Y, bz));
    b.add(new THREE.SphereGeometry(0.14, 12, 10), gold, at(bx, DAIS_Y + 6.75, bz)); b.add(new THREE.ConeGeometry(0.07, 0.4, 8).translate(0, 7.05, 0), gold, at(bx, DAIS_Y, bz));
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 8).rotateZ(Math.PI / 2), gold, at(bx, DAIS_Y + 6.35, bz + 0.05));
    const bg = new THREE.PlaneGeometry(1.75, 4.4, 10, 1); const pp = bg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) pp.setZ(i, 0.05 * Math.sin(pp.getX(i) * 7)); bg.computeVertexNormals();
    b.add(bg, crestBanner, at(bx, DAIS_Y + 4.1, bz + 0.08));
  }
  // ---- walls: the back wall with three tall stained-glass lancets, the side walls with dark arcades and clerestory lancets ----
  b.add(boxGeo(V(X - W2 - 3, 0, Z + L0 - 1), V(X + W2 + 3, SPR + 10, Z + L0), 2), stoneWall);
  b.add(boxGeo(V(X - W2 - 3, 0, Z + L1), V(X + W2 + 3, SPR + 10, Z + L1 + 1), 2), stoneWall);
  for (const s of [-1, 1]) b.add(boxGeo(V(X + s * (W2 + 2.6) - 0.5, 0, Z + L0), V(X + s * (W2 + 2.6) + 0.5, SPR + 2, Z + L1), 2), stoneWall);
  const glassT = (key: string, tall: number) => ctex(key, 256, Math.round(256 * tall), (g, r) => {
    const H = Math.round(256 * tall), cx = 128, ar = 224; // pointed (lancet) top: two arcs of radius 256 centred on the opposite jambs
    g.save(); g.beginPath(); g.moveTo(0, H); g.lineTo(0, ar); g.arc(256, ar, 256, Math.PI, (Math.PI * 4) / 3); g.arc(0, ar, 256, (Math.PI * 5) / 3, 0); g.lineTo(256, H); g.closePath(); g.clip();
    g.fillStyle = "#e0a850"; g.fillRect(0, 0, 256, H);
    g.save(); g.translate(128, 0); g.rotate(Math.PI / 4); for (let i = -H; i < H; i += 26) for (let j = -H; j < H; j += 26) { g.fillStyle = jit(r, ["#f0c870", "#e6a84c", "#f6d890", "#d99a46", "#f2c060"][Math.floor(r() * 5)], 0.08, 5, 0.12); g.fillRect(i + 1.5, j + 1.5, 23, 23); } g.restore(); // amber quarries
    for (let y = ar * 1.3; y < H - 60; y += 150) for (const mx of [64, 192]) { g.fillStyle = ["#3f6ac0", "#b8323a", "#4f8a5a"][Math.floor(y / 150) % 3]; g.beginPath(); g.arc(mx, y, 34, 0, TAU); g.fill(); g.strokeStyle = "#e9be5a"; g.lineWidth = 6; g.stroke(); g.fillStyle = "#f6e2a8"; g.beginPath(); g.arc(mx, y, 12, 0, TAU); g.fill(); } // medallions
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,240,200,.3)"); gr.addColorStop(1, "rgba(255,230,180,.05)"); g.fillStyle = gr; g.fillRect(0, 0, 256, H); // sun through the glass
    g.strokeStyle = "rgba(90,60,40,.55)"; g.lineWidth = 2; g.save(); g.translate(128, 0); g.rotate(Math.PI / 4); for (let i = -H; i < H; i += 26) { g.beginPath(); g.moveTo(i, -H); g.lineTo(i, H); g.moveTo(-H, i); g.lineTo(H, i); g.stroke(); } g.restore(); // the leading
    g.lineWidth = 10; g.strokeStyle = "#d6cbb8"; g.beginPath(); g.moveTo(cx, ar * 0.9); g.lineTo(cx, H); g.stroke(); // the central mullion
    g.beginPath(); g.arc(cx, ar * 0.62, 60, 0, TAU); g.stroke(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; g.beginPath(); g.arc(cx + Math.cos(a) * 32, ar * 0.62 + Math.sin(a) * 32, 26, 0, TAU); g.lineWidth = 5; g.stroke(); } // rose tracery
    g.restore();
  });
  const glassM = (key: string, tall: number) => { const m = new THREE.MeshBasicMaterial({ map: glassT(key, tall), transparent: true, alphaTest: 0.5, fog: false }); m.color.setRGB(1.08, 0.98, 0.84); return m; }; // just past the bloom threshold: a glow, not a haze over the room // > 1: blooms like light
  const lancet = (x: number, y: number, z: number, w: number, h: number, yaw: number, key: string) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM(key, h / w)); m.position.set(x, y + h / 2, z); m.rotation.y = yaw; root.add(m);
    b.add(boxGeo(V(-w / 2 - 0.35, 0, -0.25), V(-w / 2, h, 0.15)), stoneWall, at(x, y, z, yaw)); b.add(boxGeo(V(w / 2, 0, -0.25), V(w / 2 + 0.35, h, 0.15)), stoneWall, at(x, y, z, yaw)); // splayed jambs
    b.add(boxGeo(V(-w / 2 - 0.4, -0.3, -0.3), V(w / 2 + 0.4, 0, 0.3)), gold, at(x, y, z, yaw)); // sill
  };
  lancet(X, 3.4, Z + L0 + 0.02, 2.4, 12.0, 0, "lancetC"); lancet(X - 3.0, 4.6, Z + L0 + 0.02, 1.7, 9.0, 0, "lancetS"); lancet(X + 3.0, 4.6, Z + L0 + 0.02, 1.7, 9.0, 0, "lancetS");
  // the entrance wall (the user's image 1): tall gold-scrolled double doors under a pointed arch, a glowing rose window
  // above them, a stained-glass lancet either side, candle sconces on the piers nearest the doors
  { const ez = Z + L1 - 0.03;
    b.add(new THREE.PlaneGeometry(3.6, 6.4), lam("hallEntryDoor", () => ({ map: goldDoorTex("hallEntryDoorTex"), transparent: true, alphaTest: 0.5 })), at(X, FLOOR_H + 3.2, ez, Math.PI));
    b.add(boxGeo(V(-2.2, 0, -0.3), V(2.2, 0.25, 0.05)), whiteMarble, at(X, FLOOR_H, ez + 0.02, Math.PI));
    const rose = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), (() => { const m = new THREE.MeshBasicMaterial({ map: roseTex("roseInTex", true), transparent: true, alphaTest: 0.5, fog: false }); m.color.setRGB(1.08, 0.98, 0.84); return m; })());
    rose.position.set(X, 11.6, ez - 0.01); rose.rotation.y = Math.PI; root.add(rose);
    b.add(new THREE.TorusGeometry(2.62, 0.18, 8, 40), gold, at(X, 11.6, ez - 0.05));
    lancet(X - 3.3, 4.2, ez, 1.4, 7.6, Math.PI, "lancetS"); lancet(X + 3.3, 4.2, ez, 1.4, 7.6, Math.PI, "lancetS");
    for (const sx of [-1, 1]) for (const z of [L1 - 2.9, L1 - 8.3]) sconce(b, X + sx * (W2 - 0.4) - sx * 1.05, 3.6, Z + z, -sx * Math.PI / 2); }
  // ---- clustered piers with gold capitals and rose-marble panels bearing gold crests, arcades between them ----
  const roseMarble = lam("roseMarblePanel", () => ({ map: ctex("roseMarbleTex", 256, 512, (g, r) => {
    g.fillStyle = "#cfc6b8"; g.fillRect(0, 0, 256, 512); // the pier's pale stone
    g.fillStyle = "#c98a86"; g.fillRect(36, 40, 184, 430); for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(250,235,230,${U(r, 0.3, 0.6)})`; g.lineWidth = U(r, 1, 3); g.beginPath(); let x = U(r, 36, 220), y = 40; g.moveTo(x, y); while (y < 470) { x = Math.min(220, Math.max(36, x + U(r, -24, 24))); y += U(r, 20, 40); g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = "#d8a83e"; g.lineWidth = 10; g.strokeRect(36, 40, 184, 430); g.lineWidth = 3; g.strokeRect(50, 54, 156, 402);
    g.fillStyle = "#d8a83e"; g.beginPath(); g.moveTo(98, 150); g.lineTo(158, 150); g.lineTo(158, 210); g.quadraticCurveTo(158, 250, 128, 262); g.quadraticCurveTo(98, 250, 98, 210); g.closePath(); g.fill(); // gold crest
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 30, 160); g.bezierCurveTo(128 + s * 70, 130, 128 + s * 80, 200, 128 + s * 50, 230); g.lineWidth = 6; g.strokeStyle = "#d8a83e"; g.stroke(); }
    g.fillRect(104, 124, 48, 16); for (const x of [108, 128, 148]) { g.beginPath(); g.moveTo(x - 6, 124); g.lineTo(x, 108); g.lineTo(x + 6, 124); g.fill(); }
  }) }));
  const capT = lam("goldCapital", () => ({ color: "#d8a83e" }));
  for (const s of [-1, 1]) for (let z = L0 + 2.6; z <= L1 - 2; z += 5.4) {
    const px = X + s * (W2 - 0.4), pz = Z + z;
    b.add(boxGeo(V(px - 0.75, 0, pz - 0.75), V(px + 0.75, 7.6, pz + 0.75), 0), roseMarble); // the pier with its panels
    for (const [ox, oz] of [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]] as const) b.add(new THREE.CylinderGeometry(0.2, 0.2, SPR, 12).translate(0, SPR / 2, 0), stoneWall, at(px + ox, 0, pz + oz)); // clustered shafts
    b.add(boxGeo(V(px - 0.95, 7.6, pz - 0.95), V(px + 0.95, 8.4, pz + 0.95)), capT); // gold capital
    b.add(boxGeo(V(px - 1.05, 8.4, pz - 1.05), V(px + 1.05, 8.6, pz + 1.05)), capT);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; b.add(new THREE.SphereGeometry(0.16, 8, 6).scale(1, 1.6, 0.6), capT, at(px + Math.cos(a) * 0.9, 7.8, pz + Math.sin(a) * 0.9, -a)); } // leaf crockets
    b.add(boxGeo(V(px - 0.9, 0, pz - 0.9), V(px + 0.9, 0.55, pz + 0.9)), whiteMarble); // base
    b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12).translate(0, SPR + 0.2, 0), capT, at(px, 0, pz)); // the vault shaft's capital
  }
  // the side arcades: dark pointed openings into the aisles between the piers + a clerestory lancet above each
  const arcadeDark = lam("arcadeDark", () => ({ map: ctex("arcadeDarkTex", 256, 512, (g) => { g.fillStyle = "#d6cbb8"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#3a2c2a"; g.beginPath(); g.moveTo(24, 512); g.lineTo(24, 200); g.arc(232, 200, 208, Math.PI, (Math.PI * 4) / 3); g.arc(24, 200, 208, (Math.PI * 5) / 3, 0); g.lineTo(232, 512); g.closePath(); g.fill(); g.strokeStyle = "#b9ab94"; g.lineWidth = 12; g.stroke(); }) }));
  for (const s of [-1, 1]) for (let z = L0 + 5.3; z <= L1 - 2; z += 5.4) {
    b.add(new THREE.PlaneGeometry(4.0, 8.0), arcadeDark, at(X + s * (W2 + 2.05), 4.0, Z + z, -s * Math.PI / 2));
    lancet(X + s * (W2 + 2.05), 9.0, Z + z, 1.6, 4.4, -s * Math.PI / 2, "lancetClere");
  }
  // ---- the ribbed pointed vault: two arcs from the springing line meeting at a ridge, ribs at every pier ----
  const R = 10.5, A = W2 + 2.1, cxOff = R - A; // each half is an arc of radius R centred across the nave
  const vault = new THREE.BufferGeometry(), vp: number[] = [], vuv: number[] = [], vi: number[] = [], N = 16, M = 10;
  const thA = Math.acos(-cxOff / R), apex = R * Math.sin(thA); // the angle where each half's arc reaches the ridge
  for (const s of [-1, 1]) {
    const base = vp.length / 3;
    for (let i = 0; i <= N; i++) { const u = i / N, th = Math.PI - u * (Math.PI - thA), lx = cxOff + R * Math.cos(th), ly = R * Math.sin(th);
      for (let j = 0; j <= M; j++) { const z = Z + L0 + ((L1 - L0) * j) / M; vp.push(X + s * -lx, SPR + ly, z); vuv.push(u * 3, j * 2); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, c = a + M + 1; vi.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  vault.setAttribute("position", new THREE.Float32BufferAttribute(vp, 3)); vault.setAttribute("uv", new THREE.Float32BufferAttribute(vuv, 2)); vault.setIndex(vi); vault.computeVertexNormals();
  b.add(vault, lam("vaultPlaster", () => ({ map: ctex("vaultTex", 256, 256, (g, r) => { g.fillStyle = "#e2d6c2"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 30; i++) { g.fillStyle = r() < 0.5 ? "rgba(160,140,110,.12)" : "rgba(255,250,240,.2)"; g.beginPath(); g.arc(U(r, 0, 256), U(r, 0, 256), U(r, 10, 40), 0, TAU); g.fill(); } }), side: THREE.DoubleSide })));
  const ribM = lam("vaultRib", () => ({ color: "#c9b48e" }));
  for (let z = L0 + 2.6; z <= L1 - 2; z += 5.4) for (const s of [-1, 1]) { // transverse ribs
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20, th = Math.PI - u * (Math.PI - thA); pts.push(V(X + s * -(cxOff + R * Math.cos(th)), SPR + R * Math.sin(th) - 0.15, Z + z)); }
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.2, 6), ribM);
  }
  { const pts = [V(X, SPR + apex - 0.2, Z + L0), V(X, SPR + apex - 0.2, Z + L1)]; b.add(new THREE.TubeGeometry(new THREE.LineCurve3(pts[0], pts[1]), 4, 0.22, 6), ribM); } // ridge rib
  // ---- two crystal chandeliers on the nave's axis: gold rings of candles, strands of crystal drops, a chain ----
  const crystal = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.1, 0.85), fog: false }); // bright: they bloom
  const chandelier = (cz: number, cy: number, s: number) => {
    nb.add(new THREE.CylinderGeometry(0.03, 0.03, 30, 6).translate(0, 15, 0), gold, at(X, cy + 1.2 * s, Z + cz)); // chain
    const rings = [[1.0, 0], [0.7, 0.45]] as const;
    for (const [rr, dy] of rings) {
      nb.add(new THREE.TorusGeometry(rr * s, 0.04 * s, 6, 28).rotateX(Math.PI / 2), gold, at(X, cy + dy * s, Z + cz));
      const n = Math.round(rr * 12);
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU, x = X + Math.cos(a) * rr * s, z = Z + cz + Math.sin(a) * rr * s;
        nb.add(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.22 * s, 6).translate(0, 0.11 * s, 0), whiteMarble, at(x, cy + dy * s, z)); CANDLES.push([x, cy + (dy + 0.27) * s, z]);
        for (let j = 1; j <= 3; j++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 * s * (j === 3 ? 1.6 : 1)), crystal); m.position.set(X + Math.cos(a + 0.2) * rr * s, cy + (dy - 0.12 * j) * s, Z + cz + Math.sin(a + 0.2) * rr * s); m.layers.set(NOINK); root.add(m); } }
    }
    for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; for (let j = 0; j < 12; j++) { const u = j / 11, m = new THREE.Mesh(new THREE.SphereGeometry(0.034 * s, 6, 4), crystal); const rr = (1.0 - 0.92 * u ** 0.8) * s; m.position.set(X + Math.cos(a) * rr, cy - (0.1 + 1.5 * u) * s, Z + cz + Math.sin(a) * rr); m.layers.set(NOINK); root.add(m); } } // strands cascading into a cone
    for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 6, 4), crystal); m.position.set(X + Math.cos(a) * 1.0 * s, cy + (0.5 + j * 0.16) * s, Z + cz + Math.sin(a) * 1.0 * s); m.layers.set(NOINK); root.add(m); } } // swags above the candles
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 * s), crystal); m.position.set(X, cy - 1.75 * s, Z + cz); m.layers.set(NOINK); root.add(m);
  };
  chandelier(1.5, 11.2, 1.5); chandelier(-12.2, 10.2, 1.05);
  // ---- golden sun shafts slanting in from the upper right windows across the dais and the carpet ----
  const shaftT = ctex("sunShaft", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,228,170,0.42)"); gr.addColorStop(0.7, "rgba(255,218,155,0.14)"); gr.addColorStop(1, "rgba(255,215,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.35, "rgba(0,0,0,0)"); gx.addColorStop(0.65, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
  const shaftM = new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  for (const [z0, w] of [[-13.4, 1.6], [-9.6, 2.4], [-5.2, 2.0], [-0.8, 2.6], [4.0, 1.8]] as const) {
    const top = V(X + W2 + 2.0, 15.0, Z + z0), foot = V(X - 1.8, FLOOR_H, Z + z0 + 3.5), len = top.distanceTo(foot);
    for (const k of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).translate(0, -len / 2, 0), shaftM); m.position.copy(top); m.lookAt(foot); m.rotateX(-Math.PI / 2); m.rotateY(k * Math.PI / 2); m.layers.set(NOINK); m.renderOrder = 4; root.add(m); }
  }
  const poolM = new THREE.MeshBasicMaterial({ map: ctex("beamPool", 128, 128, () => {}), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (const [z0] of [[-12.0], [-6.6], [-1.2], [4.2]] as const) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6).rotateX(-Math.PI / 2), poolM); p.position.set(X - 1.2, FLOOR_H + 0.02, Z + z0 + 3.4); p.layers.set(NOINK); p.renderOrder = 3; root.add(p); }
};

// ================= set dressing v3 (user: "the buildings and the world still feel empty without any kind of elements
// and props"; "the last scene was supposed to be women at their village") =================
/** pennants on the tower tops (world.ts ripples them every frame) */
export const PENNANTS: THREE.Mesh[] = [];
/** a 12th-c. village cottage (Weinsberg below the castle): wattle-and-daub walls in an oak frame, a plank door, a small
 *  shuttered window, a steep straw-thatched roof with a thick ridge (no glazed modern windows) */
const daubTex = (k: number) => ctex("daub" + k, 512, 512, (g, r) => {
  g.fillStyle = ["#efe2c4", "#e8d6b0", "#f2e6cc", "#e2cfa8"][k % 4]; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? "rgba(170,140,100,.12)" : "rgba(255,250,235,.2)"; g.beginPath(); g.ellipse(U(r, 0, 512), U(r, 0, 512), U(r, 20, 70), U(r, 10, 40), U(r, 0, 3), 0, TAU); g.fill(); }
  const tb = (x0: number, y0: number, x1: number, y1: number, w: number) => { g.strokeStyle = "#5a3a26"; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = "rgba(255,220,180,.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 3, y0 + 3); g.lineTo(x1 + 3, y1 + 3); g.stroke(); };
  tb(0, 8, 512, 8, 18); tb(0, 256, 512, 256, 16); tb(0, 504, 512, 504, 18);
  for (const x of [8, 256, 504]) tb(x, 0, x, 512, 18);
  tb(20, 250, 240, 20, 14); tb(272, 20, 492, 250, 14); if (k % 2) { tb(20, 492, 240, 270, 14); tb(272, 270, 492, 492, 14); }
});
const thatchTex = () => ctex("thatchHD", 512, 512, (g, r) => {
  g.fillStyle = "#b8924a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 22) { g.fillStyle = "rgba(110,80,36,.35)"; g.fillRect(0, y + 16, 512, 6); }
  for (let i = 0; i < 2600; i++) { const x = U(r, 0, 512), y = U(r, 0, 512); g.strokeStyle = r() < 0.5 ? "rgba(235,200,120,.6)" : "rgba(120,88,40,.45)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -2, 2), y + U(r, 8, 16)); g.stroke(); }
});
const cottageDoor = () => ctex("cottageDoor", 128, 256, (g) => {
  g.fillStyle = "#5a3a26"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#8a5a3a"; g.fillRect(10, 10, 108, 246);
  g.strokeStyle = "rgba(50,30,20,.6)"; g.lineWidth = 3; for (let x = 10; x < 118; x += 22) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = "#2e2a30"; g.fillRect(10, 60, 108, 8); g.fillRect(10, 190, 108, 8); g.beginPath(); g.arc(98, 130, 6, 0, TAU); g.fill();
});
const shutterWin = () => ctex("shutterWin", 192, 128, (g) => {
  g.fillStyle = "#5a3a26"; g.fillRect(0, 0, 192, 128); g.fillStyle = "#2a2232"; g.fillRect(56, 18, 80, 92);
  g.fillStyle = "#4f7a5a"; g.fillRect(4, 14, 48, 100); g.fillRect(140, 14, 48, 100);
  g.strokeStyle = "rgba(30,40,30,.5)"; g.lineWidth = 2; for (let y = 24; y < 110; y += 14) { g.beginPath(); g.moveTo(8, y); g.lineTo(48, y); g.moveTo(144, y); g.lineTo(184, y); g.stroke(); }
  g.fillStyle = "#c9506a"; for (let x = 60; x < 136; x += 14) { g.beginPath(); g.arc(x, 112, 7, 0, TAU); g.fill(); } // a flower box
});
const cottage = (b: Batch, x: number, y: number, z: number, yaw: number, w: number, d: number, h: number, k: number) => {
  const M = (px: number, py: number, pz: number, ry = 0) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z).multiply(new THREE.Matrix4().compose(V(px, py, pz), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(1, 1, 1)));
  b.add(boxGeo(V(-w / 2, -0.6, -d / 2), V(w / 2, h, d / 2), h), lam("daub" + (k % 4), () => ({ map: daubTex(k % 4) })), M(0, 0, 0));
  b.add(boxGeo(V(-w / 2 - 0.08, -0.6, -d / 2 - 0.08), V(w / 2 + 0.08, 0.5, d / 2 + 0.08), 2), lam("rubble", () => ({ map: rubble() })), M(0, 0, 0)); // stone footing
  const rh = d * 0.75, sl = Math.hypot(d / 2 + 0.7, rh), ang = Math.atan2(rh, d / 2 + 0.7), th = lam("thatch", () => ({ map: thatchTex(), side: THREE.DoubleSide }));
  for (const s of [-1, 1]) {
    const pl = new THREE.BoxGeometry(w + 1.2, 0.35, sl);
    b.add(pl, th, M(0, h + rh / 2 - 0.15, s * (d / 4 + 0.18)).multiply(new THREE.Matrix4().makeRotationX(s * ang)));
  }
  b.add(new THREE.CylinderGeometry(0.32, 0.32, w + 1.3, 10).rotateZ(Math.PI / 2), th, M(0, h + rh + 0.05, 0)); // the ridge
  for (const s of [-1, 1]) { const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute([s * w / 2, h, -d / 2, s * w / 2, h, d / 2, s * w / 2, h + rh, 0], 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.7], 2)); tg.computeVertexNormals(); b.add(tg, lam("daub" + (k % 4) + "g", () => ({ map: daubTex(k % 4), side: THREE.DoubleSide })), M(0, 0, 0)); }
  b.add(new THREE.PlaneGeometry(1.0, 2.0), lam("cottageDoor", () => ({ map: cottageDoor() })), M(-w / 4, 1.0, d / 2 + 0.02));
  b.add(new THREE.PlaneGeometry(1.5, 1.0), lam("shutterWin", () => ({ map: shutterWin() })), M(w / 4, 1.7, d / 2 + 0.02));
  if (k % 3 === 0) b.add(new THREE.PlaneGeometry(1.5, 1.0), lam("shutterWin", () => ({ map: shutterWin() })), M(-w / 4, 3.4, d / 2 + 0.02));
};
const crate = (b: Batch, x: number, y: number, z: number, s: number, yaw: number) => {
  if (nearLens(x, z, 1.3, y + 2.5)) return;
  const m = at(x, y, z, yaw);
  b.add(boxGeo(V(-s / 2, 0, -s / 2), V(s / 2, s, s / 2), s), lam("crate", () => ({ map: ctex("crateTex", 256, 256, (g) => { g.fillStyle = "#b07a4a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#6b4228"; g.lineWidth = 18; g.strokeRect(9, 9, 238, 238); g.beginPath(); g.moveTo(14, 14); g.lineTo(242, 242); g.stroke(); g.strokeStyle = "rgba(60,35,20,.4)"; g.lineWidth = 3; for (let y = 60; y < 256; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } }) })), m);
};
const tent = (b: Batch, x: number, z: number, r: number, col: string) => {
  const stripes = lam("tent" + col, () => ({ map: ctex("tentTex" + col, 512, 128, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? col : "#f2ead8"; g.fillRect(i * 32, 0, 32, 128); } g.fillStyle = "rgba(60,30,30,.25)"; g.fillRect(0, 118, 512, 10); }), side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(r, r, 1.7, 24, 1, true).translate(0, 0.85, 0), stripes, at(x, FLOOR_C, z));
  b.add(new THREE.ConeGeometry(r + 0.25, 2.2, 24, 1, true).translate(0, 1.7 + 1.1, 0), stripes, at(x, FLOOR_C, z));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6).translate(0, 3.7, 0), lam("oakHD", () => ({ map: planksHD() })), at(x, FLOOR_C, z));
  b.add(new THREE.PlaneGeometry(0.9, 1.5), lam("tentDoor", () => ({ color: "#3a2a2e", side: THREE.DoubleSide })), at(x + r + 0.01, FLOOR_C + 0.75, z, Math.PI / 2));
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4, 12, 1).translate(0.7, 0, 0), new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }));
  pen.position.set(x, FLOOR_C + 4.25, z); PENNANTS.push(pen);
};
const haybale = (b: Batch, x: number, y: number, z: number, yaw: number) =>
  b.add(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 18).rotateZ(Math.PI / 2), lam("hay", () => ({ map: ctex("hayTex", 256, 128, (g, r) => { g.fillStyle = "#d9b25a"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 700; i++) { g.strokeStyle = r() < 0.5 ? "rgba(255,230,150,.6)" : "rgba(140,100,40,.45)"; g.lineWidth = 1.4; const x0 = U(r, 0, 256), y0 = U(r, 0, 128); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + U(r, -10, 10), y0 + U(r, -3, 3)); g.stroke(); } }) })), at(x, y + 0.55, z, yaw));
const ladder = (b: Batch, x: number, y: number, z: number, yaw: number, h: number) => {
  const wood = lam("oakHD", () => ({ map: planksHD() })), lean = 0.28;
  for (const s of [-0.28, 0.28]) b.add(boxGeo(V(-0.04, 0, -0.04), V(0.04, h, 0.04)), wood, at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(s, 0, 0)).multiply(new THREE.Matrix4().makeRotationX(-lean)));
  for (let k = 0.4; k < h; k += 0.4) b.add(boxGeo(V(-0.3, -0.025, -0.025), V(0.3, 0.025, 0.025)), wood, at(x, y, z, yaw).multiply(new THREE.Matrix4().makeRotationX(-lean)).multiply(new THREE.Matrix4().makeTranslation(0, k, 0)));
};
const sconce = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  b.add(boxGeo(V(-0.06, -0.3, -0.06), V(0.06, 0.05, 0.25)), lam("iron", () => ({ color: "#4a4652" })), at(x, y, z, yaw));
  b.add(new THREE.CylinderGeometry(0.07, 0.05, 0.5, 8).translate(0, 0.25, 0), lam("oakHD", () => ({ map: planksHD() })), at(x, y, z, yaw).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.25)));
  const p = V(0, 0.5, 0.25).applyMatrix4(at(x, y, z, yaw)); BRAZIERS.push([p.x, p.y - 0.35, p.z]);
};
/** everything the world was missing: supplies, tents, hay, ladders, ivy, torches, pennants, the hall's feast tables,
 *  the roadside shrine + cart + grape baskets, and the village street of cottages that leads the eye to the castle */
/** v3 the night stores (G, user: "on the sides there are like gears, items, gold, or other props, so it looks like the king
 *  is offering them anything to take"): piles of gold, open chests, armour stands, gears, rolled rugs, candlesticks along
 *  both sides of the marble path; built into their own group that world.ts shows at night only */
export const NIGHT_SETS: THREE.Object3D[] = [];
/** r5 the treasure's twinkle spots (x, y, z, radius): cast.ts sparkles them */
export const GLINTS: [number, number, number, number][] = [];
const buildStores = (root: THREE.Object3D) => {
  GLINTS.length = 0; FIRES.length = 0;
  // r5 (user on r4: "there is no pile of gold or other rich things", "by gears I meant armour"): mounds of coins higher
  // than a knee, chests overflowing with gold and gems, goblets, full suits of armour with helms and crested shields,
  // rugs, tall candlesticks. Gold carries a little warm emissive so it still reads gold in the violet night.
  const b = new Batch(), g = new THREE.Group(), r = rng(1140);
  const coinTex = ctex("coinHeapTex", 512, 512, (gg, rr) => { gg.fillStyle = "#c08a10"; gg.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { const x = U(rr, 0, 512), y = U(rr, 0, 512), rad = U(rr, 7, 15), e = U(rr, 0.35, 1);
      gg.fillStyle = rr() < 0.5 ? "#ffd84a" : "#f0b020"; gg.beginPath(); gg.ellipse(x, y, rad, rad * e, U(rr, 0, 3), 0, TAU); gg.fill();
      gg.strokeStyle = "rgba(90,52,10,.95)"; gg.lineWidth = 3; gg.stroke(); gg.fillStyle = "rgba(255,244,200,.55)"; gg.beginPath(); gg.ellipse(x - rad * 0.3, y - rad * 0.3 * e, rad * 0.3, rad * 0.18 * e, 0, 0, TAU); gg.fill(); } });
  coinTex.wrapS = coinTex.wrapT = THREE.RepeatWrapping;
  coinTex.repeat.set(2.2, 2.2);
  // the heap core stays as the shadowed coins deep inside: darker, little glow (r5: "the gold looks like dust")
  const heapM = lam("hoardHeap", () => ({ map: coinTex, color: "#d8a448", emissive: "#b07a18", emissiveIntensity: 0.42 }));
  // r6 (user: "make the gold elements look like coins, detailed ones"): a struck coin face (beaded rim, crown, rays),
  // thousands of real 3D coins laid over the heaps, standing stacks, spills; the fires light them (FIRES + point lights)
  const coinFace = ctex("coinFaceTex", 256, 256, (gg) => {
    gg.fillStyle = "#9a6408"; gg.fillRect(0, 0, 256, 256);
    const gr = gg.createRadialGradient(100, 96, 8, 128, 128, 128); gr.addColorStop(0, "#ffe468"); gr.addColorStop(0.55, "#f5b818"); gr.addColorStop(1, "#c07a08");
    gg.fillStyle = gr; gg.beginPath(); gg.arc(128, 128, 126, 0, TAU); gg.fill();
    gg.strokeStyle = "#7a4a06"; gg.lineWidth = 9; gg.beginPath(); gg.arc(128, 128, 120, 0, TAU); gg.stroke();
    gg.strokeStyle = "#fff2b8"; gg.lineWidth = 3; gg.beginPath(); gg.arc(128, 128, 112, 0, TAU); gg.stroke();
    gg.fillStyle = "#a0680c"; for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; gg.beginPath(); gg.arc(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100, 4.5, 0, TAU); gg.fill(); }
    gg.strokeStyle = "rgba(150,96,14,.8)"; gg.lineWidth = 2; for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; gg.beginPath(); gg.moveTo(128 + Math.cos(a) * 60, 128 + Math.sin(a) * 60); gg.lineTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); gg.stroke(); }
    const crown = (dx: number, dy: number, col: string) => { gg.fillStyle = col; gg.beginPath(); gg.moveTo(84 + dx, 156 + dy); gg.lineTo(78 + dx, 98 + dy); gg.lineTo(104 + dx, 126 + dy); gg.lineTo(128 + dx, 86 + dy); gg.lineTo(152 + dx, 126 + dy); gg.lineTo(178 + dx, 98 + dy); gg.lineTo(172 + dx, 156 + dy); gg.closePath(); gg.fill(); };
    crown(2, 3, "#8a5408"); crown(-2, -2, "#fff0b0"); crown(0, 0, "#e0a828");
    gg.fillStyle = "#8a5408"; gg.fillRect(84, 160, 88, 9); gg.fillStyle = "#fff0b0"; gg.fillRect(84, 158, 88, 3);
    for (const [x, y] of [[78, 94], [128, 82], [178, 94]]) { gg.fillStyle = "#c0302e"; gg.beginPath(); gg.arc(x, y, 7, 0, TAU); gg.fill(); gg.fillStyle = "#ffd0c0"; gg.beginPath(); gg.arc(x - 2, y - 2, 2.5, 0, TAU); gg.fill(); }
  });
  const coinM = lam("coinFace", () => ({ map: coinFace, emissive: "#e09a10", emissiveIntensity: 0.85 }));
  const COIN = new THREE.CylinderGeometry(0.055, 0.055, 0.013, 16);
  const UP = V(0, 1, 0), qq = new THREE.Quaternion(), qt = new THREE.Quaternion(), ee = new THREE.Euler();
  /** a coin lying on a surface with normal n (tilted up to `tilt` rad, spun at random) */
  const coinAt = (p: THREE.Vector3, n: THREE.Vector3, tilt = 0.45) => {
    qq.setFromUnitVectors(UP, n); qt.setFromEuler(ee.set(U(r, -tilt, tilt), U(r, 0, TAU), U(r, -tilt, tilt))); qq.multiply(qt);
    b.add(COIN, coinM, new THREE.Matrix4().compose(p, qq, V(1, 1, 1)));
  };
  /** cover heapGeo(s) (placed by matrix m) with n coins; yMin keeps them above a chest rim */
  const cover = (m: THREE.Matrix4, s: number, n: number, yMin = 0.04) => {
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < n; i++) {
      const y = U(r, yMin, 1), ph = U(r, 0, TAU), q = Math.sqrt(1 - y * y), x = q * Math.cos(ph), z = q * Math.sin(ph), k = 1 + 0.09 * Math.sin(x * 9 + s * 3) * Math.cos(z * 7);
      const p = V(x * k, y * (0.9 + 0.12 * Math.sin(x * 5 + z * 4 + s)), z * k).applyMatrix4(m), nn = V(x, y, z).applyMatrix3(nm).normalize();
      coinAt(p.addScaledVector(nn, 0.008), nn);
    }
  };
  const stack = (x: number, z: number, h: number) => { for (let i = 0; i < h; i++) b.add(COIN, coinM, new THREE.Matrix4().compose(V(x + U(r, -0.006, 0.006), FLOOR_C + 0.0075 + i * 0.0135, z + U(r, -0.006, 0.006)), qq.setFromAxisAngle(UP, U(r, 0, TAU)), V(1, 1, 1))); };
  const gold = lam("hoardGold", () => ({ color: "#ffcf5a", emissive: "#c9a030", emissiveIntensity: 0.5 })), wood = lam("oakHD", () => ({ map: planksHD() }));
  const steel = lam("armourSteel", () => ({ color: "#c3cad6", emissive: "#2a2c3a", emissiveIntensity: 0.4 })), dark = lam("armourDark", () => ({ color: "#3a3440" }));
  const gem = ["#e0303e", "#2f6be0", "#2fae5a", "#b04ad8"].map((c) => lam("gem" + c, () => ({ color: c, emissive: c, emissiveIntensity: 0.35 })));
  const heapGeo = (s: number) => { const gq = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), p = gq.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.09 * Math.sin(v.x * 9 + s * 3) * Math.cos(v.z * 7); p.setXYZ(i, v.x * k, v.y * (0.9 + 0.12 * Math.sin(v.x * 5 + v.z * 4 + s)), v.z * k); }
    gq.computeVertexNormals(); return gq; };
  const coinsAround = (x: number, z: number, rad: number, n: number) => { for (let k = 0; k < n; k++) { const a = U(r, 0, TAU), d = rad * U(r, 0.85, 1.5);
    coinAt(V(x + Math.cos(a) * d, FLOOR_C + 0.008 + U(r, 0, 0.012), z + Math.sin(a) * d), UP, 0.25); } };
  const goblet = (x: number, y: number, z: number, s = 1) => b.add(new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.1, 0.02], [0.025, 0.05], [0.02, 0.14], [0.05, 0.17], [0.1, 0.24], [0.11, 0.3], [0.1, 0.31]].map(([u, w]) => new THREE.Vector2(u * s, w * s)), 16), gold, at(x, y, z));
  const gems = (x: number, y: number, z: number, rad: number, n: number) => { for (let k = 0; k < n; k++) { const a = U(r, 0, TAU), d = rad * U(r, 0.2, 0.8); b.add(new THREE.OctahedronGeometry(0.055, 0).scale(1, 1.3, 1), gem[k % 4], at(x + Math.cos(a) * d, y + U(r, -0.02, 0.06), z + Math.sin(a) * d, U(r, 0, 3))); } };
  const heap = (x: number, z: number, s: number) => { const w = 0.95 * s, h = 0.75 * s, hm = atS(x, FLOOR_C - 0.02, z, w, h, w * 0.85); b.add(heapGeo(s), heapM, hm);
    cover(hm, s, Math.round(560 * w * w)); for (let k = 0; k < 4; k++) { const a = k * 1.7 + s * 2, d = w * U(r, 1.08, 1.3); stack(x + Math.cos(a) * d, z + Math.sin(a) * d * 0.85, 4 + Math.floor(U(r, 0, 10))); }
    GLINTS.push([x, FLOOR_C + h * 0.8, z, w]); coinsAround(x, z, w * 0.75, 9); // r6 Opus: loose floor coins read as leaves in the wides goblet(x + w * 0.25, FLOOR_C + h * 0.78, z + w * 0.1, 1.1); gems(x, FLOOR_C + h * 0.85, z, w * 0.5, 5);
    b.add(new THREE.SphereGeometry(0.09, 12, 8), gold, at(x - w * 0.35, FLOOR_C + h * 0.72, z - w * 0.2)); };
  const chest = (x: number, z: number, yaw: number) => { const m = (px: number, py: number, pz: number) => at(x, FLOOR_C, z, yaw).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
    b.add(boxGeo(V(-0.5, 0, -0.3), V(0.5, 0.55, 0.3), 1), wood, m(0, 0, 0)); for (const sx of [-0.34, 0.34]) b.add(boxGeo(V(sx - 0.045, 0, -0.31), V(sx + 0.045, 0.56, 0.31)), gold, m(0, 0, 0));
    b.add(boxGeo(V(-0.5, 0, 0), V(0.5, 0.07, 0.6)), wood, m(0, 0.55, -0.3).multiply(new THREE.Matrix4().makeRotationX(-1.95))); // the lid thrown back
    const cm = m(0, 0.5, 0).multiply(new THREE.Matrix4().makeScale(0.48, 0.28, 0.28)); b.add(heapGeo(2), heapM, cm); cover(cm, 2, 150, 0.15); // gold heaped above the rim
    for (let k = 0; k < 16; k++) b.add(COIN, coinM, m(U(r, -0.4, 0.4), U(r, 0.05, 0.5), 0.32 + U(r, 0, 0.1)).multiply(new THREE.Matrix4().makeRotationX(1.3 + U(r, -0.3, 0.3)))); // spilling over the front
    const p = V(0, 0.68, 0).applyMatrix4(at(x, FLOOR_C, z, yaw)); GLINTS.push([p.x, p.y, p.z, 0.45]); gems(p.x, p.y, p.z, 0.4, 4); goblet(p.x - 0.2, p.y - 0.02, p.z, 0.9); coinsAround(x, z, 0.5, 4); };
  const armour = (x: number, z: number, yaw: number, crest: string) => { const m = (px: number, py: number, pz: number) => at(x, FLOOR_C, z, yaw).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
    b.add(boxGeo(V(-0.25, 0, -0.25), V(0.25, 0.06, 0.25)), wood, m(0, 0, 0)); b.add(boxGeo(V(-0.035, 0, -0.035), V(0.035, 1.5, 0.035)), wood, m(0, 0, 0));
    b.add(new THREE.LatheGeometry([[0.0, 0], [0.2, 0], [0.24, 0.12], [0.22, 0.32], [0.26, 0.52], [0.24, 0.62], [0.12, 0.66], [0, 0.66]].map(([u, w]) => new THREE.Vector2(u, w)), 18), steel, m(0, 0.82, 0)); // the breastplate
    b.add(new THREE.CylinderGeometry(0.25, 0.3, 0.26, 18, 1, true), steel, m(0, 0.68, 0)); // the fauld
    for (const sx of [-1, 1]) b.add(new THREE.SphereGeometry(0.13, 14, 8, 0, TAU, 0, Math.PI / 2), steel, m(sx * 0.27, 1.38, 0)); // pauldrons
    b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.26, 16), steel, m(0, 1.66, 0)); b.add(new THREE.SphereGeometry(0.15, 16, 8, 0, TAU, 0, Math.PI / 2), steel, m(0, 1.79, 0)); // a great helm
    b.add(boxGeo(V(-0.12, -0.012, 0.13), V(0.12, 0.012, 0.16)), dark, m(0, 1.69, 0)); b.add(boxGeo(V(-0.012, -0.08, 0.13), V(0.012, 0.03, 0.16)), dark, m(0, 1.66, 0)); // visor slit + breaths
    b.add(new THREE.ConeGeometry(0.05, 0.28, 8).translate(0, 0.14, 0), lam("plume" + crest, () => ({ color: crest })), m(0, 1.92, 0)); // plume
    b.add(boxGeo(V(-0.02, 0, -0.02), V(0.02, 0.7, 0.02)), dark, m(0.3, 0.05, 0.3)); b.add(boxGeo(V(-0.12, 0.62, -0.02), V(0.12, 0.66, 0.02)), gold, m(0.3, 0.05, 0.3)); // a sword planted beside
    const sh = new THREE.Shape(); sh.moveTo(-0.26, 0.3); sh.lineTo(0.26, 0.3); sh.quadraticCurveTo(0.26, -0.2, 0, -0.5); sh.quadraticCurveTo(-0.26, -0.2, -0.26, 0.3);
    const shM = lam("kiteCrest" + crest, () => ({ map: ctex("kiteCrestTex" + crest, 128, 256, (gg) => { gg.fillStyle = crest; gg.fillRect(0, 0, 128, 256); gg.fillStyle = "#e9be4a"; gg.fillRect(54, 0, 20, 256); gg.fillRect(0, 70, 128, 20); }) }));
    const shg = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); { const uv = shg.attributes.uv as THREE.BufferAttribute; const pp = shg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + 0.26) / 0.52, (pp.getY(i) + 0.5) / 0.8); }
    b.add(shg, shM, m(-0.38, 0.52, 0.22).multiply(new THREE.Matrix4().makeRotationX(-0.25))); };
  const rug = (x: number, z: number, col: string, yaw: number, y = 0.16) => b.add(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 12).rotateZ(Math.PI / 2), lam("rug" + col, () => ({ map: ctex("rugTex" + col, 256, 64, (gg) => { gg.fillStyle = col; gg.fillRect(0, 0, 256, 64); gg.fillStyle = "#e9be4a"; for (let i = 0; i < 256; i += 32) gg.fillRect(i, 0, 8, 64); gg.fillStyle = "#f2ead8"; gg.fillRect(0, 26, 256, 6); }) })), at(x, FLOOR_C + y, z, yaw));
  // r6 light sources by the gold (user: "very little light sources ... put some near the gold"; ref 11 lights its night
  // rooms with warm lamp pools against the blue)
  const wax = lam("candleWaxLit", () => ({ color: "#f2ead8", emissive: "#ffcf90", emissiveIntensity: 0.3 })), iron = lam("darkIron", () => ({ color: "#3a3440" }));
  const fireLight = (x: number, y: number, z: number, c: [number, number, number], R: number) => { const l = new THREE.PointLight(new THREE.Color(...c), 1, R); l.position.set(x, y, z); g.add(l); };
  const candle = (x: number, z: number) => { // a three-branched gold candelabra
    b.add(new THREE.CylinderGeometry(0.05, 0.16, 0.12, 14).translate(0, 0.06, 0), gold, at(x, FLOOR_C, z));
    b.add(new THREE.CylinderGeometry(0.025, 0.035, 1.3, 10).translate(0, 0.7, 0), gold, at(x, FLOOR_C, z));
    for (const yy of [0.45, 0.9]) b.add(new THREE.SphereGeometry(0.05, 10, 8), gold, at(x, FLOOR_C + yy, z));
    b.add(new THREE.TorusGeometry(0.2, 0.018, 6, 20, Math.PI).rotateZ(Math.PI), gold, at(x, FLOOR_C + 1.42, z, 0.4));
    const ax = Math.cos(0.4) * 0.2, az = -Math.sin(0.4) * 0.2;
    for (const [dx, dz, top] of [[ax, az, 1.42], [0, 0, 1.36], [-ax, -az, 1.42]] as const) {
      b.add(new THREE.CylinderGeometry(0.055, 0.03, 0.05, 10).translate(0, 0.025, 0), gold, at(x + dx, FLOOR_C + top, z + dz));
      b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8).translate(0, 0.15, 0), wax, at(x + dx, FLOOR_C + top, z + dz));
      FIRES.push([x + dx, FLOOR_C + top + 0.3, z + dz, 0.16]);
    }
    fireLight(x, FLOOR_C + 1.6, z, [0.62, 0.34, 0.14], 3.0);
  };
  const brazier = (x: number, z: number) => { // an iron fire bowl on three legs, burning beside the treasure
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6).translate(0, 0.47, 0), iron, new THREE.Matrix4().compose(V(x + Math.cos(a) * 0.17, FLOOR_C, z + Math.sin(a) * 0.17), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22)), V(1, 1, 1))); }
    b.add(new THREE.CylinderGeometry(0.36, 0.2, 0.26, 16, 1, true).translate(0, 0.98, 0), lam("brazier", () => ({ color: "#3d3842", side: THREE.DoubleSide })), at(x, FLOOR_C, z));
    b.add(new THREE.TorusGeometry(0.36, 0.03, 6, 20).rotateX(Math.PI / 2), gold, at(x, FLOOR_C + 1.11, z));
    b.add(new THREE.SphereGeometry(0.3, 12, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.4, 1), lam("embers", () => ({ color: "#ff8a30", emissive: "#ff6a10", emissiveIntensity: 1.6 })), at(x, FLOOR_C + 1.02, z));
    FIRES.push([x, FLOOR_C + 1.1, z, 0.8]);
    fireLight(x, FLOOR_C + 1.4, z, [1.0, 0.46, 0.15], 3.9);
  };
  // west row (x ~ -2.6) and east row (x ~ 3.4) of the marble path, z -17.5 .. -7.6; heaps nearest the path
  const W = -2.6, E = 3.45;
  heap(W, -16.8, 1.25); armour(W - 0.5, -15.2, Math.PI / 2, "#b8323a"); chest(W + 0.1, -13.9, Math.PI / 2 + 0.2); heap(W + 0.1, -12.3, 1.05); candle(W + 0.75, -11.3);
  armour(W - 0.45, -10.4, Math.PI / 2, "#2f55b0"); heap(W, -9.0, 1.3); rug(W - 0.4, -7.6, "#b8323a", 0.3); rug(W - 0.5, -7.25, "#2f55b0", -0.1, 0.48);
  candle(E - 0.7, -17.0); chest(E, -15.9, -Math.PI / 2 - 0.2); heap(E + 0.1, -14.3, 1.2); armour(E + 0.45, -12.7, -Math.PI / 2, "#2f55b0"); heap(E, -11.2, 1.0);
  chest(E - 0.05, -9.7, -Math.PI / 2 + 0.25); armour(E + 0.5, -8.3, -Math.PI / 2, "#b8323a"); candle(E - 0.75, -8.9);
  for (const [x, z] of [[W + 0.75, -15.6], [E - 0.7, -13.1], [W + 0.7, -10.0], [E - 0.65, -10.4]] as const) goblet(x, FLOOR_C, z, 1.2);
  // r6b: the second west brazier sits behind the 988 lens (at (-2.05, -6.4) its flame filled that frame); the last one lights the gags
  brazier(W + 0.65, -14.6); brazier(W + 0.3, -4.3); brazier(E - 0.65, -15.1); brazier(E - 0.6, -10.45); brazier(6.6, -7.4);
  g.name = "nightStores"; b.build(g); g.visible = false; root.add(g); NIGHT_SETS.push(g); // each World finds its own group by name (world.ts)
};
export const dressWorld = (b: Batch, kit: Kit, root: THREE.Object3D) => {
  NIGHT_SETS.length = 0; buildStores(root);
  PENNANTS.length = 0;
  const r = rng(29), wood = lam("oakHD", () => ({ map: planksHD() })), iron = lam("iron", () => ({ color: "#4a4652" }));
  const sack = (x: number, y: number, z: number, s: number, yaw: number, kind: SackKind = "plain") => { for (const [g, m] of staticSack(kind)) b.add(g, m, atS(x, y, z, 0.42 * s, 0.5 * s, 0.38 * s, yaw)); };
  // courtyard supplies by the storehouses + the gate (clear of the staged people)
  for (const [x, z, s, yaw] of [[13.2, -3.6, 0.9, 0.2], [13.4, -2.6, 0.7, 0.6], [14.3, -3.2, 0.8, 0.1], [13.8, -3.0, 0.6, 0.4], [6.2, 17.6, 0.8, 0.3], [6.8, 18.6, 0.7, 0.9], [-12.6, 12.5, 0.9, 0.5]] as const) crate(b, x, FLOOR_C, z, s, yaw);
  crate(b, 13.6, FLOOR_C + 0.9, -3.4, 0.7, 0.7);
  for (const [x, z, yaw, kind] of [[12.2, -1.6, 0.3, "plain"], [12.8, -0.9, 1.4, "lumpy"], [12.0, -0.4, 2.1, "plain"], [-6.2, 17.6, 0.7, "plain"], [-5.6, 18.4, 1.9, "lumpy"], [-13.2, 13.6, 0.4, "plain"]] as const) sack(x, FLOOR_C, z, 1, yaw, kind);
  for (const [x, z, yaw] of [[14.2, -8.6, 0.2], [15.4, -8.2, 1.4], [14.8, -7.4, 0.8]] as const) haybale(b, x, FLOOR_C, z, yaw);
  haybale(b, 14.7, FLOOR_C + 1.0, -8.1, 0.6);
  tent(b, -15.5, 15.0, 1.9, "#b8323a"); tent(b, -10.8, 17.0, 1.7, "#2f55b0"); tent(b, 10.5, 12.5, 1.8, "#c98a2e");
  // ---- v3 the army camp in the courtyard's west half (user: "a lively military place ... tents etc"): more tents,
  // spear racks, campfires with cauldrons, crates between the grindstone rows ----
  tent(b, -18.6, 12.5, 1.7, "#b8323a"); tent(b, -18.6, -12.5, 1.7, "#2f55b0"); tent(b, -14.5, -16.0, 1.8, "#c98a2e"); tent(b, 16.0, 14.5, 1.6, "#b8323a");
  const rack = (x: number, z: number, yaw: number) => {
    if (nearLens(x, z, 1.6, 3)) return;
    for (const s of [-0.7, 0.7]) b.add(boxGeo(V(s - 0.05, 0, -0.05), V(s + 0.05, 1.5, 0.05)), wood, at(x, FLOOR_C, z, yaw));
    b.add(boxGeo(V(-0.8, 1.3, -0.05), V(0.8, 1.4, 0.05)), wood, at(x, FLOOR_C, z, yaw));
    for (let k = 0; k < 6; k++) { const m = at(x, FLOOR_C, z, yaw).multiply(new THREE.Matrix4().makeTranslation(-0.55 + k * 0.22, 0, 0.18)).multiply(new THREE.Matrix4().makeRotationX(-0.12));
      b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 6).translate(0, 1.15, 0), wood, m); b.add(new THREE.ConeGeometry(0.05, 0.26, 6).translate(0, 2.42, 0), iron, m); }
  };
  rack(-20.8, -9.5, Math.PI / 2); rack(-20.8, 8.0, Math.PI / 2); // r5: off the women-follow + night lens paths rack(-16.0, 9.8, 0); rack(-11.5, -12.6, 0);
  const campfire = (x: number, z: number) => {
    if (nearLens(x, z, 1.6, 3)) return;
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; b.add(new THREE.SphereGeometry(0.13, 8, 6).scale(1, 0.7, 1), lam("hearthStone", () => ({ color: "#8d8494" })), at(x + Math.cos(a) * 0.5, FLOOR_C + 0.06, z + Math.sin(a) * 0.5)); }
    for (const a of [0.3, 1.9, 3.6]) b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 7).rotateZ(Math.PI / 2), barkM(), at(x, FLOOR_C + 0.12, z, a));
    for (const a of [0, 2.1, 4.2]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6).translate(0, 0.8, 0), wood, at(x + Math.cos(a) * 0.55, FLOOR_C, z + Math.sin(a) * 0.55).multiply(new THREE.Matrix4().makeRotationAxis(V(-Math.sin(a), 0, Math.cos(a)), -0.33)));
    b.add(new THREE.SphereGeometry(0.3, 14, 10, 0, TAU, Math.PI / 2.6, Math.PI / 1.6), lam("cauldron", () => ({ color: "#3d3842", side: THREE.DoubleSide })), at(x, FLOOR_C + 0.95, z));
    BRAZIERS.push([x, FLOOR_C + 0.05, z]);
  };
  campfire(-15.6, -3.2); campfire(-15.4, 4.6); campfire(-9.0, 14.4);
  for (const [x, z, s2, yaw] of [[-8.6, -3.0, 0.7, 0.3], [-8.7, 5.1, 0.8, 1.1], [-11.6, 1.0, 0.7, 0.6], [-11.5, 9.0, 0.8, 0.2], [-14.4, -7.0, 0.7, 0.9]] as const) crate(b, x, FLOOR_C, z, s2, yaw);
  ladder(b, -3.5, FLOOR_C, -WALL_IN + 0.7, 0, 7.5); ladder(b, WALL_IN - 0.7, FLOOR_C, 14, -Math.PI / 2, 7.5);
  for (const [x, z] of [[-16, -21.4], [-9, -21.4], [16.5, -21.4], [-21.4, 12], [21.4, -15], [-21.4, -14]] as const) refTree(b, "bush", x, FLOOR_C, z, U(r, 0.9, 1.4), x * 13 + z); // shrubs + ivy clumps at the wall feet
  for (const x of [-2.55, 2.55]) sconce(b, x, 3.4, HALL_Z + 0.62, 0);
  for (const x of [-3.2, 3.2]) sconce(b, x, 3.2, WALL_IN - 1.02, Math.PI);
  // pennants on every tower top
  const O = WALL_IN + 2.6;
  for (const [x, z] of [[-O, -O], [O, -O], [-O, O], [O, O]]) { const pen = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7, 12, 1).translate(1.6, 0, 0), new THREE.MeshLambertMaterial({ color: "#b8323a", side: THREE.DoubleSide })); pen.position.set(x, -4 + 15 + 1.2 + 4.4 * SPIRE_K + 2.0, z); PENNANTS.push(pen); }
  for (const p of PENNANTS) { p.castShadow = true; root.add(p); }
  // the road: a wayside cross under its little roof, a cart of barrels, grape baskets, a haystack, a fence
  const roadSide = (z: number, off: number) => [pathX(z) + off, gY(pathX(z) + off, z), z] as const;
  { const [x, y, z] = roadSide(44.5, 3.4); b.add(boxGeo(V(-0.1, 0, -0.1), V(0.1, 2.4, 0.1)), wood, at(x, y, z)); b.add(boxGeo(V(-0.5, 1.7, -0.08), V(0.5, 1.86, 0.08)), wood, at(x, y, z));
    for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(0.8, 0.5), lam("shingle", () => ({ color: "#6e5640", side: THREE.DoubleSide })), at(x, y + 2.55, z).multiply(new THREE.Matrix4().makeTranslation(0, 0, s * 0.18)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2 + s * 0.9))); }
  { const [x, y, z] = roadSide(86, -3.8); if (!nearLens(x, z, 2.4, y + 3)) prop(b, kit, "cart", x, y, z, 1.6, 0.3); // west verge: clear of the road camera's lane
    const barrel = new THREE.LatheGeometry([[0.26, 0], [0.32, 0.16], [0.34, 0.36], [0.32, 0.56], [0.26, 0.72]].map(([a, c]) => new THREE.Vector2(a, c)), 14);
    for (const dx of [-0.4, 0.4]) b.add(barrel, wood, at(x + dx, y + 0.75, z)); }
  for (const z of [45.5, 54.5]) { const [x, y] = roadSide(z, 2.9); if (nearLens(x, z, 1.4, y + 2)) continue; b.add(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 14, 1, true).translate(0, 0.21, 0), lam("wicker", () => ({ color: "#a8743a", side: THREE.DoubleSide })), at(x, y, z)); b.add(new THREE.SphereGeometry(0.28, 10, 8).scale(1, 0.5, 1), lam("grapes", () => ({ color: "#5a3a6e" })), at(x, y + 0.42, z)); }
  { const [x, y, z] = roadSide(72, 5.5); if (!nearLens(x, z, 2.4, y + 4)) b.add(new THREE.ConeGeometry(1.6, 2.6, 16).translate(0, 1.3, 0), lam("hay", () => ({ color: "#d9b25a" })), at(x, y, z)); }
  // the village of Weinsberg below the hill v5 (user: "the village area looks shit"; ref 07's hillside croft + town): a
  // street of jettied half-timbered houses in 3D (real oak posts, rails and braces, jettied upper floors, framed
  // windows with open shutters and flower boxes, chimneys, thatch or tile roofs with eaves), a rutted red-earth street,
  // and the clutter of a lived-in village between them: cabbage beds, laundry lines, woodpiles, a cauldron fire, barrels,
  // baskets, hay, fences, benches, round trees behind the houses
  void cottage;
  const vX = (t: number, s2: number) => VILLAGE[0] + VDIR[0] * t + VPERP[0] * s2, vZ = (t: number, s2: number) => VILLAGE[2] + VDIR[1] * t + VPERP[1] * s2;
  const PLASTER = ["#f2e4c6", "#ecd3a6", "#f0d8c8", "#e4e2c6", "#f4dcb0"];
  // oak beams: plain Lambert like the bark (the violet two-tone shade turned dark oak purple)
  const oak = new THREE.MeshLambertMaterial({ color: new THREE.Color(0.85, 0.78, 0.7), map: ctex("oakBeamTex", 64, 256, (g, rr) => { g.fillStyle = "#7a4e30"; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 18; i++) { g.strokeStyle = rr() < 0.5 ? "rgba(40,26,18,.5)" : "rgba(150,110,78,.35)"; g.lineWidth = 2; g.beginPath(); const x = rr() * 64; g.moveTo(x, 0); g.lineTo(x + (rr() - 0.5) * 8, 256); g.stroke(); } }) });
  const tileR = lam("villageTile", () => ({ map: roofHD("#b8603e"), side: THREE.DoubleSide }));
  const thatch = lam("thatch", () => ({ map: thatchTex(), side: THREE.DoubleSide }));
  const stoneBase = lam("villageStone", () => ({ map: rubble("villageStoneHD") }));
  const flowerC = ["#d8383a", "#f2c43a", "#f6f2e6", "#c86ad0"];
  const house2 = (cx: number, cz: number, yaw: number, w: number, d: number, k: number) => {
    const y0 = gY(cx, cz), M = (px: number, py: number, pz: number, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, y0, cz).multiply(new THREE.Matrix4().compose(V(px, py, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), V(1, 1, 1)));
    const H1 = 2.7, J = 0.35, H2 = 2.5, plaster = lam("plaster" + (k % 5), () => ({ map: ctex("plasterTex" + (k % 5), 256, 256, (g, rr) => { g.fillStyle = PLASTER[k % 5]; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = rr() < 0.5 ? "rgba(170,140,100,.12)" : "rgba(255,252,240,.2)"; g.beginPath(); g.ellipse(rr() * 256, rr() * 256, 20 + rr() * 40, 10 + rr() * 20, rr() * 3, 0, TAU); g.fill(); } }) }));
    const stoneGround = k % 3 === 0;
    b.add(boxGeo(V(-w / 2, -0.6, -d / 2), V(w / 2, H1, d / 2), 2), stoneGround ? stoneBase : plaster, M(0, 0, 0));
    b.add(boxGeo(V(-w / 2 - J, H1, -d / 2 - J), V(w / 2 + J, H1 + H2, d / 2 + J), 2), plaster, M(0, 0, 0)); // the jettied upper floor
    b.add(boxGeo(V(-w / 2 - 0.06, -0.6, -d / 2 - 0.06), V(w / 2 + 0.06, 0.45, d / 2 + 0.06), 2), stoneBase, M(0, 0, 0)); // footing
    // 3D timber framing on the front + both ends of the upper floor, posts on the ground floor front
    const beam = (x0: number, y0b: number, x1: number, y1b: number, zf: number, ry = 0) => { const L = Math.hypot(x1 - x0, y1b - y0b), a = Math.atan2(y1b - y0b, x1 - x0); b.add(boxGeo(V(-L / 2, -0.09, 0), V(L / 2, 0.09, 0.1)), oak, M(0, 0, 0).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0b + y1b) / 2, zf), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a), V(1, 1, 1)))); };
    const fz = d / 2 + J, W2 = w / 2 + J;
    beam(-W2, H1 + 0.1, W2, H1 + 0.1, fz); beam(-W2, H1 + H2 - 0.1, W2, H1 + H2 - 0.1, fz); beam(-W2, H1 + 1.0, W2, H1 + 1.0, fz);
    for (let x = -W2 + 0.09; x <= W2 - 0.08; x += (2 * W2 - 0.18) / 4) beam(x, H1 + 0.1, x, H1 + H2 - 0.1, fz);
    for (const s2 of [-1, 1]) { beam(s2 * (W2 - 0.1), H1 + 0.15, s2 * (W2 - (2 * W2) / 4 + 0.1), H1 + 0.95, fz); }
    for (const ry of [Math.PI / 2, -Math.PI / 2]) { const ez = W2; beam(-d / 2 - J, H1 + 0.1, d / 2 + J, H1 + 0.1, ez, ry); beam(-d / 2 - J, H1 + H2 - 0.1, d / 2 + J, H1 + H2 - 0.1, ez, ry); beam(-0.05, H1 + 0.1, -0.05, H1 + H2 - 0.1, ez, ry); beam(-d / 2 - J + 0.1, H1 + 0.2, -0.1, H1 + H2 - 0.2, ez, ry); beam(d / 2 + J - 0.1, H1 + 0.2, 0.1, H1 + H2 - 0.2, ez, ry); }
    if (!stoneGround) for (const x of [-w / 2 + 0.09, w / 2 - 0.09, 0.4]) beam(x, 0.45, x, H1, d / 2);
    for (const s2 of [-1, 1]) b.add(boxGeo(V(-0.09, -0.4, -0.09), V(0.09, 0.05, J + 0.05)), oak, M(s2 * (w / 2 - 0.2), H1, d / 2)); // jetty brackets
    // the door (a plank door in an oak frame, a stone step, a lantern), windows with frames, open shutters, flower boxes
    const dx = (k % 2 ? -1 : 1) * w * 0.26;
    b.add(new THREE.PlaneGeometry(0.95, 1.9), lam("cottageDoor", () => ({ map: cottageDoor() })), M(dx, 0.45 + 0.95, d / 2 + 0.03));
    b.add(boxGeo(V(-0.6, 0.45 + 1.9, 0), V(0.6, 0.45 + 2.05, 0.14)), oak, M(dx, 0, d / 2)); for (const s2 of [-1, 1]) b.add(boxGeo(V(-0.07, 0, 0), V(0.07, 1.9, 0.12)), oak, M(dx + s2 * 0.53, 0.45, d / 2));
    b.add(boxGeo(V(-0.7, 0, 0), V(0.7, 0.45, 0.6), 1), stoneBase, M(dx, 0, d / 2));
    const winAt = (x: number, y: number, zf: number) => {
      b.add(new THREE.PlaneGeometry(0.8, 0.9), lam("vWinGlass", () => ({ map: ctex("vWinGlassTex", 128, 128, (g) => { g.fillStyle = "#2c3150"; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,226,170,.25)"; g.fillRect(0, 0, 50, 128); g.strokeStyle = "#6a4630"; g.lineWidth = 10; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke(); }) })), M(x, y + 0.45, zf + 0.02));
      for (const [a0, a1, b0, b1] of [[-0.5, 0.5, -0.06, 0.06], [-0.5, 0.5, 0.84, 0.96], [-0.5, -0.4, 0, 0.9], [0.4, 0.5, 0, 0.9]] as const) b.add(boxGeo(V(a0, b0, 0), V(a1, b1, 0.12)), oak, M(x, y, zf));
      const shut = lam("shutter" + (k % 3), () => ({ color: ["#4f7a5a", "#3f5f8a", "#8a3f3a"][k % 3] }));
      for (const s2 of [-1, 1]) b.add(boxGeo(V(-0.21, 0, 0), V(0.21, 0.9, 0.05)), shut, M(x + s2 * 0.72, y, zf + 0.12, s2 * 0.5));
      b.add(boxGeo(V(-0.48, -0.26, 0), V(0.48, -0.04, 0.26)), oak, M(x, y, zf));
      for (let i = 0; i < 6; i++) b.add(new THREE.SphereGeometry(0.075, 8, 6), lam("vFlower" + (i % 4), () => ({ color: flowerC[i % 4] })), M(x - 0.38 + i * 0.15, y + 0.0, zf + 0.13));
    };
    winAt(-dx * 0.95, 1.05, d / 2); for (const x of [-w * 0.27, w * 0.27]) winAt(x, H1 + 0.75, d / 2 + J);
    // the roof (ridge along local x), eaves past the jetty, gable boards, a stone chimney with a pot
    const rh = (d + 2 * J) * 0.62, sl = Math.hypot(d / 2 + J + 0.55, rh), ang = Math.atan2(rh, d / 2 + J + 0.55), roofM = k % 2 ? tileR : thatch, top = H1 + H2;
    for (const s2 of [-1, 1]) b.add(new THREE.BoxGeometry(w + 2 * J + 0.8, k % 2 ? 0.12 : 0.32, sl), roofM, M(0, top + rh / 2 - 0.1, s2 * ((d / 2 + J + 0.55) / 2 - 0.2)).multiply(new THREE.Matrix4().makeRotationX(s2 * ang)));
    if (k % 2 === 0) b.add(new THREE.CylinderGeometry(0.3, 0.3, w + 2 * J + 0.9, 10).rotateZ(Math.PI / 2), thatch, M(0, top + rh + 0.02, 0));
    else b.add(new THREE.CylinderGeometry(0.1, 0.1, w + 2 * J + 0.85, 8).rotateZ(Math.PI / 2), lam("ridgeTile", () => ({ color: "#9a4a32" })), M(0, top + rh - 0.02, 0));
    for (const s2 of [-1, 1]) { const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute([s2 * W2, top, -d / 2 - J, s2 * W2, top, d / 2 + J, s2 * W2, top + rh, 0], 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.7], 2)); tg.computeVertexNormals(); b.add(tg, lam("plasterG" + (k % 5), () => ({ map: ctex("plasterTex" + (k % 5), 256, 256, () => {}), side: THREE.DoubleSide })), M(0, 0, 0));
      beam(-d / 2 - J, top + 0.05, 0, top + rh - 0.1, s2 * (W2 + 0.01), s2 * Math.PI / 2); beam(d / 2 + J, top + 0.05, 0, top + rh - 0.1, s2 * (W2 + 0.01), s2 * Math.PI / 2); }
    const chx = (k % 2 ? 1 : -1) * w * 0.3;
    b.add(boxGeo(V(-0.4, top - 0.5, -0.4), V(0.4, top + rh + 1.0, 0.4), 1), stoneBase, M(chx, 0, -0.4));
    b.add(boxGeo(V(-0.48, top + rh + 1.0, -0.48), V(0.48, top + rh + 1.14, 0.48)), stoneBase, M(chx, 0, -0.4));
    b.add(new THREE.CylinderGeometry(0.13, 0.15, 0.4, 10).translate(0, 0.2, 0), tileR, M(chx, top + rh + 1.14, -0.4));
  };
  const cab = lam("cabbage", () => ({ map: ctex("cabbageTex", 128, 128, (g, rr) => { g.fillStyle = "#6aa04a"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 60; i++) { g.strokeStyle = rr() < 0.5 ? "#4f8a3c" : "#a9d07a"; g.lineWidth = 3; g.beginPath(); g.arc(rr() * 128, rr() * 128, 8 + rr() * 14, 0, 2.4); g.stroke(); } }) }));
  const yard = (t: number, s2: number, k: number) => { // the clutter between two houses (street side, ~4-6 m off the axis)
    const pt = (dt: number, ds: number): [number, number, number] => { const x = vX(t + dt, s2 * ds), z = vZ(t + dt, s2 * ds); return [x, gY(x, z), z]; };
    const yawS = Math.atan2(VDIR[0], VDIR[1]);
    if (k % 3 === 0) { const [x, y, z] = pt(0, 4.5); b.add(boxGeo(V(-1.1, 0, -0.5), V(1.1, 0.3, 0.5), 1), wood, at(x, y, z, yawS)); for (let i = 0; i < 8; i++) b.add(new THREE.SphereGeometry(0.2, 10, 8).scale(1, 0.8, 1), cab, at(x + VDIR[0] * (-0.8 + (i % 4) * 0.53) + VPERP[0] * (i < 4 ? -0.25 : 0.25), y + 0.4, z + VDIR[1] * (-0.8 + (i % 4) * 0.53) + VPERP[1] * (i < 4 ? -0.25 : 0.25))); }
    if (k % 3 === 1) { const [x, y, z] = pt(0, 4.5); for (const dt of [-1.6, 1.6]) { const [px, py, pz] = pt(dt, 4.5); b.add(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 6).translate(0, 1.05, 0), wood, at(px, py, pz)); }
      b.add(new THREE.CylinderGeometry(0.012, 0.012, 3.2, 4).rotateZ(Math.PI / 2), lam("rope", () => ({ color: "#d9c49a" })), at(x, y + 2.0, z, yawS + Math.PI / 2));
      for (let i = 0; i < 4; i++) { const [cx2, , cz2] = pt(-1.1 + i * 0.72, 4.5); b.add(new THREE.PlaneGeometry(0.5, 0.62 + (i % 2) * 0.2), lam("laundry" + (i % 4), () => ({ color: ["#f4f0e6", "#7a9ccf", "#d9a85a", "#c9606a"][i % 4], side: THREE.DoubleSide })), at(cx2, y + 1.68 - (i % 2) * 0.1, cz2, yawS + Math.PI / 2)); } }
    if (k % 3 === 2) { const [x, y, z] = pt(0.5, 4.6); for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 8).rotateX(Math.PI / 2), lam("logEnd", () => ({ map: planksHD() })), at(x + VDIR[0] * (i - 2.5 + j * 0.5) * 0.27, y + 0.13 + j * 0.23, z + VDIR[1] * (i - 2.5 + j * 0.5) * 0.27, yawS + Math.PI / 2)); }
    if (k % 4 === 1) { const [x, y, z] = pt(-2.6, 4.6); const barrel = new THREE.LatheGeometry([[0.26, 0], [0.32, 0.16], [0.34, 0.36], [0.32, 0.56], [0.26, 0.72]].map(([a, c]) => new THREE.Vector2(a, c)), 14); b.add(barrel, wood, at(x, y, z)); b.add(barrel, wood, at(x + VDIR[0] * 0.7, y, z + VDIR[1] * 0.7)); }
    if (k % 4 === 3) { const [x, y, z] = pt(2.4, 4.4); b.add(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 14, 1, true).translate(0, 0.21, 0), lam("wicker", () => ({ color: "#a8743a", side: THREE.DoubleSide })), at(x, y, z)); b.add(new THREE.SphereGeometry(0.28, 10, 8).scale(1, 0.45, 1), lam("apples", () => ({ color: "#c9403a" })), at(x, y + 0.42, z)); b.add(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 16).rotateZ(Math.PI / 2), lam("hay", () => ({ color: "#d9b25a" })), at(x + VDIR[0] * 1.3, y + 0.55, z + VDIR[1] * 1.3, yawS)); }
  };
  for (let t = -26; t <= 44; t += 8.5) for (const s of [-1, 1]) {
    const cx = vX(t, s * 8.0), cz = vZ(t, s * 8.0), yaw = Math.atan2(-s * VPERP[0], -s * VPERP[1]), k = Math.round(t * 3 + s * 7 + 50);
    if (!inTheWay(cx - 5, cx + 5, gY(cx, cz), gY(cx, cz) + 8, cz - 5, cz + 5, true)) house2(cx, cz, yaw, U(r, 5.6, 6.6), U(r, 5.0, 5.8), k);
    yard(t + 4.25, s, k);
    const fx = vX(t + 4.25, s * 3.7), fz = vZ(t + 4.25, s * 3.7); // a wattle fence segment between the houses
    for (let q2 = -2; q2 <= 2; q2++) { const px = fx + VDIR[0] * q2 * 0.9, pz = fz + VDIR[1] * q2 * 0.9; b.add(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 6).translate(0, 0.5, 0), wood, at(px, gY(px, pz), pz)); }
    b.add(boxGeo(V(-1.9, 0.35, -0.04), V(1.9, 0.75, 0.04)), lam("wattle", () => ({ map: ctex("wattleTex", 256, 64, (g) => { g.fillStyle = "#8a6a46"; g.fillRect(0, 0, 256, 64); g.strokeStyle = "#5a4028"; g.lineWidth = 6; for (let y = 6; y < 64; y += 12) { g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + ((x / 16) % 2 ? 3 : -3)); g.stroke(); } }) })), at(fx, gY(fx, fz), fz, Math.atan2(VDIR[0], VDIR[1]) + Math.PI / 2));
    refTree(b, "bush", vX(t + 2.2, s * 4.4), gY(vX(t + 2.2, s * 4.4), vZ(t + 2.2, s * 4.4)), vZ(t + 2.2, s * 4.4), 0.9, t * 7 + s);
    refTree(b, t % 17 < 8 ? "round" : "oak", vX(t + 4.2, s * 15), gY(vX(t + 4.2, s * 15), vZ(t + 4.2, s * 15)), vZ(t + 4.2, s * 15), U(r, 5.5, 7.5), t * 13 + s * 3); // trees behind the houses
  }
  { const [x, y, z] = [vX(9, -4.6), gY(vX(9, -4.6), vZ(9, -4.6)), vZ(9, -4.6)]; // a cauldron on a tripod over a fire (ref 07)
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 5).translate(0, 0.85, 0), wood, at(x + Math.cos(a) * 0.45, y, z + Math.sin(a) * 0.45).multiply(new THREE.Matrix4().makeRotationAxis(V(-Math.sin(a), 0, Math.cos(a)), -0.26))); }
    b.add(new THREE.SphereGeometry(0.32, 12, 8, 0, TAU, Math.PI / 2.6, Math.PI / 1.6), lam("darkIron", () => ({ color: "#3a3440" })), at(x, y + 0.72, z));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; b.add(new THREE.SphereGeometry(0.11, 8, 6).scale(1, 0.7, 1), lam("rockHD", () => ({ map: rubble("rockHD") })), at(x + Math.cos(a) * 0.42, y + 0.04, z + Math.sin(a) * 0.42)); }
    BRAZIERS.push([x, y + 0.12, z]); }
  { const pos: number[] = [], uvs: number[] = [], idx: number[] = []; let n = 0; // the rutted red-earth street (ref 07's path)
    for (let t = -40; t < 60; t += 1) { for (const s of [-1, 1]) { const x = vX(t, s * 3.4), z = vZ(t, s * 3.4); pos.push(x, gY(x, z) + 0.03, z); } uvs.push(0, t / 4, 1, t / 4); if (n) idx.push(2 * n - 2, 2 * n, 2 * n - 1, 2 * n - 1, 2 * n, 2 * n + 1); n++; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); rg.setIndex(idx); rg.computeVertexNormals();
    b.add(rg, lam("villageStreet", () => ({ side: THREE.DoubleSide, map: ctex("villageStreetTex", 512, 1024, (g, rr) => {
      g.fillStyle = "#a8714c"; g.fillRect(0, 0, 512, 1024);
      for (let i = 0; i < 900; i++) { g.fillStyle = rr() < 0.5 ? "rgba(120,74,50,.25)" : "rgba(214,170,130,.25)"; g.beginPath(); g.ellipse(rr() * 512, rr() * 1024, 6 + rr() * 22, 3 + rr() * 10, 0, 0, TAU); g.fill(); }
      for (const x of [150, 362]) { g.fillStyle = "rgba(96,58,40,.35)"; g.fillRect(x - 24, 0, 48, 1024); g.fillStyle = "rgba(230,190,150,.2)"; g.fillRect(x - 30, 0, 6, 1024); }
      for (let i = 0; i < 160; i++) { const x = rr() * 512, y = rr() * 1024, sz = 4 + rr() * 8; g.fillStyle = jit(rr, "#c9b79a", 0.15, 5, 0.2); g.beginPath(); g.ellipse(x, y, sz, sz * 0.75, rr() * 3, 0, TAU); g.fill(); g.strokeStyle = "rgba(70,50,40,.45)"; g.lineWidth = 1.5; g.stroke(); }
      const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "rgba(90,138,67,1)"); gr.addColorStop(0.08, "rgba(90,138,67,0)"); gr.addColorStop(0.92, "rgba(90,138,67,0)"); gr.addColorStop(1, "rgba(90,138,67,1)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
    }) }))); }
  { const wx = VILLAGE[0] + VPERP[0] * 4.6 + VDIR[0] * 6, wz = VILLAGE[2] + VPERP[1] * 4.6 + VDIR[1] * 6, wy = gY(wx, wz); // the village well
    b.add(new THREE.CylinderGeometry(0.9, 0.95, 0.85, 18, 1, true), lam("rubble", () => ({ map: rubble() })), at(wx, wy + 0.42, wz));
    for (const s of [-1, 1]) b.add(boxGeo(V(-0.07, 0, -0.07), V(0.07, 2.2, 0.07)), wood, at(wx + s * 0.85, wy, wz));
    b.add(boxGeo(V(-1.1, 2.1, -0.07), V(1.1, 2.24, 0.07)), wood, at(wx, wy, wz)); }
  { const vg = new Batch(); // grass tufts + flowers round the village (NOINK, like the road verges)
    const ts = (x: number, z: number) => [(x - VILLAGE[0]) * VDIR[0] + (z - VILLAGE[2]) * VDIR[1], (x - VILLAGE[0]) * VPERP[0] + (z - VILLAGE[2]) * VPERP[1]];
    const keep = (x: number, z: number) => { const [t, s2] = ts(x, z), as = Math.abs(s2); return t > -40 && t < 62 && as > 3.6 && as < 26 && !(as > 4.9 && as < 11.4 && t > -30 && t < 48) && !inTheWay(x - 0.3, x + 0.3, gY(x, z), gY(x, z) + 0.6, z - 0.3, z + 0.3, true); };
    groundCover(vg, 2400, 81, VILLAGE[0] - 45, VILLAGE[0] + 60, VILLAGE[2] - 75, VILLAGE[2] + 45, gY, keep, 0.28);
    vg.build(root, false, NOINK); }
  void iron;
};
