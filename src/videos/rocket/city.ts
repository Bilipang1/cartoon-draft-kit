// SET 2 — a German city under the bombers (script line 2: "British and American bombers are flattening his cities day and
// night"). An old-town street of 1944 (refs: realrefs/SOURCES.md "German city"): gabled stucco + half-timbered houses on a
// cobbled street with tram rails and overhead wires, shop fronts with painted German signs, an advertising pillar with
// real wartime posters ("Pst! Feind hort mit!", "Rader mussen rollen fur den Sieg"), LSR air-raid-cellar arrows, burnt-out
// shells with empty windows, rubble spilling into the street, a burnt tram, a brick Gothic church with a broken spire,
// fires in windows + on roofs, smoke columns, searchlights + Lancasters by night, a B-17 box with contrails by day.
// Local metres: the street runs along z (x = 0 its middle), +z toward the lens end. Moving parts posed in poseCity.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng, cobbleHD } from "../../engine/paint";
import { pbr, paintM, flat, std, glow, put, box, rod, lump, inst, at, brickTex, stuccoTex, canvas, ctx2tex, sm, MAT, tx, sandbagWall, signTex } from "./wkit";

type House = { side: -1 | 1; z0: number; w: number; floors: number; style: "stucco" | "timber" | "brick"; col: string; state: "ok" | "fire" | "shell"; gable: boolean; shop?: string };
const FLOOR = 3.3, STREET = 6, WALK = 2.6, FRONT = STREET + WALK; // street half-width, sidewalk, building line
export const CITY_LEN: [number, number] = [-150, 34];

