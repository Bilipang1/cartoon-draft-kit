// Edison vs Tesla: the cast on stage (storyboard v2). Take A blocked 2026-11-12; later takes add their beats here.
// Who stands where is kept the whole way (storyboard v2 rules): Edison at the switchboard, the guard between the chair and
// the board, the banker at his table, the witness beside the chair, the death-row man in his cell in the separate death house (take E r2; A-D's bench stands empty).
import { TESLA, EDISON, BANKER, guard1890, convict, witness, ArmPose, Pen, FrontOpts } from "../../engine/toon";
import { beginStage, put, gait, turnTo, toCard, Stage, CamInfo, FxPlace } from "../../engine/act";
import { A, mir, mixA, REST_L, REST_R, POINT, MENACE_L } from "../../engine/arms";
import { FPS, smooth } from "../../engine/math";
import { mix } from "../../engine/toon";
import type { V3 } from "../../engine/math";
import { shotOf } from "./story";
import { CHAIR } from "./set";
import { teslaAt, endsAt, WALK1, WALK2, evilAt, EVIL0, PLUG_A, PLUG_B } from "./takeA";
import { edisonAt, STEAM, YELL, STOMP, ZAP, xrayAt, shockAt, hairAt, gooningAt, GO_AGAIN, SAY, turnAt, headLeadAt, AWAY, SMOKE } from "./takeB";
import { stageC } from "./takeC";
import { bankerD, dreamerD } from "./takeD";
import { convictE, yardE } from "./takeE";
import { teslaLate, edisonLate, guardLate } from "./castLate";
import { convictG } from "./takeG";
import { bankerI, fxI } from "./takeI";
import { dustH } from "./takeH";
import { stageJ } from "./takeJ";
import { stageK, flameK } from "./takeK";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
/** the goon starts as he lands on the seat (user 2026-11-12) */
const GOON0 = 117;
const BEHIND: FrontOpts["arms"] = { l: { e: [-0.42, 0.42], h: [-0.2, 0.86], hold: "fist", front: false }, r: { e: [0.42, 0.42], h: [0.2, 0.86], hold: "fist", front: false } };
const HIPS: FrontOpts["arms"] = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
/** the goon sheet's lap arm (seated): forearm across the lap, fist over the fly */
const LAP: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist" };
/** hands finding the armrests as he lowers (open, out beside the hips) */
const ARMREST_L = A([-0.46, 0.46], [-0.56, 0.84], "open"), ARMREST_R = mir(ARMREST_L);
/** a hand gripping a world point (a plug): stays in the card plane, so an abs pin is the right tool here (LESSONS Pudding) */
const grip = (cam: CamInfo, at: V3, w: V3): ArmPose => ({ e: [0, 0], h: toCard(cam, at, w), abs: true, len: 1.15, natural: true, hold: "grab", front: true });

const teslaA = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f >= 148) return teslaB(out, cam, f, t);
  const s = teslaAt(f), at: V3 = [s.x, 0, s.z], e = endsAt(f);
  const holdA = f < PLUG_A + 1, holdB = f < PLUG_B + 1;
  let arms: FrontOpts["arms"] | undefined, mode: FrontOpts["mode"] = "stand", phase = 0, stride = 1, seat: number | undefined, chair: number | undefined;
  if (s.walk === 1) { const g = gait(WALK1, 33, f, "march", 1.3); mode = g.mode; phase = g.phase; stride = g.stride; }
  if (s.walk === 2) { const g = gait(WALK2, 87, f, "march", 1.6); mode = g.mode; phase = g.phase; stride = g.stride; }
  if (f < 87) { // the card's l / r arms are the screen-left / screen-right ones: each grip goes to the arm on its side
    const gA = holdA ? grip(cam, at, e.a) : undefined, gB = holdB ? grip(cam, at, e.b) : undefined;
    const aLeft = !gA || !gB ? (gA ? gA.h[0] < 300 : !(gB!.h[0] < 300)) : gA.h[0] < gB.h[0];
    arms = (aLeft ? { l: gA, r: gB } : { l: gB, r: gA }) as FrontOpts["arms"];
  }
  if (f >= 107) { // the right hand finds the armrest; the left goes to the lap as he lowers and the goon starts as he lands
    // (user 2026-11-12: "make the gooning animation immediately after he sits down or almost sits down"; was 'goon' @136)
    const k = ss(f, 107, 116), toLap = ss(f, 109, 117);
    arms = { l: mixA(mixA(REST_L, ARMREST_L, k), { ...LAP, smear: f >= GOON0 ? 0.3 + 0.25 * ss(f, GOON0, GOON0 + 12) : 0, pump: f >= GOON0 ? ((f - GOON0) * 0.21) % 1 : 0.1 }, toLap), r: mixA(REST_R, ARMREST_R, k) };
  }
  // a real seated pose (engine `chair`, user refs 2026-11-12): thighs forward, knees bent, shins down, feet planted in front
  if (s.sitK > 0 || f >= 114) { mode = "sit"; seat = s.seat; chair = Math.max(0, Math.min(1, (1.4 - s.seat) / 0.42)); }
  // face: calm, eyes on his hands for each plug-in, a smug little smile as the chair turns evil; the goon face comes in take B
  const expr = f < 22 ? "smile_closed" : f < 34 ? "neutral" : f < 79 ? "smile_closed" : f < 88 ? "neutral" : f < GOON0 ? "smug" : "strain";
  put(out, cam, t, TESLA, "tesla", 1, s.x, 0, s.z, { expr, swaps: [22 / FPS, 34 / FPS, 79 / FPS, 88 / FPS, GOON0 / FPS], mode, phase, stride, seat, chair, crouch: s.crouch, arms, pull: s.pull || undefined }, s.dir);
};

