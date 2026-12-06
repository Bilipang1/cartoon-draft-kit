// Niko HOOK v2 (2026-11-20). User: v1 "doesn't look like a cinematic intro ... since it's long form treat it like a movie".
// Long form, 16:9 (1920x1080 via plug.frame). An EDITED movie cold open: close-ups, inserts, hard cuts, slow motion on the two
// big moments, motivated light (police strobes at night, dusk backlight), sound design (audio/niko_hook_sfx.py). The Shorts
// rules "one continuous take per place / no cut inside a place / default wider" are OFF for this video (movie grammar).
// ALL shots are MINE (the user asked me to plan them), for the user's verdict. v1 = hook_v1.ts.txt.
//   bank (night)  1 CU Niko's face in the strobes | 2 he brings the revolver up beside his face | 3 the run at a low lens
//   subway        4 ground lens on the platform, they sprint at it
//   swap (dusk)   5 two-shot on the overpass | 6 CU Gracie | 7 insert: the bag over the drop, the truck coming, the shot sparks
//                 8 CU Niko flinches | 9 SLOW MOTION: the bag falls, the lens falls with it | 10 it lands, the truck rumbles off
//                 11 Niko over the rail against the sun
//   wedding       12 wide, symmetric push down the aisle | 13 MCU his smile, a glance aside | 14 the shot: SLOW MOTION CU, the
//                 smile breaks, he reaches out (the victim is never shown) ... fade to black
// VideoHub film: ../VideoHub/films/niko-hook (bundle line in its index.html).
import * as THREE from "three";
import { mountLive } from "../../engine_bornlore/live";
import type { StoryPlug } from "../../engine_bornlore/plug";
import { timeline, ShotDef, Key, knotPath } from "../../engine_bornlore/camera";
import { makeMouth } from "../../engine_bornlore/mouth";
import { LIGHTS, LOOK } from "../../engine_bornlore/lights";
import type { GradeParams } from "../../engine_bornlore/grade";
import { beginStage, put, Stage, CamInfo, gait, toCard, glowDraw, puff, take, turnTo } from "../../engine_bornlore/act";
import { A } from "../../engine_bornlore/arms";
import { FPS, V3, smooth, lerp } from "../../engine_bornlore/math";
import type { Outfit } from "../../engine_bornlore/toon";
import { NIKO, CAST } from "./cast";
import { BANK, SUBWAY } from "./sets/g_city";
import { SWAP, WEDDING } from "./sets/h_end";
import { loadNikoTex } from "./sets/nkit";
import type { SetDef } from "./sets/types";

