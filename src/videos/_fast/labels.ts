// Labels, measure arrows and outlines in the style the USER PICKED ("B: yellow punch", out/bunker/LABEL_STYLE.md, 2026-11-20):
// Impact, fill #FFD21F, dark outline, no box; thick white outlined arrows; thick yellow outlines, long dashes. Copied from
// bunker/chips.ts (lines 75-124) on 2026-11-21 so every scene file of a fast short draws them the same way. A new short
// may get another style picked by the user: then this file gets a second style, the scenes do not draw their own.
// Use (in a scene build()): const L = punchLabel("10 FT", 1.2, "lab10"); g.add(L)  /  pose(): at(L, pop6(f, wordFrame), x, y, z)
// h = the text height in METRES at its place: pick it so the caps are >= 5 % of the frame height at the shot framing.
import * as THREE from "three";
import { canvas, ctx2tex } from "../rocket/wkit";
import { NOINK } from "../../engine/ink";
const YEL = "#FFD21F", INK = "#1E1418";
const solidM = (col: string) => new THREE.MeshBasicMaterial({ color: col, fog: false, toneMapped: false, side: THREE.DoubleSide });
const named = <T extends THREE.Object3D>(o: T, name: string) => { o.name = name; o.layers.set(NOINK); o.traverse((c) => { c.name = name; c.layers.set(NOINK); c.renderOrder = 40; }); o.visible = false; return o; };
/** "10 FT" / "100 FT": cap height ~70 % of the card's height (card h metres -> w = 3.2 h) */
export const punchLabel = (text: string, h: number, name: string) => {
  const draw = (g: CanvasRenderingContext2D, t: string) => { g.clearRect(0, 0, 512, 160); g.font = "136px Impact"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineJoin = "round"; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(t, 256, 84); g.fillStyle = YEL; g.fillText(t, 256, 84); };
  const cv = canvas(512, 160, (g) => draw(g, text)), tex = ctx2tex(cv);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2 * h, h), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, fog: false, toneMapped: false, side: THREE.DoubleSide }));
  let cur = text; m.userData.setText = (t: string) => { if (t === cur) return; cur = t; draw(cv.getContext("2d")!, t); tex.needsUpdate = true; };
  return named(m, name);
};
/** a vertical arrow centred on its group (shaft width s, outline o, metres), heads 3x the shaft; set(len) re-makes it */
export type Arrow = { g: THREE.Group; set: (len: number) => void; len: number };
const arrowShape = (L: number, s: number, hw: number, hl: number, two: boolean, ext: number) => {
  hl = Math.min(hl, (two ? 0.45 : 0.9) * L); const y0 = -L / 2 - ext, y1 = L / 2 + ext, sh = new THREE.Shape();
  const pts: [number, number][] = two ? [[0, y0], [hw, y0 + hl], [s, y0 + hl], [s, y1 - hl], [hw, y1 - hl], [0, y1], [-hw, y1 - hl], [-s, y1 - hl], [-s, y0 + hl], [-hw, y0 + hl]]
    : [[-s, y1], [-s, y0 + hl], [-hw, y0 + hl], [0, y0], [hw, y0 + hl], [s, y0 + hl], [s, y1]];
  pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath(); return new THREE.ShapeGeometry(sh); };
