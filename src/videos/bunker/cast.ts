// bunker cast (PLAN v3): Hitler + GEN_A + GEN_B (war room), SCI_A + SCI_B (lab), on each setup's marks, the line's action as key
// poses on its words. Hand props are the animatic's stand-in hold "stand" (PLAN ## Holds, `size` scales it). Every frame goes
// through engine/contact.ts fit() with the place's PLAN solids; walks were routed by detour() (track.ts). Effects are fx cards.
import { beginStage, put, gait, puff, glowDraw, Stage, CamInfo, Opt, toCard } from "../../engine/act";
import { fit } from "../../engine/contact";
import type { Solid } from "../../engine/contact";
import type { ArmPose, Expr, FrontOpts, Outfit } from "../../engine/toon";
import { armRig } from "../../engine/toon";
import { A, mir, REST_L, REST_R, PUSH_L, PUSH_R } from "../../engine/arms";
import { HITLER_R, GEN_A, GEN_B, SCI_A, SCI_B } from "./people";
import { poseTo, THUMB_UP } from "../rocket/poses";
import { crankA, u24, polyAt, INTAKE_PTS, H22, H26, PUMP25, d3X, hit28, D3_END, D3_Z, STK29, H29, C29_T, crate29, lidEdge29, at29, tinY29, TIN29 } from "./story";
import { WIPE28, OPEN29, GEN_L, SEAT4, HAM, TOWER2, DRUM4 } from "./layout";
import { FPS, shotOf, BURST_F, heave, bombLow, EXHAUST_PTS, TARGET8, toyBomb, TOYBOMB_F1, HOOK, oldId } from "./story";
import { walkAt, ss, W as WK, DIG_A, CLIMB_A, CLIMB_B, RUNGS, climbU, climbPos, digPos, onWalk, digY, A20, HEAVE_END, WHEEL_AT, BACK20 } from "./track";
import { CANDLE, RIB18, ribAt, WZ18 } from "./fire";
import type { Walk } from "./track";
import { S, VB_LAND, VB_MIDDLE, VB_STAND, DIG0, BOTTOM, FOOT, D, DOOR_SIDE, P, STACKER, SEAT_FRONT, GR, GR_IN, SOFA_FRONT, ST, SHAFT, CH, HATCH, FILTER, GROOM, GEN_G, VB,
  GEN_A_AT, HIT_WR, GEN_B_AT, CHAIR_H, GEN_B_5, SCI_A_3, SCI_B_3, SCI_A_4, SCI_B_4, HANDLE_4, LB, lab, STREET_Z, BARREL_ROW, BUILD, BUILD2, BOARD, SEAT9, GEN_B_9, MAP } from "./layout";

type V3 = [number, number, number];
type P2 = [number, number];
type Arms = NonNullable<FrontOpts["arms"]>;
const O = HITLER_R, Y = SHAFT.bot;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (f: number, a: number, b: number) => f >= a && f < b;
const RH = armRig(O, 1), Wd = 236, E: P2 = [300, RH.chin - 0.55 * RH.HH];
const REST: Arms = { l: { ...REST_L, front: true }, r: { ...REST_R, front: true } };
const mixArm = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({ ...(k < 0.5 ? a : b), e: [lerp(a.e[0], b.e[0], k), lerp(a.e[1], b.e[1], k)], h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)] });
const mixArms = (a: Arms, b: Arms, k: number): Arms => ({ l: mixArm(a.l ?? REST.l!, b.l ?? REST.l!, k), r: mixArm(a.r ?? REST.r!, b.r ?? REST.r!, k) });
const stand = (a: ArmPose, size: number): ArmPose => ({ ...a, hold: "stand", size });
const shv = (a: ArmPose, roll: number): ArmPose => ({ ...a, hold: "bottle", coat: roll }); // fix r1: the shovel mesh in the hand (props3d "bottle"), not the grey stand-in

const FOLD: Arms = { l: poseTo(O, -1, [300 + 0.22 * Wd, RH.chin + 0.62 * RH.HH], "fist", 0.05), r: poseTo(O, 1, [300 - 0.22 * Wd, RH.chin + 0.56 * RH.HH], "fist", 0.05) };
const THUMB_BIG: ArmPose = { ...A([0.55, -0.35], [0.72, -1.05], "point"), front: true, size: 1.8 }; void THUMB_UP;
const POINT_UP = A([0.42, -0.2], [0.42, -0.9], "point"), FINGER_UP: ArmPose = { ...A([0.48, -0.5], [0.4, -1.3], "point"), front: true }; // fix runhide r1: higher, over where GEN_A's head was (he ducks) // r7: the arm shoots straight up on "decides" // r7: the arm shoots straight up on "decides"
const ARMS_OUT: Arms = { l: A([-0.6, 0.0], [-1.0, -0.15], "open"), r: A([0.6, 0.0], [1.0, -0.15], "open") };
const GRIP_UP: Arms = { l: A([-0.36, -0.3], [-0.24, -0.78], "fist"), r: mir(A([-0.36, -0.3], [-0.24, -0.78], "fist")) };
const FLAIL = (f: number): Arms => { const a = Math.sin(f * 0.9), b = Math.sin(f * 0.9 + 1.7); return { l: A([-0.6, -0.1], [-0.84 + 0.1 * a, -0.5 - 0.14 * a], "open"), r: A([0.6, -0.1], [0.84 - 0.1 * b, -0.5 + 0.14 * b], "open") }; };
const HEAD_GRAB: Arms = { l: poseTo(O, -1, [E[0] - 0.42 * Wd, E[1] - 0.1 * RH.HH], "palm", 0.45, { over: true }), r: poseTo(O, 1, [E[0] + 0.42 * Wd, E[1] - 0.1 * RH.HH], "palm", 0.45, { over: true }) };
const LAP: Arms = { l: A([-0.3, 0.45], [-0.06, 0.88], "fist"), r: A([0.3, 0.45], [0.06, 0.88], "fist") };
const BOMB_CRADLE_X = LB[0];
const HUG2: Arms = { l: A([-0.4, 0.25], [-0.05, 0.42], "palm"), r: A([0.4, 0.25], [0.05, 0.46], "palm") }; // the scientists hugging each other

const EX: [number, Expr][] = [[0, "stern"], [72, "shock"], [96, "dazed"], [104, "sly"], [122, "strain"], [148, "grin"], [175, "smug"], [299, "annoyed"], [318, "sad"], [325, "shock"], [332, "nervous"], [345, "angry"],
  [365, "angry"], [384, "shock"], [404, "smile"], [421, "smug"], [443, "stern"], [455, "grin"], [523, "shock"], [566, "dead"], [580, "stern"], [618, "strain"], [690, "relief"], [806, "pained"], [845, "strain"],
  [887, "strain"], [900, "relief"], [1002, "puff"], [1040, "shock"], [1094, "strain"], [1130, "grin"], [1149, "pained"], [1188, "strain"], [1215, "grin"], [1219, "smug"], [1269, "strain"], [1334, "strain"],
  [1380, "smile"], [1405, "sad"], [1420, "sad"], [1467, "annoyed"], [1504, "dazed"], [1514, "grin"], [1540, "sly"], [1793, "sad"], [1842, "sad"]];
// reactions land 2 f before their word (the picture leads the VO)
for (const e of EX) e[0] = Math.max(0, e[0] - 2);
const exprAt = (f: number) => { let e: Expr = "neutral"; for (const [a, x] of EX) if (f >= a) e = x; return e; };
const SWAPS = EX.map(([a]) => a / FPS);

const SEAT_BOX: Solid = { ...S.barrel };
const SEAT4_BOX: Solid = { ...S.barrel4 };
const SOFA_SEAT: Solid = { kind: "box", name: "sofa", c: [-7.6, ST.y0 + 0.21, -3.0], h: [1.0, 0.21, 0.45], seat: true };
const SOFA_SEAT1: Solid = { ...SOFA_SEAT, c: [-8.0, ST.y0 + 0.21, -3.0], h: [0.05, 0.21, 0.45] }; // fix end r1: one spot on the sofa (the full box let him slide with the lens x)
const VB_CHAIR: Solid = { kind: "box", name: "vbchair", c: [-2.5, VB.y0 + 0.23, -1.15], h: [0.2, 0.23, 0.2], seat: true };
const SEAT9_BOX: Solid = { kind: "box", name: "chair", c: [SEAT9[0], 0.23, SEAT9[2]], h: [0.25, 0.23, 0.25], seat: true };
const WR_CHAIR: Solid = { kind: "box", name: "chair", c: [CHAIR_H[0], 0.23, CHAIR_H[2]], h: [0.25, 0.23, 0.25], seat: true };
const solidsAt = (id: number, f: number): Solid[] => id >= 130 && id <= 138 ? [S.partitionA, S.partitionB, S.pump, S.filter, ...S.posts, S.generator, S.beans2, ...(f >= 1528 ? [S.gwallL, S.gwallR] : [])] : id === 139 || id === 140 ? [S.desk] : id === 1 || id === 5 ? [S.wartable, S.chair] : id === 2 ? [S.hatch] : id === 3 || id === 4 ? [S.cradle, S.workbench, S.chalkboard] : id <= 11 ? [S.vtable] : id === 31 || id === 32 ? [S.desk] :
  [S.partitionA, S.partitionB, S.pump, S.filter, ...S.posts, ...(id === 120 && f >= 869 ? [S.steeldoor] : []), ...(f >= (id >= 126 && id <= 129 ? 1201 : 1216) ? [S.generator] : []), ...(f >= 1334 ? [S.beans] : []), ...(f >= 1514 ? [S.gwallL, S.gwallR] : [])];

/** wk: the walk this card is on (gait + heading from it); faceCam: keep facing the lens while walking */
type Who = { o: Outfit; key: string; i: number; p: V3; op: Opt; dir?: P2; fo?: { seat?: Solid }; air?: boolean; wk?: Walk; faceCam?: boolean; pins?: boolean };
const who = (o: Outfit, key: string, i: number, p: V3, op: Opt, dir?: P2): Who => ({ o, key, i, p, op, dir });

