// Heist — scene 1 (hook H1 "the door kick", out/heist/plan/PLAN_v2.md ★): every position and beat time in ONE place, shared
// by the camera (story.ts), the cast (cast.ts) and the set poses (set.ts). Club-local metres (y up), voice frame = picture frame.
// Hitler kicks the club door open and storms straight across the room to the heist board, passing the crew in the order the
// VO names them: Hawking (32) by the door in his chair, CJ (50) standing by the wall flipping a poker chip, Big Smoke (69) at a
// side table with a bucket of fried chicken. On "gold vault" (151) he slams his fist on the vault photo.
import * as THREE from "three";
type P2 = [number, number];
type V3 = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const ss = (f: number, a: number, b: number) => sm((f - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- Hitler's walk: P0 (just inside the kicked door) -> P2 (in front of the board, right of the vault photo)
export const P0: P2 = [5.0, 2.6], P2: P2 = [2.15, -3.12]; // P2: 0.45 m in front of the board, just right of the vault photo: he turns to the room and slams it beside him
/** behind the closed door, outside the room: he kicks it at KICK and steps in heading -x, turning onto D over the first metre */
export const OUT: P2 = [5.78, 2.6];
const LA = Math.hypot(P0[0] - OUT[0], P0[1] - OUT[1]);
const DX = P2[0] - P0[0], DZ = P2[1] - P0[1], L = Math.hypot(DX, DZ);
/** his walking heading, his right and his left (a person facing d: right = (-dz, dx)) */
export const D: P2 = [DX / L, DZ / L], RIGHT: P2 = [-D[1], D[0]], LEFT: P2 = [D[1], -D[0]];
export const along = (s: number, r = 0): P2 => [P0[0] + D[0] * s + RIGHT[0] * r, P0[1] + D[1] * s + RIGHT[1] * r];
export const KICK = 3, WALK0 = 2, WALK1 = 150;
/** metres walked by frame f: a trapezoid speed (12 f to speed up, 20 f to brake) over WALK0..WALK1 */
const SW: number[] = (() => { const a = 12, b = 20, n = WALK1 - WALK0, vmax = (L + LA) / (n - a / 2 - b / 2), out: number[] = []; let s = 0;
  for (let f = 0; f <= 460; f++) { const g = f - WALK0; const v = g < 0 || g >= n ? 0 : g < a ? vmax * (g + 0.5) / a : g > n - b ? vmax * (n - g - 0.5) / b : vmax; out.push(s); s += v; } return out.map((x) => Math.min(L + LA, x)); })();
export const hitlerS = (f: number) => SW[Math.max(0, Math.min(SW.length - 1, Math.round(f)))];
/** his position: through the doorway first (OUT -> P0), then the straight walk to the board */
export const hitlerAt = (f: number): P2 => { const s = hitlerS(f); if (s < LA) { const k = s / LA; return [lerp(OUT[0], P0[0], k), lerp(OUT[1], P0[1], k)]; } return along(s - LA); };
/** the metres along the room path (0 at P0) for crew placement */
/** at the board he squares up to it (faces -z) over 132-146 */
/** his heading: -x through the door, onto D, then at the board he turns round to face the room (0.25, 1) over 134-148 (through
 *  his right side, the board side stays behind him) */
export const hitlerDir = (f: number): P2 => { const e = ss(hitlerS(f), LA - 0.3, LA + 0.6); const x0 = lerp(-1, D[0], e), z0 = lerp(0, D[1], e), l0 = Math.hypot(x0, z0);
  const A0 = Math.atan2(x0 / l0, z0 / l0), A1 = Math.atan2(0.25, 1) + (Math.atan2(0.25, 1) < A0 ? 2 * Math.PI : 0), a = lerp(A0, A1, ss(f, 134, 148)); return [Math.sin(a), Math.cos(a)]; };
export const SLAM = 151;

// ---- the board + the vault photo it slams (board x moved for this staging; club.ts BOARD_X)
export const BOARD_X = 0.9, BOARD_Z = -3.45;
export const PHOTO: V3 = [BOARD_X + 0.86, 2.0, BOARD_Z + 0.03];

// ---- Hawking: chair beside the path near the door (the lookout watches the door), turns to follow Hitler on his name
export const HAWK: P2 = along(1.9, 1.0);
export const CHAIR_Y = 0.595;
const YAW_DOOR = Math.atan2(1, 0.55); // turned to the door + the wall (his back to the room): the turn to Hitler on his name reads
const YAW_ROOM = Math.atan2(-RIGHT[0], -RIGHT[1]); // facing the path / the room
/** CJ spins the chair to face the lens on "nobody suspects the guy in the wheelchair" (412-428), YAW_LENS set by story.ts' lens */
export const SPIN0 = 406, SPIN1 = 430;
export const hawkYaw = (f: number, yawLens: number) => {
  const turn = ss(f, 24, 44), a = lerp(YAW_DOOR, YAW_ROOM, turn);
  let L = yawLens; while (L - YAW_ROOM > Math.PI) L -= 2 * Math.PI; while (L - YAW_ROOM < -Math.PI) L += 2 * Math.PI;
  return lerp(a, L + 2 * Math.PI, ss(f, SPIN0, SPIN1)); // CJ swivels him one full turn round, ending on the lens
};
/** the speech screen types one letter on each of "one" / "word" / "a" and one more by "wheelchair"; the wall clock's minute
 *  hand clunks one notch per letter */
export const TYPED: [number, string][] = [[0, ""], [212, "C"], [226, "Co"], [240, "Coc"], [340, "Cock"]];
export const typedAt = (f: number) => TYPED.filter(([a]) => f >= a).pop()![1];
// the screen's exact world spot + facing while he types (the same transforms set.ts uses: chair at HAWK, yaw; the screen at
// (-0.18, 0.5, 0.36) rotated (-0.5, 0.35, 0); a plane faces its local +z)
export const scrAt = (yaw: number): { p: V3; n: V3 } => { const ch = new THREE.Object3D(); ch.position.set(HAWK[0], CHAIR_Y, HAWK[1]); ch.rotation.y = yaw;
  const sc = new THREE.Object3D(); sc.position.set(-0.18, 0.5, 0.36); sc.rotation.set(-0.5, 0.35, 0); ch.add(sc); ch.updateMatrixWorld(true);
  const p = new THREE.Vector3().setFromMatrixPosition(sc.matrixWorld), n = new THREE.Vector3(0, 0, 1).transformDirection(sc.matrixWorld); return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] }; };
export const SCR = scrAt(hawkYaw(230, 0));
/** aim at the word box (the screen's upper third), not the key grid; the insert lens sits INS_D out along the screen's facing */
export const SCRW: V3 = [SCR.p[0], SCR.p[1] + 0.035, SCR.p[2]], INS_D = 1.0;
/** the framing on Hawking before + after the screen insert (story.ts), and the wall clock placed on the wall right above his head
 *  as seen from it (the ray lens -> his head continued to the wall x 5.47, then 0.55 m up) */
export const ROOM: P2 = [-RIGHT[0], -RIGHT[1]];
export const HAWK_LENS: V3 = [HAWK[0] + ROOM[0] * 2.6, 1.42, HAWK[1] + ROOM[1] * 2.6];
export const CLOCK: V3 = (() => { const hd: V3 = [HAWK[0] + ROOM[0] * 0.3, 1.45, HAWK[1] + ROOM[1] * 0.3], d = [hd[0] - HAWK_LENS[0], hd[1] - HAWK_LENS[1], hd[2] - HAWK_LENS[2]], t = (5.47 - hd[0]) / d[0];
  return [5.47, hd[1] + d[1] * t + 0.55, hd[2] + d[2] * t]; })();
export const minuteAt = (f: number) => { let n = 0, k = 0; for (const [a] of TYPED.slice(1)) { if (f >= a) n++; const g = f - a; if (g >= 0 && g < 6) k = (1 - g / 6) * Math.sin(g * 2.2) * 0.25; } return n + k; };

// ---- CJ: by the wall past Hawking, flipping a poker chip; walks to Hawking's chair for his line
export const CJ_A: P2 = along(2.95, 0.95), CJ_B: P2 = [HAWK[0] - 0.35 * RIGHT[0] + 0.85 * D[0], HAWK[1] - 0.35 * RIGHT[1] + 0.85 * D[1]]; // beside the chair, side by side across the two-shot lens (~14 deg apart)
export const CJ_WALK0 = 386, CJ_WALK1 = 412; // note #17 (2026-11-19): he says "relax" beside Big Smoke and walks to Hawking during the street cutaway
export const cjAt = (f: number): P2 => { const k = ss(f, CJ_WALK0, CJ_WALK1); return [lerp(CJ_A[0], CJ_B[0], k), lerp(CJ_A[1], CJ_B[1], k)]; };
/** the chip in the air: tosses every 26 f while idle; 0 in the hand .. 1 top of the arc */
export const chipUp = (f: number) => { if (f < 38 || f > 150) return 0; const g = (f - 38) % 26; return g < 14 ? Math.sin((g / 14) * Math.PI) : 0; };

// ---- Big Smoke: seated by a side table (chicken bucket), facing the path; the chair tips back on the laugh
export const SMOKE: P2 = along(4.3, 1.15), SIDE_TABLE: P2 = along(5.2, 1.25); // note #22: 0.85 m from the chair pivot (chair reach 0.37 + top 0.38), it swung into the old spot
export const SMOKE_FWD: P2 = [-RIGHT[0], -RIGHT[1]];
/** note #11 (2026-11-18): while the camera is off him (236-250 the laptop insert, 400-430 the street cutaway) Big Smoke's chair
 *  turns half way toward Hawking + CJ, so he laughs AT them 3/4 to the lens and sits square on it (ref 04: on the seat's front
 *  edge, shins hanging in front); back to the room for scene 2 */