const fireRoomM = () => sm("rkFireRoom", () => new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(2.2), map: ctx2tex(canvas(256, 256, (g) => {
  const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "#ffe080"); gr.addColorStop(0.35, "#ff8a2a"); gr.addColorStop(0.8, "#b8361a"); gr.addColorStop(1, "#3a1410"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(40,16,12,0.7)"; for (let i = 0; i < 6; i++) g.fillRect(i * 46 + 10, 0, 14, 90 + (i % 3) * 30); })) }));
const darkRoomM = () => flat("rkDarkRoom", "#241e26");
const sootM = () => sm("rkSoot", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: ctx2tex(canvas(128, 256, (g) => {
  const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "rgba(18,14,14,0.85)"); gr.addColorStop(1, "rgba(18,14,14,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(10, 256); g.quadraticCurveTo(0, 90, 64, 0); g.quadraticCurveTo(128, 90, 118, 256); g.fill(); })) }));
/** a flame clump: 5 twisted cones, self-lit, additive; its own group so poseCity can flicker it */
const flameGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= (() => { const parts: THREE.BufferGeometry[] = []; for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28, c = new THREE.ConeGeometry(0.32 - k * 0.03, 1.6 + (k % 3) * 0.5, 7, 3, true).translate(Math.cos(a) * 0.28, 0.8, Math.sin(a) * 0.28);
  const p = c.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 3 + k) * 0.12 * y); } parts.push(c.toNonIndexed()); }
  const m = new THREE.BufferGeometry(); const pos: number[] = []; for (const q of parts) pos.push(...(q.attributes.position.array as Float32Array)); m.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); return m; })(); })();
export type Flicker = { o: THREE.Object3D; s: number; ph: number };
export type Smoke = { m: THREE.Mesh; base: THREE.Vector3; ph: number; rise: number; size: number };
/** S2 (PLAN_v2): every street house is its own group so a bomb can fold it down; the far city is instanced perimeter blocks
 *  (walls + gable roofs, per-instance colours) whose matrices collapse the same way */
export type CityHouse = { g: THREE.Group; rub: THREE.Object3D; side: -1 | 1; z: number; w: number; h: number };
export type FarCity = { walls: THREE.InstancedMesh; roofs: THREE.InstancedMesh; base: THREE.Matrix4[]; rbase: THREE.Matrix4[]; at: [number, number][]; h: number[] };
export type CityRefs = { houses: CityHouse[]; far: FarCity | null; flames: Flicker[]; smokes: Smoke[]; lights: { L: THREE.PointLight; I: number; ph: number }[]; beams: { o: THREE.Object3D; ph: number; yaw: number; tilt: number }[]; night: THREE.Object3D[]; day: THREE.Object3D[]; lancs: THREE.Object3D[]; b17: THREE.Object3D[] };

const smokeTex = () => ctx2tex(canvas(256, 256, (g, r) => { for (let i = 0; i < 14; i++) { const x = 60 + r() * 136, y = 60 + r() * 136, rr = 40 + r() * 50, gr = g.createRadialGradient(x, y, 4, x, y, rr);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }, 9));

/** one house: front wall with real window holes (piers + spandrels), recessed glass or a burning room behind, mouldings,
 *  sills, a cornice per floor, a shop front at the street, a tiled roof (eaves or a gable to the street), half-timber on
 *  the upper floors, chimneys; a shell keeps only a jagged front wall + side walls over a rubble heap */
const house = (R: THREE.Group, b: Batch, h: House, refs: CityRefs, r: () => number) => {
  const x = h.side * FRONT, yaw = h.side > 0 ? -Math.PI / 2 : Math.PI / 2, M = at(x, 0, h.z0 + h.w / 2, yaw); // local: front at z 0 facing +z, x across the width
  const W = h.w, D = 11, H = h.floors * FLOOR + 0.6, T = 0.42;
  const sk = stuccoTex(h.col, h.col), wallM = h.style === "brick" ? paintM("rkCityBrick", brickTex("red").t, 2, "#ffffff", brickTex("red").n, 1.2) : paintM("rkStucco" + h.col, sk.t, 3, "#ffffff", sk.n, 0.8);
  const trim = paintM("rkTrim", stuccoTex("#e6dccb", "trim").t, 3, "#ffffff"), stone = pbr("rkPlinth", "rock_face", 1.4, "#b8aca0"), tmb = pbr("rkTimber", "ph_dark_wood", 1.2, "#8a6a58"), roofM = pbr("rkRoofTile", "roof_tiles", 2.2, "#e8c4b4");
  const P = (g: THREE.BufferGeometry, m: THREE.Material) => put(b, g, m, M);
  const B = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m);
  const n = Math.max(2, Math.round(W / 2.6)), ww = 1.05, wh = 1.65, pitch = W / n;
  const topCut = (k: number) => h.state === "shell" ? H * (0.45 + 0.4 * Math.abs(Math.sin(k * 1.7 + h.z0))) : H; // jagged shell top per pier
  // the plinth + ground floor
  B(stone, -W / 2, 0, -0.02, W / 2, 0.7, 0.12);
  if (h.shop) {
    B(wallM, -W / 2, 0.7, -T, -W / 2 + 0.5, FLOOR, 0); B(wallM, W / 2 - 0.5, 0.7, -T, W / 2, FLOOR, 0); B(wallM, -W / 2, 3.0, -T, W / 2, FLOOR, 0);
    for (const s of [-1, 1]) { B(std("rkShopGlass", { color: "#3a4650", metalness: 0.5, roughness: 0.1 }), s > 0 ? 0.7 : -W / 2 + 0.5, 0.9, -0.2, s > 0 ? W / 2 - 0.5 : -0.7, 2.6, -0.15); B(tmb, s > 0 ? 0.7 : -W / 2 + 0.5, 0.7, -0.15, s > 0 ? W / 2 - 0.5 : -0.7, 0.9, 0.0); }
    B(tmb, -0.7, 0, -0.35, 0.7, 2.6, -0.25); B(trim, -0.75, 2.6, -0.3, 0.75, 2.75, 0); // door + transom
    const sign = sm("rkSign" + h.shop, () => new THREE.MeshLambertMaterial({ map: signTex([h.shop!], "#2a3a2e", "#e8d8a8", 1024, 160, "bold 96px Georgia") }));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.2, 0.5), sign); s.applyMatrix4(M.clone().multiply(at(0, 2.85, 0.03))); R.add(s);
  } else for (let k = 0; k < n; k++) { const cx = -W / 2 + pitch * (k + 0.5); B(wallM, cx - pitch / 2, 0.7, -T, cx - ww / 2, FLOOR, 0); B(wallM, cx + ww / 2, 0.7, -T, cx + pitch / 2, FLOOR, 0); B(wallM, cx - ww / 2, 0.7, -T, cx + ww / 2, 1.0, 0); B(wallM, cx - ww / 2, 1.0 + wh, -T, cx + ww / 2, FLOOR, 0);
    B(darkRoomM(), cx - ww / 2, 1.0, -T - 0.02, cx + ww / 2, 1.0 + wh, -T); }
  // upper floors: piers + spandrels round every window hole
  for (let f = 1; f < h.floors; f++) { const y0 = f * FLOOR, y1 = y0 + FLOOR, timber = h.style === "timber" && f >= 1;
    for (let k = 0; k < n; k++) { const cx = -W / 2 + pitch * (k + 0.5), ys = y0 + 0.95, ye = ys + wh, tc = topCut(k);
      if (y0 > tc) continue; const cl = (v: number) => Math.min(v, tc);
      B(wallM, cx - pitch / 2, y0, -T, cx - ww / 2, cl(y1), 0); B(wallM, cx + ww / 2, y0, -T, cx + pitch / 2, cl(y1), 0);
      B(wallM, cx - ww / 2, y0, -T, cx + ww / 2, cl(ys), 0); if (ye < tc) B(wallM, cx - ww / 2, ye, -T, cx + ww / 2, cl(y1), 0);
      if (ye > tc) continue;
      B(trim, cx - ww / 2 - 0.12, ys - 0.12, 0, cx + ww / 2 + 0.12, ys, 0.12); // sill
      if (!timber) { B(trim, cx - ww / 2 - 0.12, ye, 0, cx + ww / 2 + 0.12, ye + 0.18, 0.08); for (const s of [-1, 1]) B(trim, cx + s * (ww / 2 + 0.06) - 0.06, ys, 0, cx + s * (ww / 2 + 0.06) + 0.06, ye, 0.05); }
      if (h.state === "ok") { B(std("rkWinGlass", { color: "#4a5a6a", metalness: 0.55, roughness: 0.12 }), cx - ww / 2, ys, -0.24, cx + ww / 2, ye, -0.2);
        B(trim, cx - 0.03, ys, -0.2, cx + 0.03, ye, -0.15); B(trim, cx - ww / 2, ys + wh * 0.62, -0.2, cx + ww / 2, ys + wh * 0.62 + 0.05, -0.15); B(darkRoomM(), cx - ww / 2, ys, -T - 0.02, cx + ww / 2, ye, -T); }
      else if (h.state === "fire" && (k + f) % 2 === 0) { const fr = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.4, wh + 0.3), fireRoomM()); fr.applyMatrix4(M.clone().multiply(at(cx, (ys + ye) / 2, -1.2))); R.add(fr);
        const so = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.5, 2.4), sootM()); so.applyMatrix4(M.clone().multiply(at(cx, ye + 1.1, 0.01))); R.add(so);
        if (r() < 0.5) { const fl = new THREE.Mesh(flameGeo(), glow("rkFlame", "#ff9a3a", 2.4, 0.9, true)); fl.applyMatrix4(M.clone().multiply(at(cx, ys - 0.05, 0.15, 0, 0, 0, 0.7))); R.add(fl); refs.flames.push({ o: fl, s: 0.7, ph: r() * 6 }); } }
      else B(darkRoomM(), cx - ww / 2, ys, -T - 0.02, cx + ww / 2, ye, -T);
    }
    if (h.state !== "shell") B(trim, -W / 2 - 0.05, y0 - 0.12, 0, W / 2 + 0.05, y0 + 0.08, 0.16); // floor cornice band
    if (timber && h.state !== "shell") { // half-timber over the upper floors: posts, rails at sill + head, K braces
      for (let k = 0; k <= n; k++) B(tmb, -W / 2 + pitch * k - 0.09, y0, 0, -W / 2 + pitch * k + 0.09, y1, 0.05);
      B(tmb, -W / 2, y0 + 0.9, 0, W / 2, y0 + 0.98, 0.05); B(tmb, -W / 2, y0 + 2.62, 0, W / 2, y0 + 2.7, 0.05);
      for (let k = 0; k < n; k++) { const cx = -W / 2 + pitch * k; for (const s of [0, 1]) { const g = new THREE.BoxGeometry(0.12, 1.15, 0.05); const xa = s ? cx + pitch - 0.25 : cx + 0.25; P(g.rotateZ(s ? 0.55 : -0.55).translate(xa, y0 + 0.45, 0.025), tmb); } }
    }
  }
  if (h.state === "shell") { // side walls broken off, the floors gone: a rubble heap fills the plot and spills to the street
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) B(wallM, s * W / 2 - (s > 0 ? T : 0), 0, -D * (k + 1) / 4, s * W / 2 + (s > 0 ? 0 : T), H * (0.25 + 0.5 * Math.abs(Math.sin(k * 2.1 + s + h.z0))), -D * k / 4);
    for (let k = 0; k < 6; k++) P(lump(Math.floor(h.z0 * 7) + k, 2.4 + r() * 1.6, 1.0 + r() * 1.4, 2.2 + r() * 1.4, 2, 0.35).translate(-W / 2 + r() * W, 0, -1 - r() * 8), pbr("rkRubble", "rock_face", 1.2, "#c49a86"));
    for (let k = 0; k < 3; k++) P(lump(Math.floor(h.z0 * 3) + k, 1.6, 0.7, 1.4, 2, 0.4).translate(-W / 2 + r() * W, 0, 1.2 + r() * 1.6), pbr("rkRubble", "rock_face", 1.2, "#c49a86"));
    for (let k = 0; k < 5; k++) P(new THREE.BoxGeometry(0.22, 0.22, 3 + r() * 2).rotateX(0.3 + r() * 0.6).rotateY(r() * 3).translate(-W / 2 + r() * W, 0.9, -1 - r() * 5), tmb);
    return;
  }
  // side walls + back (closed volume), the roof, chimneys, dormers
  for (const s of [-1, 1]) B(wallM, s > 0 ? W / 2 - T : -W / 2, 0.7, -D, s > 0 ? W / 2 : -W / 2 + T, H, -T);
  B(wallM, -W / 2, 0.7, -D, W / 2, H, -D + T);
  B(trim, -W / 2 - 0.1, H - 0.25, -0.05, W / 2 + 0.1, H, 0.3); // eaves cornice
  if (h.gable) { // ridge runs back from the street: a steep gable on the front wall (stepped or plain), roof slopes to the sides
    const rh = W * 0.75, sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, rh); sh.closePath();
    P(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }).translate(0, H, -T), wallM);
    if (h.style === "timber") { for (let k = 1; k < 4; k++) P(new THREE.BoxGeometry(0.14, rh * (1 - k / 4) + 0.1, 0.05).translate(-W / 2 + (W / 4) * k, H + (rh * (1 - Math.abs(k - 2) / 2)) / 2 * 0.9, 0.025), tmb); P(new THREE.BoxGeometry(W * 0.8, 0.12, 0.05).translate(0, H + rh * 0.35, 0.025), tmb); }
    else P(new THREE.CircleGeometry(0.35, 20).translate(0, H + rh * 0.5, 0.02), darkRoomM()); // a round attic vent
    for (const s of [-1, 1]) { const L = Math.hypot(W / 2 + 0.4, rh), g = new THREE.BoxGeometry(L, 0.16, D + 0.6).translate(L / 2, 0, -D / 2 + 0.3); P(g.rotateZ(s > 0 ? Math.PI - Math.atan2(rh, W / 2 + 0.4) : Math.atan2(rh, W / 2 + 0.4)).translate(s * (W / 2 + 0.4), H - 0.1, 0), roofM); }
    B(trim, -0.15, H + rh - 0.1, -0.2, 0.15, H + rh + 0.25, 0.1); // finial
  } else { // eaves to the street: two slopes along x, gable ends at the sides, 2 dormers
    const rh = D * 0.45, L = Math.hypot(D / 2 + 0.5, rh), ang = Math.atan2(rh, D / 2 + 0.5);
    for (const s of [-1, 1]) P(new THREE.BoxGeometry(W + 0.5, 0.16, L).translate(0, 0, -L / 2).rotateX(s > 0 ? ang : Math.PI - ang).translate(0, H - 0.1, s > 0 ? 0.5 : -D - 0.5), roofM);
    for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-D, 0); sh.lineTo(-D / 2, rh); sh.closePath(); P(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(s > 0 ? W / 2 : -W / 2 + T, H, 0), wallM); }
    for (const k of [-0.25, 0.25]) { const dx = k * W, dz = -0.6, dy = H + 1.3; B(wallM, dx - 0.7, dy - 0.6, dz - 1.4, dx + 0.7, dy + 0.9, dz); B(std("rkWinGlass", { color: "#4a5a6a", metalness: 0.55, roughness: 0.12 }), dx - 0.45, dy - 0.3, dz + 0.01, dx + 0.45, dy + 0.65, dz + 0.03);
      P(new THREE.ConeGeometry(1.15, 0.7, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 1.4).translate(dx, dy + 1.25, dz - 0.7), roofM); }
  }
  for (const cx of [-W * 0.3, W * 0.28]) { const ch = H + (h.gable ? W * 0.5 : D * 0.42) + 0.8; B(paintM("rkChimBrick", brickTex("red").t, 2, "#ffffff", brickTex("red").n), cx - 0.35, H, -D * 0.55, cx + 0.35, ch, -D * 0.55 + 0.6); B(trim, cx - 0.42, ch, -D * 0.55 - 0.07, cx + 0.42, ch + 0.12, -D * 0.55 + 0.67); }
  if (h.state === "fire") { for (let k = 0; k < 3; k++) { const fl = new THREE.Mesh(flameGeo(), glow("rkFlame", "#ff9a3a", 2.4, 0.9, true)); const s = 1.6 + r() * 1.4; fl.applyMatrix4(M.clone().multiply(at(-W / 3 + k * W / 3, H + 0.6 + r() * 1.5, -D * 0.4, r() * 6, 0, 0, s))); R.add(fl); refs.flames.push({ o: fl, s, ph: r() * 6 }); }
    const L = new THREE.PointLight("#ff7a2a", 3.0, 20, 2); L.position.set(...(new THREE.Vector3(0, H + 2, 2).applyMatrix4(M).toArray() as [number, number, number])); R.add(L); refs.lights.push({ L, I: 3.0, ph: r() * 6 }); }
};

