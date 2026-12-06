// SET 3 — under Power Street (script lines 7-9: Hitler and CJ dig for three nights and pop up right under the vault; Hitler
// hugs the gold; they drag it back; Big Smoke caves the tunnel in). Same local frame as street.ts (it sits right under it).
// - The shaft: from the lot (street.ts SHAFT) 7 m down, timber cribbing, a ladder.
// - The tunnel (refs: the 2005 Fortaleza Banco Central tunnel, ~78 m, wood-lined, lit, an air pipe; the 1971 Baker Street
//   tunnel): a straight 71 m drive under the street to below the vault, timber sets (posts + caps) every 1.2 m, plank lagging,
//   duckboards on the mud floor, a string of bulbs, a flexible air hose, buckets, tools.
// - The breach: a jagged hole up through the vault's floor slab, a ladder.
// - The vault (refs: the game's Union Depository vault in The Big Score, after the Fed NY in Die Hard with a Vengeance):
//   a long beige-concrete hall, a metal-grate aisle, steel mesh cage bays both sides with gates, steel tube-rail gold carts
//   loaded with flat-laid bars (our 400 oz bars x1.6 like props3d), shelf racks of gold, yellow/black hazard pillars, a round
//   vault door, a steel side door with a red warning sign, a blue "VAULT 3" plate, strip lights, a CCTV camera.
// - DYN: "hsCaveIn" (the collapsed shaft bottom, hidden until the cave-in) and the mouth post "hsMouthPost" Big Smoke pulls.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { pbr, put, box, rod, lump, at, std, sm, glow, beam, MAT, canvas, ctx2tex } from "../rocket/wkit";
import { mpos, mrot, HM, signFace } from "./hkit";
import { SHAFT } from "./street";

export const TUN = { y: -7, w: 2.2, h: 2.1, a: [SHAFT.x, SHAFT.z - SHAFT.w / 2] as [number, number], b: [0, -50] as [number, number] };
export const VAULT = { x0: -9, x1: 9, z0: -58, z1: -42, y: -4.5, top: -0.9 };
export type UnderRefs = { caveIn: THREE.Group; mouthPost: THREE.Object3D; bulbs: THREE.PointLight[] };
const BAR: [number, number, number] = [0.4, 0.064, 0.112]; // a 400 oz bar x1.6 (length, height, width)

/** one trapezoid bar geometry (top smaller than the base, like a Good Delivery bar) */
const barGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= (() => {
  const q = new THREE.BoxGeometry(BAR[0], BAR[1], BAR[2]).translate(0, BAR[1] / 2, 0), p = q.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > BAR[1] / 2) { p.setX(i, p.getX(i) * 0.88); p.setZ(i, p.getZ(i) * 0.78); }
  q.computeVertexNormals(); return q; })(); })();
export const goldM = () => sm("hsGold", () => new THREE.MeshStandardMaterial({ color: "#ffc63a", metalness: 0.55, roughness: 0.3, emissive: "#8a5200", emissiveIntensity: 0.55 }));