const SMOKE_AT_CREW: P2 = (() => { const a = [SMOKE_FWD[0] + (HAWK[0] - SMOKE[0]) / 2.41, SMOKE_FWD[1] + (HAWK[1] - SMOKE[1]) / 2.41], l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l]; })();
export const smokeTurn = (f: number) => ss(f, 236, 250) * (1 - ss(f, 404, 428));
export const smokeFace = (f: number): P2 => { const k = smokeTurn(f), x = lerp(SMOKE_FWD[0], SMOKE_AT_CREW[0], k), z = lerp(SMOKE_FWD[1], SMOKE_AT_CREW[1], k), l = Math.hypot(x, z); return [x / l, z / l]; };
export const HOLDIN = 273, LAUGH = 290, DEAD: [number, number] = [321, 342], RELAX: [number, number] = [372, 441];
/** the chair's tip back (radians about its back legs): up on two legs with the burst, rocking, down again by 360 */
export const tipAt = (f: number) => { const lean = 0.14 * ss(f, 700, 714) * (1 - ss(f, 796, 811)); const g = f - LAUGH; if (g < 0) return 0; if (f >= 440) return 0; void lean; /* scene 2 v2: he stands at the board, the empty chair stays put */ const up = 0.32 * ss(f, LAUGH, LAUGH + 8) * (1 - ss(f, 345, 362)); return up + 0.04 * Math.sin(g * 0.55) * (1 - ss(f, 330, 362)); };
/** bites: each hand goes to the mouth in turn while idle (not laughing / talking) */
export const biteAt = (f: number, side: 0 | 1) => { if (f >= HOLDIN - 6 && f < 400) return 0; const g = (f + side * 23) % 46; return g < 16 ? Math.sin((g / 16) * Math.PI) : 0; };

// ================= SCENE 2 v2 (notes #19-#21, 2026-11-19; staging MINE for the user's verdict): the plans, 442-811 =================
// Big Smoke stands at the big heist board (he walked over during the street cutaway) and draws plan A then plan B with a marker
// on two blank sheets pinned there (the drawing wipes in under the marker); on "plans" he steps back, proud; the lens pushes into
// sheet A -> one continuous sepia street take (the gold van rolls into the dock with the crew peeking out of its back windows,
// then a pan along the dock wing onto Big Smoke's drill boring into the wall) -> back at the board: Hitler (watching from the
// board's right since the cutaway) steps in and rips both sheets off the board, slaps up his own "MEIN TUNNEL" sheet, jabs it,
// stamps; Big Smoke grins with the truck keys; CJ has strolled over; Hitler whips a shovel from behind his back into CJ's chest.
export const S2 = { DRAW_A: [452, 475] as [number, number], STEP_B: [476, 483] as [number, number], DRAW_B: [483, 494] as [number, number], BACK_OFF: [493, 501] as [number, number],
  V1: 508, V2: 548, BACK: 580, GRAB: 596, TEAR: [598, 607] as [number, number], OWN: [618, 638] as [number, number], JAB: 647, STAMP: 660, KEYS: [700, 754] as [number, number],
  SHOVEL: [752, 770] as [number, number], END: 811 };
/** the board's plan sheets in club-local metres (props3d BOARD_PLANS on the board at (BOARD_X, BOARD_FLOOR, BOARD_Z)) */
export const SHEET_A: V3 = [BOARD_X + 0.42, 1.55 - 0.36, BOARD_Z + 0.035], SHEET_B: V3 = [BOARD_X + 0.98, 1.55 - 0.36, BOARD_Z + 0.035];
const FZ = BOARD_Z + 0.5; // the standing line in front of the board
/** Big Smoke at the board: left of sheet A (drawing A), a side-step left of sheet B (drawing B), back left on "plans" */
export const SM_A: P2 = [SHEET_A[0] - 0.56, FZ], SM_B: P2 = [SHEET_B[0] - 0.56, FZ], SM_C: P2 = [SHEET_A[0] - 0.95, FZ + 0.08]; // >= 1 m left of the push into sheet A
export const smoke2At = (f: number): P2 => { if (f >= SMK_WALK[0]) return smokeWalkAt(f); const a = ss(f, S2.STEP_B[0], S2.STEP_B[1]), b = ss(f, S2.BACK_OFF[0], S2.BACK_OFF[1]);
  return [lerp(lerp(SM_A[0], SM_B[0], a), SM_C[0], b), lerp(lerp(SM_A[1], SM_B[1], a), SM_C[1], b)]; };
/** the marker's reveal of each sheet 0..1 (left -> right) */
export const revealAt = (f: number, page: 0 | 1) => { const [a, b] = page ? S2.DRAW_B : S2.DRAW_A; return ss(f, a, b); };
/** Hitler: watching from the board's right (HW), steps in front of the sheets for the rip (H2) */
export const HW: P2 = [SHEET_B[0] + 0.62, FZ + 0.5], H2: P2 = [(SHEET_A[0] + SHEET_B[0]) / 2, FZ];
// ---- note #24 (2026-11-19, the user's storyboard): "he tears the papers then cj comes and gives him the shovel ... after getting the
// shovel they dig and it becomes a hole in that place ... when it comes the scene of smoke talking make him walk over and look down
// the hole where they are digging". Staging details MINE: CJ brings two shovels from Hawking's side (594-646) and stops beside
// Hitler (side by side across the lens, 1 m apart), holds one out (636-650), Hitler grabs it (648); both dig the carpet in front
// of them from the hole's back rim (Hitler 660-, CJ 668-), the hole opens + deepens, Hitler hops in (688-698), CJ (740-750);
// Big Smoke walks to the left rim on "Big Smoke" (689-718) and looks down into it while he talks.
/** the hole in the carpet (club-local): centre + radius; depth below the floor by frame; the opening's radius by frame. They dig
 *  the ground they stand on: after the hand-off both step forward onto the spot (652-664), the carpet opens round them and they sink
 *  as it deepens (a blade drawn on a card sits at its feet, so the hole has to be under them to read as dug) */
export const DIG: P2 = [2.1, -2.45], DIG_R = 0.95; // note #27: wide enough that the high lens sees both diggers' heads inside the rim
// note #36: nothing shows before the first blade bites (Hitler's 1st stroke lands ~666); the hole grows bite by bite and they only
// sink once it has opened under their feet (they stand ~0.3 m off its centre)
export const DIG_BITE = 665;
export const digOpen = (f: number) => (f < DIG_BITE ? 0 : 0.14 + (DIG_R - 0.19) * ss(f, DIG_BITE, 706));
export const digD = (f: number) => 0.15 * ss(f, 676, 690) + 0.4 * ss(f, 690, 730) + 0.6 * ss(f, 730, 780) + 0.45 * ss(f, 780, 811);
export const CJ_H: P2 = [2.6, FZ], CJ2_WALK: [number, number] = [594, 646], HAND: [number, number] = [636, 652];
export const D_H: P2 = [1.68, -2.5], D_C: P2 = [2.54, -2.47], /* whole-film verifier r1: 0.62 m apart overlapped -> 0.86 m (1 m pushed CJ off the rim lens) */ STEP_IN: [number, number] = [652, 664];
export const hitler2At = (f: number): P2 => { const k = ss(f, 584, 598), k2 = ss(f, STEP_IN[0], STEP_IN[1]); const x = lerp(HW[0], H2[0], k), z = lerp(HW[1], H2[1], k); return [lerp(x, D_H[0], k2), lerp(z, D_H[1], k2)]; };
export const hitler2Y = (f: number) => -digD(f);
/** CJ: strolls over from Hawking's chair with the shovels (594-646), then onto the dig spot */
export const cj2At = (f: number): P2 => { const k = ss(f, CJ2_WALK[0], CJ2_WALK[1]), k2 = ss(f, STEP_IN[0], STEP_IN[1]); const x = lerp(CJ_B[0], CJ_H[0], k), z = lerp(CJ_B[1], CJ_H[1], k); return [lerp(x, D_C[0], k2), lerp(z, D_C[1], k2)]; };
export const cj2Y = (f: number) => -digD(f);
/** a dig stroke 0..1 (period 16 f, offset per digger): 0-.4 the blade drives down, .4-.6 the lift, .6-1 the toss over the shoulder */
export const strokeAt = (f: number, f0: number) => (f < f0 ? -1 : ((f - f0) % 16) / 16);
export const DIG_H = 660, DIG_C = 668;
/** Big Smoke walks from the board to the hole's left rim on "Big Smoke" and looks down into it */
export const SMOKE_RIM: P2 = [DIG[0] - DIG_R - 0.35, DIG[1] + 0.12], SMK_WALK: [number, number] = [689, 718];
export const smokeWalkAt = (f: number): P2 => { const k = ss(f, SMK_WALK[0], SMK_WALK[1]); return [lerp(SM_C[0], SMOKE_RIM[0], k), lerp(SM_C[1], SMOKE_RIM[1], k)]; };
/** the dirt heaps on the hole's right (both throw there; Hitler's clods fly over CJ) */
export const HEAP_H: P2 = [3.4, -2.85], HEAP_C: P2 = [3.3, -1.85];

