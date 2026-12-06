import { NOINK } from "../../engine/ink";
// SET 3 — the London roof (script lines 4-8: Churchill "gooning up on the roof with his binoculars", the generals panic).
// Refs (realrefs/SOURCES.md "London roof"): 1940-44 fire-watchers on Whitehall roofs with St Paul's beyond, barrage
// balloons over the city. A Whitehall government block roof: a flat leaded roof behind a Portland-stone balustrade, a
// slate mansard with dormers + London-stock-brick chimney stacks with clay pots, a roof hatch hut, a glazed roof lantern,
// a water tank, the Union Flag, a sandbagged fire-watch post (stirrup pump, red FIRE buckets, a sand bin + scoop), a bench.
// The view south: the Elizabeth Tower + the Palace of Westminster on the Thames, Westminster Bridge, the Abbey's west towers;
// east down the river: St Paul's dome; roofs and chimneys all round; silver barrage balloons on their cables.
// Local metres: the roof deck at y 0 (the street 24 m below), south = -z, east = +x.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng, cloudHD } from "../../engine/paint";
import { refTree } from "../../engine/trees3d";
import { pbr, paintM, flat, std, put, box, rod, inst, at, brickTex, stuccoTex, leadTex, slateTex, canvas, ctx2tex, sm, MAT, sandbagWall, cloudCards } from "./wkit";
import { warOffice, warRoom } from "./london2";

export type LondonRefs = { balloons: { o: THREE.Object3D; ph: number; y: number }[]; flag: THREE.Mesh; clouds: THREE.Mesh[]; staff: THREE.Group };
const STREET_Y = -24;

const portland = () => paintM("rkPortland", stuccoTex("#e2ddd0", "portland").t, 3, "#ffffff", stuccoTex("#e2ddd0", "portland").n, 1.0);
const anston = () => pbr("rkAnston", "rock_face", 3, "#f4e2b8"); // the Palace's honey limestone
const winTex = (key: string, cols: number, rows: number, wall: string, gothic = false) => ctx2tex(canvas(512, 512, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 512, 512); g.globalAlpha = 0.35; g.globalCompositeOperation = "multiply"; g.fillStyle = "#8a8070";
  for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 40, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  const cw = 512 / cols, rh = 512 / rows;
  for (let y = 0; y < rows; y++) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y * rh + rh - 6, 512, 5); for (let x = 0; x < cols; x++) { const wx = x * cw + cw * 0.28, wy = y * rh + rh * 0.22, ww = cw * 0.44, wh = rh * 0.6;
    g.fillStyle = "#2c3440"; if (gothic) { g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww / 2); g.quadraticCurveTo(wx + ww / 2, wy - ww * 0.4, wx + ww, wy + ww / 2); g.lineTo(wx + ww, wy + wh); g.closePath(); g.fill(); } else g.fillRect(wx, wy, ww, wh);
    g.fillStyle = "rgba(160,190,220,0.25)"; g.fillRect(wx + 2, wy + wh * 0.15, ww * 0.35, wh * 0.3); g.strokeStyle = "#e8e2d4"; g.lineWidth = 2; g.beginPath(); g.moveTo(wx + ww / 2, wy + 4); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh * 0.5); g.lineTo(wx + ww, wy + wh * 0.5); g.stroke(); } }
}, key.length * 11));
/** the clock dial of the Great Clock (Pugin's design): opal glass in a gilt frame, Roman hours in a band, black hands */
const dialTex = () => ctx2tex(canvas(512, 512, (g) => {
  g.fillStyle = "#c8a85a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#1e2a3a"; g.fillRect(24, 24, 464, 464);
  g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.fill(); g.strokeStyle = "#1c1c1c"; g.lineWidth = 6; g.stroke();
  g.lineWidth = 2; for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283; g.beginPath(); g.moveTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); g.lineTo(256 + Math.cos(a) * (k % 5 ? 182 : 170), 256 + Math.sin(a) * (k % 5 ? 182 : 170)); g.stroke(); }
  const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]; g.fillStyle = "#1c1c1c"; g.font = "bold 30px Georgia"; g.textAlign = "center"; g.textBaseline = "middle";
  R.forEach((n, i) => { const a = (i / 12) * 6.283 - Math.PI / 2; g.save(); g.translate(256 + Math.cos(a) * 145, 256 + Math.sin(a) * 145); g.rotate(a + Math.PI / 2); g.fillText(n, 0, 0); g.restore(); });
  g.strokeStyle = "#1c1c1c"; g.lineCap = "round"; g.lineWidth = 10; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 80, 256 - 50); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 - 30, 256 - 150); g.stroke();
  g.fillStyle = "#c8a85a"; for (const [x, y] of [[48, 48], [464, 48], [48, 464], [464, 464]]) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); }
}, 3));
const unionFlag = () => ctx2tex(canvas(600, 300, (g) => { // the Union Flag at 1:2, the saltires counterchanged
  g.fillStyle = "#012169"; g.fillRect(0, 0, 600, 300); g.strokeStyle = "#ffffff"; g.lineWidth = 60; g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 300); g.moveTo(600, 0); g.lineTo(0, 300); g.stroke();
  g.strokeStyle = "#c8102e"; g.lineWidth = 20; g.save(); g.beginPath(); g.rect(0, 0, 300, 150); g.rect(300, 150, 300, 150); g.clip(); g.beginPath(); g.moveTo(-10, -15); g.lineTo(610, 295); g.moveTo(610, -15); g.lineTo(-10, 295); g.stroke(); g.restore();
  g.save(); g.beginPath(); g.rect(300, 0, 300, 150); g.rect(0, 150, 300, 150); g.clip(); g.beginPath(); g.moveTo(-10, 5); g.lineTo(610, 315); g.moveTo(610, 5); g.lineTo(-10, 315); g.stroke(); g.restore();
  g.fillStyle = "#ffffff"; g.fillRect(250, 0, 100, 300); g.fillRect(0, 100, 600, 100); g.fillStyle = "#c8102e"; g.fillRect(270, 0, 60, 300); g.fillRect(0, 120, 600, 60);
}, 4));

