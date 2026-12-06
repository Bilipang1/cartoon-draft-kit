// Heist — WORLD TOUR (2026-11-18, user: "build the world for the heist script and use real reference from the game").
// CORE §1 order: world tour (one slow push per set) + cast sheet before any shot table. These cameras are MINE and only show
// the sets; the film's shots come from the user's storyboard later. Places 3 km apart in one scene (PL); the tunnel + vault
// (under) sit right under Power Street (street), so they share its origin. Metres, y up.
import { FPS, V3 } from "../../engine/math";
import { timeline, Key, ShotDef, Dof, glide, knotPath } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { v1Lead, sm, lerp } from "./moves";
import { ROOM, SCR, SCRW, INS_D, HAWK_LENS, CLOCK, hitlerAt, along, D, LEFT, RIGHT, P0, P2, PHOTO, HAWK, CJ_A, CJ_B, SMOKE, SMOKE_FWD, CHAIR_Y, hawkYaw, ss, H2, tunAt, S3, BREACH, VAULT_Y, HUG_STACK, sledS, SMOKE_LOT, SHAFT_C, climbU, S4, LOT_HAWK0, LOT_FWD, lotChairAt, S5, streetTruck, onTruck, yardTruckZ, S6, cabCentre, CAB_LAND, SHEET_A, SHEET_B, SM_C } from "./moves";
import { RAIL_Y } from "./yard";
import { trainX } from "./moves";
import { VAN, DRILL } from "./s2set";
export { FPS };
export type { V3 };

export const PL = { club: [-3000, 0, 0] as V3, street: [0, 0, 0] as V3, under: [0, 0, 0] as V3, yard: [3000, 0, 0] as V3, lobby: [0, 0, 3000] as V3 };
export type Place = keyof typeof PL;
export const GROUP: Record<Place, string> = { club: "hsClub", street: "hsStreet", under: "hsUnder", yard: "hsYard", lobby: "hsLobby" };
const HIDE: Record<Place, Place[]> = { club: ["street", "under", "yard", "lobby"], street: ["club", "yard", "lobby"], under: ["club", "yard", "lobby"], yard: ["club", "street", "under", "lobby"], lobby: ["club", "street", "under", "yard"] };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const tour = (p: Place, a: number, b: number, pos0: V3, pos1: V3, look0: V3, look1: V3, fov = 52): Key[] =>
  [{ f: a, s: (f) => { const k = glide((f - a) / (b - a)); return { pos: add(PL[p], lerp3(pos0, pos1, k)), look: add(PL[p], lerp3(look0, look1, k)), fov }; } }];

/** a point on the tunnel's centre line (s metres from the shaft, y above its floor), set coordinates (under.ts TUN) */
const tun = (s: number, y: number): V3 => { const ax = -9, az = 20.8, dx = 9, dz = -70.8, L = Math.hypot(dx, dz); return [ax + (dx / L) * s, -7 + y, az + (dz / L) * s]; };
type T = { p: Place; light: ShotDef["light"]; len: number; pos0: V3; pos1: V3; look0: V3; look1: V3; fov?: number; sunW?: V3; cops?: boolean; caveIn?: boolean; train?: number };
const SUN = { street: [0.5, 0.75, 0.43] as V3, yard: [-0.5, 0.6, 0.62] as V3 };
const TOUR: T[] = [
  { p: "club", light: "interior", len: 150, pos0: [4.3, 2.55, 4.1], pos1: [3.7, 2.35, 3.2], look0: [-0.6, 1.2, -2.6], look1: [-0.5, 1.25, -2.9], fov: 58 },
  { p: "club", light: "interior", len: 120, pos0: [1.2, 1.65, 0.9], pos1: [0.7, 1.6, 0.2], look0: [-0.3, 1.5, -3.45], look1: [-0.3, 1.55, -3.45], fov: 52 },
  { p: "street", light: "day", len: 150, pos0: [12, 8, 44], pos1: [9, 9.5, 36], look0: [0, 12, -40], look1: [0, 14, -42], fov: 54, sunW: SUN.street },
  { p: "street", light: "day", len: 130, pos0: [-4, 15, 33], pos1: [-5.5, 13, 30], look0: [-8.5, 0, 24], look1: [-9, 0, 24.5], fov: 54, sunW: SUN.street },
  { p: "street", light: "night", len: 150, pos0: [18, 3.8, -3.5], pos1: [15, 3.5, -1.5], look0: [-1, 0.9, 13], look1: [-1, 0.9, 14], fov: 54, sunW: SUN.street, cops: true },
  { p: "under", light: "interior", len: 140, pos0: tun(2.5, 1.45), pos1: tun(6.5, 1.4), look0: tun(20, 1.0), look1: tun(24, 1.0), fov: 56 },
  { p: "under", light: "interior", len: 150, pos0: [0.7, -2.5, -42.6], pos1: [0.5, -2.6, -44.4], look0: [-0.4, -3.4, -55], look1: [-0.4, -3.4, -56], fov: 56 },
  { p: "yard", light: "night", len: 150, pos0: [19, 4.4, -3.4], pos1: [16.5, 4.1, -3.3], look0: [-28, 2.2, -2.2], look1: [-29, 2.2, -2.4], fov: 54, sunW: [0.6, 0.5, 0.62], train: -52 },
  { p: "yard", light: "golden", len: 150, pos0: [26, 30, 22], pos1: [22, 27, 17], look0: [-28, 0, -10], look1: [-29, 0, -11], fov: 54, sunW: SUN.yard, train: -34 },
];
export const SHOTS: ShotDef[] = [];
export const CAMS: Record<number, Key[]> = {};
/** per tour shot: which DYN states show (the cops at the lot gate, the caved-in shaft) */
export const TOUR_STATE: Record<number, { cops?: boolean; caveIn?: boolean; train?: number; a?: number }> = {};
/** FILM = the video on the user's VO (2026-11-18); false = the world tour above */
export const FILM = true;
// ---- the film, scene by scene (CORE §1: one scene per clip, then the user's notes). Shot plan: out/heist/plan/PLAN_v1.md,
// every camera here is MINE (the user gave no storyboard) and is for their verdict. Voice frame = picture frame.
type K = { f: number; pos: V3; look: V3; fov: number };
const kc = (f: number, pos: V3, look: V3, fov = 52): K => ({ f, pos: add(PL.club, pos), look: add(PL.club, look), fov });
/** take 1 = the hook H1 "the door kick" (out/heist/plan/PLAN_v2.md ★, every camera MINE): one continuous take in the backroom,
 *  computed from Hitler's walk (moves.ts). f0 low on the club door -> the kick (3) -> follow his front 3/4 as he storms in, the
 *  look sliding onto each man on his name (Hawking 32, CJ 50, Big Smoke 69) -> arc round behind his shoulder onto the board as he
 *  slams the vault photo ("gold vault" 151) + push into it -> fly to Hawking ("lookout" 174) and push into his screen ("one word"
 *  217-247) -> out and round onto Big Smoke's face ("cracks up" 290) -> back to the CJ + Hawking depth two-shot ("CJ" 347), low
 *  on "wheelchair" (430). */
