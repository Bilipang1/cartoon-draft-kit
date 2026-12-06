// Niko long form, DOOM-style SCENE TEST 2 (2026-12-03): the blown-up village bar, built from the Doom rules
// (niko-cartoon/skill-doom/references/STYLE.md). Beat table: niko-cartoon/doom-tests/bar/PLAN.md; blocking + cameras in
// doom_bar_plan.ts (measured by out/niko_doom_bar/m_check.ts.txt). One place, 7 setups, people on twos, camera on ones,
// no outlines, no depth blur, depth from haze layers. No VO yet: made-up word timings.
// Bundle: npx esbuild src/videos/niko/doom_bar.ts --bundle --format=esm --target=es2022 --alias:remotion=./src/engine_bornlore/remotionShim.ts --outfile=../VideoHub/films/niko-doom-bar/niko.js
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mountLive } from "../../engine_bornlore/live";
import type { StoryPlug } from "../../engine_bornlore/plug";
import { timeline, ShotDef, Key } from "../../engine_bornlore/camera";
import { makeMouth, VoiceWord } from "../../engine_bornlore/mouth";
import { LIGHTS, LOOK } from "../../engine_bornlore/lights";
import type { GradeParams } from "../../engine_bornlore/grade";
import { beginStage, Stage, CamInfo } from "../../engine_bornlore/act";
import { doomPut, doomBlink, twos, ARM_REST, DArm, DoomOpts } from "../../engine_bornlore/doom";
import { FPS, V3 } from "../../engine_bornlore/math";
import { NIKO, ROMAN } from "./cast";
import { loadNikoTex } from "./sets/nkit";
import { C, TOTAL, CAM, shotAt, nikoAt, romanAt, SHELF_BOTTLE, CRATE, STOOL, CASE_SPOT, easeOut } from "./doom_bar_plan";

const SUN: V3 = [0.62, 0.5, 0.6];
const SHOTS: ShotDef[] = [1, 2, 3, 4, 5, 6, 7].map((id) => {
  const a = [C.s1, C.s2, C.s3, C.s4, C.s5, C.s6, C.s7, C.end];
  return { id, a: a[id - 1], b: a[id], light: "golden", place: "plain", sunW: SUN };
});
const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s) => [s.id, [{ f: s.a, s: CAM[s.id] }]]));
const TL = timeline({ SHOTS, CAMS, WHIP_CUTS: {}, WHIPS: [], xfade: 0, KICKS: [], YAW: {}, FLY_WIN: {},
  DOF: SHOTS.map((s) => ({ id: s.id, f: s.a, cInf: 0, focus: () => [1, 1.4, 0] as V3 })) });

// the narrator's line (made-up timings); the characters don't talk
const WORDS: VoiceWord[] = [];
const { visemeAt, lineWords } = makeMouth(WORDS, "0".repeat(TOTAL));

// ---------------- acting: people on twos; one gesture per phrase, key pose then hold ----------------
const k4 = (f: number, a: number, n = 4) => easeOut((f - a) / n); // a key pose reached in n frames (2 drawings on twos)
const mixArm = (a: DArm, b: DArm, k: number): DArm => ({ ...(k > 0.5 ? b : a), h: [a.h[0] + (b.h[0] - a.h[0]) * k, a.h[1] + (b.h[1] - a.h[1]) * k], bend: (a.bend ?? 0) + ((b.bend ?? 0) - (a.bend ?? 0)) * k });
const REST_N: DArm = { h: [0.06, 0.97], bend: 0.04 }, REST_R: DArm = { h: [0.12, 0.95], bend: 0.07 };
const CASE: DArm = { h: [0.1, 0.98], bend: 0.05, prop: "case" };
const LAP: DArm = { h: [0.16, 0.66], bend: 0.08 }; // seated: hands flat on the seat beside the hips (doll posture)
const FLY = { a: 250, b: 257 }; // the handover: the bottle flies on ones between the hands
const HAND_R: V3 = [0.1, 0.63, -0.28], HAND_N: V3 = [-0.09, 0.6, -0.34];

