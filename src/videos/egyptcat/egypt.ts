// The Egypt short's sets, built once: desert plain, the fortress of Pelusium (wall, bastions, crenels, the painted gate
// pylon with flagstaffs and doors), the city roofs behind it, the Persian camp, palms, the temple court of Bastet
// (x = +300) and the night street (x = -300). Painted HD textures here, two-tone materials via lam() (shade.ts).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, inTheWay, bannerProp, Kit, prop, GLOW_MATS, addVeg } from "./build";
import { ctex, rep, rng, stoneHD, planksHD } from "./paint";
import { WALL_Z, WALL_H, GATE_W, TEMPLE, STREET } from "./story";

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();

// ---------------- painted textures ----------------
/** wind-rippled sand: soft dune shading, long ripple strokes, speckle; 1024 px = 8 m */
export const sandHD = (key = "sandHD", base = "#e8c690", dark = "rgba(176,128,72,", light = "rgba(255,240,205,") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) {
    const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = U(r, 120, 320), gl = r() < 0.5;
    for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, (gl ? light : dark) + (gl ? 0.16 : 0.1) + ")"); gr.addColorStop(1, (gl ? light : dark) + "0)");
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  for (let i = 0; i < 150; i++) { // ripples: long gentle wavy strokes, a lit crest over a shaded trough
    const y = U(r, 0, 1024), x = U(r, -200, 1024), len = U(r, 120, 380), amp = U(r, 3, 8), ph = U(r, 0, TAU);
    for (const [col, dy, lw] of [[dark + "0.22)", 3, 3], [light + "0.35)", 0, 2]] as const) {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath();
      for (let k = 0; k <= 24; k++) { const xx = x + (len * k) / 24, yy = y + dy + amp * Math.sin(ph + k * 0.5); if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
      g.stroke();
    }
  }
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.6 ? dark + "0.35)" : light + "0.5)"; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), U(r, 0.8, 2.2), 0, TAU); g.fill(); }
  for (let i = 0; i < 18; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), s = U(r, 4, 9); g.fillStyle = "#b9966a"; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = "rgba(255,245,220,.5)"; g.beginPath(); g.ellipse(x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.25, 0, 0, TAU); g.fill(); }
});
const SAND_STONE = ["#ecd2a0", "#e3c690", "#f0dab0", "#dcbf88"];
const sandWall = () => stoneHD("sandwallHD", SAND_STONE, "#b89a62");
/** ochre mud plaster with patches of exposed brick and lime-wash streaks; key per house tint */
const mudHD = (tint: string) => ctex("mudHD" + tint, 1024, 1024, (g, r) => {
  g.fillStyle = tint; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = U(r, 40, 160), gl = r() < 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, gl ? "rgba(255,248,230,.14)" : "rgba(120,80,40,.1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 6; i++) { // exposed mud bricks where the plaster fell off
    const x0 = U(r, 40, 880), y0 = U(r, 40, 900), w = U(r, 80, 150), h = U(r, 50, 100);
    g.fillStyle = "rgba(120,80,45,.25)"; g.beginPath(); g.ellipse(x0 + w / 2, y0 + h / 2, w / 2 + 8, h / 2 + 8, 0, 0, TAU); g.fill();
    for (let yy = y0; yy < y0 + h; yy += 22) for (let xx = x0 + ((yy / 22) % 2) * 22; xx < x0 + w; xx += 44) { g.fillStyle = "#a9733f"; g.fillRect(xx, yy, 40, 19); }
  }
  for (let i = 0; i < 1200; i++) { g.fillStyle = r() < 0.5 ? "rgba(110,75,40,.25)" : "rgba(255,245,220,.3)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 2, 2); }
});
/** glyph-like painted marks (our own simple shapes, not real inscriptions) */
const glyph = (g: G, r: () => number, x: number, y: number, s: number, col: string) => {
  g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * 0.14; g.lineCap = "round";
  const k = Math.floor(r() * 7);
  g.beginPath();
  if (k === 0) { g.ellipse(x, y - s * 0.25, s * 0.2, s * 0.25, 0, 0, TAU); g.moveTo(x, y); g.lineTo(x, y + s * 0.5); g.moveTo(x - s * 0.3, y + 0.05 * s); g.lineTo(x + s * 0.3, y + 0.05 * s); g.stroke(); } // looped cross
  else if (k === 1) { g.ellipse(x, y, s * 0.4, s * 0.2, 0, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.1, 0, TAU); g.fill(); } // eye
  else if (k === 2) { g.ellipse(x, y, s * 0.3, s * 0.18, -0.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + s * 0.2, y - s * 0.1); g.lineTo(x + s * 0.45, y - s * 0.3); g.stroke(); } // bird
  else if (k === 3) { for (let i = 0; i < 4; i++) g.lineTo(x - s * 0.4 + i * s * 0.27, y + (i % 2 ? -1 : 1) * s * 0.12); g.stroke(); } // water
  else if (k === 4) { g.rect(x - s * 0.25, y - s * 0.4, s * 0.5, s * 0.8); g.stroke(); } // cartouche stroke
  else if (k === 5) { g.arc(x, y + s * 0.1, s * 0.3, Math.PI, 0); g.fill(); } // bread
  else { g.moveTo(x, y - s * 0.45); g.lineTo(x, y + s * 0.45); g.moveTo(x - s * 0.2, y - s * 0.2); g.lineTo(x, y - s * 0.45); g.lineTo(x + s * 0.2, y - s * 0.2); g.stroke(); } // reed
};
/** the gate pylon front: sandstone courses with painted registers, cartouches and a winged sun over the gate gap */
const pylonHD = () => ctex("pylonHD", 1024, 2048, (g, r) => {
  const st = (sandWall().image as HTMLCanvasElement);
  for (let y = 0; y < 2048; y += 1024) g.drawImage(st, 0, y, 1024, 1024);
  const cols = ["#2f5fc0", "#c8402e", "#1f8a6a", "#e0a32a", "#3a3446"];
  for (let reg = 0; reg < 5; reg++) {
    const y0 = 200 + reg * 360;
    g.fillStyle = reg % 2 ? "rgba(120,170,230,.35)" : "rgba(240,190,90,.35)"; g.fillRect(40, y0, 944, 320);
    g.fillStyle = "#3a3446"; g.fillRect(40, y0 - 10, 944, 12); g.fillRect(40, y0 + 318, 944, 12);
    if (reg % 2 === 0) { // two big painted figures facing each other, offering to a central cartouche
      for (const s of [-1, 1]) {
        const x = 512 + s * 280;
        g.fillStyle = "#c98d5e"; g.beginPath(); g.ellipse(x, y0 + 70, 34, 40, 0, 0, TAU); g.fill();
        g.fillStyle = cols[(reg + (s > 0 ? 1 : 0)) % 4]; g.fillRect(x - 30, y0 + 20, 60, 30);
        g.fillStyle = "#c98d5e"; g.fillRect(x - 36, y0 + 110, 72, 90);
        g.fillStyle = "#f6f1e4"; g.beginPath(); g.moveTo(x - 40, y0 + 195); g.lineTo(x + 40, y0 + 195); g.lineTo(x + 52, y0 + 270); g.lineTo(x - 52, y0 + 270); g.fill();
        g.fillStyle = "#c98d5e"; g.fillRect(x - 30, y0 + 270, 18, 40); g.fillRect(x + 12, y0 + 270, 18, 40);
        g.fillStyle = "#e0a32a"; g.fillRect(x - 40, y0 + 112, 80, 16);
        g.strokeStyle = "#c98d5e"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(x - s * 30, y0 + 130); g.lineTo(x - s * 110, y0 + 110); g.stroke();
        g.strokeStyle = "#3a3446"; g.lineWidth = 4; g.strokeRect(x - 36, y0 + 110, 72, 90);
      }
      g.fillStyle = "#e0a32a"; g.beginPath(); g.ellipse(512, y0 + 160, 70, 130, 0, 0, TAU); g.fill();
      g.strokeStyle = "#3a3446"; g.lineWidth = 8; g.stroke();
      for (let k = 0; k < 4; k++) glyph(g, r, 512, y0 + 70 + k * 58, 40, cols[k % 4]);
    } else for (let c = 0; c < 6; c++) { const x = 130 + c * 153; for (let k = 0; k < 3; k++) glyph(g, r, x, y0 + 70 + k * 95, 72, cols[(c + k + reg) % 5]); }
  }
  g.fillStyle = "#3f6fb5"; g.fillRect(0, 0, 1024, 70); g.fillStyle = "#d9a33a"; g.fillRect(0, 70, 1024, 22); g.fillStyle = "#c8553a"; g.fillRect(0, 92, 1024, 16);
});
// ---------------- v3 (user 2026-11-03: "the world feels generic"; modelled on photos of Luxor / Edfu pylons, the
// Buhen fortress model, Medinet Habu colour, Nebamun's garden-pool painting and the painted Nubian houses) ----------------
/** fortress mud brick (Buhen): courses of sun-dried bricks, worn lime plaster, a timber tie course every ~1.3 m and
 *  arrow slits in threes; 1024 px = 4 m */
