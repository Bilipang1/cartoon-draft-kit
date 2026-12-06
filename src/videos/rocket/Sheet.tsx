// Hitler rides 50 V-2s (script v24 FINAL, 2026-11-18): cast sheet, 3D prop sheet, MOTION strips (every frame at 30 fps), a
// 30 fps motion preview (comp RocketMotion) and the turn cast.
// r2 (user: "the characters need more detailing, gooning and binocular that's not good ... it must be 30fps so no twitching
// hands"): the binoculars are a real held prop (engine hold "binoc" + this short's Hold3D hook) and the oxygen mask sits on the
// head ball (engine Face3D hook), so both move with the hand / head on every frame; hands raised to the face draw over the
// head (ArmPose.over); falling arms are posed (FrontOpts.fallArms); uniforms got ribbons, Sam Browne, gold tabs, Churchill an
// open suit coat + pocket square + polka-dot bow. Motion rules: every value is a smooth function of the frame (no frame
// pops, no alternating shakes), a prop never switches holder, expression swaps hide inside a blink.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, armRig, INK, ArmPose, Expr } from "../../engine/toon";
import { A, mixA, mir, REST_L, REST_R, CUPM } from "../../engine/arms";
import { lensOpts, makeTurnSheet } from "../../TurnSheet";
import * as toonMod from "../../engine/toon";
import type { Object3D } from "three";
import { loadFabrics } from "../ghost/people";
import { HITLER_R as HITLER, CHURCHILL_R as CHURCHILL, CHURCHILL_R_SIDE, GENERAL_A_R as GENERAL_A, GENERAL_B_R as GENERAL_B } from "./people";
import { loadRocketProps, snapFit, v2rocket, ride, oxyMask, binoculars, cabbage, cabbageField, crater } from "./props3d";

const CAST_ALL: [string, Outfit][] = [["Hitler", HITLER], ["Churchill", CHURCHILL], ["General A (\"get in the bunker\")", GENERAL_A], ["General B (squints)", GENERAL_B]];
const loadAll = () => Promise.all([loadFabrics(), loadRocketProps()]);

// ---------------- helpers ----------------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const ph = (f: number, a: number, b: number) => ss((f - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const P = (yaw: number, walking = false) => { const { look: _l, ...o } = lensOpts(yaw, 0, walking); return { ...o, look: 0 }; };
type P2 = [number, number];
const BUILD_A: Record<string, number> = { adult: 118, fat: 122, tall: 112, stout: 118, kid: 112 };
const headW = (o: Outfit) => 2 * BUILD_A[o.build ?? "adult"];
/** a front-view arm pose whose hand lands on design point T (standing coords: a seated card's shoulder drops with it) */
const poseTo = (o: Outfit, side: -1 | 1, T: P2, hold: ArmPose["hold"] = "fist", bow = 0.25, extra: Partial<ArmPose> = {}): ArmPose => {
  const rig = armRig(o, 1), S = rig.S(side), HH = rig.HH, h: P2 = [(T[0] - S[0]) / HH, (T[1] - S[1]) / HH];
  return { ...A([h[0] / 2 + side * bow, h[1] / 2 + 0.18], h, hold), ...extra };
};
const eyesAt = (o: Outfit): P2 => { const r = armRig(o, 1); return [300, r.chin - 0.55 * r.HH]; };
const mouthAt = (o: Outfit): P2 => { const r = armRig(o, 1); return [300, r.chin - 0.27 * r.HH]; };
/** a 4-frame blink centred on frame s (an expression swap hides in it) */
const blinkAt = (f: number, ...s: number[]) => Math.max(0, ...s.map((x) => 1 - Math.abs(f - x) / 2));
/** the expression before / after a swap frame (the swap sits at the blink's shut frame) */
const swap = (f: number, at: number, a: Expr, b: Expr): Expr => (f < at ? a : b);
const talkAt = (f: number) => [0, 2, 3, 1, 2, 3, 0, 2][Math.floor(f / 3) % 8];