const deg = Math.PI / 180;
const hit3 = (f: number, y = 1.55): V3 => { const [x, z] = hitlerAt(f); return [x, y, z]; };
const orbit = (f: number, th: number, R: number, y: number): V3 => { const [x, z] = hitlerAt(f), c = Math.cos(th * deg), s2 = Math.sin(th * deg);
  return [x + R * (c * D[0] + s2 * LEFT[0]), y, z + R * (c * D[1] + s2 * LEFT[1])]; };
const side3 = (sL: number, r: number, y: number): V3 => { const [x, z] = along(sL, r); return [x, y, z]; };
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const toLens = (P: V3, n: V3, d: number, dy = 0): V3 => [P[0] + n[0] * d, P[1] + n[1] * d + dy, P[2] + n[2] * d];
const TWO: V3 = [HAWK[0] + ROOM[0] * 3.0 + D[0] * 0.9, 1.45, HAWK[1] + ROOM[1] * 3.0 + D[1] * 0.9];
/** the yaw that points Hawking's chair at the two-shot lens (CJ spins it 410-428) */
export const YAW_LENS = Math.atan2(TWO[0] - HAWK[0], TWO[2] - HAWK[1]);
/** chest-up on Hawking: d metres out along the room direction, the screen (chest) + face + the clock over his head in frame */
const HAWK_CU = (d: number): V3 => [HAWK[0] + ROOM[0] * d, 1.52, HAWK[1] + ROOM[1] * d];
const HAWK_CUL: V3 = [HAWK[0] + ROOM[0] * 0.3, 1.62, HAWK[1] + ROOM[1] * 0.3];
const MID: V3 = [(CJ_B[0] + HAWK[0]) / 2, 1.2, (CJ_B[1] + HAWK[1]) / 2];
/** the pad held up (s2set: Smoke's card + toward the lens 0.38, y 1.32) and its page A (screen-left from the front = +D side) */
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const PAD_C: V3 = [SMOKE[0] + SMOKE_FWD[0] * 0.62, 1.06, SMOKE[1] + SMOKE_FWD[1] * 0.62];
const PAGE_A: V3 = [PAD_C[0] + D[0] * 0.18, 1.06, PAD_C[2] + D[1] * 0.18];
// ================= SCENE 1 v2 (user notes #1-#5 + "make the first hook inside the actual building", 2026-11-18; MINE) =================
/** shot 1, the banking hall (lobby, interior): a ground lens backing down the red runner ahead of the four striding in from the
 *  doors (door guards + a businessman behind them, each name centred on its word), up to the group, then craning up and round
 *  to their right for the whole hall: the teller counter, the queue, the gold case and the giant vault door ajar with the gold
 *  glowing ("biggest gold vault"). The leader's z = v1Lead(f) (moves.ts). MINE for the user's verdict. */
const LZ = v1Lead, kl = (f: number, pos: V3, look: V3, fov = 52): K => ({ f, pos: add(PL.lobby, pos), look: add(PL.lobby, look), fov });
const LOBBY1: K[] = [
  // user 2026-11-19: the roll-call titles sit in the top band, so the look rides head height (heads ~40 % down, under the titles,
  // the floor rings still in frame) and the lens stands a little further back
  kl(0, [0.9, 0.45, LZ(0) - 3.9], [1.0, 1.8, LZ(0)]),
  kl(14, [0.82, 0.65, LZ(14) - 4.1], [0.92, 1.8, LZ(14) + 0.1]),
  kl(32, [0.5, 0.95, LZ(32) - 4.3], [0.35, 1.7, LZ(32) + 0.55]),
  kl(50, [0.3, 1.25, LZ(50) - 5.4], [0.1, 1.8, LZ(50) + 1.1]), // verifier: back + a touch left so Hitler stays whole on CJ's name
  kl(72, [-0.2, 1.3, LZ(72) - 5.1], [-0.55, 1.75, LZ(72) + 1.65]),
  // "just teamed up to rob": one quick orbit round the walking group (it stays centred) from their front, past their right side
  // and round behind them (76-118); "GTA 5's biggest gold vault": on over their heads' line toward the vault as the huge door
  // swings open on the gold (lobby.ts poseLobby 112-138), ~1.8 s on the reveal
  ...[76, 83, 90, 97, 104, 111, 118].map((f) => { const u = sm((f - 76) / 42), th = Math.PI * u, C: V3 = [0.05, 1.15, LZ(f) + 0.85]; // an ellipse round their open left side (Hitler leads on the right): 4.4 m out, between the columns, high over Big Smoke
    return kl(f, [C[0] - Math.sin(th) * 4.4, 1.75 + 1.6 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2), C[2] - Math.cos(th) * 5.0], C); }),
  kl(136, [0.6, 3.1, LZ(136) + 4.6], [-0.1, 2.2, -16.5], 54),
  kl(178, [0.3, 3.0, LZ(178) + 3.6], [0.0, 2.6, -19.0], 50),
];
/** shot 2, the club: Hawking medium (whole chair, the laptop, the aura, the clock over his head), a slow arc ("lookout",
 *  "one word a minute") -> a quick truck along the wall onto Big Smoke alone, medium, his side table beside him (the laugh,
 *  "we're so dead" pointing off right at Hawking) -> back along the wall onto the CJ + Hawking two-shot ("CJ goes, relax") */