const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const f = Math.max(twos(f0), SHOTS[id - 1].a), out: Stage = { places: [], fx: [], sacks: [] };
  beginStage("golden", f0 / FPS, id, cam);
  const n = nikoAt(f), r = romanAt(f);
  let N: DoomOpts, R: DoomOpts;
  if (id <= 3) {
    // walk in (shot 1): step on twos, 8 f per step, steps shrink to a dead stop on "leaves"; opposite arm swings a little
    const amp = (lag: number) => Math.max(0, 1 - easeOut((f - lag) / 34)) ** 0.6;
    const ph = (lag: number) => Math.sin(((f - lag) / 8) * Math.PI);
    const sN = f < C.s2 ? ph(0) * amp(0) : 0, sR = f < C.s2 ? ph(3) * amp(3) : 0;
    const swing = (d: DArm, k: number): DArm => ({ ...d, h: [d.h[0] + 0.05 * k, d.h[1]] });
    const back = id === 2;
    // shot 3: shock swaps on "blown" (Niko f88, Roman 4 f later); Roman sags to sad inside a blink (f106), Niko sets his jaw (blink f116)
    N = { expr: id === 3 ? (f < 88 ? "neutral" : f < 116 ? "shock" : "stern") : "neutral", blink: doomBlink(f, [20, 116]), look: id === 3 ? 0.35 : 0,
      turn: back ? -8 : 6, headTilt: id === 3 && f >= 116 ? -3 : 2, seed: 5, step: sN, back,
      arms: { l: swing(REST_N, -sN), r: swing(REST_N, sN) }, bob: id === 3 && f >= 90 && f < 100 ? -0.02 : 0 };
    R = { expr: id === 3 ? (f < 92 ? "neutral" : f < 108 ? "shock" : "sad") : "smile", blink: doomBlink(f, [8, 106]), look: id === 3 ? -0.3 : 0,
      turn: back ? 10 : -8, headTilt: id === 3 && f >= 108 ? 5 : -3, seed: 2, step: sR, back,
      arms: { l: swing(REST_R, -sR), r: CASE } };
  } else if (id <= 5) {
    // shot 5: skipped to the result, the bottle already up; grin on "survived" (f166), held; blink f182
    N = { expr: "neutral", look: 0.5, turn: 20, seed: 5, arms: { l: REST_N, r: REST_N } };
    const up: DArm = { h: [0.22, -0.66], bend: 0.14, prop: "bottle" };
    R = { expr: f < 166 ? "smile" : "grin", blink: doomBlink(f, [182]), look: 0.25, turn: -12, headTilt: f >= 168 ? 6 : 3, seed: 2,
      arms: { l: REST_R, r: up }, bob: f >= 168 && f < 176 ? -0.02 : 0 };
  } else {
    // seated (doll posture). Shot 7: Roman offers the bottle (f244), it flies 250-257, Niko drinks on "together" (f262), both soften
    const offer = id === 7 ? k4(f, 244) * (1 - k4(f, FLY.a + 2)) : 0;
    const rL: DArm = mixArm({ ...LAP, prop: f < FLY.a ? "bottle" : undefined, h: [0.1, 0.6] }, { h: [0.55, 0.32], bend: 0.05, prop: f < FLY.a ? "bottle" : undefined }, offer);
    const reach = id === 7 ? k4(f, 246) : 0, drink = id === 7 ? k4(f, 262, 6) : 0;
    const nRreach = mixArm(LAP, { h: [0.45, 0.38], bend: 0.05, open: f < FLY.b }, reach);
    const nR: DArm = f >= FLY.b ? mixArm({ ...nRreach, prop: "bottle" }, { h: [-0.2, -0.5], bend: 0.22, prop: "bottle", propRot: -125 }, drink) : nRreach;
    N = { sit: true, expr: id === 6 ? "sad" : f < 270 ? "neutral" : "smile_closed", blink: doomBlink(f, [212, 240, 290]), look: id === 6 ? 0.55 : 0.3,
      turn: 18, headTilt: -14 * drink + 2, seed: 5, arms: { l: LAP, r: nR } };
    R = { sit: true, expr: id === 6 ? "sad" : f < 262 ? "smile" : "smile_closed", blink: doomBlink(f, [224, 266]), look: -0.4,
      turn: -18, headTilt: 4, seed: 2, arms: { l: rL, r: LAP }, bob: id === 7 && f >= 246 && f < 252 ? -0.012 : 0 };
    if (id === 7 && f0 >= FLY.a && f0 < FLY.b) { // the bottle in flight, on ones, a small arc
      const u = (f0 - FLY.a) / (FLY.b - FLY.a), p = HAND_R.map((v, i) => v + (HAND_N[i] - v) * u) as V3;
      out.fx.push({ key: "flyBottle", cw: 64, ch: 160, draw: drawBottle, x: p[0], y: p[1] + 0.14 * Math.sin(u * Math.PI), z: p[2] + 0.05, w: 0.09, h: 0.24, rot: -0.6 * u });
    }
  }
  doomPut(out, cam, NIKO, "niko", ...n, N);
  doomPut(out, cam, ROMAN, "roman", ...r, R);
  // shot 4: a glint pops on the glass (starburst: 3 f grow, ~12 f shrink, on ones)
  if (id === 4) { const u = f0 - 141; if (u >= 0 && u < 15) { const s = u < 3 ? (u + 1) / 3 : 1 - (u - 3) / 12; out.fx.push({ key: "glint", cw: 128, ch: 128, draw: drawGlint, x: SHELF_BOTTLE[0] - 0.02, y: SHELF_BOTTLE[1] + 0.13, z: SHELF_BOTTLE[2] + 0.06, w: 0.12 * s, h: 0.12 * s, soft: true }); } }
  // smoke wisps rising off the rubble (flat soft puffs, on ones, each its own rate)
  WISPS.forEach(([x, z, sp], i) => { for (let k = 0; k < 3; k++) {
    const u = (((f0 * sp) / 120 + k / 3 + i * 0.17) % 1), a = Math.round((u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8) * 6);
    if (a > 0) out.fx.push({ key: `wisp${a}`, cw: 128, ch: 128, draw: (p) => drawPuff(p, a / 6), x: x + Math.sin(u * 4 + i) * 0.12, y: 0.35 + u * 2.4, z, w: 0.5 + u * 0.9, h: 0.5 + u * 0.9, soft: true });
  } });
  return out;
};
const WISPS: [number, number, number][] = [[-2.6, -2.2, 0.9], [2.7, -1.6, 1.1], [-1.8, 1.4, 0.8], [3.1, 1.5, 1.0]];
const drawBottle = (p: { g: CanvasRenderingContext2D }) => { const g = p.g; g.fillStyle = "#d6e8e6"; g.beginPath(); g.roundRect(14, 50, 36, 104, 10); g.fill(); g.fillRect(25, 8, 14, 46); g.fillStyle = "#c8443a"; g.fillRect(14, 92, 36, 22); g.fillStyle = "#fff"; g.fillRect(20, 60, 4, 24); };
const drawGlint = (p: { g: CanvasRenderingContext2D }) => { const g = p.g; g.fillStyle = "#fffef2"; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 9 : 62; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); };
const drawPuff = (p: { g: CanvasRenderingContext2D }, a: number) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, `rgba(196,186,184,${0.42 * a})`); gr.addColorStop(1, "rgba(196,186,184,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };

// ---------------- world: the ruined bar, flat-painted low-poly, no outlines ----------------
const M = new Map<string, THREE.Material>();
const mat = (c: string, emissive = 0) => { const k = `${c}|${emissive}`; let m = M.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, metalness: 0, flatShading: true, emissive: emissive ? c : "#000000", emissiveIntensity: emissive }); M.set(k, m); } return m; };
let sn = 23; const rnd = () => { sn = (sn * 16807) % 2147483647; return sn / 2147483647; };
type G = THREE.Object3D;
const bx = (R: G, c: string, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, r = 0.02, rx = 0, rz = 0) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat(c));
  m.position.set(x, y + h / 2, z); m.rotation.set(rx, ry, rz); m.receiveShadow = true; R.add(m); return m; };
