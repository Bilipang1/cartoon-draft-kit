// Heist (script v23 APPROVED 2026-11-18): the story props as real three.js meshes, real sizes in metres (refs:
// out/heist/realrefs/SOURCES.md), the user's PBR textures from public/bell/tex (read only, nothing new downloaded).
// - Hawking's powered wheelchair (generic black, no brand): padded seat + tall back + head rest, armrests, the speech
//   screen on a swing arm off the left armrest, the driver's joystick box on the right, mid drive wheels + casters, battery
//   box, footplate. Origin = the seat top centre, front = +z.
// - Shovel (round-point, ash handle + D-grip), 400 oz gold bars (trapezoid 25 x 7 x 4 cm, drawn x1.6 for the cartoon) and a
//   stack of them, the two hand-drawn heist plans (+ torn halves), car keys on a ring with a fob, steel handcuffs, the tunnel
//   prop timber Big Smoke pulls, a steering wheel.
// Ink: an inverted-hull outline in the cards' plum ink. Rendering helpers follow rocket/props3d.ts (snap / snapFit).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { staticFile } from "remotion";
import { Pen, Hold, setProps3D } from "../../engine/toon";

type P2 = [number, number];
type V3 = [number, number, number];
const TEX: Record<string, THREE.Texture> = {};
const IMG: Record<string, HTMLImageElement> = {};
const NAMES = ["metal_diff", "metal_nor", "leather_diff", "leather_nor", "leather_rough", "linen_diff", "darkwood_diff", "darkwood_nor", "ph_brown_planks_05_diff", "ph_brown_planks_05_nor"];
let ready: Promise<void> | null = null;
export const loadHeistProps = () => ready ??= Promise.all(NAMES.map((n) => new Promise<void>((ok, bad) => {
  const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => bad(new Error("heist tex " + n)); im.src = staticFile(`bell/tex/${n}.jpg`);
}))).then(() => {
  for (const n of NAMES) { const t = new THREE.Texture(IMG[n]); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (/diff/.test(n)) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; }
  setProps3D(hold3d, null, null); // this short's hand props on the cards (engine hook, this bundle only)
});

// ---------------- hand props drawn on the cards (engine Hold3D hook; film scene 1) ----------------
// "tin" = a fried-chicken drumstick (Big Smoke), "rag" = a red poker chip (CJ; ArmPose.coat = the toss: 0 in the hand .. 1 at the
// top of its arc, it spins on the way). Both drawn in the cards' own flat style with the plum ink.
function hold3d(p: Pen, k: Hold, h: P2, d: P2, u: number, HH: number, coat = 0) {
  const G = p.g, W = HH / 0.94, ink = "#241726";
  if (k === "tin") { // the drumstick: the bone toward the wrist, the crispy meat out past the fist along the forearm
    const l = Math.hypot(d[0], d[1]) || 1, ax = d[0] / l, ay = d[1] / l, ang = Math.atan2(ay, ax);
    G.save(); G.translate(h[0] + ax * 0.1 * W, h[1] + ay * 0.1 * W); G.rotate(ang); G.lineJoin = "round"; G.lineWidth = 2.4 * u; G.strokeStyle = ink;
    G.fillStyle = "#f4ead6"; G.beginPath(); G.ellipse(-0.17 * W, 0, 0.05 * W, 0.035 * W, 0, 0, 7); G.fill(); G.stroke(); G.fillRect(-0.17 * W, -0.02 * W, 0.12 * W, 0.04 * W);
    G.beginPath(); G.moveTo(-0.17 * W, -0.02 * W); G.lineTo(-0.05 * W, -0.02 * W); G.moveTo(-0.17 * W, 0.02 * W); G.lineTo(-0.05 * W, 0.02 * W); G.stroke();
    const gr = G.createRadialGradient(0.08 * W, -0.04 * W, 0, 0.06 * W, 0, 0.16 * W); gr.addColorStop(0, "#f2b45a"); gr.addColorStop(0.6, "#c8762a"); gr.addColorStop(1, "#8a4618");
    G.fillStyle = gr; G.beginPath(); G.ellipse(0.07 * W, 0, 0.15 * W, 0.1 * W, 0, 0, 7); G.fill(); G.stroke();
    G.fillStyle = "rgba(110,52,16,0.55)"; for (const [x, y, r] of [[0.02, -0.04, 0.02], [0.11, 0.03, 0.025], [0.15, -0.03, 0.015], [0.04, 0.05, 0.018]]) { G.beginPath(); G.arc(x * W, y * W, r * W, 0, 7); G.fill(); }
    G.restore(); return; }
  // scene 2 hand props, the real 3D models shot to sprites (snap) and drawn at the hand, 463 card units per metre (SU):
  // "revolver" = the truck keys dangling from the fingers (coat = swing angle), "glass" = the shovel (coat = tilt), "binoc" = the
  // marker, "bottle" = a torn pad page (coat 0 A-left, 1 A-right, 2 B-left, 3 B-right; the page flaps a little)
  if (k === "bottle" && coat >= 25) { // a black leather briefcase hanging from the fist by its handle (coat - 30 = swing)
    const sw = Math.max(-0.5, Math.min(0.5, coat - 30)), bw = 0.42 * W, bh = 0.3 * W;
    G.save(); G.translate(h[0], h[1]); G.rotate(sw); G.lineJoin = "round"; G.lineWidth = 2.4 * u; G.strokeStyle = ink;
    G.fillStyle = "#2a2226"; G.beginPath(); G.roundRect(-0.07 * W, -0.02 * W, 0.14 * W, 0.08 * W, 0.03 * W); G.stroke();
    G.beginPath(); G.roundRect(-bw / 2, 0.05 * W, bw, bh, 0.03 * W); G.fill(); G.stroke();
    G.fillStyle = "#d8a83a"; for (const s2 of [-1, 1]) { G.beginPath(); G.rect(s2 * 0.12 * W - 0.02 * W, 0.08 * W, 0.04 * W, 0.04 * W); G.fill(); G.stroke(); }
    G.restore(); return; }
  if (k === "bottle" && coat >= 10) { // the granny's handbag (crime cutaway): a big red bag hanging from the fist by its strap, swinging (coat - 15 = swing)
    const sw = Math.max(-0.8, Math.min(0.8, coat - 15)), bw = 0.46 * W, bh = 0.34 * W;
    G.save(); G.translate(h[0], h[1]); G.rotate(sw); G.lineJoin = "round"; G.lineWidth = 2.4 * u; G.strokeStyle = ink;
    G.beginPath(); G.moveTo(-0.08 * W, 0.16 * W); G.quadraticCurveTo(0, -0.05 * W, 0.08 * W, 0.16 * W); G.lineWidth = 4 * u; G.strokeStyle = "#7a1418"; G.stroke(); G.lineWidth = 2.4 * u; G.strokeStyle = ink;
    G.fillStyle = "#c8242c"; G.beginPath(); G.moveTo(-bw / 2, 0.15 * W); G.lineTo(bw / 2, 0.15 * W); G.lineTo(bw / 2 + 0.03 * W, 0.15 * W + bh); G.lineTo(-bw / 2 - 0.03 * W, 0.15 * W + bh); G.closePath(); G.fill(); G.stroke();
    G.fillStyle = "#e8b83a"; G.beginPath(); G.arc(0, 0.2 * W, 0.025 * W, 0, 7); G.fill(); G.stroke();
    G.restore(); return; }
  if (k === "revolver" || k === "glass" || k === "binoc" || k === "bottle") {
    const UPM = 463, draw = (c: HTMLCanvasElement, sizeM: number, ox: number, oy: number) => { const s = sizeM * UPM; G.drawImage(c, h[0] + ox * UPM - s / 2, h[1] + oy * UPM - s / 2, s, s); };
    if (k === "revolver") draw(snap("keysH", carKeys, 0.3, 0.2, Math.max(-0.6, Math.min(0.6, coat)), 0.2, 256), 0.2, 0, 0.07);
    else if (k === "glass") draw(snap("shovelH", () => shovel(), 0.35, 0.15, Math.max(-0.8, Math.min(0.8, coat)), 1.5, 512), 1.5, 0, 0);
    else if (k === "binoc" && coat >= 30) draw(snap("lanternH", lantern, 0.3, 0.1, Math.max(-0.5, Math.min(0.5, coat - 35)), 0.75, 256), 0.75, 0, 0); // the bail in the fist, swinging
    else if (k === "binoc" && coat >= 10) draw(snap("barH", goldBar, 0.5, 0.35, Math.max(-1.6, Math.min(1.6, coat - 15)), 0.46, 256), 0.46, 0, 0); // a gold bar in the fist (coat - 15 = roll)
    else if (k === "binoc") draw(snap("markerH", markerPen, 0.3, 0.3, 0.7, 0.2, 128), 0.2, 0, -0.03);
    else { const which = Math.round(coat) % 4, side = which % 2 ? 1 : -1, pg: "A" | "B" = which < 2 ? "A" : "B"; draw(snap("pageH" + which, () => { const p = plan(pg, side as 1 | -1); p.scale.setScalar(0.8); return p; }, 0, 0, side * 0.15, 0.45, 256), 0.45, side * 0.08, -0.06); }
    return; } // (the engine draws the hand dot over it)
  if (k === "rag") { // the chip: tossed straight up off the thumb, spinning (an edge-on squash), lands back in the fist
    const up = Math.max(0, coat), x = h[0], y = h[1] - 0.08 * W - up * 1.3 * W, r = 0.12 * W, sq = up > 0.01 ? Math.abs(Math.cos(up * 9)) * 0.85 + 0.15 : 0.35;
    G.save(); G.lineWidth = 2.2 * u; G.strokeStyle = ink; G.fillStyle = "#d8322a"; G.beginPath(); G.ellipse(x, y, r, r * sq, 0.2, 0, 7); G.fill(); G.stroke();
    G.strokeStyle = "#f4f0e6"; G.lineWidth = 2.6 * u; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; G.beginPath(); G.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7 * sq); G.lineTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95 * sq); G.stroke(); }
    G.restore(); return; }
}