const mudBrickHD = () => ctex("mudBrickHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#c7955c"; g.fillRect(0, 0, 1024, 1024);
  const bw = 100, bh = 34;
  for (let y = 0, row = 0; y < 1024; y += bh, row++) for (let x = -((row % 2) * bw) / 2; x < 1024; x += bw) {
    g.fillStyle = ["#c9975e", "#c08d55", "#d0a06a", "#bb8850"][Math.floor(r() * 4)];
    g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
  }
  for (let i = 0; i < 5; i++) { // broad soft sheets of the old lime plaster, worn thin
    const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = U(r, 220, 380), gr = g.createRadialGradient(x, y, rad * 0.3, x, y, rad);
    gr.addColorStop(0, "rgba(238,214,172,.55)"); gr.addColorStop(1, "rgba(238,214,172,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  for (const y of [300, 640]) { // palm-log tie course: a dark band of log ends
    g.fillStyle = "#6e4a2c"; g.fillRect(0, y, 1024, 26);
    for (let x = 10; x < 1024; x += 46) { g.fillStyle = "#9a6c42"; g.beginPath(); g.arc(x, y + 13, 10, 0, TAU); g.fill(); g.fillStyle = "#5a3a22"; g.beginPath(); g.arc(x, y + 13, 4, 0, TAU); g.fill(); }
  }
  for (const cx of [256, 768]) for (let k = -1; k <= 1; k++) { // arrow slits in threes, with a lit sill
    const x = cx + k * 46;
    g.fillStyle = "#2a1d22"; g.fillRect(x - 7, 380, 14, 150);
    g.fillStyle = "rgba(255,240,205,.6)"; g.fillRect(x - 12, 530, 24, 6);
  }
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,55,25,.18)" : "rgba(255,240,210,.18)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 2, 2); }
});
/** the gate towers' front (Luxor / Edfu / Medinet Habu): sandstone courses, the coloured torus roll on the edges, two
 *  flagpole grooves, glyph columns, and the huge relief every Egyptian gate shows: the pharaoh striding with his mace
 *  raised over a knot of kneeling enemies he holds by the hair. `flip` mirrors it for the left tower (both face the gate) */
const gateTowerHD = (flip: boolean) => ctex("gateTower" + flip, 1024, 2048, (g, r) => {
  const st = sandWall().image as HTMLCanvasElement;
  for (let y = 0; y < 2048; y += 1024) g.drawImage(st, 0, y, 1024, 1024);
  g.fillStyle = "rgba(255,236,196,.22)"; g.fillRect(0, 0, 1024, 2048);
  if (flip) { g.translate(1024, 0); g.scale(-1, 1); }
  const INKC = "#4a3428", BLUE = "#2f5fc0", RED = "#c8402e", GOLD = "#e0a32a", GREEN = "#1f8a6a", SKINC = "#b9653a";
  // torus roll down both edges: a rope of slanted colour bands
  for (const x0 of [0, 984]) for (let y = 0; y < 2048; y += 40) {
    g.fillStyle = [BLUE, RED, GOLD, GREEN][(y / 40) % 4]; g.beginPath(); g.moveTo(x0, y + 20); g.lineTo(x0 + 40, y); g.lineTo(x0 + 40, y + 20); g.lineTo(x0, y + 40); g.fill();
  }
  // flagpole grooves: deep recessed channels (shadowed left wall, lit right lip)
  for (const x of [215, 809]) {
    g.fillStyle = "#8a6a42"; g.fillRect(x - 34, 260, 68, 1788);
    g.fillStyle = "#6a4e30"; g.fillRect(x - 34, 260, 22, 1788);
    g.fillStyle = "#fff0cc"; g.fillRect(x + 30, 260, 6, 1788);
  }
  // sunk relief: dark cut on the shadow side, a light lip on the lit side, then the faded paint
  const carve = (draw: () => void, fill: string) => {
    g.save(); g.translate(5, 5); g.fillStyle = "rgba(90,60,30,.55)"; draw(); g.fill(); g.restore();
    g.save(); g.translate(-3, -3); g.fillStyle = "rgba(255,244,214,.7)"; draw(); g.fill(); g.restore();
    g.fillStyle = fill; draw(); g.fill(); g.strokeStyle = INKC; g.lineWidth = 5; g.stroke();
  };
  const P = (pts: number[]) => () => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); };
  const E = (x: number, y: number, rx: number, ry: number) => () => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
  // the pharaoh (faces screen right, toward the gate on the right tower's mirror): blue war crown, red-brown skin, white kilt
  const X = 470, Y = 820; // shoulder line
  carve(P([X - 70, Y + 10, X + 60, Y + 10, X + 40, Y + 330, X - 40, Y + 330]), SKINC); // torso
  carve(P([X - 90, Y + 330, X + 120, Y + 330, X + 170, Y + 620, X - 60, Y + 620]), "#f4ead2"); // kilt with the front flap
  carve(P([X - 40, Y + 620, X - 10, Y + 620, X - 120, Y + 1060, X - 160, Y + 1060]), SKINC); // back leg
  carve(P([X + 40, Y + 620, X + 75, Y + 620, X + 230, Y + 1060, X + 190, Y + 1060]), SKINC); // front leg, striding
  carve(P([X - 200, Y + 1060, X - 100, Y + 1060, X - 100, Y + 1085, X - 210, Y + 1085]), SKINC);
  carve(P([X + 170, Y + 1060, X + 290, Y + 1060, X + 290, Y + 1085, X + 170, Y + 1085]), SKINC);
  carve(E(X + 10, Y - 110, 78, 92), SKINC); // head
  carve(P([X - 70, Y - 150, X - 40, Y - 330, X + 60, Y - 340, X + 90, Y - 160, X + 70, Y - 120, X - 60, Y - 120]), BLUE); // khepresh crown
  for (let k = 0; k < 6; k++) { g.fillStyle = GOLD; g.beginPath(); g.arc(X - 20 + (k % 3) * 35, Y - 280 + Math.floor(k / 3) * 60, 9, 0, TAU); g.fill(); }
  g.fillStyle = INKC; g.beginPath(); g.ellipse(X + 50, Y - 110, 16, 9, 0, 0, TAU); g.fill(); // eye
  carve(P([X + 70, Y - 40, X + 92, Y - 40, X + 92, Y + 30, X + 70, Y + 30]), "#3a3446"); // beard
  for (const [rr, c] of [[0, BLUE], [26, GOLD], [52, GREEN]] as const) { g.strokeStyle = c; g.lineWidth = 22; g.beginPath(); g.arc(X, Y + 10, 90 - rr, 0.1, Math.PI - 0.1); g.stroke(); } // collar
  carve(P([X - 60, Y + 20, X - 30, Y + 20, X - 200, Y - 280, X - 230, Y - 260]), SKINC); // raised arm
  carve(P([X - 225, Y - 270, X - 205, Y - 290, X - 330, Y - 470, X - 350, Y - 450]), "#8a5a34"); // mace handle
  carve(E(X - 345, Y - 465, 46, 40), "#d9dde0"); // mace head
  carve(P([X + 50, Y + 30, X + 80, Y + 30, X + 300, Y + 220, X + 280, Y + 250]), SKINC); // the grabbing arm
  for (let k = 0; k < 3; k++) { // three kneeling enemies held by the hair
    const ex = X + 300 + k * 60, ey = Y + 300 + k * 30, col = [GOLD, GREEN, RED][k];
    carve(E(ex, ey, 46, 52), "#e3b58a");
    carve(P([ex - 50, ey + 50, ex + 50, ey + 50, ex + 70, ey + 260, ex - 60, ey + 260]), col);
    carve(P([ex - 60, ey + 260, ex + 90, ey + 260, ex + 90, ey + 300, ex - 60, ey + 300]), "#e3b58a");
    g.fillStyle = INKC; g.beginPath(); g.arc(ex - 15, ey - 5, 7, 0, TAU); g.fill();
  }
  carve(E(X + 290, Y + 240, 30, 30), SKINC); // fist in their hair
  // glyph columns above and around, the winged sun and the name cartouches
  const cols = [BLUE, RED, GREEN, INKC];
  for (let c = 0; c < 5; c++) for (let k = 0; k < 4; k++) glyph(g, r, 320 + c * 90, 330 + k * 80, 52, cols[(c + k) % 4]);
  for (const cx of [130, 900]) {
    g.fillStyle = "#f1dfb4"; g.beginPath(); g.ellipse(cx, 1500, 48, 170, 0, 0, TAU); g.fill(); g.strokeStyle = INKC; g.lineWidth = 8; g.stroke();
    for (let k = 0; k < 4; k++) glyph(g, r, cx, 1390 + k * 72, 46, cols[k % 4]);
  }
  for (let c = 0; c < 9; c++) for (let k = 0; k < 2; k++) glyph(g, r, 110 + c * 100, 1950 - k * 70, 44, cols[(c + k + 1) % 4]);
  g.fillStyle = INKC; g.fillRect(40, 1900, 944, 8); g.fillRect(40, 250, 944, 8);
});
/** cavetto cornice: the flared lip on top of every Egyptian gate, painted with upright palm-leaf bands */
const cavettoHD = () => ctex("cavettoHD", 1024, 256, (g) => {
  g.fillStyle = "#f1e2c0"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 32; i++) {
    const x = i * 32;
    g.fillStyle = ["#2f5fc0", "#c8402e", "#1f8a6a", "#2f5fc0", "#e0a32a"][i % 5]; g.beginPath(); g.moveTo(x + 4, 230); g.quadraticCurveTo(x + 4, 30, x + 16, 14); g.quadraticCurveTo(x + 28, 30, x + 28, 230); g.fill();
  }
  g.fillStyle = "#3a3446"; g.fillRect(0, 230, 1024, 26); g.fillRect(0, 0, 1024, 10);
});
/** Aswan red granite obelisk face: speckled pink-grey stone with one deep-cut glyph column */
const obeliskHD = () => ctex("obeliskHD", 256, 2048, (g, r) => {
  g.fillStyle = "#c98f80"; g.fillRect(0, 0, 256, 2048);
  for (let i = 0; i < 9000; i++) { g.fillStyle = ["rgba(60,40,50,.35)", "rgba(255,235,225,.35)", "rgba(150,90,80,.4)"][i % 3]; g.fillRect(U(r, 0, 256), U(r, 0, 2048), 3, 3); }
  g.fillStyle = "rgba(80,50,50,.25)"; g.fillRect(70, 120, 116, 1860);
  for (let k = 0; k < 20; k++) glyph(g, r, 128, 190 + k * 90, 64, "#4a2e34");
});
/** Nebamun's garden pool: blue water with zigzag ripples, fish, lotus pads and flowers; 1024 px = the whole pool */
const poolHD = () => ctex("poolHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#3f86c8"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "#1f3f78"; g.lineWidth = 6;
  for (let y = 30; y < 1024; y += 46) { g.beginPath(); for (let x = 0; x <= 1024; x += 24) g.lineTo(x, y + ((x / 24) % 2 ? -10 : 10)); g.stroke(); }
  for (let i = 0; i < 9; i++) { // fish
    const x = U(r, 100, 920), y = U(r, 100, 920), s = r() < 0.5 ? -1 : 1;
    g.fillStyle = ["#e0a32a", "#c8402e", "#f1e2c0"][i % 3]; g.beginPath(); g.ellipse(x, y, 46, 20, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(x - s * 40, y); g.lineTo(x - s * 74, y - 22); g.lineTo(x - s * 74, y + 22); g.fill();
    g.strokeStyle = "#3a3446"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 46, 20, 0, 0, TAU); g.stroke();
    g.fillStyle = "#3a3446"; g.beginPath(); g.arc(x + s * 26, y - 4, 5, 0, TAU); g.fill();
  }
  for (let i = 0; i < 14; i++) { // lotus pads (notched) and flowers
    const x = U(r, 60, 960), y = U(r, 60, 960), rr = U(r, 36, 60), a = U(r, 0, TAU);
    g.fillStyle = "#2f8a4a"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, rr, a + 0.35, a + TAU - 0.35); g.fill();
    g.strokeStyle = "#1f5a32"; g.lineWidth = 4; g.stroke();
    if (i % 2 === 0) { g.fillStyle = i % 4 ? "#f4f0ff" : "#7aa0e8"; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x + k * 11, y - 26, 8, 26, k * 0.35, 0, TAU); g.fill(); } }
  }
});

