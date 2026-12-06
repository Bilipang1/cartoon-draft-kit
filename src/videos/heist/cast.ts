// Heist — the cast on stage. Take 1 = the hook H1 "the door kick" (out/heist/plan/PLAN_v2.md ★; positions + beat times in
// moves.ts). Rules: CORE §2 hook (big motion from frame 0), §5 acting (swaps inside a blink, head pops, our laughMicro laugh,
// lip sync only on the speaker's own quoted words, walks from distance with gait()), LESSONS §4b. Every pose is a smooth
// function of the frame. Heist cards use walk v2 (set in load.ts). The world tour's empty stage is cast_tour.ts.txt.
import { beginStage, put, gait, turnTo, Stage, CamInfo, Opt, SU, backOut, laughMicro, bobArm, accent, toCard, seedOf } from "../../engine/act";
import { A, mixA, mir, REST_L, REST_R, LAUGH_BELLY, MENACE_L } from "../../engine/arms";
import type { Pen, ArmPose } from "../../engine/toon";
import { armRig } from "../../engine/toon";
import { FPS, shotOf, PL, FILM, YAW_LENS, keyOf, camAt, SMOKE_CUT } from "./story";
import { v1At, v1S, LAPTOP, S1C, BENCH, BENCH_SEAT, ROOM, smokeFace } from "./moves";
import { s1Chair } from "./s1set";
import { lobbySolids, LOBBY } from "./lobby";
import { GRANNY, BIZ, LADY, TELLER_A, TELLER_B, CUSTOMER } from "./people";
const x1ATM = LOBBY.x1 - 0.45;
import { VAN, DRILL, vanZ, drillZ, BITE } from "./s2set";
import { LOT_HAWK } from "./s3set";
import { COP_A, COP_B } from "./people";
import { HITLER, HAWKING, CJ, BIG_SMOKE } from "./people";
import { fit, detour, radiusOf, Solid } from "../../engine/contact";
import type { Outfit } from "../../engine/toon";
import { TABLE, DUFFELS, FLOOR_LAMP, WINDOWS_Z } from "./club";
import { BOARD_X, BOARD_Z, SIDE_TABLE } from "./moves";
import { hitlerAt, hitlerS, hitlerDir, SLAM, HAWK, CHAIR_Y, hawkYaw, CJ_A, CJ_B, CJ_WALK0, CJ_WALK1, cjAt, chipUp, SMOKE, SMOKE_FWD, HOLDIN, LAUGH, DEAD, RELAX,
  tipAt, biteAt, SPIN1, D, ss, sm, S2, H2, hitler2At, hitler2Y, cj2At, cj2Y, CJ_H, DIG, strokeAt, DIG_H, DIG_C, HEAP_H, HEAP_C, HW, smoke2At, SM_A, SM_B, SM_C, SMOKE_RIM, SMK_WALK, revealAt, SHEET_A, SHEET_B, CJ2_WALK, lerp, S3, tunAt, TDIR, BREACH, hitlerVault, cjVault, HUG_STACK, HUGP, RIM, VAULT_Y, cjDrag, hitlerDrag, C_LANT, H_LANT, C_ROPE, HITLER_FOOT, sledS, SMOKE_LOT, cjLot, SHAFT_C, S4, lotChairAt, LOT_FWD, copAt, S5, SEAT_DRIVER, SEAT_PASS, yardTruckZ, S6, cjYard, CJ_ROOF, trainX } from "./moves";
import { walkAt, polyLen, rigXf, streetRig, car1At, copRunM, COP_RUN, LOT_RIGHT, lotChairDir, SMOKE_RUN, SMOKE_IN, SMOKE_SLIDE, SMOKE_PATH, CJ_WALK5, CJ_IN, CJ_PATH5, climbIn, CAB_FLOOR, CAB_SKIN, yardRig, yardTrailer, knobAt, groundY, CJ_LADDER, cjClimbU, cjClimbHand, cjClimbReach, CAB_LAND, cabCentre, LOT_HAWK0, cuffPose, CUFF, streetGroundY, CRASH, RB_COPS, smokeWindow, smokeHeave, roadblockCar, streetTruck, onTruck } from "./moves";
import type { Rig } from "./moves";
import { RAIL_Y } from "./yard";
import { GOLD_TAG, useGoldFace } from "./goldfx";
import { HUG, hugWrap, hugSqueeze, hugCrouch, climbU, climbFeet, climbHand, climbReach, CLIMB_N } from "./moves";
type V3 = [number, number, number];
type P2 = [number, number];

const C = (x: number, y: number, z: number): V3 => [PL.club[0] + x, PL.club[1] + y, PL.club[2] + z];
const RESTF_L: ArmPose = { ...REST_L, front: true }, RESTF_R: ArmPose = { ...REST_R, front: true };
/** a head pop on an expression swap / a name (LESSONS §4b): up in 2 f, eased back over 6 f */
const pop = (f: number, at: number, k = 0.03) => { const g = f - at; return g < 0 || g > 8 ? 0 : k * (g < 2 ? g / 2 : 1 - (g - 2) / 6); };
const sayIn = (f: number, w: [number, number]) => (f >= w[0] - 1 && f < w[1] + 1 ? { speech: [w[0], w[1], 0] as [number, number, number] } : {});
const fwdOf = (yaw: number): P2 => [Math.sin(yaw), Math.cos(yaw)];
const norm = (v: P2): P2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const hsh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** crumbs spraying out of Big Smoke's mouth on the burst (flat soft dots, falling under gravity) */
const CRUMB = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(150,86,30,1)"); gr.addColorStop(0.7, "rgba(120,64,22,0.95)"); gr.addColorStop(1, "rgba(120,64,22,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };

// ---- anti-clip (CORE §5, engine/contact.ts): the backroom's solid objects (club-local metres -> world), every put() goes through
// fit(): bodies pushed out of / leaning away from solids, hands moved onto surfaces. A character's own chair is left out of his list.
const W3 = (x: number, y: number, z: number): V3 => C(x, y, z);
const SOLIDS: Solid[] = [
  { kind: "box", name: "board", c: W3(BOARD_X, 1.15, BOARD_Z - 0.05), h: [1.35, 1.15, 0.16] },
  { kind: "cyl", name: "sideTable", c: W3(SIDE_TABLE[0], 0, SIDE_TABLE[1]), r: 0.4, y1: 0.74 },
  { kind: "cyl", name: "bucket", c: W3(SIDE_TABLE[0] - 0.05, 0.72, SIDE_TABLE[1] + 0.05), r: 0.14, y1: 1.0 },
  { kind: "box", name: "smokeChair", c: W3(SMOKE[0], 0.4, SMOKE[1]), h: [0.27, 0.4, 0.27] },
  { kind: "box", name: "hawkChair", c: W3(HAWK[0], 0.55, HAWK[1]), h: [0.33, 0.55, 0.33] },
  { kind: "box", name: "safe", c: W3(5.115, 0.475, -0.55), h: [0.365, 0.475, 0.35] },
  { kind: "box", name: "tees", c: W3(5.2, 0.3, -1.62), h: [0.22, 0.3, 0.46] },
  { kind: "box", name: "cctv", c: W3(5.25, 1.83, -2.95), h: [0.25, 0.22, 0.95] },
  ...DUFFELS.map(([x, z]): Solid => ({ kind: "cyl", name: "duffel", c: W3(x, 0, z), r: 0.4, y1: 0.4 })),
  { kind: "cyl", name: "floorLamp", c: W3(FLOOR_LAMP[0], 0, FLOOR_LAMP[1]), r: 0.25, y1: 1.8 },
  ...WINDOWS_Z.map(([a, c]): Solid => ({ kind: "box", name: "sill", c: W3(5.44, 1.16, (a + c) / 2), h: [0.06, 0.04, (c - a) / 2 + 0.08] })),
  { kind: "cyl", name: "poker", c: W3(TABLE[0], 0, TABLE[1]), r: 1.0, y1: 0.86 },
];
const placeFit = (out: Stage, cam: CamInfo, t: number, o: Outfit, key: string, i: number, p: V3, op: Opt, dir: P2, own?: string) => {
  const F = fit(cam, p[0], p[1], p[2], op, SOLIDS.filter((s) => s.name !== own), { o });
  put(out, cam, t, o, key, i, F.x, F.y, F.z, { ...F.op, sx: F.sx, sy: F.sy }, dir);
};

// ================= SCENE 2 v2 (notes #19-#21, 2026-11-19; staging MINE for the user's verdict): the plans at the board =================
const toward = (from: P2, to: P2): P2 => norm([to[0] - from[0], to[1] - from[1]]);
const camDir = (cam: CamInfo, x: number, z: number): P2 => norm([cam.pos.x - PL.club[0] - x, cam.pos.z - PL.club[2] - z]);
const BOARD_N: P2 = [0, -1]; // facing the board (it hangs on the back wall, -z)
/** note #24 dig helpers: a stroke pose for the shovel hand (hold "glass" = the shovel sprite centred on the fist, coat = its tilt)
 *  + the other hand on the shaft above it (both hands on one tool: the second hand is placed in canvas space from the first) */
const digArms = (o: Outfit, seed: number, u: number, side: 1 | -1): { l: ArmPose; r: ArmPose; crouch: number } => {
  // u < 0: holding it ready; 0-.4 drive the blade down, .4-.6 lever + lift, .6-1 toss over the far shoulder
  const drive = ss(u, 0, 0.4), lift = ss(u, 0.4, 0.6), toss = ss(u, 0.6, 0.78), back = ss(u, 0.78, 1);
  let hx = 0.45, hy = 0.45, coat = 0.15;
  if (u >= 0) { hx = 0.45 - 0.05 * drive + 0.25 * toss - 0.2 * back; hy = 0.45 + 0.5 * drive - 0.45 * lift - 0.35 * toss + 0.3 * back; coat = 0.15 - 0.15 * drive - 0.3 * lift + 0.95 * toss - 0.65 * back; }
  const rig = armRig(o, seed), S = rig.S(side), Sm = rig.S(-side), hand: P2 = [S[0] + side * hx * rig.HH, S[1] + hy * rig.HH];
  const other: P2 = [hand[0] - side * 0.05 * rig.HH + Math.sin(coat) * side * 0.42 * rig.HH, hand[1] - 0.4 * rig.HH * Math.cos(coat)]; // up the shaft
  const main: ArmPose = { ...A([side * 0.35, 0.2], [side * hx, hy], "glass"), coat: side * coat, front: true };
  const sec: ArmPose = { ...A([-side * 0.1, 0.25], [(other[0] - Sm[0]) / rig.HH, (other[1] - Sm[1]) / rig.HH], "fist"), front: true };
  const crouch = u < 0 ? 0 : 0.35 * drive * (1 - lift) + 0.15;
  return side > 0 ? { l: sec, r: main, crouch } : { l: main, r: sec, crouch };
};
/** clods of dirt + crumbs flying off each toss toward the digger's heap (fx cards, ballistic) */
const clods = (out: Stage, f: number, f0: number, from: P2, y0: number, heap: P2) => {
  if (f < f0) return; const n = Math.floor((f - f0) / 16);
  for (let k = Math.max(0, n - 1); k <= n; k++) { const t0 = f0 + k * 16 + 10, g = f - t0; if (g < 0 || g > 14) continue; const u = g / 14;
    for (let i = 0; i < 4; i++) { const sp = 0.85 + 0.15 * i, q = Math.min(1, u * sp), x = lerp(from[0], heap[0] + (hsh(k * 7 + i) - 0.5) * 0.3, q), z = lerp(from[1], heap[1] + (hsh(k * 3 + i) - 0.5) * 0.3, q);
      out.fx.push({ key: "puff|clod" + (i ? 1 : 0), cw: 256, ch: 256, draw: i ? CRUMB : CLOD, x: PL.club[0] + x, y: y0 + 1.6 * q - 1.6 * q * q + 0.05, z: PL.club[2] + z, w: i ? 0.07 : 0.18, h: i ? 0.07 : 0.15, soft: true }); } } };
const DUST = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(150,110,120,0.55)"); gr.addColorStop(1, "rgba(150,110,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const CLOD = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(110, 110, 0, 128, 128, 128); gr.addColorStop(0, "rgba(122,86,54,1)"); gr.addColorStop(0.75, "rgba(92,62,38,1)"); gr.addColorStop(1, "rgba(92,62,38,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(128, 128, 120, 100, 0.3, 0, 7); g.fill(); };
/** HITLER (440-811): watches from the board's right, fists on hips (440-584); steps in front of the sheets (584-598), reaches back
 *  to the board and yanks both sheets off (590-604, turned to the board), turns to the lens and tears them (604-612), the halves drop
 *  from his fists; note #24: points down at the carpet on "tunnel" (638-656), takes CJ's shovel (648), digs (660-), hops into the
 *  hole (688-698) and digs on inside it */
/** note #37: from the crane over the hole the cards lean back about their feet and their heads ran into the pit's far wall; the
 *  homothety about the lens (same picture, nearer depth) keeps them in front of it. Only on the steep lenses (the feet are seen
 *  through the opening there, so nothing near is wrongly covered) */
const holePull = (f: number) => 1.5 * ss(f, 752, 772);
const hitlerS2 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [x, z] = hitler2At(f), y = hitler2Y(f), walking = (f >= 584 && f < 600) || (f >= 652 && f < 666), f0 = f < 620 ? 584 : 652, s0 = hitler2At(f0);
  const g = walking ? gait((k) => Math.hypot(hitler2At(k)[0] - s0[0], hitler2At(k)[1] - s0[1]), f0, f, "march", 1.0) : undefined;
  const toCam = camDir(cam, x, z), toCJ = toward([x, z], cj2At(f)), toHole = toward([x, z], DIG);
  let dir = turnTo(toward([x, z], smoke2At(f)), toCam, 0.5);
  if (f >= 580 && f < 600) dir = turnTo(dir, toward(HW, H2), ss(f, 580, 586));
  if (f >= 588) dir = turnTo(dir, turnTo(BOARD_N, toCam, 0.3), ss(f, 588, 594) * (1 - ss(f, 602, 608))); // back to the board for the yank
  if (f >= 602) dir = turnTo(dir, toCam, ss(f, 602, 608));
  if (f >= 626) dir = turnTo(dir, turnTo(toCJ, toCam, 0.55), ss(f, 626, 636) * (1 - ss(f, 652, 660))); // to CJ for the shovel
  if (f >= 652) dir = turnTo(dir, turnTo(toHole, toCam, 0.6), ss(f, 652, 660)); // the blade into the carpet in front of him, face to us
  const reach = ss(f, 590, 597) * (1 - ss(f, 600, 605)), grab = ss(f, 600, 605), tear = ss(f, S2.TEAR[0], S2.TEAR[1] - 1), drop = ss(f, S2.TEAR[1], S2.TEAR[1] + 6);
  let l: ArmPose = f < 584 ? MENACE_L : RESTF_L, r: ArmPose = f < 584 ? mir(MENACE_L) : RESTF_R;
  if (f >= 576 && f < 590) { const k = ss(f, 576, 586); l = mixA(MENACE_L, RESTF_L, k); r = mixA(mir(MENACE_L), RESTF_R, k); }
  if (reach > 0) { l = mixA(l, A([-0.35, -0.05], [-0.72, -0.1], "grab"), reach); r = mixA(r, A([0.35, -0.05], [0.72, -0.1], "grab"), reach); }
  if (f >= 600 && f < 620) { // the sheets in his fists at the chest, ripped apart, released (s2set drops the halves from these fists)
    const apart = 0.12 + 0.5 * tear; l = mixA(mixA(l, { ...A([-0.3, 0.1], [-apart, -0.02], "bottle"), coat: 0 }, grab), RESTF_L, drop); r = mixA(mixA(r, { ...A([0.3, 0.1], [apart, -0.02], "bottle"), coat: 3 }, grab), RESTF_R, drop);
    if (f >= S2.TEAR[1]) { l = { ...l, hold: "open" }; r = { ...r, hold: "open" }; } }
  const point = ss(f, 638, 644) * (1 - ss(f, 652, 658)), take = ss(f, 640, 648) * (1 - ss(f, 652, 660));
  if (f >= 612 && f < 660) { const k = ss(f, 612, 622); l = mixA(l, MENACE_L, k * (1 - point)); r = mixA(r, mir(MENACE_L), k * (1 - take));
    if (point > 0) l = mixA(l, A([-0.4, 0.15], [-0.5, 0.75], "point"), point); // "digging a tunnel": a finger down at the carpet
    if (take > 0) r = mixA(r, { ...A([0.4, 0.1], [0.72, 0.18], f >= 648 ? "glass" : "open"), coat: 0.1 }, take); }
  let crouch = 0;
  // note #27 (clipping): he digs on his OUTER (screen-left) side, CJ on his; the shovel passes from his right fist to his left at the
  // chest (both fists meet at the middle 652-656, the hold swaps on the frame they touch), then the left hand drives it
  if (f >= 650) { const rg = armRig(HITLER, seedOf(1)), mid = (sd: 1 | -1): ArmPose => ({ ...A([sd * 0.25, 0.35], [(300 - rg.S(sd)[0]) / rg.HH, 0.42], "fist"), front: true }), pass = ss(f, 648, 653) * (1 - ss(f, 656, 662));
    const d = digArms(HITLER, seedOf(1), strokeAt(f, DIG_H), -1), k = ss(f, 655, 662);
    if (f < 655) { r = { ...mixA(r, mid(1), pass), hold: "glass", coat: 0.1 * (1 - pass) }; l = mixA(l, mid(-1), pass); }
    else { l = { ...mixA(mid(-1), d.l, k), hold: "glass", coat: d.l.coat ?? 0 }; r = mixA(mid(1), d.r, k); }
    crouch = d.crouch * ss(f, 656, 662); }
  const expr = f < 586 ? "smug" : f < 616 ? "angry" : f < 652 ? "smug" : "strain";
  placeFit(out, cam, t, HITLER, "hitler", 1, C(x, y, z), { ...(g ?? {}), expr, crouch, pull: holePull(f), headUp: pop(f, S2.TEAR[0], 0.04) + pop(f, 640, 0.03), tilt: (g && g.mode !== "stand") ? 4 : 0,
    swaps: [586 / FPS, 616 / FPS, 652 / FPS], arms: { l, r } }, dir);
  if (f >= DIG_H) clods(out, f, DIG_H, [x - 0.25, z + 0.35], Math.max(0, y + 0.1), HEAP_H);
};
/** CJ (594-811): strolls over from Hawking's chair carrying two shovels (594-646) and stops beside Hitler; holds one out across
 *  the gap (634-648), Hitler takes it (648); digs from the rim (668-), hops into the hole (740-750) and digs on */
const cjS2 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [x, z] = cj2At(f), y = cj2Y(f), walking = (f >= CJ2_WALK[0] && f < CJ2_WALK[1] + 2) || (f >= 652 && f < 666), cf0 = f < 650 ? CJ2_WALK[0] : 652, g = walking ? gait((k) => Math.hypot(cj2At(k)[0] - cj2At(cf0)[0], cj2At(k)[1] - cj2At(cf0)[1]), cf0, f, "stroll", 1.0) : undefined;
  const toCam = camDir(cam, x, z), toH = toward([x, z], hitler2At(f)), path = toward(CJ_B, CJ_H), toHole = toward([x, z], DIG);
  let dir = walking ? turnTo(path, toCam, 0.25) : turnTo(toH, toCam, 0.55);
  if (f < CJ2_WALK[0] + 6) dir = turnTo(toCam, path, ss(f, CJ2_WALK[0] - 4, CJ2_WALK[0] + 6));
  if (f >= CJ2_WALK[1] - 4) dir = turnTo(turnTo(path, toCam, 0.25), turnTo(toH, toCam, 0.55), ss(f, CJ2_WALK[1] - 4, CJ2_WALK[1] + 6));
  if (f >= 656) dir = turnTo(dir, turnTo(toHole, toCam, 0.6), ss(f, 656, 666));
  const carryL: ArmPose = { ...RESTF_L, hold: "glass", coat: -0.08 }, carryR: ArmPose = { ...RESTF_R, hold: "glass", coat: 0.08 };
  const give = ss(f, 634, 644);
  let l: ArmPose = carryL, r: ArmPose = carryR, crouch = 0;
  if (f >= 634) l = f >= 648 ? mixA({ ...A([-0.4, 0.1], [-0.82, 0.16], "open") }, RESTF_L, ss(f, 650, 658)) : mixA(carryL, { ...A([-0.4, 0.1], [-0.82, 0.16], "glass"), coat: -0.1 }, give);
  if (f >= 656) { const d = digArms(CJ, seedOf(3), strokeAt(f, DIG_C), 1), k = ss(f, 656, 668); l = mixA(l, d.l, k); r = { ...mixA(r, d.r, k), hold: "glass", coat: d.r.coat }; crouch = d.crouch * k; } // note #27: his outer (screen-right) side
  const expr = f < 656 ? "smug" : "strain";
  placeFit(out, cam, t, CJ, "cj", 3, C(x, y, z), { ...(g ?? {}), expr, crouch, pull: holePull(f), swaps: [656 / FPS], arms: { l, r } }, dir);
  if (f >= DIG_C) clods(out, f, DIG_C, [x + 0.2, z + 0.3], Math.max(0, y + 0.1), HEAP_C);
};
/** BIG SMOKE (440-811) at the board: turned 3/4 toward the sheets, the marker in his near hand sweeping across sheet A (456-478)
 *  as it wipes in, a side-step (479-486), sheet B (486-498), steps back left and turns to the lens with a proud grin, marker up
 *  (496-506); watches Hitler come in, shock at the rip, sulks, then the grin back and the truck keys dangled by his face (700-754) */