// ---------------- places: each set at its own offset (far apart, hidden outside its shots) ----------------
const PL = { bank: { d: BANK, o: [0, 0, 0] }, subway: { d: SUBWAY, o: [3000, 0, 0] }, swap: { d: SWAP, o: [6000, 0, 0] }, wedding: { d: WEDDING, o: [9000, 0, 0] } } as const;
type PK = keyof typeof PL;
const W = (k: PK, p: V3): V3 => [p[0] + PL[k].o[0], p[1] + PL[k].o[1], p[2] + PL[k].o[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HEAD = 1.6;
const head = (p: V3, h = HEAD): V3 => [p[0], p[1] + h, p[2]];

// ---------------- the cut list (raw frames @30) ----------------
export const CUTS = { faceCU: 0, gun: 44, run: 68, subway: 140, deck: 218, gracie: 256, bag: 280, flinch: 306, fall: 322, land: 372, rail: 416, wide: 460, mcu: 524, slow: 560, end: 660 };
const C = CUTS, TOTAL = C.end;
const ORDER: [keyof typeof C, PK][] = [["faceCU", "bank"], ["gun", "bank"], ["run", "bank"], ["subway", "subway"], ["deck", "swap"], ["gracie", "swap"], ["bag", "swap"],
  ["flinch", "swap"], ["fall", "swap"], ["land", "swap"], ["rail", "swap"], ["wide", "wedding"], ["mcu", "wedding"], ["slow", "wedding"]];
const LIGHT: Record<PK, ShotDef["light"]> = { bank: "night", subway: "nightin", swap: "golden", wedding: "golden" };
const placeOf = (id: number) => ORDER[id - 1][1];
const SHOTS: ShotDef[] = ORDER.map(([k, p], i) => ({ id: i + 1, a: C[k], b: i + 1 < ORDER.length ? C[ORDER[i + 1][0]] : TOTAL, light: LIGHT[p], place: "plain", sunW: PL[p].d.sun,
  hide: (Object.keys(PL) as PK[]).filter((q) => q !== p).map((q) => "hk_" + q), ...(k === "slow" ? { css: "saturate(0.72) contrast(1.06)" } : {}) }));

// ---------------- bank (night): Niko stands in the strobes, brings the gun up, then they run ----------------
const N1: V3 = [1.3, 0.15, -14.5], P1: V3 = [3.1, 0.15, -15.3];
const bankY = (z: number) => 0.15 * (1 - smooth((z + 8.2) / 0.4));
const V1 = 3.8 / FPS, RUN0 = C.run + 4;
const d1 = (g: number) => { const x = g - RUN0; return x <= 0 ? 0 : V1 * (x < 10 ? (x * x) / 20 : x - 5); };
const nikoS1 = (f: number): V3 => { const z = N1[2] + d1(f); return W("bank", [N1[0] + 0.004 * Math.max(0, f - RUN0), bankY(z), z]); };
const packS1 = (f: number): V3 => { const z = P1[2] + d1(f - 3); return W("bank", [P1[0], bankY(z), z]); };
const GUN_DOWN = A([0.36, 0.42], [0.42, 0.78], "revolver"), GUN_UP = A([0.3, 0.18], [0.3, -0.18], "revolver"), GUN_RUN = A([0.32, 0.3], [0.5, 0.12], "revolver");
// ---------------- subway ----------------
const V2 = 4.4 / FPS;
const nikoS2 = (f: number): V3 => W("subway", [7.0 - V2 * (f - C.subway), 1.1, -1.35]);
const packS2 = (f: number): V3 => W("subway", [8.9 - V2 * (f - C.subway), 1.1, -1.0]);
// ---------------- swap (dusk): story clock with a 0.5x slow motion over the fall ----------------
const HOLD3: V3 = [12.45, 11.45, 3.4], NIKO3: V3 = [11.25, 10.2, 3.5], GRACIE3: V3 = [10.25, 10.2, 3.05], RAIL3: V3 = [11.55, 10.2, 3.5];
const BED_Y = 3.1, FALL = Math.round(Math.sqrt((HOLD3[1] - BED_Y) / 4.9) * FPS); // ~40 story frames
const SHOT3 = C.bag + 22, RELEASE = C.flinch, SLOW3 = 0.5, LAND = RELEASE + FALL, SL0 = C.fall, SLN = (LAND - SL0) / SLOW3;
/** story frame of the swap at raw frame f: real time (he loses the bag on the shot, during his close-up), 0.5x from the fall
 *  cut to the landing, then real time again */
const clk3 = (f: number) => (f < SL0 ? f : f < SL0 + SLN ? SL0 + (f - SL0) * SLOW3 : f - SLN + (LAND - SL0));
const TRUCK_V = 7 / FPS, LAND_X = HOLD3[0] + 0.045 * FALL;
const truckX = (s: number) => LAND_X - 1.8 - TRUCK_V * (s - LAND);
const bagAt = (s: number): V3 => {
  if (s < RELEASE) { const w = 0.03 * Math.sin(s * 0.13); return W("swap", [HOLD3[0], HOLD3[1] + w, HOLD3[2]]); }
  const t = Math.min(s, LAND) - RELEASE, tt = t / FPS;
  if (s < LAND) return W("swap", [HOLD3[0] + 0.045 * t, HOLD3[1] - 4.9 * tt * tt, HOLD3[2] - 0.004 * t]);
  const g = s - LAND, bounce = 0.3 * Math.max(0, Math.sin((g / 9) * Math.PI)) * Math.exp(-g / 10);
  return W("swap", [truckX(s) + 1.8, BED_Y + bounce, 3.5]);
};
// ---------------- wedding: real time, then 0.4x from the shot ----------------
const SHOT4 = C.slow, SLOW4 = 0.4;
const clk4 = (f: number) => (f < SHOT4 ? f : SHOT4 + (f - SHOT4) * SLOW4);
const N4: V3 = [0.35, 0.07, -5.0];
const NIKO_SUIT: Outfit = { ...NIKO, turtle: false, suit: "#22222a", jacket: "#f0eee8", vest: undefined, tie: "#6a1e28", pants: "#22222a", boots: "#141216" };

// ---------------- cameras (one key list per cut) ----------------
const hold = (pos: V3, look: V3, fov: number, push: V3, a: number, b: number, clk = (f: number) => f) => (f: number) => {
  const u = (clk(f) - clk(a)) / Math.max(1, clk(b) - clk(a)); return { pos: add(pos, [push[0] * u, push[1] * u, push[2] * u]), look, fov };
};
const n1h = head(W("bank", N1));
const CAM: Record<Exclude<keyof typeof C, "end">, Key[]> = {
  // 1: tight on his face, the strobes sweeping him; a slow creep in
  faceCU: [{ f: C.faceCU, s: hold(add(n1h, [-0.55, 0.02, 1.45]), add(n1h, [0, 0.03, 0]), 24, [0.12, 0, -0.28], C.faceCU, C.gun) }],
  // 2: the gun comes up beside his face, a little wider and lower, drifting right
  gun: [{ f: C.gun, s: hold(add(n1h, [0.4, -0.35, 2.1]), add(n1h, [0.18, -0.12, 0]), 28, [-0.3, 0.05, -0.15], C.gun, C.run) }],
  // 3: the run: a ground lens between the cop cars backing away, rising as they close in
  run: [{ f: C.run, s: knotPath([
    { f: C.run, pos: W("bank", [-0.9, 0.5, -7.4]), look: W("bank", [1.6, 1.3, -14.4]), fov: 30 },
    { f: C.run + 40, pos: W("bank", [-1.1, 0.65, -5.0]), look: W("bank", [1.6, 1.3, -11.2]), fov: 30 },
    { f: C.subway, pos: W("bank", [-1.3, 1.5, -1.6]), look: W("bank", [1.6, 1.45, -7.8]), fov: 31 },
  ]) }],
  // 4: a ground lens on the platform edge, backing away just slower than they run
  subway: [{ f: C.subway, s: (f) => { const n = nikoS2(f), u = (f - C.subway) / (C.deck - C.subway); return { pos: add(n, [-6.0 + 1.6 * u, 0.42, -1.25]), look: add(n, [0.4, 1.25, 0.3]), fov: 30 }; } }],
  // 5: the two-shot on the deck at dusk, the city behind, a slow push
  deck: [{ f: C.deck, s: hold(W("swap", [9.3, 12.2, 10.8]), W("swap", [11.0, 11.3, 3.0]), 30, [0.5, -0.15, -1.6], C.deck, C.gracie) }],
  // 6: Gracie, close
  gracie: [{ f: C.gracie, s: hold(add(head(W("swap", GRACIE3)), [-0.35, 0.05, 1.45]), head(W("swap", GRACIE3)), 26, [0.05, 0, -0.18], C.gracie, C.bag) }],
  // 7: insert: the bag in his hand over the drop, the road + the yellow truck far below
  bag: [{ f: C.bag, s: hold(W("swap", [14.6, 11.75, 5.6]), W("swap", [12.2, 11.45, 3.3]), 28, [-0.25, 0, -0.25], C.bag, C.flinch) }],
  // 8: Niko, close, flinching from the sparks
  flinch: [{ f: C.flinch, s: hold(add(head(W("swap", NIKO3)), [-0.45, 0.05, 1.5]), head(W("swap", NIKO3)), 26, [0, 0, -0.1], C.flinch, C.fall) }],
  // 9: slow motion: the lens falls beside the bag, the truck rising into frame below
  fall: [{ f: C.fall, s: (f) => { const b = bagAt(clk3(f)); return { pos: add(b, [1.5, 1.2, 3.2]), look: add(b, [0, -0.45, 0]), fov: 32 }; } }],
  // 10: it lands in the gravel; a high wide from the roadside as the truck rumbles off under the overpass
  land: [{ f: C.land, s: (f) => { const b = bagAt(clk3(f)); return { pos: W("swap", [19.5, 6.2, 12.5]), look: add(b, [-0.8, -0.6, 0]), fov: 30 }; } }],
  // 11: from below the deck edge: Niko + Gracie at the rail against the sun
  rail: [{ f: C.rail, s: hold(W("swap", [16.6, 10.6, 7.4]), W("swap", [11.8, 11.75, 3.4]), 28, [-0.4, 0.15, -0.6], C.rail, C.wide) }],
  // 12: the wedding: symmetric telephoto push down the red aisle
  wide: [{ f: C.wide, s: hold(W("wedding", [0.32, 1.45, 5.2]), W("wedding", [0.35, 1.52, -5.0]), 21, [0, 0.08, -2.4], C.wide, C.mcu) }],
  // 13: his smile, medium close; he glances aside at someone we never see
  mcu: [{ f: C.mcu, s: hold(add(head(W("wedding", N4)), [0.35, -0.1, 2.3]), add(head(W("wedding", N4)), [0, -0.12, 0]), 26, [-0.05, 0, -0.25], C.mcu, C.slow) }],
  // 14: the shot: slow motion, tight on his face as it breaks; the lens barely creeps
  slow: [{ f: C.slow, s: hold(add(head(W("wedding", N4)), [0.25, -0.02, 1.5]), add(head(W("wedding", N4)), [0, -0.05, 0]), 26, [-0.05, 0, -0.22], C.slow, C.end, clk4) }],
};
const CAMS: Record<number, Key[]> = Object.fromEntries(ORDER.map(([k], i) => [i + 1, CAM[k as Exclude<keyof typeof C, "end">]]));
const n3h = head(W("swap", NIKO3)), n4h = head(W("wedding", N4));
const TL = timeline({
  SHOTS, CAMS, WHIP_CUTS: {}, WHIPS: [], xfade: 0, // movie edit: hard cuts
  KICKS: [[SHOT3 / FPS, 1.6], [SHOT4 / FPS, 1.2]], YAW: {}, FLY_WIN: {},
  // movie depth: the subject crisp, everything else melts; close-ups the most
  DOF: [
    { id: 1, f: C.faceCU, cInf: 18, focus: () => n1h }, { id: 2, f: C.gun, cInf: 16, focus: () => n1h }, { id: 3, f: C.run, cInf: 10, focus: (f) => head(nikoS1(f)) },
    { id: 4, f: C.subway, cInf: 12, focus: (f) => head(nikoS2(f)) },
    { id: 5, f: C.deck, cInf: 10, focus: () => n3h }, { id: 6, f: C.gracie, cInf: 18, focus: () => head(W("swap", GRACIE3)) },
    { id: 7, f: C.bag, cInf: 18, focus: () => bagAt(C.bag) }, { id: 8, f: C.flinch, cInf: 18, focus: () => n3h },
    { id: 9, f: C.fall, cInf: 6, focus: (f) => bagAt(clk3(f)) }, { id: 10, f: C.land, cInf: 4, focus: (f) => bagAt(clk3(f)) },
    { id: 11, f: C.rail, cInf: 10, focus: () => n3h },
    { id: 12, f: C.wide, cInf: 22, focus: () => n4h }, { id: 13, f: C.mcu, cInf: 20, focus: () => n4h }, { id: 14, f: C.slow, cInf: 22, focus: () => n4h },
  ],
});
const { visemeAt, lineWords } = makeMouth([], "0");

// ---------------- the cast ----------------
const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], sacks: [] }, t = f / FPS, pl = placeOf(id);
  beginStage(SHOTS[id - 1].light, t, id, cam);
  if (pl === "bank") {
    const n = nikoS1(f), p = packS1(f), up = smooth((f - C.gun - 4) / 12), running = f >= RUN0;
    const arm = running ? GUN_RUN : { ...GUN_DOWN, e: [lerp(GUN_DOWN.e[0], GUN_UP.e[0], up), lerp(GUN_DOWN.e[1], GUN_UP.e[1], up)] as [number, number], h: [lerp(GUN_DOWN.h[0], GUN_UP.h[0], up), lerp(GUN_DOWN.h[1], GUN_UP.h[1], up)] as [number, number] };
    // before the run he looks left, then right (the strobes), then straight down the lens as the gun comes up
    const look = f < C.gun ? (f < 18 ? -0.5 : 0.45) : 0;
    put(out, cam, t, NIKO, "niko", 0, ...n, { ...gait(d1, 0, f, "run", 3.8), expr: running ? "angry" : "stern", arms: { r: arm }, look: running ? undefined : look, swaps: [RUN0 / FPS] }, running ? [0.05, 1] : [0, 1]);
    put(out, cam, t, CAST.packie, "packie", 1, ...p, { ...gait((g) => d1(g - 3), 0, f, "run", 3.8, 0.4), expr: running ? "yell" : "stern", arms: { r: GUN_RUN } }, [0, 1]);
  } else if (pl === "subway") {
    put(out, cam, t, NIKO, "niko", 0, ...nikoS2(f), { ...gait((g) => V2 * g, C.subway, f, "run", 4.4), expr: "angry", arms: { r: GUN_RUN } }, [-1, 0]);
    put(out, cam, t, CAST.packie, "packie", 1, ...packS2(f), { ...gait((g) => V2 * g, C.subway, f, "run", 4.4, 0.45), expr: "grin" }, [-1, 0]);
  } else if (pl === "swap") {
    const s = clk3(f), b = bagAt(s), g = s - SHOT3, atRail = smooth((s - LAND - 10) / 14);
    const n = W("swap", [lerp(NIKO3[0], RAIL3[0], atRail), NIKO3[1], NIKO3[2]]), gr = W("swap", GRACIE3);
    const reachL = s < RELEASE + 1 ? { abs: true, e: [0, 0] as [number, number], h: toCard(cam, n, add(b, [-0.05, 0.16, 0])), hold: "grab" as const, front: true }
      : A([-0.4, 0.15], [-lerp(0.8, 0.5, smooth((s - RELEASE) / 10)), lerp(-0.05, 0.35, smooth((s - RELEASE) / 10))], "open");
    const flinch = s < SHOT3 ? 0 : -0.15 * smooth(g / 4) * (1 - atRail);
    put(out, cam, t, NIKO, "niko", 0, n[0] + flinch, n[1], n[2], { expr: s < SHOT3 ? "stern" : s < LAND + 10 ? "shock" : "dazed", swaps: [SHOT3 / FPS, (LAND + 10) / FPS], arms: { l: reachL },
      headUp: s >= SHOT3 && g < 10 ? 0.07 * (take(g) - 1) : 0 }, turnTo([-0.25, 1], [1, 0.1], atRail));
    put(out, cam, t, CAST.gracie, "gracie", 2, ...gr, { expr: s < SHOT3 ? "nervous" : "shock", swaps: [(SHOT3 + 2) / FPS], look: s < SHOT3 ? 0.6 : undefined }, [0.3, 1]);
    out.sacks!.push({ key: "bag", kind: "plain", x: b[0], y: b[1] - 0.16, z: b[2], up: [0, 1, 0], yaw: s < RELEASE ? 0.3 : 0.3 + (Math.min(s, LAND) - RELEASE) * 0.09, r: [0.13, 0.16, 0.12] });
    if (g >= 0 && g < 9) { const k = 1 - g / 9, sp = W("swap", [12.05, 11.3, 3.3]); out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x: sp[0], y: sp[1], z: sp[2], w: 1.5 * k + 0.2, h: 1.5 * k + 0.2, soft: true }); }
    if (s >= LAND) puff(out, b[0], BED_Y - 0.1, b[2] + 0.4, (s - LAND) / 16, 1.0);
  } else {
    const s = clk4(f), n = W("wedding", N4), g = s - SHOT4;
    const k = smooth((g - 3) / 14), reach = g < 3 ? undefined : { l: A([-0.3, 0.3], [lerp(-0.42, -0.2, k), lerp(0.85, 0.45, k)], "open"), r: A([0.3, 0.3], [lerp(0.42, 0.2, k), lerp(0.85, 0.45, k)], "open") };
    // the glance aside (at someone we never see) in the MCU, then the slow-motion break
    const look = f >= C.mcu + 10 && f < C.slow ? -0.6 : g >= 0 ? -0.3 : 0;
    put(out, cam, t, NIKO_SUIT, "nikoSuit", 0, n[0], n[1], n[2] + 0.25 * smooth((g - 4) / 16), { expr: g < 0 ? "smile" : g < 4 ? "shock" : "pained", swaps: [SHOT4 / FPS, (SHOT4 + 4) / FPS], arms: reach, look,
      headUp: g >= 0 && g < 10 ? 0.06 * (take(g) - 1) : 0, crouch: g > 4 ? 0.22 * smooth((g - 4) / 18) : 0 }, [0, 1]);
  }
  return out;
};