/** painted frieze band: lotus / bud repeat in blue, red, gold on cream */
const friezeHD = () => ctex("friezeHD", 1024, 128, (g) => {
  g.fillStyle = "#f1e2c0"; g.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 16; i++) {
    const x = i * 64 + 32;
    g.fillStyle = i % 2 ? "#3f6fb5" : "#c8553a"; g.beginPath(); g.moveTo(x, 18); g.quadraticCurveTo(x + 26, 70, x, 104); g.quadraticCurveTo(x - 26, 70, x, 18); g.fill();
    g.fillStyle = "#d9a33a"; g.beginPath(); g.arc(x + 32, 92, 9, 0, TAU); g.fill();
  }
  g.fillStyle = "#3a3446"; g.fillRect(0, 0, 1024, 8); g.fillRect(0, 120, 1024, 8);
});
/** papyrus column: banded base, glyph columns on the shaft, coloured bands under the capital */
const columnHD = () => ctex("columnHD", 512, 1024, (g, r) => {
  g.fillStyle = "#ead3a2"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,90,50,.12)" : "rgba(255,250,235,.18)"; g.fillRect(U(r, 0, 512), U(r, 0, 1024), U(r, 2, 12), U(r, 2, 8)); }
  for (let c = 0; c < 4; c++) for (let k = 0; k < 9; k++) glyph(g, r, 64 + c * 128, 240 + k * 78, 40, ["#3f6fb5", "#c8553a", "#2f8a6a", "#3a3446"][(c + k) % 4]);
  for (const [y, col] of [[120, "#3f6fb5"], [150, "#d9a33a"], [170, "#c8553a"], [195, "#2f8a6a"]] as const) { g.fillStyle = col as string; g.fillRect(0, y, 512, 20); }
  g.fillStyle = "#c8553a"; g.fillRect(0, 960, 512, 24); g.fillStyle = "#3a3446"; g.fillRect(0, 984, 512, 10);
});
/** papyrus capital: green / blue petals on gold */
const capitalHD = () => ctex("capitalHD", 512, 256, (g) => {
  g.fillStyle = "#e2b956"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 16; i++) { const x = i * 32 + 16; g.fillStyle = i % 2 ? "#2f8a6a" : "#3f6fb5"; g.beginPath(); g.moveTo(x - 14, 256); g.quadraticCurveTo(x, 40, x + 14, 256); g.fill(); }
});
/** big floor flags of the temple court */
const flagstoneHD = () => stoneHD("templeFloorHD", ["#efdcb6", "#e6cf9f", "#f3e3c4", "#dfc594"], "#b49a6a");
/** striped tent cloth of the Persian camp */
const tentHD = (a: string, b: string) => ctex("tentHD" + a + b, 512, 512, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 64, 0, 64, 512); }
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(60,30,20,.15)"; g.fillRect(i * 64 + 60, 0, 4, 512); }
  g.fillStyle = "#d9a33a"; g.fillRect(0, 470, 512, 24);
});
/** palm frond: one feather leaf on a transparent canvas (alpha-tested card) */
const frondTex = () => ctex("frondHD", 512, 128, (g) => {
  g.clearRect(0, 0, 512, 128);
  for (let i = 0; i < 34; i++) {
    const x = 20 + i * 14, len = 52 * Math.sin((Math.PI * (i + 3)) / 40);
    for (const s of [-1, 1]) {
      g.strokeStyle = i % 3 ? "#4f9a3c" : "#3f8a36"; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 14, 64 + s * len * 0.5, x + 24, 64 + s * len); g.stroke();
    }
  }
  g.strokeStyle = "#6a7a2e"; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 64); g.lineTo(512, 64); g.stroke();
});
/** house front with a small dark window and a doorway; glow canvas for the night (window + door light) */
const GLOW = new Map<string, THREE.Texture>();
const houseFront = (key: string, tint: string, wm: number, hm: number, r: () => number) => {
  const PX = 64, W = Math.round(wm * PX), H = Math.round(hm * PX);
  const wins: [number, number, number, number][] = [];
  const dx = U(r, 0.25, 0.6) * W, dw = 0.9 * PX, dh = 1.9 * PX;
  const wx = (dx + dw / 2 + W * 0.5) % (W - PX), wy = H - 3.6 * PX;
  wins.push([wx, wy, 0.7 * PX, 0.55 * PX]);
  if (hm > 5.5) wins.push([(wx + W * 0.35) % (W - PX), H - 5.6 * PX, 0.6 * PX, 0.5 * PX]);
  const tex = ctex("houseF" + key, W, H, (g) => {
    g.drawImage(mudHD(tint).image as HTMLCanvasElement, 0, 0, 1024, 1024, 0, 0, W, H);
    g.fillStyle = "rgba(80,50,30,.25)"; g.fillRect(0, H - 0.35 * PX, W, 0.35 * PX);
    // painted door surround (the Nubian villages near Aswan): a band of coloured triangles round the door and a sun disc
    const band = 0.32 * PX, cs = ["#2f5fc0", "#f4f0e4", "#e0a32a", "#c8402e"];
    g.fillStyle = "#f4f0e4"; g.fillRect(dx - band, H - dh - band, dw + 2 * band, dh + band);
    for (let k = 0, y = H - dh - band; y < H; y += band, k++) for (const x of [dx - band, dx + dw]) { g.fillStyle = cs[k % 4]; g.beginPath(); g.moveTo(x, y + band); g.lineTo(x + band / 2, y); g.lineTo(x + band, y + band); g.fill(); }
    for (let k = 0, x = dx - band; x < dx + dw + band; x += band, k++) { g.fillStyle = cs[(k + 1) % 4]; g.beginPath(); g.moveTo(x, H - dh); g.lineTo(x + band / 2, H - dh - band); g.lineTo(x + band, H - dh); g.fill(); }
    g.fillStyle = "#e0a32a"; g.beginPath(); g.arc(dx + dw / 2, H - dh - 1.0 * PX, 0.3 * PX, 0, TAU); g.fill(); g.strokeStyle = "#c8402e"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#4a2e24"; g.fillRect(dx, H - dh, dw, dh); g.fillStyle = "#7a4a2e"; g.fillRect(dx - 6, H - dh - 10, dw + 12, 10);
    for (const [x, y, w, h] of wins) { g.fillStyle = "#2a1d22"; g.fillRect(x, y, w, h); g.strokeStyle = "#7a5a3e"; g.lineWidth = 5; g.strokeRect(x - 3, y - 3, w + 6, h + 6);
      for (let k = 1; k < 3; k++) { g.fillStyle = "#7a5a3e"; g.fillRect(x + (w * k) / 3 - 2, y, 4, h); } }
    g.fillStyle = "rgba(255,248,230,.5)"; g.fillRect(0, 0, W, 0.25 * PX);
  });
  GLOW.set(key, ctex("houseG" + key, W, H, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff"; for (const [x, y, w, h] of wins) g.fillRect(x, y, w, h);
    g.fillStyle = "#b08040"; g.fillRect(dx, H - dh, dw, dh);
  }));
  return tex;
};