const smokeS2 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [x, z] = smoke2At(f), stepA = f >= S2.STEP_B[0] && f < S2.STEP_B[1] + 2, stepB = f >= S2.BACK_OFF[0] && f < S2.BACK_OFF[1] + 2;
  const g = stepA ? gait((k) => Math.hypot(smoke2At(k)[0] - SM_A[0], smoke2At(k)[1] - SM_A[1]), S2.STEP_B[0], f, "stroll", 0.9) : stepB ? gait((k) => Math.hypot(smoke2At(k)[0] - SM_B[0], smoke2At(k)[1] - SM_B[1]), S2.BACK_OFF[0], f, "stroll", 0.9)
    : f >= SMK_WALK[0] && f < SMK_WALK[1] + 2 ? gait((k) => Math.hypot(smoke2At(k)[0] - SM_C[0], smoke2At(k)[1] - SM_C[1]), SMK_WALK[0], f, "stroll", 1.0) : undefined;
  const toCam = camDir(cam, x, z), drawing = 1 - ss(f, S2.BACK_OFF[0] - 2, S2.BACK_OFF[0] + 6), toH = toward([x, z], hitler2At(f));
  const shX = lerp(SHEET_A[0], SHEET_B[0], ss(f, S2.STEP_B[0], S2.DRAW_B[0])); // face the sheet he is drawing on (at B he faced A = a back view)
  let dir = turnTo(turnTo(toward([x, z], [shX, SHEET_A[2]]), toCam, 0.45), toCam, 1 - drawing);
  if (f >= 570) dir = turnTo(dir, turnTo(toH, toCam, 0.5), ss(f, 570, 584) * (1 - ss(f, 690, 700)));
  // note #24: on "Big Smoke" he walks to the hole's left rim (path heading), then looks down into it, 3/4 to the lens
  if (f >= 688) dir = turnTo(dir, toward(SM_C, SMOKE_RIM), ss(f, 688, 694) * (1 - ss(f, SMK_WALK[1] - 6, SMK_WALK[1] + 4)));
  if (f >= SMK_WALK[1] - 6) dir = turnTo(dir, turnTo(toward([x, z], DIG), toCam, 0.45), ss(f, SMK_WALK[1] - 6, SMK_WALK[1] + 4));
  const rA = revealAt(f, 0), rB = revealAt(f, 1), onB = f >= S2.STEP_B[0], active = (f >= S2.DRAW_A[0] && f < S2.DRAW_A[1]) || (f >= S2.DRAW_B[0] && f < S2.DRAW_B[1]);
  // note #23 (2026-11-19, "the drawing and the hand positions are off"): the marker tip rides the sheet's reveal edge itself (the
  // cover shrinks from the sheet's left edge, 0.51 m wide), zig-zagging up/down as it draws; the hand is an abs pin on that point
  // seen from the lens (bell-style onPlane), blended in canvas space from / to his designed poses (armRig) so nothing pops
  const P = C(x, 0, z), rig = armRig(BIG_SMOKE, seedOf(4)), poseCv = (a: ArmPose): P2 => { const S = rig.S(1); return [S[0] + a.h[0] * rig.HH, S[1] + a.h[1] * rig.HH]; };
  const onPlane = (h: V3): V3 => { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, nx = R.z / rl, nz = -R.x / rl, c = cam.pos;
    const k = ((P[0] - c.x) * nx + (P[2] - c.z) * nz) / (((h[0] - c.x) * nx + (h[2] - c.z) * nz) || 1e-6); return [c.x + (h[0] - c.x) * k, c.y + (h[1] - c.y) * k, c.z + (h[2] - c.z) * k]; };
  const tipOn = (sh: V3, u: number, zig: number): V3 => [PL.club[0] + sh[0] - 0.255 + 0.51 * u, sh[1] + 0.02 + zig, PL.club[2] + sh[2] + 0.03];
  const zig = (k: number) => 0.11 * Math.sin(k * 1.7); // up / down strokes while the edge moves right
  const tipA = tipOn(SHEET_A, rA, active && !onB ? zig(f) : zig(S2.DRAW_A[1])), tipB = tipOn(SHEET_B, rB, active && onB ? zig(f) : zig(S2.DRAW_B[0]));
  const tipW: V3 = f < S2.STEP_B[0] ? tipA : f < S2.DRAW_B[0] ? (() => { const k = ss(f, S2.STEP_B[0], S2.DRAW_B[0]); const a = tipA, b = tipB; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 0.06 * Math.sin(k * Math.PI), lerp(a[2], b[2], k)] as V3; })() : tipB;
  const pinCv = toCard(cam, P, onPlane(tipW));
  const UP = A([0.4, -0.3], [0.5, -0.85], "binoc"), READY = A([0.42, 0.3], [0.42, 0.5], "binoc");
  const wPin = ss(f, 444, S2.DRAW_A[0]) * (1 - ss(f, S2.BACK_OFF[0], S2.BACK_OFF[1])), wUp = ss(f, S2.BACK_OFF[0], S2.BACK_OFF[1]) * (1 - ss(f, 572, 584)), wRest = ss(f, 572, 584);
  const cvOf = (q: P2, k: number, to: P2): P2 => [lerp(q[0], to[0], k), lerp(q[1], to[1], k)];
  let hcv = poseCv(READY); hcv = cvOf(hcv, wPin, pinCv); hcv = cvOf(hcv, wUp, poseCv(UP)); hcv = cvOf(hcv, wRest, poseCv(RESTF_R));
  const r: ArmPose = { e: [0, 0], h: hcv, hold: wRest > 0.9 ? undefined : "binoc", abs: true, front: true, len: 1.15, natural: true };
  let l: ArmPose = mixA(RESTF_L, A([-0.4, 0.05], [-0.55, -0.3], "open"), ss(f, 598, 602) * (1 - ss(f, 616, 628)));
  const keys = ss(f, 700, 712) * (1 - ss(f, 790, 800)), keysArm: ArmPose = { ...A([0.45, -0.25], [0.62, -1.0 + 0.06 * Math.sin(f * 0.9)], "revolver"), coat: 0.8 * Math.sin(f * 0.6) };
  if (keys > 0) l = mixA(l, mir(keysArm), keys);
  const expr = f < S2.DRAW_A[0] ? "smile_closed" : f < 598 ? "grin" : f < 612 ? "shock" : f < 696 ? "annoyed" : "grin";
  placeFit(out, cam, t, BIG_SMOKE, "smoke", 4, C(x, 0, z), { ...(g ?? {}), expr, pitch: active ? 0.15 : 0.4 * ss(f, SMK_WALK[1] - 4, SMK_WALK[1] + 6), headUp: pop(f, 598, 0.05) + pop(f, 696, 0.03) + pop(f, S2.BACK_OFF[1], 0.03), tilt: 3 * Math.sin(f * 0.21) * ss(f, 700, 712),
    look: active ? 0.5 : 0, ...(f >= 723 && f < 756 ? { talk: 1 } : {}), swaps: [S2.DRAW_A[0] / FPS, 598 / FPS, 612 / FPS, 696 / FPS], arms: { l, r } }, dir);
};
/** the imagined plans, ONE street take (sepia): the van rolls into the dock with the crew's faces squeezed in its two back windows
 *  (Hitler + CJ left, Big Smoke + Hawking right), a bored guard waving it in; the lens pans along the wall onto Big Smoke riding
 *  the drill rig into the wall: sparks spraying off the bite, dust + chips, the rig shuddering */
/** one face per back window (two squeezed per window overlapped, camcheck OVERLAP): Hitler left, Big Smoke right, seated on the
 *  gold crates inside so they ride with the van (their bodies hidden by the doors + the floor) */
const WIN_HEADS: [typeof HITLER, string, number, number, number, Opt][] = [
  [HITLER, "hitler", 1, -0.53, 1.92, { expr: "nervous" }], [BIG_SMOKE, "smoke", 4, 0.53, 1.9, { expr: "grin" }]];
/** head-centre height above a seated card's anchor, in head heights (tuned on livegrab 520) */
const WIN_SIT = 2.9;
const vig = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const vz = vanZ(f);
  WIN_HEADS.forEach(([o, key, i, lx, hy, op]) => { const HHm = armRig(o, 1).HH * SU, dart = (Math.floor((f + i * 9) / 18) % 2 ? 0.35 : -0.35);
    put(out, cam, t, o, key, 20 + i, VAN.x - lx, hy - WIN_SIT * HHm, vz + 2.45, { ...op, mode: "sit", chair: 1, seat: 0.9, look: dart, noBlob: true }, [0, 1]); }); // heads behind the windows (van-local z -2.45)
  { const wave = ss(f, 512, 518), arm = A([0.4, -0.2], [0.75 + 0.15 * Math.sin(f * 0.45), -0.55], "open");
    put(out, cam, t, COP_B, "guard", 30, -24.3, 0, -16.9, { expr: "neutral", arms: { l: RESTF_L, r: mixA(RESTF_R, arm, wave) } }, [-0.7, 0.7]); }
  const dz = drillZ(f), HHs = armRig(BIG_SMOKE, 1).HH * SU, sh = f >= BITE ? (f % 2 ? 1 : -1) * 0.012 : 0;
  put(out, cam, t, BIG_SMOKE, "smoke", 24, DRILL.x + sh, 1.9 - 0.9 * HHs, dz + 0.62, { mode: "sit", chair: 1, seat: 0.9, expr: f < BITE ? "grin" : "laugh", tilt: f >= BITE ? (f % 2 ? 1.5 : -1.5) : 0,
    arms: { l: A([-0.35, 0.05], [-0.45, 0.15 + sh * 4], "grab"), r: A([0.35, 0.05], [0.45, 0.15 - sh * 4], "grab") }, swaps: [BITE / FPS], noBlob: true }, turnTo([0, -1], norm([cam.pos.x - DRILL.x, cam.pos.z - dz]), 0.75)); // grinning back at us over his shoulder
  // the bite (refs: the cart's spark burst + the samurai ground crack): hot sparks spraying back off the wall in arcs, chips + dust
  if (f >= BITE) { const tip: V3 = [DRILL.x, 1.05, -17.85];
    for (let i = 0; i < 26; i++) { const life = 9 + (i % 5), age = (f - BITE + i * 3) % life, u = age / life, a = hsh(i * 13 + Math.floor((f - BITE + i * 3) / life) * 7) * 6.283, sp = 1.6 + 2.2 * hsh(i * 5 + 1);
      const vx = Math.cos(a) * sp, vy = Math.abs(Math.sin(a)) * sp * 0.9 + 0.6, vz = 1.2 + 1.6 * hsh(i * 3 + 2), tt = age / 30;
      const x = tip[0] + vx * tt, y = tip[1] + vy * tt - 4.9 * tt * tt, z = tip[2] + vz * tt; if (y < 0.03) continue;
      out.fx.push({ key: "glowHalo|streak", cw: 128, ch: 256, draw: STREAK, x, y, z, w: 0.05, h: 0.22 * (1 - 0.5 * u), soft: true, rot: Math.atan2(-vx, vy - 9.8 * tt) }); }
    for (let i = 0; i < 10; i++) { const a = hsh(f * 3 + i), b = hsh(f * 7 + i * 3), age = ((f + i * 3) % 14) / 14;
      out.fx.push({ key: "puff|chip" + (i % 2), cw: 256, ch: 256, draw: i % 2 ? DUST : CRUMB, x: tip[0] + (a - 0.5) * 1.8 * age, y: tip[1] + (b - 0.3) * 1.2 * age - 1.4 * age * age, z: tip[2] + 0.2 + 1.4 * age, w: 0.07 + 0.4 * age * (i % 2), h: 0.07 + 0.32 * age * (i % 2), soft: true }); }
    out.fx.push({ key: "glowHalo|biteGlow", cw: 256, ch: 256, draw: SPARK, x: tip[0], y: tip[1], z: tip[2] + 0.08, w: 0.9 + 0.15 * Math.sin(f * 1.7), h: 0.9 + 0.15 * Math.sin(f * 1.7), soft: true }); }
};
/** a hot spark streak (the cart ref's sparks): a white-hot core fading to orange along its length */
const STREAK = (p: Pen) => { const g = p.g, gr = g.createLinearGradient(64, 0, 64, 256); gr.addColorStop(0, "rgba(255,255,235,1)"); gr.addColorStop(0.35, "rgba(255,210,110,0.95)"); gr.addColorStop(1, "rgba(255,120,30,0)");
  g.fillStyle = gr; g.beginPath(); g.ellipse(64, 128, 16, 124, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,1)"; g.beginPath(); g.ellipse(64, 40, 7, 36, 0, 0, 7); g.fill(); };

// ================= SCENE 3 (note #24 rework 2026-11-19): the vault break-in, the hug, the stuffing, the drag, the climb =================
const back3: P2 = [-TDIR[0], -TDIR[1]];
/** one grab-and-stuff cycle of the near (right) hand: reach to the stack (a), the bar in the fist, carried to the target pose, let go at
 *  `at` (s3set shows the 3D bar there from that frame), back toward the stack */
const stuffArm = (f: number, a: number, at: number, target: P2, roll: number): { arm: ArmPose } => {
  const carry = ss(f, a + 4, at - 1), ret = ss(f, at, at + 4);
  const toStack = A([0.45, 0.0], [0.98, 0.12], "open"), tgt: ArmPose = { ...A([0.3, 0.1], target, f < at ? "binoc" : "open"), coat: 15 + roll };
  const arm = f < a + 4 ? toStack : f < at ? { ...mixA(toStack, tgt, carry), hold: "binoc" as const, coat: 15 + roll * carry } : mixA(tgt, toStack, ret);
  return { arm }; };
/** 6: the vault (811-962): thumps + cracks under the floor, the blade punches up, the slab bursts on "break" (834); Hitler's head pops
 *  (840), CJ's (846); Hitler climbs out (hands flat on the floor, a crouch up onto the rim, 844-858), dashes to the stack and hugs it
 *  from the side on "hugs" (866-892: cheek on the gold, arms round it, swaying); steps back and stuffs bars: into his mouth (907),
 *  down his waistband (920, 925), into his pockets (935, 941), an armful against his chest (954). CJ climbs out (872-886) and watches */
/** notes #29/#30: the gold on Hitler's card (goldfx.ts face hook): what is stuffed where at frame f, with the spring jiggles */
const goldOn = (f: number, tilt = 0, walkPh = -1): number[] => {
  const spring = (at: number) => (f < at ? 0 : Math.exp(-(f - at) / 5) * Math.sin((f - at) * 1.3)), step = walkPh >= 0 ? Math.sin(walkPh * Math.PI * 4) : 0;
  const mouth = f < 904 ? -1 : 0.7 + 0.3 * ss(f, 904, 908), waist = ss(f, 917, 921) + ss(f, 918, 922), pl = ss(f, 930, 934), pr = ss(f, 943, 947);
  const jig = Math.max(-1, Math.min(1, 1.2 * (spring(931) + spring(944) + 0.6 * spring(918)) + 0.6 * step)), arm = f >= S3.DRAG[0] ? 0 : ss(f, 955, 959);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return [GOLD_TAG, r2(mouth), r2(Math.max(-1, Math.min(1, 1.3 * spring(904) + 0.5 * step))), r2(waist), r2(pl), r2(pr), r2(tilt), r2(jig), r2(arm)]; };
const TUCK_L: ArmPose = A([-0.16, 0.3], [-0.08, 0.6], "fist"), TUCK_R: ArmPose = A([0.16, 0.3], [0.08, 0.6], "fist"); // behind his body while his 3D arms hug
const vault6 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [hx, hy, hz] = hitlerVault(f), toCam = norm([cam.pos.x - hx, cam.pos.z - hz]), toStack = norm([HUG_STACK[0] - hx, HUG_STACK[2] - hz]);
  const climbing = f >= S3.OUT[0] + 5 && f < S3.RUN[0], running = f >= S3.RUN[0] && f < S3.RUN[1] + 2, stepping = climbing || (f >= S3.LETGO[0] && f < S3.LETGO[1] + 2), f0 = climbing ? S3.OUT[0] + 5 : running ? S3.RUN[0] : S3.LETGO[0], p0 = hitlerVault(f0);
  const g = running || stepping ? gait((k) => Math.hypot(hitlerVault(k)[0] - p0[0], hitlerVault(k)[2] - p0[2]), f0, f, running ? "run" : "stroll", running ? 1.3 : 1.0) : undefined;
  const pull = ss(f, S3.OUT[0], S3.OUT[0] + 6) * (1 - ss(f, S3.OUT[1] - 2, S3.OUT[1] + 2)), knee = Math.sin(ss(f, S3.OUT[0] + 2, S3.OUT[1]) * Math.PI);
  const edge = { l: A([-0.45, 0.15], [-0.72, 0.42], "palm"), r: A([0.45, 0.15], [0.72, 0.42], "palm") }, upArms = { l: A([-0.4, -0.3], [-0.3, -0.9], "palm"), r: A([0.4, -0.3], [0.3, -0.9], "palm") };
  const hugArms = { l: A([-0.42, 0.1], [-1.0, 0.3], "palm"), r: A([0.42, 0.1], [1.0, 0.3], "palm") }; // behind the stack: arms wide round both its sides
  let l: ArmPose = RESTF_L, r: ArmPose = RESTF_R;
  if (f < S3.OUT[0]) { const k = ss(f, S3.HEAD_H + 1, S3.HEAD_H + 6); l = mixA(upArms.l, edge.l, k); r = mixA(upArms.r, edge.r, k); }
  else if (f < S3.RUN[0]) { l = mixA(edge.l, RESTF_L, ss(f, S3.OUT[1] - 4, S3.OUT[1] + 2)); r = mixA(edge.r, RESTF_R, ss(f, S3.OUT[1] - 4, S3.OUT[1] + 2)); }
  // note #28 (frame by frame): arms flung wide as he lands behind the tower (863-869); his 3D arms (s3set) wrap it 869-897 while
  // the drawn ones tuck behind him; on the let-go they spring back open (897) and drop to his sides (897-903)
  const hug = ss(f, HUG.WRAP[0] - 6, HUG.WRAP[0]) * (1 - ss(f, HUG.OPEN[1], HUG.OPEN[1] + 6));
  if (hug > 0) { l = mixA(l, hugArms.l, hug); r = mixA(r, hugArms.r, hug); }
  if (f >= HUG.WRAP[0] && f < HUG.OPEN[1]) { l = TUCK_L; r = TUCK_R; }
  // the stuffing (his right hand does the grabbing: the stack is at his right)
  const cyc: [number, number, P2, number][] = [[892, 904, [0.02, -0.34], 0], [910, 918, [0.05, 0.74], 1.4], [924, 931, [-0.32, 0.36], 1.5], [937, 944, [0.28, 0.38], 1.5]];
  { let best = 0; for (const [a, at, tg, ro] of cyc) { const w = ss(f, a - 3, a + 1) * (1 - ss(f, at + 1, at + 4)); if (w > best) { best = w; r = mixA(RESTF_R, stuffArm(f, a, at, tg, ro).arm, w); } } }
  if (f >= S3.ARMFUL[0]) { const k = ss(f, S3.ARMFUL[0], S3.ARMFUL[0] + 6), hold = ss(f, S3.ARMFUL[1] - 6, S3.ARMFUL[1] - 2), sweep = A([0.45, 0.0], [1.0, 0.15], "open");
    r = mixA(mixA(r, sweep, k), A([0.38, 0.22], [-0.05, 0.5], "palm"), hold); l = mixA(mixA(l, A([-0.2, 0.1], [0.55, 0.2], "open"), k), A([-0.38, 0.22], [0.08, 0.48], "palm"), hold); }
  let dir = toCam;
  if (f >= S3.RUN[0]) { const a = hitlerVault(f), b2 = hitlerVault(f + 1), v = norm([b2[0] - a[0] || 0.001, b2[2] - a[2]]); dir = turnTo(toCam, turnTo(v, toCam, 0.3), ss(f, S3.RUN[0] - 2, S3.RUN[0] + 3)); }
  if (f >= S3.HUG - 4) dir = turnTo(dir, turnTo(toStack, toCam, 0.15), ss(f, S3.HUG - 4, S3.HUG + 2)); // face over the gold, to us
  if (f >= S3.LETGO[0]) dir = turnTo(dir, turnTo(toStack, toCam, 0.72), ss(f, S3.LETGO[0], S3.LETGO[0] + 6));
  const expr = f < 848 ? "shock" : f < S3.HUG - 2 ? "grin" : f < S3.LETGO[0] ? "swoon" : f < 904 ? "lick" : "puff";
  const wrap = Math.max(0, hugWrap(f)), sq = hugSqueeze(f), rub = f >= HUG.SQ[0] && f < HUG.SQ[1] ? Math.sin((f - HUG.SQ[0]) * 0.52) : 0, tiltNow = g && g.mode !== "stand" ? 6 : 0;
  put(out, cam, t, HITLER, "hitler", 1, hx, hy, hz, { ...(g ?? {}), expr, crouch: 1.4 * knee * pull + 0.2 * pull + hugCrouch(f), tilt: tiltNow + 2 * rub * wrap, gface: goldOn(f, tiltNow),
    headTilt: wrap * (-12 + 7 * rub) - 3 * sq, lift: 0.015 * sq, headUp: pop(f, S3.HEAD_H, 0.06) + pop(f, 904, 0.04) + pop(f, 918, 0.03) + pop(f, 958, 0.03), swaps: [848 / FPS, (S3.HUG - 2) / FPS, S3.LETGO[0] / FPS, 904 / FPS], arms: { l, r } }, dir);
  if (f >= S3.HUG - 4) glints(out, f, [HUG_STACK[0], HUG_STACK[1] + 0.2, HUG_STACK[2]], 0.9, 1.0, 5);
  // the thumps: dust jumping off the floor round the breach before it bursts; the burst: a dust ring + chips
  for (const th of S3.THUMPS) if (f >= th && f < th + 10) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + th, u = (f - th) / 10;
    out.fx.push({ key: "puff|thump", cw: 256, ch: 256, draw: DUST, x: BREACH[0] + Math.cos(a) * (0.4 + 0.5 * u), y: VAULT_Y + 0.05 + 0.25 * u, z: BREACH[1] + Math.sin(a) * (0.4 + 0.5 * u), w: 0.25 + 0.3 * u, h: 0.18 + 0.2 * u, soft: true }); }
  if (f >= S3.PLATE && f < S3.PLATE + 18) for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, u = (f - S3.PLATE) / 18;
    out.fx.push({ key: "puff|burst", cw: 256, ch: 256, draw: i % 3 ? DUST : CRUMB, x: BREACH[0] + Math.cos(a) * (0.5 + 1.4 * u), y: VAULT_Y + 0.1 + (i % 3 ? 0.5 : 1.2) * Math.sin(u * Math.PI), z: BREACH[1] + Math.sin(a) * (0.5 + 1.4 * u), w: i % 3 ? 0.5 + 0.6 * u : 0.08, h: i % 3 ? 0.4 + 0.5 * u : 0.08, soft: true }); }
  // CJ: chest-up in the hole, climbs out (872-886) to the hole's right and watches, deadpan
  const [cx, cy, cz] = cjVault(f), cKnee = 0, cWalk = false, cp0 = cjVault(886);
  const gc = cWalk ? gait((k) => Math.hypot(cjVault(k)[0] - cp0[0], cjVault(k)[2] - cp0[2]), 886, f, "stroll", 1.0) : undefined;
  const cl = edge.l, cr = edge.r;
  put(out, cam, t, CJ, "cj", 3, cx, cy, cz, { ...(gc ?? {}), expr: f < 852 ? "shock" : f < 930 ? "neutral" : "smug", crouch: 1.2 * cKnee, look: f > 900 ? -0.4 : 0, headUp: pop(f, S3.HEAD_C, 0.06), swaps: [852 / FPS, 930 / FPS], arms: { l: cl, r: cr } },
    turnTo(norm([cam.pos.x - cx, cam.pos.z - cz]), norm([hx - cx, hz - cz]), f > 896 ? 0.45 : 0));
};
// glints on the hugged gold (white 4-point sparkles popping on and off)
const GLINT = (p: Pen) => { const g = p.g; g.translate(128, 128); for (const [w, l] of [[10, 120], [6, 70]] as [number, number][]) { g.fillStyle = "rgba(255,252,230,0.95)"; g.beginPath(); g.moveTo(0, -l); g.lineTo(w, 0); g.lineTo(0, l); g.lineTo(-w, 0); g.closePath(); g.fill(); g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -l); g.lineTo(w, 0); g.lineTo(0, l); g.lineTo(-w, 0); g.closePath(); g.fill(); g.rotate(Math.PI / 4); } };
const glints = (out: Stage, f: number, c: V3, w: number, h: number, n: number) => { for (let i = 0; i < n; i++) { const ph = ((f + i * 7) % 18) / 18, k = Math.sin(ph * Math.PI); if (k < 0.2) continue;
  const a = hsh(i * 17 + Math.floor((f + i * 7) / 18) * 3), b = hsh(i * 29 + Math.floor((f + i * 7) / 18) * 5); out.fx.push({ key: "glowHalo|glint", cw: 256, ch: 256, draw: GLINT, x: c[0] + (a - 0.5) * w, y: c[1] + b * h, z: c[2] + 0.45, w: 0.22 * k, h: 0.22 * k, soft: true }); } };
