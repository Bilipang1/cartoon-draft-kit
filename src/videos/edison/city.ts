// Edison vs Tesla, take D (storyboard v2 card D): the prison seen from outside at night + the city round it, whose windows and
// street lamps switch on in a rolling wave outward from where the current's line enters it, "powers the whole country".
// One group "edCity", shown on night shots only (the square at x -80 and the hall at x 60 are hidden there by story.ts).
// r6 (user on r5: "it doesnt look high quality especially the new builds"): the r4 city was bare coloured boxes with
// flat window quads. Now every house wears the engine's approved painted facades (facadeHD: real-size brick or plaster,
// shuttered windows, a door, soot) with their night-window masks (facadeGlow) lit per house by the wave, cornices,
// chimneys, flat tar or slate-gabled roofs (roofHD), cobbled streets (cobbleHD), stone kerbs and cast-iron lamp posts.
// The prison is dressed stone (stoneHD) with barred cell-block windows. Exaggeration: each house's lights sputter on
// (pop, dip, pop, a bright overshoot, settle).
import * as THREE from "three";
import { Batch, lam, quad as gq, tri, boxGeo, V } from "../../engine/build";
import { facadeHD, facadeGlow, roofHD, stoneHD, cobbleHD, brick, rep, ctex } from "../../engine/paint";
import { R as rngOf } from "./props";
import { ROOM, WINDOWS, CEIL } from "./set";

/** the wave starts here (the prison yard's middle) */
export const PRISON_C: [number, number] = [-25, 0];
const COMPOUND = { x0: -62, x1: 12, z0: -40, z1: 40 };
const RMAX = 460, PITCH = 48, BLOCK = 38, DEEP = 11;
/** r4 (user: "the city should light up accordingly"): the wave starts where the pulse's line enters the city (takeD PULSE,
 *  @666) and rolls outward block by block, d = metres from that point, to the horizon by ~680 ("whole country") */
const ENTRY: [number, number] = [-80, -2.6];
// user 2026-11-13 (D: "goes aerial to show the town lighting up") + verifier r2 (it was lit before the aerial saw it): the
// prison lights at LIT0 once the lens is up, the town rolls out over 668-681 (night ends in the 685 dissolve), all in the aerial
const LIT0 = 666;
const litFrame = (d: number) => 668 + Math.round(13 * Math.max(0, Math.min(1, d / 400)) ** 0.85);

/** brightness of a light that switches on at f0: sputters on (pop, dip, pop), overshoots, settles (r6 exaggeration) */
export const lightK = (f: number, f0: number) => {
  const x = f - f0;
  return x < 0 ? 0 : x < 1 ? 1.5 : x < 2 ? 0.15 : x < 3 ? 1.2 : x < 4 ? 0.5 : 1 + 0.45 * Math.max(0, 1 - (x - 4) / 5);
};
const LIT_GLSL = `float litK(float x){ return x < 0.0 ? 0.0 : x < 1.0 ? 1.5 : x < 2.0 ? 0.15 : x < 3.0 ? 1.2 : x < 4.0 ? 0.5 : 1.0 + 0.45 * max(0.0, 1.0 - (x - 4.0) / 5.0); }`;
/** after the emissive map: lights switched on per house; unlit glass goes dark (the painted glass is pale, it read lit) */
const LIT_FRAG = "#include <emissivemap_fragment>\n#ifdef USE_EMISSIVEMAP\ndiffuseColor.rgb *= 1.0 - 0.8 * emissiveColor.r * (1.0 - min(vLit, 1.0));\n#endif\ntotalEmissiveRadiance *= vLit;";
const UF = { value: 0 }; // the frame, shared by every lit facade material

// ---------------- materials ----------------
/** 1890 US city: red + brown brick row houses, brownstones, a few cream-plastered ones */
const STYLES = [
  { wall: "#b06a4c", shutter: "#2f4f5a", brick: true },
  { wall: "#9a5a44", shutter: "#5a3b2a", brick: true },
  { wall: "#8a5a48", shutter: "#3a2a26" }, // brownstone
  { wall: "#d6c4a2", shutter: "#2f5f6a" },
];
const WIDTHS = [7, 10], STOREYS = [3, 4];
const facH = (st: number) => st * 2.8 + 0.6;
/** a lit facade material: the painted facade + its window mask as emissive, switched per vertex by the house's light-up
 *  frame (attribute aF0) against the shared frame uniform; chained after the engine's two-tone hook */