// ---------------- figures ----------------
type Fig = { o: Outfit; f?: FrontOpts; s?: SideOpts; x?: number; y?: number; k?: number; rot?: number; piv?: number; seed?: number };
const drawFig = (g: CanvasRenderingContext2D, F: Fig) => {
  g.save(); g.translate(F.x ?? 0, F.y ?? 0);
  if (F.k) { g.translate(300, 975); g.scale(F.k, F.k); g.translate(-300, -975); }
  if (F.rot) { const py = F.piv ?? 560; g.translate(300, py); g.rotate((F.rot * Math.PI) / 180); g.translate(-300, -py); }
  if (F.s) bodySide(new Pen(g), F.o, { seed: F.seed ?? 1, ...F.s });
  else bodyFront(new Pen(g), F.o, { mode: "stand", seed: F.seed ?? 1, ...F.f });
  g.restore();
};
/** one figure in a w x h cell at (x, y): the 600 x 1000 design canvas scaled to fit */
const cell = (g: CanvasRenderingContext2D, F: Fig, x: number, y: number, w: number, h: number, label: string, shade: boolean, top = 22) => {
  g.fillStyle = shade ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const s = Math.min(w / 600, (h - top) / 1000) * 0.98; g.translate(x + (w - 600 * s) / 2, y + top + (h - top - 1000 * s) / 2); g.scale(s, s);
  drawFig(g, F); g.restore();
  g.fillStyle = INK; g.font = `bold ${Math.round(top * 0.62)}px Arial`; g.fillText(label, x + 6, y + top * 0.75);
};

// ---------------- the actions (each a smooth function of the frame, 30 fps) ----------------
const SIT = { mode: "sit" as const, seat: 0.9 };
const RH = armRig(HITLER, 1);
const GRIP_L = poseTo(HITLER, -1, [300 - 78, RH.chin + 0.62 * RH.HH], "fist", 0.32), GRIP_R = mir(GRIP_L);
const LIMP_L = A([-0.5, 0.45], [-0.56, 0.95], "open"), LIMP_R = mir(LIMP_L);
/** the rest arms drawn on the front layer, so a reach from rest never swaps layers halfway (a 1-frame pop) */
const RESTF_L: ArmPose = { ...REST_L, front: true }, RESTF_R: ArmPose = { ...REST_R, front: true };
/** both hands at the mask's sides (k 0 at the chest .. 1 on the face), over the head so they hold it in front */
const maskHands = (k: number) => { const m = mouthAt(HITLER), y = m[1] + (1 - k) * 0.95 * RH.HH + 0.06 * RH.HH, dx = 0.24 * headW(HITLER);
  return { l: poseTo(HITLER, -1, [m[0] - dx, y], "fist", 0.2, { over: true }), r: poseTo(HITLER, 1, [m[0] + dx, y], "fist", 0.2, { over: true }) }; };
const RC = armRig(CHURCHILL, 1), CE = eyesAt(CHURCHILL), CW = headW(CHURCHILL);
/** Churchill's goon arm: the near forearm level across his fly under the belly (the Edison gag's smear), pumping */
const goonArm = (f: number, k = 0.3): ArmPose => ({ ...poseTo(CHURCHILL, -1, [300 + 0.05 * CW, RC.hipY + 0.05 * RC.HH], "fist", 0.05), smear: k, pump: (f / 6) % 1 });
/** the binocular hand: c 1 = up at the eyes (gripping the near barrel), 0 = lowered to the chest */
const binocArm = (c: number): ArmPose => {
  const up: P2 = [CE[0] + 0.3 * CW, CE[1] + 0.03 * RC.HH], down: P2 = [300 + 0.3 * CW, RC.chin + 0.55 * RC.HH];
  return poseTo(CHURCHILL, 1, [lerp(down[0], up[0], c), lerp(down[1], up[1], c)], "binoc", lerp(0.24, 0.14, c), { coat: c, over: true });
};
const RB = armRig(GENERAL_B, 1), BE = eyesAt(GENERAL_B), BW = headW(GENERAL_B);
const CUP_B = poseTo(GENERAL_B, -1, [mouthAt(GENERAL_B)[0] - 0.34 * BW, mouthAt(GENERAL_B)[1] + 0.04 * RB.HH], "palm", 0.42, { over: true });
const BROW = poseTo(GENERAL_B, 1, [BE[0] + 0.04 * BW, BE[1] - 0.2 * RB.HH], "palm", 0.48, { over: true });