const HC: V3 = [HAWK[0] + ROOM[0] * 0.3, 1.05, HAWK[1] + ROOM[1] * 0.3];
const hawkLens = (d: number, lat: number, y: number): V3 => [HC[0] + ROOM[0] * d + D[0] * lat, y, HC[2] + ROOM[1] * d + D[1] * lat];
const SC: V3 = [SMOKE[0] + SMOKE_FWD[0] * 0.22, 0.98, SMOKE[1] + SMOKE_FWD[1] * 0.22];
/** the two framings of the laugh -> relax take: Big Smoke (on his turned chair's front edge) + CJ, then CJ + Hawking; the lens sits
 *  d metres out along the room direction from their midpoint (the poker chairs stay >= 1 m behind it) */
const SM_CJ: V3 = [(SMOKE[0] - 0.12 + CJ_A[0]) / 2, 1.0, (SMOKE[1] + 0.28 + CJ_A[1]) / 2], CJ_HK: V3 = [(CJ_B[0] + HAWK[0] + ROOM[0] * 0.3) / 2, 1.0, (CJ_B[1] + HAWK[1] + ROOM[1] * 0.3) / 2];
const crewLens = (m: V3, d: number, y: number): V3 => [m[0] + SMOKE_FWD[0] * d, y, m[2] + SMOKE_FWD[1] * d];
/** the laptop screen's centre (s1set: chair-local (0, 0.2, 0.46), the lid tilted back 0.32) */
const LAP: V3 = [HAWK[0] + ROOM[0] * 0.42, CHAIR_Y + 0.33, HAWK[1] + ROOM[1] * 0.42];
/** "CJ goes, relax" two-shot: further out, CJ whole on the left, Hawking right (note #9) */
const TWO2: V3 = [HAWK[0] + ROOM[0] * 3.6 + D[0] * 0.7, 1.4, HAWK[1] + ROOM[1] * 3.6 + D[1] * 0.7], MID2B: V3 = [MID[0] * 0.8 + CJ_B[0] * 0.2, 1.15, MID[2] * 0.8 + CJ_B[1] * 0.2];
const smokeLens = (d: number, lat: number, y: number): V3 => [SC[0] + SMOKE_FWD[0] * d + D[0] * lat, y, SC[2] + SMOKE_FWD[1] * d + D[1] * lat];
/** note #15: the word box on the laptop (s1set: hinge chair-local (0, 0.2, 0.46), lid back 0.32, box centre 0.066 up the lid) and
 *  the lid's facing (tilted up 0.31); the insert lens sits on that line so the whole screen + the typed word read */
const BOX: V3 = [HAWK[0] + ROOM[0] * 0.44, CHAIR_Y + 0.263, HAWK[1] + ROOM[1] * 0.44];
const boxLens = (d: number): V3 => [BOX[0] + ROOM[0] * 0.95 * d, BOX[1] + 0.31 * d, BOX[2] + ROOM[1] * 0.95 * d];
/** note #16: the laugh framing leans onto Big Smoke (70 % his side of the pair), a little closer */
const SMF: V3 = [lerp3(SM_CJ, [SMOKE[0] - 0.12, 1.0, SMOKE[1] + 0.28], 0.5)[0], 1.0, lerp3(SM_CJ, [SMOKE[0] - 0.12, 1.0, SMOKE[1] + 0.28], 0.5)[2]];
const SMK61: V3 = [SMOKE[0] - 0.12, 1.0, SMOKE[1] + 0.28], CJ61: V3 = lerp3(SM_CJ, [CJ_A[0], 1.0, CJ_A[1]], 0.4); // note #61 lens targets
const CLUB_A: K[] = [
  // note #14: Hawking centred, head ~40 % from the top, the wall round his head free for the chalk math; a slow creep in
  kc(166, hawkLens(3.0, -0.2, 1.42), [HC[0], 1.36, HC[2]], 50),
  kc(196, hawkLens(2.75, -0.1, 1.4), [HC[0], 1.34, HC[2]], 50),
  // note #15: one push down onto the laptop, landing by "talks" (212) with the WHOLE screen in frame, then a creep while it types
  // H / He / Hel (212 / 226 / 240), back out on "minute"
  // dense keys on one line: a lone close key made the spline overshoot past the laptop (LESSONS: inserts = in, hold, out)
  ...[214, 220, 226, 232, 238, 244, 250].map((f) => kc(f, boxLens(1.3 - 0.12 * (f - 214) / 36), BOX, 46)),
  // notes #11/#12/#16: out of the laptop and along the wall onto Big Smoke (+ CJ beside him) for the laugh and "we're so dead"
  kc(257, boxLens(1.75), [BOX[0], BOX[1] + 0.12, BOX[2]], 48), // straight back off the screen first (sweeping sideways off it ran 140 px/f)
  kc(272, [lerp3(boxLens(1.18), crewLens(SMF, 4.0, 1.32), 0.5)[0] + SMOKE_FWD[0] * 1.6, 1.4, lerp3(boxLens(1.18), crewLens(SMF, 4.0, 1.32), 0.5)[2] + SMOKE_FWD[1] * 1.6], [SMF[0], 1.25, SMF[2]], 50), // back into the room first: the straight path brushed past CJ
  kc(288, crewLens(SMF, 4.05, 1.33), [SMF[0], 1.3, SMF[2]], 52), // landed before the burst (LAUGH 290)
  // note #61 ("this talking scene camera stays a lot long so it becomes boring"; moves MINE for the user's verdict): one quick leg per
  // beat instead of a 100 f hold: a creep in through the laugh -> down + in on Big Smoke for "we're so dead" -> up + across onto CJ's
  // side for "relax", both faces in frame
  kc(306, crewLens(SMF, 3.75, 1.32), [SMF[0], 1.3, SMF[2]], 52),
  kc(324, crewLens(SMK61, 3.0, 1.12), [SMK61[0], 1.36, SMK61[2]], 50),
  kc(342, crewLens(SMK61, 2.85, 1.12), [SMK61[0], 1.37, SMK61[2]], 50),
  kc(352, lerp3(crewLens(SMK61, 3.3, 1.95), crewLens(CJ61, 3.6, 1.95), 0.45), lerp3([SMK61[0], 1.3, SMK61[2]], [CJ61[0], 1.3, CJ61[2]], 0.5), 52), // rise first: the near head (Smoke) drops below CJ's while the lens crosses
  kc(364, crewLens(CJ61, 3.8, 1.62), [CJ61[0], 1.32, CJ61[2]], 52),
  kc(392, crewLens(CJ61, 3.6, 1.55), [CJ61[0], 1.3, CJ61[2]], 52),
];
/** shot 3, the crime (street, day): from the road's edge onto the bus bench: Hawking zooms in from the left, snatches the granny's
 *  handbag, she topples off the bench; pan with him into the cop's raised hand ("Nobody"), the stare, the cop waves him on */