/** a vase baluster (lathe) */
const BALUSTER = new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.09, 0.06], [0.06, 0.1], [0.075, 0.2], [0.1, 0.32], [0.08, 0.44], [0.045, 0.5], [0.06, 0.54], [0.08, 0.56], [0.08, 0.6], [0, 0.6]].map(([a, c]) => new THREE.Vector2(a, c)), 10);
const balustrade = (b: Batch, x0: number, z0: number, x1: number, z1: number) => {
  const st = portland(), L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0), M = at(x0, 0, z0, yaw);
  put(b, new THREE.BoxGeometry(0.5, 0.28, L).translate(0, 0.14, L / 2), st, M); put(b, new THREE.BoxGeometry(0.56, 0.16, L + 0.06).translate(0, 0.98, L / 2), st, M);
  for (let s = 0.2; s < L - 0.1; s += 0.26) { if (Math.abs((s % 3.0) - 1.5) < 0.2) { put(b, new THREE.BoxGeometry(0.4, 0.62, 0.36).translate(0, 0.59, s), st, M); continue; } put(b, BALUSTER.clone().translate(0, 0.28, s), st, M); }
};
/** a London stock-brick chimney stack with a stone cap + a row of clay pots */
const chimney = (b: Batch, x: number, y: number, z: number, w: number, d: number, h: number, pots: number, r: () => number) => {
  const br = paintM("rkStock", brickTex("london").t, 2, "#ffffff", brickTex("london").n, 1.2), cap = portland(), pot = flat("rkPot", "#b8643e");
  box(b, br, x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2); box(b, cap, x - w / 2 - 0.08, y + h, z - d / 2 - 0.08, x + w / 2 + 0.08, y + h + 0.16, z + d / 2 + 0.08); box(b, cap, x - w / 2 - 0.05, y + h - 0.5, z - d / 2 - 0.05, x + w / 2 + 0.05, y + h - 0.38, z + d / 2 + 0.05);
  for (let k = 0; k < pots; k++) { const px = x - w / 2 + (w / pots) * (k + 0.5), ph = 0.5 + r() * 0.4; put(b, new THREE.CylinderGeometry(0.11, 0.15, ph, 10).translate(px, y + h + 0.16 + ph / 2, z), pot); put(b, new THREE.TorusGeometry(0.12, 0.025, 4, 10).rotateX(Math.PI / 2).translate(px, y + h + 0.16 + ph, z), pot); }
};
/** a background block: Portland/brick walls with painted windows, a slate roof (mansard or pitched), chimneys */
const block = (b: Batch, x: number, z: number, w: number, d: number, h: number, kind: number, r: () => number) => {
  const WALLS: [string, string][] = [["p", "#e6e0d2"], ["y", "#d4b27a"], ["r", "#b8644a"], ["c", "#eadcc0"], ["s", "#a07a5a"]], wk = WALLS[kind % 5];
  const wall = sm("rkBgWall" + wk[0], () => new THREE.MeshLambertMaterial({ map: winTex(wk[0], 4, 5, wk[1]) }));
  const g = new THREE.BoxGeometry(w, h, d).translate(x, STREET_Y + h / 2, z), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const n = Math.floor(i / 4), face = Math.floor(n); const sx = face < 2 ? d : w; uv.setXY(i, uv.getX(i) * sx / 12, uv.getY(i) * h / 15); }
  b.add(g, wall);
  const sl = kind % 3 === 1 ? pbr("rkClayTile", "roof_tiles", 2.4, "#d0806a") : paintM("rkSlate", slateTex().t, 2, "#ffffff", slateTex().n, 1.2), y = STREET_Y + h;
  put(b, new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5).translate(x, y - 0.25, z), portland()); // the cornice band
  if (kind % 2) put(b, new THREE.CylinderGeometry(0.55, 0.75, 1, 4, 1).rotateY(Math.PI / 4).scale(w * 1.3, 3.2, d * 1.3).translate(x, y + 1.6, z), sl);
  else { const L = Math.hypot(d / 2, d * 0.35); for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(w, 0.2, L).translate(0, 0, -L / 2).rotateX(s > 0 ? Math.atan2(d * 0.35, d / 2) : Math.PI - Math.atan2(d * 0.35, d / 2)).translate(x, y, z + (s > 0 ? d / 2 : -d / 2)), sl); }
  for (let k = 0; k < 2 + Math.floor(r() * 3); k++) chimney(b, x + (r() - 0.5) * w * 0.8, y, z + (r() - 0.5) * d * 0.6, 1.2 + r() * 1.5, 0.6, 1.6 + r(), 2 + Math.floor(r() * 4), r);
};