export const punchArrow = (s: number, o: number, name: string, two = true, col = "#FFFFFF"): Arrow => {
  const g = new THREE.Group(), white = new THREE.Mesh(new THREE.BufferGeometry(), solidM(col)), dark = new THREE.Mesh(new THREE.BufferGeometry(), solidM(INK));
  dark.position.z = -0.01; g.add(dark, white); named(g, name);
  const a: Arrow = { g, len: 0, set: (len: number) => { if (Math.abs(len - a.len) < 1e-4) return; a.len = len; white.geometry.dispose(); dark.geometry.dispose();
    white.geometry = arrowShape(len, s / 2, 1.5 * s, 1.6 * s, two, 0); dark.geometry = arrowShape(len, s / 2 + o, 1.5 * s + 2.2 * o, 1.6 * s + 1.2 * o, two, 1.5 * o); } };
  a.set(1); return a;
};
/** a rectangle outline w x h centred on its group: yellow bars t thick on dark bars (dashed: 4 : 2.5 dashes of dash metres) */
export const punchRect = (w: number, h: number, t: number, name: string, dash = 0) => {
  const g = new THREE.Group(), Y = solidM(YEL), D = solidM(INK), e = Math.max(0.012, t * 0.22);
  const bar = (x0: number, y0: number, x1: number, y1: number) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, bw = Math.abs(x1 - x0) + t, bh = Math.abs(y1 - y0) + t;
    const d = new THREE.Mesh(new THREE.PlaneGeometry(bw + 2 * e, bh + 2 * e), D); d.position.set(cx, cy, -0.01); const y = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), Y); y.position.set(cx, cy, 0); g.add(d, y); };
  const side = (x0: number, y0: number, x1: number, y1: number) => { if (!dash) return bar(x0, y0, x1, y1); const L = Math.hypot(x1 - x0, y1 - y0), gap = dash * 0.625, n = Math.max(1, Math.round((L + gap) / (dash + gap))), dl = (L - (n - 1) * gap) / n;
    for (let k = 0; k < n; k++) { const a = (k * (dl + gap)) / L, b = (k * (dl + gap) + dl) / L; bar(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); } };
  side(-w / 2, h / 2, w / 2, h / 2); side(-w / 2, -h / 2, w / 2, -h / 2); side(-w / 2, -h / 2 + t, -w / 2, h / 2 - t); side(w / 2, -h / 2 + t, w / 2, h / 2 - t);
  return named(g, name);
};
/** LABEL_STYLE pop: 0 -> 1.15 -> 1 over ~6 f */
export const pop6 = (f: number, t0: number) => { const g = f - t0; if (g < 0) return 0; if (g < 3) return 1.15 * (g / 3); if (g < 6) return 1.15 - 0.15 * ((g - 3) / 3); return 1; };
export const at = (o: THREE.Object3D, k: number, x: number, y: number, z: number) => { o.visible = k > 0.01; if (o.visible) { o.position.set(x, y, z); o.scale.setScalar(k); } };
/** pop: 0 before t0, overshoots to 1.15 at t0 + 4, settles to 1 by t0 + 9 */
export const pop = (f: number, t0: number) => { const g = f - t0; if (g < 0) return 0; if (g < 4) return 1.15 * (g / 4); if (g < 9) return 1.15 - 0.15 * ((g - 4) / 5); return 1; };
/** place a chip card at (x, y, z) w x h, scaled by k (hidden at k ~ 0), turned by rot (rad, in its plane) */
export const place = (m: THREE.Mesh, k: number, x: number, y: number, z: number, w: number, h: number, rot = 0) => {
  m.visible = k > 0.01; if (!m.visible) return; m.position.set(x, y, z); m.scale.set(w * k, h * k, 1); m.rotation.set(0, 0, rot); };
/** a two-line label ("1,900" over "FT"): card h metres tall, w = 1.6 h (canvas 512 x 320) */
export const punchLabel2 = (lines: string[], h: number, name: string) => {
  const tex = ctx2tex(canvas(512, 320, (g) => { g.clearRect(0, 0, 512, 320); g.font = "136px Impact"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 16;
    lines.forEach((t, i) => { const y = 84 + i * 152; g.strokeStyle = INK; g.strokeText(t, 256, y); g.fillStyle = YEL; g.fillText(t, 256, y); }); }));
  return named(new THREE.Mesh(new THREE.PlaneGeometry(1.6 * h, h), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, fog: false, toneMapped: false, side: THREE.DoubleSide })), name);
};