const CRIME: K[] = [
  // note #10: down the sidewalk at Hawking zooming toward us; the granny + her red bag on the bench in the middle distance
  { f: 380, pos: [-32.4, 1.35, 9.15], look: [-25.2, 0.95, 10.0], fov: 44 },
  { f: 394, pos: [-32.6, 1.32, 9.1], look: [-26.5, 0.95, 9.95], fov: 46 },
  { f: 410, pos: [-33.0, 1.28, 9.0], look: [-28.5, 1.0, 9.4], fov: 50 },
  { f: 446, pos: [-33.7, 1.28, 8.95], look: [-29.6, 1.0, 9.4], fov: 50 },
];
/** scene 2 v2 (notes #19-#21, 2026-11-19, shots MINE for the user's verdict): front-on to the big heist board. Big Smoke + sheet A
 *  while he draws plan A, a truck right with his side-step for plan B, wider on "plans" (both sheets, him stepping back proud),
 *  then a push into sheet A (the truck drawing) for the dissolve into the imagined street take */
const MIDS: V3 = [(SHEET_A[0] + SHEET_B[0]) / 2, 1.2, SHEET_A[2]];
const HOOK: K[] = [
  kc(438, [1.55, 1.5, 0.4], [0.95, 1.2, -3.1], 50),
  kc(470, [1.5, 1.48, 0.2], [1.0, 1.2, -3.1], 50),
  kc(488, [1.95, 1.48, 0.25], [1.5, 1.2, -3.1], 50), // with his side-step to sheet B (479-486)
  kc(498, [1.75, 1.5, 0.55], [1.35, 1.22, -3.1], 50), // "two plans": both sheets, him stepping back proud
  kc(506, [SHEET_A[0] + 0.45, 1.3, -2.0], SHEET_A, 46), // from his right: he stepped back left (SM_C) // into sheet A: the truck -> bank drawing
  kc(514, [SHEET_A[0] + 0.25, 1.24, -2.45], SHEET_A, 44),
];
/** the imagined plans in ONE sepia street take (note #21: "no dissolve, a smooth camera move to show one sneak and the other
 *  drilling"): behind the gold van rolling into the loading dock, the crew's faces in its back windows ("sneak in with the gold
 *  trucks"); it drives into the dark bay; on "or" the lens pans left along the wing's wall onto the drill boring in ("drill
 *  through the wall"), a slow creep on the bite; dissolve back to the board on "But Hitler" */
const VIG: K[] = [
  { f: 500, pos: [VAN.x - 0.6, 2.05, -3.5], look: [VAN.x, 1.9, -8.7], fov: 48 },
  { f: 516, pos: [VAN.x - 0.55, 2.0, -5.4], look: [VAN.x, 1.9, -10.9], fov: 48 },
  { f: 530, pos: [VAN.x + 0.3, 2.1, -8.6], look: [VAN.x, 1.85, -16.4], fov: 50 },
  { f: 540, pos: [VAN.x - 0.5, 2.25, -9.0], look: [VAN.x - 0.8, 1.7, -19.0], fov: 50 },
  { f: 560, pos: [-31.5, 2.3, -9.3], look: [DRILL.x + 0.6, 1.15, -15.3], fov: 50 }, // the rig + its rider whole, the bite on the wall
  { f: 576, pos: [-31.9, 2.25, -9.9], look: [DRILL.x + 0.6, 1.15, -15.5], fov: 50 },
  { f: 590, pos: [-32.2, 2.2, -10.4], look: [DRILL.x + 0.6, 1.15, -15.7], fov: 50 },
];
/** back at the board (note #24, the user's beats; lens moves MINE): wide -> Hitler rips + tears -> pull back right as CJ walks in
 *  with the shovels -> the hand-off two-shot -> low on the blades biting the carpet, the hole opening -> left onto Big Smoke walking
 *  to the rim on "Big Smoke", him looking down into the hole with the diggers in it -> crane up over the hole on "Hitler and CJ do
 *  the digging" (both in it, dirt flying) -> push down into the hole (the hole's centre = the join into the vault) */
const BACK: K[] = [
  kc(572, [1.5, 1.65, 3.2], [1.5, 1.22, -3.1], 54), // wide: Big Smoke, the sheets, Hitler, all whole
  kc(592, [1.6, 1.55, 2.3], [1.58, 1.2, -3.1], 52),
  kc(610, [1.75, 1.5, 1.0], [1.65, 1.15, -3.0], 50), // the tear
  kc(626, [2.3, 1.55, 1.35], [2.05, 1.1, -2.95], 52), // pulling back right: CJ walks in with the shovels
  kc(646, [2.15, 1.45, 1.0], [2.1, 1.1, -2.95], 50), // the hand-off between them
  kc(664, [2.15, 1.3, 1.25], [2.1, 1.0, -2.45], 50), // low: the blades bite the carpet, the hole opens
  kc(686, [1.85, 1.4, 1.0], [2.05, 0.8, -2.45], 52),
  kc(704, [0.6, 1.6, 1.5], [1.0, 1.0, -2.6], 52), // "Big Smoke": onto him walking over
  kc(722, [1.1, 2.0, 1.95], [1.75, 0.55, -2.45], 52), // whole-film verifier r1: back 0.4 m, the wider-spaced diggers + Smoke all in // at the rim looking down, the diggers in the hole
  kc(748, [1.15, 2.1, 1.75], [1.65, 0.35, -2.45], 52), // verifier r2: the push cut Smoke at the left edge 755-765
  kc(776, [2.1, 3.05, -0.35], [2.1, -0.35, -2.95], 54), // "so Hitler and CJ do the digging": crane up over the hole (note #37: the hole centred, not in the top half)
  kc(795, [2.1, 2.95, -0.85], [2.1, -0.5, -2.95], 54),
  kc(811, [2.1, 2.4, -1.1], [2.1, -1.6, -2.46], 50), // down into the hole: its centre is the join
];
// ================= SCENE 3 (PLAN_v3) =================
const W: (k: [number, number, number]) => K = (k) => ({ f: 0, pos: k, look: k, fov: 50 });
void W;
/** 6 (note #24): the vault, every lens MINE: high over the breach as the floor thumps + cracks (the hole's centre = the club's last
 *  frame) -> on the burst ("break") crane back + down to a low 3/4 on the climb out -> up over the hole and round to the front-left of
 *  the stack for the hug -> push in on his mouth (the first bar), drop to the waistband, orbit left round him (the pockets), pull back
 *  wide and up on the armful */
