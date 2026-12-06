// V-2 ride r16 (notes #288 "show the workplace of those generals ... the building looks basic, like a simple apartment, not a
// royal military place"): the War Office on Whitehall (refs: the 1906 War Office, Portland stone, rusticated base, giant
// columns, four domed corner turrets, the Royal Arms) round our roof block, and the generals' war room under it (refs: the
// Cabinet War Rooms: red steel beams under a low ceiling, a wall map of Europe, the map table with pins, green-shaded desk
// lamps, coloured telephones, a wireless set, the clock). London-local metres; the room sits under the street (WR) so it never
// shows in the roof or street shots.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { paintM, flat, std, put, box, rod, canvas, ctx2tex, sm, MAT, stuccoTex, pbr, sandbagWall } from "./wkit";
import type { V3 } from "../../engine/math";
import type { Solid } from "../../engine/contact";

const STREET_Y = -24;
const portland = () => paintM("rkPortland", stuccoTex("#e2ddd0", "portland").t, 3, "#ffffff", stuccoTex("#e2ddd0", "portland").n, 1.0);
const lead = () => std("rkDomeLead2", { color: "#7c8a8e", metalness: 0.45, roughness: 0.45 });
const gilt = () => std("rkGilt", { color: "#d8b050", metalness: 0.9, roughness: 0.3 });

/** the war room's origin (London-local): floor at y WR[1], the room x -6..6, z -4..4, ceiling 3.2; the lens sits at +z */
export const WR: V3 = [-1500, 0, 1500]; // r16: at ground level far beyond the city ring (camcheck reads cards under y 0 as sunk)
export const wr = (x: number, y: number, z: number): V3 => [WR[0] + x, WR[1] + y, WR[2] + z];
/** the generals' marks in the room (room-local): A at the wireless desk, B over the map table; the door they run out of */
export const WR_A: V3 = [-3.3, 0, -0.75], WR_B: V3 = [-1.8, 0, -0.78], WR_DOOR: V3 = [-6.7, 0, -1.1]; // r17 (#294): B 0.42 m clear of the wireless desk (he stood in it)
/** r17 (#294 "he goes through the chair and table"): the war room's solids (room-local, the floor at y 0) for fit() / detour():
 *  the wireless desk + set, the map table, the five chairs, the two side desks, the filing cabinets, the beam posts */
export const WR_SOLIDS: Solid[] = [
  { kind: "box", c: [-2.5, 0.65, -1.7], h: [1.1, 0.65, 0.5], name: "wireless desk" }, { kind: "box", c: [1.2, 0.46, -0.7], h: [1.4, 0.46, 0.9], name: "map table" },
  ...([[-2.8, -0.7], [0.4, 0.8], [1.9, 0.8], [2.1, 3.3], [-4.6, 3.1]] as [number, number][]).map(([x, z]): Solid => ({ kind: "box", c: [x, 0.5, z], h: [0.24, 0.5, 0.24], name: "chair" })),
  ...([[2.4, 2.6], [-4.6, 2.4]] as [number, number][]).map(([x, z]): Solid => ({ kind: "box", c: [x, 0.4, z], h: [0.7, 0.4, 0.4], name: "side desk" })),
  { kind: "box", c: [5.47, 0.68, -1.25], h: [0.48, 0.68, 1.0], name: "cabinets" },
  ...[-5, -2.5, 0, 2.5, 5].flatMap((x): Solid[] => [{ kind: "box", c: [x, 1.4, -3.88], h: [0.1, 1.4, 0.1], name: "post" }, { kind: "box", c: [x, 1.4, 3.6], h: [0.1, 1.4, 0.1], name: "post" }]),
];