const cyl = (R: G, c: string, r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 9, e = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat(c, e)); m.position.set(x, y + h / 2, z); m.rotation.y = rnd() * 3; m.receiveShadow = true; R.add(m); return m; };
const card = (R: G, c: string, w: number, h: number, x: number, y: number, z: number, o = 1, ry = 0, rz = 0, basic = true) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: true }) : mat(c));
  m.position.set(x, y, z); m.rotation.set(0, ry, rz); R.add(m); return m; };
const decal = (R: G, c: string, w: number, h: number, x: number, z: number, rot: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 9), mat(c));
  m.scale.set(w, h, 1); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, 0.004 + rnd() * 0.003, z); m.receiveShadow = true; R.add(m); return m; };
/** a faceted rock / rubble lump: an icosahedron with jittered corners (8-20 facets) */
const lump = (R: G, c: string, s: number, x: number, z: number, sy = 0.6) => { const g = new THREE.IcosahedronGeometry(1, 0), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * (0.8 + rnd() * 0.4), a.getY(i) * (0.8 + rnd() * 0.4), a.getZ(i) * (0.8 + rnd() * 0.4));
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat(c)); m.scale.set(s, s * sy, s * (0.8 + rnd() * 0.4)); m.position.set(x, s * sy * 0.45, z); m.rotation.y = rnd() * 6;
  m.receiveShadow = true; R.add(m); return m; };