// ---- take B (storyboard v2 card B): Tesla goons on with the weird face, the zap, the freeze, the turn away ----
/** the free (screen-right) hand jolts out stiff and open on the zap */
const JOLT_R = A([0.55, 0.05], [0.95, -0.28], "open");
const ang = (d: [number, number]) => Math.atan2(d[0], d[1]);
const teslaB = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f >= 822) return teslaLate(out, cam, f, t); // takes F-L (castLate.ts)
  const s = teslaAt(f), go = gooningAt(f), sh = shockAt(f), xr = xrayAt(f);
  // the stroke keeps its own clock: it stops dead on the zap (frozen mid-goon) and picks up again where it stopped
  const gt = f < ZAP ? f - GOON0 : ZAP - GOON0 + Math.max(0, f - GO_AGAIN) * 1.15, pump = (gt * 0.21) % 1;
  const smear = go * (f < ZAP ? 0.55 : 0.6);
  const lap = { ...LAP, smear, pump: f >= ZAP && f < GO_AGAIN ? ((ZAP - GOON0) * 0.21) % 1 : pump };
  // "Pull the lever": the free hand points back over his shoulder at the board without looking (user 2026-11-12): up just
  // before "Pull"@342 with a small overshoot, a jab on "lever"@352, down after "busy"
  const up = f < 336 ? 0 : Math.min(1.08, 1.08 * smooth((f - 336) / 6)) - 0.08 * smooth((f - 342) / 4), jab = f >= 349 && f < 357 ? Math.sin(((f - 349) / 8) * Math.PI) : 0;
  const ptK = up * (1 - smooth((f - 369) / 6));
  const r = mixA(mixA(ARMREST_R, JOLT_R, Math.min(1, sh) * (1 - smooth((f - 262) / 8))), A([0.5 + 0.06 * jab, -0.04], [0.92 + 0.12 * jab, -0.2], "point"), Math.min(1, ptK));
  // the turn away from the board on "Pull the lever": one heading, eased (7 f), the chin up
  // back in the chamber after take C (match dissolve @520, time has passed): facing front, gooning again (card C)
  const back = f >= 500;
  const a0 = ang([0, 1]), a1 = ang(AWAY), a = a0 + (a1 - a0) * turnAt(f) * (back ? 0 : 1), dir: [number, number] = [Math.sin(a), Math.cos(a)];
  const expr = back ? "goon" : f < 150 ? "strain" : f < ZAP ? "goon" : f < 262 ? "shock" : f < GO_AGAIN ? "dazed" : f < 338 ? "goon" : "smug";
  put(out, cam, t, TESLA, "tesla", 1, s.x, 0, s.z, {
    expr, swaps: [150 / FPS, 262 / FPS, GO_AGAIN / FPS, 338 / FPS], mode: "sit", seat: s.seat, chair: 1, arms: { l: lap, r }, pull: s.pull || undefined,
    tilt: -3 * sh + (go > 0.5 && (f < 338 || back) ? 1.2 * Math.sin(f * 0.9) : 0), headUp: 0.05 * Math.min(1.22, sh) * (f < ZAP + 15 ? 1 : 0.4),
    headTilt: f >= 150 && (f < 338 || back) && go > 0.5 ? 2.5 * Math.sin(f * 0.37) : 0, // the goofy head wobble
    pitch: back ? 0 : -0.35 * headLeadAt(f), xray: xr || undefined, hairUp: hairAt(f) || undefined,
    speech: f >= SAY[0] - 1 ? [SAY[0], SAY[1], 0] : undefined,
  }, dir);
};
const RED = "#e2524a";
const steamPuff = (key: string, x: number, y: number, z: number, g: number, n: number, col: string, a0: number, w0: number, w1: number, rise: number): FxPlace | null => {
  if (g < 0 || g >= n) return null;
  const k = g / n, a = a0 * (1 - k) ** 1.4, w = w0 + (w1 - w0) * Math.sqrt(k), q = Math.round(k * 12);
  return { key: `${key}|${q}`, cw: 256, ch: 256, draw: (p) => {
    for (const [dx, dy, r] of [[-38, 14, 62], [30, 22, 54], [0, -18, 70], [-12, 40, 46], [42, -10, 40]] as const) p.ell(128 + dx, 128 + dy, r, r * 0.86, col.replace("A)", `${(a * 0.55).toFixed(3)})`), 0);
    p.ell(128, 128, 54, 48, col.replace("A)", `${(a * 0.35).toFixed(3)})`), 0);
  }, x, y: y + rise * k, z, w, h: w };
};
const fxB = (f: number): FxPlace[] => {
  const out: (FxPlace | null)[] = [];
  STEAM.forEach((s, i) => { const g = f - s; for (const sd of [-1, 1]) out.push(steamPuff(`steam|${i}|${sd}`, EDISON_AT[0] + sd * 0.16, 1.92, EDISON_AT[2] + 0.04, g, 16, "rgba(246,248,252,A)", 1, 0.14, 0.5, 0.45)); });
  for (const [i, dx, dz] of [[0, -0.22, 0.05], [1, 0.24, -0.04], [2, 0.02, 0.16]] as const) out.push(steamPuff(`dust|${i}`, EDISON_AT[0] + dx, 0.12, EDISON_AT[2] + dz, f - STOMP - i, 15, "rgba(196,178,160,A)", 0.85, 0.16, 0.55, 0.12));
  for (const i of [0, 1, 2]) out.push(steamPuff(`smoke|${i}`, 0.02 + 0.08 * (i - 1), 1.62, -2.86, f - SMOKE - 5 * i, 34, "rgba(120,118,130,A)", 0.8, 0.12, 0.62, 0.7));
  return out.filter((x): x is FxPlace => !!x);
};
const EDISON_AT: [number, number, number] = [3.75, 0, -1.45];
/** Edison at the board: watching (take A), then red, the yell with the point and the stomp (take B) */
const edison = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f >= 812) { edisonLate(out, cam, f, t); return; } // takes F-L (castLate.ts)
  if (f < 148) { put(out, cam, t, EDISON, "edison", 2, EDISON_AT[0], 0, EDISON_AT[2], { expr: "stern", arms: BEHIND }, [-1, -0.45]); return; }
  const e = edisonAt(f), rq = Math.round(e.red * 8) / 8;
  const o = rq > 0 ? { ...EDISON, skin: mix(EDISON.skin!, RED, 0.62 * rq) } : EDISON;
  // the hands come round from behind his back on the inhale: a fist low on the left, the right cocked then jabbing at the chair
  const k = smooth((f - 184) / 6) * (1 - smooth((f - 268) / 10));
  const cock = A([0.42, 0.3], [0.46, 0.58], "fist");
  const arms: FrontOpts["arms"] = f < 184 ? BEHIND : f >= 278 ? HIPS : { l: mixA(BEHIND!.l!, MENACE_L, k), r: mixA(mixA(BEHIND!.r!, cock, k), POINT, Math.min(1.08, e.point)) };
  const stomping = e.lift > 0 || (f >= STOMP - 7 && f < STOMP);
  const ph = f < STOMP - 2 ? 0.25 * e.lift : 0.25 + 0.25 * smooth((f - (STOMP - 2)) / 2);
  const expr = f < 163 ? "stern" : f < YELL[0] ? "angry" : f < YELL[1] ? "yell" : "angry";
  put(out, cam, t, o, rq > 0 ? `edison|r${rq}` : "edison", 2, EDISON_AT[0], 0, EDISON_AT[2], {
    expr, swaps: [163 / FPS, YELL[1] / FPS], arms, tilt: e.tilt, headUp: e.headUp, crouch: e.crouch || undefined,
    ...(stomping ? { mode: "march" as const, phase: ph, stride: 0.7 } : {}),
    speech: f >= YELL[0] - 1 && f < YELL[1] + 1 ? [YELL[0], YELL[1], 0] : undefined,
  }, [-1, -0.45]);
};