const VAULT: K[] = [
  { f: 811, pos: [0.35, -2.2, -47.5], look: [0, -4.5, -50.0], fov: 54 },
  { f: 828, pos: [0.3, -2.45, -47.75], look: [0, -4.5, -50.0], fov: 52 },
  { f: 846, pos: [0.25, -3.2, -46.6], look: [-0.05, -3.9, -50.5], fov: 52 },
  { f: 858, pos: [0.3, -3.1, -47.0], look: [-0.2, -3.8, -51.2], fov: 52 },
  { f: 870, pos: [1.15, -2.6, -49.25], look: [0.6, -3.3, -52.7], fov: 52 },
  { f: 891, pos: [1.1, -2.65, -49.6], look: [0.6, -3.25, -52.75], fov: 50 },
  { f: 904, pos: [-0.76, -2.95, -50.75], look: [-0.35, -2.78, -52.8], fov: 50 }, // whole-film verifier r1: head cut at the top 903-945 -> back + aim higher
  { f: 918, pos: [-1.15, -3.2, -50.35], look: [-0.35, -3.05, -52.8], fov: 50 },
  { f: 936, pos: [-1.85, -3.18, -50.98], look: [-0.35, -3.12, -52.8], fov: 50 },
  { f: 950, pos: [-1.5, -2.65, -50.0], look: [0.0, -3.65, -52.7], fov: 52 },
  // note #49: the dissolve into the tunnel laid CJ's big legs over the vault floor beside Hitler ("legs going inside"): the take now ends
  // on a push into the gold tower until gold fills the frame, so the tunnel (the gold on the sled mid-frame) fades in over gold
  { f: 957, pos: [-0.9, -3.05, -50.3], look: [0.35, -3.8, -52.0], fov: 52 },
  { f: 962, pos: [0.6, -3.92, -51.2], look: [0.6, -3.94, -52.1], fov: 50 },
];
/** notes #32 + #33 (2026-11-19, "do an aerial view and do a continuous camera shot from the tunnel till this section"): ONE take
 *  962-1216, no dissolve, no dust cover. The drag at the shaft end of the tunnel, the lens backing ahead of them through the portal
 *  into the shaft and rising (CJ drops the rope and jogs to the ladder under it) -> it rises WITH CJ up the ladder from the shaft's
 *  +x/+z corner, his back 3/4, keeping him in the same screen spot (the Samurai ref: the eye stays put) -> out of the mouth up into an
 *  aerial over the lot (~45 deg down) on Big Smoke at the brace: the yank, the cave-in, the dust boiling up out of the shaft -> on
 *  "the crash brings the cops" the aerial swings down the lot to the gate as the cruisers skid up -> down behind Hawking as the cops
 *  get out -> round his front (the hook's chest-up callback), as before */