type Action = { title: string; n: number; fig: (f: number) => Fig };
const walkPh = (f: number, v: number, cyc: number) => (f * v) / 30 / cyc; // phase from metres walked (v m/s, cyc m per cycle)
const ACTIONS: Action[] = [
  { title: "1  Hitler grips the handlebar, sly grin (lines 1, 3). Seated; hands ease off the knees onto the bar", n: 30, fig: (f) => {
    const k = ph(f, 3, 18);
    return { o: HITLER, f: { ...SIT, ...P(15), expr: swap(f, 16, "stern", "sly"), blink: blinkAt(f, 16), arms: { l: mixA(RESTF_L, GRIP_L, k), r: mixA(RESTF_R, GRIP_R, k) } } }; } },
  { title: "2  Lift-off (line 1): the kick pushes him down into the seat (eased, no shake), shock, then the sly grin", n: 30, fig: (f) => {
    const kick = ph(f, 0, 7) * (1 - ph(f, 8, 22));
    return { o: HITLER, y: 14 * kick, f: { ...SIT, ...P(15), expr: swap(f, 12, "shock", "sly"), blink: blinkAt(f, 12), crouch: 0.45 * kick, headUp: -0.04 * kick, arms: { l: GRIP_L, r: GRIP_R } } }; } },
  { title: "3  General A: \"Sir, Hitler's coming, get in the bunker!\" (line 4): startle, arms fly up, yelling, arms wave slowly", n: 36, fig: (f) => {
    const k = ph(f, 2, 11) * 1.08 - 0.08 * ph(f, 11, 17), wv = 0.06 * Math.sin(((f - 9) / 18) * 2 * Math.PI) * ph(f, 9, 14);
    const up = A([-0.6, -0.1], [-0.7, -0.62], "open");
    return { o: GENERAL_A, f: { ...P(-20), expr: swap(f, 2, "neutral", "yell"), talk: f < 3 ? -1 : 3 - (Math.floor(f / 3) % 2), headUp: 0.05 * ph(f, 1, 3) * (1 - ph(f, 4, 9)),
      arms: { l: { ...mixA(RESTF_L, up, k), h: [lerp(REST_L.h[0], up.h[0], k) + wv, lerp(REST_L.h[1], up.h[1], k)] }, r: { ...mixA(RESTF_R, mir(up), k), h: [lerp(REST_R.h[0], -up.h[0], k) + wv, lerp(REST_R.h[1], up.h[1], k)] } } } }; } },
  { title: "4  General B: \"get in the bunker!\" (line 4): one hand cupped at his mouth, the other points off to the stairs", n: 30, fig: (f) => {
    const k = ph(f, 2, 10), pk = ph(f, 8, 18);
    return { o: GENERAL_B, f: { ...P(10), expr: "yell", talk: 3 - (Math.floor(f / 3) % 2), arms: { l: mixA(RESTF_L, CUP_B, k), r: mixA(RESTF_R, A([0.3, 0.3], [0.28, 0.5], "point"), pk) } } }; } },
  { title: "5  Churchill keeps gooning with his binoculars (line 5): binoculars up at his eyes in his right hand, the left gooning", n: 36, fig: (f) => (
    { o: CHURCHILL, f: { ...P(-50), expr: "goon", tilt: 1.2 * Math.sin((f / 36) * 2 * Math.PI), arms: { l: goonArm(f), r: binocArm(1) } } }) },
  { title: "6  \"Relax, they always miss\" (line 5): he lowers the binoculars to his chest and talks, smug; the goon arm never stops", n: 36, fig: (f) => {
    const c = 1 - ph(f, 2, 16);
    return { o: CHURCHILL, f: { ...P(-50), expr: swap(f, 10, "goon", "smug"), blink: blinkAt(f, 10), talk: f > 14 ? talkAt(f) : -1, arms: { l: goonArm(f, 0.25), r: binocArm(c) } } }; } },
  { title: "7  Hitler pulls on his oxygen mask (line 6): hands off the bar, the mask comes up from his chest onto his face, hands back", n: 36, fig: (f) => {
    const toMask = ph(f, 0, 7), k = ph(f, 5, 26), back = ph(f, 27, 35), hands = maskHands(k);
    const arm = (g: ArmPose, m: ArmPose) => ({ ...mixA(mixA(g, m, toMask), g, back), over: true });
    return { o: HITLER, f: { ...SIT, ...P(0), expr: "stern", oxy: k, arms: { l: arm(GRIP_L, hands.l), r: arm(GRIP_R, hands.r) } } }; } },
  { title: "8  His arms go floppy, blackout (line 6): hands slide off the bar and dangle, the head lolls, eyes go spiral (mask on)", n: 40, fig: (f) => {
    const k = ph(f, 4, 20), loll = ph(f, 8, 28), sway = (1 - ph(f, 22, 40)) * 0.04 * Math.sin(((f - 4) / 20) * 2 * Math.PI) * k;
    const l = mixA(GRIP_L, LIMP_L, k), r = mixA(GRIP_R, LIMP_R, ph(f, 6, 22));
    return { o: HITLER, f: { ...SIT, ...P(0), expr: swap(f, 10, "stern", "dazed"), blink: blinkAt(f, 10), oxy: 1, headTilt: 1.5 * loll, tilt: -3 * loll,
      arms: { l: { ...l, h: [l.h[0], l.h[1] + sway] }, r: { ...r, h: [r.h[0], r.h[1] - sway] } } } }; } },
  { title: "9  General B squints up at the sky: \"Why isn't he steering?\" (line 7): hand flat over his brows, slit eyes, head tipped up", n: 36, fig: (f) => {
    const k = ph(f, 0, 10);
    return { o: GENERAL_B, f: { ...P(0), expr: swap(f, 5, "neutral", "annoyed"), blink: blinkAt(f, 5), talk: f > 14 ? [0, 1, 1, 0][Math.floor(f / 3) % 4] : -1, headUp: 0.03 * k, pitch: -0.6 * k,
      arms: { l: REST_L, r: { ...mixA(RESTF_R, BROW, k), over: true } } } }; } },
  { title: "10  Churchill doesn't even stop gooning, explains the thin air (line 8): binoculars held at his chest, talking, smug", n: 36, fig: (f) => (
    { o: CHURCHILL, f: { ...P(-45), expr: "smug", talk: talkAt(f), headUp: 0.03 * ph(f, 10, 12) * (1 - ph(f, 12, 16)), arms: { l: goonArm(f, 0.35), r: binocArm(0) } } }) },
  { title: "11  Hitler comes screaming down (line 9): tumbling, arms + legs flailing, eyes wide over the mask", n: 36, fig: (f) => {
    const fl = Math.sin((f / 9) * 2 * Math.PI), fl2 = Math.sin((f / 9) * 2 * Math.PI + 1.7);
    return { o: HITLER, k: 0.78, piv: 470, rot: f * 10, f: { mode: "fall", fallArms: true, ...P(0), expr: "shock", oxy: 1,
      arms: { l: A([-0.6, -0.1], [-0.84 + 0.1 * fl, -0.5 - 0.14 * fl], "open"), r: A([0.6, -0.1], [0.84 - 0.1 * fl2, -0.5 + 0.14 * fl2], "open") } } }; } },
  { title: "12  Face first into the cabbages (line 10): tips head-down, plunges (the mask knocked down off his face), legs kick, then still (X eyes)", n: 40, fig: (f) => {
    const k = ph(f, 0, 10), plunge = ph(f, 8, 14), kick = (1 - ph(f, 20, 36)) * Math.sin(((f - 12) / 10) * 2 * Math.PI) * ph(f, 12, 15);
    return { o: HITLER, k: 0.74, x: 60 * (1 - k), piv: 470, rot: 90 + 90 * k + 5 * kick, y: -150 * k + 200 * plunge, f: { mode: "fall", fallArms: true, ...P(0),
      expr: swap(f, 14, "shock", "dead"), blink: blinkAt(f, 14), oxy: 1 - 0.5 * ph(f, 12, 16),
      arms: { l: A([-0.5, 0.2], [-0.72, 0.5 + 0.08 * kick], "open"), r: A([0.5, 0.2], [0.72, 0.5 - 0.08 * kick], "open") } } }; } },
  // walks: the engine's trained gait, phase from metres walked (no sliding), lens 3/4
  { title: "W1  Hitler walks to the rig (march, 1.3 m/s)", n: 37, fig: (f) => ({ o: HITLER, f: { mode: "march", phase: walkPh(f, 1.3, 1.6 * 1.3 / 1.6), stride: 1.3 / 1.6, expr: "stern", ...P(20, true) } }) },
  { title: "W2  Churchill strolls onto the roof (fat, stroll 0.9 m/s)", n: 40, fig: (f) => ({ o: CHURCHILL, f: { mode: "stroll", phase: walkPh(f, 0.9, 1.2 * 0.9 / 1.2), stride: 0.9 / 1.2, expr: "smug", ...P(20, true) } }) },
  { title: "W3  General A runs up the stairs to Churchill (run 3 m/s)", n: 24, fig: (f) => ({ o: GENERAL_A, f: { mode: "run", phase: walkPh(f, 3, 2.4 * 0.75), stride: 0.75, expr: "yell", ...P(15, true) } }) },
  { title: "W4  General B hurries after him (march 1.5 m/s)", n: 32, fig: (f) => ({ o: GENERAL_B, f: { mode: "march", phase: walkPh(f, 1.5, 1.6 * 1.5 / 1.6), stride: 1.5 / 1.6, expr: "nervous", ...P(-20, true) } }) },
];

