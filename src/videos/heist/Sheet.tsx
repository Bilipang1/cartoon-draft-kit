// Heist (GTA gold vault, script v23 APPROVED 2026-11-18): cast sheet, 3D prop sheet, MOTION strips (every frame at 30 fps,
// one strip per script action), a 30 fps motion preview (comp HeistMotion) and the turn cast. Built like rocket/Sheet.tsx
// (the user's V-2 rules: detail, real 3D props, every frame a smooth function of time, no twitching hands, expression swaps
// inside a blink). No engine edits: the held props (shovel, gold, plans, keys, cuffs, timber, wheel) and Hawking's chair are
// 3D sprites drawn at the posed hand on these sheets; in the film they need engine Hold kinds (ask first).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, armRig, INK, LIMB, ArmPose, Expr, setWalk2 } from "../../engine/toon";
import { A, mixA, mir, REST_L, REST_R, LAUGH_BELLY, POINT, PALM_UP } from "../../engine/arms";
import { lensOpts, makeTurnSheet } from "../../TurnSheet";
import * as toonMod from "../../engine/toon";
import type { Object3D } from "three";
import { loadFabrics } from "../ghost/people";
import { HITLER, BIG_SMOKE, CJ, HAWKING, COP_A, COP_B } from "./people";
import { loadHeistProps, snapFit, snap, wheelchair, shovel, goldBar, goldStack, goldPile, plan, carKeys, handcuffs, propTimber, steeringWheel, doorPanel, speechScreen, heistBoard, markerPen, BOARD_PLANS, PLAN_ON_BOARD, BOARD_FLOOR, BOARD_W } from "./props3d";

const CAST_ALL: [string, Outfit][] = [["CJ", CJ], ["Big Smoke", BIG_SMOKE], ["Hitler", HITLER], ["Hawking", HAWKING], ["Cop A", COP_A], ["Cop B", COP_B]];
const loadAll = () => Promise.all([loadFabrics(), loadHeistProps()]);

// ---------------- helpers ----------------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const ph = (f: number, a: number, b: number) => ss((f - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const P = (yaw: number, walking = false) => { const { look: _l, ...o } = lensOpts(yaw, 0, walking); return { ...o, look: 0 }; };
type P2 = [number, number];
const LEGS: Record<string, number> = { adult: 1.4, stout: 1.32, kid: 1.0, tall: 1.75, fat: 1.08 };
const BUILD_A: Record<string, number> = { adult: 118, fat: 122, tall: 112, stout: 118, kid: 112 };
const headW = (o: Outfit) => 2 * BUILD_A[o.build ?? "adult"];
const rig = (o: Outfit) => armRig(o, 1);
/** design units per metre for props (cartoon heads are big: a head height = 0.32 m of prop scale) */
const upm = (o: Outfit) => rig(o).HH / 0.32;
/** how far a seated card's shoulders drop (seat = hip height above the soles in head heights) */
const dropOf = (o: Outfit, seat?: number) => (seat === undefined ? 0 : (LEGS[o.build ?? "adult"] - seat) * rig(o).HH);
/** a front-view arm pose whose hand lands on design point T (actual card coords; `drop` = a seated card's shoulder drop) */
const poseTo = (o: Outfit, side: -1 | 1, T: P2, hold: ArmPose["hold"] = "fist", bow = 0.25, extra: Partial<ArmPose> = {}, drop = 0): ArmPose => {
  const r = rig(o), S = r.S(side), HH = r.HH, h: P2 = [(T[0] - S[0]) / HH, (T[1] - drop - S[1]) / HH];
  return { ...A([h[0] / 2 + side * bow, h[1] / 2 + 0.18], h, hold), ...extra };
};
/** a hand pinned at card point T (abs arm: never moved by the body's turn), so a prop and the redrawn hand ball sit on it */
const pin = (T: P2, hold: ArmPose["hold"] = "fist"): ArmPose => ({ e: [0, 0], h: T, abs: true, natural: true, len: 1.05, hold, front: true });
/** a 4-frame blink centred on frame s (an expression swap hides in it) */
const blinkAt = (f: number, ...s: number[]) => Math.max(0, ...s.map((x) => 1 - Math.abs(f - x) / 2));
const swap = (f: number, at: number, a: Expr, b: Expr): Expr => (f < at ? a : b);
const talkAt = (f: number) => [0, 2, 3, 1, 2, 3, 0, 2][Math.floor(f / 3) % 8];
const RESTF_L: ArmPose = { ...REST_L, front: true }, RESTF_R: ArmPose = { ...REST_R, front: true };
/** the rest arms at the build's own rest point (a fat belly needs them further out), on the front layer */
const restF = (o: Outfit, side: -1 | 1): ArmPose => { const r = rig(o).rest(side); return { ...poseTo(o, side, [clamp(r[0], 120, 480), r[1]], "fist", 0.12), front: true }; };

// ---------------- props laid on the card ----------------
type Draw = (g: CanvasRenderingContext2D) => void;
/** a sprite `sizeM` metres across centred at (x, y) in design units (k = design units per metre) */
const spr = (g: CanvasRenderingContext2D, c: HTMLCanvasElement, x: number, y: number, sizeM: number, k: number) => { const s = sizeM * k; g.drawImage(c, x - s / 2, y - s / 2, s, s); };
/** the hand ball drawn back over a held prop (skin mitt + plum ink), so the fingers read as wrapped round it */
const hand = (g: CanvasRenderingContext2D, o: Outfit, [x, y]: P2) => { const r = 0.062 * headW(o);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = o.hand ?? "#f2d6c0"; g.fill(); g.lineWidth = 0.018 * headW(o); g.strokeStyle = INK; g.stroke(); };
/** a forearm redrawn over a held prop: the ink stick from the elbow to the hand (arms are drawn under the prop sprite) */
const forearm = (g: CanvasRenderingContext2D, o: Outfit, side: -1 | 1, a: ArmPose, drop = 0) => { const r = rig(o), S = r.S(side), W = headW(o);
  const h: P2 = a.abs ? a.h : [S[0] + a.h[0] * r.HH, S[1] + drop + a.h[1] * r.HH], e: P2 = a.abs ? [(S[0] + h[0]) / 2 + side * 0.28 * r.HH, (S[1] + drop + h[1]) / 2 + 0.12 * r.HH] : [S[0] + a.e[0] * r.HH, S[1] + drop + a.e[1] * r.HH];
  g.lineCap = "round"; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(h[0], h[1]); g.strokeStyle = INK; g.lineWidth = 0.075 * W; g.stroke(); g.strokeStyle = LIMB; g.lineWidth = 0.045 * W; g.stroke(); };