// ---------------- geometry helpers ----------------
/** box whose top face is scaled by (kx, kz) about its centre: battered walls, pylon towers, obelisks */
const taperBox = (min: THREE.Vector3, max: THREE.Vector3, kx: number, kz: number, tile = 0) => {
  const g = boxGeo(min, max, tile);
  const p = g.attributes.position as THREE.BufferAttribute, cx = (min.x + max.x) / 2, cz = (min.z + max.z) / 2;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > max.y - 1e-4) { p.setX(i, cx + (p.getX(i) - cx) * kx); p.setZ(i, cz + (p.getZ(i) - cz) * kz); }
  g.computeVertexNormals();
  return g;
};
const lathe = (pts: [number, number][], seg = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const at = (x: number, y: number, z: number, yaw = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s));

/** date palm: ringed, slightly leaning trunk + a crown of drooping fronds + date clusters */
const palm = (b: Batch, x: number, z: number, h: number, seed: number, y = 0) => {
  if (inTheWay(x - 3, x + 3, y, y + h + 2, z - 3, z + 3, true)) return;
  const r = rng(seed), lean = U(r, -0.12, 0.12), lz = U(r, -0.12, 0.12);
  const bark = lam("palmBark", () => ({ color: "#9a7348" })), barkD = lam("palmBarkD", () => ({ color: "#7d5a38" }));
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, y0 = y + t0 * h, rad = 0.22 - 0.07 * t0;
    const seg = lathe([[rad * 0.85, 0], [rad, 0.05], [rad * 1.08, h / n - 0.06], [rad * 0.85, h / n]], 10);
    b.add(seg, i % 2 ? bark : barkD, at(x + lean * t0 * t0 * h, y0, z + lz * t0 * t0 * h));
  }
  const top = V(x + lean * h, y + h, z + lz * h);
  const frM = lam("frondHD", () => ({ map: frondTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * TAU + U(r, -0.2, 0.2), L = U(r, 2.6, 3.4), droop = U(r, 0.5, 1.1);
    const geo = new THREE.PlaneGeometry(L, 0.8, 12, 1).translate(L / 2, 0, 0);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / L; p.setY(i, p.getY(i) * 0.25 + (0.6 * u - droop * u * u * 1.6)); p.setZ(i, p.getY(i) * 0); }
    geo.rotateX(-Math.PI / 2 * 0.15);
    geo.computeVertexNormals();
    b.add(geo, frM, new THREE.Matrix4().compose(top, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), V(1, 1, 1)));
  }
  const date = lam("dates", () => ({ color: "#c8652a" }));
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; b.add(new THREE.SphereGeometry(0.22, 10, 8), date, at(top.x + Math.cos(a) * 0.35, top.y - 0.35, top.z + Math.sin(a) * 0.35)); }
};
/** clay pot on a little stand (street / temple dressing) */
const pot = (b: Batch, x: number, y: number, z: number, s = 1, col = "#b8643a") => {
  if (inTheWay(x - 0.4 * s, x + 0.4 * s, y, y + 1 * s, z - 0.4 * s, z + 0.4 * s, true)) return;
  b.add(lathe([[0.001, 0], [0.18, 0.02], [0.34, 0.3], [0.32, 0.62], [0.16, 0.82], [0.2, 0.92], [0.18, 0.95]], 16), lam("pot" + col, () => ({ color: col })), at(x, y, z, 0, s));
  b.add(lathe([[0.2, 0.95], [0.21, 0.92]], 16), lam("potRim", () => ({ color: "#8a4a2a" })), at(x, y, z, 0, s));
};

// ---------------- the sets ----------------
export type EgyptRefs = { doors: THREE.Object3D[]; pennants: THREE.Mesh[] };