/** a broken wall from x0..x1 (or along z) with a jagged top: columns of plaster on a brick core, the brick showing in the breaks */
const ruinWall = (R: G, a: [number, number], b: [number, number], hMax: number, hMin: number, holes: [number, number][] = []) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.32), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, d = t * L; if (holes.some(([h0, h1]) => d > h0 && d < h1)) continue;
    const h = hMin + (hMax - hMin) * (0.5 + 0.5 * Math.sin(i * 1.7 + a[0])) * (0.75 + rnd() * 0.25), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    const plaster = rnd() < 0.8, col = plaster ? ["#e4e2da", "#d6dadc", "#e8e4d8"][i % 3] : "#b0705a";
    bx(R, col, L / n + 0.01, h, 0.26, x, 0, z, -ang, 0.015);
    if (plaster && rnd() < 0.45) bx(R, "#a8644e", L / n * 0.7, 0.1 + rnd() * 0.25, 0.28, x, h - 0.2 - rnd() * 0.3, z, -ang, 0.01); // exposed brick in the break
  } };
type S = { motes: THREE.InstancedMesh; shelfBottle: THREE.Object3D; caseA: THREE.Object3D; caseB: THREE.Object3D; lamp: THREE.Object3D; beam: THREE.Mesh };

const buildSet = (R: THREE.Object3D): S => {
  const g = new THREE.Group(); g.name = "bar"; R.add(g);
  // ground: dusty lane outside, the old tiled floor inside (two-tone tiles, some missing), scorch marks
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#b8a890")); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  for (let i = 0; i < 26; i++) for (let k = 0; k < 21; k++) { if (rnd() < 0.12) continue; const x = -3.85 + i * 0.3, z = -3.3 + k * 0.3; if (x > 3.9 || z > 2.85) continue;
    bx(g, (i + k) % 2 ? "#6f8a78" : "#d6ceb6", 0.29, 0.03, 0.29, x + (rnd() - 0.5) * 0.02, 0, z + (rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.06, 0.006); }
  for (const [x, z, w, h] of [[-1.6, -1.8, 2.2, 1.4], [2.2, 0.6, 1.6, 1.2], [0.2, 1.4, 1.2, 0.8]]) decal(g, "#5a4a46", w, h, x, z, rnd() * 3);
  for (let i = 0; i < 30; i++) decal(g, rnd() < 0.5 ? "#b8a07e" : "#a88e6c", 0.4 + rnd() * 1.2, 0.3 + rnd() * 0.7, -12 + rnd() * 24, 3.6 + rnd() * 14, rnd() * 3); // ruts + patches outside
  // walls: back (blown hole at the left), sides broken down, front with the doorway (x 0.7..2.5)
  ruinWall(g, [-4, -3.5], [4, -3.5], 3.0, 1.2, [[0.6, 2.6]]);
  ruinWall(g, [-4, 3], [-4, -3.5], 2.2, 0.5); ruinWall(g, [4, -3.5], [4, 3], 2.6, 0.8, [[3.4, 4.8]]);
  ruinWall(g, [-4, 3], [0.7, 3], 2.4, 0.9); ruinWall(g, [2.5, 3], [4, 3], 2.8, 1.6);
  bx(g, "#6a4a34", 1.95, 0.18, 0.3, 1.6, 2.3, 3, 0, 0.02, 0, 0.04); // the door lintel, sagging
  // fallen roof: charred beams leaning in, broken roof tiles everywhere
  const beam = (x: number, z: number, L: number, ry: number, rz: number, y = 0) => bx(g, rnd() < 0.5 ? "#4a3a32" : "#5a4436", L, 0.16, 0.18, x, y, z, ry, 0.03, 0, rz);
  beam(-2.4, -2.6, 3.6, 0.3, 0.42, 0.65); beam(2.9, -1.2, 3.2, -1.1, -0.36, 0.5); beam(-3.0, 1.5, 3.0, 1.3, 0.3, 0.4); beam(1.8, -2.9, 2.4, 0.1, 0.05);
  beam(-1.2, 2.2, 2.0, 0.6, 0.02); beam(3.2, 2.2, 2.6, 0.9, 0.5, 0.6);
  for (let i = 0; i < 70; i++) { const x = -3.8 + rnd() * 7.6, z = -3.3 + rnd() * 6.1; if (Math.hypot(x - 0.05, z + 0.5) < 1.25 || (x > 0.6 && x < 2.6 && z > 1.6)) continue;
    bx(g, rnd() < 0.6 ? "#b4604a" : "#9a5040", 0.22, 0.025, 0.3, x, 0.02 + rnd() * 0.06, z, rnd() * 6, 0.008, (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.6); }
  // rubble heaps along the walls (faceted lumps, plaster + brick + stone), never the same size twice
  for (let i = 0; i < 46; i++) { const side = i % 4, t = rnd(); const x = side === 0 ? -3.9 + t * 7.8 : side === 1 ? -3.55 + rnd() * 0.7 : side === 2 ? 3.55 - rnd() * 0.7 : -3.9 + t * 7.8;
    const z = side === 0 ? -3.25 + rnd() * 0.7 : side === 3 ? 2.6 - rnd() * 0.5 : -3.2 + t * 5.8; if (x > 0.5 && x < 2.6 && z > 2) continue;
    lump(g, ["#d8ccb6", "#b8ac98", "#a8644e", "#c8bca4"][i % 4], 0.12 + rnd() * 0.32, x, z); }
  for (let i = 0; i < 9; i++) lump(g, "#cfc2aa", 0.05 + rnd() * 0.08, -1.4 + rnd() * 2.8, -1.3 + rnd() * 1.6, 0.7); // small stones near the seats
  // the bar counter, half smashed; stools knocked over; a table on its side
  bx(g, "#7a4a30", 2.2, 1.0, 0.5, -2.0, 0, -2.4, 0.05, 0.03); bx(g, "#5e3624", 2.35, 0.06, 0.62, -2.0, 1.0, -2.4, 0.05, 0.02);
  bx(g, "#7a4a30", 0.9, 0.55, 0.5, -0.55, 0, -2.45, 0.3, 0.03, 0, 0.35); // the broken end, tipped
  for (const [x, z, rz] of [[-1.2, -1.6, 1.4], [-2.8, -1.4, 0]]) { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.set(0, rnd() * 3, rz); g.add(s);
    cyl(s, "#6a4028", 0.17, 0.17, 0.05, 0, 0.62, 0); for (let k = 0; k < 3; k++) { const l = cyl(s, "#4a2e1c", 0.02, 0.025, 0.62, Math.cos(k * 2.1) * 0.12, 0, Math.sin(k * 2.1) * 0.12, 5); l.rotation.y = 0; } }
  const tb = new THREE.Group(); tb.position.set(2.6, 0, -0.4); tb.rotation.set(0, 0.5, Math.PI / 2); g.add(tb); cyl(tb, "#8a5a38", 0.45, 0.45, 0.05, -0.05, 0.75, 0, 12); cyl(tb, "#5a3a24", 0.04, 0.05, 0.75, 0, 0, 0, 6);
  // the one standing shelf against the back wall, its planks crooked; broken bottles on the floor; the surviving bottle
  for (const s of [-1, 1]) bx(g, "#5a3a26", 0.06, 1.9, 0.26, 0.62 + s * 0.62, 0, -3.25);
  for (const [y, rz] of [[0.9, 0.02], [1.3, -0.015], [1.75, 0.05]]) bx(g, "#6a4430", 1.3, 0.035, 0.28, 0.62, y, -3.25, 0, 0.008, 0, rz);
  bx(g, "#5a3a26", 1.36, 0.08, 0.3, 0.62, 1.9, -3.25, 0, 0.01);
  for (const [x, h, c] of [[0.15, 0.08, "#6a8a6a"], [1.05, 0.05, "#8aa0a8"], [0.4, 0.06, "#7a6a4a"]] as [number, number, string][]) bx(g, c, 0.07, h, 0.07, x, 0.935, -3.25, rnd(), 0.01); // stumps of smashed bottles
  bx(g, "#e8e0cc", 0.2, 0.14, 0.02, 1.0, 1.335, -3.34, -0.05, 0.004, 0, 0.12); // a postcard leaning on the shelf
  const sb = new THREE.Group(); sb.position.set(...SHELF_BOTTLE); g.add(sb);
  const glass = new THREE.MeshStandardMaterial({ color: "#cfe6e4", roughness: 0.25, flatShading: true, emissive: "#6a8a88", emissiveIntensity: 0.35 });
  const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 10), glass); bb.position.y = 0.1; sb.add(bb);
  const bn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.03, 0.11, 10), glass); bn.position.y = 0.255; sb.add(bn);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.0465, 0.0465, 0.06, 10), mat("#c8443a")); lb.position.y = 0.09; sb.add(lb);
  for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.08 - i * 0.04), new THREE.MeshBasicMaterial({ color: "#ffffff" })); s.position.set(-0.02 + i * 0.014, 0.16, 0.047); sb.add(s); }
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.02 + rnd() * 0.03, 3), mat(["#9ac0b8", "#6a8a6a", "#c8dcd8"][i % 3])); s.rotation.set(-Math.PI / 2, 0, rnd() * 6);
    s.position.set(-0.2 + rnd() * 1.7, 0.012, -2.95 + rnd() * 0.6); g.add(s); }
  // a fallen sign board with the bar's name (text lives on props)
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const cg = cv.getContext("2d")!;
  cg.fillStyle = "#2f4a3a"; cg.fillRect(0, 0, 512, 128); cg.fillStyle = "#e8d8a8"; cg.font = "bold 78px Georgia"; cg.textAlign = "center"; cg.fillText("KAFANA", 256, 92);
  cg.fillStyle = "#3a2e28"; cg.beginPath(); cg.ellipse(430, 40, 70, 40, 0.3, 0, 7); cg.fill(); // a scorch eating the corner
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.33, 0.04), [mat("#2a3a30"), mat("#2a3a30"), mat("#2a3a30"), mat("#2a3a30"), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cv), roughness: 1, flatShading: true }), mat("#2a3a30")]);
  ((sign.material as THREE.MeshStandardMaterial[])[4].map as THREE.Texture).colorSpace = THREE.SRGBColorSpace;
  sign.position.set(-2.3, 0.42, 1.9); sign.rotation.set(-0.25, Math.PI + 0.12, 0.08);  g.add(sign);
  // a framed picture hanging crooked on the back wall; a calendar; a dart board
  bx(g, "#5a3a24", 0.5, 0.4, 0.03, -2.6, 1.55, -3.35, 0, 0.008, 0, 0.18); card(g, "#7fa0a0", 0.4, 0.3, -2.6, 1.75, -3.33, 1, 0, 0.18);
  card(g, "#efe6d0", 0.3, 0.42, 2.9, 1.5, -3.36, 1, 0, -0.05); card(g, "#c84a3a", 0.3, 0.08, 2.9, 1.67, -3.355, 1, 0, -0.05);
  cyl(g, "#3a3a32", 0.2, 0.2, 0.03, -1.4, 1.5, -3.35, 14).rotation.set(Math.PI / 2, 0, 0);
  // the two seats in the clearing: an upturned crate (Niko) + a stool (Roman); Roman's suitcase
  bx(g, "#a8844e", 0.8, 0.32, 0.42, CRATE[0], 0, CRATE[2], 0.15, 0.015); bx(g, "#8a6a3a", 0.82, 0.03, 0.44, CRATE[0], 0.32, CRATE[2], 0.15, 0.006);
  cyl(g, "#7a4a2e", 0.36, 0.36, 0.05, STOOL[0], 0.3, STOOL[2], 12); for (let k = 0; k < 3; k++) { const l = cyl(g, "#4a2e1c", 0.022, 0.026, 0.3, STOOL[0] + Math.cos(k * 2.1 + 0.4) * 0.26, 0, STOOL[2] + Math.sin(k * 2.1 + 0.4) * 0.26, 5); l.rotation.y = 0; }
  const suit = () => { const c = new THREE.Group(); bx(c, "#8a5a36", 0.42, 0.3, 0.13, 0, 0, 0, 0, 0.03); bx(c, "#5a3a22", 0.03, 0.31, 0.14, -0.12, 0, 0); bx(c, "#5a3a22", 0.03, 0.31, 0.14, 0.12, 0, 0); g.add(c); return c; };
  const caseA = suit(); caseA.position.set(1.6, 0, 2.2); caseA.rotation.y = 0.4;
  const caseB = suit(); caseB.position.set(...CASE_SPOT); caseB.rotation.set(0, -0.3, 0);
  // a broken lamp hanging from the leaning beam on its wire: it sways (something always moves)
  const lamp = new THREE.Group(); lamp.position.set(-1.3, 2.35, -1.9); g.add(lamp);
  cyl(lamp, "#2a2a2a", 0.006, 0.006, 0.6, 0, -0.6, 0, 4); const shade = cyl(lamp, "#4a5a4a", 0.06, 0.16, 0.12, 0, -0.72, 0, 9); shade.rotation.x = 0.2;
  // outside: the lane, a fence, plum trees as 2-3-plane cut-outs, the other houses (white walls, red roofs), haze layers
  const tree = (x: number, z: number, s: number) => { cyl(g, "#5a4030", 0.06 * s, 0.09 * s, 1.4 * s, x, 0, z, 6);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 * s, 0), mat(["#6a8a4a", "#5e7e44", "#76944e"][k])); c.position.set(x + (k - 1) * 0.4 * s, 1.6 * s + (k % 2) * 0.3 * s, z + (rnd() - 0.5) * 0.4); c.scale.y = 0.8; g.add(c); } };
  for (const [x, z, s] of [[-6, 6, 1.1], [5.5, 7.5, 1.3], [-9, -6, 1.5], [8, -7, 1.2], [0.5, 11, 1.0], [-3.2, 9, 0.9]]) tree(x, z, s);
  for (let i = 0; i < 14; i++) { const x = -7 + i * 0.5; bx(g, "#9a7a56", 0.08, 0.9 + rnd() * 0.2, 0.05, x, 0, 6.2 + (rnd() - 0.5) * 0.06, 0, 0.01, 0, (rnd() - 0.5) * 0.12); }
  bx(g, "#9a7a56", 7, 0.06, 0.04, -3.75, 0.62, 6.22, 0, 0.01);
  const house = (x: number, z: number, w: number, d: number, ry: number) => { const hg = new THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = ry; g.add(hg);
    bx(hg, ["#efe6d4", "#e8dcc4", "#f2eadb"][Math.floor(rnd() * 3)], w, 2.6, d, 0, 0, 0, 0.04);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.56, 1.3, 4), mat("#b8583e")); roof.position.y = 3.25; roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.4, 1, d / Math.hypot(w, d) * 1.4); hg.add(roof);
    bx(hg, "#5a6a5a", 0.5, 0.7, 0.04, -w / 4, 1.2, d / 2 + 0.01); bx(hg, "#6a4a32", 0.6, 1.4, 0.04, w / 4, 0, d / 2 + 0.01); };
  house(-5, 13, 5, 4, Math.PI); house(4, 15, 6, 4.5, Math.PI + 0.1); house(-12, 9, 5, 4, Math.PI / 2); house(10, -12, 6, 5, 0.2); house(-8, -14, 5, 4.5, -0.1); house(13, 4, 5, 4, -Math.PI / 2);
  // far layers: hill silhouettes, each paler + bluer with distance (depth from haze, no blur), all round the village
  const ring = (r: number, col: string, h: number, n: number, o: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, hh = h * (0.6 + rnd() * 0.6);
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 7, 0, Math.PI), new THREE.MeshBasicMaterial({ color: col, transparent: o < 1, opacity: o, fog: false, depthWrite: false }));
    m.scale.set(r * 0.42, hh, 1); m.position.set(Math.sin(a) * r, -0.5, Math.cos(a) * r); m.rotation.y = a + Math.PI; m.renderOrder = -1 + r / 1000; g.add(m); } };
  ring(260, "#b9b4c8", 60, 9, 0.9); ring(170, "#a6a4b4", 40, 11, 0.95); ring(95, "#8e9a8e", 22, 13, 1);
  // the warm beam through the blown wall: a flat translucent wedge (STYLE §4 god-rays), onto the shelf and the seats
  const bgeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.2, 3.6, -4.2), new THREE.Vector3(1.9, 3.6, -4.2), new THREE.Vector3(1.6, 0, 0.2), new THREE.Vector3(-0.9, 0, 0.0)]);
  bgeo.setIndex([0, 1, 2, 0, 2, 3]);
  const beamM = new THREE.Mesh(bgeo, new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  g.add(beamM);
  // dust motes: 2-3 px specks drifting in the beam, on ones
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 4, 3), new THREE.MeshBasicMaterial({ color: "#fff2cc", transparent: true, opacity: 0.8 }), 110); motes.frustumCulled = false; g.add(motes);
  return { motes, shelfBottle: sb, caseA, caseB, lamp, beam: beamM };
};
const dummy = new THREE.Object3D();
const poseSet = (s: S, _id: number, f: number) => {
  for (let i = 0; i < 110; i++) { const a = i * 12.9898, sp = 0.003 + (Math.sin(a) * 0.5 + 0.5) * 0.005;
    dummy.position.set(-1.8 + ((i * 0.613) % 4.2) + Math.sin(f * sp * 2 + a) * 0.18, 0.3 + (((i * 0.377) % 2.6) + f * sp * 0.4) % 2.8, -3.0 + ((i * 0.291) % 4.6));
    dummy.updateMatrix(); s.motes.setMatrixAt(i, dummy.matrix); }
  s.motes.instanceMatrix.needsUpdate = true;
  const id = shotAt(f);
  s.shelfBottle.visible = f < C.s5; // Roman has it from shot 5 on
  s.caseA.visible = id === 4 || id === 5; s.caseB.visible = id >= 6; // in his hand in shots 1-3
  s.lamp.rotation.z = 0.09 * Math.sin(f * 0.11) + 0.03 * Math.sin(f * 0.27); s.lamp.rotation.x = 0.05 * Math.sin(f * 0.07 + 1);
  (s.beam.material as THREE.MeshBasicMaterial).opacity = 0.09 + 0.015 * Math.sin(f * 0.05);
};