/** a point `d` metres along a prop rolled by `roll` (rad, CCW on screen) from design point o */
const along = (o: P2, d: number, roll: number, k: number): P2 => [o[0] - d * k * Math.sin(roll), o[1] - d * k * Math.cos(roll)];
// ---- the heist board (2.6 m, true scale: 2 head-heights of the actor per metre). Placement is a parameter: ax = where the actor
// stands, in metres from the board's centre (+ = right). Every reach is computed from the board, so any placement works.
const mixP = (a: P2, b: P2, t: number): P2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const stageOf = (o: Outfit, ax: number) => { const BKs = 2 * rig(o).HH, c: P2 = [300 - ax * BKs, 958 - BOARD_FLOOR * BKs]; // its floor a little behind his soles
  return { BK: BKs, c, ax, sheet: (k: "A" | "B"): P2 => [c[0] + BOARD_PLANS[k][0] * BKs, c[1] - BOARD_PLANS[k][1] * BKs] }; };
type Stage = ReturnType<typeof stageOf>;
/** the cell offset that centres board + actor (whole board in frame) */
const stageX = (st: Stage) => { const a = Math.min(st.c[0] - 0.5 * BOARD_W * st.BK - 0.15 * st.BK, 160), b = Math.max(st.c[0] + 0.5 * BOARD_W * st.BK + 0.15 * st.BK, 440); return 300 - (a + b) / 2; };
const boardSpr = (g: CanvasRenderingContext2D, st: Stage, torn: boolean) => spr(g, snap("bigboard" + (torn ? "T" : ""), () => heistBoard(torn), 0.05, 0, 0, 3.3, 1700), st.c[0], st.c[1], 3.3, st.BK);
/** a plan sheet at board scale (plan() is 0.6 m wide, its snap canvas 0.8 m) */
const sheetSpr = (g: CanvasRenderingContext2D, st: Stage, k: "A" | "B", at: P2, rot = 0) => spr(g, snap("sheet" + k, () => plan(k), 0, 0, rot, 0.8), at[0], at[1], 0.8, st.BK * PLAN_ON_BOARD);
/** a sheet pinned on the board: the sheet + its two red push pins (the string runs under it to the left pin) */
const sheetOn = (g: CanvasRenderingContext2D, st: Stage, k: "A" | "B", at: P2) => { sheetSpr(g, st, k, at);
  for (const dx of [-0.2, 0.2]) { const x = at[0] + dx * st.BK, y = at[1] - 0.17 * st.BK; g.beginPath(); g.arc(x, y, 0.014 * st.BK, 0, 7); g.fillStyle = "#d8322a"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#5a0a0a"; g.stroke(); } };
/** Hawking's chair under (back part) and over (front part) his seated card; turn = the card's turn in degrees */
const SEAT_H = 1.0; // his hip height above the footplate in head heights
const chairK = () => (SEAT_H * rig(HAWKING).HH) / 0.42; // design units per metre for the chair (footplate 0.42 m under the seat)
const chair = (part: "back" | "front" | "all", turn: number, word = ""): Draw => (g) => {
  const k = chairK(), seatY = 975 - SEAT_H * rig(HAWKING).HH + 0.04 * rig(HAWKING).HH;
  spr(g, snap("chair" + part + word, () => wheelchair(part, word), (turn * Math.PI) / 180, 0.12, 0, 1.9, 768), 300, seatY, 1.9, k);
};

// ---------------- figures ----------------
/** Big Smoke's bowler lifted a little off the brow (a wide face + a low brim hid his glasses from a raised lens) */
const SMOKE_HAT: [number, number, number] = [0, -0.07, 0];
type Fig = { o: Outfit; f?: FrontOpts; s?: SideOpts; x?: number; y?: number; k?: number; under?: Draw; over?: Draw; seed?: number; oldWalk?: boolean };
const drawFig = (g: CanvasRenderingContext2D, F: Fig) => {
  g.save(); g.translate(F.x ?? 0, F.y ?? 0);
  if (F.k) { g.translate(300, 975); g.scale(F.k, F.k); g.translate(-300, -975); }
  F.under?.(g);
  const f0 = F.o === BIG_SMOKE && F.f && F.f.hat === undefined ? { ...F.f, hat: SMOKE_HAT } : F.f;
  setWalk2(!F.oldWalk); // walk v2 (arms opposite the legs, the foot lifts as it passes) for every heist card; reset after
  if (F.s) bodySide(new Pen(g), F.o, { seed: F.seed ?? 1, ...F.s });
  else bodyFront(new Pen(g), F.o, { mode: "stand", seed: F.seed ?? 1, ...f0 });
  setWalk2(false);
  F.over?.(g);
  g.restore();
};
const cell = (g: CanvasRenderingContext2D, F: Fig, x: number, y: number, w: number, h: number, label: string, shade: boolean, top = 22, span = 1) => {
  g.fillStyle = shade ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const s = Math.min(w / (600 * span), (h - top) / 1000) * 0.98; g.translate(x + (w - 600 * s) / 2, y + top + (h - top - 1000 * s) / 2); g.scale(s, s);
  drawFig(g, F); g.restore();
  g.fillStyle = INK; g.font = `bold ${Math.round(top * 0.62)}px Arial`; g.fillText(label, x + 6, y + top * 0.75);
};

// ---------------- the actions (each a smooth function of the frame, 30 fps) ----------------
const CHAIR = { mode: "sit" as const, chair: 1 };
const HAW = (turn: number) => ({ ...CHAIR, seat: SEAT_H, ...P(turn), headTilt: -1.1, tilt: -2 });
const RW = rig(HAWKING), HWd = dropOf(HAWKING, SEAT_H), HAW_W = headW(HAWKING);
/** Hawking's hands resting in his lap (left on right), drawn on the front layer */
const LAP_Y = RW.hipY + HWd + 0.04 * RW.HH, LAP_L = pin([300 - 0.1 * HAW_W, LAP_Y + 0.02 * RW.HH], "palm"), LAP_R = pin([300 + 0.1 * HAW_W, LAP_Y], "palm");
const hawking = (turn: number, word: string, extra: Partial<FrontOpts> = {}, over?: Draw): Fig => ({ o: HAWKING, under: chair("back", turn), over: (g) => { chair("front", turn, word)(g); over?.(g); },
  f: { ...HAW(turn), expr: "smile_closed", arms: { l: LAP_L, r: LAP_R }, ...extra } });

const RS = rig(BIG_SMOKE), SW = headW(BIG_SMOKE), SK = upm(BIG_SMOKE);
const RH = rig(HITLER), HW = headW(HITLER), HK = upm(HITLER);
const RC = rig(CJ), CW = headW(CJ), CK = upm(CJ);
const TRUCK_SEAT = 0.95; // truck-cab seats: hip height in head heights
const SD = dropOf(BIG_SMOKE, TRUCK_SEAT), CD = dropOf(CJ, TRUCK_SEAT);
/** Big Smoke's goon arm: the near forearm level across his fly under the belly, pumping (the approved Edison / V-2 smear) */
const goonArm = (f: number, drop = 0, k = 0.3, side: -1 | 1 = -1): ArmPose => ({ ...poseTo(BIG_SMOKE, side, [300 - side * 0.05 * SW, RS.hipY + 0.02 * RS.HH], "fist", 0.05, {}, drop), smear: k, pump: (f / 6) % 1 });

type Action = { title: string; n: number; fig: (f: number) => Fig; wide?: number };
/** Big Smoke at the board, standing at ax (metres from its centre): marks up the nearer plan, points the marker at the other (a reach
 *  clamped to his arm: he never stretches), then turns to the crew grinning. Arm side, facing and reach all follow the placement. */
const smokeBoard = (f: number, ax: number): Fig => {
  const st = stageOf(BIG_SMOKE, ax), A1 = st.sheet("A"), B1 = st.sheet("B");
  const [first, second] = Math.abs(B1[0] - 300) < Math.abs(A1[0] - 300) ? [B1, A1] : [A1, B1];
  const side: -1 | 1 = first[0] < 300 ? -1 : 1, S = rig(BIG_SMOKE).S(side), toB = Math.sign(st.c[0] - 300) || -1;
  const scrib = (c: P2, t: number): P2 => [c[0] + 0.04 * st.BK * Math.cos(t * 1.1), c[1] + 0.025 * st.BK * Math.sin(t * 1.1)];
  const dx = second[0] - S[0], dy = second[1] - S[1], d = Math.hypot(dx, dy), reach = Math.min(d, 1.1 * RS.HH), aim: P2 = [S[0] + (dx * reach) / d, S[1] + (dy * reach) / d];
  const hd = mixP(mixP(scrib(first, f), aim, ph(f, 14, 22)), [aim[0] - side * 0.15 * RS.HH, aim[1] + 0.25 * RS.HH], ph(f, 28, 34));
  const turn = lerp(40 * toB, -8 * toB, ph(f, 28, 34));
  return { o: BIG_SMOKE, x: stageX(st), f: { ...P(Math.abs(ax) < 0.3 ? lerp(160, 5, ph(f, 26, 34)) : turn), expr: swap(f, 30, "smug", "grin"), blink: blinkAt(f, 30), talk: f > 31 ? talkAt(f) : -1,
    arms: { l: side < 0 ? pin(hd) : restF(BIG_SMOKE, -1), r: side > 0 ? pin(hd) : restF(BIG_SMOKE, 1) } },
    under: (g) => { boardSpr(g, st, false); sheetOn(g, st, "A", A1); sheetOn(g, st, "B", B1); },
    over: (g) => { spr(g, snap("marker", markerPen, 0.2, 0, side * -0.9, 0.3), hd[0] + side * 0.02 * st.BK, hd[1] - 0.01 * st.BK, 0.3, SK * 0.9); hand(g, BIG_SMOKE, hd); } };
};
/** micro motion, measured on the train (13) + cart (21) refs (out/motion/MOTION_STUDY.md round 13), layered on the action by role:
 *  act  = engaged (talking, yelling, working): a smooth body sway every frame, 20-24 f period, the head ~10 % of its width side
 *         to side at amp 1 (tilt about the hips + the head 2 f behind), a small bob twice per sway;
 *  calm = a listener / calm talker: one slow lean ~12 % over ~40 f, ease-out, face held;
 *  hold = still (Hawking: blinks and the face only); walk = the gait's own motion.
 *  Every role (but walk): an expression swap dips the head ~6 % (2 f down, 4 f back; the refs do it in 1 f, CORE wants every
 *  frame smooth), the mouth opening on a line lifts the head ~4 % over 3 f, it sinks ~4 % through the phrase, settles after. */
type Role = "act" | "calm" | "hold" | "walk";
const MM: Record<string, [Role, number]> = { "1": ["act", 0.4], "2": ["calm", 1], "3": ["hold", 0], "4": ["act", 0.7], "4b": ["act", 0.7],
  "5": ["act", 0.5], "6": ["act", 0.3], "7": ["act", 0], "8": ["act", 0.6], "9": ["hold", 0], "10": ["act", 0.6], "11": ["calm", 0.5],
  "12": ["act", 0.8], "13": ["act", 1], "14": ["act", 1] };
const live = (a: Action, f: number, seed: number): Fig => {
  const F = a.fig(f); if (!F.f) return F;
  const o = F.f, [role, amp] = MM[a.title.split("  ")[0]] ?? ["walk", 0], b0 = 9 + ((seed * 13) % 23), TAU = 2 * Math.PI;
  const blink = Math.max(Number(o.blink ?? 0), blinkAt(f, b0, b0 + 61));
  if (role === "walk") return { ...F, f: { ...o, blink } };
  let tilt = 0, headTilt = 0, up = 0;
  if (role === "act") { const P = 20 + ((seed * 7) % 5), w = (g: number) => Math.sin((TAU * g) / P + seed);
    tilt = 3.2 * amp * w(f); headTilt = 1.4 * amp * w(f - 2); up = 0.012 * amp * Math.sin((2 * TAU * f) / P + 2 * seed); }
  if (role === "calm") { const s = seed % 2 ? 1 : -1, k = (g: number) => 1 - Math.exp(-Math.max(0, g) / 14);
    tilt = 4 * amp * s * k(f); headTilt = 1.5 * amp * s * k(f - 3); }
  // swaps + talk read off the action's own earlier frames (the action functions are pure)
  const at = Array.from({ length: f + 1 }, (_, g) => (g === f ? o : a.fig(g).f ?? {}));
  for (let g = 1; g <= f; g++) if (at[g].expr !== at[g - 1].expr) { const d = f - g; up -= 0.06 * (d < 2 ? (d + 1) / 2 : 1 - ss((d - 1) / 4)); }
  const talking = (g: number) => ((g <= f ? at[g] : a.fig(g).f ?? {}).talk ?? -1) >= 0;
  let s0 = -1; for (let g = 0; g <= f; g++) { if (talking(g) && (g === 0 || !talking(g - 1))) s0 = g; }
  if (s0 >= 0) { let e = s0; while (e < a.n && talking(e)) e++; // e = the first frame after the phrase
    const lift = 0.04 * ss((f - s0) / 3), sink = 0.08 * ss((f - s0 - 3) / Math.max(4, e - s0 - 3)), back = f > e ? ss((f - e) / 6) : 0;
    up += (lift - sink) * (1 - back); }
  return { ...F, f: { ...o, blink, breath: role === "hold" && (!o.mode || o.mode === "stand") ? ((f / 84 + seed * 0.13) % 1) : o.breath,
    tilt: (o.tilt ?? 0) + tilt, headTilt: (o.headTilt ?? 0) + headTilt, headUp: (o.headUp ?? 0) + up } };
};
const walkPh = (f: number, v: number, cyc: number) => (f * v) / 30 / cyc; // phase from metres walked
const ACTIONS: Action[] = [
  { title: "1  Big Smoke laughs: \"We're dead\" (line 3): says it grinning, then the belly laugh, hands on the belly, body rocks", n: 40, fig: (f) => {
    const k = ph(f, 12, 20), rock = Math.sin(((f - 14) / 12) * 2 * Math.PI) * ph(f, 14, 20);
    return { o: BIG_SMOKE, f: { ...P(-25), expr: swap(f, 12, "grin", "laugh"), blink: blinkAt(f, 12), talk: f < 11 ? talkAt(f) : -1, tilt: 5 * rock, headUp: 0.03 * Math.max(0, rock), pitch: -0.3 * k,
      arms: { l: mixA(restF(BIG_SMOKE, -1), LAUGH_BELLY, k), r: mixA(restF(BIG_SMOKE, 1), mir(LAUGH_BELLY), ph(f, 14, 22)) } } }; } },
  { title: "2  CJ, calm: \"Not all of us\" (line 3): a slow look over, a sly half smile, one palm turns up as he says it", n: 36, fig: (f) => (
    { o: CJ, f: { ...P(lerp(10, 30, ph(f, 0, 10))), expr: swap(f, 8, "neutral", "sly"), blink: blinkAt(f, 8), talk: f > 12 && f < 30 ? talkAt(f) : -1, headUp: 0.03 * ph(f, 12, 14) * (1 - ph(f, 14, 19)),
      arms: { l: RESTF_L, r: mixA(RESTF_R, PALM_UP, 0.6 * ph(f, 14, 24)) } } }) },
  { title: "3  Hawking talks, one word a minute (line 2): mouth still, eyes on his screen, the word types one letter at a time", n: 40, fig: (f) => {
    const w = "Hello".slice(0, Math.floor(f / 8));
    return hawking(15, w, { blink: blinkAt(f, 20), look: f < 4 ? 0 : -0.45 }); } },
  { title: "4  Big Smoke draws up two plans on the heist board (line 4): marks up plan B, points the marker at plan A, turns to the crew grinning", n: 40, wide: 3, fig: (f) => smokeBoard(f, 1.55) },
  { title: "4b  the same beat with Smoke placed in front of the board (placement is a parameter: the reach follows the board)", n: 40, wide: 3, fig: (f) => smokeBoard(f, 0.0) },
  { title: "5  Hitler rips both plans off the board (line 5): grabs them, tears them down, throws them away, points at the floor: \"we dig a tunnel\"", n: 44, wide: 3, fig: (f) => {
    const st = stageOf(HITLER, 0.7), sA = st.sheet("A"), sB = st.sheet("B"), rL = rig(HITLER).rest(-1), rR = rig(HITLER).rest(1);
    const reach = ph(f, 3, 11), yank = ph(f, 13, 19), fling = ph(f, 22, 28), down = ph(f, 30, 38);
    const yL: P2 = [300 - 0.5 * HW, RH.chin + 0.8 * RH.HH], yR: P2 = [300 + 0.5 * HW, RH.chin + 0.9 * RH.HH];
    const fL: P2 = [300 - 0.95 * HW, RH.chin + 0.1 * RH.HH], fR: P2 = [300 + 0.95 * HW, RH.chin], ptR: P2 = [300 + 0.5 * HW, RH.hipY + 0.5 * RH.HH];
    const l = mixP(mixP(mixP(rL, sA, reach), yL, yank), mixP(fL, rL, down), fling), r = mixP(mixP(mixP(rR, sB, reach), yR, yank), mixP(fR, ptR, down), fling);
    const held = f >= 13 && f < 25, gone = f >= 25, th = clamp((f - 25) / 14);
    const fly = (sd: number, at: P2): P2 => [at[0] + sd * (0.5 * th + 0.9 * th * th) * st.BK, at[1] + (-0.6 * th + 1.6 * th * th) * st.BK];
    return { o: HITLER, x: stageX(st), f: { ...P(lerp(130, 5, ph(f, 22, 32))), expr: swap(f, 8, "stern", "angry"), blink: blinkAt(f, 8), talk: f > 31 ? talkAt(f) : -1, tilt: 3 * yank * (1 - fling),
      arms: { l: pin(l, gone ? "open" : "fist"), r: pin(r, f >= 34 ? "point" : gone ? "open" : "fist") } },
      under: (g) => { boardSpr(g, st, f >= 13); if (f < 13) { sheetOn(g, st, "A", sA); sheetOn(g, st, "B", sB); } },
      over: (g) => { if (held) { sheetSpr(g, st, "A", l, -0.25 * yank); sheetSpr(g, st, "B", r, 0.3 * yank); }
        if (gone && th < 1) { sheetSpr(g, st, "A", fly(-1, fL), -0.25 - 3 * th); sheetSpr(g, st, "B", fly(1, fR), 0.3 + 3 * th); }
        if (held) { hand(g, HITLER, l); hand(g, HITLER, r); } } }; } },
  { title: "6  Hitler digs the tunnel (line 7): the shovel bites, levers, throws the dirt back over his shoulder; one full cycle", n: 40, fig: (f) => {
    const t = (f / 40) * 2 * Math.PI, dig = (1 - Math.cos(t)) / 2; // 0 = blade down in the dirt .. 1 = dirt thrown
    const roll = lerp(0.35, 1.05, dig), SKL = HK * 0.45, low: P2 = [300 + lerp(0.32, 0.42, dig) * HW, lerp(RH.hipY + 0.25 * RH.HH, RH.chin + 0.85 * RH.HH, dig)], up = along(low, 0.72, roll, SKL);
    const loaded = f >= 3 && f <= 20, tossK = clamp((f - 20) / 12); // dirt rides the blade from the bite to the top, then flies off over his shoulder
    return { o: HITLER, f: { ...P(-30), expr: "strain", crouch: 0.5 * (1 - dig), tilt: lerp(6, -4, dig), arms: { l: pin(up), r: pin(low) } },
      over: (g) => { spr(g, snap("shovel" + (loaded ? "D" : ""), () => shovel(loaded), 0.4, 0, roll, 1.8), low[0], low[1], 1.8, SKL); hand(g, HITLER, low); hand(g, HITLER, up);
        if (tossK > 0 && tossK < 1) { const t0 = along([300 + 0.42 * HW, RH.chin + 0.85 * RH.HH], -0.62, 1.05, SKL); /* the blade at the top of the swing */
          for (let i = 0; i < 7; i++) { const vx = (60 + 26 * i) * tossK, vy = (-260 + 22 * i) * tossK + 300 * tossK * tossK, r = (9 - i * 0.6) * (1 - 0.4 * tossK);
            g.beginPath(); g.ellipse(t0[0] + vx + (i % 3) * 8, t0[1] + vy, r, r * 0.8, i, 0, 7); g.fillStyle = i % 2 ? "#7a5a40" : "#8e6a4a"; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } } } }; } },
  { title: "7  Hitler hugs the gold (line 8): wraps both arms round the stack at his chest, eyes shut happy, sways", n: 36, fig: (f) => {
    const k = ph(f, 0, 10), sway = Math.sin((f / 36) * 2 * Math.PI) * ph(f, 6, 12), c: P2 = [300, RH.chin + 0.62 * RH.HH];
    const l: P2 = [300 - lerp(0.75, 0.3, k) * HW, c[1] + 0.02 * RH.HH], r: P2 = [300 + lerp(0.75, 0.36, k) * HW, c[1] + 0.12 * RH.HH];
    const AL = pin(l, "palm"), AR = pin(r, "palm");
    return { o: HITLER, f: { ...P(20), expr: swap(f, 6, "shock", "swoon"), blink: blinkAt(f, 6), tilt: 3 * sway, headTilt: 0.6 * sway, arms: { l: AL, r: AR } },
      over: (g) => { spr(g, snap("stack", () => goldStack(4), 0.5, 0.25, 0.04 * sway, 0.7), c[0], c[1], 0.7, HK * 0.8); forearm(g, HITLER, -1, AL); forearm(g, HITLER, 1, AR); hand(g, HITLER, l); hand(g, HITLER, r); } }; } },
  { title: "8  Big Smoke caves the tunnel in on Hitler (line 9): grips the prop timber, sly grin, yanks it out, it falls away onto the tunnel", n: 40, fig: (f) => {
    const yank = ph(f, 14, 26), roll = -0.32 * yank * yank, TK = SK * 0.5, base: P2 = [300 + 0.56 * SW, 975 - 0.05 * RS.HH], lowG = along(base, 0.55, roll, TK), upG = along(base, 0.95, roll, TK);
    return { o: BIG_SMOKE, f: { ...P(40), expr: swap(f, 8, "stern", "sly"), blink: blinkAt(f, 8), tilt: -6 * yank, crouch: 0.3 * ph(f, 8, 14) * (1 - yank), headTilt: -0.4 * yank,
      arms: { l: restF(BIG_SMOKE, -1), r: pin(upG) } },
      over: (g) => { const tc = along(base, 0.7, roll, TK); spr(g, snap("timber", propTimber, 0.3, 0, roll, 1.7), tc[0], tc[1], 1.7, TK); hand(g, BIG_SMOKE, upG); void lowG; } }; } },
  { title: "9  Hawking cuffed mid-word (line 10): cuffs on his wrists in his lap, the screen gets as far as \"Big\"", n: 40, fig: (f) => {
    const w = "Big".slice(0, Math.floor(f / 12)), wr: P2 = [300, LAP_Y + 0.01 * RW.HH];
    return hawking(-15, w, { expr: swap(f, 6, "smile_closed", "nervous"), blink: blinkAt(f, 6, 30), look: -0.4 }, (g) => spr(g, snap("cuffs", handcuffs, 0, 0.5, 0, 0.3), wr[0], wr[1], 0.3, upm(HAWKING) * 0.85)); } },
  { title: "10  Big Smoke drives off gooning the whole way (line 11): seated, one hand on the wheel, the goon arm never stops", n: 36, fig: (f) => {
    const wh: P2 = [300 + 0.42 * SW, RS.chin + 0.62 * RS.HH + SD], steer = 0.12 * Math.sin((f / 36) * 2 * Math.PI);
    const grip = along(wh, 0.2, steer + 1.0, SK * 0.9);
    return { o: BIG_SMOKE, f: { mode: "sit", chair: 1, seat: TRUCK_SEAT, ...P(-30), expr: "goon", tilt: 1.2 * Math.sin((f / 36) * 2 * Math.PI), arms: { l: goonArm(f, SD), r: pin(grip) } },
      over: (g) => { spr(g, snap("wheel", steeringWheel, 0.5, 0.35, steer, 0.5), wh[0], wh[1], 0.5, SK * 0.9); hand(g, BIG_SMOKE, grip); } }; } },
  { title: "11  CJ in the passenger seat: \"cops are all over the main road\" (line 12): points ahead, talks, calm", n: 36, fig: (f) => (
    { o: CJ, f: { mode: "sit", chair: 1, seat: TRUCK_SEAT, ...P(30), expr: "stern", talk: f > 6 ? talkAt(f) : -1, headUp: 0.03 * ph(f, 6, 8) * (1 - ph(f, 8, 13)),
      arms: { l: { ...RESTF_L, h: [RESTF_L.h[0], RESTF_L.h[1] - (LEGS.adult - TRUCK_SEAT) * 0.75] }, r: mixA(RESTF_R, POINT, ph(f, 4, 14)) } } }) },
  { title: "12  CJ hops out with the keys (line 13): lifts the truck keys beside his head, they swing, sly look back", n: 36, fig: (f) => {
    const k = ph(f, 2, 14), hk: P2 = [300 + lerp(0.5, 0.62, k) * CW, lerp(RC.hipY, RC.chin - 0.25 * RC.HH, k)], swing = 0.35 * Math.sin(((f - 10) / 16) * 2 * Math.PI) * ph(f, 10, 16) * (1 - ph(f, 24, 36));
    return { o: CJ, f: { ...P(-25), expr: swap(f, 14, "neutral", "sly"), blink: blinkAt(f, 14), arms: { l: RESTF_L, r: pin(hk) } },
      over: (g) => { spr(g, snap("keys", carKeys, 0.3, 0, swing, 0.3), hk[0], hk[1] + 0.02 * CK, 0.3, CK * 2.2); hand(g, CJ, hk); } }; } },
  { title: "13  CJ: \"You set up my mom, BITCH, say hi to her for me\" (line 14): leans in, points, cold, then a small smirk", n: 48, fig: (f) => {
    // ref 21 f1237: a lean-in snaps in (1 f there, a 4 f smoothstep here: every frame smooth), then settles back ~a quarter over ~25 f
    const lean = ph(f, 0, 4) * (1 - 0.25 * ph(f, 4, 29));
    return { o: CJ, f: { ...P(20), expr: swap(f, 36, "angry", "smug"), blink: blinkAt(f, 36), talk: f < 36 ? talkAt(f) : -1, tilt: 8 * lean, headUp: 0.04 * ph(f, 14, 16) * (1 - ph(f, 16, 21)),
      arms: { l: RESTF_L, r: mixA(mixA(RESTF_R, POINT, 0.72 * ph(f, 4, 14)), RESTF_R, ph(f, 34, 46)) } } }; } },
  { title: "14  Big Smoke locked in, still gooning when the train hits (line 15): yanks the door handle, shock, the goon arm keeps going", n: 36, fig: (f) => {
    const yk = (1 - Math.cos((f / 12) * 2 * Math.PI)) / 2, hd: P2 = [300 - lerp(0.78, 0.6, yk) * SW, RS.chin + 0.7 * RS.HH + SD];
    return { o: BIG_SMOKE, f: { mode: "sit", chair: 1, seat: TRUCK_SEAT, ...P(-15), expr: swap(f, 4, "goon", "shock"), blink: blinkAt(f, 4), tilt: 3 * yk, arms: { l: pin(hd), r: goonArm(f, SD, 0.4, 1) } },
      under: (g) => spr(g, snap("door", doorPanel, -0.9, 0, 0, 1.2), 300 - 0.8 * SW, RS.chin + 0.55 * RS.HH + SD, 1.2, SK * 0.8), over: (g) => hand(g, BIG_SMOKE, hd) }; } },
  // walks + runs: the engine's trained gait, phase from metres walked (no sliding), lens 3/4
  { title: "W1  CJ walks (march 1.3 m/s)", n: 37, fig: (f) => ({ o: CJ, f: { mode: "march", phase: walkPh(f, 1.3, 1.3), stride: 1.3 / 1.6, expr: "neutral", ...P(20, true) } }) },
  { title: "W2  Big Smoke walks (fat, stroll 0.9 m/s)", n: 40, fig: (f) => ({ o: BIG_SMOKE, f: { mode: "stroll", phase: walkPh(f, 0.9, 0.9), stride: 0.9 / 1.2, expr: "smug", ...P(-20, true) } }) },
  { title: "W3  Hitler marches (1.3 m/s)", n: 37, fig: (f) => ({ o: HITLER, f: { mode: "march", phase: walkPh(f, 1.3, 1.3), stride: 1.3 / 1.6, expr: "stern", ...P(20, true) } }) },
  { title: "W4  Cop A runs in (run 3 m/s)", n: 24, fig: (f) => ({ o: COP_A, f: { mode: "run", phase: walkPh(f, 3, 2.4 * 0.75), stride: 0.75, expr: "stern", ...P(15, true) } }) },
  { title: "W5  Cop B runs in (run 2.6 m/s)", n: 28, fig: (f) => ({ o: COP_B, f: { mode: "run", phase: walkPh(f, 2.6, 2.4 * 0.65), stride: 0.65, expr: "angry", ...P(-15, true) } }) },
];

// ---------------- pages ----------------
const SHEET_COLS = 8, CELL_W = 300, CELL_H = 600;
export const SHEET_W = CELL_W * SHEET_COLS, SHEET_H = 3864;
const MC = 12, MW = SHEET_W / MC, MH = 340, TITLE_H = 30;
type Row = { title?: string; a: number; f0: number; per: number };
const ROWS: Row[] = ACTIONS.flatMap((a, i) => { const per = Math.floor(MC / (a.wide ?? 1)); return Array.from({ length: Math.ceil(a.n / per) }, (_, r) => ({ title: r ? undefined : a.title, a: i, f0: r * per, per })); });
const rowH = (r: Row) => MH + (r.title ? TITLE_H : 4);
const MPAGES: Row[][] = []; { let cur: Row[] = [], h = 60; for (const r of ROWS) { if (h + rowH(r) > SHEET_H && cur.length) { MPAGES.push(cur); cur = []; h = 60; } if (!cur.length && !r.title) r.title = ACTIONS[r.a].title + " (cont.)"; cur.push(r); h += rowH(r); } if (cur.length) MPAGES.push(cur); }
export const PAGES = 2 + MPAGES.length;

const castRow = (name: string, o: Outfit): [string, Fig][] => {
  if (o === HAWKING) return [
    [`${name}: front, in his chair`, hawking(0, "")], ["3/4 (lens 40)", hawking(40, "")], ["3/4 (lens -60)", hawking(-60, "")],
    ["back (the chair hides him)", { o, f: { ...HAW(180), expr: "neutral" }, over: chair("all", 180) }],
    ["out of the chair: standing", { o, f: { expr: "neutral", ...P(20) } }], ["face: smile", hawking(20, "", { expr: "smile_closed" })],
    ["face: nervous, cuffed", ACTIONS[8].fig(39)], ["types \"Hello\"", ACTIONS[2].fig(39)]];
  const base: [string, Fig][] = [
    [`${name}: front`, { o, f: { expr: "neutral", ...P(0) } }], ["3/4 (lens 40)", { o, f: { expr: "neutral", ...P(40) } }],
    ["3/4 (lens -60)", { o, f: { expr: "neutral", ...P(-60) } }], ["profile", { o, s: { expr: "neutral", mode: "stand" } }],
    ["back", { o, f: { expr: "neutral", ...P(180) } }]];
  if (o === CJ) return [...base, ["face: sly (\"Not all of us\")", { o, f: { expr: "sly", ...P(25) } }], ["face: angry (his line)", { o, f: { expr: "angry", talk: 2, ...P(-20) } }], ["keys up", ACTIONS[11].fig(30)]];
  if (o === BIG_SMOKE) return [...base, ["face: laugh", { o, f: { expr: "laugh", ...P(-25), arms: { l: LAUGH_BELLY, r: mir(LAUGH_BELLY) } } }], ["face: goon", { o, f: { expr: "goon", ...P(20), arms: { l: goonArm(3) } } }], ["face: sly", { o, f: { expr: "sly", ...P(-30) } }]];
  if (o === HITLER) return [...base, ["face: angry", { o, f: { expr: "angry", talk: 3, ...P(-25) } }], ["face: swoon (the gold)", ACTIONS[6].fig(30)], ["with the shovel", ACTIONS[5].fig(20)]];
  return [...base, ["face: stern", { o, f: { expr: "stern", ...P(25) } }], ["face: angry", { o, f: { expr: "angry", talk: 2, ...P(-25) } }], ["runs 3/4", { o, f: { mode: "run", phase: 0.3, stride: 0.7, expr: "stern", ...P(30, true) } }]];
};
/** the board with both plan sheets pinned on it (prop sheet view) */
const boardWithPlans = () => { const g = heistBoard(false); for (const k of ["A", "B"] as const) { const s = plan(k); s.scale.setScalar(PLAN_ON_BOARD); s.position.set(BOARD_PLANS[k][0], BOARD_PLANS[k][1], 0.035); g.add(s); } return g; };
const PROPS: [string, () => Object3D, number, number][] = [
  ["Hawking's chair (generic black powerchair)", () => wheelchair("all", "Hello"), 0.6, 0.15], ["the chair, 3/4 back", () => wheelchair("all"), 2.6, 0.2],
  ["his speech screen", () => speechScreen("Big"), 0, 0], ["shovel (round point)", () => shovel(true), 0.5, 0.1],
  ["400 oz gold bar (x1.6)", goldBar, 0.6, 0.5], ["a stack (Hitler's hug)", () => goldStack(4), 0.6, 0.35],
  ["the gold pile (vault / truck bed)", goldPile, 0.5, 0.45], ["THE HEIST BOARD (2.6 m rolling board), plans pinned", boardWithPlans, 0.15, 0.04],
  ["the board after Hitler rips the plans off", () => heistBoard(true), -0.25, 0.05], ["plan A sheet (trucks) / plan B (drill)", () => { const g = plan("A"); g.add(plan("B").translateX(0.66)); return g; }, 0, 0], ["Big Smoke's marker", markerPen, 0.3, 0.2],
  ["the truck keys", carKeys, 0.3, 0.1], ["handcuffs", handcuffs, 0.2, 0.9],
  ["tunnel prop timber", propTimber, 0.5, 0.15], ["truck steering wheel", steeringWheel, 0.4, 0.3], ["the driver door, inside (locked)", doorPanel, -0.5, 0.1],
];

export const HeistSheets: React.FC = () => {
  const page = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const hold = useMemo(() => delayRender("heist sheets " + page), [page]); // taken during render: v1's hold in useEffect let a reused tab capture page 0 as page 1
  useEffect(() => { const h = hold; loadAll().then(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, SHEET_W, SHEET_H); g.fillStyle = INK; g.font = "bold 26px Arial";
    if (page === 0) {
      g.fillText("GOLD VAULT HEIST: CAST SHEET v1 (CJ + Big Smoke = names only, our own designs; Hitler = the approved design; Hawking from 2010s photos; two cops)", 12, 38);
      CAST_ALL.forEach(([n, o], r) => castRow(n, o).forEach(([lab, F], i) => cell(g, F, i * CELL_W, 60 + r * (CELL_H + 4), CELL_W, CELL_H, lab, (i + r) % 2 === 1)));
    } else if (page === 1) {
      g.fillText("GOLD VAULT HEIST: 3D PROPS v1 (real sizes, the user's PBR textures; drawn bigger on the cards)", 12, 38);
      PROPS.forEach(([lab, mk, yaw, pitch], i) => { const x = (i % 4) * 600, y = 60 + Math.floor(i / 4) * 640;
        g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, 600, 640); g.drawImage(snapFit("p" + i, mk, yaw, pitch, 1024), x + 20, y + 50, 560, 560);
        g.fillStyle = INK; g.font = "bold 18px Arial"; g.fillText(lab, x + 10, y + 28); });
    } else {
      const rows = MPAGES[page - 2];
      g.fillText(`GOLD VAULT HEIST: MOTION SHEET ${page - 1}/${MPAGES.length} (EVERY frame at 30 fps, left to right; look for jumps between neighbours)`, 12, 38);
      let y = 60;
      rows.forEach((r, ri) => {
        if (r.title) { g.fillStyle = INK; g.font = "bold 19px Arial"; g.fillText(r.title, 10, y + 22); y += TITLE_H; } else y += 4;
        const a = ACTIONS[r.a];
        const wd = a.wide ?? 1; for (let i = 0; i < r.per && r.f0 + i < a.n; i++) cell(g, live(a, r.f0 + i, r.a), i * MW * wd, y, MW * wd, MH, `f${r.f0 + i}`, (i + ri) % 2 === 1, 18, wd);
        y += MH;
      });
    }
    continueRender(h);
  }).catch((e) => { console.error(e); continueRender(h); }); }, [page, hold]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};