const LANT_GLOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,226,150,0.9)"); gr.addColorStop(0.35, "rgba(255,180,80,0.35)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
/** a lantern's soft halo at the globe (the 3D light is in s3set): from the hand pose's canvas point on the card, 0.24 m under the fist */
const lanternGlow = (out: Stage, cam: CamInfo, f: number, o: Outfit, seed: number, P: V3, side: 1 | -1, h: P2, key: string) => {
  const rig = armRig(o, seed), S = rig.S(side), cx = S[0] + side * Math.abs(h[0]) * rig.HH, cy = S[1] + h[1] * rig.HH, R = cam.right, rl = Math.hypot(R.x, R.z) || 1;
  const lx = cam.pos.x - P[0], lz = cam.pos.z - P[2], ll = Math.hypot(lx, lz) || 1, w = 0.55 + 0.04 * Math.sin(f * 0.9);
  out.fx.push({ key: "glowHalo|" + key, cw: 256, ch: 256, draw: LANT_GLOW, x: P[0] + (R.x / rl) * (cx - 300) * SU + (lx / ll) * 0.08, y: P[1] + (975 - cy) * SU - 0.24, z: P[2] + (R.z / rl) * (cx - 300) * SU + (lz / ll) * 0.08, w, h: w, soft: true }); };
/** 8 (note #25): the drag: CJ hauls the rope over his right shoulder toward the lens with a lantern in his left fist; Hitler (gold
 *  in his mouth, waistband and pockets) shoves the sled with his left hand, his lantern in the right; both straining, walking */
const drag8 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const gC = gait((k) => sledS(S3.DRAG[0]) - sledS(k), S3.DRAG[0], f, "march", 1.0), gH = gait((k) => sledS(S3.DRAG[0]) - sledS(k), S3.DRAG[0], f, "march", 1.0, 0.4);
  const C = cjDrag(f), H = hitlerDrag(f), swing = 0.18 * Math.sin(f * 0.42);
  put(out, cam, t, CJ, "cj", 3, C[0], C[1], C[2], { ...gC, expr: "strain", tilt: 7, arms: { l: { ...A([-0.4, 0.2], C_LANT, "binoc"), coat: 35 + swing }, r: A([0.32, -0.08], C_ROPE, "fist") } }, turnTo(back3, norm([cam.pos.x - C[0], cam.pos.z - C[2]]), 0.25));
  put(out, cam, t, HITLER, "hitler", 1, H[0], H[1], H[2], { ...gH, expr: "puff", crouch: 0.12, tilt: 8, gface: goldOn(f, 8, gH.phase), arms: { l: PUSH_LF, r: { ...A([0.4, 0.2], H_LANT, "binoc"), coat: 35 - swing } } }, turnTo(back3, norm([cam.pos.x - H[0], cam.pos.z - H[2]]), 0.25));
  lanternGlow(out, cam, f, CJ, seedOf(3), C, -1, C_LANT, "lantC"); lanternGlow(out, cam, f, HITLER, seedOf(1), H, 1, H_LANT, "lantH");
};
const PUSH_LF: ArmPose = A([-0.27, 0.3], [-0.18, 0.5], "palm");
// ================= SCENES 4-6 REBUILT (note #35, 2026-11-19; staging MINE for the user's verdict; moves.ts has the layout) =========
// Every standing / walking card goes through fit() against its set's solids (CORE §5), walkers through gait() on the metres they
// really travel, hands that touch something are pinned to that world point as seen from the lens (blended from / to the designed
// poses in canvas space so nothing pops), seated riders ride the truck's real pose (pitch, roll and all).
/** a world point -> an abs hand on the card standing at feet P (bell-style: the point slid along its lens ray onto the card's plane) */
const pinCv = (cam: CamInfo, P: V3, w: V3): P2 => { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, nx = R.z / rl, nz = -R.x / rl, c = cam.pos;
  const k = ((P[0] - c.x) * nx + (P[2] - c.z) * nz) / (((w[0] - c.x) * nx + (w[2] - c.z) * nz) || 1e-6); return toCard(cam, P, [c.x + (w[0] - c.x) * k, c.y + (w[1] - c.y) * k, c.z + (w[2] - c.z) * k]); };
/** a designed pose blended with a pinned point (w 0..1) in canvas space -> one abs arm */
const pinBlend = (o: Outfit, i: number, side: 1 | -1, pose: ArmPose, pin: P2, w: number, hold?: ArmPose["hold"]): ArmPose => {
  if (w <= 0.001) return pose; const rig = armRig(o, seedOf(i)), S = rig.S(side), cv: P2 = [S[0] + pose.h[0] * rig.HH, S[1] + pose.h[1] * rig.HH];
  return { e: [0, 0], h: [lerp(cv[0], pin[0], w), lerp(cv[1], pin[1], w)], hold: hold ?? pose.hold, abs: true, front: true, len: 1.2, natural: true } as ArmPose; };
const walkDir = (fn: (k: number) => P2 | V3, f: number): P2 => { const a = fn(f - 1), b = fn(f + 1), v: P2 = [b[0] - a[0], (b.length === 3 ? (b as V3)[2] : (b as P2)[1]) - (a.length === 3 ? (a as V3)[2] : (a as P2)[1])];
  return Math.hypot(v[0], v[1]) < 1e-4 ? [0, -1] : norm(v); };
const toLens = (cam: CamInfo, x: number, z: number): P2 => norm([cam.pos.x - x, cam.pos.z - z]);

// ---- the lot's solids (street-local = world): the shaft collar + winch, the parked rig + trailer (until it pulls off), cruiser 1,
// Hawking's chair (for the cops), the gate leaves
const box = (name: string, x: number, y: number, z: number, hx: number, hy: number, hz: number, yaw = 0): Solid => ({ kind: "box", name, c: [x, y, z], h: [hx, hy, hz], yaw });
const LOT_SOL0: Solid[] = [box("collar", SHAFT_C[0], 0.12, SHAFT_C[1], 1.56, 0.12, 1.56), box("winch", -7.2, 0.4, 22.0, 0.3, 0.4, 0.5), box("timber", -10.5, 0.15, 22.15, 0.25, 0.15, 1.0)];
/** round 3: the tractor as the cab + sleeper (z -0.25..3.79), the frame rails behind it (x +-0.55, knee height) and the fifth-wheel plate
 *  (x +-1.0, z -4..-2); one full-height 2.5 m wide box down to z -4.6 pushed CJ 0.6 m off the trailer ladder until the cab was thrown */
const truckSolids = (R: Rig, trailer = true): Solid[] => { const c = rigXf(R, [0, 1.65, 1.77]), rl = rigXf(R, [0, 0.9, -1.125]), pl = rigXf(R, [0, 0.95, -3.0]), t = rigXf(R, [0, 2.05, -2.75 - 7.15]);
  return [box("rig", c[0], c[1], c[2], 1.25, 1.65, 2.02, R.yaw), box("rails", rl[0], rl[1], rl[2], 0.55, 0.2, 0.875, R.yaw), box("plate", pl[0], pl[1], pl[2], 1.0, 0.25, 1.0, R.yaw), ...(trailer ? [box("trailer", t[0], t[1], t[2], 1.32, 2.05, 8.05, R.yaw)] : [])]; };
/** the cab's solid parts for anyone climbing in (rig-local -> world): the belly under the 1.25 floor (x +-1.16, the hollow tub's
 *  bottom), the fuel tank under the passenger door; seats are left out (the path lands the hips on the seat itself) */
const cabSolids = (R: Rig): Solid[] => { const b = rigXf(R, [0, (0.6 + CAB_FLOOR) / 2, 1.77]), tk = rigXf(R, [0.98, 0.78, -0.4]);
  return [box("cabBelly", b[0], b[1], b[2], CAB_SKIN, (CAB_FLOOR - 0.6) / 2, 2.02, R.yaw), box("tank", tk[0], tk[1], tk[2], 0.32, 0.32, 0.75, R.yaw)]; };
const lotSolids = (f: number, skip = ""): Solid[] => { const c1 = car1At(f), ch = lotChairAt(f);
  return [...LOT_SOL0, ...(f < S5.GO ? truckSolids(streetRig(f)) : []), box("car1", c1.x, 0.75, c1.z, 0.95, 0.75, 2.7, c1.yaw), { kind: "cyl", name: "chair", c: [ch[0], 0, ch[1]], r: 0.42, y1: 1.05 } as Solid].filter((s) => s.name !== skip); };

/** 9: the lot at night (scene 3's end, the same take): CJ climbs the ladder rung by rung, steps off; Hitler stays below by the portal;
 *  Big Smoke yanks the brace (the cave-in), then RUNS for the rig round the south of the shaft and climbs in; CJ strolls after him */