// ================= SCENE 3 (PLAN_v3): the tunnel, the vault, the cave-in, 811-1094 =================
// street/under-local metres (PL.street = PL.under = origin). The tunnel axis runs from the shaft foot (-9, 20.8) to the breach
// under the vault (0, -50), floor y -7 (under.ts TUN); the vault floor y -4.5 with the breach hole at (0, -50) r 0.75.
const TA: P2 = [-9, 20.8], TB: P2 = [0, -50], TL = Math.hypot(TB[0] - TA[0], TB[1] - TA[1]);
export const TDIR: P2 = [(TB[0] - TA[0]) / TL, (TB[1] - TA[1]) / TL], TSIDE: P2 = [-TDIR[1], TDIR[0]];
/** a point in the tunnel: s metres from the shaft foot along the drive, r across (+ = TSIDE), y above the tunnel floor */
export const tunAt = (s: number, r = 0, y = 0): V3 => [TA[0] + TDIR[0] * s + TSIDE[0] * r, -7 + y, TA[1] + TDIR[1] * s + TSIDE[1] * r];
// note #24 (2026-11-19, the user's storyboard): no tunnel fly, no flashback. "then show them digging out of the vault ... the coming
// up also needs motion and camera fixes ... the hugging scene ... and when it says he hasnt stolen this much gold animate him shoving
// gold into his mouth pants and every where with dynamic camera movements". Beats on the VO: thumps under the vault floor + cracks
// (813-834), a shovel blade punches up (826-834), the slab bursts on "break" (834), Hitler's head (840), CJ's (846), Hitler climbs out
// (844-858), runs to the stack (858-866), hugs it on "hugs" (866-892), then stuffs bars: mouth (896-910, "stolen"), waistband
// (912-926, "this much"), pockets (928-942, "since"), an armful (944-958, "the war"). The drag (962-1004, note #25), the climb (#26).
export const S3 = { CRACK: [813, 834] as [number, number], THUMPS: [815, 821, 827], BLADE: [826, 834] as [number, number], PLATE: 834, HEAD_H: 840, HEAD_C: 846,
  OUT: [844, 856] as [number, number], RUN: [856, 869] as [number, number], HUG: 869, LETGO: [892, 898] as [number, number],
  MOUTH: [892, 904] as [number, number], PANTS: [910, 918] as [number, number], POCKETS: [924, 944] as [number, number], ARMFUL: [946, 960] as [number, number],
  DRAG: [962, 992] as [number, number], LOT: 992, CJ_UP: [1004, 1060] as [number, number], YANK: 1069, CAVE: 1072, DUST: [1074, 1100] as [number, number] };
export const BREACH: P2 = [0, -50], VAULT_Y = -4.5;
/** Hitler's gold stack on a pallet beside the breach (the hug) */
export const HUG_STACK: V3 = [0.6, VAULT_Y, -52.1]; // in the grate aisle beyond the hole (the cage bays + carts line both sides)
/** where he hugs (in front of the pallet, toward the hole) and where he stands to stuff the bars (left-front of the stack, it at his right) */
// the hug from BEHIND the stack (seen from the hole side: his face over the gold, his hands round both sides of it; from the front the
// chest-high stack hid his arms), the run goes round its left corner; then a step left, clear of it, for the stuffing
export const HUGP: P2 = [0.6, -52.62], STUFF: P2 = [-0.35, -52.8], RIM: P2 = [0.15, -50.85], RUNW: P2 = [-0.45, -52.45];
/** Hitler in the vault: chest-up in the hole, the climb (hands on the rim, a crouch up onto it), the run to the stack, the hug, a step
 *  back to the stuffing spot; y = his feet */
export const hitlerVault = (f: number): V3 => {
  const up = ss(f, S3.HEAD_H - 4, S3.HEAD_H + 3), out = ss(f, S3.OUT[0], S3.OUT[1]), run = ss(f, S3.RUN[0], S3.RUN[1]), back = ss(f, S3.LETGO[0], S3.LETGO[1]);
  const y = VAULT_Y - 1.9 + 0.9 * up + 1.035 * out; // note #31: feet on the grate top (VAULT_Y + 0.03), never in it
  const p0: P2 = [0.25, -50.05], p1 = [lerp(p0[0], RIM[0], ss(f, S3.OUT[0] + 6, S3.OUT[1])), lerp(p0[1], RIM[1], ss(f, S3.OUT[0] + 6, S3.OUT[1]))];
  // the dash: rim -> round the stack's left corner -> behind it (a 2-leg path by arc length)
  const l1 = Math.hypot(RUNW[0] - RIM[0], RUNW[1] - RIM[1]), l2 = Math.hypot(HUGP[0] - RUNW[0], HUGP[1] - RUNW[1]), d = run * (l1 + l2);
  const pr: P2 = d < l1 ? [lerp(p1[0], RUNW[0], d / l1), lerp(p1[1], RUNW[1], d / l1)] : [lerp(RUNW[0], HUGP[0], (d - l1) / l2), lerp(RUNW[1], HUGP[1], (d - l1) / l2)];
  const x = lerp(pr[0], STUFF[0], back), z = lerp(pr[1], STUFF[1], back);
  return [x, y, z]; };
export const CJ_V: P2 = [1.45, -50.7];
export const cjVault = (f: number): V3 => { const up = ss(f, S3.HEAD_C - 4, S3.HEAD_C + 3); return [-0.45, VAULT_Y - 2.0 + 0.85 * up, -50.35]; }; // chest-up at the hole's left the whole time, watching (he walked through the lens when he climbed out) // the hole's left side: never in front of the hug
/** the 3D bars he stuffs (s3set): when each lands and where on him (canvas offsets from the card centre in head heights, a tilt) */
export const STUFFED: { at: number; spot: "mouth" | "waist" | "pocket" | "arms"; dx: number; dy: number; roll: number }[] = [
  { at: 904, spot: "mouth", dx: 0, dy: 0, roll: 0 },
  { at: 918, spot: "waist", dx: 0.16, dy: 0, roll: 0.25 }, { at: 919, spot: "waist", dx: -0.12, dy: 0, roll: -0.2 },
  { at: 931, spot: "pocket", dx: -0.3, dy: 0, roll: 0.1 }, { at: 944, spot: "pocket", dx: 0.3, dy: 0, roll: -0.1 },
  { at: 958, spot: "arms", dx: 0, dy: 0, roll: 0.05 }, { at: 958, spot: "arms", dx: 0.02, dy: -0.07, roll: -0.04 }, { at: 958, spot: "arms", dx: -0.02, dy: -0.14, roll: 0.03 },
];
/** the gold sled dragged back toward the shaft (s decreasing), CJ hauling in front, Hitler shoving behind (962-1004, ~1 m/s) */
export const sledS = (f: number) => lerp(3.65, 1.85, ss(f, S3.DRAG[0], S3.DRAG[1])); // note #33: near the shaft portal (CJ ends inside it)
/** the lot (street, night): the shaft mouth (street.ts SHAFT -9, 22, w 2.4); Big Smoke on its -x side by the brace timber. Note #26
 *  ("a continuous shot ... cj climbs up but hitler didnt"): CJ is already a third of the way up the ladder at the dissolve (1004) and
 *  scrambles up (~2.6 m/s) to step off at the top (1048-1058); Hitler stays at the shaft foot with the sled, looking up */
export const SHAFT_C: P2 = [-9, 22], SMOKE_LOT: P2 = [-11.0, 22.0], TIMBER_AT: V3 = [-10.35, 0, 22.0]; // Smoke on the shaft's -x side just outside the A-frame legs, the brace across the collar at his feet
export const LADDER: P2 = [-9.62, 22.5]; // the shaft ladder stands on the -x wall (under.ts rails x -9.9, z 22.26-22.74); he faces it
/** note #32 ladder physics: 11 strokes of 0.6 m (two 0.3 m rungs) from the shaft floor (-7) to -0.4, then the step off onto the lot.
 *  Each stroke: one hand lets go and reaches up to the rung 1.8 m over the feet (first ~40 % of the stroke), then the body pulls up
 *  0.6 m (eased) while that hand + the other stay on their rungs; the feet land on a rung at every stroke end. */
export const CLIMB_N = 11, CLIMB_RISE = 0.6, CLIMB_Y0 = -7;
export const climbU = (f: number) => Math.max(0, Math.min(CLIMB_N, ((f - S3.CJ_UP[0]) / (S3.CJ_UP[1] - S3.CJ_UP[0])) * CLIMB_N));
const sm01 = (x: number) => sm(x);
/** the feet's height on the ladder (stair-stepped by the pulls) */
export const climbFeet = (f: number) => { const u = climbU(f), k = Math.min(CLIMB_N - 1, Math.floor(u)), fr = u - k; return CLIMB_Y0 + CLIMB_RISE * (u >= CLIMB_N ? CLIMB_N : k + sm01((fr - 0.3) / 0.7)); };
/** a hand's world height (h 0 = left, 1 = right): on its rung, or reaching from its old rung to the new one */
export const climbHand = (f: number, h: 0 | 1) => { const u = climbU(f), k = Math.min(CLIMB_N - 1, Math.floor(u)), fr = u - k, bj = (j: number) => CLIMB_Y0 + CLIMB_RISE * j;
  if (u >= CLIMB_N) { const j = (CLIMB_N - 1) % 2 === h ? CLIMB_N - 1 : CLIMB_N - 2; return bj(j) + 1.8; }
  if (k % 2 === h) return lerp(bj(k) + 0.6, bj(k) + 1.8, 1.04 * sm01(fr / 0.4) - 0.04 * sm01((fr - 0.4) / 0.2)); // a small overshoot onto the rung
  const j = k - 1; return bj(j) + 1.8; };
/** which hand is moving + how far through its reach (0..1), for the arm pose (elbow out on the reach) */
export const climbReach = (f: number, h: 0 | 1) => { const u = climbU(f), k = Math.floor(u), fr = u - k; return u < CLIMB_N && k % 2 === h ? Math.sin(Math.min(1, fr / 0.4) * Math.PI) : 0; };
const CJ_OFF: V3 = [-10.75, 0, 23.0], CJ_AWAY: V3 = [-11.5, 0, 25.2];
/** CJ: drops the rope at the portal (992), jogs to the ladder foot (992-1004), climbs (1004-1060), steps off over the collar (1060-1068),
 *  strolls off toward the rig behind the shaft (1072-1100) */