// ---------------- the 30 fps preview: every action looping in a 4 x 5 grid ----------------
export const MOTION_W = 1080, MOTION_H = 1920, MOTION_FRAMES = 150;
export const HeistMotion: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const hold = useMemo(() => delayRender("heist motion " + f), [f]);
  useEffect(() => { const h = hold; loadAll().then(() => {
    const g = ref.current!.getContext("2d")!, cw = MOTION_W / 4, ch = MOTION_H / 5;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, MOTION_W, MOTION_H);
    ACTIONS.forEach((a, i) => { const [num, rest] = a.title.split("  "); cell(g, live(a, f % a.n, i), (i % 4) * cw, Math.floor(i / 4) * ch, cw, ch, num + "  " + rest.split(" (")[0].split(":")[0].slice(0, 30), (i + Math.floor(i / 4)) % 2 === 1, 22); });
    continueRender(h);
  }).catch((e) => { console.error(e); continueRender(h); }); }, [f, hold]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={MOTION_W} height={MOTION_H} /></AbsoluteFill>;
};

/** the turn sheet cast (TurnSheet.tsx): everyone standing; Hawking seated (the chair is a 3D set piece, not on the card) */
export const TURN_CAST: { label: string; o: Outfit; f: Record<string, unknown> }[] = [
  ...CAST_ALL.filter(([, o]) => o !== HAWKING).map(([n, o]) => ({ label: n, o, f: o === BIG_SMOKE ? { expr: "neutral", hat: SMOKE_HAT } : { expr: "neutral" } })),
  { label: "Hawking, seated", o: HAWKING, f: { mode: "sit", chair: 1, seat: SEAT_H, expr: "smile_closed", headTilt: -1.1, arms: { l: LAP_L, r: LAP_R } } },
  { label: "Big Smoke driving, gooning", o: BIG_SMOKE, f: { mode: "sit", chair: 1, seat: TRUCK_SEAT, expr: "goon", hat: SMOKE_HAT, arms: { l: goonArm(3, SD) } } },
];
const TURN = makeTurnSheet(toonMod, TURN_CAST);
export const HEIST_TURN = { frames: TURN.frames, width: TURN.width, height: TURN.height };
export const HeistTurnSheet: React.FC = () => {
  const [ok, setOk] = useState(false), [h] = useState(() => delayRender("heist turn"));
  useEffect(() => { loadAll().then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok ? <TURN.Sheet /> : null;
};

// ---------------- walk A/B (user: "hands and legs are moving in parallel"): the engine walk now vs walk v2, side by side ----------------
export const WALK_W = 1080, WALK_H = 1920, WALK_FRAMES = 90;
const WALKERS: [string, (f: number) => Fig][] = [
  ["CJ, march 1.3 m/s, lens 20", (f) => ({ o: CJ, f: { mode: "march", phase: walkPh(f, 1.3, 1.3), stride: 1.3 / 1.6, expr: "neutral", ...P(20, true) } })],
  ["Big Smoke, stroll 0.9 m/s, lens -20", (f) => ({ o: BIG_SMOKE, f: { mode: "stroll", phase: walkPh(f, 0.9, 0.9), stride: 0.9 / 1.2, expr: "smug", ...P(-20, true) } })],
  ["Hitler, march 1.3 m/s, lens 55", (f) => ({ o: HITLER, f: { mode: "march", phase: walkPh(f, 1.3, 1.3), stride: 1.3 / 1.6, expr: "stern", ...P(55, true) } })],
];
export const HeistWalkAB: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const hold = useMemo(() => delayRender("heist walk " + f), [f]);
  useEffect(() => { const h = hold; loadAll().then(() => {
    const g = ref.current!.getContext("2d")!, cw = WALK_W / 2, ch = (WALK_H - 60) / 3;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, WALK_W, WALK_H); g.fillStyle = INK; g.font = "bold 30px Arial";
    g.fillText("NOW (engine walk)", 40, 42); g.fillText("FIX: walk v2", cw + 40, 42);
    WALKERS.forEach(([lab, fig], r) => { for (const c of [0, 1]) cell(g, { ...fig(f), oldWalk: c === 0 }, c * cw, 60 + r * ch, cw, ch, lab, (r + c) % 2 === 1, 26); });
    continueRender(h);
  }).catch((e) => { console.error(e); continueRender(h); }); }, [f, hold]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={WALK_W} height={WALK_H} /></AbsoluteFill>;
};