const lot9 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // ---- CJ: the ladder (note #32 physics), the step-off, a look back at the cave-in, the stroll to the rig (gait on real metres)
  const onLadder = f >= S3.CJ_UP[0] && f < S3.CJ_UP[1];
  if (onLadder) { const [cx, cy, cz] = cjLot(f), rg = armRig(CJ, seedOf(3)), u = climbU(f);
    const arm = (h: 0 | 1): ArmPose => { const sd = h ? 1 : -1, S = rg.S(sd), Hy = 975 - (climbHand(f, h) - cy) / SU, reach = climbReach(f, h);
      const hy = (Hy - S[1]) / rg.HH, hx = sd * (0.36 + 0.06 * reach); return { ...A([sd * (0.44 + 0.12 * reach), Math.min(hy, 0) * 0.5 - 0.05], [hx, hy], "fist"), front: false }; };
    put(out, cam, t, CJ, "cj", 3, cx, cy, cz, { mode: "march", phase: (u / 2) % 1, stride: 0.55, expr: "strain", crouch: 0.25 + 0.15 * Math.sin(u * Math.PI), tilt: 3 * Math.sin(u * Math.PI),
      facing: 0, pull: 1.1, swaps: [S3.CJ_UP[0] / FPS], arms: { l: arm(0), r: arm(1) } }, [-1, 0.0]); }
  else if (f < CJ_IN[0]) { const at = (k: number): V3 => (k < S3.CJ_UP[0] ? cjLot(k) : k < CJ_WALK5[0] ? cjLot(k) : (() => { const p = walkAt(CJ_PATH5, CJ_WALK5[0], CJ_WALK5[1], k); return [p[0], streetGroundY(p[0], p[1]), p[1]] as V3; })());
    const [cx, cy, cz] = at(f), f0 = f < S3.CJ_UP[0] ? S3.DRAG[1] : S3.CJ_UP[1], a0 = at(f0), g = gait((k) => Math.hypot(at(k)[0] - a0[0], at(k)[2] - a0[2]) + (k > CJ_WALK5[0] ? polyLen(CJ_PATH5) * 0 : 0), f0, f, f < S3.CJ_UP[0] ? "run" : "stroll", f < S3.CJ_UP[0] ? 2.5 : 1.3);
    const v = walkDir(at, f), toShaft = norm([SHAFT_C[0] - cx, SHAFT_C[1] - cz]), back = ss(f, 1068, 1072) * (1 - ss(f, 1084, 1094));
    const dir = f < S3.CJ_UP[0] ? turnTo(v, [-1, 0], ss(f, 999, 1004)) : turnTo(v, toShaft, back);
    const op: Opt = { ...g, expr: f < S3.CJ_UP[0] ? "strain" : f < 1100 ? "neutral" : "smug", arms: f < S3.CJ_UP[0] ? { l: RESTF_L, r: RESTF_R } : undefined, look: 0.35 * back + (f > 1180 && f < 1230 ? 0.25 * Math.sin((f - 1180) * 0.08) : 0), swaps: [S3.CJ_UP[1] / FPS, 1100 / FPS] };
    if (f < S3.CJ_UP[0]) put(out, cam, t, CJ, "cj", 3, cx, cy, cz, op, dir); else fitPut(out, cam, t, CJ, "cj", 3, [cx, cy, cz], op, dir, lotSolids(f)); }
  // ---- HITLER (note #33): stays by the portal in the tunnel with the sled, admiring his bars; looks up at the crash
  if (f < S3.CAVE + 6) { const [hx, hy, hz] = HITLER_FOOT, look = ss(f, S3.CAVE - 4, S3.CAVE); put(out, cam, t, HITLER, "hitler", 1, hx, hy, hz, { expr: f < S3.CAVE ? "puff" : "shock", pitch: 0.3 * (1 - look) - 0.5 * look, crouch: 0.12,
    swaps: [S3.CAVE / FPS], gface: goldOn(f), arms: { l: A([-0.35, 0.2], [-0.4, 0.45], "palm"), r: { ...A([0.4, 0.2], H_LANT, "binoc"), coat: 35 + 0.1 * Math.sin(f * 0.4) } } }, norm([cam.pos.x - hx, cam.pos.z - hz]));
    lanternGlow(out, cam, f, HITLER, seedOf(1), HITLER_FOOT, 1, H_LANT, "lantH"); }
  // ---- BIG SMOKE at the brace: a sly look (1058), the YANK (1066-1074), a grin into the dust, then he runs for the rig (1094-1186)
  if (f < SMOKE_IN[0]) { const grip = ss(f, 1056, 1064), yank = ss(f, S3.YANK - 3, S3.YANK + 5), dust = ss(f, 1080, 1092);
    const reach = { l: A([-0.45, 0.1], [-0.85, 0.32], "grab"), r: A([-0.1, 0.2], [-0.62, 0.28], "grab") }, pulled = { l: A([-0.3, 0.12], [-0.25, 0.22], "grab"), r: A([0.2, 0.15], [0.05, 0.25], "grab") };
    const arms = f < 1056 ? { l: RESTF_L, r: RESTF_R } : f < SMOKE_RUN[0] ? { l: mixA(mixA(RESTF_L, reach.l, grip), pulled.l, yank), r: mixA(mixA(RESTF_R, reach.r, grip), pulled.r, yank) } : undefined;
    const at = (k: number): P2 => (k < SMOKE_RUN[0] ? SMOKE_LOT : walkAt(SMOKE_PATH, SMOKE_RUN[0], SMOKE_RUN[1], k)), p = at(f);
    const g = f >= SMOKE_RUN[0] ? gait((k) => Math.hypot(at(k)[0] - SMOKE_LOT[0], at(k)[1] - SMOKE_LOT[1]) * 0 + polyLen(SMOKE_PATH) * clamp01((k - SMOKE_RUN[0]) / (SMOKE_RUN[1] - SMOKE_RUN[0])), SMOKE_RUN[0], f, "run", 3.0) : undefined;
    const toShaftDir = norm([SHAFT_C[0] - SMOKE_LOT[0], SHAFT_C[1] - SMOKE_LOT[1]]), runDir = walkDir(at, Math.max(f, SMOKE_RUN[0] + 1));
    const dir = f < SMOKE_RUN[0] - 6 ? turnTo(toShaftDir, toLens(cam, p[0], p[1]), 0.5) : turnTo(turnTo(toShaftDir, toLens(cam, p[0], p[1]), 0.5), runDir, ss(f, SMOKE_RUN[0] - 6, SMOKE_RUN[0] + 3));
    fitPut(out, cam, t, BIG_SMOKE, "smoke", 4, [p[0], streetGroundY(p[0], p[1]), p[1]], { ...(g ?? {}), expr: f < 1056 ? "smug" : f < S3.YANK + 6 ? "evil" : "grin", look: f >= 1058 && f < 1066 ? 0.6 : 0, crouch: f < SMOKE_RUN[0] ? 0.15 * grip - 0.1 * yank : 0.1,
      tilt: f < SMOKE_RUN[0] ? -8 * yank * (1 - dust) : 5, swaps: [1056 / FPS, (S3.YANK + 6) / FPS], arms }, dir, lotSolids(f)); }
  if (f < S4.ARRIVE[0]) put(out, cam, t, HAWKING, "hawking", 2, LOT_HAWK0[0] + LOT_FWD[0] * 0.3, 0.595 - 1.0 * armRig(HAWKING, 1).HH * SU + 0.02, LOT_HAWK0[1] + LOT_FWD[1] * 0.3, { mode: "sit", chair: 1, seat: 1.0, headTilt: -1.1, tilt: -2, expr: "neutral", noBlob: true }, LOT_FWD);
  // the dust boiling up out of the shaft after the cave-in: a cloud over the mouth that thins out by the time the cops pull in
  if (f >= S3.CAVE) { const fade = 1 - ss(f, 1096, 1130); if (fade > 0.02) for (let i = 0; i < 14; i++) { const u = ss(f, S3.CAVE + i * 0.6, S3.DUST[1]), a = hsh(i * 5 + 2) * 6.283, r = 0.4 + 1.6 * u * hsh(i * 3 + 1), up = Math.max(0, f - S3.DUST[1]) * 0.045;
    out.fx.push({ key: "puff|geyser" + (i % 3), cw: 256, ch: 256, draw: GEYSER, x: SHAFT_C[0] + Math.cos(a) * r, y: 0.3 + 1.4 * u * hsh(i * 7 + 3) + 0.3 * i * u / 14 + up, z: SHAFT_C[1] + Math.sin(a) * r, w: (0.7 + 1.4 * u) * fade, h: (0.6 + 1.2 * u) * fade, soft: true }); } }
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const GEYSER = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(168,136,110,0.85)"); gr.addColorStop(0.6, "rgba(150,120,98,0.5)"); gr.addColorStop(1, "rgba(150,120,98,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };

// ================= SCENE 4: the cops get Hawking =================
const FLASH_BEAM = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,220,0.9)"); gr.addColorStop(0.5, "rgba(255,240,190,0.35)"); gr.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
/** 10: Hawking at the gate; cruiser 1 skids up nose-first; cop A sprints to stand over him with his torch (the questioning: a jabbed
 *  finger, head tilts, no fake lip flap), Hawking's screen gets to "B", "Bi"; cop B comes in with the cuffs and clicks them on his
 *  wrists on "cuff"; after the rig has gone by, A wheels him round the cruiser's nose */
const cops10 = (out: Stage, cam: CamInfo, f: number, t: number, hawk = true) => {
  const [hx, hz] = lotChairAt(f), hd = lotChairDir(f), HHm = armRig(HAWKING, 1).HH * SU, typing = ss(f, 1156, 1162) * (1 - ss(f, 1188, 1194)), cuffed = f >= S4.CUFF - 2;
  const rl = Math.hypot(cam.right.x, cam.right.z) || 1, CP = cuffPose(f, [cam.right.x / rl, cam.right.z / rl]); // note #40: the cuffs (s3set draws them at the same points)
  if (hawk) { const P: V3 = [hx + hd[0] * 0.3, 0.595 - 1.0 * HHm + 0.02, hz + hd[1] * 0.3], wk = ss(f, CUFF.CARRY[0] - 6, CUFF.CARRY[0] + 2);
    const lap = { l: A([-0.25, 0.3], [-0.06, 0.55], "palm"), r: A([0.25, 0.3], [0.06, 0.55], "palm") }, type = { l: A([-0.3, 0.2], [-0.18, 0.42 + 0.03 * Math.sin(f * 2.1)], "point"), r: A([0.3, 0.2], [0.16, 0.42 + 0.03 * Math.cos(f * 2.3)], "point") };
    // his wrists go together in his lap as cop B comes down with the cuffs (the drawn hands sit inside the rings from then on)
    const arms = wk > 0 ? { l: pinBlend(HAWKING, 2, -1, lap.l, pinCv(cam, P, CP.wrists[0]), wk, "fist"), r: pinBlend(HAWKING, 2, 1, lap.r, pinCv(cam, P, CP.wrists[1]), wk, "fist") } : typing > 0.5 ? type : f > 1150 ? lap : undefined; void cuffed;
    put(out, cam, t, HAWKING, "hawking", 2, P[0], P[1], P[2], { mode: "sit", chair: 1, seat: 1.0, headTilt: -1.1 + (f >= S4.CUFF && f < S4.CUFF + 10 ? -3 * Math.sin(((f - S4.CUFF) / 10) * Math.PI) : 0), tilt: -2,
      expr: f < 1140 ? "neutral" : f < S4.CUFF ? "nervous" : "sad", look: f > 1146 && f < 1194 ? -0.45 * typing : 0, pitch: 0.22 * typing, swaps: [1140 / FPS, S4.CUFF / FPS], noBlob: true, arms }, hd); }
  ([[COP_A, "copA", 31], [COP_B, "copB", 32]] as const).forEach(([o, key, i], k) => {
    const kk = k as 0 | 1, [x, z] = copAt(kk, f), inCar = f < S4.OUT[0] + k * 4, gettingOut = !inCar && f < COP_RUN[k][0], running = f >= COP_RUN[k][0] && f < COP_RUN[k][1] + 2;
    const wheeling = k === 0 && f > S4.WHEEL[0], toH = norm([hx - x, hz - z]), v = walkDir((q) => copAt(kk, q), f);
    const g = running ? gait((q) => copRunM(kk, q), COP_RUN[k][0], f, "run", 3.6) : wheeling ? gait((q) => { const c = lotChairAt(q); return Math.hypot(c[0] - LOT_HAWK0[0], c[1] - LOT_HAWK0[1]); }, S4.WHEEL[0], f, "march", 1.0)
      : gettingOut ? gait((q) => { const a = copAt(kk, q), b0 = copAt(kk, S4.OUT[0] + k * 4); return Math.hypot(a[0] - b0[0], a[1] - b0[1]); }, S4.OUT[0] + k * 4, f, "stroll", 1.0) : inCar ? gait((q) => { const c = car1At(q); return Math.hypot(c.x - 50, c.z - 3); }, 962, f, "run", 3.0) : undefined;
    const P: V3 = [x, streetGroundY(x, z), z];
    // A: the torch up at Hawking's face + a jabbing finger on "can't even get one word out"; then hands on the chair's push handles
    // B: the cuffs ready in his near fist, the reach + click onto the wrists (pinned to the 3D cuffs), a smug pat
    let arms: Opt["arms"];
    if (k === 0) { const torch: ArmPose = { ...A([0.42, 0.0], [0.6, -0.12], "fist"), front: true }, jab = A([-0.4, 0.05], [-0.72, -0.05 + 0.04 * Math.sin(f * 0.9)], "point"), ask = ss(f, 1164, 1170) * (1 - ss(f, 1190, 1198));
      const handles = { l: A([-0.3, 0.2], [-0.2, 0.35], "grab"), r: A([0.3, 0.2], [0.2, 0.35], "grab") };
      void torch; arms = wheeling ? handles : { l: mixA(RESTF_L, jab, ask), r: RESTF_R }; }
    else { const ready: ArmPose = { ...A([-0.36, 0.1], [-0.4, 0.32], "fist"), front: true }, hold = (f >= CUFF.SHOW ? 1 : 0) * (1 - ss(f, CUFF.CLICK_A + 3, CUFF.CLICK_A + 11));
      arms = { l: !inCar && hold > 0 ? pinBlend(COP_B, i, -1, ready, pinCv(cam, P, CP.hand), hold, "fist") : running || inCar ? RESTF_L : f > CUFF.CLICK_A ? mixA(ready, RESTF_L, ss(f, CUFF.CLICK_A + 8, CUFF.CLICK_A + 16)) : ready, r: RESTF_R }; } // note #40: his fist stays on cuff A until both are shut
    const dir: P2 = inCar ? [Math.sin(car1At(f).yaw), Math.cos(car1At(f).yaw)] : running ? v : wheeling ? v : turnTo(toH, toLens(cam, x, z), 0.35);
    const op: Opt = { ...(g ?? {}), crouch: inCar ? 1.6 : gettingOut ? 1.6 * (1 - ss(f, S4.OUT[0] + k * 4, S4.OUT[1] + k * 4)) : k === 1 ? 0.35 * ss(f, S4.CUFF - 14, S4.CUFF - 4) * (1 - ss(f, S4.CUFF + 4, S4.CUFF + 12)) : 0.1 * ss(f, 1164, 1172),
      expr: f < S4.CUFF ? "stern" : "smug", headTilt: k === 0 && f > 1166 && f < 1196 ? 8 * Math.sin((f - 1166) * 0.12) : 0, arms, swaps: [S4.CUFF / FPS] };
    if (inCar) put(out, cam, t, o, key, i, x, 0.04, z, op, dir); else fitPut(out, cam, t, o, key, i, P, op, dir, lotSolids(f).filter((s) => !(wheeling && s.name === "chair") && !(gettingOut && s.name === "car1"))); // climbing out of the car: its own body is not a wall
    void FLASH_BEAM; // note #41: the torch halo on his chest read as a weird glow: gone (A questions him with a jabbing finger, hand on his belt)
  });
};
const copsInCars = (out: Stage, cam: CamInfo, f: number, t: number) => cops10(out, cam, f, t, false);

// ================= SCENES 5 + 6: the crew in the rig =================
/** Big Smoke + CJ in / climbing into the rig at pose R (street or yard). Smoke: the wheel in one hand, the other gooning below the
 *  dash out of sight (sheet action 10), a pump that never stops; CJ: calm in the passenger seat. `smoke` / `cj` = local feet points
 *  (seated = on the seat front edge); expressions + extras per beat */
type CrewOpt = { smokeLocal?: V3; smokeSeated?: boolean; cjLocal?: V3; cjSeated?: boolean; smokeExpr?: string; cjExpr?: string; cjLook?: number; smokeLook?: number; smokeArms?: Opt["arms"]; cjArms?: Opt["arms"];
  cjTalk?: [number, number]; smokeDir?: P2; cjDir?: P2; smokeTilt?: number; cjOp?: Opt; noSmoke?: boolean; noCJ?: boolean; smokeHatOff?: boolean };
const crew = (out: Stage, cam: CamInfo, f: number, t: number, R: Rig, o: CrewOpt) => {
  const fw: P2 = [Math.sin(R.yaw), Math.cos(R.yaw)], rollDeg = (-R.roll * 180) / Math.PI * Math.sign(Math.cos(R.yaw) || 1), HHs = armRig(BIG_SMOKE, 1).HH * SU, HHc = armRig(CJ, 1).HH * SU;
  const goon: ArmPose = { ...A([-0.3, 0.35], [-0.06, 0.66], "fist"), smear: 0.3, pump: (f / 6) % 1 } as ArmPose, wheel = A([0.35, 0.05], [0.3, -0.12], "grab");
  if (!o.noSmoke) { const L = o.smokeLocal ?? [SEAT_DRIVER[0], SEAT_DRIVER[1] - 0.9 * HHs, SEAT_DRIVER[2]], seated = o.smokeSeated ?? true, w = rigXf(R, [L[0], seated ? SEAT_DRIVER[1] - 0.9 * HHs : L[1], L[2]]);
    put(out, cam, t, BIG_SMOKE, "smoke", 4, w[0], w[1], w[2], { ...(seated ? { mode: "sit", chair: 1, seat: 0.9 } : {}), expr: (o.smokeExpr ?? "goon") as Opt["expr"], tilt: rollDeg + (o.smokeTilt ?? 1.5 * Math.sin(f * 1.05)), look: o.smokeLook ?? 0,
      arms: o.smokeArms ?? { l: goon, r: wheel }, noBlob: true, ...(o.smokeHatOff ? { hat: null } : {}) } as Opt, o.smokeDir ?? fw); }
  if (!o.noCJ) { const L = o.cjLocal ?? SEAT_PASS, seated = o.cjSeated ?? true, w = rigXf(R, [L[0], seated ? SEAT_PASS[1] - 0.9 * HHc : L[1], L[2]]);
    put(out, cam, t, CJ, "cj", 3, w[0], w[1], w[2], { ...(seated ? { mode: "sit", chair: 1, seat: 0.9 } : {}), expr: (o.cjExpr ?? "neutral") as Opt["expr"], look: o.cjLook ?? 0, tilt: rollDeg, noBlob: true,
      ...(o.cjTalk ? sayIn(f, o.cjTalk) : {}), arms: o.cjArms ?? { l: RESTF_L, r: RESTF_R }, ...(o.cjOp ?? {}) } as Opt, o.cjDir ?? fw); }
};
/** the climb-in at the passenger door: the legs come from climbIn() (note #60: stepped up, over the sill, two steps in, then the
 *  engine's chair-sit 0 -> 1 in place; chair 0 = standing, the pose the closing steps end on); hands up on the frame */
const climbOp = (leg: ReturnType<typeof climbIn>["leg"]): Opt => (leg.mode === "march" ? { mode: "march", phase: leg.phase, stride: leg.stride, crouch: leg.crouch } : { mode: "sit", chair: leg.chair, seat: 0.9 }) as Opt;
const CLIMB_ARMS = (f: number, r0: number, r1: number) => { const k = ss(f, r0, r1); /* let go of the frame: Smoke as he sits, CJ once he is on the floor (note #60 verifier: a hand floated at Smoke) */ return { l: mixA(A([-0.4, -0.3], [-0.45, -0.85], "grab"), RESTF_L, k), r: mixA(A([0.4, -0.25], [0.5, -0.8], "grab"), RESTF_R, k) }; };

/** 11: the lot -> Power St, one take with the cops: Smoke climbs in (1186-1204) and slides over to the wheel (1204-1220), gooning from
 *  then on; CJ arrives and climbs in (1248-1270) "like nothing happened"; the rig pulls off (1300), out of the gate past the cops +
 *  Hawking, left onto Power St, the brake + swerve at the roadblock (1370-1384) */