export const cjLot = (f: number): V3 => {
  if (f < S3.CJ_UP[0]) { const a = cjDrag(S3.DRAG[1]), k = ss(f, S3.DRAG[1], S3.CJ_UP[0]); return [lerp(a[0], LADDER[0], k), CLIMB_Y0, lerp(a[2], LADDER[1], k)]; }
  if (f < S3.CJ_UP[1]) return [LADDER[0], climbFeet(f), LADDER[1]];
  const k = ss(f, S3.CJ_UP[1], S3.CJ_UP[1] + 8), w = ss(f, 1072, 1100), top = climbFeet(S3.CJ_UP[1]);
  const x = lerp(lerp(LADDER[0], CJ_OFF[0], k), CJ_AWAY[0], w), z = lerp(lerp(LADDER[1], CJ_OFF[2], k), CJ_AWAY[2], w);
  return [x, lerp(top, 0.04, sm01(k * 1.6)) + 0.12 * Math.sin(Math.min(1, k * 1.25) * Math.PI), z]; };

// ================= SCENES 4-6 REBUILT (note #35, 2026-11-19, "from this section everything else is bad, repeated issues again
// and again"; every placement, beat and camera here is MINE for the user's verdict). Laid out so nothing passes through anything and
// nobody changes place unseen: the rig is parked beside the shaft (TRUCK0, nose to the gate); Big Smoke runs to it right after the
// cave-in and climbs in by the passenger door, sliding across to the wheel; CJ strolls after him. Cruiser 1 swings off Power St
// nose-first into the gate mouth and skids up to Hawking (cruiser 2 stops on the road); the cops run to him, he types "B", "Bi", the
// cuffs click on "cuff". The rig rolls out of the gate past them, LEFT onto Power St (-x), brakes + swerves at the roadblock. The yard:
// down the road through the crossing arm, stops with the cab on the main line; CJ talks, takes the keys, hops out, tiptoes to the
// fifth wheel, pulls the release (the trailer settles, the air lines pop and swing), locks Smoke in, says his line from the cab
// step, strolls off the line to the trailer; the train hits the cab: shoved, one roll through the air, a bounce, a slide to a stop
// short of the gantry; CJ climbs the trailer's front ladder and sits on its roof edge; the bowler flutters down beside him.
const nrm = (v: P2): P2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
/** a point at k (0..1) along a polyline, by arc length */
export const polyAt = (pts: P2[], k: number): P2 => { const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = segs.reduce((a, b) => a + b, 0);
  let d = clamp(k) * L; for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const u = segs[i] ? Math.min(1, d / segs[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; } d -= segs[i]; } return pts[pts.length - 1]; };
export const polyLen = (pts: P2[]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
/** a walker along a polyline from f0 to f1 at an even pace with eased ends (accelerate / brake over ~6 f) */
export const walkAt = (pts: P2[], f0: number, f1: number, f: number): P2 => { const T = f1 - f0, te = Math.min(6, T / 4) / T, u = clamp((f - f0) / T);
  const k = u < te ? (u * u) / (2 * te) : u > 1 - te ? 1 - te - ((1 - u) * (1 - u)) / (2 * te) : u - te / 2; return polyAt(pts, k / (1 - te)); };

// ---------- the rig: a pose = position + yaw (heading) + pitch (nose dip) + roll, applied Y then X then Z (three.js order "YXZ")
export type Rig = { x: number; y: number; z: number; yaw: number; pitch: number; roll: number };
/** a truck-local point (x across, y up, z forward) -> world, through a rig pose */
export const rigXf = (R: Rig, p: V3): V3 => {
  const cr = Math.cos(R.roll), sr = Math.sin(R.roll), cp = Math.cos(R.pitch), sp = Math.sin(R.pitch), cy = Math.cos(R.yaw), sy = Math.sin(R.yaw);
  const x1 = p[0] * cr - p[1] * sr, y1 = p[0] * sr + p[1] * cr, z1 = p[2]; // roll about z
  const y2 = y1 * cp - z1 * sp, z2 = y1 * sp + z1 * cp; // pitch about x (+ = nose down for a forward +z)
  return [R.x + x1 * cy + z2 * sy, R.y + y2, R.z - x1 * sy + z2 * cy]; // yaw about y
};
export type Pose2 = { x: number; z: number; yaw: number };
/** a point in the truck's frame (local x across, y up, z forward) in world coords, for a flat pose */
export const onTruck = (P: Pose2, lx: number, ly: number, lz: number, y0 = 0): V3 => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); return [P.x + lx * c + lz * s, y0 + ly, P.z - lx * s + lz * c]; };
/** the cab seats (vehicles.ts): driver x -0.55, passenger +0.55, seat top 1.75, front of the seat cushion z 0.5 */
export const SEAT_DRIVER: V3 = [-0.55, 1.75, 0.42], SEAT_PASS: V3 = [0.55, 1.75, 0.42];

/** note #39: the street's walking surfaces (street.ts slabs): road 0, kerb + sidewalks 0.15 (|z| 7.75..12, and the strip in front of
 *  the lot to 12.3), the lot's dirt 0.04; people stood at y 0 and their shoes sank into the dirt / sidewalk */
export const streetGroundY = (x: number, z: number) => { const az = Math.abs(z);
  if (az <= 7.5) return 0; if (az <= 12 || (z > 0 && z <= 12.3 && x > -20 && x < 20)) return x > 33 && x < 47 ? 0 : 0.15;
  if (z > 12.3 && z < 46 && x > -20 && x < 20) return 0.04; return -0.02; };
// ================= SCENE 4: the cops get Hawking (street-local) =================
export const TRUCK0: P2 = [-2.5, 22];
export const S4 = { ARRIVE: [1070, 1124] as [number, number], OUT: [1124, 1136] as [number, number], CUFF: 1201, WHEEL: [1336, 1400] as [number, number] };
/** Hawking at the gate (the lookout), facing the street; his right = (-fz, fx) */
export const LOT_HAWK0: P2 = [2.3, 13.6], LOT_FWD: P2 = nrm([-0.35, -0.94]), LOT_RIGHT: P2 = [-LOT_FWD[1], LOT_FWD[0]];
/** after the rig has gone by, a cop wheels him round cruiser 1's nose to its rear door */
const WHEEL_PATH: P2[] = [LOT_HAWK0, [1.2, 12.6], [1.15, 9.2]];
export const lotChairAt = (f: number): P2 => (f <= S4.WHEEL[0] ? LOT_HAWK0 : walkAt(WHEEL_PATH, S4.WHEEL[0], S4.WHEEL[1], f));
export const lotChairDir = (f: number): P2 => { if (f <= S4.WHEEL[0] + 1) return LOT_FWD; const a = lotChairAt(f - 1), b = lotChairAt(f + 1); return Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-4 ? nrm([-0.05, -1]) : nrm([b[0] - a[0], b[1] - a[1]]); };
/** cruiser 1: along Power St from +x (z 3) heading -x, a LEFT quarter turn (r 4) into the gate mouth, nose-first up the sidewalk to
 *  Hawking, the rear stepping out in a small skid; parked at C1 heading +z (yaw 0 + the skid) */
export const C1: P2 = [2.9, 9.4];
const CAR1 = { L0: 43.1, ARC: (4 * Math.PI) / 2, L2: 2.4 };
const car1Path = (s: number): { p: P2; h: P2 } => {
  if (s < CAR1.L0) return { p: [50 - s, 3.0], h: [-1, 0] };
  const a = s - CAR1.L0; if (a < CAR1.ARC) { const th = -Math.PI / 2 - a / 4; return { p: [6.9 + 4 * Math.cos(th), 7.0 + 4 * Math.sin(th)], h: [Math.sin(th), -Math.cos(th)] }; }
  return { p: [2.9, 7.0 + Math.min(CAR1.L2, a - CAR1.ARC)], h: [0, 1] }; };
const easeOut = (f: number, a: number, b: number, pw = 2.2) => 1 - (1 - clamp((f - a) / (b - a))) ** pw;
export const car1At = (f: number): Pose2 => { const L = CAR1.L0 + CAR1.ARC + CAR1.L2, { p, h } = car1Path(L * easeOut(f, S4.ARRIVE[0], S4.ARRIVE[1]));
  const skid = 0.24 * ss(f, 1110, 1121) - 0.1 * ss(f, 1121, 1132); return { x: p[0], z: p[1], yaw: Math.atan2(h[0], h[1]) + skid }; };
/** cruiser 2: straight down Power St behind it (z 4.4), stopping at x 9.5 with its rear swung out */
export const car2At = (f: number): Pose2 => { const k = easeOut(f, 1080, 1130, 2.0); return { x: lerp(58, 9.5, k), z: 4.4, yaw: -Math.PI / 2 + 0.3 * ss(f, 1116, 1130) }; };
/** the two cops in cruiser 1 (driver + rear seat, both on its left = +x side): in their seats (hidden in the body) -> out of the
 *  doors (S4.OUT) -> a sprint to Hawking. A stops in front of him (the questioning), B beside him on his right (the cuffs). */
const COP_LOC: [P2, P2] = [[1.0, 0.3], [-1.0, -0.95]]; // A: driver door (+x side), B: right rear door (-x side)
const copDoor = (i: 0 | 1, out: number, f = COP_RUN[i][0]): P2 => { const c = car1At(f), [lx, lz] = COP_LOC[i]; const q = onTruck(c, lx * lerp(0.35, 1.25, out), 0, lz); return [q[0], q[2]]; };
export const COP_TO: [P2, P2] = [[LOT_HAWK0[0] + LOT_FWD[0] * 0.8 + LOT_RIGHT[0] * 0.45, LOT_HAWK0[1] + LOT_FWD[1] * 0.8 + LOT_RIGHT[1] * 0.45],
  [LOT_HAWK0[0] + LOT_FWD[0] * 0.15 - LOT_RIGHT[0] * 0.82, LOT_HAWK0[1] + LOT_FWD[1] * 0.15 - LOT_RIGHT[1] * 0.82]]; // whole-film verifier r1: 0.62 stood inside the chair from the lens // B on his left (screen-right of him from the lens)