// ---------------- pages ----------------
const SHEET_COLS = 8, CELL_W = 300, CELL_H = 600;
export const SHEET_W = CELL_W * SHEET_COLS, SHEET_H = 3864;
// motion strips: every frame, 12 per row
const MC = 12, MW = SHEET_W / MC, MH = 340, TITLE_H = 30;
type Row = { title?: string; a: number; f0: number };
const ROWS: Row[] = ACTIONS.flatMap((a, i) => Array.from({ length: Math.ceil(a.n / MC) }, (_, r) => ({ title: r ? undefined : a.title, a: i, f0: r * MC })));
const rowH = (r: Row) => MH + (r.title ? TITLE_H : 4);
const MPAGES: Row[][] = []; { let cur: Row[] = [], h = 60; for (const r of ROWS) { if (h + rowH(r) > SHEET_H && cur.length) { MPAGES.push(cur); cur = []; h = 60; } if (!cur.length && !r.title) r.title = ACTIONS[r.a].title + " (cont.)"; cur.push(r); h += rowH(r); } if (cur.length) MPAGES.push(cur); }
export const PAGES = 2 + MPAGES.length;

const castRow = (name: string, o: Outfit): [string, Fig][] => {
  const base: [string, Fig][] = [
    [`${name}: front`, { o, f: { expr: "neutral", ...P(0) } }], ["3/4 (lens 40)", { o, f: { expr: "neutral", ...P(40) } }],
    ["3/4 (lens -60)", { o, f: { expr: "neutral", ...P(-60) } }], ["profile", { o: o === CHURCHILL ? CHURCHILL_R_SIDE : o, s: { expr: "neutral", mode: "stand" } }],
    ["back", { o, f: { expr: "neutral", ...P(180) } }]];
  if (o === HITLER) return [...base, ["seated, sly grin", { o, f: { ...SIT, ...P(25), expr: "sly" } }], ["oxygen mask on (3/4)", { o, f: { expr: "stern", oxy: 1, ...P(30) } }], ["blackout (dazed)", { o, f: { expr: "dazed", oxy: 1, ...P(-20), headTilt: 1 } }]];
  if (o === CHURCHILL) return [...base, ["binoculars up (3/4)", { o, f: { expr: "goon", ...P(50), arms: { r: binocArm(1) } } }], ["face: goon", { o, f: { expr: "goon", ...P(15) } }], ["face: smug", { o, f: { expr: "smug", ...P(-25) } }]];
  return [...base, ["walks 3/4", { o, f: { mode: "march", phase: 0.3, expr: "neutral", ...P(30, true) } }], ["face: yell", { o, f: { expr: "yell", talk: 3, ...P(-25) } }], ["face: squint", { o, f: { expr: "annoyed", ...P(20) } }]];
};
const PROPS: [string, () => Object3D, number, number, string?, number?][] = [
  ["V-2, test paint (black/white checks)", () => v2rocket("test", 0.03), 0.5, 0.12], ["V-2, 1944 field camouflage", () => v2rocket("camo", 0.03), 0.5, 0.12],
  ["V-2 tail: fins, air rudders, jet vanes", () => v2rocket("test", 0.03), 0.5, -0.45, "sec0", 1.3], ["THE RIDE: 50 V-2s lashed in one bundle", () => ride("test"), 0.35, 0.25],
  ["the ride's deck: tractor seat, handlebar", () => ride("test"), 0.5, 0.42, "deck", 1.05], ["the bundle blowing apart (line 9)", () => ride("test", 1), 0.35, 0.2],
  ["oxygen mask (Luftwaffe 10-69 pattern)", () => oxyMask(1), 0.6, 0.15], ["oxygen mask, front", () => oxyMask(0.6), 0, 0.05],
  ["binoculars (7x50 field glasses)", binoculars, 0.7, 0.35], ["binoculars, objective end", binoculars, 0, 0.12],
  ["savoy cabbage", () => cabbage(2), 0.3, 0.5], ["the cabbage field (rows)", () => cabbageField(5, 7), 0.4, 0.55],
  ["V-2 crater: lip, clods, scorch, a torn fin, smashed cabbages", () => crater("test"), 0.3, 0.62], ["crater, low view", () => crater("test"), 0.9, 0.22],
];