const getaway11 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const R = streetRig(f), fw: P2 = [Math.sin(R.yaw), Math.cos(R.yaw)], inward: P2 = [-Math.cos(R.yaw), Math.sin(R.yaw)]; // facing into the cab from the passenger door
  const HHs = armRig(BIG_SMOKE, 1).HH * SU, HHc = armRig(CJ, 1).HH * SU;
  const sm0 = climbIn(f, SMOKE_IN[0], SMOKE_IN[1], SMOKE_SLIDE, CAB_SKIN + radiusOf(BIG_SMOKE) + 0.02, SEAT_DRIVER[1] - 0.9 * HHs), cj0 = climbIn(f, CJ_IN[0], CJ_IN[1], undefined, CAB_SKIN + radiusOf(CJ) + 0.02, SEAT_PASS[1] - 0.9 * HHc);
  const cabSol = cabSolids(R); // note #58: CORE §5: the climbers go through fit() against the cab's real (hollow) body
  // Smoke climbing in + sliding across to the wheel; CJ climbing in: drawn on their own until they sit (then crew() draws them)
  if (f >= SMOKE_IN[0] && f < SMOKE_SLIDE[1]) { const w = rigXf(R, sm0.p);
    fitPut(out, cam, t, BIG_SMOKE, "smoke", 4, w, { ...climbOp(sm0.leg), expr: "grin", noBlob: true, arms: f < SMOKE_IN[1] ? CLIMB_ARMS(f, SMOKE_IN[1] - 6, SMOKE_IN[1]) : { l: A([-0.3, 0.2], [-0.4, 0.4], "grab"), r: A([0.35, 0.05], [0.3, -0.12], "grab") } } as Opt, turnTo(inward, fw, ss(f, SMOKE_IN[1] - 6, SMOKE_SLIDE[0] + 4)), cabSol); }
  if (f >= CJ_IN[0] && f < CJ_IN[1]) { const w = rigXf(R, cj0.p);
    fitPut(out, cam, t, CJ, "cj", 3, w, { ...climbOp(cj0.leg), expr: "neutral", noBlob: true, arms: CLIMB_ARMS(f, CJ_IN[0] + 0.43 * (CJ_IN[1] - CJ_IN[0]), CJ_IN[0] + 0.62 * (CJ_IN[1] - CJ_IN[0])) } as Opt, turnTo(inward, fw, ss(f, CJ_IN[1] - 8, CJ_IN[1])), cabSol); }
  const pump = f > S5.GO + 4 ? 1 : 0;
  crew(out, cam, f, t, R, { noSmoke: f < SMOKE_SLIDE[1], noCJ: f < CJ_IN[1], smokeExpr: f < 1290 ? "grin" : "goon", cjExpr: f < 1330 ? "neutral" : "smug", cjLook: f > 1285 && f < 1302 ? 0.5 * ss(f, 1285, 1291) * (1 - ss(f, 1295, 1302)) : 0,
    smokeTilt: 1.5 * Math.sin(f * 1.05) * (0.6 + 0.4 * pump) + (f >= CRASH ? 9 * Math.exp(-(f - CRASH) / 7) * Math.sin((f - CRASH) * 0.7) : 0) });
  if (f < 1430) cops10(out, cam, f, t);
  if (f >= 1320) roadblock(out, cam, f, t, R);
  // exhaust: two puffs out of the stacks on the start-up + a trail while it pulls away
  if (f >= S5.GO - 6 && f < S5.GO + 40) for (let i = 0; i < 8; i++) { const a = (f - (S5.GO - 6) + i * 5) % 40, u = a / 40, s = rigXf(R, [i % 2 ? 1.05 : -1.05, 4.75 + u * 2.2, -2.15 - u * 1.5]);
    out.fx.push({ key: "puff|exh" + (i % 2), cw: 256, ch: 256, draw: SMOKE_PUFF, x: s[0], y: s[1], z: s[2], w: 0.35 + 1.2 * u, h: 0.35 + 1.2 * u, soft: true }); }
};
/** note #42: the roadblock: three cops on the sidewalks either side fire their revolvers at the rig as it comes (muzzle flashes, a
 *  kick per shot, sparks where the rounds hit the cab), duck and cover as it smashes through (sparks, glass, dust at the impact) */
const MUZZLE = (p: Pen) => { p.poly([[64, 0], [76, 48], [128, 64], [76, 80], [64, 128], [52, 80], [0, 64], [52, 48]], "#ffe680", 0); p.ell(64, 64, 20, 20, "#fffbe8", 0); };
const roadblock = (out: Stage, cam: CamInfo, f: number, t: number, R: Rig) => {
  const rl = Math.hypot(cam.right.x, cam.right.z) || 1, rx = cam.right.x / rl, rz = cam.right.z / rl, T = rigXf(R, [0, 2.0, 1.0]);
  RB_COPS.forEach(([x, z], i) => {
    const o = i % 2 ? COP_B : COP_A, P: V3 = [x, streetGroundY(x, z), z], s = Math.sign((T[0] - x) * rx + (T[2] - z) * rz) || 1, HHm = armRig(o, 1).HH * SU;
    const duck = ss(f, CRASH - 6, CRASH - 1), period = 7 + i, g = (f - 1338 - i * 3) % period, firing = f >= 1338 + i * 3 && f < CRASH - 5, shot = firing && g < 2, kick = firing ? Math.exp(-g / 2) : 0;
    const gun: ArmPose = { ...A([s * 0.42, 0.02 - 0.08 * kick], [s * 0.9, -0.06 - 0.16 * kick], "revolver"), front: true }, cover = { l: A([-0.35, -0.3], [-0.12, -0.78], "palm"), r: A([0.35, -0.3], [0.12, -0.78], "palm") };
    const aimArm = mixA(gun, s > 0 ? cover.r : cover.l, duck), other = mixA(s > 0 ? RESTF_L : RESTF_R, s > 0 ? cover.l : cover.r, duck);
    const dir = turnTo(norm([T[0] - x, T[2] - z]), toLens(cam, x, z), 0.35);
    put(out, cam, t, o, "rbCop" + i, 40 + i, P[0], P[1], P[2], { expr: f < CRASH - 6 ? "angry" : "shock", crouch: 0.2 + 1.3 * duck, tilt: s * 3 * kick, swaps: [(CRASH - 6) / FPS],
      arms: s > 0 ? { l: other, r: aimArm } : { l: aimArm, r: other } } as Opt, dir);
    if (shot) { const k = 0.9 * HHm + 0.3; out.fx.push({ key: "glowHalo|muzzle", cw: 128, ch: 128, draw: MUZZLE, x: x + rx * s * k, y: P[1] + 1.2, z: z + rz * s * k, w: 0.4, h: 0.4, soft: true }); }
    // the round strikes the cab 2 f later: a spark on the grille / windshield frame
    if (firing && g >= 2 && g < 5) { const h = hsh(Math.floor((f - 1338) / period) * 7 + i * 13), q = rigXf(R, [-0.9 + 1.8 * h, 1.4 + 1.4 * hsh(h * 31 + i), 3.62]);
      out.fx.push({ key: "glowHalo|hit", cw: 256, ch: 256, draw: SPARK, x: q[0], y: q[1], z: q[2], w: 0.28 * (1 - (g - 2) / 3), h: 0.28 * (1 - (g - 2) / 3), soft: true }); }
  });
  // the smash: sparks, glass and dust bursting off the nose and the cruisers' flanks
  const g = f - CRASH; if (g >= 0 && g < 20) for (let i = 0; i < 18; i++) { const a = hsh(i * 11 + 3), b = hsh(i * 5 + 9), u = g / 20, kind = i % 3;
    const x0 = ROADBLOCK_X + 1.0, vx = -(0.4 + 0.9 * a), vz = (b - 0.5) * 1.4, vy = 0.25 + 0.5 * hsh(i * 3 + 1);
    out.fx.push({ key: kind === 0 ? "glowHalo|crashSpark" : kind === 1 ? "puff|glass" : "puff|crashDust", cw: kind === 1 ? 128 : 256, ch: kind === 1 ? 128 : 256, draw: kind === 0 ? SPARK : kind === 1 ? RB_GLASS : DUST,
      x: x0 + vx * g * 0.5, y: Math.max(0.05, 1.2 + vy * g * 0.5 - 0.02 * g * g), z: 2.0 + vz * g * 0.5, w: kind === 2 ? 0.6 + 2.2 * u : kind === 1 ? 0.12 : 0.22 * (1 - u), h: kind === 2 ? 0.5 + 1.8 * u : kind === 1 ? 0.12 : 0.22 * (1 - u), soft: true, rot: g * 0.4 * (a - 0.5) }); }
  // note #48: the smashed cruisers burn: a fire glow on the flipped one + smoke boiling up the road ahead of the rig (the lens drives into it)
  if (g >= 3) { const c2 = roadblockCar(2, f), fl = 1 + 0.15 * Math.sin(f * 1.7) + 0.1 * Math.sin(f * 3.1);
    out.fx.push({ key: "glowHalo|wreckFire", cw: 256, ch: 256, draw: SPARK, x: c2.x, y: 1.0 + c2.y, z: c2.z, w: 2.6 * fl * ss(f, CRASH + 3, CRASH + 7) * (1 - ss(f, SMOKE_CUT - 7, SMOKE_CUT - 3)), h: 2.2 * fl * ss(f, CRASH + 3, CRASH + 7) * (1 - ss(f, SMOKE_CUT - 7, SMOKE_CUT - 3)), soft: true });
    // the thrown cruiser is swallowed by its own smoke before the street -> yard cut (no car vanishing at the cut)
    { const k2 = ss(f, SMOKE_CUT - 7, SMOKE_CUT - 2); if (k2 > 0.01 && f < SMOKE_CUT) { const to = norm3([cam.pos.x - c2.x, cam.pos.y - 1 - c2.y, cam.pos.z - c2.z]);
      for (let j = 0; j < 5; j++) { const a = hsh(j * 29 + 4) - 0.5, b = hsh(j * 31 + 9) - 0.5, w = (2.6 + 0.8 * hsh(j)) * k2;
        out.fx.push({ key: "puff|wipe" + (j % 2), cw: 256, ch: 256, draw: WIPE_PUFF, x: c2.x + to[0] * 1.6 + a * 2.2, y: 1.0 + c2.y + to[1] * 1.6 + b * 1.6, z: c2.z + to[2] * 1.6 + b * 2.2, w, h: w, rot: j * 2.1 }); } } }
    for (let i = 0; i < 12; i++) { const a = hsh(i * 17 + 2), b = hsh(i * 23 + 7), u = Math.min(1, (g - 3) / 14);
      out.fx.push({ key: "puff|wreck" + (i % 2), cw: 256, ch: 256, draw: WIPE_PUFF, x: ROADBLOCK_X - 2 - 12 * a * u, y: 0.8 + 3.2 * b * u, z: -3 + 8 * hsh(i * 5 + 1), w: 1.2 + 3.8 * u, h: 1.2 + 3.8 * u, rot: a * 6 + g * 0.03 }); } }
};
const ROADBLOCK_X = -54;
/** note #48: the wreck's smoke (lit orange from under by the burning cruisers) and the wipe that hides the street -> yard hard cut:
 *  the cloud rolls at the lens and fills the frame in ~4 f (SMOKE_CUT - 1 and SMOKE_CUT fully covered, in both worlds), then tears
 *  open from the middle through puff-shaped holes over 6 f onto the rig still driving (ref2 smoke-puff wipe: in 3 f, out 3-5 f) */
const WIPE_PUFF = (p: Pen) => { const g = p.g, L: [number, number, number][] = [[128, 140, 70], [80, 150, 48], [176, 150, 50], [100, 104, 50], [156, 100, 54], [128, 70, 44], [62, 118, 34], [196, 116, 36], [128, 186, 48]];
  // a cartoon smoke puff (ref2: solid lumpy shapes, a lit top, a fire-warm underside), solid inside so a few of them close the frame
  const lob = (c: string, dx: number, dy: number, k: number) => { g.fillStyle = c; for (const [x, y, r] of L) { g.beginPath(); g.arc(x + dx, y + dy, r * k, 0, 6.283); g.fill(); } };
  lob("#2b2626", 0, 0, 1); lob("#7c4228", 0, 9, 0.8); lob("#453d3c", -4, -6, 0.86); lob("#625855", -8, -12, 0.62); };
const smokeWipe = (out: Stage, id: number, f: number) => {
  // verifier round 1: the truck stays in frame the whole time. The cloud now rides AROUND the rig (truck-local, so it is the same
  // picture in both worlds: the street lens and the yard lens sit at the same truck-local offsets at the cut) plus a far wall behind
  // it; only the road and the sky behind the truck vanish into smoke, the cab + trailer drive on through it
  const C = SMOKE_CUT; if (f < C - 9 || f > C + 16) return;
  const yard = keyOf(id) === "yard", P = yard ? { x: PL.yard[0] + 0.2, z: yardTruckZ(f), yaw: Math.PI } : streetTruck(f).truck, y0 = yard ? RAIL_Y : 0.04;
  const kin = (i: number) => ss(f, C - 9 + 3 * hsh(i * 3 + 1), C - 3 + 2 * hsh(i * 3 + 1)), kout = (i: number) => 1 - ss(f, C + 1 + 7 * hsh(i * 5 + 2), C + 8 + 8 * hsh(i * 5 + 2));
  let i = 0;
  for (const x of [-11, -8, -5.4, -3.2, 0, 1.7, 2.3, 3.5, 4.8, 6.2, 7.6]) for (let z = -22; z <= 34; z += 2.4) {
    if (x === 0 && z < 6) continue; // never on the rig itself
    const near = x > 1, a = hsh(i * 7 + 3), b = hsh(i * 11 + 5), c = Math.min(kin(i), kout(i)); i++; if (c < 0.02) continue;
    // lens side: low (tops <= ~2 m beside the rig, so the cab + trailer stay clear above them), rising away from the rig; far side: tall
    const w = (x === 1.7 ? 1.7 : near ? 2.6 + 0.4 * (x - 2.3) + 0.6 * a : 4.4 + 2.0 * a) * (0.3 + 0.7 * c), q = onTruck(P, x + (x === 1.7 ? 0 : (b - 0.5) * 0.8), (x === 1.7 ? 0.45 : near ? 0.5 + 0.35 * (x - 2.3) : w * 0.4) + (1 - c) * 0.6, z + (a - 0.5) * 1.2, y0);
    out.fx.push({ key: "puff|wipe" + (i % 2), cw: 256, ch: 256, draw: WIPE_PUFF, x: q[0], y: q[1], z: q[2], w, h: w, rot: (a - 0.5) * 3 + f * 0.03 * (b - 0.5) }); }
  const k = camAt(id, f), Pc = k.pos, Fv = norm3([k.look[0] - Pc[0], k.look[1] - Pc[1], k.look[2] - Pc[2]]), rl = Math.hypot(Fv[2], Fv[0]) || 1, R: V3 = [-Fv[2] / rl, 0, Fv[0] / rl];
  const U: V3 = [R[1] * Fv[2] - R[2] * Fv[1], R[2] * Fv[0] - R[0] * Fv[2], R[0] * Fv[1] - R[1] * Fv[0]], hH = 50 * Math.tan((k.fov * Math.PI) / 360);
  // a few puffs close to the lens down the left side only (the road beside the cab, the thrown cruiser) round the cut; the rig sits
  // centre-right, clear of them
  for (let j = 0; j < 12; j++) { const c = ss(f, C - 4, C - 2) * (1 - ss(f, C + 1 + (j % 6), C + 6 + (j % 6))); if (c < 0.02) continue; const d = 7 + 1.5 * hsh(j * 7), hh = d * Math.tan((k.fov * Math.PI) / 360), sx = -0.75 + 0.45 * (j % 2) + 0.1 * hsh(j), sy = -0.95 + 0.34 * Math.floor(j / 2), w = hh * 0.85 * (0.4 + 0.6 * c);
    out.fx.push({ key: "puff|wipe" + (j % 2), cw: 256, ch: 256, draw: WIPE_PUFF, x: Pc[0] + Fv[0] * d + R[0] * sx * hh * 0.5625 + U[0] * sy * hh, y: Pc[1] + Fv[1] * d + U[1] * sy * hh, z: Pc[2] + Fv[2] * d + R[2] * sx * hh * 0.5625 + U[2] * sy * hh, w, h: w, rot: j * 1.7 }); }
  // verifier round 2 (LOW): the right-hand corners (a tower in the sky, the street/yard ground under the rig) changed at the cut: four
  // corner puffs over them, clear of the cab in the middle of the right third
  for (let j = 0; j < 4; j++) { const c = ss(f, C - 4, C - 2) * (1 - ss(f, C + 2 + j, C + 7 + j)); if (c < 0.02) continue; const d = 7.5 + hsh(j * 13), hh = d * Math.tan((k.fov * Math.PI) / 360), sx = j % 2 ? 0.85 : 0.55, sy = j < 2 ? 0.95 : -0.98, w = hh * 0.7 * (0.4 + 0.6 * c);
    out.fx.push({ key: "puff|wipe" + (j % 2), cw: 256, ch: 256, draw: WIPE_PUFF, x: Pc[0] + Fv[0] * d + R[0] * sx * hh * 0.5625 + U[0] * sy * hh, y: Pc[1] + Fv[1] * d + U[1] * sy * hh, z: Pc[2] + Fv[2] * d + R[2] * sx * hh * 0.5625 + U[2] * sy * hh, w, h: w, rot: j * 2.3 + 1 }); }
  // the far wall (sky + horizon behind everything), camera-relative ~50 m out
  for (let j = 0; j < 15; j++) { const c = Math.min(kin(j + 90), kout(j + 90)); if (c < 0.02) continue; const sx = ((j % 3) - 1) * 0.75, sy = (Math.floor(j / 3) - 2) * 0.45, w = hH * 1.25 * c, d = 50 + 4 * hsh(j);
    out.fx.push({ key: "puff|wipe" + (j % 2), cw: 256, ch: 256, draw: WIPE_PUFF, x: Pc[0] + Fv[0] * d + R[0] * sx * hH * 0.5625 + U[0] * sy * hH, y: Pc[1] + Fv[1] * d + U[1] * sy * hH, z: Pc[2] + Fv[2] * d + R[2] * sx * hH * 0.5625 + U[2] * sy * hH, w, h: w, rot: j }); }
};
const norm3 = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const RB_GLASS = (p: Pen) => { p.poly([[64, 10], [100, 70], [70, 118], [30, 60]], "#cfe8ff", 3); };
const SMOKE_PUFF = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(70,66,72,0.55)"); gr.addColorStop(1, "rgba(70,66,72,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };

// ---- the yard's solids (yard-local + PL.yard): the cab (until the hit), the trailer, the crossing signal masts
const yardSolids = (f: number): Solid[] => { const X = PL.yard[0], sh = (s: Solid): Solid => (s.kind === "box" ? { ...s, c: [s.c[0] + X, s.c[1], s.c[2]] } : { ...s, c: [s.c[0] + X, s.c[1], s.c[2]] });
  const tr = yardTrailer(f), tc = rigXf(tr, [0, 2.65, -7.15]);
  return [...(f < S6.HIT ? truckSolids(yardRig(f), false) : []), box("trailer", tc[0], tc[1], tc[2], 1.32, 1.45, 8.05, Math.PI),
    { kind: "cyl", name: "sigA", c: [-5.2, 0, 3.6], r: 0.2, y1: 4.5 } as Solid, { kind: "cyl", name: "sigB", c: [5.2, 0, -3.6], r: 0.2, y1: 4.5 } as Solid].map(sh); };
/** 12: the yard: down the road through the crossing arm, onto the tracks, the stop (CJ starts telling him to stop on "CJ tells") */
const yard12 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f >= 1474) { scene6(out, cam, f, t); return; }
  const R0 = yardRig(f), R: Rig = { ...R0, x: R0.x + PL.yard[0] };
  crew(out, cam, f, t, R, { smokeExpr: "goon", cjExpr: f < 1440 ? "neutral" : "sly", cjLook: f > 1440 ? 0.3 * ss(f, 1440, 1448) : 0 });
  const g = f - ARM_HIT_F; if (g >= 0 && g < 18) for (let i = 0; i < 10; i++) { const a = hsh(i * 9 + 4) * 6.283, u = g / 18; out.fx.push({ key: "puff|chip" + (i % 2), cw: 256, ch: 256, draw: i % 2 ? DUST : CRUMB, x: PL.yard[0] - 1.6 + Math.cos(a) * 2.2 * u, y: 1.0 + 1.6 * u * hsh(i) - 2.5 * u * u, z: 3.6 + Math.sin(a) * 1.4 * u - 1.2 * u, w: 0.06 + 0.12 * (i % 2) * u, h: 0.06 + 0.1 * (i % 2) * u, soft: true }); }
};
const HEADLIGHT = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.25, "rgba(255,246,210,0.85)"); gr.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const SPARK = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,200,1)"); gr.addColorStop(0.4, "rgba(255,170,60,0.9)"); gr.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
/** scene 6 (yard): CJ tells Smoke to stop + points out of his window (talking), takes the keys, hops out, tiptoes to the fifth wheel
 *  (a finger to his lips to the lens on "quietly"), pulls the release; walks back, the fob (Smoke yanks his door, locked), steps up
 *  on the cab step face to face: "you set up my mom, bitch", steps down and strolls off the line to the trailer with a salute over his
 *  shoulder on "say hi to her for me"; the train; the climb; the seat on the roof edge */
