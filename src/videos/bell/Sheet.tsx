// Thief bell (the outhouse that caught a robber, script v6 approved 2026-11-16): cast sheet + action sheets + turn cast.
// Wild West reskin of Shen Kuo's ink-on-the-bell trick. Everyone is drawn by the shared engine toon.ts (hat "cowboy", build
// "fat", star / gunbelt / bandana, skin-colour `hand`s with ArmPose.dirty = boot polish, holds glass / bottle / rag / revolver /
// tin / hup, all added 2026-11-16). Arms are the engine's designed shoulder-relative poses (arms.ts); props that a hand works
// (the crank knob) are placed AT the posed hand (handAt), never the hand pinned to the prop.
// The box, stool, wall and outhouse door here are 2D stand-ins so each action reads; in the film the box is a real 3D prop.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, SKINS, armRig, POLISH, INK, ArmPose } from "../../engine/toon";
import { A, mixA, mir, REST_L, REST_R, POINT, PALM_UP, ONE_UP, SHRUG, LAUGH_BELLY, CUPM, MENACE_L } from "../../engine/arms";
import { lensOpts, makeTurnSheet } from "../../TurnSheet";
import * as toonMod from "../../engine/toon";
import * as THREE from "three";
import type { Object3D } from "three";
import { bill, bundle, moneyCase, cashScene, TOSS, flight, peelAt, stackFloors, BUNDLE_H, NOTES, SCENE_NOTE } from "./cash";
import { loadBell, snap, snapFit, snapLit, revolver, holster, crankBox, stool as stool3d, glass, bottle, tin, ragProp, badge, outhouse, moneySack, goldBars, safe, lantern, spittoon, barrel, pokerChips } from "./props3d";

// ---------------- the cast ----------------
/** the seated sheriff's free hand on his thigh */
const THIGH_L = A([-0.62, 0.36], [-0.52, 0.8], "palm"), THIGH_R = mir(THIGH_L);
import { SHERIFF, DEPUTY, COWBOY_RED, COWBOY_GREEN, COWBOY_ORANGE, COWBOY_PURPLE, ROBBER, DRUNK } from "./people";
export { SHERIFF, DEPUTY, COWBOY_RED, COWBOY_GREEN, COWBOY_ORANGE, COWBOY_PURPLE, ROBBER, DRUNK };
const CAST_ALL: [string, Outfit][] = [["Sheriff", SHERIFF], ["Deputy", DEPUTY], ["Hank (plaid)", COWBOY_RED], ["Doc (bowler)", COWBOY_GREEN],
  ["Gambler", COWBOY_ORANGE], ["Shorty", COWBOY_PURPLE], ["Robber (teal)", ROBBER], ["Drunk", DRUNK]];

// ---------------- helpers ----------------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** eased 0..1 between frames a and b */
const ph = (f: number, a: number, b: number) => ss((f - a) / (b - a));
const P = (yaw: number, walking = false) => { const { look: _l, ...o } = lensOpts(yaw, 0, walking); return { ...o, look: 0 }; };
type P2 = [number, number];
const BUILD_A: Record<string, number> = { adult: 118, fat: 122, tall: 112, stout: 118, kid: 112 };
/** where a posed (front: true) hand lands on the design canvas for a standing card at lens yaw `yaw` (bodyFront's posed + turnArm) */
const handAt = (o: Outfit, seed: number, side: -1 | 1, a: ArmPose, yaw: number): P2 => {
  const rig = armRig(o, seed), HH = rig.HH, S0 = rig.S(side), W = 2 * BUILD_A[o.build ?? "adult"], u = W / 100;
  const Ta = (S0[0] - 300) / (0.85 * side), th = (P(yaw).turn as number) * Math.PI / 180, F = 1.5 * Math.sin(th), tcx = 300 + 5 * u * F;
  const X = S0[0] - 300 + a.h[0] * HH, y = S0[1] + a.h[1] * HH;
  if (Math.abs(th) < 0.5 * Math.PI / 180) return [tcx + X, y];
  return [tcx + X * Math.cos(th) + 0.95 * Ta * Math.sin(th), y];
};

