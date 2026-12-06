// Niko long-form SAMPLE in the DOOM style (2026-12-03), built from skill doom-long-form (niko-cartoon/skill-doom):
// 5 s, 16:9, Roman greets Niko in his cockroach apartment. Doom body (engine_bornlore/doom.ts) under our head3d heads,
// a flat low-poly set with bevels, NO outlines, NO depth blur, haze layers in the window, dust motes on ones.
//   1 two-shot (0-53)   Roman: "Niko! Cousin!"            arms up on "Niko!" (arms, body 2 f later)
//   2 MCU Roman (53-108) "Welcome to the American dream!"  name card "roman" + hand arrow, arms open on "dream", tail
//   3 CU Niko (108-132)  deadpan, locked; blink, reopens looking right, flatter face
//   4 insert (132-150)   the payoff: a cockroach crawling across the stained wallpaper
// No VO yet: the mouth runs on made-up word timings.
// Bundle: npx esbuild src/videos/niko/doom_sample.ts --bundle --format=esm --target=es2022 --alias:remotion=./src/engine_bornlore/remotionShim.ts --outfile=../VideoHub/films/niko-doom-sample/niko.js
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mountLive } from "../../engine_bornlore/live";
import type { StoryPlug } from "../../engine_bornlore/plug";
import { timeline, ShotDef, Key } from "../../engine_bornlore/camera";
import { makeMouth, VoiceWord } from "../../engine_bornlore/mouth";
import { LIGHTS, LOOK } from "../../engine_bornlore/lights";
import type { GradeParams } from "../../engine_bornlore/grade";
import { beginStage, Stage, CamInfo } from "../../engine_bornlore/act";
import { doomPut, doomBlink, twos, ARM_REST, DArm } from "../../engine_bornlore/doom";
import { FPS, V3 } from "../../engine_bornlore/math";
import { NIKO, ROMAN } from "./cast";
import { loadNikoTex } from "./sets/nkit";

const C = { two: 0, roman: 53, niko: 108, roach: 132, end: 150 }, TOTAL = C.end;
const SUN: V3 = [0.35, 0.6, -0.72];
const SHOTS: ShotDef[] = [
  { id: 1, a: C.two, b: C.roman, light: "interior", place: "plain", sunW: SUN },
  { id: 2, a: C.roman, b: C.niko, light: "interior", place: "plain", sunW: SUN },
  { id: 3, a: C.niko, b: C.roach, light: "interior", place: "plain", sunW: SUN },
  { id: 4, a: C.roach, b: C.end, light: "interior", place: "plain", sunW: SUN },
];

// ---------------- the line (made-up timings, s) ----------------
const WORDS: VoiceWord[] = [
  { w: "Niko!", s: 0.3, e: 0.75 }, { w: "Cousin!", s: 0.85, e: 1.45 },
  { w: "Welcome", s: 1.85, e: 2.25 }, { w: "to", s: 2.27, e: 2.37 }, { w: "the", s: 2.39, e: 2.49 },
  { w: "American", s: 2.52, e: 3.02 }, { w: "dream!", s: 3.06, e: 3.5 },
];
const MOUTH = Array.from({ length: TOTAL }, (_, f) => {
  const w = WORDS.find((x) => f >= Math.round(x.s * FPS) && f < Math.round(x.e * FPS)); if (!w) return "0";
  const u = (f / FPS - w.s) / (w.e - w.s); return String(u < 0.15 || u > 0.85 ? 1 : /!$/.test(w.w) ? 3 : 2);
}).join("");
const { visemeAt, lineWords } = makeMouth(WORDS, MOUTH);

