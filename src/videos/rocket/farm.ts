// SET 5 — the cabbage farm outside London (script line 10: "he falls face first into a cabbage farm outside London, right
// next to the crater from his last rocket"). Refs (realrefs/SOURCES.md "Crater + field", "Kent farm"): Kent/Essex market
// gardens, savoy cabbages in ridged rows, a V-2 crater ~13 m across in soft ground, hedgerows with oaks, a five-bar gate onto
// a rutted lane, telegraph poles, an oast house (two round kilns, conical tile roofs, white cowls) joined to a white
// weatherboard barn, a brick + tile-hung farmhouse, a thatched hay rick, a Fordson tractor, a scarecrow, the North Downs
// behind, barrage balloons far off toward London.
// Local metres: the field's middle at the origin, the lane along the south (+z) side, London to the north (-z).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rng, cloudHD } from "../../engine/paint";
import { refTree, groundCover, leafMap } from "../../engine/trees3d";
import { cart } from "../../engine/dress";
import { pbr, paintM, flat, std, put, box, rod, lump, inst, at, brickTex, canvas, ctx2tex, MAT, telePole, wheel, cloudCards, tx } from "./wkit";
import { crater } from "./props3d";
import { NOINK } from "../../engine/ink";

export const CRATER_AT: [number, number] = [4, -2];
const FIELD = { x0: -60, x1: 60, z0: -45, z1: 34 }, ROW = 0.75, STEP = 0.55;
export type FarmRefs = { clouds: THREE.Mesh[]; vane: THREE.Object3D[] };

const leafCan = (c: string, rib: string, seed: number) => ctx2tex(canvas(256, 256, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.strokeStyle = rib; g.lineCap = "round";
  for (let k = 0; k < 5; k++) { const x = 14 + k * 54; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 4, 0); g.stroke(); g.lineWidth = 2; for (let y = 236; y > 0; y -= 22) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 2, y); g.quadraticCurveTo(x + s * 10, y - 6, x + s * 18, y - 16); g.stroke(); } }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(20,40,20,0.15)"; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 3, 0, 7); g.fill(); } }, seed));