export const RocketSheets: React.FC = () => {
  const page = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const h = delayRender("rocket sheets " + page); /* one hold per page: a reused component must not be captured before it redraws */ loadAll().then(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, SHEET_W, SHEET_H); g.fillStyle = INK; g.font = "bold 26px Arial";
    if (page === 0) {
      g.fillText("V-2 RIDE: CAST SHEET v2 (detail pass: ribbons, Sam Browne, gold tabs, suit coat, polka-dot bow, skin hands; held 3D binoculars, mask on the face)", 12, 38);
      CAST_ALL.forEach(([n, o], r) => castRow(n, o).forEach(([lab, F], i) => cell(g, F, i * CELL_W, 60 + r * (CELL_H + 4), CELL_W, CELL_H, lab, (i + r) % 2 === 1)));
    } else if (page === 1) {
      g.fillText("V-2 RIDE: 3D PROPS v1 (approved; the binoculars + mask now ride on the hand / face through engine hooks)", 12, 38);
      PROPS.forEach(([lab, mk, yaw, pitch, focus, zoom], i) => { const x = (i % 4) * 600, y = 60 + Math.floor(i / 4) * 640;
        g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, 600, 640); g.drawImage(snapFit("p" + i, mk, yaw, pitch, 1024, focus, zoom ?? 3), x + 20, y + 50, 560, 560);
        g.fillStyle = INK; g.font = "bold 18px Arial"; g.fillText(lab, x + 10, y + 28); });
    } else {
      const rows = MPAGES[page - 2];
      g.fillText(`V-2 RIDE: MOTION SHEET ${page - 1}/${MPAGES.length} (EVERY frame at 30 fps, left to right; look for jumps between neighbours)`, 12, 38);
      let y = 60;
      rows.forEach((r, ri) => {
        if (r.title) { g.fillStyle = INK; g.font = "bold 19px Arial"; g.fillText(r.title, 10, y + 22); y += TITLE_H; } else y += 4;
        const a = ACTIONS[r.a];
        for (let i = 0; i < MC && r.f0 + i < a.n; i++) cell(g, a.fig(r.f0 + i), i * MW, y, MW, MH, `f${r.f0 + i}`, (i + ri) % 2 === 1, 18);
        y += MH;
      });
    }
    continueRender(h);
  }).catch((e) => { console.error(e); continueRender(h); }); }, [page]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};

