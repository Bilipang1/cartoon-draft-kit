// Ghost Army v5 set dressing (2026-11-15, user: "more placeholders", "the café needs a proper build", "too generic"):
// the user's models (Tiger I, MG34, Panzerfaust, beer bottles) + engine kit placeholders (tents, crates, trestle tables),
// so each place reads as ITS place: the German gun line, the command post, the Ghost Army's art camp, the café.
import * as THREE from "three";
import { Batch, V, lam } from "../../engine/build";
import { tent, crates, stick } from "../../engine/dress";
import { trestleTable } from "../../engine/kit3d";
import { ctex } from "../../engine/paint";
import { hAt, WATER_Y } from "./set";
import { ASSETS } from "./assets";
import { CAFE, PA } from "./props";

type Kind = keyof typeof ASSETS.props;
/** a clone of one of the user's models, standing on the ground (vehicles) or placed at y (props) */
const model = (R: THREE.Object3D, kind: Kind, x: number, y: number, z: number, yaw: number, e = new THREE.Euler()) => {
  const src = ASSETS.props[kind]; if (!src) return null;
  const g = src.clone(); g.position.set(x, y, z); g.rotation.set(e.x, yaw, e.z); g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); R.add(g); return g;
};
const box = (b: Batch, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, yaw = 0) =>
  b.add(new THREE.BoxGeometry(w, h, d).rotateY(yaw), m, new THREE.Matrix4().makeTranslation(x, y + h / 2, z));