export const buildEgypt = (root: THREE.Object3D, kit: Kit): EgyptRefs => {
  BRAZIERS.length = 0; // one World per crossfade layer rebuilds the sets
  const b = new Batch(), r = rng(7);
  const sand = lam("sandHD", () => ({ map: rep(sandHD(), 1, 1) }));
  const wall = lam("mudBrickHD", () => ({ map: mudBrickHD() }));
  const trim = lam("wallTrim", () => ({ color: "#f0dcb0" })), dark = lam("wallDark", () => ({ color: "#b48a58" }));
  const frieze = lam("friezeHD", () => ({ map: friezeHD() }));
  // ---- ground: one big sand plane (8 m tiles) + low dunes far out ----
  const gq = new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2);
  const uv = gq.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 300, uv.getY(i) * 300);
  b.add(gq, sand);
  for (let i = 0; i < 26; i++) { // dunes on the horizon ring
    const a = (i / 26) * TAU, d = U(r, 260, 420), w = U(r, 50, 110), hgt = U(r, 6, 18);
    const dg = new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, Math.PI / 2).scale(w, hgt, w * 0.6);
    b.add(dg, sand, at(Math.cos(a) * d, -0.5, Math.sin(a) * d + 60, a));
  }
  // ---- the fortress wall: z = WALL_Z (outer face) back 8 m, walkway on top, crenels on the outer edge ----
  const Z0 = WALL_Z, Z1 = WALL_Z - 8, H = WALL_H;
  const crenGeo = boxGeo(V(-0.62, 0, -0.45), V(0.62, 0.75, 0.45), 4);
  const crenTop = new THREE.CylinderGeometry(0.62, 0.62, 0.9, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0.75, 0);
  const crenel = (x: number, y: number, z: number) => { b.add(crenGeo, wall, at(x, y, z)); b.add(crenTop, wall, at(x, y, z)); };
  for (const [x0, x1] of [[-170, -14], [14, 170]]) {
    b.add(taperBox(V(x0, 0, Z1), V(x1, H, Z0 + 0.6), 1, 0.92, 4), wall);
    b.add(boxGeo(V(x0, 0, Z0 - 0.2), V(x1, 0.9, Z0 + 1.2), 2), dark); // plinth
    b.add(boxGeo(V(x0, H - 1.3, Z0 + 0.2), V(x1, H - 0.5, Z0 + 0.36), 0), frieze); // painted frieze band under the crenels
    for (let x = x0 + 0.5; x < x1 - 1; x += 2.2) crenel(x + 0.62, H, Z0 - 0.3); // round-topped crenels (Buhen)
    b.add(boxGeo(V(x0, H, Z1), V(x1, H + 0.6, Z1 + 0.5)), trim); // inner parapet
    for (let x = x0 + 15; x < x1 - 8; x += 30) { // square bastions
      if (Math.abs(x) < 24) continue;
      b.add(taperBox(V(x - 3.5, 0, Z0 - 2), V(x + 3.5, H + 3, Z0 + 4.5), 0.94, 0.94, 4), wall);
      for (let k = 0; k < 3; k++) crenel(x - 2.6 + k * 2.6, H + 3, Z0 + 3.85);
      b.add(boxGeo(V(x - 3.7, H + 2.2, Z0 + 4.3), V(x + 3.7, H + 2.6, Z0 + 4.7)), frieze);
    }
  }
  // walkway floor (planks of the wall top are sandstone flags)
  b.add(boxGeo(V(-170, H - 0.05, Z1), V(170, H, Z0 + 0.2), 3), lam("walkHD", () => ({ map: stoneHD("walkHD", SAND_STONE, "#a8885a") })));
  // ---- the gate pylon (Luxor / Edfu): two battered towers carved with the smiting pharaoh, torus roll, flared
  // cavetto cornice, flagpoles standing in grooves; obelisks and seated colossi (cast.ts) in front ----
  const py = lam("pylonHD", () => ({ map: pylonHD() }));
  const cav = lam("cavettoHD", () => ({ map: cavettoHD() })), torus = lam("torusRoll", () => ({ color: "#d9a33a" }));
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -15 : GATE_W, x1 = s < 0 ? -GATE_W : 15;
    const g = taperBox(V(x0, 0, Z0 - 10), V(x1, 17, Z0 + 3), 0.84, 0.8, 0);
    b.add(g, lam("gateTower" + (s < 0), () => ({ map: gateTowerHD(s < 0) })));
    const cx = (x0 + x1) / 2, w2 = (x1 - x0) * 0.84 / 2 + 0.15;
    b.add(new THREE.CylinderGeometry(0.28, 0.28, 2 * w2, 12).rotateZ(Math.PI / 2), torus, at(cx, 17.1, Z0 + 1.75)); // torus roll under the cornice
    b.add(taperBox(V(cx - w2, 17.1, Z0 - 8.6), V(cx + w2, 18.9, Z0 + 1.95), 1.1, 1.14, 0), cav); // cavetto: flares out
    b.add(boxGeo(V(cx - w2 * 1.1, 18.9, Z0 - 9.2), V(cx + w2 * 1.1, 19.3, Z0 + 2.6)), trim);
    for (const fx of [cx - 3, cx + 3]) { // flagstaff in a niche with a pennant
      b.add(new THREE.CylinderGeometry(0.12, 0.18, 24, 8).translate(0, 12, 0), lam("staff", () => ({ color: "#8a5a34" })), at(fx, 0, Z0 + 3.6));
      b.add(new THREE.SphereGeometry(0.3, 10, 8), lam("staffGold", () => ({ color: "#e2b14a" })), at(fx, 24.1, Z0 + 3.6));
    }
  }
  // obelisk pair before the gate, on pedestals (Luxor)
  for (const x of [-10.5, 10.5]) {
    b.add(boxGeo(V(x - 1.7, 0, Z0 + 8.3), V(x + 1.7, 1.6, Z0 + 11.7)), lam("obeliskBase", () => ({ map: stoneHD("obBaseHD", ["#e8d2a6", "#ddc496", "#efdcb4", "#d6bb88"], "#a8885a") })));
    b.add(taperBox(V(x - 1.05, 1.6, Z0 + 8.95), V(x + 1.05, 23, Z0 + 11.05), 0.62, 0.62, 0), lam("obeliskHD", () => ({ map: obeliskHD() })));
    b.add(new THREE.ConeGeometry(0.92, 1.6, 4).rotateY(Math.PI / 4).translate(x, 23.8, Z0 + 10), lam("pyramidion", () => ({ color: "#f0c24a" })));
  }
  for (const x of [-7.6, 7.6]) b.add(boxGeo(V(x - 1.8, 0, Z0 + 3.4), V(x + 1.8, 1.4, Z0 + 7.2), 2), lam("colossusPlinth", () => ({ map: stoneHD("obBaseHD", ["#e8d2a6", "#ddc496", "#efdcb4", "#d6bb88"], "#a8885a") }))); // colossi plinths
  // lintel over the gate + winged sun
  b.add(boxGeo(V(-GATE_W - 0.4, 9, Z0 - 8), V(GATE_W + 0.4, 14, Z0 + 2.4), 4), lam("sandwallHD", () => ({ map: sandWall() })));
  b.add(boxGeo(V(-GATE_W, 9.6, Z0 + 2.42), V(GATE_W, 11.8, Z0 + 2.48)), lam("wingSun", () => ({ map: ctex("wingSun", 512, 256, (g) => {
    g.fillStyle = "#f1e2c0"; g.fillRect(0, 0, 512, 256);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { g.fillStyle = ["#3f6fb5", "#d9a33a", "#c8553a", "#2f8a6a", "#3f6fb5"][k]; g.beginPath(); g.moveTo(256 + s * 40, 110 + k * 14); g.quadraticCurveTo(256 + s * 160, 70 + k * 20, 256 + s * 250, 100 + k * 8); g.lineTo(256 + s * 250, 112 + k * 8); g.quadraticCurveTo(256 + s * 160, 90 + k * 20, 256 + s * 40, 124 + k * 14); g.fill(); }
    g.fillStyle = "#e8452e"; g.beginPath(); g.arc(256, 128, 42, 0, TAU); g.fill(); g.strokeStyle = "#d9a33a"; g.lineWidth = 8; g.stroke();
  }) })));
  // gate passage floor (darker), back wall of the passage so the opening reads deep
  b.add(boxGeo(V(-GATE_W, 0, Z0 - 8), V(GATE_W, 0.05, Z0 + 2.4), 2), lam("gateFloor", () => ({ color: "#c9a46e" })));
  // ---- the city behind the wall: flat roofs, an obelisk, a temple pylon top, palms ----
  for (let i = 0; i < 70; i++) {
    const x = U(r, -110, 110), z = U(r, -150, -76), w = U(r, 6, 12), d = U(r, 6, 12), h = U(r, 8, 15);
    if (Math.abs(x) < 10 && z > -110) continue;
    const tint = ["#e7c58e", "#dcb27a", "#f0d6a6", "#d8a874"][i % 4];
    b.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2), 4), lam("mud" + tint, () => ({ map: mudHD(tint) })));
    b.add(boxGeo(V(x - w / 2 - 0.1, h, z - d / 2 - 0.1), V(x + w / 2 + 0.1, h + 0.5, z + d / 2 + 0.1)), trim);
  }
  for (const [x, z, hh] of [[-22, -95, 30], [-10, -95, 30]] as const) { // twin obelisks
    b.add(taperBox(V(x - 1.1, 0, z - 1.1), V(x + 1.1, hh, z + 1.1), 0.6, 0.6, 0), lam("obelisk", () => ({ map: columnHD() })));
    b.add(new THREE.ConeGeometry(0.95, 2, 4).rotateY(Math.PI / 4).translate(x, hh + 1, z), lam("pyramidion", () => ({ color: "#f0c24a" })));
  }
  b.add(taperBox(V(18, 0, -120), V(52, 24, -112), 0.86, 0.8, 0), py); // the city temple's pylon above the roofs
  for (let i = 0; i < 26; i++) palm(b, U(r, -100, 100), U(r, -150, -80), U(r, 9, 13), 100 + i, 0);
  // palms + scrub around the plain (kept off the battlefield lanes)
  for (let i = 0; i < 40; i++) {
    const side = i % 2 ? 1 : -1, x = side * U(r, 48, 140), z = U(r, -54, 90);
    palm(b, x, z, U(r, 7, 12), 200 + i);
  }
  dressSets(b, kit, py);
  // ---- the temple court of Bastet (x = +300): floor, two rows of papyrus columns, architraves, painted walls ----
  const [tx, , tz] = TEMPLE;
  const floor = lam("templeFloorHD", () => ({ map: flagstoneHD() }));
  b.add(boxGeo(V(tx - 14, 0, tz - 30), V(tx + 14, 0.08, tz + 24), 3), floor);
  const colM = lam("columnHD", () => ({ map: columnHD() })), capM = lam("capitalHD", () => ({ map: capitalHD() }));
  const shaft = lathe([[0.95, 0], [0.95, 0.35], [0.72, 0.4], [0.7, 6.2], [0.66, 6.6]], 20), cap = lathe([[0.66, 0], [1.25, 0.9], [1.35, 1.3], [1.0, 1.4]], 20);
  for (const sx of [-7, 7]) for (let z = -16; z <= 18; z += 6.8) {
    b.add(shaft, colM, at(tx + sx, 0, tz + z)); b.add(cap, capM, at(tx + sx, 6.6, tz + z));
    b.add(boxGeo(V(tx + sx - 1.1, 8, tz + z - 1.1), V(tx + sx + 1.1, 8.4, tz + z + 1.1)), trim);
  }
  for (const sx of [-7, 7]) b.add(boxGeo(V(tx + sx - 1.0, 8.4, tz - 18), V(tx + sx + 1.0, 9.6, tz + 20), 3), frieze);
  for (const sx of [-1, 1]) {
    b.add(boxGeo(V(tx + sx * 12 - 0.6, 0, tz - 30), V(tx + sx * 12 + 0.6, 9, tz + 24), 0), py); // painted side walls
  }
  b.add(taperBox(V(tx - 14, 0, tz - 32), V(tx + 14, 15, tz - 27), 0.9, 0.9, 0), py); // back pylon
  b.add(boxGeo(V(tx - 2, 0, tz - 27.05), V(tx + 2, 5, tz - 26.95)), lam("templeDoor", () => ({ color: "#4a2e24" })));
  b.add(boxGeo(V(tx - 2, 0, tz - 23), V(tx + 2, 1.4, tz - 19)), trim); // Bastet's plinth
  b.add(boxGeo(V(tx - 2.1, 1.1, tz - 23.1), V(tx + 2.1, 1.45, tz - 18.9)), frieze);
  for (const [dx, dz] of [[-4.2, -18], [4.2, -18], [-4.2, -4], [4.2, -4]] as const) pot(b, tx + dx, 0, tz + dz, 1.2, dx < 0 ? "#b8643a" : "#3f6fb5");
  // twin garden pools down the court (Nebamun): stone curb, painted water, papyrus clumps at the corners
  const water = lam("poolHD", () => ({ map: poolHD() })), papyrus = lam("papyrus", () => ({ color: "#3f8a3c" })), umbel = lam("papyrusUmbel", () => ({ color: "#7dbb4a" }));
  for (const s of [-1, 1]) {
    const x0 = tx + s * 2.3, x1 = tx + s * 5.9, z0 = tz + 2.5, z1 = tz + 16;
    const [lx, hx] = [Math.min(x0, x1), Math.max(x0, x1)];
    b.add(new THREE.PlaneGeometry(hx - lx, z1 - z0).rotateX(-Math.PI / 2).translate((lx + hx) / 2, 0.14, (z0 + z1) / 2), water);
    for (const [a, c] of [[V(lx - 0.3, 0, z0 - 0.3), V(hx + 0.3, 0.36, z0)], [V(lx - 0.3, 0, z1), V(hx + 0.3, 0.36, z1 + 0.3)], [V(lx - 0.3, 0, z0), V(lx, 0.36, z1)], [V(hx, 0, z0), V(hx + 0.3, 0.36, z1)]] as const)
      b.add(boxGeo(a, c, 1), trim);
    for (const [cx, cz] of [[lx + 0.4, z0 + 0.4], [hx - 0.4, z0 + 0.4], [lx + 0.4, z1 - 0.4], [hx - 0.4, z1 - 0.4]] as const) for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU, h = 1.4 + 0.5 * Math.sin(k * 2.3), lean = 0.12 + 0.05 * (k % 3);
      const m = at(cx + Math.cos(a) * 0.12, 0.1, cz + Math.sin(a) * 0.12, a).multiply(new THREE.Matrix4().makeRotationZ(lean));
      b.add(new THREE.CylinderGeometry(0.025, 0.035, h, 5).translate(0, h / 2, 0), papyrus, m);
      b.add(new THREE.ConeGeometry(0.22, 0.32, 8).rotateX(Math.PI).translate(0, h + 0.12, 0), umbel, m);
    }
  }
  for (const [dx, dz] of [[-10, -24], [10, -24], [-10, 22], [10, 22]] as const) palm(b, tx + dx, tz + dz, 8, 300 + dx);
  // ---- the night street (x = -300): mud-brick houses both sides, flat roofs with palm-log beams, awnings, pots ----
  const [sx0, , sz0] = STREET;
  b.add(boxGeo(V(sx0 - 5, 0, sz0 - 60), V(sx0 + 5, 0.05, sz0 + 20), 4), lam("streetHD", () => ({ map: rep(sandHD("streetSand", "#cfa874", "rgba(130,90,50,", "rgba(250,230,190,"), 1, 1) })));
  for (const side of [-1, 1]) {
    let z = sz0 + 14;
    while (z > sz0 - 56) {
      const w = U(r, 4.5, 7), h = U(r, 4.5, 7.5), d = 6, x = sx0 + side * (4.2 + d / 2), key = `${side}_${Math.round(z)}`;
      const tint = ["#e2b780", "#6f9fd8", "#ecc994", "#efe4d0", "#cf9c62", "#7fb0d8"][Math.floor(r() * 6)]; // ochre, lime-white and Nubian blue
      const front = houseFront(key, tint, w, h, r);
      const fm = lam("hf" + key, () => ({ map: front, emissiveMap: GLOW.get(key) ?? null, emissive: new THREE.Color("#ffb45a") }));
      (fm as THREE.MeshLambertMaterial).emissiveIntensity = 0; GLOW_MATS.add(fm as THREE.MeshLambertMaterial);
      const mud = lam("mud" + tint, () => ({ map: mudHD(tint) }));
      const fx = sx0 + side * 4.2;
      b.add(boxGeo(V(Math.min(fx, x + side * d / 2), 0, z - w), V(Math.max(fx, x + side * d / 2), h, z), 4), mud);
      const fq = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(side < 0 ? Math.PI / 2 : -Math.PI / 2);
      b.add(fq, fm, at(fx - side * 0.02, 0, z - w / 2));
      b.add(boxGeo(V(Math.min(fx - side * 0.15, x + side * d / 2), h, z - w), V(Math.max(fx - side * 0.15, x + side * d / 2), h + 0.45, z)), trim);
      for (let k = 0; k < Math.floor(w / 0.9); k++) b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 6).rotateZ(Math.PI / 2), lam("beamEnd", () => ({ color: "#7a5a3e" })), at(fx - side * 0.3, h - 0.5, z - 0.5 - k * 0.9));
      if (r() < 0.45) { // reed awning on two poles
        const aw = new THREE.PlaneGeometry(1.6, Math.min(3, w - 0.6)).rotateY(Math.PI / 2).rotateZ(side * 0.25);
        b.add(aw, lam("awning", () => ({ map: tentHD("#c9a05a", "#b88a48"), side: THREE.DoubleSide })), at(fx - side * 0.8, 2.7, z - w / 2));
        for (const dz of [-1, 1]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6).translate(0, 1.3, 0), lam("staff", () => ({ color: "#8a5a34" })), at(fx - side * 1.55, 0, z - w / 2 + dz * Math.min(1.4, w / 2 - 0.4)));
      }
      if (r() < 0.6) pot(b, fx - side * 0.6, 0, z - U(r, 0.6, w - 0.6), U(r, 0.8, 1.2));
      z -= w + 0.15;
    }
  }
  for (const dz of [-30, -46]) palm(b, sx0 + 2.5, sz0 + dz, 9, 400 + dz);
  if (kit["stall-red"]) { prop(b, kit, "stall-red", sx0 - 3, 0, sz0 - 18, 2.6, Math.PI / 2); prop(b, kit, "stall-green", sx0 + 3, 0, sz0 - 24, 2.6, -Math.PI / 2); }
  b.build(root);
  // ---- moving parts: the two gate doors (pivot at the jambs) and the pylon pennants ----
  const doorM = lam("planksHD", () => ({ map: planksHD() })), stud = lam("doorStud", () => ({ color: "#c9a24e" }));
  const doors: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * GATE_W, 0, Z0 - 1.5);
    const leaf = new THREE.Mesh(boxGeo(V(s < 0 ? 0 : -GATE_W, 0, -0.25), V(s < 0 ? GATE_W : 0, 9, 0.25), 2), doorM);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(GATE_W - 0.4, 0.25, 0.1), stud); m.position.set(-s * GATE_W / 2, 1.2 + k * 2.2, 0.3); leaf.add(m); }
    leaf.castShadow = leaf.receiveShadow = true;
    piv.add(leaf); root.add(piv); doors.push(piv);
  }
  const pennants: THREE.Mesh[] = [];
  const penM = [lam("pennantR", () => ({ color: "#c8553a", side: THREE.DoubleSide })), lam("pennantB", () => ({ color: "#3f6fb5", side: THREE.DoubleSide }))];
  let pi = 0;
  for (const s of [-1, 1]) for (const fx of [-3, 3]) {
    const cx = s < 0 ? (-15 - GATE_W) / 2 : (15 + GATE_W) / 2, m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7, 12, 1), penM[pi++ % 2]);
    m.position.set(cx + fx, 22.6, Z0 + 3.6); m.castShadow = true; m.frustumCulled = false;
    root.add(m); pennants.push(m);
  }
  return { doors, pennants };
};