// ---------------- the 30 fps preview: every action looping in a 4 x 4 grid ----------------
export const MOTION_W = 1080, MOTION_H = 1920, MOTION_FRAMES = 150;
export const RocketMotion: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const h = delayRender("rocket motion " + f); loadAll().then(() => {
    const g = ref.current!.getContext("2d")!, cw = MOTION_W / 4, ch = MOTION_H / 4;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, MOTION_W, MOTION_H);
    ACTIONS.forEach((a, i) => { const [num, rest] = a.title.split("  "); cell(g, a.fig(f % a.n), (i % 4) * cw, Math.floor(i / 4) * ch, cw, ch, num + "  " + rest.split(" (")[0].split(":")[0].slice(0, 32), (i + Math.floor(i / 4)) % 2 === 1, 24); });
    continueRender(h);
  }).catch((e) => { console.error(e); continueRender(h); }); }, [f]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={MOTION_W} height={MOTION_H} /></AbsoluteFill>;
};

/** the turn sheet cast (TurnSheet.tsx): everyone standing, Churchill gooning with the binoculars up, Hitler masked on the bar */
export const TURN_CAST: { label: string; o: Outfit; f: Record<string, unknown> }[] = [
  ...CAST_ALL.map(([n, o]) => ({ label: n, o, f: { expr: "neutral" } })),
  { label: "Churchill gooning, binoculars", o: CHURCHILL, f: { expr: "goon", arms: { l: goonArm(3), r: binocArm(1) } } },
  { label: "Hitler, mask on, on the bar", o: HITLER, f: { ...SIT, expr: "stern", oxy: 1, arms: { l: GRIP_L, r: GRIP_R } } },
];
const TURN = makeTurnSheet(toonMod, TURN_CAST);
export const ROCKET_TURN = { frames: TURN.frames, width: TURN.width, height: TURN.height };
export const RocketTurnSheet: React.FC = () => {
  const [ok, setOk] = useState(false), [h] = useState(() => delayRender("rocket turn"));
  useEffect(() => { loadAll().then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok ? <TURN.Sheet /> : null;
};
