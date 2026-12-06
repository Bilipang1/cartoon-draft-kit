// Edison vs Tesla: place C (storyboard v2 card C, 2026-11-12) = an open-air town square, 1880s daytime: a wooden speaker's
// stage with bunting + the "AC KILLS" banner, a wired test seat under a sheet, side steps with a rail, and Harold P. Brown's
// open workshop beside the stage (doors open, workbench, tools, the chair being built). Built from out/edison/realrefs:
//  16 (Phoenix main street c.1888: two-storey brick + clapboard fronts, verandas and awnings, telegraph poles with crossarms,
//      pennant strings + red-white-blue swags across the street, a dirt street), 15 (Brown + Edison's 1888 death-current
//      test: the dynamo, the wired seat, the gentlemen in bowlers / top hats), 14 (Brown's portrait, for the cast).
// Everything sits at SQ (x -80): far enough from the chamber (x 0) and the hall (x 60) that no lens sees the others.
import * as THREE from "three";
import { Batch, V, lam } from "../../engine/build";
import { ctex, rep, cobbleHD, facadeHD, roofHD } from "../../engine/paint";
import { crate, bench, cart } from "../../engine/dress";
import { refTree } from "../../engine/trees3d";
import { mm } from "../../engine/kit3d";
import { TAU, Tm, at, box, boxSharp, rod, cable, lathe, beam, EM, electricChair, dynamo, R as rngOf } from "./props";
import { phLam } from "./assets";

/** the square's centre: the stage front middle sits here (world metres, y up, ground y 0) */
export const SQ: [number, number, number] = [-80, 0, 0];
const X = (x: number) => SQ[0] + x;
/** the stage (local to SQ): deck x -3.2..3.2, z -3.6..0, deck top y 1.1; the side steps go down off its +x end */
export const STG = { x0: -3.2, x1: 3.2, z0: -3.6, z1: 0, y: 1.1 };
/** the wired test seat on the stage (under the sheet), facing the crowd (+z); local */
// take C blocking (2026-11-12): seat + Edison at the steps end, so his rip -> steps -> workshop fits "helped ... built" (f448-514)
export const TEST_SEAT: [number, number, number] = [1.85, STG.y, -1.6];
/** Edison's spot on the stage (beside the seat, toward the steps); local */
export const EDISON_STAGE: [number, number, number] = [2.65, STG.y, -0.75]; // r4: nearer the top step (the workshop moved further out)
/** the front steps (user take C r2: the workshop moved front-right): five risers down off the apron toward +z at the
 *  stage's right end, x 2.3..3.2, z 0..1.5; local */
export const STEPS = { x0: 2.3, x1: 3.2, n: 5, run: 0.3 };
/** the workshop in its OWN frame: x 5.4..9.8 (depth, open at x0), z -4.2..0.8 (width) */
export const SHOP = { x0: 5.4, x1: 9.8, z0: -4.2, z1: 0.8, hFront: 3.5, hBack: 2.9 };
/** where the shop stands (user take C r2, "move the workshop"): at the front-right corner beside the crowd, opening toward
 *  -x (the crowd and the stage front), so the camera's one turn goes reveal -> the crowd's faces -> the workshop; its
 *  open-front middle at SQ-local (3.7, 4.0), the inside going back toward +x */
// r4 (user: "the garage is a bit too close to the stage"): ~0.8 m further out than r3; r5 (user: "the composition of the
// garage is weird"): the chair now sits at the middle of the opening, so the lens looks square into the shop with the chair
// centred, Edison left, Tesla right, the bench + tool rack + lantern behind
const SHOP_AT: [number, number] = [4.2, 2.4];
const shopM = () => Tm(SQ[0] + SHOP_AT[0], 0, SQ[2] + SHOP_AT[1]).multiply(Tm(-SHOP.x0, 0, -(SHOP.z0 + SHOP.z1) / 2));
/** a point of the shop's own frame -> SQ-local */
export const shopPt = (x: number, z: number): [number, number, number] => { const v = V(x, 0, z).applyMatrix4(shopM()); return [v.x - SQ[0], 0, v.z - SQ[2]]; };
/** the chair being built (shop frame (7.4, -1.6), facing out of the doors) -> SQ-local, facing +z like the chamber chair */
const SHOP_CHAIR_AT: [number, number] = [6.0, -1.7]; // just inside the opening, at its middle, facing out (-x): SQ-local (4.8, 2.4)
export const SHOP_CHAIR: [number, number, number] = shopPt(...SHOP_CHAIR_AT);
export const SHOP_CHAIR_YAW = 0;