/** everyone in take id at frame f */
const castAt = (id: number, f: number): Who[] => {
  const op: Opt = { expr: exprAt(f), swaps: SWAPS }, out: Who[] = [];
  const H = (p: V3, arms: Arms, extra: Partial<Who> = {}) => out.push({ o: O, key: "hitler", i: 1, p, op: { ...op, arms }, ...extra });
  // section 1002-1419: H drops the arms whenever extra carries its own op (the hands fall to the hips); H5 keeps them
  const H5 = (p: V3, arms: Arms, extra: Partial<Who> = {}) => out.push({ o: O, key: "hitler", i: 1, p, ...extra, op: { ...op, ...(extra.op ?? {}), arms } });
  switch (id) {
    case 1: case 2: { // PLAN v4 rows 1-2, one take. War room: GEN_A swoops the toy B-29 up into his raised fist (48-82) and flies it
      // like a kid; the little city goes up (72): hair back, faces sooted on "Japan" (82); Hitler's idea on "decides" (104), he bolts
      // out (108). Backyard: the dust-cloud build (140-166), the head-first dive (168-176), the peek + thumbs-up (184-196)
      // hook A (PLAN row 2): nobody is in the room before HOOK.sw (the hook reads as a real city; the lens never sees them then).
      // The bomb hits on "Hitler" (61): the blast blows their hair back, they flinch; soot by "Japan" (82); they cough (84-100)
      // and blink, eyes on the cloud and the table. GEN_A holds the toy up on his far side, then swings it over his head into his raised inner fist (84-92; story PLANE1)
      if (f < 60) break; // r4: in before the hit, above the falling lens's frame (HOOK.sw = the room switch, under the fireball)
      const blast = ss(f, 61, 66) * (1 - ss(f, 80, 96)), soot = ss(f, 72, 82), cough = f >= 84 && f < 101 ? Math.max(0, Math.sin((f - 84) * 0.9)) : 0;
      const atCloud = (p: V3): P2 => [TOY_HIT[0] - p[0], TOY_HIT[2] - p[2]];
      const react = (e0: Expr) => ({ expr: (f >= 61 ? (f < 80 ? "shock" : "dazed") : e0) as Expr, swaps: [61 / FPS, 80 / FPS, 88 / FPS, 95 / FPS], gface: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8 * soot],
        tilt: -7 * blast + 3 * cough, headTilt: 4 * blast - 4 * cough, hairUp: 0.6 * blast, talk: cough > 0.3 ? 3 : undefined, pitch: f < 101 ? 1.0 : 0.25 }); // r4: heads + eyes down on the cloud
      if (f < 140) { const sw = Math.sin((f - 80) * 0.11) * 0.06, sw2 = Math.sin((f - 80) * 0.22) * 0.05;
        const g = (o: Outfit, key: string, i: number, p: V3, arms: Arms, e: Expr, facing = 0) => out.push({ o, key, i, p, op: { ...react(e), arms, facing, headTilt: 6 * Math.sign(facing) * ss(f, 76, 86), ...(f >= 105 && key === "genA" ? { headTilt: -8 * ss(f, 104, 108) * (1 - ss(f, 117, 124)), crouch: 2 * ss(f, 104, 106) * (1 - ss(f, 116, 124)) /* fix edges r1: the duck a frame earlier: his cap under the finger by 106 */ } : {}) }, dir: atCloud(p), ...(f >= 105 ? { wk: key === "genA" ? WK.genAback : WK.genBback } : {}) }); // r5: generals turned ~30 deg in to the cloud
        // r4: the toy sits on his OUTER (screen-right) fist at shoulder height beside his body (story HAND1), lowered a little 94-104
        const hold = A([-0.4, 0.5], [-0.12 + sw, 0.3 + sw2 + 0.08 * ss(f, 94, 104)], "fist"); // r5: inner fist under the toy's belly, between him and the frame centre
        // r6b: GEN_A ducks as Hitler bolts past in front of him (heads never overlap)
        g(GEN_A, "genA", 2, f >= 105 ? onWalk(WK.genAback, f) : GEN_A_AT, // dodge: a deep duck, an arm over his head (no slide)
           f >= 105 ? { l: hold, r: REST.r! } /* fix runhide r1: no arm over his head (it sat where Hitler's finger goes) */ : { l: f < 66 ? REST.l : hold, r: REST.r }, "smug", -0.45); // r4: near-front, so the holding arm stays in front of his body (head + eyes down via pitch)
        const shield: Arms = { l: A([-0.5, 0.0], [-0.65, -0.3], "open"), r: A([0.5, 0.0], [0.65, -0.3], "open") }, mouth: Arms = { l: REST.l, r: poseTo(O, 1, [300 + 0.05 * Wd, RH.chin + 0.02 * RH.HH], "fist", 0.3) };
        g(GEN_B, "genB", 3, f >= 105 ? onWalk(WK.genBback, f) : GEN_B_AT, f >= 61 && f < 82 ? shield : f >= 82 && f < 101 ? mouth : { l: A([-0.3, 0.4], [-0.1, 0.62], "palm"), r: A([0.3, 0.4], [0.12, 0.62], "palm") }, "stern", 0.45); }
      if (f < WK.run1.a) { const idea = ss(f, 103, 107);
        H(HIT_WR, f >= 105 ? { l: REST.l, r: mixArm(POINT_UP, FINGER_UP, ss(f, 103, 106)) /* fix edges r1: the finger clear of GEN_A's cap by 106 */ } : f >= 101 ? { l: REST.l, r: mixArm(REST.r!, POINT_UP, idea) } : f >= 61 && f < 82 ? { l: A([-0.5, 0.0], [-0.6, -0.3], "open"), r: A([0.5, 0.0], [0.6, -0.3], "open") } : FOLD, { dir: atCloud(HIT_WR) });
        out[out.length - 1].op = { ...out[out.length - 1].op, ...react("evil"), facing: -0.18 * (1 - ss(f, 101, 107)), ...(f >= 104 ? { expr: "sly" as Expr, talk: undefined } : {}) }; break; } // r5: a touch to the cloud side, head + eyes down (pitch), never square to the lens
      const runArms: Arms = { l: A([-0.4, 0.2], [-0.55, 0.45], "fist"), r: A([0.4, 0.2], [0.55, 0.45], "fist") };
      if (f < WK.run1.b) { H(onWalk(WK.run1, f), mixArms(REST, runArms, ss(f, WK.run1.a, WK.run1.a + 4)), { wk: WK.run1, op: { ...op, expr: "strain", gface: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.75 * (1 - ss(f, 120, 140))] } }); break; }
      // r6 (rows 4-6): digs like mad beside the dust-cloud build (134-137), hops onto the hatch rim (137-142), on "underground" (142)
      // climbs down the long ladder feet first, facing up at the lens, shrinking into the dark (142-168); the lid slams (169); he
      // zips back up under it, cracks it open (173-178): head + shoulders up, smug, thumbs-up on "reach" (184); ducks on "him" (190)
      if (f < 0) { const ph = ((f - 134) / 4) % 1, sn = Math.sin(ph * 2 * Math.PI), cs = Math.cos(ph * 2 * Math.PI), k = ss(f, 133, 135);
        H(BUILD2, mixArms(REST, { r: stand(A([0.4, 0.3 + 0.12 * sn], [0.42 + 0.1 * cs, 0.6 + 0.25 * sn], "fist"), 1.0), l: A([-0.1, 0.36], [0.16 + 0.08 * cs, 0.55 + 0.22 * sn], "fist") }, k), { dir: [1, 0.3], op: { ...op, expr: "strain", crouch: k * (0.2 + 0.15 * Math.max(0, sn)) } }); break; }
      const HX: V3 = [HATCH.x, 0, HATCH.z - 0.3]; // on the ladder (north wall), facing up + south at the lens
      if (f < 142) { const k = ss(f, 138, 142), hop = Math.sin(Math.PI * k); H([lerp(BUILD2[0], HX[0], k), 0.5 * k + 0.4 * hop, lerp(BUILD2[2], HX[2], k)], GRIP_UP, { air: true, op: { ...op, expr: "grin", mode: "run", phase: (f - 138) / 5, stride: 0.8 } }); break; }
      const climb = (y: number, ph: number, e: Expr, pl: boolean) => { const a = Math.sin(2 * Math.PI * ph);
        H([HX[0], y, HX[2]], { l: A([-0.3, -0.3 - 0.12 * a], [-0.22, -0.8 - 0.25 * a], "fist"), r: A([0.3, -0.3 + 0.12 * a], [0.22, -0.8 + 0.25 * a], "fist") }, { air: true, op: { ...op, expr: e, mode: "march", phase: ph * 0.5, stride: 0.35, ...(pl ? { pull: -1 } : {}) } }); }; // pull -1 = set in stage(): drawn just under the rim (the shaft walls never cut him)
      if (f < 163) { const t = Math.min(1, Math.max(0, (f - 141) / 21)), u = 0.75 * t * t + 0.25 * t, y = lerp(0.45, -6.6, u); climb(y, 11 * u, "grin", true); break; } // near-steady climb down (no 1.5x peak)
      if (f < 178) { const u = (f - 163) / 15; climb(lerp(-6.6, -0.7, u), 11 + 5 * u, "smug", f < 168); break; } // back up under the shutting lid (0.39 m/f)
      { const dn = ss(f, 187, 190), thumb = ss(f, 179, 182) * (1 - ss(f, 186, 188)), lift = ss(f, 176, 179); // the peek (the shut lid hides the zip back up, 171-173)
        H5([HATCH.x, -0.42 - 0.3 * (1 - lift) - 1.1 * dn, HATCH.z - 0.3], { l: mixArm(REST.l!, A([-0.35, -0.3], [-0.25, -0.85], "palm"), lift * (1 - dn)), r: mixArm(REST.r!, { ...A([0.6, -0.1], [0.62, -0.78], "point"), front: true }, thumb) }, { air: true, op: { ...op, expr: "smug", headTilt: 6 * thumb } }); } // fix r1: H5 keeps the arms
      break; }
    case 3: case 4: { // PLAN v4 rows 3-4, one take. SCI_A tightens the tail fins with a big wrench, SCI_B rivets the casing (sparks); on
      // "built the bomb" they step back and admire it, on "because" they hurry round to the front and face the lens; on "scared" they
      // hug + shiver looking off to the side; behind them Hitler tiptoes in through the back door and wheels the bomb out, grinning
      const wr = Math.sin(f * 0.22), rv = Math.sin(f * 1.4), hug = ss(f, 261, 267), shv = 0.012 * Math.sin(f * 2.3) * hug;
      const sci = (o: Outfit, key: string, i: number, at3: V3, back: Walk, front: Walk, at4: V3, work: Arms, side: number, e0: Expr, e1: Expr) => {
        const w = f < back.b ? (f >= back.a ? back : undefined) : f >= front.a && f < front.b ? front : undefined;
        const p: V3 = f < back.a ? at3 : f < front.a ? onWalk(back, Math.min(f, back.b)) : f < front.b ? onWalk(front, f) : [at4[0] + side * (0.06 * hug + shv), at4[1], at4[2]]; // r6: they step into each other's arms (heads kept apart)
        const admire: Arms = { l: A([-0.3, 0.4], [-0.1, 0.62], "palm"), r: A([0.3, 0.4], [0.12, 0.62], "palm") };
        const hugA: Arms = side > 0 ? { l: A([-0.3, 0.3], [0.05, 0.5], "palm"), r: A([0.4, 0.35], [0.72, 0.6], "palm") } : { l: A([-0.4, 0.35], [-0.72, 0.6], "palm"), r: A([0.3, 0.3], [-0.05, 0.5], "palm") }; // fix lab r1: round each other's waist (a hand never crosses a face)
        const arms = f < 230 ? work : f < 259 ? mixArms(work, admire, ss(f, 230, 235)) : mixArms(admire, hugA, hug); void HUG2;
        const dir: P2 | undefined = f < 232 ? [-side * 0.6, 0.8] : f >= 261 ? [-1, 0.55] : undefined; void BOARD; // fix lab r1: 3/4 front, turned screen-left to the board above them (faces seen, never the lens) // r7: both stare at the chalk drawing (rear 3/4 from the high lens), never the lens // r6: in the hug both stare at the chalk drawing (the threat), never the lens // r4 (note 6): in the hug they turn to each other, never to the lens // r3: facing the bomb (and the lens beyond it) while they work + admire
        out.push({ o, key, i, p, op: { expr: f >= 259 ? e1 : f >= 226 ? "smile" : e0, swaps: [226 / FPS, 259 / FPS], arms, tilt: side * -6 * hug, pitch: -0.05 * hug }, dir, wk: w }); };
      sci(SCI_A, "sciA", 4, SCI_A_3, WK.sciAback, WK.sciAfront, SCI_A_4, { l: REST.l, r: { ...A([0.5, 0.1], [0.72 + 0.06 * wr, 0.2 + 0.1 * wr], "fist"), hold: "revolver", coat: 2 + 0.35 * wr } }, 1, "strain", "nervous"); // r3: the real wrench, turning
      sci(SCI_B, "sciB", 5, SCI_B_3, WK.sciBback, WK.sciBfront, SCI_B_4, { r: REST.r, l: { ...A([-0.35, 0.15], [-0.95 + 0.02 * rv, 0.22], "fist"), hold: "revolver", coat: 0, front: true } } /* r7: the rivet gun on the casing (screen-left) */, -1, "stern", "shock"); // r3: the real rivet gun, hammering
      // r6 (row 8, the theft FAILS): behind them he tiptoes in through the back door to the cradle's handle (252-270), grabs it, yanks on
      // "get one" (279): the chain snaps taut (282), he strains red-faced (282-289), lets go and tiptoes back out, in the doorway at 298
      if (f >= 197) { const tin = f < WK.tiptoe.b, tout = f >= WK.tipout.a, strain = heave(f), jit = Math.sin(f * 2.2) * strain; // fix lab r3: two heaves
        const p = tin ? onWalk(WK.tiptoe, f) : tout ? onWalk(WK.tipout, f) : HANDLE_4;
        const sneak: Arms = { l: A([-0.45, 0.0], [-0.6, -0.25], "open"), r: A([0.45, 0.0], [0.6, -0.25], "open") }, grab: Arms = { l: A([-0.42, 0.42], [-0.8 - 0.03 * jit, 0.6], "grab"), r: A([-0.22, 0.44], [-0.7 - 0.03 * jit, 0.62], "grab") }; // fix lab r3: both hands forward on the grip (0.95 m), arms near straight for the pull
        const arms = f < 270 ? sneak : f < 290 ? mixArms(sneak, grab, ss(f, 270, 274)) : mixArms(grab, REST, ss(f, 290, 293)); // fix lab r3: lets go, arms drop empty
        H5(p, arms, { wk: tin ? WK.tiptoe : tout ? WK.tipout : undefined, dir: !tin && !tout ? [-1, 0.15] : undefined,
          op: { ...op, expr: f >= 290 ? "sad" : f >= 276 ? "strain" : "sly", swaps: [276 / FPS, 290 / FPS], crouch: tin || tout ? 0.18 : 0.08 + 0.12 * strain + 0.1 * ss(f, 290, 293), tilt: 14 * strain + 1.5 * jit, pitch: -0.08 * ss(f, 290, 293), gface: [0, 0.85 * strain, 0, 0, 0, 0, 0, 0, 0, 0] } }); }
      break; }
    case 5: { // PLAN v4 row 5: the race on the map; GEN_B slides him the surrender paper + pen (302-316); he takes the pen, sighs
      // (316-324); on "ready" the bomb icon slams onto Berlin (325), he drops the pen (328); GEN_B nudges the paper, he pushes it
      // away shaking his head (338-356). He stays seated.
      const slide = ss(f, 302, 312) * (1 - ss(f, 314, 320)), nudge = ss(f, 338, 343) * (1 - ss(f, 347, 352));
      const slideAt: P2 = [-1, 0.15], mapAt: P2 = [MAP.x0 + 0.455 * (MAP.x1 - MAP.x0) - GEN_B_9[0], MAP.z - GEN_B_9[2]], toPaper: P2 = [-7.5 - GEN_B_9[0], -5.6 - GEN_B_9[2]], atMap = ss(f, 314, 320) * (1 - 0.5 * ss(f, 337, 340) * (1 - ss(f, 345, 348))); // the nudge: a 3/4 glance at the paper, never the lens
      // r6: GEN_B across the table slides the paper (302-316) eyes down on it, then looks at the MAP (never the lens); nudges it on "gives up" (338-352)
      out.push(who(GEN_B, "genB", 3, GEN_B_9, { expr: f >= 325 ? "shock" : "stern", swaps: [325 / FPS], pitch: 0.7 * (1 - atMap), arms: { l: mixArm(REST.l!, A([-0.4, 0.3], [-0.85, 0.5], "palm"), Math.max(slide, nudge)), r: REST.r } }, f < 314 ? slideAt : [lerp(toPaper[0], mapAt[0], atMap), lerp(toPaper[1], mapAt[1], atMap)])); void toPaper;
      const reach = ss(f, 316, 320) * (1 - ss(f, 328, 331)), push = ss(f, 344, 348) * (1 - ss(f, 353, 357)), sigh = Math.sin(Math.PI * ss(f, 318, 324));
      const penHand: ArmPose = { ...A([0.25, 0.4], [0.18, 0.7], "fist"), hold: "revolver", coat: 3.3 }, /* r3: the real pen */ lap = LAP.r!, drop = A([0.4, 0.3], [0.5, 0.45], "open"), pushA = A([0.2, 0.4], [0.05, 0.75], "palm");
      const r = f < 328 ? mixArm(lap, penHand, reach) : f < 344 ? mixArm(drop, lap, ss(f, 334, 340)) : mixArm(lap, pushA, push);
      const shake = f >= 346 && f < 360 ? Math.sin((f - 346) * 0.8) * (1 - ss(f, 354, 360)) : 0;
      H(SEAT9, { l: f >= 328 && f < 336 ? mixArm(LAP.l!, A([-0.4, 0.3], [-0.5, 0.45], "open"), ss(f, 328, 331)) : LAP.l, r },
        { op: { ...op, mode: "sit", chair: 1, expr: f >= 344 ? "angry" : f >= 325 ? "shock" : f >= 316 ? "sad" : "annoyed", swaps: [316 / FPS, 325 / FPS, 344 / FPS], crouch: 0.06 * sigh, headTilt: 5 * shake }, fo: { seat: SEAT9_BOX }, dir: [-0.05 + 0.25 * shake, -1] }); // r6: eyes on the map all through, his back 3/4 to the lens
      break; }
    case 6: { // PLAN v4 row 6: hand over hand down the hatch ladder (back to the lens), lands, turns, steps out, looks round pleased
      if (f < CLIMB_B) { const ph = RUNGS * climbU(f), a = Math.sin(2 * Math.PI * ph);
        H(climbPos(f), { l: A([-0.3, -0.3 - 0.12 * a], [-0.22, -0.8 - 0.25 * a], "fist"), r: A([0.3, -0.3 + 0.12 * a], [0.22, -0.8 + 0.25 * a], "fist") }, { air: true, dir: [0, -1], op: { ...op, mode: "march", phase: ph * 0.5, stride: 0.35 } }); break; }
      const turn = ss(f, CLIMB_B + 1, 404), land = ss(f, CLIMB_B, CLIMB_B + 2) * (1 - ss(f, CLIMB_B + 2, CLIMB_B + 6));
      const look = f >= 406 ? Math.sin((f - 406) * 0.35) * (1 - ss(f, 416, 420)) : 0;
      H(f < WK.vbStep.a ? VB_LAND : f < WK.vbStep.b ? onWalk(WK.vbStep, f) : VB_MIDDLE, f < 404 ? mixArms(GRIP_UP, REST, ss(f, CLIMB_B, 403)) : mixArms(REST, ARMS_OUT, ss(f, 404, 410)),
        { wk: f >= WK.vbStep.a && f < WK.vbStep.b ? WK.vbStep : undefined, dir: turn < 1 ? [0.3 * turn, -1 + 2 * turn] : undefined, op: { ...op, crouch: 0.25 * land, look: 0.8 * look } });
      break; }
    case 7: { // raps the ceiling on "concrete", thumbs-up on "top"
      if (win(f, 436, 454)) { const rap = Math.max(0, Math.sin((f - 441) * 0.75)) * (f < 452 ? 1 : 0); H5(VB_STAND, { l: REST.l, r: mixArm(REST.r!, A([0.36, -0.72], [0.2 - 0.04 * rap, -1.55 - 0.1 * rap], "fist"), ss(f, 436, 441)) }, { op: { ...op, pitch: -0.5 } }); } // fix r1: H5 keeps the rap arm
      else H5(VB_STAND, f >= 454 ? { l: REST.l, r: mixArm(REST.r!, THUMB_BIG, ss(f, 454, 458)) } : REST, { dir: [0.5, 1], op: { ...op, expr: f >= 454 ? "grin" : op.expr, headTilt: 6 * ss(f, 454, 458) } }); // fix r1: the thumb high + out beside his head (it read tiny at the hip)
      break; }
    case 9: { // flung up out of the crater, lands on its rim sooty, X eyes on "bunker"
      // r1 (section 365-700): flung up on "blows" (526) and over onto the crater's far rim (x 3.3, z -4.4: on the lawn line, right of the bowl)
      const fly = ss(f, 526, 562), p: V3 = [lerp(VB_STAND[0], 3.3, fly), f < 526 ? VB_STAND[1] : lerp(VB_STAND[1], 0, fly) + 4.0 * Math.sin(Math.PI * fly), lerp(lerp(VB_STAND[2], -4.4, fly), 0.9, ss(fly, 0, 0.06) * (1 - ss(fly, 0.8, 0.98)))]; // r3: in front of the bowl card while he flies // r2: in front of the bowl card while he flies (it hid him)
      if (f < 562) { H(p, FLAIL(f), { air: true, op: { ...op, mode: "fall", fallArms: true, roll: f >= 526 ? -(f - 526) * 0.16 : 0 } }); break; }
      H(p, { l: A([-0.5, 0.35], [-0.6, 0.75], "open"), r: A([0.5, 0.35], [0.6, 0.75], "open") }, { dir: [-0.6, 1], op: { ...op, crouch: 0.4 * (1 - ss(f, 562, 572)), headTilt: 10, hairUp: 0.6, gface: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8] } });
      break; }
    case 10: { // grabs the shovel off the wall on "shovel", digs into the floor on "digging", dirt flying at the lens
      if (f < 601) { H([0.9, VB.y0, -1.7], { l: REST.l, r: f < 600 ? mixArm(REST.r!, A([0.3, 0.3], [0.25, 0.62], "palm"), ss(f, 590, 600)) : shv(A([0.3, 0.35], [0.4, 0.72], "fist"), 0.25) }, { dir: [-0.6, 1] }); break; }
      if (f < WK.toDig.b) { H(onWalk(WK.toDig, f), { l: REST.l, r: shv(A([0.4, 0.35], [0.45, 0.72], "fist"), 0.25) }); break; }
      H5([DIG0[0], f < DIG_A ? VB.y0 : digY(f), DIG0[2]], digArms(f), { dir: [-0.6, 1], op: { ...op, crouch: digCrouch(f), pitch: 0.3 } }); break; }
    case 11: H(f <= 690 ? digPos(f) : BOTTOM, f <= 690 ? digArms(f) : { l: mixArm(REST.l!, A([-0.4, -0.2], [-0.15, -0.55], "palm"), ss(f, 690, 695)), r: stand(A([0.42, 0.4], [0.4, 0.78], "fist"), 1.2) }, { op: { ...op, crouch: f <= 690 ? digCrouch(f) : 0, pitch: f <= 690 ? 0.3 : 0 } }); break;
    case 14: { // gasping at the shaft foot (hair pulled up), on "So he puts" he heaves the steel door up into the chamber doorway
      const p = f < WK.toDoor.a ? FOOT : f < WK.toDoor.b ? onWalk(WK.toDoor, f) : D;
      H(p, f < 825 ? { l: A([-0.5, -0.2], [-0.55, -0.6], "open"), r: A([0.5, -0.2], [0.55, -0.6], "open") } : f >= 845 ? { l: A([0.1, 0.1], [0.5, -0.2 + 0.4 * (1 - ss(f, 845, 860))], "palm"), r: A([0.5, 0.0], [0.85, -0.25 + 0.4 * (1 - ss(f, 845, 860))], "palm") } : REST,
        { op: { ...op, hairUp: f < 845 ? 0.9 : 0.5, talk: f < 825 ? 3 : undefined, tilt: f < 825 ? 4 * Math.sin(f * 0.5) : -4 } }); break; }
    case 15: { // slams the door on "door" (869), spins the locking wheel (875-900), a big relieved breath
      const a = (f - 875) * 0.55;
      H(D, f < 870 ? { l: A([0.1, 0.25], [0.5, 0.15], "palm"), r: A([0.5, 0.1], [0.88, 0.05], "palm") } : f < 902 ? { l: REST.l, r: A([0.45, 0.25], [0.65 + 0.09 * Math.cos(a), 0.32 + 0.09 * Math.sin(a)], "grab") } : REST,
        { op: { ...op, headUp: f >= 902 ? 0.04 * ss(f, 902, 908) * (1 - ss(f, 909, 915)) : 0, tilt: f < 870 ? -5 : 0 } }); break; }
    case 120: { // PLAN row 20 (section 701-1001): the air going: hair pulled straight up, gasping, clutching at the air (825-847); he
      // heaves the steel door round by its free edge (847-862), shoves it on (862-866), it slams on "door" (869); steps to the wheel
      // (870-877) and spins it (875-895); on "air in" (898) his hair flops down, a big relieved breath; backs off (900-909)
      const rel = ss(f, 897, 902), gasp = f < 847, s1 = Math.sin(f * 0.55);
      let p: V3 = A20, wk: Walk | undefined, arms: Arms = REST, dir: P2 = [0.35, 1];
      if (gasp) arms = { l: A([-0.5, -0.2], [-0.62, -0.6 + 0.1 * s1], "open"), r: A([0.5, -0.2], [0.62, -0.6 - 0.1 * s1], "open") };
      else if (f < 870) { p = f < WK.heave.b ? onWalk(WK.heave, f) : HEAVE_END; { const k = 0.26 * ss(f, 847, 854) * (1 - ss(f, 864, 869)); p = [p[0] + 0.77 * k, p[1], p[2] + 0.64 * k]; } /* fix edges r1: beside the leaf on its screen-right (lens az -40), never in front of it */ wk = f < WK.heave.b ? WK.heave : undefined; dir = [-0.2, 1]; // 3/4 to the lens, both hands back on the door's edge (screen left)
        arms = { l: A([-0.55, 0.05], [-1.1 - 0.08 * ss(f, 862, 866), 0.0], "grab"), r: A([-0.25, 0.15], [-0.85 - 0.08 * ss(f, 862, 866), 0.08], "grab") }; } // fix r1: both arms out to the door edge beside him
      else if (f < WK.toWheel.b) { p = onWalk(WK.toWheel, f); wk = WK.toWheel; dir = [-0.3, 1]; }
      else if (f < 900) { p = WHEEL_AT; dir = [-0.35, 1]; const a = (f - 875) * 0.5, on = ss(f, 873, 876) * (1 - ss(f, 896, 899)); // the wheel is on his screen-left
        arms = { l: mixArm(REST.l!, A([-0.5, 0.15], [-0.8 + 0.1 * Math.cos(a), 0.12 + 0.1 * Math.sin(a)], "grab"), on), r: REST.r }; }
      else { p = WHEEL_AT; dir = [-0.2, 1]; void BACK20; } // r3: he stays by the wheel (the push-in passes him on the right)
      H5(p, arms, { wk, dir, op: { ...op, hairUp: 0.95 * (1 - rel), talk: gasp ? 3 : undefined, tilt: gasp ? 5 * Math.sin(f * 0.5) : f < 870 ? -9 : 0,
        crouch: f < 870 && !gasp ? 0.14 : 0.2 * Math.sin(Math.PI * ss(f, 897, 909)), headUp: f >= 897 ? 0.05 * Math.sin(Math.PI * ss(f, 897, 906)) : 0 } }); break; }
    case 18: { // cheeks ballooned, face red then purple, eyes watering; bursts out gasping on "long"
      const red = ss(f, 1002, 1018), purple = ss(f, 1016, 1036) * (1 - ss(f, 1040, 1044));
      H([-0.3, Y, -1.4], { l: A([-0.42, 0.42], [-0.32, 0.82], "fist"), r: A([0.42, 0.42], [0.32, 0.82], "fist") }, { op: { ...op, gface: [0, red * (1 - ss(f, 1040, 1044)), 0, 0, 0, 0, 0, 0, 0, purple], crouch: f >= 1040 ? 0.25 * (1 - ss(f, 1040, 1046)) : 0.1, talk: f >= 1040 ? 3 : undefined } }); break; }
    case 20: { const a = (f - 1094) * 0.2; H(P, { l: mixArm(REST.l!, A([-0.45, 0.3], [-0.62 + 0.1 * Math.cos(a), 0.5 + 0.12 * Math.sin(a)], "grab"), ss(f, 1094, 1098)), r: REST.r }, { op: { ...op, hairUp: f >= 1126 ? 0.35 + 0.2 * Math.sin(f * 0.7) : 0 } }); break; }
    case 21: { // the crank slows, he slumps over it; rolls the generator in, belts it on, yanks the cord
      if (f < 1188) { const a = 54 * 0.2 + (f - 1149) * 0.2 * (1 - 0.7 * ss(f, 1149, 1170)); H(P, { l: A([-0.45, 0.32], [-0.62 + 0.1 * Math.cos(a), 0.52 + 0.12 * Math.sin(a)], "grab"), r: REST.r }, { op: { ...op, tilt: f >= 1162 ? -8 * ss(f, 1162, 1172) : 0, crouch: f >= 1162 ? 0.3 * ss(f, 1162, 1172) : 0 } }); break; }
      const p: V3 = f < WK.pullGen.a ? [P[0], Y, -1.75] : f < WK.pullGen.b ? onWalk(WK.pullGen, f) : [GEN_G[0] - 1.05, Y, -1.75];
      H(p, f >= 1213 ? { l: REST.l, r: mixArm(A([0.3, 0.4], [0.22, 0.78], "grab"), A([0.5, 0.0], [0.86, -0.32], "fist"), ss(f, 1213, 1216)) } : { l: REST.l, r: A([0.5, 0.25], [0.9, 0.45], "grab") }); break; }
    case 22: H([GEN_G[0] - 1.1, Y, -1.8], REST); break; // beside the chugging generator
    case 23: { // shoves the drums past; behind the last one he follows, shoving it
      let push = 0; for (const s of [1288, 1300, 1310]) { const g = f - s; if (g >= -4 && g < 7) push = Math.max(push, 1 - Math.abs(g - 1) / 6); }
      const k = ss(f, 1318, 1333); H([lerp(DOOR_SIDE[0], -1.6, k), Y, lerp(DOOR_SIDE[2], -1.6, k)], { l: A([-0.2, 0.3], [-0.45 - 0.2 * Math.max(push, k > 0 ? 0.6 : 0), 0.4], "palm"), r: A([0.3, 0.3], [0.1 - 0.15 * push, 0.45], "palm") }, { op: { ...op, tilt: 5 * push, ...(f >= 1317 && f < 1334 ? { mode: "march" as const, phase: (k * 1.6) % 1, stride: 0.6 } : {}) } }); break; }
    case 24: { // stacks the crates into a tall tower; opens one on "canned": beans; his face drops on "beans"
      if (win(f, 1340, 1378)) { const ph = ((f - 1342) / 8) % 1, up = Math.sin(ph * Math.PI); H(STACKER, { l: A([0.2, 0.1 - 0.4 * up], [0.55, 0.45 - 0.9 * up], "palm"), r: A([0.5, 0.1 - 0.4 * up], [0.85, 0.45 - 0.9 * up], "palm") }); }
      else if (f >= 1392) H(STACKER, { l: REST.l, r: stand(poseTo(O, 1, [300 + 0.24 * Wd, RH.chin + 0.74 * RH.HH], "fist", 0.3), 0.4) }, { op: { ...op, pitch: 0.25 * ss(f, 1400, 1406) } });
      else H(STACKER, REST); break; }
    // ---- section 1002-1419 (PLAN rows 22-29, r1) ----
    case 122: case 123: { // rows 22-23: under the hatch hole, holding his breath: cheeks ballooned, red then purple, eyes watering, fists
      // shaking (1002-1038); bursts out gasping on "long" (1040), doubled over, hands on his knees. The lens leaves him rising up the column
      if (f > 1062) break;
      const red = ss(f, 1004, 1018) * (1 - ss(f, 1040, 1046)), purple = ss(f, 1016, 1034) * (1 - ss(f, 1040, 1046)), held = 1 - ss(f, 1037, 1040), gasp = ss(f, 1039, 1044), tr = Math.sin(f * 1.9) * held;
      const fists: Arms = { l: A([-0.44, 0.32], [-0.1 + 0.02 * tr, -0.04], "grab"), r: A([0.44, 0.32], [0.1 - 0.02 * tr, -0.04], "grab") }; // fix r1: hands at the throat (low fists read as hands on the hips)
      const knees: Arms = { l: A([-0.34, 0.42], [-0.22, 0.95], "palm"), r: A([0.34, 0.42], [0.22, 0.95], "palm") };
      H5(H22, mixArms(fists, knees, gasp), { dir: [-0.85, 0.5], op: { ...op, expr: f >= 1038 ? "shock" : "puff", swaps: [1038 / FPS], gface: [0, red, held * ss(f, 1002, 1007), 0, 0, 0, 0, 0, 0, purple],
        tears: ss(f, 1020, 1030) * (1 - ss(f, 1044, 1050)), crouch: 0.26 * gasp, tilt: 1.5 * tr + 4 * gasp, talk: f >= 1040 ? 3 : undefined, pitch: -0.3 * held, hairUp: 0.5 * gasp * (1 - ss(f, 1046, 1056)) } }); break; }
    case 124: case 125: { // rows 24-25: at the pump, both hands on the crank (screen left); clean air puffs out over him on "catch the
      // fallout" (1126): hair ruffling, a grin. Row 25: the crank slows to a stop, he flops over the pump on "power" (1169), gasping
      const a = crankA(f), flop = ss(f, 1165, 1171), air = f >= 1126 && f < 1160 ? 1 - ss(f, 1150, 1160) : 0;
      const crank: Arms = { l: A([-0.5, 0.25], [-0.95 + 0.16 * Math.cos(a), 0.42 + 0.16 * Math.sin(a)], "grab"), r: A([-0.15, 0.3], [-0.78 + 0.16 * Math.cos(a), 0.45 + 0.16 * Math.sin(a)], "grab") };
      const dang: Arms = { l: A([-0.5, 0.35], [-0.74, 0.86], "open"), r: A([-0.18, 0.42], [-0.46, 0.92], "open") };
      H5(PUMP25, mixArms(crank, dang, flop), { dir: [-0.85, 0.5], op: { ...op, expr: f >= 1166 ? "dazed" : f >= 1149 ? "pained" : f >= 1128 ? "grin" : "strain", swaps: [1128 / FPS, 1149 / FPS, 1166 / FPS],
        hairUp: air * (0.35 + 0.25 * Math.sin(f * 0.8)), tilt: -24 * flop + 2 * Math.sin(a) * (1 - flop), crouch: 0.42 * flop + 0.05 * ss(f, 1149, 1165), headTilt: 14 * flop, talk: f >= 1172 ? 3 : undefined, pitch: 0.35 * flop } }); break; }
    case 126: case 127: { // row 26 (fix pipes r1, one take): under the shaft he looks up at the generator coming down (1188-1200), jumps
      // as it thumps down (1201), turns to it and grabs the starter cord with both hands (1206-1211), YANKS it, leaning back (1213-1219):
      // it chugs, a grin. Row 27 (the ride up the exhaust): beside it, pleased
      const up = ss(f, 1191, 1197) * (1 - ss(f, 1203, 1208)), jump = ss(f, 1200, 1201) * (1 - ss(f, 1202, 1206)), reach = ss(f, 1205, 1211), yank = ss(f, 1213, 1217) * (1 - ss(f, 1223, 1229));
      const lookUp: Arms = { l: A([-0.5, 0.0], [-0.62, -0.32], "open"), r: A([0.5, 0.0], [0.62, -0.32], "open") };
      const grab: Arms = { l: A([0.3, 0.2], [0.72, 0.22], "grab"), r: A([0.5, 0.18], [0.92, 0.2], "grab") };
      const pull: Arms = { l: A([-0.3, 0.05], [-0.62, -0.05], "fist"), r: A([-0.05, 0.02], [-0.4, -0.08], "fist") }; // both fists hauled back past his chest
      const arms = id === 127 ? REST : mixArms(mixArms(mixArms(REST, lookUp, up), grab, reach * (1 - ss(f, 1226, 1232))), pull, yank);
      H5(H26, arms, { dir: f < 1204 ? [0.6, -0.4] : [1, -0.3], op: { ...op, expr: f >= 1220 ? "grin" : f >= 1206 ? "strain" : f >= 1200 ? "shock" : "stern", swaps: [1200 / FPS, 1206 / FPS, 1220 / FPS],
        pitch: -0.6 * (1 - ss(f, 1202, 1207)), tilt: -16 * yank + 5 * reach * (1 - yank), crouch: 0.15 * jump + 0.1 * yank, hairUp: 0.6 * jump + 0.3 * yank } }); break; }
    case 128: case 129: { // fix barrels-beans r1. Row 28: he runs in behind the last drum, shoving its near end with both hands
      // (1300-1322), straightens, wipes his brow (1324-1333). Row 29: runs to the crates (1333-1345), lifts three onto the tower
      // (1345-1372: each crate IN his hands), walks round behind the bean crate (1372-1388), lifts its lid + pulls one tin up out of
      // it on "canned" (1392-1401), looks down at it; his face drops on "beans" (1405). His hands are pinned in stage() (pins29)
      const x = d3X(f), push = 1 - ss(f, 1321, 1324), wipe = ss(f, 1323, 1325) * (1 - ss(f, 1329, 1332));
      if (f < WK.push28.b) { H5(hit28(x), REST, { wk: WK.push28, pins: true, op: { ...op, expr: f >= 1323 ? "relief" : "strain", swaps: [1323 / FPS], crouch: 0.22 * push, tilt: -6 * push } }); break; }
      if (f < WK.toStack.a) { H5(hit28(D3_END), REST, { pins: true, op: { ...op, expr: "relief", talk: 3, swaps: [], tilt: 2 * wipe } }); break; }
      if (f < WK.toStack.b) { H5(onWalk(WK.toStack, f), REST, { wk: WK.toStack, pins: true, op: { ...op, expr: "strain", swaps: [] } }); break; }
      if (f < WK.toOpen29.a) { const j = Math.min(2, Math.max(0, Math.floor((f - C29_T[0]) / 9))), g = f - C29_T[j];
        H5(STK29, REST, { pins: true, op: { ...op, expr: "strain", swaps: [], crouch: g >= 0 && g < 4 ? 0.12 * (j + 1) * Math.sin((Math.PI * g) / 4) : 0, pitch: -0.25 * ss(f, 1350, 1370) } }); break; }
      if (f < WK.toOpen29.b) { H5(onWalk(WK.toOpen29, f), REST, { wk: WK.toOpen29, pins: true, op: { ...op, expr: "smile", swaps: [] } }); break; }
      { const look = ss(f, 1390, 1397), drop = ss(f, 1404, 1409);
        H5(H29, REST, { pins: true, op: { ...op, expr: f >= 1405 ? "sad" : "smile", swaps: [1405 / FPS], crouch: 0.1 * look, pitch: 0.45 * look + 0.15 * drop, headTilt: -5 * drop } }); }
      break; }
    // ---- section 1420-1899 (PLAN rows 30-40, r1): H5 everywhere (his arms do what the line says) ----
    case 130: { // row 30: alone on the 4th barrel in the bulb's pool, head down, a slow sad sway
      const sw = Math.sin((f - 1420) * 0.12);
      H5(SEAT4, LAP, { dir: [1, 0.45] /* fix end r1: turned ~65 deg so the lap + bent knees read (front-on he read as standing) */, fo: { seat: SEAT4_BOX }, op: { ...op, mode: "sit", chair: 1, expr: "sad", swaps: [], pitch: 0.35, headTilt: 3 * sw, tilt: 1.5 * sw } }); break; }
    case 131: { // row 31: twiddles his thumbs (1467-1479), chin on his fist + taps his foot (1479-1490), counts beans out of a tin onto the
      // next barrel (1490-1503); on "crazy" (1504) his hair springs up, his brows twitch, he grabs his head
      const a = (f - 1467) * 0.9, tw: Arms = { l: A([-0.28, 0.45], [-0.05 + 0.035 * Math.cos(a), 0.84 + 0.035 * Math.sin(a)], "fist"), r: A([0.28, 0.45], [0.05 + 0.035 * Math.cos(a + Math.PI), 0.84 + 0.035 * Math.sin(a + Math.PI)], "fist") };
      const chin: Arms = { l: LAP.l, r: poseTo(O, 1, [300 + 0.04 * Wd, RH.chin + 0.1 * RH.HH], "fist", 0.35) };
      const dab = 0.5 - 0.5 * Math.cos((f - 1490) * 0.8), count: Arms = { l: { ...poseTo(O, -1, [300 - 0.18 * Wd, RH.chin + 0.78 * RH.HH], "fist", 0.3), hold: "tin" }, r: mixArm(A([0.22, 0.42], [-0.02, 0.76], "point"), A([0.45, 0.42], [0.78, 0.88], "point"), dab) };
      let arms = f < 1479 ? tw : f < 1490 ? mixArms(tw, chin, ss(f, 1479, 1482)) : mixArms(chin, count, ss(f, 1490, 1493));
      const crazy = ss(f, 1504, 1507); if (f >= 1503) arms = mixArms(arms, HEAD_GRAB, crazy);
      const ex: Expr = f >= 1503 ? "dazed" : f >= 1490 ? "stern" : "annoyed";
      H5(SEAT4, arms, { dir: f >= 1490 && f < 1503 ? [1.0, 1] : [0.8, 1], fo: { seat: SEAT4_BOX }, op: { ...op, mode: "sit", chair: 1, expr: ex, swaps: [1490 / FPS, 1503 / FPS], tap: f >= 1479 && f < 1490 ? ((f - 1479) % 6) / 6 : undefined,
        headTilt: f >= 1479 && f < 1490 ? 9 : f >= 1504 ? 5 * Math.sin((f - 1504) * 2.1) : 0, pitch: f >= 1490 && f < 1503 ? 0.3 : 0.1, hairUp: crazy, browUp: f >= 1504 ? 0.8 * Math.sign(Math.sin((f - 1504) * 1.6)) : 0, tilt: f >= 1504 ? 3 * Math.sin((f - 1504) * 1.3) : 0 } }); break; }
    case 132: case 133: { // rows 32-33: jumps up (1514-1516), dashes to the room spot with his hammer (1516-1528), hammers the plank wall +
      // door up in a blur (1528-1542), steps to the door (1542-1547), points up at the sign on "gooning" (1547), in through the door (1549-1554)
      const hamUp: ArmPose = stand(A([0.5, 0.0], [0.55, -0.55], "fist"), 0.5);
      if (f < 1516) { const k = ss(f, 1513, 1516); H5(SEAT4, { l: mixArm(LAP.l!, A([-0.5, 0.0], [-0.65, -0.3], "open"), k), r: mixArm(LAP.r!, hamUp, k) }, { dir: [-0.6, 1], fo: { seat: SEAT4_BOX }, op: { ...op, mode: "sit", chair: 1 - k, seat: lerp(1.6, 1.4, k), expr: "grin", swaps: [] } }); break; }
      if (f < WK.dash32.b) { H5(onWalk(WK.dash32, f), { l: A([-0.4, 0.2], [-0.55, 0.45], "fist"), r: hamUp }, { wk: WK.dash32, op: { ...op, expr: "grin", swaps: [] } }); break; }
      if (f < WK.toDoor33.a) { const bang = Math.abs(Math.sin((f - 1528) * 1.4)); // the hammer pounds the planks at his left, faster than the eye
        H5(HAM, { l: A([-0.45, 0.15], [-0.85, 0.05], "palm"), r: stand(A([0.35, -0.1], [-0.25 - 0.35 * bang, -0.75 + 0.75 * bang], "fist"), 0.5) }, { dir: [-1, 0.35], op: { ...op, expr: "strain", swaps: [], tilt: -4 * bang, crouch: 0.08 } }); break; }
      if (f < WK.toDoor33.b) { H5(onWalk(WK.toDoor33, f), { l: REST.l, r: stand(REST.r!, 0.5) }, { wk: WK.toDoor33, op: { ...op, expr: "sly", swaps: [] } }); break; }
      if (f < WK.in33.a) { const pt = ss(f, 1546, 1548); H5(GR, { l: REST.l, r: mixArm(REST.r!, A([0.45, -0.25], [0.5, -1.0], "point"), pt) }, { dir: [0.35, 1], op: { ...op, expr: "grin", swaps: [], pitch: -0.45 * pt, headTilt: 6 * pt } }); break; }
      H5(f < WK.in33.b ? onWalk(WK.in33, f) : GR_IN, REST, { wk: f < WK.in33.b ? WK.in33 : undefined, op: { ...op, expr: "sly", swaps: [] } }); break; }
    case 139: case 140: { // rows 39-40: alone on the sofa in the 1944 study, eyes on the flickering lamp, slumping lower and lower (1851-1887)
      const slump = ss(f, 1851, 1887);
      H5(SOFA_FRONT, { l: A([-0.36, 0.45], [-0.3, 0.86], "palm"), r: A([0.36, 0.45], [0.3, 0.86], "palm") }, { dir: [-1, 0.5] /* fix end r1: turned ~63 deg so the seated pose reads */, fo: { seat: SOFA_SEAT1 }, op: { ...op, mode: "sit", chair: 1, expr: "sad", swaps: [], look: -0.8, tilt: -15 * slump, headTilt: 18 * slump, crouch: 0.4 * slump, pitch: 0.15 + 0.4 * slump } }); break; } // fix end r1: a deeper slump
    case 25: H(SEAT_FRONT, LAP, { op: { ...op, mode: "sit", chair: 1 }, fo: { seat: SEAT_BOX } }); break;
    case 26: { const tw = Math.sin((f - 1467) * 0.7); let arms: Arms = { l: A([-0.3, 0.45], [-0.06 + 0.03 * tw, 0.88], "fist"), r: A([0.3, 0.45], [0.06 + 0.03 * tw, 0.88], "fist") };
      const ex: Opt = { ...op, mode: "sit", chair: 1, tap: f < 1490 ? (f % 8) / 8 : undefined };
      if (f >= 1504) { arms = mixArms(arms, HEAD_GRAB, ss(f, 1504, 1507)); ex.hairUp = ss(f, 1504, 1508); ex.headTilt = 4 * Math.sin((f - 1504) * 2.1); }
      H(SEAT_FRONT, arms, { op: ex, fo: { seat: SEAT_BOX } }); break; }
    case 27: { // jumps up, hammers the room up in a blur, steps in, shuts the door
      if (f < 1520) { const k = ss(f, 1514, 1520); H(SEAT_FRONT, LAP, { op: { ...op, mode: "sit", chair: 1 - k, seat: lerp(1.6, 1.4, k) }, fo: { seat: SEAT_BOX } }); break; }
      if (f < WK.toRoom.b) { H(onWalk(WK.toRoom, f), { l: A([-0.4, 0.2], [-0.5, 0.5], "fist"), r: stand(A([0.5, 0.02], [0.5, -0.46 + 0.25 * Math.abs(Math.sin(f * 0.9))], "fist"), 0.5) }); break; }
      H(f < WK.inRoom.a ? GR : f < WK.inRoom.b ? onWalk(WK.inRoom, f) : GR_IN, REST, f >= WK.inRoom.a ? { dir: [0, -1] } : {}); break; }
    case 31: case 32: { const slump = ss(f, 1858, 1887); H(SOFA_FRONT, { l: A([-0.36, 0.45], [-0.3, 0.86], "palm"), r: A([0.36, 0.45], [0.3, 0.86], "palm") }, { op: { ...op, mode: "sit", chair: 1, tilt: -9 * slump, headTilt: 12 * slump, crouch: 0.4 * slump }, fo: { seat: SOFA_SEAT } }); break; }
    default: break;
  }
  return out;
};
const digArms = (f: number): Arms => { const ph = ((f - DIG_A) / 6) % 1, s = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return { r: shv(A([0.4, 0.3 + 0.1 * s], [0.38 + 0.08 * c, 0.62 + 0.22 * s], "fist"), 0.45 + 0.2 * s), l: A([-0.1, 0.36], [0.16 + 0.06 * c, 0.55 + 0.2 * s], "fist") }; };
const digCrouch = (f: number) => 0.2 + 0.15 * Math.max(0, Math.sin((((f - DIG_A) / 6) % 1) * 2 * Math.PI));