/** a truck-local direction (x across, z forward) in the world */
const rigFwd = (R: Rig, d: P2): P2 => { const a = rigXf(R, [0, 0, 0]), b = rigXf(R, [d[0], 0, d[1]]); return norm([b[0] - a[0], b[2] - a[2]]); };
const scene6 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const X = PL.yard[0], R0 = yardRig(f), R: Rig = { ...R0, x: R0.x + X }, hit = f >= S6.HIT;
  // after yanking his own (locked) door Smoke slides across the seat to the passenger window, face to face with CJ for the line
  const slide = ss(f, S6.SLIDE[0], S6.SLIDE[1]), sLocal: V3 = [lerp(SEAT_DRIVER[0], 0.32, slide), 0, SEAT_DRIVER[2]];
  const toCJ = (): P2 => { const c = cjYard(f), s = rigXf(R, sLocal); return norm([c[0] + X - s[0], c[2] - s[2]]); };
  // ---- Smoke: gooning; a glance at CJ when he talks; the yank on the locked door (1646-1672: his near hand on the handle side, the
  // body lurching); shock to the window on CJ's line; the horn: he looks down the line; after the hit he rides the cab, still gooning
  const yank = f >= S6.YANK[0] && f < S6.YANK[1] ? Math.abs(Math.sin((f - S6.YANK[0]) * 0.7)) : 0;
  const sExpr = f < S6.FOB ? "goon" : f < S6.LINE[0] ? "nervous" : f < 1752 ? "shock" : hit && f >= CAB_LAND + 4 ? "goon" : "shock";
  const sDir: P2 = f >= S6.LINE[0] - 8 && f < 1756 ? turnTo([0, -1], toCJ(), ss(f, S6.LINE[0] - 8, S6.LINE[0])) : f >= 1752 && f < S6.HIT ? turnTo([0, -1], [-1, 0], ss(f, 1752, 1758)) : [0, -1];
  const goon: ArmPose = { ...A([-0.3, 0.35], [-0.06, 0.66], "fist"), smear: 0.3, pump: (f / (hit ? 4 : 6)) % 1 } as ArmPose;
  const win = smokeWindow(f);
  if (win > 0.01) { // notes #45/#46: wedged in the passenger window, fighting to get out
    const HHs = armRig(BIG_SMOKE, 1).HH * SU, wig = Math.sin(f * 0.85), h = smokeHeave(f), hp = Math.max(0, h), set = ss(f, 1676, 1682) * (1 - ss(f, 1736, 1741));
    // note #46: head + shoulders OUT of the window: the card stands just outside the door skin (x 1.36; the skin is 1.16-1.22) and the
    // depth-only panel s6set hsWinOcc hides his belly below the sill; he shoves outward (+x) and up on each heave
    const L: V3 = [lerp(0.32, 1.36, win) + 0.07 * hp * win, lerp(1.32, 2.36 - 2.5 * HHs, win) + 0.09 * h * win, lerp(0.56, 0.47, win) + 0.03 * wig * win], w = rigXf(R, L);
    const flail = (sd: 1 | -1, ph: number): ArmPose => A([sd * 0.48, -0.2], [sd * (0.78 + 0.1 * Math.sin(f * 0.9 + ph)), -0.62 + 0.2 * Math.sin(f * 0.7 + ph)], "open");
    // both palms planted on the sill, elbows out: they straighten as he shoves himself up, bend as he slips back
    const push = (sd: 1 | -1): ArmPose => ({ ...A([sd * (0.8 - 0.1 * hp), 0.05 + 0.1 * hp], [sd * 0.5, 0.42 + 0.12 * hp], "palm"), front: true });
    const moving = win > 0.02 && win < 0.98; // scrambling across the seat to the window and back: real steps, never a slide
    put(out, cam, t, BIG_SMOKE, "smoke", 4, w[0], w[1], w[2], { ...(moving ? { mode: "march", phase: ((win * 0.8) / 0.56) % 1, stride: 0.55 } : {}), expr: f < 1690 ? "strain" : "beg", crouch: 0.35 + 0.12 * Math.max(0, -h), tilt: 5 * wig * (1 - 0.5 * hp), headUp: 0.04 * hp, noBlob: true,
      sx: 1 - 0.06 * hp + 0.05 * Math.max(0, -h), sy: 1 + 0.04 * hp, arms: { l: mixA(flail(-1, 0), push(-1), set), r: mixA(flail(1, 1.7), push(1), set) }, swaps: [1690 / FPS] } as Opt, turnTo(rigFwd(R, [1, 0]), toCJ(), 0.3)); // mostly out of the window (to the lens) so both palms on the sill read
    // sweat flying off his head at the top of each shove
    const u = ((f - 1680) % 18) / 18; if (f >= 1680 && f < 1738 && u >= 0.45) { const g = (u - 0.45) * 18, head = rigXf(R, [L[0], L[1] + 2.75 * HHs, L[2]]);
      for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, vx = 0.04 + 0.03 * hsh(i * 3 + Math.floor((f - 1680) / 18)), vy = 0.05 + 0.03 * hsh(i * 7);
        out.fx.push({ key: "fx|sweat", cw: 64, ch: 96, draw: SWEAT, x: head[0], y: head[1] + vy * g - 0.006 * g * g, z: head[2] + sd * vx * g, w: 0.06, h: 0.09 }); } }
  }
  crew(out, cam, f, t, R, { noCJ: true, noSmoke: win > 0.01, smokeHatOff: f >= S6.HIT + 2, smokeLocal: sLocal, smokeExpr: sExpr, smokeDir: sDir, smokeLook: f >= 1752 && f < S6.HIT ? -0.6 : 0, smokeTilt: hit ? 4 * Math.sin((f - S6.HIT) * 0.8) * (1 - ss(f, CAB_LAND + 10, CAB_LAND + 30)) : yank ? 6 * yank : 1.2 * Math.sin(f * 1.05),
    smokeArms: { l: yank ? A([0.4, 0.1], [0.85 - 0.1 * yank, 0.15], "grab") : slide > 0 && slide < 1 ? A([-0.4, 0.1], [-0.6, 0.25], "palm") : goon, r: slide > 0.5 && f < S6.HIT ? A([0.35, -0.1], [0.45, -0.35], "palm") : A([0.35, 0.05], [0.3, -0.12], "grab") } });
  // ---- CJ
  const HHc = armRig(CJ, 1).HH * SU;
  if (f < S6.HOP[0]) { const pt = ss(f, 1488, 1496) * (1 - ss(f, 1526, 1532)), keys = ss(f, S6.KEYS[0], S6.KEYS[0] + 6), ign = rigXf(R, [0, 2.05, 1.05]);
    const S = rigXf(R, [SEAT_PASS[0], SEAT_PASS[1] - 0.9 * HHc, SEAT_PASS[2]]), P: V3 = S;
    const keysPose: ArmPose = { ...A([-0.4, -0.2], [-0.45, -0.55], "revolver"), coat: 0.4 * Math.sin(f * 0.4) }, reachIgn = ss(f, S6.KEYS[0] - 6, S6.KEYS[0]) * (1 - ss(f, S6.KEYS[0] + 2, S6.KEYS[0] + 8));
    const l = reachIgn > 0.01 ? pinBlend(CJ, 3, -1, RESTF_L, pinCv(cam, P, ign), reachIgn) : mixA(RESTF_L, keysPose, keys);
    crew(out, cam, f, t, R, { noSmoke: true, cjExpr: "sly", cjTalk: [1476, 1532], cjDir: turnTo([0, -1], toLens(cam, S[0], S[2]), 0.25), cjLook: -0.3 * pt,
      cjArms: { l, r: mixA(RESTF_R, A([0.45, -0.05], [0.95, -0.15], "point"), pt) } }); }
  else { const [x, y, z] = cjYard(f), P: V3 = [x + X, y, z];
    const at = (k: number) => cjYard(k), moving = (f >= S6.WALK[0] && f < S6.WALK[1] + 2) || (f >= S6.TO_WIN[0] && f < S6.TO_WIN[1] + 2) || (f >= S6.AWAY[0] && f < S6.AWAY[1] + 2);
    const seg0 = f < S6.TO_WIN[0] ? S6.WALK[0] : f < S6.AWAY[0] ? S6.TO_WIN[0] : S6.AWAY[0];
    const stepUp = -1; // note #45: no step up onto the cab any more
    const g = stepUp >= 0 ? { mode: "march" as Opt["mode"], phase: 0.5 * stepUp, stride: 0.6 } : f < S6.HOP[0] + 7 ? { mode: "sit" as Opt["mode"], chair: 1 - ss(f, S6.HOP[0], S6.HOP[0] + 7), seat: 0.9 } : f < S6.HOP[1] ? { mode: "march" as Opt["mode"], phase: 0.5 + ((f - S6.HOP[0] - 7) / 22) % 1, stride: 0.7 } : moving ? gait((k) => { let m = 0; for (let q = seg0 + 1; q <= k; q++) { const a = at(q - 1), b = at(q); m += Math.hypot(b[0] - a[0], b[2] - a[2]); } return m; }, seg0, f, "stroll", 1.3) : undefined;
    const kL = knobAt(f), knob: V3 = [kL[0] + X, kL[1], kL[2]], sill = rigXf(R0, [1.16, 2.12, 0.55]), climbing = f >= S6.CLIMB[0] && f < S6.CLIMB[1], sitK = ss(f, S6.SIT[0], S6.SIT[1]), seated = sitK > 0.5;
    const unseat = f < S6.HOP[0] + 7 ? 1 - ss(f, S6.HOP[0], S6.HOP[0] + 7) : 0; // off the seat: the chair-sit ramps 1 -> 0 (standing) before the hop
    const tiptoe = f >= S6.WALK[0] && f < S6.GRAB[0], shh = ss(f, S6.SHH[0], S6.SHH[0] + 5) * (1 - ss(f, S6.SHH[1] - 5, S6.SHH[1]));
    const grab = ss(f, S6.GRAB[0], S6.GRAB[1]) * (1 - ss(f, S6.HOSE[1], S6.HOSE[1] + 6)), pull = ss(f, S6.PULL[0], S6.PULL[1]);
    const fob = ss(f, S6.FOB - 8, S6.FOB - 2) * (1 - ss(f, S6.FOB + 12, S6.FOB + 20)), atDoor = f >= S6.TO_WIN[1] && f < S6.AWAY[0], salute = ss(f, S6.SALUTE[0], S6.SALUTE[0] + 5) * (1 - ss(f, S6.SALUTE[1] - 5, S6.SALUTE[1]));
    const keysPose: ArmPose = { ...A([0.4, 0.2], [0.42, 0.5], "revolver"), coat: 0.3 * Math.sin(f * 0.35) };
    let l: ArmPose = RESTF_L, r: ArmPose = f < S6.AWAY[0] ? keysPose : RESTF_R;
    if (tiptoe) { l = A([-0.42, 0.05], [-0.5, -0.05], "open"); }
    if (shh > 0) r = mixA(r, A([0.25, 0.1], [0.06, -0.42], "point"), shh);
    if (grab > 0) l = pinBlend(CJ, 3, -1, l, pinCv(cam, P, knob), grab, "grab");
    if (fob > 0) r = mixA(r, { ...A([0.42, -0.1], [0.66, -0.4], "revolver"), coat: 0 }, fob);
    if (atDoor) { void sill; r = mixA(r, A([0.42, -0.1], [0.66, -0.32 + 0.04 * Math.sin(f * 0.5)], "point"), ss(f, 1688, 1694) * (1 - ss(f, 1708, 1714))); } // a finger up at Smoke on "my mom"
    if (salute > 0) r = mixA(r, A([0.42, -0.25], [0.26, -0.84], "open"), salute);
    if (climbing) { const rg = armRig(CJ, seedOf(3)); const arm = (h: 0 | 1): ArmPose => { const sd = h ? 1 : -1, S = rg.S(sd), gy = groundY(CJ_LADDER[0], CJ_LADDER[1]), Hy = 975 - (gy + cjClimbHand(f, h) - y) / SU, reach = cjClimbReach(f, h);
      const hy = (Hy - S[1]) / rg.HH; return { ...A([sd * (0.44 + 0.12 * reach), Math.min(hy, 0) * 0.5 - 0.05], [sd * (0.36 + 0.06 * reach), hy], "fist"), front: false }; }; l = arm(0); r = arm(1); }
    if (seated) { l = A([-0.42, 0.25], [-0.55, 0.55], "palm"); r = A([0.42, 0.25], [0.55, 0.55], "palm"); }
    const v = walkDir(at, f), toTruck: P2 = [1, 0], lensDir = toLens(cam, P[0], P[2]);
    let dir: P2 = moving ? v : f < S6.HOP[1] ? turnTo([-1, 0], v, ss(f, S6.HOP[1] - 6, S6.HOP[1])) : f < S6.TO_WIN[0] ? turnTo(norm([knob[0] - x, knob[2] - z]), lensDir, 0.3) : atDoor ? turnTo(norm([rigXf(R, [1.0, 2.5, 0.5])[0] - P[0], rigXf(R, [1.0, 2.5, 0.5])[2] - P[2]]), lensDir, 0.45) : [0, 1]; void toTruck;
    if (shh > 0) dir = turnTo(dir, lensDir, 0.6 * shh);
    if (f >= S6.AWAY[0] && f < S6.AWAY[1] && salute > 0) dir = turnTo(dir, lensDir, 0.25 * salute);
    if (f >= S6.AWAY[1] && f < S6.CLIMB[0]) dir = turnTo([0, 1], [-1, 0], ss(f, 1764, 1770) * (1 - ss(f, 1772, 1778))); // waits at the ladder, a glance down the line at the train
    if (climbing) dir = [0, 1];
    if (f >= S6.CLIMB[1]) dir = turnTo([0, 1], norm([0.6, -0.8]), ss(f, S6.CLIMB[1], S6.SIT[0] + 4));
    const expr = f < S6.GRAB[0] ? "sly" : f < S6.LINE[0] ? "smug" : f < S6.DOWN[0] ? "stern" : climbing ? "strain" : "smug";
    void unseat;
    const op: Opt = { ...(g ?? {}), ...(climbing ? { mode: "march", phase: (cjClimbU(f) / 2) % 1, stride: 0.55, facing: 0, pull: 1.1 } : {}), ...(f >= S6.SIT[0] ? { mode: "sit", chair: sitK, seat: 0.9 } : {}), ...(f >= S6.CLIMB[1] ? { pull: 1.1 } : {}), /* note #47: seated on the front edge the card stood behind the front wall (legs inside it): the same 1.1 m pull as the climb (identical picture, nearer depth) keeps the hanging legs in front of the wall */
      expr: expr as Opt["expr"], crouch: tiptoe ? 0.45 : 0.35 * grab - 0.1 * pull, tilt: tiptoe ? 4 * Math.sin(f * 0.5) : -6 * pull,
      look: f >= S6.HIT - 4 && f < S6.HIT + 12 ? 0.5 : seated ? (f < 1872 ? 0.45 : 0.15 * Math.sin(f * 0.05)) : 0, headUp: 0.03 * salute,
      ...(f >= S6.LINE[0] - 1 && f < S6.DOWN[0] ? sayIn(f, S6.LINE) : {}), ...(f >= S6.SAYHI[0] - 1 && f < S6.SAYHI[1] + 1 ? sayIn(f, S6.SAYHI) : {}),
      swaps: [S6.GRAB[0] / FPS, S6.LINE[0] / FPS, S6.DOWN[0] / FPS, S6.CLIMB[0] / FPS, S6.CLIMB[1] / FPS], arms: { l, r }, noBlob: seated || climbing };
    // sitting down on the roof's front edge: the feet drop by 0.9 HH (seated card) and slide forward onto the edge as the chair ramps
    const yFit = y - 0.9 * HHc * sitK, zFit = P[2] + (CJ_ROOF[2] - P[2]) * sitK;
    if (climbing || f >= S6.CLIMB[1] || f < S6.HOP[1]) put(out, cam, t, CJ, "cj", 3, P[0], yFit, zFit, op, dir); else fitPut(out, cam, t, CJ, "cj", 3, P, op, dir, yardSolids(f)); }
  // ---- the fob lock: two amber flashes on the cab's marker blinkers
  // note #44 ("this locking flash is sloppy"): the 1 m glow balls over the windows are gone; the cab's own amber blinkers (fender tips +
  // under the mirrors, s6set lights their lenses) flash twice with a small tight halo each, like a real car locking
  { const g = f - S6.FOB; if (g >= 0 && g < 12 && Math.floor(g / 3) % 2 === 0) for (const p of [[1.22, 1.42, 3.05], [-1.22, 1.42, 3.05], [1.48, 2.26, 1.26], [-1.48, 2.26, 1.26]] as V3[]) { const w = rigXf(R, p);
    out.fx.push({ key: "glowHalo|fob", cw: 256, ch: 256, draw: SPARK, x: w[0], y: w[1], z: w[2], w: 0.24, h: 0.24, soft: true }); } }
  // ---- the kingpin lets go: grit off the fifth wheel as the trailer settles onto its legs
  { const g = f - S6.DROP; if (g >= 0 && g < 16) for (let i = 0; i < 6; i++) { const a = hsh(i * 3 + 1), u = g / 16; out.fx.push({ key: "puff|kp" + (i % 2), cw: 256, ch: 256, draw: DUST, x: X - 0.9 + (a - 0.5) * 1.2 * u, y: RAIL_Y + 1.1 + 0.4 * u, z: 3.6 + (hsh(i * 7) - 0.5) * 1.0 * u, w: 0.2 + 0.5 * u, h: 0.2 + 0.5 * u, soft: true }); } }
  // ---- the train's headlight bearing down (capped glow), the glare at the hit, sparks + glass + grit at the crumple, sparks under
  // the landing cab as it slides, the wreck's smoke rising after
  { const nx = X + trainX(f); if (f >= 1748 && f < S6.HIT + 3) { const d = Math.max(1, -trainX(f)), w = Math.min(2.8, 0.9 + 7 / Math.sqrt(d)); out.fx.push({ key: "glowHalo|headlight", cw: 256, ch: 256, draw: HEADLIGHT, x: nx + 0.4, y: RAIL_Y + 2.7, z: 0, w, h: w, soft: true }); }
    const g = f - S6.HIT, cc = cabCentre(f); if (g >= 0 && g < 7) { const w = 1.6 + 2.4 * Math.sin((g / 7) * Math.PI); out.fx.push({ key: "glowHalo|glare", cw: 256, ch: 256, draw: HEADLIGHT, x: X - 0.95, y: RAIL_Y + 2.0, z: 0.9, w, h: w, soft: true }); }
    if (g >= 0 && g < 26) for (let i = 0; i < 22; i++) { const a = hsh(i * 5 + 2), b = hsh(i * 9 + 7), u = g / 26, vx = 0.4 + 1.5 * a, vy = 0.8 + 2.4 * b, kind = i % 4;
      out.fx.push({ key: "puff|chunk" + kind, cw: 256, ch: 256, draw: kind === 0 ? DUST : kind === 1 ? CRUMB : kind === 2 ? SPARK : GLASS, x: X - 0.9 + vx * 6 * u, y: RAIL_Y + 1.8 + vy * 3 * u - 9 * u * u, z: 0.9 + (a - 0.5) * 4 * u, w: kind === 0 ? 0.3 + 0.7 * u : 0.13, h: kind === 0 ? 0.3 + 0.7 * u : 0.13, soft: true }); }
    const gl = f - CAB_LAND; if (gl >= 0 && gl < 34) { for (let i = 0; i < 16; i++) { const a = hsh(i * 13 + 1), u = ((gl + i * 3) % 10) / 10, fade = 1 - gl / 34;
      out.fx.push({ key: "glowHalo|spark" + (i % 2), cw: 256, ch: 256, draw: SPARK, x: cc[0] + X - 2.2 * u - 0.5, y: RAIL_Y * 0.5 + 0.15 + 0.7 * u * a - 0.6 * u * u, z: cc[2] - 1.4 + 2.8 * a, w: 0.2 * fade + 0.05, h: 0.2 * fade + 0.05, soft: true }); }
      if (gl < 14) for (let i = 0; i < 8; i++) { const a = hsh(i * 17 + 3) * 6.283, u = gl / 14; out.fx.push({ key: "puff|land" + (i % 2), cw: 256, ch: 256, draw: DUST, x: cc[0] + X + Math.cos(a) * 2.5 * u, y: 0.4 + 0.8 * u, z: cc[2] + Math.sin(a) * 2.0 * u, w: 0.6 + 1.6 * u, h: 0.5 + 1.2 * u, soft: true }); } }
    if (f >= CAB_LAND + 20) for (let i = 0; i < 9; i++) { const u = ((f - CAB_LAND - 20 + i * 9) % 80) / 80; out.fx.push({ key: "puff|wreck" + (i % 2), cw: 256, ch: 256, draw: SMOKE_PUFF, x: cc[0] + X - 0.3 + 0.6 * hsh(i) + 1.4 * u, y: cc[1] + 1.2 + 4.5 * u, z: cc[2] - 0.3 + 0.4 * hsh(i * 3), w: 0.8 + 2.4 * u, h: 0.8 + 2.4 * u, soft: true }); } }
};
const SWEAT = (p: Pen) => { p.poly([[32, 4], [52, 56], [44, 84], [20, 84], [12, 56]], "#bfe4ff", 3); };
const GLASS = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(210,236,255,0.9)"; g.beginPath(); g.moveTo(128, 20); g.lineTo(230, 150); g.lineTo(90, 236); g.lineTo(30, 110); g.closePath(); g.fill(); };