// ---------------- set dressing v2 (user 2026-11-03: "super generic") ----------------
// The reference fills every frame with a dressed set (columns, drapery, carpets, gold, fire). These pieces put that
// density behind every hero: the king's pavilion, the pharaoh's balcony on the wall, banners down the fortress,
// clutter on the plain.
/** knotted carpet: red field, navy + gold borders, a medallion, little motifs; 1024 px per carpet */
const carpetHD = (key: string, field: string, border: string) => ctex("carpet" + key, 1024, 1280, (g, r) => {
  g.fillStyle = border; g.fillRect(0, 0, 1024, 1280);
  g.fillStyle = "#e2b14a"; g.fillRect(40, 40, 944, 1200);
  g.fillStyle = field; g.fillRect(70, 70, 884, 1140);
  for (let y = 0; y < 1280; y += 48) for (const x of [12, 1000]) { g.fillStyle = "#f1e2c0"; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 12, y + 24); g.lineTo(x, y + 40); g.lineTo(x - 12, y + 24); g.fill(); }
  for (let y = 0; y < 1280; y += 48) for (const x of [55, 969]) { g.fillStyle = "#3a3446"; g.fillRect(x - 6, y + 18, 12, 12); }
  g.fillStyle = border; g.beginPath(); g.ellipse(512, 640, 250, 330, 0, 0, TAU); g.fill();
  g.fillStyle = "#e2b14a"; g.beginPath(); g.ellipse(512, 640, 200, 270, 0, 0, TAU); g.fill();
  g.fillStyle = field; g.beginPath(); g.ellipse(512, 640, 150, 210, 0, 0, TAU); g.fill();
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.fillStyle = k % 2 ? "#f1e2c0" : "#2f8a6a"; g.beginPath(); g.ellipse(512 + Math.cos(a) * 95, 640 + Math.sin(a) * 135, 26, 26, 0, 0, TAU); g.fill(); }
  g.fillStyle = "#f3c84a"; g.beginPath(); g.arc(512, 640, 46, 0, TAU); g.fill();
  for (let i = 0; i < 40; i++) { const x = U(r, 110, 914), y = U(r, 110, 1170); if (Math.hypot((x - 512) / 250, (y - 640) / 330) < 1.05) continue; g.fillStyle = ["#f1e2c0", "#2f8a6a", "#e2b14a", "#3f6fb5"][i % 4]; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 14, y); g.lineTo(x, y + 18); g.lineTo(x - 14, y); g.fill(); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.07)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1280), 3, 3); }
});
/** royal cloth: deep red with gold rosette rows and a scalloped gold fringe at the bottom */
const royalCloth = (key: string, base: string) => ctex("royal" + key, 512, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
  for (let x = 0; x < 512; x += 2) { const s = Math.sin((x / 512) * TAU * 6); g.fillStyle = s > 0 ? `rgba(255,230,200,${0.08 * s})` : `rgba(40,0,10,${-0.14 * s})`; g.fillRect(x, 0, 2, 1024); }
  for (let y = 80; y < 940; y += 110) for (let x = 40 + ((y / 110) % 2) * 42; x < 512; x += 84) {
    g.fillStyle = "#e9b84a"; for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 7, 7, 0, 0, TAU); g.fill(); }
    g.fillStyle = "#f7e3a0"; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
  }
  g.fillStyle = "#e9b84a"; g.fillRect(0, 960, 512, 64);
  for (let x = 0; x < 512; x += 32) { g.fillStyle = "#c98a2e"; g.beginPath(); g.arc(x + 16, 1000, 14, 0, Math.PI); g.fill(); }
});
/** striped awning cloth with a scalloped valance */
const valanceHD = (a: string, b: string) => ctex("valance" + a + b, 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 64, 0, 64, 150); }
  g.fillStyle = "#e9b84a"; g.fillRect(0, 140, 1024, 26);
  for (let x = 0; x < 1024; x += 64) { g.fillStyle = a; g.beginPath(); g.moveTo(x, 160); g.quadraticCurveTo(x + 32, 250, x + 64, 160); g.fill(); g.fillStyle = "#e9b84a"; g.beginPath(); g.arc(x + 32, 232, 10, 0, TAU); g.fill(); }
});
/** long wall banner: red / blue / green with a painted gold emblem and a fringe */
const wallBannerHD = (base: string) => ctex("wallBanner" + base, 256, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 1024);
  g.fillStyle = "#e9b84a"; g.fillRect(16, 0, 18, 1024); g.fillRect(222, 0, 18, 1024); g.fillRect(0, 60, 256, 20);
  g.fillStyle = "#f1e2c0"; g.beginPath(); g.ellipse(128, 300, 74, 74, 0, 0, TAU); g.fill();
  glyph(g, r, 128, 300, 110, "#3a3446");
  for (let k = 0; k < 4; k++) glyph(g, r, 128, 470 + k * 110, 70, "#f1e2c0");
  for (let x = 0; x < 256; x += 32) { g.fillStyle = "#e9b84a"; g.beginPath(); g.moveTo(x, 980); g.lineTo(x + 16, 1024); g.lineTo(x + 32, 980); g.fill(); }
});
/** a hanging cloth plane with soft folds, top edge at y = 0 */
const clothGeo = (w: number, h: number, folds = 6, depth = 0.08) => {
  const geo = new THREE.PlaneGeometry(w, h, 16, 8).translate(0, -h / 2, 0);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = -p.getY(i) / h; p.setZ(i, depth * (0.4 + t) * Math.sin((x / w) * folds * TAU)); }
  geo.computeVertexNormals();
  return geo;
};
/** every brazier placed (cast.ts draws the flames on them) */
export const BRAZIERS: [number, number, number][] = [];
/** bronze brazier on three legs */
const brazier = (b: Batch, x: number, y: number, z: number, s = 1) => {
  if (inTheWay(x - 0.5 * s, x + 0.5 * s, y, y + 1.3 * s, z - 0.5 * s, z + 0.5 * s, true)) return;
  const br = lam("bronze", () => ({ color: "#b8823a" })), dk = lam("bronzeDk", () => ({ color: "#7a5426" }));
  b.add(lathe([[0.05, 0], [0.42, 0.06], [0.55, 0.3], [0.5, 0.34]], 16), br, at(x, y + 0.9 * s, z, 0, s));
  b.add(lathe([[0.3, 0], [0.46, 0.05], [0.44, 0.1]], 16), lam("embers", () => ({ color: "#ff7a2a", emissive: new THREE.Color("#ff5a1a"), emissiveIntensity: 1.2 })), at(x, y + 1.12 * s, z, 0, s));
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 6).rotateZ(0.18).rotateY(-a).translate(Math.cos(a) * 0.28, 0.48, Math.sin(a) * 0.28), dk, at(x, y, z, 0, s)); }
  BRAZIERS.push([x, y + 1.25 * s, z]);
};
/** bundle of spears leaning in a rack, with a few round shields */
const spearRack = (b: Batch, x: number, z: number, yaw: number) => {
  if (inTheWay(x - 1.4, x + 1.4, 0, 3.2, z - 1.4, z + 1.4, true)) return;
  const wood = lam("spearWood", () => ({ color: "#8a5a34" })), tip = lam("spearTip", () => ({ color: "#c9ccd2" })), gold = lam("bannerGold", () => ({ color: "#c9a24e" }));
  b.add(boxGeo(V(-1.2, 1.0, -0.06), V(1.2, 1.12, 0.06)), wood, at(x, 0, z, yaw));
  for (let k = 0; k < 7; k++) {
    const dx = -1.0 + k * 0.33, m = at(x, 0, z, yaw).multiply(new THREE.Matrix4().makeRotationX(-0.18));
    b.add(new THREE.CylinderGeometry(0.025, 0.03, 2.9, 6).translate(dx, 1.45, 0), wood, m);
    b.add(new THREE.ConeGeometry(0.06, 0.32, 6).translate(dx, 3.05, 0), tip, m);
    b.add(new THREE.SphereGeometry(0.06, 8, 6).translate(dx, 0.04, 0), gold, m);
  }
  const shield = lam("wickerShield", () => ({ map: tentHD("#c9a05a", "#b88a48") }));
  for (const dx of [-0.7, 0.5]) b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 18).rotateX(Math.PI / 2 - 0.2).translate(dx, 0.62, 0.32), shield, at(x, 0, z, yaw));
};
/** wooden chest with gold bands */
const chest = (b: Batch, x: number, z: number, yaw: number, s = 1) => {
  if (inTheWay(x - 0.7 * s, x + 0.7 * s, 0, 0.8 * s, z - 0.5 * s, z + 0.5 * s, true)) return;
  const w = lam("planksHD", () => ({ map: planksHD() })), g2 = lam("bannerGold", () => ({ color: "#c9a24e" }));
  b.add(boxGeo(V(-0.6, 0, -0.38), V(0.6, 0.6, 0.38), 1), w, at(x, 0, z, yaw, s));
  b.add(new THREE.CylinderGeometry(0.38, 0.38, 1.2, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0.6, 0), w, at(x, 0, z, yaw, s));
  for (const dx of [-0.45, 0, 0.45]) b.add(boxGeo(V(dx - 0.05, 0, -0.4), V(dx + 0.05, 0.62, 0.4)), g2, at(x, 0, z, yaw, s));
};
/** desert scatter: rocks and dry olive scrub (kept off the sight lines) */
const rock = (b: Batch, x: number, z: number, s: number, seed: number) => {
  if (inTheWay(x - s, x + s, 0, s, z - s, z + s, true)) return;
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position as THREE.BufferAttribute, r = rng(seed);
  for (let i = 0; i < p.count; i++) { const k = 0.8 + 0.35 * r(); p.setXYZ(i, p.getX(i) * k, Math.max(-0.2, p.getY(i)) * k * 0.6, p.getZ(i) * k); }
  g.computeVertexNormals();
  b.add(g, lam("rockHD", () => ({ map: stoneHD("rockHD", ["#c9a77a", "#bf9b6c", "#d2b388", "#b89060"], "#a3825a") })), at(x, 0, z, seed, s));
};