const film = (p: Partial<GradeParams>): GradeParams => ({ ky: [0.03, 0.1, 0.24, 0.5, 0.75, 0.9, 1], sat: [0.95, 1.02, 0.95], tintS: [0.02, 0.0], tintM: [0.004, -0.002], tintH: [-0.006, 0.01], vig: [0.3, 0.24], ...p });
const P: StoryPlug<S> = {
  TOTAL, SHOTS, CAMS, tl: TL, frame: [1920, 1080], mouth: { visemeAt, lineWords }, captionAt: () => undefined, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, KEEP_NEAR: ["bar"],
  post: { ink: false, lens: false }, // STYLE §4: no outlines, no depth blur
  look: { // the bar_ruins plan (SETS.md 6): grey-violet dusk, one warm break; Doom: one soft key + strong ambient
    lights: { golden: { ...LIGHTS.golden, lit: [1.22, 1.12, 1.04], shade: [0.62, 0.62, 0.76], lift: [0.08, 0.08, 0.12], sunI: 2.6, sunCol: "#ffd6aa", hemiI: 0.8, actorShadow: false } },
    world: { golden: { ...LOOK.golden, sat: 0.88, sky: { c: ["#f0c49a", "#d8b0a0", "#a8a0b8", "#7c80a0", "#5a6082"], e: [0, 4, 10, 20, 40] } } },
    grades: { golden: film({}) }, gradeStrength: { golden: 1 }, volumetricBy: { golden: 0 },
  },
};

mountLive(P, { preload: loadNikoTex });