const climbBody = (f: number) => -7 + 0.6 * climbU(f);
const DRAG: K[] = [
  { f: 962, pos: tunAt(-1.3, 0.25, 1.6), look: tunAt(2.5, -0.35, 0.9), fov: 54 }, // verifier: CJ was cut by the left edge
  { f: 978, pos: tunAt(-1.9, 0.35, 1.9), look: tunAt(1.9, -0.35, 1.12), fov: 54 }, // whole-film verifier r1: CJ's head cut at the top 978-987
  { f: 990, pos: [-8.05, -3.85, 23.0], look: [-9.2, -6.3, 21.1], fov: 56 }, // up into the shaft's +x/+z corner before CJ comes through the portal
  { f: 998, pos: [-8.1, -4.05, 23.05], look: [-9.5, -6.3, 22.0], fov: 56 }, // high in the +x/+z corner: CJ jogs under it to the ladder
  // the climb: the lens rides 3 m over him, behind his right shoulder (he faces the -x wall), so he keeps one screen spot
  ...[1004, 1010, 1016, 1022, 1028, 1034, 1040, 1046, 1052, 1060].map((f) => ({ f, pos: [-8.4, climbBody(f) + 3.0, 22.9] as V3, look: [-9.62, climbBody(f) + 0.85, 22.45] as V3, fov: 56 })),
  // out of the mouth up into the aerial on Big Smoke at the brace (the yank 1069, the cave-in, the dust boiling up)
  { f: 1072, pos: [-3.6, 6.4, 24.6], look: [-10.4, 0.4, 22.0], fov: 54 },
  // the cave-in: the lens orbits up round the back of the shaft (the dust boiling out stays the subject) into an aerial down the length
  // of the lot: Big Smoke + the dust near, Hawking at the gate mid-frame, the street beyond where the cruisers skid up
  { f: 1086, pos: [-9.5, 8.5, 30.0], look: [-9.0, 0.5, 20.5], fov: 54 },
  { f: 1100, pos: [-15.5, 7.5, 27.5], look: [-1.5, 0.3, 13.5], fov: 54 }, // behind Big Smoke, down the length of the lot: him + the dust near, Hawking + the gate mid, the street far
  { f: 1116, pos: [-14.8, 7.2, 26.9], look: [-1.0, 0.3, 13.2], fov: 54 },
];
/** (the old LOT keys live in backup/heist_n27_35_20261119/story.ts; the old scenes 4-6 keys in backup/heist_n35_20261119/story.ts) */
// ================= SCENES 4-6 REBUILT (note #35, 2026-11-19; every camera MINE for the user's verdict) =================
// The street take runs on from the cave-in aerial: a flight down through the gate mouth onto Hawking's front-left 3/4 as cruiser 1
// skids up and the cops run in (the questioning, "B", "Bi", the cuffs on "cuff") -> a dolly forward + rise through the gate to the
// rig's nose (CJ climbs in on "like nothing happened", Smoke at the wheel through the windshield) -> the rig pulls off at the lens:
// it rises and slides right, the rig rolls under it and turns left onto Power St -> a high chase off its right flank, the road ahead
// to the roadblock (the brake + swerve). Dissolve (a new place) with the cab centred in both.
const sk = (f: number, pos: V3, look: V3, fov: number): K => ({ f, pos, look, fov });
const tr = (f: number, l: V3, t: V3, fov: number): K => { const P = streetTruck(f).truck; return { f, pos: onTruck(P, l[0], l[1], l[2], 0.04), look: onTruck(P, t[0], t[1], t[2], 0.04), fov }; };
const COPS: K[] = [
  sk(1132, [-5.5, 7.5, 12.0], [1.6, 1.2, 12.9], 54),
  sk(1148, [-1.6, 1.62, 10.8], [2.15, 1.25, 13.15], 52),
  sk(1176, [-1.69, 1.6, 10.84], [2.04, 1.2, 13.39], 50), // whole-film verifier r1: look eased toward cop B (now 0.2 m further off the chair)
  sk(1196, [-1.49, 1.56, 11.09], [1.99, 1.14, 13.49], 49), // verifier r2: back 0.4 m so cop A (left) + cop B (right) both fit the cuff beat
  sk(1206, [-1.44, 1.56, 11.14], [1.99, 1.14, 13.49], 49),
  // pull back onto the road: Hawking + the cops on the right, the rig beyond on the left (CJ strolling up to it) -> over to its
  // passenger-side front 3/4 (the step CJ climbs, Smoke at the wheel through the windshield)
  sk(1213, [-0.9, 2.4, 8.4], [0.0, 1.5, 15.5], 54),
  sk(1223, [-3.6, 2.8, 11.6], [-5.0, 1.5, 21.2], 52), // user 2026-11-19 (verifier r2 MED: CJ tiny on "climbs"): pull back off Hawking, turning to the rig on "CJ" ->
  // note #50 ("show him climbing in the truck with a better angle"): the passenger door's leaf swings out at the doorway's FRONT edge,
  // so from the front the leaf + fender hid him. Front-left 3/4 as he reaches the door -> round to the rear-left 3/4 looking into the open
  // doorway as he steps up and in ("like nothing happened") -> forward again to the windshield for "Big Smoke drives off gooning"
  sk(1235, [-8.0, 2.9, 20.6], [-4.4, 1.8, 21.4], 52), // verifier r2: side-on by 1235 (at 1240 the leaf still crossed CJ's face 1234-1238) // whole-film verifier r1: side-on to the doorway (the open leaf edge-on): from the front 3/4 the leaf cut across CJ 1233-1245
  sk(1252, [-7.9, 2.9, 23.8], [-4.0, 2.0, 21.4], 50),
  sk(1280, [-7.6, 3.1, 23.2], [-3.9, 2.2, 21.4], 49), // note #60 verifier: held through CJ's sit, the swing to Smoke starts on "Big"
  sk(1292, [-4.6, 3.6, 16.6], [-2.5, 2.5, 21.2], 50), // note #60 verifier r2: round the front low, clear of the air cleaner + mirror, both faces through the windshield on "Big Smoke"
  sk(1298, [-2.9, 4.3, 13.4], [-2.5, 2.6, 20.9], 50), // verifier: back + on the cab's centre line (closer, a fender cylinder covered the windshield)
  // the pull-off: the lens lifts and backs away ahead of the rig, crosses over its path to the driver side as it turns left ->
  // the chase off its driver flank, high, the GOLD trailer side-on behind it, the road ahead to the roadblock
  tr(1306, [1.6, 4.6, 7.4], [0, 2.3, 0.8], 48),
  tr(1318, [2.0, 7.5, 11], [0, 2.0, 1.5], 50),
  // note #42 (no dissolve, no brake): the chase stays on the rig's passenger flank, high, looking down the road ahead to the roadblock
  // (the cops firing from the sidewalks) -> lower and ahead for the smash on "main road" (CRASH 1385) -> down beside the trailer as it
  // rolls on: its white flank fills the frame (1393-1401), the place change hides under it (CORE §3) and the yard take starts on the
  // same flank, riding with it
  tr(1332, [3.5, 8.0, -9], [0, 1.6, 10], 52), // the chase from behind, high over the trailer: the rig low in frame, the road ahead
  tr(1346, [3.0, 8.5, -12], [0, 1.2, 16], 54),
  tr(1360, [2.6, 8.5, -12], [0, 1.0, 20], 54),
  tr(1372, [3.2, 8.0, -9], [0, 1.0, 14], 54),
  tr(1381, [4.0, 7.5, -5], [0, 1.2, 8], 54), // the roadblock just ahead of the nose, the cops on the sidewalks (CRASH 1385)
  tr(1388, [3.9, 6.9, -5.1], [0, 2.3, 1.9], 54),
  // note #48 (the roof dissolve rejected): down beside the cab looking up the road into the wreck's smoke; the cloud swallows the lens
  // (cast.ts smokeWipe) and the place changes under it with a HARD cut (TL.XFADE below), the rig still driving in the same screen spot
  tr(1395, [5.0, 6.2, -4.5], [0, 2.0, 2.2], 54),
  tr(1403, [5.1, 6.3, -4.9], [0, 2.0, 2.4], 54),
];
const GETAWAY: K[] = [];
void LOT_HAWK0; void LOT_FWD; void lotChairAt; void S4; void S5;
// ================= the yard take 1392-1930 =================
// The dissolve lands on the same cab-centred aerial (the far side of the rig) -> down beside the road to the crossing arm as the rig
// smashes it -> low on the front-left of the crossing as it rolls on and stops on the main line (the nose dips) -> up to the windshield
// two-shot (CJ tells him to stop, points out for cops, pulls the keys) -> round the passenger side as he hops out -> low on the -x side
// of the coupling: he tiptoes at the lens, the shh, the release, the air lines -> forward with him to the cab step: the fob, the line
// face to face -> back along with him as he strolls off the line ("say hi", the salute) -> THE whip (one per scene) to the far side of
// the crossing down the line: the train's light bearing down behind the cab -> the hit: backing away ahead of the thrown cab (it
// rolls once, lands, slides to a stop, Smoke still gooning) -> the flight back over the stopped train onto CJ on the trailer roof (his
// face, the bowler drops in) -> up and round behind his shoulder to the wide: the wreck down the line beyond him.
const Y6 = (x: number, y: number, z: number): V3 => [PL.yard[0] + x, y, z];
const yk = (f: number, pos: V3, look: V3, fov: number): K => ({ f, pos: Y6(pos[0], pos[1], pos[2]), look: Y6(look[0], look[1], look[2]), fov });
const ytr = (f: number, l: V3, t: V3, fov: number): K => { const P = { x: PL.yard[0] + 0.2, z: yardTruckZ(f), yaw: Math.PI }; return { f, pos: onTruck(P, l[0], l[1], l[2], RAIL_Y), look: onTruck(P, t[0], t[1], t[2], RAIL_Y), fov }; };
const follow = (f: number): K => { const c = cabCentre(f), near = ss(f, CAB_LAND + 4, CAB_LAND + 26); // trucks ahead of the thrown cab; as it slides to a stop, in on the windshield (Smoke still gooning)
  return yk(f, [lerp(Math.min(36, Math.max(11.2, c[0] + 7.5)), c[0] + 3.2, near), lerp(lerp(8.5, 5.0, ss(f, S6.HIT + 6, S6.HIT + 26)), 3.3, near), lerp(-8.8, c[2] - 5.0, near)], [c[0], lerp(Math.max(1.4, c[1] - 0.2), c[1] + 0.9, near), c[2]], lerp(54, 48, near)); };