/** a fried-chicken bucket (red + white stripes, a lid tucked under it, drumsticks heaped over the rim); origin = its base */
export const chickenBucket = () => {
  const g = new THREE.Group(); g.name = "hsBucket";
  const stripes = M("bucketStripes", () => std({ roughness: 0.6, map: canvasTex(256, 128, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#f4f0e6" : "#c4262a"; c.fillRect(i * 16, 0, 16, 128); } c.fillStyle = "#f4f0e6"; c.fillRect(0, 44, 256, 40); c.fillStyle = "#c4262a"; c.font = "bold 28px Arial"; c.textAlign = "center"; c.fillText("CLUCK", 64, 74); c.fillText("CLUCK", 192, 74); }) }));
  add(g, cyl(0.13, 0.22, 28, 0.1), stripes, [0, 0.11, 0], [0, 0, 0], 0.003);
  const meat = M("drumMeat", () => std({ color: "#c8762a", roughness: 0.55, emissive: "#5a2a08", emissiveIntensity: 0.25 })), bone = M("drumBone", () => std({ color: "#f4ead6", roughness: 0.5 }));
  seed = 77; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + rnd() * 0.5, r = 0.06 + rnd() * 0.04, d = new THREE.Group();
    add(d, new THREE.SphereGeometry(0.045, 14, 10).scale(1, 0.75, 1.5), meat, [0, 0, 0], [0, 0, 0], 0.003); add(d, cyl(0.01, 0.06, 8), bone, [0, 0, -0.075], [Math.PI / 2, 0, 0], 0.002);
    d.position.set(Math.cos(a) * r, 0.24 + rnd() * 0.04, Math.sin(a) * r); d.rotation.set(0.6 + rnd() * 0.5, a + Math.PI, rnd() * 0.6); g.add(d); }
  g.traverse((o) => { o.castShadow = true; }); return g;
};

// ---------------- helpers ----------------
const tx = (n: string, rx = 1, ry = rx) => { const t = TEX[n].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
const MATS: Record<string, THREE.Material> = {};
const M = (key: string, mk: () => THREE.Material) => MATS[key] ??= Object.assign(mk(), { name: key });
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const INKC = "#241726";
const inkMat = (w: number) => M("ink" + w.toFixed(5), () => { const m = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${w.toFixed(5)};`); };
  m.customProgramCacheKey = () => "ink" + w.toFixed(5); /* three caches programs by material type: one width per key */ return m; });
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], ink = 0.004) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.rotation.set(...rot); g.add(mesh);
  if (ink > 0) { const h = geo.clone(); h.deleteAttribute("uv"); h.deleteAttribute("normal"); const hm = mergeVertices(h, 1e-4); hm.computeVertexNormals(); mesh.add(new THREE.Mesh(hm, inkMat(ink))); }
  return mesh;
};
const cyl = (r: number, h: number, n = 24, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const tube = (pts: V3[], r: number, seg = 40, rs = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed), seg, r, rs, closed);
const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);

const BLACKF = () => M("blackFrame", () => std({ color: "#26262c", metalness: 0.55, roughness: 0.38, map: tx("metal_diff", 1), normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.2, 0.2) }));
const UPHOL = () => M("upholstery", () => std({ color: "#3a3a44", roughness: 0.62, map: tx("leather_diff", 2), normalMap: tx("leather_nor", 2), normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: tx("leather_rough", 2) }));
const TYRE = () => M("tyre", () => std({ color: "#1e1e22", roughness: 0.75 }));
const HUB = () => M("hub", () => std({ color: "#b8bec6", metalness: 0.85, roughness: 0.28 }));
const STEEL = () => M("steel", () => std({ color: "#dfe4ea", metalness: 0.6, roughness: 0.3, envMapIntensity: 1.8 }));
const ASH = () => M("ash", () => std({ color: "#e2bc84", roughness: 0.55, normalMap: tx("darkwood_nor", 0.25, 2), normalScale: new THREE.Vector2(0.3, 0.3) }));
const TIMBER = () => M("timber", () => std({ color: "#d8a878", roughness: 0.8, map: tx("ph_brown_planks_05_diff", 0.4, 2), normalMap: tx("ph_brown_planks_05_nor", 0.4, 2) }));
const GOLD = () => M("gold", () => std({ color: "#ffcc3a", metalness: 0.55, roughness: 0.28, emissive: "#7a4a00", emissiveIntensity: 0.45, envMapIntensity: 1.6 }));
const PLASTIC = () => M("plastic", () => std({ color: "#1c1c22", roughness: 0.35 }));

// ---------------- Hawking's wheelchair ----------------
/** the screen face: the speech software's word box (dark blue UI, the current word in big white letters, a key grid) */
const screenTex = (word: string) => canvasTex(512, 320, (g) => {
  g.fillStyle = "#1a2a4a"; g.fillRect(0, 0, 512, 320); g.fillStyle = "#e8eef8"; g.fillRect(16, 16, 480, 120);
  g.fillStyle = "#14182a"; g.font = "bold 92px Arial"; g.textBaseline = "middle"; g.fillText(word, 34, 80);
  if (word) { g.fillRect(40 + g.measureText(word).width, 40, 8, 80); } // the text caret
  g.fillStyle = "#3a5a8a"; for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) g.fillRect(18 + c * 60, 156 + r * 52, 52, 44);
  g.fillStyle = "#e8c84a"; g.fillRect(18 + 3 * 60, 156 + 52, 52, 44); // the scanning highlight
});
/** the speech screen on its own: a tablet in a black case, the word box on it */
export const speechScreen = (word = "") => {
  const scr = new THREE.Group(); scr.name = "screen";
  add(scr, rbox(0.38, 0.25, 0.025, 0.012), PLASTIC(), [0, 0, 0], [0, 0, 0], 0.003);
  add(scr, new THREE.PlaneGeometry(0.35, 0.22), M("screen" + word, () => new THREE.MeshBasicMaterial({ map: screenTex(word) })), [0, 0, 0.0135], [0, 0, 0], 0);
  return scr;
};
/** the tech-genius laptop (notes #2/#3): a silver laptop open on his lap with the screen turned out to the room: green code,
 *  a spinning-atom logo corner, and his speech word box typing the current word huge. Origin = the hinge, base along +z. */
const laptopTex = (word: string) => canvasTex(512, 340, (g) => {
  g.fillStyle = "#0a1626"; g.fillRect(0, 0, 512, 340);
  g.font = "bold 15px Courier New"; for (let r = 0; r < 9; r++) { g.fillStyle = r % 3 ? "#3ae88a" : "#5ad0ff"; g.fillText(["for(t=0;t<1e9;t++)", "  hawking.radiate();", "E = m*c*c  // ok", "if(vault.locked)", "  bypass(0xG0LD);", "∫ψ*ψ dx = 1", "while(!rich) dig();", "λ = h / p", "sudo open --vault"][r], 14, 26 + r * 19); }
  g.strokeStyle = "#5ad0ff"; g.lineWidth = 3; for (const a of [0, 1.05, 2.1]) { g.beginPath(); g.ellipse(430, 74, 52, 18, a, 0, 7); g.stroke(); } g.fillStyle = "#5ad0ff"; g.beginPath(); g.arc(430, 74, 9, 0, 7); g.fill();
  g.fillStyle = "#eef6ff"; g.fillRect(14, 206, 484, 120); g.fillStyle = "#0e1a2e"; g.font = "bold 100px Arial"; g.textBaseline = "middle"; g.fillText(word, 30, 268);
  if (word) g.fillRect(36 + g.measureText(word).width, 222, 9, 90); else g.fillRect(30, 222, 9, 90);
});
export const laptop = (words: string[]) => {
  const g = new THREE.Group(); g.name = "hsLaptop";
  const alu = M("laptopAlu", () => std({ color: "#c8ccd4", metalness: 0.7, roughness: 0.32 }));
  add(g, rbox(0.4, 0.022, 0.28, 0.008), alu, [0, 0.011, 0.14], [0, 0, 0], 0.003); // the base (keyboard down on his knees)
  const lid = new THREE.Group(); lid.rotation.x = -0.32; g.add(lid); // tilted back a little, the screen facing +z
  add(lid, rbox(0.4, 0.27, 0.016, 0.008), alu, [0, 0.135, 0], [0, 0, 0], 0.003);
  const screens = words.map((w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.245), M("laptop" + w, () => new THREE.MeshBasicMaterial({ map: laptopTex(w) }))); m.position.set(0, 0.135, 0.0085); m.name = "hsLaptop" + w; lid.add(m); return m; });
  g.traverse((o) => { o.castShadow = true; }); return { g, screens };
};
export type ChairPart = "all" | "back" | "front";
/** front = the parts in front of a seated card (armrests, screen, joystick, casters, footplate); back = the rest */
export const wheelchair = (part: ChairPart = "all", word = "") => {
  const g = new THREE.Group(); g.name = "chair";
  const B = part !== "front", F = part !== "back";
  if (B) {
    add(g, rbox(0.5, 0.1, 0.48, 0.04), UPHOL(), [0, -0.05, 0]); // seat cushion (top at y 0)
    add(g, rbox(0.5, 0.62, 0.1, 0.05), UPHOL(), [0, 0.36, -0.27], [-0.12, 0, 0]); // tall back
    add(g, rbox(0.3, 0.2, 0.12, 0.06), UPHOL(), [0, 0.8, -0.33], [-0.12, 0, 0]); // head rest
    add(g, rbox(0.46, 0.18, 0.56, 0.03), BLACKF(), [0, -0.22, -0.02]); // the seat base / actuator box
    add(g, rbox(0.4, 0.16, 0.5, 0.03), BLACKF(), [0, -0.4, -0.04]); // battery box
    for (const s of [-1, 1]) { // mid drive wheels
      add(g, new THREE.TorusGeometry(0.13, 0.045, 12, 32).rotateY(Math.PI / 2), TYRE(), [s * 0.27, -0.42, -0.04]);
      add(g, cyl(0.1, 0.05, 24).rotateZ(Math.PI / 2), HUB(), [s * 0.27, -0.42, -0.04], [0, 0, 0], 0.002);
      add(g, cyl(0.06, 0.04, 6).rotateZ(Math.PI / 2), BLACKF(), [s * 0.3, -0.42, -0.04], [0, 0, 0], 0.002);
      add(g, new THREE.TorusGeometry(0.06, 0.025, 10, 20).rotateY(Math.PI / 2), TYRE(), [s * 0.2, -0.5, -0.3]); // rear casters
    }
    add(g, cyl(0.012, 0.6, 8), BLACKF(), [0, 0.2, -0.32], [0.3, 0, 0], 0.002); // the ventilator line along the back
  }
  if (F) {
    for (const s of [-1, 1]) {
      add(g, rbox(0.08, 0.06, 0.4, 0.025), UPHOL(), [s * 0.29, 0.22, 0.02]); // armrest pad
      add(g, cyl(0.016, 0.22, 10), BLACKF(), [s * 0.29, 0.1, 0.12], [0, 0, 0], 0.002); // armrest post
      add(g, new THREE.TorusGeometry(0.06, 0.025, 10, 20).rotateY(Math.PI / 2), TYRE(), [s * 0.2, -0.5, 0.28]); // front casters
    }
    add(g, rbox(0.42, 0.03, 0.18, 0.012), BLACKF(), [0, -0.42, 0.42]); // footplate
    add(g, cyl(0.016, 0.42, 10), BLACKF(), [0, -0.21, 0.32], [0.45, 0, 0], 0.002); // the footplate hanger
    add(g, rbox(0.08, 0.06, 0.12, 0.02), PLASTIC(), [0.3, 0.27, 0.17]); // the joystick box (his assistant drives)
    add(g, cyl(0.008, 0.06, 8), PLASTIC(), [0.3, 0.33, 0.18], [0, 0, 0], 0.0015);
    add(g, new THREE.SphereGeometry(0.018, 12, 10), PLASTIC(), [0.3, 0.37, 0.18], [0, 0, 0], 0.0015);
    // the speech screen on a swing arm off the left armrest, angled up to his face
    add(g, tube([[-0.29, 0.24, 0.16], [-0.3, 0.36, 0.26], [-0.22, 0.44, 0.34]], 0.012, 20, 8), BLACKF(), [0, 0, 0], [0, 0, 0], 0.002);
    const scr = speechScreen(word); scr.position.set(-0.18, 0.5, 0.36); scr.rotation.set(-0.5, 0.35, 0); g.add(scr);
  }
  return g;
};

// ---------------- hand props ----------------
/** round-point shovel, 1.25 m: ash shaft, black D-grip, steel blade with a step; origin = the lower hand's grip (35 cm above the blade) */
export const shovel = (dirt = false) => {
  const g = new THREE.Group(); g.name = "shovel";
  add(g, cyl(0.02, 0.98, 14), ASH(), [0, 0.18, 0]); // shaft
  add(g, tube([[-0.07, 0.66, 0], [-0.075, 0.78, 0], [0, 0.82, 0], [0.075, 0.78, 0], [0.07, 0.66, 0]], 0.014, 24, 8), PLASTIC(), [0, 0, 0], [0, 0, 0], 0.003); // D-grip
  add(g, new THREE.BoxGeometry(0.15, 0.02, 0.03), PLASTIC(), [0, 0.66, 0], [0, 0, 0], 0.003);
  add(g, cyl(0.026, 0.16, 14, 0.032), STEEL(), [0, -0.38, 0]); // the steel socket
  const s = new THREE.Shape(); s.moveTo(-0.12, 0); s.lineTo(0.12, 0); s.quadraticCurveTo(0.13, -0.2, 0, -0.32); s.quadraticCurveTo(-0.13, -0.2, -0.12, 0);
  const blade = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, curveSegments: 16 });
  add(g, blade, STEEL(), [0, -0.44, 0.01], [0.12, 0, 0], 0.003);
  if (dirt) { seed = 11; for (let i = 0; i < 9; i++) add(g, new THREE.DodecahedronGeometry(0.03 + 0.025 * rnd()), M("dirt", () => std({ color: "#7a5a40", roughness: 1 })), [(rnd() - 0.5) * 0.16, -0.56 + rnd() * 0.08, 0.05 + rnd() * 0.03], [rnd(), rnd(), rnd()], 0.002); }
  return g;
};
/** a kerosene hurricane lantern (note #25: lanterns in their hands in the tunnel): base tank, a lit glass globe, wire guards, a
 *  vented cap, the bail handle; origin = the top of the bail (where the fist holds it), the lantern hangs below */
export const lantern = () => {
  const g = new THREE.Group(); g.name = "lantern"; const red = M("lanternRed", () => std({ color: "#b8282a", metalness: 0.3, roughness: 0.4 }));
  add(g, cyl(0.075, 0.07, 20, 0.08), red, [0, -0.34, 0]);
  add(g, cyl(0.055, 0.14, 20, 0.06), M("lanternGlass", () => std({ color: "#ffe2a0", emissive: "#ffb040", emissiveIntensity: 1.6, roughness: 0.2 })), [0, -0.235, 0]);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; add(g, cyl(0.006, 0.16, 6), red, [Math.cos(a) * 0.068, -0.235, Math.sin(a) * 0.068]); }
  add(g, cyl(0.05, 0.05, 18, 0.075), red, [0, -0.14, 0]); add(g, cyl(0.025, 0.03, 12), red, [0, -0.1, 0]);
  add(g, tube([[-0.075, -0.3, 0], [-0.08, -0.12, 0], [0, 0, 0], [0.08, -0.12, 0], [0.075, -0.3, 0]], 0.006, 24, 6), STEEL(), [0, 0, 0], [0, 0, 0], 0.002);
  return g;
};
const BAR: [number, number, number] = [0.4, 0.064, 0.11]; // a 400 oz bar (25 x 4 x 7 cm) x 1.6 for the cartoon
/** one gold bar: a trapezoid ingot (top smaller than the base) with a stamped panel */
export const goldBar = () => {
  const g = new THREE.Group(); g.name = "bar";
  const [L, H, D] = BAR, geo = new THREE.BoxGeometry(L, H, D, 1, 1, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.88); p.setZ(i, p.getZ(i) * 0.78); }
  geo.computeVertexNormals(); add(g, geo, GOLD(), [0, 0, 0], [0, 0, 0], 0.003);
  add(g, new THREE.BoxGeometry(L * 0.5, 0.004, D * 0.4), M("goldStamp", () => std({ color: "#c89a28", metalness: 1, roughness: 0.4 })), [0, H / 2 + 0.001, 0], [0, 0, 0], 0);
  return g;
};
/** a hugged stack: rows of bars crossed layer by layer (origin = the stack's middle) */
export const goldStack = (layers = 4) => {
  const g = new THREE.Group(); g.name = "stack";
  for (let l = 0; l < layers; l++) for (let i = -1; i <= 1; i++) { const b = goldBar(); b.position.set(0, (l - (layers - 1) / 2) * BAR[1] * 1.05, i * BAR[2] * 1.08); if (l % 2) b.rotation.y = 0.05; g.add(b); }
  return g;
};
/** a heap of bars on a pallet-sized base, for the vault and the truck bed */
export const goldPile = () => {
  const g = new THREE.Group(); g.name = "pile"; seed = 5;
  for (let l = 0; l < 5; l++) for (let i = 0; i < 6 - l; i++) for (let j = 0; j < 3; j++) { const b = goldBar(); b.position.set((i - (5 - l) / 2) * BAR[0] * 1.05, l * BAR[1] * 1.05, (j - 1) * BAR[2] * 1.15 + (l % 2) * 0.03); b.rotation.y = (rnd() - 0.5) * 0.08; g.add(b); }
  return g;
};
/** Big Smoke's two plans (hand-drawn in marker on big sheets): A = sneak in with the gold trucks, B = drill through the wall */
const planTex = (which: "A" | "B") => canvasTex(512, 384, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#c8d8ea"; g.lineWidth = 2;
  for (let y = 24; y < 384; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "#1a3a8a"; g.fillStyle = "#1a3a8a"; g.lineWidth = 7; g.lineCap = g.lineJoin = "round"; g.font = "bold 46px Arial";
  g.fillText(which === "A" ? "PLAN A" : "PLAN B", 24, 56);
  g.strokeRect(300, 120, 180, 160); g.font = "bold 30px Arial"; g.fillText("BANK", 340, 210); // the bank
  if (which === "A") { // a truck with an arrow into the bank
    g.strokeRect(40, 200, 130, 60); g.strokeRect(170, 220, 40, 40); g.beginPath(); g.arc(80, 268, 14, 0, 7); g.stroke(); g.beginPath(); g.arc(180, 268, 14, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(220, 236); g.lineTo(292, 220); g.stroke(); g.beginPath(); g.moveTo(272, 206); g.lineTo(294, 220); g.lineTo(276, 238); g.stroke();
  } else { // a drill bit at the wall, cracks
    g.beginPath(); g.moveTo(90, 200); g.lineTo(260, 200); g.lineTo(296, 210); g.lineTo(260, 220); g.lineTo(90, 220); g.closePath(); g.stroke();
    for (let x = 110; x < 250; x += 24) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 14, 220); g.stroke(); }
    g.strokeStyle = "#c8322a"; g.beginPath(); g.moveTo(300, 210); g.lineTo(330, 190); g.lineTo(318, 230); g.lineTo(350, 250); g.stroke();
  }
  g.strokeStyle = "#c8322a"; g.lineWidth = 5; g.beginPath(); g.arc(390, 200, 110, 0, 7); g.stroke(); // circled target
});
/** a plan sheet, 0.6 x 0.45 m, faintly curled. torn: -1 / 1 = the left / right half after the rip */
export const plan = (which: "A" | "B", torn = 0) => {
  const g = new THREE.Group(); g.name = "plan";
  const W = 0.6, H = 0.45, geo = new THREE.PlaneGeometry(torn ? W / 2 : W, H, 12, 6), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.04 * Math.pow(x / W, 2) * 4 + 0.012 * Math.sin(y * 9));
    if (torn) { uv.setX(i, uv.getX(i) * 0.5 + (torn > 0 ? 0.5 : 0)); const edge = torn > 0 ? -W / 4 : W / 4; if (Math.abs(x - edge) < 1e-6) p.setX(i, x + 0.025 * Math.sin(y * 40) * -torn); }
  }
  geo.computeVertexNormals();
  add(g, geo, M("plan" + which, () => std({ map: planTex(which), roughness: 0.9, side: THREE.DoubleSide })), [torn ? torn * W / 4 : 0, 0, 0], [0, 0, 0], 0.003);
  return g;
};
/** the truck keys: a steel ring, two keys, a black fob with a red button; origin = the ring (where the fingers hold it) */
export const carKeys = () => {
  const g = new THREE.Group(); g.name = "keys";
  add(g, new THREE.TorusGeometry(0.018, 0.0035, 8, 24), STEEL(), [0, 0, 0], [0, 0, 0], 0.0015);
  const key = (a: number) => { const k = new THREE.Group(); k.rotation.z = a; k.position.set(0, -0.018, 0); g.add(k);
    add(k, rbox(0.03, 0.035, 0.008, 0.006), PLASTIC(), [0, -0.02, 0], [0, 0, 0], 0.0015);
    add(k, new THREE.BoxGeometry(0.012, 0.06, 0.003), STEEL(), [0, -0.068, 0], [0, 0, 0], 0.0015); };
  key(-0.25); key(0.3);
  add(g, rbox(0.04, 0.07, 0.016, 0.012), PLASTIC(), [0.01, -0.07, 0.01], [0, 0, 0.1], 0.0015);
  add(g, cyl(0.009, 0.004, 14).rotateX(Math.PI / 2), M("redBtn", () => std({ color: "#d8322a", roughness: 0.3 })), [0.012, -0.06, 0.02], [0, 0, 0], 0);
  return g;
};
/** steel handcuffs, closed (on wrists): two cuffs + a short chain; origin = the chain's middle */
export const handcuffs = () => {
  const g = new THREE.Group(); g.name = "cuffs";
  for (const s of [-1, 1]) { add(g, new THREE.TorusGeometry(0.045, 0.009, 10, 28), STEEL(), [s * 0.085, 0, 0], [0, 0, 0], 0.002); add(g, rbox(0.03, 0.02, 0.022, 0.005), STEEL(), [s * 0.038, 0, 0], [0, 0, 0], 0.0015); }
  for (let i = 0; i < 3; i++) add(g, new THREE.TorusGeometry(0.008, 0.003, 6, 12), STEEL(), [-0.016 + i * 0.016, 0, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.001);
  return g;
};
/** note #40: ONE hinged cuff, origin = the ring's centre, the ring in the local xy plane (face it to the lens): a fixed lower half with
 *  the lock box at +x (the chain side), and the swing arm ("jaw", the upper half) pivoting at -x; jaw.rotation.z = 0 shut, ~2.3 open */
const CUFF_M = () => M("cuffSteel", () => std({ color: "#eef2f6", metalness: 0.15, roughness: 0.3, emissive: "#6a7280" })); // reads silver under the night grade (dark metal vanished on the blue uniforms)
export const cuffRing = (r = 0.055) => {
  const g = new THREE.Group(); g.name = "cuffs"; const STEEL = CUFF_M;
  add(g, new THREE.TorusGeometry(r, 0.014, 10, 24, Math.PI), STEEL(), [0, 0, 0], [0, 0, Math.PI], 0.003);
  add(g, rbox(0.04, 0.034, 0.03, 0.006), STEEL(), [r + 0.014, -0.006, 0], [0, 0, 0], 0.002);
  const jaw = new THREE.Group(); jaw.name = "jaw"; jaw.position.set(-r, 0, 0); g.add(jaw);
  add(jaw, new THREE.TorusGeometry(r * 0.92, 0.011, 8, 24, Math.PI), STEEL(), [r, 0, 0], [0, 0, 0], 0.002);
  add(g, new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10).rotateX(Math.PI / 2), STEEL(), [-r, 0, 0], [0, 0, 0], 0.001); // the hinge rivet
  return g;
};
/** the tunnel prop: a rough 15 cm square timber post with a crosspiece cap, 1.4 m; origin = its middle */
export const propTimber = () => {
  const g = new THREE.Group(); g.name = "timber";
  add(g, new THREE.BoxGeometry(0.15, 1.4, 0.15), TIMBER(), [0, 0, 0], [0, 0, 0], 0.004);
  add(g, new THREE.BoxGeometry(0.6, 0.12, 0.16), TIMBER(), [0, 0.76, 0], [0, 0, 0.04], 0.004);
  return g;
};
/** a truck steering wheel (40 cm) with three spokes and a hub; origin = the hub, facing +z */
export const steeringWheel = () => {
  const g = new THREE.Group(); g.name = "wheel";
  add(g, new THREE.TorusGeometry(0.2, 0.018, 12, 48), M("wheelRim", () => std({ color: "#2a2a30", roughness: 0.55, map: tx("leather_diff", 3), normalMap: tx("leather_nor", 3) })), [0, 0, 0], [0, 0, 0], 0.003);
  for (const a of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) add(g, new THREE.BoxGeometry(0.2, 0.03, 0.014), PLASTIC(), [0.1 * Math.cos(a - Math.PI / 2), 0.1 * Math.sin(a - Math.PI / 2), 0], [0, 0, a - Math.PI / 2], 0.002);
  add(g, cyl(0.06, 0.04, 24).rotateX(Math.PI / 2), PLASTIC(), [0, 0, 0.01], [0, 0, 0], 0.002);
  return g;
};

/** the inside of the truck's driver door seen from the cab: painted steel, window frame, armrest, chrome pull handle + the
 *  lock knob pushed down (locked); origin = the pull handle, the panel faces +z */
export const doorPanel = () => {
  const g = new THREE.Group(); g.name = "door";
  const PAINT = M("doorPaint", () => std({ color: "#8a2a24", metalness: 0.3, roughness: 0.45, normalMap: tx("metal_nor", 1), normalScale: new THREE.Vector2(0.15, 0.15) }));
  const TRIM = M("doorTrim", () => std({ color: "#3a3a42", roughness: 0.6, map: tx("leather_diff", 2) }));
  add(g, rbox(0.9, 0.6, 0.06, 0.03), TRIM, [0, -0.05, -0.04], [0, 0, 0], 0.004); // the trim panel
  add(g, rbox(0.9, 0.08, 0.1, 0.02), PAINT, [0, 0.29, -0.02], [0, 0, 0], 0.004); // the sill under the window
  for (const x of [-0.42, 0.42]) add(g, rbox(0.06, 0.45, 0.06, 0.02), PAINT, [x, 0.55, -0.04], [0, 0, 0], 0.004); // window frame
  add(g, rbox(0.9, 0.05, 0.06, 0.02), PAINT, [0, 0.78, -0.04], [0, 0, 0], 0.004);
  add(g, new THREE.PlaneGeometry(0.8, 0.44), M("glass", () => std({ color: "#bcd8e8", metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.45 })), [0, 0.55, -0.05], [0, 0, 0], 0);
  add(g, rbox(0.5, 0.07, 0.1, 0.03), TRIM, [0.05, -0.12, 0.03], [0, 0, 0], 0.003); // armrest
  add(g, new THREE.TorusGeometry(0.06, 0.012, 10, 24, Math.PI), HUB(), [0, 0, 0.03], [0, 0, Math.PI], 0.002); // the chrome pull handle
  add(g, cyl(0.012, 0.03, 10), HUB(), [0.36, 0.33, 0], [0, 0, 0], 0.002); // the lock knob, pushed down
  return g;
};

// ---------------- the heist planning board (user 2026-11-18: "plan A and plan B should be in a board like a proper planning",
// then "the board should be a big prop not a simple one"): a 2.6 x 1.5 m cork face on a heavy rolling steel stand ----------------
/** where the two plan sheets hang (metres from the face centre, +y up), their size vs plan(), the face centre's height above the floor */
export const BOARD_PLANS: Record<"A" | "B", [number, number]> = { A: [0.42, -0.36], B: [0.98, -0.36] };
export const PLAN_ON_BOARD = 0.85;
export const BOARD_FLOOR = 1.55;
export const BOARD_W = 2.6;
const BW = BOARD_W, BH = 1.5;
const PIN_DX = 0.2, PIN_DY = 0.17; // a pinned plan's two pins, from its centre
/** the face: cork + everything pinned on it except the two plan sheets (they come off). torn = paper strips left under their pins */
const boardTex = (torn: boolean) => canvasTex(2600, 1500, (g) => {
  const X = (m: number) => 1300 + m * 1000, Y = (m: number) => 750 - m * 1000;
  g.fillStyle = "#c8945c"; g.fillRect(0, 0, 2600, 1500); seed = 21;
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(120,70,30,0.33)" : "rgba(240,200,140,0.33)"; g.fillRect(rnd() * 2600, rnd() * 1500, 2 + rnd() * 3, 2 + rnd() * 3); } // cork grain
  const paper = (cx: number, cy: number, w: number, h: number, col: string, rot: number, draw?: () => void) => { g.save(); g.translate(X(cx), Y(cy)); g.rotate(rot);
    g.fillStyle = "rgba(60,30,10,0.28)"; g.fillRect(-w * 500 + 9, -h * 500 + 12, w * 1000, h * 1000); g.fillStyle = col; g.fillRect(-w * 500, -h * 500, w * 1000, h * 1000); draw?.(); g.restore(); };
  const txt = (t: string, x: number, y: number, size: number, col = "#1a2a6a", font = "bold") => { g.fillStyle = col; g.font = `${font} ${size}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y); };
  // the header
  paper(-0.05, 0.66, 0.9, 0.13, "#f6f2e6", -0.015, () => txt("THE GOLD JOB", 0, 6, 92));
  // the city map: blocks, streets, the river, the train yard; the gold truck's route from the depot to the bank in red marker
  paper(-0.83, 0.2, 0.82, 0.66, "#e8e2d0", 0.02, () => {
    g.fillStyle = "#cfc8b4"; for (let i = -4; i < 4; i++) for (let j = -3; j < 3; j++) g.fillRect(i * 100 + 12, j * 105 + 14, 76, 80);
    g.fillStyle = "#8ec0e0"; g.beginPath(); g.moveTo(-410, 150); g.bezierCurveTo(-200, 90, 0, 250, 410, 170); g.lineTo(410, 215); g.bezierCurveTo(0, 290, -200, 135, -410, 195); g.fill(); // the river
    g.strokeStyle = "#5a4a3a"; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-400, -260 + k * 14); g.lineTo(-120, -260 + k * 14); g.stroke(); } // the train yard
    g.lineWidth = 2; for (let x = -400; x < -120; x += 16) { g.beginPath(); g.moveTo(x, -266); g.lineTo(x, -212); g.stroke(); }
    txt("TRAIN YARD", -260, -290, 28, "#3a2a1a"); txt("DEPOT", -300, 70, 30, "#3a2a1a"); txt("BANK", 270, -150, 34, "#c81e1e");
    g.strokeStyle = "#d8322a"; g.lineWidth = 9; g.lineJoin = "round"; g.setLineDash([]); g.beginPath(); g.moveTo(-300, 40); g.lineTo(-100, 40); g.lineTo(-100, -50); g.lineTo(120, -50); g.lineTo(120, -150); g.lineTo(230, -150); g.stroke();
    g.beginPath(); g.moveTo(230, -150); g.lineTo(205, -170); g.moveTo(230, -150); g.lineTo(205, -130); g.stroke();
    g.strokeStyle = "#c81e1e"; g.lineWidth = 7; g.beginPath(); g.arc(270, -150, 52, 0, 7); g.stroke(); txt("CITY MAP", 0, 300, 34, "#3a2a1a"); });
  // the bank floor plan (blueprint)
  paper(-0.02, 0.18, 0.64, 0.5, "#2a5a9a", -0.02, () => { g.strokeStyle = "#e8f0ff"; g.lineWidth = 5; g.strokeRect(-290, -220, 580, 420); g.lineWidth = 4;
    for (const [x0, y0, x1, y1] of [[-290, -60, 70, -60], [70, -220, 70, 200], [-110, -60, -110, 200], [70, 60, 290, 60], [-290, 80, -110, 80]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.fillStyle = "#ffd84a"; g.fillRect(120, 95, 140, 80); txt("VAULT", 190, 137, 36, "#14243a"); txt("LOBBY", -110, -140, 34, "#e8f0ff"); txt("OFFICE", -200, 160, 26, "#e8f0ff"); txt("GUARDS", -20, 130, 26, "#e8f0ff");
    txt("BANK - FLOOR PLAN", -60, 232, 32, "#e8f0ff"); g.strokeStyle = "#ff5a4a"; g.lineWidth = 6; g.beginPath(); g.arc(190, 135, 95, 0, 7); g.stroke(); });
  // polaroids
  const photo = (cx: number, cy: number, rot: number, scene: () => void, cap: string) => paper(cx, cy, 0.26, 0.29, "#fbfaf4", rot, () => {
    g.save(); g.beginPath(); g.rect(-112, -128, 224, 200); g.clip(); scene(); g.restore(); txt(cap, 0, 108, 26, "#2a2a3a"); });
  photo(0.55, 0.42, -0.05, () => { g.fillStyle = "#9cc4e8"; g.fillRect(-112, -128, 224, 200); g.fillStyle = "#e6dcc8"; g.fillRect(-92, -50, 184, 122); g.fillStyle = "#c8bca4"; g.beginPath(); g.moveTo(-104, -50); g.lineTo(0, -102); g.lineTo(104, -50); g.fill();
    g.fillStyle = "#fbfaf4"; for (let i = 0; i < 6; i++) g.fillRect(-82 + i * 31, -44, 14, 112); }, "THE BANK");
  photo(0.86, 0.45, 0.04, () => { g.fillStyle = "#4a4e58"; g.fillRect(-112, -128, 224, 200); g.fillStyle = "#b8bec8"; g.beginPath(); g.arc(0, -28, 76, 0, 7); g.fill(); g.strokeStyle = "#2a2e36"; g.lineWidth = 7; g.stroke();
    g.beginPath(); g.arc(0, -28, 24, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { const a2 = (k * Math.PI) / 3; g.beginPath(); g.moveTo(24 * Math.cos(a2), -28 + 24 * Math.sin(a2)); g.lineTo(60 * Math.cos(a2), -28 + 60 * Math.sin(a2)); g.stroke(); } }, "VAULT DOOR");
  photo(1.14, 0.4, -0.03, () => { g.fillStyle = "#7a8a9a"; g.fillRect(-112, -128, 224, 200); g.fillStyle = "#e8e4dc"; g.fillRect(-100, -48, 130, 80); g.fillStyle = "#3a5a8a"; g.fillRect(32, -28, 60, 60);
    g.fillStyle = "#1a1a1e"; for (const x of [-66, 0, 60]) { g.beginPath(); g.arc(x, 42, 18, 0, 7); g.fill(); } txt("GOLD", -35, -8, 26, "#d8322a"); }, "GOLD TRUCK");
  // the guards, crossed out
  for (const [i, x] of [[0, -1.12], [1, -0.86]] as const) photo(x, -0.38, i ? 0.05 : -0.04, () => { g.fillStyle = "#b8c4d0"; g.fillRect(-112, -128, 224, 200);
    g.fillStyle = "#23304e"; g.beginPath(); g.ellipse(0, 60, 70, 60, 0, 0, 7); g.fill(); g.fillStyle = "#f2d6c0"; g.beginPath(); g.ellipse(0, -30, 46, 52, 0, 0, 7); g.fill(); g.fillStyle = "#1c2238"; g.fillRect(-52, -88, 104, 26);
    g.strokeStyle = "#d8322a"; g.lineWidth = 12; g.beginPath(); g.moveTo(-90, -110); g.lineTo(90, 60); g.moveTo(90, -110); g.lineTo(-90, 60); g.stroke(); }, "GUARD " + (i + 1));
  // the newspaper clipping
  paper(-0.42, -0.42, 0.42, 0.42, "#ece6d6", 0.03, () => { txt("LOS SANTOS DAILY", 0, -170, 30, "#2a2a2a", "bold");
    txt("GOLD SHIPMENT", 0, -118, 40, "#1a1a1a"); txt("ARRIVES MONDAY", 0, -74, 40, "#1a1a1a"); g.fillStyle = "#b8b0a0"; g.fillRect(-180, -40, 150, 110);
    g.fillStyle = "#8a8070"; for (let k = 0; k < 9; k++) g.fillRect(-15, -36 + k * 13, 195, 5); for (let k = 0; k < 6; k++) g.fillRect(-180, 84 + k * 13, 360, 5); });
  // the schedule card + sticky notes + the crew index cards
  paper(0.0, -0.42, 0.34, 0.3, "#fbfaf4", -0.03, () => { txt("SCHEDULE", 0, -110, 34, "#c81e1e"); txt("2:00  TRUCK", 0, -50, 30); txt("2:15  GUARDS SWAP", 0, 0, 28); txt("2:30  VAULT", 0, 50, 30); txt("2:45  GONE", 0, 100, 30); });
  paper(0.3, 0.05, 0.16, 0.16, "#ffe46a", 0.08, () => txt("NO COPS!", 0, 0, 30));
  paper(1.2, -0.02, 0.16, 0.16, "#ff9ec0", -0.06, () => txt("$$$", 0, 0, 46));
  paper(-1.12, 0.62, 0.16, 0.16, "#9ee0a8", 0.05, () => txt("3 GUARDS", 0, 0, 28));
  for (const [k, n] of (["CJ", "SMOKE", "HITLER", "HAWKING"] as const).map((n, i) => [i, n] as const)) paper(0.5 + k * 0.22, 0.15 + (k % 2) * 0.02, 0.19, 0.11, "#fbfaf4", (k % 2 ? 1 : -1) * 0.04, () => { g.fillStyle = "#c8d8ea"; g.fillRect(-95, -24, 190, 4); txt(n, 0, 12, 30); });
  // torn strips left on the pins of the ripped plans
  if (torn) for (const k of ["A", "B"] as const) { const [px, py] = BOARD_PLANS[k]; g.fillStyle = "#f4efe2"; g.beginPath(); const x0 = X(px - PIN_DX - 0.05), x1 = X(px + PIN_DX + 0.05), y0 = Y(py + PIN_DY + 0.02);
    g.moveTo(x0, y0); g.lineTo(x1, y0); for (let x = x1; x >= x0; x -= 22) g.lineTo(x, y0 + 30 + 18 * ((Math.round(x / 22)) % 2)); g.closePath(); g.fill(); g.strokeStyle = "rgba(60,40,20,0.5)"; g.lineWidth = 2; g.stroke(); }
  // red string pin to pin
  const pins: [number, number][] = [[-0.55, 0.05], [-0.02, 0.4], [0.55, 0.53], [0.86, 0.56], [1.14, 0.51], [BOARD_PLANS.A[0] - PIN_DX, BOARD_PLANS.A[1] + PIN_DY], [BOARD_PLANS.B[0] - PIN_DX, BOARD_PLANS.B[1] + PIN_DY], [-0.99, -0.26], [0.0, -0.3], [-0.42, -0.25]];
  g.strokeStyle = "#c81e1e"; g.lineWidth = 6; for (const [a2, b2] of [[0, 1], [1, 2], [1, 3], [4, 5], [3, 6], [7, 8], [9, 1], [0, 9]]) { g.beginPath(); g.moveTo(X(pins[a2][0]), Y(pins[a2][1])); g.lineTo(X(pins[b2][0]), Y(pins[b2][1])); g.stroke(); }
  for (const [x, y] of pins) { g.fillStyle = "#d8322a"; g.beginPath(); g.arc(X(x), Y(y), 13, 0, 7); g.fill(); g.strokeStyle = "#5a0a0a"; g.lineWidth = 3; g.stroke(); g.fillStyle = "#ff9a8a"; g.beginPath(); g.arc(X(x) - 4, Y(y) - 4, 5, 0, 7); g.fill(); }
});
/** the big board on its rolling steel stand (two uprights on footed bases with casters, a cross brace, a marker tray with markers,
 *  an eraser and a coffee mug, a clipboard on a hook), origin = the cork face centre, face +z, floor at y = -BOARD_FLOOR */
export const heistBoard = (torn = false) => {
  const g = new THREE.Group(); g.name = "board";
  const STEELS = M("standSteel", () => std({ color: "#5a6070", metalness: 0.7, roughness: 0.35, map: tx("metal_diff", 1, 3), normalMap: tx("metal_nor", 1, 3), normalScale: new THREE.Vector2(0.2, 0.2) }));
  const FRAME = M("boardFrame", () => std({ color: "#3a3e48", metalness: 0.5, roughness: 0.4 }));
  const fl = -BOARD_FLOOR;
  add(g, new THREE.BoxGeometry(BW, BH, 0.03), M("cork2" + torn, () => std({ map: boardTex(torn), roughness: 0.92 })), [0, 0, 0], [0, 0, 0], 0.006);
  for (const [x, y, w, h] of [[0, BH / 2 + 0.04, BW + 0.16, 0.08], [0, -BH / 2 - 0.04, BW + 0.16, 0.08], [-BW / 2 - 0.04, 0, 0.08, BH], [BW / 2 + 0.04, 0, 0.08, BH]] as const)
    add(g, new THREE.BoxGeometry(w, h, 0.06), FRAME, [x, y, 0.01], [0, 0, 0], 0.006); // the frame
  for (const sd of [-1, 1]) { const x = sd * (BW / 2 + 0.13);
    add(g, new THREE.BoxGeometry(0.07, BOARD_FLOOR + BH / 2 + 0.15 - 0.12, 0.07), STEELS, [x, (fl + 0.12 + BH / 2 + 0.15) / 2, -0.02], [0, 0, 0], 0.006); // the upright
    add(g, new THREE.BoxGeometry(0.1, 0.06, 0.08), STEELS, [x - sd * 0.06, 0, 0], [0, 0, 0], 0.004); // the clamp that holds the board
    add(g, new THREE.BoxGeometry(0.08, 0.06, 0.8), STEELS, [x, fl + 0.12, -0.02], [0, 0, 0], 0.006); // the footed base
    for (const z of [-0.36, 0.34]) { add(g, cyl(0.045, 0.03, 16).rotateX(Math.PI / 2).rotateY(Math.PI / 2), TYRE(), [x, fl + 0.045, z], [0, 0, 0], 0.003); add(g, new THREE.BoxGeometry(0.05, 0.05, 0.05), STEELS, [x, fl + 0.09, z], [0, 0, 0], 0.002); } // casters
  }
  add(g, new THREE.BoxGeometry(BW + 0.26, 0.05, 0.05), STEELS, [0, fl + 0.45, -0.06], [0, 0, 0], 0.005); // the cross brace
  add(g, new THREE.BoxGeometry(BW * 0.7, 0.03, 0.12), FRAME, [0, -BH / 2 - 0.1, 0.07], [0, 0, 0], 0.004); // marker tray
  for (const [x, c] of [[-0.5, "#1a3a8a"], [-0.38, "#c81e1e"], [-0.25, "#1a1a1e"], [-0.12, "#2a8a3a"]] as const) add(g, cyl(0.014, 0.14, 10).rotateZ(Math.PI / 2), M("mk" + c, () => std({ color: c, roughness: 0.4 })), [x, -BH / 2 - 0.07, 0.09], [0, 0, 0], 0.0015);
  add(g, rbox(0.14, 0.05, 0.06, 0.01), M("eraser", () => std({ color: "#2a2a3a", roughness: 0.8 })), [0.2, -BH / 2 - 0.06, 0.09], [0, 0, 0], 0.002);
  add(g, cyl(0.045, 0.1, 18), M("mug", () => std({ color: "#e8e4dc", roughness: 0.3 })), [0.5, -BH / 2 - 0.035, 0.08], [0, 0, 0], 0.002); // a coffee mug
  add(g, new THREE.TorusGeometry(0.03, 0.009, 8, 16, Math.PI), M("mug", () => std({ color: "#e8e4dc", roughness: 0.3 })), [0.55, -BH / 2 - 0.03, 0.08], [0, 0, -Math.PI / 2], 0.0015);
  const clip = new THREE.Group(); clip.position.set(BW / 2 + 0.13, 0.15, 0.06); g.add(clip); // a clipboard on the right upright
  add(clip, rbox(0.24, 0.33, 0.012, 0.01), TIMBER(), [0, 0, 0], [0, 0, 0], 0.003); add(clip, new THREE.PlaneGeometry(0.2, 0.26), M("clipPaper", () => std({ map: canvasTex(200, 260, (q) => { q.fillStyle = "#fbfaf4"; q.fillRect(0, 0, 200, 260); q.fillStyle = "#8a8a9a"; for (let k = 0; k < 10; k++) q.fillRect(16, 40 + k * 20, 168 - (k % 3) * 30, 6); q.fillStyle = "#1a2a6a"; q.font = "bold 22px Arial"; q.fillText("CHECKLIST", 30, 26); }), roughness: 0.9 })), [0, -0.02, 0.008], [0, 0, 0], 0);
  add(clip, rbox(0.1, 0.035, 0.02, 0.006), HUB(), [0, 0.15, 0.012], [0, 0, 0], 0.002);
  return g;
};
/** a black marker pen (cap on the back end), origin = where the fingers hold it, tip toward +y */
export const markerPen = () => {
  const g = new THREE.Group(); g.name = "marker";
  add(g, cyl(0.014, 0.12, 12), M("mkBody", () => std({ color: "#f2f0ea", roughness: 0.4 })), [0, 0, 0], [0, 0, 0], 0.0015);
  add(g, cyl(0.015, 0.05, 12), M("mkCap", () => std({ color: "#1a1a1e", roughness: 0.35 })), [0, -0.07, 0], [0, 0, 0], 0.0015);
  add(g, cyl(0.004, 0.025, 8, 0.01), M("mkTip", () => std({ color: "#1a1a1e", roughness: 0.5 })), [0, 0.072, 0], [0, 0, 0], 0.0012);
  return g;
};

// ---------------- rendering (sheet cells and sprites laid on the cards) ----------------
let R: THREE.WebGLRenderer | null = null, SC: THREE.Scene, CAM: THREE.OrthographicCamera;
const setup = () => {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.toneMapping = THREE.NeutralToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(0x000000, 0);
  SC = new THREE.Scene();
  SC.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; SC.environmentIntensity = 1.0;
  const key = new THREE.DirectionalLight("#fff0d8", 2.4); key.position.set(-1.2, 1.5, 1.6); SC.add(key); // upper-left key, like the cards
  SC.add(new THREE.HemisphereLight("#fff4e6", "#7a6050", 0.9)); const fill = new THREE.DirectionalLight("#ffffff", 0.7); fill.position.set(0.5, 0.2, 2); SC.add(fill);
  const rim = new THREE.DirectionalLight("#cfe0ff", 0.8); rim.position.set(1.5, 0.6, -1); SC.add(rim);
  CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -400, 400); CAM.position.set(0, 0, 100);
};
const CACHE = new Map<string, HTMLCanvasElement>();
const shoot = (obj: THREE.Object3D, yaw: number, pitch: number, roll: number, px: number, frame: (bb: THREE.Box3) => [number, number, number]) => {
  if (!R) setup();
  const holder = new THREE.Group(); holder.rotation.set(pitch, yaw, roll, "XYZ"); holder.add(obj); SC.add(holder); holder.updateMatrixWorld(true);
  const [cx, cy, half] = frame(new THREE.Box3().setFromObject(obj));
  CAM.left = cx - half; CAM.right = cx + half; CAM.top = cy + half; CAM.bottom = cy - half; CAM.updateProjectionMatrix();
  R!.setSize(px, px, false); R!.render(SC, CAM); SC.remove(holder);
  const cv = document.createElement("canvas"); cv.width = cv.height = px; cv.getContext("2d")!.drawImage(R!.domElement, 0, 0); return cv;
};
/** obj turned by yaw / pitch, framed to its own bounds (sheet cells) */
export const snapFit = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, px = 1024) => {
  const k = `fit|${key}|${yaw}|${pitch}|${px}`, hit = CACHE.get(k); if (hit) return hit;
  const c = shoot(make(), yaw, pitch, 0, px, (bb) => { const c0 = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()); return [c0.x, c0.y, (Math.max(sz.x, sz.y) / 2) * 1.14]; });
  CACHE.set(k, c); return c;
};
/** obj turned by yaw / pitch / roll, `size` metres across, centred on its origin (a sprite laid onto a card) */
export const snap = (key: string, make: () => THREE.Object3D, yaw: number, pitch: number, roll: number, size: number, px = 512) => {
  const q = (a: number) => (Math.round(a / 0.02) * 0.02).toFixed(2), k = `${key}|${q(yaw)}|${q(pitch)}|${q(roll)}|${size}|${px}`, hit = CACHE.get(k); if (hit) return hit;
  const c = shoot(make(), +q(yaw), +q(pitch), +q(roll), px, () => [0, 0, size / 2]); CACHE.set(k, c); return c;
};
export type { P2 };