/** the evil chair (Pudding s12 port): red veins crawling out over the floor from the chair legs + a red glow breathing round it */
const evilFx = (f: number): FxPlace[] => {
  const ev = evilAt(f); if (ev <= 0) return [];
  const g = f >= 1200 ? f - 1286 : f - EVIL0, q = Math.round(Math.min(1, g / 12) * 12) / 12, out: FxPlace[] = []; // take I: its own growth
  const branches = (p: Pen, cx: number, cy: number, R: number, n: number, seed: number, col: string, w: number, prog: number) => {
    for (let b = 0; b < n; b++) {
      let a = (b / n) * Math.PI * 2 + 0.4 * Math.sin(b * 12.9 + seed), x = cx, y = cy; const pts: [number, number][] = [[x, y]];
      const steps = Math.max(1, Math.round(9 * prog));
      for (let s = 0; s < steps; s++) { a += 0.55 * Math.sin(b * 7.1 + s * 3.7 + seed); const L = (R / 9) * (0.7 + 0.6 * Math.abs(Math.sin(b * 3.3 + s))); x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]);
        if (s === 3 || s === 6) { const a2 = a + (s === 3 ? 0.9 : -0.8), x2 = x + Math.cos(a2) * L * 1.4, y2 = y + Math.sin(a2) * L * 1.4; p.line([[x, y], [x2, y2]], col, w * 0.6, false); } }
      p.line(pts, col, w, false);
    }
  };
  const fade = Math.round(ev * 8) / 8;
  out.push({ key: `evil|floor|${q}|${fade}`, cw: 512, ch: 512, draw: (p) => { const a = (x: number) => (x * fade).toFixed(3); branches(p, 256, 256, 240, 13, 2, `rgba(255,40,70,${a(0.24)})`, 12, q); branches(p, 256, 256, 240, 13, 2, `rgba(60,8,28,${a(0.9)})`, 4, q); branches(p, 256, 256, 240, 13, 2, `rgba(255,74,94,${a(1)})`, 1.6, q); }, x: CHAIR[0], y: 0.03, z: CHAIR[2], w: 3.6, h: 3.6, flat: true });
  const br = (0.75 + 0.25 * Math.min(1, g / 8)) * (1 + 0.06 * Math.sin(f * 0.7)) * (0.6 + 0.4 * ev);
  out.push({ key: "evil|glow", cw: 256, ch: 256, soft: true, draw: (p) => { for (let k = 10; k >= 1; k--) p.ell(128, 128, 12 * k, 12 * k, `rgba(255,${30 + 6 * k},${70 + 4 * k},0.09)`, 0); }, x: CHAIR[0], y: 1.0, z: CHAIR[2] - 0.55, w: 2.4 * br, h: 2.8 * br });
  return out;
};