/** supply carts and chest piles on the plain (cast.ts keeps the army ranks off them) */
export const CARTS: [number, number, number][] = [[-30, 20, 0.6], [32, 14, -0.8], [-34, 44, 2], [36, 40, 1]];
export const CHESTS: [number, number][] = [[-29, 24], [30, 18], [-38, 8], [40, 4]];
export const dressSets = (b: Batch, kit: Kit, PY: THREE.Material) => {
  const r = rng(91);
  // ---- the king's pavilion (camp, behind KING_CAMP): carpets, gold poles, striped roof, royal curtains, throne ----
  const red = lam("royalRed", () => ({ map: royalCloth("red", "#9c2433"), side: THREE.DoubleSide })), blue = lam("royalBlue", () => ({ map: royalCloth("blue", "#2c3f8a"), side: THREE.DoubleSide }));
  const gold = lam("poleGold", () => ({ color: "#e2b14a" })), cz = 39;
  b.add(new THREE.PlaneGeometry(9, 12).rotateX(-Math.PI / 2).translate(0, 0.02, cz - 2), lam("carpetA", () => ({ map: carpetHD("A", "#a3283a", "#2c3f8a") })));
  for (const [dx, dz, yaw] of [[-6.5, 31, 0.3], [6.8, 33, -0.25]] as const) b.add(new THREE.PlaneGeometry(4, 5).rotateX(-Math.PI / 2).rotateY(yaw).translate(dx, 0.015, dz), lam("carpetB", () => ({ map: carpetHD("B", "#2c3f8a", "#a3283a") })));
  for (const x of [-4.2, 4.2]) for (const z of [cz - 3.6, cz + 4]) {
    b.add(lathe([[0.16, 0], [0.12, 0.2], [0.09, 0.3], [0.09, 5.2], [0.16, 5.3], [0.05, 5.6]], 12), gold, at(x, 0, z));
    b.add(new THREE.SphereGeometry(0.2, 12, 8), gold, at(x, 5.75, z));
  }
  const roof = new THREE.PlaneGeometry(9.2, 5.4, 1, 1);
  for (const s of [-1, 1]) b.add(roof.clone().rotateX(-Math.PI / 2 + s * 0.42).translate(0, 6.3, cz + 0.2 + s * 2.05), lam("tentRoyal", () => ({ map: rep(tentHD("#a3283a", "#f1e2c0"), 2, 1), side: THREE.DoubleSide })));
  const val = lam("valance", () => ({ map: valanceHD("#a3283a", "#f1e2c0"), alphaTest: 0.5, side: THREE.DoubleSide }));
  b.add(new THREE.PlaneGeometry(9.4, 1.1).translate(0, 4.8, cz - 3.62), val);
  for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(8, 1.1).rotateY(Math.PI / 2).translate(s * 4.6, 4.8, cz + 0.2), val);
  b.add(clothGeo(8.6, 5.2, 7, 0.1), red, at(0, 5.3, cz + 4.1));
  for (const s of [-1, 1]) { // side curtains drawn back to the front poles
    const g = clothGeo(2.2, 5.0, 4, 0.12).rotateY(s * 1.2);
    b.add(g, blue, at(s * 3.6, 5.2, cz - 3.3));
  }
  // throne + footstool on a dais
  b.add(boxGeo(V(-2, 0, cz + 1.2), V(2, 0.35, cz + 3.8), 1), lam("dais", () => ({ map: stoneHD("daisHD", ["#efe2c4", "#e6d6b2", "#f4e9d0", "#dccaa0"], "#b49a6a") })));
  b.add(boxGeo(V(-0.9, 0.35, cz + 2.2), V(0.9, 1.2, cz + 3.2)), gold);
  b.add(boxGeo(V(-0.9, 1.2, cz + 3.0), V(0.9, 3.4, cz + 3.3)), red);
  b.add(boxGeo(V(-1.0, 3.3, cz + 2.95), V(1.0, 3.55, cz + 3.35)), gold);
  for (const s of [-1, 1]) { b.add(boxGeo(V(s * 0.9 - 0.12, 0.35, cz + 2.2), V(s * 0.9 + 0.12, 1.75, cz + 3.2)), gold); b.add(new THREE.SphereGeometry(0.2, 10, 8), gold, at(s * 0.9, 1.9, cz + 2.25)); }
  for (const [x, z] of [[-3.2, cz - 3.2], [3.2, cz - 3.2], [-6.2, cz - 5.5], [6.4, cz - 6]] as const) brazier(b, x, 0, z, 1.1);
  for (const [x, z, yaw] of [[-7.5, cz + 1, 0.4], [7.8, cz + 2, -0.5]] as const) spearRack(b, x, z, yaw);
  for (const [x, z, yaw] of [[-5.6, cz + 2.5, 0.2], [-5.9, cz + 3.6, 0.5], [5.5, cz + 3.2, -0.3]] as const) chest(b, x, z, yaw, 1.1);
  for (const [x, z] of [[-5.2, cz - 3.9], [5.3, cz - 3.7]] as const) bannerProp(b, x < 0 ? "banner-gold" : "banner-red", x, 0, z, 6.2, 0);
  const tentCols: [string, string][] = [["#c8553a", "#f1e2c0"], ["#3f6fb5", "#f1e2c0"], ["#d9a33a", "#8c3b4a"], ["#2f8a6a", "#f1e2c0"]];
  for (let i = 0; i < 46; i++) { // dense ring of tents behind and beside the pavilion
    const a = U(r, -1.4, 1.4) + Math.PI / 2, d = U(r, 11, 34), x = Math.cos(a) * d * 1.2, z = cz + Math.sin(a) * d - 2;
    const s = U(r, 2.6, 4.2), [ca, cb] = tentCols[i % 4];
    if (inTheWay(x - s, x + s, 0, s * 1.4, z - s, z + s, true)) continue;
    b.add(new THREE.ConeGeometry(s, s * 1.25, 12, 1, true).translate(0, s * 0.62, 0), lam("tent" + ca, () => ({ map: tentHD(ca, cb), side: THREE.DoubleSide })), at(x, 0, z, U(r, 0, TAU)));
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6).translate(0, s * 1.25 + 0.5, 0), lam("staff", () => ({ color: "#8a5a34" })), at(x, 0, z));
    if (i % 3 === 0) bannerProp(b, ["banner-red", "banner-gold", "banner-blue"][i % 3 === 0 ? (i / 3) % 3 : 0], x + s + 0.6, 0, z, 5, U(r, 0, TAU));
  }
  // ---- the pharaoh's balcony on the wall walkway (WX): a kiosk of papyrus columns, a painted canopy, fans, braziers ----
  const WX = -50, colM = lam("columnHD", () => ({ map: columnHD() })), capM = lam("capitalHD", () => ({ map: capitalHD() }));
  const shaft = lathe([[0.42, 0], [0.42, 0.18], [0.32, 0.22], [0.3, 3.2], [0.28, 3.4]], 16), cap = lathe([[0.28, 0], [0.58, 0.5], [0.62, 0.7], [0.45, 0.76]], 16);
  for (const dx of [-2.6, 2.6]) for (const z of [-62.6, -66.8]) { b.add(shaft, colM, at(WX + dx, WALL_H, z)); b.add(cap, capM, at(WX + dx, WALL_H + 3.4, z)); }
  b.add(boxGeo(V(WX - 3.4, WALL_H + 4.15, -67.6), V(WX + 3.4, WALL_H + 4.6, -61.8), 2), lam("friezeHD", () => ({ map: friezeHD() })));
  b.add(boxGeo(V(WX - 3.7, WALL_H + 4.6, -67.9), V(WX + 3.7, WALL_H + 5.0, -61.5)), lam("wallTrim", () => ({ color: "#f0dcb0" })));
  b.add(new THREE.PlaneGeometry(6.6, 0.9).translate(WX, WALL_H + 3.9, -61.75), lam("valanceB", () => ({ map: valanceHD("#2c3f8a", "#f1e2c0"), alphaTest: 0.5, side: THREE.DoubleSide })));
  b.add(clothGeo(5.6, 3.6, 6, 0.08), blue, at(WX, WALL_H + 4.0, -67.2)); // back curtain of the kiosk
  b.add(new THREE.PlaneGeometry(5.6, 6.4).rotateX(-Math.PI / 2).translate(WX, WALL_H + 0.03, -64.7), lam("carpetC", () => ({ map: carpetHD("C", "#2c3f8a", "#a3283a") })));
  for (const dx of [-5.2, 5.4, -10, 10.5]) brazier(b, WX + dx, WALL_H, -64.8, 0.9);
  for (const dx of [-7.5, 7.8]) spearRack(b, WX + dx, -67.4, 0);
  // ---- the fortress foot: drain spouts, palm-log ladders, water jars and grain sacks stacked for the siege ----
  for (let x = -120, k = 0; x <= 120; x += 9, k++) {
    if (Math.abs(x) < 18) continue;
    b.add(boxGeo(V(x - 0.18, WALL_H - 2.2, WALL_Z), V(x + 0.18, WALL_H - 1.9, WALL_Z + 0.7)), lam("spout", () => ({ color: "#9a6c42" })));
    if (k % 3 === 0) { // a ladder of palm logs leaning on the wall
      const wood = lam("ladderWood", () => ({ color: "#8a5a34" })), m = at(x + 2, 0, WALL_Z + 1.4).multiply(new THREE.Matrix4().makeRotationX(-0.16));
      for (const dx of [-0.35, 0.35]) b.add(new THREE.CylinderGeometry(0.06, 0.07, 8.5, 6).translate(dx, 4.25, 0), wood, m);
      for (let y = 0.5; y < 8.2; y += 0.6) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.75, 5).rotateZ(Math.PI / 2).translate(0, y, 0), wood, m);
    }
    if (k % 2 === 1) for (let j = 0; j < 4; j++) pot(b, x - 1 + j * 0.7, 0, WALL_Z + 1.2 + (j % 2) * 0.5, 0.9 + 0.2 * (j % 2), j % 2 ? "#b8643a" : "#c98d5e");
  }
  void PY;
  // ---- the plain: rocks, scrub, carts, supply piles, palm groves off the battle lanes ----
  for (let i = 0; i < 120; i++) {
    const x = U(r, -70, 70), z = U(r, -54, 60);
    if (Math.abs(x) < 26 && z > -50 && z < 32) continue; // battle lanes + ranks stay clear
    if (r() < 0.6) rock(b, x, z, U(r, 0.3, 1.1), i); else addVeg(b, "bush", x, 0, z, U(r, 0.6, 1.3), i * 13, 1);
  }
  for (let i = 0; i < 40; i++) { const x = U(r, -26, 26), z = U(r, -32, 4); if (Math.abs(x) < 3 && z > -12) continue; if (r() < 0.7) rock(b, x, z, U(r, 0.12, 0.3), 500 + i); }
  for (const [x, z, yaw] of CARTS) if (kit.cart) prop(b, kit, "cart", x, 0, z, 2.2, yaw);
  for (const [x, z] of CHESTS) { chest(b, x, z, 0.3, 1.2); chest(b, x + 1.6, z + 0.4, -0.2, 1.1); }
  for (let i = 0; i < 30; i++) { const side = i % 2 ? 1 : -1; palm(b, side * U(r, 28, 46), U(r, -58, -49), U(r, 8, 12), 700 + i); } // behind the deepened Egyptian line
};