/** an instancing cabbage (~900 tris): crinkled head + 7 cupped outer leaves (props3d's hero cabbage is for close-ups) */
const cabGeo = (lo: boolean) => {
  const parts: { g: THREE.BufferGeometry; m: "head" | "leaf" }[] = [], r = rng(lo ? 5 : 6);
  const h = lo ? new THREE.IcosahedronGeometry(0.11, 1) : new THREE.SphereGeometry(0.1, 16, 12), p = h.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.06 * Math.sin(x * 70) * Math.cos(z * 60); p.setXYZ(i, x * n, y * n * 0.9 + 0.1, z * n); }
  h.computeVertexNormals(); parts.push({ g: h, m: "head" });
  for (let k = 0; k < (lo ? 4 : 7); k++) { const a = (k / (lo ? 4 : 7)) * 6.283 + r() * 0.5, L = 0.22, Wd = 0.25, lf = new THREE.PlaneGeometry(1, 1, lo ? 2 : 6, lo ? 2 : 6), q = lf.attributes.position;
    for (let i = 0; i < q.count; i++) { const u = q.getX(i) + 0.5, v = q.getY(i) + 0.5, w = Math.sqrt(Math.max(0, 1 - ((v - 0.6) / 0.6) ** 2)); const x = (u - 0.5) * Wd * w, y = v * L; q.setXYZ(i, x, y, 1.6 * x * x / Wd + 0.25 * y * y / L); }
    lf.computeVertexNormals(); lf.applyMatrix4(new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationX(-0.7 - 0.4 * r())).multiply(new THREE.Matrix4().makeTranslation(0, 0.02, 0.05))); lf.translate(0, 0.03, 0); parts.push({ g: lf, m: "leaf" }); }
  const merge = (m: "head" | "leaf") => { const list = parts.filter((q) => q.m === m).map((q) => q.g.toNonIndexed()); const pos: number[] = [], nor: number[] = [], uv: number[] = [];
    for (const q of list) { pos.push(...(q.attributes.position.array as Float32Array)); nor.push(...(q.attributes.normal.array as Float32Array)); uv.push(...(q.attributes.uv.array as Float32Array)); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g; };
  return { head: merge("head"), leaf: merge("leaf") };
};
/** a white weatherboard wall texture (feather-edged boards, shadow lines, paint wear) */
const boardTex = () => ctx2tex(canvas(512, 512, (g, r) => { g.fillStyle = "#ece8e0"; g.fillRect(0, 0, 512, 512); g.globalAlpha = 0.3; g.globalCompositeOperation = "multiply"; g.drawImage(document.createElement("canvas"), 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  for (let y = 0; y < 512; y += 32) { const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, "rgba(40,36,40,0.35)"); gr.addColorStop(0.18, "rgba(40,36,40,0)"); gr.addColorStop(1, "rgba(255,255,255,0.1)"); g.fillStyle = gr; g.fillRect(0, y, 512, 32); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(120,100,80,${0.08 + r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 4 + r() * 40, 1 + r() * 3); } }, 7));

export const buildFarm = (R: THREE.Group): FarmRefs => {
  const b = new Batch(), r = rng(1945);
  // ---- ground: meadow grass everywhere, the ploughed field (ridged furrows) on top, the lane along the south hedge
  const meadow = lam("rkMeadow", () => ({ color: "#86a858", map: (() => { const t = tx("aerial_mud_1_diff", 1 / 3); return t; })() }));
  { const g = new THREE.PlaneGeometry(3000, 3000, 120, 120).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.max(0, Math.hypot(x, z) - 140); p.setY(i, -0.02 + d * d * 0.00006 * (1 + Math.sin(x * 0.006) * Math.cos(z * 0.005))); } put(b, g, meadow); }
  const soil = pbr("rkFurrow", "farm_furrows", 5.25, "#d8c0a8", 1.4);
  put(b, new THREE.PlaneGeometry(FIELD.x1 - FIELD.x0, FIELD.z1 - FIELD.z0).rotateX(-Math.PI / 2).translate((FIELD.x0 + FIELD.x1) / 2, 0.06, (FIELD.z0 + FIELD.z1) / 2), soil);
  const lane = pbr("rkLane", "gravel_road", 3, "#cbbfb0");
  put(b, new THREE.PlaneGeometry(260, 4.2).rotateX(-Math.PI / 2).translate(0, 0.12, FIELD.z1 + 4.6), lane);
  put(b, new THREE.PlaneGeometry(260, 0.9).rotateX(-Math.PI / 2).translate(0, 0.18, FIELD.z1 + 4.6), flat("rkLaneGrass", "#7a9a52"));
  for (const [x, w] of [[-14, 2.2], [9, 1.6], [31, 2.8]]) put(b, new THREE.CircleGeometry(1, 20).scale(w, 1, 0.6).rotateX(-Math.PI / 2).translate(x, 0.19, FIELD.z1 + 3.9), std("rkPuddle", { color: "#6a7a8a", metalness: 0.6, roughness: 0.08 }), undefined, true);
  // ---- the crater (props3d, approved on the sheets) + thrown soil across the rows
  { const c = crater("camo"); c.position.set(CRATER_AT[0], 0.06, CRATER_AT[1]); c.name = "rkCrater"; R.add(c);
    const spray = std("rkSpray", { color: "#8a6a52", roughness: 1, map: tx("ph_raked_dirt_diff", 1) }); for (let i = 0; i < 160; i++) { const a = r() * 6.283, d = 9 + r() ** 2 * 14, s = 0.06 + r() * 0.16; put(b, lump(500 + i, s, s * 0.6, s, 0), spray, at(CRATER_AT[0] + Math.cos(a) * d, 0.06, CRATER_AT[1] + Math.sin(a) * d, r() * 6)); } }
  // ---- the cabbages: rows on the furrow ridges; detailed + inked near the crater, light + un-inked further off
  { const near = cabGeo(false), far = cabGeo(true), head = lam("rkCabHead", () => ({ map: leafCan("#9cc46a", "#e2efb8", 3), color: "#ffffff" })), leaf = lam("rkCabLeaf", () => ({ map: leafCan("#55805a", "#bcd4a4", 4), color: "#ffffff", side: THREE.DoubleSide }));
    const nm: THREE.Matrix4[] = [], fm: THREE.Matrix4[] = [];
    for (let z = FIELD.z0 + ROW / 2; z < FIELD.z1 - 0.3; z += ROW) for (let x = FIELD.x0 + 0.5; x < FIELD.x1 - 0.5; x += STEP) { const xx = x + (r() - 0.5) * 0.1, d = Math.hypot(xx - CRATER_AT[0], z - CRATER_AT[1]); if (d < 9.2 + 1.2 * Math.sin(Math.atan2(z - CRATER_AT[1], xx - CRATER_AT[0]) * 5)) continue;
      if (r() < 0.04) continue; const s = 0.85 + r() * 0.4, m = at(xx, 0.13, z, r() * 6.283, (r() - 0.5) * 0.15, (r() - 0.5) * 0.15, s); (d < 22 ? nm : fm).push(m); }
    inst(R, near.head, head, nm, "rkCabNear"); inst(R, near.leaf, leaf, nm, "rkCabNear");
    for (const g of [far.head, far.leaf]) { const im = inst(R, g, g === far.head ? head : leaf, fm, "rkCabFar", false); im.layers.set(NOINK); } }
  // ---- hedgerows round the field with oaks, a five-bar gate onto the lane, telegraph poles along it
  const hedge = (x0: number, z0: number, x1: number, z1: number, gap?: [number, number]) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.3);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (gap && t * L > gap[0] && t * L < gap[1]) continue; const s = 1.0 + r() * 0.5;
      put(b, lump(700 + k + Math.floor(x0 * 3 + z0), s * 1.1, s * 1.15, s * 0.9, 1, 0.38), lam("rkHedge" + (k % 3), () => ({ map: leafMap(k % 3), color: "#c8dcb0" })), at(x, 0, z, r() * 6)); }
    for (let k = 0; k < L / 26; k++) { const t = (k + 0.3 + r() * 0.4) / (L / 26), x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (gap && t * L > gap[0] - 4 && t * L < gap[1] + 4) continue; refTree(b, "oak", x, 0, z, 11 + r() * 6, 77 + k + Math.floor(x0 + z0)); } };
  const hz = FIELD.z1 + 1.6; hedge(FIELD.x0 - 2, hz, FIELD.x1 + 2, hz, [70, 76]); hedge(FIELD.x0 - 2, FIELD.z0 - 2, FIELD.x1 + 2, FIELD.z0 - 2); hedge(FIELD.x0 - 2, FIELD.z0 - 2, FIELD.x0 - 2, hz); hedge(FIELD.x1 + 2, FIELD.z0 - 2, FIELD.x1 + 2, hz);
  { const g = pbr("rkGateWood", "weathered_planks", 1.2, "#ece4d8"), gx = FIELD.x0 - 2 + 70.4, gz = hz; // the five-bar gate, swung half open on its hanging post
    box(b, MAT.darkWood(), gx - 0.12, 0, gz - 0.12, gx + 0.12, 1.5, gz + 0.12); box(b, MAT.darkWood(), gx + 5.3 - 0.12, 0, gz - 0.12, gx + 5.3 + 0.12, 1.5, gz + 0.12);
    const M = at(gx + 0.15, 0, gz, -0.7); for (let k = 0; k < 5; k++) put(b, new THREE.BoxGeometry(3.6, 0.09, 0.05).translate(1.8, 0.25 + k * 0.27, 0), g, M);
    for (const x of [0.05, 3.55]) put(b, new THREE.BoxGeometry(0.1, 1.3, 0.07).translate(x, 0.75, 0), g, M); put(b, new THREE.BoxGeometry(4.0, 0.09, 0.05).rotateZ(0.33).translate(1.8, 0.78, 0.04), g, M); }
  for (let x = -110; x < 120; x += 38) telePole(b, x, FIELD.z1 + 8.4, 7.5, 0);
  for (let x = -110; x + 38 < 120; x += 38) for (const u of [-0.7, -0.35, 0.35, 0.7]) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x + u, 7.22, FIELD.z1 + 8.4), new THREE.Vector3(x + 19 + u, 6.7, FIELD.z1 + 8.4), new THREE.Vector3(x + 38 + u, 7.22, FIELD.z1 + 8.4)]), 16, 0.012, 4), MAT.black()); R.add(m); }
  // ---- the oast house: two round red-brick kilns, conical tiled roofs, white wooden cowls with vanes, a weatherboard barn
  const vane: THREE.Object3D[] = [];
  { const ox = -48, oz = FIELD.z0 - 22, br = paintM("rkKentBrick", brickTex("red").t, 2, "#f0d8cc", brickTex("red").n, 1.2), tile = pbr("rkKentTile", "roof_tiles", 2, "#f0c8b0"), board = paintM("rkBoard", boardTex(), 2.4, "#ffffff");
    for (const dx of [0, 8.4]) { const x = ox + dx; put(b, new THREE.CylinderGeometry(3.3, 3.5, 6.2, 28).translate(x, 3.1, oz), br); put(b, new THREE.TorusGeometry(3.32, 0.12, 6, 28).rotateX(Math.PI / 2).translate(x, 6.2, oz), flat("rkKentTrim", "#e8e2d6"));
      put(b, new THREE.ConeGeometry(3.6, 7.2, 28, 1, true).translate(x, 6.2 + 3.6, oz), tile);
      const cowl = new THREE.Group(); cowl.position.set(x, 13.3, oz); const wm = std("rkCowl", { color: "#f2f0ea", roughness: 0.7 });
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 1.6, 14), wm); c1.position.y = 0.6; cowl.add(c1); const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 8, 0, 6.29, 0, 1.6), wm); c2.position.y = 1.3; cowl.add(c2);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 0.9), wm); hood.position.set(0, 0.8, 0.5); cowl.add(hood); const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 1.6), wm); fin.position.set(0, 1.5, -1.1); cowl.add(fin);
      cowl.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); R.add(cowl); vane.push(cowl);
      cowl.userData.local = [x, 13.3, oz]; }
    box(b, br, ox - 4, 0, oz + 3, ox + 12.4, 0.8, oz + 10); box(b, board, ox - 4, 0.8, oz + 3, ox + 12.4, 6.0, oz + 10);
    for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(17, 0.18, 4.4).translate(0, 0, -2.2).rotateX(s > 0 ? 0.9 : Math.PI - 0.9).translate(ox + 4.2, 6.0, oz + 6.5 + s * 3.6), tile);
    for (const dx of [-1.6, 3.2, 8.4]) { box(b, flat("rkBarnDoor", "#3a4a3e"), ox + dx, 0.8, oz + 10.0, ox + dx + 1.6, 3.4, oz + 10.06); box(b, MAT.wood(), ox + dx - 0.08, 3.4, oz + 10.0, ox + dx + 1.68, 3.5, oz + 10.1); }
    box(b, MAT.darkWood(), ox + 5, 3.6, oz + 10.0, ox + 6.2, 4.8, oz + 10.06); }
  // ---- the farmhouse: red brick below, tile-hung upstairs, a steep tiled roof, sash windows, two chimneys, a porch
  { const fx = 46, fz = FIELD.z0 - 30, br = paintM("rkKentBrick", brickTex("red").t, 2, "#f0d8cc", brickTex("red").n, 1.2), hang = pbr("rkTileHung", "roof_tiles", 1.2, "#f2c0a6"), tile = pbr("rkKentTile", "roof_tiles", 2, "#f0c8b0"), white = flat("rkSash", "#f2f0ea"), glass = std("rkWinGlass", { color: "#4a5a6a", metalness: 0.55, roughness: 0.12 });
    box(b, br, fx - 7, 0, fz - 4.5, fx + 7, 3.0, fz + 4.5); box(b, hang, fx - 7.05, 3.0, fz - 4.55, fx + 7.05, 5.8, fz + 4.55);
    for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(15, 0.2, 6.6).translate(0, 0, -3.3).rotateX(s > 0 ? 1.0 : Math.PI - 1.0).translate(fx, 5.8, fz + s * 5.0), tile);
    for (const [dx, y] of [[-4.5, 0.9], [4.5, 0.9], [-4.5, 3.6], [0, 3.6], [4.5, 3.6]]) { box(b, glass, fx + dx - 0.6, y, fz + 4.5, fx + dx + 0.6, y + 1.5, fz + 4.52); box(b, white, fx + dx - 0.68, y - 0.08, fz + 4.52, fx + dx + 0.68, y, fz + 4.62); box(b, white, fx + dx - 0.04, y, fz + 4.52, fx + dx + 0.04, y + 1.5, fz + 4.56); box(b, white, fx + dx - 0.6, y + 0.72, fz + 4.52, fx + dx + 0.6, y + 0.78, fz + 4.56); }
    box(b, pbr("rkFrontDoor", "ph_old_planks_02", 0.8, "#4a6a8a"), fx - 0.55, 0, fz + 4.5, fx + 0.55, 2.1, fz + 4.55); put(b, new THREE.BoxGeometry(2.0, 0.12, 1.4).rotateX(0.35).translate(fx, 2.5, fz + 5.1), tile);
    for (const dx of [-6.2, 6.2]) { box(b, br, fx + dx - 0.6, 0, fz - 0.6, fx + dx + 0.6, 10.2, fz + 0.6); for (const k of [-0.25, 0.25]) put(b, new THREE.CylinderGeometry(0.12, 0.16, 0.6, 10).translate(fx + dx + k, 10.5, fz), flat("rkPot", "#b8643e")); } }
  // ---- the hay rick (thatched), the horse cart by the barn, the Fordson tractor at the gate, a scarecrow in the rows
  { const straw = paintM("rkStraw", ctx2tex(canvas(256, 256, (g, rr) => { g.fillStyle = "#c8a85a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.strokeStyle = rr() < 0.5 ? "#e0c478" : "#8a7034"; g.lineWidth = 1.5; const x = rr() * 256, y = rr() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 6, y + 18 + rr() * 14); g.stroke(); } }, 8)), 1.2, "#ffffff");
    put(b, new THREE.CylinderGeometry(3.4, 3.2, 3.6, 24).translate(-30, 1.8, FIELD.z0 - 12), straw); put(b, new THREE.ConeGeometry(3.9, 3.0, 24).translate(-30, 5.1, FIELD.z0 - 12), straw); }
  cart(b, -36, 0, FIELD.z0 - 18, 0.8);
  { const T = new THREE.Group(); T.position.set(8, 0.12, FIELD.z1 + 4.0); T.rotation.y = 1.4; R.add(T); const green = std("rkFordson", { color: "#4e6a46", roughness: 0.55, metalness: 0.35, map: tx("rust_diff", 0.6) }), m = (g: THREE.BufferGeometry, mt: THREE.Material, p: [number, number, number]) => { const o = new THREE.Mesh(g, mt); o.position.set(...p); o.castShadow = o.receiveShadow = true; T.add(o); };
    m(new THREE.BoxGeometry(0.7, 0.7, 2.0), green, [0, 1.0, 0.3]); m(new THREE.BoxGeometry(0.62, 0.6, 0.9), green, [0, 1.3, 1.0]); m(new THREE.BoxGeometry(0.6, 0.5, 0.06), MAT.black(), [0, 1.2, 1.46]);
    m(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), MAT.black(), [0.2, 1.9, 0.9]); m(new THREE.TorusGeometry(0.2, 0.025, 6, 16), MAT.black(), [0, 1.75, -0.2]); m(new THREE.BoxGeometry(0.4, 0.06, 0.35), std("rkSeatT", { color: "#3a3a3a", metalness: 0.6, roughness: 0.4 }), [0, 1.5, -0.75]);
    for (const s of [-1, 1]) { wheel(T, s * 0.72, 0.62, -0.55, 0.62, 0.3, 0, "#b84a2a"); wheel(T, s * 0.52, 0.38, 1.15, 0.38, 0.14, 0, "#b84a2a"); } }
  { const sw = MAT.darkWood(), sx = -14, sz = 6; rod(b, sw, [sx, 0, sz], [sx, 2.2, sz], 0.05, 6); rod(b, sw, [sx - 0.9, 1.7, sz], [sx + 0.9, 1.7, sz], 0.04, 6);
    put(b, new THREE.CylinderGeometry(0.42, 0.55, 1.0, 10, 1, true).translate(sx, 1.4, sz), lam("rkCoat", () => ({ color: "#5a4a3a", side: THREE.DoubleSide, map: tx("wool_diff", 0.5) }))); put(b, new THREE.SphereGeometry(0.2, 12, 10).translate(sx, 2.15, sz), flat("rkSackHead", "#c8b088"));
    put(b, new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16).translate(sx, 2.3, sz), flat("rkHat", "#3a3030")); put(b, new THREE.CylinderGeometry(0.16, 0.18, 0.22, 14).translate(sx, 2.42, sz), flat("rkHat", "#3a3030")); }
  groundCover(b, 1400, 33, -90, 90, -90, 70, () => 0, (x, z) => !(x > FIELD.x0 - 1 && x < FIELD.x1 + 1 && z > FIELD.z0 - 1 && z < FIELD.z1 + 1) && !(z > FIELD.z1 + 2.2 && z < FIELD.z1 + 7), 0.2);
  // ---- beyond: the Downs (smooth ridges with a field patchwork), a ragstone church tower, more hedges + trees, balloons
  const patch = lam("rkPatch", () => ({ map: ctx2tex(canvas(1024, 1024, (g, rr) => { const c = ["#9ec07a", "#c4cc84", "#aec88a", "#dcc898", "#8ab470", "#d0c088"]; for (let i = 0; i < 70; i++) { g.fillStyle = c[Math.floor(rr() * c.length)]; const x = rr() * 1024, y = rr() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x + (rr() - 0.3) * 260, y + (rr() - 0.3) * 200); g.closePath(); g.fill(); g.strokeStyle = "#3e5a34"; g.lineWidth = 5; g.stroke(); } }, 9)) }));
  for (const [x, z, sx, sz, h] of [[-320, -980, 1300, 300, 22], [480, -1020, 1100, 320, 28], [0, 1050, 1600, 300, 18]] as [number, number, number, number, number][]) { const g = new THREE.SphereGeometry(1, 48, 16, 0, 6.29, 0, Math.PI / 2).scale(sx / 2, h, sz / 2).translate(x, -2, z); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 2); b.add(g, patch); }
  { const rag = pbr("rkRagstone", "rock_face", 1.5, "#c8bca8"), x = -150, z = -330; box(b, rag, x - 3.5, 0, z - 3.5, x + 3.5, 18, z + 3.5); for (const [dx, dz] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) put(b, new THREE.ConeGeometry(0.5, 2.2, 4).translate(x + dx, 19.1, z + dz), rag); put(b, new THREE.ConeGeometry(2.4, 6, 4).rotateY(Math.PI / 4).translate(x, 21, z), pbr("rkChurchLead", "ph_metal_plate", 2, "#9aa0a8")); box(b, rag, x - 4, 0, z + 3.5, x + 4, 9, z + 26); }
  for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 900, z = (r() - 0.5) * 900; if (Math.hypot(x, z) < 130) continue; refTree(b, r() < 0.5 ? "oak" : "round", x, 0, z, 10 + r() * 8, 400 + i); }
  { const skin = std("rkBalloon", { color: "#c8ccd0", metalness: 0.25, roughness: 0.4 }); for (const [x, y, z] of [[-120, 170, -520], [140, 210, -640], [10, 190, -760]] as [number, number, number][]) { const o = new THREE.Mesh(new THREE.LatheGeometry([[0, -9.5], [2.2, -8.6], [4.2, -6], [5, -2], [5, 1.5], [4.2, 5], [2.4, 8], [0, 9.6]].map(([a, c]) => new THREE.Vector2(a, c)), 20).rotateX(Math.PI / 2), skin); o.position.set(x, y, z); o.rotation.y = 0.7; R.add(o);
    for (let k = 0; k < 3; k++) { const fn = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8).scale(1, 2.8, 3.4), skin); const a = (k / 3) * 6.283 + Math.PI / 2; fn.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, -7.5); fn.rotation.z = a - Math.PI / 2; o.add(fn); } } }
  // S10 (PLAN_v2): London on the northern horizon ("just outside London"): a hazy blue-grey skyline ~900 m off: terraces of
  // roofs, the Palace with the Elizabeth Tower, St Paul's dome, church spires (aerial perspective: low contrast, cool)
  { const haze = (k: string, c: string) => lam("rkSky" + k, () => ({ color: c })), wall = haze("Wall", "#9aa6b8"), roof = haze("Roof", "#8692a8"), tower = haze("Tower", "#a6aec0"), dark = haze("Dark", "#7a8498");
    for (let i = 0; i < 260; i++) { const x = -520 + r() * 1040, z = -860 - r() * 220, w = 14 + r() * 26, h = 10 + r() * 22; box(b, wall, x - w / 2, 0, z - 8, x + w / 2, h, z + 8); put(b, new THREE.ConeGeometry(w * 0.6, 5 + r() * 4, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.5).translate(x, h + 2.5, z), roof); }
    { const X = 110, Z = -880; box(b, tower, X - 60, 0, Z - 10, X + 20, 26, Z + 10); box(b, tower, X - 6, 0, Z - 6, X + 6, 70, Z + 6); box(b, tower, X - 6.8, 58, Z - 6.8, X + 6.8, 72, Z + 6.8);
      put(b, new THREE.CircleGeometry(4.4, 24).translate(X, 65, Z + 6.85), lam("rkSkyDial", () => ({ color: "#e8e4d4" }))); put(b, new THREE.ConeGeometry(5.5, 22, 4).rotateY(Math.PI / 4).translate(X, 83, Z), dark); }
    { const X = -170, Z = -960; box(b, tower, X - 40, 0, Z - 30, X + 40, 34, Z + 30); put(b, new THREE.CylinderGeometry(20, 20, 18, 24).translate(X, 43, Z), tower); put(b, new THREE.SphereGeometry(19, 24, 12, 0, 6.29, 0, Math.PI / 2).scale(1, 1.25, 1).translate(X, 52, Z), dark); put(b, new THREE.CylinderGeometry(2.6, 3, 10, 10).translate(X, 80, Z), tower); }
    for (const [x, z, h] of [[-330, -900, 60], [-40, -930, 52], [300, -910, 58], [420, -960, 48]] as [number, number, number][]) { box(b, tower, x - 4, 0, z - 4, x + 4, h, z + 4); put(b, new THREE.ConeGeometry(4, 22, 4).rotateY(Math.PI / 4).translate(x, h + 11, z), dark); } }
  const clouds = cloudCards(R, 0, 0, 12, 700, 260, (k) => cloudHD(k), 41);
  b.build(R);
  return { clouds, vane };
};
export const poseFarm = (F: FarmRefs, f: number, cam: THREE.Camera) => {
  for (const c of F.clouds) c.lookAt(cam.position.x, c.position.y, cam.position.z);
  F.vane.forEach((v, i) => { v.rotation.y = 0.6 + 0.15 * Math.sin(f / 30 * 0.3 + i); });
};