export const buildLondon = (R: THREE.Group): LondonRefs => {
  const b = new Batch(), r = rng(1944 * 2), lead = paintM("rkLead", leadTex().t, 2.4, "#ffffff", leadTex().n, 1.5);
  // ---- our roof: a lead flat 30 x 22 m, a Portland parapet + balustrade on three sides, the mansard to the north
  box(b, lead, -15, -0.3, -11, 15, 0, 9);
  put(b, new THREE.BoxGeometry(30.8, 1.2, 0.6).translate(0, -0.9, -11.2), portland()); // the cornice below the parapet
  balustrade(b, -15, -11, 15, -11); balustrade(b, -15, -11, -15, 9); balustrade(b, 15, -11, 15, 9);
  for (const x of [-15, -7.5, 7.5, 15]) put(b, new THREE.SphereGeometry(0.28, 14, 10).translate(x, 1.4, -11), portland()); // ball finials on the piers
  for (const x of [-15, -7.5, 7.5, 15]) box(b, portland(), x - 0.32, 0, -11.32, x + 0.32, 1.12, -10.68);
  { const sl = paintM("rkSlate", slateTex().t, 2, "#ffffff", slateTex().n, 1.2), ang = 1.2, L = 4.2; // mansard: a steep slate face up to a flat leaded top
    void ang; void L; put(b, new THREE.BoxGeometry(30, 0.25, Math.hypot(1.6, 3.8)).translate(0, 0, Math.hypot(1.6, 3.8) / 2).rotateX(-Math.atan2(3.8, 1.6)).translate(0, 0, 7.8), sl);
    box(b, lead, -15, 3.8, 9.4, 15, 4.0, 22);
    for (let k = 0; k < 5; k++) { const dx = -12 + k * 6; box(b, portland(), dx - 0.85, 0, 7.6, dx + 0.85, 2.6, 9.4); put(b, new THREE.CylinderGeometry(1.0, 1.0, 1.8, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(0.9, 0.55, 1).translate(dx, 2.6, 8.5), sl);
      box(b, std("rkWinGlass", { color: "#4a5a6a", metalness: 0.55, roughness: 0.12 }), dx - 0.55, 0.5, 7.58, dx + 0.55, 2.2, 7.6); box(b, portland(), dx - 0.04, 0.5, 7.55, dx + 0.04, 2.2, 7.58); box(b, portland(), dx - 0.55, 1.4, 7.55, dx + 0.55, 1.46, 7.58); }
    chimney(b, -9, 3.9, 14, 3.2, 1.0, 2.8, 8, r); chimney(b, 4, 3.9, 13, 2.4, 1.0, 2.6, 6, r); chimney(b, 12.5, 0, 6.5, 1.8, 0.9, 3.6, 4, r); }
  // roof furniture: the hatch hut (brick, plank door, slate roof), a glazed lantern, a water tank on steel legs, gutters + a
  // drain, the flagpole, an aerial wire
  { const br = paintM("rkStock", brickTex("london").t, 2, "#ffffff", brickTex("london").n, 1.2);
    box(b, br, 6, 0, 1.5, 9.4, 2.6, 4.5); box(b, flat("rkHutDark", "#1a1614"), 7.2, 0, 1.47, 8.2, 2.1, 1.5); /* r16: the open doorway (stairs down) */ put(b, new THREE.BoxGeometry(1.0, 2.1, 0.05).translate(-0.5, 1.05, 0).rotateY(-1.8).translate(8.2, 0, 1.46), pbr("rkDoorP", "ph_old_planks_02", 0.8, "#6a7a6a"));
    { const sl = paintM("rkSlate", slateTex().t, 2, "#ffffff", slateTex().n, 1.2), rh = 0.9, half = 1.5 + 0.25, L = Math.hypot(half, rh) + 0.1, a = Math.atan2(rh, half);
      for (const s2 of [-1, 1]) put(b, new THREE.BoxGeometry(3.9, 0.12, L).translate(0, 0, s2 * L / 2).rotateX(s2 * a).translate(7.7, 2.62 + rh / 2 + 0.02, 3.0 - s2 * 0.02), sl);
      for (const xg of [6, 9.4]) { const sh = new THREE.Shape(); sh.moveTo(-1.5, 0); sh.lineTo(1.5, 0); sh.lineTo(0, rh); sh.closePath(); put(b, new THREE.ShapeGeometry(sh).rotateY(Math.PI / 2).translate(xg, 2.6, 3.0), br); } }
    const fr = std("rkLanternFrame", { color: "#2e3a34", metalness: 0.5, roughness: 0.5 }), gl = std("rkLanternGlass", { color: "#7a96a8", metalness: 0.4, roughness: 0.08, transparent: true, opacity: 0.7 });
    box(b, portland(), -8.4, 0, -1.2, -3.6, 0.5, 2.4); put(b, new THREE.CylinderGeometry(0.2, 2.3, 1.6, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.75).translate(-6, 1.3, 0.6), gl);
    for (const [px, pz] of [[-7.6, -0.6], [-4.4, -0.6], [-7.6, 1.8], [-4.4, 1.8]]) rod(b, fr, [px, 0.5, pz], [-6, 2.1, 0.6], 0.03, 6);
    for (const [x, z] of [[-10.5, 3], [-13, 3], [-10.5, 5.4], [-13, 5.4]]) rod(b, MAT.black(), [x, 0, z], [x, 2.2, z], 0.06, 8); /* S5: the tank moved off Churchill's spot */
    box(b, std("rkTank", { color: "#5a6a62", metalness: 0.5, roughness: 0.6, map: undefined }), -13.3, 2.2, 2.7, -10.2, 3.9, 5.7);
    for (let k = 0; k < 6; k++) box(b, MAT.black(), -13.32, 2.2 + k * 0.32, 2.68, -10.18, 2.24 + k * 0.32, 5.72);
    { const X = 5.0, Z = -0.6, wood = MAT.wood(), dk = MAT.darkWood(); // S5: the wireless set the generals hear it on (a trestle table, a walnut set, a handset)
      box(b, wood, X - 0.6, 0.72, Z - 0.35, X + 0.6, 0.78, Z + 0.35); for (const [dx, dz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) box(b, dk, X + dx - 0.03, 0, Z + dz - 0.03, X + dx + 0.03, 0.72, Z + dz + 0.03);
      box(b, std("rkWireless", { color: "#6a4228", roughness: 0.45, metalness: 0.1 }), X - 0.3, 0.78, Z - 0.18, X + 0.3, 1.14, Z + 0.16);
      put(b, new THREE.CircleGeometry(0.1, 20).translate(X - 0.1, 0.96, Z + 0.165), std("rkWDial", { color: "#e8d8a8", emissive: "#3a2a10", roughness: 0.3 }));
      for (const dx of [0.08, 0.2]) put(b, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12).rotateX(Math.PI / 2).translate(X + dx, 0.9, Z + 0.175), MAT.black());
      rod(b, MAT.black(), [X + 0.25, 1.14, Z - 0.1], [X + 0.25, 1.6, Z - 0.1], 0.008, 4); }
    rod(b, MAT.black(), [-13.4, 0, -9.6], [-13.4, 9.5, -9.6], 0.07, 10); put(b, new THREE.SphereGeometry(0.14, 10, 8).translate(-13.4, 9.6, -9.6), std("rkGilt", { color: "#d8b050", metalness: 0.9, roughness: 0.3 }));
    /* r21 (#332 "line streak glitch"): the aerial mast + its wire removed (a 7 m black line through takes 7 + 10, no story) */ }
  const flagG = new THREE.PlaneGeometry(2.4, 1.2, 16, 6).translate(1.2, 0, 0), flag = new THREE.Mesh(flagG, sm("rkUnionFlag", () => new THREE.MeshLambertMaterial({ map: unionFlag(), side: THREE.DoubleSide })));
  flag.position.set(-13.36, 8.7, -9.6); flag.castShadow = true; R.add(flag);
  // r19 (#312 "the flags are not shown properly"): the War Office's own flagstaff over the portico (the forecourt take, id 21): a white
  // pole on a stepped plinth at the front parapet, a gilt finial and a 4.8 x 2.4 m Union Flag; the corner-dome flag sat on the frame edge
  const staff = new THREE.Group(); staff.name = "rkStaff"; R.add(staff);
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 8.4, 12).translate(0, 4.2, 0), std("rkStaffPole", { color: "#efece4", roughness: 0.5 })); pole.castShadow = true; staff.add(pole);
    for (const [w, h, y] of [[1.6, 0.35, 0], [1.1, 0.3, 0.35]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w).translate(0, y + h / 2, 0), portland()); m.castShadow = true; staff.add(m); }
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10).translate(0, 8.5, 0), std("rkGilt", { color: "#d8b050", metalness: 0.9, roughness: 0.3 })); staff.add(fin);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2, 16, 6).translate(1.2, 0, 0), flag.material); fl.name = "rkStaffFlag"; fl.scale.setScalar(2); fl.position.set(0.05, 7.05, 0); fl.castShadow = true; staff.add(fl);
    staff.position.set(0, 0, -10.2); }
  // the fire-watch post: a sandbag ring by the parapet, stirrup pump in a bucket, red FIRE buckets, sand bin + scoop, a bench
  sandbagWall(b, [[2.2, -9.4], [2.6, -7.0], [5.2, -6.3], [7.6, -7.0], [8.0, -9.4]], 0, 5, 21);
  { const red = std("rkFireRed", { color: "#b02a22", roughness: 0.45, metalness: 0.3 }), word = sm("rkFireWord", () => new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, map: ctx2tex(canvas(256, 128, (g) => { g.clearRect(0, 0, 256, 128); g.fillStyle = "#ffffff"; g.font = "bold 90px Arial"; g.textAlign = "center"; g.fillText("FIRE", 128, 100); })) }));
    for (let k = 0; k < 4; k++) { const x = 3.4 + k * 0.42, z = -10.1; put(b, new THREE.CylinderGeometry(0.15, 0.12, 0.32, 16, 1, true).translate(x, 0.16, z), red); put(b, new THREE.CircleGeometry(0.15, 16).rotateX(-Math.PI / 2).translate(x, 0.28, z), flat(k % 2 ? "rkSandFill" : "rkWaterFill", k % 2 ? "#d8c49a" : "#3a5060"));
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), word); w.position.set(x, 0.17, z + 0.155); R.add(w); }
    put(b, new THREE.CylinderGeometry(0.18, 0.15, 0.42, 16).translate(6.0, 0.21, -9.9), MAT.steel()); rod(b, MAT.steel(), [6.0, 0.3, -9.9], [6.0, 1.2, -9.9], 0.025, 8); rod(b, MAT.black(), [5.85, 1.2, -9.9], [6.15, 1.2, -9.9], 0.02, 6);
    put(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[6.0, 1.0, -9.9], [6.4, 0.5, -9.6], [6.8, 0.05, -9.0], [7.2, 0.05, -8.2]].map(([a, c, d]) => new THREE.Vector3(a, c, d))), 30, 0.02, 6), flat("rkHoseR", "#3c3a34"), undefined, true);
    box(b, red, 6.6, 0, -10.6, 7.6, 0.6, -10.0); box(b, flat("rkBinLid", "#8a2018"), 6.55, 0.6, -10.65, 7.65, 0.65, -9.95);
    rod(b, MAT.darkWood(), [7.8, 0.02, -9.3], [7.9, 1.4, -10.2], 0.025, 6);
    box(b, MAT.wood(), -7, 0.42, -9.45, -3, 0.47, -9.0); for (const x of [-6.8, -3.2]) for (const z of [-9.4, -9.05]) box(b, MAT.darkWood(), x - 0.04, 0, z - 0.03, x + 0.04, 0.42, z + 0.03); /* a park bench: seat, 4 legs, a backrest */
    for (const x of [-6.8, -3.2]) box(b, MAT.darkWood(), x - 0.04, 0.42, -9.02, x + 0.04, 0.95, -8.96); box(b, MAT.wood(), -7, 0.68, -9.02, -3, 0.9, -8.97);
    const tin = std("rkTinHat", { color: "#4a4e3c", roughness: 0.6, metalness: 0.4 }); for (const [x, y, z, w] of [[2.5, 0.8, -8.0, 1], [7.7, 0.8, -8.2, 0]] as [number, number, number, number][]) { /* Brodie helmets (W = warden) */
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 8, 0, 6.29, 0, 1.3).scale(1, 0.62, 1.1), tin); h.position.set(x, y + 0.02, z); R.add(h); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 20), tin); br.position.set(x, y + 0.03, z); R.add(br);
      if (w) { const lt = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), sm("rkW", () => new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, map: ctx2tex(canvas(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.fillStyle = "#f2f0e8"; g.font = "bold 50px Arial"; g.textAlign = "center"; g.fillText("W", 32, 50); })) }))); lt.position.set(x, y + 0.09, z + 0.12); lt.rotation.x = -0.5; R.add(lt); } }
    box(b, MAT.crate(), 5.6, 0, -7.6, 6.2, 0.5, -7.1); box(b, flat("rkPhoneL", "#2c2c28"), 5.75, 0.5, -7.5, 6.05, 0.66, -7.2); }
  // ---- our building's own facades below the roof (Portland stone with windows) + Whitehall below
  { const fac = sm("rkOurFacade", () => new THREE.MeshLambertMaterial({ map: winTex("our", 6, 6, "#ddd6c6") }));
    const g = new THREE.BoxGeometry(30.6, 23.4, 20.6).translate(0, -12, -1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.5, uv.getY(i) * 1.6); b.add(g, fac); }
  box(b, flat("rkTarmac", "#5a5856"), -60, STREET_Y - 0.1, -60, 60, STREET_Y, 60);
  put(b, new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2).translate(0, STREET_Y - 0.3, 0), flat("rkCityFloor", "#6a6458"));
  // ---- the view: blocks all round (lower than our roof), the Elizabeth Tower + Palace on the river, the bridge, the Abbey
  for (let i = 0; i < 1100; i++) { const rr = 40 + (r() ** 1.6) * 640, aa = r() * 6.283, x = Math.cos(aa) * rr, z = Math.sin(aa) * rr; if (Math.hypot(x, z) < 30) continue; if (z < -12 && Math.abs(x - 0.11 * -z) < 26 + -z * 0.08 && z > -360) continue; /* the roof's sight line to the Elizabeth Tower */ if (x > 70 && x < 330) continue; if (x > 10 && x < 70 && z < -360 && z > -700) continue; if (x < -120 && x > -420 && z < -60 && z > -340) continue;
    block(b, x, z, 16 + r() * 18, 12 + r() * 14, Math.min(13 + r() * 13, 12 + Math.hypot(x, z) * 0.06), i, r); }
  { const water = std("rkThames", { color: "#5a6a62", roughness: 0.25, metalness: 0.3 }); box(b, water, 80, STREET_Y - 3.2, -1400, 320, STREET_Y - 3.0, 600); box(b, portland(), 74, STREET_Y - 3.2, -900, 80, STREET_Y, 600); box(b, portland(), 320, STREET_Y - 3.2, -900, 326, STREET_Y, 600); }
  { const iron = std("rkBridgeGreen", { color: "#4a6a52", metalness: 0.4, roughness: 0.5 }); box(b, flat("rkBridgeDeck", "#6a6660"), 74, STREET_Y - 0.6, -372, 326, STREET_Y + 0.2, -350);
    for (let k = 0; k < 7; k++) { const x = 80 + k * 34.3, a = new THREE.TorusGeometry(17, 1.2, 6, 24, Math.PI).scale(1, 0.32, 1).translate(x + 17.1, STREET_Y - 3.2, -361); put(b, a, iron); box(b, portland(), x - 2, STREET_Y - 3.2, -373, x + 2, STREET_Y - 0.6, -349); }
    for (let x = 76; x < 326; x += 1.4) put(b, new THREE.CylinderGeometry(0.06, 0.06, 1.0, 6).translate(x, STREET_Y + 0.7, -350.2), iron); }
  for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * 1600, z = -700 - r() * 700; if (x > 70 && x < 330) continue; block(b, x, z, 18 + r() * 20, 14 + r() * 16, 14 + r() * 14, i + 3, r); } /* the far South Bank + Lambeth beyond the Palace */
  { const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), rf = new THREE.CylinderGeometry(0.5, 0.72, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0), ms: THREE.Matrix4[] = [], rs: THREE.Matrix4[] = [];
    for (let i = 0; i < 3200; i++) { const rr = 620 + r() * 820, aa = r() * 6.283, x = Math.cos(aa) * rr, z = Math.sin(aa) * rr; if (x > 70 && x < 330 && z < 600) continue; const w = 16 + r() * 24, d = 14 + r() * 20, h = 12 + r() * 16, yaw = (r() - 0.5) * 0.3;
      ms.push(at(x, STREET_Y, z, yaw, 0, 0, [w, h, d])); rs.push(at(x, STREET_Y + h, z, yaw, 0, 0, [w * 1.25, 3 + r() * 3, d * 1.25])); }
    inst(R, g, flat("rkFarLondon", "#b8ac98"), ms, "rkFarLondon"); inst(R, rf, flat("rkFarSlate", "#6a6c7a"), rs, "rkFarLondon"); } /* the far roofscape ring */
  // the Palace: a long honey-limestone front on the river with pinnacles, the Central Tower spire, Victoria Tower
  { const pal = sm("rkPalaceWall", () => new THREE.MeshLambertMaterial({ map: winTex("pal", 8, 4, "#d8c49a", true) }));
    const g = new THREE.BoxGeometry(34, 26, 270).translate(52, STREET_Y + 13, -530), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const fc = Math.floor(i / 4); uv.setXY(i, uv.getX(i) * (fc < 2 ? 10 : 1.3), uv.getY(i) * 1.7); } b.add(g, pal);
    put(b, new THREE.BoxGeometry(36, 0.8, 272).translate(52, STREET_Y + 26.4, -530), anston());
    for (let z = -400; z > -665; z -= 6) for (const x of [35.5, 68.5]) put(b, new THREE.ConeGeometry(0.6, 4.2, 4).translate(x, STREET_Y + 28.9, z), anston());
    for (let z = -400; z > -665; z -= 12) put(b, new THREE.BoxGeometry(1.6, 28, 1.6).translate(69, STREET_Y + 14, z), anston());
    put(b, new THREE.CylinderGeometry(6, 6, 18, 8).translate(48, STREET_Y + 35, -520), anston()); put(b, new THREE.ConeGeometry(6.4, 30, 8).translate(48, STREET_Y + 59, -520), anston());
    { const vt = new THREE.BoxGeometry(36, 98, 30).translate(52, STREET_Y + 49, -665), uv = vt.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.4, uv.getY(i) * 6); b.add(vt, pal);
      for (let k = 1; k < 7; k++) put(b, new THREE.BoxGeometry(36.6, 0.6, 30.6).translate(52, STREET_Y + k * 14, -665), anston());
      for (const [x, z] of [[34, -650], [70, -650], [34, -680], [70, -680]]) put(b, new THREE.BoxGeometry(2.4, 98, 2.4).translate(x, STREET_Y + 49, z), anston()); } for (const [x, z] of [[34, -650], [70, -650], [34, -680], [70, -680]]) put(b, new THREE.CylinderGeometry(1.4, 1.6, 12, 8).translate(x, STREET_Y + 104, z), anston());
    put(b, new THREE.BoxGeometry(37, 3, 31).translate(52, STREET_Y + 99.5, -665), anston()); }
  // the Elizabeth Tower (Big Ben): shaft, clock stage with 4 dials, belfry, the gilt spire
  { const T = { x: 42, z: -385 }, A = std("rkBenStone", { color: "#dcc394", roughness: 0.75, metalness: 0.05 }) /* honey limestone (anston read as brown wood here) */, gold = std("rkGold", { color: "#d8b04e", metalness: 0.9, roughness: 0.28 }), dark = flat("rkBelfry", "#2a2a32"), dial = sm("rkBigBenDial", () => new THREE.MeshBasicMaterial({ map: dialTex(), toneMapped: false, color: new THREE.Color(1.08, 1.06, 1.02) })); /* self-lit opal glass: it read as a grey square */
    { const shaft = sm("rkTowerShaft", () => new THREE.MeshLambertMaterial({ map: winTex("pal", 3, 7, "#dcc496", true) })); /* #249: the honey Gothic panelling, not a plain block */
      const g = new THREE.BoxGeometry(12, 31 - STREET_Y, 12).translate(T.x, (31 + STREET_Y) / 2, T.z); b.add(g, shaft); }
    for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) { box(b, A, T.x + k * 2.3 - 0.2, STREET_Y + 4, T.z + s * 6 - 0.15, T.x + k * 2.3 + 0.2, 30, T.z + s * 6 + 0.15); box(b, A, T.x + s * 6 - 0.15, STREET_Y + 4, T.z + k * 2.3 - 0.2, T.x + s * 6 + 0.15, 30, T.z + k * 2.3 + 0.2); }
    box(b, A, T.x - 6.6, 31, T.z - 6.6, T.x + 6.6, 46, T.z + 6.6);
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 9.2), dial); m.position.set(T.x + nx * 6.62, 38.5, T.z + nz * 6.62); m.rotation.y = Math.atan2(nx, nz); R.add(m); }
    box(b, A, T.x - 6.0, 46, T.z - 6.0, T.x + 6.0, 56, T.z + 6.0);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { box(b, dark, T.x + k * 3.4 - 1.0, 47.5, T.z + s * 6.02 - 0.02, T.x + k * 3.4 + 1.0, 54, T.z + s * 6.02 + 0.02); box(b, dark, T.x + s * 6.02 - 0.02, 47.5, T.z + k * 3.4 - 1.0, T.x + s * 6.02 + 0.02, 54, T.z + k * 3.4 + 1.0); }
    put(b, new THREE.CylinderGeometry(3.4, 6.8, 9, 4).rotateY(Math.PI / 4).translate(T.x, 60.5, T.z), paintM("rkSlateS", slateTex().t, 2, "#c8c8d8", slateTex().n));
    put(b, new THREE.BoxGeometry(4.2, 5, 4.2).translate(T.x, 67.5, T.z), A); put(b, new THREE.ConeGeometry(2.6, 12, 4).rotateY(Math.PI / 4).translate(T.x, 76, T.z), paintM("rkSlateS", slateTex().t, 2, "#c8c8d8", slateTex().n));
    put(b, new THREE.CylinderGeometry(0.1, 0.25, 4, 6).translate(T.x, 84, T.z), gold); put(b, new THREE.SphereGeometry(0.5, 10, 8).translate(T.x, 82.3, T.z), gold);
    for (const [dx, dz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) put(b, new THREE.ConeGeometry(0.7, 6, 4).translate(T.x + dx, 59, T.z + dz), A); }
  // the Abbey's west towers (Hawksmoor), St Paul's dome far down the river, the trees of St James's Park
  { const A = pbr("rkAbbey", "rock_face", 3, "#cfc6b4"); for (const dx of [-10, 10]) { box(b, A, -150 + dx - 6, STREET_Y, -560, -150 + dx + 6, STREET_Y + 60, -548); for (const [px, pz] of [[-5, -559], [5, -559], [-5, -549], [5, -549]]) put(b, new THREE.ConeGeometry(0.9, 7, 6).translate(-150 + dx + px, STREET_Y + 63.5, pz), A); } box(b, A, -164, STREET_Y, -640, -136, STREET_Y + 32, -560); }
  { const P = portland(), lead2 = std("rkDomeLead", { color: "#8a9498", metalness: 0.5, roughness: 0.45 }), X = 980, Z = 160;
    box(b, P, X - 40, STREET_Y, Z - 70, X + 40, STREET_Y + 30, Z + 70); put(b, new THREE.CylinderGeometry(19, 19, 22, 32).translate(X, STREET_Y + 41, Z), P);
    for (let k = 0; k < 32; k++) { const a = (k / 32) * 6.283; put(b, new THREE.CylinderGeometry(0.9, 0.9, 16, 8).translate(X + Math.cos(a) * 20, STREET_Y + 40, Z + Math.sin(a) * 20), P); }
    put(b, new THREE.SphereGeometry(18, 32, 16, 0, 6.29, 0, Math.PI / 2).scale(1, 1.25, 1).translate(X, STREET_Y + 52, Z), lead2); put(b, new THREE.CylinderGeometry(3, 3.4, 9, 12).translate(X, STREET_Y + 79, Z), P); put(b, new THREE.SphereGeometry(1.6, 12, 10).translate(X, STREET_Y + 86, Z), std("rkGold", { color: "#d8b04e", metalness: 0.9, roughness: 0.28 })); }
  for (let i = 0; i < 90; i++) refTree(b, "round", -150 - r() * 260, STREET_Y, -70 - r() * 260, 12 + r() * 8, i * 7 + 3);
  box(b, flat("rkPark", "#5a8a4a"), -420, STREET_Y - 0.05, -340, -120, STREET_Y + 0.02, -60);
  // ---- the sky: barrage balloons on cables (bobbing), cloud cards
  const balloons: LondonRefs["balloons"] = [], skin = std("rkBalloon", { color: "#c8ccd0", metalness: 0.25, roughness: 0.4, map: undefined });
  for (const [x, y, z] of [[-90, 120, -170], [80, 150, -250], [190, 110, -90], [-170, 140, -60], [40, 170, -460], [-230, 160, -380], [300, 180, 120], [260, 140, -330], [-320, 170, 100]] as [number, number, number][]) {
    const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = r() * 6; R.add(o);
    const body = new THREE.Mesh(new THREE.LatheGeometry([[0, -9.5], [2.2, -8.6], [4.2, -6], [5.0, -2], [5.0, 1.5], [4.2, 5], [2.4, 8], [0, 9.6]].map(([a, c]) => new THREE.Vector2(a, c)), 24).rotateX(Math.PI / 2), skin); o.add(body);
    for (let k = 0; k < 3; k++) { const fin = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10).scale(1.0, 2.8, 3.4), skin); const a = (k / 3) * Math.PI * 2 + Math.PI / 2; fin.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, -7.5); fin.rotation.z = a - Math.PI / 2; o.add(fin); }
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, y - STREET_Y, 4).translate(0, -(y - STREET_Y) / 2, 0), MAT.black()); cable.position.set(0, -4.8, 1); cable.material = std("rkCable", { color: "#a9b4c4", roughness: 0.9 }); cable.layers.set(NOINK); o.add(cable); /* r21 (#332 "line streak glitch"): the tether was a black 6 cm rod 100-180 m long that the ink pass drew as a full-height black line; now a hazy hairline with no ink */
    o.traverse((c) => { c.castShadow = false; }); balloons.push({ o, ph: r() * 6, y }); }
  const clouds = cloudCards(R, 0, 0, 12, 700, 280, (k) => cloudHD(k), 31);
  b.build(R);
  warOffice(R); warRoom(R); // r16 (#288): the War Office round our block + the generals' war room under the street
  return { balloons, flag, clouds, staff };
};
/** the flag ripples, the balloons sway on their cables, clouds face the lens */
export const poseLondon = (L: LondonRefs, f: number, cam: THREE.Camera) => {
  const t = f / 30, p = L.flag.geometry.attributes.position as THREE.BufferAttribute;
  if (!L.flag.userData.base) L.flag.userData.base = Float32Array.from(p.array as Float32Array);
  const base = L.flag.userData.base as Float32Array;
  for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], k = x / 2.4; p.setXYZ(i, x * (1 - 0.04 * k), y - 0.12 * k * k, 0.22 * k * Math.sin(x * 2.6 - t * 7) + 0.06 * k * Math.sin(y * 3 + x * 4 - t * 11)); }
  p.needsUpdate = true; L.flag.geometry.computeVertexNormals();
  { const fl = L.staff.getObjectByName("rkStaffFlag") as THREE.Mesh; if (fl && L.staff.visible) { fl.geometry = L.flag.geometry; fl.rotation.y = 0.35 + 0.08 * Math.sin(t * 0.9); } } // the same ripple, a little turned toward the street
  for (const bl of L.balloons) { bl.o.rotation.z = 0.04 * Math.sin(t * 0.6 + bl.ph); bl.o.position.y = bl.y + 0.6 * Math.sin(t * 0.5 + bl.ph); }
  for (const c of L.clouds) c.lookAt(cam.position.x, c.position.y, cam.position.z);
};
