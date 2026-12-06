// Thief bell v2 (PLAN_v2, 2026-11-17): the room props for the saloon, the back hall and the 1880s bathroom, built like
// props3d.ts (real meshes, the user's Poly Haven textures, the plum ink hull). Shapes from out/bell/realrefs/SOURCES.md:
// a cabinet washstand with splashback + towel bar, white basin + pitcher, a galvanised oval tub, a plank privy bench, the
// plank bathroom door (Z-brace, strap hinges, hasp + padlock, one split plank = "the little crack"), mounted antlers, an
// oil chandelier, an upright piano, a pot-belly stove, a brass cash register, towel rings on the bar front.
import * as THREE from "three";
import { add, M, std, tx, tube, canvasTex, lath, iron, board, RB, brass, cherry, dwood, glassM, lampGlassM } from "./props3d";

type P2 = [number, number];
const porcelain = () => M("porcelain", () => std({ color: "#f4f0e6", roughness: 0.18, metalness: 0 }));
const blueBand = () => M("porcBand", () => std({ color: "#3f5f9a", roughness: 0.2 }));
const galv = () => M("galv", () => std({ color: "#b9bec4", map: tx("metal_diff", 1.2), normalMap: tx("metal_nor", 1.2), metalness: 0.7, roughness: 0.42 }));
const towelM = () => M("towel", () => std({ color: "#f2ead8", roughness: 0.95, side: THREE.DoubleSide, map: canvasTex(256, 256, (c) => {
  c.fillStyle = "#f4ecda"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#b8403a"; c.fillRect(0, 200, 256, 10); c.fillRect(0, 218, 256, 5); }) }));
const blackM = () => M("lampBlack", () => std({ color: "#2a2428", roughness: 0.5, metalness: 0.4 }));
const keysM = () => M("pianoKeys", () => std({ roughness: 0.3, map: canvasTex(512, 64, (c) => { c.fillStyle = "#f6f0e0"; c.fillRect(0, 0, 512, 64);
  c.fillStyle = "#3a3236"; for (let k = 0; k < 52; k++) c.fillRect(k * (512 / 52), 0, 1, 64); for (let k = 0; k < 52; k++) if ([1, 2, 4, 5, 6].includes(k % 7)) c.fillRect(k * (512 / 52) - 3, 0, 6, 38); }) }));
const flameM = () => M("flame", () => new THREE.MeshBasicMaterial({ color: "#fff2c8" }));

/** a cabinet washstand (origin = floor, back edge at z 0, front toward +z): drawers + doors, a wood top, a splashback with a
 *  turned towel bar and a hanging towel; W wide */
export const washstand = (W = 1.0) => {
  const g = new THREE.Group(), D = 0.5, H = 0.8;
  add(g, RB(W, H, D, 0.01), dwood(), [0, H / 2, D / 2]);
  add(g, RB(W + 0.06, 0.04, D + 0.04, 0.008), cherry(), [0, H + 0.02, D / 2]);
  for (const [x, y, w, h] of [[-W / 4, 0.62, W / 2 - 0.08, 0.16], [W / 4, 0.62, W / 2 - 0.08, 0.16], [-W / 4, 0.28, W / 2 - 0.08, 0.38], [W / 4, 0.28, W / 2 - 0.08, 0.38]] as [number, number, number, number][]) {
    add(g, RB(w, h, 0.02, 0.005), cherry(), [x, y, D + 0.01]); add(g, new THREE.SphereGeometry(0.014, 12, 8), brass(), [x, y, D + 0.03]); }
  add(g, RB(W, 0.26, 0.03, 0.008), cherry(), [0, H + 0.15, 0.02]); // splashback
  for (const s of [-1, 1]) add(g, RB(0.04, 0.42, 0.04, 0.01), dwood(), [s * (W / 2 - 0.02), H + 0.21, 0.04]); // towel bar posts
  add(g, new THREE.CylinderGeometry(0.012, 0.012, W - 0.04, 10).rotateZ(Math.PI / 2), dwood(), [0, H + 0.38, 0.04]);
  const tw = new THREE.PlaneGeometry(0.34, 0.5, 8, 12), p = tw.attributes.position; // a towel folded over the bar, hanging behind
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.012 * Math.sin(x * 40) + 0.03 * Math.max(0, -y)); }
  tw.computeVertexNormals(); add(g, tw, towelM(), [W / 2 - 0.26, H + 0.15, 0.065], [0.08, 0, 0], 0.001);
  return g;
};
/** a white bowl + a pitcher standing in it, origin = the bowl's bottom */
export const basinPitcher = () => {
  const g = new THREE.Group();
  add(g, lath([[0, 0], [0.08, 0], [0.09, 0.012], [0.17, 0.07], [0.19, 0.095], [0.185, 0.1], [0.165, 0.075], [0.08, 0.02], [0, 0.02]], 40), porcelain());
  add(g, new THREE.TorusGeometry(0.188, 0.004, 6, 48).rotateX(Math.PI / 2), blueBand(), [0, 0.097, 0], [0, 0, 0], 0);
  const P = add(g, lath([[0, 0], [0.065, 0], [0.072, 0.02], [0.09, 0.1], [0.085, 0.17], [0.06, 0.22], [0.058, 0.26], [0.075, 0.3], [0.07, 0.305], [0.05, 0.27], [0, 0.27]], 40), porcelain(), [0, 0.02, 0]);
  add(P, new THREE.TorusGeometry(0.06, 0.0035, 6, 40).rotateX(Math.PI / 2), blueBand(), [0, 0.24, 0], [0, 0, 0], 0);
  add(P, tube([[-0.06, 0.25, 0], [-0.13, 0.24, 0], [-0.14, 0.15, 0], [-0.085, 0.09, 0]], 0.012), porcelain());
  return g;
};
/** a galvanised oval bath tub (long axis x), origin = floor centre */
export const tinTub = () => {
  const g = new THREE.Group();
  const shell = lath([[0, 0], [0.3, 0], [0.33, 0.04], [0.36, 0.42], [0.38, 0.46], [0.365, 0.465], [0.345, 0.42], [0.315, 0.05], [0, 0.05]], 48);
  shell.scale(2.0, 1, 1); add(g, shell, galv());
  for (const y of [0.12, 0.32]) { const r = new THREE.TorusGeometry(1, 0.008, 6, 64).rotateX(Math.PI / 2); r.scale(0.33 * 2 + 0.03 * y + 0.025, 1, 0.345 + 0.03 * y); add(g, r, galv(), [0, y, 0], [0, 0, 0], 0); }
  for (const s of [-1, 1]) add(g, tube([[s * 0.66, 0.38, -0.07], [s * 0.78, 0.4, 0], [s * 0.66, 0.38, 0.07]], 0.01), iron());
  return g;
};
/** the privy bench (a plank box seat with a round hole + a hinged lid leaned back), L along x, origin = floor, back at z 0 */
export const privy = (L = 1.2) => {
  const g = new THREE.Group(), D = 0.6, H = 0.46;
  for (let k = 0; k < 4; k++) add(g, RB(L, H / 4 - 0.006, 0.03, 0.004), board(k + 3), [0, H / 8 + (k * H) / 4, D - 0.015]); // front planks
  const top = new THREE.Shape(); top.moveTo(-L / 2, 0); top.lineTo(L / 2, 0); top.lineTo(L / 2, D); top.lineTo(-L / 2, D); top.closePath();
  const hole = new THREE.Path(); hole.absellipse(0, D * 0.55, 0.13, 0.16, 0, Math.PI * 2, true); top.holes.push(hole);
  add(g, new THREE.ExtrudeGeometry(top, { depth: 0.035, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, H + 0.035, 0), board(7));
  add(g, RB(0.36, 0.42, 0.025, 0.006), board(9), [0, H + 0.21, 0.04], [-0.12, 0, 0]); // the lid leaned on the wall
  return g;
};
/** the bathroom's plank door (W x H), pivot = its hinge edge at x 0, the door extending +x; the planks along y with one
 *  split (the "little crack", a 2.2 cm gap at crackX, from crackY0 to crackY1); Z-brace, strap hinges, a hasp + padlock */
export const plankDoor = (W = 0.8, H = 2.05, crackX = 0.6, crackY = [1.25, 1.7] as P2) => { // #202 the crack mid-plank (at .55 it sat 1.3 cm off a plank seam: two slits)
  const g = new THREE.Group(), n = 6, pw = W / n;
  for (let k = 0; k < n; k++) {
    const x0 = k * pw + 0.0008, x1 = (k + 1) * pw - 0.0008, cx = (x0 + x1) / 2; // #202 tight seams: no light between the planks, the crack is the only slit
    if (crackX > x0 && crackX < x1) { // #165 the split plank, real 3D: two halves torn apart along a ragged line, the gap widest
      // (3.4 cm) at eye height and closing to a seam at both ends; the torn faces are raw pale wood, so the edges read in depth
      const n2 = 40, jag = (j: number, s: number) => 0.0028 * Math.sin(j * 2.7 + s) + 0.0016 * Math.sin(j * 7.3 + 2 * s);
      const hw = (y: number) => { const u = (y - crackY[0]) / (crackY[1] - crackY[0]); return u <= 0 || u >= 1 ? 0.0004 : 0.017 * Math.sin(Math.PI * u) ** 0.55; };
      const half = (side: -1 | 1, xo: number) => { const s = new THREE.Shape(); s.moveTo(xo, 0);
        const ys = [0, ...Array.from({ length: n2 + 1 }, (_, j) => crackY[0] + ((crackY[1] - crackY[0]) * j) / n2), H];
        const edge = ys.map((y, j) => [crackX + side * (hw(y) + (y > crackY[0] && y < crackY[1] ? Math.abs(jag(j, side)) : 0)), y] as P2);
        (side < 0 ? edge : edge.slice().reverse()).forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(xo, side < 0 ? H : 0); s.closePath();
        return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.0175); };
      const raw = M("rawWood", () => std({ color: "#c9a77a", roughness: 0.85 }));
      add(g, half(-1, x0), [board(k), raw] as unknown as THREE.Material);
      add(g, half(1, x1), [board(k + 5), raw] as unknown as THREE.Material);
    } else add(g, RB(x1 - x0, H, 0.035, 0.004), board(k), [cx, H / 2, 0]);
  }
  for (const s of [-1, 1]) for (const y of [0.32, H - 0.32]) add(g, RB(W - 0.08, 0.1, 0.03, 0.006), board(9), [W / 2, y, s * 0.032]); // ledges both faces
  const L = Math.hypot(W - 0.12, H - 0.64), a = Math.atan2(H - 0.64, W - 0.12); // the Z-brace (inside face)
  add(g, RB(L, 0.09, 0.028, 0.006), board(10), [W / 2, H / 2, -0.032], [0, 0, -a]); // #165 runs top-left to bottom-right: it crosses the split plank below the crack, never in the view through it
  for (const y of [0.32, H - 0.32]) { add(g, RB(0.42, 0.04, 0.008, 0.002), iron(), [0.2, y, 0.05]); add(g, new THREE.CylinderGeometry(0.016, 0.016, 0.12, 10), iron(), [0, y, 0.04]); }
  // hasp + padlock on the outside (+z) face near the free edge
  add(g, RB(0.14, 0.04, 0.01, 0.003), iron(), [W - 0.12, 1.05, 0.05]);
  const lock = add(g, RB(0.07, 0.08, 0.03, 0.01), brass(), [W - 0.04, 0.99, 0.065]); lock.name = "padlock";
  add(g, new THREE.TorusGeometry(0.025, 0.006, 8, 20, Math.PI), M("shackle", () => std({ color: "#c8ccd2", metalness: 0.85, roughness: 0.3 })), [W - 0.04, 1.03, 0.065], [0, 0, 0], 0.0008);
  add(g, new THREE.SphereGeometry(0.02, 12, 8), iron(), [W - 0.1, 1.15, 0.06]); // the latch knob
  return g;
};
/** a mounted antler rack on a shield plaque (facing +z), origin = plaque centre */
export const antlers = (s = 1) => {
  const g = new THREE.Group();
  add(g, RB(0.3, 0.38, 0.04, 0.02), dwood(), [0, 0, 0]);
  const bone = M("antler", () => std({ color: "#e6d6b4", roughness: 0.6, map: tx("darkwood_diff", 0.3) }));
  for (const sx of [-1, 1]) {
    const m = (x: number, y: number, z: number): [number, number, number] => [sx * x * s, y * s, z * s];
    add(g, tube([m(0.05, 0.06, 0.04), m(0.2, 0.18, 0.1), m(0.42, 0.32, 0.08), m(0.62, 0.55, 0.02), m(0.7, 0.82, -0.02)], 0.02 * s), bone);
    for (const [t0, t1] of [[[0.2, 0.18, 0.1], [0.24, 0.42, 0.14]], [[0.42, 0.32, 0.08], [0.4, 0.62, 0.1]], [[0.62, 0.55, 0.02], [0.52, 0.8, 0.04]]] as [number, number, number][][])
      add(g, tube([m(...t0), m((t0[0] + t1[0]) / 2 + 0.03, (t0[1] + t1[1]) / 2, (t0[2] + t1[2]) / 2), m(...t1)], 0.013 * s), bone);
  }
  return g;
};
/** an oil chandelier: iron ring + 6 lamps with glass chimneys and lit flames, hung on a chain; origin = the ring centre */
export const chandelier = (R = 0.55) => {
  const g = new THREE.Group();
  add(g, new THREE.TorusGeometry(R, 0.018, 8, 48).rotateX(Math.PI / 2), blackM());
  add(g, new THREE.TorusGeometry(R * 0.4, 0.014, 8, 32).rotateX(Math.PI / 2), brass(), [0, 0.25, 0]);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2, x = R * Math.cos(a), z = R * Math.sin(a);
    add(g, tube([[0, 0.25, 0], [x * 0.6, 0.22, z * 0.6], [x, 0.05, z]], 0.01), blackM(), [0, 0, 0], [0, 0, 0], 0.0008);
    add(g, lath([[0, 0], [0.05, 0], [0.055, 0.03], [0.03, 0.06], [0, 0.06]], 20), brass(), [x, 0, z]);
    add(g, lath([[0.022, 0.06], [0.035, 0.1], [0.03, 0.15], [0.02, 0.22]], 20), lampGlassM(), [x, 0, z], [0, 0, 0], 0);
    add(g, lath([[0.007, 0.08], [0.012, 0.1], [0.006, 0.125], [0, 0.13]], 12), flameM(), [x, 0, z], [0, 0, 0], 0);
  }
  add(g, new THREE.CylinderGeometry(0.006, 0.006, 1.6, 6), blackM(), [0, 1.05, 0], [0, 0, 0], 0);
  return g;
};
/** an upright piano facing +z, origin = floor centre of its back */
export const piano = () => {
  const g = new THREE.Group(), W = 1.5;
  add(g, RB(W, 1.25, 0.55, 0.02), dwood(), [0, 0.625, 0.275]);
  add(g, RB(W - 0.1, 0.06, 0.28, 0.01), keysM(), [0, 0.74, 0.69]);
  add(g, RB(W, 0.05, 0.32, 0.01), dwood(), [0, 0.7, 0.68]);
  add(g, RB(W - 0.1, 0.38, 0.04, 0.01), cherry(), [0, 1.0, 0.57]); // fallboard + music desk
  for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.035, 0.03, 0.66, 12), cherry(), [s * 0.66, 0.33, 0.72]);
  add(g, RB(0.24, 0.32, 0.01, 0.002), M("sheetMusic", () => std({ roughness: 0.8, map: canvasTex(128, 160, (c) => { c.fillStyle = "#f2e8d0"; c.fillRect(0, 0, 128, 160); c.strokeStyle = "#5a4a40";
    for (let s = 0; s < 4; s++) for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(8, 24 + s * 34 + l * 4); c.lineTo(120, 24 + s * 34 + l * 4); c.stroke(); } }) })), [0.15, 1.12, 0.6], [-0.2, 0, 0], 0);
  return g;
};
/** a cast-iron pot-belly stove with a stovepipe going up `pipe` metres, origin = floor centre */
export const stove = (pipe = 3) => {
  const g = new THREE.Group(), castI = M("castIron", () => std({ color: "#3a3436", map: tx("rust_diff", 0.5), metalness: 0.5, roughness: 0.6 }));
  add(g, lath([[0, 0.18], [0.24, 0.18], [0.3, 0.32], [0.33, 0.55], [0.3, 0.78], [0.22, 0.9], [0.16, 0.96], [0, 0.96]], 32), castI);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.78; add(g, tube([[0.18 * Math.cos(a), 0.2, 0.18 * Math.sin(a)], [0.26 * Math.cos(a), 0.06, 0.26 * Math.sin(a)], [0.28 * Math.cos(a), 0, 0.28 * Math.sin(a)]], 0.022), castI); }
  add(g, RB(0.18, 0.14, 0.02, 0.01), M("stoveGlow", () => new THREE.MeshBasicMaterial({ color: "#ff8a3a" })), [0, 0.5, 0.31], [0, 0, 0], 0);
  add(g, new THREE.CylinderGeometry(0.07, 0.07, pipe, 16), castI, [0, 0.96 + pipe / 2, 0]);
  return g;
};
/** a brass cash register, origin = its bottom centre, keys toward +z */
export const register = () => {
  const g = new THREE.Group();
  add(g, RB(0.42, 0.24, 0.4, 0.02), brass(), [0, 0.12, 0]);
  add(g, RB(0.38, 0.2, 0.12, 0.03), brass(), [0, 0.32, -0.12]);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) add(g, new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10).rotateX(1.2), porcelain(), [-0.15 + k * 0.06, 0.2 + r * 0.03, 0.1 + r * 0.04], [0, 0, 0], 0);
  add(g, RB(0.2, 0.06, 0.02, 0.004), M("regFlag", () => std({ color: "#f6f0e2", roughness: 0.5 })), [0, 0.44, -0.14], [0, 0, 0], 0.0008);
  add(g, tube([[0.21, 0.18, 0.05], [0.3, 0.2, 0.05], [0.32, 0.12, 0.05]], 0.01), brass());
  return g;
};
/** a towel ring with a hanging bar towel (the bar front), origin = the ring top, hanging toward +z */
export const towelRing = () => {
  const g = new THREE.Group();
  add(g, new THREE.TorusGeometry(0.05, 0.006, 8, 24), brass(), [0, -0.05, 0.02], [0, 0, 0], 0.0006);
  const tw = new THREE.PlaneGeometry(0.16, 0.42, 6, 10), p = tw.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.01 * Math.cos(x * 30)); }
  tw.computeVertexNormals(); add(g, tw, towelM(), [0, -0.26, 0.035], [0, 0, 0], 0.0008);
  return g;
};
/** a framed picture / mirror on a wall facing +z (canvas-painted), origin = centre */
export const frame = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, gilt = false) => {
  const g = new THREE.Group();
  add(g, RB(w + 0.08, h + 0.08, 0.03, 0.01), dwood(), [0, 0, 0]);
  if (gilt) { add(g, RB(w + 0.04, h + 0.04, 0.036, 0.008), brass(), [0, 0, 0]); add(g, RB(w + 0.012, h + 0.012, 0.038, 0.003), dwood(), [0, 0, 0]); } // a gilt moulding + dark sight edge (paintings)
  add(g, new THREE.PlaneGeometry(w, h), M("pic" + key, () => std({ roughness: 0.55, map: canvasTex(768, Math.round((768 * h) / w), draw) })), [0, 0, gilt ? 0.02 : 0.017], [0, 0, 0], 0);
  return g;
};