export const buildUnder = (R: THREE.Group): UnderRefs => {
  const b = new Batch(), r = rng(1971), wood = pbr("hsTunPlank", "ph_raw_plank_wall", 1.8, "#e8e0d0"), dark = pbr("hsTunSet", "ph_old_planks_02", 1.2, "#b8a890"), mud = pbr("hsTunMud", "brown_mud_02", 2, "#c8a888"), earth = pbr("hsEarth", "aerial_mud_1", 2.5, "#8a6a52");
  const refs: UnderRefs = { caveIn: new THREE.Group(), mouthPost: new THREE.Object3D(), bulbs: [] };
  const S = SHAFT, Y = TUN.y;
  // ---- the shaft: 4 cribbed timber walls (horizontal planks), corner posts, a full ladder, earth behind
  for (let y = Y, i = 0; y < -0.1; y += 0.24, i++) for (const [x0, z0, x1, z1] of [[-1, -1, 1, -0.92], [-1, 0.92, 1, 1], [-1, -1, -0.92, 1], [0.92, -1, 1, 1]] as number[][]) {
    const m = i % 2 ? dark : wood, xa = S.x + x0 * S.w / 2, xb = S.x + x1 * S.w / 2, za = S.z + z0 * S.w / 2, zb = S.z + z1 * S.w / 2;
    if (z0 === -1 && z1 < 0 && y < Y + TUN.h + 0.1) { box(b, m, xa, y, za, S.x - TUN.w / 2 - 0.05, y + 0.22, zb); box(b, m, S.x + TUN.w / 2 + 0.05, y, za, xb, y + 0.22, zb); } // the tunnel portal
    else box(b, m, xa, y, za, xb, y + 0.22, zb); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, dark, S.x + sx * (S.w / 2 - 0.12) - 0.1, Y, S.z + sz * (S.w / 2 - 0.12) - 0.1, S.x + sx * (S.w / 2 - 0.12) + 0.1, 0, S.z + sz * (S.w / 2 - 0.12) + 0.1);
  for (const s of [-1, 1]) rod(b, wood, [S.x - S.w / 2 + 0.3, Y, S.z + 0.5 + s * 0.24], [S.x - S.w / 2 + 0.3, 1.0, S.z + 0.5 + s * 0.24], 0.035, 6);
  for (let y = Y + 0.3; y < 1.0; y += 0.3) rod(b, wood, [S.x - S.w / 2 + 0.3, y, S.z + 0.26], [S.x - S.w / 2 + 0.3, y, S.z + 0.74], 0.025, 6);
  box(b, earth, S.x - S.w / 2 - 0.4, Y - 0.3, S.z - S.w / 2 - 0.4, S.x + S.w / 2 + 0.4, Y, S.z + S.w / 2 + 0.4); // shaft floor
  // ---- the tunnel: along the line a -> b, a frame per 1.2 m bay
  const [ax, az] = TUN.a, [bx, bz] = TUN.b, L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az), W = TUN.w, H = TUN.h;
  const T = (s: number, x = 0, y = 0) => at(ax + Math.sin(yaw) * s + Math.cos(yaw) * x, Y + y, az + Math.cos(yaw) * s - Math.sin(yaw) * x, yaw);
  for (let s = 0; s < L - 1.2; s += 1.2) { const M = T(s);
    for (const sx of [-1, 1]) put(b, new THREE.BoxGeometry(0.18, H, 0.18).translate(sx * (W / 2 - 0.09), H / 2, 0), dark, M);
    put(b, new THREE.BoxGeometry(W + 0.1, 0.2, 0.2).translate(0, H - 0.1, 0), dark, M);
    put(b, new THREE.BoxGeometry(W, 0.08, 1.2).translate(0, H + 0.04, 0.6), wood, M); // roof lagging
    for (const sx of [-1, 1]) put(b, new THREE.BoxGeometry(0.06, H, 1.2).translate(sx * (W / 2 + 0.03), H / 2, 0.6), wood, M); // wall lagging
    put(b, new THREE.BoxGeometry(W + 0.6, 0.3, 1.2).translate(0, -0.15, 0.6), mud, M); // mud floor
    for (const k of [-0.32, 0, 0.32]) put(b, new THREE.BoxGeometry(0.22, 0.04, 1.15).translate(k, 0.02, 0.6), wood, M); // duckboards
    put(b, new THREE.BoxGeometry(0.9, 0.05, 0.12).translate(0, 0.045, 0.6), dark, M); // a cross batten
  }
  // earth shell round the drive (nothing but dirt shows through any gap)
  { const sL = L - 0.9; put(b, new THREE.BoxGeometry(W + 3, 0.25, sL).translate(0, H + 0.245, sL / 2), earth, T(0)); for (const sx of [-1, 1]) put(b, new THREE.BoxGeometry(1.2, H + 0.3, L + 1.6).translate(sx * (W / 2 + 0.66), H / 2, L / 2), earth, T(0));
    put(b, new THREE.BoxGeometry(W + 2, H + 0.4, 0.6).translate(0, H / 2, L + 1.1), earth, T(0)); put(b, new THREE.BoxGeometry(W + 0.6, 0.3, 2.4).translate(0, -0.15, L - 0.3), mud, T(0)); }
  // string bulbs (one cable along the roof edge), point lights every ~9 m; an air hose along the floor; buckets + tools
  const bulbM = glow("hsBulb", "#ffe6c0", 3.2);
  for (let s = 0.6; s < L; s += 2.4) { const p = new THREE.Vector3(0.55, H - 0.32, 0).applyMatrix4(T(s)); const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), bulbM); m.position.copy(p); R.add(m); }
  put(b, new THREE.CylinderGeometry(0.012, 0.012, L, 4).rotateX(Math.PI / 2).translate(0.55, H - 0.25, L / 2), MAT.black(), T(0));
  for (let s = 2.5; s < L; s += 9) { const L1 = new THREE.PointLight("#ffe2b8", 5.5, 10, 1.4); L1.position.copy(new THREE.Vector3(0.3, H - 0.45, 0).applyMatrix4(T(s))); R.add(L1); refs.bulbs.push(L1); }
  { const pts: THREE.Vector3[] = []; for (let s = 0; s <= L; s += 3) pts.push(new THREE.Vector3(-W / 2 + 0.22, 0.12 + 0.03 * Math.sin(s), 0).applyMatrix4(T(s))); put(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.045, 8), std("hsAirHose", { color: "#3a3a34", roughness: 0.8 }), undefined, true); }
  for (const s of [6, 7, 31, 52, 66]) { put(b, new THREE.CylinderGeometry(0.17, 0.14, 0.36, 12, 1, true).translate(0, 0.18, 0), HM.rust(s % 2 ? "#a8acb0" : "#9a9890"), T(s, 0.45)); put(b, lump(s, 0.15, 0.08, 0.15).translate(0, 0.32, 0), earth, T(s, 0.45)); }
  { const pk = T(58, -0.5); rod(b, dark, new THREE.Vector3(0, 0.05, 0).applyMatrix4(pk).toArray() as [number, number, number], new THREE.Vector3(0.1, 1.1, 0.3).applyMatrix4(pk).toArray() as [number, number, number], 0.025, 6); }
  // the working face beyond the vault line is gone (they broke through): the end bay rises into the breach chimney
  const [ex, ez] = [bx, bz], vy = VAULT.y;
  for (const [x0, z0, x1, z1] of [[-1.1, -1.1, 1.1, -0.9], [-1.1, 0.9, 1.1, 1.1], [-1.1, -0.9, -0.9, 0.9], [0.9, -0.9, 1.1, 0.9]]) box(b, earth, ex + x0, Y + H, ez + z0, ex + x1, vy, ez + z1);
  // the ladder: the part above the plate is its own group "hsBreachTop" (set.ts shows it once they have dug through; the hook walks past here)
  const tb = new Batch(), tg = new THREE.Group(); tg.name = "hsBreachTop"; R.add(tg);
  for (const s of [-1, 1]) { rod(b, wood, [ex + 0.6, Y, ez + s * 0.24], [ex + 0.6, vy - 0.15, ez + s * 0.24], 0.035, 6); rod(tb, wood, [ex + 0.6, vy - 0.15, ez + s * 0.24], [ex + 0.6, vy + 0.9, ez + s * 0.24], 0.035, 6); }
  for (let y = Y + 0.3; y < vy + 0.9; y += 0.3) rod(y < vy - 0.15 ? b : tb, wood, [ex + 0.6, y, ez - 0.26], [ex + 0.6, y, ez + 0.26], 0.025, 6);
  tb.build(tg);
  box(b, earth, ex - 1.5, Y - 0.3, ez - 1.5, ex + 1.5, Y, ez + 1.5);
  // ---- the cave-in state + the mouth post Big Smoke pulls (first set at the shaft)
  { const M = T(0.15), g = new THREE.Group(); g.name = "hsMouthPost"; const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, 0.2).translate(0, H / 2, 0), dark); post.castShadow = true; g.add(post); g.applyMatrix4(M.multiply(at(-W / 2 + 0.25, 0, 0.4))); R.add(g); refs.mouthPost = g; }
  { const g = refs.caveIn; g.name = "hsCaveIn"; g.visible = false; const m = earth;
    for (let k = 0; k < 9; k++) { const q = new THREE.Mesh(lump(300 + k, 1.2 + r() * 0.6, 0.9 + r() * 0.8, 1.1 + r() * 0.5, 2, 0.3), m); q.position.set(S.x + (r() - 0.5) * 1.2, Y + 0.3 + k * 0.6, S.z + (r() - 0.5) * 1.2); q.castShadow = q.receiveShadow = true; g.add(q); }
    for (let k = 0; k < 6; k++) { const q = new THREE.Mesh(lump(320 + k, 0.9, 0.8, 1.0, 2, 0.3), m); q.position.copy(new THREE.Vector3((r() - 0.5) * 0.8, 0.5 + r() * 1.0, 0.4 + k * 0.5).applyMatrix4(T(0))); g.add(q); }
    for (let k = 0; k < 5; k++) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.2), dark); q.position.set(S.x + (r() - 0.5) * 1.5, Y + 1 + r() * 3, S.z + (r() - 0.5) * 1.5); q.rotation.set(r() * 2, r() * 3, r() * 2); q.castShadow = true; g.add(q); }
    R.add(g); }
  // ---- the vault
  vault(R, b, r, refs);
  b.build(R);
  return refs;
};