const facMat = (si: number, w: number, st: number) => {
  const key = `edCity_${si}_${w}_${st}`, st0 = STYLES[si];
  const m = lam("cityFac" + key, () => ({ map: facadeHD(key, w, facH(st), { ...st0, door: true }) }));
  if (!m.userData.lit) {
    m.userData.lit = true;
    const glow = facadeGlow(key);
    if (glow) { m.emissiveMap = glow; m.emissive.set("#ffc95a"); m.emissiveIntensity = 2.6; }
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      sh.uniforms.uF = UF;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aF0;\nuniform float uF;\nvarying float vLit;\n" + LIT_GLSL)
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLit = litK(uF - aF0);");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLit;")
        .replace("#include <emissivemap_fragment>", LIT_FRAG);
    };
    const pk = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => pk() + "_cityLit";
    m.needsUpdate = true;
  }
  return m;
};
const M = {
  brickSide: () => lam("cityBrickSide", () => ({ map: rep(brick(), 2, 2) })),
  plasterSide: (c: string) => lam("cityPlaster" + c, () => ({ color: c })),
  tar: () => lam("cityRoofTar", () => ({ color: "#4a4552" })),
  slate: () => lam("cityRoofSlate", () => ({ map: roofHD("#5d6890", true), side: THREE.DoubleSide })),
  trim: () => lam("cityTrimStone", () => ({ color: "#d9ccb2" })),
  stone: () => lam("cityStoneHD", () => ({ map: stoneHD("cityStoneHD", ["#a29a8c", "#958d80", "#ada597", "#8c8478"], "#6e675e") })),
  cobble: () => lam("cityCobble", () => ({ map: rep(cobbleHD(), 200, 200) })),
  kerb: () => lam("cityKerbHD", () => ({ map: stoneHD("cityKerbHD", ["#b4ab9c", "#a8a090", "#bdb4a6", "#a19888"], "#857d70") })),
  iron: () => lam("cityCastIron", () => ({ color: "#2c2a33" })),
};