// 2026-11-13 fix (MINE, flagged): two unseen moves. (1) During G's death-house cutaway he steps 0.6 m back-left, off Edison's
// kicking spot (camcheck OVERLAP 1137-1143: E_KICK was 0.24 m from him). (2) In I he backs off the evil chair (1292-1318,
// behind the crane) to the arc's far side, so the arc ride has no back of his in the foreground (I 1332, 1367). Back at his
// spot from L (1798, after the hall + modern room).
// rework 2026-11-13 (notes 1-8): both moves dropped. The kick spot is by the right wall now and take I's new lens never passes
// behind him, so he keeps his spot the whole short (LEGS left empty; the walk code stays for a later move).
// user 2026-11-13: "there is an unwanted character near tesla when edison says nobody gets out of the chair": during G's
// two-shot (the lens looks at the right wall, he is behind it) he walks off to the left wall, out of H's and I's frames
const W0: [number, number] = [0.75, -1.25], W1: [number, number] = [-3.3, -2.2], W2: [number, number] = W1;
const LEGS: { a: number; b: number; p: [number, number]; q: [number, number] }[] = [{ a: 1030, b: 1090, p: W0, q: W1 }, { a: 99998, b: 99999, p: W1, q: W2 }];
const witnessAt = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const look: [number, number] = [-0.34, -0.94], expr = f > EVIL0 + 3 ? "nervous" : "stern";
  const leg = LEGS.find((l) => f >= l.a && f < l.b + 9);
  if (f < LEGS[0].a || f >= 1420 || !leg) {
    const at = f < LEGS[0].a || f >= 1420 ? W0 : f < LEGS[1].a ? W1 : W2;
    const d = f >= LEGS[1].b && f < 1420 ? (() => { const n = Math.hypot(CHAIR[0] - W2[0], CHAIR[2] - W2[1]); return [(CHAIR[0] - W2[0]) / n, (CHAIR[2] - W2[1]) / n] as [number, number]; })() : look;
    put(out, cam, t, witness(0), "witness", 5, at[0], 0, at[1], { expr: f >= 1296 && f < 1420 ? "shock" : expr, swaps: [(EVIL0 + 3) / FPS], arms: BEHIND }, d);
    return;
  }
  const L = Math.hypot(leg.q[0] - leg.p[0], leg.q[1] - leg.p[1]), wD = (g: number) => L * smooth(Math.max(0, Math.min(1, (g - leg.a) / (leg.b - leg.a))));
  const go: [number, number] = [(leg.q[0] - leg.p[0]) / L, (leg.q[1] - leg.p[1]) / L], d = wD(f), g = gait(wD, leg.a - 1, f, "march", L / (leg.b - leg.a) * 1.4);
  const end: [number, number] = leg.a === 1292 ? (() => { const n = Math.hypot(CHAIR[0] - W2[0], CHAIR[2] - W2[1]); return [(CHAIR[0] - W2[0]) / n, (CHAIR[2] - W2[1]) / n] as [number, number]; })() : look;
  const dir: [number, number] = f < leg.a + 5 ? turnTo(look, go, (f - leg.a) / 5) : f < leg.b - 4 ? go : turnTo(go, end, (f - (leg.b - 4)) / 9);
  put(out, cam, t, witness(0), "witness", 5, leg.p[0] + go[0] * d, 0, leg.p[1] + go[1] * d, { expr: f >= 1296 ? "shock" : expr, mode: g.mode, phase: g.phase, stride: g.stride, arms: g.mode === "stand" ? BEHIND : undefined }, dir);
};
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = shotOf(id), t = f / FPS;
  beginStage(s.light, t, id, cam);
  if (s.place === "town") { stageC(out, cam, f, t); return out; } // take C: the town square
  if (id === 11) { stageJ(out, cam, f, t); return out; } // take J: the lecture hall
  if (id === 12) { stageK(out, cam, f, t); out.fx.push(...flameK(f)); return out; } // take K: the modern room
  // take D shots 4-5 (imagined, then the current's run): a random man in the chair instead of Tesla
  if (id === 4 || id === 5) dreamerD(out, cam, f, t, witness(3)); else teslaA(out, cam, f, t); // take E (shot 6) is real again: Tesla goons on
  // the watchers, placed from frame 0 (nobody pops in)
  edison(out, cam, f, t);
  // take B rework (user 2026-11-12: "cluttered ... weirdly placed characters"): the guard by the right wall behind the board,
  // the banker at his table forward-right, the witness at the chair's front-right; all off the chair-board sight line
  if (f >= 822) guardLate(out, cam, f, t); else put(out, cam, t, guard1890(0), "guard", 3, 4.0, 0, -3.25, { expr: "stern", arms: BEHIND }, [-1, 0.05]);
  // take D: the banker slaps the contract down + traces its line; the witness is back from the dissolve on (the matched
  // lens at 520 sees past his right side, 2 m off, and he never moves)
  if (f >= 1282) bankerI(out, cam, f, t); else if (f >= 520) bankerD(out, cam, f, t, BANKER); else put(out, cam, t, BANKER, "banker", 4, 3.0, 0, 0.95, { expr: "neutral", arms: HIPS }, [-0.5, -1]);
  witnessAt(out, cam, f, t);
  if (id === 6 || id === 7) { convictE(out, cam, f, t); yardE(out, cam, f, t); }
  // take G rework (notes 1 + 2): from F on the death-row man sits beside the guard by the right wall, a viewer (no cutaway)
  if (f >= 815 && (id === 8 || id === 13)) convictG(out, cam, f, t, convict(0));
  out.fx.push(...evilFx(f), ...fxB(f), ...dustH(f), ...fxI(f));
  return out;
};