export const COP_RUN: [[number, number], [number, number]] = [[1136, 1164], [1140, 1184]];
const copPath = (i: 0 | 1): P2[] => (i === 0 ? [copDoor(0, 1), [4.25, 11.4], COP_TO[0]] : [copDoor(1, 1), [3.6, 12.6], [2.9, 14.7], COP_TO[1]] /* whole-film verifier r1: round BEHIND Hawking (the old path crossed the lens -> his face 1164-1173) */);
export const copAt = (i: 0 | 1, f: number): P2 => {
  if (f < S4.OUT[1] + i * 4) { if (f < S4.ARRIVE[1]) { const c = car1At(f), [lx, lz] = COP_LOC[i], q = onTruck(c, lx * 0.35, 0, lz); return [q[0], q[2]]; } return copDoor(i, ss(f, S4.OUT[0] + i * 4, S4.OUT[1] + i * 4), f); }
  const p = walkAt(copPath(i), COP_RUN[i][0], COP_RUN[i][1], f);
  if (i === 0 && f > S4.WHEEL[0]) { const c = lotChairAt(f); return [p[0] + c[0] - LOT_HAWK0[0], p[1] + c[1] - LOT_HAWK0[1]]; } // A pushes the chair (behind it)
  return p; };
/** metres a cop has run (for the gait) */
export const copRunM = (i: 0 | 1, f: number) => polyLen(copPath(i)) * clamp((f - COP_RUN[i][0]) / (COP_RUN[i][1] - COP_RUN[i][0]));

// ---- Big Smoke + CJ to the rig (scene 3's end -> scene 5): the passenger door is on the shaft side (local +x = world -x)
const T0P: Pose2 = { x: TRUCK0[0], z: TRUCK0[1], yaw: Math.PI };
export const PASS_OUT: P2 = (() => { const q = onTruck(T0P, 1.75, 0, 0.55); return [q[0], q[2]]; })();
/** Smoke runs round the south of the shaft (1094-1186), climbs in (1186-1204), slides over to the wheel (1204-1220) */
export const SMOKE_RUN: [number, number] = [1094, 1186], SMOKE_IN: [number, number] = [1186, 1204], SMOKE_SLIDE: [number, number] = [1204, 1220];
export const SMOKE_PATH: P2[] = [SMOKE_LOT, [-10.9, 20.0], [-7.4, 19.4], [-5.0, 20.4], PASS_OUT];
/** CJ strolls round the north of the shaft (1070-1248), climbs in (1248-1284; note #60: 22 f was too short to step in) */
export const CJ_WALK5: [number, number] = [1070, 1248], CJ_IN: [number, number] = [1248, 1284];
export const CJ_PATH5: P2[] = [[-10.75, 23.0], [-10.3, 24.0], [-7.6, 24.0], [-6.6, 22.2], [-5.25, 21.9], PASS_OUT]; /* verifier r2: wider of the open leaf until the lens is side-on */ // note #60 verifier r2: the last metres straight out from the doorway, not from behind the open leaf (hid him from the front-left lens 1234-1242)
/** climbing in at the passenger door, truck-local: ground -> onto the step plate -> straight UP to the floor height OUTSIDE the door
 *  skin (x 1.16) -> in over the floor and down onto the seat (-> slide across to the driver's seat for Smoke). Note #58: the old path
 *  moved in and up together, so the feet were inside the cab below its 1.25 floor (legs through the tub); now x only goes in once
 *  the feet are at the floor. `rx` = 1.16 + the body radius (fit() never pushes him during the rise), `seatY` = the seated feet
 *  height crew() uses (no pop at the hand-over). Returns the local feet point + how far through (0 ground .. 1 seated) */
export const CAB_FLOOR = 1.25, CAB_SKIN = 1.16;
/** Note #60 ("sliding, not animated") + its verifier: every leg is a stepped move (fractions of f1 - f0), up the two steps like
 *  stairs: ground -> step plate (0.56) -> second step (STEP2) -> the floor (1.25), each rise lifting the swing foot first and raising
 *  the body over the landing foot (march phase +.5 per step, a crouch to push from), then two steps in over the floor (phase 1.5 ->
 *  2.5 = both feet down, stride closing to ~0 for the chair-0 hand-over) -> sits in place (chair 0 -> 1). `leg` = the card's legs */
export const STEP2 = 0.89;
export const climbIn = (f: number, f0: number, f1: number, slideTo?: [number, number], rx = 1.42, seatY = CAB_FLOOR): { p: V3; seat: number; slide: number; leg: { mode: "march" | "sit"; phase: number; stride: number; crouch: number; chair: number } } => {
  const at = (u: number) => f0 + u * (f1 - f0), a = ss(f, f0, at(0.15)), r1 = ss(f, at(0.15), at(0.29)), r2 = ss(f, at(0.29), at(0.43)), w = ss(f, at(0.43), at(0.76)), b = ss(f, at(0.76), f1), sl = slideTo ? ss(f, slideTo[0], slideTo[1]) : 0;
  const rise = (k: number) => ss(k, 0.3, 1); // the swing foot is up before the body follows it
  const x = lerp(lerp(1.75, rx, a), SEAT_PASS[0], w), z = lerp(lerp(0.55, 0.65, a), SEAT_PASS[2], w);
  const y = 0.56 * rise(a) + (STEP2 - 0.56) * rise(r1) + (CAB_FLOOR - STEP2) * rise(r2) + (seatY - CAB_FLOOR) * b;
  const climbing = f < at(0.43), phase = (f < at(0.15) ? 0.5 * a : f < at(0.29) ? 0.5 + 0.5 * r1 : f < at(0.43) ? 1 + 0.5 * r2 : 1.5 + w) % 1;
  const stride = 0.6 * (1 - 0.85 * ss(f, at(0.62), at(0.76))), crouch = climbing ? 0.32 * Math.sin((f < at(0.15) ? a : f < at(0.29) ? r1 : r2) * Math.PI) : 0.12 * Math.sin(w * Math.PI);
  return { p: [lerp(x, SEAT_DRIVER[0], sl), y, z], seat: b, slide: sl, leg: f < at(0.76) ? { mode: "march", phase, stride, crouch, chair: 0 } : { mode: "sit", phase: 0, stride: 0, crouch: 0, chair: b } }; };

// ================= SCENE 5: the getaway (street-local) =================
export const S5 = { GO: 1300, YARD: 1397, STOP: 1497 }; // note #42: no brake at the roadblock any more: it smashes through (CRASH below)
/** the lot -> Power St path: straight -z from TRUCK0 to z 8, a LEFT turn (r 6, centre (-8.5, 8)) onto Power St heading -x (z 2) */
const streetPath = (s: number): { p: P2; h: P2 } => {
  if (s < 14) return { p: [TRUCK0[0], TRUCK0[1] - s], h: [0, -1] };
  const a = s - 14, R = 6, arc = (R * Math.PI) / 2;
  if (a < arc) { const th = -a / R; return { p: [-8.5 + R * Math.cos(th), 8 + R * Math.sin(th)], h: [Math.sin(th), -Math.cos(th)] }; }
  return { p: [-8.5 - (a - arc), 2], h: [-1, 0] };
};
/** the roadblock: four cruisers across Power St, west of the lot (the rig turns left toward it) */
export const ROADBLOCK = { x: -54, zs: [-5.4, -1.8, 1.8, 5.4] };
/** metres driven: still until GO, up to 0.9 m/f over 26 f, flat out through the roadblock (note #42: the hit costs it speed for a
 *  moment, then it rolls on) */
const SV0 = (f: number) => (f < S5.GO ? 0 : 0.9 * Math.min(1, (f - S5.GO) / 26));
const SS0: number[] = (() => { const out: number[] = []; let x = 0; for (let f = 0; f <= 2000; f++) { out.push(x); x += SV0(f); } return out; })();
/** the frame the rig's nose (3.78 m ahead) reaches the cruisers' near flank (x -53) */
export const CRASH = (() => { for (let f = S5.GO; f < 1500; f++) { const s = SS0[f] + 3.78 - 14 - 3 * Math.PI; if (s > 0 && -8.5 - s <= ROADBLOCK.x + 1.0) return f; } return 1380; })();
const SV = (f: number) => SV0(f) * (f < CRASH ? 1 : 1 - 0.22 * Math.exp(-(f - CRASH) / 8));
const SS: number[] = (() => { const out: number[] = []; let x = 0; for (let f = 0; f <= 2000; f++) { out.push(x); x += SV(f); } return out; })();
export const streetS = (f: number) => SS[Math.max(0, Math.min(SS.length - 1, Math.round(f)))];
const yawOf = (h: P2) => Math.atan2(h[0], h[1]);
/** the nose dips under braking (pitch +) and rocks back after the stop; a lurch back on the pull-off */
const brakePitch = (f: number, b0: number, b1: number, go = -1) => 0.035 * ss(f, b0, b0 + 4) * (1 - ss(f, b1, b1 + 3)) - 0.022 * (f > b1 ? Math.exp(-(f - b1) / 7) * Math.sin(((f - b1) / 7) * Math.PI) : 0)
  - (go >= 0 && f > go ? 0.018 * Math.exp(-(f - go) / 8) * Math.sin(((f - go) / 8) * Math.PI) : 0);