// ---------------- 2D stand-in props (design units, the figure's 600 x 1000 canvas) ----------------
const WOOD = "#a8743e", WOOD_D = "#6e4522";
const stool = (p: Pen, x: number, top: number) => {
  for (const [dx, b] of [[-46, -62], [46, 62], [-18, -26], [18, 26]] as const) p.band([[x + dx, top + 10], [x + b, 975]], dx * b > 0 && Math.abs(dx) < 30 ? WOOD_D : "#8a5a30", 11, 3, "round");
  p.band([[x - 52, 880], [x + 52, 880]], WOOD_D, 7, 2.5);
  p.ell(x, top + 8, 78, 16, WOOD_D, 5); p.ell(x, top, 78, 16, WOOD, 5); p.arc(x, top, 60, 9, 200, 330, 3, "#c8925a");
};
/** the box on a plank shelf: crank pivot on its left face; knob = where the hand is; dirt = boot polish on the knob 0..1 */
const box = (p: Pen, knob: P2, piv: P2, dirt: number) => {
  const x0 = piv[0], y0 = piv[1] - 90, x1 = x0 + 195, y1 = piv[1] + 78;
  p.band([[x0 - 30, y1 + 8], [x1 + 60, y1 + 8]], WOOD_D, 16, 3); // the shelf
  p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], "#b98546", 5);
  for (let y = y0 + 32; y < y1; y += 32) p.stroke([[x0 + 4, y], [x1 - 4, y]], 3, "#6e4522"); // plank seams
  p.poly([[x0, y0 - 14], [x1 + 18, y0 - 14], [x1, y0], [x0, y0]], "#cf9a5a", 4); // the lid edge
  for (const [x, y] of [[x0 + 12, y0 + 12], [x1 - 12, y0 + 12], [x0 + 12, y1 - 12], [x1 - 12, y1 - 12]] as const) p.ell(x, y, 3.5, 3.5, "#3a3d44", 0); // nails
  p.poly([[x1 - 50, y0 + 20], [x1 - 22, y0 + 20], [x1 - 22, y0 + 34], [x1 - 50, y0 + 34]], "#3a3d44", 2); // a padlock hasp
  p.ell(piv[0], piv[1], 9, 9, "#5c6068", 3);
  p.band([piv, knob], "#5c6068", 8, 2.5, "round"); // the iron crank arm
  const kc = dirt > 0.5 ? POLISH : "#c8925a"; p.ell(knob[0], knob[1], 16, 16, kc, 3.5);
  if (dirt > 0.5) { p.arc(knob[0] - 4, knob[1] - 4, 8, 7, 200, 290, 3, "#8e8aa0"); for (const [x, y] of [[-3, 18], [5, 22]] as const) p.ell(knob[0] + x, knob[1] + y, 3, 4, POLISH, 0); } // drips
};
const planks = (p: Pen, x0: number, x1: number, y0: number, y1: number, col = "#9a6a3a") => {
  p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col, 0);
  for (let x = x0 + 70; x < x1; x += 70) p.stroke([[x, y0], [x, y1]], 4, "#5a3a20");
  for (let x = x0 + 35; x < x1; x += 140) for (const y of [y0 + 120, y1 - 140]) p.ell(x, y, 3, 3, "#3a2a1e", 0);
};

// ---------------- cells ----------------
type Fig = { o: Outfit; f?: FrontOpts; s?: SideOpts; x?: number; y?: number; k?: number; seed?: number; under?: (p: Pen) => void };
type Cell = { label: string; figs: Fig[]; under?: (p: Pen) => void; over?: (p: Pen) => void; wide?: number; hole?: (g: CanvasRenderingContext2D, draw: () => void) => void };
const drawFig = (g: CanvasRenderingContext2D, F: Fig, i: number) => {
  g.save(); g.translate(F.x ?? 0, F.y ?? 0); if (F.k) { g.translate(300, 975); g.scale(F.k, F.k); g.translate(-300, -975); }
  if (F.s) bodySide(new Pen(g), F.o, { seed: F.seed ?? i + 1, ...F.s });
  else bodyFront(new Pen(g), F.o, { mode: "stand", seed: F.seed ?? i + 1, ...F.f });
  g.restore();
};
const CELL_W = 300, CELL_H = 600, TOP = 30;
const renderCell = (g: CanvasRenderingContext2D, c: Cell, x: number, y: number, shade: boolean) => {
  const w = CELL_W * (c.wide ?? 1);
  g.fillStyle = shade ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, w, CELL_H);
  g.save(); g.beginPath(); g.rect(x, y, w, CELL_H); g.clip();
  g.translate(x + (w - CELL_W) / 2, y + TOP + 75); g.scale(0.5, 0.5);
  const p = new Pen(g);
  void p; // user 2026-11-16: poses only (the stand-in box / stool / wall / door hooks stay unused)
  c.figs.forEach((F, i) => drawFig(g, F, i));
  g.restore();
  g.fillStyle = INK; g.font = "bold 15px Arial"; g.fillText(c.label, x + 8, y + 22);
};