const YARD: K[] = [
  ytr(1388, [5.0, 6.2, -4.5], [0, 2.0, 2.2], 54), // note #48: the street take's last framing (beside the cab, up the road) as the smoke clears
  ytr(1397, [5.0, 6.2, -4.5], [0, 2.0, 2.2], 54),
  ytr(1406, [5.5, 6.9, -6.5], [0, 1.9, 3.0], 54), // the crossing ahead, its lights flashing ("the train yard")
  ytr(1415, [5.6, 8.6, -10.0], [0.2, 1.6, 5.0], 54), // rising off the cab: the yard opens up round the rig
  ytr(1424, [5.0, 9.3, -9.5], [0, 1.5, 4], 54),
  ytr(1432, [6.2, 7.5, -7], [0, 1.4, 5], 54),
  yk(1450, [-6.5, 3.6, 0.5], [0.2, 2.2, 1.5], 54),
  yk(1470, [-4.8, 2.4, -5.4], [0.2, 2.5, 0.5], 52),
  yk(1490, [-1.8, 3.6, -5.3], [0.1, 2.8, 0.6], 50),
  yk(1512, [-0.1, 3.45, -3.9], [0.0, 2.6, 0.6], 48),
  yk(1532, [0.45, 3.5, -3.7], [0.0, 2.62, 0.6], 46),
  yk(1539, [-3.8, 4.0, -1.6], [-1.1, 2.3, 0.5], 50), // note #43: up round the nose to the passenger side, behind the open door's leaf
  yk(1547, [-4.9, 3.0, 2.6], [-1.4, 1.9, 0.6], 50), // (it swings out forward): the door open, he hops down through the opening
  yk(1555, [-5.2, 2.4, 2.4], [-1.6, 1.6, 0.9], 50),
  yk(1562, [-5.2, 2.0, 1.0], [-1.6, 1.4, 1.6], 50),
  yk(1580, [-5.0, 1.7, 6.6], [-1.9, 1.35, 2.6], 50),
  yk(1600, [-5.2, 1.6, 6.4], [-1.95, 1.3, 3.1], 50),
  yk(1620, [-5.25, 1.6, 6.3], [-1.9, 1.35, 3.0], 49),
  yk(1640, [-6.3, 2.5, 1.8], [-1.4, 1.95, 1.3], 52),
  // note #45: CJ on the ground by the door, Big Smoke wedged in the window above him: a side two-shot from behind the door (the air
  // cleaner stays out of the frame), a slow push through the line
  yk(1662, [-6.3, 2.6, 3.0], [-1.6, 2.55, 0.1], 52),
  yk(1690, [-5.9, 2.55, 2.75], [-1.6, 2.6, 0.1], 50),
  yk(1712, [-5.6, 2.55, 2.55], [-1.6, 2.6, 0.1], 49),
  yk(1730, [-5.7, 2.45, 3.4], [-1.95, 1.7, 0.5], 52), // with CJ as he strolls off from the door toward the trailer (salute)
  yk(1738, [-5.6, 2.35, 4.4], [-2.05, 1.55, 1.0], 52), // verifier round 1: the look rides on CJ (he had drifted off the left edge 1736-1748)
  yk(1746, [-5.3, 2.25, 5.9], [-1.75, 1.5, 1.7], 52),
  // round 3 (user via the verifier session: the 1752 whip "jump + blur"): the turn from CJ to the oncoming train is ~120 deg in the 10 f
  // between "for me" and "A freight train", so it stays THE scene's one whip (CORE 3), but clean: it rises over the parked boxcars while it
  // turns and lands high over the crossing on the train bearing down (the look then rides its nose), then down to the far side for the hit
  yk(1756, [-1.0, 9.0, 3.0], [trainX(1756) + 0.4, 2.7, 0], 54),
  yk(1763, [5.0, 7.6, -6.0], [trainX(1763) + 0.6, 2.6, 0.2], 54),
  yk(1769, [7.6, 8.0, -9.0], [-5.0, 2.2, 0.8], 54), // round 3: the far side is reached by the hit (the 1768->1772 drop read as a pop)
  yk(1772, [8.0, 8.5, -9.0], [-4.0, 2.0, 1.0], 54), // high: the crossing-signal mast's top drops below the impact // off the crossing-signal mast's line (it split the frame); between the tracks: at z -12.5 the lens sat on the tank-car siding (z -11.5), a car end filled the corner
  ...[1776, 1784, 1792, 1800, 1808, 1816, 1824, 1832].map(follow),
  // round 3 (the turn off the wreck lost the subject for 25 f): orbit round the wreck (it stays in frame) to its far end, where CJ on the
  // gold trailer lines up BEHIND it down the line; then fly up over the wreck straight at CJ with the look locked on him
  yk(1840, [38.8, 4.6, -1.6], [33.0, 2.4, 1.4], 52),
  // round 3 (the flight back to CJ smeared the whole frame): a crane up + pan from the wreck onto CJ, small on the trailer far away
  // (1840-1854), then a dolly straight in with the look LOCKED on him (ref 13 flight: the destination visible from the start; a look that
  // does not sweep gets no motion blur), braking onto him by "sits"
  yk(1847, [40.5, 6.6, 1.7], [26.0, 3.4, 1.9], 52), // the look already easing off the wreck toward CJ down the line
  yk(1853, [36.0, 8.8, 2.0], [-0.55, 4.9, 3.3], 52), // CJ down the line behind the wreck ("while CJ"), reached sooner (he read too small)
  yk(1859, [21.0, 9.0, 2.4], [-0.55, 4.9, 3.3], 51),
  yk(1864, [10.0, 9.6, 0.8], [-0.55, 4.9, 3.3], 48), // whole-film verifier r1: the stopped train lies along z 0 between the lens and CJ; land HIGH so its roof stays far below (a red boxcar roof filled half the frame 1878-1917)
  yk(1869, [4.6, 10.4, -0.9], [-0.55, 4.9, 3.3], 44),
  yk(1872, [2.6, 10.7, -1.6], [-0.55, 4.9, 3.3], 40),
  yk(1885, [2.2, 10.7, -1.3], [-0.55, 4.9, 3.3], 38),
  yk(1896, [1.6, 11.2, -2.9], [-0.5, 4.7, 3.3], 42),
  yk(1912, [-5.5, 10.0, 4.6], [1.5, 4.2, 2.8], 50), // whole-film verifier r1: on CJ's side of the stopped train (over it, its red roof filled the frame)
  yk(1930, [-10, 10, 4.0], [12, 2.0, 2.0], 50),
];
type FilmShot = { k: string; p: Place; light: ShotDef["light"]; a: number; b: number; keys: K[]; mem?: boolean; cops?: boolean };
const FILM_SHOTS: FilmShot[] = [
  { k: "lobby1", p: "lobby", light: "interior", a: 0, b: 172, keys: LOBBY1 },
  { k: "clubA", p: "club", light: "interior", a: 172, b: 384, keys: CLUB_A },
  { k: "crime", p: "street", light: "day", a: 384, b: 442, keys: CRIME },
  { k: "clubB", p: "club", light: "interior", a: 442, b: 508, keys: HOOK },
  { k: "vig", p: "street", light: "day", a: 508, b: 580, keys: VIG, mem: true },
  { k: "back", p: "club", light: "interior", a: 580, b: 811, keys: BACK },
  { k: "vault", p: "under", light: "interior", a: 811, b: 966, keys: VAULT }, // note #49: the dissolve 962-970 runs over the gold the vault take pushes into
  { k: "dragLot", p: "street", light: "night", a: 966, b: 1397, keys: [...DRAG, ...COPS, ...GETAWAY], cops: true }, // notes #32/#33/#35: one take tunnel -> shaft -> aerial -> the cops -> the getaway
  { k: "yard", p: "yard", light: "night", a: 1397, b: 1930, keys: YARD }, // note #35: one take to the end
];
/** the memory look (engine frame.ts: saturate + sepia) on the imagined plan vignettes */
export const memAt = (_id: number, _f: number) => 0; // the vignettes carry their own stronger sepia (ShotDef.css)
if (FILM) FILM_SHOTS.forEach((t, i) => { const id = i + 1; SHOTS.push({ id, a: t.a, b: t.b, light: t.light, place: "plain", hide: HIDE[t.p].map((q) => GROUP[q]), ...(t.p === "street" ? { sunW: SUN.street } : t.p === "yard" ? { sunW: SUN.yard } : {}), ...(t.mem ? { css: t.p === "yard" ? "sepia(0.9) saturate(1.5) hue-rotate(-4deg) contrast(1.08) brightness(1.12)" : "sepia(0.72) saturate(0.85) contrast(1.06) brightness(1.03)" } : {}) }); // the imagined plans: the duel ref's strong sepia
  CAMS[id] = [{ f: t.a, s: knotPath(t.keys) }]; TOUR_STATE[id] = { a: t.a, cops: t.cops }; });