/** a painted wall map of Europe 1944 (sea, land masses, borders, front lines, pins, the title) */
const mapTex = (key: string, w: number, h: number) => ctx2tex(canvas(w, h, (g, r) => {
  g.fillStyle = "#9cc0cc"; g.fillRect(0, 0, w, h);
  const land = (pts: [number, number][], c: string) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.closePath(); g.fill(); g.strokeStyle = "#5a5040"; g.lineWidth = 3; g.stroke(); };
  land([[0.0, 0.42], [0.18, 0.3], [0.34, 0.22], [0.52, 0.2], [0.7, 0.14], [1, 0.12], [1, 1], [0.62, 1], [0.56, 0.84], [0.46, 0.92], [0.4, 0.78], [0.3, 0.86], [0.22, 0.74], [0.12, 0.8], [0.04, 0.66]], "#e8dcb8"); // the continent
  land([[0.14, 0.06], [0.2, 0.02], [0.24, 0.12], [0.22, 0.24], [0.16, 0.26], [0.12, 0.16]], "#e6d4b0"); // Britain
  land([[0.07, 0.12], [0.11, 0.1], [0.12, 0.18], [0.08, 0.2]], "#d8e0b8"); // Ireland
  g.fillStyle = "rgba(200,60,50,0.28)"; g.beginPath(); g.ellipse(0.48 * w, 0.42 * h, 0.16 * w, 0.14 * h, 0.2, 0, 7); g.fill(); // the Reich
  g.strokeStyle = "#b02a22"; g.lineWidth = 6; g.setLineDash([14, 8]); g.beginPath(); g.moveTo(0.3 * w, 0.24 * h); g.bezierCurveTo(0.34 * w, 0.4 * h, 0.3 * w, 0.55 * h, 0.36 * w, 0.72 * h); g.stroke(); g.setLineDash([]);
  g.strokeStyle = "rgba(60,60,60,0.25)"; g.lineWidth = 1; for (let x = 0; x < w; x += w / 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += h / 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "#c82a22" : "#2a4ab0"; g.beginPath(); g.arc((0.2 + r() * 0.6) * w, (0.2 + r() * 0.6) * h, 5, 0, 7); g.fill(); }
  g.strokeStyle = "#c82a22"; g.lineWidth = 4; g.beginPath(); g.moveTo(0.42 * w, 0.32 * h); g.lineTo(0.2 * w, 0.18 * h); g.stroke(); // the V-2 line: The Hague -> London
  g.fillStyle = "#2a2018"; g.font = `bold ${Math.round(h * 0.07)}px Georgia`; g.textAlign = "center"; g.fillText("EUROPE  -  1944", w / 2, h * 0.08);
}, key.length * 7));