/** a sandbag U facing -z (the river), open at the back */
const sandbagU = (b: Batch, x: number, z: number, w = 2.2) => {
  const bag = lam("ghostSandbagV5", () => ({ color: "#b8a67c" })), y = hAt(x, z);
  for (let c = 0; c < 2; c++) for (let i = 0; i < 6; i++) {
    const t = -1 + (2 * i) / 5, px = x + t * w / 2, pz = z - 0.55 + 0.45 * t * t;
    b.add(new THREE.SphereGeometry(0.32, 10, 6).scale(1.25, 0.5, 0.75), bag, new THREE.Matrix4().makeTranslation(px, y + 0.15 + c * 0.28, pz));
  }
};
/** a painted sign on two posts (in-world text only, CORE §4) */
const sign = (b: Batch, text: string, x: number, z: number, yaw: number, w = 1.6, h = 0.5, bg = "#e8dcc0", fg = "#2a2220") => {
  const t = ctex("ghostSign_" + text, 512, 160, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(6, 6, 500, 148);
    g.fillStyle = fg; g.font = "bold 72px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 84); });
  const y = hAt(x, z), wood = lam("ghostSignPost", () => ({ color: "#6e5040" }));
  b.add(new THREE.PlaneGeometry(w, h).rotateY(yaw), lam("ghostSignFace_" + text, () => ({ map: t, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(x, y + 1.6, z));
  for (const s of [-1, 1]) box(b, wood, 0.08, 1.85, 0.08, x + s * (w / 2 - 0.1) * Math.cos(yaw), y, z - s * (w / 2 - 0.1) * Math.sin(yaw));
};


/** v8 (user #50 "the world here looks stupid, no uniqueness"): the Ghost Army's HQ yard (the real unit: the 23rd Headquarters
 *  Special Troops: artists, sonic deception, rubber dummies) in front of the far village: the generals' map table under a camo
 *  net, a US flag, the unit sign, easels with dummy-tank designs, loudspeaker horns, a half-pumped dummy Sherman, stencilled
 *  crates, a radio mast, tents and sandbags */
const dressHQ = (R: THREE.Object3D, b: Batch) => {
  const y = (x: number, z: number) => hAt(x, z), wood = lam("ghostHQWood", () => ({ color: "#7a5a3e" })), pole = lam("ghostHQPole", () => ({ color: "#5a4636" }));
  // the map table + the camo net over it on four poles
  trestleTable(b, new THREE.Matrix4().makeTranslation(2.6, y(2.6, -138.0), -138.0), 1.8, 0.8);
  b.add(new THREE.PlaneGeometry(1.3, 0.7).rotateX(-Math.PI / 2).rotateY(-0.06), lam("ghostMap", () => ({ color: "#e8dcb4" })), new THREE.Matrix4().makeTranslation(2.5, y(2.6, -138) + 0.79, -138));
  const net = ctex("ghostCamoNet", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const c = ["#5f6b3c", "#7a7a48", "#4a5530", "#8a7a52"];
    for (let i = 0; i < 260; i++) { const a = Math.sin(i * 12.9898) * 43758.5, r = a - Math.floor(a), q = Math.sin(i * 78.233) * 12543.1, w = q - Math.floor(q);
      g.fillStyle = c[i % 4]; g.beginPath(); g.ellipse(r * 256, w * 256, 9 + 8 * r, 6 + 5 * w, r * 3, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = "#3a3a2a"; g.lineWidth = 2; for (let i = 0; i <= 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
  b.add(new THREE.PlaneGeometry(4.8, 4.4, 6, 6).rotateX(-Math.PI / 2), lam("ghostCamoNetM", () => ({ map: net, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(2.6, y(2.6, -138.4) + 2.75, -138.4));
  for (const [px, pz] of [[0.3, -136.3], [4.9, -136.3], [0.3, -140.5], [4.9, -140.5]]) stick(b, V(px, y(px, pz), pz), V(px, y(px, pz) + 2.8, pz), 0.05, pole);
  // the US flag (48 stars) on its pole
  const flag = ctex("ghostUSFlag", 380, 200, (g) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b8302c"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
    g.fillStyle = "#2c3a6a"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f0e6"; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc(10 + c * 19, 10 + r * 17.6, 3.2, 0, Math.PI * 2); g.fill(); } });
  stick(b, V(-1.4, y(-1.4, -140.2), -140.2), V(-1.4, y(-1.4, -140.2) + 6.2, -140.2), 0.06, lam("ghostFlagPole", () => ({ color: "#d8d4c8" })));
  const fg = new THREE.PlaneGeometry(1.6, 0.85, 8, 1); { const p = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin((p.getX(i) + 0.8) * 3.2)); } // a wind ripple
  b.add(fg, lam("ghostUSFlagM", () => ({ map: flag, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(-0.58, y(-1.4, -140.2) + 5.7, -140.2));
  // the unit's sign over the yard (in-world text)
  const signT = ctex("ghostHQSign", 512, 220, (g) => { g.fillStyle = "#2f3a2a"; g.fillRect(0, 0, 512, 220); g.strokeStyle = "#e8d8a8"; g.lineWidth = 8; g.strokeRect(10, 10, 492, 200);
    g.fillStyle = "#f2e2b0"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 74px Georgia, serif"; g.fillText("23rd HQ", 256, 72); g.font = "bold 50px Georgia, serif"; g.fillText("SPECIAL TROOPS", 256, 152); });
  b.add(new THREE.PlaneGeometry(2.0, 0.86).rotateY(-0.09), lam("ghostHQSignM", () => ({ map: signT, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(8.4, y(8.4, -141) + 2.1, -141));
  for (const sx of [-0.85, 0.85]) stick(b, V(8.4 + sx, y(8.4, -141), -141 - 0.08 * sx), V(8.4 + sx, y(8.4, -141) + 2.55, -141 - 0.08 * sx), 0.05, wood);
  // the artists' easels: dummy-tank designs (the Ghost Army were painters, designers, set builders)
  const sketch = ctex("ghostEaselTank", 256, 200, (g) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 256, 200); g.fillStyle = "#6a7448"; g.fillRect(40, 100, 170, 46); g.fillRect(90, 74, 80, 30); g.fillRect(170, 84, 70, 8);
    g.fillStyle = "#3a3a32"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(56 + i * 28, 152, 12, 0, Math.PI * 2); g.fill(); } g.fillStyle = "#2a2a22"; g.font = "bold 22px Arial"; g.fillText("M4 DUMMY", 70, 40);
    g.strokeStyle = "#c83c34"; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 60); g.lineTo(220, 60); g.stroke(); });
  for (const [ex, ez, yaw] of [[-1.9, -134.6, 0.5], [-0.5, -133.5, 0.25]] as const) { const ey = y(ex, ez);
    for (const [dx, dz] of [[-0.3, 0.12], [0.3, 0.12], [0, -0.3]]) stick(b, V(ex + dx, ey, ez + dz), V(ex, ey + 1.7, ez), 0.025, wood);
    b.add(new THREE.PlaneGeometry(0.85, 0.66).rotateX(-0.12).rotateY(yaw), lam("ghostEaselM", () => ({ map: sketch, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(ex, ey + 1.25, ez + 0.13));
    b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), lam("ghostPaint1", () => ({ color: "#c83c34" })), new THREE.Matrix4().makeTranslation(ex + 0.4, ey + 0.07, ez + 0.3)); }
  // sonic deception: loudspeaker horns on a stand, aimed at the river
  { const sx = 10.8, sz = -138.4, sy = y(sx, sz), horn = lam("ghostHorn", () => ({ color: "#4a5238", side: THREE.DoubleSide }));
    box(b, lam("ghostAmp", () => ({ color: "#3e4632" })), 1.1, 0.9, 0.7, sx, sy, sz);
    for (const [hx, hy] of [[-0.35, 1.3], [0.35, 1.3], [0, 1.85]]) b.add(new THREE.ConeGeometry(0.42, 0.9, 16, 1, true).rotateX(-Math.PI / 2), horn, new THREE.Matrix4().makeTranslation(sx + hx, sy + hy, sz + 0.55));
    stick(b, V(sx, sy + 0.9, sz), V(sx, sy + 1.9, sz), 0.04, pole); }
  // a half-pumped dummy Sherman, sagging, its hose to a pump
  if (ASSETS.sherman) { const m = new THREE.Mesh(ASSETS.sherman, lam("ghostRubberTank", () => ({ color: "#6e7a4c" }))); m.position.set(13.2, y(13.2, -145.5) - 0.02, -145.5); m.rotation.set(0, 0.4, 0.05); m.scale.set(1.08, 0.5, 1.12); m.castShadow = true; R.add(m); }
  stick(b, V(10.9, y(10.9, -143.2) + 0.08, -143.2), V(12.0, y(12, -144.4) + 0.3, -144.4), 0.04, lam("ghostHose", () => ({ color: "#2a2a26" })));
  box(b, lam("ghostCompressor", () => ({ color: "#4a5a3a" })), 0.8, 0.6, 0.5, 10.5, y(10.5, -142.9), -142.9, 0.3);
  // stencilled crates (in-world text)
  const crateT = ctex("ghostDummyCrate", 256, 128, (g) => { g.fillStyle = "#7a6a46"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#3a3222"; for (let i = 0; i <= 4; i++) g.fillRect(0, i * 32 - 1, 256, 3);
    g.fillStyle = "#f0e8d0"; g.font = "bold 30px Arial"; g.textAlign = "center"; g.fillText("RUBBER", 128, 54); g.font = "bold 22px Arial"; g.fillText("DUMMY M4 - FRAGILE", 128, 92); });
  const cm = lam("ghostDummyCrateM", () => ({ map: crateT }));
  for (const [cx, cz, cyy, yaw] of [[6.4, -139.6, 0, 0.1], [7.5, -139.8, 0, -0.15], [6.9, -139.7, 0.62, 0.05]]) b.add(new THREE.BoxGeometry(1.0, 0.62, 0.7).rotateY(yaw), cm, new THREE.Matrix4().makeTranslation(cx, y(cx, cz) + cyy + 0.31, cz));
  // the radio mast with guy wires, tents, sandbags
  { const mx = -3.4, mz = -142.5, my = y(mx, mz), wire = lam("ghostWire", () => ({ color: "#2a2a2a" }));
    stick(b, V(mx, my, mz), V(mx, my + 8, mz), 0.05, pole); for (const [gx, gz] of [[-2.5, 1.5], [2.5, 1.5], [0, -2.8]]) stick(b, V(mx, my + 7.6, mz), V(mx + gx, y(mx + gx, mz + gz), mz + gz), 0.008, wire); }
  tent(b, -7.0, y(-7, -140), -140, 0.25, 4.0, 5.0, 2.5, 2); tent(b, 18.5, y(18.5, -139), -139, -0.3, 3.6, 4.6, 2.4, 1);
  sandbagU(b, -3.8, -131.6, 2.4); sandbagU(b, 17.2, -132.5, 2.2);
  crates(b, -2.6, y(-2.6, -138.6), -138.6, 0.4, 41);
  // ---- v11 (#86 "too empty, no trees and props"): a working art camp. Trees, hedges + grass are in set.ts (HQ yard);
  // here: dummy Shermans being painted behind the generals (one under a camo net), oil drums + jerry cans, a tent row, paint
  // pots + a rolled canvas in the foreground, a clothes line of uniforms, a signpost, pallets of crates, a lamp post, a bench
  if (ASSETS.sherman) for (const [tx, tz, yaw, sy] of [[-4.6, -147.0, 0.25, 1], [6.2, -149.0, -0.35, 1], [-12.5, -144.5, 0.9, 0.62]] as const) {
    const m = new THREE.Mesh(ASSETS.sherman, lam("ghostRubberTank2", () => ({ color: "#6e7a4c" }))); m.position.set(tx, y(tx, tz) - 0.02, tz); m.rotation.set(0, yaw, 0); m.scale.set(1, sy, 1); m.castShadow = true; R.add(m); }
  b.add(new THREE.PlaneGeometry(7.2, 4.6, 6, 6).rotateX(-Math.PI / 2).rotateY(0.25), lam("ghostCamoNetM", () => ({ map: net, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(-4.6, y(-4.6, -147) + 3.3, -147));
  for (const [px, pz] of [[-8.0, -145.0], [-1.2, -145.0], [-8.0, -149.2], [-1.2, -149.2]]) stick(b, V(px, y(px, pz), pz), V(px, y(px, pz) + 3.3, pz), 0.05, pole);
  // ladders + paint pots by the tanks being painted
  for (const [lx, lz] of [[-2.6, -145.6], [4.0, -147.4]] as const) { const ly = y(lx, lz); for (const s of [-0.22, 0.22]) stick(b, V(lx + s, ly, lz), V(lx + s * 0.8, ly + 2.4, lz - 0.7), 0.03, wood);
    for (let r = 1; r < 7; r++) stick(b, V(lx - 0.22 + 0.006 * r, ly + r * 0.34, lz - r * 0.1), V(lx + 0.22 - 0.006 * r, ly + r * 0.34, lz - r * 0.1), 0.02, wood); }
  const paintC = ["#f4f2ea", "#c83c34", "#5f6b3c", "#e8b84a"], can = (x: number, z: number, i: number, s = 1) => {
    b.add(new THREE.CylinderGeometry(0.12 * s, 0.12 * s, 0.22 * s, 12), lam("ghostTin", () => ({ color: "#9a9a92" })), new THREE.Matrix4().makeTranslation(x, y(x, z) + 0.11 * s, z));
    b.add(new THREE.CircleGeometry(0.105 * s, 12).rotateX(-Math.PI / 2), lam("ghostPaintTop" + (i % 4), () => ({ color: paintC[i % 4] })), new THREE.Matrix4().makeTranslation(x, y(x, z) + 0.222 * s, z)); };
  for (let i = 0; i < 9; i++) can(-3.6 + (i % 3) * 0.3 + (i > 5 ? 6.8 : 0), -145.0 - Math.floor(i / 3) * 0.28, i);
  // the foreground (the generals' lens): paint pots, a bucket of brushes, a rolled canvas, a folded net
  for (let i = 0; i < 4; i++) can(4.7 + (i % 2) * 0.3, -135.1 - Math.floor(i / 2) * 0.28, i + 1);
  b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 12), lam("ghostBucket", () => ({ color: "#6a6e6a" })), new THREE.Matrix4().makeTranslation(5.2, y(5.2, -134.7) + 0.15, -134.7));
  for (let i = 0; i < 4; i++) stick(b, V(5.2 + (i - 1.5) * 0.04, y(5.2, -134.7) + 0.2, -134.7), V(5.2 + (i - 1.5) * 0.09, y(5.2, -134.7) + 0.55, -134.7 + (i % 2) * 0.05), 0.012, wood);
  // oil drums + jerry cans
  const drum = lam("ghostDrum", () => ({ color: "#4e5a3a" })), hoop = lam("ghostDrumHoop", () => ({ color: "#2e3426" })), jerry = lam("ghostJerry", () => ({ color: "#5a6640" }));
  for (const [dx, dz] of [[-2.2, -142.6], [-1.55, -142.9], [-1.9, -142.0], [16.4, -135.2], [17.0, -135.6], [-9.2, -132.0]] as const) { const dy = y(dx, dz);
    b.add(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16), drum, new THREE.Matrix4().makeTranslation(dx, dy + 0.44, dz)); for (const hy of [0.29, 0.59]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), hoop, new THREE.Matrix4().makeTranslation(dx, dy + hy, dz)); }
  for (let i = 0; i < 8; i++) { const jx = 15.2 + (i % 4) * 0.22, jz = -137.2 - Math.floor(i / 4) * 0.4; box(b, jerry, 0.17, 0.46, 0.34, jx, y(jx, jz) + (i > 3 ? 0 : 0), jz, 0.1); }
  // a row of pyramidal tents along the west side + one more east
  for (const [tx, tz, yaw] of [[-10.5, -128.5, 0.15], [-12.2, -134.5, 0.3], [21.5, -131.5, -0.2]] as const) tent(b, tx, y(tx, tz), tz, yaw, 3.6, 4.2, 2.4, 1);
  // a clothes line of uniforms between two poles (the actors' costumes)
  { const a = V(-6.4, y(-6.4, -130.8) + 2.0, -130.8), c = V(-2.2, y(-2.2, -129.8) + 2.0, -129.8); stick(b, V(a.x, a.y - 2.0, a.z), a, 0.04, pole); stick(b, V(c.x, c.y - 2.0, c.z), c, 0.04, pole);
    stick(b, a, c, 0.008, lam("ghostRope", () => ({ color: "#d8ccaa" })));
    const cloth = ["#7a6a46", "#c8b88a", "#5f6236", "#b23a32", "#f2efe6"];
    for (let i = 0; i < 5; i++) { const k = (i + 0.7) / 5.5, p = a.clone().lerp(c, k); p.y -= 0.12 * Math.sin(Math.PI * k);
      b.add(new THREE.PlaneGeometry(0.55, 0.7).rotateY(-0.24), lam("ghostLaundry" + i, () => ({ color: cloth[i], side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(p.x, p.y - 0.38, p.z)); } }
  // a signpost by the lane (in-world text), a lamp post, a bench, pallets of crates
  { const sx = 9.6, sz = -129.6, sy = y(sx, sz); stick(b, V(sx, sy, sz), V(sx, sy + 2.5, sz), 0.05, wood);
    for (const [txt, h, yaw] of [["RHINE  2 km", 2.2, 0.0], ["HQ 23rd", 1.8, 2.6], ["MESS", 1.45, 1.2]] as const) {
      const t = ctex("ghostArrow_" + txt, 256, 64, (g) => { g.fillStyle = "#e8dcc0"; g.beginPath(); g.moveTo(0, 6); g.lineTo(220, 6); g.lineTo(252, 32); g.lineTo(220, 58); g.lineTo(0, 58); g.closePath(); g.fill();
        g.fillStyle = "#2a2220"; g.font = "bold 32px Arial"; g.textBaseline = "middle"; g.fillText(txt, 14, 33); });
      b.add(new THREE.PlaneGeometry(1.0, 0.25).translate(0.5, 0, 0).rotateY(yaw), lam("ghostArrowM_" + txt, () => ({ map: t, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(sx, sy + h, sz)); } }
  stick(b, V(0.6, y(0.6, -132.4), -132.4), V(0.6, y(0.6, -132.4) + 3.2, -132.4), 0.05, pole);
  b.add(new THREE.ConeGeometry(0.22, 0.2, 14, 1, true), lam("ghostLampShade2", () => ({ color: "#3e4632", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(0.6, y(0.6, -132.4) + 3.2, -132.4));
  box(b, wood, 1.6, 0.06, 0.38, -4.4, y(-4.4, -135.6) + 0.44, -135.6, 0.2); for (const s of [-0.65, 0.65]) box(b, pole, 0.06, 0.44, 0.34, -4.4 + s, y(-4.4, -135.6), -135.6 + s * 0.2, 0.2);
  for (const [px, pz, yaw] of [[17.8, -142.5, 0.4], [-6.0, -144.0, -0.2]] as const) { box(b, wood, 1.2, 0.14, 1.0, px, y(px, pz), pz, yaw); crates(b, px, y(px, pz) + 0.14, pz, yaw, 51 + Math.round(px)); }
};
/** v11 (#74 "make it a proper Hitler's cabin"): his log cabin behind the gun line, for B2 at night. The live lens sits in the
 *  back corner and sees the door corner + the window wall, so the room's character goes THERE: round-log walls, the eagle
 *  plaque over the door, his own gilded portrait, the war map of the Rhine with red arrows at his bush, his desk (typewriter,
 *  field phone, globe, green banker's lamp = the warm light, schnapps), a gramophone in the corner, the moonlit window with
 *  red curtains, a bare bulb on its flex, a patterned rug; the cot + coat rack in the back */
export const CABIN_ROOM = { x0: 57.5, x1: 62.5, z0: 25, z1: 29, h: 2.7, door: [61.0, 61.9] as [number, number] };
const dressCabin = (R: THREE.Object3D, _b: Batch) => {
  // its own batch in a "ghostKeep" group: the engine hides small set meshes near the lens path, and the lens is INSIDE this room
  const b = new Batch();
  const { x0, x1, z0, z1, h, door } = CABIN_ROOM, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const y0 = Math.max(hAt(x0, z0), hAt(x1, z0), hAt(x0, z1), hAt(x1, z1)) + 0.06, W = x1 - x0, D = z1 - z0;
  const planks = ctex("ghostCabinPlanks", 512, 512, (g) => { g.fillStyle = "#8a6444"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) { g.fillStyle = ["#94704e", "#7e5a3c", "#8a6646", "#9a7652"][i % 4]; g.fillRect(0, i * 64 + 3, 512, 58); }
    g.strokeStyle = "#3a2618"; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
    g.fillStyle = "#3a2618"; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc((i * 97) % 512, (i * 53) % 512, 3, 0, Math.PI * 2); g.fill(); } });
  // round logs: each one lit on top, shaded underneath, dark chinking between, knots + grain
  const logs = ctex("ghostCabinLogs", 512, 512, (g) => { g.fillStyle = "#2a1a10"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6; i++) { const y = i * 85.3, gr = g.createLinearGradient(0, y, 0, y + 80); gr.addColorStop(0, "#9a7448"); gr.addColorStop(0.35, "#7e5e3a"); gr.addColorStop(1, "#463220");
      g.fillStyle = gr; g.beginPath(); g.roundRect(0, y + 3, 512, 78, 30); g.fill();
      g.strokeStyle = "rgba(48,28,16,0.45)"; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, y + 18 + k * 12); g.bezierCurveTo(170, y + 14 + k * 12, 340, y + 22 + k * 12, 512, y + 17 + k * 12); g.stroke(); }
      g.fillStyle = "#3e2616"; for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(((i * 173 + k * 251) % 470) + 20, y + 40, 9, 6, 0, 0, Math.PI * 2); g.fill(); } } });
  logs.wrapS = logs.wrapT = THREE.RepeatWrapping;
  const wall = lam("ghostCabinLogWall", () => ({ map: logs, side: THREE.DoubleSide })), dark = lam("ghostCabinDark", () => ({ color: "#3e2618" }));
  box(b, lam("ghostCabinFloor", () => ({ map: planks, color: "#b89a7a" })), W + 0.2, 0.08, D + 0.2, cx, y0 - 0.08, cz);
  box(b, wall, W + 0.2, h, 0.1, cx, y0, z1);                                   // back
  box(b, wall, 0.1, h, D + 0.2, x0, y0, cz); box(b, wall, 0.1, h, D + 0.2, x1, y0, cz); // sides
  box(b, wall, door[0] - x0 + 0.1, h, 0.1, (x0 - 0.05 + door[0]) / 2, y0, z0); box(b, wall, x1 + 0.05 - door[1], h, 0.1, (door[1] + x1 + 0.05) / 2, y0, z0); // front + doorway
  box(b, wall, door[1] - door[0], h - 2.05, 0.1, (door[0] + door[1]) / 2, y0 + 2.05, z0);
  for (const s of [-1, 1]) box(b, dark, 0.08, 2.05, 0.14, (s < 0 ? door[0] : door[1]) + s * 0.04, y0, z0); box(b, dark, door[1] - door[0] + 0.16, 0.08, 0.14, (door[0] + door[1]) / 2, y0 + 2.05, z0); // the door frame
  b.add(new THREE.BoxGeometry(0.9, 2.02, 0.05).translate(0.45, 1.01, 0).rotateY(-1.25), lam("ghostCabinDoor", () => ({ map: planks, color: "#7a5a40" })), new THREE.Matrix4().makeTranslation(door[1], y0, z0 - 0.05)); // the door, swung open outward
  box(b, lam("ghostCabinCeil", () => ({ map: planks, color: "#8a6a50" })), W + 0.2, 0.08, D + 0.2, cx, y0 + h, cz); // ceiling
  for (const bx of [x0 + 1.2, cx, x1 - 1.2]) box(b, dark, 0.16, 0.16, D, bx, y0 + h - 0.16, cz);
  // the gable roof outside (two slopes) so the hut reads from the bank
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(W + 0.8, 0.08, D / 2 + 0.6).rotateX(s * 0.55), lam("ghostCabinRoof", () => ({ color: "#5a4632" })), new THREE.Matrix4().makeTranslation(cx, y0 + h + 0.55, cz + s * (D / 4 + 0.05)));
  // ---- the back of the room: the cot (frame, mattress, grey blanket, pillow), the coat rack with his greatcoat + cap
  box(b, dark, 1.95, 0.32, 0.82, x0 + 1.25, y0, z1 - 0.55); box(b, lam("ghostMattress", () => ({ color: "#e8e0cc" })), 1.85, 0.12, 0.74, x0 + 1.25, y0 + 0.32, z1 - 0.55);
  box(b, lam("ghostBlanket", () => ({ color: "#6a6e64" })), 1.3, 0.05, 0.78, x0 + 1.5, y0 + 0.44, z1 - 0.55); box(b, lam("ghostPillow", () => ({ color: "#f4f0e6" })), 0.4, 0.1, 0.5, x0 + 0.5, y0 + 0.44, z1 - 0.55);
  stick(b, V(x0 + 0.45, y0, z0 + 0.45), V(x0 + 0.45, y0 + 1.85, z0 + 0.45), 0.03, dark);
  b.add(new THREE.CylinderGeometry(0.2, 0.28, 0.95, 10), lam("ghostCoat", () => ({ color: "#5a5e48" })), new THREE.Matrix4().makeTranslation(x0 + 0.45, y0 + 1.3, z0 + 0.5));
  b.add(new THREE.CylinderGeometry(0.17, 0.15, 0.1, 14), lam("ghostCapCabin", () => ({ color: "#5a5e48" })), new THREE.Matrix4().makeTranslation(x0 + 0.45, y0 + 1.9, z0 + 0.45));
  // ---- the rug: deep red with a gold + navy border and a medallion
  const rug = ctex("ghostCabinRug2", 512, 360, (g) => { g.fillStyle = "#5a2a1e"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "#b88a3e"; g.lineWidth = 12; g.strokeRect(14, 14, 484, 332);
    g.strokeStyle = "#3a1a14"; g.lineWidth = 6; g.strokeRect(34, 34, 444, 292); g.strokeStyle = "#a8763a"; g.lineWidth = 4; // a diamond lattice (no medallion: it read as a roundel)
    for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(40 + i * 40, 40); g.lineTo(40 + i * 40 + 280, 320); g.moveTo(40 + i * 40, 320); g.lineTo(40 + i * 40 + 280, 40); g.stroke(); }
    g.fillStyle = "#e8d8b0"; for (let i = 0; i < 26; i++) { g.fillRect(20 + i * 18.5, 2, 6, 10); g.fillRect(20 + i * 18.5, 348, 6, 10); } });
  b.add(new THREE.PlaneGeometry(2.2, 1.55).rotateX(-Math.PI / 2), lam("ghostRugM", () => ({ map: rug })), new THREE.Matrix4().makeTranslation(cx + 0.4, y0 + 0.005, cz - 0.3));
  // ---- the eagle plaque over the door (a gold eagle, wings spread, on a dark oak shield)
  const eagle = ctex("ghostCabinEagle", 512, 256, (g) => { g.fillStyle = "#3a2214"; g.beginPath(); g.roundRect(8, 8, 496, 240, 40); g.fill(); g.strokeStyle = "#c89a3a"; g.lineWidth = 8; g.stroke();
    g.fillStyle = "#e0b04a"; g.beginPath(); g.moveTo(256, 70); for (const s of [1, -1]) { g.lineTo(256 + s * 40, 96); for (let k = 0; k < 5; k++) { g.lineTo(256 + s * (90 + k * 30), 70 + k * 16); g.lineTo(256 + s * (80 + k * 30), 100 + k * 14); } g.lineTo(256 + s * 30, 170); g.lineTo(256, 210); } g.closePath(); g.fill();
    g.beginPath(); g.arc(256, 74, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = "#3a2214"; g.beginPath(); g.arc(262, 70, 4, 0, Math.PI * 2); g.fill(); });
  b.add(new THREE.PlaneGeometry(1.24, 0.6), lam("ghostCabinEagleM", () => ({ map: eagle, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation((door[0] + door[1]) / 2, y0 + 2.36, z0 + 0.07));
  // ---- the window wall (what the lens sees): his gilded portrait, the war map, the desk under it, the window, curtains
  const portrait = ctex("ghostCabinPortrait", 256, 320, (g) => { g.fillStyle = "#b8862e"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#f0cc6a"; g.lineWidth = 8; g.strokeRect(10, 10, 236, 300);
    g.fillStyle = "#5a1a1e"; g.fillRect(26, 26, 204, 268); g.fillStyle = "#5a5e48"; g.beginPath(); g.ellipse(128, 300, 96, 70, 0, Math.PI, 0); g.fill(); // his tunic shoulders
    g.fillStyle = "#f4dcc0"; g.beginPath(); g.ellipse(128, 150, 62, 74, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#2a2220"; g.beginPath(); g.moveTo(66, 130); g.bezierCurveTo(70, 70, 170, 64, 192, 112); g.lineTo(110, 100); g.closePath(); g.fill(); // the side part
    g.fillStyle = "#241726"; g.fillRect(104, 176, 48, 16); g.beginPath(); g.ellipse(104, 146, 7, 9, 0, 0, Math.PI * 2); g.ellipse(152, 146, 7, 9, 0, 0, Math.PI * 2); g.fill(); // moustache + eyes
    g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 128); g.lineTo(118, 136); g.moveTo(166, 128); g.lineTo(138, 136); g.stroke(); });
  b.add(new THREE.PlaneGeometry(0.52, 0.66).rotateY(-Math.PI / 2), lam("ghostCabinPortraitM", () => ({ map: portrait })), new THREE.Matrix4().makeTranslation(x1 - 0.07, y0 + 1.75, z0 + 0.48));
  const map = ctex("ghostCabinWarMap", 512, 360, (g) => { g.fillStyle = "#e8dcb4"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "#6a4a2e"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 348);
    g.fillStyle = "#cfd8b0"; g.beginPath(); g.moveTo(20, 40); g.bezierCurveTo(160, 20, 300, 60, 492, 30); g.lineTo(492, 340); g.lineTo(20, 340); g.closePath(); g.fill(); // the land
    g.strokeStyle = "#4a7aa8"; g.lineWidth = 16; g.beginPath(); g.moveTo(330, 20); g.bezierCurveTo(300, 120, 360, 200, 250, 340); g.stroke(); // the Rhine
    g.fillStyle = "#5f8a3a"; g.beginPath(); g.arc(300, 190, 26, 0, Math.PI * 2); g.arc(320, 176, 20, 0, Math.PI * 2); g.fill(); // his bush
    g.fillStyle = "#d8322a"; g.beginPath(); g.moveTo(296, 160); g.bezierCurveTo(286, 146, 270, 160, 296, 178); g.bezierCurveTo(322, 160, 306, 146, 296, 160); g.fill(); // a heart on it
    g.strokeStyle = "#c8322a"; g.lineWidth = 10; g.lineCap = "round"; for (const [x, y] of [[80, 90], [90, 260], [470, 280]]) { g.beginPath(); g.moveTo(x, y); g.lineTo((x + 300) / 2, (y + 190) / 2); g.stroke(); }
    g.fillStyle = "#c8322a"; for (const [x, y] of [[190, 140], [195, 225], [385, 235]]) { g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#2a2220"; g.font = "bold 30px Georgia, serif"; g.fillText("RHEIN", 340, 110); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#2a4a8a" : "#d8322a"; g.beginPath(); g.arc(60 + i * 55, 320, 7, 0, Math.PI * 2); g.fill(); } });
  b.add(new THREE.PlaneGeometry(1.1, 0.78).rotateY(-Math.PI / 2), lam("ghostCabinWarMapM", () => ({ map })), new THREE.Matrix4().makeTranslation(x1 - 0.07, y0 + 1.72, 26.35));
  // the desk along the window wall: a heavy top on two pedestals with drawers, a chair pushed in
  const deskW = lam("ghostCabinDesk", () => ({ color: "#5a3a24" })), brass = lam("ghostCabinBrass", () => ({ color: "#d0a24a" }));
  const dz0 = 25.85, dz1 = 27.05, dx = x1 - 0.36;
  box(b, deskW, 0.62, 0.05, dz1 - dz0, dx, y0 + 0.74, (dz0 + dz1) / 2);
  for (const pz of [dz0 + 0.22, dz1 - 0.22]) { box(b, deskW, 0.56, 0.74, 0.4, dx, y0, pz); for (const dy of [0.16, 0.4, 0.62]) box(b, brass, 0.02, 0.03, 0.12, dx - 0.29, y0 + dy, pz); }
  // the green banker's lamp (the room's warm light)
  b.add(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 12), brass, new THREE.Matrix4().makeTranslation(dx + 0.05, y0 + 0.78, dz1 - 0.2));
  stick(b, V(dx + 0.05, y0 + 0.78, dz1 - 0.2), V(dx + 0.05, y0 + 1.1, dz1 - 0.2), 0.012, brass);
  b.add(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 14, 1, true).rotateZ(0.2), lam("ghostCabinShade", () => ({ color: "#2f6a3a", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(dx - 0.02, y0 + 1.12, dz1 - 0.2));
  b.add(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshLambertMaterial({ color: "#fff2c8", emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 2.6 }), new THREE.Matrix4().makeTranslation(dx - 0.03, y0 + 1.07, dz1 - 0.2));
  const lamp = new THREE.PointLight("#ffbe72", 3.0, 7, 1.6); lamp.position.set(dx - 0.25, y0 + 1.05, dz1 - 0.25); R.add(lamp);
  const fill = new THREE.PointLight("#ffd29a", 1.0, 6, 1.6); fill.position.set(cx - 0.8, y0 + 2.3, cz); R.add(fill);
  // a typewriter (body, keys, platen, a sheet in it), the field phone, a globe on its stand, papers, an ink pot, schnapps + glass
  const black = lam("ghostCabinBlack", () => ({ color: "#26222a" })), paper = lam("ghostPapers", () => ({ color: "#f2ead6" }));
  { const tz = 26.35; box(b, black, 0.3, 0.1, 0.36, dx - 0.04, y0 + 0.765, tz); box(b, lam("ghostCabinKeys", () => ({ color: "#d8d2c0" })), 0.16, 0.012, 0.3, dx - 0.13, y0 + 0.866, tz);
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10).rotateX(Math.PI / 2), black, new THREE.Matrix4().makeTranslation(dx + 0.07, y0 + 0.9, tz));
    b.add(new THREE.PlaneGeometry(0.21, 0.26).rotateY(-Math.PI / 2).rotateZ(0.0), paper, new THREE.Matrix4().makeTranslation(dx + 0.1, y0 + 1.03, tz)); }
  box(b, lam("ghostPhoneBox", () => ({ color: "#5a5e44" })), 0.22, 0.14, 0.18, dx - 0.04, y0 + 0.765, dz0 + 0.12);
  b.add(new THREE.CapsuleGeometry(0.025, 0.14, 4, 8).rotateX(Math.PI / 2), black, new THREE.Matrix4().makeTranslation(dx - 0.04, y0 + 0.93, dz0 + 0.12));
  b.add(new THREE.SphereGeometry(0.11, 18, 12), lam("ghostCabinGlobe", () => ({ map: ctex("ghostGlobeTex", 256, 128, (g) => { g.fillStyle = "#3a6a9a"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#c8b07a";
    for (const [x, y, r] of [[60, 40, 24], [90, 70, 18], [150, 50, 30], [180, 90, 16], [220, 40, 14]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } }) })), new THREE.Matrix4().makeTranslation(dx + 0.02, y0 + 0.98, dz1 - 0.55));
  stick(b, V(dx + 0.02, y0 + 0.77, dz1 - 0.55), V(dx + 0.02, y0 + 0.87, dz1 - 0.55), 0.03, brass);
  box(b, paper, 0.36, 0.01, 0.26, dx - 0.12, y0 + 0.765, 26.85); box(b, paper, 0.3, 0.01, 0.22, dx - 0.1, y0 + 0.775, 26.8);
  b.add(new THREE.CylinderGeometry(0.035, 0.045, 0.24, 10), lam("ghostCabinSchnaps", () => ({ color: "#3a5a3a" })), new THREE.Matrix4().makeTranslation(dx + 0.12, y0 + 0.885, dz0 + 0.4));
  b.add(new THREE.CylinderGeometry(0.03, 0.025, 0.07, 10), new THREE.MeshLambertMaterial({ color: "#d8ecf0", transparent: true, opacity: 0.6 }), new THREE.Matrix4().makeTranslation(dx - 0.05, y0 + 0.8, dz0 + 0.45));
  // the window, moved to the back end of the wall (the map hangs over the desk now): the moon outside, red curtains on a rail
  const win = ctex("ghostCabinWin", 256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#0b1640"); gr.addColorStop(1, "#2b4a8c"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#f2f0dc"; g.beginPath(); g.arc(180, 70, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e8eef8"; for (let i = 0; i < 14; i++) g.fillRect((i * 71) % 256, (i * 37) % 160, 3, 3);
    g.strokeStyle = "#4a3022"; g.lineWidth = 12; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); });
  const wz = 27.75;
  b.add(new THREE.PlaneGeometry(0.8, 0.85).rotateY(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: win, emissive: new THREE.Color("#ffffff"), emissiveMap: win, emissiveIntensity: 0.7 }), new THREE.Matrix4().makeTranslation(x1 - 0.07, y0 + 1.6, wz));
  for (const s of [-1, 1]) box(b, lam("ghostCurtain", () => ({ color: "#a8322c" })), 0.04, 1.25, 0.28, x1 - 0.12, y0 + 0.98, wz + s * 0.55);
  stick(b, V(x1 - 0.1, y0 + 2.26, wz - 0.75), V(x1 - 0.1, y0 + 2.26, wz + 0.75), 0.015, brass);
  // the gramophone in the front corner, on a small cabinet
  { const gx = x1 - 0.32, gz = z0 + 0.3; box(b, deskW, 0.46, 0.7, 0.42, gx, y0, gz); box(b, black, 0.36, 0.1, 0.32, gx, y0 + 0.7, gz);
    stick(b, V(gx, y0 + 0.8, gz), V(gx - 0.12, y0 + 1.05, gz + 0.06), 0.015, brass);
    b.add(new THREE.ConeGeometry(0.22, 0.42, 18, 1, true).rotateZ(Math.PI / 2 + 0.5).rotateY(-0.5), lam("ghostCabinHorn", () => ({ color: "#c89a3a", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(gx - 0.3, y0 + 1.2, gz + 0.12)); }
  // a bare bulb on its flex from the middle beam
  stick(b, V(cx, y0 + h - 0.08, cz - 0.6), V(cx, y0 + h - 0.6, cz - 0.6), 0.008, black);
  b.add(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshLambertMaterial({ color: "#fff6d8", emissive: new THREE.Color("#ffd28a"), emissiveIntensity: 1.6 }), new THREE.Matrix4().makeTranslation(cx, y0 + h - 0.65, cz - 0.6));
  const grp = new THREE.Group(); grp.name = "ghostKeep"; b.build(grp); R.add(grp);
};
export const dressGhost = (R: THREE.Object3D, b: Batch) => {
  // ---------------- the German bank ----------------
  // Tigers dug in along the gun line, guns over the river (the model's long axis is +z; yaw PI turns the gun to -z)
  for (const [x, z] of [[-21, 22.5], [16, 13.8], [26, 23.5], [48, 21.5], [-31, 21.5], [-56, 23.0], [36, 18.5], [62, 20.0], [-8, 26.0], [10, 24.0]]) model(R, "tiger", x, hAt(x, z) - 0.05, z, Math.PI); // v10 (#58): ten Tigers // (16, 13.8): right behind Hitler's crate from the low hero lens
  // MG34 nests either side of the bush, on the towpath bank
  for (const [x, z] of [[-19, 8.4], [19.5, 8.6]]) { sandbagU(b, x, z); model(R, "mg34", x, hAt(x, z) + 0.78, z - 0.3, Math.PI, new THREE.Euler(-0.08, 0, 0)); }
  // ammo crates + Panzerfausts leaning on them behind the general (A), and by the crate Hitler fires from (C)
  for (const [x, z, s] of [[-13.2, 16.0, 3], [-12.4, 18.8, 7], [6.4, 15.2, 11], [-9.6, 21.8, 13]]) {
    crates(b, x, hAt(x, z), z, 0.3, s);
    for (let i = 0; i < 3; i++) model(R, "pzfaust", x + 0.75 + i * 0.18, hAt(x, z) + 0.48, z + 0.35, 0.2, new THREE.Euler(0.35, 0, 0.12 * (i - 1)));
  }
  // the command post behind the gun line: a tent, a map table, the field telephone line poles
  tent(b, -16, hAt(-16, 27), 27, 0.2, 4.2, 5.2, 2.6, 1, false, 0.7);
  trestleTable(b, new THREE.Matrix4().makeTranslation(-14.2, hAt(-14.2, 24.2), 24.2), 1.8, 0.8);
  b.add(new THREE.PlaneGeometry(1.1, 0.7).rotateX(-Math.PI / 2), lam("ghostMap", () => ({ map: ctex("ghostMapTex", 256, 160, (g) => {
    g.fillStyle = "#e8dcb4"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#5a7a9a"; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(80, 60, 160, 120, 256, 80); g.stroke();
    g.fillStyle = "#c83c34"; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 30, 40, 10, 10); }) })), new THREE.Matrix4().makeTranslation(-14.2, hAt(-14.2, 24.2) + 0.79, 24.2));
  sign(b, "RHEIN", 2.6, 9.9, 0, 1.3, 0.42);
  // v7 (#26): the general's field table by the bush (v8: the second chair moved off the desk two-shot's sight line) (he is busy at it when Hitler runs up): map + pins, a field radio,
  // binoculars, a coffee pot + a spare mug, two folding chairs
  { const [tx, tz] = PA.TABLE, ty = hAt(tx, tz);
    // (v8: the desk itself + its map, radio, pot and binoculars are props.ts deskHalf: it breaks on the slam, #46)
    for (const [cx2, cz2, yaw] of [[tx - 1.35, tz + 0.55, 0.5], [tx - 1.6, tz - 1.0, 2.4]] as const) { // folding chairs (seat, back, X legs)
      const wd = lam("ghostChairWood", () => ({ color: "#8a6a48" }));
      box(b, wd, 0.42, 0.04, 0.4, cx2, ty + 0.44, cz2, yaw); box(b, wd, 0.42, 0.42, 0.04, cx2 + 0.2 * Math.sin(yaw), ty + 0.48, cz2 + 0.2 * Math.cos(yaw), yaw);
      for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.03, 0.62, 0.03).rotateX(0.7 * s).rotateY(yaw), wd, new THREE.Matrix4().makeTranslation(cx2, ty + 0.22, cz2)); }
  }
  dressHQ(R, b);
  // ---------------- the Ghost Army's art camp (far bank, behind the tank rows) ----------------
  tent(b, -7.2, hAt(-7.2, -69.5), -69.5, 0.3, 4.0, 5.0, 2.5, 2);
  trestleTable(b, new THREE.Matrix4().makeTranslation(-4.8, hAt(-4.8, -65.8), -65.8), 1.6, 0.7);
  const paint = ["#f4f2ea", "#c83c34", "#5f6b3c", "#2a2a2a"];
  for (let i = 0; i < 6; i++) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 12), lam("ghostPaint" + (i % 4), () => ({ color: paint[i % 4] })), new THREE.Matrix4().makeTranslation(-5.4 + i * 0.24, hAt(-4.8, -65.8) + 0.88, -65.8 + (i % 2) * 0.18));
  // deflated rubber tanks waiting their turn (olive puddles), an air compressor by the pumper
  const rubber = lam("ghostRubber", () => ({ color: "#6a7448" }));
  for (const [x, z, r] of [[14.5, -62.5, 0.4], [17.0, -64.6, 1.9], [12.0, -66.0, 2.8]]) b.add(new THREE.SphereGeometry(1, 16, 8).scale(3.0, 0.22, 1.6).rotateY(r), rubber, new THREE.Matrix4().makeTranslation(x, hAt(x, z) + 0.12, z));
  box(b, lam("ghostCompressor", () => ({ color: "#4a5a3a" })), 0.9, 0.7, 0.6, 4.7, hAt(4.7, -64.8), -64.8, 0.3);
  crates(b, 9.0, hAt(9.0, -67.5), -67.5, 0.5, 21);
  // ---------------- the café: a real room (bar, bottle shelves, tables + chairs, lamps, pictures) + a terrace + its sign ----------------
  const [cx, cz] = CAFE, cy = hAt(cx, cz), wood = lam("ghostCafeWood2", () => ({ color: "#7a5236" })), dark = lam("ghostCafeDark", () => ({ color: "#4a3024" }));
  box(b, dark, 4.2, 1.05, 0.6, cx + 1.4, cy + 0.08, cz - 2.55);                               // the bar along the back wall
  box(b, wood, 4.4, 0.06, 0.66, cx + 1.4, cy + 1.13, cz - 2.55);                              // its top
  for (const sy of [1.55, 2.1]) box(b, wood, 3.8, 0.05, 0.25, cx + 1.4, cy + sy, cz - 2.86); // bottle shelves
  for (let i = 0; i < 18; i++) model(R, "beer", cx - 0.3 + (i % 9) * 0.42, cy + (i < 9 ? 1.58 : 2.13) + 0.12, cz - 2.86, 0, new THREE.Euler(-Math.PI / 2, 0, 0));
  for (const [tx, tz] of [[cx - 2.6, cz + 0.6], [cx + 2.4, cz + 0.9]]) { // v8: the table by the bar went (its chair sat in front of the actors)
    b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), wood, new THREE.Matrix4().makeTranslation(tx, cy + 0.8, tz));
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.78, 6), dark, new THREE.Matrix4().makeTranslation(tx, cy + 0.41, tz));
    for (const a of [0.6, 2.2, 3.8]) { const chx = tx + Math.cos(a) * 0.7, chz = tz + Math.sin(a) * 0.7;
      box(b, wood, 0.4, 0.05, 0.4, chx, cy + 0.45, chz, -a); box(b, wood, 0.4, 0.5, 0.05, chx + Math.cos(a) * 0.2, cy + 0.5, chz + Math.sin(a) * 0.2, -a + Math.PI / 2);
      for (const s of [-1, 1]) for (const q of [-1, 1]) box(b, dark, 0.04, 0.45, 0.04, chx + 0.15 * s, cy, chz + 0.15 * q); }
  }
  const lampM = new THREE.MeshLambertMaterial({ color: "#fff2c8", emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 1.2 });
  for (const lx of [cx - 1.8, cx + 1.6]) { b.add(new THREE.CylinderGeometry(0.01, 0.01, 1.0, 4), dark, new THREE.Matrix4().makeTranslation(lx, cy + 3.9, cz - 0.6));
    b.add(new THREE.ConeGeometry(0.28, 0.22, 16, 1, true), lam("ghostLampShade", () => ({ color: "#2f5a3a", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(lx, cy + 3.35, cz - 0.6));
    b.add(new THREE.SphereGeometry(0.08, 10, 8), lampM, new THREE.Matrix4().makeTranslation(lx, cy + 3.27, cz - 0.6)); }
  // wood panelling below the dado, a back-bar mirror, posters, a piano, a coat stand
  const panel = lam("ghostCafePanel", () => ({ color: "#6a4632" })), mirror = lam("ghostCafeMirror", () => ({ color: "#b8c8d0", emissive: new THREE.Color("#3a4a50") }));
  box(b, panel, 7.8, 1.1, 0.04, cx, cy + 0.1, cz - 2.95); box(b, panel, 0.04, 1.1, 5.8, cx - 3.95, cy + 0.1, cz); box(b, panel, 0.04, 1.1, 5.8, cx + 3.95, cy + 0.1, cz);
  b.add(new THREE.PlaneGeometry(3.2, 0.8), mirror, new THREE.Matrix4().makeTranslation(cx + 1.4, cy + 2.85, cz - 2.93));
  for (const [px, txt, c] of [[cx - 3.9, "BIER 20 Pf", "#c83c34"], [cx + 3.9, "TANZ HEUTE", "#2f5a3a"]] as const) {
    const t = ctex("ghostPoster_" + txt, 256, 360, (g) => { g.fillStyle = "#f2e2b0"; g.fillRect(0, 0, 256, 360); g.fillStyle = c; g.fillRect(14, 14, 228, 332); g.fillStyle = "#f2e2b0"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; txt.split(" ").forEach((w, i) => g.fillText(w, 128, 140 + i * 70)); });
    b.add(new THREE.PlaneGeometry(0.75, 1.05).rotateY(px < cx ? Math.PI / 2 : -Math.PI / 2), lam("ghostPosterM_" + txt, () => ({ map: t })), new THREE.Matrix4().makeTranslation(px + (px < cx ? 0.06 : -0.06), cy + 2.0, cz - 0.8)); }
  box(b, dark, 1.5, 1.25, 0.6, cx - 3.3, cy + 0.08, cz - 2.4); box(b, lam("ghostPianoKeys", () => ({ color: "#f4f0e4" })), 1.3, 0.04, 0.2, cx - 3.3, cy + 0.85, cz - 2.05); // the piano
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), dark, new THREE.Matrix4().makeTranslation(cx + 3.4, cy + 0.98, cz + 2.4));
  for (const [px, c] of [[cx - 3.0, "#8a4a3a"], [cx - 1.6, "#3a5a7a"]] as const) b.add(new THREE.PlaneGeometry(0.7, 0.5), lam("ghostPic" + c, () => ({ color: c })), new THREE.Matrix4().makeTranslation(px as number, cy + 2.3, cz - 2.9));
  // v7 (B1 is filmed on the café front at night): frames round the window + door, green shutters, a flower box, a wall lamp
  // by the door, a timber beam pattern on the plaster, a bench, crates of empties (not a bare plaster box)
  { const fz = cz + 3.09, fr = lam("ghostCafeFrame", () => ({ color: "#4a3024" })), sh = lam("ghostShutter", () => ({ color: "#2f5a3a" }));
    for (const [x0, x1, y0, y1] of [[-2.9, -1.4, 1.1, 2.6], [-0.3, 0.3, 0.0, 2.5]] as const) { const w = x1 - x0;
      box(b, fr, w + 0.16, 0.08, 0.1, cx + (x0 + x1) / 2, cy + y1, fz); if (y0 > 0) box(b, fr, w + 0.16, 0.08, 0.1, cx + (x0 + x1) / 2, cy + y0 - 0.08, fz);
      for (const xx of [x0 - 0.04, x1 + 0.04]) box(b, fr, 0.08, y1 - y0, 0.1, cx + xx, cy + y0, fz); }
    for (const xx of [-3.3, -1.0]) box(b, sh, 0.5, 1.5, 0.05, cx + xx, cy + 1.1, fz + 0.04);
    box(b, fr, 1.6, 0.22, 0.28, cx - 2.15, cy + 0.85, fz + 0.12);
    for (let i = 0; i < 7; i++) b.add(new THREE.SphereGeometry(0.09, 8, 6), lam("ghostFlower" + (i % 3), () => ({ color: ["#c83c34", "#e8b84a", "#e8e0d0"][i % 3] })), new THREE.Matrix4().makeTranslation(cx - 2.8 + i * 0.21, cy + 1.13, fz + 0.14));
    const beam = lam("ghostCafeBeam", () => ({ color: "#5a3a2a" }));
    for (const xx of [-3.95, -0.6, 0.6, 3.95]) box(b, beam, 0.14, 4.4, 0.06, cx + xx, cy, fz + 0.02);
    box(b, beam, 8.0, 0.14, 0.06, cx, cy + 2.95, fz + 0.02);
    b.add(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshLambertMaterial({ color: "#fff2c8", emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 2.2 }), new THREE.Matrix4().makeTranslation(cx + 0.65, cy + 2.35, fz + 0.2));
    const wl = new THREE.PointLight("#ffc46a", 2.2, 9); wl.position.set(cx + 0.65, cy + 2.3, fz + 0.6); R.add(wl);
    box(b, wood, 1.6, 0.06, 0.4, cx + 2.4, cy + 0.45, fz + 0.6); for (const xx of [1.75, 3.05]) box(b, dark, 0.06, 0.45, 0.35, cx + xx, cy, fz + 0.6);
    crates(b, cx + 3.4, cy, fz + 1.2, 0.2, 31); }
  // terrace: two tables under parasols, and the sign over the door
  for (const tx of [cx - 2.4, cx + 2.6]) { const tz = cz + 4.6;
    b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 16), wood, new THREE.Matrix4().makeTranslation(tx, cy + 0.78, tz));
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), dark, new THREE.Matrix4().makeTranslation(tx, cy + 1.2, tz));
    b.add(new THREE.ConeGeometry(1.2, 0.5, 12, 1, true), lam("ghostParasol", () => ({ color: "#e8e0c8", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(tx, cy + 2.55, tz)); }
  const signT = ctex("ghostCafeSign", 512, 128, (g) => { g.fillStyle = "#2f5a3a"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#f2e2b0"; g.font = "bold 70px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CAFÉ AM RHEIN", 256, 68); });
  b.add(new THREE.PlaneGeometry(3.6, 0.9), lam("ghostCafeSignFace", () => ({ map: signT })), new THREE.Matrix4().makeTranslation(cx, cy + 4.0, cz + 3.1));
  // ---------------- v10 (#55 "you can't recognise it's a café, no boards nothing" + #63 #64 "less café look, more props") ----------------
  { const fz = cz + 3.09, glow = (c: string, k = 1.6) => new THREE.MeshLambertMaterial({ color: "#fff2c8", emissive: new THREE.Color(c), emissiveIntensity: k });
    // the big lit sign over the door, at eye level (the old one sat up under the eaves, out of every frame)
    const big = ctex("ghostCafeBig", 768, 192, (g) => { g.fillStyle = "#1f3a2a"; g.fillRect(0, 0, 768, 192); g.strokeStyle = "#e8c45a"; g.lineWidth = 12; g.strokeRect(10, 10, 748, 172);
      g.fillStyle = "#f6e6b0"; g.font = "bold 120px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CAFÉ", 384, 100);
      g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(120, 96, 26, 0, Math.PI * 2); g.arc(648, 96, 26, 0, Math.PI * 2); g.fill(); });
    b.add(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshLambertMaterial({ map: big, emissive: new THREE.Color("#ffffff"), emissiveMap: big, emissiveIntensity: 0.55 }), new THREE.Matrix4().makeTranslation(cx, cy + 2.92, fz + 0.1));
    // a blade sign sticking out from the wall (a beer mug), on an iron bracket
    const blade = ctex("ghostCafeBlade", 256, 320, (g) => { g.fillStyle = "#7a2c24"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(8, 8, 240, 304);
      g.fillStyle = "#f2c84a"; g.fillRect(70, 90, 100, 140); g.fillStyle = "#fff6e0"; g.beginPath(); g.ellipse(120, 92, 58, 26, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#f2c84a"; g.lineWidth = 16; g.beginPath(); g.arc(178, 160, 30, -Math.PI / 2, Math.PI / 2); g.stroke();
      g.fillStyle = "#f6e6b0"; g.font = "bold 50px Georgia, serif"; g.textAlign = "center"; g.fillText("BIER", 128, 290); });
    b.add(new THREE.PlaneGeometry(0.62, 0.78).rotateY(Math.PI / 2), lam("ghostCafeBladeM", () => ({ map: blade, side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(cx + 1.25, cy + 2.15, fz + 0.62));
    stick(b, V(cx + 1.25, cy + 2.58, fz + 0.02), V(cx + 1.25, cy + 2.58, fz + 1.05), 0.02, dark);
    // a chalk menu board on an A-frame by the door
    const menu = ctex("ghostCafeMenu", 256, 360, (g) => { g.fillStyle = "#26302a"; g.fillRect(0, 0, 256, 360); g.strokeStyle = "#8a6440"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 346);
      g.fillStyle = "#f2f0e6"; g.textAlign = "center"; g.font = "bold 40px Georgia, serif"; g.fillText("HEUTE", 128, 66); g.font = "30px Georgia, serif";
      ["Kaffee", "Bier", "Kuchen", "Schnaps"].forEach((w, i) => g.fillText(w, 128, 130 + i * 52)); });
    const mm = lam("ghostCafeMenuM", () => ({ map: menu, side: THREE.DoubleSide }));
    b.add(new THREE.PlaneGeometry(0.62, 0.86).rotateX(-0.2), mm, new THREE.Matrix4().makeTranslation(cx + 1.15, cy + 0.5, fz + 0.95));
    b.add(new THREE.PlaneGeometry(0.62, 0.86).rotateX(0.2).rotateY(Math.PI), mm, new THREE.Matrix4().makeTranslation(cx + 1.15, cy + 0.5, fz + 1.25));
    // string lights along the eaves (warm bulbs on a sagging wire)
    for (let i = 0; i <= 16; i++) { const x = -3.9 + i * 0.49, sag = 0.16 * Math.sin((Math.PI * (i % 8)) / 8);
      b.add(new THREE.SphereGeometry(0.055, 8, 6), glow("#ffb84a", 2.4), new THREE.Matrix4().makeTranslation(cx + x, cy + 3.32 - sag, fz + 0.18)); }
    // beer barrels by the door, a lamp post on the terrace
    const keg = lam("ghostKeg", () => ({ color: "#8a5a36" })), hoop = lam("ghostKegHoop", () => ({ color: "#2a2622" }));
    for (const [x, z, y] of [[-0.95, 0.45, 0], [-1.25, 0.95, 0], [-1.1, 0.7, 0.62]] as const) {
      b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 14), keg, new THREE.Matrix4().makeTranslation(cx + x, cy + y + 0.3, fz + z));
      for (const hy of [0.1, 0.5]) b.add(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 14), hoop, new THREE.Matrix4().makeTranslation(cx + x, cy + y + hy, fz + z)); }
    stick(b, V(cx + 4.6, cy, fz + 3.0), V(cx + 4.6, cy + 2.6, fz + 3.0), 0.05, dark);
    b.add(new THREE.SphereGeometry(0.18, 12, 8), glow("#ffc46a", 2.2), new THREE.Matrix4().makeTranslation(cx + 4.6, cy + 2.72, fz + 3.0));
    const pl = new THREE.PointLight("#ffc46a", 1.6, 8); pl.position.set(cx + 4.6, cy + 2.6, fz + 3.0); R.add(pl);
    // ---- inside: brass beer taps, glasses, a till, a big barrel, red check tablecloths with candles, a menu board, a clock, bunting
    const brass = lam("ghostBrass", () => ({ color: "#d8a84a" })), glass = new THREE.MeshLambertMaterial({ color: "#d8ecf0", transparent: true, opacity: 0.55 });
    for (let i = 0; i < 3; i++) { const tx = cx + 0.2 + i * 0.32; b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), brass, new THREE.Matrix4().makeTranslation(tx, cy + 1.4, cz - 2.62));
      b.add(new THREE.CylinderGeometry(0.03, 0.02, 0.2, 8), lam("ghostTapH", () => ({ color: "#2a1a14" })), new THREE.Matrix4().makeTranslation(tx, cy + 1.7, cz - 2.62)); }
    for (let i = 0; i < 5; i++) b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.14, 10), glass, new THREE.Matrix4().makeTranslation(cx + 2.1 + i * 0.13, cy + 1.26, cz - 2.4 + (i % 2) * 0.08));
    box(b, lam("ghostTill", () => ({ color: "#5a4a3a" })), 0.42, 0.28, 0.32, cx + 3.15, cy + 1.19, cz - 2.55); box(b, brass, 0.4, 0.08, 0.06, cx + 3.15, cy + 1.47, cz - 2.68);
    b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.85, 16).rotateZ(Math.PI / 2), keg, new THREE.Matrix4().makeTranslation(cx + 3.5, cy + 0.5, cz - 1.6));
    const check = ctex("ghostCheck", 256, 256, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#f4efe2" : "#c8322a"; g.fillRect(i * 32, j * 32, 32, 32); } });
    for (const [tx, tz] of [[cx - 2.6, cz + 0.6], [cx + 2.4, cz + 0.9]]) {
      b.add(new THREE.CylinderGeometry(0.5, 0.46, 0.04, 20), lam("ghostCheckM", () => ({ map: check })), new THREE.Matrix4().makeTranslation(tx, cy + 0.84, tz));
      b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), lam("ghostCandle", () => ({ color: "#f4f0e2" })), new THREE.Matrix4().makeTranslation(tx, cy + 0.94, tz));
      b.add(new THREE.SphereGeometry(0.025, 6, 4), glow("#ffb03a", 3), new THREE.Matrix4().makeTranslation(tx, cy + 1.04, tz)); }
    const board = ctex("ghostTageskarte", 320, 400, (g) => { g.fillStyle = "#26302a"; g.fillRect(0, 0, 320, 400); g.strokeStyle = "#8a6440"; g.lineWidth = 16; g.strokeRect(8, 8, 304, 384);
      g.fillStyle = "#f2f0e6"; g.textAlign = "center"; g.font = "bold 40px Georgia, serif"; g.fillText("TAGESKARTE", 160, 70); g.font = "30px Georgia, serif";
      ["Bratwurst", "Sauerkraut", "Bier 20 Pf", "Kaffee 10 Pf"].forEach((w, i) => g.fillText(w, 160, 140 + i * 56)); });
    b.add(new THREE.PlaneGeometry(0.85, 1.05), lam("ghostTageskarteM", () => ({ map: board })), new THREE.Matrix4().makeTranslation(cx - 1.0, cy + 2.15, cz - 2.92));
    const clock = ctex("ghostClock", 256, 256, (g) => { g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#3a2a20"; g.lineWidth = 14; g.stroke();
      g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }
      g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.moveTo(128, 128); g.lineTo(186, 150); g.stroke(); });
    b.add(new THREE.CircleGeometry(0.28, 24), lam("ghostClockM", () => ({ map: clock })), new THREE.Matrix4().makeTranslation(cx - 2.4, cy + 2.55, cz - 2.92));
    const flagC = ["#c8322a", "#f2e2b0", "#2f5a3a", "#e8b84a"];
    for (let i = 0; i < 18; i++) { const x = -3.6 + i * 0.42, y = cy + 3.3 - 0.25 * Math.sin((Math.PI * i) / 17);
      b.add(new THREE.ConeGeometry(0.12, 0.26, 3).rotateX(Math.PI), lam("ghostBunting" + (i % 4), () => ({ color: flagC[i % 4], side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(cx + x, y, cz - 0.4)); }
    // the mirror behind the bar gets the café's name painted on it
    const mt = ctex("ghostMirrorText", 512, 128, (g) => { g.fillStyle = "#b8c8d0"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#c89a3a"; g.font = "italic bold 62px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Café am Rhein", 256, 66); });
    b.add(new THREE.PlaneGeometry(3.2, 0.8), lam("ghostMirrorTextM", () => ({ map: mt })), new THREE.Matrix4().makeTranslation(cx + 1.4, cy + 2.85, cz - 2.92));
  }
  dressCabin(R, b);
  void WATER_Y; void V;
};
