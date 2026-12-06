// bunker v3 explainer chips (PLAN v3 World changes 5; CORE §4 option, the user asked for labels, highlights and arrows): flat
// cards just in front of the cut face (cutaway shots only) that pop on their word with a small overshoot: "10 FT" + the slab
// outline + a double arrow (7); the bunker's dashed outline + a depth arrow (9); the growing depth arrow + "100 FT" (11, 25, 30);
// air arrows up the shaft (14); arrows down the intake + the filter outline (20); the exhaust outline + smoke arrows (22); the ring
// round him (25); the Fuehrerbunker outline (31). Unlit (MeshBasic, no fog), drawn over the section.
import * as THREE from "three";
import { canvas, ctx2tex } from "../rocket/wkit";
import { NOINK } from "../../engine/ink";

const basic = (map: THREE.Texture, col = "#ffffff") => new THREE.MeshBasicMaterial({ map, color: col, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
const card = (w: number, h: number, tex: THREE.Texture, name: string, col?: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(tex, col)); m.name = name; m.renderOrder = 40; m.layers.set(NOINK); m.visible = false; return m; };
/** a bold label (white letters, a dark outline, a soft dark plate) */
export const labelTex = (text: string) => ctx2tex(canvas(512, 192, (g) => {
  g.clearRect(0, 0, 512, 192); g.fillStyle = "rgba(20,14,24,0.72)"; g.beginPath(); g.roundRect(10, 20, 492, 152, 40); g.fill();
  g.font = "bold 112px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.strokeStyle = "#1e1418"; g.strokeText(text, 256, 100); g.fillStyle = "#ffe14a"; g.fillText(text, 256, 100); }));
/** a long arrow pointing up (+y of the card), heads at one or both ends */
const arrowTex = (two: boolean, col: string) => ctx2tex(canvas(64, 512, (g) => {
  g.clearRect(0, 0, 64, 512); g.fillStyle = col; g.strokeStyle = "#1e1418"; g.lineWidth = 5; g.beginPath();
  g.moveTo(32, 4); g.lineTo(60, 56); g.lineTo(42, 56); g.lineTo(42, two ? 456 : 508); if (two) { g.lineTo(60, 456); g.lineTo(32, 508); g.lineTo(4, 456); g.lineTo(22, 456); } else g.lineTo(22, 508); g.lineTo(22, 56); g.lineTo(4, 56); g.closePath(); g.fill(); g.stroke(); }));
const fatArrowTex = (col: string) => ctx2tex(canvas(128, 256, (g) => { g.clearRect(0, 0, 128, 256); g.fillStyle = col; g.strokeStyle = "rgba(20,20,30,0.6)"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(64, 6); g.lineTo(122, 100); g.lineTo(86, 100); g.lineTo(86, 250); g.lineTo(42, 250); g.lineTo(42, 100); g.lineTo(6, 100); g.closePath(); g.fill(); g.stroke(); }));
/** a glowing rectangle outline (solid or dashed) */
const rectTex = (dashed: boolean, col: string) => ctx2tex(canvas(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.strokeStyle = col; g.lineWidth = 18; if (dashed) g.setLineDash([46, 30]); g.strokeRect(12, 12, 488, 488); }));
const ringTex = () => ctx2tex(canvas(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#ffe14a"; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke(); }));

export type Chips = { g: THREE.Group; label10: THREE.Mesh; label100: THREE.Mesh; arrow10: THREE.Mesh; arrowDepth: THREE.Mesh; slabRect: THREE.Mesh; bunkerDash: THREE.Mesh;
  filterRect: THREE.Mesh; studyRect: THREE.Mesh; ring: THREE.Mesh; air: THREE.Mesh[]; smoke: THREE.Mesh[]; intake: THREE.Mesh[]; exhaustGlow: THREE.Mesh; P: Punch; F: Flow; X: Last };
/** section 1420-1899 (LABEL_STYLE): row 36 the dashed 1,900 FT height arrow + its label (overlays: drawn over the cloud), row 38 the
 *  100 FT measure sized for the full section, rows 39-40 the 1944 bunker's dashed outline */
export type Last = { arrow1900: Arrow; label1900: THREE.Mesh; depth38: Arrow; study: THREE.Group };
/** section 1002-1419 (rows 24 + 27) in LABEL_STYLE: the air arrows riding down the intake, the filter outline, the exhaust pipe's
 *  outline (yellow on a dark edge, drawn up from the generator) and the smoke arrows riding up it */
export type Flow = { intake: Arrow[]; filter: THREE.Group; smoke: Arrow[]; exh: THREE.Group; exhY: THREE.Mesh; exhD: THREE.Mesh };
/** rows 11-16 in LABEL_STYLE (sizes for each row's framing: row 12 ~260 px/m, row 14 ~100 px/m, row 16 ~160 px/m) */
export type Punch = { slab: THREE.Group; slabFill: THREE.Mesh; arrow10: Arrow; label10: THREE.Mesh; dash: THREE.Group; craterArrow: Arrow; arrowDepth: Arrow; label100: THREE.Mesh };
export const buildChips = (R: THREE.Object3D, exhaust: [number, number, number][]): Chips => {
  const g = new THREE.Group(); g.name = "bkChips"; R.add(g);
  const add = <T extends THREE.Object3D>(o: T) => { g.add(o); return o; };
  const label10 = add(card(1.5, 0.56, labelTex("10 FT"), "bkLabel10")), label100 = add(card(2.4, 0.9, labelTex("100 FT"), "bkLabel100"));
  const arrow10 = add(card(0.32, 1, arrowTex(true, "#ffe14a"), "bkArrow10")), arrowDepth = add(card(0.7, 1, arrowTex(true, "#ffe14a"), "bkArrowDepth"));
  const slabRect = add(card(1, 1, rectTex(false, "#ffe14a"), "bkSlabRect")), bunkerDash = add(card(1, 1, rectTex(true, "#ffffff"), "bkBunkerDash"));
  const filterRect = add(card(1, 1, rectTex(false, "#7dff6a"), "bkFilterRect")), studyRect = add(card(1, 1, rectTex(false, "#ffe14a"), "bkStudyRect"));
  const ring = add(card(1, 1, ringTex(), "bkRing"));
  const air = Array.from({ length: 14 }, (_, i) => add(card(1, 1, fatArrowTex("#ffffff"), "bkAirArrow" + i)));
  const smoke = Array.from({ length: 8 }, (_, i) => add(card(1, 1, fatArrowTex("#4a4448"), "bkSmokeArrow" + i)));
  const intake = Array.from({ length: 6 }, (_, i) => add(card(1, 1, fatArrowTex("#a8f0ff"), "bkIntakeArrow" + i)));
  const exhaustGlow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(exhaust.map((p) => new THREE.Vector3(p[0], p[1], p[2] + 0.05)), false, "catmullrom", 0.02), exhaust.length * 30, 0.16, 8, false),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.3), transparent: true, opacity: 0.85, depthWrite: false, fog: false, toneMapped: false }));
  exhaustGlow.name = "bkExhaustOutline"; exhaustGlow.layers.set(NOINK); exhaustGlow.visible = false; g.add(exhaustGlow);
  // the old cards keep working for the old cut after f700; rows 11-16 use the punch kit (the plan's names, renamed off the old cards)
  for (const m of [label10, label100, arrow10, arrowDepth, slabRect, bunkerDash, filterRect, exhaustGlow, ...intake, ...smoke]) m.name = m.name.replace(/\d*$/, "") + "_v1";
  const slabFill = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#FFD21F", transparent: true, opacity: 0.2, depthWrite: false, fog: false, toneMapped: false }));
  slabFill.name = "bkSlabFillGlow"; slabFill.layers.set(NOINK); slabFill.renderOrder = 39; slabFill.visible = false;
  const P: Punch = { slab: punchRect(7.3, 3.0, 0.065, "bkSlabRect"), slabFill, arrow10: punchArrow(0.14, 0.024, "bkArrow10"), label10: punchLabel("10 FT", 0.62, "bkLabel10"),
    dash: punchRect(7.3, 5.8, 0.13, "bkBunkerDash", 0.55), craterArrow: punchArrow(0.27, 0.05, "bkCraterArrow"), arrowDepth: punchArrow(0.21, 0.035, "bkArrowDepth"), label100: punchLabel("100 FT", 1.4, "bkLabel100") };
  g.add(P.slab, P.slabFill, P.arrow10.g, P.label10, P.dash, P.craterArrow.g, P.arrowDepth.g, P.label100);
  // the exhaust outline lies just in front of the cut face (z 0.3), so the slab never hides its run up to the stub
  const tube = (r: number, col: string, order: number) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(exhaust.map((p) => new THREE.Vector3(p[0], p[1], 0.3)), false, "catmullrom", 0.02), exhaust.length * 40, r, 10, false),
    new THREE.MeshBasicMaterial({ color: col, fog: false, toneMapped: false, depthTest: false })); m.renderOrder = order; return m; };
  const exhD = tube(0.13, INK, 41), exhY = tube(0.09, YEL, 42), exh = new THREE.Group(); exh.add(exhD, exhY); named(exh, "bkExhaustOutline"); exhD.renderOrder = 41; exhY.renderOrder = 42;
  const F: Flow = { intake: [0, 1, 2].map(() => punchArrow(0.3, 0.05, "bkIntakeArrow", false, "#BFF4FF")), filter: punchRect(0.85, 1.6, 0.06, "bkFilterRect"),
    smoke: [0, 1, 2].map(() => punchArrow(0.75, 0.12, "bkSmokeArrow", false, "#D8D2D6")) /* fix r1: named meshes (bugcheck MISSING) + 2.5x thick to read at tile size */, exh, exhY, exhD };
  for (const a of [...F.intake, ...F.smoke]) a.g.traverse((c) => { c.renderOrder = c === a.g.children[1] ? 46 : 45; /* fix r1: the fill over its dark outline (both skip the depth test; same order let the outline cover it: dark arrows) */ const m = (c as THREE.Mesh).material as THREE.Material | undefined; if (m) m.depthTest = false; }); // over the pipe outline
  g.add(F.filter, exh, ...F.intake.map((a) => a.g), ...F.smoke.map((a) => a.g));
  studyRect.name = "bkStudyRect_v1";
  const X: Last = { arrow1900: punchArrow(5.6, 1.4, "bkArrow1900") /* fix burst r1: style B, ~23 px shaft at 477 m */, label1900: punchLabel2(["1,900", "FT"], 80, "bkLabel1900"), depth38: punchArrow(0.6, 0.12, "bkArrowDepth") /* fix r1: 2x thick (read as a hairline at tile size) */,
    study: punchRect(5.2, 6.3, 0.16, "bkStudyRect", 0.6) };
  for (const o of [X.arrow1900.g, X.label1900]) o.traverse((c) => { c.renderOrder = c === X.arrow1900.g.children[1] ? 47 : 46; const m = (c as THREE.Mesh).material as THREE.Material | undefined; if (m) { m.depthTest = false; m.transparent = true; } }); // overlays on the cloud: transparent so they draw after it (no depth test = no depth write)
  g.add(X.arrow1900.g, X.label1900, X.depth38.g, X.study);
  return { g, label10, label100, arrow10, arrowDepth, slabRect, bunkerDash, filterRect, studyRect, ring, air, smoke, intake, exhaustGlow, P, F, X };
};
// ---- LABEL_STYLE.md ("B: yellow punch", user 2026-11-20) for rows 11-16: Impact #FFD21F text with a #1E1418 outline and no
// chip; thick white #FFFFFF arrows with a dark outline and solid heads (a measure: two heads, exactly its span); yellow outlines
// >= 10 px with a thin dark edge, dashed 4 : 2.5. Opaque (alpha-tested) meshes in front of the cut face: real things in the scene.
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