// ---------------- page 1: cast ----------------
const castRow = (name: string, o: Outfit): Cell[] => {
  const fat = o.build === "fat";
  const base: Cell[] = [
    { label: `${name}: front`, figs: [{ o, f: { expr: "neutral", ...P(0) } }] },
    { label: "3/4 (lens 40)", figs: [{ o, f: { expr: "neutral", ...P(40) } }] },
    { label: "3/4 (lens -60)", figs: [{ o, f: { expr: "neutral", ...P(-60) } }] },
    { label: "profile", figs: [{ o, s: { expr: "neutral", mode: "stand" } }] },
    { label: "back", figs: [{ o, f: { expr: "neutral", ...P(180) } }] },
  ];
  const rig = armRig(o, 1);
  if (fat) return [...base,
    { label: "on his stool (3/4)", under: (p) => stool(p, 300, 975 - 0.9 * rig.HH + 6), figs: [{ o, f: { mode: "sit", chair: 1, seat: 0.9, expr: "smug", ...P(30), arms: { l: THIGH_L, r: A([0.45, 0.42], [0.2, 0.62], "glass") } } }] },
    { label: "walks (barely)", figs: [{ o, f: { mode: "stroll", phase: 0.3, expr: "annoyed", ...P(30, true) } }] },
    { label: "face: smug", figs: [{ o, f: { expr: "smug", ...P(20) } }] }];
  return [...base,
    { label: "walks 3/4", figs: [{ o, f: { mode: "march", phase: 0.3, expr: "neutral", ...P(30, true) } }] },
    { label: "profile walk", figs: [{ o, s: { expr: "neutral", mode: "march", phase: 0.3 } }] },
    { label: o === DRUNK ? "face: dazed" : o === ROBBER ? "face: nervous" : "face: grin", figs: [{ o, f: { expr: o === DRUNK ? "dazed" : o === ROBBER ? "nervous" : "grin", ...P(-25) } }] }];
};
const CAST_PAGE: Cell[][] = CAST_ALL.map(([n, o]) => castRow(n, o));

// ---------------- pages 2-3: actions (8 frames each at 30 fps) ----------------
type Action = { title: string; frames: number[]; cell: (f: number) => Cell; wide?: Cell };
const fr = (n: number) => Array.from({ length: 8 }, (_, i) => Math.round((i * n) / 7));
const talkAt = (f: number) => [0, 2, 3, 1, 2, 3, 0, 2][Math.floor(f / 3) % 8];
const HUP_L = A([-0.62, -0.05], [-0.78, -0.7], "hup"), HUP_R = mir(HUP_L);
const SIT_ = { mode: "sit" as const, chair: 1, seat: 0.9 };
const sheriffStool = (p: Pen) => stool(p, 300, 975 - 0.9 * armRig(SHERIFF, 1).HH + 6);
const GLASS_REST = A([0.45, 0.42], [0.2, 0.62], "glass"), GLASS_SIP = A([0.42, 0.18], [-0.38, -0.32], "glass");