// ---------------- blocking (room x -2.3..2.3, z -1.7..1.6, lens on the +z side) ----------------
const ROM: V3 = [-0.55, 0, -0.55], NIK: V3 = [0.62, 0, -0.4];
const HEAD = 1.45, head = (p: V3): V3 => [p[0], p[1] + HEAD, p[2]];
const ROACH0: V3 = [1.05, 1.95, -1.66];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// STYLE §3: drift moves are LINEAR, full speed on frame 0, still moving at the cut
const lin = (pos: V3, look: V3, fov: number, push: V3, a: number, b: number) => (f: number) => {
  const u = (f - a) / (b - a); return { pos: add(pos, [push[0] * u, push[1] * u, push[2] * u]), look: add(look, [push[0] * u * 0.3, push[1] * u * 0.3, 0]), fov };
};
const mid: V3 = [(ROM[0] + NIK[0]) / 2, 1.05, -0.45];
const CAMS: Record<number, Key[]> = {
  1: [{ f: C.two, s: lin([0.15, 1.38, 2.3], mid, 50, [0, 0, -0.12], C.two, C.roman) }],                               // push ~4 %
  2: [{ f: C.roman, s: lin(add(head(ROM), [0.35, -0.2, 1.75]), add(head(ROM), [0.2, -0.22, 0]), 36, [0.06, 0, -0.05], C.roman, C.niko) }], // truck right + creep in
  3: [{ f: C.niko, s: lin(add(head(NIK), [-0.15, -0.05, 1.3]), add(head(NIK), [0, -0.05, 0]), 34, [0, 0, -0.004], C.niko, C.roach) }],   // near-locked comic CU
  4: [{ f: C.roach, s: lin(add(ROACH0, [-0.12, -0.06, 0.62]), add(ROACH0, [0.05, 0, 0]), 40, [0, 0, -0.05], C.roach, C.end) }],
};
const TL = timeline({ SHOTS, CAMS, WHIP_CUTS: {}, WHIPS: [], xfade: 0, KICKS: [], YAW: {}, FLY_WIN: {},
  DOF: SHOTS.map((s) => ({ id: s.id, f: s.a, cInf: 0, focus: () => head(ROM) })) });

// ---------------- acting: people on twos, one gesture per phrase, key pose then hold ----------------
const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return 1 - (1 - x) * (1 - x); };
const mixArm = (a: DArm, b: DArm, k: number): DArm => ({ h: [a.h[0] + (b.h[0] - a.h[0]) * k, a.h[1] + (b.h[1] - a.h[1]) * k], bend: (a.bend ?? 0) + ((b.bend ?? 0) - (a.bend ?? 0)) * k, open: k > 0.5 ? b.open : a.open });
const UP: DArm = { h: [0.55, -0.55], bend: 0.12, open: true };      // "Niko!": both arms up
const WIDE: DArm = { h: [0.95, 0.05], bend: -0.05, open: true };    // "dream!": arms flung wide
const label = (out: Stage) => out.fx.push({ key: "label|roman", cw: 512, ch: 256, x: ROM[0] + 0.62, y: HEAD + 0.12, z: ROM[2] + 0.1, w: 0.62, h: 0.31,
  draw: (p) => { // lowercase white hand lettering + a thin wobbly curved arrow, on for the whole shot (STYLE §1)
    const g = p.g; g.fillStyle = "#fbf8f0"; g.font = "bold 92px 'Segoe Print', 'Comic Sans MS', cursive"; g.save(); g.translate(150, 112); g.rotate(-0.05); g.fillText("roman", 0, 0); g.restore();
    g.strokeStyle = "#fbf8f0"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(170, 140); g.bezierCurveTo(120, 178, 82, 182, 40, 196); g.stroke();
    g.beginPath(); g.moveTo(64, 172); g.lineTo(38, 197); g.lineTo(72, 206); g.stroke();
  } });

const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const f = twos(f0), t = f / FPS, out: Stage = { places: [], fx: [], sacks: [] };
  beginStage("interior", t, id, cam);
  // Roman: arms up on "Niko!" (f9: arms 4 f, body pop 2 f after), down to rest by "Cousin!" end; arms fling wide on "dream!" (f92)
  const up = f < 50 ? ease((f - 10) / 4) * (1 - ease((f - 40) / 8)) : 0, wide = ease((f - 92) / 4);
  const arm = mixArm(mixArm(ARM_REST, UP, up), WIDE, wide);
  const pop = f >= 12 && f < 46 ? -0.03 : f >= 94 ? -0.025 : 0; // body rise, 2 f behind the arms
  const rTalk = visemeAt(f0, 0, TOTAL);
  doomPut(out, cam, ROMAN, "roman", ...ROM, { expr: f < 92 ? "grin" : "relief_open", talk: rTalk ?? -1, blink: doomBlink(f, [64]), arms: { l: arm, r: arm },
    bob: pop, headTilt: f >= 94 ? -4 : 3, turn: 12, seed: 2 });
  // Niko: flat, listening; in his CU a blink (f116) reopens on a flatter face looking right at the roach
  const look = f < 122 ? -0.45 : 0.8;
  doomPut(out, cam, NIKO, "niko", ...NIK, { expr: f < 122 ? "stern" : "annoyed", blink: doomBlink(f, [116, 30]), look, turn: -14, headTilt: -2, seed: 5,
    arms: { l: { h: [0.06, 0.97], bend: 0.04 }, r: { h: [0.12, 0.95], bend: 0.07 } } });
  if (id === 2) label(out);
  return out;
};