export const buildCity = (R: THREE.Group): CityRefs => {
  const b = new Batch(), r = rng(1943), refs: CityRefs = { houses: [], far: null, flames: [], smokes: [], lights: [], beams: [], night: [], day: [], lancs: [], b17: [] };
  // ---- street: cobbles (engine HD setts), granite kerbs, flagstone sidewalks, tram rails in the middle
  const cob = paintM("rkCobble", cobbleHD(), 8, "#d8d0c8"), flags = pbr("rkFlags", "ph_raked_dirt", 1, "#b8b0a8"), kerb = pbr("rkKerb", "rock_face", 1.2, "#a8a29c");
  box(b, cob, -STREET, -0.2, CITY_LEN[0], STREET, 0, CITY_LEN[1]);
  for (const s of [-1, 1]) { box(b, kerb, s > 0 ? STREET : -STREET - 0.3, -0.2, CITY_LEN[0], s > 0 ? STREET + 0.3 : -STREET, 0.15, CITY_LEN[1]); box(b, paintM("rkSlab", stuccoTex("#9a948c", "slab").t, 1.5, "#ffffff"), s > 0 ? STREET + 0.3 : -FRONT, -0.2, CITY_LEN[0], s > 0 ? FRONT : -STREET - 0.3, 0.13, CITY_LEN[1]); }
  void flags;
  for (const x of [-2.1, -0.66, 0.66, 2.1]) box(b, MAT.steel(), x - 0.04, 0, CITY_LEN[0], x + 0.04, 0.025, CITY_LEN[1]);
  // a big ground plane out to the horizon under the far districts
  put(b, new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2).translate(0, -0.25, 0), flat("rkCityGround", "#5a5048"));
  // ---- the two rows of houses, mixed states (intact / burning / shell), shops at the street
  const shops = ["BÄCKEREI", "APOTHEKE", "KOLONIALWAREN", "METZGEREI", "FRISEUR", "GASTHAUS ZUM LÖWEN", "UHREN · SCHMUCK", "MILCH & BUTTER"];
  const cols = ["#d8c8a8", "#c8b494", "#d6b8a0", "#b8c0b0", "#e0d0b4", "#c4a890", "#d0c0c8"];
  let si = 0;
  for (const side of [-1, 1] as const) { let z = CITY_LEN[1] - 2; let k = 0;
    while (z > -128) { const w = 7 + Math.floor(r() * 4), st = (k * 5 + (side > 0 ? 2 : 0)) % 7, state: House["state"] = st === 1 || st === 4 ? "fire" : st === 3 ? "shell" : "ok";
      const floors = 3 + Math.floor(r() * 3), hg = new THREE.Group(), hb = new Batch(); hg.name = "rkHouse"; R.add(hg);
      house(hg, hb, { side, z0: z - w, w, floors, style: k % 3 === 1 ? "timber" : k % 5 === 4 ? "brick" : "stucco", col: cols[(k + side + 7) % cols.length], state, gable: (k + (side > 0 ? 1 : 0)) % 2 === 0, shop: state !== "shell" && r() < 0.6 ? shops[si++ % shops.length] : undefined }, refs, r);
      hb.build(hg); // the rubble heap it folds into (shown + grown by poseS2 as the house sinks)
      const rub = new THREE.Mesh(lump(9000 + refs.houses.length, w * 0.55, 3.2, 6, 2, 0.4), pbr("rkRubble", "rock_face", 1.2, "#c49a86")); rub.position.set(side * (FRONT + 5.5), 0, z - w / 2); rub.visible = false; rub.castShadow = rub.receiveShadow = true; R.add(rub);
      refs.houses.push({ g: hg, rub, side, z: z - w / 2, w, h: floors * FLOOR + 3 });
      z -= w + 0.02; k++; } }
  // ---- the church at the street's end: red-brick Gothic hall, buttresses, lancet windows, a west tower, the spire snapped
  { const brick = paintM("rkChBrick", brickTex("red").t, 2, "#e8d0c4", brickTex("red").n, 1.2), trim = pbr("rkChStone", "rock_face", 1.2, "#d8ccbc"), zc = -150;
    box(b, brick, -11, 0, zc - 34, 11, 16, zc); // nave
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { box(b, brick, s * 11 - (s > 0 ? 0 : 1.2), 0, zc - 3 - k * 5.4 - 0.5, s * 11 + (s > 0 ? 1.2 : 0), 13 - 0.0, zc - 3 - k * 5.4 + 0.5); put(b, new THREE.BoxGeometry(1.3, 0.5, 1.2).rotateZ(s * 0.5).translate(s * 11.5, 13.2, zc - 3 - k * 5.4), trim); }
    const roofC = pbr("rkChRoof", "roof_tiles", 2.6, "#a8b0b8"); for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(14, 0.3, 35).rotateZ(s * -0.92).translate(s * 5.6, 21, zc - 17), roofC);
    box(b, brick, -5.5, 0, zc - 2, 5.5, 46, zc + 9); // tower
    for (let lv = 0; lv < 4; lv++) for (const s of [-1, 1]) { const y = 12 + lv * 9; box(b, trim, -5.6, y - 0.3, zc + 9 - 0.0, 5.6, y, zc + 9.25); }
    for (let lv = 0; lv < 3; lv++) for (const dx of [-2.2, 0, 2.2]) { const y = 16 + lv * 9, sh = new THREE.Shape(); sh.moveTo(-0.55, 0); sh.lineTo(0.55, 0); sh.lineTo(0.55, 3.2); sh.quadraticCurveTo(0.55, 4.4, 0, 4.9); sh.quadraticCurveTo(-0.55, 4.4, -0.55, 3.2); sh.closePath();
      put(b, new THREE.ShapeGeometry(sh, 8).translate(dx, y, zc + 9.02), darkRoomM()); }
    put(b, new THREE.ConeGeometry(5.0, 14, 8, 1, true).rotateY(Math.PI / 8).translate(0, 53, zc + 3.5), pbr("rkSpireCu", "ph_metal_plate", 2, "#7aa894")); // the spire stump (the top 2/3 gone)
    for (let k = 0; k < 4; k++) { const fl = new THREE.Mesh(flameGeo(), glow("rkFlame", "#ff9a3a", 2.4, 0.9, true)); fl.applyMatrix4(at(-2 + k * 1.4, 59.5, zc + 3.5, r() * 6, 0, 0, 2.6)); R.add(fl); refs.flames.push({ o: fl, s: 2.6, ph: r() * 6 }); }
    const L = new THREE.PointLight("#ff8a3a", 4, 40, 2); L.position.set(0, 62, zc + 6); R.add(L); refs.lights.push({ L, I: 4, ph: 1 });
    const sh = new THREE.Shape(); sh.moveTo(-1.8, 0); sh.lineTo(1.8, 0); sh.lineTo(1.8, 8); sh.quadraticCurveTo(1.8, 11, 0, 12.5); sh.quadraticCurveTo(-1.8, 11, -1.8, 8); sh.closePath(); put(b, new THREE.ShapeGeometry(sh, 10).translate(0, 18, zc + 9.03), fireRoomM(), undefined, true); // the west window, lit from the fire inside
  }
  // ---- the far city (S2, PLAN_v2: read from the bombers' aerials, never a box world): perimeter blocks of old-town houses on a
  // street grid, each house a plastered body + a steep gable roof (tile reds, a few slate greys), per-instance colours;
  // collapsible (their matrices sink on a hit)
  { const body = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, 0.55); sh.closePath();
    const roof = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
    const ms: THREE.Matrix4[] = [], rs: THREE.Matrix4[] = [], at2: [number, number][] = [], hs: number[] = [], wc: THREE.Color[] = [], rc: THREE.Color[] = [];
    const walls = ["#e4d6bc", "#d8c4a4", "#cfc0a8", "#e0cfb0", "#c8b08c", "#d6c6b6", "#bfb4a4"], roofs = ["#a8503c", "#b4583e", "#9a4634", "#8c5a48", "#6e7078", "#b8644a"];
    const B = 44, ST = 9; // block pitch + street width
    for (let bx = -9; bx <= 9; bx++) for (let bz = -9; bz <= 6; bz++) { const cx = bx * B, cz = bz * B - 40; if (Math.abs(cx) < 30 && cz > -200 && cz < 60) continue; // the hero street + church stay
      const half = (B - ST) / 2; for (const side of [0, 1, 2, 3]) for (let k = 0; k < 4; k++) { // 4 houses per block side, gable ridges parallel to the street
        const t = -half + (k + 0.5) * ((2 * half) / 4), w = (2 * half) / 4 - 0.4, d = 9 + r() * 3, h = 9 + r() * 7;
        const [x, z, yaw] = side === 0 ? [cx + t, cz - half + d / 2, 0] : side === 1 ? [cx + t, cz + half - d / 2, 0] : side === 2 ? [cx - half + d / 2, cz + t, Math.PI / 2] : [cx + half - d / 2, cz + t, Math.PI / 2];
        if ((side === 2 || side === 3) && (k === 0 || k === 3)) continue; // the corners are taken by the long sides
        ms.push(at(x, 0, z, yaw, 0, 0, [w, h, d])); rs.push(at(x, h, z, yaw, 0, 0, [w, w * 0.9, d])); at2.push([x, z]); hs.push(h);
        wc.push(new THREE.Color(walls[Math.floor(r() * walls.length)])); rc.push(new THREE.Color(roofs[Math.floor(r() * roofs.length)])); } }
    const wM = new THREE.InstancedMesh(body, std("rkFarWalls", { color: "#ffffff", roughness: 0.9, map: stuccoTex("#e8e0d0", "far").t }), ms.length), rM = new THREE.InstancedMesh(roof, pbr("rkFarRoofs", "roof_tiles", 0.25, "#ffffff"), rs.length);
    ms.forEach((m, i) => { wM.setMatrixAt(i, m); wM.setColorAt(i, wc[i]); rM.setMatrixAt(i, rs[i]); rM.setColorAt(i, rc[i]); });
    for (const m of [wM, rM]) { m.castShadow = m.receiveShadow = true; m.name = "rkFarCity"; R.add(m); }
    refs.far = { walls: wM, roofs: rM, base: ms, rbase: rs, at: at2, h: hs }; }
  // ---- street dressing: tram poles + span wires + the trolley wire, lamps, the advertising pillar, LSR arrows, sandbags at
  // a cellar, a hydrant, a burnt tram on the rails, scattered bricks + glass + a fallen roof beam in the street
  const iron = std("rkIron", { color: "#2c3034", metalness: 0.6, roughness: 0.5 });
  /* r22 (#339 "weird grids over the top"): the span wires + the two trolley wires are gone (from the low street lens they drew a
     grid across the sky); the tram poles + their bracket arms stay */
  for (let z = 26; z > -130; z -= 26) for (const s of [-1, 1]) { rod(b, iron, [s * (STREET + 1.2), 0.13, z], [s * (STREET + 1.2), 7.6, z], 0.11, 10); rod(b, iron, [s * (STREET + 1.2), 7.3, z], [s * (STREET + 0.4), 7.5, z], 0.04, 6); }
  for (let z = 14; z > -130; z -= 26) for (const s of [-1, 1]) { const x = s * (STREET + 0.9); rod(b, iron, [x, 0.13, z], [x, 4.2, z], 0.08, 10); put(b, new THREE.CylinderGeometry(0.28, 0.16, 0.5, 6).translate(x, 4.45, z), iron); put(b, new THREE.ConeGeometry(0.34, 0.3, 6).translate(x, 4.85, z), iron); put(b, new THREE.CylinderGeometry(0.22, 0.13, 0.42, 6).translate(x, 4.45, z), std("rkLampGlass", { color: "#d8c8a0", roughness: 0.2, emissive: "#000000" })); }
  { const posters = ["PST! FEIND HÖRT MIT!", "RÄDER MÜSSEN ROLLEN FÜR DEN SIEG", "KOHLENKLAU", "VERDUNKELN!"]; const tex = ctx2tex(canvas(1024, 512, (g, rr) => {
      g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 1024, 512); const pc = ["#b8322a", "#2a3a5a", "#e0b040", "#1e1e22"];
      posters.forEach((t, i) => { const x = i * 256; g.fillStyle = pc[i]; g.fillRect(x + 12, 40, 232, 430); g.fillStyle = i === 2 ? "#1e1e22" : "#f2ece0"; g.font = "bold 34px Arial"; g.textAlign = "center";
        const words = t.split(" "); words.forEach((w, j) => g.fillText(w, x + 128, 120 + j * 52)); g.strokeStyle = "rgba(0,0,0,0.3)"; g.strokeRect(x + 12, 40, 232, 430); for (let k = 0; k < 20; k++) { g.fillStyle = `rgba(255,255,255,${rr() * 0.2})`; g.fillRect(x + 12 + rr() * 232, 40 + rr() * 430, 2 + rr() * 30, 1 + rr() * 3); } }); }, 12));
    const pm = sm("rkPillar", () => new THREE.MeshLambertMaterial({ map: tex })); const px = STREET + 1.4, pz = 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.6, 32, 1, true).translate(px, 0.13 + 1.6, pz), pm); col.castShadow = col.receiveShadow = true; R.add(col);
    put(b, new THREE.CylinderGeometry(0.66, 0.66, 0.3, 32).translate(px, 0.28, pz), iron); put(b, new THREE.CylinderGeometry(0.75, 0.66, 0.18, 32).translate(px, 3.0, pz), iron); put(b, new THREE.SphereGeometry(0.62, 24, 8, 0, 6.29, 0, 1.2).translate(px, 3.05, pz), iron); }
  { const lsr = sm("rkLSR", () => new THREE.MeshLambertMaterial({ transparent: true, alphaTest: 0.3, map: ctx2tex(canvas(512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = "#f2f0ea"; g.font = "bold 110px Arial"; g.fillText("LSR", 30, 130); g.beginPath(); g.moveTo(280, 70); g.lineTo(440, 70); g.lineTo(440, 30); g.lineTo(500, 100); g.lineTo(440, 170); g.lineTo(440, 130); g.lineTo(280, 130); g.closePath(); g.fill(); g.font = "bold 34px Arial"; g.fillText("LUFTSCHUTZRAUM", 30, 220); })) }));
    for (const [s, z] of [[-1, 18], [1, -12], [-1, -60], [1, -84]] as [number, number][]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), lsr); m.position.set(s * (FRONT - 0.01), 1.6, z); m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; R.add(m); } }
  sandbagWall(b, [[-(FRONT - 0.3), 11], [-(FRONT - 1.8), 11.2], [-(FRONT - 1.8), 13.8]], 0.13, 4, 12);
  put(b, new THREE.CylinderGeometry(0.14, 0.18, 0.9, 12).translate(STREET + 0.7, 0.58, 20), std("rkHydrant", { color: "#a8382c", roughness: 0.5, metalness: 0.3 }));
  { // the burnt tram: a charred car body tipped off its bogies across the rails
    const T = at(-0.4, -0.18, -36, 0.18, 0, 0.04), char = std("rkTramChar", { color: "#8a6a58", roughness: 0.85, metalness: 0.2, map: tx("rust_diff", 0.5) }), cream = std("rkTramCream", { color: "#f0dca8", roughness: 0.7, map: tx("rust_diff", 0.4) });
    const g = new THREE.Group(); g.applyMatrix4(T); R.add(g);
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; g.add(o); };
    add(new THREE.BoxGeometry(2.2, 1.0, 11), cream, [0, 1.3, 0]); add(new THREE.BoxGeometry(2.2, 1.2, 11), char, [0, 2.4, 0]);
    for (let k = 0; k < 8; k++) for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.9, 0.95), sm("rkHole", () => new THREE.MeshBasicMaterial({ color: "#120c0c" })), [s * 1.105, 2.45, -4.4 + k * 1.25]);
    add(new THREE.CylinderGeometry(1.15, 1.15, 11, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.25, 1), char, [0, 3.0, 0]);
    for (const zz of [-3.5, 3.5]) add(new THREE.BoxGeometry(1.8, 0.5, 2.0), MAT.black(), [0, 0.45, zz]);
    rod(b, iron, [-0.4, 3.3, -36], [0.8, 5.2, -37], 0.04, 6); // the bent trolley pole
  }
  { /* bomb craters in the cobbles (a scorched dish + a ring of torn-up setts), rubble heaps spilling into the street, a burnt car */
    const rub = pbr("rkRubble", "rock_face", 1.2, "#c49a86"), sc = sm("rkCraterBurn", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, map: ctx2tex(canvas(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(16,12,12,0.95)"); gr.addColorStop(0.55, "rgba(30,24,22,0.7)"); gr.addColorStop(1, "rgba(30,24,22,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); })) }));
    for (const [x, z, s] of [[2.2, -12, 2.6], [-2.8, -70, 3.0], [1.6, -104, 2.4]] as [number, number, number][]) { const d = new THREE.Mesh(new THREE.CircleGeometry(s * 1.6, 32).rotateX(-Math.PI / 2), sc); d.position.set(x, 0.01, z); R.add(d);
      for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + r() * 0.3; put(b, lump(2000 + k + Math.floor(-z), 0.45 + r() * 0.4, 0.25 + r() * 0.25, 0.4 + r() * 0.3, 1), rub, at(x + Math.cos(a) * s, 0, z + Math.sin(a) * s, r() * 6)); } }
    for (const [x, z] of [[-4.6, -20], [5.9, -56] /* bugcheck 2026-11-20: was 4.9, its west flank (x 1.6) stood in civ2's lane (x 2.1, shot 20) */, [-4.2, -92], [5.0, -116], [-3.6, -46]] as [number, number][]) { put(b, lump(3000 + Math.floor(-z), 2.2 + r(), 1.1 + r() * 0.6, 2.6 + r(), 2, 0.38), rub, at(x, 0, z, r() * 6));
      for (let k = 0; k < 3; k++) put(b, new THREE.BoxGeometry(0.2, 0.2, 2.6 + r() * 1.5).rotateX(0.4 + r() * 0.5).rotateY(r() * 3), pbr("rkTimber", "ph_dark_wood", 1.2, "#8a6a58"), at(x + (r() - 0.5) * 2, 0.9, z + (r() - 0.5) * 2)); }
    const car = new THREE.Group(); car.position.set(3.7, 0, -26); car.rotation.set(0, 2.6, 0.05); R.add(car); const ch = std("rkCarChar", { color: "#9a7058", roughness: 0.8, metalness: 0.3, map: tx("rust_diff", 0.6) });
    const cm = (g: THREE.BufferGeometry, p: [number, number, number], m: THREE.Material = ch) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; car.add(o); };
    cm(new THREE.BoxGeometry(1.55, 0.6, 4.0), [0, 0.62, 0]); cm(new THREE.SphereGeometry(0.8, 16, 10, 0, 6.29, 0, 1.4).scale(0.95, 0.7, 1.4), [0, 0.92, -0.3]); cm(new THREE.BoxGeometry(1.2, 0.5, 1.2), [0, 0.7, 1.4]);
    for (const [x, z] of [[-0.75, 1.25], [0.75, 1.25], [-0.75, -1.3], [0.75, -1.3]]) cm(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14).rotateZ(Math.PI / 2), [x, 0.28, z], MAT.black());
    for (const s of [-1, 1]) cm(new THREE.PlaneGeometry(0.9, 0.35).rotateY(s * Math.PI / 2), [s * 0.78, 1.0, -0.3], sm("rkHole", () => new THREE.MeshBasicMaterial({ color: "#120c0c" }))); }
  { const brickG = new THREE.BoxGeometry(0.24, 0.07, 0.115), ms: THREE.Matrix4[] = []; for (let i = 0; i < 700; i++) { const x = (r() - 0.5) * 2 * (FRONT - 0.4), z = 30 - r() * 158; ms.push(at(x, 0.05 + (Math.abs(x) > STREET ? 0.13 : 0), z, r() * 6, (r() - 0.5) * 0.4, (r() - 0.5) * 0.4)); }
    inst(R, brickG, paintM("rkLooseBrick", brickTex("red").t, 0.5, "#ffffff"), ms, "rkBricks"); }
  // ---- smoke columns (billboards rising, posed per frame) over the fires + the far city
  const sTex = smokeTex(); const smokeAt = (x: number, y: number, z: number, n: number, size: number, dark: number) => {
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false, color: new THREE.Color(dark, dark * 0.95, dark * 0.92), opacity: 0.75 }));
      m.renderOrder = 2; R.add(m); refs.smokes.push({ m, base: new THREE.Vector3(x, y, z), ph: i / n, rise: Math.min(30, 60 + size * 4), size: Math.min(size, 10) }); } }; // capped (S2 r2: they rose ~100 m into the bombers' lens)
  for (const [x, y, z, s] of [[-12, 18, -20, 9], [13, 16, -48, 11], [-14, 20, -88, 12], [0, 60, -146, 14], [60, 10, -220, 20], [-90, 10, -260, 24], [140, 10, -120, 22]] as [number, number, number, number][]) smokeAt(x, y, z, 7, s, 0.32);
  // ---- the sky war: searchlight beams (night), flak puffs, Lancasters (night) + a B-17 box with contrails (day)
  const beamM = sm("rkBeam", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, map: ctx2tex(canvas(64, 256, (g) => { const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "rgba(220,230,255,0.55)"); gr.addColorStop(1, "rgba(220,230,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); })) }));
  for (const [x, z, yaw, tilt] of [[-60, -40, 0.4, 0.5], [70, -90, -0.5, 0.6], [-120, -180, 0.2, 0.45], [110, -10, -0.9, 0.55], [-30, -260, 0.1, 0.5], [200, -200, -0.3, 0.4]] as [number, number, number, number][]) {
    const o = new THREE.Group(); o.position.set(x, 8, z); const cone = new THREE.Mesh(new THREE.CylinderGeometry(9, 0.6, 700, 16, 1, true).translate(0, 350, 0), beamM); cone.renderOrder = 3; o.add(cone); R.add(o); refs.beams.push({ o, ph: x * 0.01, yaw, tilt }); refs.night.push(o); }
  { const flakM = sm("rkFlak", () => new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false, color: "#3a3434", opacity: 0.8 }));
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flakM); m.position.set((r() - 0.5) * 400, 160 + r() * 220, -60 - r() * 300); m.scale.setScalar(6 + r() * 6); m.userData.bill = true; R.add(m); refs.night.push(m); } }
  const plane = (kind: "lanc" | "b17") => { const g = new THREE.Group(), skin = kind === "lanc" ? std("rkLancTop", { color: "#4a4a36", roughness: 0.6, metalness: 0.2 }) : std("rkB17", { color: "#b8bcc2", roughness: 0.3, metalness: 0.85 }), dark = kind === "lanc" ? std("rkLancBelly", { color: "#1c1c20", roughness: 0.6 }) : skin;
    const fus = new THREE.Mesh(new THREE.LatheGeometry([[0, -10.5], [0.5, -9.8], [0.9, -7], [1.0, -2], [1.0, 3], [0.8, 7], [0.25, 10.5], [0, 10.6]].map(([a, c]) => new THREE.Vector2(a, c)), 14).rotateX(Math.PI / 2), dark); g.add(fus);
    const wing = new THREE.Shape(); const S = kind === "lanc" ? 15.5 : 15.7; wing.moveTo(-S, 0.6); wing.lineTo(S, 0.6); wing.lineTo(S - 1, -1.3); wing.lineTo(0, -3.6); wing.lineTo(-S + 1, -1.3); wing.closePath();
    g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.35, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0, 1), skin));
    for (const x of [-9.5, -4.6, 4.6, 9.5]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 3.6, 12).rotateX(Math.PI / 2), dark); n.position.set(x, 0, -0.6 + 1.6); g.add(n); const p = new THREE.Mesh(new THREE.CircleGeometry(1.8, 16), sm("rkProp", () => new THREE.MeshBasicMaterial({ color: "#202020", transparent: true, opacity: 0.35, side: THREE.DoubleSide }))); p.position.set(x, 0, 3.5); g.add(p); }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(kind === "lanc" ? 10 : 9, 0.2, 2.6), skin); tail.position.set(0, 0.3, -9.4); g.add(tail);
    for (const x of kind === "lanc" ? [-4.9, 4.9] : [0]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, kind === "lanc" ? 3.4 : 5.2, kind === "lanc" ? 2.4 : 4.2), skin); f.position.set(x, kind === "lanc" ? 0.6 : 2.4, -9.6); g.add(f); }
    return g; };
  for (let i = 0; i < 7; i++) { const p = plane("lanc"); p.userData.o = [(-0.5 + i / 7) * 200 + r() * 30, 230 + r() * 80, -120 - r() * 160]; R.add(p); refs.lancs.push(p); refs.night.push(p); }
  const trailM = sm("rkTrail", () => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false, fog: false, map: ctx2tex(canvas(16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); })) }));
  for (let i = 0; i < 12; i++) { const p = plane("b17"); p.userData.o = [-80 + (i % 4) * 45 + Math.floor(i / 4) * 20, 300 + Math.floor(i / 4) * 22 + (i % 2) * 10, -150 + Math.floor(i / 4) * 40]; p.scale.setScalar(1.6);
    for (const x of [-9.5, -4.6, 4.6, 9.5]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 160).rotateX(-Math.PI / 2).translate(x, 0, -84), trailM); p.add(t); }
    R.add(p); refs.b17.push(p); refs.day.push(p); }
  b.build(R);
  return refs;
};

