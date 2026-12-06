// Edison vs Tesla, take K's set (storyboard v2 card K: "a room modern time where a person is playing with the candle flame"),
// built 2026-11-13 overnight; the room's dressing is MINE, for the user's verdict. A small modern bedroom at night, far from
// every other set (local origin MR): the guy's desk faces the room (he sits behind it, facing the lens), a jar candle at its
// front edge, a laptop off to his left, a desk lamp, a mug, a phone; behind him a window onto a night city, posters, a shelf
// with books and a violet LED strip, the end of his bed.
import * as THREE from "three";
import type { V3 } from "../../engine/math";
import { Batch, V, lam } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { box, rod, lathe, at, Tm, TAU, glowMat } from "./props";
import { phLam, ASSETS } from "./assets";

export const MR: V3 = [400, 0, 400];
export const mr = (x: number, y: number, z: number): V3 => [MR[0] + x, MR[1] + y, MR[2] + z];
/** the room: x -2.3..2.3, z -2.1..2.6, ceiling 2.7; the desk centred at (0, 0), top 0.75, its front edge z +0.36 */
export const MROOM = { x0: -2.3, x1: 2.3, z0: -2.1, z1: 2.6, H: 2.7 };
export const DESK_TOP = 0.75;
/** the candle (local), its flame's base. Rework 2026-11-13 (notes 11-14): at the desk's BACK edge in front of his right hand
 *  (screen left), so his card sits at its depth with a small pull (the r1 front-edge candle needed a 0.75 m pull + a macro
 *  lens: he loomed inside the frame, clipped the desk and the flame floated off the wick) */
export const CANDLE: [number, number] = [0.24, -0.18]; // verifier r2: 0.32 stretched his arm into a long tube // user follow-up: beside his body (screen right), so the swipe never crosses his torso or face
export const FLAME_BASE = DESK_TOP + 0.13;
/** where the guy sits behind the desk (local), facing the lens side (+z) */
export const GUY_AT: [number, number] = [0, -0.55];

const posterTex = (k: number) => ctex("edPoster" + k, 256, 360, (g, r) => {
  const pals = [["#2a1e5c", "#ff5aa0", "#ffd36a"], ["#0e3a4a", "#4ad0c8", "#f2f2e8"], ["#5c1e1e", "#ffb03a", "#ffe9c8"]][k % 3];
  g.fillStyle = pals[0]; g.fillRect(0, 0, 256, 360);
  if (k === 0) { // a planet + rings
    g.fillStyle = pals[1]; g.beginPath(); g.arc(128, 150, 70, 0, TAU); g.fill();
    g.strokeStyle = pals[2]; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 150, 112, 26, -0.3, 0, TAU); g.stroke();
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,0.8)"; g.fillRect(r() * 256, r() * 360, 2, 2); }
  } else if (k === 1) { // a big lightning bolt
    g.fillStyle = pals[1]; g.beginPath(); g.moveTo(150, 30); g.lineTo(80, 190); g.lineTo(130, 190); g.lineTo(100, 330); g.lineTo(190, 150); g.lineTo(140, 150); g.lineTo(180, 30); g.fill();
  } else { // a sunset over waves
    const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, pals[0]); gr.addColorStop(0.6, pals[1]); gr.addColorStop(1, pals[0]); g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
    g.fillStyle = pals[2]; g.beginPath(); g.arc(128, 200, 50, Math.PI, 0); g.fill();
    g.strokeStyle = pals[2]; g.lineWidth = 4; for (let y = 220; y < 340; y += 18) { g.beginPath(); g.moveTo(30, y); g.lineTo(226, y); g.stroke(); }
  }
  g.fillStyle = pals[2]; g.font = "bold 30px Arial"; g.textAlign = "center"; g.fillText(["SPACE", "VOLT", "WAVES"][k % 3], 128, 345);
});
// user 2026-11-13: the sky is the user's sky_09 (a plane behind the window); only the skyline silhouette is painted, on a clear card
const cityTex = () => ctex("edNightCityK", 512, 384, (g, r) => {
  for (let i = 0; i < 18; i++) { const x = r() * 512, w = 30 + r() * 60, h = 90 + r() * 220; g.fillStyle = `rgb(${24 + r() * 20},${22 + r() * 20},${50 + r() * 30})`; g.fillRect(x, 384 - h, w, h);
    for (let y = 384 - h + 8; y < 380; y += 14) for (let xx = x + 5; xx < x + w - 6; xx += 10) if (r() < 0.35) { g.fillStyle = r() < 0.7 ? "#ffd98a" : "#9ad8ff"; g.fillRect(xx, y, 5, 7); } }
});
const screenTex = () => ctex("edLaptopScreen", 256, 160, (g) => {
  g.fillStyle = "#1c2a44"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#3a8ad8"; g.fillRect(12, 12, 232, 22);
  for (let i = 0; i < 6; i++) { g.fillStyle = ["#e8613a", "#4ad0c8", "#ffd36a"][i % 3]; g.fillRect(16 + (i % 3) * 78, 48 + Math.floor(i / 3) * 52, 66, 40); }
});