// ---------------- world: flat low-poly room, bevels, no outlines, haze in the window ----------------
const M = new Map<string, THREE.Material>();
const mat = (c: string, emissive = 0) => {
  const k = `${c}|${emissive}`; let m = M.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, flatShading: true, emissive: emissive ? c : "#000000", emissiveIntensity: emissive }); M.set(k, m); }
  return m;
};
let seedN = 7; const rnd = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; };
type G = THREE.Object3D;
const bx = (R: G, c: string, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, r = 0.025, e = 0) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat(c, e));
  m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; R.add(m); return m;
};
const cyl = (R: G, c: string, r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 9, e = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat(c, e)); m.position.set(x, y + h / 2, z); m.rotation.y = rnd() * 3; m.castShadow = m.receiveShadow = true; R.add(m); return m;
};
const card = (R: G, c: string, w: number, h: number, x: number, y: number, z: number, opacity = 1, e = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));
  if (e) (m.material as THREE.MeshBasicMaterial).color.multiplyScalar(e);
  m.position.set(x, y, z); m.rotation.z = rz; R.add(m); return m;
};
type S = { motes: THREE.InstancedMesh; tv: THREE.MeshStandardMaterial; roach: THREE.Object3D; bulb: THREE.PointLight };

const buildSet = (R: THREE.Object3D): S => {
  const g = new THREE.Group(); g.name = "apt"; R.add(g);
  const X0 = -2.3, X1 = 2.3, Z0 = -1.7, Z1 = 1.6, H = 2.7, WALL = "#c9b98a", WALL2 = "#b3a274";
  // floor: two-tone planks, each a hair off
  for (let i = 0; i < 16; i++) bx(g, i % 2 ? "#8a5f3c" : "#7e5536", 0.29, 0.02, Z1 - Z0, X0 + 0.145 + i * 0.29, -0.02 + rnd() * 0.004, (Z0 + Z1) / 2, 0, 0.006);
  // walls (back with the window hole, sides), a painted skirting, ceiling
  bx(g, WALL, 1.6, H, 0.08, -1.5, 0, Z0 - 0.04, 0, 0.01); bx(g, WALL, 1.7, H, 0.08, 1.45, 0, Z0 - 0.04, 0, 0.01);
  bx(g, WALL, 1.4, 0.95, 0.08, 0.0, 0, Z0 - 0.04, 0, 0.01); bx(g, WALL, 1.4, 0.55, 0.08, 0.0, 2.15, Z0 - 0.04, 0, 0.01);
  bx(g, WALL2, 0.08, H, Z1 - Z0, X0 - 0.04, 0, (Z0 + Z1) / 2, 0, 0.01); bx(g, WALL2, 0.08, H, Z1 - Z0, X1 + 0.04, 0, (Z0 + Z1) / 2, 0, 0.01);
  bx(g, "#6b4f36", X1 - X0, 0.1, 0.03, 0, 0, Z0 + 0.015, 0, 0.008); bx(g, "#d8cfb4", X1 - X0 + 0.2, 0.06, Z1 - Z0 + 0.2, 0, H, (Z0 + Z1) / 2, 0, 0.01);
  // wallpaper: darker same-hue stripes + stains + a peeling patch (painted detail, not lines)
  for (let i = 0; i < 18; i++) { const x = X0 + 0.12 + i * 0.26; if (x > -0.75 && x < 0.75) continue; card(g, WALL2, 0.05, H - 0.15, x, H / 2 + 0.05, Z0 + 0.002, 0.55); }
  card(g, "#9e8a55", 0.55, 0.42, -1.75, 2.25, Z0 + 0.004, 0.5); card(g, "#a8935c", 0.3, 0.5, 1.6, 0.6, Z0 + 0.004, 0.45, 0, 0.3);
  card(g, "#e4d9b8", 0.22, 0.3, -0.95, 1.55, Z0 + 0.005, 1, 0, 0.25);
  // the window: frame, a dull sky, far city cards each paler + bluer (depth from haze, no blur)
  bx(g, "#e6dfcc", 1.46, 0.07, 0.12, 0, 0.93, Z0 + 0.02); bx(g, "#e6dfcc", 1.46, 0.07, 0.12, 0, 2.11, Z0 + 0.02);
  bx(g, "#e6dfcc", 0.07, 1.2, 0.1, -0.69, 0.95, Z0 + 0.02); bx(g, "#e6dfcc", 0.07, 1.2, 0.1, 0.69, 0.95, Z0 + 0.02); bx(g, "#e6dfcc", 0.04, 1.2, 0.06, 0, 0.95, Z0 + 0.02);
  card(g, "#b9cbd6", 6, 4, 0, 1.6, Z0 - 3.2, 1, 1.25);
  const city = (z: number, col: string, base: number, n: number) => { for (let i = 0; i < n; i++) { const w = 0.5 + rnd() * 0.7, h = 0.6 + rnd() * 1.4, x = -2.6 + i * (5.2 / n) + rnd() * 0.2;
    card(g, col, w, h, x, base + h / 2, z); for (let k = 0; k < 4; k++) if (rnd() < 0.45) card(g, "#f6e6a6", 0.06, 0.08, x - w / 3 + rnd() * w * 0.66, base + 0.15 + rnd() * (h - 0.3), z + 0.01); } };
  city(Z0 - 2.9, "#a7b9c8", 0.7, 9); city(Z0 - 2.2, "#8fa2b4", 0.55, 8); city(Z0 - 1.4, "#76869a", 0.4, 7);
  bx(g, "#c9c2b0", 1.1, 0.5, 0.14, 0, 0.12, Z0 + 0.1, 0, 0.02); // radiator under the window
  for (let i = 0; i < 9; i++) bx(g, "#b4ad9a", 0.05, 0.46, 0.16, -0.48 + i * 0.12, 0.14, Z0 + 0.1, 0, 0.012);
  // saggy faceted sofa (back left), a different-coloured cushion, a blanket
  bx(g, "#6f7a3e", 1.5, 0.42, 0.7, -1.45, 0, -1.2, 0.08, 0.08); bx(g, "#66713a", 1.55, 0.55, 0.2, -1.47, 0.35, -1.5, 0.08, 0.08);
  bx(g, "#66713a", 0.2, 0.3, 0.7, -2.15, 0.35, -1.25, 0.08, 0.07); bx(g, "#66713a", 0.2, 0.3, 0.7, -0.75, 0.35, -1.12, 0.08, 0.07);
  bx(g, "#a8503c", 0.36, 0.3, 0.12, -1.85, 0.45, -1.38, 0.3, 0.06); bx(g, "#c9a24a", 0.6, 0.06, 0.5, -1.2, 0.42, -1.12, -0.2, 0.03);
  // TV on a crate (right), its screen flickers on ones; a rabbit-ear aerial
  bx(g, "#9a7a4c", 0.6, 0.45, 0.45, 1.75, 0, -1.25, -0.35, 0.02); bx(g, "#3a3836", 0.62, 0.48, 0.45, 1.75, 0.45, -1.25, -0.35, 0.05);
  const tvm = new THREE.MeshStandardMaterial({ color: "#2a3a40", emissive: "#8fd0c8", emissiveIntensity: 0.9, flatShading: true });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), tvm); scr.position.set(1.75 + 0.23 * Math.sin(-0.35), 0.69, -1.25 + 0.231 * Math.cos(-0.35)); scr.rotation.y = -0.35; g.add(scr);
  cyl(g, "#2a2a2a", 0.006, 0.006, 0.4, 1.65, 0.93, -1.3).rotation.z = 0.5; cyl(g, "#2a2a2a", 0.006, 0.006, 0.4, 1.85, 0.93, -1.3).rotation.z = -0.4;
  // fridge (back right corner) with a magnet note, a calendar, a crooked frame
  bx(g, "#e0ddd2", 0.65, 1.55, 0.6, 2.0, 0, 0.1, -1.4, 0.06); bx(g, "#c8c2b0", 0.03, 0.4, 0.04, 1.69, 0.9, 0.32, -1.4, 0.01);
  card(g, "#f2ecd8", 0.3, 0.42, 1.1, 1.55, Z0 + 0.01, 1, 0, -0.06); card(g, "#c84a3a", 0.3, 0.08, 1.1, 1.72, Z0 + 0.012, 1, 0, -0.06);
  bx(g, "#5a3a24", 0.48, 0.36, 0.03, -1.55, 1.5, Z0 + 0.02, 0, 0.008).rotation.z = 0.07; card(g, "#7fa0b4", 0.38, 0.26, -1.55, 1.68, Z0 + 0.04, 1, 0, 0.07);
  // crooked shelf with jars of five sizes, books leaning
  const sh = bx(g, "#7a5636", 0.9, 0.04, 0.2, -1.4, 1.95, Z0 + 0.1, 0, 0.01); sh.rotation.z = -0.03;
  [[0.05, 0.14], [0.07, 0.2], [0.04, 0.1], [0.06, 0.16], [0.045, 0.24]].forEach(([r, h], i) => cyl(g, ["#8ab0a0", "#c89a5a", "#b8c8d0", "#d8b860", "#9a6a8a"][i], r * 0.9, r, h, -1.75 + i * 0.16, 1.99 - i * 0.004, Z0 + 0.1));
  // coffee table: pizza box, three bottles (different heights), a mug; a rug under it
  bx(g, "#a25a3a", 1.4, 0.012, 0.9, -0.1, 0, -0.05, 0.12, 0.005); bx(g, "#c9b07a", 1.38, 0.012, 0.06, -0.1, 0.012, -0.05, 0.12, 0.004);
  bx(g, "#7a5634", 0.8, 0.05, 0.45, -0.1, 0.36, 0.15, 0.1, 0.02); for (const [x, z] of [[-0.45, 0], [0.25, 0], [-0.45, 0.32], [0.25, 0.32]]) bx(g, "#6a4a2e", 0.05, 0.36, 0.05, x, 0, z + 0.0);
  bx(g, "#e0c898", 0.36, 0.05, 0.36, -0.25, 0.41, 0.12, 0.3, 0.01); bx(g, "#e0c898", 0.36, 0.006, 0.36, -0.22, 0.52, 0.0, 0.3, 0.003).rotation.x = -1.0;
  [[0.05, 0.42], [0.12, 0.3], [0.18, 0.36]].forEach(([x, z], i) => cyl(g, ["#3f6a3a", "#5a3a20", "#3f6a3a"][i], 0.025, 0.03, 0.2 + i * 0.03, x, 0.41, z - 0.25));
  cyl(g, "#e6e0d2", 0.035, 0.035, 0.08, 0.18, 0.41, 0.25);
  // a bucket under the ceiling leak, a pile of newspapers, a dying plant, stacked boxes offset
  cyl(g, "#7a8a96", 0.13, 0.11, 0.24, 0.95, 0, -1.0, 10); cyl(g, "#6a8aa0", 0.11, 0.11, 0.01, 0.95, 0.2, -1.0, 10);
  for (let i = 0; i < 5; i++) bx(g, i % 2 ? "#e4dcc8" : "#d8d0bc", 0.4, 0.035, 0.3, -0.75 + rnd() * 0.04, i * 0.035, -1.45, rnd() * 0.3, 0.004);
  cyl(g, "#b0603c", 0.1, 0.08, 0.2, 1.25, 0, -1.48); for (let i = 0; i < 4; i++) { const l = cyl(g, "#8a9a4a", 0.008, 0.008, 0.3, 1.25, 0.18, -1.48, 4); l.rotation.z = (i - 1.5) * 0.5; }
  bx(g, "#b89060", 0.5, 0.4, 0.4, -2.0, 0, 0.6, 0.2, 0.015); bx(g, "#a88050", 0.4, 0.32, 0.36, -1.97, 0.4, 0.62, -0.15, 0.015);
  // a coat hook with Roman's jacket by the door (left wall)
  bx(g, "#6a4a30", 0.06, 2.05, 0.9, X0 + 0.02, 0, -0.3, 0, 0.01); bx(g, "#5a3a2a", 0.03, 0.03, 0.12, X0 + 0.06, 1.65, 0.3);
  // the bare ceiling bulb: a sickly yellow-green accent + its cord; the room's one warm practical
  cyl(g, "#2a2a2a", 0.006, 0.006, 0.55, 0.1, H - 0.55, -0.6, 5); cyl(g, "#f4f0a0", 0.05, 0.05, 0.09, 0.1, H - 0.64, -0.6, 10, 2.4);
  const bulb = new THREE.PointLight("#f2eaa0", 2.2, 6, 1.6); bulb.position.set(0.1, H - 0.62, -0.6); g.add(bulb);
  // FG: a chair back cropped at the frame's left edge in the two-shot
  bx(g, "#5a4232", 0.08, 1.0, 0.08, -1.25, 0, 1.25, 0.2, 0.02); bx(g, "#5a4232", 0.5, 0.1, 0.06, -1.05, 0.85, 1.28, 0.2, 0.02);
  // cockroaches on the walls (one crawls in the insert); small dark ovals, slightly different sizes
  const roachG = new THREE.SphereGeometry(1, 8, 5); roachG.scale(0.022, 0.013, 0.006);
  for (const [x, y, s] of [[-1.05, 2.3, 1], [1.5, 1.2, 0.8], [-0.3, 0.7, 0.9], [2.0, 2.2, 1.1]]) { const r = new THREE.Mesh(roachG, mat("#3a2418")); r.position.set(x, y, Z0 + 0.006); r.scale.setScalar(s); r.rotation.z = rnd() * 6; g.add(r); }
  const roach = new THREE.Group(); const body = new THREE.Mesh(roachG, mat("#4a2c1a")); body.scale.setScalar(1.2); roach.add(body);
  for (let k = 0; k < 6; k++) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.0025, 0.002), mat("#2a1a10")); leg.position.set(((k % 3) - 1) * 0.012, k < 3 ? 0.016 : -0.016, 0); leg.rotation.z = (k < 3 ? 1 : -1) * (0.9 + (k % 3) * 0.3); roach.add(leg); }
  for (const s of [-1, 1]) { const ant = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.0018, 0.002), mat("#2a1a10")); ant.position.set(0.038, s * 0.008, 0); ant.rotation.z = s * 0.35; roach.add(ant); }
  roach.position.set(...ROACH0); g.add(roach);
  // dust motes: 2-3 px specks in the bulb + window light, moving on ones
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 4, 3), new THREE.MeshBasicMaterial({ color: "#fff6d0", transparent: true, opacity: 0.75 }), 70);
  g.add(motes);
  return { motes, tv: tvm, roach, bulb };
};
const dummy = new THREE.Object3D();
const poseSet = (s: S, _id: number, f: number) => {
  for (let i = 0; i < 70; i++) { // slow drifting specks, each its own speed (nothing repeats exactly)
    const a = i * 12.9898, sp = 0.004 + (Math.sin(a) * 0.5 + 0.5) * 0.006;
    dummy.position.set(-1.6 + ((i * 0.613) % 3.2) + Math.sin(f * sp * 2 + a) * 0.15, 0.6 + ((i * 0.377) % 1.9) + f * sp * 0.5, -1.4 + ((i * 0.291) % 2.6));
    dummy.updateMatrix(); s.motes.setMatrixAt(i, dummy.matrix);
  }
  s.motes.instanceMatrix.needsUpdate = true;
  s.tv.emissiveIntensity = 0.75 + 0.25 * Math.abs(Math.sin(f * 1.7) * Math.sin(f * 0.37)); // TV flicker on ones
  const u = Math.max(0, f - C.roach); // the roach crawls on ones: legs twitch, small stop-start steps
  s.roach.position.set(ROACH0[0] + 0.0042 * u + 0.002 * Math.sin(u * 0.9), ROACH0[1] - 0.0012 * u, ROACH0[2]);
  s.roach.rotation.z = -0.25 + 0.06 * Math.sin(u * 0.7);
  s.roach.children.forEach((c, k) => { if (k >= 1 && k <= 6) c.rotation.z += 0.0 + (f % 2 ? 0.12 : -0.12) * (k % 2 ? 1 : -1); });
};

const film = (p: Partial<GradeParams>): GradeParams => ({ ky: [0.02, 0.09, 0.22, 0.48, 0.74, 0.9, 1], sat: [0.96, 1.04, 0.96], tintS: [0.03, -0.02], tintM: [0.004, -0.002], tintH: [-0.01, 0.01], vig: [0.32, 0.25], ...p });
const P: StoryPlug<S> = {
  TOTAL, SHOTS, CAMS, tl: TL, frame: [1920, 1080], mouth: { visemeAt, lineWords }, captionAt: () => undefined, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet, KEEP_NEAR: ["apt"],
  post: { ink: false, lens: false }, // STYLE §4: no outlines, no depth blur
  look: {
    lights: { interior: { ...LIGHTS.interior, lit: [1.45, 1.42, 1.25], shade: [0.62, 0.62, 0.66], lift: [0.06, 0.06, 0.07] } },
    world: { interior: { ...LOOK.interior, sat: 0.92 } },
    grades: { interior: film({}) }, gradeStrength: { interior: 1 }, volumetricBy: { interior: 0 },
  },
};

mountLive(P, { preload: loadNikoTex });