/** fires flicker, smoke rises + spreads, searchlights sweep, planes cross (night) / the B-17 box drones over (day) */
export const poseCity = (C: CityRefs, f: number, night: boolean, cam: THREE.Camera) => {
  const t = f / 30;
  for (const fl of C.flames) { const k = 1 + 0.12 * Math.sin(t * 9 + fl.ph) + 0.08 * Math.sin(t * 23 + fl.ph * 2); fl.o.scale.set(fl.s * (1 + 0.06 * Math.sin(t * 13 + fl.ph)), fl.s * k, fl.s); }
  for (const l of C.lights) l.L.intensity = l.I * (0.85 + 0.15 * Math.sin(t * 11 + l.ph) * Math.sin(t * 5.3 + l.ph));
  for (const s of C.smokes) { const u = (s.ph + t * 0.035) % 1; s.m.position.set(s.base.x + u * s.size * 2.2, s.base.y + u * s.rise, s.base.z); s.m.quaternion.copy(cam.quaternion); s.m.scale.setScalar(s.size * (0.6 + u * 2.4));
    (s.m.material as THREE.MeshBasicMaterial).opacity = 0.8 * Math.min(1, u * 6) * (1 - u) * (night ? 0.75 : 1); }
  for (const bm of C.beams) bm.o.rotation.set(-bm.tilt + 0.12 * Math.sin(t * 0.4 + bm.ph), bm.yaw + 0.35 * Math.sin(t * 0.27 + bm.ph * 3), 0, "YXZ");
  for (const o of C.night) { o.visible = night; if (o.userData.bill) o.quaternion.copy(cam.quaternion); }
  for (const o of C.day) o.visible = !night;
  C.lancs.forEach((p) => { const [x, y, z] = p.userData.o as number[]; p.position.set(x + ((t * 45) % 600) - 300, y, z); p.rotation.y = Math.PI / 2; });
  C.b17.forEach((p) => { const [x, y, z] = p.userData.o as number[]; p.position.set(x + t * 30 - 60, y, z + t * 6); p.rotation.y = Math.PI / 2 - 0.2; });
};