/** the trailer's kingpin sits KP behind the tractor origin (3.1: its front wall clears the sleeper's back by 0.2 m) */
export const KP = 3.1;
/** the tractor + trailer poses on the street at frame f; the hit jolts the yaw (a fishtail) and kicks the nose up */
export const streetTruck = (f: number): { truck: Pose2; trailer: Pose2; pitch: number } => {
  const s = streetS(f), { p, h } = streetPath(s), g = f - CRASH, sw = g > 0 ? 0.09 * Math.exp(-g / 9) * Math.sin(g * 0.45) : 0;
  const kp: P2 = [p[0] - h[0] * KP, p[1] - h[1] * KP], back = streetPath(s - KP - 10).p;
  return { truck: { x: p[0], z: p[1], yaw: yawOf(h) + sw }, trailer: { x: kp[0], z: kp[1], yaw: yawOf([kp[0] - back[0], kp[1] - back[1]]) - 0.35 * sw }, pitch: brakePitch(f, 99999, 99999, S5.GO) - (g > 0 ? 0.03 * Math.exp(-g / 5) * Math.sin(g * 0.8) : 0) }; };
export const streetRig = (f: number): Rig => { const T = streetTruck(f); return { x: T.truck.x, y: 0.04, z: T.truck.z, yaw: T.truck.yaw, pitch: T.pitch, roll: 0 }; };
/** note #42: the roadblock cruisers when the rig smashes through (integrated once, like the cab in the yard): the one in its lane
 *  (2) is thrown ahead, cartwheeling once onto its roof; the two it clips (1, 3) are shoved aside spinning; 0 only rocks.
 *  [x, y, z, yaw, roll] per frame from CRASH; y = the body's lift off the road */
type CarK = { x: number; y: number; z: number; yaw: number; roll: number };
const RB_KICK: { d: number; vx: number; vy: number; vz: number; vyaw: number; roll: number; mu: number }[] = [
  { d: 2, vx: -0.08, vy: 0, vz: -0.02, vyaw: 0.01, roll: 0, mu: 0.02 }, { d: 1, vx: -0.55, vy: 0.05, vz: -0.16, vyaw: -0.14, roll: 0, mu: 0.025 },
  { d: 0, vx: -1.05, vy: 0.2, vz: 0.03, vyaw: 0.09, roll: Math.PI, mu: 0.03 }, { d: 1, vx: -0.4, vy: 0.04, vz: 0.09, vyaw: 0.16, roll: 0, mu: 0.03 }];
const RB: CarK[][] = ROADBLOCK.zs.map((z0, i) => {
  const k = RB_KICK[i], x0 = ROADBLOCK.x - (i % 2) * 0.8, yaw0 = (i % 2 ? 0.25 : -0.2) + Math.PI, G = 9.8 / 900;
  let T = 0; { let y = 0, vy = k.vy; do { vy -= G; y += vy; T++; } while (y > 0 && T < 200); } // airtime (for one clean flip)
  const out: CarK[] = []; let x = x0, y = 0, z = z0, vx = k.vx, vy = k.vy, vz = k.vz, yaw = yaw0, roll = 0, landed = false;
  for (let g = 0; g <= 160; g++) {
    if (g >= k.d) { if (!landed) { vy -= G; y += vy; roll += k.roll / T; if (y <= 0) { y = 0; landed = true; roll = k.roll; vx *= 0.6; vz *= 0.6; } }
      x += vx; z += vz; yaw += k.vyaw * Math.max(0, Math.hypot(vx, vz) / Math.max(1e-3, Math.hypot(k.vx, k.vz)));
      if (landed) { const sp = Math.hypot(vx, vz), n = Math.max(0, sp - k.mu) / (sp || 1); vx *= n; vz *= n; } }
    out.push({ x, y: landed ? 0.02 * Math.exp(-(g - k.d - T) / 4) * Math.abs(Math.sin((g - k.d - T) * 1.2)) : y, z, yaw, roll }); }
  return out; });
export const roadblockCar = (i: number, f: number): CarK => { const A = RB[i]; return A[Math.max(0, Math.min(A.length - 1, f - CRASH))]; };
/** the three cops firing at the rig from in front of the roadblock (1338-1381), then ducking as it smashes through */
export const RB_COPS: P2[] = [[-50.2, -4.4], [-50.6, 5.3], [-52.3, 6.6]]; // in front of the cruisers, clear of the rig's lane (z 0.75-3.25), inside the 9:16 frame

// ================= SCENE 6: the yard (yard-local metres; the crossing is at x 0, the main line along x at z 0) =================
/** the yard truck down the road from z 40 (1388) to z 1.0 (1497): a fast run (the arm hit lands on "train yard"), easing onto the tracks */
export const yardTruckZ = (f: number) => {
  const a = Math.min(1, Math.max(0, (f - 1388) / 48)), b = Math.min(1, Math.max(0, (f - 1436) / (S5.STOP - 1436)));
  return f < 1436 ? 40 - 34 * (a < 0.7 ? a / 0.85 : 0.7 / 0.85 + (1 - 0.7 / 0.85) * (1 - (1 - (a - 0.7) / 0.3) ** 2)) : 6 - 5 * (1 - (1 - b) ** 2); };
/** when the nose (3.78 m ahead of the truck origin) reaches the near crossing arm at z 3.6 */
export const ARM_HIT = (() => { for (let f = 1388; f < S5.STOP; f++) if (yardTruckZ(f) - 3.78 <= 3.6) return f; return S5.STOP; })();
export const TRUCK_Y: P2 = [0.2, 1.0];
export const S6 = { TALK: [1474, 1534] as [number, number], KEYS: [1520, 1534] as [number, number], HOP: [1534, 1552] as [number, number], WALK: [1552, 1598] as [number, number],
  SHH: [1574, 1594] as [number, number], GRAB: [1598, 1606] as [number, number], PULL: [1606, 1613] as [number, number], DROP: 1613, HOSE: [1615, 1621] as [number, number], TO_WIN: [1626, 1664] as [number, number],
  FOB: 1638, YANK: [1644, 1658] as [number, number], SLIDE: [1658, 1672] as [number, number], UP: [1664, 1673] as [number, number], LINE: [1673, 1716] as [number, number], DOWN: [1715, 1724] as [number, number],
  AWAY: [1724, 1764] as [number, number], SAYHI: [1720, 1750] as [number, number], SALUTE: [1726, 1746] as [number, number], HIT: 1772, CLIMB: [1778, 1814] as [number, number],
  SIT: [1814, 1830] as [number, number], HAT_LAND: 1864, END: 1930 };
/** the yard ground: the crossing plateau (rail-top height) over |z| < 3.2, ramps down to the dirt by |z| 6.2 */
const RAIL_Y0 = 0.57; // yard.ts RAIL_Y (kept local: yard.ts imports this module)
export const groundY = (x: number, z: number) => (Math.abs(x) > 4 ? (Math.abs(z) < 2.4 ? 0.3 : 0) : Math.abs(z) < 3.2 ? RAIL_Y0 : Math.max(0, RAIL_Y0 * (1 - (Math.abs(z) - 3.2) / 3)));
/** the loco nose x: 1.2 m/f until it hits the cab's -x flank on "smashes", then braking hard to a stop ~26 m on */
const SHOVE = [0, 0.3, 0.9, 1.8, 2.7]; // the first frame of the shove eased (0.45 -> 0.3) so the cab never jumps on the impact frame (camcheck TELEPORT)
export const trainX = (f: number) => { const g = f - S6.HIT; if (g < 0) return -1.05 + 1.2 * g; if (g <= 4) return -1.05 + SHOVE[Math.floor(g)] + (SHOVE[Math.min(4, Math.floor(g) + 1)] - SHOVE[Math.floor(g)]) * (g - Math.floor(g));
  return -1.05 + 2.7 + 0.95 * 22 * (1 - Math.exp(-(g - 4) / 22)); };
// ---- the cab after the hit (physics, integrated once): shoved by the nose for 4 f, then thrown with one full roll about its long
// axis (about the cab's centre, so no corner goes through the ground), a landing + one small bounce, a slide to a stop with friction
const G = 9.8 / 900, CAB_C: V3 = [0, 1.65, -0.4];
type CabState = { cx: number; cy: number; cz: number; yaw: number; roll: number; landed: boolean };
const CAB: CabState[] = (() => {
  const out: CabState[] = [], z = TRUCK_Y[1] + 0.4, cy0 = RAIL_Y0 + 1.65;
  let cx = 0.2, cy = cy0, vx = 0, vy = 0, roll = 0, vroll = 0, yaw = Math.PI, landed = false, bounces = 0;
  for (let g = 0; g <= 260; g++) {
    if (g <= 4) { cx = 0.2 + SHOVE[g]; if (g === 4) { vx = 1.1; vy = 0.17; vroll = (-2 * Math.PI) / 33.5; } }
    else { vy -= G; cx += vx; cy += vy; if (!landed) { vx *= 0.97; roll += vroll; yaw += 0.004; } else { yaw += 0.006 * Math.sign(vx) * Math.min(1, vx / 0.3); }
      const e = 1.65 * Math.abs(Math.cos(roll)) + 1.25 * Math.abs(Math.sin(roll)), gy = groundY(cx, z) + e;
      if (cy <= gy && vy < 0) { cy = gy; if (!landed) { landed = true; vx *= 0.8; } vy = bounces < 1 ? -0.3 * vy : 0; bounces++; }
      if (landed) roll += (-2 * Math.PI - roll) * 0.28; // verifier r4: it tips onto its wheels over ~8 f (the landing used to snap the last ~40 deg in one frame)
      if (landed && cy <= gy + 1e-3) vx = Math.max(0, vx - 0.016); }
    out.push({ cx, cy, cz: z, yaw, roll: landed ? roll + 0.06 * Math.exp(-(g - 38) / 8) * Math.sin(g * 0.9) : roll, landed }); }
  return out; })();