// ---------------- the cell blocks' barred windows (a painted face + its night mask) ----------------
const cellTex = () => ctex("edCellFace", 512, 512, (g, r) => { // 512 px = 8 m: 4 tiers of narrow barred windows
  g.fillStyle = "#9a9284"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) for (let x = (y / 24) % 2 ? -24 : 0; x < 512; x += 48) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "60,50,40"},${0.05 + 0.06 * r()})`; g.fillRect(x + 1, y + 1, 46, 22); g.fillStyle = "rgba(70,62,54,0.35)"; g.fillRect(x, y, 48, 1.5); g.fillRect(x, y, 1.5, 24); }
  for (let ty = 0; ty < 4; ty++) for (let k = 0; k < 8; k++) { const x = 20 + k * 64, y = 40 + ty * 120; g.fillStyle = "#1e1c26"; g.fillRect(x, y, 24, 46); g.fillStyle = "#d6cdbd"; g.fillRect(x - 4, y + 46, 32, 6); }
});
const cellGlow = () => ctex("edCellGlow", 512, 512, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  for (let ty = 0; ty < 4; ty++) for (let k = 0; k < 8; k++) { const x = 20 + k * 64, y = 40 + ty * 120; g.fillStyle = "#fff"; g.fillRect(x, y, 24, 46); g.fillStyle = "#000"; for (let b = 1; b < 4; b++) g.fillRect(x + b * 6 - 1, y, 2, 46); }
});

// ---------------- lit-facade mesher (own buffers: they carry the per-house light-up frame) ----------------
type MB = { pos: number[]; nor: number[]; uv: number[]; f0: number[] };
export type City = { g: THREE.Group; wins: { f0: number; tint: number; mat: THREE.MeshBasicMaterial }[]; pools: { f0: number; mat: THREE.MeshBasicMaterial }[] };
const WARM: [number, number, number][] = [[2.6, 1.7, 0.75], [2.3, 1.95, 1.2]];
const DARK = new THREE.Color(0.07, 0.075, 0.12);
type GG = { f0: number; tint: number; pos: number[]; idx: number[] };

export const buildCity = (R: THREE.Object3D): City => {
  const g = new THREE.Group(); g.name = "edCity"; R.add(g);
  const b = new Batch(), r = rngOf(4417), m0 = new THREE.Matrix4();
  const mbs = new Map<THREE.Material, MB>();
  const litQuad = (mat: THREE.Material, a: THREE.Vector3, bb: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, f0: number, u1 = 1, v1 = 1) => {
    let B = mbs.get(mat); if (!B) mbs.set(mat, (B = { pos: [], nor: [], uv: [], f0: [] }));
    const n = new THREE.Vector3().subVectors(bb, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
    const P = [a, bb, c, a, c, d], U = [[0, 0], [u1, 0], [u1, v1], [0, 0], [u1, v1], [0, v1]];
    P.forEach((p, k) => { B!.pos.push(p.x, p.y, p.z); B!.nor.push(n.x, n.y, n.z); B!.uv.push(U[k][0], U[k][1]); B!.f0.push(f0); });
  };
  // glow quads for lamps + the towers' lanterns (switched per frame by poseCity)
  const lampGroups = new Map<number, GG>(), poolGroups = new Map<number, GG>();
  const lg = (Mp: Map<number, GG>, f0: number) => { let G = Mp.get(f0); if (!G) Mp.set(f0, (G = { f0, tint: 0, pos: [], idx: [] })); return G; };
  const gquad = (G: GG, c: THREE.Vector3, u: THREE.Vector3, w: number, h: number) => {
    const n = G.pos.length / 3, hu = u.clone().multiplyScalar(w / 2);
    for (const [a, bb] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) G.pos.push(c.x + hu.x * a, c.y + h * bb, c.z + hu.z * a);
    G.idx.push(n, n + 1, n + 2, n, n + 2, n + 3, n, n + 2, n + 1, n, n + 3, n + 2); // both sides
  };

  /** a row house: footprint centre (cx, cz), street normal n (axis), width w along the street, depth DEEP */
  const house = (cx: number, cz: number, n: [number, number], w: number, st: number, si: number, f0: number) => {
    const N = V(n[0], 0, n[1]), Rt = V(n[1], 0, -n[0]), d = DEEP, H = facH(st), C = V(cx, 0, cz);
    const P = (lx: number, y: number, lz: number) => C.clone().addScaledVector(Rt, lx).addScaledVector(N, lz).setY(y);
    const hw = w / 2, hd = d / 2, fm = facMat(si, w, st);
    litQuad(fm, P(-hw, 0, hd), P(hw, 0, hd), P(hw, H, hd), P(-hw, H, hd), f0);       // street face
    litQuad(fm, P(hw, 0, -hd), P(-hw, 0, -hd), P(-hw, H, -hd), P(hw, H, -hd), f0);   // back (yard) face
    const side = STYLES[si].brick ? M.brickSide() : M.plasterSide(STYLES[si].wall);
    b.add(gq(P(-hw, 0, -hd), P(-hw, 0, hd), P(-hw, H, hd), P(-hw, H, -hd), d / 4, H / 4), side);
    b.add(gq(P(hw, 0, hd), P(hw, 0, -hd), P(hw, H, -hd), P(hw, H, hd), d / 4, H / 4), side);
    const T = M.trim(), cor = (lz0: number, lz1: number) => { // a cornice band, as an axis box in world space
      const a = P(-hw - 0.05, H - 0.4, lz0), c = P(hw + 0.05, H + 0.06, lz1);
      b.add(boxGeo(V(Math.min(a.x, c.x), a.y, Math.min(a.z, c.z)), V(Math.max(a.x, c.x), c.y, Math.max(a.z, c.z))), T);
    };
    cor(hd - 0.02, hd + 0.32); cor(-hd - 0.32, -hd + 0.02);
    if (r() < 0.4) { // a slate gable, ridge along the street
      const rh = d * 0.32, Sm = M.slate(), sl = Math.hypot(hd + 0.3, rh) / 4;
      b.add(gq(P(-hw, H, hd + 0.3), P(hw, H, hd + 0.3), P(hw, H + rh, 0), P(-hw, H + rh, 0), w / 4, sl), Sm);
      b.add(gq(P(hw, H, -hd - 0.3), P(-hw, H, -hd - 0.3), P(-hw, H + rh, 0), P(hw, H + rh, 0), w / 4, sl), Sm);
      b.add(tri(P(-hw, H, -hd), P(-hw, H, hd), P(-hw, H + rh, 0)), side); b.add(tri(P(hw, H, hd), P(hw, H, -hd), P(hw, H + rh, 0)), side);
    } else { // flat tar roof behind a parapet
      b.add(gq(P(-hw, H - 0.05, hd), P(hw, H - 0.05, hd), P(hw, H - 0.05, -hd), P(-hw, H - 0.05, -hd)), M.tar());
    }
    for (let k = 0; k < 1 + (r() < 0.5 ? 1 : 0); k++) { // brick chimney stacks on the party walls
      const q = P((k ? 1 : -1) * (hw - 0.4), 0, (r() - 0.5) * d * 0.5);
      b.add(boxGeo(V(q.x - 0.35, H - 0.2, q.z - 0.35), V(q.x + 0.35, H + 2.0, q.z + 0.35), 1), M.brickSide());
      b.add(boxGeo(V(q.x - 0.45, H + 2.0, q.z - 0.45), V(q.x + 0.45, H + 2.15, q.z + 0.45)), T);
    }
  };
  /** a cast-iron street lamp: base, fluted shaft, lantern cage + cap; its glass glows from f0 */
  const lamp = (x: number, z: number, f0: number) => {
    const I = M.iron();
    b.add(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 8).translate(x, 0.25, z), I);
    b.add(new THREE.CylinderGeometry(0.055, 0.075, 3.3, 8).translate(x, 2.15, z), I);
    b.add(new THREE.CylinderGeometry(0.2, 0.12, 0.08, 8).translate(x, 3.8, z), I);
    b.add(new THREE.ConeGeometry(0.3, 0.26, 4).rotateY(Math.PI / 4).translate(x, 4.47, z), I);
    const L = lg(lampGroups, f0); gquad(L, V(x, 3.84, z - 0.001), V(1, 0, 0), 0.34, 0.5); gquad(L, V(x, 3.84, z), V(0, 0, 1), 0.34, 0.5);
    const P = lg(poolGroups, f0), n = P.pos.length / 3, s = 4.2; // the lamp's pool of light on the street
    P.pos.push(x - s, 0.06, z - s, x + s, 0.06, z - s, x + s, 0.06, z + s, x - s, 0.06, z + s); P.idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
  };

  // ---- the ground: cobbled streets ----
  b.add(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), M.cobble(), new THREE.Matrix4().makeTranslation(PRISON_C[0], -0.04, PRISON_C[1]));

  // ---- the prison: a dressed-stone shell + slate gable over the chamber (its yard-side windows open: the lens flies out of one) ----
  const ST = M.stone(), SL = M.slate();
  const { x0, x1, z0, z1 } = ROOM, T = 0.25, S = 0.3, top = CEIL + 0.6, ex0 = x0 - T, ex1 = x1 + T, ez0 = z0 - T, ez1 = z1 + T;
  const sb = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, mat: THREE.Material = ST) => b.add(boxGeo(V(ax, ay, az), V(bx, by, bz), 3), mat, m0);
  { let z = ez0; // left wall pieces round the windows (sill 1.26, 1.85 tall, 1.15 wide)
    for (const zc of [...WINDOWS].sort((a, c) => a - c)) { sb(ex0 - S, 0, z, ex0, top, zc - 0.575); sb(ex0 - S, 0, zc - 0.575, ex0, 1.26, zc + 0.575); sb(ex0 - S, 3.11, zc - 0.575, ex0, top, zc + 0.575); z = zc + 0.575; }
    sb(ex0 - S, 0, z, ex0, top, ez1 + S); }
  sb(ex1, 0, ez0 - S, ex1 + S, top, ez1 + S); sb(ex0 - S, 0, ez1, ex1 + S, top, ez1 + S); sb(ex0 - S, 0, ez0 - S, ex1 + S, top, ez0);
  { // gable roof, ridge along z
    const w = (ex1 - ex0) / 2 + S + 0.4, sh = new THREE.Shape([new THREE.Vector2(-w, 0), new THREE.Vector2(w, 0), new THREE.Vector2(0, 2.6)]);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: ez1 - ez0 + 2 * S + 0.8, bevelEnabled: false }).translate((ex0 + ex1) / 2, top, ez0 - S - 0.4);
    b.add(geo, SL);
  }
  // the second cell block: stone, barred windows on both long faces (lit with the prison @661), slate roof
  { const cm = lam("edCellBlockFace", () => ({ map: cellTex() }));
    if (!cm.userData.lit) { cm.userData.lit = true; cm.emissiveMap = cellGlow(); cm.emissive.set("#ffc95a"); cm.emissiveIntensity = 2.2; const prev = cm.onBeforeCompile;
      cm.onBeforeCompile = (sh, rr) => { prev.call(cm, sh, rr); sh.uniforms.uF = UF;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aF0;\nuniform float uF;\nvarying float vLit;\n" + LIT_GLSL).replace("#include <begin_vertex>", "#include <begin_vertex>\nvLit = litK(uF - aF0);");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLit;").replace("#include <emissivemap_fragment>", LIT_FRAG); };
      const pk = cm.customProgramCacheKey.bind(cm); cm.customProgramCacheKey = () => pk() + "_cityLit"; cm.needsUpdate = true; }
    const X0 = -56, X1 = -46, Z0 = -30, Z1 = 30, H = 9;
    litQuad(cm, V(X1, 0, Z1), V(X1, 0, Z0), V(X1, H, Z0), V(X1, H, Z1), LIT0, 60 / 8, H / 8 * 1.0);
    litQuad(cm, V(X0, 0, Z0), V(X0, 0, Z1), V(X0, H, Z1), V(X0, H, Z0), LIT0, 60 / 8, H / 8);
    sb(X0, 0, Z1, X1, H, Z1 + 0.01); sb(X0, 0, Z0 - 0.01, X1, H, Z0);
    b.add(gq(V(X0 - 0.4, H, Z1 + 0.4), V(X0 - 0.4, H, Z0 - 0.4), V((X0 + X1) / 2, H + 2.4, Z0 - 0.4), V((X0 + X1) / 2, H + 2.4, Z1 + 0.4), 61 / 4, 6 / 4), SL);
    b.add(gq(V(X1 + 0.4, H, Z0 - 0.4), V(X1 + 0.4, H, Z1 + 0.4), V((X0 + X1) / 2, H + 2.4, Z1 + 0.4), V((X0 + X1) / 2, H + 2.4, Z0 - 0.4), 61 / 4, 6 / 4), SL);
    b.add(tri(V(X0, H, Z1), V(X1, H, Z1), V((X0 + X1) / 2, H + 2.4, Z1)), ST); b.add(tri(V(X1, H, Z0), V(X0, H, Z0), V((X0 + X1) / 2, H + 2.4, Z0)), ST);
  }
  house(-12, 20, [1, 0], 10, 3, 2, LIT0); // the warden's house: lights as the pulse crosses the yard
  const C = COMPOUND;
  for (const [a0, a1, c, alongX] of [[C.x0, C.x1, C.z0, true], [C.x0, C.x1, C.z1, true], [C.z0, C.z1, C.x0, false], [C.z0, C.z1, C.x1, false]] as const) {
    if (alongX) { sb(a0, 0, c - 0.45, a1, 6, c + 0.45); sb(a0, 6, c - 0.6, a1, 6.35, c + 0.6, M.trim()); }
    else { sb(c - 0.45, 0, a0, c + 0.45, 6, a1); sb(c - 0.6, 6, a0, c + 0.6, 6.35, a1, M.trim()); }
  }
  for (const x of [C.x0, C.x1]) for (const z of [C.z0, C.z1]) { // watchtowers: stone shaft, lantern room, slate cap
    sb(x - 2.5, 0, z - 2.5, x + 2.5, 9.2, z + 2.5);
    sb(x - 2.8, 9.2, z - 2.8, x + 2.8, 9.45, z + 2.8, M.trim());
    for (const [dx, dz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) sb(x + dx - 0.18, 9.45, z + dz - 0.18, x + dx + 0.18, 11, z + dz + 0.18);
    b.add(new THREE.ConeGeometry(4.2, 3, 4).rotateY(Math.PI / 4).translate(x, 12.5, z), SL);
    const L = lg(lampGroups, LIT0); for (const [dx, dz] of [[2.3, 0], [-2.3, 0], [0, 2.3], [0, -2.3]]) gquad(L, V(x + dx, 9.5, z + dz), V(dz ? 1 : 0, 0, dx ? 1 : 0), 3.8, 1.45);
  }

  // ---- the city: blocks on a street grid round the prison, row houses on each block's four sides ----
  for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) {
    const cx = PRISON_C[0] + i * PITCH, cz = PRISON_C[1] + j * PITCH, dc = Math.hypot(cx - PRISON_C[0], cz - PRISON_C[1]);
    if (dc > RMAX) continue;
    const h = BLOCK / 2;
    if (cx + h > C.x0 - 10 && cx - h < C.x1 + 10 && cz + h > C.z0 - 10 && cz - h < C.z1 + 10) continue; // the prison and its street
    const f0 = litFrame(Math.hypot(cx - ENTRY[0], cz - ENTRY[1])) + Math.floor(r() * 3);
    b.add(boxGeo(V(cx - h - 2.2, 0, cz - h - 2.2), V(cx + h + 2.2, 0.15, cz + h + 2.2), 4), M.kerb()); // the pavement + kerb
    const tallBias = dc < 160 ? 1 : 0;
    for (const [nx, nz] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as [number, number][]) {
      const inset = nz !== 0 ? DEEP : 0; // the z-facing rows stop short of the corners the x-facing rows fill
      let u = -h + inset;
      while (u < h - inset - 6) {
        const w = WIDTHS[h - inset - u < 10 ? 0 : Math.floor(r() * 2)], st = STOREYS[r() < 0.45 + 0.3 * tallBias ? 1 : 0], si = Math.floor(r() * STYLES.length);
        const along = u + w / 2, lz = h - DEEP / 2; // centre along the side + its distance from the block centre
        const hx = nx !== 0 ? cx + nx * lz : cx + along, hz = nz !== 0 ? cz + nz * lz : cz + along;
        house(hx, hz, [nx, nz], w, st, si, f0 + (r() < 0.4 ? 1 : 0));
        u += w;
      }
    }
    if (r() < 0.07) { // a church tower now and then (the skyline)
      sb(cx - 3, 0, cz - 3, cx + 3, 22, cz + 3);
      b.add(new THREE.ConeGeometry(4.4, 12, 4).rotateY(Math.PI / 4).translate(cx, 28, cz), SL);
    }
    // street lamps at the block's corners and side middles (on the kerb)
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) lamp(cx + dx * (h + 1.6), cz + dz * (h + 1.6), f0);
  }
  b.build(g, false);

  // the lit facades (own buffers: position, normal, uv, aF0)
  for (const [mat, B] of mbs) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(B.pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(B.nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(B.uv, 2)); geo.setAttribute("aF0", new THREE.Float32BufferAttribute(B.f0, 1));
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; g.add(m);
  }
  const mesh = (G: GG, mat: THREE.Material) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(G.pos, 3)); geo.setIndex(G.idx);
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; g.add(m);
  };
  const wins: City["wins"] = [], pools: City["pools"] = [];
  for (const G of lampGroups.values()) { const mat = new THREE.MeshBasicMaterial({ color: DARK.clone(), toneMapped: false }); mesh(G, mat); wins.push({ f0: G.f0, tint: 1, mat }); }
  const poolTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  for (const G of poolGroups.values()) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(G.pos, 3)); geo.setIndex(G.idx);
    const uv: number[] = []; for (let k = 0; k < G.pos.length / 12; k++) uv.push(0, 0, 1, 0, 1, 1, 0, 1); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    const mat = new THREE.MeshBasicMaterial({ map: poolTex, color: new THREE.Color(1, 0.62, 0.3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 2; g.add(m); pools.push({ f0: G.f0, mat });
  }
  return { g, wins, pools };
};

export const poseCity = (c: City, f: number, night: boolean) => {
  c.g.visible = night; if (!night) return;
  UF.value = f;
  for (const w of c.wins) { const k = lightK(f, w.f0), [r, g, b] = WARM[w.tint]; w.mat.color.setRGB(DARK.r + (r * k - DARK.r) * Math.min(1, k), DARK.g + (g * k - DARK.g) * Math.min(1, k), DARK.b + (b * k - DARK.b) * Math.min(1, k)); }
  for (const p of c.pools) p.mat.opacity = 0.42 * Math.min(1, lightK(f, p.f0));
};