// ---------------- effects (fx cards: big enough to read at preview size) ----------------
const hsh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
type PenLike = { g: CanvasRenderingContext2D };
// fix r1: design units (the pool scales the canvas AND the transform: at Pool.res != 1 the clod drew as a quarter disc / block)
const dot = (col: string, r = 0.42) => (pen: PenLike) => { const g = pen.g, w = g.canvas.width / g.getTransform().a; g.clearRect(0, 0, w, w); g.fillStyle = col; g.beginPath(); g.arc(w / 2, w / 2, w * r, 0, 7); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = w * 0.06; g.stroke(); };
const blob = (rgb: string, a: number) => (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); const gr = g.createRadialGradient(w / 2, w / 2, w * 0.05, w / 2, w / 2, w / 2); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, w, w); };
const streak = (pen: PenLike) => { const g = pen.g, w = g.canvas.width, h = g.canvas.height; g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.6, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.36, h * 0.5, 0, 0, 7); g.fill(); };
const paper = (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.fillStyle = "#f4efe2"; g.fillRect(w * 0.15, w * 0.25, w * 0.7, w * 0.5); g.strokeStyle = "#241726"; g.lineWidth = w * 0.04; g.strokeRect(w * 0.15, w * 0.25, w * 0.7, w * 0.5); };
const paperY = (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.fillStyle = "#ffd84a"; g.fillRect(w * 0.15, w * 0.22, w * 0.7, w * 0.56); g.strokeStyle = "#241726"; g.lineWidth = w * 0.06; g.strokeRect(w * 0.15, w * 0.22, w * 0.7, w * 0.56); g.lineWidth = w * 0.03; for (let y = 0.35; y < 0.7; y += 0.1) { g.beginPath(); g.moveTo(w * 0.25, w * y); g.lineTo(w * 0.75, w * y); g.stroke(); } };
const cloth = (col: string) => (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.fillStyle = col; g.beginPath(); g.moveTo(w * 0.1, w * 0.2); g.quadraticCurveTo(w * 0.5, w * 0.05, w * 0.9, w * 0.25); g.lineTo(w * 0.8, w * 0.85); g.quadraticCurveTo(w * 0.5, w * 0.7, w * 0.2, w * 0.9); g.closePath(); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = w * 0.04; g.stroke(); };
const hat = (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.fillStyle = "#3a3236"; g.beginPath(); g.ellipse(w / 2, w * 0.62, w * 0.42, w * 0.1, 0, 0, 7); g.fill(); g.fillRect(w * 0.28, w * 0.3, w * 0.44, w * 0.32); g.strokeStyle = "#241726"; g.lineWidth = w * 0.04; g.stroke(); };
const chunk = (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.fillStyle = "#8a8680"; g.beginPath(); g.moveTo(w * 0.2, w * 0.3); g.lineTo(w * 0.7, w * 0.15); g.lineTo(w * 0.85, w * 0.6); g.lineTo(w * 0.4, w * 0.85); g.closePath(); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = w * 0.06; g.stroke(); };
const shovel = (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.strokeStyle = "#241726"; g.lineWidth = w * 0.1; g.beginPath(); g.moveTo(w * 0.15, w * 0.15); g.lineTo(w * 0.6, w * 0.6); g.stroke(); g.strokeStyle = "#8a6a44"; g.lineWidth = w * 0.06; g.stroke(); g.fillStyle = "#9aa0a6"; g.beginPath(); g.moveTo(w * 0.52, w * 0.68); g.lineTo(w * 0.68, w * 0.52); g.lineTo(w * 0.92, w * 0.82); g.lineTo(w * 0.8, w * 0.94); g.closePath(); g.fill(); g.lineWidth = w * 0.04; g.strokeStyle = "#241726"; g.stroke(); };
const ring = (col: string) => (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.strokeStyle = col; g.lineWidth = w * 0.13; g.beginPath(); g.ellipse(w / 2, w / 2, w * 0.4, w * 0.4, 0, 0, 7); g.stroke(); };
const spark = (pen: PenLike) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); g.fillStyle = "rgba(255,230,140,1)"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, r = k % 2 ? w * 0.1 : w * 0.48; g.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } g.fill(); };