// ---------------- the world: every set once at its offset; the dump truck drives; the cop lights strobe ----------------
type HookSet = { truck: THREE.Object3D | null; poses: ((f: number) => void)[]; cops: THREE.PointLight[] };
const buildSet = (R: THREE.Object3D, kit: Parameters<SetDef["build"]>[1]): HookSet => {
  const out: HookSet = { truck: null, poses: [], cops: [] };
  for (const k of Object.keys(PL) as PK[]) {
    const g = new THREE.Group(); g.name = "hk_" + k; g.position.set(...(PL[k].o as unknown as V3)); R.add(g);
    PL[k].d.build(g, kit);
    if (PL[k].d.pose) out.poses.push(PL[k].d.pose!);
    if (k === "swap") out.truck = g.children.find((c) => c.type === "Group" && Math.abs(c.position.x - 6) < 1e-3 && Math.abs(c.position.z - 3.6) < 1e-3) ?? null;
    if (k === "bank") for (const [x, z, c] of [[-4.5, -3.5, "#ff2a2a"], [4.5, 1.5, "#2a5aff"], [-1.5, -11.5, "#ff2a2a"], [5.5, -12.0, "#2a5aff"]] as [number, number, string][]) {
      const L = new THREE.PointLight(c, 0, 14, 1.6); L.position.set(x, 1.9, z); g.add(L); out.cops.push(L);
    }
  }
  return out;
};
const strobe = (f: number, red: boolean) => { const p = ((f + (red ? 0 : 8)) % 16) / 16; return p < 0.35 ? Math.sin((p / 0.35) * Math.PI) : 0; };
const poseSet = (s: HookSet, id: number, f: number) => {
  for (const p of s.poses) p(f);
  s.cops.forEach((L, i) => { L.intensity = 5 * strobe(f, i % 2 === 0); });
  const sw = placeOf(id) === "swap", sx = sw ? truckX(clk3(f)) : 6;
  if (s.truck) { s.truck.position.x = sx; for (const w of s.truck.children) if ((w as THREE.Mesh).isMesh && w.position.y === 0.55) w.rotation.x = -sx / 0.55; }
};