export type Modern = { candleLight: THREE.PointLight };
export const buildModern = (R: THREE.Object3D): Modern => {
  const g = new THREE.Group(); g.name = "edModern"; g.position.set(...MR); R.add(g);
  const b = new Batch(), m0 = new THREE.Matrix4(), { x0, x1, z0, z1, H } = MROOM, T = 0.15;
  const wallM = phLam("edModernWall", "modernWall", 1.6, 0, () => ({ color: "#5c6a9a" })), trim = lam("edModernTrim", () => ({ color: "#d8d2c8" }));
  // floor (the user's wood floor photo), ceiling, walls (back wall with the window opening)
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), phLam("edModernFloor", "darkWoodLight", 1.2, Math.PI / 2, () => ({ color: "#9a7050" })), Tm(0, 0, (z0 + z1) / 2));
  box(b, m0, x0 - T, H, z0 - T, x1 + T, H + 0.1, z1 + T, phLam("edModernCeil", "plasteredWall", 2, 0, () => ({ color: "#d8d8e0" })));
  const WX = [-0.9, 0.9], WY = [1.0, 2.2];
  box(b, m0, x0 - T, 0, z0 - T, WX[0], H, z0, wallM); box(b, m0, WX[1], 0, z0 - T, x1 + T, H, z0, wallM);
  box(b, m0, WX[0], 0, z0 - T, WX[1], WY[0], z0, wallM); box(b, m0, WX[0], WY[1], z0 - T, WX[1], H, z0, wallM);
  box(b, m0, x0 - T, 0, z0, x0, H, z1, wallM); box(b, m0, x1, 0, z0, x1 + T, H, z1, wallM); box(b, m0, x0 - T, 0, z1, x1 + T, H, z1 + T, wallM);
  box(b, m0, x0, 0, z0, x1, 0.1, z0 + 0.02, trim);
  box(b, m0, x0, 0, z0, x0 + 0.02, 0.1, z1, trim); box(b, m0, x1 - 0.02, 0, z0, x1, 0.1, z1, trim);
  // the window: frame, sill, the night city beyond (unlit picture), a thin blind half down
  box(b, m0, WX[0] - 0.06, WY[0] - 0.06, z0 - 0.02, WX[1] + 0.06, WY[0], z0 + 0.12, trim); box(b, m0, WX[0] - 0.06, WY[1], z0 - 0.02, WX[1] + 0.06, WY[1] + 0.06, z0 + 0.04, trim);
  for (const x of [WX[0] - 0.06, WX[1], -0.02]) box(b, m0, x, WY[0], z0 - 0.02, x + 0.06, WY[1], z0 + 0.04, trim);
  const nightSky = ASSETS.skyNight?.tex.clone(); if (nightSky) { nightSky.repeat.set(0.2, 0.3); nightSky.offset.set(0.32, 0.5); nightSky.needsUpdate = true; }
  b.add(new THREE.PlaneGeometry(6.0, 4.2), new THREE.MeshBasicMaterial({ map: nightSky, color: nightSky ? 0xffffff : 0x151a40 }), Tm(0, 1.9, z0 - 2.4));
  b.add(new THREE.PlaneGeometry(4.2, 3.0), new THREE.MeshBasicMaterial({ map: cityTex(), transparent: true, alphaTest: 0.05 }), Tm(0, 1.6, z0 - 1.2));
  for (let k = 0; k < 9; k++) box(b, m0, WX[0], WY[1] - 0.04 - k * 0.05, z0 + 0.05, WX[1], WY[1] - 0.025 - k * 0.05, z0 + 0.06, lam("edBlind", () => ({ color: "#efe9dc" })));
  // posters, a shelf with books + a violet LED strip under it
  for (const [k, x, y] of [[0, -1.6, 1.55], [1, 1.55, 1.6], [2, 1.55, 0.95]] as [number, number, number][])
    b.add(new THREE.PlaneGeometry(0.42, 0.59), lam("edPosterM" + k, () => ({ map: posterTex(k) })), Tm(x, y, z0 + 0.012));
  box(b, m0, -2.1, 2.05, z0, -1.0, 2.08, z0 + 0.25, trim);
  for (let i = 0; i < 9; i++) { const w = 0.04 + ((i * 7) % 3) * 0.012, h = 0.18 + ((i * 5) % 4) * 0.03; box(b, m0, -2.05 + i * 0.1, 2.08, z0 + 0.04, -2.05 + i * 0.1 + w, 2.08 + h, z0 + 0.22, lam("edBook" + (i % 4), () => ({ color: ["#c8322a", "#2f6a8a", "#e2b14a", "#3f7a4a"][i % 4] }))); }
  b.add(new THREE.BoxGeometry(1.1, 0.012, 0.012), glowMat([1.6, 0.5, 2.6]), Tm(-1.55, 2.04, z0 + 0.2));
  const led = new THREE.PointLight(new THREE.Color(0.7, 0.3, 1.0), 0.9, 4, 1.5); led.position.set(-1.55, 1.9, z0 + 0.4); g.add(led);
  // the end of his bed (right of the desk, against the right wall), a duvet + pillow
  box(b, m0, 1.2, 0, -1.2, 2.25, 0.32, 0.9, phLam("edBedFrame", "cherry", 0.8, 0, () => ({ color: "#4a3a32" })));
  box(b, m0, 1.2, 0.32, -1.2, 2.25, 0.5, 0.92, phLam("edDuvet", "herringbone", 0.5, 0, () => ({ color: "#e8a23a" })));
  // the desk: a white top on black steel legs; laptop (off to his left = screen right), lamp, mug, phone
  // user 2026-11-13 ("too much weird glow from the table, unrealistic textures"): a walnut top (the user's lacquered cherry
  // photo) instead of the glowing white one, and a front panel so his legs never show under it
  const D = phLam("edDeskTop", "deskWood", 0.9, Math.PI / 2, () => ({ color: "#6e4630" })), steel = lam("edDeskSteel", () => ({ color: "#2a2a32" }));
  box(b, m0, -0.75, DESK_TOP - 0.035, -0.36, 0.75, DESK_TOP, 0.36, D);
  box(b, m0, -0.72, 0.16, 0.3, 0.72, DESK_TOP - 0.035, 0.33, D);
  for (const [x, z] of [[-0.7, -0.31], [0.7, -0.31], [-0.7, 0.31], [0.7, 0.31]]) box(b, m0, x - 0.02, 0, z - 0.02, x + 0.02, DESK_TOP - 0.035, z + 0.02, steel);
  box(b, m0, -0.7, 0.1, -0.33, 0.7, 0.13, -0.29, steel);
  const lap = at(0.6, DESK_TOP, -0.06, -0.5); // moved right for the candle
  box(b, lap, -0.17, 0, -0.12, 0.17, 0.015, 0.12, phLam("edLaptop", "metalPlate", 0.3, 0, () => ({ color: "#b8bcc8" })));
  b.add(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ map: screenTex() }), new THREE.Matrix4().multiplyMatrices(lap, new THREE.Matrix4().makeRotationX(-0.25)).multiply(Tm(0, 0.12, -0.12)));
  const lamp = at(-0.6, DESK_TOP, -0.2, 0.6);
  b.add(lathe([[0.08, 0], [0.08, 0.02], [0.012, 0.025], [0, 0.03]], 16), steel, lamp);
  rod(b, lamp, V(0, 0.02, 0), V(0.05, 0.38, 0.02), 0.01, steel); rod(b, lamp, V(0.05, 0.38, 0.02), V(0.2, 0.42, 0.1), 0.01, steel);
  b.add(new THREE.ConeGeometry(0.07, 0.1, 16, 1, true), lam("edLampShade", () => ({ color: "#e8613a", side: THREE.DoubleSide })), lamp.clone().multiply(Tm(0.22, 0.4, 0.11)));
  const lampL = new THREE.PointLight(new THREE.Color(1, 0.78, 0.55), 0.7, 4, 1.6); // was 1.6: blew the desk out lampL.position.set(-0.4, DESK_TOP + 0.35, -0.08); g.add(lampL);
  b.add(lathe([[0.04, 0], [0.042, 0.09], [0, 0.09]], 16), lam("edMug", () => ({ color: "#4ad0c8" })), Tm(-0.38, DESK_TOP, 0.1));
  box(b, m0, 0.2, DESK_TOP, 0.12, 0.27, DESK_TOP + 0.008, 0.26, lam("edPhone", () => ({ color: "#1e1e26" })));
  // the pillar candle (cream wax, a dark wick) at the desk's back edge, in front of his right hand
  const cj = Tm(CANDLE[0], DESK_TOP, CANDLE[1]);
  b.add(lathe([[0.045, 0], [0.05, 0.005], [0.05, 0.11], [0.046, 0.115], [0, 0.115]], 20), lam("edCandleWax", () => ({ color: "#f4ead2" })), cj);
  rod(b, cj, V(0, 0.11, 0), V(0.003, 0.13, 0), 0.0025, steel);
  // his chair: a black desk chair behind the desk
  const seatM = phLam("edChairSeat", "fabricLeather", 0.4, 0, () => ({ color: "#26262e" }));
  box(b, m0, -0.24, 0.42, -0.78, 0.24, 0.5, -0.32, seatM);
  box(b, m0, -0.22, 0.5, -0.82, 0.22, 1.25, -0.76, seatM);
  rod(b, m0, V(0, 0, -0.55), V(0, 0.42, -0.55), 0.03, steel);
  b.build(g);
  const candleLight = new THREE.PointLight(new THREE.Color(1, 0.62, 0.3), 1.2, 3, 1.6); candleLight.position.set(...mr(CANDLE[0], FLAME_BASE + 0.08, CANDLE[1])); R.add(candleLight);
  return { candleLight };
};