/** the war room under the street */
export const warRoom = (R: THREE.Group) => {
  const b = new Batch(), r = rng(5150), X = 6, Z = 4, H = 3.2, o = (x: number, y: number, z: number): V3 => wr(x, y, z);
  const B3 = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => box(b, m, WR[0] + x0, WR[1] + y0, WR[2] + z0, WR[0] + x1, WR[1] + y1, WR[2] + z1);
  const cream = pbr("rkWRCream", "ph_raked_dirt", 2, "#efe6cc"), dado = pbr("rkWRDado", "ph_raked_dirt", 2, "#7e8a6a"), lino = pbr("rkWRBoards", "weathered_planks", 1.6, "#8a5c40") /* r19 (#313): a plank floor with dark gaps (the flat near-black lino went violet, a flat colour read salmon) */, red = std("rkWRBeam", { color: "#9a2a22", roughness: 0.55, metalness: 0.3 });
  B3(lino, -X, -0.1, -Z, X, 0, Z); B3(cream, -X, H, -Z, X, H + 0.1, Z);
  for (const [x0, z0, x1, z1] of [[-X, -Z - 0.1, X, -Z], [-X - 0.1, -Z, -X, -1.7], [-X - 0.1, -0.5, -X, Z], [X, -Z, X + 0.1, Z]] as [number, number, number, number][]) { B3(dado, x0, 0, z0, x1, 1.1, z1); B3(cream, x0, 1.1, z0, x1, H, z1); }
  B3(cream, -X - 0.1, 2.2, -1.7, -X, H, -0.5); /* bugcheck 2026-11-20 (f616-618): the left wall ran solid across the doorway (z -1.7..-0.5, 2.2 high), so the generals ran into it; now it stops at the jambs, a lintel above */
  for (let x = -5; x <= 5; x += 2.5) B3(red, x - 0.12, H - 0.36, -Z, x + 0.12, H, Z); // the steel beams
  for (let x = -5; x <= 5; x += 2.5) for (const z of [-Z + 0.12, Z - 0.3]) B3(red, x - 0.1, 0, z - 0.1, x + 0.1, H - 0.36, z + 0.1); // their posts
  // the door they run out of (back wall, right): a dark corridor behind an open steel door
  // r19 (#313 "no door? and just violet"): the doorway in the left wall is a real opening now: a lit corridor beyond it (floor,
  // walls, ceiling, a lamp), a painted steel architrave, and the steel door swung open INTO the room against the far jamb side
  // (the old leaf was rotated into the wall, so only a dark panel showed)
  { const DZ0 = -1.7, DZ1 = -0.5, DH = 2.2, frameM = std("rkWRJamb", { color: "#3e4a40", roughness: 0.45, metalness: 0.35 }), doorM = std("rkWRDoor", { color: "#6f8270", roughness: 0.42, metalness: 0.45 });
    const corr = std("rkWRCorr", { color: "#ecdcb6", emissive: "#7a5c34", roughness: 0.9 }), corrD = std("rkWRCorrD", { color: "#8e9a74", emissive: "#3a3a22", roughness: 0.9 }); // the lamp-lit corridor (own warm glow: the toon shading left it a black hole)
    B3(lino, -X - 2.8, -0.1, DZ0 - 0.4, -X, 0, DZ1 + 0.4); B3(corr, -X - 2.8, DH + 0.4, DZ0 - 0.4, -X, DH + 0.5, DZ1 + 0.4);
    for (const [z0, z1] of [[DZ0 - 0.5, DZ0 - 0.4], [DZ1 + 0.4, DZ1 + 0.5]]) { B3(corrD, -X - 2.8, 0, z0, -X - 0.1, 1.1, z1); B3(corr, -X - 2.8, 1.1, z0, -X - 0.1, DH + 0.4, z1); }
    B3(corr, -X - 2.9, 0, DZ0 - 0.4, -X - 2.8, DH + 0.4, DZ1 + 0.4); B3(corrD, -X - 2.8, 0, DZ0 - 0.4, -X - 2.78, 1.1, DZ1 + 0.4);
    { const l = new THREE.PointLight("#ffe2b0", 7, 6, 1.4); l.position.set(...o(-X - 1.6, DH + 0.2, (DZ0 + DZ1) / 2)); R.add(l); }
    put(b, new THREE.SphereGeometry(0.12, 12, 8).translate(...o(-X - 1.6, DH + 0.3, (DZ0 + DZ1) / 2)), std("rkWRBulb", { color: "#fff2c8", emissive: "#ffd890", emissiveIntensity: 1.4 }));
    B3(frameM, -X - 0.02, 0, DZ0 - 0.14, -X + 0.08, DH + 0.14, DZ0); B3(frameM, -X - 0.02, 0, DZ1, -X + 0.08, DH + 0.14, DZ1 + 0.14); B3(frameM, -X - 0.02, DH, DZ0 - 0.14, -X + 0.08, DH + 0.14, DZ1 + 0.14);
    const leaf = new THREE.Group(); const L1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, DH - 0.04, 1.16).translate(0, (DH - 0.04) / 2, 0.58), doorM); leaf.add(L1);
    for (const y of [0.35, 1.25]) for (const s2 of [-1, 1]) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.72, 0.84).translate(s2 * 0.04, y + 0.36, 0.58), frameM); leaf.add(pnl); }
    for (const s2 of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.16).translate(s2 * 0.06, 1.05, 1.0), std("rkWRHandle", { color: "#c8a85a", roughness: 0.3, metalness: 0.85 })); leaf.add(h); }
    leaf.traverse((q) => { (q as THREE.Mesh).castShadow = (q as THREE.Mesh).receiveShadow = true; });
    leaf.rotation.y = 1.84; leaf.position.set(...o(-X + 0.1, 0, DZ0)); leaf.name = "rkWRDoorLeaf"; R.add(leaf); }
  // the wall map + its frame
  const map = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.3), sm("rkWRMap", () => new THREE.MeshLambertMaterial({ map: mapTex("wallmap", 1024, 368) }))); map.position.set(...o(-1.2, 1.85, -Z + 0.03)); R.add(map);
  B3(MAT.darkWood(), -4.5, 0.66, -Z, 2.1, 0.72, -Z + 0.06); B3(MAT.darkWood(), -4.5, 3.0, -Z, 2.1, 3.04, -Z + 0.06);
  // the map table with its pins + a pointer, chairs
  B3(MAT.wood(), -0.2, 0.86, -1.6, 2.6, 0.92, 0.2); for (const [x, z] of [[-0.1, -1.5], [2.5, -1.5], [-0.1, 0.1], [2.5, 0.1]]) B3(MAT.darkWood(), x - 0.05, 0, z - 0.05, x + 0.05, 0.86, z + 0.05);
  { const t = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6).rotateX(-Math.PI / 2), sm("rkWRTableMap", () => new THREE.MeshLambertMaterial({ map: mapTex("tablemap", 768, 480) }))); t.position.set(...o(1.2, 0.925, -0.7)); R.add(t); }
  for (let i = 0; i < 14; i++) put(b, new THREE.CylinderGeometry(0.018, 0.018, 0.09, 6).translate(...o(0.1 + r() * 2.2, 0.97, -1.4 + r() * 1.4)), i % 2 ? std("rkPinR", { color: "#c82a22" }) : std("rkPinB", { color: "#2a4ab0" }));
  // the wireless desk (A's): a walnut set with a glowing dial, a headset, a green-shaded lamp; a phone desk with three phones
  B3(MAT.wood(), -3.6, 0.74, -2.2, -1.4, 0.8, -1.2); for (const [x, z] of [[-3.5, -2.1], [-1.5, -2.1], [-3.5, -1.3], [-1.5, -1.3]]) B3(MAT.darkWood(), x - 0.04, 0, z - 0.04, x + 0.04, 0.74, z + 0.04);
  B3(std("rkWireless", { color: "#6a4228", roughness: 0.45, metalness: 0.1 }), -3.2, 0.8, -2.15, -2.4, 1.3, -1.75);
  { const dm = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), std("rkWRDial", { color: "#f0d890", emissive: "#a07820", roughness: 0.3 })); dm.position.set(...o(-2.95, 1.05, -1.745)); dm.name = "rkWRDial"; R.add(dm); }
  for (const [x, z, c] of [[-2.0, -1.6, "#1c1c1c"], [-1.7, -1.75, "#b02a22"], [-1.95, -1.9, "#e8e2d0"]] as [number, number, string][]) { B3(std("rkPhone" + c, { color: c, roughness: 0.3, metalness: 0.2 }), x - 0.08, 0.8, z - 0.1, x + 0.08, 0.88, z + 0.1); put(b, new THREE.CapsuleGeometry(0.025, 0.16, 4, 8).rotateZ(Math.PI / 2).translate(...o(x, 0.92, z)), std("rkPhone" + c, { color: c })); }
  const lamps: THREE.Vector3[] = [];
  for (const [x, z] of [[-1.8, -2.05], [2.4, 2.6], [-4.6, 2.4]] as [number, number][]) { rod(b, gilt(), o(x, 0.8, z), o(x, 1.15, z), 0.012, 6); put(b, new THREE.ConeGeometry(0.16, 0.12, 16, 1, true).translate(...o(x, 1.2, z)), std("rkLampGreen", { color: "#2a6a3a", roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }));
    put(b, new THREE.SphereGeometry(0.04, 8, 6).translate(...o(x, 1.16, z)), std("rkBulb", { color: "#fff2c8", emissive: "#ffdc90" })); lamps.push(new THREE.Vector3(...o(x, 1.1, z))); }
  for (const [x, z] of [[2.4, 2.6], [-4.6, 2.4]] as [number, number][]) { B3(MAT.wood(), x - 0.7, 0.74, z - 0.4, x + 0.7, 0.8, z + 0.4); for (const dx of [-0.6, 0.6]) for (const dz of [-0.3, 0.3]) B3(MAT.darkWood(), x + dx - 0.04, 0, z + dz - 0.04, x + dx + 0.04, 0.74, z + dz + 0.04); B3(flat("rkPapers", "#f2eee2"), x - 0.3, 0.8, z - 0.2, x + 0.2, 0.81, z + 0.15); }
  for (const [x, z] of [[-2.8, -0.7], [0.4, 0.8], [1.9, 0.8], [2.1, 3.3], [-4.6, 3.1]] as [number, number][]) { B3(MAT.darkWood(), x - 0.22, 0.44, z - 0.22, x + 0.22, 0.5, z + 0.22); B3(MAT.darkWood(), x - 0.22, 0.5, z + 0.18, x + 0.22, 1.0, z + 0.22); for (const dx of [-0.18, 0.18]) for (const dz of [-0.18, 0.18]) B3(MAT.darkWood(), x + dx - 0.02, 0, z + dz - 0.02, x + dx + 0.02, 0.44, z + dz + 0.02); }
  // the clock, a "SILENCE" sign, ventilation trunking, filing cabinets
  { const c = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), sm("rkWRClock", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 256, (g) => { g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = "#1c1c1c"; g.lineWidth = 8; g.stroke();
    for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.lineTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineWidth = 6; g.stroke(); }
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 98); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(110, 40); g.stroke(); }, 9)) }))); c.position.set(...o(3.0, 2.55, -Z + 0.04)); R.add(c); }
  B3(std("rkTrunk", { color: "#8a8a80", roughness: 0.5, metalness: 0.5 }), -X, H - 0.7, -Z + 0.05, X, H - 0.45, -Z + 0.35);
  for (let k = 0; k < 3; k++) { B3(std("rkCab", { color: "#5a6a5a", roughness: 0.5, metalness: 0.4 }), 5.0, 0, -2.2 + k * 0.7, 5.95, 1.35, -1.6 + k * 0.7); for (let d = 0; d < 3; d++) B3(MAT.chrome(), 4.98, 0.3 + d * 0.4, -1.95 + k * 0.7, 5.0, 0.33 + d * 0.4, -1.85 + k * 0.7); }
  b.build(R);
  for (const p of [[-1.5, 2.8, -1.0], [2.5, 2.8, 1.0]] as V3[]) { const l = new THREE.PointLight("#ffe2b0", 5, 11, 1.6); l.position.set(...o(...p)); R.add(l); }
  for (const p of lamps) { const l = new THREE.PointLight("#ffe7a8", 1.2, 3, 2); l.position.copy(p); R.add(l); }
};