const ACTIONS: Action[] = [
  { title: "1  Sheriff sips his whiskey on the stool (line 3, \"He just sips his whiskey\")", frames: fr(42), cell: (f) => {
    const k = ph(f, 0, 14) * (1 - ph(f, 28, 42)), arm = mixA(GLASS_REST, GLASS_SIP, k);
    return { label: `f${f}`, under: sheriffStool, figs: [{ o: SHERIFF, f: { ...SIT_, ...P(30), expr: k > 0.6 ? "smile_closed" : "smug", pitch: -0.7 * ph(f, 10, 18) * (1 - ph(f, 26, 34)), blink: f === 36 ? 1 : 0, arms: { l: THIGH_L, r: arm } } }] }; } },
  { title: "2  Sheriff: \"Relax, the box does the running for me\" (line 3)", frames: fr(36), cell: (f) => {
    const k = ph(f, 4, 16) * (1 - ph(f, 28, 36)), r = mixA(GLASS_REST, A([0.5, 0.1], [0.62, -0.08], "glass"), k);
    return { label: `f${f}`, figs: [{ o: SHERIFF, x: -25, k: 0.85, under: sheriffStool, f: { ...SIT_, ...P(25), expr: "smug", talk: talkAt(f), headUp: f === 12 ? 0.05 : 0, arms: { l: THIGH_L, r } } }] }; } },
  { title: "3  The saloon cracks up: he's so fat he hasn't chased anybody in ten years (line 2)", frames: fr(42), cell: (f) => {
    const burst = ph(f, 8, 12), rock = burst * 7 * Math.sin((f - 8) / 4);
    return { label: `f${f}`, figs: [{ o: COWBOY_RED, f: { ...P(-35), expr: f < 9 ? "holdin" : "laugh", tilt: rock, pitch: -0.4 * burst, tears: f > 14 ? ((f - 14) / 20) % 1 : -1,
      arms: { l: mixA(REST_L, A([-0.34, 0.4], [0.16, 0.78], "palm"), burst), r: mixA(REST_R, POINT, ph(f, 10, 18)) } } }] }; } },
  { title: "4  Five cowboys all swear it wasn't them (line 4)", frames: fr(30), cell: (f) => {
    const k = ph(f, 0, 8);
    return { label: `f${f}`, figs: [{ o: COWBOY_PURPLE, f: { ...P(18 * Math.sin(f / 3.5)), expr: "nervous", talk: talkAt(f), browUp: 3,
      arms: { l: mixA(REST_L, SHRUG.l, k), r: mixA(REST_R, SHRUG.r, k) } } }] }; } },
  { title: "5  Sheriff: the box has a handle; if a thief turns it, a bell rings (line 5)", frames: fr(30), cell: (f) => {
    const a = (f / 30) * 2 * Math.PI, c: P2 = [0.42, 0.02], r = 0.1, h: P2 = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    return { label: `f${f}`, figs: [{ o: SHERIFF, x: -25, k: 0.85, under: sheriffStool, f: { ...SIT_, ...P(20), expr: "smug", talk: talkAt(f), arms: { l: A([-0.5, 0.15], [-0.62, -0.42], "point"), r: A([0.5, 0.3], h, "fist") } } }] }; } },
  { title: "6  The deputy goes in alone and shines the box up with a rag (line 6)", frames: fr(32), cell: (f) => {
    const rub = Math.sin((f / 16) * 2 * Math.PI), pose = A([0.42, 0.34], [0.78 + 0.12 * rub, 0.42 + 0.04 * Math.cos((f / 16) * 2 * Math.PI)], "rag");
    const m = handAt(DEPUTY, 1, 1, A([0.42, 0.34], [0.78, 0.42], "rag"), 35), piv: P2 = [m[0] - 40, m[1] + 20];
    return { label: `f${f}`, figs: [{ o: DEPUTY, x: -95, k: 0.82, under: (p) => box(p, [piv[0] - 8, piv[1] - 34], piv, ph(f, 10, 20)), f: { ...P(35), expr: "whistle", blink: f === 18 ? 1 : 0, arms: { l: A([-0.2, 0.42], [0.18, 0.5], "tin"), r: pose } } }] }; } },
  { title: "7  Cowboy after cowboy turns the handle, and the bell never rings (line 7)", frames: fr(30), cell: (f) => {
    const a = -Math.PI / 2 + (f / 30) * 2 * Math.PI, grip = ph(f, 0, 4), base: P2 = [0.86, 0.36], R = 0.12;
    const pose = A([0.48, 0.3], [base[0] + R * Math.cos(a), base[1] + R * Math.sin(a)], "grab"), pz = { ...pose, dirty: grip > 0.5 };
    const hand = handAt(COWBOY_RED, 1, 1, pose, 40), piv = handAt(COWBOY_RED, 1, 1, A([0.48, 0.3], base, "grab"), 40);
    return { label: `f${f}`, figs: [{ o: COWBOY_RED, x: -95, k: 0.82, under: (p) => box(p, hand, piv, 1), f: { ...P(40), expr: f > 20 ? "smile" : "neutral", arms: { r: pz } } }] }; } },
  { title: "8  Searched for the gold with his hands flat on the wall (line 8): palms hidden on the wood, backs of the hands clean", frames: fr(36), cell: (f) => {
    const pat = ph(f, 4, 32), dy = 0.15 + 0.55 * pat;
    return { label: `f${f}`, under: (p) => planks(p, -160, 760, -60, 990), figs: [
      { o: COWBOY_ORANGE, x: -95, k: 0.8, f: { ...P(180), expr: "neutral", arms: { l: A([-0.55, -0.25], [-0.62, -0.85], "hup"), r: A([0.55, -0.25], [0.62, -0.85], "hup") } } },
      { o: DEPUTY, x: 190, k: 0.8, seed: 2, f: { ...P(-50), expr: "stern", arms: { l: A([-0.45, 0.3], [-0.8, dy + 0.05 * Math.sin(f)], "palm"), r: REST_R } } }] }; } },
  { title: "9  The drunk: \"Sheriff, you got ripped off, that box is junk!\" (line 9)", frames: fr(36), cell: (f) => {
    const k = ph(f, 2, 10), sway = 6 * Math.sin(f / 6);
    return { label: `f${f}`, figs: [{ o: DRUNK, f: { ...P(-30), expr: f < 6 ? "dazed" : "yell", talk: f < 6 ? -1 : 3 - (Math.floor(f / 3) % 2), tilt: sway, pitch: -0.2,
      arms: { l: mixA(REST_L, A([-0.5, -0.1], [-0.55, -0.62], "bottle"), k), r: mixA(REST_R, POINT, ph(f, 6, 14)) } } }] }; } },
  { title: "10  The last cowboy takes so long it looks like he's gooning (line 10)", frames: fr(28), cell: (f) => {
    const pump = (f / 7) % 1;
    return { label: `f${f}`, figs: [{ o: ROBBER, f: { ...P(-15), expr: "strain", browUp: 4, arms: { r: { ...A([0.3, 0.35], [0.05, 0.62], "fist"), smear: 0.7, pump } } } }],
      under: (p) => planks(p, -160, 760, -60, 990, "#3a2a22"),
      hole: (g, draw) => { g.save(); g.beginPath(); g.arc(300, 450, 200, 0, 2 * Math.PI); g.clip(); g.fillStyle = "#5a4636"; g.fillRect(0, 0, 600, 1000); draw(); g.restore(); },
      over: (p) => { const g = p.g; g.save(); g.beginPath(); g.rect(-160, -60, 920, 1050); g.arc(300, 450, 200, 0, 2 * Math.PI, true); g.clip();
        planks(p, -160, 760, -60, 990, "#9a6a3a"); g.restore(); p.ell(300, 450, 200, 200, null, 8); } }; } },
  { title: "11  \"Hands up, all of you\": four hands come up black as coal (line 11), startle 3 f then the arms rise and overshoot", frames: fr(18), cell: (f) => {
    const k = ph(f, 3, 11) * 1.12 - 0.12 * ph(f, 11, 18);
    return { label: `f${f}`, figs: [{ o: COWBOY_GREEN, f: { ...P(20), expr: f < 3 ? "neutral" : "shock", headUp: f >= 2 && f <= 5 ? 0.06 : 0,
      arms: { l: { ...mixA(REST_L, HUP_L, k), hold: k > 0.5 ? "hup" : "fist", dirty: true }, r: { ...mixA(REST_R, HUP_R, k), hold: k > 0.5 ? "hup" : "fist", dirty: true } } } }] }; },
    wide: { label: "11b  the line-up: four black hands, one spotless (the robber, teal), the sheriff aims his gun at him", wide: 8, figs: [
      ...[COWBOY_RED, COWBOY_GREEN, ROBBER, COWBOY_ORANGE, COWBOY_PURPLE].map((o, i): Fig => ({ o, x: -1750 + i * 540, k: 0.82, seed: i + 1, f: { ...P(-10 + i * 6), expr: o === ROBBER ? "nervous" : "shock",
        arms: { l: { ...HUP_L, dirty: o !== ROBBER }, r: { ...HUP_R, dirty: o !== ROBBER } } } })),
      { o: SHERIFF, x: 1420, k: 0.82, seed: 9, under: (p) => stool(p, 300, 975 - 0.9 * armRig(SHERIFF, 9).HH + 6), f: { ...SIT_, ...P(-40), expr: "stern", arms: { l: A([-0.55, 0.12], [-1.05, 0.02], "revolver"), r: THIGH_R } } }],
      over: (p) => { const at = (q: P2): P2 => [300 + (q[0] - 300) * 0.82 - 560, 975 - (975 - q[1]) * 0.82], hl = at(handAt(ROBBER, 3, -1, HUP_L, 2)), hr = at(handAt(ROBBER, 3, 1, HUP_R, 2));
        for (const [cx, cy, r] of [[hl[0] - 34, hl[1] - 40, 16], [hr[0] + 34, hr[1] - 40, 16], [(hl[0] + hr[0]) / 2, hl[1] - 70, 11]] as const) { // sparkles round the clean hands
          p.poly([[cx, cy - r], [cx + r * 0.25, cy - r * 0.25], [cx + r, cy], [cx + r * 0.25, cy + r * 0.25], [cx, cy + r], [cx - r * 0.25, cy + r * 0.25], [cx - r, cy], [cx - r * 0.25, cy - r * 0.25]], "#fff6c8", 2.5); } } } },
  { title: "12  The only clean hand belongs to the gooner; the sheriff aims his gun right at him (line 12)", frames: fr(24), cell: (f) => {
    const k = ph(f, 0, 12), l = mixA(A([-0.5, 0.42], [-0.66, 0.78], "revolver"), A([-0.55, 0.12], [-1.05, 0.02], "revolver"), k);
    return { label: `f${f}`, figs: [{ o: SHERIFF, x: 95, k: 0.64, under: sheriffStool, f: { ...SIT_, ...P(-40), expr: k > 0.5 ? "stern" : "smug", headUp: f === 13 ? 0.05 : 0, arms: { l, r: THIGH_R } } }] }; } },
  { title: "13  A cowboy yells: \"Sheriff, at least he washed after!\" (line 13)", frames: fr(36), cell: (f) => {
    const k = ph(f, 0, 6) * (1 - ph(f, 22, 28)), burst = ph(f, 24, 28);
    return { label: `f${f}`, figs: [{ o: COWBOY_PURPLE, f: { ...P(30), expr: f < 22 ? "yell" : "laugh", talk: f < 22 ? 3 - (Math.floor(f / 3) % 2) : -1, tilt: burst * 6 * Math.sin((f - 24) / 3),
      arms: { l: { ...mixA(REST_L, CUPM.l, k), dirty: true }, r: { ...mixA(REST_R, CUPM.r, k), dirty: true } } } }] }; } },
  { title: "14  You see: the deputy's rag covered that handle in black boot polish (line 14)", frames: fr(40), cell: (f) => {
    const dip = ph(f, 0, 8) * (1 - ph(f, 10, 18)), wipe = ph(f, 14, 20), rub = wipe * Math.sin((f - 20) / 2.5);
    const tinP = A([-0.2, 0.42], [0.18, 0.5], "tin"), dipP = A([0.2, 0.4], [-0.04, 0.42], "rag"), knobP = A([0.48, 0.3], [0.84 + 0.04 * rub, 0.3 + 0.05 * rub], "rag");
    const r = mixA(mixA(A([0.4, 0.38], [0.5, 0.62], "rag"), dipP, dip), knobP, wipe), hand = handAt(DEPUTY, 1, 1, A([0.48, 0.3], [0.84, 0.3], "rag"), 35);
    return { label: `f${f}`, figs: [{ o: DEPUTY, x: -95, k: 0.82, under: (p) => box(p, hand, [hand[0] + 26, hand[1] + 30], ph(f, 22, 30)), f: { ...P(35), expr: "sly", arms: { l: tinP, r } } }] }; } },
  { title: "15  The innocent guys grab it; the robber is too scared to touch it, so he just pumps the air (lines 15-16)", frames: fr(28), cell: (f) => {
    const hover = ph(f, 0, 10), shake = (1 - ph(f, 12, 14)) * 0.015 * Math.sin(f * 2.3), pumpK = ph(f, 12, 15);
    const pose = A([0.48, 0.3], [0.66 + 0.06 * hover + shake, 0.22 + shake], "open"), hand = handAt(ROBBER, 1, 1, A([0.48, 0.3], [0.86, 0.36], "grab"), 40);
    return { label: `f${f}`, figs: [{ o: ROBBER, x: -95, k: 0.82, under: (p) => box(p, hand, [hand[0] + 26, hand[1] + 30], 1), f: { ...P(40), expr: "nervous", browUp: 4, look: 0.6,
      arms: { r: pumpK > 0.5 ? { ...A([0.48, 0.2], [0.68, 0.08], "fist"), smear: 0.6, pump: (f / 7) % 1 } : pose } } }] }; } },
  { title: "16  The fat sheriff never gets off his stool, cuz the robber confesses right there (line 17)", frames: fr(36), cell: (f) => {
    const k = ph(f, 0, 14);
    return { label: `f${f}`, figs: [{ o: ROBBER, f: { ...P(-20), expr: "beg", crouch: 1.6 * k, tears: f > 10 ? ((f - 10) / 18) % 1 : -1, talk: f > 14 ? talkAt(f) : -1,
      arms: { l: mixA(HUP_L, A([-0.3, 0.35], [-0.04, 0.42], "palm"), k), r: mixA(HUP_R, A([0.3, 0.35], [0.04, 0.42], "palm"), k) } } }] }; } },
];
const PAGE_ROWS = 9;
const actionRows = (): (Cell[] | Cell)[] => {
  const rows: (Cell[] | Cell)[] = [];
  for (const a of ACTIONS) { rows.push(a.frames.map((f) => a.cell(f))); if (a.wide) rows.push(a.wide); }
  return rows;
};
const ROWS_ALL = actionRows(), TITLES: string[] = [];
for (const a of ACTIONS) { TITLES.push(a.title); if (a.wide) TITLES.push(""); }
const ROW_H = CELL_H + 34, COLS = 8;
export const SHEET_W = CELL_W * COLS, SHEET_H = 60 + ROW_H * PAGE_ROWS;
export const PAGES = 3 + Math.ceil(ROWS_ALL.length / PAGE_ROWS);