const fxAt = (out: Stage, f: number, id: number, cam: CamInfo) => {
  const fx = (key: string, draw: (p: PenLike) => void, x: number, y: number, z: number, w: number, h = w, soft = true, rot = 0, cw = 64, ch = 64) =>
    out.fx.push({ key, cw, ch, draw: draw as never, x, y, z, w, h, soft, rot });
  // 1: the toy bomb's little blast on the miniature: dust + smoke into their faces
  // hook A: the little cloud's smoke puffs up into their faces once the lens sees them (80-104), soot settles on "Japan" (82)
  if (id === 1 && f >= 78 && f < 105) for (let i = 0; i < 6; i++) { const who = [GEN_A_AT, HIT_WR, GEN_B_AT][i % 3], u = Math.min(0.99, Math.max(0, (f - 78 - 4 * Math.floor(i / 3)) / 22));
    puff(out, who[0] + 0.12 * (i % 2 ? 1 : -1), 1.0 + 0.12 * u, who[2] + 0.4, u, 0.36); } // r4: at chest height, under their faces
  // 2: the build in a dust cloud (dig 122-135, slab 140, hatch 148)
  // r3: the cloud boils over the pit by the hatch, BEHIND him (from the doorway-side lens), so he stays readable digging in front of
  // it; clods arc from his shovel back over the pit onto the heap
  // r6 (row 4): the cartoon build in a dust cloud BESIDE him over the hatch spot (122-146): shovels + dirt clods fly out of it
  if (id === 2 && f >= 122 && f < 146) { const fade = ss(f, 122, 126) * (1 - ss(f, 137, 146)); for (let i = 0; i < 9; i++) puff(out, HATCH.x - 0.55 + 0.14 * i, 0.2 + 0.3 * (i % 3), HATCH.z + 0.15 * ((i % 2) - 0.5), Math.min(0.99, ((f - 122 + i * 2) % 14) / 14), 1.15 * fade + 0.01);
    if (f < 138) for (let i = 0; i < 7; i++) { const g = ((f - 122 + i * 2.1) % 10) / 10, a = (i / 7) * Math.PI * 2 + hsh(i + Math.floor((f - 122) / 10));
      fx(i % 3 === 0 ? "bkShovelFx" : "bkDirt", i % 3 === 0 ? shovel : dot("#7a5a40"), HATCH.x + Math.cos(a) * 0.9 * g, 0.6 + 2.4 * g - 2.0 * g * g, HATCH.z + 0.3 + 0.2 * Math.sin(a) * g, i % 3 === 0 ? 0.55 : 0.13, i % 3 === 0 ? 0.55 : 0.13, false, g * 9 + i); } }
  // r7 (row 7): rivet sparks where SCI_B's gun meets the nose casing
  if ((id === 3 || id === 4) && f < 222) for (let i = 0; i < 7; i++) { const g = (f * 0.23 + i / 7) % 1, a = i * 0.9; fx("sparkRivet2", spark, lab(1.42 + 0.35 * g * Math.cos(a), -4.0)[0], LB[1] + 1.55 + 0.35 * g * Math.sin(a) + 0.1 * g, lab(0, -3.95)[2], 0.15 * (1 - 0.6 * g)); }
  // 3: rivet sparks
  if ((id === 3 || id === 4) && f < 223) for (let i = 0; i < 6; i++) { const g = ((f * 0.2 + i / 6) % 1); fx("sparkRivet", spark, lab(0.62 + 0.3 * g * (hsh(i) - 0.5) * 4, -4.6)[0], LB[1] + 1.8 + 0.45 * g, lab(0, -4.6)[2], 0.12); } // r3: on the casing's top, under SCI_B's gun
  // 7: dust as he raps the ceiling
  if (id === 7) for (const s of [443, 449]) { const u = (f - s) / 12; if (u >= 0 && u < 1) puff(out, VB_STAND[0] + 0.3, VB.y1 - 0.2, VB_STAND[2], u, 0.5); }
  // 8 -> 9: the hit and the blast: dirt + dust, slab chunks raining down, his smoking hair on the rim
  if (id === -8 && f >= HIT_F) for (let i = 0; i < 12; i++) puff(out, TARGET8[0] - 2.4 + 0.44 * i, 0.4 + 0.7 * (i % 3), TARGET8[2] + 0.4 * ((i % 2) - 0.5), Math.min(0.99, (f - HIT_F) / 14 + (i % 4) * 0.04), 3);
  // r3: lawn + earth clods thrown out of the hit in every direction
  if (id === -8 && f >= HIT_F) for (let i = 0; i < 14; i++) { const g = (f - HIT_F) / 16, a = (i / 14) * Math.PI * 2 + hsh(i), sp2 = 3 + 3 * hsh(i + 5);
    if (g < 1) fx("bkChunkFx", i % 2 ? chunk : dot("#5a4a30"), TARGET8[0] + Math.cos(a) * sp2 * g, 0.3 + (7 + 4 * hsh(i + 9)) * g - 8 * g * g, TARGET8[2] + Math.sin(a) * sp2 * g, 0.35 + 0.25 * hsh(i + 2), 0.35 + 0.25 * hsh(i + 2), false, g * 6 + i); }
  if (id === 9) { if (f < 556) for (let i = 0; i < 14; i++) puff(out, -4 + 0.6 * i, -3 + 0.8 * (i % 4), -1.0, Math.min(0.99, (f - 523) / 32 + (i % 5) * 0.03), 4.5);
    for (let i = 0; i < 12; i++) { const t0 = 530 + i * 2, g = (f - t0) / 30; if (g >= 0 && g < 1) fx("bkChunkFx", chunk, -3.5 + 7 * hsh(i), 6 - 14 * g * g, -0.6, 0.7 + 0.3 * hsh(i + 3), 0.7 + 0.3 * hsh(i + 3), false, g * 7 + i); }
    if (f >= 562) for (let i = 0; i < 3; i++) { const g = ((f - 562) * 0.05 + i / 3) % 1; fx("bkSmoke", blob("70,66,72", 0.7), 3.6 + 0.1 * Math.sin(i + f * 0.2), 1.75 + 0.8 * g, -0.75, 0.4 + 0.5 * g); } }
  // r1: the dust rises over the crater + the rim (570-580: the cut back to the whole bunker hides under it), settles 580-596
  if ((id === 9 && f >= 568) || (id === 10 && f < 598)) for (let i = 0; i < 16; i++) { const u = id === 9 ? Math.min(0.5, (f - 568) / 24 + (i % 4) * 0.03) : 0.5 + 0.49 * ss(f, 580 + (i % 4), 597);
    puff(out, -5 + 10.6 * hsh(i + 70), -8.5 + 9.5 * hsh(i + 90), 0.6 + 0.3 * hsh(i), u, 5 + 3 * hsh(i + 40)); }
  // 10-11: dirt flying on every stroke (at the low lens in 10); the last burst opens the bare chamber
  if ((id === 10 && f >= DIG_A) || (id === 11 && f <= 690)) { const p = id === 10 ? [DIG0[0], digY(f), DIG0[2]] : digPos(f), sc = id === 11 ? 3.5 : 1.2;
    for (let i = 0; i < 7; i++) { const g = ((f - DIG_A + i * 1.7) % 10) / 10, sx = (hsh(i + Math.floor((f - DIG_A) / 10) * 7) - 0.5) * 1.4;
      const dx = p[0] + 0.3 + sx * g, dy = p[1] + 0.5 + (id === 10 ? 1.6 : 2.2) * g * sc - 2 * g * g, dz = p[2] + 0.15 + (id === 10 ? 2.6 * g : 0);
      if (Math.hypot(dx - cam.pos.x, dy - cam.pos.y, dz - cam.pos.z) < 1.2) continue; // fix r1: never a clod in the lens
      { const w = id === 10 ? 0.07 + 0.04 * hsh(i) : (0.14 + 0.08 * hsh(i)) * sc; fx("bkDirt", dot("#7a5a40"), dx, dy, dz, w, w, false); } } } // fix r1: hard-edged clods (the soft cards broke into pixel blocks round his head, f617-631) // r3 (row 15): clods fly at the low lens
  if (id === 11 && f >= 690) for (let i = 0; i < 12; i++) puff(out, -0.5 - i * 0.8, SHAFT.bot + 0.3 * (i % 3), -1.0 - (i % 3) * 0.5, Math.min(0.99, (f - 690) / 16 + (i % 4) * 0.05), 3.0);
  // row 18 (section 701-1001): curtains, papers + a hat whoosh out of the cellar windows with the air ribbons, up the street into the fire
  // fix air r1: a red curtain flapping out of every cellar window, papers + a hat riding each ribbon up into the fire (ribAt)
  if (id === 118) RIB18.forEach((x, k) => { const grow = ss(f, 775 + 1.1 * k, 785 + 1.1 * k); if (grow < 0.05) return;
    // r3: one big red curtain flapping out beside the nearest window (lens side, clear of its ribbon)
    if (k === 0) fx("bkCurtain", cloth("#d0283a"), x + 1.5, 1.0 + 0.12 * Math.sin(f * 1.3), WZ18 - 1.1, 1.8 * grow, 1.5 * grow, false, 0.5 + 0.4 * Math.sin(f * 0.9));
    // r3: yellow sheets of paper flying up beside the ribbons (off-white on white did not read)
    if (k < 4) { const u = ((f - 776) * 0.02 + hsh(50 + k)) % 1 * 0.6; if (u > grow * 0.6 || u < 0.05) return; const p = ribAt(k, u);
      fx(k === 1 ? "bkHat" : "bkPaperY", k === 1 ? hat : paperY, p[0] + 1.2, p[1] + 1.2, p[2] - 1.3, 1.6, 1.6, false, u * 9 + k); } });
  // row 19: speed streaks rushing up past the lens down the hatch shaft (818-828)
  if (id === 119 && f >= 819 && f < 828) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, y = cam.pos.y - 0.6 - ((i * 0.37 + (f - 819) * 0.9) % 3.0);
    fx("bkDiveStreak", streak, HATCH.x + 0.3 * Math.cos(a), y, -0.6 + 0.3 * Math.sin(a), 0.05, 0.9, true, 0, 32, 128); }
  // row 20: the dead candle's smoke curl (840-875), puffs of his gasping breath (825-847)
  if (id === 120 && f >= 838 && f < 876) for (let i = 0; i < 3; i++) { const g = ((f - 838) * 0.03 + i / 3) % 1; fx("bkCandleSmoke", blob("150,146,150", 0.8), CANDLE[0] + 0.05 * Math.sin(g * 9 + i), CANDLE[1] + 0.45 + 0.9 * g, CANDLE[2], 0.08 + 0.2 * g); }
  // row 21: glowing green flakes snowing onto the lid + the pot (910-937, small, round the macro), then over the whole garden
  // fix fallout r1: fat flakes (0.1 m, phone-readable) round the lid + pot in front of the south-looking macro, then the whole south garden
  if (id === 121) { const macro = f < 945; for (let i = 0; i < (macro ? 60 : 200); i++) { const g = ((f - 900) * (macro ? 0.022 : 0.012) * (0.7 + 0.6 * hsh(i + 7)) + hsh(i)) % 1;
      const x = macro ? -2.2 + 1.9 * hsh(i + 1) : -24 + 48 * hsh(i + 1), z = macro ? -1.2 + 1.7 * hsh(i + 2) : -10 + 34 * hsh(i + 2), y = lerp(macro ? 1.5 : 16, macro ? 0.62 : 0.1, g);
      fx("sparkFallout", blob("150,255,120", 1), x + 0.1 * Math.sin(f * 0.05 + i), y, z, (macro ? 0.1 : 0.7) * (0.7 + 0.6 * hsh(i + 3))); } }
  // 13: cellar windows + grates along the street: curtains, papers, dust and a hat whoosh out and up the street into the firestorm
  if (id === 13) for (let w = 0; w < 6; w++) { const wx = -8 - w * 7.5, wz = STREET_Z + 8.4;
    for (let i = 0; i < 8; i++) { const g = ((f - 761) * 0.035 + hsh(i + w * 13)) % 1, x = wx - 14 * g * g, y = 0.3 + 6 * g * g + 0.6 * g, z = wz - 2.5 * g;
      fx("bkAirStreak", streak, x + 0.4, y, z, 1.0 + 0.6 * g, 4.8, true, -1.2 + 0.4 * g, 32, 128); if (i % 2 === 0) puff(out, x, y, z, g, 2.4); }
    for (let i = 0; i < 5; i++) { const g = ((f - 761) * 0.03 + hsh(i + 50 + w)) % 1; fx(i === 0 ? "bkCurtain" : "bkPaper", i === 0 ? cloth("#c8323a") : paper, wx - 10 * g, 0.5 + 5 * g, wz - 2 * g, 0.9, 0.9, false, g * 8 + i); }
    if (w === 1) { const g = Math.min(1.2, (f - 770) / 30); if (g > 0) fx("bkHat", hat, wx - 12 * g, 0.6 + 7 * g, wz - 2 * g, 0.6, 0.6, false, g * 6); } }
  // 15: the air arrows inside curl back off the shut door (887-905)
  if (id === 15 && f >= 880) for (let i = 0; i < 4; i++) { const g = Math.min(1, ((f - 880) / 22 + i * 0.12) % 1.2), a = Math.PI * g; fx("bkAirCurl", streak, 0.2 - 0.9 * Math.sin(a) - 0.3 * i, Y + 1.0 + 0.3 * i, -1.0 - 0.5 * (1 - Math.cos(a)), 0.3, 1.2, true, Math.PI / 2 + a); }
  // 16: glowing green flakes drifting down over the garden, settling on everything (the coat itself is set.ts)
  if (id === 16 || id === 17) for (let i = 0; i < (id === 16 ? 320 : 160); i++) { const g = ((f - 910) * (0.01 + 0.006 * hsh(i + 7)) + hsh(i)) % 1, x = (id === 16 ? -3.6 : -20) + (id === 16 ? 5 : 40) * hsh(i + 1), z = (id === 16 ? -2.3 : -20) + (id === 16 ? 6 : 30) * hsh(i + 2);
    fx("sparkFallout", blob("150,255,120", 1), x + 0.3 * Math.sin(f * 0.05 + i), lerp(id === 16 ? 2.4 : 18, 0.05, g), z, (id === 16 ? 0.08 : 0.45) * (0.7 + 0.6 * hsh(i + 3))); }
  // 18: tears of effort
  if (id === 18 && f >= 1020 && f < 1040) for (const s of [-1, 1]) { const g = ((f - 1020) * 0.08) % 1; fx("bkTear", dot("#bfe6ff", 0.3), -0.3 + s * 0.12, Y + 1.55 - 0.2 * g, -1.2, 0.05); }
  // 20: clean air puffs over him
  if (id === 20 && f >= 1128) puff(out, FILTER[0] + 0.6, CH.y0 + 1.4, -2.3, ((f - 1128) % 20) / 20, 0.9);
  // 21: sweat; the generator's cough on the cord
  if (id === 21 && f >= 1162 && f < 1188) for (let i = 0; i < 3; i++) { const g = ((f - 1162) * 0.08 + i / 3) % 1; fx("bkSweat", dot("#bfe6ff", 0.3), P[0] + (i - 1) * 0.18, Y + 1.65 - 0.4 * g, P[2] + 0.25, 0.08); }
  if (id === 21 && f >= 1214) puff(out, GEN_G[0] + 0.4, Y + 1.2, GEN_G[2] + 0.3, (f - 1214) / 6, 0.9);
  // 22: black smoke puffs out of the stub on "outside" (big)
  if (id === 22) { const top = EXHAUST_PTS[EXHAUST_PTS.length - 1]; if (f >= 1250) for (let i = 0; i < 7; i++) { const g = ((f - 1250) * 0.035 + i / 7) % 1; fx("bkSmokeBlack", blob("34,30,34", 0.95), top[0] + 0.5 + 2.5 * g, top[1] + 0.4 + 5 * g, top[2], 1.2 + 3.4 * g); }
    puff(out, GEN_G[0] + 0.3, Y + 1.2, GEN_G[2] + 0.3, ((f - 1219) % 15) / 15, 1.0); }
  // 27: the blur of hammering at the left end
  if (id === 27 && f >= 1520 && f < 1545) for (let i = 0; i < 9; i++) { const u = Math.min(0.99, ((f - 1520) / 25) * 0.7 + (i % 4) * 0.08); puff(out, GROOM.x0 + 0.3 * i, Y + 0.2 + 0.5 * (i % 4), GROOM.zf + 0.3, u, 1.6 + 0.2 * (i % 3)); }
  // 28: the bomb's glint falling high above before the burst
  if (id === 28 && f < BURST_F) { const b = bombLow(f); fx("glintBomb", spark, b[0], b[1], b[2], 14, 14, true, f * 0.03); }
  // 29: the shock wave ripples over the lawn (a dust ring); 30: dust trickles from the ceiling
  if (id === 29 && f < 1650) for (let i = 0; i < 16; i++) { const x = -9 + 18 * (i / 15), u = Math.min(0.99, Math.max(0, (f - 1618 - Math.abs(x) * 0.6) / 22)); if (u > 0) puff(out, x, 0, -1.5 + (i % 3) * 3, u, 3); }
  if (id === 30 && f < 1760) for (let i = 0; i < 10; i++) { const g = ((f - 1669) * 0.03 + hsh(i + 30)) % 1; fx("bkGrain", dot("#a08a6a", 0.35), -1.2 + 1.8 * hsh(i + 31), CH.y1 - 0.1 - 2.8 * g, -1.5 - 1.2 * hsh(i + 32), 0.05); }
  // ---- section 1420-1899 (rows 30-40) ----
  // 30: the bulb's pool of light on the floor round his barrel
  if (id === 130) out.fx.push({ key: "glowPool30", cw: 128, ch: 128, draw: glowDraw as never, x: SEAT4[0] + 0.3, y: Y + 0.03, z: -2.2, w: 3.0, h: 3.0, flat: true, soft: true } as never);
  // 31: the beans he counts out, one by one onto the next barrel's lid (1492-1503)
  if (id === 131 && f >= 1492) { const n = Math.min(7, 1 + Math.floor((f - 1492) / 1.6)); for (let i = 0; i < n; i++) fx("bkBeanFx", dot("#d8783a", 0.4), DRUM4[0] + 0.2 + 0.045 * i, Y + 0.6, DRUM4[2] + 0.12, 0.08); }
  // 32: the blur of hammering: dust boiling round the rising wall behind him, wood chips + hammer stars at his blows (1528-1542)
  if (id === 132 && f >= 1527 && f < 1546) { const fade = ss(f, 1527, 1529) * (1 - ss(f, 1540, 1546));
    for (let i = 0; i < 7; i++) puff(out, GROOM.x0 + 0.15 + 0.32 * i, Y + 0.15 + 0.55 * (i % 3), GROOM.zf + 0.05, Math.min(0.99, ((f - 1527 + 2.3 * i) % 9) / 9), (0.9 + 0.15 * (i % 2)) * fade + 0.01);
    for (let i = 0; i < 6; i++) { const g = ((f - 1528 + i * 1.5) % 9) / 9, a = i * 1.1; if (f < 1542) fx(i % 2 ? "bkChipFx" : "sparkHammer", i % 2 ? dot("#c89a5a", 0.35) : spark, HAM[0] - 0.45 + 0.5 * Math.cos(a) * g, Y + 1.0 + 1.1 * g - 1.4 * g * g, HAM[2] - 0.2, i % 2 ? 0.07 : 0.22 * (1 - g)); } }
  // 33: the sign slaps on in a puff of dust (1547)
  if (id === 133 && f >= 1547 && f < 1556) for (let i = 0; i < 3; i++) puff(out, GROOM.door - 0.8 + 0.8 * i, Y + 2.33, GROOM.zf + 0.15, (f - 1547) / 9, 0.6);
  // 34: the bomb's glint high above before the burst; 34-36: smoke curling out of the exhaust stub
  if (id === 134 && f < BURST_F) { const b = bombLow(f); fx("glintBomb", spark, b[0], b[1], b[2], 14, 14, true, f * 0.03); }
  if (id >= 134 && id <= 136) for (let i = 0; i < 3; i++) puff(out, STUB_TOP[0] + 0.05 * i, STUB_TOP[1], STUB_TOP[2], ((f - 1555 + 6 * i) % 18) / 18, 0.5);
  // 35: the shock wave sweeps over the lawn at the lens (1618-1640): a low wall of dust racing in, the grass flattened behind it
  if (id === 135 && f >= 1617 && f < 1637) { const zf = lerp(34, -6, ss(f, 1617, 1633)); for (let i = 0; i < 18; i++) { const x = -14 + 28 * (i / 17), u = Math.min(0.95, Math.max(0.05, (f - 1617) / 20)); puff(out, x, 0.05, zf + 1.5 * Math.sin(i * 1.7), u, 3.2); } }
  // 37: dust trickling from the ceiling round the tins (1669-1730)
  if (id === 137) for (let i = 0; i < 12; i++) { const g = ((f - 1665) * 0.03 + hsh(i + 30)) % 1; fx("bkGrain", dot("#a08a6a", 0.35), TOWER2[0] - 0.7 + 1.4 * hsh(i + 31), CH.y1 - 0.1 - 2.6 * g, TOWER2[2] - 0.5 + 1.0 * hsh(i + 32), 0.03); }
  // ---- section 1002-1419 (rows 22-29) ----
  // 22: the burst of breath on "long" (1040); 23: speed streaks rushing down past the lens up the hatch column (1059-1071)
  if (id === 122 && f >= 1039 && f < 1052) puff(out, H22[0] - 0.35, Y + 1.45, H22[2] - 0.05, (f - 1039) / 13, 0.5);
  if (id === 123 && f >= 1059 && f < 1071) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, y = cam.pos.y + 0.6 + ((i * 0.37 - (f - 1059) * 0.9) % 3.0 + 3.0) % 3.0;
    fx("bkRiseStreak", streak, HATCH.x + 0.3 * Math.cos(a), y, HATCH.z + 0.3 * Math.sin(a), 0.05, 0.9, true, Math.PI, 32, 128); }
  // 24: glowing green fallout specks riding down the intake with the air arrows (1088-1126); clean air puffing out of the filter over him
  if ((id === 123 || id === 124) && f >= 1088 && f < 1127) { const u = u24(f); for (let i = 0; i < 14; i++) { const q = polyAt(INTAKE_PTS)(u - 0.012 * (i % 7) - 0.004), s = i < 7 ? 1 : -1;
    const w = ss(f, 1094, 1106) * (1 - ss(f, 1114, 1124)); // fix pipes r1: in the dive they glow inside the glass pipe, near the lens
    fx("sparkFallout", blob("150,255,120", 1), q[0] + s * lerp(0.22 + 0.12 * hsh(i), 0.03, w), q[1] + 0.3 * (hsh(i + 3) - 0.5), lerp(0.6, q[2] + 0.04, w), (0.45 + 0.15 * hsh(i + 5)) * lerp(1, 0.25, w)); } }
  if (id === 124 && f >= 1128) for (let i = 0; i < 2; i++) puff(out, FILTER[0] + 0.55 + 0.3 * i, CH.y0 + 1.45, -2.45, ((f - 1128 + 9 * i) % 18) / 18, 0.75);
  // 25: sweat flying as he slows + flops
  if (id === 125 && f >= 1156 && f < 1186) for (let i = 0; i < 3; i++) { const g = ((f - 1156) * 0.08 + i / 3) % 1; fx("sparkSweat", dot("#bfe6ff", 0.3), PUMP25[0] + 0.1 + (i - 1) * 0.16, Y + 1.6 - 0.45 * g, PUMP25[2] + 0.3, 0.08); }
  // 26: dust bursting out round the generator's foot as it thumps down (1212), the chug's exhaust puffs (1220+)
  if (id === 126 && f >= 1201 && f < 1215) for (let i = 0; i < 3; i++) puff(out, GEN_L[0] - 0.55 + 0.6 * i, Y + 0.05 + 0.12 * (i % 2), GEN_L[2] + 0.5 - 0.15 * (i % 2), (f - 1201 + 2 * i) / 16, 1.1);
  if ((id === 126 && f >= 1220) || id === 127) for (let i = 0; i < 2; i++) puff(out, GEN_L[0] + 0.3, Y + 1.25, GEN_L[2] - 0.2, ((f - 1220 + 8 * i) % 16) / 16, 0.55);
  // 27: the smoke puff riding up the outlined pipe (1232-1257), black smoke rings out of the stub on "outside" (1258)
  // 27: the smoke + rings are 3D stand-ins (set.ts smoke27 / rings27)
  void BARREL_ROW;
};
const HIT_F = 508;
const STUB_TOP: V3 = [EXHAUST_PTS[EXHAUST_PTS.length - 1][0] + 0.32, 0.8, EXHAUST_PTS[EXHAUST_PTS.length - 1][2]]; // the bent stub's mouth
const TOY_HIT = toyBomb(TOYBOMB_F1);