/** r17 (#293 "a front facing view with better garden entry points"): the forecourt between the portico and the street: a
 *  stepped podium under the portico, Portland paving, two lawns in clipped box hedges, iron railings on a stone kerb with
 *  ball-capped gate piers and the two gates swung open, four lamp standards along the path, 1940 sandbag walls at the door */
const forecourt = (b: Batch, P: THREE.Material, Z0: number) => {
  const SY = STREET_Y, Zp = Z0 - 2.8, ZG = -36, iron = MAT.black(), pave = pbr("rkForecourt", "rock_face", 2.2, "#ddd6c6"), lawn = pbr("rkLawn", "aerial_mud_1", 2.5, "#8db463"), hedge = pbr("rkBoxHedge", "aerial_mud_1", 1.1, "#4f7a3e");
  box(b, P, -4.6, SY, Zp, 4.6, SY + 0.54, Z0 - 0.05); // the podium under the portico
  for (let k = 0; k < 3; k++) box(b, P, -5.4 - 0.3 * k, SY, Zp - 0.5 * (k + 1), 5.4 + 0.3 * k, SY + 0.18 * (3 - k), Zp - 0.5 * k); // three steps up
  box(b, pave, -15, SY, ZG, 15, SY + 0.03, Zp - 1.5);
  for (const s of [-1, 1]) { const xa = Math.min(s * 3.4, s * 13.4), xb = Math.max(s * 3.4, s * 13.4);
    box(b, lawn, xa, SY + 0.03, -33.4, xb, SY + 0.09, -18.2);
    box(b, hedge, xa - 0.3, SY + 0.03, -33.7, xb + 0.3, SY + 0.68, -33.4); box(b, hedge, xa - 0.3, SY + 0.03, -18.2, xb + 0.3, SY + 0.68, -17.9); // the long sides
    const xo = s < 0 ? xa : xb, xi = s < 0 ? xb : xa; box(b, hedge, xo - 0.3 * (s < 0 ? 1 : 0), SY + 0.03, -33.4, xo + 0.3 * (s < 0 ? 0 : 1), SY + 0.68, -18.2);
    box(b, hedge, xi - 0.3 * (s < 0 ? 0 : 1), SY + 0.03, -33.4, xi + 0.3 * (s < 0 ? 1 : 0), SY + 0.68, -26.8); box(b, hedge, xi - 0.3 * (s < 0 ? 0 : 1), SY + 0.03, -24.8, xi + 0.3 * (s < 0 ? 1 : 0), SY + 0.68, -18.2); // a gap onto the path
    for (const z of [-33.55, -18.05]) for (const x of [xa - 0.15, xb + 0.15]) put(b, new THREE.SphereGeometry(0.42, 12, 8).translate(x, SY + 0.9, z), hedge); // topiary balls on the hedge corners
    // the railing on its stone kerb (gate gap at |x| < 2.6) + the gate piers + the open gate leaf
    const r0 = s * 2.6, r1 = s * 15; box(b, P, Math.min(r0, r1), SY, ZG - 0.2, Math.max(r0, r1), SY + 0.45, ZG + 0.2);
    for (let x = Math.min(r0, r1) + 0.3; x < Math.max(r0, r1) - 0.2; x += 0.24) { rod(b, iron, [x, SY + 0.45, ZG], [x, SY + 1.85, ZG], 0.022, 5); put(b, new THREE.ConeGeometry(0.045, 0.14, 4).translate(x, SY + 1.92, ZG), iron); }
    for (const y of [SY + 0.62, SY + 1.7]) box(b, iron, Math.min(r0, r1), y, ZG - 0.03, Math.max(r0, r1), y + 0.05, ZG + 0.03);
    for (const x of [r0, r1]) { box(b, P, x - 0.5, SY, ZG - 0.5, x + 0.5, SY + 3.0, ZG + 0.5); box(b, P, x - 0.62, SY + 3.0, ZG - 0.62, x + 0.62, SY + 3.25, ZG + 0.62); put(b, new THREE.SphereGeometry(0.42, 16, 10).translate(x, SY + 3.68, ZG), P); }
    const a = (68 * Math.PI) / 180, d: V3 = [-s * Math.cos(a), 0, Math.sin(a)], h0: V3 = [r0 - s * 0.5, SY, ZG], at = (t: number, y: number): V3 => [h0[0] + d[0] * t, y, h0[2] + d[2] * t];
    for (let t = 0; t <= 2.05; t += 0.17) rod(b, iron, at(t, SY + 0.1), at(t, SY + 2.2 + 0.25 * Math.sin((t / 2.05) * Math.PI)), 0.024, 5); // the leaf swung in, an arched top
    for (const y of [SY + 0.15, SY + 1.1, SY + 2.1]) rod(b, iron, at(0, y), at(2.05, y), 0.03, 5);
    // lamp standards beside the path
    for (const z of [-31, -21]) { const x = s * 2.9; rod(b, iron, [x, SY, z], [x, SY + 3.4, z], 0.07, 8); put(b, new THREE.CylinderGeometry(0.16, 0.2, 0.3, 8).translate(x, SY + 0.15, z), iron);
      box(b, iron, x - 0.2, SY + 3.4, z - 0.2, x + 0.2, SY + 3.48, z + 0.2); box(b, std("rkLampGlass", { color: "#f6ecc8", emissive: "#5a4a20", roughness: 0.2 }), x - 0.16, SY + 3.48, z - 0.16, x + 0.16, SY + 3.9, z + 0.16); put(b, new THREE.ConeGeometry(0.26, 0.28, 4).rotateY(Math.PI / 4).translate(x, SY + 4.04, z), iron); }
    sandbagWall(b, [[s * 5.2, Zp - 1.8], [s * 9.5, Zp - 1.8]], SY + 0.03, 7, 31 + s); }
};