export const CAB_LAND = S6.HIT + CAB.findIndex((c) => c.landed);
/** the tractor (cab) rig in the yard: rolling in + the brake dip, the lift when the trailer comes off, the physics after the hit */
export const yardRig = (f: number): Rig => {
  if (f < S6.HIT) { const lift = 0.04 * ss(f, S6.DROP, S6.DROP + 4) + 0.015 * (f > S6.DROP + 4 ? Math.exp(-(f - S6.DROP - 4) / 6) * Math.sin((f - S6.DROP - 4) * 0.9) : 0);
    const yank = f >= S6.YANK[0] && f < S6.YANK[1] ? 0.012 * Math.sin((f - S6.YANK[0]) * 1.4) : 0; // the cab rocks as Smoke yanks his locked door
    return { x: TRUCK_Y[0], y: RAIL_Y0 + lift, z: yardTruckZ(f), yaw: Math.PI, pitch: brakePitch(f, 1470, S5.STOP), roll: yank - 0.007 * smokeHeave(f) }; } // note #46: the cab leans as he heaves
  const c = CAB[Math.min(CAB.length - 1, Math.max(0, Math.round(f - S6.HIT)))], R0: Rig = { x: 0, y: 0, z: 0, yaw: c.yaw, pitch: 0, roll: c.roll }, off = rigXf(R0, CAB_C);
  return { x: c.cx - off[0], y: c.cy - off[1], z: c.cz - off[2], yaw: c.yaw, pitch: 0, roll: c.roll }; };
/** the cab's centre (for the camera to follow) */
export const cabCentre = (f: number): V3 => rigXf(yardRig(f), CAB_C);
/** the trailer: hooked behind the tractor (2.75 m) until the kingpin lets go, then settling onto its landing legs */
export const yardTrailer = (f: number): Rig => ({ x: TRUCK_Y[0], y: RAIL_Y0 - 0.06 * ss(f, S6.DROP, S6.DROP + 6) + 0.012 * (f > S6.DROP + 6 ? Math.exp(-(f - S6.DROP - 6) / 5) * Math.sin((f - S6.DROP - 6) * 1.1) : 0),
  z: (f < S6.DROP ? yardTruckZ(f) : TRUCK_Y[1]) + KP, yaw: Math.PI, pitch: f < S6.DROP ? brakePitch(f, 1470, S5.STOP) * 0.3 : -0.012 * ss(f, S6.DROP, S6.DROP + 6), roll: 0 });
/** the fifth-wheel release knob (world, yard-local): pulled out 0.25 m over S6.PULL */
export const knobAt = (f: number): V3 => { const R = yardRig(Math.min(f, S6.HIT - 1)); return rigXf(R, [1.86 + 0.25 * ss(f, S6.PULL[0], S6.PULL[1]), 0.95, -2.45]); };
// ---- CJ's marks (yard-local ground points; the truck at TRUCK_Y heading -z, so truck-local +x = world -x)
const TLc = (lx: number, lz: number): P2 => [TRUCK_Y[0] - lx, TRUCK_Y[1] - lz];
export const CJ_STEP: V3 = [TLc(1.42, 0.5)[0], 0.56, TLc(1.42, 0.5)[1]]; // the step's back end: the mirror head stays in front of him // standing on the cab step's outer edge, face at the window
export const CJ_OUT: P2 = TLc(1.75, 0.4), CJ_HITCH: P2 = [-2.25, 2.95], CJ_LADDER: P2 = [-0.6, 2.86];
/** note #45: CJ says his line from the ground beside the passenger door (no climbing back up on the step), a little toward the nose so
 *  he looks up and back at Smoke stuck in the window */
export const CJ_DOOR: P2 = [-2.05, -0.35];
/** the passenger door's swing (rad, 0 shut, -1.4 open) on the street rig (Smoke + CJ climbing in) and the yard rig (CJ hopping out) */
export const doorStreet = (f: number) => -1.4 * (ss(f, 1179, 1186) * (1 - ss(f, 1205, 1213)) + ss(f, 1222, 1230) * (1 - ss(f, 1292, 1300)));
export const doorYard = (f: number) => -1.4 * ss(f, 1526, 1534) * (1 - ss(f, 1553, 1561));
/** note #45: Big Smoke tries to squeeze out of the passenger window (after the fob locks him in and his door won't open) and gets stuck
 *  at the belly: 0 seated .. 1 head + shoulders out (1668-1680), wedged till he slumps back in (1738-1748) */
export const smokeWindow = (f: number) => ss(f, 1668, 1680) * (1 - ss(f, 1738, 1748));
/** note #46: his pushes to get out while wedged (an 18 f cycle): a dip (anticipation), a hard heave up against the frame, a jammed
 *  hold, then he slips back down; -0.3 .. 1. The cab rocks with each shove (yardRig) */
export const smokeHeave = (f: number) => { if (f < 1680 || f >= 1738) return 0; const u = ((f - 1680) % 18) / 18;
  return u < 0.2 ? -0.3 * Math.sin((u / 0.2) * Math.PI) : u < 0.5 ? sm((u - 0.2) / 0.3) : u < 0.62 ? 1 : 1 - sm((u - 0.62) / 0.38); };
/** the trailer's front ladder (x -0.6, on the front wall at z 2.85) and CJ's seat on the roof's front edge, legs over the front */
export const LADDER_X = -0.6, TRAILER_FRONT = TRUCK_Y[1] + 3.1 - 0.9, ROOF_Y = 4.1;
export const CJ_ROOF: V3 = [-0.55, ROOF_Y, TRAILER_FRONT + 0.1];
const CLIMB2 = { n: 7, rise: ROOF_Y / 7 };
/** CJ's trailer climb: n strokes; feet height above the yard ground under the ladder, a hand's height, which hand reaches */
export const cjClimbU = (f: number) => clamp((f - S6.CLIMB[0]) / (S6.CLIMB[1] - S6.CLIMB[0])) * CLIMB2.n;
export const cjClimbFeet = (f: number) => { const u = cjClimbU(f), k = Math.min(CLIMB2.n - 1, Math.floor(u)), fr = u - k; return CLIMB2.rise * (u >= CLIMB2.n ? CLIMB2.n : k + sm((fr - 0.3) / 0.7)); };
export const cjClimbHand = (f: number, h: 0 | 1) => { const u = cjClimbU(f), k = Math.min(CLIMB2.n - 1, Math.floor(u)), fr = u - k, bj = (j: number) => CLIMB2.rise * j;
  if (u >= CLIMB2.n) return bj(CLIMB2.n) + 0.9;
  if (k % 2 === h) return lerp(bj(k) + 0.6, bj(k) + 1.8, 1.04 * sm(fr / 0.4) - 0.04 * sm((fr - 0.4) / 0.2));
  return bj(Math.max(0, k - 1)) + 1.8; };
export const cjClimbReach = (f: number, h: 0 | 1) => { const u = cjClimbU(f), k = Math.floor(u), fr = u - k; return u < CLIMB2.n && k % 2 === h ? Math.sin(Math.min(1, fr / 0.4) * Math.PI) : 0; };
/** CJ's feet through scene 6 (yard-local, y absolute) after he leaves the seat */
export const cjYard = (f: number): V3 => {
  const seatW = rigXf(yardRig(S6.HOP[0]), [SEAT_PASS[0], SEAT_PASS[1] - 0.48, SEAT_PASS[2]]), stepW = rigXf(yardRig(S6.HOP[0]), [1.25, 0.56, 0.5]);
  const g = (p: P2): V3 => [p[0], groundY(p[0], p[1]), p[1]];
  if (f < S6.HOP[1]) { const a = ss(f, S6.HOP[0], S6.HOP[0] + 9), b = ss(f, S6.HOP[0] + 8, S6.HOP[1]), o = g(CJ_OUT);
    return [lerp(lerp(seatW[0], stepW[0], a), o[0], b), lerp(lerp(seatW[1], stepW[1], a), o[1], b) + 0.1 * Math.sin(a * Math.PI) + 0.14 * Math.sin(b * Math.PI), lerp(lerp(seatW[2], stepW[2], a), o[2], b)]; }
  if (f < S6.TO_WIN[0]) return g(walkAt([CJ_OUT, [-1.75, 1.7], CJ_HITCH], S6.WALK[0], S6.WALK[1], f));
  if (f < S6.AWAY[0]) return g(walkAt([CJ_HITCH, [-2.3, 1.4], CJ_DOOR], S6.TO_WIN[0], S6.TO_WIN[1], f)); // note #45: stays on the ground
  if (f < S6.CLIMB[0]) return g(walkAt([CJ_DOOR, [-2.1, 1.3], [-1.25, 2.1], CJ_LADDER], S6.AWAY[0], S6.AWAY[1], f));
  const lad = g(CJ_LADDER);
  if (f < S6.CLIMB[1]) { const k = ss(f, S6.CLIMB[0], S6.CLIMB[0] + 6); return [lad[0], lad[1] + cjClimbFeet(f), lerp(lad[2], TRAILER_FRONT - 0.32, k)]; }
  // over the top: a step up and onto the roof, standing just behind its front edge (the cast then sits him down onto the edge)
  const k = ss(f, S6.CLIMB[1], S6.SIT[0]), top: V3 = [lad[0], lad[1] + CLIMB2.rise * CLIMB2.n, TRAILER_FRONT - 0.32], roof = RAIL_Y0 - 0.06 + ROOF_Y;
  return [lerp(top[0], CJ_ROOF[0], k), lerp(top[1], roof, k) + 0.22 * Math.sin(k * Math.PI), lerp(top[2], CJ_ROOF[2] + 0.4, k)]; };
/** note #40 (2026-11-19, "a proper handcuff design that's animated properly"): one cuff (A) in cop B's fist, the other (B) dangling
 *  on the chain and swinging as he runs in; he brings them down to Hawking's wrists (1187-1195): cuff B snaps shut round his
 *  screen-right wrist (1195), cuff A round the other (1201, on "cuff"); B lets go. The two wrists sit side by side ACROSS the lens
 *  (camera right), so the drawn hands (pinned to these points) always land inside the rings. `right` = the lens's right (x, z). */