export const BellSheets: React.FC = () => {
  const page = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("bell sheets"));
  useEffect(() => { loadBell().then(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    g.fillStyle = INK; g.font = "bold 26px Arial";
    if (page === 0) {
      g.fillText("THIEF BELL: CAST SHEET v5 (new heads, hats, builds; real cloth textures; the holsters + guns are 3D props)", 12, 38);
      CAST_PAGE.forEach((row, r) => row.forEach((c, i) => renderCell(g, c, i * CELL_W, 60 + r * (CELL_H + 4), (i + r) % 2 === 1)));
    } else if (page === 1) propPage(g);
    else if (page === 2) cashPage(g);
    else {
      const pg = page - 2;
      g.fillText(`THIEF BELL: POSE SHEET ${pg}/${PAGES - 3} (poses only, 8 frames per action, 30 fps frame numbers)`, 12, 38);
      ROWS_ALL.slice((pg - 1) * PAGE_ROWS, pg * PAGE_ROWS).forEach((row, r) => {
        const y = 60 + r * ROW_H, t = TITLES[(pg - 1) * PAGE_ROWS + r];
        g.fillStyle = "#241726"; g.font = "bold 19px Arial"; if (t) g.fillText(t, 10, y + 24);
        if (Array.isArray(row)) row.forEach((c, i) => renderCell(g, c, i * CELL_W, y + 34, (i + r) % 2 === 1));
        else renderCell(g, row, 0, y + 34, false);
      });
    }
    continueRender(h);
  }); }, [h, page]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