/** every arm pose eased over the last 4 frames (a 5-tap average of the designed poses): hands hand over between poses, never snap */
const smoothArms = (id: number, f: number, a0: number, h: Who): Arms | undefined => {
  const arms = h.op.arms; if (!arms) return arms; const acc: Record<string, { e: [number, number]; h: [number, number]; n: number }> = {};
  for (let k = 0; k < 5; k++) { const g = Math.max(a0, f - k), w = k === 0 ? h : castAt(id, g).find((x) => x.key === h.key); const A2 = w?.op.arms; if (!A2) continue;
    for (const sd of ["l", "r"] as const) { const p = A2[sd]; if (!p || p.abs) continue; const q = (acc[sd] ??= { e: [0, 0], h: [0, 0], n: 0 }); q.e[0] += p.e[0]; q.e[1] += p.e[1]; q.h[0] += p.h[0]; q.h[1] += p.h[1]; q.n++; } }
  const out: Arms = { ...arms }; for (const sd of ["l", "r"] as const) { const p = arms[sd], q = acc[sd]; if (p && q && q.n > 0 && !p.abs) out[sd] = { ...p, e: [q.e[0] / q.n, q.e[1] / q.n], h: [q.h[0] / q.n, q.h[1] / q.n] }; }
  return out;
};
const TALL_IDS = [9, 11, 22, 25, 31];
const haloDraw = (pen: { g: CanvasRenderingContext2D }) => { const g = pen.g, w = g.canvas.width; g.clearRect(0, 0, w, w); const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,240,190,0.85)"); gr.addColorStop(0.5, "rgba(255,220,150,0.35)"); gr.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); };
/** the cast + effects for take id at frame f */
// ---- fix barrels-beans r1: rows 28-29 hands pinned to the 3D things they hold (bell's pin: a world point -> his card plane) ----
const cardPt = (cam: CamInfo, at: V3, w: V3): P2 => { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, nx = R.z / rl, nz = -R.x / rl, c = cam.pos;
  const k = ((at[0] - c.x) * nx + (at[2] - c.z) * nz) / (((w[0] - c.x) * nx + (w[2] - c.z) * nz) || 1e-6);
  return toCard(cam, at, [c.x + (w[0] - c.x) * k, c.y + (w[1] - c.y) * k, c.z + (w[2] - c.z) * k]); };