else { let f = 0; TOUR.forEach((t, i) => { const id = i + 1; SHOTS.push({ id, a: f, b: f + t.len, light: t.light, place: "plain", hide: HIDE[t.p].map((q) => GROUP[q]), ...(t.sunW ? { sunW: t.sunW } : {}) });
  CAMS[id] = tour(t.p, f, f + t.len, t.pos0, t.pos1, t.look0, t.look1, t.fov); TOUR_STATE[id] = { cops: t.cops, caveIn: t.caveIn, train: t.train, a: f }; f += t.len; }); }
export const TOTAL = SHOTS[SHOTS.length - 1].b;
export const placeOf = (id: number): Place => (FILM ? FILM_SHOTS[id - 1].p : TOUR[id - 1].p);
/** the film shot's name (cast.ts / plug.ts dispatch by name, so inserting a shot never renumbers the scenes) */
export const keyOf = (id: number) => (FILM ? FILM_SHOTS[id - 1]?.k ?? "" : "");
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const WHIPS: [number, number][] = FILM ? [[1751, 40]] : []; // the yard take's one whip (CORE 3): CJ -> the oncoming train, a >90 deg turn // the hook's one whip (CORE §3): the board -> Hawking, a >90 deg turn
export const KICKS: [number, number][] = FILM ? [[S3.CAVE / FPS, 1.2], [S6.HIT / FPS, 1.6], [CAB_LAND / FPS, 0.7]] : []; // the photo slam, the stamp, the cave-in
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = {};
export const DOF: Dof[] = SHOTS.map((s) => ({ id: s.id, f: s.a, cInf: FILM ? 1.2 : 0 })); // CORE §3: light blur on people (cInf <= 2)
export const FOREGROUND: Fg[] = [];
export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF, xfade: 8 });
/** note #48: street -> yard is a HARD cut hidden inside the smash's smoke cloud (no dissolve); layersAt reads this same object */
export const SMOKE_CUT = 1397;
if (FILM) { const yard = FILM_SHOTS.findIndex((s) => s.k === "yard") + 1; if (yard > 0) TL.XFADE[yard] = 0; }
export const { shotOf, camAt } = TL;