/** the War Office round our roof block: a rusticated base, giant engaged columns + pediments over the windows, a heavy
 *  cornice, four domed corner turrets on the roof, the Royal Arms over the entrance */
export const warOffice = (R: THREE.Group) => {
  const b = new Batch(), P = portland(), rust = pbr("rkRusticated", "rock_face", 1.2, "#e6e0d2");
  const X0 = -15.3, X1 = 15.3, Z0 = -11.3, Z1 = 9.3, top = -0.6;
  // the rusticated ground + first floor (deep horizontal joints)
  for (let y = STREET_Y; y < STREET_Y + 8; y += 0.7) { box(b, rust, X0 - 0.25, y, Z0 - 0.25, X1 + 0.25, y + 0.6, Z0 - 0.05); box(b, rust, X0 - 0.25, y, Z0, X0 - 0.05, y + 0.6, Z1); box(b, rust, X1 + 0.05, y, Z0, X1 + 0.25, y + 0.6, Z1); }
  // giant columns between the windows of the upper floors (south + east + west faces), each with a base and a capital
  const col = (x: number, z: number) => { put(b, new THREE.CylinderGeometry(0.42, 0.46, 12.6, 16).translate(x, STREET_Y + 8.9 + 6.3, z), P); put(b, new THREE.BoxGeometry(1.1, 0.5, 1.1).translate(x, STREET_Y + 8.5 + 0.25, z), P); put(b, new THREE.BoxGeometry(1.2, 0.55, 1.2).translate(x, STREET_Y + 21.5 + 0.27, z), P); };
  for (let x = -13; x <= 13; x += 3.25) col(x, Z0 - 0.35); for (let z = -9; z <= 7; z += 4) { col(X0 - 0.35, z); col(X1 + 0.35, z); }
  // window pediments on the piano nobile (between the columns)
  for (let x = -11.4; x <= 11.4; x += 3.25) { const sh = new THREE.Shape(); sh.moveTo(-0.9, 0); sh.lineTo(0.9, 0); sh.lineTo(0, 0.5); sh.closePath(); put(b, new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false }).translate(x, STREET_Y + 13.2, Z0 - 0.55), P); }
  // the heavy cornice + a frieze band
  box(b, P, X0 - 0.9, top - 1.4, Z0 - 0.9, X1 + 0.9, top - 0.6, Z1 + 0.9); box(b, P, X0 - 0.5, top - 2.4, Z0 - 0.5, X1 + 0.5, top - 1.4, Z1 + 0.5);
  // the entrance: a portico of 4 columns, a pediment, the Royal Arms (painted lion + unicorn shield) and WAR OFFICE
  for (const x of [-3, -1, 1, 3]) put(b, new THREE.CylinderGeometry(0.35, 0.38, 7.6, 16).translate(x, STREET_Y + 3.8, Z0 - 2.2), P);
  box(b, P, -4, STREET_Y + 7.6, Z0 - 2.8, 4, STREET_Y + 8.4, Z0 - 0.2);
  { const sh = new THREE.Shape(); sh.moveTo(-4.2, 0); sh.lineTo(4.2, 0); sh.lineTo(0, 1.8); sh.closePath(); put(b, new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }).translate(0, STREET_Y + 8.4, Z0 - 2.8), P); }
  { const arms = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), sm("rkArms", () => new THREE.MeshLambertMaterial({ transparent: true, map: ctx2tex(canvas(512, 228, (g) => { g.clearRect(0, 0, 512, 228);
    g.fillStyle = "#c8a24a"; g.beginPath(); g.moveTo(206, 40); g.lineTo(306, 40); g.lineTo(306, 130); g.quadraticCurveTo(256, 190, 206, 130); g.closePath(); g.fill(); g.fillStyle = "#b02a22"; g.fillRect(214, 48, 42, 40); g.fillRect(256, 90, 42, 36); g.fillStyle = "#2a4ab0"; g.fillRect(256, 48, 42, 40);
    g.fillStyle = "#c8a24a"; g.beginPath(); g.ellipse(160, 110, 40, 55, -0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(352, 110, 40, 55, 0.3, 0, 7); g.fill(); g.beginPath(); g.arc(256, 26, 24, 0, 7); g.fill();
    g.fillStyle = "#3a2a18"; g.font = "bold 34px Georgia"; g.textAlign = "center"; g.fillText("WAR  OFFICE", 256, 218); }, 21)) }))); arms.position.set(0, STREET_Y + 9.2, Z0 - 2.82); R.add(arms); }
  // domed corner turrets on the roof (drum + colonnette ring + lead dome + lantern + gilt finial)
  for (const [x, z] of [[X0 + 1.4, Z0 + 1.4], [X1 - 1.4, Z0 + 1.4]] as [number, number][]) { // the two south (front) corners: the north ones would sit in the mansard + chimneys
    put(b, new THREE.CylinderGeometry(2.0, 2.1, 3.4, 20).translate(x, 1.7, z), P);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; put(b, new THREE.CylinderGeometry(0.12, 0.12, 2.6, 8).translate(x + Math.cos(a) * 2.15, 1.9, z + Math.sin(a) * 2.15), P); }
    put(b, new THREE.CylinderGeometry(2.35, 2.35, 0.35, 24).translate(x, 3.55, z), P);
    put(b, new THREE.SphereGeometry(2.1, 24, 12, 0, 6.29, 0, Math.PI / 2).scale(1, 1.25, 1).translate(x, 3.7, z), lead());
    put(b, new THREE.CylinderGeometry(0.5, 0.55, 1.1, 12).translate(x, 6.6, z), P); put(b, new THREE.ConeGeometry(0.55, 0.8, 12).translate(x, 7.5, z), lead());
    put(b, new THREE.SphereGeometry(0.18, 10, 8).translate(x, 8.05, z), gilt()); rod(b, gilt(), [x, 8.1, z], [x, 8.8, z], 0.03, 6); }
  forecourt(b, P, Z0);
  b.build(R);
};