const absA = (h: P2, hold: ArmPose["hold"]): ArmPose => ({ e: [0, 0], h, hold, abs: true, front: true, len: 1.3, natural: true } as ArmPose);
const mix2 = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const pins29 = (f: number, cam: CamInfo, p: V3): Arms => {
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl, sw = 0.05 * RH.HH * Math.sin(f * 0.9);
  const rest = (s: -1 | 1): P2 => { const q = RH.rest(s); return [q[0], q[1] + s * sw]; };
  const P = (w: V3) => cardPt(cam, p, w);
  let L = rest(-1), Rr = rest(1), hl: ArmPose["hold"] = "fist", hr: ArmPose["hold"] = "fist";
  if (f < 1323) { // both hands on drum 3's near end, top-back
    const x = d3X(f), k = ss(f, 1296, 1300) * (1 - ss(f, 1321, 1325));
    L = mix2(L, P([x + 0.2, Y + 0.5, D3_Z + 0.22]), k); Rr = mix2(Rr, P([x + 0.2, Y + 0.5, D3_Z + 0.42]), k); hl = hr = "palm"; }
  else if (f < 1336) { const w = ss(f, 1323, 1325) * (1 - ss(f, 1329, 1332)), s = Math.sin((f - 1324) * 1.1); // the brow wipe
    Rr = mix2(Rr, [300 + (0.05 + 0.3 * s) * Wd, RH.chin - 0.78 * RH.HH], w); hr = "palm"; if (w > 0.5) return { l: absA(L, hl), r: { ...absA(Rr, hr), over: true } as ArmPose }; }
  else if (f < 1374) { // crates 4-6: hands to the crate's left + right silhouette edges, mid-height
    const j = Math.min(2, Math.max(0, Math.floor((f - C29_T[0]) / 9))), c = crate29(4 + j, f), e = 0.5;
    const on = ss(f, C29_T[0] - 2, C29_T[0] + 1) * (1 - ss(f, 1370, 1374));
    let cl = P([c[0] - e * rx, c[1] + 0.15, c[2] - e * rz]), cr = P([c[0] + e * rx, c[1] + 0.15, c[2] + e * rz]);
    const g = f - C29_T[j]; if (j > 0 && g < 2) { const pc = crate29(3 + j, f), k = ss(g, 0, 2); // from the last crate's top slot over to the next one
      cl = mix2(P([pc[0] - e * rx, pc[1] + 0.15, pc[2] - e * rz]), cl, k); cr = mix2(P([pc[0] + e * rx, pc[1] + 0.15, pc[2] + e * rz]), cr, k); }
    L = mix2(L, cl, on); Rr = mix2(Rr, cr, on); hl = hr = "grab"; }
  else if (f >= 1388) { // the lid (left hand) + the tin (right hand)
    const kl = ss(f, 1386, 1389) * (1 - ss(f, 1396, 1400)), kr = ss(f, 1389, 1392) * (1 - ss(f, 1399, 1403));
    L = mix2(L, P(lidEdge29(f)), kl); Rr = mix2(Rr, P(at29([0.03, tinY29(f) + 0.05 * TIN29, 0.02 + 0.04 * TIN29])), kr); hl = "grab"; hr = "grab"; }
  return { l: absA(L, hl), r: absA(Rr, hr) };
};
export const stage = (id0: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = shotOf(id0), t = f / FPS, id = oldId(id0);
  beginStage(s.light, t, id0, cam);
  for (const h of castAt(id, f)) {
    let { p, op } = h; op = { ...op, arms: smoothArms(id, f, s.a, h) };
    // the tall cutaways: Hitler drawn 1.5x and lit by a warm halo so he reads at the master's scale
    if (h.key === "hitler" && (TALL_IDS.includes(id) || id === 130)) { op.scale = id === 9 || id === 11 ? 2.0 : id === 130 ? 1.25 : 1.5; out.fx.push({ key: "glowBackHit", cw: 128, ch: 128, draw: haloDraw as never, x: p[0], y: p[1] + 0.85 * op.scale, z: p[2] - 0.4, w: 3.6 * op.scale, h: 3.6 * op.scale, soft: true }); } // r1: the cutaways keep him >= ~1/5 of the frame
    const w = h.wk ?? (h.key === "hitler" && [10, 14, 21, 27].includes(id) ? walkAt(f) : undefined); let dir: P2 = h.dir ?? [cam.pos.x - p[0], cam.pos.z - p[2]];
    if (w && f < w.b && !h.air && op.mode !== "sit" && op.mode !== "fall") {
      const g = gait((ff) => w.m(ff), w.a, f, w.run ? "run" : "march", w.run ? 3.5 : 1.3);
      if (g.mode !== "stand") { op = { ...op, ...g }; if (!h.faceCam) { const wd = w.dir(w.m(f)), k = Math.min(ss(f, w.a, w.a + 6), 1 - ss(f, w.b - 6, w.b)), L = Math.hypot(dir[0], dir[1]) || 1; dir = [lerp(dir[0] / L, wd[0], k), lerp(dir[1] / L, wd[1], k)]; } }
    }
    if (!h.air) { const r = fit(cam, p[0], p[1], p[2], op, solidsAt(id, f), { o: h.o, seat: h.fo?.seat }); p = [r.x, r.y, r.z]; op = r.op; }
    // r6b (row 4): down the 0.8 m shaft the card is drawn by the engine's homothety about the lens, just under the rim (same picture,
    // nothing between it and the lens), eased in once he is below the rim
    if (op.pull === -1) { const D = Math.hypot(cam.pos.x - p[0], cam.pos.y - p[1], cam.pos.z - p[2]), dR = Math.hypot(cam.pos.x - HATCH.x, cam.pos.y - 0.5, cam.pos.z - HATCH.z); // fix runhide r1: drawn at the rim's depth from 145 (he was lost in the hole 149-155); the collar's front wall still covers his lower half
      op = { ...op, pull: Math.max(0, D - lerp(dR, Math.min(1.0, dR), ss(f, 156, 160))) * ss(f, 143, 147) }; }
    if (h.pins) op = { ...op, arms: pins29(f, cam, p) };
    put(out, cam, t, h.o, h.key, h.i, p[0], p[1], p[2], op, dir);
  }
  fxAt(out, f, id, cam);
  return out;
};
/** planned off-ground time (bugcheck FLOAT): shot 2's dive into the hatch + the peek from inside it, shot 6's ladder climb, shot 9's flight out of the crater */
export const airOf = (id0: number, f: number, _who: string) => { const id = oldId(id0); return (id === 2 && f >= 138) || (id === 6 && f >= CLIMB_A - 4 && f <= CLIMB_B) || (id === 9 && f >= 525 && f <= 563); };
void VB_MIDDLE; void HANDLE_4; void LB; void lab; void SCI_A_4; void SCI_B_4; void TARGET8;