const ARM_HIT_F = (() => { for (let f = 1388; f < S5.STOP; f++) if (yardTruckZ(f) - 3.78 <= 3.6) return f; return S5.STOP; })();


// ================= SCENE 1 v2 (user notes 2026-11-18): the vault hook + the crime cutaway =================
/** CORE §5 anti-clip: every card in the hook + the crime goes through fit() against its set's solids (walkers' routes through
 *  detour()), like the club's placeFit */
const fitPut = (out: Stage, cam: CamInfo, t: number, o: Outfit, key: string, i: number, p: V3, op: Opt, dir: P2, solids: Solid[], seat?: Solid) => {
  const F = fit(cam, p[0], p[1], p[2], op, solids, { o, ...(seat ? { seat } : {}) });
  put(out, cam, t, o, key, i, F.x, F.y, F.z, { ...F.op, sx: F.sx, sy: F.sy }, dir);
};
let LSOL: Solid[] | null = null;
const lobbySol = () => (LSOL && LSOL.length ? LSOL : (LSOL = lobbySolids(PL.lobby)));
let BIZ_ROUTE: ReturnType<typeof detour> | null = null;
/** the hook in the banking hall: the four stride down the red runner toward the lens like pros (one even march, chins up,
 *  Hitler's briefcase, Hawking rolling level with them), a head pop on each name; around them the hall's NPCs: two door
 *  guards (one touches his cap), a businessman crossing behind them, a lady at the gold case who turns to watch, a granny in
 *  the queue, a man at the ATMs, a loan officer talking at his desk, two tellers, a guard at the vault gate */
/** note #52: the crew roll call (voice frames of each name): a ring in his colour under each man (the title cards were cut 2026-11-19, user: "remove the text its bad") */
const NAMES: { who: "hitler" | "hawking" | "cj" | "smoke"; at: number; tag: string }[] = [
  { who: "hitler", at: 7, tag: "#8a9a52" }, { who: "hawking", at: 25, tag: "#3a86e8" },
  { who: "cj", at: 50, tag: "#2fb14d" }, { who: "smoke", at: 69, tag: "#9a4ad8" }];
const selRing = (p: Pen, c: string) => { const g = p.g; g.clearRect(0, 0, 256, 256); g.shadowColor = c; g.shadowBlur = 22; g.strokeStyle = c; g.lineWidth = 16; g.beginPath(); g.ellipse(128, 128, 104, 104, 0, 0, 6.283); g.stroke(); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = "#ffffff"; g.beginPath(); g.ellipse(128, 128, 104, 104, 0, 0, 6.283); g.stroke(); };
const lobby1 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const O = PL.lobby, fw: P2 = [0, -1], SOL = lobbySol(), W = (x: number, z: number): V3 => [O[0] + x, O[1], O[2] + z];
  const walker = (o: Outfit, key: string, i: number, who: "hitler" | "cj" | "smoke", op: Opt) => {
    const [x, , z] = v1At(who, f), g = gait((k) => v1S(k), 0, f, "march", 1.05);
    fitPut(out, cam, t, o, key, i, W(x, z), { ...g, tilt: 2, ...op }, fw, SOL); };
  const swing = 0.18 * Math.sin((v1S(f) / 1.4) * Math.PI * 2);
  walker(HITLER, "hitler", 1, "hitler", { expr: "smug", headUp: 0.02 + pop(f, 7, 0.04), swaps: [7 / FPS], arms: { l: RESTF_L, r: { ...A([0.36, 0.1], [0.42, 0.52], "bottle"), coat: 30 + swing } } });
  { const c = s1Chair(f), HHm = armRig(HAWKING, 1).HH * SU, cf: P2 = [0, -1];
    fitPut(out, cam, t, HAWKING, "hawking", 2, [O[0] + c.x + cf[0] * 0.3, O[1] + c.y - 1.0 * HHm + 0.02, O[2] + c.z + cf[1] * 0.3], { mode: "sit", chair: 1, seat: 1.0, headTilt: -1.1, tilt: -2,
      expr: f < 30 ? "neutral" : "smile_closed", headUp: pop(f, 30, 0.04), swaps: [30 / FPS], noBlob: true }, cf, SOL); }
  walker(CJ, "cj", 3, "cj", { expr: f < 49 ? "neutral" : "smug", headUp: 0.015 + pop(f, 49, 0.04), swaps: [49 / FPS] });
  walker(BIG_SMOKE, "smoke", 4, "smoke", { expr: f < 68 ? "neutral" : "smug", headUp: 0.015 + pop(f, 68, 0.04), swaps: [68 / FPS] });
  // note #52 ("show them one by one ... a border highlight effect or title cards"): on each name a "selected" ring in his colour glows
  // on the floor under him and hands over to the next name (title text cut 2026-11-19)
  { const c = s1Chair(f), HHk = (o: Outfit) => armRig(o, 1).HH * SU;
    const feet = (who: "hitler" | "hawking" | "cj" | "smoke"): V3 => { if (who === "hawking") return [O[0] + c.x, O[1], O[2] + c.z]; const [x, , z] = v1At(who, f); return W(x, z); }; void HHk;
    const L = NAMES.map((n, i) => ({ ...n, a: n.at - 1, b: i + 1 < NAMES.length ? NAMES[i + 1].at - 1 : 96 }));
    for (const n of L) { const kin = ss(f, n.a, n.a + 4), kout = 1 - ss(f, n.b - 2, n.b + 1), k = Math.min(kin, kout); if (k <= 0.35) continue; // no tiny ring frames between names
      const ft = feet(n.who);
      // a "selected" ring glowing on the floor under him, in his colour
      out.fx.push({ key: "glowHalo|ring|" + n.who, cw: 256, ch: 256, draw: (p: Pen) => selRing(p, n.tag), x: ft[0], y: ft[1] + 0.03, z: ft[2], w: (n.who === "hawking" ? 1.6 : n.who === "smoke" ? 1.5 : 1.2) * k, h: (n.who === "hawking" ? 1.6 : n.who === "smoke" ? 1.5 : 1.2) * k, flat: true, soft: true }); } }
  // ---- the NPCs
  const P = (o: Outfit, key: string, i: number, x: number, z: number, op: Opt, dir: P2) => fitPut(out, cam, t, o, key, i, W(x, z), op, dir, SOL);
  const cap = f >= 18 && f < 44 ? Math.sin(((f - 18) / 26) * Math.PI) : 0;
  P(COP_A, "guardL", 50, 2.75, 10.7, { expr: "stern", arms: { l: RESTF_L, r: mixA(RESTF_R, A([0.4, -0.25], [0.22, -0.95], "open"), cap) } }, turnTo([0, -1], [-0.6, -1], ss(f, 10, 24)));
  P(COP_B, "guardR", 51, -2.75, 10.7, { expr: "neutral", arms: { l: RESTF_L, r: RESTF_R } }, turnTo([0, -1], [0.6, -1], ss(f, 30, 46)));
  { BIZ_ROUTE ??= detour([[O[0] + 5.5, O[2] + 9.4], [O[0] - 3.5, O[2] + 9.4]], SOL, 0, radiusOf(BIZ) + 0.12); const m = (k: number) => 0.04 * Math.max(0, k);
    const [bx, bz] = BIZ_ROUTE.at(m(f)), g = gait(m, 0, f, "stroll", 1.2);
    fitPut(out, cam, t, BIZ, "biz", 52, [bx, O[1], bz], { ...g, expr: "neutral", look: 0.4 * ss(f, 40, 60), arms: { l: RESTF_L, r: { ...A([0.36, 0.1], [0.42, 0.52], "bottle"), coat: 30 + 0.15 * Math.sin(f * 0.25) } } }, BIZ_ROUTE.dir(m(f)), SOL); }
  P(LADY, "lady", 53, 6.55, -3.55, { expr: f < 96 ? "smile_closed" : "shock", headUp: pop(f, 96, 0.04), swaps: [96 / FPS] }, turnTo([1, -0.6], [-0.7, 1], ss(f, 88, 102)));
  P(GRANNY, "grannyQ", 54, -5.4, -11.5, { expr: "neutral", arms: { l: RESTF_L, r: { ...A([0.3, 0.3], [0.32, 0.45], "bottle"), coat: 15 } } }, [0.35, -1]);
  P(CUSTOMER, "atmGuy", 58, x1ATM - 0.95, 7.2, { expr: "neutral", look: -0.3 + 0.6 * ss(f, 60, 76), arms: { l: RESTF_L, r: A([0.4, 0.05], [0.62 + 0.04 * Math.sin(f * 0.6), -0.05], "point") } }, [1, -0.15]);
  P(TELLER_A, "loanOfficer", 59, -8.05, 5.55, { expr: "smile", talk: f % 60 < 30 ? 1 : 0, arms: { l: RESTF_L, r: A([0.42, 0.05], [0.7, -0.1 + 0.05 * Math.sin(f * 0.3)], "open") } }, [1, -0.4]);
  P(TELLER_A, "tellerA", 55, -5.6, -15.95, { expr: "smile_closed" }, [0, 1]);
  P(TELLER_B, "tellerB", 56, 5.6, -15.95, { expr: "neutral", look: 0.3 }, [0, 1]);
  P(COP_A, "guardV", 57, 2.9, -13.95, { expr: "stern", arms: { l: A([-0.3, 0.2], [-0.05, 0.4], "palm"), r: A([0.3, 0.2], [0.05, 0.42], "palm") } }, [0, 1]);
  if (f >= 108) glints(out, f, [O[0], 1.6, O[2] - 21.2], 5.0, 3.2, 10); // the gold in the vault twinkles as the door swings open
};
/** the genius beat (note #14 redo, 2026-11-19, user: "the cgi from the cart video or the latest one": the refs' real VFX, the
 *  Samurai ref's lightning, Why Samurai Feared The Flying Thunder 43-45 s): jagged blue-white electric arcs crackling out from
 *  round his head, a new bolt shape every 2 frames, branching, a glowing core (additive, so the bloom catches it), a cold blue
 *  glow on the wall behind him pulsing with them, and a few spark specks. Drawn behind his card (glowBack), so his head stays in
 *  front and the arcs leap out round it. On "Their lookout is Hawking" (176-210), gone before the laptop insert. */
const BOLT = (seed: number) => (p: Pen) => { const g = p.g; let sd = seed * 977 + 13; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const path = (x0: number, y0: number, x1: number, y1: number, n: number, jit: number) => { const pts: [number, number][] = [[x0, y0]]; for (let k = 1; k < n; k++) { const u = k / n; pts.push([x0 + (x1 - x0) * u + (r() - 0.5) * jit, y0 + (y1 - y0) * u + (r() - 0.5) * jit * 0.5]); } pts.push([x1, y1]); return pts; };
  const main = path(128, 500, 128 + (r() - 0.5) * 120, 20, 9, 90), branches: [number, number][][] = [];
  for (let k = 0; k < 3; k++) { const [bx, by] = main[2 + Math.floor(r() * 5)]; branches.push(path(bx, by, bx + (r() - 0.5) * 200, by - 60 - r() * 120, 4, 50)); }
  const stroke = (pts: [number, number][], w: number, col: string, blur: number) => { g.strokeStyle = col; g.lineWidth = w; g.shadowColor = "rgba(90,170,255,1)"; g.shadowBlur = blur; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, col, blur, bw] of [[16, "rgba(70,140,255,0.35)", 26, 9], [7, "rgba(150,205,255,0.9)", 12, 4], [3, "rgba(255,255,255,1)", 4, 1.6]] as [number, string, number, number][]) { stroke(main, w, col, blur); branches.forEach((b) => stroke(b, bw, col, blur)); } };