// ---------------- painted surfaces ----------------
const dirtTex = () => ctex("sqDirt2", 1024, 1024, (g, r) => {
  g.fillStyle = "#ab9a8e"; g.fillRect(0, 0, 1024, 1024); // packed dirt, rose-tan (never lemon; LESSONS §5); a touch cooler under the golden sky_15
  for (let k = 0; k < 340; k++) { const l = r() < 0.5; g.fillStyle = `rgba(${l ? "236,222,206" : "120,96,90"},${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 90, 10 + r() * 50, r() * 3, 0, TAU); g.fill(); }
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(110,88,84,${0.05 + r() * 0.06})`; g.lineWidth = 6 + r() * 8; g.beginPath(); const y = r() * 1024; g.moveTo(0, y); g.bezierCurveTo(300, y + r() * 60 - 30, 700, y + r() * 60 - 30, 1024, y + r() * 40 - 20); g.stroke(); } // wheel ruts
  for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,74,70" : "246,236,224"},${0.25 + r() * 0.3})`; const s = 3 + r() * 5; g.fillRect(r() * 1024, r() * 1024, s, s * 0.8); } // pebbles >= 2 px (no speckle shimmer)
});
const boardTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => { // vertical board-and-batten walls, weathered paint
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) {
    g.fillStyle = `rgba(255,250,240,${0.04 + r() * 0.06})`; g.fillRect(x + 6, 0, 40, 512);
    g.fillStyle = "rgba(40,30,34,0.55)"; g.fillRect(x, 0, 4, 512); g.fillStyle = "rgba(255,245,230,0.22)"; g.fillRect(x + 4, 0, 3, 512);
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(60,44,40,${0.05 + r() * 0.06})`; g.fillRect(x + 8 + r() * 44, r() * 512, 2, 40 + r() * 120); }
  }
});
const bannerTex = () => ctex("sqBannerACKills", 1024, 300, (g) => {
  g.fillStyle = "#f3e8cc"; g.fillRect(0, 0, 1024, 300);
  g.strokeStyle = "#8e1a26"; g.lineWidth = 16; g.strokeRect(16, 16, 992, 268);
  g.fillStyle = "#8e1a26"; g.font = "bold 150px Georgia"; g.textAlign = "center"; g.fillText("A.C. KILLS!", 512, 178);
  g.fillStyle = "#1c1826"; g.font = "bold 46px Georgia"; g.fillText("THE WESTINGHOUSE CURRENT IS DEATH", 512, 250, 920); // fitted inside the border (verifier 2026-11-12: ran past it)
});
const shopSignTex = () => ctex("sqShopSign", 1024, 200, (g) => {
  g.fillStyle = "#2c3a5a"; g.fillRect(0, 0, 1024, 200);
  g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 176);
  // r5: Tesla builds the chair now (user pick), so the shop is his: Tesla Electric Light & Manufacturing (his real 1886 firm)
  g.fillStyle = "#f4ead2"; g.font = "bold 74px Georgia"; g.textAlign = "center"; g.fillText("TESLA ELECTRIC CO.", 512, 100, 960);
  g.font = "bold 46px Georgia"; g.fillStyle = "#e8c45a"; g.fillText("LIGHT & MANUFACTURING", 512, 160, 960);
});
const signTex = (key: string, text: string, bg: string, fg: string) => ctex("sqSign" + key, 1024, 160, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 160); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 1004, 140);
  g.fillStyle = fg; g.font = "bold 92px Georgia"; g.textAlign = "center"; g.fillText(text, 512, 115);
});
/** red-white-blue pennants on a string (realrefs 16) */
const pennantMat = (k: number) => lam("sqPennant" + k, () => ({ color: ["#c23a3e", "#f2ede2", "#2f4f9a"][k], side: THREE.DoubleSide }));
/** the swag over the stage apron: three bands, scalloped */
const swagTex = () => ctex("sqSwag", 512, 256, (g) => {
  const cols = ["#2f4f9a", "#f2ede2", "#c23a3e"];
  for (let k = 0; k < 3; k++) { g.fillStyle = cols[k]; g.beginPath(); g.moveTo(0, k * 60); g.quadraticCurveTo(256, 120 + k * 60, 512, k * 60); g.lineTo(512, (k + 1) * 60); g.quadraticCurveTo(256, 120 + (k + 1) * 60, 0, (k + 1) * 60); g.closePath(); g.fill(); }
  g.fillStyle = "#f2ede2"; for (let s = 0; s < 6; s++) { g.beginPath(); g.arc(30 + s * 90, 30, 7, 0, TAU); g.fill(); } // stars on the blue band
});

// ---------------- builders ----------------
const wood = () => phLam("propDarkWoodSqStage", "gate", 1.2, Math.PI / 2, () => ({ color: "#8a6446" }));
const deckMat = () => phLam("sqStageDeck", "stairPlanks", 1.4, 0, () => ({ color: "#8a7068" }));
const iron = () => lam("propSteelSqIron", () => ({ color: "#3e3a44" }));

/** a pennant string from a to b sagging dy, flags every 0.45 m */
const pennants = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, dy: number, seed: number) => {
  const n = Math.max(3, Math.round(a.distanceTo(c) / 0.45)), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(c, u); p.y -= dy * 4 * u * (1 - u); pts.push(p); }
  cable(b, pts, 0.008);
  const r = rngOf(seed);
  for (let i = 0; i < n; i++) {
    const p = pts[i].clone().lerp(pts[i + 1], 0.5), d = pts[i + 1].clone().sub(pts[i]).normalize(), s = 0.16;
    const g = new THREE.BufferGeometry().setFromPoints([p.clone().addScaledVector(d, -s), p.clone().addScaledVector(d, s), p.clone().add(V(0, -0.36, 0)).addScaledVector(d, 0.02 * (r() - 0.5))]);
    g.setIndex([0, 1, 2, 0, 2, 1]); g.computeVertexNormals(); b.add(g, pennantMat(i % 3), new THREE.Matrix4());
  }
};
/** a telegraph pole with two crossarms + glass insulators (realrefs 16) */
const pole = (b: Batch, x: number, z: number, h = 9) => {
  rod(b, new THREE.Matrix4(), V(x, 0, z), V(x, h, z), 0.13, wood(), 8);
  for (const y of [h - 0.4, h - 1.1]) { box(b, new THREE.Matrix4(), x - 1.2, y - 0.07, z - 0.07, x + 1.2, y + 0.07, z + 0.07, wood()); for (let k = -2; k <= 2; k++) if (k) b.add(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 8), lam("sqInsulator", () => ({ color: "#5c9a8c" })), Tm(x + k * 0.5, y + 0.13, z)); }
};
/** a cast-iron gas street lamp */
const gasLamp = (b: Batch, x: number, z: number) => {
  b.add(lathe([[0.16, 0], [0.12, 0.25], [0.06, 0.4], [0.05, 2.6], [0.09, 2.7], [0, 2.72]], 12), iron(), Tm(x, 0, z));
  b.add(new THREE.CylinderGeometry(0.2, 0.12, 0.45, 4).rotateY(Math.PI / 4), lam("sqLampGlass", () => ({ color: "#e8e2c8" })), Tm(x, 2.95, z));
  b.add(new THREE.ConeGeometry(0.27, 0.22, 4).rotateY(Math.PI / 4), iron(), Tm(x, 3.29, z));
  for (const s of [-1, 1]) box(b, new THREE.Matrix4(), x - 0.32, 2.4, z + s * 0.012 - 0.012, x + 0.32, 2.44, z + s * 0.012 + 0.012, iron()); // ladder bar
};
const barrel = (b: Batch, m: THREE.Matrix4) => {
  b.add(lathe([[0.25, 0], [0.29, 0.2], [0.31, 0.42], [0.29, 0.64], [0.25, 0.84], [0, 0.84]], 16), phLam("propDarkWoodBarrel", "darkWoodLight", 0.8, Math.PI / 2, () => ({ color: "#8e5c36" })), m);
  for (const y of [0.12, 0.72]) b.add(new THREE.TorusGeometry(y < 0.4 ? 0.28 : 0.275, 0.014, 5, 22).rotateX(Math.PI / 2), iron(), mm(m, Tm(0, y, 0)));
};
/** one 1880s commercial front facing +z in its local frame: brick or clapboard, a cornice, a sign board, an awning or a
 *  veranda on posts (realrefs 16); w x h, depth d behind the front */
const storefront = (b: Batch, m: THREE.Matrix4, w: number, h: number, d: number, k: number, sign: [string, string, string], veranda: boolean) => {
  const brick = k % 3 !== 1, key = `sqFront${k}_${w}_${h}`;
  const wallCol = ["#c98a6a", "#c9c3a8", "#a7b6c4", "#cf9f72", "#b9a4c0"][k % 5];
  const front = lam(key, () => ({ map: facadeHD(key, w, h, { wall: wallCol, shutter: ["#3f6a5a", "#5a4a7a", "#2f4f6a"][k % 3], door: true, brick }) }));
  const side = lam("sqSide" + k, () => ({ color: brick ? "#b26a52" : wallCol }));
  box(b, m, -w / 2, 0, -d, w / 2, h, -0.02, side);
  b.add(new THREE.PlaneGeometry(w, h), front, mm(m, Tm(0, h / 2, 0)));
  // cornice: a deep moulded band + brackets, a parapet with a pediment on every other one
  box(b, m, -w / 2 - 0.12, h - 0.1, -0.02, w / 2 + 0.12, h + 0.32, 0.38, EM.cream());
  for (let x = -w / 2 + 0.3; x <= w / 2 - 0.2; x += 0.9) box(b, m, x - 0.06, h - 0.45, 0, x + 0.06, h - 0.1, 0.32, EM.cream());
  box(b, m, -w / 2, h + 0.32, -0.3, w / 2, h + 0.9, 0.02, side);
  if (k % 2 === 0) b.add(new THREE.CylinderGeometry(1.0, 1.0, 0.25, 3, 1, false, -Math.PI / 6, (TAU / 3)).rotateX(Math.PI / 2).scale(1.3, 0.5, 1), EM.cream(), mm(m, Tm(0, h + 0.95, 0.0)));
  // the sign board over the shop door
  b.add(new THREE.PlaneGeometry(Math.min(w - 0.6, 4.2), 0.66), new THREE.MeshBasicMaterial({ map: signTex(sign[0], sign[0], sign[1], sign[2]) }), mm(m, Tm(0, 3.55, 0.06)));
  if (veranda) { // a deck on posts with a rail, pennants hung from it
    const D = 2.2, y = 3.2;
    box(b, m, -w / 2, y, 0, w / 2, y + 0.18, D, wood());
    box(b, m, -w / 2, y + 0.18, D - 0.06, w / 2, y + 1.05, D, lam("sqRailWhite", () => ({ color: "#efe6d2" })), 1);
    for (let x = -w / 2 + 0.15; x <= w / 2; x += w / Math.max(2, Math.round(w / 2.6))) b.add(lathe([[0.09, 0], [0.07, 0.2], [0.06, y - 0.2], [0.09, y]], 8), lam("sqPostWhite", () => ({ color: "#efe6d2" })), mm(m, Tm(x, 0, D - 0.12)));
    // red-white-blue swags along the rail (realrefs 16)
    for (let x = -w / 2; x < w / 2 - 0.5; x += 1.6) b.add(new THREE.PlaneGeometry(1.6, 0.8), lam("sqSwagM", () => ({ map: swagTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), mm(m, Tm(x + 0.8, y + 0.62, D + 0.02)));
  } else { // a striped awning
    const g = new THREE.PlaneGeometry(w - 0.4, 1.7); g.rotateX(-Math.PI / 2 + 0.42);
    b.add(g, lam("sqAwning" + (k % 3), () => ({ map: ctex("sqAwn" + (k % 3), 256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f2ede2" : ["#2f6a5a", "#a03a3e", "#2f4f9a"][k % 3]; c.fillRect(i * 32, 0, 32, 64); } }), side: THREE.DoubleSide })), mm(m, Tm(0, 2.95, 0.75)));
  }
  // a plinth step
  box(b, m, -w / 2, 0, 0, w / 2, 0.16, 0.4, lam("sqPlinth", () => ({ color: "#9a9088" })));
};

/** the wooden speaker's stage, its bunting, banner, steps + rail, the wired test seat (static: the sheet is posed per frame) */
const buildStage = (b: Batch) => {
  const m = Tm(SQ[0], 0, SQ[2]), { x0, x1, z0, z1, y } = STG;
  box(b, m, x0, y - 0.12, z0, x1, y, z1, deckMat(), 1.4);
  // trestle frame under the deck: posts + diagonal braces, a skirting board at the back
  for (let x = x0 + 0.1; x <= x1 - 0.05; x += (x1 - x0 - 0.2) / 4) for (const z of [z0 + 0.1, z1 - 0.1]) box(b, m, x - 0.07, 0, z - 0.07, x + 0.07, y - 0.12, z + 0.07, wood());
  for (let k = 0; k < 4; k++) { const xa = x0 + 0.1 + k * (x1 - x0 - 0.2) / 4, xb = xa + (x1 - x0 - 0.2) / 4; beam(b, m, V(xa, 0.12, z1 - 0.1), V(xb, y - 0.2, z1 - 0.1), 0.06, wood()); }
  box(b, m, x0, 0, z0, x1, y - 0.12, z0 + 0.03, wood());
  // red-white-blue swags along the apron + the side, a fringe board on top
  box(b, m, x0, y - 0.18, z1, x1, y, z1 + 0.04, lam("sqRailWhite", () => ({ color: "#efe6d2" })));
  for (let x = x0; x + 1.6 <= STEPS.x0 + 0.01; x += 1.6) b.add(new THREE.PlaneGeometry(1.6, 0.8), lam("sqSwagM", () => ({ map: swagTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), mm(m, Tm(x + 0.8, y - 0.55, z1 + 0.06))); // none over the front steps
  // the back: two poles carrying the banner + flag poles with pennants
  for (const s of [-1, 1]) rod(b, m, V(s * 2.9, y, z0 + 0.15), V(s * 2.9, y + 3.6, z0 + 0.15), 0.05, wood());
  b.add(new THREE.PlaneGeometry(5.6, 1.64), new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide }), mm(m, Tm(0, y + 2.55, z0 + 0.17))); // unlit: a lit sign goes grey in side sun (skill trap)
  for (const s of [-1, 1]) { rod(b, m, V(s * 3.15, y, z1 - 0.1), V(s * 3.15, y + 2.9, z1 - 0.1), 0.035, lam("sqPostWhite", () => ({ color: "#efe6d2" }))); b.add(new THREE.SphereGeometry(0.06, 10, 8), lam("propBrassSqFinial", () => ({ color: "#d4a640" })), mm(m, Tm(s * 3.15, y + 2.95, z1 - 0.1))); }
  pennants(b, V(X(-3.15), y + 2.85, SQ[2] - 0.1), V(X(3.15), y + 2.85, SQ[2] - 0.1), 0.55, 3);
  pennants(b, V(X(-2.9), y + 3.55, SQ[2] + z0 + 0.15), V(X(-3.15), y + 2.85, SQ[2] - 0.1), 0.2, 4);
  pennants(b, V(X(2.9), y + 3.55, SQ[2] + z0 + 0.15), V(X(3.15), y + 2.85, SQ[2] - 0.1), 0.2, 5);
  // front steps down off the apron (+z) at the right end (r4, user: "stairs feel disconnected with weird unreal textures"): a
  // real stage stair = two side stringers on the slope, thin plank treads in the deck's own planks at the deck's scale with a
  // nosing, closed risers, the top riser closing up to the apron board; a hand rail on the outer (+x) side
  const { x0: sx0, x1: sx1, n, run } = STEPS, hk = (k: number) => (y * (n - k - 1)) / n, zEnd = z1 + (n - 1) * run;
  for (let k = 0; k < n - 1; k++) {
    box(b, m, sx0 + 0.03, hk(k) - 0.05, z1 + k * run - 0.02, sx1 - 0.03, hk(k), z1 + (k + 1) * run + 0.03, deckMat(), 1.4); // tread
    box(b, m, sx0 + 0.05, hk(k + 1), z1 + (k + 1) * run - 0.02, sx1 - 0.05, hk(k) - 0.05, z1 + (k + 1) * run, wood()); // riser below its nose
  }
  box(b, m, sx0 + 0.05, hk(0), z1, sx1 - 0.05, y - 0.18, z1 + 0.02, wood()); // the top riser up to the apron board
  for (const sx of [sx0 + 0.03, sx1 - 0.03]) beam(b, m, V(sx, 0, zEnd + 0.08), V(sx, y - 0.04, z1), 0.06, wood(), 0.3); // stringers
  for (const [pz, py] of [[z1 + 0.05, y + 0.9], [zEnd + 0.05, 0.95]] as const) rod(b, m, V(sx1 + 0.03, pz > z1 + 0.1 ? 0 : y, pz), V(sx1 + 0.03, py, pz), 0.03, wood());
  rod(b, m, V(sx1 + 0.03, y + 0.9, z1 + 0.05), V(sx1 + 0.03, 0.95, zEnd + 0.05), 0.028, wood());
  // the wired test seat (Brown's 1888 demonstrations, realrefs 15): a plain oak armchair, a dynamo on a crate, cables
  const T = mm(m, at(TEST_SEAT[0], y, TEST_SEAT[2], 0, 0.86));
  electricChair(b, T);
  const D = mm(m, at(-2.55, y, -2.7, 0.4));
  box(b, D, -0.4, 0, -0.3, 0.4, 0.5, 0.3, lam("propDarkWoodSqCrate", () => ({ color: "#8e6a4a" })));
  dynamo(b, mm(D, Tm(0, 0.5, 0)), 0.8);
  cable(b, [V(X(-2.3), y + 0.7, -2.55), V(X(-1.6), y + 0.03, -2.35), V(X(1.2), y + 0.03, -1.95), V(X(1.6), y + 0.75, -1.75)], 0.016);
  // a lectern for the shouting (his speaking trumpet rests here before it is lifted)
  const L = mm(m, at(-0.4, y, -2.0, 0.3));
  b.add(lathe([[0.25, 0], [0.22, 0.05], [0.08, 0.12], [0.07, 0.95], [0.1, 1.0], [0, 1.0]], 16), EM.oak(), L);
  box(b, L, -0.32, 1.0, -0.22, 0.32, 1.06, 0.2, EM.oak()); box(b, L, -0.32, 1.06, -0.22, 0.32, 1.12, -0.14, EM.oak());
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.48, 6), lam("propSteelSqJug", () => ({ color: "#b6bcc4" })), mm(m, Tm(2.6, y + 0.24, -2.9))); // a water jug stand
};

/** Brown's open workshop (realrefs 15: Brown's own lab work; storyboard: "doors open, workbench, tools, half-built chair") */
const buildShop = (b: Batch) => {
  const m = shopM(), { x0, x1, z0, z1, hFront, hBack } = SHOP;
  const walls = lam("sqShopBoards", () => ({ map: rep(boardTex("sqShopBoardsT", "#7d8fa0"), 1, 1), userData: { tileM: 2.2 } }));
  const inner = lam("sqShopInner", () => ({ map: boardTex("sqShopInnerT", "#b49a80") }));
  // back wall (x1) + the two side walls, sloping lean-to roof (front higher), the front open with two doors swung out
  box(b, m, x1 - 0.12, 0, z0, x1, hBack, z1, walls, 2.2);
  for (const z of [z0, z1 - 0.12]) { box(b, m, x0, 0, z, x1, hBack, z + 0.12, walls, 2.2); const g = new THREE.BufferGeometry().setFromPoints([V(x0, hBack, z + 0.06), V(x1, hBack, z + 0.06), V(x0, hFront, z + 0.06)]); g.setIndex([0, 1, 2, 0, 2, 1]); g.computeVertexNormals(); b.add(g, walls, m); }
  box(b, m, x0 - 0.1, 0, z0, x0 + 0.1, hFront, z0 + 0.25, wood()); box(b, m, x0 - 0.1, 0, z1 - 0.25, x0 + 0.1, hFront, z1, wood()); // door posts
  box(b, m, x0 - 0.1, hFront - 0.5, z0, x0 + 0.1, hFront, z1, wood()); // header
  b.add(new THREE.PlaneGeometry(3.6, 0.7), new THREE.MeshBasicMaterial({ map: shopSignTex() }), mm(m, at(x0 - 0.12, hFront - 0.25, (z0 + z1) / 2, -Math.PI / 2)));
  const roofG = new THREE.PlaneGeometry(Math.hypot(x1 - x0 + 0.8, hFront - hBack), z1 - z0 + 0.6); roofG.rotateX(-Math.PI / 2); roofG.rotateZ(-Math.atan2(hFront - hBack, x1 - x0 + 0.8));
  b.add(roofG, lam("sqShopRoof", () => ({ map: rep(roofHD("#6a5a5e", true), 2, 2), side: THREE.DoubleSide })), mm(m, Tm((x0 + x1) / 2 - 0.2, (hFront + hBack) / 2 + 0.08, (z0 + z1) / 2)));
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), lam("sqShopFloor", () => ({ map: rep(boardTex("sqShopFloorT", "#8a7266"), 3, 3) })), mm(m, Tm((x0 + x1) / 2, 0.015, (z0 + z1) / 2)));
  b.add(new THREE.PlaneGeometry(z1 - z0 - 0.3, hBack - 0.1), inner, mm(m, at(x1 - 0.13, (hBack - 0.1) / 2, (z0 + z1) / 2, -Math.PI / 2))); // painted inner boards
  // the two doors swung open against the front (hinged on the posts, opened ~150 deg)
  // the stage-side door folds flat against the outer side wall (take C: at ~150 deg it walled off the steps from the doorway)
  for (const [z, s] of [[z0 - 0.06, -1], [z1 - 0.1, 1]] as const) { const D = mm(m, at(x0 - 0.05, 0, z, s > 0 ? -1.75 : 0)); box(b, D, 0, 0.05, -0.03, 1.15, 2.7, 0.03, walls, 2.2); for (const y of [0.5, 2.2]) box(b, D, 0.05, y, 0.03, 1.1, y + 0.12, 0.06, wood()); }
  // workbench along the back wall, a vice, tools on a rack, planks, sawhorses, a wire coil, a lantern
  const W = mm(m, at(x1 - 0.55, 0, -1.0, -Math.PI / 2));
  box(b, W, -1.4, 0.86, -0.35, 1.4, 0.94, 0.35, EM.oakLight());
  for (const [x, z] of [[-1.3, -0.28], [1.3, -0.28], [-1.3, 0.28], [1.3, 0.28]]) box(b, W, x - 0.05, 0, z - 0.05, x + 0.05, 0.86, z + 0.05, EM.oakLight());
  box(b, W, -1.3, 0.2, -0.28, 1.3, 0.24, 0.28, EM.oakLight());
  box(b, W, 0.9, 0.94, -0.1, 1.2, 1.08, 0.1, iron()); // vice
  for (let k = 0; k < 5; k++) box(b, W, -1.2 + k * 0.22, 0.94, -0.3 + (k % 2) * 0.1, -1.05 + k * 0.22, 0.97, 0.25, EM.oakLight()); // offcuts
  const rack = mm(m, at(x1 - 0.14, 1.5, -1.0, -Math.PI / 2));
  box(b, rack, -1.3, -0.05, 0, 1.3, 0.05, 0.05, wood());
  for (let k = 0; k < 7; k++) { const x = -1.1 + k * 0.36; rod(b, rack, V(x, 0.0, 0.05), V(x + 0.02 * (k % 2), -0.5 - 0.15 * (k % 3), 0.06), 0.014, k % 2 ? iron() : EM.oak()); if (k % 3 === 0) box(b, rack, x - 0.07, -0.55, 0.04, x + 0.07, -0.42, 0.08, iron()); } // saw, chisels, mallet heads
  for (const z of [0.0, 0.35]) for (let k = 0; k < 4; k++) box(b, m, x0 + 0.6, 0.02 + k * 0.06, z1 - 1.3 + z, x1 - 0.8, 0.07 + k * 0.06, z1 - 1.18 + z, EM.oakLight()); // a plank stack (the far side, clear of the chair + Edison)
  for (const z of [-0.2, 0.5]) { const S = mm(m, at(6.0, 0, z, 0.2)); for (const s of [-1, 1]) { beam(b, S, V(-0.35, 0, s * 0.2), V(0, 0.7, 0), 0.05, EM.oakLight()); beam(b, S, V(0.35, 0, s * 0.2), V(0, 0.7, 0), 0.05, EM.oakLight()); } box(b, S, -0.45, 0.68, -0.06, 0.45, 0.76, 0.06, EM.oakLight()); }
  b.add(new THREE.TorusGeometry(0.22, 0.06, 8, 20).rotateX(Math.PI / 2), EM.copper(), mm(m, Tm(x1 - 0.6, 0.07, z1 - 0.7)));
  barrel(b, mm(m, Tm(x1 - 0.5, 0, z0 + 0.5)));
  // the chair being built: the real Kemmler chair body, facing out of the doors (the match dissolve locks on it)
  electricChair(b, mm(m, at(SHOP_CHAIR_AT[0], 0, SHOP_CHAIR_AT[1], -Math.PI / 2)));
  // (wood chips fly as fx on the hammer strikes in the take: tiny inked chips on the floor read as black bugs, stills v3)
};

/** the whole place: ground, the ring of storefronts, poles + wires, bunting across, lamps, dressing, trees */
export const buildSquare = (R: THREE.Object3D) => {
  const b = new Batch();
  const m0 = new THREE.Matrix4();
  // ground: packed dirt in the middle, boardwalk / stone pavement in front of the shops
  b.add(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), lam("sqDirt", () => ({ map: rep(dirtTex(), 9, 9) })), Tm(SQ[0], 0, SQ[2]));
  const walk = phLam("sqWalk", "pavement", 2.0, 0, () => ({ map: rep(cobbleHD(), 4, 4) }));
  box(b, m0, X(-20), 0, -13.6, X(24), 0.12, -11.4, walk, 2);
  box(b, m0, X(-20), 0, 13.4, X(24), 0.12, 15.6, walk, 2);
  box(b, m0, X(-17.6), 0, -11.4, X(-15.4), 0.12, 13.4, walk, 2);
  box(b, m0, X(19.4), 0, -11.4, X(21.6), 0.12, 13.4, walk, 2);
  // the ring of fronts (back row behind the stage, the front row behind the crowd, the two sides)
  const SIGNS: [string, string, string][] = [["DRY GOODS", "#2c3a5a", "#f4ead2"], ["HOTEL", "#7e1a26", "#f4ead2"], ["HARDWARE", "#f4ead2", "#2c3a5a"], ["BANK", "#1f4a3a", "#e8c45a"],
    ["DRUGS", "#f4ead2", "#7e1a26"], ["SADDLERY", "#4a3324", "#f4ead2"], ["GROCER", "#2f5a7a", "#f4ead2"], ["TELEGRAPH", "#f4ead2", "#1c1826"], ["BAKERY", "#7a4a2a", "#f4ead2"], ["OPERA HOUSE", "#5a2a5a", "#e8c45a"]];
  let k = 0;
  const row = (x0: number, x1: number, z: number, yaw: number, deep = 9) => {
    for (let x = x0; x < x1 - 3;) { const w = 6 + (k % 3) * 1.6, h = 6.6 + ((k * 7) % 4) * 1.1; const c = Math.min(x + w / 2, x1 - w / 2);
      const m = yaw === 0 ? at(X(c), 0.12, z, 0) : yaw === Math.PI ? at(X(c), 0.12, z, Math.PI) : at(z, 0.12, c, yaw);
      storefront(b, m, w, h, deep, k, SIGNS[k % SIGNS.length], k % 3 === 0); x += w + 0.25; k++; }
  };
  row(-20, 26, -13.6, 0);              // behind the stage, facing +z
  row(-26, 20, 15.6, Math.PI);         // behind the crowd, facing -z
  row(-11, 13, X(-17.6), Math.PI / 2); // left, facing +x
  row(-13, 11, X(21.6), -Math.PI / 2); // right (behind the workshop), facing -x
  // telegraph poles + wires along both long sides, pennant strings across the square (realrefs 16)
  for (const z of [-10.6, 12.6]) for (let x = -14; x <= 18; x += 8) { pole(b, X(x), z); }
  for (let x = -14; x < 18; x += 8) for (const z of [-10.6, 12.6]) for (const y of [8.6, 7.9]) cable(b, [V(X(x), y + 0.1, z), V(X(x + 4), y - 0.3, z), V(X(x + 8), y + 0.1, z)], 0.008);
  for (let x = -14; x <= 18; x += 8) { pennants(b, V(X(x), 6.6, -10.6), V(X(x + 3), 6.4, 12.6), 1.1, 20 + x); }
  pennants(b, V(X(-15.4), 5.5, -6), V(X(19.4), 5.5, -6.5), 1.2, 41);
  pennants(b, V(X(-15.4), 5.8, 6), V(X(19.4), 5.6, 7), 1.3, 42);
  // gas lamps, a water trough + hitching rail, barrels, crates, a wagon, benches, trees
  for (const [x, z] of [[-13, -9.8], [-6, 11.8], [5, 11.8], [16, -9.8], [-13, 10.8], [17, 9.8]]) gasLamp(b, X(x), z);
  const trough = at(X(-12.2), 0, 3.5, Math.PI / 2);
  box(b, trough, -1.0, 0.2, -0.3, 1.0, 0.6, 0.3, EM.oakLight()); b.add(new THREE.PlaneGeometry(1.9, 0.5).rotateX(-Math.PI / 2), lam("sqTroughWater", () => ({ color: "#5a8aa0" })), mm(trough, Tm(0, 0.55, 0)));
  for (const s of [-1, 1]) rod(b, trough, V(s * 1.6, 0, 0.8), V(s * 1.6, 1.05, 0.8), 0.06, wood());
  rod(b, trough, V(-1.6, 1.0, 0.8), V(1.6, 1.0, 0.8), 0.05, wood());
  for (const [x, z, s] of [[-14.2, -8.6, 0], [-13.6, -8.0, 1], [18.2, -7.4, 2], [18.6, 8.2, 3], [-14.6, 8.8, 4], [4.2, -6.4, 5], [10.4, 3.4, 6]] as const) barrel(b, at(X(x), 0, z, s));
  crate(b, X(-4.6), 0, -4.6, 0.3); crate(b, X(-4.0), 0, -4.9, 0.1, 0.5); crate(b, X(11.2), 0, 2.6, -0.2); crate(b, X(11.0), 0.6, 2.7, 0.4, 0.45);
  cart(b, X(14.5), 0, 9.5, 2.4); cart(b, X(-12.5), 0, -6.5, 0.6);
  bench(b, X(-9), 0.12, 13.1, 0); bench(b, X(9), 0.12, 13.1, 0); bench(b, X(-15.0), 0.12, -2, Math.PI / 2);
  for (const [x, z, h, s] of [[-11.5, -9.2, 7.5, 1], [15.5, 11.4, 6.8, 2], [-9.5, 11.8, 6.2, 3], [13.8, -9.4, 7.0, 4]] as const) refTree(b, "oak", X(x), 0, z, h, s);
  buildStage(b);
  buildShop(b);
  const g = new THREE.Group(); g.name = "edSquare"; R.add(g); b.build(g);
  // a lantern hung from the workshop's roof beam: a warm pool on the chair + the bench (the inside sat in flat blue shade)
  const lp = V(7.0, 2.55, -1.4).applyMatrix4(shopM());
  const lb = new Batch(); rod(lb, new THREE.Matrix4(), V(lp.x, lp.y + 0.25, lp.z), V(lp.x, 3.2, lp.z), 0.008, iron());
  lb.add(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 8), lam("sqLanternGlass", () => ({ color: "#f6dca0", emissive: new THREE.Color("#f6c070"), emissiveIntensity: 0.9 })), Tm(lp.x, lp.y, lp.z));
  lb.add(new THREE.ConeGeometry(0.13, 0.1, 8), iron(), Tm(lp.x, lp.y + 0.17, lp.z)); lb.build(g);
  const pl = new THREE.PointLight(new THREE.Color(1, 0.78, 0.5), 2.2, 6.5, 1.4); pl.position.copy(lp).add(V(0, -0.2, 0)); g.add(pl);
  return g;
};