// ---------------- overlays: the police strobes washing the frame at the bank, the fade to black ----------------
const overlay = (g: CanvasRenderingContext2D, f: number, Wd: number, Hd: number) => {
  if (f < C.subway) {
    for (const red of [true, false]) {
      const a = strobe(f, red) * (f < C.run ? 0.2 : 0.14); if (a < 0.01) continue;
      const x = red ? 0 : Wd, gr = g.createRadialGradient(x, Hd * 0.45, 0, x, Hd * 0.45, Wd * 0.75);
      gr.addColorStop(0, red ? `rgba(255,40,40,${a})` : `rgba(50,90,255,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "screen"; g.fillStyle = gr; g.fillRect(0, 0, Wd, Hd);
    }
    g.globalCompositeOperation = "source-over";
  }
  const fade = Math.max(0, Math.min(1, (f - (C.end - 26)) / 22)), fin = Math.max(0, 1 - f / 8);
  const a = Math.max(fade, fin); if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, Wd, Hd); }
};

// ---------------- the look: film grade per light ----------------
const film = (p: Partial<GradeParams>): GradeParams => ({ ky: [0.01, 0.07, 0.19, 0.46, 0.74, 0.9, 1], sat: [1.0, 1.06, 0.98], tintS: [0.035, -0.022], tintM: [0.004, -0.002], tintH: [-0.014, 0.012], vig: [0.42, 0.3], ...p });
type C3 = [number, number, number];
const P: StoryPlug<HookSet> = {
  TOTAL, SHOTS, CAMS, tl: TL, frame: [1920, 1080], mouth: { visemeAt, lineWords }, captionAt: () => undefined, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet, poseSet,
  KEEP_NEAR: ["hk_bank", "hk_subway", "hk_swap", "hk_wedding"], GROUPS: ["hk_bank", "hk_subway", "hk_swap", "hk_wedding"],
  look: {
    lights: { night: { ...LIGHTS.night, lit: [0.55, 0.66, 1.05] as C3, shade: [0.14, 0.15, 0.3] as C3, lift: [0.025, 0.03, 0.06] as C3, fog: "#141a30", fogNear: 40, fogFar: 260 },
      nightin: { ...LIGHTS.nightin, ...SUBWAY.tweak, shade: [0.3, 0.33, 0.36] as C3 }, golden: { ...LIGHTS.golden, ...WEDDING.tweak, shade: [0.36, 0.33, 0.46] as C3 } },
    world: { nightin: { ...LOOK.nightin, ...SUBWAY.world }, golden: { ...LOOK.golden, ...WEDDING.world } },
    grades: { night: film({ ky: [0.015, 0.06, 0.16, 0.42, 0.7, 0.88, 1], tintS: [0.04, -0.02], vig: [0.5, 0.28] }), nightin: film({ ky: [0.015, 0.075, 0.2, 0.46, 0.72, 0.89, 1], tintS: [0.03, -0.03], vig: [0.46, 0.3] }),
      golden: film({ sat: [1.0, 1.08, 1.06], tintS: [0.04, -0.012], tintH: [-0.022, 0.018] }) },
    gradeStrength: { night: 1, nightin: 1, golden: 1 },
    volumetricBy: { night: 0.01, nightin: 0.008, golden: 0.014 },
  },
};

mountLive(P, { preload: loadNikoTex, overlay });
