// Edison vs Tesla: the story's 3D props (2026-11-12, user: "build all the 3d props now as well as the world").
// Built from real refs in out/edison/realrefs: 6 the Kemmler chair engraving (1890: tall ladder back, splayed legs, a
// separate leg rest, straps, the head electrode on a threaded rod in a cup with a sponge), 9 "The Chamber of Death"
// (Auburn 1890: plank floor, board wainscot, sash windows, a paneled door, the switchboard on the wall, wires along the
// cornice down to the chair), 10 the witnesses on chairs, 12 Tesla's AIEE lecture stage, 13 Tesla coils of 1891.
// Each builder takes a Batch + a placement matrix (local y up, the prop's front = +z). Moving pieces (the head rig, the
// lever, the contract, the door, the bulb) are built into their own groups by set.ts and posed per frame.
// Material keys reuse the engine's GLOSS families by prefix (propDarkWood*, propLeather*, propSteel*, *Marble*,
// sicWhite*, *planksHD*), so no engine edit is needed.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, rng } from "../../engine/paint";
import { PM, mm, candlestick } from "../../engine/kit3d";
import { NOINK } from "../../engine/ink";
import { ASSETS, phLam } from "./assets";

export const TAU = Math.PI * 2;
export const Tm = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
export const Rx = (a: number) => new THREE.Matrix4().makeRotationX(a);
export const Ry = (a: number) => new THREE.Matrix4().makeRotationY(a);
export const Rz = (a: number) => new THREE.Matrix4().makeRotationZ(a);
export const at = (x: number, y: number, z: number, yaw = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s));
export const lathe = (pts: [number, number][], seg = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0005), y)), seg);
/** photo materials map in metres (assets.tsx phLam), painted ones one repeat per face */
const tileOf = (mat: THREE.Material) => (mat.userData?.tileM as number | undefined) ?? 0;
/** a bevelled box centred on 0 (user 2026-11-12: the props looked "super basic"; the refs' props catch a light rim on
 *  every edge). Planar uvs per face (tile = metres per repeat, 0 = one repeat per face), wood grain (v) along the
 *  longest side. */
export const bev = (w: number, h: number, d: number, tile = 0, rMax = 0.014) => {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(rMax, 0.22 * Math.min(w, h, d)));
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, E = [w, h, d], long = E.indexOf(Math.max(...E));
  for (let i = 0; i < p.count; i++) {
    const P = [p.getX(i), p.getY(i), p.getZ(i)], N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const ax = N.indexOf(Math.max(...N)), pl = [0, 1, 2].filter((a) => a !== ax);
    const vA = pl.includes(long) ? long : pl[1], uA = pl[0] === vA ? pl[1] : pl[0];
    const s = (a: number) => (P[a] + E[a] / 2) / (tile || E[a]);
    uv.setXY(i, s(uA), s(vA));
  }
  return g;
};
/** a square-section beam from a to c (w across, d deep), bevelled */
export const beam = (b: Batch, m: THREE.Matrix4, a: THREE.Vector3, c: THREE.Vector3, w: number, mat: THREE.Material, d = w) => {
  const dir = c.clone().sub(a), L = dir.length();
  b.add(bev(w, L, d, tileOf(mat)).translate(0, L / 2, 0), mat, mm(m, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()), V(1, 1, 1))));
};
/** a turned post (lathe) standing at local (x, z) from y0 to y1: foot ring, shaft with a centre bead, top ring */
export const turnedPost = (b: Batch, m: THREE.Matrix4, x: number, z: number, y0: number, y1: number, r: number, mat: THREE.Material) => {
  const H = y1 - y0, c = H / 2;
  b.add(lathe([[0, 0], [r * 1.4, 0], [r * 1.4, 0.03], [r, 0.05], [r * 0.85, c - 0.03], [r * 1.3, c], [r * 0.85, c + 0.03], [r, H - 0.05], [r * 1.4, H - 0.03], [r * 1.4, H], [0, H]], 14), mat, mm(m, Tm(x, y0, z)));
};
/** a domed brass bolt head facing local +z at p */
export const boltHead = (b: Batch, m: THREE.Matrix4, p: THREE.Vector3, r = 0.014, face: THREE.Matrix4 = new THREE.Matrix4()) =>
  b.add(new THREE.SphereGeometry(r, 10, 6, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), PM.brass(), mm(m, Tm(p.x, p.y, p.z), face));
/** a brass buckle frame in the local xy plane facing +z (w wide, h tall), with its prong */
const buckle = (b: Batch, m: THREE.Matrix4, w = 0.05, h = 0.06, t = 0.008) => {
  const Br = PM.brass();
  box(b, m, -w / 2, -h / 2, 0, -w / 2 + t, h / 2, t, Br); box(b, m, w / 2 - t, -h / 2, 0, w / 2, h / 2, t, Br);
  box(b, m, -w / 2, -h / 2, 0, w / 2, -h / 2 + t, t, Br); box(b, m, -w / 2, h / 2 - t, 0, w / 2, h / 2, t, Br);
  box(b, m, -0.003, -h / 2, t * 0.6, 0.003, h * 0.15, t * 1.4, Br);
};
/** a round rod from a to c */
export const rod = (b: Batch, m: THREE.Matrix4, a: THREE.Vector3, c: THREE.Vector3, r: number, mat: THREE.Material, sides = 8) => {
  const dir = c.clone().sub(a), L = dir.length();
  b.add(new THREE.CylinderGeometry(r, r, L, sides).translate(0, L / 2, 0), mat, mm(m, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()), V(1, 1, 1))));
};
/** a box: bevelled for props (every side ≤ 2.2 m), sharp for architecture (walls, floors, long trims) */
export const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  Math.max(x1 - x0, y1 - y0, z1 - z0) > 2.2 ? boxSharp(b, m, x0, y0, z0, x1, y1, z1, mat, tile || tileOf(mat))
    : b.add(bev(x1 - x0, y1 - y0, z1 - z0, tile || tileOf(mat)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat, m);
/** a sharp box (wall pieces that must meet their neighbours flush) */
export const boxSharp = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat, m);
/** a cable through points (cloth-covered 1890 wire) */
export const cable = (b: Batch, pts: THREE.Vector3[], r = 0.016, m?: THREE.Matrix4, mat: THREE.Material = EM.cable()) =>
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4), Math.max(16, pts.length * 14), r, 7), mat, m);

// ---------------- painted textures ----------------
/** clean varnished grain like the refs: long fine streaks with a gentle drift (the old wavy squiggles read as noise),
 *  a soft light band down the middle of each face so a part reads rounded */