const vault = (R: THREE.Group, b: Batch, r: () => number, refs: UnderRefs) => {
  const { x0, x1, z0, z1, y, top } = VAULT, wallM = HM.plaster("#c4b49a"), floorM = HM.concrete(), ceil = HM.plaster("#c8c0b0"), steel = MAT.steel(), grate = HM.plate("#9a9ea6");
  const hole = { x: TUN.b[0], z: TUN.b[1], r: 0.75 };
  // floor slab with the breach hole (a jagged ring of broken concrete + rebar round it), the grate aisle
  box(b, floorM, x0, y - 0.3, z0, hole.x - hole.r, y, z1); box(b, floorM, hole.x + hole.r, y - 0.3, z0, x1, y, z1);
  box(b, floorM, hole.x - hole.r, y - 0.3, z0, hole.x + hole.r, y, hole.z - hole.r); box(b, floorM, hole.x - hole.r, y - 0.3, hole.z + hole.r, hole.x + hole.r, y, z1);
  box(b, grate, -1.3, y, z0 + 0.3, -hole.r - 0.05, y + 0.03, z1 - 0.3); box(b, grate, hole.r + 0.05, y, z0 + 0.3, 1.3, y + 0.03, z1 - 0.3);
  box(b, grate, -hole.r - 0.05, y, z0 + 0.3, hole.r + 0.05, y + 0.03, hole.z - hole.r - 0.05); box(b, grate, -hole.r - 0.05, y, hole.z + hole.r + 0.05, hole.r + 0.05, y + 0.03, z1 - 0.3);
  // the broken ring + rebar round the breach: its own group "hsBreachRing" (set.ts shows it after the dig); before it a whole
  // floor patch "hsBreachPatch" closes the hole (the hook walks the aisle before anyone has dug, notes 2026-11-18)
  const rb = new Batch(), rg = new THREE.Group(); rg.name = "hsBreachRing"; R.add(rg);
  { const pb = new Batch(), pg = new THREE.Group(); pg.name = "hsBreachPatch"; R.add(pg); box(pb, floorM, hole.x - hole.r - 0.02, y - 0.3, hole.z - hole.r - 0.02, hole.x + hole.r + 0.02, y, hole.z + hole.r + 0.02);
    box(pb, grate, -hole.r - 0.05, y, hole.z - hole.r - 0.05, hole.r + 0.05, y + 0.03, hole.z + hole.r + 0.05); pb.build(pg); }
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, rr = hole.r + 0.12; put(rb, lump(500 + k, 0.28, 0.12, 0.22, 1, 0.35), floorM, at(hole.x + Math.cos(a) * rr, y + 0.02, hole.z + Math.sin(a) * rr, a)); }
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + 0.3; rod(rb, HM.rust("#8a5a3a"), [hole.x + Math.cos(a) * (hole.r + 0.05), y - 0.15, hole.z + Math.sin(a) * (hole.r + 0.05)], [hole.x + Math.cos(a) * (hole.r - 0.25), y + 0.12, hole.z + Math.sin(a) * (hole.r - 0.25)], 0.012, 5); }
  rb.build(rg);
  // walls, ceiling (under the plaza), pillars with hazard stripes, base skirting
  box(b, wallM, x0 - 0.4, y, z0 - 0.4, x1 + 0.4, top, z0); box(b, wallM, x0 - 0.4, y, z0, x0, top, z1 + 0.4); box(b, wallM, x1, y, z0, x1 + 0.4, top, z1 + 0.4);
  box(b, wallM, x0, y, z1, -2.0, top, z1 + 0.4); box(b, wallM, 2.0, y, z1, x1, top, z1 + 0.4); box(b, wallM, -2.0, y + 3.0, z1, 2.0, top, z1 + 0.4);
  box(b, ceil, x0 - 0.4, top, z0 - 0.4, x1 + 0.4, top + 0.4, z1 + 0.4);
  { const teal = HM.paint("#3a7a7e"), edge = HM.paint("#4a4c52"); box(b, teal, x0 - 0.02, y, z0 + 0.02, x0 + 0.02, y + 1.2, z1); box(b, teal, x1 - 0.02, y, z0 + 0.02, x1 + 0.02, y + 1.2, z1); box(b, teal, x0, y, z0 - 0.02, x1, y + 1.2, z0 + 0.02);
    box(b, edge, x0, y, z0, x1, y + 0.012, z0 + 0.5); box(b, edge, x0, y, z0, x0 + 0.5, y + 0.012, z1); box(b, edge, x1 - 0.5, y, z0, x1, y + 0.012, z1); }
  { const cz = z1 + 0.4, ce = z1 + 7; box(b, wallM, -2.4, y, cz, -2.0, y + 3.0, ce); box(b, wallM, 2.0, y, cz, 2.4, y + 3.0, ce); box(b, ceil, -2.4, y + 3.0, cz, 2.4, y + 3.4, ce); box(b, floorM, -2.4, y - 0.3, cz - 0.4, 2.4, y, ce);
    box(b, wallM, -2.4, y, ce, 2.4, y + 3.0, ce + 0.4); box(b, HM.plate("#b8bcc4"), -0.9, y, ce - 0.05, 0.9, y + 2.4, ce); box(b, MAT.black(), -0.02, y, ce - 0.07, 0.02, y + 2.4, ce - 0.05);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1.3), glow("hsTube", "#f4f0e0", 2.4)); t.position.set(0, y + 2.97, cz + 3); R.add(t); }
  const haz = sm("hsHazard", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 256, (c) => { c.fillStyle = "#e8b81e"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#18181c"; for (let k = -4; k < 8; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64 + 32, 0); c.lineTo(k * 64 + 32 + 256, 256); c.lineTo(k * 64 + 256, 256); c.closePath(); c.fill(); } })) }));
  for (const zz of [z0 + 4, z0 + 8, z0 + 12]) for (const s of [-1, 1]) { box(b, wallM, s * 2.9 - 0.3, y, zz - 0.3, s * 2.9 + 0.3, top, zz + 0.3); const p = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.4, 0.62), haz); p.position.set(s * 2.9, y + 0.7, zz); p.receiveShadow = true; R.add(p); }
  for (const [xa, za, xb, zb] of [[x0, z0, x1, z0 + 0.08], [x0, z0, x0 + 0.08, z1], [x1 - 0.08, z0, x1, z1]]) box(b, HM.paint("#5a5450"), xa, y, za, xb, y + 0.18, zb);
  // the cage bays: 3 per side between the pillars, steel posts + mesh panels + a gate (one open on the hole side)
  const meshM = sm("hsCageMesh", () => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: 0.35, map: ctx2tex(canvas(256, 256, (c) => { c.strokeStyle = "#c4c8ce"; c.lineWidth = 5; for (let i = 0; i <= 256; i += 21) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } })) }));
  const panel = (xa: number, za: number, xb: number, zb: number, h = 2.6) => { const Lp = Math.hypot(xb - xa, zb - za), q = new THREE.Mesh(new THREE.PlaneGeometry(Lp, h - 0.1), meshM); q.position.set((xa + xb) / 2, y + 0.1 + (h - 0.1) / 2, (za + zb) / 2); q.rotation.y = Math.atan2(-(zb - za), xb - xa); q.receiveShadow = true; R.add(q);
    rod(b, steel, [xa, y, za], [xa, y + h, za], 0.035, 8); rod(b, steel, [xb, y, zb], [xb, y + h, zb], 0.035, 8); rod(b, steel, [xa, y + h, za], [xb, y + h, zb], 0.025, 6); rod(b, steel, [xa, y + 0.1, za], [xb, y + 0.1, zb], 0.025, 6); };
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const za = z0 + 0.4 + k * 4 + (k ? 0.35 : 0), zb = z0 + 4 * (k + 1) - 0.35; const xi = s * 3.3, xo = s * (Math.abs(s > 0 ? x1 : x0) - 0.2);
    panel(xi, za, xi, za + 1.0); panel(xi, zb - 0.6, xi, zb); panel(xi, za, xo, za); panel(xi, zb, xo, zb);
    const open = s < 0 && k === 2, gate = new THREE.Group(); gate.position.set(xi, 0, za + 1.0); gate.rotation.y = open ? -s * 1.2 : 0; R.add(gate);
    const gq = new THREE.Mesh(new THREE.PlaneGeometry(zb - 0.6 - (za + 1.0), 2.4).translate((zb - 0.6 - (za + 1.0)) / 2, y + 1.3, 0), meshM); gq.rotation.y = -Math.PI / 2; gate.add(gq);
    // gold carts in the bay (2), gold on a 3-shelf rack at the back wall
    for (let c = 0; c < 2; c++) cart(R, b, s * (Math.abs(xo) * 0.5 + 1.6), za + 0.9 + c * 1.6, r, s * 0.05);
    rack(R, b, xo - s * 0.35, (za + zb) / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2, r); }
  // gold carts lining the aisle both sides (the game's vault: walk down an aisle flanked by loaded carts), one gap each side
  for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) { if (k === (sd > 0 ? 6 : 2)) continue; cart(R, b, sd * 1.95, -56.8 + k * 1.7, r, (r() - 0.5) * 0.06); }
  // the round vault door (closed) in the end wall (z0), hinge + bolts + spoked wheel; the steel side door + signs; a CCTV camera
  { const d = new THREE.Group(); d.position.set(0, y + 1.75, z0 + 0.02); R.add(d); const sd = std("hsVaultSteel", { color: "#b8bcc4", metalness: 0.8, roughness: 0.28 });
    d.add(Object.assign(new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.18, 12, 48), sd), { castShadow: true }));
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.35, 48).rotateX(Math.PI / 2).translate(0, 0, 0.12), sd); d.add(disc);
    for (let k = 0; k < 4; k++) d.add(Object.assign(new THREE.Mesh(new THREE.TorusGeometry(0.55 + k * 0.28, 0.02, 6, 48).translate(0, 0, 0.3), MAT.chrome())));
    const wh = new THREE.Group(); wh.position.z = 0.45; d.add(wh); wh.add(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 32), MAT.chrome())); for (let k = 0; k < 3; k++) wh.add(mrot(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), MAT.chrome()), 0, 0, (k / 3) * Math.PI));
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; d.add(mpos(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10).rotateX(Math.PI / 2), MAT.chrome()), Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0.32)); }
    d.add(mpos(new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.8, 0.5), sd), 1.95, 0, 0.2)); }
  box(b, HM.plate("#8a9098"), 5.0, y, z1 - 0.06, 6.4, y + 2.3, z1); box(b, MAT.chrome(), 5.15, y + 1.0, z1 - 0.1, 5.3, y + 1.1, z1 - 0.06);
  const warn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), signFace("warn", 0.9, 0.5, (c, W, H) => { c.fillStyle = "#c4262a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.2}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("AUTHORIZED", W / 2, H * 0.35); c.fillText("PERSONNEL ONLY", W / 2, H * 0.65); }, 512));
  warn.position.set(5.7, y + 1.6, z1 - 0.07); warn.rotation.y = Math.PI; R.add(warn);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), signFace("vault3", 1.2, 0.4, (c, W, H) => { c.fillStyle = "#1e4a9a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.55}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VAULT 3", W / 2, H / 2 + 2); }, 512));
  plate.position.set(-3.2, y + 2.6, z0 + 0.02); R.add(plate);
  { const cam = new THREE.Group(); cam.position.set(x1 - 0.3, top - 0.35, z1 - 0.5); cam.rotation.set(0.35, -2.4, 0); const cm = std("hsCctv", { color: "#e8e8e4", roughness: 0.4 });
    cam.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.42), cm)); cam.add(mpos(new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), glow("hsCctvRed", "#ff2a1a", 2)), 0.06, 0.05, 0.215)); R.add(cam);
    rod(b, cm as unknown as THREE.Material, [x1 - 0.05, top - 0.2, z1 - 0.5], [x1 - 0.3, top - 0.3, z1 - 0.5], 0.02, 6); }
  // strip lights (emissive tubes) along the ceiling + 4 warm-white point lights
  for (const s of [-1, 0, 1]) for (let zz = z0 + 1.5; zz < z1 - 1; zz += 3.2) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1.3), glow("hsTube", "#f4f0e0", 2.4)); t.position.set(s * 4.2, top - 0.05, zz); R.add(t); box(b, HM.paint("#d8d8d4"), s * 4.2 - 0.12, top - 0.04, zz - 0.7, s * 4.2 + 0.12, top, zz + 0.7); }
  for (const [lx, lz] of [[-3, z0 + 4], [3, z0 + 4], [-3, z1 - 4], [3, z1 - 4]]) { const L = new THREE.PointLight("#fff0d8", 3.2, 14, 1.4); L.position.set(lx, top - 0.6, lz); R.add(L); }
};
/** a gold cart: steel tube-rail trolley on casters, a tray of flat-laid bars, push loops both ends (ref: The Big Score) */
const cart = (R: THREE.Group, b: Batch, x: number, z: number, r: () => number, yaw: number) => {
  const y = VAULT.y, M = at(x, y, z, yaw), steel = MAT.steel(), w = 0.78, l = 1.45, ty = 0.62;
  put(b, new THREE.BoxGeometry(w, 0.04, l).translate(0, ty, 0), steel, M);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { put(b, new THREE.CylinderGeometry(0.02, 0.02, ty - 0.1, 6).translate(sx * (w / 2 - 0.03), 0.1 + (ty - 0.1) / 2, sz * (l / 2 - 0.03)), steel, M); put(b, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10).rotateZ(Math.PI / 2).translate(sx * (w / 2 - 0.03), 0.06, sz * (l / 2 - 0.03)), MAT.rubber(), M); }
  for (const sx of [-1, 1]) { put(b, new THREE.CylinderGeometry(0.018, 0.018, l, 6).rotateX(Math.PI / 2).translate(sx * (w / 2), ty + 0.32, 0), steel, M); for (let k = 0; k < 5; k++) put(b, new THREE.CylinderGeometry(0.012, 0.012, 0.32, 5).translate(sx * (w / 2), ty + 0.16, -l / 2 + 0.1 + k * (l - 0.2) / 4), steel, M); }
  for (const sz of [-1, 1]) { const loop = new THREE.TorusGeometry(w / 2, 0.018, 6, 16, Math.PI).rotateX(sz > 0 ? 0 : 0).translate(0, ty + 0.32, sz * (l / 2 + 0.02)); put(b, loop, steel, M); }
  const ms: THREE.Matrix4[] = []; for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { if (layer === 2 && r() < 0.25) continue;
    ms.push(M.clone().multiply(at((j - 2.5) * (BAR[2] + 0.008), ty + 0.02 + layer * (BAR[1] + 0.004), (i - 1) * (BAR[0] + 0.03) + (layer % 2) * 0.02, Math.PI / 2 + (r() - 0.5) * 0.04))); }
  goldInst(R, ms);
};
/** a 3-shelf steel rack of stacked bars against a cage's back wall */
const rack = (R: THREE.Group, b: Batch, x: number, z: number, yaw: number, r: () => number) => {
  const y = VAULT.y, M = at(x, y, z, yaw), steel = HM.plate("#7a8088"), w = 2.4, d = 0.55;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, new THREE.BoxGeometry(0.05, 2.1, 0.05).translate(sx * w / 2, 1.05, sz * d / 2), steel, M);
  const ms: THREE.Matrix4[] = [];
  for (const sy of [0.25, 0.95, 1.65]) { put(b, new THREE.BoxGeometry(w, 0.04, d).translate(0, sy, 0), steel, M);
    for (let i = 0; i < 5; i++) for (let layer = 0; layer < 3; layer++) for (let j = 0; j < 3; j++) ms.push(M.clone().multiply(at((i - 2) * 0.45 + (layer % 2) * 0.05, sy + 0.02 + layer * (BAR[1] + 0.004), (j - 1) * (BAR[2] + 0.02), (r() - 0.5) * 0.04))); }
  goldInst(R, ms);
};
const goldInst = (R: THREE.Group, ms: THREE.Matrix4[]) => { const im = new THREE.InstancedMesh(barGeo(), goldM(), ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; im.name = "hsGoldInst"; /* castShadow off: instanced gold in the sun pass darkened the whole street above (bisected 2026-11-18); the vault has a solid ceiling anyway */ im.computeBoundingSphere(); R.add(im); };