export const CUFF = { SHOW: 1155, CARRY: [1187, 1195] as [number, number], CLICK_B: 1195, CLICK_A: 1201, OPEN: 2.3 };
export type CuffPose = { a: V3; b: V3; jawA: number; jawB: number; hand: V3; wrists: [V3, V3] };
const jawAt = (f: number, c: number) => (f < c - 3 ? CUFF.OPEN : CUFF.OPEN * (1 - ss(f, c - 3, c)) - (f >= c ? 0.18 * Math.exp(-(f - c) / 2.5) * Math.sin((f - c) * 1.6) : 0));
export const cuffPose = (f: number, right: P2): CuffPose => {
  const ch = lotChairAt(f), d = lotChairDir(f), L: V3 = [ch[0] + d[0] * 0.52, 0.98, ch[1] + d[1] * 0.52], s = 0.075;
  const w1: V3 = [L[0] - right[0] * s, L[1], L[2] - right[1] * s], w2: V3 = [L[0] + right[0] * s, L[1], L[2] + right[1] * s];
  const bp = copAt(1, Math.min(f, S4.CUFF + 2)), H: V3 = [bp[0] + LOT_RIGHT[0] * 0.3 + LOT_FWD[0] * 0.15, 1.12, bp[1] + LOT_RIGHT[1] * 0.3 + LOT_FWD[1] * 0.15];
  const run = clamp((f - COP_RUN[1][0]) / (COP_RUN[1][1] - COP_RUN[1][0])), th = (0.45 * Math.sin(f * 0.42) * (run > 0 && run < 1 ? 1 : 0) + 0.3 * Math.sin(f * 0.21) * Math.exp(-Math.max(0, f - COP_RUN[1][1]) / 10)) * (1 - ss(f, CUFF.CARRY[0] - 4, CUFF.CARRY[0]));
  const dn: V3 = [H[0] + right[0] * 0.17 * Math.sin(th), H[1] - 0.17 * Math.cos(th), H[2] + right[1] * 0.17 * Math.sin(th)];
  const kb = ss(f, CUFF.CARRY[0], CUFF.CARRY[1]), ka = ss(f, CUFF.CARRY[0] + 2, CUFF.CLICK_A - 1), lp = (p: V3, q: V3, k: number): V3 => [lerp(p[0], q[0], k), lerp(p[1], q[1], k) + 0.04 * Math.sin(k * Math.PI), lerp(p[2], q[2], k)];
  const a = lp(H, w1, ka), b = lp(dn, w2, kb);
  return { a, b, jawA: jawAt(f, CUFF.CLICK_A), jawB: jawAt(f, CUFF.CLICK_B), hand: a, wrists: [w1, w2] }; };
/** where the cuffs are: in cop B's fist as he comes in, then clicked onto Hawking's wrists in his lap on "cuff" (s3set poses them) */
export const cuffsAt = (f: number): V3 => { const ch = lotChairAt(f), d = lotChairDir(f), lap: V3 = [ch[0] + d[0] * 0.55, 1.0, ch[1] + d[1] * 0.55];
  if (f >= S4.CUFF) return lap; const b = copAt(1, f), hand: V3 = [b[0] + LOT_RIGHT[0] * 0.3 + LOT_FWD[0] * 0.15, 1.12, b[1] + LOT_RIGHT[1] * 0.3 + LOT_FWD[1] * 0.15], k = ss(f, S4.CUFF - 12, S4.CUFF);
  return [lerp(hand[0], lap[0], k), lerp(hand[1], lap[1], k) + 0.06 * Math.sin(k * Math.PI), lerp(hand[2], lap[2], k)]; };

// ================= SCENE 1 v2 (user notes #1-#5, 2026-11-18; every shot here is MINE for the user's verdict) =================
// 0-176   the hook INSIDE the depository's banking hall (user: "at the building ... walking inside it looking super professional
//         while there are NPCs"): the four stride down the red runner toward the lens in an echelon so every face reads.
// 172-378 the club: Hawking with a laptop + a tech aura ("lookout", "one word a minute"), Big Smoke's laugh, CJ + Hawking "relax".
// 374-442 the street (day): Hawking snatches a granny's purse, a cop stops him on "nobody suspects", lets him go on "wheelchair".
export const V1Y = 0; // the hook plays in the banking hall (lobby.ts), lobby-local metres, floor y 0
/** each man's spot in the echelon: [x, metres behind the leader (Hitler)] */
export const CREW1 = { hitler: [1.05, 0] as P2, hawking: [0.35, 0.55] as P2, cj: [-0.3, 1.1] as P2, smoke: [-0.98, 1.65] as P2 };
/** the leader's z: one unbroken confident walk -z down the red runner from the doors (1.05 m/s, the whole hook) */
const V1W: number[] = (() => { const out: number[] = []; let s = 0; for (let f = 0; f <= 500; f++) { out.push(s); s += 0.035; } return out; })();
export const v1S = (f: number) => V1W[Math.max(0, Math.min(V1W.length - 1, Math.round(f)))];
export const v1Lead = (f: number) => 7.4 - v1S(f);
export const v1At = (who: keyof typeof CREW1, f: number): V3 => [CREW1[who][0], V1Y, v1Lead(f) + CREW1[who][1]];
/** the NPCs in the hall (lobby-local): the businessman crossing behind them toward the doors, walking -x */
export const npcBiz = (f: number): P2 => [5.5 - 0.04 * f, 9.4];

// ---- the club: the laptop + the aura behind Hawking (the chair's speech screen hides while he holds the laptop)
export const LAPTOP: [number, number] = [172, 442];
export const AURA: [number, number] = [182, 252];
export const auraAt = (f: number) => ss(f, AURA[0], AURA[0] + 14) * (1 - ss(f, AURA[1] - 16, AURA[1]));

// ---- the crime (street-local, day): the bus bench (street.ts busBench at (-26, 11), facing -z)
export const S1C = { A: 384, GRAB: 392, STOP: 410, LOOK: 412, LETGO: 420, END: 442 };
export const BENCH: P2 = [-26, 11], BENCH_SEAT = 0.5, WALK_Y = 0.15;
/** Hawking's chair along the sidewalk: from +x, past the bench (grab at 386), braking into the cop's raised hand (400), held, then
 *  rolling on past him (420-) */
const CRW: number[] = (() => { const out: number[] = []; let x = -25.9 + 0.15 * 392; for (let f = 0; f <= 500; f++) { out.push(x);
  const v = f < 400 ? 0.15 : f < 412 ? 0.15 * (1 - (f - 400) / 12) : f < 422 ? 0 : 0.1 * Math.min(1, (f - 422) / 10); x -= v; } return out; })();
export const crimeChair = (f: number): P2 => { const x = CRW[Math.max(0, Math.min(CRW.length - 1, Math.round(f)))]; return [x, 9.6 + 0.4 * Math.exp(-((x + 25.9) ** 2) / 1.2)]; }; // swerves in to the bench for the grab
/** the cop: steps out from -x into the chair's path (388-398), hand up; steps aside toward the street (420-432) to let him by */
/** note #25: in the drag CJ hauls the rope over his right shoulder with a lantern in his left fist, Hitler shoves the sled with his
 *  left hand and carries a lantern in his right (hand offsets from the shoulder in head heights; s3set hangs the lights there) */
export const C_LANT: P2 = [-0.55, 0.5], H_LANT: P2 = [0.55, 0.42], C_ROPE: P2 = [0.18, -0.32];
export const cjDrag = (f: number): V3 => tunAt(sledS(f) - 2.15, -0.42, 0);
export const hitlerDrag = (f: number): V3 => tunAt(sledS(f) + 1.05, 0.3, 0);
export const HITLER_FOOT: V3 = tunAt(1.85 + 1.05, 0.3, 0); // note #33: he stays in the tunnel by the portal with the sled
/** Hitler's feet through scene 3 (the vault, the drag, the shaft foot) */
export const hitler3At = (f: number): V3 => (f < S3.DRAG[0] ? hitlerVault(f) : hitlerDrag(f));

// ================= note #28 (2026-11-19): the hug, frame by frame (869-898) =================
// anticipation: arms flung wide as he lands behind the tower (864-869) -> the wrap (869-876): his own 3D arms swing round both sides of
// the tower and slap onto its front face (a small overshoot) while he drops his chin onto the top bars -> three squeezes (876-892,
// one every 6 f: the arms tighten, he sinks a little, the cheek rubs side to side) -> the let-go (892-898): the arms spring open
export const HUG = { WRAP: [869, 876] as [number, number], SQ: [876, 892] as [number, number], OPEN: [892, 897] as [number, number] };
export const hugWrap = (f: number) => (1.08 * ss(f, HUG.WRAP[0], HUG.WRAP[1] - 1) - 0.08 * ss(f, HUG.WRAP[1] - 1, HUG.WRAP[1] + 2)) * (1 - ss(f, HUG.OPEN[0], HUG.OPEN[1]));
export const hugSqueeze = (f: number) => (f < HUG.SQ[0] || f >= HUG.SQ[1] ? 0 : Math.sin((((f - HUG.SQ[0]) % 6) / 6) * Math.PI) ** 2);
export const hugCrouch = (f: number) => 1.15 * ss(f, HUG.WRAP[0], HUG.WRAP[1]) * (1 - ss(f, HUG.OPEN[0], HUG.OPEN[1])) + 0.3 * hugSqueeze(f);
/** the tower Hitler hugs (s3props hugStack): 0.5 x 0.44 m of bars, 1.12 m tall on its pallet */
export const HUG_BOX = { hx: 0.25, hz: 0.22, top: 1.12 };