const grain = (g: CanvasRenderingContext2D, r: () => number, W: number, H: number, n: number, dark: string, light: string) => {
  const band = g.createLinearGradient(0, 0, W, 0);
  band.addColorStop(0, "rgba(30,15,8,0.14)"); band.addColorStop(0.5, "rgba(255,225,180,0.12)"); band.addColorStop(1, "rgba(30,15,8,0.14)");
  g.fillStyle = band; g.fillRect(0, 0, W, H);
  for (let k = 0; k < n; k++) {
    const x = r() * W, a = r() < 0.6, ph = r() * 6, amp = 1 + r() * 2;
    g.strokeStyle = a ? dark : light; g.lineWidth = 0.7 + r() * 1.4; g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= H; y += H / 24) g.lineTo(x + Math.sin(y * 0.007 + ph) * amp, y);
    g.stroke();
  }
};
export const oakTex = () => ctex("edOakChair", 256, 512, (g, r) => { g.fillStyle = "#74492c"; g.fillRect(0, 0, 256, 512); grain(g, r, 256, 512, 70, "rgba(40,22,12,0.28)", "rgba(190,130,80,0.16)"); });
export const lightOakTex = () => ctex("edOakLight", 256, 512, (g, r) => { g.fillStyle = "#a8703f"; g.fillRect(0, 0, 256, 512); grain(g, r, 256, 512, 60, "rgba(70,38,18,0.25)", "rgba(240,190,120,0.18)"); });
export const walnutTex = () => ctex("edWalnut", 256, 512, (g, r) => { g.fillStyle = "#4e3324"; g.fillRect(0, 0, 256, 512); grain(g, r, 256, 512, 50, "rgba(25,14,10,0.3)", "rgba(150,100,70,0.14)"); });
const copperTex = () => ctex("edCopperWind", 64, 512, (g) => {
  g.fillStyle = "#b8653a"; g.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 6) { g.fillStyle = "rgba(70,28,12,0.6)"; g.fillRect(0, y, 64, 1.5); g.fillStyle = "rgba(255,206,150,0.4)"; g.fillRect(0, y + 2.5, 64, 1.2); }
});
const slateTex = () => ctex("edSlate", 512, 512, (g, r) => {
  g.fillStyle = "#3a4250"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,100,120" : "30,34,44"},0.18)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(190,200,215,0.08)"; g.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) { g.beginPath(); let x = r() * 512, y = 0; g.moveTo(x, y); while (y < 512) { x += (r() - 0.5) * 40; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); }
});
const dialTex = (label: string) => ctex("edDial" + label, 256, 256, (g) => {
  g.fillStyle = "#3a4250"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f2ead6"; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
  g.strokeStyle = "#2a2430"; g.lineWidth = 3;
  for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.8 + (k / 10) * Math.PI * 1.4, r0 = k % 5 ? 92 : 82; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); g.stroke(); }
  g.strokeStyle = "#a8283a"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 100, Math.PI * 1.85, Math.PI * 2.2); g.stroke();
  g.fillStyle = "#2a2430"; g.font = "bold 30px Georgia"; g.textAlign = "center"; g.fillText(label, 128, 190);
  g.strokeStyle = "#2a2430"; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(Math.PI * 1.35) * 96, 128 + Math.sin(Math.PI * 1.35) * 96); g.stroke();
  g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill();
});
/** the contract (script: "whoever walks out of that chair powers the whole country"); in-world text only */
export const contractTex = () => ctex("edContract3", 512, 704, (g, r) => {
  g.fillStyle = "#e4d9bc"; g.fillRect(0, 0, 512, 704);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(150,120,70,${r() * 0.08})`; g.fillRect(r() * 512, r() * 704, 2, 2); }
  const edge = g.createLinearGradient(0, 0, 0, 704); edge.addColorStop(0, "rgba(160,120,60,0.18)"); edge.addColorStop(0.1, "rgba(0,0,0,0)"); edge.addColorStop(0.9, "rgba(0,0,0,0)"); edge.addColorStop(1, "rgba(160,120,60,0.2)");
  g.fillStyle = edge; g.fillRect(0, 0, 512, 704);
  g.strokeStyle = "#2a2430"; g.lineWidth = 3; g.strokeRect(22, 22, 468, 660);
  g.fillStyle = "#2a2430"; g.textAlign = "center"; g.font = "bold 66px Georgia"; g.fillText("CONTRACT", 256, 108);
  g.font = "italic 26px Georgia"; g.fillText("Electric Power for the Nation", 256, 150);
  // take D: the VO's own words ("whoever walks out of that chair powers the whole country"), read in the insert
  g.font = "bold 34px Georgia"; g.fillText("WHOEVER WALKS OUT", 256, 232); g.fillText("OF THAT CHAIR", 256, 274); g.font = "bold 30px Georgia"; g.fillText("POWERS THE WHOLE COUNTRY", 256, 316);
  g.strokeStyle = "rgba(42,36,48,0.55)"; g.lineWidth = 2.2;
  for (let y = 370; y < 520; y += 22) { g.beginPath(); g.moveTo(60, y); for (let x = 60; x < 452; x += 10) g.lineTo(x, y + Math.sin(x * 0.3 + y) * 2.2); g.stroke(); }
  g.lineWidth = 2; for (const x0 of [60, 290]) { g.beginPath(); g.moveTo(x0, 620); g.lineTo(x0 + 160, 620); g.stroke(); }
  g.strokeStyle = "#2a3a6a"; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 612); for (let k = 0; k < 9; k++) g.quadraticCurveTo(80 + k * 15, 585 + (k % 2) * 30, 92 + k * 15, 610); g.stroke();
  g.fillStyle = "#a8283a"; g.beginPath(); g.arc(400, 560, 44, 0, TAU); g.fill();
  g.fillStyle = "#c8424e"; g.beginPath(); g.arc(394, 554, 30, 0, TAU); g.fill();
  g.fillStyle = "#a8283a"; g.beginPath(); g.moveTo(380, 596); g.lineTo(366, 650); g.lineTo(386, 640); g.lineTo(396, 600); g.fill();
});
/** the lever's quadrant plate (RingGeometry uv = planar over the outer radius): OFF / HALF / FULL at the handle angles */
const LEVER_RZ = { off: 2.2, half: 1.1, full: 0 };
const quadrantTex = () => ctex("edQuadrant3", 512, 512, (g) => {
  g.fillStyle = "#c99840"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2a2430"; g.font = "bold 40px Georgia"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const [t, rz] of [["FULL", LEVER_RZ.full], ["HALF", LEVER_RZ.half], ["OFF", LEVER_RZ.off]] as [string, number][]) {
    const a = Math.PI / 2 + rz, R = 0.82 * 256, al = a + (rz > 2 ? -0.26 : rz < 0.5 ? 0.42 : 0.26); // the label beside its mark (the handle covers the mark)
    g.save(); g.translate(256 + Math.cos(al) * R, 256 - Math.sin(al) * R); g.rotate(-(al - Math.PI / 2)); g.fillText(t, 0, 0); g.restore();
    g.strokeStyle = "#2a2430"; g.lineWidth = 7; g.beginPath(); g.moveTo(256 + Math.cos(a) * 0.66 * 256, 256 - Math.sin(a) * 0.66 * 256); g.lineTo(256 + Math.cos(a) * 0.98 * 256, 256 - Math.sin(a) * 0.98 * 256); g.stroke();
  }
  g.strokeStyle = "#a8283a"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 0.95 * 256, -(Math.PI / 2 + LEVER_RZ.half), -Math.PI / 2 + 0.05); g.stroke();
});
const caneTex = () => ctex("edCane", 256, 256, (g) => {
  g.fillStyle = "#d4b07a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(110,70,30,0.45)"; g.lineWidth = 2;
  for (let k = -256; k < 512; k += 12) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k, 256); g.lineTo(k + 256, 0); g.stroke(); }
  for (let k = 0; k < 256; k += 24) { g.beginPath(); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); }
});
const rubberTex = () => ctex("edRubber", 256, 256, (g) => { g.fillStyle = "#5c3430"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) { g.fillStyle = "rgba(30,14,14,0.45)"; g.fillRect(0, y, 256, 5); } });
const clockTex = () => ctex("edClock", 256, 256, (g) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a2430"; g.font = "bold 26px Georgia"; g.textAlign = "center"; g.textBaseline = "middle";
  const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  R.forEach((t, k) => { const a = (k / 12) * TAU - Math.PI / 2; g.fillText(t, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); });
  // 6:40 a.m.: the Kemmler execution began about 6:38 on 6 August 1890
  const hand = (a: number, L: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * L, 128 + Math.sin(a) * L); g.stroke(); };
  g.strokeStyle = "#2a2430"; hand(((6 + 40 / 60) / 12) * TAU - Math.PI / 2, 52, 7); hand((40 / 60) * TAU - Math.PI / 2, 80, 4);
});
/** brass ball paint: light crown, a highlight band, a warm mid, a dark underside (the refs' brass reads round) */
const brassBallTex = () => ctex("edBrassBall", 64, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#ffe9a8"); gr.addColorStop(0.18, "#ffd36a"); gr.addColorStop(0.3, "#fff2c4"); gr.addColorStop(0.38, "#e9b64e");
  gr.addColorStop(0.65, "#c88c30"); gr.addColorStop(1, "#7a4c1c");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
});
const enamelTex = () => ctex("edEnamel", 64, 64, (g) => { g.fillStyle = "#2f6b4f"; g.fillRect(0, 0, 64, 64); });

// ---------------- materials ----------------
export const EM = {
  oak: () => phLam("propDarkWoodChair", "darkWood", 1.0, Math.PI / 2, () => ({ map: oakTex() })),
  oakLight: () => phLam("propDarkWoodLight", "darkWoodLight", 1.0, Math.PI / 2, () => ({ map: lightOakTex() })),
  walnut: () => phLam("propDarkWoodBent", "cherry", 1.0, Math.PI / 2, () => ({ map: walnutTex() })),
  leather: () => phLam("propLeatherStrap2", "leather", 0.5, 0, () => ({ color: "#b8763e" })),
  copper: () => lam("propSteelCopper", () => ({ color: "#d07a44" })),
  winding: () => lam("propSteelCopperWind", () => ({ map: copperTex() })),
  slate: () => lam("edBoardMarble", () => ({ map: slateTex() })),
  porcelain: () => lam("sicWhitePorcelain", () => ({ color: "#f2eee4" })),
  ebonite: () => lam("propSteelEbonite", () => ({ color: "#2c2832" })),
  cable: () => lam("edCableCloth", () => ({ color: "#3a2e2c" })),
  sponge: () => lam("edSponge", () => ({ color: "#d9b25a" })),
  cane: () => lam("edCaneSeat", () => ({ map: caneTex() })),
  rubber: () => phLam("edRubberMat", "carpet", 1.2, 0, () => ({ map: rubberTex() })),
  baize: () => phLam("edBaize", "velvetGreen", 0.6, 0, () => ({ color: "#2f6a4a" })),
  paper: () => lam("edPaper", () => ({ map: contractTex() })),
  quadrant: () => lam("propBrassQuad", () => ({ map: quadrantTex() })),
  cast: () => phLam("propSteelRadiator", "rusty", 0.8, 0, () => ({ color: "#a9a49a" })),
  enamel: () => lam("edEnamelShade", () => ({ map: enamelTex(), side: THREE.DoubleSide })),
  glass: () => lam("edInkGlass", () => ({ color: "#2c3a6a" })),
  tin: () => lam("propSteelTin", () => ({ color: "#b6bcc4" })),
  felt: () => lam("edFeltBlack", () => ({ color: "#2e2a36" })),
  brassBall: () => lam("edBrassBall", () => ({ map: brassBallTex() })),
  cream: () => lam("sicWhiteTrim", () => ({ color: "#efe6d2" })),
};
/** always-lit glow (bulbs, flames): HDR colour so the bloom picks it up */
export const glowMat = (c: [number, number, number]) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), toneMapped: false });

// ---------------- the electric chair ----------------
/** the Kemmler chair (realrefs 6): tall ladder back leaning back, splayed front legs, cane seat, strapped arms, chest
 *  straps hanging from the back posts, the spine electrode, a junction box; local origin = the floor under the seat */
export const electricChair = (b: Batch, m: THREE.Matrix4) => {
  // v2 (user 2026-11-12 "super basic"): chunky bevelled oak, turned arm spindles, finials, brass carriage bolts at every
  // joint, real strap loops with buckles + hanging tails, a framed cane seat, a riveted spine electrode, a junction box
  // with a lid, label plate and knurled terminals. Same footprint, socket and cup height as v1.
  const W = EM.oak(), L = EM.leather(), Br = PM.brass(), hw = 0.31, SY = 0.5;
  const bz = (y: number) => -0.27 - 0.13 * (y / 1.66);
  const side = (s: number) => new THREE.Matrix4().makeRotationY(s * Math.PI / 2); // a face looking out along ±x
  for (const s of [-1, 1]) {
    beam(b, m, V(s * hw, 0, bz(0)), V(s * hw, 1.66, bz(1.66)), 0.078, W); // back posts
    b.add(lathe([[0.045, 0], [0.05, 0.02], [0.032, 0.045], [0.045, 0.075], [0.03, 0.1], [0, 0.115]], 14), W, mm(m, Tm(s * hw, 1.72, bz(1.72)))); // finial
    beam(b, m, V(s * (hw + 0.04), 0, 0.3), V(s * hw, SY - 0.03, 0.25), 0.072, W); // splayed front legs
    turnedPost(b, m, s * (hw + 0.01), 0.25, SY, 0.8, 0.026, W); // arm spindle
    box(b, m, s * hw - 0.058, 0.8, -0.38, s * hw + 0.058, 0.858, 0.32, W); // arm rest
    for (const z of [-0.06, 0.16]) { // wrist straps: a loop round the arm, a brass buckle on the outside, a tail hanging down
      box(b, m, s * hw - 0.068, 0.79, z - 0.04, s * hw + 0.068, 0.87, z + 0.04, L);
      buckle(b, mm(m, Tm(s * (hw + 0.069), 0.83, z), side(s)), 0.05, 0.058);
      beam(b, m, V(s * (hw + 0.072), 0.8, z + 0.02), V(s * (hw + 0.09), 0.62, z + 0.05), 0.045, L, 0.008);
      boltHead(b, m, V(s * (hw + 0.07), 0.66, z + 0.045), 0.006, side(s)); // the tail's keeper stud
    }
    box(b, m, s * hw - 0.03, 0.42, -0.3, s * hw + 0.03, 0.5, 0.27, W); // seat side rails
    beam(b, m, V(s * (hw + 0.035), 0.15, 0.28), V(s * hw, 0.15, bz(0.15)), 0.04, W); // side stretcher
    // carriage bolts at the joints
    for (const [y, z] of [[0.46, 0.25], [0.46, bz(0.46)], [0.83, bz(0.83)], [0.15, 0.26]] as [number, number][]) boltHead(b, m, V(s * (hw + 0.042), y, z), 0.013, side(s));
    // chest straps hanging down the outside of the back posts, buckled
    beam(b, m, V(s * (hw + 0.04), 1.1, bz(1.1) + 0.03), V(s * (hw + 0.055), 0.58, bz(0.58) + 0.07), 0.07, L, 0.01);
    buckle(b, mm(m, Tm(s * (hw + 0.062), 0.72, bz(0.72) + 0.06), side(s)), 0.07, 0.06, 0.009);
    for (const y of [0.64, 0.95, 1.06]) boltHead(b, m, V(s * (hw + 0.058), y, bz(y) + (y > 0.9 ? 0.035 : 0.065)), 0.006, side(s));
  }
  box(b, m, -hw, 0.42, 0.21, hw, 0.5, 0.29, W); // front rail
  box(b, m, -hw, 0.42, bz(0.46) - 0.025, hw, 0.5, bz(0.46) + 0.025, W);
  box(b, m, -hw + 0.03, 0.47, -0.27, hw - 0.03, 0.505, 0.22, EM.cane()); // cane seat
  for (const z of [-0.26, 0.21]) box(b, m, -hw + 0.03, 0.5, z - 0.012, hw - 0.03, 0.515, z + 0.012, W); // seat frame lips
  box(b, m, -hw, 0.13, 0.26, hw, 0.175, 0.31, W); // front stretcher
  for (const y of [0.72, 0.93, 1.14, 1.35, 1.56]) { // the ladder back, each slat bolted to the posts
    box(b, m, -hw, y, bz(y) - 0.02, hw, y + 0.105, bz(y) + 0.02, W);
    for (const s of [-1, 1]) boltHead(b, m, V(s * (hw - 0.07), y + 0.052, bz(y) + 0.02), 0.009);
  }
  box(b, m, -hw - 0.07, 1.63, bz(1.68) - 0.045, hw + 0.07, 1.73, bz(1.68) + 0.045, W); // top crossbar
  box(b, m, -hw - 0.09, 1.725, bz(1.72) - 0.055, hw + 0.09, 1.75, bz(1.72) + 0.055, W); // its cap
  box(b, m, -0.055, 1.72, bz(1.72) - 0.055, 0.055, 1.8, bz(1.72) + 0.055, W); // the head rig's mount block
  // the spine electrode on the back slats (sponge face toward the sitter): a brass dish with a rolled rim, rivets
  const ez = bz(0.68) + 0.03;
  box(b, m, -0.12, 0.58, ez - 0.005, 0.12, 0.8, ez + 0.012, Br); // brass plate
  box(b, m, -0.1, 0.6, ez + 0.012, 0.1, 0.78, ez + 0.045, EM.sponge()); // wet sponge pad
  box(b, m, -hw, 0.665, ez - 0.012, hw, 0.715, ez + 0.05, L); // the strap holding it across the slats
  for (const s of [-1, 1]) { boltHead(b, m, V(s * 0.105, 0.6, ez + 0.012), 0.006); boltHead(b, m, V(s * 0.105, 0.78, ez + 0.012), 0.006); boltHead(b, m, V(s * (hw - 0.03), 0.69, ez + 0.05), 0.008); }
  // the junction box on the left back post (the coil side): iron with a lid lip, a brass label, two knurled terminals
  const jx = -hw - 0.085, jz = bz(0.9);
  box(b, m, jx - 0.05, 0.82, jz - 0.065, jx + 0.05, 0.99, jz + 0.065, PM.iron());
  box(b, m, jx - 0.056, 0.985, jz - 0.071, jx + 0.056, 1.01, jz + 0.071, PM.iron());
  box(b, m, -hw - 0.137, 0.9, jz - 0.04, -hw - 0.133, 0.98, jz + 0.04, Br);
  for (const y of [0.87, 0.95]) b.add(lathe([[0, 0], [0.02, 0], [0.02, 0.012], [0.014, 0.016], [0.014, 0.03], [0.022, 0.032], [0.022, 0.044], [0, 0.046]], 12).rotateZ(Math.PI / 2), Br, mm(m, Tm(-hw - 0.135, y, jz)));
  for (const [y, z] of [[0.83, -0.05], [0.83, 0.05], [0.975, -0.05], [0.975, 0.05]] as [number, number][]) boltHead(b, m, V(-hw - 0.136, y, jz + z), 0.006, side(-1));
};
/** the junction box's socket in the chair's local space (set.ts runs the coil cable + plug to it) */
export const SOCKET: [number, number, number] = [-0.31 - 0.17, 0.91, -0.27 - 0.13 * (0.9 / 1.66)];
/** Tesla's plug: a fat ebonite body with a brass collar, pushed into the socket from the left (local -x) */
export const plugBody = (b: Batch, m: THREE.Matrix4) => {
  b.add(new THREE.CylinderGeometry(0.045, 0.05, 0.14, 14).rotateZ(Math.PI / 2).translate(-0.07, 0, 0), EM.ebonite(), m);
  b.add(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 14).rotateZ(Math.PI / 2).translate(-0.005, 0, 0), PM.brass(), m);
};
/** the separate leg rest with ankle straps (realrefs 6), in front of the chair */
export const legRest = (b: Batch, m: THREE.Matrix4) => {
  const W = EM.oak(), L = EM.leather();
  box(b, m, -0.19, 0.36, 0.0, 0.19, 0.42, 0.5, W);
  for (const [x, z] of [[-0.15, 0.04], [0.15, 0.04], [-0.15, 0.46], [0.15, 0.46]]) beam(b, m, V(x * 1.15, 0, z), V(x, 0.36, z), 0.05, W);
  box(b, m, -0.21, 0.335, -0.01, 0.21, 0.36, 0.51, W); // apron lip
  for (const x of [-0.11, 0.11]) { // ankle cuffs: a loop over the board, a buckle on top, a tail hanging off the side
    box(b, m, x - 0.045, 0.33, 0.29, x + 0.045, 0.44, 0.38, L);
    buckle(b, mm(m, Tm(x, 0.441, 0.335), new THREE.Matrix4().makeRotationX(-Math.PI / 2)), 0.05, 0.05, 0.007);
    beam(b, m, V(x + Math.sign(x) * 0.045, 0.43, 0.335), V(x + Math.sign(x) * 0.07, 0.3, 0.34), 0.04, L, 0.008);
  }
  for (const [x, z] of [[-0.15, 0.04], [0.15, 0.04], [-0.15, 0.46], [0.15, 0.46]]) boltHead(b, m, V(x, 0.36 + 0.001, z), 0.012, new THREE.Matrix4().makeRotationX(-Math.PI / 2));
};
/** the head rig (realrefs 6 detail A): a rod up from the back, an arm over the head, a threaded rod down to the bell cup
 *  with its sponge, the cable up to the ceiling. Built in the chair's local space into its own group (lift per frame). */
export const chairHeadRig = (b: Batch, ceilY: number) => {
  const m = new THREE.Matrix4(), W = EM.oak(), I = PM.iron(), zb = -0.4;
  rod(b, m, V(0, 1.78, zb), V(0, 2.28, zb), 0.02, I);
  box(b, m, -0.03, 2.22, zb - 0.03, 0.03, 2.28, 0.06, W); // the arm over the head
  beam(b, m, V(0, 1.95, zb), V(0, 2.22, -0.14), 0.035, W); // the brace (the ref's triangle)
  rod(b, m, V(0, 1.88, 0.03), V(0, 2.25, 0.03), 0.013, I); // threaded rod
  b.add(new THREE.TorusGeometry(0.04, 0.01, 6, 14).rotateX(Math.PI / 2), PM.brass(), mm(m, Tm(0, 2.08, 0.03)));
  b.add(lathe([[0.1, 0], [0.098, 0.02], [0.08, 0.06], [0.05, 0.09], [0.025, 0.11], [0.02, 0.13], [0.0, 0.13]]), PM.brass(), mm(m, Tm(0, 1.76, 0.03)));
  b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.025, 18), EM.sponge(), mm(m, Tm(0, 1.755, 0.03)));
  cable(b, [V(0, 1.9, 0.05), V(0.06, 2.1, 0.1), V(0.1, 2.5, 0.06), V(0.05, 3.2, -0.05), V(0, ceilY + 0.3, -0.1)], 0.015, m);
};
/** the chair's cup height above the floor at lift 0 (cast.ts seats the sitter under it) */
export const CUP_Y = 1.755;

// ---------------- Tesla's coil ----------------
/** Tesla's coil of 1891 (realrefs 13): a varnished plinth with brass terminals, a flat copper primary on ebonite posts,
 *  the tall copper-wound secondary in a four-post frame, a brass sphere on top, a spark gap at the front corner */
export const teslaCoil = (b: Batch, m: THREE.Matrix4) => {
  // v2 (user 2026-11-12 "super basic"): a moulded varnished plinth with brass corner straps + a nameplate, turned frame
  // columns, a flat copper spiral primary on ribbed ebonite posts with its leads, the secondary between rounded
  // ebonite caps with brass bands, a collared brass sphere, knurled binding posts, an adjustable spark gap.
  const W = EM.oakLight(), D = EM.oak(), Br = PM.brass(), Cu = EM.copper(), E = EM.ebonite();
  box(b, m, -0.4, 0, -0.4, 0.4, 0.07, 0.4, D); // foot
  box(b, m, -0.375, 0.07, -0.375, 0.375, 0.095, 0.375, D); // ogee step
  box(b, m, -0.34, 0.095, -0.34, 0.34, 0.305, 0.34, W); // body
  box(b, m, -0.36, 0.3, -0.36, 0.36, 0.32, 0.36, D); // top step
  box(b, m, -0.385, 0.32, -0.385, 0.385, 0.365, 0.385, D); // top slab
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { // brass corner straps on the body, two screws each
    for (const [fx, fz] of [[sx, 0], [0, sz]]) {
      const x = fx ? sx * 0.343 : sx * 0.3, z = fz ? sz * 0.343 : sz * 0.3, wx = fx ? 0.006 : 0.045, wz = fz ? 0.006 : 0.045;
      box(b, m, x - wx, 0.1, z - wz, x + wx, 0.3, z + wz, Br);
    }
  }
  box(b, m, -0.15, 0.15, 0.338, 0.15, 0.25, 0.348, Br); // nameplate
  for (const [x, y] of [[-0.13, 0.17], [0.13, 0.17], [-0.13, 0.23], [0.13, 0.23]]) boltHead(b, m, V(x, y, 0.348), 0.006);
  for (const y of [0.185, 0.2, 0.215]) box(b, m, -0.1, y - 0.002, 0.348, 0.1, y + 0.002, 0.35, lam("edEngrave", () => ({ color: "#6a4a22" })));
  // binding posts on the top slab (knurled nuts) with the leads to the primary
  const post = lathe([[0, 0], [0.032, 0], [0.032, 0.012], [0.02, 0.02], [0.02, 0.045], [0.03, 0.05], [0.03, 0.075], [0.022, 0.08], [0.012, 0.1], [0, 0.1]], 14);
  for (const [x, z] of [[-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) b.add(post, Br, mm(m, Tm(x, 0.365, z)));
  // the primary: a flat copper spiral on four ribbed ebonite posts
  const ins = lathe([[0, 0], [0.026, 0], [0.026, 0.015], [0.018, 0.022], [0.024, 0.032], [0.018, 0.042], [0.024, 0.052], [0.018, 0.062], [0.022, 0.085], [0, 0.09]], 12);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; b.add(ins, E, mm(m, Tm(Math.cos(a) * 0.27, 0.365, Math.sin(a) * 0.27))); }
  const spiral: THREE.Vector3[] = []; for (let k = 0; k <= 96; k++) { const t = k / 96, a = t * 3 * TAU, R = 0.2 + 0.1 * t; spiral.push(V(Math.cos(a) * R, 0.46, Math.sin(a) * R)); }
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 220, 0.013, 8), Cu, m);
  cable(b, [V(0.3, 0.46, 0), V(0.33, 0.44, -0.15), V(0.3, 0.4, -0.3), V(0.3, 0.455, -0.3)], 0.008, m, Cu);
  cable(b, [V(0.2, 0.46, 0), V(0.05, 0.42, 0.18), V(-0.25, 0.41, 0.3), V(-0.3, 0.455, 0.3)], 0.008, m, Cu);
  // the secondary between rounded ebonite caps, brass bands
  b.add(new THREE.CylinderGeometry(0.135, 0.135, 1.0, 32, 1, true), EM.winding(), mm(m, Tm(0, 0.4 + 0.5, 0)));
  const cap = lathe([[0, 0], [0.15, 0], [0.165, 0.012], [0.168, 0.03], [0.155, 0.045], [0.14, 0.05], [0, 0.05]], 30);
  b.add(cap, E, mm(m, Tm(0, 0.37, 0))); b.add(cap, E, mm(m, Tm(0, 1.4, 0)));
  for (const y of [0.43, 1.37]) b.add(new THREE.TorusGeometry(0.138, 0.008, 6, 36).rotateX(Math.PI / 2), Br, mm(m, Tm(0, y, 0)));
  // four turned columns and a moulded top frame
  for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) turnedPost(b, m, x, z, 0.365, 1.55, 0.02, D);
  for (const s of [-1, 1]) { box(b, m, -0.25, 1.55, s * 0.22 - 0.025, 0.25, 1.59, s * 0.22 + 0.025, D); box(b, m, s * 0.22 - 0.025, 1.55, -0.25, s * 0.22 + 0.025, 1.59, 0.25, D); }
  for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) b.add(new THREE.SphereGeometry(0.024, 12, 8), Br, mm(m, Tm(x, 1.6, z)));
  // the collared brass sphere
  rod(b, m, V(0, 1.45, 0), V(0, 1.66, 0), 0.022, Br, 12);
  b.add(lathe([[0, 0], [0.05, 0], [0.055, 0.015], [0.04, 0.03], [0.045, 0.045], [0, 0.05]], 18), Br, mm(m, Tm(0, 1.6, 0)));
  b.add(new THREE.SphereGeometry(0.18, 32, 22), EM.brassBall(), mm(m, Tm(0, 1.8, 0)));
  // the spark gap: ebonite pillars, brass arms with adjusting knobs, two brass balls
  for (const x of [0.06, 0.3]) {
    b.add(lathe([[0, 0], [0.028, 0], [0.028, 0.02], [0.018, 0.03], [0.018, 0.18], [0.024, 0.2], [0, 0.2]], 12), E, mm(m, Tm(x, 0.365, 0.3)));
    rod(b, m, V(x, 0.56, 0.3), V(x < 0.2 ? 0.14 : 0.22, 0.58, 0.3), 0.008, Br, 8);
    rod(b, m, V(x < 0.2 ? 0.0 : 0.36, 0.58, 0.3), V(x, 0.56, 0.3), 0.008, Br, 8);
    b.add(new THREE.SphereGeometry(0.018, 10, 8), E, mm(m, Tm(x < 0.2 ? 0.0 : 0.36, 0.58, 0.3)));
    b.add(new THREE.SphereGeometry(0.03, 14, 10), Br, mm(m, Tm(x < 0.2 ? 0.148 : 0.212, 0.58, 0.3)));
  }
};
/** the coil's top sphere centre (sparks, glow) */
export const COIL_TOP_Y = 1.8;

// ---------------- the switchboard and the lever ----------------
/** the "switch of death" board (realrefs 7, 9): an oak frame round a slate panel, two meters (VOLTS, AMPERES), three
 *  porcelain knife switches, fuses, the brass quadrant (OFF / HALF / FULL) behind the big lever hub. Local origin on the
 *  floor at the wall, front +z. The lever itself is leverHandle(), in its own group at LEVER_HUB. */
export const switchboard = (b: Batch, m: THREE.Matrix4) => {
  // v2 (user 2026-11-12 "super basic"): a panelled oak case with pilasters, a dentil cornice; the slate
  // panel screwed on; meters in turned brass cases with bezels; double-blade knife switches with jaw clips and turned
  // handles; a fuse rail with capped cartridges; cables leaving top and bottom; the riveted quadrant; a nameplate.
  const D = EM.oak(), Br = PM.brass(), Cu = EM.copper(), Po = EM.porcelain(), Eb = EM.ebonite();
  box(b, m, -0.82, 0.32, 0, 0.82, 2.58, 0.06, D); // backboard
  for (const s of [-1, 1]) { // pilasters with base + capital blocks
    box(b, m, s * 0.79 - 0.05, 0.32, 0.04, s * 0.79 + 0.05, 2.56, 0.1, D);
    box(b, m, s * 0.79 - 0.065, 0.3, 0.03, s * 0.79 + 0.065, 0.42, 0.115, D); box(b, m, s * 0.79 - 0.065, 2.46, 0.03, s * 0.79 + 0.065, 2.58, 0.115, D);
  }
  box(b, m, -0.88, 2.58, -0.02, 0.88, 2.64, 0.12, D); // cornice
  for (let k = 0; k < 22; k++) box(b, m, -0.84 + k * 0.08, 2.55, 0.1, -0.84 + k * 0.08 + 0.035, 2.58, 0.13, D); // dentils
  box(b, m, -0.92, 2.64, -0.03, 0.92, 2.69, 0.15, D); // crown
  box(b, m, -0.84, 0.28, -0.02, 0.84, 0.33, 0.12, D); // plinth rail
  box(b, m, -0.72, 0.42, 0.06, 0.72, 2.48, 0.09, EM.slate());
  for (const [x, y] of [[-0.68, 0.46], [0.68, 0.46], [-0.68, 2.44], [0.68, 2.44], [-0.68, 1.45], [0.68, 1.45]]) boltHead(b, m, V(x, y, 0.09), 0.012);
  box(b, m, -0.2, 2.47, 0.09, 0.2, 2.54, 0.1, Br); for (const x of [-0.18, 0.18]) boltHead(b, m, V(x, 2.505, 0.1), 0.005); // nameplate
  for (const [x, lab] of [[-0.38, "VOLTS"], [0.38, "AMPERES"]] as [number, string][]) { // meters in turned brass cases
    b.add(lathe([[0, 0], [0.16, 0], [0.165, 0.02], [0.158, 0.06], [0.165, 0.07], [0.15, 0.075], [0.135, 0.07], [0, 0.07]], 32).rotateX(Math.PI / 2), Br, mm(m, Tm(x, 2.14, 0.09)));
    b.add(new THREE.CircleGeometry(0.135, 32), lam("edDialFace" + lab, () => ({ map: dialTex(lab) })), mm(m, Tm(x, 2.14, 0.163)));
    b.add(new THREE.TorusGeometry(0.142, 0.012, 8, 36), Br, mm(m, Tm(x, 2.14, 0.167)));
    box(b, m, x - 0.04, 1.93, 0.09, x + 0.04, 1.99, 0.12, Br); // terminal block under the meter
  }
  for (const x of [-0.5, 0.5]) { // double-blade knife switches (none in the middle: the lever swings there)
    box(b, m, x - 0.1, 1.6, 0.09, x + 0.1, 1.88, 0.125, Po);
    for (const s of [-1, 1]) {
      const xb = x + s * 0.045;
      box(b, m, xb - 0.014, 1.63, 0.125, xb + 0.014, 1.67, 0.17, Cu); // hinge clip
      box(b, m, xb - 0.014, 1.81, 0.125, xb + 0.014, 1.86, 0.19, Cu); // jaw clip
      beam(b, m, V(xb, 1.65, 0.15), V(xb, 1.84, 0.17), 0.016, Cu, 0.006); // blade
      boltHead(b, m, V(xb, 1.62, 0.125), 0.008); boltHead(b, m, V(xb, 1.87, 0.125), 0.008);
    }
    rod(b, m, V(x - 0.06, 1.84, 0.18), V(x + 0.06, 1.84, 0.18), 0.008, Eb, 8); // crossbar
    b.add(lathe([[0, 0], [0.012, 0], [0.012, 0.02], [0.022, 0.035], [0.024, 0.06], [0.016, 0.085], [0, 0.09]], 12).rotateX(Math.PI / 2), Eb, mm(m, Tm(x, 1.84, 0.18))); // handle
  }
  box(b, m, -0.52, 0.6, 0.09, 0.52, 0.76, 0.12, Po); // fuse rail
  for (let k = 0; k < 5; k++) { // capped cartridge fuses in spring clips
    const x = -0.4 + k * 0.2;
    b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 12), lam("edFuseFibre", () => ({ color: "#d9cfb8" })), mm(m, Tm(x, 0.68, 0.145)));
    for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.022, 12), Cu, mm(m, Tm(x, 0.68 + s * 0.05, 0.145))); box(b, m, x - 0.018, 0.68 + s * 0.06 - 0.008, 0.12, x + 0.018, 0.68 + s * 0.06 + 0.008, 0.15, Cu); }
  }
  for (const x of [-0.4, 0, 0.4]) cable(b, [V(x, 0.6, 0.12), V(x, 0.45, 0.13), V(x * 0.9, 0.3, 0.14), V(x * 0.9, 0.02, 0.1)], 0.014, m); // leads down into the floor
  b.add(new THREE.RingGeometry(0.3, 0.48, 40, 1, Math.PI / 2 - 0.1, LEVER_RZ.off + 0.44), EM.quadrant(), mm(m, Tm(0, LEVER_HUB[1], 0.095)));
  for (let k = 0; k <= 8; k++) { const a = Math.PI / 2 - 0.07 + (k / 8) * (LEVER_RZ.off + 0.37); for (const R of [0.315, 0.465]) boltHead(b, m, V(Math.cos(a) * R, LEVER_HUB[1] + Math.sin(a) * R, 0.097), 0.006); } // rivets
  b.add(lathe([[0, 0], [0.12, 0], [0.125, 0.015], [0.11, 0.04], [0.09, 0.05], [0.09, 0.065], [0, 0.065]], 28).rotateX(Math.PI / 2), Br, mm(m, Tm(0, LEVER_HUB[1], 0.09))); // hub boss
};
/** the lever hub in the board's local space */
export const LEVER_HUB: [number, number, number] = [0, 1.2, 0.16];
/** the big lever, in its group's local space (origin at the hub, rotates about local z): an iron arm, a black grip,
 *  a knob; k = 0 OFF (down-left), 0.5 HALF, 1 FULL (straight up) */
export const leverHandle = (b: Batch) => {
  const m = new THREE.Matrix4();
  // v2: a tapered forged arm with a reinforcing rib, a brass ferrule, a turned ebonite grip, a hub nut with a washer
  b.add(new THREE.CylinderGeometry(0.016, 0.026, 0.72, 4, 1).rotateY(Math.PI / 4).scale(1.3, 1, 0.75).translate(0, 0.3, 0), PM.iron(), m);
  box(b, m, -0.006, -0.04, 0.012, 0.006, 0.5, 0.024, PM.iron());
  b.add(lathe([[0.03, 0], [0.034, 0.012], [0.03, 0.03], [0, 0.03]], 16), PM.brass(), mm(m, Tm(0, 0.64, 0)));
  b.add(lathe([[0, 0], [0.032, 0], [0.036, 0.03], [0.034, 0.08], [0.042, 0.14], [0.04, 0.2], [0.03, 0.235], [0.045, 0.27], [0.044, 0.3], [0, 0.32]], 18), EM.ebonite(), mm(m, Tm(0, 0.67, 0)));
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 6).rotateX(Math.PI / 2).translate(0, 0, 0.03), PM.brass(), m);
  b.add(new THREE.CylinderGeometry(0.065, 0.065, 0.008, 22).rotateX(Math.PI / 2).translate(0, 0, 0.012), PM.brass(), m);
};
export const leverAngle = (k: number) => LEVER_RZ.off * (1 - Math.min(1, Math.max(0, k)));

// ---------------- the banker's table, the contract, the candle, the bulb ----------------
/** a small oak table with turned legs and a green baize top; local origin = the floor centre, x along the table */
export const baizeTable = (b: Batch, m: THREE.Matrix4, L = 1.1, Dp = 0.66, H = 0.76) => {
  const W = EM.oak();
  box(b, m, -L / 2, H - 0.04, -Dp / 2, L / 2, H, Dp / 2, W);
  box(b, m, -L / 2 + 0.06, H, -Dp / 2 + 0.06, L / 2 - 0.06, H + 0.004, Dp / 2 - 0.06, EM.baize());
  box(b, m, -L / 2 - 0.012, H - 0.055, -Dp / 2 - 0.012, L / 2 + 0.012, H - 0.035, Dp / 2 + 0.012, W); // moulded edge
  box(b, m, -L / 2 + 0.04, H - 0.14, -Dp / 2 + 0.04, L / 2 - 0.04, H - 0.04, Dp / 2 - 0.04, W);
  box(b, m, -L / 2 + 0.1, H - 0.03, -Dp / 2 + 0.1, L / 2 - 0.1, H + 0.0055, Dp / 2 - 0.1, lam("edBaizeTooling", () => ({ color: "#d9b25a" }))); // gilt tooling line
  box(b, m, -L / 2 + 0.105, H - 0.03, -Dp / 2 + 0.105, L / 2 - 0.105, H + 0.006, Dp / 2 - 0.105, EM.baize());
  for (const s of [-1, 1]) { // a drawer front each side with a brass bail pull
    box(b, m, -0.25, H - 0.125, s * (Dp / 2 - 0.04) - 0.006, 0.25, H - 0.055, s * (Dp / 2 - 0.04) + 0.006, EM.oakLight());
    b.add(new THREE.TorusGeometry(0.03, 0.005, 6, 14, Math.PI).rotateZ(Math.PI), PM.brass(), mm(m, Tm(0, H - 0.08, s * (Dp / 2 - 0.03))));
    for (const x of [-0.03, 0.03]) boltHead(b, m, V(x, H - 0.08, s * (Dp / 2 - 0.034)), 0.007, new THREE.Matrix4().makeRotationY(s > 0 ? 0 : Math.PI));
  }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(lathe([[0.03, 0], [0.035, 0.04], [0.022, 0.1], [0.03, 0.3], [0.022, 0.45], [0.032, 0.52], [0.035, H - 0.14], [0, H - 0.14]], 12), W, mm(m, Tm(x * (L / 2 - 0.08), 0, z * (Dp / 2 - 0.08))));
};
/** an inkwell (blue glass, brass lid) with a quill */
export const inkwell = (b: Batch, m: THREE.Matrix4) => {
  box(b, m, -0.1, 0, -0.07, 0.1, 0.012, 0.07, PM.brass()); // the tray
  box(b, m, -0.08, 0.012, -0.03, 0.06, 0.02, 0.0, lam("edPenGroove", () => ({ color: "#8a6420" })));
  box(b, m, 0.0, 0.012, -0.045, 0.09, 0.07, 0.045, EM.glass());
  b.add(lathe([[0, 0], [0.032, 0], [0.034, 0.01], [0.02, 0.022], [0.008, 0.03], [0.01, 0.038], [0, 0.04]], 14), PM.brass(), mm(m, Tm(0.045, 0.07, 0)));
  rod(b, m, V(-0.08, 0.025, -0.015), V(0.05, 0.028, -0.02), 0.004, lam("edPenBlack", () => ({ color: "#2c2832" })), 8); // a dip pen
  const q = new THREE.Matrix4().compose(V(0.07, 0.1, 0.01), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.45)), V(1, 1, 1));
  rod(b, mm(m, q), V(0, -0.1, 0), V(0, 0.16, 0), 0.0035, lam("edQuill", () => ({ color: "#f4f0e6" })), 6);
  b.add(new THREE.SphereGeometry(1, 14, 10).scale(0.022, 0.1, 0.004).translate(0.012, 0.07, 0), lam("edQuillVane", () => ({ color: "#f8f4ea", side: THREE.DoubleSide })), mm(m, q));
};
/** the contract sheet, in its own group's local space (lying flat, text up toward +z of the table) */
export const contractSheet = (b: Batch, w = 0.36) => b.add(new THREE.PlaneGeometry(w, w * 1.375).rotateX(-Math.PI / 2), EM.paper(), Tm(0, 0.003, 0));
/** a brass candlestick (engine kit3d) + its always-lit flame + a small warm light; returns the flame tip */
export const candle = (b: Batch, root: THREE.Object3D, x: number, y: number, z: number, h = 0.3) => {
  candlestick(b, at(x, y, z), h);
  const fy = y + h + 0.3, f = new THREE.Group();
  const outer = new THREE.Mesh(lathe([[0, 0], [0.016, 0.015], [0.018, 0.035], [0.01, 0.06], [0, 0.085]], 10), glowMat([3.6, 2.0, 0.7]));
  const inner = new THREE.Mesh(lathe([[0, 0], [0.008, 0.012], [0.008, 0.025], [0, 0.04]], 8), glowMat([4.5, 4.0, 3.2]));
  f.add(outer, inner); f.position.set(x, fy, z); f.name = "candleFlame"; root.add(f);
  const l = new THREE.PointLight(new THREE.Color(1, 0.62, 0.3), 0.6, 2.4); l.position.set(x, fy + 0.06, z); root.add(l);
  return f;
};
/** an 1890 incandescent bulb (pear glass, loop filament, brass screw base) as its own group; glow 0..1 per frame */
export const bulb3D = (s = 1.6) => {
  // user 2026-11-12: lit = the OUTER LAYER of the glass shines (a fresnel rim glow, the glass stays clear) and the filament
  // is visible inside, burning red. Unlit = a readable tinted shell that writes depth (so it takes the ink outline).
  const g = new THREE.Group(), fil = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.22, 0.16, 0.12), toneMapped: false });
  const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.74, 0.86, 0.98), transparent: true, opacity: 0.5, depthWrite: true, toneMapped: false });
  const rimMat = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uCol: { value: new THREE.Color(1.0, 0.72, 0.36) } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform float uK; uniform vec3 uCol; varying vec3 vN; varying vec3 vV; void main(){ float r = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4); gl_FragColor = vec4(uCol * r * uK * 3.2, r * uK); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const bulbGeo = lathe([[0.0, 0.03], [0.016, 0.035], [0.035, 0.06], [0.048, 0.1], [0.044, 0.14], [0.028, 0.165], [0.012, 0.18], [0.0, 0.185]], 40);
  const gl = new THREE.Mesh(bulbGeo, glass); gl.renderOrder = 3;
  const base = new THREE.Mesh(lathe([[0.0, 0], [0.012, 0.0], [0.016, 0.006], [0.016, 0.012], [0.019, 0.015], [0.016, 0.019], [0.019, 0.022], [0.016, 0.026], [0.019, 0.03], [0.017, 0.036], [0, 0.036]], 16), PM.brass());
  // the carbon horseshoe filament between the two lead wires (Edison's 1880s loop), thick enough to read when it burns
  const loop = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.012, 0.08, 0), V(-0.016, 0.108, 0), V(-0.011, 0.13, 0), V(0, 0.137, 0), V(0.011, 0.13, 0), V(0.016, 0.108, 0), V(0.012, 0.08, 0)]), 40, 0.003, 6), fil);
  const rims: THREE.Mesh[] = [];
  const addRim = (m: THREE.Mesh) => { const r = new THREE.Mesh(m.geometry, rimMat); r.position.copy(m.position); r.quaternion.copy(m.quaternion); r.scale.copy(m.scale); r.renderOrder = 4; r.layers.set(NOINK); m.parent!.add(r); rims.push(r); };
  if (ASSETS.bulb) { // the user's bulb model (CC-BY White_sniper): its glass takes our glass + rim, the base keeps its own map
    const mdl = ASSETS.bulb.clone(true), glassMeshes: THREE.Mesh[] = [];
    mdl.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (/glass/i.test(m.name) || /glass/i.test((m.material as THREE.Material).name))) { m.material = glass; m.renderOrder = 3; glassMeshes.push(m); } }); // by mesh name: assets.tsx already swapped the material
    glassMeshes.forEach(addRim);
    g.add(mdl, loop);
  } else { g.add(gl, base, loop); addRim(gl); }
  g.scale.setScalar(s); g.name = "bulb3D";
  // a small red-hot glow round the filament only (NOINK)
  const haloTex = ctex("edBulbHalo", 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: new THREE.Color(2.0, 0.5, 0.1), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  halo.scale.setScalar(0.1); halo.position.y = 0.112; halo.layers.set(NOINK); g.add(halo);
  const set = (k: number) => {
    fil.color.setRGB(0.22 + 2.3 * k, 0.16 + 0.24 * k, 0.12 - 0.08 * k); // dark carbon -> burning red (R > 1 blooms; too hot and the tone map washes it pink-white)
    glass.color.setRGB(0.74 + 0.22 * k, 0.86 + 0.04 * k, 0.98 - 0.12 * k); glass.opacity = 0.5 - 0.24 * k; // stays clear, a touch warm
    rimMat.uniforms.uK.value = k; // the outer layer shines
    halo.material.opacity = 1.0 * k;
  };
  set(0);
  return { g, set };
};

// ---------------- room dressing ----------------
/** a bentwood chair (witnesses, the audience): cane seat, splayed legs, a ring stretcher, a hooped back */
export const bentChair = (b: Batch, m: THREE.Matrix4) => {
  const W = EM.walnut();
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 22).translate(0, 0.46, 0), EM.cane(), m);
  b.add(new THREE.TorusGeometry(0.2, 0.018, 6, 26).rotateX(Math.PI / 2).translate(0, 0.46, 0), W, m);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + TAU / 8; rod(b, m, V(Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26), V(Math.cos(a) * 0.17, 0.45, Math.sin(a) * 0.17), 0.016, W); }
  b.add(new THREE.TorusGeometry(0.2, 0.01, 5, 24).rotateX(Math.PI / 2).translate(0, 0.2, 0), W, m);
  for (const s of [-1, 1]) rod(b, m, V(s * 0.15, 0.46, -0.13), V(s * 0.16, 0.74, -0.2), 0.016, W);
  b.add(new THREE.TorusGeometry(0.17, 0.016, 6, 24, Math.PI).translate(0, 0.74, -0.2), W, m);
  b.add(new THREE.TorusGeometry(0.1, 0.012, 6, 18, Math.PI).translate(0, 0.62, -0.17), W, m);
};
/** a cast-iron column radiator (1890 steam heat) */
export const radiator = (b: Batch, m: THREE.Matrix4, n = 10) => {
  const C = EM.cast(), w = n * 0.07;
  for (let k = 0; k < n; k++) { const x = -w / 2 + 0.035 + k * 0.07; box(b, m, x - 0.028, 0.12, -0.08, x + 0.028, 0.8, 0.08, C); }
  box(b, m, -w / 2, 0.74, -0.06, w / 2, 0.8, 0.06, C); box(b, m, -w / 2, 0.1, -0.06, w / 2, 0.16, 0.06, C);
  for (const s of [-1, 1]) box(b, m, s * (w / 2 - 0.03) - 0.025, 0, -0.07, s * (w / 2 - 0.03) + 0.025, 0.12, 0.07, C);
};
/** a pendant lamp: rod from the ceiling, green enamel shade, a glowing bulb, a warm point light. Its own group pivoting at
 *  the ceiling (take D r6: it swings on the slam / the zap and its light surges + flickers) */
export type Pendant = { g: THREE.Group; light: THREE.PointLight; glow: THREE.Mesh; I0: number };
export const pendant = (root: THREE.Object3D, x: number, y: number, z: number, ceilY: number, I = 1.2, R = 9): Pendant => {
  const p = new THREE.Group(); p.name = "edPendant"; p.position.set(x, ceilY, z); root.add(p);
  const b = new Batch(), dy = y - ceilY;
  rod(b, new THREE.Matrix4(), V(0, dy + 0.2, 0), V(0, 0, 0), 0.012, PM.iron());
  b.add(new THREE.CylinderGeometry(0.06, 0.3, 0.2, 24, 1, true).translate(0, 0.1, 0), EM.enamel(), at(0, dy, 0));
  b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.06, 14).translate(0, 0.21, 0), PM.brass(), at(0, dy, 0));
  b.build(p);
  const g = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), glowMat([3.2, 2.5, 1.5])); g.position.set(0, dy + 0.04, 0); p.add(g);
  const l = new THREE.PointLight(new THREE.Color(1, 0.78, 0.52), I, R, 1.4); l.position.set(0, dy - 0.05, 0); p.add(l);
  return { g: p, light: l, glow: g, I0: I };
};
/** a wall sconce: brass bracket + frosted globe (lit) */
export const sconce = (b: Batch, root: THREE.Object3D, m: THREE.Matrix4, I = 0.5) => {
  box(b, m, -0.05, -0.08, 0, 0.05, 0.08, 0.03, PM.brass());
  rod(b, m, V(0, 0, 0.02), V(0, 0.06, 0.2), 0.012, PM.brass());
  b.add(new THREE.CylinderGeometry(0.045, 0.03, 0.04, 12).translate(0, 0.07, 0.2), PM.brass(), m);
  const p = V(0, 0.15, 0.2).applyMatrix4(m), g = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), glowMat([2.2, 1.8, 1.25]));
  g.position.copy(p); root.add(g);
  const l = new THREE.PointLight(new THREE.Color(1, 0.8, 0.56), I, 5, 1.6); l.position.copy(p); root.add(l);
};
/** a round wall clock (oak case) showing 6:40 */
export const wallClock = (b: Batch, m: THREE.Matrix4) => {
  b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 32).rotateX(Math.PI / 2).translate(0, 0, 0.035), EM.oak(), m);
  b.add(new THREE.TorusGeometry(0.21, 0.014, 6, 32).translate(0, 0, 0.075), PM.brass(), m);
  b.add(new THREE.CircleGeometry(0.2, 32).translate(0, 0, 0.074), lam("edClockFace", () => ({ map: clockTex() })), m);
};
/** a coat rack with a bowler hat and a top hat */
export const coatRack = (b: Batch, m: THREE.Matrix4) => {
  const W = EM.walnut();
  rod(b, m, V(0, 0, 0), V(0, 1.85, 0), 0.025, W);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; rod(b, m, V(0, 0.05, 0), V(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3), 0.02, W); rod(b, m, V(0, 1.7, 0), V(Math.cos(a + 0.5) * 0.2, 1.82, Math.sin(a + 0.5) * 0.2), 0.012, W); }
  b.add(new THREE.SphereGeometry(0.12, 16, 10, 0, TAU, 0, Math.PI / 2).translate(0.12, 1.84, 0.1), EM.felt(), m);
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 18).translate(0.12, 1.84, 0.1), EM.felt(), m);
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 16).translate(-0.12, 1.93, -0.08), EM.felt(), m);
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 18).translate(-0.12, 1.83, -0.08), EM.felt(), m);
};
/** the salt-water pail the attendants wetted the sponges in, a sponge on the rim */
export const pail = (b: Batch, m: THREE.Matrix4) => {
  b.add(new THREE.CylinderGeometry(0.15, 0.12, 0.28, 18, 1, true).translate(0, 0.14, 0), lam("propSteelTinDS", () => ({ color: "#b6bcc4", side: THREE.DoubleSide })), m);
  b.add(new THREE.CircleGeometry(0.12, 18).rotateX(-Math.PI / 2).translate(0, 0.01, 0), EM.tin(), m);
  b.add(new THREE.CircleGeometry(0.14, 18).rotateX(-Math.PI / 2).translate(0, 0.2, 0), lam("edWater", () => ({ color: "#5f86a8" })), m);
  b.add(new THREE.TorusGeometry(0.15, 0.007, 5, 20, Math.PI).translate(0, 0.28, 0), PM.iron(), m);
  b.add(new THREE.SphereGeometry(0.07, 10, 8).scale(1.2, 0.6, 1).translate(0.12, 0.29, 0), EM.sponge(), m);
};
/** a brass spittoon */
export const spittoon = (b: Batch, m: THREE.Matrix4) => b.add(lathe([[0, 0], [0.12, 0], [0.15, 0.06], [0.14, 0.12], [0.07, 0.17], [0.12, 0.2], [0.11, 0.21], [0.05, 0.16], [0, 0.16]], 20), PM.brass(), m);
/** a doctor's leather bag */
export const doctorBag = (b: Batch, m: THREE.Matrix4) => {
  const Lb = phLam("propLeatherBag", "fabricLeather", 0.4, 0, () => ({ color: "#3a2a22" }));
  box(b, m, -0.2, 0, -0.1, 0.2, 0.2, 0.1, Lb);
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0.2, 0), Lb, m);
  b.add(new THREE.TorusGeometry(0.07, 0.01, 5, 14, Math.PI).translate(0, 0.3, 0), PM.brass(), m);
};
/** a tin cup */
export const tinCup = (b: Batch, m: THREE.Matrix4) => { b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 12).translate(0, 0.05, 0), EM.tin(), m); b.add(new THREE.TorusGeometry(0.03, 0.006, 5, 10, Math.PI).rotateZ(-Math.PI / 2).translate(0.045, 0.05, 0), EM.tin(), m); };

// ---------------- doors and windows ----------------
/** a four-panel door slab in its own group's local space: hinge at x 0, the slab along +x, front +z */
export const doorSlab = (b: Batch, w = 1.0, h = 2.2) => {
  const m = new THREE.Matrix4(), D = phLam("propDarkWoodDoor", "gate", 1.4, 0, () => ({ map: walnutTex() })), P = phLam("propDarkWoodPanel", "cherry", 0.8, Math.PI / 2, () => ({ map: oakTex() }));
  box(b, m, 0, 0, -0.025, w, h, 0.025, D);
  for (const [y0, y1] of [[0.18, 0.95], [1.12, 2.02]]) for (const [x0, x1] of [[0.12, 0.45], [0.55, 0.88]]) for (const s of [-1, 1]) box(b, m, x0 * w, y0, s * 0.025, x1 * w, y1, s * 0.04, P);
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.035, 12, 8), PM.brass(), mm(m, Tm(w - 0.09, 1.0, s * 0.07)));
  for (const s of [-1, 1]) box(b, m, w - 0.12, 0.92, s * 0.03, w - 0.06, 1.1, s * 0.035, PM.brass());
};
/** a sash window frame + muntins + sill + iron bars, in the wall's plane (local x across, y up, the room on +z);
 *  origin at the bottom centre of the opening */
export const barredWindow = (b: Batch, m: THREE.Matrix4, w: number, h: number, depth: number) => {
  const F = EM.cream(), I = PM.iron(), t = 0.07;
  box(b, m, -w / 2, 0, -0.04, -w / 2 + t, h, 0.04, F); box(b, m, w / 2 - t, 0, -0.04, w / 2, h, 0.04, F);
  box(b, m, -w / 2, 0, -0.04, w / 2, t, 0.04, F); box(b, m, -w / 2, h - t, -0.04, w / 2, h, 0.04, F);
  box(b, m, -w / 2, h / 2 - 0.035, -0.04, w / 2, h / 2 + 0.035, 0.05, F); // meeting rail
  for (const x of [-w / 6, w / 6]) box(b, m, x - 0.018, 0, -0.025, x + 0.018, h, 0.025, F);
  for (const y of [h / 4, (3 * h) / 4]) box(b, m, -w / 2, y - 0.018, -0.025, w / 2, y + 0.018, 0.025, F);
  box(b, m, -w / 2 - 0.08, -0.05, -0.02, w / 2 + 0.08, 0.0, depth / 2 + 0.12, F); // sill
  for (let k = 0; k < 6; k++) { const x = -w / 2 + ((k + 0.5) / 6) * w; rod(b, m, V(x, 0, -depth / 2 + 0.06), V(x, h, -depth / 2 + 0.06), 0.018, I); }
  for (const y of [0.25, h - 0.25]) box(b, m, -w / 2, y - 0.03, -depth / 2 + 0.035, w / 2, y + 0.03, -depth / 2 + 0.085, I);
};

// ---------------- the lecture stage ----------------
/** a dynamo on its bed (1880s Edison "long-legged Mary-Ann" type, cut down): two tall field magnets, the armature drum,
 *  a pulley; for the lecture table and the stage apron */
export const dynamo = (b: Batch, m: THREE.Matrix4, s = 1) => {
  const S = mm(m, new THREE.Matrix4().makeScale(s, s, s)), I = PM.iron(), Cu = EM.copper();
  box(b, S, -0.3, 0, -0.18, 0.3, 0.06, 0.18, I);
  for (const x of [-0.12, 0.12]) { b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.5, 18), EM.winding(), mm(S, Tm(x, 0.42, 0))); box(b, S, x - 0.09, 0.66, -0.09, x + 0.09, 0.72, 0.09, I); }
  box(b, S, -0.22, 0.72, -0.1, 0.22, 0.78, 0.1, I);
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 20).rotateZ(Math.PI / 2), Cu, mm(S, Tm(0, 0.13, 0)));
  b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 18).rotateZ(Math.PI / 2), PM.brass(), mm(S, Tm(0.28, 0.13, 0)));
};
/** a Leyden jar: glass with tin foil to two-thirds, a brass knob on a rod */
export const leydenJar = (b: Batch, m: THREE.Matrix4) => {
  // v2: a lipped glass jar, the foil coat to two-thirds (dull, so it stops reading as a white block), a wooden stopper,
  // the brass rod + ball, a chain hanging inside to the foil
  b.add(lathe([[0, 0], [0.068, 0], [0.072, 0.01], [0.072, 0.24], [0.06, 0.255], [0.062, 0.27], [0.05, 0.27], [0, 0.27]], 22), lam("edJarGlass2", () => ({ color: "#86aab4" })), m);
  b.add(lathe([[0.0, 0.004], [0.075, 0.004], [0.075, 0.17], [0, 0.17]], 22), lam("propSteelFoil", () => ({ color: "#8a929e" })), m);
  b.add(lathe([[0, 0], [0.052, 0], [0.055, 0.02], [0.048, 0.035], [0, 0.035]], 16), EM.oak(), mm(m, Tm(0, 0.262, 0)));
  rod(b, m, V(0, 0.2, 0), V(0, 0.42, 0), 0.006, PM.brass(), 8);
  b.add(new THREE.SphereGeometry(0.026, 14, 10), EM.brassBall(), mm(m, Tm(0, 0.435, 0)));
  for (let k = 0; k < 4; k++) b.add(new THREE.TorusGeometry(0.008, 0.002, 4, 8).rotateY(k % 2 ? Math.PI / 2 : 0), PM.brass(), mm(m, Tm(0, 0.19 - k * 0.014, 0)));
};
/** a lamp stand with a tall glowing tube (Tesla's wireless lamps at the 1892 lecture) */
export const tubeStand = (b: Batch, root: THREE.Object3D, m: THREE.Matrix4) => {
  b.add(lathe([[0.12, 0], [0.1, 0.04], [0.025, 0.08], [0.02, 1.0], [0, 1.0]], 14), EM.oak(), m);
  const g = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 12), glowMat([1.6, 1.2, 3.4]));
  g.position.copy(V(0, 1.3, 0).applyMatrix4(m)); root.add(g);
};
/** a framed picture on a wall (origin = the wall point at the picture centre, front +z): gilt moulding round a dark
 *  inner lip and painted art. kinds: landscape, ship, portrait (a plain bust silhouette, no face), diagram (an
 *  engraved apparatus plate). */
type PicKind = "landscape" | "ship" | "portrait" | "diagram";
const picTex = (k: PicKind) => ctex("edPic_" + k, 384, 512, (g, r) => {
  const W = 384, H = 512;
  if (k === "diagram") {
    g.fillStyle = "#efe6cf"; g.fillRect(0, 0, W, H); g.strokeStyle = "#3a2e2a"; g.lineWidth = 3; g.strokeRect(18, 18, W - 36, H - 36);
    g.lineWidth = 2.5; g.strokeRect(110, 150, 160, 220); for (let y = 160; y < 365; y += 9) { g.beginPath(); g.moveTo(110, y); g.lineTo(270, y + 4); g.stroke(); }
    g.beginPath(); g.arc(190, 120, 34, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(60, 400); g.lineTo(320, 400); g.moveTo(80, 400); g.lineTo(80, 440); g.moveTo(300, 400); g.lineTo(300, 440); g.stroke();
    g.fillStyle = "#3a2e2a"; g.font = "bold 22px Georgia"; g.textAlign = "center"; g.fillText("FIG. 1", W / 2, 478);
  } else if (k === "portrait") {
    const gr = g.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H * 0.45, 300); gr.addColorStop(0, "#6a5a48"); gr.addColorStop(1, "#2e2622");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "#1e1a1c"; g.beginPath(); g.ellipse(W / 2, H * 0.4, 62, 78, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(60, H); g.quadraticCurveTo(70, H * 0.6, W / 2, H * 0.58); g.quadraticCurveTo(W - 70, H * 0.6, W - 60, H); g.fill();
    g.fillStyle = "#e8dcc4"; g.beginPath(); g.moveTo(W / 2 - 26, H * 0.6); g.lineTo(W / 2, H * 0.72); g.lineTo(W / 2 + 26, H * 0.6); g.fill(); // collar
  } else {
    const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, "#7fa4c8"); sky.addColorStop(1, "#e8d2a8");
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (let q = 0; q < 5; q++) { g.fillStyle = "rgba(255,250,240,0.55)"; g.beginPath(); g.ellipse(r() * W, 60 + r() * 120, 50 + r() * 50, 14 + r() * 10, 0, 0, TAU); g.fill(); }
    if (k === "ship") {
      g.fillStyle = "#3e6a86"; g.fillRect(0, H * 0.62, W, H); g.strokeStyle = "rgba(240,245,250,0.6)"; g.lineWidth = 2;
      for (let y = H * 0.66; y < H; y += 18) { g.beginPath(); g.moveTo(r() * 60, y); g.lineTo(W - r() * 60, y + 3); g.stroke(); }
      g.fillStyle = "#3a2a24"; g.beginPath(); g.moveTo(90, H * 0.62); g.lineTo(300, H * 0.62); g.lineTo(276, H * 0.68); g.lineTo(110, H * 0.68); g.fill();
      g.fillStyle = "#f2ead8"; for (const [x0, top] of [[150, 170], [210, 140], [255, 190]]) { g.beginPath(); g.moveTo(x0, top); g.lineTo(x0 + 40, H * 0.6); g.lineTo(x0 - 30, H * 0.6); g.fill(); }
    } else {
      g.fillStyle = "#7f9a6a"; g.beginPath(); g.moveTo(0, H * 0.55); g.quadraticCurveTo(W * 0.4, H * 0.42, W, H * 0.56); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.fillStyle = "#5e7a50"; g.beginPath(); g.moveTo(0, H * 0.7); g.quadraticCurveTo(W * 0.6, H * 0.58, W, H * 0.72); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.fillStyle = "#6f9ac0"; g.beginPath(); g.moveTo(W * 0.2, H); g.quadraticCurveTo(W * 0.5, H * 0.72, W * 0.62, H * 0.6); g.lineTo(W * 0.7, H * 0.6); g.quadraticCurveTo(W * 0.6, H * 0.8, W * 0.55, H); g.fill();
      for (let q = 0; q < 6; q++) { g.fillStyle = "#3e5a3a"; g.beginPath(); g.ellipse(30 + r() * (W - 60), H * 0.6 + r() * 60, 18 + r() * 14, 28 + r() * 18, 0, 0, TAU); g.fill(); }
    }
  }
});
export const framedPicture = (b: Batch, m: THREE.Matrix4, w: number, h: number, k: PicKind) => {
  const G = lam("propBrassGilt", () => ({ color: "#d4a640" })), f = 0.09, d = 0.06;
  box(b, m, -w / 2 - f, h / 2, 0, w / 2 + f, h / 2 + f, d, G); box(b, m, -w / 2 - f, -h / 2 - f, 0, w / 2 + f, -h / 2, d, G);
  box(b, m, -w / 2 - f, -h / 2, 0, -w / 2, h / 2, d, G); box(b, m, w / 2, -h / 2, 0, w / 2 + f, h / 2, d, G);
  const lip = lam("edFrameLip", () => ({ color: "#3a2a22" }));
  box(b, m, -w / 2, h / 2 - 0.025, 0, w / 2, h / 2, 0.035, lip); box(b, m, -w / 2, -h / 2, 0, w / 2, -h / 2 + 0.025, 0.035, lip);
  box(b, m, -w / 2, -h / 2, 0, -w / 2 + 0.025, h / 2, 0.035, lip); box(b, m, w / 2 - 0.025, -h / 2, 0, w / 2, h / 2, 0.035, lip);
  b.add(new THREE.PlaneGeometry(w - 0.04, h - 0.04), lam("edPicArt_" + k, () => ({ map: picTex(k) })), mm(m, Tm(0, 0, 0.02)));
  for (const s of [-1, 1]) rod(b, m, V(s * w * 0.3, h / 2 + f, 0.01), V(0, h / 2 + f + 0.28, 0.0), 0.004, PM.brass(), 4); // hanging wire
};
/** a rng helper for the set (re-exported so set.ts needs no second paint import) */
export const R = rng;