void MENACE_L; void ONE_UP; void PALM_UP;
/** the turn sheet cast (TurnSheet.tsx): every character standing, plus the hands-up pose (black hands) */
export const TURN_CAST: { label: string; o: Outfit; f: Record<string, unknown> }[] = [
  ...CAST_ALL.map(([n, o]) => ({ label: n, o, f: { expr: "neutral" } })),
  { label: "hands up (polish)", o: COWBOY_RED, f: { expr: "shock", arms: { l: { ...HUP_L, dirty: true }, r: { ...HUP_R, dirty: true } } } },
];

// ---------------- page 2: the 3D props (three.js, the user's PBR textures) ----------------
const PROPS: [string, string, () => Object3D, number, number, number, string?][] = [ // label, key, builder, (unused), yaw, pitch, focus
  ["the crank box", "boxA", () => crankBox(false), 0, -0.55, 0.32], ["crank side", "boxB", () => crankBox(false, 1.2), 0, -1.05, 0.28],
  ["knob covered in boot polish", "boxC", () => crankBox(true, 0.6), 0, -1.15, 0.22], ["polished knob, close", "boxD", () => crankBox(true, 0.6), 0, -1.3, 0.15, "knob"],
  ["sheriff's badge (gold)", "badA", () => badge(true), 0, 0.35, 0.15], ["deputy's badge (nickel)", "badB", () => badge(false), 0, -0.4, 0.15],
  ["sheriff's revolver (nickel, ivory)", "revC", () => revolver(true), 0, 0.45, 0.25], ["revolver (blued, walnut)", "revA", () => revolver(false), 0, 0.3, 0.12],
  ["holster + gun", "holA", () => holster("#7a4a28"), 0, 0.3, 0.12], ["sheriff's holster", "holD", () => holster("#6a3a20", true), 0, -0.5, 0.15],
  ["sheriff's stool", "stool", stool3d, 0, 0.4, 0.3], ["whiskey glass", "glass", glass, 0, 0.2, 0.3],
  ["whiskey bottle", "bottle", bottle, 0, 0.4, 0.1], ["boot polish tin", "tin", tin, 0, 0.3, 0.55], ["the polishing rag", "rag", ragProp, 0, 0.3, 0.4],
  ["the outhouse", "outA", () => outhouse(0), 0, -0.5, 0.12], ["outhouse door open", "outB", () => outhouse(1.3), 0, 0.45, 0.12], ["the moon hole", "outC", () => outhouse(0), 0, -0.2, 0.05, "moon"],
  ["the bank's money sack", "sack", moneySack, 0, 0.3, 0.25], ["gold bars", "bars", goldBars, 0, 0.5, 0.45], ["robbed safe (open, empty)", "safe", () => safe(1.9), 0, 0.5, 0.18],
  ["saloon lantern", "lamp", lantern, 0, 0.3, 0.15], ["spittoon", "spit", spittoon, 0, 0.3, 0.3], ["whiskey barrel", "barrel", barrel, 0, 0.3, 0.2], ["poker chips + cards", "poker", pokerChips, 0, 0.3, 0.6],
];
const propPage = (g: CanvasRenderingContext2D) => {
  g.fillText("THIEF BELL: 3D PROPS v3 (three.js; leather, cherry, dark wood, planks, rusty iron, metal, linen textures from the textures folder)", 12, 38);
  const PW = 600, PH = 640;
  PROPS.forEach(([lab, key, mk, , yaw, pitch, focus], i) => {
    const x = (i % 4) * PW, y = 60 + Math.floor(i / 4) * PH;
    g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, PW, PH);
    g.drawImage(snapFit(key, mk, yaw, pitch, 1024, focus), x + 20, y + 50, 560, 560);
    g.fillStyle = INK; g.font = "bold 18px Arial"; g.fillText(lab, x + 10, y + 28);
  });
};
/** the turn sheet waits for the textures + 3D props like the sheets do */
const TURN = makeTurnSheet(toonMod, TURN_CAST);
export const BELL_TURN = { frames: TURN.frames, width: TURN.width, height: TURN.height };
export const BellTurnSheet: React.FC = () => {
  const [ok, setOk] = useState(false), [h] = useState(() => delayRender("bell turn props"));
  useEffect(() => { loadBell().then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok ? <TURN.Sheet /> : null;
};

// ---------------- page 3: cash + its physics (ref: "How Mine Salting Worked" f1270-1410) ----------------
const pile = () => { const gr = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = bundle(20 + i); b.position.set(((i * 37) % 7 - 3) * 0.004, i * (BUNDLE_H + 0.001), ((i * 53) % 5 - 2) * 0.003); b.rotation.y = ((i * 29) % 9 - 4) * 0.04; gr.add(b); } return gr; };
const scatter = () => { const gr = new THREE.Group(); for (const [i, r] of TOSS.entries()) { const q = flight(r, 90, stackFloors(TOSS, 90)[i])[89], h = new THREE.Group(); h.position.set(...q.p); h.rotation.y = q.yaw; const b = bill(0, 0, SCENE_NOTE.toss); b.rotation.x = q.a; h.add(b); gr.add(h); } return gr; };
/** all five real notes fanned on the table, alternately face up / face down (fronts + backs) */
const fan = () => { const gr = new THREE.Group(); NOTES.forEach((k, i) => { const h = new THREE.Group(), b = bill(0, 0, k); if (i % 2) b.rotation.z = Math.PI; /* turned end-for-end like a hand does: backs read upright */ h.add(b); h.position.set((i - 2) * 0.05, 0.003 + i * 0.0012, (i - 2) * -0.07); h.rotation.y = (i - 2) * 0.18; gr.add(h); }); return gr; };
const CASH_STILLS: [string, string, () => Object3D, number, number, string?][] = [
  ["1890 $100 Treasury note, front (real scan, aged)", "billF", () => bill(0.004, 0, "n100"), 0.2, 0.9], ["its back (the 'watermelon' 100)", "billB", () => { const b = bill(0.004, 0, "n100"); b.rotation.z = Math.PI; return b; }, 0.2, 0.9],
  ["the five 1878-1890 notes used (fronts + backs)", "fan", fan, 0.15, 0.75], ["a note flexing in the air", "billFlex", () => bill(0.022, 0.006, "n20g"), 0.6, 0.35],
  ["a banded bundle (kraft bank strap)", "bundle", () => bundle(3), 0.5, 0.45],
  ["a pile of bundles (on a head / in arms)", "pile", pile, 0.4, 0.3], ["the open money case", "case", () => moneyCase(1.95), 0.3, 0.6],
  ["bills settled on the floor (end of the toss)", "scatter", scatter, 0.0, 1.0],
];
const STRIPS: [string, "toss" | "peel" | "settle", number[], number, number, number][] = [ // title, scene, frames, size m, centre x, centre y
  ["TOSS: a bundle bursts, 26 bills fan up, rock / tumble down and settle (30 fps frames)", "toss", [0, 5, 10, 16, 24, 34, 50, 80], 2.4, 0, 1.0],
  ["PEEL: running with a bundle, bills peel off every ~4 f and trail behind, landing flat (camera follows the runner)", "peel", [0, 12, 24, 36, 48, 60, 72, 84], 2.2, NaN, 0.85],
  ["SETTLE: one bill from 0.6 m, close: rock, glide, skid, one small bounce, flat", "settle", [0, 6, 10, 14, 18, 22, 28, 40], 1.0, 0.2, 0.32],
];
const cashPage = (g: CanvasRenderingContext2D) => {
  g.fillText("THIEF BELL: CASH v12 (real 1878-1890 US notes, aged; bundles, case; deterministic flutter physics)", 12, 38);
  CASH_STILLS.forEach(([lab, key, mk, yaw, pitch], i) => {
    const x = (i % 4) * 600, y = 60 + Math.floor(i / 4) * 640;
    g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, 600, 640);
    g.drawImage(snapLit(key, mk, yaw, pitch, 1024), x + 20, y + 50, 560, 560); // the lit set (warm key, soft shadows, planks)
    g.fillStyle = INK; g.font = "bold 18px Arial"; g.fillText(lab, x + 10, y + 28);
  });
  STRIPS.forEach(([title, kind, frames, size, cx, cy], r) => {
    const y = 60 + 2 * 640 + r * ROW_H;
    g.fillStyle = "#241726"; g.font = "bold 19px Arial"; g.fillText(title, 10, y + 24);
    frames.forEach((f, i) => {
      const x = i * CELL_W; g.fillStyle = (i + r) % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y + 34, CELL_W, CELL_H);
      const X = Number.isNaN(cx) ? peelAt(f / 30)[0] - 0.55 : cx; // the peel camera rides with the runner, the trail behind him
      const c = snapLit(`cash-${kind}-${f}`, () => cashScene(kind, f, false), 0, 0.32, 512, { c: [X, cy, 0], w: size });
      g.drawImage(c, x + 5, y + 34 + (CELL_H - 290) / 2, 290, 290);
      g.fillStyle = INK; g.font = "bold 15px Arial"; g.fillText(`f${f}`, x + 8, y + 56);
    });
  });
};