const AURA_GLOW = (k: number) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(120,190,255,${0.55 * k})`); gr.addColorStop(0.45, `rgba(60,120,255,${0.22 * k})`); gr.addColorStop(1, "rgba(40,80,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const SPECK = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(160,215,255,0.9)"); gr.addColorStop(1, "rgba(80,150,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
/** the arcs round his head: [angle from straight up (rad, + = screen right), reach (m), length (m), first frame] */
const ARCS: [number, number, number, number][] = [[-1.25, 0.26, 0.85, 178], [1.2, 0.26, 0.85, 181], [-0.55, 0.3, 0.8, 184], [0.6, 0.3, 0.85, 187], [-1.9, 0.28, 0.7, 190], [1.95, 0.28, 0.7, 192], [0.05, 0.32, 0.7, 194], [-0.9, 0.3, 0.75, 196], [0.95, 0.3, 0.75, 198]];
const aura = (out: Stage, cam: CamInfo, f: number) => {
  if (f < 176 || f >= 212) return;
  const head: V3 = [PL.club[0] + HAWK[0] + ROOM[0] * 0.22, 1.56, PL.club[2] + HAWK[1] + ROOM[1] * 0.22];
  const cx = cam.pos.x - head[0], cz = cam.pos.z - head[2], cl = Math.hypot(cx, cz) || 1, rt: P2 = [-cz / cl, cx / cl]; // screen-right in the world, at his head
  const k = ss(f, 176, 186) * (1 - ss(f, 202, 211)), q = Math.round((0.7 + 0.3 * hsh(Math.floor(f / 2) * 3.1)) * k * 4) / 4;
  if (q > 0) out.fx.push({ key: `glowBack|auraGlow${q}`, cw: 256, ch: 256, draw: AURA_GLOW(q), x: head[0] - ROOM[0] * 0.1, y: head[1] - 0.05, z: head[2] - ROOM[1] * 0.1, w: 2.0, h: 2.0 });
  ARCS.forEach(([a, reach, len, t0], i) => { if (f < t0 || hsh(i * 7 + Math.floor(f / 2) * 1.3) < 0.25 || k < 0.2) return; // each arc flickers on/off
    const seed = (i * 3 + Math.floor(f / 2)) % 10, dx = Math.sin(a) * (reach + len / 2), dy = Math.cos(a) * (reach + len / 2);
    out.fx.push({ key: `glowBack|bolt${seed}`, cw: 256, ch: 512, draw: BOLT(seed), x: head[0] + rt[0] * dx - ROOM[0] * 0.08, y: head[1] + dy, z: head[2] + rt[1] * dx - ROOM[1] * 0.08, w: len * 0.55, h: len, rot: -a }); });
  for (let i = 0; i < 8; i++) { const age = ((f + i * 5) % 12) / 12, a = hsh(i * 11 + Math.floor((f + i * 5) / 12)) * 6.283, d = 0.35 + 0.55 * age;
    out.fx.push({ key: "glowHalo|speck", cw: 128, ch: 128, draw: SPECK, x: head[0] + rt[0] * Math.sin(a) * d, y: head[1] + Math.cos(a) * d, z: head[2] + rt[1] * Math.sin(a) * d + ROOM[1] * 0.1, w: 0.06 * (1 - age) * k, h: 0.06 * (1 - age) * k, soft: true }); }
};
/** the bus stop's solids (street-local = world): the bench seat (seat), its backrest, the palm by it, the bin */
const CRIME_SOL: Solid[] = [{ kind: "box", name: "benchSeat", c: [BENCH[0], 0.25, BENCH[1]], h: [1.1, 0.25, 0.25], seat: true }, { kind: "box", name: "benchBack", c: [BENCH[0], 0.9, BENCH[1] + 0.26], h: [1.1, 0.4, 0.04] },
  { kind: "cyl", name: "palm", c: [-23, 0, 10.4], r: 0.3, y1: 10 }, { kind: "cyl", name: "bin", c: [-23, 0, 11], r: 0.3, y1: 0.95 }];
/** metres the fallen granny card rises so her body lies on the pavement top (tuned on livegrab f413-440) */
const GRANNY_LIE = 0.2;
let COP_ROUTE: ReturnType<typeof detour> | null = null;
/** the crime (street, day, note #10 re-staged): the lens down the sidewalk. A granny on the bus bench, her big red handbag on
 *  her lap; Hawking comes zooming at the lens, reaches across and snatches the bag as he passes (392); she topples off the bench
 *  onto the pavement; he keeps coming, the bag swinging; a cop steps in from the street side with his palm up (400, "Nobody
 *  suspects"), he brakes in front of him; the cop bends, looks at the chair, at his blank face, smiles, steps back and waves
 *  him on (420-, "the guy in the wheelchair"); he rolls off past the lens */
const crime = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const W = 0.15, has = f >= S1C.GRAB, ch = s1Chair(f), toCamOf = (x: number, z: number) => norm([cam.pos.x - x, cam.pos.z - z]);
  const chairSolid: Solid = { kind: "cyl", name: "hawkChair", c: [ch.x, W, ch.z], r: 0.42, y1: W + 1.25 };
  // GRANNY: seated, the bag in her lap, held out at her side toward the path; yanked (392): she lurches after it and topples off
  // the front of the bench onto the pavement (toward the street, away from the backrest), dazed, an arm up after the bag
  { const HHg = armRig(GRANNY, 1).HH * SU, fall = ss(f, S1C.GRAB + 2, S1C.GRAB + 14), jerk = f >= S1C.GRAB && f < S1C.GRAB + 6 ? Math.sin(((f - S1C.GRAB) / 6) * Math.PI) : 0;
    const bag: ArmPose = { ...A([-0.34, 0.25], [-0.52, 0.42], "bottle"), coat: 15 }, reachOut = A([-0.4, -0.1], [-0.75 + 0.06 * Math.sin(f * 0.7), -0.35], "open");
    const x = BENCH[0] + 0.3, y = BENCH_SEAT - 0.7 * HHg + GRANNY_LIE * fall, z = BENCH[1] - 0.3 - 0.12 * fall; // note #18: lifted as she rolls so she lies on the pavement, not in it // note #13: on the seat's front edge, feet on the pavement; she pitches forward off it, away from the backrest
    fitPut(out, cam, t, GRANNY, "granny", 40, [x, y, z], { mode: "sit", chair: 1, seat: 0.7, expr: f < S1C.GRAB ? "smile_closed" : f < S1C.GRAB + 12 ? "shock" : "dazed",
      roll: 1.42 * fall, tilt: -8 * jerk, swaps: [S1C.GRAB / FPS, (S1C.GRAB + 12) / FPS], noBlob: true,
      arms: has ? { l: reachOut, r: A([0.35, 0.1], [0.5, 0.3], "open") } : { l: bag, r: A([0.3, 0.3], [0.12, 0.5], "palm") } }, turnTo([0, -1], toCamOf(x, z), 0.45), CRIME_SOL, CRIME_SOL[0]); }
  // HAWKING: zooming at the lens down the sidewalk; reaches screen-right (the bench side) 386-391, the bag in his fist from 392,
  // swinging; brakes at the cop; the blank stare; rolls on
  { const c = ch, HHm = armRig(HAWKING, 1).HH * SU, fw: P2 = [-1, 0], reach = ss(f, S1C.GRAB - 7, S1C.GRAB - 1) * (1 - ss(f, S1C.GRAB, S1C.GRAB + 3));
    const swing = 0.4 * Math.sin((f - S1C.GRAB) * 0.45) * Math.exp(-Math.max(0, f - S1C.GRAB) / 30);
    const bagArm: ArmPose = { ...A([0.36, 0.12], [0.5, 0.22], "bottle"), coat: 15 + swing };
    const r = has ? bagArm : mixA(RESTF_R, A([0.4, 0.0], [0.85, 0.1], "grab"), reach);
    fitPut(out, cam, t, HAWKING, "hawking", 2, [c.x + fw[0] * 0.3, c.y - 1.0 * HHm + 0.02, c.z + fw[1] * 0.3], { mode: "sit", chair: 1, seat: 1.0, headTilt: -1.1, tilt: f < S1C.STOP ? -4 : -2,
      expr: f < S1C.GRAB + 4 ? "sly" : f < S1C.LETGO + 4 ? "neutral" : "smile_closed", swaps: [(S1C.GRAB + 4) / FPS, (S1C.LETGO + 4) / FPS], noBlob: true, arms: { l: RESTF_L, r } }, fw, CRIME_SOL); }
  // the COP: steps in from the street side (394-404) with his palm up, bends to look (406-416), smiles, steps back to the kerb
  // side and waves him on (418-436)
  { COP_ROUTE ??= detour([[-29.0, 8.1], [-29.1, 9.0], [-29.3, 8.0]], CRIME_SOL, W, radiusOf(COP_A) + 0.12);
    const m = (q: number) => 0.9 * ss(q, 394, 404) + 1.02 * ss(q, 418, 432), [x, z] = COP_ROUTE.at(m(f)), stepping = (f >= 394 && f < 405) || (f >= 418 && f < 433);
    const g = stepping ? gait(m, f < 410 ? 394 : 418, f, "stroll", 1.2) : undefined;
    const toH = norm([ch.x - x, ch.z - z]), toCam = toCamOf(x, z);
    const halt = ss(f, 396, 402) * (1 - ss(f, 412, 420)), look = ss(f, 406, 411) * (1 - ss(f, 415, 421)), wave = ss(f, 422, 428);
    const haltArm = A([0.42, -0.25], [0.62, -0.75], "hup"), waveArm = A([0.42, -0.05], [0.75 + 0.18 * Math.sin((f - 424) * 0.5), -0.25], "open");
    const r = mixA(mixA(RESTF_R, haltArm, halt), waveArm, wave);
    fitPut(out, cam, t, COP_A, "copA", 31, [x, W, z], { ...(g ?? {}), expr: f < 418 ? "stern" : "smile", crouch: 0.18 * look, pitch: 0.35 * look, headTilt: 10 * look,
      swaps: [418 / FPS], arms: { l: RESTF_L, r } }, turnTo(toH, toCam, 0.5), [...CRIME_SOL, chairSolid]); }
};

const hook = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // ---- HITLER: kicks the door (3), storms in at a brisk march, squares up to the board and SLAMS his fist on the vault photo on
  // "gold vault" (151): the near fist winds up 136-147, punches 147-151, stays on the photo, then he turns round to the room with
  // a smug look (180-196) and watches the rest with his fists on his hips
  if (f >= 440) hitlerS2(out, cam, f, t); else { const [x, z] = hitlerAt(f), g = gait((k) => hitlerS(k), 0, f, "march", 1.4);
    // facing the room by 148; his right arm (screen-left in front view) winds up across his chest 140-147, then swings out
    // sideways and up onto the photo beside him at 151, pulls back off it 157-168 (the lens pushes on into the photo), fists to hips
    const wind = ss(f, 140, 147), punch = ss(f, 147, 151), off = ss(f, 157, 168), hips = ss(f, 176, 192);
    const slamArm = mixA(mixA(RESTF_L, A([-0.2, 0.15], [0.18, 0.1], "fist"), wind), A([-0.48, -0.66], [-0.7, -1.5], "fist"), punch);
    // the entry: both palms SHOVE the door open (0-3), arms flung forward, swinging back into the march by 14
    const shove = 1 - ss(f, 5, 14), pushL = A([-0.3, 0.05], [-0.22, -0.32], "palm"), pushR = mir(pushL);
    const arms = f < 14 ? { l: mixA(RESTF_L, pushL, shove), r: mixA(RESTF_R, pushR, shove) } : f < 138 ? undefined : { l: mixA(mixA(slamArm, RESTF_L, off), MENACE_L, hips), r: mixA(RESTF_R, mir(MENACE_L), hips) };
    placeFit(out, cam, t, HITLER, "hitler", 1, C(x, 0, z), { ...g, expr: f < 184 ? "angry" : "smug", headUp: pop(f, 6, 0.04) + pop(f, SLAM, 0.05), tilt: g.mode === "stand" ? 0 : 4,
      swaps: [184 / FPS], arms }, hitlerDir(f)); }

  // ---- HAWKING: by the door in his chair (the lookout), facing the door; the chair turns to follow Hitler as he storms past
  // (26-42, his name 32), eyes on Hitler; at "lookout" he looks down to his screen and it types one letter per beat (moves TYPED);
  // CJ spins the chair to the lens at 410-428; mouth never moves (the screen talks)
  { const yaw = hawkYaw(f, YAW_LENS), fw = fwdOf(yaw), HHm = armRig(HAWKING, 1).HH * SU;
    const onScreen = ss(f, 212, 222) * (1 - ss(f, 404, 412)), followH = ss(f, 24, 34) * (1 - ss(f, 150, 170)), lapOn = f >= LAPTOP[0] && f < LAPTOP[1];
    const typeK = 0.03 * Math.max(0, Math.sin(f * 0.7)) * ss(f, 214, 220) * (1 - ss(f, 252, 258)); // fingers pecking at the keys while the word types
    const hx = hitlerAt(f), toH = norm([hx[0] - HAWK[0], hx[1] - HAWK[1]]), side = fw[0] * toH[1] - fw[1] * toH[0];
    placeFit(out, cam, t, HAWKING, "hawking", 2, C(HAWK[0] + fw[0] * 0.3, CHAIR_Y - 1.0 * HHm + 0.02, HAWK[1] + fw[1] * 0.3), { mode: "sit", chair: 1, seat: 1.0, headTilt: -1.1, tilt: -2,
      expr: lapOn && f < 212 ? "smug" : f < SPIN1 ? "neutral" : "smile_closed", look: Math.max(-0.7, Math.min(0.7, -1.2 * side)) * followH - 0.4 * onScreen, pitch: 0.25 * onScreen, headUp: pop(f, 192, 0.04), swaps: [32 / FPS, 192 / FPS, 212 / FPS, SPIN1 / FPS], noBlob: true,
      ...(lapOn ? { arms: { l: A([-0.3, 0.32], [-0.2, 0.5 - typeK], "palm"), r: A([0.3, 0.32], [0.2, 0.5 - (typeK > 0 ? 0.03 * Math.max(0, Math.sin(f * 0.7 + 1.6)) : 0)], "palm") } } : {}) }, fw, "hawkChair");
    if (lapOn) aura(out, cam, f); }

  // ---- CJ: by the wall, flipping a poker chip (36-150); a nod + closed smile on his name (50); watches Hitler pass, then Big
  // Smoke's laugh; walks to Hawking's chair on "CJ goes" (348-384), "Relax" with a palm patting the air down, grabs the chair's
  // back and spins it to the lens on "nobody suspects" (410-428), pats it on "wheelchair" (430)
  if (f >= CJ2_WALK[0]) cjS2(out, cam, f, t); else { const [x, z] = cjAt(f), walking = f >= CJ_WALK0 && f < CJ_WALK1 + 2;
    const g = walking ? gait((k) => Math.hypot(cjAt(k)[0] - CJ_A[0], cjAt(k)[1] - CJ_A[1]), CJ_WALK0, f, "stroll", 1.0) : undefined;
    const hx = hitlerAt(f), toHit = norm([hx[0] - x, hx[1] - z]), toSmoke = norm([SMOKE[0] - x, SMOKE[1] - z]), toCam = norm([cam.pos.x - PL.club[0] - x, cam.pos.z - PL.club[2] - z]);
    const watchSmoke = ss(f, 280, 292) * (1 - ss(f, CJ_WALK0 - 6, CJ_WALK0)), room: P2 = [-D[0], -D[1]];
    let dir = f < 170 ? turnTo(room, toHit, 0.6 * (1 - ss(f, 150, 170))) : turnTo(room, turnTo(toSmoke, toCam, 0.4), watchSmoke); // 3/4 to the lens while he watches Big Smoke (a full turn showed his back)
    if (f >= CJ_WALK0 - 4) dir = turnTo(dir, norm([CJ_B[0] - CJ_A[0], CJ_B[1] - CJ_A[1]]), ss(f, CJ_WALK0 - 4, CJ_WALK0 + 5));
    if (f >= CJ_WALK1 - 6) dir = turnTo(dir, turnTo(toSmoke, toCam, 0.45), ss(f, CJ_WALK1 - 6, CJ_WALK1 + 4)); // note #9: he answers Big Smoke, 3/4 to the lens
    const flipping = f >= 36 && f < 152, chipArm: ArmPose = { ...A([0.42, 0.12], [0.5 - 0.03 * chipUp(f), -0.12 - 0.08 * chipUp(f)], "rag"), coat: chipUp(f) };
    const pocket = ss(f, 150, 162);
    // "relax" (note #17: beside Big Smoke, to his face): both palms push the air down twice (354-384)
    const pat = ss(f, 354, 362) * (1 - ss(f, 376, 384)), pb = 0.12 * Math.max(0, Math.sin((f - 356) * 0.38));
    const patArm = A([0.4, 0.3], [0.62, 0.42 + pb], "palm"), patArmL = mir(A([0.4, 0.3], [0.62, 0.42 + pb], "palm"));
    // the near arm (screen-right, toward Hawking) grabs the chair back 398-408, swings it round (406-430), pats it on "wheelchair" (430-440)
    const grab = ss(f, 398, 408) * (1 - ss(f, 444, 452)), patB = f >= 430 ? 0.14 * Math.max(0, Math.sin((f - 430) * 0.6)) * (1 - ss(f, 440, 446)) : 0;
    const grabArm = A([0.52, 0.12], [0.98 + 0.08 * Math.sin(Math.min(1, Math.max(0, (f - 406) / 24)) * Math.PI), 0.34 - patB], "palm");
    const expr = f < 49 ? "neutral" : f < 404 ? "smile_closed" : "smug";
    const rArm = flipping ? chipArm : f < 170 ? mixA({ ...A([0.42, 0.12], [0.5, -0.12], "fist") }, RESTF_R, pocket) : mixA(mixA(RESTF_R, patArm, pat), grabArm, grab);
    placeFit(out, cam, t, CJ, "cj", 3, C(x, 0, z), { ...(g ?? {}), expr, headUp: pop(f, 49, 0.04) + 0.012 * accent(f, [373, 418, 430], 1), swaps: [49 / FPS, 404 / FPS],
      ...sayIn(f, RELAX), listen: [DEAD[0], DEAD[1], 0], headTilt: 6 * Math.sin((f - 366) * 0.25) * pat, arms: { l: mixA(RESTF_L, patArmL, pat), r: rArm } }, dir); }

  // ---- BIG SMOKE: seated by his side table eating fried chicken, a drumstick in each fist, bites in turn; waves a drumstick on his
  // name (69); cheeks puffed holding it in from 273; the burst on "cracks up" (290): crumbs spray, head thrown back, the chair tips
  // back on two legs (set.ts), hands to the belly; "we're so dead" (321-342) through the grin, pointing a drumstick at Hawking;
  // the laugh eases to a chuckle while CJ talks
  if (f >= 440) smokeS2(out, cam, f, t); else { const [x, z] = SMOKE, tip = tipAt(f), g = f - LAUGH, m = laughMicro(g - 3, 4), pk = backOut(g / 3, 1.0), hands = sm(g / 5), ease = 1 - 0.7 * ss(f, 352, 420);
    const eat = (side: 0 | 1): ArmPose => { const b = biteAt(f, side), s = side ? 1 : -1; return mixA(A([s * 0.42, 0.3], [s * 0.42, 0.55], "tin"), A([s * 0.26, 0.04], [s * 0.1, -0.3], "tin"), b); };
    const wave = ss(f, 64, 70) * (1 - ss(f, 88, 98)), waveArm = A([0.45, -0.05], [0.6 + 0.06 * Math.sin(f * 0.7), -0.55], "tin");
    const point = ss(f, 318, 324) * (1 - ss(f, 342, 350)), pointArm = A([0.5, 0.05], [0.95, -0.05], "tin");
    let o: Opt;
    if (f < HOLDIN) o = { expr: f < 68 ? "neutral" : "grin", headUp: pop(f, 68, 0.04), arms: { l: eat(0), r: mixA(eat(1), waveArm, wave) } };
    else if (f < LAUGH) o = { expr: "puff", tilt: f % 2 ? 1.2 : -1.2, crouch: 0.05, arms: { l: eat(0), r: eat(1) } };
    else { const bl = bobArm(mixA(eat(0), { ...LAUGH_BELLY, hold: "tin" }, hands), m.hand * ease)!, br = bobArm(mixA(eat(1), { ...mir(LAUGH_BELLY), hold: "tin" }, hands), m.hand * ease)!;
      o = { expr: f >= DEAD[0] - 1 && f < DEAD[1] + 1 ? "grin" : f < 400 ? "laugh" : "smile", headUp: (0.06 * pk + m.hu) * ease + 0.05 * tip, pitch: (-0.45 * pk + m.pt) * ease - 0.6 * tip,
        headTilt: (-10 * Math.min(1, g / 7) + m.hT) * ease, tilt: (-3 * Math.min(1, g / 7) + m.tl) * ease, arms: { l: bl, r: mixA(br, pointArm, point) }, ...sayIn(f, DEAD) }; }
    const fw = smokeFace(f); // the chair turns with him (moves.ts smokeFace); on its front edge, shins hanging in front (ref 04)
    placeFit(out, cam, t, BIG_SMOKE, "smoke", 4, C(x + fw[0] * (0.3 - 0.35 * tip), 0.03 + 0.45 * tip, z + fw[1] * (0.3 - 0.35 * tip)), { mode: "sit", chair: 1, seat: 0.9, ...o,
      swaps: [68 / FPS, HOLDIN / FPS, LAUGH / FPS, (DEAD[0] - 2) / FPS, (DEAD[1] + 1) / FPS, 400 / FPS], listen: [RELAX[0], RELAX[1], 0], noBlob: true },
      fw, "smokeChair"); // notes #8/#11: he and his chair face Hawking + CJ, 3/4 to the lens
    // the crumbs: a burst from his mouth at the pop, flung forward + up, falling
    if (g >= 0 && g < 26) for (let i = 0; i < 16; i++) { const a = hsh(i * 3 + 1) * 2 - 1, v = 0.03 + 0.03 * hsh(i * 7 + 2), u2 = g / 30, s2 = 0.014 + 0.01 * hsh(i);
      const px = x + fw[0] * (0.35 + v * g) - fw[1] * a * 0.4 * u2, py = 1.42 + 0.12 * a * u2 + 1.2 * u2 - 4.9 * u2 * u2, pz = z + fw[1] * (0.35 + v * g) + fw[0] * a * 0.4 * u2;
      if (py > 0.05) out.fx.push({ key: "puff|crumb" + (i % 3), cw: 256, ch: 256, draw: CRUMB, x: PL.club[0] + px, y: py, z: PL.club[2] + pz, w: s2, h: s2, soft: true }); }
  }
};

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  useGoldFace(); // notes #29/#30: this short's gold-on-the-card face hook (engine opt-in, set per frame so no other short's hook wins)
  beginStage(shotOf(id).light, f / FPS, id, cam);
  const out: Stage = { places: [], fx: [] };
  const k = FILM ? keyOf(id) : "";
  if (k === "lobby1") lobby1(out, cam, f, f / FPS);
  if (k === "clubA" || k === "clubB" || k === "back") hook(out, cam, f, f / FPS);
  if (k === "crime") crime(out, cam, f, f / FPS);
  if (k === "vig") vig(out, cam, f, f / FPS);
  if (k === "vault") vault6(out, cam, f, f / FPS);
  // note #35: ONE street take 962-1392 (tunnel -> shaft -> the cave-in -> the cops at the gate -> the rig drives off -> the roadblock),
  // then ONE yard take 1392-1930 (the road -> the stop -> the betrayal -> the train -> CJ on the trailer)
  if (k === "dragLot") { if (f < S3.DRAG[1]) drag8(out, cam, f, f / FPS); else lot9(out, cam, f, f / FPS);
    if (f >= SMOKE_IN[0]) getaway11(out, cam, f, f / FPS); else if (f >= S4.ARRIVE[0]) cops10(out, cam, f, f / FPS); else copsInCars(out, cam, f, f / FPS); }
  if (k === "yard") yard12(out, cam, f, f / FPS);
  if (k === "dragLot" || k === "yard") smokeWipe(out, id, f); // note #48: the cloud the street -> yard hard cut hides in
  return out;
};
